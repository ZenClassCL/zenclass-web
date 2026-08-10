import React, { useState, useEffect } from 'react';
import { SaasSchool } from '../types';
import { 
  MessageSquare, 
  Clock, 
  CheckCircle, 
  Calendar, 
  Send, 
  Star, 
  FileText, 
  Laptop, 
  ExternalLink,
  ChevronRight,
  ShieldCheck,
  AlertCircle
} from 'lucide-react';

interface ColegioSoportePanelProps {
  activeSchool: SaasSchool;
  workers: any[];
}

export default function ColegioSoportePanel({ activeSchool, workers }: ColegioSoportePanelProps) {
  const [supportTickets, setSupportTickets] = useState<any[]>([]);
  const [selectedTicketId, setSelectedTicketId] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<'Todos' | 'Abiertos' | 'Respondidos' | 'Cerrados'>('Todos');
  const [replyText, setReplyText] = useState('');
  
  // New ticket creation modal states
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newSubject, setNewSubject] = useState('');
  const [newCategory, setNewCategory] = useState('Soporte General');
  const [newMessage, setNewMessage] = useState('');

  // Survey states
  const [surveyRating, setSurveyRating] = useState<number>(5);
  const [surveyComment, setSurveyComment] = useState('');

  // Load and subscribe to ticket updates
  const loadTickets = () => {
    const saved = localStorage.getItem('school_saas_support_tickets');
    let loaded: any[] = [];
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          loaded = parsed;
        }
      } catch (e) {
        console.error("Error reading support tickets from localstorage:", e);
      }
    }

    // If loaded is empty or there are no tickets for the active school, seed 2 default tickets
    const activeSchoolNameClean = (activeSchool?.name || '').toLowerCase().trim();
    const activeSchoolTickets = loaded.filter(
      t => t && (t.schoolName || '').toLowerCase().trim() === activeSchoolNameClean
    );

    if (activeSchoolTickets.length === 0 && !localStorage.getItem('zenclass_official_blank_production_v17')) {
      const defaultTickets = [
        {
          id: 'CHT-884562',
          schoolName: activeSchool?.name || 'Colegio de Prueba',
          rbd: activeSchool?.rbd || '10234-8',
          subject: '[Libro Digital] Incidencia con Firma Digital de Actas de Cierre 2026',
          status: 'Cerrado',
          assignedTo: 'Carlos Mendoza (Soporte Mineduc)',
          messages: [
            {
              sender: 'SchoolUser',
              content: 'Hola, tengo problemas para realizar la firma digital del acta de cierre de promedio anual para el 4° medio A. El sistema me indica que el certificado no es válido, pero cuento con firma avanzada token activa.',
              timestamp: '2026-06-18 10:30'
            },
            {
              sender: 'SaaSAdmin',
              content: 'Estimado Director,\n\nHemos verificado la pasarela con Mineduc. Se detectó una latencia temporal en los servidores de validación gubernamentales.\n\nHemos re-intentado la firma con contingencia de validación y ya se encuentra visada con éxito. Puede ver el certificado foliado de aprobación en su sección de Documentos Oficiales.\n\nAtentamente, Soporte Técnico.',
              timestamp: '2026-06-18 11:15'
            }
          ],
          survey: {
            rating: 5,
            comment: 'Excelente y ágil respuesta. Se solucionó el problema en la misma mañana y ya tenemos el acta visada.',
            completedAt: '2026-06-18'
          }
        },
        {
          id: 'CHT-902341',
          schoolName: activeSchool?.name || 'Colegio de Prueba',
          rbd: activeSchool?.rbd || '10234-8',
          subject: '[Configuración] Coordinación de capacitación y parametrización de Calendario Escolar',
          status: 'Respondido',
          assignedTo: 'Valeria Sotomayor (Mesa de Capacitación SaaS)',
          messages: [
            {
              sender: 'SchoolUser',
              content: 'Agradeceremos coordinar sesión de acompañamiento para la calibración del calendario escolar bajo reglamento Circular N°30. Queremos programar feriados e interferiados y ver las horas de recuperación decretadas.',
              timestamp: '2026-06-19 14:00'
            },
            {
              sender: 'SaaSAdmin',
              content: 'Hola,\n\nCon mucho gusto. Hemos habilitado una franja técnica y agendado una sesión Google Meet para revisar juntos la planificación escolar.\n\nLa sesión quedó agendada para el día lunes a las 11:30 hrs. Adjuntamos indicación y link de conexión.\n\nNos vemos en sala, saludos.',
              timestamp: '2026-06-19 16:45'
            }
          ],
          advancedFollowup: {
            active: true,
            type: 'Meet',
            topic: 'Capacitación y Carga Reglamento Circular N°30',
            date: '2026-06-22',
            time: '11:30',
            details: 'Por favor contar con la copia digital del decreto regional de feriados y suspensiones correspondientes.',
            meetLink: 'https://meet.google.com/abc-defg-hij'
          }
        }
      ];

      // Merge defaults into loaded list (removing possible stub duplicates and saving)
      const nonActiveSchoolTickets = loaded.filter(
        t => t && (t.schoolName || '').toLowerCase().trim() !== activeSchoolNameClean
      );
      loaded = [...defaultTickets, ...nonActiveSchoolTickets];
      localStorage.setItem('school_saas_support_tickets', JSON.stringify(loaded));
    }

    setSupportTickets(loaded);
  };

  useEffect(() => {
    loadTickets();
    
    // Subscribe to platform-wide synchronization events
    const handleUpdate = (e: any) => {
      if (e.detail && e.detail.key === 'school_saas_support_tickets') {
        loadTickets();
      }
    };
    
    window.addEventListener('app-data-saved', handleUpdate as EventListener);
    return () => {
      window.removeEventListener('app-data-saved', handleUpdate as EventListener);
    };
  }, [activeSchool?.name]);

  // Filter school specific tickets
  const schoolTickets = supportTickets.filter(
    t => t && (t.schoolName || '').toLowerCase().trim() === (activeSchool?.name || '').toLowerCase().trim()
  );

  const filteredTickets = schoolTickets.filter(t => {
    if (statusFilter === 'Todos') return true;
    if (statusFilter === 'Abiertos') return t.status === 'Abierto';
    if (statusFilter === 'Respondidos') return t.status === 'Respondido';
    if (statusFilter === 'Cerrados') return t.status === 'Cerrado' || t.status === 'Closed';
    return true;
  });

  const selectedTicket = schoolTickets.find(t => t.id === selectedTicketId);

  // Stats calculation
  const totalCases = schoolTickets.length;
  const openCases = schoolTickets.filter(t => t.status === 'Abierto' || t.status === 'Respondido').length;
  const closedCases = schoolTickets.filter(t => t.status === 'Cerrado' || t.status === 'Closed').length;
  const scheduledMeetings = schoolTickets.filter(t => t.advancedFollowup && t.advancedFollowup.active).length;

  const handleCreateTicket = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSubject.trim() || !newMessage.trim()) {
      alert('⚠️ Por favor complete todos los campos requeridos.');
      return;
    }

    const ticketId = 'TKT-' + Math.floor(100000 + Math.random() * 900000);
    const timestamp = new Date().toISOString().replace('T', ' ').substring(0, 16);

    const newTicket = {
      id: ticketId,
      schoolName: activeSchool?.name || 'Colegio de Prueba',
      rbd: activeSchool?.rbd || '10234-8',
      subject: `[${newCategory}] ${newSubject.trim()}`,
      status: 'Abierto',
      assignedTo: 'Mesa de Ayuda ZenClass',
      messages: [
        {
          sender: 'SchoolUser',
          content: newMessage.trim(),
          timestamp: timestamp
        }
      ]
    };

    const saved = localStorage.getItem('school_saas_support_tickets');
    let currentSaved: any[] = [];
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          currentSaved = parsed;
        }
      } catch (e) {}
    }

    const updated = [newTicket, ...currentSaved];
    setSupportTickets(updated);
    localStorage.setItem('school_saas_support_tickets', JSON.stringify(updated));
    window.dispatchEvent(new CustomEvent('app-data-saved', { detail: { key: 'school_saas_support_tickets' } }));

    // Select the new ticket automatically
    setSelectedTicketId(ticketId);

    // Reset fields
    setNewSubject('');
    setNewMessage('');
    setShowCreateModal(false);
    alert(`🎉 Requerimiento ${ticketId} registrado con éxito.\nUn analista revisará su caso e interactuará con usted mediante esta consola.`);
  };

  const handleSendReply = () => {
    if (!replyText.trim() || !selectedTicketId) return;

    const timestamp = new Date().toISOString().replace('T', ' ').substring(0, 16);
    const newMsg = {
      sender: 'SchoolUser',
      content: replyText.trim(),
      timestamp: timestamp
    };

    const updated = supportTickets.map(t => {
      if (t.id === selectedTicketId) {
        return {
          ...t,
          status: 'Abierto', // Re-open or mark as pending for admin review
          messages: [...(t.messages || []), newMsg]
        };
      }
      return t;
    });

    setSupportTickets(updated);
    localStorage.setItem('school_saas_support_tickets', JSON.stringify(updated));
    window.dispatchEvent(new CustomEvent('app-data-saved', { detail: { key: 'school_saas_support_tickets' } }));
    setReplyText('');
  };

  const handleSubmitSurvey = () => {
    if (!selectedTicketId) return;

    const timestamp = new Date().toISOString().replace('T', ' ').substring(0, 10);
    const updated = supportTickets.map(t => {
      if (t.id === selectedTicketId) {
        return {
          ...t,
          survey: {
            rating: surveyRating,
            comment: surveyComment.trim(),
            completedAt: timestamp
          }
        };
      }
      return t;
    });

    setSupportTickets(updated);
    localStorage.setItem('school_saas_support_tickets', JSON.stringify(updated));
    window.dispatchEvent(new CustomEvent('app-data-saved', { detail: { key: 'school_saas_support_tickets' } }));
    setSurveyComment('');
    alert('⭐️ ¡Muchas gracias! Tu calificación de satisfacción ha sido registrada en nuestros servidores SaaS.');
  };

  return (
    <div className="space-y-6 text-left animate-fade-in" id="colegio-soporte-pane">
      
      {/* Upper banner alert */}
      <div className="bg-slate-100 border border-violet-200 border-l-4 border-l-violet-600 p-4 rounded-2xl text-slate-800 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-slate-200 text-slate-600 rounded-xl">
            <MessageSquare className="w-5 h-5" />
          </div>
          <div>
            <h4 className="font-extrabold text-[13px] tracking-wide uppercase text-slate-900">Centro de Soporte Técnico ZenClass</h4>
            <p className="text-[11px] text-slate-600 leading-relaxed font-medium">
              Revise y gestione en tiempo real el historial de asistencia técnica directa, consulte minutas de soporte, coordine Google Meet o responda sus requerimientos ERP.
            </p>
          </div>
        </div>
      </div>

      {/* KPI Stats Widgets */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 bg-white border border-slate-100 rounded-xl space-y-1">
          <span className="text-[10px] text-slate-400 font-extrabold uppercase tracking-widest block">Total de Solicitudes</span>
          <div className="flex justify-between items-baseline">
            <span className="text-xl font-extrabold text-slate-800">{totalCases}</span>
            <span className="text-[9.5px] bg-slate-100 px-1.5 py-0.5 rounded font-mono font-bold text-slate-500">Tickets</span>
          </div>
        </div>

        <div className="p-4 bg-white border border-slate-100 rounded-xl space-y-1">
          <span className="text-[10px] text-indigo-650 font-extrabold uppercase tracking-widest block">Casos Pendientes</span>
          <div className="flex justify-between items-baseline">
            <span className="text-xl font-extrabold text-indigo-700">{openCases}</span>
            <span className="text-[9.5px] bg-indigo-50 px-1.5 py-0.5 rounded font-mono font-bold text-indigo-600">Activos</span>
          </div>
        </div>

        <div className="p-4 bg-white border border-slate-100 rounded-xl space-y-1">
          <span className="text-[10px] text-emerald-650 font-extrabold uppercase tracking-widest block">Casos Finalizados</span>
          <div className="flex justify-between items-baseline">
            <span className="text-xl font-extrabold text-emerald-700">{closedCases}</span>
            <span className="text-[9.5px] bg-emerald-50 px-1.5 py-0.5 rounded font-mono font-bold text-emerald-600">Archivados</span>
          </div>
        </div>

        <div className="p-4 bg-white border border-slate-100 rounded-xl space-y-1">
          <span className="text-[10px] text-violet-650 font-extrabold uppercase tracking-widest block">Reuniones Agendadas</span>
          <div className="flex justify-between items-baseline">
            <span className="text-xl font-extrabold text-violet-700">{scheduledMeetings}</span>
            <span className="text-[9.5px] bg-violet-50 px-1.5 py-0.5 rounded font-mono font-bold text-violet-650">Google Meet</span>
          </div>
        </div>
      </div>

      {/* Main Layout Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Tickets & History List */}
        <div className="lg:col-span-5 bg-white p-4 rounded-xl border border-slate-100 space-y-4">
          <div className="flex justify-between items-center pb-2 border-b">
            <div>
              <h3 className="font-extrabold text-xs text-slate-800 uppercase tracking-wider flex items-center gap-1">
                📂 Historial de Casos
              </h3>
              <span className="text-[9.5px] text-slate-400 font-mono">Mostrando {filteredTickets.length} de {schoolTickets.length}</span>
            </div>
            <button
              type="button"
              onClick={() => setShowCreateModal(true)}
              className="bg-indigo-650 hover:bg-indigo-700 text-white font-extrabold text-[10.5px] py-1.5 px-3 rounded-lg flex items-center gap-1 transition-all cursor-pointer hover:shadow-2xs active:scale-[0.98]"
            >
              ➕ Nuevo Req.
            </button>
          </div>

          {/* Filters Row */}
          <div className="flex gap-1">
            {(['Todos', 'Abiertos', 'Respondidos', 'Cerrados'] as const).map(f => {
              const active = statusFilter === f;
              return (
                <button
                  key={f}
                  type="button"
                  onClick={() => setStatusFilter(f)}
                  className={`text-[9.5px] px-2 py-1 rounded-md font-bold transition-all cursor-pointer ${
                    active 
                      ? 'bg-slate-850 text-white' 
                      : 'bg-slate-50 text-slate-500 border border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {f}
                </button>
              );
            })}
          </div>

          {/* Tickets List */}
          <div className="space-y-2 max-h-[460px] overflow-y-auto pr-1" id="tickets-history-list-area">
            {schoolTickets.length === 0 ? (
              <div className="p-8 text-center bg-slate-50/50 rounded-xl text-slate-500 text-xs space-y-3 border border-slate-105 flex flex-col items-center justify-center p-6" id="no-tickets-empty-state">
                <AlertCircle className="w-8 h-8 text-slate-300" />
                <p className="font-extrabold text-slate-750">No existen casos de soporte todavía</p>
                <p className="text-[10px] text-slate-400 leading-relaxed max-w-xs">
                  Su establecimiento educacional no registra incidencias ni solicitudes técnicas creadas. Todo el sistema ERP y de firmas se encuentra operativo.
                </p>
              </div>
            ) : filteredTickets.length === 0 ? (
              <div className="p-8 text-center bg-slate-50 rounded-lg text-slate-400 text-xs" id="no-matching-filtered-tickets">
                No se registran solicitudes coincidentes con el filtro.
              </div>
            ) : (
              filteredTickets.map(ticket => {
                const isSelected = ticket.id === selectedTicketId;
                const lastMsg = ticket.messages?.[ticket.messages?.length - 1];
                
                return (
                  <button
                    key={ticket.id}
                    type="button"
                    onClick={() => {
                      setSelectedTicketId(ticket.id);
                      // Clear survey values
                      setSurveyRating(5);
                      setSurveyComment('');
                    }}
                    className={`w-full p-3 text-left rounded-lg border transition-all cursor-pointer ${
                      isSelected 
                        ? 'bg-indigo-50/50 border-indigo-200 ring-1 ring-indigo-200' 
                        : 'bg-slate-50 hover:bg-slate-100 border-slate-200/60'
                    }`}
                  >
                    <div className="flex justify-between items-start gap-1 pb-1">
                      <span className={`text-[9px] font-black font-mono px-1.5 py-0.2 rounded ${
                        ticket.id.startsWith('CHT') ? 'bg-indigo-100 text-indigo-700' : 'bg-slate-200 text-slate-700'
                      }`}>
                        {ticket.id}
                      </span>
                      <span className={`text-[8.5px] font-black px-1.5 py-0.2 rounded select-none ${
                        ticket.status === 'Abierto' ? 'bg-orange-100 text-orange-700 animate-pulse' :
                        ticket.status === 'Respondido' ? 'bg-teal-100 text-teal-700 font-bold' :
                        'bg-slate-205 text-slate-500'
                      }`}>
                        {ticket.status === 'Abierto' ? '🟢 Abierto/Pendiente' :
                         ticket.status === 'Respondido' ? '📩 Respondido (Soporte)' : '🔒 Cerrado'}
                      </span>
                    </div>

                    <h4 className="font-extrabold text-[11px] text-slate-800 line-clamp-1">{ticket.subject}</h4>
                    
                    <div className="flex justify-between items-center text-[9px] text-slate-400 mt-2 font-mono">
                      <span>Agente: <strong className="text-slate-500">{ticket.assignedTo || 'Por Asignar'}</strong></span>
                      <span>{lastMsg ? lastMsg.timestamp : 'Sin mensajes'}</span>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Right Column: Ticket Detail Dialog & Messages & Meet Schedule */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* Active Ticket Console */}
          <div className="bg-white p-4 rounded-xl border border-slate-100 space-y-4">
            <div className="pb-2 border-b flex justify-between items-center">
              <h3 className="font-extrabold text-xs text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                💬 Consola de Mensajes de Soporte
              </h3>
              {selectedTicket && (
                <span className="text-[10px] font-black font-mono bg-slate-100 px-1.5 py-0.5 rounded text-slate-600">
                  ID: {selectedTicket.id}
                </span>
              )}
            </div>

            {selectedTicket ? (
              <div className="space-y-4 text-xs">
                
                {/* Header detail info banner */}
                <div className="p-3 bg-slate-50 rounded-lg border leading-tight space-y-1">
                  <div>Asunto: <strong className="text-slate-800">{selectedTicket.subject}</strong></div>
                  <div className="grid grid-cols-2 gap-2 text-[10px] text-slate-500 pt-1 border-t mt-1">
                    <div>Encargado: <strong className="text-indigo-650">{selectedTicket.assignedTo || 'Vía Directorio'}</strong></div>
                    <div>Prioridad de Atención: <strong className="text-slate-600">Turno de Soporte 24/7</strong></div>
                  </div>
                </div>

                {/* Messages transcript */}
                <div className="space-y-2.5 max-h-[280px] overflow-y-auto pr-1">
                  {(selectedTicket.messages || []).map((msg: any, ix: number) => {
                    const isAdmin = msg.sender === 'SaaSAdmin';
                    return (
                      <div 
                        key={ix}
                        className={`p-2.5 rounded-lg text-[11px] leading-relaxed max-w-[85%] ${
                          isAdmin 
                            ? 'bg-violet-50 text-violet-900 border border-violet-100 ml-auto text-right' 
                            : 'bg-indigo-50/50 text-slate-800 border-l-2 border-indigo-400'
                        }`}
                      >
                        <p className="font-black text-[9.2px] text-slate-450 uppercase mb-0.5 tracking-wider font-mono">
                          {isAdmin ? 'Analista SaaS (Soporte)' : 'Director (Colegio)'} • {msg.timestamp}
                        </p>
                        <p className="whitespace-pre-line font-medium leading-normal">{msg.content}</p>
                      </div>
                    );
                  })}
                </div>

                {/* Submitting surveys for closed cases */}
                {selectedTicket.status === 'Cerrado' ? (
                  <div className="border-t pt-3 space-y-2 bg-amber-50/50 p-3 rounded-lg border border-amber-100 mt-2">
                    <h4 className="font-extrabold text-[11px] text-amber-900 flex items-center gap-1 select-none">
                      ⭐️ Calificación de Satisfacción Técnica Directiva
                    </h4>
                    
                    {selectedTicket.survey ? (
                      <div className="text-[10.5px] space-y-1">
                        <div className="flex gap-1 items-center">
                          <span className="font-bold text-amber-700">Calificación enviada:</span>
                          <div className="flex text-amber-600">
                            {Array.from({ length: selectedTicket.survey.rating }).map((_, i) => (
                              <Star key={i} className="w-3.5 h-3.5 fill-current" />
                            ))}
                          </div>
                          <span className="font-mono text-[9px] text-slate-400">({selectedTicket.survey.rating}/5)</span>
                        </div>
                        {selectedTicket.survey.comment && (
                          <p className="text-slate-700 italic font-medium bg-white/70 p-2 rounded border border-amber-100 mt-1">
                            &quot;{selectedTicket.survey.comment}&quot;
                          </p>
                        )}
                      </div>
                    ) : (
                      <div className="space-y-3 pt-1">
                        <p className="text-[10px] text-slate-500">
                          Este caso se encuentra resuelto y cerrado. Califique el nivel de respuesta y la claridad metodológica brindada.
                        </p>
                        
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-bold text-slate-400 uppercase font-mono">Voto:</span>
                          <div className="flex gap-1">
                            {[1, 2, 3, 4, 5].map(val => (
                              <button
                                key={val}
                                type="button"
                                onClick={() => setSurveyRating(val)}
                                className="p-1 text-slate-350 hover:text-amber-500 transition-colors cursor-pointer"
                              >
                                <Star className={`w-5 h-5 ${surveyRating >= val ? 'fill-amber-400 text-amber-500' : 'text-slate-300'}`} />
                              </button>
                            ))}
                          </div>
                          <span className="text-xs font-black text-amber-800 font-mono">{surveyRating} / 5 Estrellas</span>
                        </div>

                        <div className="space-y-1.5">
                          <input
                            type="text"
                            placeholder="Comentario extra (opcional)..."
                            value={surveyComment}
                            onChange={e => setSurveyComment(e.target.value)}
                            className="w-full bg-white border border-slate-300 p-2 rounded text-[11px] focus:outline-none"
                          />
                          <button
                            type="button"
                            onClick={handleSubmitSurvey}
                            className="px-3.5 py-1 bg-amber-500 hover:bg-amber-600 text-white font-extrabold text-[10px] rounded cursor-pointer transition-colors"
                          >
                            ⭐️ Enviar Calificación
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  /* Reply box for open/active tickets */
                  <div className="border-t pt-3 space-y-2">
                    <textarea
                      rows={2}
                      placeholder="Escriba un mensaje de respuesta técnica o aclaración..."
                      value={replyText}
                      onChange={e => setReplyText(e.target.value)}
                      className="w-full bg-slate-50 focus:bg-white border p-2.5 rounded-lg text-[11px] focus:outline-none focus:border-indigo-500 border-slate-205"
                    />
                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={handleSendReply}
                        className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-black text-[10px] rounded-lg tracking-wider uppercase shadow-3xs hover:shadow-2xs transition-all cursor-pointer flex items-center gap-1"
                      >
                        <Send className="w-3 h-3" /> Responder a Soporte
                      </button>
                    </div>
                  </div>
                )}

              </div>
            ) : schoolTickets.length === 0 ? (
              <div className="p-12 text-center text-slate-500 bg-slate-50 rounded-xl leading-normal text-xs animate-fade-in space-y-4 border border-dashed border-slate-200" id="empty-support-right-placeholder">
                <ShieldCheck className="w-10 h-10 text-emerald-500 mx-auto animate-pulse" />
                <div className="space-y-1">
                  <p className="font-extrabold text-slate-700 text-xs">Mesa de Soporte • Sin Incidentes</p>
                  <p className="text-[10.5px] text-slate-450 leading-relaxed max-w-sm mx-auto">
                    Su establecimiento se encuentra operando en modalidad de alta disponibilidad. No existen casos de soporte todavía ni incidencias abiertas.
                  </p>
                </div>
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => setShowCreateModal(true)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 bg-indigo-650 hover:bg-indigo-700 text-white font-extrabold text-[10.5px] rounded-xl transition-all shadow-xs hover:shadow-xs cursor-pointer hover:scale-[1.01]"
                  >
                    ➕ Registrar un Requerimiento Técnico
                  </button>
                </div>
              </div>
            ) : (
              <div className="p-12 text-center text-slate-400 bg-slate-50 rounded-xl leading-normal text-xs animate-fade-in" id="disconnected-support-right">
                <AlertCircle className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                <p className="font-extrabold text-slate-500">Ficha Informativa Desconectada</p>
                <p className="text-[10px] mt-1 text-slate-400">
                  Seleccione uno de los folios históricos del listado izquierdo para abrir la bitácora de mensajes, evaluar la satisfacción o proveer aclaraciones físicas adicionales.
                </p>
              </div>
            )}
          </div>

          {/* Solution & Resolutions Index Card */}
          <div className="bg-white p-4 rounded-xl border border-slate-100 space-y-3 text-xs">
            <h3 className="font-extrabold text-xs text-slate-800 uppercase tracking-widest flex items-center gap-1">
              <ShieldCheck className="w-4 h-4 text-emerald-600" /> Soluciones Declaradas Recientemente
            </h3>
            <p className="text-[10.5px] text-slate-400">
              Minutas, guías y dictámentes proporcionados por nuestros analistas SaaS para resolver sus incidentes.
            </p>

            <div className="space-y-2">
              {schoolTickets.filter(t => t.status === 'Cerrado' || t.status === 'Respondido').length === 0 ? (
                <div className="p-3 text-center bg-slate-50 rounded text-slate-400 italic text-[10px]">
                  No se registran resoluciones declaradas aún.
                </div>
              ) : (
                schoolTickets
                  .filter(t => t.status === 'Cerrado' || t.status === 'Respondido')
                  .slice(0, 3)
                  .map(ticket => {
                    const lastAdminResolve = (ticket.messages || [])
                      .slice()
                      .reverse()
                      .find((m: any) => m.sender === 'SaaSAdmin');
                    
                    return (
                      <div key={ticket.id} className="p-2.5 bg-emerald-50/20 border border-emerald-100 rounded-lg space-y-1">
                        <div className="flex justify-between items-center text-[9.5px]">
                          <strong className="text-emerald-800 font-mono">{ticket.id} • {ticket.subject}</strong>
                          <span className="text-[8px] bg-emerald-100 text-emerald-800 px-1 rounded font-bold font-mono">Dictamen</span>
                        </div>
                        <p className="text-[10px] text-slate-600 italic line-clamp-2">
                          &quot;{lastAdminResolve ? lastAdminResolve.content : 'Caso canalizado verbalmente.'}&quot;
                        </p>
                      </div>
                    );
                  })
              )}
            </div>
          </div>

          {/* Upcoming Google Meet Meetings Panel */}
          <div className="bg-white p-4 rounded-xl border border-slate-100 space-y-3 text-xs">
            <h3 className="font-extrabold text-xs text-slate-800 uppercase tracking-widest flex items-center gap-1">
              📅 Sesiones de Coordinación y Reuniones Agendadas
            </h3>
            <p className="text-[10px] text-slate-400 leading-normal">
              Aquí figuran las sesiones programadas por soporte para reuniones Google Meet o entrega de asistencia técnica avanzada.
            </p>

            <div className="space-y-3.5 pt-1">
              {schoolTickets.filter(t => t.advancedFollowup && t.advancedFollowup.active).length === 0 ? (
                <div className="p-4 text-center bg-slate-50 text-slate-400 italic rounded text-[10px]">
                  No existen sesiones de Google Meet agendadas para esta escuela.
                </div>
              ) : (
                schoolTickets
                  .filter(t => t.advancedFollowup && t.advancedFollowup.active)
                  .map(ticket => {
                    const fup = ticket.advancedFollowup;
                    return (
                      <div key={ticket.id} className="p-3 bg-violet-50/50 border border-violet-100 rounded-xl space-y-2 animate-fade-in text-[11px]">
                        <div className="flex justify-between items-start gap-1 pb-1 border-b border-violet-100">
                          <div>
                            <span className="text-[9.5px] font-black text-violet-850 block">{fup.topic}</span>
                            <span className="text-[8.5px] text-slate-450 font-mono">Asociado al ticket: {ticket.id}</span>
                          </div>
                          <span className="bg-violet-200 text-violet-800 px-1.5 py-0.5 rounded text-[8.5px] font-black uppercase font-mono tracking-wider shrink-0">
                            {fup.type === 'Meet' ? '💻 Google Meet' : '📬 Correo'}
                          </span>
                        </div>

                        <div className="grid grid-cols-2 gap-2 text-[10.5px]">
                          <div>
                            📅 Fecha de Sesión: <strong className="text-slate-800">{fup.date}</strong>
                          </div>
                          <div>
                            ⏰ Hora de Conexión: <strong className="text-slate-800">{fup.time} hrs</strong>
                          </div>
                        </div>

                        {fup.details && (
                          <p className="text-[10px] text-slate-500 italic bg-white p-1.5 rounded border border-slate-200">
                            <strong>Indicaciones previas:</strong> {fup.details}
                          </p>
                        )}

                        {fup.type === 'Meet' && fup.meetLink && (
                          <div className="pt-1">
                            <a
                              href={fup.meetLink}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="w-full py-1.5 bg-violet-600 hover:bg-violet-700 text-white font-extrabold rounded-lg flex items-center justify-center gap-1 transition-all hover:scale-[1.01] cursor-pointer text-[10px] uppercase shadow-3xs"
                            >
                              <ExternalLink className="w-3.5 h-3.5" /> Ingresar a la Sala Google Meet ({fup.meetLink})
                            </a>
                          </div>
                        )}
                      </div>
                    );
                  })
              )}
            </div>
          </div>

        </div>

      </div>

      {/* Create Ticket Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white rounded-2xl max-w-lg w-full overflow-hidden border border-slate-100 shadow-2xl animate-scale-up text-xs font-sans">
            <div className="p-5 bg-slate-100 border-b border-slate-200 text-slate-800 flex justify-between items-center">
              <div>
                <h3 className="font-extrabold text-[13px] uppercase tracking-wide text-slate-900">📧 Nuevo Requerimiento de Soporte</h3>
                <p className="text-[10px] text-slate-500 mt-0.5">Mesa Directiva Directa de Ayuda ZenClass</p>
              </div>
              <button 
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="text-slate-500 hover:text-slate-800 font-black text-sm p-1 hover:bg-slate-200 rounded cursor-pointer transition-colors"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateTicket} className="p-6 space-y-4">
              <div>
                <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-widest mb-1.5">
                  Establecimiento Solicitante
                </label>
                <div className="p-2.5 bg-slate-50 border rounded-lg text-slate-600 font-bold select-none">
                  🏫 {activeSchool?.name} (RBD: {activeSchool?.rbd || '10234-8'})
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-widest mb-1.5">
                    Categoría del Problema *
                  </label>
                  <select
                    value={newCategory}
                    onChange={e => setNewCategory(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:outline-indigo-500 font-bold text-slate-700"
                  >
                    <option value="Soporte General">Soporte General</option>
                    <option value="Libro Digital">Libro Digital</option>
                    <option value="Matrículas & Fichas">Matrículas & Fichas</option>
                    <option value="Asistencia & Horarios">Asistencia & Horarios</option>
                    <option value="Finanzas & Cobranzas">Finanzas & Cobranzas</option>
                    <option value="Reglamento PIE">Reglamento PIE</option>
                    <option value="Convivencia Escolar">Convivencia Escolar</option>
                    <option value="Control de Acceso Biométrico">Control de Acceso Biométrico</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-widest mb-1.5">
                    Rango de Urgencia *
                  </label>
                  <select
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:outline-indigo-500 font-bold text-slate-705"
                  >
                    <option value="Media">Urgencia Media (Turno de Oficina)</option>
                    <option value="Baja">Consulta General / Aclaración</option>
                    <option value="Alta">Urgencia Alta (Bloquea firma o actas)</option>
                    <option value="Critica">SLA Crítico (Caída de servicio)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-widest mb-1.5">
                  Asunto Resumido *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ej: Falla al firmar actas con clave única en 2° Medio B"
                  value={newSubject}
                  onChange={e => setNewSubject(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-505 text-xs font-semibold"
                />
              </div>

              <div>
                <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-widest mb-1.5">
                  Descripción Detallada e Incidentes Relacionados *
                </label>
                <textarea
                  required
                  rows={4}
                  placeholder="Describa rigurosamente el incidente, los nombres de los alumnos/funcionarios afectados y pasos para reproducirlo..."
                  value={newMessage}
                  onChange={e => setNewMessage(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-505 text-xs leading-relaxed font-sans"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t mt-4">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl cursor-pointer transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-indigo-650 hover:bg-indigo-700 text-white font-extrabold rounded-xl shadow-xs transition-colors cursor-pointer"
                >
                  🚀 Emitir Requerimiento
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
