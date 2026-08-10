import React, { useState, useEffect } from 'react';
import { InternalNotification, Worker, Course, MineducEnrollmentEntry, UserRole, RoleMessagingPolicy } from '../types';
import { loadFromStorage, saveToStorage } from '../data';
import { 
  Inbox, 
  Send, 
  Calendar, 
  AlertTriangle, 
  Settings, 
  Plus, 
  Search, 
  ChevronDown, 
  Trash2, 
  CheckCircle, 
  Clock, 
  MapPin, 
  Check, 
  X, 
  FileText, 
  User, 
  Users, 
  ArrowRight, 
  Reply, 
  Info, 
  Sliders, 
  Mail, 
  MailOpen, 
  Bell, 
  Star, 
  Sparkles, 
  Paperclip, 
  AlertCircle,
  HelpCircle,
  ShieldCheck,
  Building,
  UserCheck
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface NotificacionesProps {
  notifications: InternalNotification[];
  setNotifications: React.Dispatch<React.SetStateAction<InternalNotification[]>>;
  workers: Worker[];
  courses: Course[];
  students: MineducEnrollmentEntry[];
  activeRole: string;
  currentUserId: string;
  currentUserName: string;
}

export default function NotificacionesInternas({
  notifications,
  setNotifications,
  workers,
  courses,
  students,
  activeRole,
  currentUserId,
  currentUserName
}: NotificacionesProps) {
  
  // 1. DYNAMIC MESSAGING POLICIES (LOAD & SAVE IN REAL TIME)
  const [dynamicPolicies, setDynamicPolicies] = useState<RoleMessagingPolicy[]>(() => {
    return loadFromStorage<RoleMessagingPolicy[]>('school_config_messaging_roles_v2', [
      {
        role: 'Sostenedor',
        canSend: true,
        scope: 'global',
        allowedTargets: { todos: true, cursos: true, estudiantes: true, apoderados: true, colegio_roles: true, trabajadores: true }
      },
      {
        role: 'Director',
        canSend: true,
        scope: 'global',
        allowedTargets: { todos: true, cursos: true, estudiantes: true, apoderados: true, colegio_roles: true, trabajadores: true }
      },
      {
        role: 'UTP',
        canSend: true,
        scope: 'global',
        allowedTargets: { todos: true, cursos: true, estudiantes: true, apoderados: true, colegio_roles: true, trabajadores: true }
      },
      {
        role: 'Finanzas',
        canSend: true,
        scope: 'global',
        allowedTargets: { todos: true, cursos: true, estudiantes: false, apoderados: true, colegio_roles: true, trabajadores: true }
      },
      {
        role: 'Profesor',
        canSend: true,
        scope: 'jefatura',
        allowedTargets: { todos: false, cursos: true, estudiantes: true, apoderados: true, colegio_roles: false, trabajadores: false }
      },
      {
        role: 'EspecialistaPIE',
        canSend: true,
        scope: 'custom',
        allowedTargets: { todos: false, cursos: true, estudiantes: true, apoderados: true, colegio_roles: true, trabajadores: true }
      },
      {
        role: 'Convivencia',
        canSend: true,
        scope: 'global',
        allowedTargets: { todos: true, cursos: true, estudiantes: true, apoderados: true, colegio_roles: true, trabajadores: true }
      },
      {
        role: 'Estudiante',
        canSend: false,
        scope: 'custom',
        allowedTargets: { todos: false, cursos: false, estudiantes: false, apoderados: false, colegio_roles: false, trabajadores: false }
      },
      {
        role: 'Apoderado',
        canSend: false,
        scope: 'custom',
        allowedTargets: { todos: false, cursos: false, estudiantes: false, apoderados: false, colegio_roles: false, trabajadores: false }
      }
    ]);
  });

  // Save changes to policies
  const handleSavePolicies = (updated: RoleMessagingPolicy[]) => {
    setDynamicPolicies(updated);
    saveToStorage('school_config_messaging_roles_v2', updated);
    alert('🎯 Configuración de políticas de mensajería actualizada con éxito.');
  };

  // Get active user's messaging policy
  const myPolicy = dynamicPolicies.find(p => p.role === activeRole) || {
    role: activeRole as UserRole,
    canSend: activeRole !== 'Estudiante' && activeRole !== 'Apoderado',
    scope: activeRole === 'Profesor' ? 'jefatura' : 'global',
    allowedTargets: { todos: true, cursos: true, estudiantes: true, apoderados: true, colegio_roles: true, trabajadores: true }
  };

  const isTeacherRestricted = myPolicy.scope === 'jefatura';
  const teacherJefaturaCourseName = '1° Básico'; // Hardcoded for demo consistency

  // 2. EMAIL FOLDER & VIEW STATE
  const [activeFolder, setActiveFolder] = useState<'inbox' | 'sent' | 'citaciones'>('inbox');
  const [selectedEmailId, setSelectedEmailId] = useState<string | null>(null);
  const [isComposing, setIsComposing] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedEmailTypeFilter, setSelectedEmailTypeFilter] = useState<'all' | 'normal' | 'citacion'>('all');

  // 3. COMPOSE FORM STATE
  const [receiverType, setReceiverType] = useState<
    | 'todos' 
    | 'curso-alumnos' 
    | 'curso-apoderados' 
    | 'individual-estudiante' 
    | 'individual-apoderado' 
    | 'individual-trabajador'
    | 'rol-trabajadores'
    | 'personalizado-trabajadores'
  >('todos');

  const [targetCourse, setTargetCourse] = useState(courses[0]?.name || '1° Básico');
  const [targetStudentId, setTargetStudentId] = useState('');
  const [targetWorkerId, setTargetWorkerId] = useState('');
  const [targetRole, setTargetRole] = useState<string>('Profesor');
  const [selectedWorkerIds, setSelectedWorkerIds] = useState<string[]>([]);
  const [composeTitle, setComposeTitle] = useState('');
  const [composeContent, setComposeContent] = useState('');
  const [msgType, setMsgType] = useState<'normal' | 'citacion'>('normal');

  // Citación specifics
  const [citacionDate, setCitacionDate] = useState('');
  const [citacionTime, setCitacionTime] = useState('');
  const [citacionPlace, setCitacionPlace] = useState('Oficina de Dirección');

  // Selected config role in policies
  const [configSelectedRole, setConfigSelectedRole] = useState<string>(activeRole);

  // 4. DEFIING ACTIVE USER CONTEXT (Simulation Removed)
  const [declineFeedback, setDeclineFeedback] = useState('');
  const [showDeclineFormId, setShowDeclineFormId] = useState<string | null>(null);

  // Filter students / workers for target choices
  const validStudents = students.filter(s => !s.isDeleted);
  const validTutors = students.filter(s => s.tutorName && !s.isDeleted);
  const validWorkers = workers.filter(w => w.status === 'Activo');

  // Adjust placeholder insertions
  const insertPlaceholder = (placeholder: string) => {
    let textToInsert = '';
    const selectedStudent = students.find(s => s.id === targetStudentId);
    const selectedWorker = workers.find(w => w.id === targetWorkerId);

    if (placeholder === '{estudiante_nombre}') {
      textToInsert = selectedStudent ? selectedStudent.studentName : '[Nombre Estudiante]';
    } else if (placeholder === '{apoderado_nombre}') {
      textToInsert = selectedStudent ? (selectedStudent.tutorName || 'Apoderado') : '[Nombre Apoderado]';
    } else if (placeholder === '{curso}') {
      textToInsert = selectedStudent ? (selectedStudent.grade || 'N/A') : '[Curso]';
    } else if (placeholder === '{trabajador_nombre}') {
      textToInsert = selectedWorker ? selectedWorker.name : '[Nombre Funcionario]';
    } else if (placeholder === '{trabajador_cargo}') {
      textToInsert = selectedWorker ? (selectedWorker.position || selectedWorker.role) : '[Cargo]';
    }

    setComposeContent(prev => prev + ' ' + textToInsert);
  };

  // Switch Recipient target dropdown options depending on policy targets
  useEffect(() => {
    if (isComposing) {
      if (myPolicy.allowedTargets.todos && !isTeacherRestricted) {
        setReceiverType('todos');
      } else if (myPolicy.allowedTargets.cursos) {
        setReceiverType('curso-alumnos');
      } else if (myPolicy.allowedTargets.estudiantes) {
        setReceiverType('individual-estudiante');
      } else {
        setReceiverType('individual-trabajador');
      }
    }
  }, [msgType, isComposing]);

  const userContext = {
    id: currentUserId,
    name: currentUserName,
    role: activeRole,
    isSimulated: false
  };

  // 5. EMAIL LIST FILTERING ACCORDING TO FOLDER AND CONTEXT
  const getEmailsForContext = () => {
    const isSentFolder = activeFolder === 'sent';
    
    return notifications.filter(not => {
      // 1. Sent emails
      if (isSentFolder) {
        return not.senderId === userContext.id;
      }

      // 2. Received emails
      const isNotSentByMe = not.senderId !== userContext.id;
      if (!isNotSentByMe) return false;

      // Check folders filters
      if (activeFolder === 'citaciones' && not.msgType !== 'citacion') return false;

      // Filter by recipient target matching
      if (userContext.role === 'Estudiante') {
        const studentId = userContext.id;
        const studentGrade = (userContext as any).grade;
        return not.receiverId === 'todos' || 
               not.receiverId === studentId || 
               not.receiverId === `CURSO-ALUMNOS-${studentGrade}`;
      }

      if (userContext.role === 'Apoderado') {
        const studentId = (userContext as any).studentId;
        const studentGrade = (userContext as any).grade;
        return not.receiverId === 'todos' || 
               not.receiverId === `APODERADO-${studentId}` || 
               not.receiverId === `CURSO-APODERADOS-${studentGrade}`;
      }

      // Workers / Employees
      const isCustomTargeted = not.receiverId.startsWith('CUSTOM-WORKERS-') && 
                               not.receiverId.replace('CUSTOM-WORKERS-', '').split(',').includes(userContext.id);

      return not.receiverId === 'todos' || 
             not.receiverId === userContext.id || 
             not.receiverId === `ROL-${userContext.role}` ||
             isCustomTargeted;
    });
  };

  const currentFolderEmails = getEmailsForContext();

  // Apply search query and category filters on the current folder list
  const filteredEmails = currentFolderEmails.filter(email => {
    const matchesSearch = email.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          email.content.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          email.senderName.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          email.receiverName.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesType = selectedEmailTypeFilter === 'all' || email.msgType === selectedEmailTypeFilter;
    
    return matchesSearch && matchesType;
  });

  // Calculate unread counts
  const getUnreadCount = () => {
    return notifications.filter(not => {
      const isNotSentByMe = not.senderId !== userContext.id;
      if (!isNotSentByMe) return false;

      const isReadByMe = (not.isReadBy || []).includes(userContext.id);
      if (isReadByMe) return false;

      // Matches recipient
      if (userContext.role === 'Estudiante') {
        return not.receiverId === 'todos' || not.receiverId === userContext.id || not.receiverId === `CURSO-ALUMNOS-${(userContext as any).grade}`;
      }
      if (userContext.role === 'Apoderado') {
        return not.receiverId === 'todos' || not.receiverId === `APODERADO-${(userContext as any).studentId}` || not.receiverId === `CURSO-APODERADOS-${(userContext as any).grade}`;
      }
      const isCustomTargeted = not.receiverId.startsWith('CUSTOM-WORKERS-') && not.receiverId.replace('CUSTOM-WORKERS-', '').split(',').includes(userContext.id);
      return not.receiverId === 'todos' || not.receiverId === userContext.id || not.receiverId === `ROL-${userContext.role}` || isCustomTargeted;
    }).length;
  };

  const unreadCount = getUnreadCount();

  // Find active email object
  const activeEmail = notifications.find(e => e.id === selectedEmailId);

  // Set default first email on folder switch
  useEffect(() => {
    if (filteredEmails.length > 0) {
      setSelectedEmailId(filteredEmails[0].id);
    } else {
      setSelectedEmailId(null);
    }
    setIsComposing(false);
  }, [activeFolder]);

  // Mark active email as read automatically
  useEffect(() => {
    if (activeEmail && activeFolder !== 'sent') {
      const isReadByMe = (activeEmail.isReadBy || []).includes(userContext.id);
      if (!isReadByMe) {
        setNotifications(prev => prev.map(not => {
          if (not.id !== activeEmail.id) return not;
          return {
            ...not,
            isReadBy: [...(not.isReadBy || []), userContext.id]
          };
        }));
      }
    }
  }, [selectedEmailId]);

  // 6. ACTION HANDLERS
  const handleComposeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!composeTitle.trim() || !composeContent.trim()) {
      alert('Por favor complete el asunto y cuerpo del correo.');
      return;
    }

    let resolvedReceiverId = 'todos';
    let resolvedReceiverName = 'Toda la Comunidad';
    let actualMsgType: 'normal' | 'citacion' = msgType;

    if (receiverType === 'todos') {
      resolvedReceiverId = 'todos';
      resolvedReceiverName = 'Toda la Comunidad ZenClass';
    } else if (receiverType === 'curso-alumnos') {
      resolvedReceiverId = `CURSO-ALUMNOS-${targetCourse}`;
      resolvedReceiverName = `Alumnos de: ${targetCourse}`;
    } else if (receiverType === 'curso-apoderados') {
      resolvedReceiverId = `CURSO-APODERADOS-${targetCourse}`;
      resolvedReceiverName = `Apoderados de: ${targetCourse}`;
    } else if (receiverType === 'individual-estudiante') {
      const s = students.find(x => x.id === targetStudentId);
      if (!s) {
        alert('Seleccione un estudiante válido.');
        return;
      }
      resolvedReceiverId = s.id;
      resolvedReceiverName = `Estudiante: ${s.studentName}`;
    } else if (receiverType === 'individual-apoderado') {
      const s = students.find(x => x.id === targetStudentId);
      if (!s) {
        alert('Seleccione un estudiante.');
        return;
      }
      resolvedReceiverId = `APODERADO-${s.id}`;
      resolvedReceiverName = `Apoderado: ${s.tutorName} (Tutor de ${s.studentName})`;
    } else if (receiverType === 'individual-trabajador') {
      const w = workers.find(x => x.id === targetWorkerId);
      if (!w) {
        alert('Seleccione un funcionario.');
        return;
      }
      resolvedReceiverId = w.id;
      resolvedReceiverName = `Colaborador: ${w.name} (${w.position || w.role})`;
    } else if (receiverType === 'rol-trabajadores') {
      resolvedReceiverId = `ROL-${targetRole}`;
      resolvedReceiverName = `Personal Estamento: ${targetRole}`;
    } else if (receiverType === 'personalizado-trabajadores') {
      if (selectedWorkerIds.length === 0) {
        alert('Seleccione al menos un funcionario.');
        return;
      }
      resolvedReceiverId = `CUSTOM-WORKERS-${selectedWorkerIds.join(',')}`;
      const names = workers.filter(w => selectedWorkerIds.includes(w.id)).map(w => w.name).slice(0, 2).join(', ');
      resolvedReceiverName = `Funcionarios: ${names}${selectedWorkerIds.length > 2 ? ` (+${selectedWorkerIds.length - 2} más)` : ''}`;
    }

    const newMail: InternalNotification = {
      id: `NOT-${Math.floor(1000 + Math.random() * 9000)}`,
      senderId: userContext.id,
      senderName: userContext.name || 'Coordinación',
      senderRole: userContext.role,
      receiverId: resolvedReceiverId,
      receiverName: resolvedReceiverName,
      title: composeTitle,
      content: composeContent,
      date: new Date().toISOString().split('T')[0],
      isReadBy: [userContext.id],
      msgType: actualMsgType,
      citacionDate: actualMsgType === 'citacion' ? citacionDate : undefined,
      citacionTime: actualMsgType === 'citacion' ? citacionTime : undefined,
      citacionPlace: actualMsgType === 'citacion' ? citacionPlace : undefined,
      citacionStatus: actualMsgType === 'citacion' ? 'pendiente' : undefined
    };

    setNotifications(prev => [newMail, ...prev]);
    
    // Clear state
    setComposeTitle('');
    setComposeContent('');
    setCitacionDate('');
    setCitacionTime('');
    setIsComposing(false);
    setActiveFolder('sent');
    setSelectedEmailId(newMail.id);

    alert(`📨 Correo interno despachado con éxito.`);
  };

  const handleUpdateCitacionStatus = (mailId: string, status: 'confirmado' | 'rechazado', feedback?: string) => {
    setNotifications(prev => prev.map(not => {
      if (not.id !== mailId) return not;
      return {
        ...not,
        citacionStatus: status,
        citacionFeedback: feedback || undefined
      };
    }));
    alert(`📢 Estatus de la citación guardado como: ${status.toUpperCase()}`);
  };

  const handleDeleteEmail = (mailId: string) => {
    if (window.confirm('¿Desea eliminar permanentemente este correo?')) {
      setNotifications(prev => prev.filter(e => e.id !== mailId));
      setSelectedEmailId(null);
    }
  };

  const getBadgeStyles = (type?: string) => {
    switch (type) {
      case 'citacion': return 'bg-amber-50 text-amber-800 border-amber-200';
      case 'atraso': return 'bg-orange-50 text-orange-850 border-orange-200';
      case 'inasistencia': return 'bg-rose-50 text-rose-800 border-rose-200';
      default: return 'bg-indigo-50 text-indigo-850 border-indigo-200';
    }
  };

  const getLabelText = (type?: string) => {
    switch (type) {
      case 'citacion': return '📅 Citación';
      case 'atraso': return '⚠️ Atraso';
      case 'inasistencia': return '🔴 Ausencia';
      default: return '✉️ Mensaje';
    }
  };

  return (
    <div className="bg-white border border-slate-200/80 rounded-3xl overflow-hidden shadow-xl grid grid-cols-12 text-slate-800 font-sans min-h-[780px] text-xs antialiased" id="email-client-container">
      
      {/* COLUMN 1: LEFT SIDEBAR (Folders, Compose, Active User Info) */}
      <div className="col-span-12 lg:col-span-3 border-r border-slate-100 bg-slate-50/40 flex flex-col p-5 space-y-6 select-none" id="email-sidebar">
        
        {/* COMPOSE BUTTON */}
        {myPolicy.canSend ? (
          <button
            type="button"
            onClick={() => {
              setIsComposing(true);
              setSelectedEmailId(null);
            }}
            className="w-full bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-750 text-white font-black py-3.5 px-4 rounded-2xl flex items-center justify-center gap-2 shadow-md shadow-indigo-200/50 hover:shadow-lg hover:shadow-indigo-300/50 transition-all duration-200 cursor-pointer hover:-translate-y-0.5 active:translate-y-0"
            id="email-compose-btn"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" /> Redactar Correo
          </button>
        ) : (
          <div className="bg-slate-100/80 text-slate-500 rounded-2xl p-4 text-center border border-slate-200/40 font-semibold text-[10.5px] leading-relaxed shadow-3xs">
            🔏 Perfil de recepción activo para el estamento <strong>{activeRole}</strong>.
          </div>
        )}

        {/* FOLDERS LIST */}
        <div className="space-y-2 flex-1" id="email-folders">
          <span className="block text-[9.5px] font-black text-slate-400 uppercase tracking-widest pl-3 mb-2.5 font-mono">
            Carpetas
          </span>

          <button
            type="button"
            onClick={() => {
              setActiveFolder('inbox');
              setSelectedEmailTypeFilter('all');
            }}
            className={`w-full flex items-center justify-between px-3.5 py-3 rounded-xl font-extrabold text-left transition-all duration-200 cursor-pointer ${
              activeFolder === 'inbox' 
                ? 'bg-indigo-50/60 text-indigo-750 shadow-3xs border border-indigo-100/50' 
                : 'text-slate-600 hover:bg-slate-100/80 hover:text-slate-900'
            }`}
          >
            <div className="flex items-center gap-3">
              <Inbox className={`w-4 h-4 ${activeFolder === 'inbox' ? 'text-indigo-650' : 'text-slate-400'}`} />
              <span>Bandeja de Entrada</span>
            </div>
            {unreadCount > 0 && (
              <span className="bg-indigo-600 text-white font-black text-[9px] px-2 py-0.5 rounded-full min-w-[20px] text-center shadow-3xs">
                {unreadCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveFolder('sent');
              setSelectedEmailTypeFilter('all');
            }}
            className={`w-full flex items-center justify-between px-3.5 py-3 rounded-xl font-extrabold text-left transition-all duration-200 cursor-pointer ${
              activeFolder === 'sent' 
                ? 'bg-indigo-50/60 text-indigo-750 shadow-3xs border border-indigo-100/50' 
                : 'text-slate-600 hover:bg-slate-100/80 hover:text-slate-900'
            }`}
          >
            <div className="flex items-center gap-3">
              <Send className={`w-4 h-4 ${activeFolder === 'sent' ? 'text-indigo-650' : 'text-slate-400'}`} />
              <span>Enviados</span>
            </div>
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveFolder('citaciones');
              setSelectedEmailTypeFilter('all');
            }}
            className={`w-full flex items-center justify-between px-3.5 py-3 rounded-xl font-extrabold text-left transition-all duration-200 cursor-pointer ${
              activeFolder === 'citaciones' 
                ? 'bg-indigo-50/60 text-indigo-750 shadow-3xs border border-indigo-100/50' 
                : 'text-slate-600 hover:bg-slate-100/80 hover:text-slate-900'
            }`}
          >
            <div className="flex items-center gap-3">
              <Calendar className={`w-4 h-4 ${activeFolder === 'citaciones' ? 'text-indigo-650' : 'text-slate-400'}`} />
              <span>Citaciones</span>
            </div>
            {notifications.filter(x => x.msgType === 'citacion' && x.senderId !== userContext.id && !(x.isReadBy || []).includes(userContext.id)).length > 0 && (
              <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse shrink-0 mr-1 shadow-3xs" />
            )}
          </button>
        </div>

        {/* CURRENT USER PROFILE CARD */}
        <div className="bg-gradient-to-br from-slate-900 to-slate-800 text-white rounded-2xl p-4 shadow-md border border-slate-700/30 space-y-3" id="email-user-profile-card">
          <div className="flex items-center justify-between">
            <span className="text-[9px] font-black text-indigo-300 uppercase tracking-widest block font-mono">
              👤 Sesión Activa
            </span>
            <span className="flex items-center gap-1 bg-emerald-500/20 text-emerald-450 text-[8px] font-black uppercase tracking-wider px-1.5 py-0.5 rounded-full border border-emerald-500/35">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse shrink-0" />
              Conectado
            </span>
          </div>
          <div className="flex items-center gap-3 pt-1 border-t border-slate-700/50">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-550 to-violet-650 flex items-center justify-center text-xs font-black uppercase text-white shadow-md shadow-indigo-950/40 shrink-0">
              {userContext.name.substring(0, 2)}
            </div>
            <div className="min-w-0 flex-1">
              <span className="font-extrabold text-[11.5px] block truncate text-slate-550 leading-tight">
                {userContext.name}
              </span>
              <span className="block text-indigo-300 font-bold text-[9.5px] mt-0.5">
                {userContext.role}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* COLUMN 2: MIDDLE COLUMN (Email Listing Pane) */}
      <div className="col-span-12 md:col-span-5 lg:col-span-4 border-r border-slate-150 flex flex-col h-full bg-white" id="email-list-pane">
        
        {/* SEARCH AND FILTERS HEADER */}
        <div className="p-4 border-b border-slate-100 space-y-3 bg-slate-50/50">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="text"
              placeholder="Buscar por asunto, contenido..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="w-full bg-white border border-slate-200/80 rounded-2xl pl-10 pr-4 py-2.5 text-xs focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500 focus:outline-none transition-all placeholder-slate-400 text-slate-800 font-medium"
            />
          </div>

          {/* Quick type filter tabs */}
          <div className="flex gap-1.5 overflow-x-auto no-scrollbar select-none pt-0.5 pb-1">
            {[
              { id: 'all', label: 'Todos' },
              { id: 'normal', label: 'Comunes' },
              { id: 'citacion', label: 'Citaciones' }
            ].map(tab => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSelectedEmailTypeFilter(tab.id as any)}
                className={`px-3 py-1.5 text-[10px] font-black rounded-lg border transition-all cursor-pointer shrink-0 ${
                  selectedEmailTypeFilter === tab.id
                    ? 'bg-slate-900 text-white border-slate-900 shadow-3xs'
                    : 'bg-white text-slate-600 border-slate-200/60 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* EMAILS SCROLL LIST */}
        <div className="flex-1 overflow-y-auto divide-y divide-slate-100/60" id="email-list-scroll">
          {filteredEmails.length === 0 ? (
            <div className="py-24 text-center text-slate-450 select-none space-y-2.5">
              <div className="w-14 h-14 bg-slate-50 rounded-2xl flex items-center justify-center mx-auto border border-slate-200/40">
                <MailOpen className="w-6 h-6 text-slate-350" />
              </div>
              <div>
                <p className="font-extrabold text-slate-700 text-xs">Buzón Vacío</p>
                <p className="text-[10px] text-slate-400 mt-1 max-w-[210px] mx-auto leading-normal">
                  No se registran comunicados que coincidan con este filtro.
                </p>
              </div>
            </div>
          ) : (
            filteredEmails.map(mail => {
              const isSelected = selectedEmailId === mail.id;
              const isReadByMe = (mail.isReadBy || []).includes(userContext.id) || activeFolder === 'sent';
              const excerpt = mail.content.replace(/\n/g, ' ').substring(0, 52);

              return (
                <div
                  key={mail.id}
                  onClick={() => {
                    setSelectedEmailId(mail.id);
                    setIsComposing(false);
                  }}
                  className={`p-4 text-left cursor-pointer transition-all border-l-4 relative flex gap-3.5 ${
                    isSelected 
                      ? 'bg-indigo-50/30 border-l-indigo-600 shadow-3xs' 
                      : isReadByMe 
                        ? 'border-l-transparent hover:bg-slate-50/50' 
                        : 'bg-indigo-50/5 border-l-sky-500 font-extrabold'
                  }`}
                >
                  {/* Category icon indicator */}
                  <div className={`w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 self-start mt-0.5 shadow-3xs transition-all ${
                    isSelected ? 'bg-white border-indigo-200' : 'bg-slate-50 border-slate-100'
                  }`}>
                    <span className="text-sm">
                      {mail.msgType === 'citacion' ? '📅' : mail.msgType === 'atraso' ? '⏱️' : mail.msgType === 'inasistencia' ? '🔴' : '✉️'}
                    </span>
                  </div>

                  {/* Text details */}
                  <div className="flex-1 min-w-0 space-y-1">
                    <div className="flex items-center justify-between gap-2 select-none">
                      <span className={`truncate text-[11px] ${!isReadByMe ? 'text-slate-900 font-black' : 'text-slate-650 font-extrabold'}`}>
                        {activeFolder === 'sent' ? `Para: ${mail.receiverName}` : mail.senderName}
                      </span>
                      <span className="text-[9.5px] text-slate-400 font-mono font-medium shrink-0">
                        {mail.date}
                      </span>
                    </div>

                    <h4 className={`text-xs truncate leading-snug ${!isReadByMe ? 'text-slate-950 font-black' : 'text-slate-800 font-bold'}`}>
                      {mail.title}
                    </h4>

                    <p className="text-[10.5px] text-slate-500 truncate leading-relaxed">
                      {excerpt}...
                    </p>

                    <div className="flex items-center justify-between pt-1 select-none">
                      <span className={`px-2 py-0.5 rounded-md text-[8.5px] font-black border uppercase tracking-wider ${getBadgeStyles(mail.msgType)}`}>
                        {getLabelText(mail.msgType)}
                      </span>

                      {!isReadByMe && (
                        <span className="w-2.5 h-2.5 rounded-full bg-sky-500 shrink-0 shadow-sm animate-pulse" title="No leído" />
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* COLUMN 3: RIGHT VIEW PANE (Email Detail Viewer / Compose Editor / Configuration Workspace) */}
      <div className="col-span-12 md:col-span-7 lg:col-span-5 flex flex-col bg-slate-50/50" id="email-view-pane">
        
        {/* VIEW TYPE 1: COMPOSE PANEL */}
        {isComposing ? (
          <form onSubmit={handleComposeSubmit} className="flex flex-col h-full bg-white p-6 space-y-5 overflow-y-auto text-left" id="email-compose-form">
            {/* Header */}
            <div className="flex justify-between items-center pb-3 border-b border-slate-100">
              <div className="space-y-0.5">
                <span className="text-[9.5px] font-black text-indigo-600 uppercase tracking-widest block font-mono">
                  📬 Nuevo Mensaje Institucional
                </span>
                <h3 className="text-sm font-black text-slate-900 flex items-center gap-2">
                  <Plus className="w-4.5 h-4.5 text-indigo-600" />
                  Redactar Comunicación
                </h3>
              </div>
              <button
                type="button"
                onClick={() => {
                  setIsComposing(false);
                  if (filteredEmails.length > 0) setSelectedEmailId(filteredEmails[0].id);
                }}
                className="text-slate-400 hover:text-rose-600 hover:bg-rose-50 p-2 rounded-xl transition-all cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* MESSAGE CATEGORY SELECTION CARDS */}
            <div className="space-y-2">
              <span className="block text-[9.5px] font-black text-slate-400 uppercase tracking-widest pl-0.5 font-mono">
                1. Seleccione Categoría del Comunicado
              </span>
              <div className="grid grid-cols-2 gap-2.5">
                {[
                  { id: 'normal', label: 'Mensaje Normal', desc: 'Comunicados, circulares o avisos generales.', emoji: '✉️', color: 'border-blue-150 hover:bg-blue-50/10' },
                  { id: 'citacion', label: 'Citación Formal', desc: 'Reuniones de apoderados o entrevistas.', emoji: '📅', color: 'border-amber-150 hover:bg-amber-50/10' }
                ].map(typeOpt => {
                  const isActive = msgType === typeOpt.id;
                  return (
                    <button
                      key={typeOpt.id}
                      type="button"
                      onClick={() => setMsgType(typeOpt.id as any)}
                      className={`p-3 text-left rounded-2xl border transition-all cursor-pointer flex gap-3 ${
                        isActive
                          ? 'bg-indigo-600 text-white border-indigo-650 shadow-sm shadow-indigo-200 hover:bg-indigo-650'
                          : `bg-slate-50/50 text-slate-700 border-slate-200 ${typeOpt.color}`
                      }`}
                    >
                      <span className="text-xl self-start mt-0.5">{typeOpt.emoji}</span>
                      <div className="min-w-0">
                        <span className={`block text-xs font-black truncate leading-tight ${isActive ? 'text-white' : 'text-slate-900'}`}>
                          {typeOpt.label}
                        </span>
                        <span className={`block text-[9.5px] leading-tight mt-0.5 ${isActive ? 'text-indigo-150 font-medium' : 'text-slate-450'}`}>
                          {typeOpt.desc}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* TARGET RECIPIENTS SECTION */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 bg-slate-50/50 border border-slate-200/40 p-4 rounded-2xl">
              <div>
                <label className="block text-slate-700 font-extrabold text-[10.5px] mb-1.5">Enviar A: *</label>
                <select
                  value={receiverType}
                  onChange={e => {
                    setReceiverType(e.target.value as any);
                    setTargetStudentId('');
                    setTargetWorkerId('');
                    setSelectedWorkerIds([]);
                  }}
                  className="w-full bg-white border border-slate-250 rounded-xl p-2.5 font-bold text-slate-800 focus:outline-none text-xs shadow-3xs"
                >
                  {myPolicy.allowedTargets.todos && !isTeacherRestricted && (
                    <option value="todos">🌍 Toda la Comunidad (Global)</option>
                  )}
                  {myPolicy.allowedTargets.cursos && (
                    <>
                      <option value="curso-alumnos">👨‍🎓 Alumnos de un Curso</option>
                      <option value="curso-apoderados">👪 Apoderados de un Curso</option>
                    </>
                  )}
                  {myPolicy.allowedTargets.estudiantes && (
                    <option value="individual-estudiante">👤 Estudiante Específico</option>
                  )}
                  {myPolicy.allowedTargets.apoderados && (
                    <option value="individual-apoderado">🤱 Apoderado de Alumno</option>
                  )}
                  {myPolicy.allowedTargets.colegio_roles && (
                    <option value="rol-trabajadores">👥 Por Rol Estamento</option>
                  )}
                  {myPolicy.allowedTargets.trabajadores && (
                    <>
                      <option value="individual-trabajador">👷 Funcionario / Colega</option>
                      <option value="personalizado-trabajadores">🎭 Selección de Funcionarios</option>
                    </>
                  )}
                </select>
              </div>

              {/* DYNAMIC COMPONENT BASED ON TO SELECTION */}
              {receiverType.startsWith('curso-') && (
                <div>
                  <label className="block text-slate-700 font-extrabold text-[10.5px] mb-1.5">Curso Destino *</label>
                  <select
                    value={targetCourse}
                    onChange={e => setTargetCourse(e.target.value)}
                    className="w-full bg-white border border-slate-250 rounded-xl p-2.5 font-bold text-slate-800 focus:outline-none text-xs shadow-3xs"
                  >
                    {(isTeacherRestricted 
                      ? courses.filter(c => c.name === teacherJefaturaCourseName) 
                      : courses).map(c => (
                      <option key={c.id} value={c.name}>{c.name}</option>
                    ))}
                  </select>
                </div>
              )}

              {(receiverType === 'individual-estudiante' || receiverType === 'individual-apoderado') && (
                <div>
                  <label className="block text-slate-700 font-extrabold text-[10.5px] mb-1.5">Elegir Estudiante *</label>
                  <select
                    value={targetStudentId}
                    onChange={e => setTargetStudentId(e.target.value)}
                    className="w-full bg-white border border-slate-250 rounded-xl p-2.5 font-bold text-slate-800 focus:outline-none text-xs shadow-3xs"
                  >
                    <option value="">-- Buscar Alumno --</option>
                    {(isTeacherRestricted 
                      ? validStudents.filter(s => s.grade === teacherJefaturaCourseName) 
                      : validStudents).map(s => (
                      <option key={s.id} value={s.id}>{s.studentName} [{s.grade}]</option>
                    ))}
                  </select>
                </div>
              )}

              {receiverType === 'individual-trabajador' && (
                <div>
                  <label className="block text-slate-700 font-extrabold text-[10.5px] mb-1.5">Buscar Trabajador *</label>
                  <select
                    value={targetWorkerId}
                    onChange={e => setTargetWorkerId(e.target.value)}
                    className="w-full bg-white border border-slate-250 rounded-xl p-2.5 font-bold text-slate-800 focus:outline-none text-xs shadow-3xs"
                  >
                    <option value="">-- Buscar Funcionario --</option>
                    {validWorkers.map(w => (
                      <option key={w.id} value={w.id}>{w.name} ({w.position || w.role})</option>
                    ))}
                  </select>
                </div>
              )}

              {receiverType === 'rol-trabajadores' && (
                <div>
                  <label className="block text-slate-700 font-extrabold text-[10.5px] mb-1.5">Estamento Laboral *</label>
                  <select
                    value={targetRole}
                    onChange={e => setTargetRole(e.target.value)}
                    className="w-full bg-white border border-slate-250 rounded-xl p-2.5 font-bold text-slate-800 focus:outline-none text-xs shadow-3xs"
                  >
                    <option value="Director">👑 Equipo Directivo</option>
                    <option value="UTP">📚 Coordinación Pedagógica UTP</option>
                    <option value="Profesor">👨‍🏫 Cuerpo Docente / Profesores</option>
                    <option value="Finanzas">💰 Administración & Finanzas</option>
                    <option value="EspecialistaPIE">🎯 Apoyo PIE / Psicopedagogos</option>
                    <option value="Convivencia">🤝 Inspectoría General & Convivencia</option>
                  </select>
                </div>
              )}
            </div>

            {/* MULTIPLE WORKER SELECTOR PANEL */}
            {receiverType === 'personalizado-trabajadores' && msgType === 'normal' && (
              <div className="bg-slate-50 border border-slate-200/80 p-4 rounded-2xl space-y-2.5 animate-fade-in">
                <span className="block text-[9.5px] font-black text-slate-500 uppercase font-mono">
                  👷 SELECCIONAR FUNCIONARIOS ({selectedWorkerIds.length} elegidos)
                </span>
                <div className="grid grid-cols-2 gap-2 max-h-[140px] overflow-y-auto bg-white p-3 border border-slate-150 rounded-xl">
                  {validWorkers.map(w => {
                    const isChecked = selectedWorkerIds.includes(w.id);
                    return (
                      <label key={w.id} className="flex items-center gap-2.5 p-2 border border-slate-100 rounded-xl text-[10.5px] cursor-pointer hover:bg-slate-50 select-none transition-colors">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={e => {
                            if (e.target.checked) setSelectedWorkerIds(p => [...p, w.id]);
                            else setSelectedWorkerIds(p => p.filter(x => x !== w.id));
                          }}
                          className="rounded text-indigo-600 focus:ring-indigo-500 w-4 h-4"
                        />
                        <div className="truncate min-w-0">
                          <span className="font-extrabold block truncate text-slate-800 leading-tight">{w.name}</span>
                          <span className="text-[8.5px] text-slate-400 font-bold block mt-0.5">{w.role}</span>
                        </div>
                      </label>
                    );
                  })}
                </div>
              </div>
            )}

            {/* CITACIÓN SPECIFICS COMPONENT */}
            {msgType === 'citacion' && (
              <div className="bg-amber-50/30 border border-amber-200/60 p-4 rounded-2xl space-y-4 animate-fade-in text-left">
                <div className="flex items-center gap-1.5 border-b border-amber-100/30 pb-2">
                  <Calendar className="w-4 h-4 text-amber-600" />
                  <span className="text-[10px] font-black text-amber-900 uppercase tracking-widest font-mono">
                    Parámetros de Citación Formal
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-700 font-extrabold text-[10.5px] mb-1.5">Fecha Convocatoria *</label>
                    <input
                      type="date"
                      value={citacionDate}
                      onChange={e => setCitacionDate(e.target.value)}
                      className="w-full bg-white border border-slate-250 rounded-xl p-2.5 focus:outline-none text-xs text-slate-800 font-bold shadow-3xs"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-slate-700 font-extrabold text-[10.5px] mb-1.5">Hora Convocatoria *</label>
                    <input
                      type="time"
                      value={citacionTime}
                      onChange={e => setCitacionTime(e.target.value)}
                      className="w-full bg-white border border-slate-250 rounded-xl p-2.5 font-mono focus:outline-none text-xs text-slate-800 font-bold shadow-3xs"
                      required
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-slate-700 font-extrabold text-[10.5px] mb-1.5">Lugar del Encuentro *</label>
                  <select
                    value={citacionPlace}
                    onChange={e => setCitacionPlace(e.target.value)}
                    className="w-full bg-white border border-slate-250 rounded-xl p-2.5 font-bold focus:outline-none text-xs text-slate-800 shadow-3xs"
                  >
                    <option value="Oficina de Dirección General">🏢 Oficina de Dirección General</option>
                    <option value="Coordinación Pedagógica UTP">🏫 Oficina de Coordinación Pedagógica UTP</option>
                    <option value="Aula del Profesor Jefe / Revestida">👩‍🏫 Aula de Reuniones / Inspectoría</option>
                    <option value="Oficina del Psicólogo o Apoyo PIE">💬 Oficina Especialistas Convivencia</option>
                  </select>
                </div>
              </div>
            )}

            {/* SUBJECT FIELD */}
            <div className="space-y-1.5">
              <label className="block text-slate-700 font-extrabold text-[10.5px]">Asunto del Mensaje *</label>
              <input
                type="text"
                placeholder="Ej: Citación formal entrevista de rendimiento escolar"
                value={composeTitle}
                onChange={e => setComposeTitle(e.target.value)}
                className="w-full bg-white border border-slate-250 rounded-xl p-3 font-extrabold text-slate-850 focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500 focus:outline-none transition-all shadow-3xs text-xs"
                required
              />
            </div>

            {/* CONTENT FIELD */}
            <div className="flex-1 flex flex-col space-y-2 min-h-[160px]">
              <div className="flex items-center justify-between">
                <label className="block text-slate-700 font-extrabold text-[10.5px]">Mensaje Cuerpo *</label>
                
                {/* Dynamically insert placeholders shortcuts */}
                <div className="flex gap-1">
                  <button
                    type="button"
                    onClick={() => insertPlaceholder('{estudiante_nombre}')}
                    className="px-2 py-1 bg-slate-100 hover:bg-slate-200 border border-slate-200 text-[8.5px] font-black rounded-lg cursor-pointer text-slate-650 font-mono transition-colors"
                    title="Insertar nombre de alumno"
                  >
                    + Alumno
                  </button>
                  <button
                    type="button"
                    onClick={() => insertPlaceholder('{apoderado_nombre}')}
                    className="px-2 py-1 bg-slate-100 hover:bg-slate-200 border border-slate-200 text-[8.5px] font-black rounded-lg cursor-pointer text-slate-650 font-mono transition-colors"
                    title="Insertar nombre de apoderado"
                  >
                    + Apoderado
                  </button>
                  <button
                    type="button"
                    onClick={() => insertPlaceholder('{curso}')}
                    className="px-2 py-1 bg-slate-100 hover:bg-slate-200 border border-slate-200 text-[8.5px] font-black rounded-lg cursor-pointer text-slate-650 font-mono transition-colors"
                    title="Insertar curso"
                  >
                    + Curso
                  </button>
                </div>
              </div>

              <textarea
                placeholder="Escriba formalmente las instrucciones, motivo, citación e información escolar pertinente..."
                value={composeContent}
                onChange={e => setComposeContent(e.target.value)}
                className="w-full flex-1 min-h-[140px] bg-slate-50/20 hover:bg-white border border-slate-250 focus:bg-white focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500 focus:outline-none rounded-2xl p-4 font-mono text-xs text-slate-750 leading-relaxed shadow-3xs transition-all"
                required
              />
            </div>

            {/* ACTION FOOTERS */}
            <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-4">
              <button
                type="button"
                onClick={() => {
                  setIsComposing(false);
                  if (filteredEmails.length > 0) setSelectedEmailId(filteredEmails[0].id);
                }}
                className="px-4.5 py-2.5 bg-slate-100 hover:bg-slate-200/85 text-slate-700 font-extrabold rounded-xl transition-all cursor-pointer text-xs"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-5.5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-black rounded-xl transition-all flex items-center gap-1.5 shadow-md shadow-indigo-100 cursor-pointer text-xs"
              >
                <Send className="w-4 h-4 stroke-[2.25]" /> Despachar Correo
              </button>
            </div>
          </form>
        ) : activeEmail ? (
          
          /* VIEW TYPE 3: EMAIL DETAIL VIEWER */
          <div className="flex flex-col h-full bg-white p-6 space-y-5 overflow-y-auto text-left" id="email-detail-view">
            
            {/* SUBJECT & HEADER ACTIONS */}
            <div className="flex flex-col sm:flex-row justify-between sm:items-start gap-4 border-b pb-4 border-slate-100">
              <div className="space-y-2 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className={`px-2.5 py-0.5 rounded-lg text-[9px] font-black border uppercase tracking-wider ${getBadgeStyles(activeEmail.msgType)}`}>
                    {getLabelText(activeEmail.msgType)}
                  </span>
                  <span className="bg-slate-100 text-slate-650 border border-slate-200/60 rounded-lg px-2 py-0.5 text-[9px] font-mono font-bold">
                    Folio #{activeEmail.id}
                  </span>
                </div>
                <h2 className="text-base font-black text-slate-900 pr-4 leading-tight tracking-tight">
                  {activeEmail.title}
                </h2>
              </div>

              {/* Header Actions */}
              <div className="flex gap-1.5 shrink-0 select-none">
                {activeFolder !== 'sent' && (
                  <button
                    type="button"
                    onClick={() => {
                      setNotifications(prev => prev.map(not => {
                        if (not.id !== activeEmail.id) return not;
                        return {
                          ...not,
                          isReadBy: (not.isReadBy || []).filter(id => id !== userContext.id)
                        };
                      }));
                      setSelectedEmailId(null);
                    }}
                    className="p-2 text-slate-400 hover:text-indigo-650 hover:bg-indigo-50 border border-slate-200/80 rounded-xl transition-all cursor-pointer"
                    title="Marcar como no leído"
                  >
                    <Mail className="w-4 h-4 stroke-[2]" />
                  </button>
                )}
                {userContext.role !== 'Estudiante' && userContext.role !== 'Apoderado' && (
                  <button
                    type="button"
                    onClick={() => handleDeleteEmail(activeEmail.id)}
                    className="p-2 text-slate-400 hover:text-rose-650 hover:bg-rose-50 border border-slate-200/80 rounded-xl transition-all cursor-pointer"
                    title="Eliminar Correo"
                  >
                    <Trash2 className="w-4 h-4 stroke-[2]" />
                  </button>
                )}
              </div>
            </div>

            {/* CORRESPONDENCE METADATA HEADER */}
            <div className="bg-slate-50/50 border border-slate-150 p-4 rounded-2xl flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-50 to-violet-50 flex items-center justify-center border border-indigo-100/50 shrink-0">
                <User className="w-5 h-5 text-indigo-600" />
              </div>
              <div className="flex-1 min-w-0 space-y-0.5">
                <div className="flex justify-between items-center text-[11px] leading-tight">
                  <span className="text-slate-800 font-black truncate">
                    De: {activeEmail.senderName} <span className="text-slate-400 font-bold">({activeEmail.senderRole})</span>
                  </span>
                  <span className="text-slate-400 font-mono font-bold text-[9px]">
                    {activeEmail.date}
                  </span>
                </div>
                <div className="text-[10.5px] text-slate-500 truncate font-semibold">
                  Para: <strong className="text-slate-700 font-extrabold">{activeEmail.receiverName}</strong>
                </div>
              </div>
            </div>

            {/* EMAIL MESSAGE CONTENT */}
            <div className="flex-1 bg-slate-50/30 border border-slate-150 p-5 rounded-2xl font-mono text-[11.5px] leading-relaxed whitespace-pre-wrap select-text text-slate-700 shadow-3xs">
              {activeEmail.content}
            </div>

            {/* CITACIÓN INTERACTIVE RSVP COMPONENT (HIGH FIDELITY SIMULATION) */}
            {activeEmail.msgType === 'citacion' && (
              <div className="bg-amber-50/30 border border-amber-200 p-4.5 rounded-2xl space-y-4">
                <div className="flex items-center gap-2 text-amber-950 font-black border-b border-amber-150/50 pb-2">
                  <Calendar className="w-4.5 h-4.5 text-amber-600 shrink-0 stroke-[2.25]" />
                  <span className="text-[10px] uppercase tracking-wider font-mono">Detalles de Convocatoria Formal</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-white p-3 border border-amber-200/60 rounded-lg text-xs text-slate-850">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-slate-400" />
                    <div>
                      <span className="block text-[9px] text-slate-400 uppercase leading-none">Fecha</span>
                      <strong className="text-slate-800 font-extrabold block mt-0.5">{activeEmail.citacionDate}</strong>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 border-t sm:border-t-0 sm:border-l sm:pl-3 pt-2 sm:pt-0">
                    <Clock className="w-4 h-4 text-slate-400" />
                    <div>
                      <span className="block text-[9px] text-slate-400 uppercase leading-none">Hora</span>
                      <strong className="text-slate-850 font-mono font-bold block mt-0.5">{activeEmail.citacionTime} hrs</strong>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 border-t sm:border-t-0 sm:border-l sm:pl-3 pt-2 sm:pt-0">
                    <MapPin className="w-4 h-4 text-slate-400" />
                    <div>
                      <span className="block text-[9px] text-slate-400 uppercase leading-none">Lugar</span>
                      <strong className="text-slate-800 font-extrabold block truncate mt-0.5" title={activeEmail.citacionPlace}>
                        {activeEmail.citacionPlace}
                      </strong>
                    </div>
                  </div>
                </div>

                {/* RSVP STATS BANNER */}
                <div className="border-t border-amber-200/60 pt-2.5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 select-none">
                  <div className="text-left leading-tight text-xs">
                    <span className="text-slate-500 block">Estatus de Confirmación:</span>
                    <strong className={`capitalize text-[11px] block mt-0.5 ${
                      activeEmail.citacionStatus === 'confirmado' 
                        ? 'text-emerald-600 font-black' 
                        : activeEmail.citacionStatus === 'rechazado' 
                        ? 'text-rose-600 font-black' 
                        : 'text-amber-600 font-black animate-pulse'
                    }`}>
                      {activeEmail.citacionStatus === 'pendiente' ? '⏳ Pendiente de Confirmación' : activeEmail.citacionStatus === 'confirmado' ? '✅ Confirmada por Apoderado' : '❌ Justificada / Solicitó Cambio'}
                    </strong>
                  </div>

                  {/* Parents action options */}
                  {userContext.role === 'Apoderado' && activeEmail.citacionStatus === 'pendiente' && (
                    <div className="flex gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleUpdateCitacionStatus(activeEmail.id, 'confirmado')}
                        className="bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-[10.5px] px-3.5 py-1.5 rounded-lg transition-colors cursor-pointer flex items-center gap-1 shadow-2xs"
                      >
                        <Check className="w-3.5 h-3.5" /> Confirmar
                      </button>
                      <button
                        type="button"
                        onClick={() => setShowDeclineFormId(activeEmail.id)}
                        className="bg-rose-600 hover:bg-rose-700 text-white font-extrabold text-[10.5px] px-3.5 py-1.5 rounded-lg transition-colors cursor-pointer flex items-center gap-1 shadow-2xs"
                      >
                        <X className="w-3.5 h-3.5" /> Justificar Inasistencia
                      </button>
                    </div>
                  )}
                </div>

                {/* Justify Decline modal overlay */}
                {showDeclineFormId === activeEmail.id && (
                  <div className="bg-white border border-rose-200 rounded-xl p-3 space-y-2 text-left animate-slide-in">
                    <label className="block text-[10.5px] font-bold text-slate-700">Explique motivo médico o laboral de fuerza mayor para reagendar:</label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        placeholder="Ej: Trabajo en turno hospitalario en ese horario..."
                        value={declineFeedback}
                        onChange={e => setDeclineFeedback(e.target.value)}
                        className="flex-1 bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs text-slate-800 focus:outline-none focus:bg-white"
                        required
                      />
                      <button
                        type="button"
                        onClick={() => {
                          if (!declineFeedback.trim()) return;
                          handleUpdateCitacionStatus(activeEmail.id, 'rechazado', declineFeedback);
                          setShowDeclineFormId(null);
                          setDeclineFeedback('');
                        }}
                        className="bg-slate-900 text-white font-black px-4 rounded-lg cursor-pointer hover:bg-slate-850 text-xs shadow-2xs"
                      >
                        OK
                      </button>
                    </div>
                  </div>
                )}

                {/* Received Decline reasons */}
                {activeEmail.citacionFeedback && (
                  <div className="bg-rose-50 border border-rose-100 p-2.5 rounded-lg text-rose-955 italic text-[11px] leading-relaxed">
                    <strong>Motivo de inasistencia/reprogramación ingresado:</strong> "{activeEmail.citacionFeedback}"
                  </div>
                )}
              </div>
            )}

            {/* ATTENDANCE SPEICIFIC REPORTS WARNING CARD */}
            {(activeEmail.msgType === 'atraso' || activeEmail.msgType === 'inasistencia') && (
              <div className="bg-slate-100 border p-4 rounded-xl space-y-2.5 text-left text-xs leading-relaxed text-slate-700">
                <div className="flex items-center gap-1.5 font-bold text-slate-900">
                  <Info className="w-4 h-4 text-indigo-650" />
                  <span>Bitácora de Monitoreo de Asistencia</span>
                </div>
                {activeEmail.msgType === 'atraso' ? (
                  <p>
                    El alumno registra una demora de <strong className="text-amber-700">{activeEmail.atrasoMinutes} minutos</strong> respecto al toque de timbre general de las 08:00 AM. Este suceso queda archivado bajo el folio #{activeEmail.id} para auditoría de cumplimiento escolar del Ministerio de Educación (Mineduc).
                  </p>
                ) : (
                  <p>
                    Se notifica ausencia injustificada a la fecha escolar. Recuerde que puede adjuntar el justificativo médico pertinente en la pestaña <span className="font-bold underline text-indigo-700 cursor-pointer">Justificativos Médicos</span> para validar y anular esta alerta oficialmente.
                  </p>
                )}
              </div>
            )}
          </div>
        ) : (
          
          /* VIEW TYPE 4: EMPTY STATE (NO SELECTION) */
          <div className="flex-grow flex flex-col justify-center items-center text-center p-8 select-none text-slate-400 bg-slate-50/50" id="email-empty-state">
            <Mail className="w-12 h-12 text-slate-300 mb-3 stroke-[1.25]" />
            <h3 className="text-slate-700 font-extrabold text-sm">
              Seleccione un Correo Interno
            </h3>
            <p className="text-[10.5px] text-slate-400 leading-snug mt-1 max-w-[280px]">
              Elige cualquier correspondencia de la lista para leer su cuerpo de contenido, dar respuestas o tramitar citaciones formales.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
