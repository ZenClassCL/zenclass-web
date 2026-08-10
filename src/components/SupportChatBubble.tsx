import { useState, useEffect, useRef } from 'react';
import { 
  MessageSquare, 
  X, 
  Send, 
  Bot, 
  User, 
  Crown, 
  Headphones, 
  Sparkles, 
  CheckCircle,
  HelpCircle,
  AlertCircle,
  Sliders,
  ChevronRight
} from 'lucide-react';
import { Worker, SaasSchool } from '../types';
import { getCollection, saveDocument } from '../lib/api';

interface SupportChatBubbleProps {
  workers: Worker[];
  currentUserName: string;
  activeSchool: Omit<SaasSchool, 'id'> & { id: string };
  currentWorkerId: string;
}

interface ChatMessage {
  id: string;
  sender: 'Bot' | 'User' | 'SaaSAdmin';
  content: string;
  timestamp: string;
  isSpecial?: boolean;
}

export default function SupportChatBubble({ 
  workers, 
  currentUserName, 
  activeSchool,
  currentWorkerId 
}: SupportChatBubbleProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [chatStep, setChatStep] = useState<'faq' | 'transferring' | 'chatHuman'>('faq');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const [activeTicketId, setActiveTicketId] = useState<string | null>(null);
  
  // 🎫 Real-time sync states
  const [currentTicketState, setCurrentTicketState] = useState<any | null>(null);
  
  // 🌟 Satisfaction Survey Form states
  const [surveyRating, setSurveyRating] = useState<number>(5);
  const [surveyComment, setSurveyComment] = useState<string>('');
  const [surveySentSuccessfully, setSurveySentSuccessfully] = useState<boolean>(false);

  const [onlineSupportWorkerIds, setOnlineSupportWorkerIds] = useState<string[]>(['WRK-SAAS-SIM']);

  const [showSimulationPanel, setShowSimulationPanel] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Fetch online workers from Firestore
  useEffect(() => {
    getCollection<{ ids: string[] }>('support_config').then(data => {
      const workerConfig = data.find(c => c.id === 'online_workers');
      if (workerConfig) {
        setOnlineSupportWorkerIds(workerConfig.ids);
      }
    });
  }, []);

  // Synchronize online workers list to Firestore
  useEffect(() => {
    saveDocument('support_config', 'online_workers', { ids: onlineSupportWorkerIds }).catch(console.error);
    window.dispatchEvent(new CustomEvent('app-saas-online-workers-changed', { detail: onlineSupportWorkerIds }));
  }, [onlineSupportWorkerIds]);

  // Handle immediate sync on 'app-data-saved' custom event (makes user feel real-time response)
  useEffect(() => {
    const handleDataSaved = (e: Event) => {
      const customEvent = e as CustomEvent;
      if (customEvent.detail && customEvent.detail.key === 'school_saas_support_tickets') {
        if (!activeTicketId) return;
        const savedTickets = localStorage.getItem('school_saas_support_tickets');
        if (savedTickets) {
          const tickets = JSON.parse(savedTickets);
          const currentTicket = tickets.find((t: any) => t.id === activeTicketId);
          if (currentTicket) {
            setCurrentTicketState(currentTicket);
            const mappedMessages: ChatMessage[] = currentTicket.messages.map((m: any, idx: number) => ({
              id: `human-${idx}`,
              sender: m.sender === 'SaaSAdmin' ? 'SaaSAdmin' : 'User',
              content: m.content,
              timestamp: m.timestamp
            }));
            
            setMessages(prev => {
              if (prev.length !== mappedMessages.length) {
                return mappedMessages;
              }
              return prev;
            });
          }
        }
      }
    };

    window.addEventListener('app-data-saved', handleDataSaved);
    return () => window.removeEventListener('app-data-saved', handleDataSaved);
  }, [activeTicketId]);

  // Initial greeting from bot
  useEffect(() => {
    if (messages.length === 0) {
      setMessages([
        {
          id: 'welcome',
          sender: 'Bot',
          content: `¡Hola, ${currentUserName}! Bienvenido al canal directo de Soporte de ZenClass. 🎓\n\nSoy tu asistente virtual de primer nivel. Estoy aquí para resolver tus dudas frecuentes de forma instantánea. ¿En qué te puedo asesorar hoy?`,
          timestamp: getCurrentTimestamp()
        }
      ]);
    }
  }, [currentUserName]);

  // Handle auto scroll on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, chatStep]);

  // REAL-TIME SYNC POLL: If the chat is transferred to human support,
  // we poll Firestore every 3 seconds to pull reply messages written by the SaaS Admin.
  useEffect(() => {
    if (chatStep !== 'chatHuman' || !activeTicketId || !isOpen) return;

    const intervalId = setInterval(() => {
      getCollection<any>('support_tickets').then(tickets => {
        const currentTicket = tickets.find((t: any) => t.id === activeTicketId);
        if (currentTicket) {
          setCurrentTicketState(currentTicket);
          // Convert currentTicket.messages to local ChatMessage schema
          const mappedMessages: ChatMessage[] = currentTicket.messages.map((m: any, idx: number) => ({
            id: `human-${idx}`,
            sender: m.sender === 'SaaSAdmin' ? 'SaaSAdmin' : 'User',
            content: m.content,
            timestamp: m.timestamp
          }));
          
          // Only update state if message counts differ to prevent rendering flicker
          setMessages(prev => {
            if (prev.length !== mappedMessages.length) {
              return mappedMessages;
            }
            return prev;
          });
        }
      });
    }, 2500);

    return () => clearInterval(intervalId);
  }, [chatStep, activeTicketId, isOpen]);

  function getCurrentTimestamp() {
    const now = new Date();
    return now.toTimeString().substring(0, 5);
  }

  // Predefined FAQs
  const faqQuestions = [
    {
      q: '🔑 ¿Cómo activar o renovar la licencia SaaS?',
      a: 'Para activar, renovar o revisar tus cuotas de licencia de ZenClass, debes ingresar al menú lateral: "**Configuraciones**" > sub-módulo "**Suscripción SaaS**" (o pinchar las estadísticas de contrato abajo del menú). Podrás revisar fechas de vigencia, cuotas pecuniarias pactadas y cotizar nuevos módulos automáticos.'
    },
    {
      q: '📅 ¿Cómo configurar los horarios del colegio?',
      a: 'Para configurar bloques horarios y reconfigurar la distribución docente:\n1. Ve a "Configuraciones" > "**Regulación de Jornadas**" para definir las horas lectivas por bloques y recreos.\n2. Luego, ingresa al módulo "**Distribución Horaria (v2)**" para asignar asignaturas e inspectores a cada curso de lunes a viernes.'
    },
    {
      q: '📥 ¿Cómo subir matrículas de forma masiva?',
      a: 'Puedes importar alumnos de forma masiva desde el módulo principal "**Matrícula**" > pestaña "**Importación Centralizada**". Allí podrás descargar una plantilla oficial de Excel compatible con el formato SIGE del Mineduc, rellenarla con los datos de alumnos/apoderados y cargarla en 1 click para automatizar la creación de fichas.'
    },
    {
      q: '📝 ¿Cómo firmar la asistencia diaria?',
      a: 'La declaración del Libro de Clases requiere firma digital. Ingresa a "**Asistente Digital / Libro de Clases**", abre el bloque de clases del curso que te corresponda enseñar, haz clic en "**Pasar Asistencia**" marcando a los presentes o inasistentes, y finalmente pincha en "**Firmar Digitalmente con Clave Única**" para resguardar la validez jurídica ante la Supereduc.'
    },
    {
      q: '💰 ¿Cómo declarar rendición de gastos Sep/Pie?',
      a: 'Para rendir egresos en la plataforma:\n1. Dirígete a "**Finanzas / Rendición Cuentas**" en el panel.\n2. Pincha el botón "**Cargar Nuevo Comprobante**".\n3. Ingresa la factura del proveedor, asocia la glosa (Ej: Compra de tablets PIE) y asocia el fondo del subvención de origen (SEP, PIE o General). Quedará pre-aprobado para auditar.'
    }
  ];

  const handleFaqClick = (q: string, a: string) => {
    // Append User selected question
    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: 'User',
      content: q,
      timestamp: getCurrentTimestamp()
    };

    setMessages(prev => [...prev, userMsg]);

    // Simple typing status effect followed by Bot answer
    setTimeout(() => {
      const botMsg: ChatMessage = {
        id: `bot-${Date.now()}`,
        sender: 'Bot',
        content: a,
        timestamp: getCurrentTimestamp()
      };
      setMessages(prev => [...prev, botMsg]);
    }, 600);
  };

  const handleSendMessage = async () => {
    if (!inputText.trim()) return;

    const userMsgText = inputText.trim();
    setInputText('');

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: 'User',
      content: userMsgText,
      timestamp: getCurrentTimestamp()
    };

    setMessages(prev => [...prev, userMsg]);

    // Case 1: In automated FAQ step
    if (chatStep === 'faq') {
      setTimeout(() => {
        // Simple NLP keyword-matching
        const query = userMsgText.toLowerCase();
        let matchedAnswer = '';

        if (query.includes('licencia') || query.includes('saas') || query.includes('recaud') || query.includes('suscrip') || query.includes('pagar')) {
          matchedAnswer = faqQuestions[0].a;
        } else if (query.includes('horario') || query.includes('recreo') || query.includes('clase') || query.includes('bloque') || query.includes('jornada')) {
          matchedAnswer = faqQuestions[1].a;
        } else if (query.includes('matricula') || query.includes('excel') || query.includes('csv') || query.includes('importar') || query.includes('sige')) {
          matchedAnswer = faqQuestions[2].a;
        } else if (query.includes('asistencia') || query.includes('firmar') || query.includes('digital') || query.includes('asistente') || query.includes('libro')) {
          matchedAnswer = faqQuestions[3].a;
        } else if (query.includes('rendic') || query.includes('gasto') || query.includes('sep') || query.includes('egreso') || query.includes('comprobante')) {
          matchedAnswer = faqQuestions[4].a;
        }

        if (matchedAnswer) {
          setMessages(prev => [
            ...prev,
            {
              id: `bot-${Date.now()}`,
              sender: 'Bot',
              content: `He detectado tu consulta respecto a eso. Aquí tienes la información relevante:\n\n${matchedAnswer}`,
              timestamp: getCurrentTimestamp()
            }
          ]);
        } else {
          setMessages(prev => [
            ...prev,
            {
              id: `bot-${Date.now()}`,
              sender: 'Bot',
              content: `No encontré una guía automática exacta para "${userMsgText}". ¿Sientes que esta es una consulta compleja que requiere atención personalizada de un especialista?\n\nPrueba pinchando el botón de abajo **"📞 Contactar a Soporte Humano"** para transferir tu conversación de inmediato.`,
              timestamp: getCurrentTimestamp()
            }
          ]);
        }
      }, 700);
    } 
    // Case 2: In advanced Human chat step
    else if (chatStep === 'chatHuman' && activeTicketId) {
      const tickets = await getCollection<any>('support_tickets');
      const updated = tickets.map((t: any) => {
        if (t.id === activeTicketId) {
          return {
            ...t,
            status: 'Abierto',
            messages: [
              ...t.messages,
              {
                sender: 'SchoolUser',
                content: userMsgText,
                timestamp: new Date().toISOString().replace('T', ' ').substring(0, 16)
              }
            ]
          };
        }
        return t;
      });
      
      // Assuming a simple ticket structure where we save each ticket, or the collection
      const ticketToSave = updated.find((t: any) => t.id === activeTicketId);
      if (ticketToSave) {
        await saveDocument('support_tickets', ticketToSave.id, ticketToSave);
      }
      
      // Optimistically update local message list
      setMessages(prev => [
        ...prev,
        {
          id: `user-live-${Date.now()}`,
          sender: 'User',
          content: userMsgText,
          timestamp: getCurrentTimestamp()
        }
      ]);
    }
  };

  const handleTransferToHuman = async () => {
    setChatStep('transferring');

    // Identify active support workers based on simulated online state
    const baseSupportWorkers = workers.filter(w => 
      w.role === 'Soporte' || 
      (w.role === 'SaaSAdmin' && w.id !== 'WRK-PABLO')
    );

    // Filter by online sub-list
    const activeSupportWorkers = baseSupportWorkers.filter(w => onlineSupportWorkerIds.includes(w.id));

    setTimeout(async () => {
      const tickets = await getCollection<any>('support_tickets');
      const newTicketId = `CHT-${Math.floor(1000 + Math.random() * 9000)}`;

      if (activeSupportWorkers.length > 0) {
        // Success: Assign to first available online support worker
        const assignedAgent = activeSupportWorkers[0];
        
        const newTicket = {
          id: newTicketId,
          subject: `💬 Chat de Soporte en Vivo - ${currentUserName}`,
          schoolName: activeSchool.name,
          category: 'Soporte Técnico (Chat en vivo)',
          status: 'Abierto',
          assignedTo: assignedAgent.name,
          messages: [
            {
              sender: 'SchoolUser',
              content: `Iniciado chat especializado con soporte técnico. Asignado al agente activo: ${assignedAgent.name}.`,
              timestamp: new Date().toISOString().replace('T', ' ').substring(0, 16)
            }
          ]
        };

        await saveDocument('support_tickets', newTicket.id, newTicket);

        setActiveTicketId(newTicketId);
        setMessages([
          {
            id: 'system-connected',
            sender: 'SaaSAdmin',
            content: `📢 CANALIZADO CON ÉXITO: Tu chat ha sido asignado al especialista de soporte técnico disponible durante este turno:\n\n👤 **${assignedAgent.name}**\n💼 *Cargo: ${assignedAgent.position || 'Analista de Soporte Técnico' || 'Soporte'}*\n\nEscribe tu consulta avanzada a continuación. ¡Nuestro especialista humano la resolverá de inmediato!`,
            timestamp: getCurrentTimestamp(),
            isSpecial: true
          }
        ]);
        setChatStep('chatHuman');
      } else {
        // Path B: Delegate to CEO because there are zero active support workers online
        const ceoWorker = workers.find(w => w.role === 'CEO') || workers.find(w => w.id === 'WRK-PABLO') || workers[0];
        
        const newTicket = {
          id: newTicketId,
          subject: `🚨 Chat de Soporte Urgente (CEO) - ${currentUserName}`,
          schoolName: activeSchool.name,
          category: 'Soporte de Alta Prioridad (CEO)',
          status: 'Abierto',
          assignedTo: `${ceoWorker.name} (CEO)`,
          messages: [
            {
              sender: 'SchoolUser',
              content: `Iniciado chat urgente. Sin trabajadores de soporte activos. Derivado automáticamente al perfil CEO: ${ceoWorker.name}.`,
              timestamp: new Date().toISOString().replace('T', ' ').substring(0, 16)
            }
          ]
        };

        await saveDocument('support_tickets', newTicket.id, newTicket);

        setActiveTicketId(newTicketId);
        setMessages([
          {
            id: 'system-delegated',
            sender: 'SaaSAdmin',
            content: `👑 DELEGACIÓN AUTOMÁTICA PRIORITARIA:\n\nNo se encuentran analistas de soporte básico disponibles de forma activa en este momento. Siguiendo las directrices operacionales de ZenClass ERP, tu sesión ha sido escalada directamente al perfil directivo de mayor nivel:\n\n👤 **${ceoWorker.name}**\n💼 *Cargo: CHIEF EXECUTIVE OFFICER (CEO)*\n\nTu consulta será respondida con el máximo grado de urgencia por nuestro equipo jerárquico.`,
            timestamp: getCurrentTimestamp(),
            isSpecial: true
          }
        ]);
        setChatStep('chatHuman');
      }
    }, 1800);
  };

  const handleResetChat = () => {
    setChatStep('faq');
    setActiveTicketId(null);
    setMessages([
      {
        id: 'welcome-reset',
        sender: 'Bot',
        content: `Mesa reiniciada. ¿Tienes alguna otra consulta básica que te pueda asesorar o prefieres transferir con un especialista técnico de soporte?`,
        timestamp: getCurrentTimestamp()
      }
    ]);
  };

  // Toggle online workers
  const toggleWorkerOnline = (id: string) => {
    setOnlineSupportWorkerIds(prev => {
      if (prev.includes(id)) {
        return prev.filter(item => item !== id);
      } else {
        return [...prev, id];
      }
    });
  };

  return (
    <>
      {/* Persistent floating bubble trigger */}
      <button
        id="btn-support-chat-bubble"
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="fixed bottom-6 right-6 z-[9990] w-14 h-14 bg-gradient-to-tr from-violet-600 to-indigo-700 hover:from-violet-500 hover:to-indigo-650 text-white rounded-full shadow-2xl flex items-center justify-center transition-transform hover:scale-110 active:scale-95 cursor-pointer group"
        title="Contactar con Soporte Técnico ZenClass"
      >
        {isOpen ? (
          <X className="w-6 h-6 animate-spin-once" />
        ) : (
          <div className="relative">
            <MessageSquare className="w-6 h-6" />
            <span className="absolute -top-1.5 -right-1.5 bg-emerald-500 w-3.5 h-3.5 rounded-full border-2 border-white animate-pulse" />
          </div>
        )}
      </button>

      {/* Floating Chat Window Panel */}
      {isOpen && (
        <div 
          id="panel-support-chat-window"
          className="fixed bottom-24 right-6 z-[9990] w-[380px] h-[550px] bg-white rounded-2xl border border-slate-200/80 shadow-3xl overflow-hidden flex flex-col animate-slide-in font-sans"
        >
          {/* Main header banner */}
          <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 p-4 text-white flex justify-between items-center shrink-0 border-b border-indigo-900/40">
            <div className="flex items-center space-x-2.5">
              <div className="w-8 h-8 rounded-lg bg-indigo-500/10 flex items-center justify-center border border-indigo-500/25">
                <Headphones className="w-4.5 h-4.5 text-indigo-400" />
              </div>
              <div className="text-left">
                <div className="flex items-center gap-1.5 leading-none">
                  <h4 className="font-extrabold text-xs tracking-wider uppercase">Soporte ZenClass</h4>
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                </div>
                <p className="text-[9px] text-slate-400 font-medium">Asistencia Instantánea y Escalabilidad</p>
              </div>
            </div>
            
            <div className="flex items-center gap-1">
              {/* Simulator Action Badge */}
              <button
                type="button"
                onClick={() => setShowSimulationPanel(!showSimulationPanel)}
                className={`p-1.5 rounded-lg text-xs font-bold flex items-center gap-1 border transition-all ${
                  showSimulationPanel 
                    ? 'bg-amber-600/90 text-white border-amber-500' 
                    : 'bg-white/10 text-slate-300 border-white/15 hover:bg-white/15'
                }`}
                title="Consola de simulación de trabajadores online"
              >
                <Sliders className="w-3.5 h-3.5" />
                <span className="text-[9px]">Simulador</span>
              </button>
              
              <button 
                onClick={() => setIsOpen(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-white/10 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* SIMULATION TESTING CONSOLE: Allows testing the online workers logic easily */}
          {showSimulationPanel && (
            <div className="bg-amber-50 border-b border-amber-200 p-3 text-left shrink-0 text-slate-805 text-[11px] font-sans animate-fade-in space-y-2">
              <div className="flex items-center justify-between border-b border-amber-200/65 pb-1">
                <span className="font-extrabold uppercase text-[9px] text-amber-850 tracking-wider flex items-center gap-1">
                  🔧 Simulador de Estado de Conexión SaaS
                </span>
                <span className="text-[8px] bg-amber-200 text-amber-900 font-bold px-1 py-0.2 rounded font-mono">
                  Soporte vs CEO
                </span>
              </div>
              <p className="text-[10px] text-amber-700 leading-tight">
                Marca qué trabajadores de soporte están &quot;Online&quot;. Si ninguno está seleccionado, al presionar &quot;Contactar Soporte Humano&quot; el chat se derivará prioritariamente al **CEO: Pablo Gutiérrez**.
              </p>
              <div className="space-y-1.5 pt-1">
                {workers
                  .filter(w => w.role === 'Soporte' || (w.role === 'SaaSAdmin' && w.id !== 'WRK-PABLO'))
                  .map(w => {
                    const isOnline = onlineSupportWorkerIds.includes(w.id);
                    return (
                      <div key={w.id} className="flex items-center justify-between bg-white px-2 py-1 rounded border border-amber-150 shadow-3xs">
                        <div>
                          <p className="font-extrabold text-[10px] text-slate-850 leading-none">{w.name}</p>
                          <p className="text-[8.5px] text-slate-500 font-mono mt-0.5">{w.position || 'Agente de Soporte'}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => toggleWorkerOnline(w.id)}
                          className={`px-2 py-0.5 rounded text-[8.5px] font-black uppercase tracking-wide cursor-pointer border ${
                            isOnline
                              ? 'bg-emerald-500 text-white border-emerald-600'
                              : 'bg-slate-205 text-slate-600 border-slate-300'
                          }`}
                        >
                          {isOnline ? '🟢 En Línea' : '🔴 Desconectado'}
                        </button>
                      </div>
                    );
                  })}
                
                {/* Information about CEO Fallback */}
                <div className="bg-amber-100/60 p-1.5 rounded text-[8.5px] text-amber-900 italic flex items-center gap-1">
                  <Crown className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                  <span>
                    <strong>Delegación CEO:</strong> Pablo Gutiérrez (CEO) actuará como fallback de alta dirección si todo el soporte está Desconectado.
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Active Worksite Context Indicator */}
          <div className="bg-slate-50 px-3 py-1.5 border-b border-slate-200 flex justify-between items-center text-[9.5px] shrink-0 select-none">
            <span className="text-slate-500 font-mono">
              Establecimiento RBD: <strong className="text-slate-700">{activeSchool.rbd}</strong>
            </span>
            <span className="text-slate-500 font-semibold uppercase tracking-wider text-[8px] bg-slate-200/70 px-1.5 py-0.5 rounded">
              Vista Colegio
            </span>
          </div>

          {/* Active Advanced Follow-up Notification Widget */}
          {activeTicketId && currentTicketState?.advancedFollowup?.active && (
            <div className="bg-gradient-to-r from-violet-600 to-indigo-700 px-3 py-2 text-white text-left text-[11px] leading-tight shrink-0 select-none border-b border-indigo-750 flex items-center justify-between shadow-sm animate-fade-in">
              <div className="space-y-0.5">
                <span className="text-[8.5px] bg-amber-400 text-slate-900 font-black uppercase px-1.5 py-0.2 rounded font-mono animate-pulse">
                  📆 Seguimiento Especial
                </span>
                <p className="font-extrabold truncate w-[220px]">{currentTicketState.advancedFollowup.topic}</p>
                <p className="text-[9px] text-indigo-205 font-medium">
                  {currentTicketState.advancedFollowup.type === 'Meet' ? 'Reunión Google Meet' : 'Minuta Registrada por Correo'} ({currentTicketState.advancedFollowup.date} {currentTicketState.advancedFollowup.time} hrs)
                </p>
              </div>
              {currentTicketState.advancedFollowup.type === 'Meet' && (
                <a
                  href={currentTicketState.advancedFollowup.meetLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-2.5 py-1 bg-amber-400 hover:bg-amber-300 text-slate-900 text-[10px] font-black rounded-lg transition-colors flex items-center gap-1 shadow-3xs shrink-0 cursor-pointer"
                >
                  <span>Entrar</span>
                  <ChevronRight className="w-3.5 h-3.5 shrink-0" />
                </a>
              )}
            </div>
          )}

          {/* If the ticket is closed, let's show the surveys or satisfaction feedback panel */}
          {activeTicketId && currentTicketState?.status === 'Cerrado' ? (
            <div className="flex-1 overflow-y-auto p-5 bg-gradient-to-tr from-indigo-50/50 to-violet-50/50 flex flex-col justify-center items-center text-center space-y-4 animate-fade-in">
              <div className="w-14 h-14 rounded-full bg-emerald-50 text-emerald-650 flex items-center justify-center border border-emerald-150 shadow-sm shrink-0">
                <CheckCircle className="w-7 h-7 text-emerald-600 animate-bounce" />
              </div>
              <div>
                <h4 className="font-extrabold text-slate-900 text-[13.5px]">¡Ticket de Soporte Finalizado!</h4>
                <p className="text-slate-500 text-[11px] max-w-xs mt-1 leading-normal select-none">
                  Nuestro equipo de analistas ZenClass ha dado por terminada tu solicitud. Por favor, evalúa tu experiencia para seguir perfeccionando nuestro soporte ERP.
                </p>
              </div>

              {!surveySentSuccessfully && !currentTicketState?.survey ? (
                <div className="w-full bg-white p-4 rounded-xl border border-slate-205 shadow-3xs space-y-3.5 text-left select-none">
                  <div className="space-y-1">
                    <span className="text-[10px] text-indigo-700 font-extrabold uppercase tracking-wide">Puntuación</span>
                    <div className="flex items-center gap-1.5 pt-0.5">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setSurveyRating(star)}
                          className="p-1 cursor-pointer transition-transform hover:scale-120 focus:outline-none"
                        >
                          <Sparkles 
                            className={`w-5 h-5 transition-colors ${
                              star <= surveyRating 
                                ? 'text-amber-500 fill-amber-300' 
                                : 'text-slate-250 hover:text-amber-200'
                            }`} 
                          />
                        </button>
                      ))}
                      <span className="text-xs font-black text-slate-650 ml-1">
                        {surveyRating === 5 ? '🤩 Excelente' : surveyRating === 4 ? '😊 Muy Bueno' : surveyRating === 3 ? '😐 Aceptable' : surveyRating === 2 ? '☹️ Regular' : '😡 Insatisfecho'}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <span className="text-[10px] text-indigo-700 font-extrabold uppercase tracking-wide">¿Tienes comentarios de mejora?</span>
                    <textarea
                      rows={2}
                      placeholder="Comentarios adicionales sobre la atención brindada..."
                      value={surveyComment}
                      onChange={e => setSurveyComment(e.target.value)}
                      className="w-full bg-slate-100 border p-2 rounded-lg text-xs focus:bg-white focus:outline-none focus:border-violet-605 border-slate-200"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      const savedTickets = localStorage.getItem('school_saas_support_tickets');
                      if (savedTickets) {
                        const tickets = JSON.parse(savedTickets);
                        const updated = tickets.map((t: any) => {
                          if (t.id === activeTicketId) {
                            return {
                              ...t,
                              survey: {
                                rating: surveyRating,
                                comment: surveyComment,
                                completedAt: new Date().toISOString().replace('T', ' ').substring(0, 16)
                              }
                            };
                          }
                          return t;
                        });
                        localStorage.setItem('school_saas_support_tickets', JSON.stringify(updated));
                        
                        // Notify standard sync
                        window.dispatchEvent(new CustomEvent('app-data-saved', { detail: { key: 'school_saas_support_tickets' } }));
                        
                        setSurveySentSuccessfully(true);
                      }
                    }}
                    className="w-full py-2 bg-gradient-to-tr from-violet-600 to-indigo-700 hover:from-violet-500 hover:to-indigo-650 text-white rounded-xl text-xs font-extrabold shadow-sm cursor-pointer hover:scale-[1.02] transition-all duration-150 text-center uppercase tracking-wider"
                  >
                    🚀 Guardar Calificación & Enviar
                  </button>
                </div>
              ) : (
                <div className="w-full bg-emerald-50/70 p-4 border border-emerald-150 rounded-xl space-y-3">
                  <p className="text-emerald-850 font-extrabold text-[11.5px] select-none">¡Encuesta de Satisfacción Registrada!</p>
                  <div className="text-[11px] text-emerald-700 leading-normal select-none">
                    Tu feedback ha sido enviado de inmediato. Valoramos tu retroalimentación para seguir apoyándote en la gestión escolar de tu establecimiento.
                  </div>
                  <div className="text-[10px] text-slate-500 font-medium italic select-none font-mono text-center">
                    Valoración: {Array.from({ length: currentTicketState?.survey?.rating || surveyRating }).map(() => '⭐️').join('')}
                    {(currentTicketState?.survey?.comment || surveyComment) && (
                      <div className="mt-1 bg-white/70 p-1.5 rounded font-normal border border-emerald-100 italic font-sans text-[11px] text-slate-700">
                        &quot;{currentTicketState?.survey?.comment || surveyComment}&quot;
                      </div>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setSurveySentSuccessfully(false);
                      setSurveyComment('');
                      setSurveyRating(5);
                      handleResetChat();
                    }}
                    className="mt-1 w-full py-1.5 bg-slate-900 text-white rounded-lg text-xs font-extrabold hover:bg-slate-800 cursor-pointer"
                  >
                    Volver a Inicio (FAQ)
                  </button>
                </div>
              )}
            </div>
          ) : (
            /* Message Feed Feed */
            <div className="flex-1 overflow-y-auto p-4 bg-slate-50/50 space-y-3.5 flex flex-col">
            
            {messages.map((m) => {
              const isBot = m.sender === 'Bot';
              const isSaaS = m.sender === 'SaaSAdmin';
              const isUser = m.sender === 'User';

              if (m.isSpecial) {
                // Shiny custom system layout for transitions
                return (
                  <div key={m.id} className="p-3.5 rounded-2xl bg-gradient-to-r from-violet-50 to-indigo-50 border border-violet-150 shadow-3xs text-left text-[11px] leading-relaxed relative animate-fade-in my-1">
                    <div className="absolute -top-2.5 left-4 bg-violet-600 text-white text-[8px] font-extrabold uppercase px-2 py-0.5 rounded-full tracking-wider flex items-center gap-1 shadow-3xs">
                      {m.content.includes('CEO') ? <Crown className="w-2.5 h-2.5 text-amber-300 fill-amber-300" /> : <Headphones className="w-2.5 h-2.5" />}
                      <span>{m.content.includes('CEO') ? 'Escalamiento CEO' : 'Conexión Humana'}</span>
                    </div>
                    <p className="whitespace-pre-line font-medium text-slate-800 pt-1 leading-normal select-text">
                      {m.content}
                    </p>
                  </div>
                );
              }

              return (
                <div 
                  key={m.id} 
                  className={`flex flex-col max-w-[85%] ${isUser ? 'ml-auto items-end' : 'mr-auto items-start'}`}
                >
                  <div className="flex items-center space-x-1.5 mb-0.5 text-slate-400 text-[9px] font-bold select-none">
                    {isBot ? (
                      <>
                        <Bot className="w-3 h-3 text-indigo-500" />
                        <span>Bot Asistente ZenClass</span>
                      </>
                    ) : isSaaS ? (
                      <>
                        <Crown className="w-3 h-3 text-amber-500 fill-amber-500" />
                        <span>Soporte Oficial</span>
                      </>
                    ) : (
                      <>
                        <User className="w-3 h-3 text-slate-500" />
                        <span>Tú ({currentUserName})</span>
                      </>
                    )}
                  </div>

                  <div 
                    className={`p-2.5 rounded-2xl text-xs leading-normal whitespace-pre-line select-text ${
                      isUser
                        ? 'bg-slate-900 text-white rounded-tr-none text-right'
                        : isSaaS
                        ? 'bg-gradient-to-tr from-violet-650 to-indigo-700 bg-violet-600 text-white rounded-tl-none border border-violet-500/10 shadow-sm text-left'
                        : 'bg-white text-slate-800 border rounded-tl-none shadow-3xs text-left'
                    }`}
                  >
                    {m.content}
                  </div>
                  
                  <span className="text-[8px] text-slate-400 font-mono mt-0.5 select-none">{m.timestamp}</span>
                </div>
              );
            })}

            {/* Simulated Loading of Transfer */}
            {chatStep === 'transferring' && (
              <div className="p-4 rounded-xl bg-slate-100 border border-dotted border-slate-300 text-center space-y-3">
                <div className="flex justify-center space-x-1">
                  <div className="w-2 h-2 bg-indigo-600 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                  <div className="w-2 h-2 bg-indigo-600 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                  <div className="w-2 h-2 bg-indigo-600 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
                <div className="text-[10px] font-bold text-slate-600 animate-pulse">
                  Estableciendo comunicación encriptada con la mesa central... <br />
                  <span className="text-[9px] text-indigo-600 font-mono">Buscando técnicos online o derivación a CEO</span>
                </div>
              </div>
            )}

            {/* Quick interactive FAQs listed on demand if in Bot state */}
            {chatStep === 'faq' && (
              <div className="pt-2 border-t border-slate-200/50 space-y-2 select-none shrink-0 text-left">
                <p className="text-[10px] text-indigo-905 font-extrabold uppercase tracking-widest text-[#4f46e5]/90 flex items-center gap-1 mb-1">
                  <HelpCircle className="w-3.5 h-3.5" />
                  <span>Preguntas Frecuentes de la Plataforma:</span>
                </p>
                <div className="grid grid-cols-1 gap-1.5">
                  {faqQuestions.map((fq, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleFaqClick(fq.q, fq.a)}
                      className="w-full text-left p-2 rounded-xl bg-white hover:bg-indigo-50 border border-slate-200 hover:border-indigo-200 text-[10.5px] font-bold text-slate-700 transition-all cursor-pointer flex items-center justify-between group shadow-3xs"
                    >
                      <span className="truncate">{fq.q.substring(3)}</span>
                      <ChevronRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-indigo-500 shrink-0" />
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>
          )}

          {/* Action Footer (Input + Actions) (Hidden if closed so client must fill survey) */}
          {!(activeTicketId && currentTicketState?.status === 'Cerrado') && (
            <div className="p-3.5 bg-white border-t border-slate-250 select-none shrink-0 space-y-2.5">
              {/* Input fields */}
              <div className="flex items-center space-x-2">
                <input
                  type="text"
                  placeholder={chatStep === 'faq' ? "Escribe tu duda o haz click en una pregunta..." : "Escribe un mensaje de soporte..."}
                  value={inputText}
                  onChange={e => setInputText(e.target.value)}
                  onKeyDown={e => {
                    if (e.key === 'Enter') handleSendMessage();
                  }}
                  className="flex-1 bg-slate-100 border focus:bg-white p-2 px-3 rounded-xl text-xs font-bold focus:outline-none focus:border-violet-605 border-slate-205 py-2"
                />
                <button
                  type="button"
                  onClick={handleSendMessage}
                  disabled={!inputText.trim()}
                  className="p-2 bg-gradient-to-tr from-violet-600 to-indigo-700 text-white rounded-xl shadow-md hover:from-violet-500 hover:to-indigo-650 transition-colors disabled:opacity-45 disabled:pointer-events-none cursor-pointer"
                  title="Enviar mensaje"
                >
                  <Send className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Extra routing / trigger button */}
              <div className="flex justify-between items-center gap-1.5 select-none pt-1">
                {chatStep === 'faq' ? (
                  <button
                    type="button"
                    onClick={handleTransferToHuman}
                    className="w-full bg-[#faf5ff] hover:bg-violet-100 border border-violet-200 text-violet-750 text-[10px] font-extrabold py-2 px-3 rounded-lg flex items-center justify-center gap-1.5 cursor-pointer uppercase tracking-wider transition-colors shadow-3xs"
                    title="Contactar un analista humano directamente para consultas complejas"
                  >
                    <Headphones className="w-3.5 h-3.5 text-violet-600 animate-pulse" />
                    <span>Contactar a Soporte Humano</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleResetChat}
                    className="w-full bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-600 text-[10px] font-extrabold py-1.5 rounded-lg flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <X className="w-3 h-3 text-slate-500" />
                    <span>Reiniciar Canal Directo (Volver a FAQ)</span>
                  </button>
                )}
              </div>
              
              {/* Soft privacy indicators */}
              <p className="text-[8.5px] text-slate-400 font-mono text-center select-none pt-0.5">
                Powered by ZenClass Live Support Tunnel • SLA: Activo 24/7 Chile
              </p>
            </div>
          )}
        </div>
      )}
    </>
  );
}
