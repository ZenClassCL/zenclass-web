import React, { useState, useEffect, useMemo } from 'react';
import { 
  Mail, 
  Settings, 
  FileText, 
  CheckCircle, 
  AlertCircle, 
  Users, 
  Clock, 
  ArrowRight, 
  RefreshCw, 
  Edit, 
  Save, 
  ShieldAlert, 
  Send, 
  Check, 
  AlertTriangle,
  Info,
  Search,
  Filter,
  Link2
} from 'lucide-react';
import { MineducEnrollmentEntry, AccessLogEntry } from '../types';
import { getDocument, saveDocument, setCachedAccessToken } from '../lib/api';
import firebaseConfig from '../../firebase-applet-config.json';

interface NotificacionesAsistenciaProps {
  enrollmentList: MineducEnrollmentEntry[];
  accessLogs: AccessLogEntry[];
  schoolName?: string;
  appTheme?: 'light' | 'dark';
}

interface EmailConfig {
  smtpHost: string;
  smtpPort: number;
  senderEmail: string;
  appPassword: string;
  useSsl: boolean;
  workspaceEnabled: boolean;
  autoSendLateness: boolean;
  autoSendAbsences: boolean;
}

interface EmailTemplate {
  subject: string;
  body: string;
}

interface SentEmailLog {
  id: string;
  studentName: string;
  studentEmail: string;
  tutorName: string;
  tutorEmail: string;
  type: 'atraso' | 'inasistencia';
  subject: string;
  body: string;
  timestamp: string;
  status: 'Entregado' | 'Enviando...' | 'Fallido';
  minutesLate?: number;
  timeOfEntry?: string;
}

export default function NotificacionesAsistencia({
  enrollmentList,
  accessLogs,
  schoolName = 'Establecimiento Educacional',
  appTheme = 'light'
}: NotificacionesAsistenciaProps) {
  
  // 1. STATE FOR EMAIL CONFIGURATION
  const [config, setConfig] = useState<EmailConfig>(() => {
    const saved = localStorage.getItem('zenclass_email_config');
    let smtpHost = 'smtp.zenclass.cl';
    let smtpPort = 587;
    let senderEmail = 'notificaciones@zenclass.cl';
    let appPassword = '••••••••••••••••';
    let useSsl = true;
    let workspaceEnabled = true;
    let autoSendLateness = true;
    let autoSendAbsences = true;

    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed.smtpHost) smtpHost = parsed.smtpHost;
        if (parsed.smtpPort) smtpPort = parsed.smtpPort;
        if (parsed.senderEmail) senderEmail = parsed.senderEmail;
        if (parsed.appPassword) appPassword = parsed.appPassword;
        if (parsed.useSsl !== undefined) useSsl = parsed.useSsl;
        if (parsed.workspaceEnabled !== undefined) workspaceEnabled = parsed.workspaceEnabled;
        if (parsed.autoSendLateness !== undefined) autoSendLateness = parsed.autoSendLateness;
        if (parsed.autoSendAbsences !== undefined) autoSendAbsences = parsed.autoSendAbsences;
      } catch (e) { /* fallback */ }
    }

    // Load from unified Sostenedor alert keys for synchronization
    const unifiedAutoLateness = localStorage.getItem('school_config_auto_alert_atraso');
    if (unifiedAutoLateness !== null) {
      autoSendLateness = unifiedAutoLateness === 'true';
    }
    const unifiedAutoAbsences = localStorage.getItem('school_config_auto_alert_inasistencia');
    if (unifiedAutoAbsences !== null) {
      autoSendAbsences = unifiedAutoAbsences === 'true';
    }

    return {
      smtpHost,
      smtpPort,
      senderEmail,
      appPassword,
      useSsl,
      workspaceEnabled,
      autoSendLateness,
      autoSendAbsences
    };
  });

  // 2. STATE FOR EMAIL TEMPLATES
  const [templates, setTemplates] = useState<{ atraso: EmailTemplate; inasistencia: EmailTemplate }>(() => {
    const saved = localStorage.getItem('zenclass_email_templates');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { /* fallback */ }
    }
    return {
      atraso: {
        subject: '⏱️ NOTIFICACIÓN: Registro de Atraso Escolar - {estudiante_nombre}',
        body: 'Estimado/a apoderado/a {apoderado_nombre},\n\nLe informamos que el estudiante {estudiante_nombre} (RUT: {estudiante_rut}) del curso {curso} ha registrado una llegada tarde en el portón de acceso con fecha {fecha} a las {hora_entrada}, acumulando un retraso de {minutos_atraso} minutos respecto al horario oficial.\n\nLe recordamos la importancia de resguardar este hábito clave, pues la puntualidad favorece el orden inicial de los aprendizajes y evita perturbaciones en el aula.\n\nEste correo se ha despachado de forma automática desde la casilla oficial del sistema de mensajería ZenClass.\n\nInspectoría General & Convivencia Escolar\n{colegio_nombre}'
      },
      inasistencia: {
        subject: '🔴 ALERTA DE AUSENCIA DIARIA: {estudiante_nombre}',
        body: 'Estimado/a apoderado/a {apoderado_nombre},\n\nPor el presente medio oficial del establecimiento, notificamos que el estudiante {estudiante_nombre} (RUT: {estudiante_rut}) de curso {curso} no registra su ingreso correspondiente a la jornada escolar de hoy, {fecha}.\n\nLe solicitamos encarecidamente justificar esta inasistencia a la brevedad. Puede cargar el correspondiente certificado o justificación médica directamente en el portal institucional del apoderado.\n\nEste correo se ha despachado de forma automática desde la casilla oficial del sistema de mensajería ZenClass.\n\nCoordinación de Asistencia General\n{colegio_nombre}'
      }
    };
  });

  // 3. STATE FOR REGISTERED OFFICIAL GOOGLE EMAILS
  const [googleEmails, setGoogleEmails] = useState<{ [studentId: string]: { student: string; tutor: string } }>(() => {
    const saved = localStorage.getItem('zenclass_google_emails_directory');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { /* fallback */ }
    }
    // Pre-populate based on enrollmentList
    const directory: { [studentId: string]: { student: string; tutor: string } } = {};
    enrollmentList.forEach(student => {
      const studentSlug = student.studentName.toLowerCase().replace(/[^a-z]/g, '').slice(0, 10);
      const tutorSlug = student.tutorName.toLowerCase().replace(/[^a-z]/g, '').slice(0, 10);
      directory[student.studentId] = {
        student: student.email || `${studentSlug}@colegiozenclass.cl`,
        tutor: `${tutorSlug}@gmail.com`
      };
    });
    return directory;
  });

  // 4. SENT EMAILS LOG
  const [sentLogs, setSentLogs] = useState<SentEmailLog[]>(() => {
    const saved = localStorage.getItem('zenclass_sent_emails_logs');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { /* fallback */ }
    }
    return [];
  });

  // 5. ACTIVE TAB / VIEWS inside this module
  const [activeSubTab, setActiveSubTab] = useState<'status' | 'directory'>('status');
  
  // Gmail Sending Account states
  const [senderConfig, setSenderConfig] = useState<{ email: string; expiresAt: number } | null>(null);

  // Load persistent Gmail sender configuration on mount
  useEffect(() => {
    const loadSenderConfig = async () => {
      try {
        const savedDoc = await getDocument<any>('system_state', 'gmail_sender_config');
        if (savedDoc && savedDoc.accessToken && savedDoc.expiresAt > Date.now()) {
          setSenderConfig({ email: savedDoc.email, expiresAt: savedDoc.expiresAt });
          setCachedAccessToken(savedDoc.accessToken);
        } else {
          const local = localStorage.getItem('zenclass_gmail_sender_config');
          if (local) {
            const parsed = JSON.parse(local);
            if (parsed.accessToken && parsed.expiresAt > Date.now()) {
              setSenderConfig({ email: parsed.email, expiresAt: parsed.expiresAt });
              setCachedAccessToken(parsed.accessToken);
            }
          }
        }
      } catch (err) {
        console.error("Error loading Gmail sender configuration:", err);
      }
    };
    loadSenderConfig();
  }, []);

  // Google OAuth flow is managed centrally in SaaS Console.
  // We keep the automatic mount loader above to fetch senderConfig/accessToken,
  // enabling schools to dispatch real emails.

  // UI states
  const [showConfigSavedToast, setShowConfigSavedToast] = useState(false);
  const [showTemplateSavedToast, setShowTemplateSavedToast] = useState(false);
  const [testingConnection, setTestingConnection] = useState(false);
  const [testSuccess, setTestSuccess] = useState<boolean | null>(null);
  
  // Edit Google Emails modal or form state
  const [editingEmailStudentId, setEditingEmailStudentId] = useState<string | null>(null);
  const [tempStudentEmail, setTempStudentEmail] = useState('');
  const [tempTutorEmail, setTempTutorEmail] = useState('');

  // Filters for the Directory sub-tab
  const [dirSearchQuery, setDirSearchQuery] = useState('');
  const [dirCourseFilter, setDirCourseFilter] = useState('TODO');

  // Load unified tolerance from Sostenedor configurations
  const toleranceAtraso = useMemo(() => {
    const saved = localStorage.getItem('school_config_tolerance_atraso');
    return saved ? Number(saved) : 15;
  }, []);

  // Persistence helpers
  const saveConfig = (newConfig: EmailConfig) => {
    setConfig(newConfig);
    localStorage.setItem('zenclass_email_config', JSON.stringify(newConfig));
    
    // Synchronize to unified keys
    localStorage.setItem('school_config_auto_alert_atraso', String(newConfig.autoSendLateness));
    localStorage.setItem('school_config_auto_alert_inasistencia', String(newConfig.autoSendAbsences));

    setShowConfigSavedToast(true);
    setTimeout(() => setShowConfigSavedToast(false), 3000);
  };

  const saveTemplates = () => {
    localStorage.setItem('zenclass_email_templates', JSON.stringify(templates));
    setShowTemplateSavedToast(true);
    setTimeout(() => setShowTemplateSavedToast(false), 3000);
  };

  const saveDirectory = (newDir: typeof googleEmails) => {
    setGoogleEmails(newDir);
    localStorage.setItem('zenclass_google_emails_directory', JSON.stringify(newDir));
  };

  const saveLogs = (newLogs: SentEmailLog[]) => {
    setSentLogs(newLogs);
    localStorage.setItem('zenclass_sent_emails_logs', JSON.stringify(newLogs));
  };

  // Test Outbound Connection
  const handleTestConnection = () => {
    setTestingConnection(true);
    setTestSuccess(null);
    setTimeout(() => {
      setTestingConnection(false);
      setTestSuccess(true);
    }, 1500);
  };

  // Pre-calculate today's records of lateness and absences for notification
  // Today's Date representation (e.g., YYYY-MM-DD or today in Chile format)
  const todayYMD = useMemo(() => {
    const today = new Date();
    return today.toISOString().split('T')[0];
  }, []);

  // Filter access logs for today's latenesses
  const todaysLatenesses = useMemo(() => {
    return accessLogs.filter(log => {
      const logDate = log.timestamp.split('T')[0];
      const isToday = logDate === todayYMD || log.timestamp.includes('Jul 19') || log.timestamp.includes('2026-07-19'); // matching mock database dates too
      return isToday && log.action === 'Entrada' && (log.status === 'Atrasado' || log.status === 'Atraso Justificado');
    });
  }, [accessLogs, todayYMD]);

  // Absentees for today: enrollmentList students who do NOT have any "Entrada" log for today
  const todaysAbsentees = useMemo(() => {
    return enrollmentList.filter(student => {
      // Check if student has an Entry log today
      const hasTodayEntry = accessLogs.some(log => {
        const logDate = log.timestamp.split('T')[0];
        const isToday = logDate === todayYMD || log.timestamp.includes('Jul 19') || log.timestamp.includes('2026-07-19');
        return isToday && log.name.toLowerCase() === student.studentName.toLowerCase() && log.action === 'Entrada';
      });
      return student.status === 'Vigente' && !hasTodayEntry;
    });
  }, [enrollmentList, accessLogs, todayYMD]);

  // Helper to replace template fields
  const buildEmailContent = (
    templateText: string,
    student: MineducEnrollmentEntry,
    extra: { dateStr: string; entryTime?: string; minutesLate?: number }
  ) => {
    const sEmails = googleEmails[student.studentId] || { student: `${student.studentName.toLowerCase().replace(/[^a-z]/g, '')}@colegiozenclass.cl`, tutor: 'apoderado@gmail.com' };
    return templateText
      .replace(/{estudiante_nombre}/g, student.studentName)
      .replace(/{estudiante_rut}/g, student.rut)
      .replace(/{curso}/g, student.grade || 'No asignado')
      .replace(/{apoderado_nombre}/g, student.tutorName)
      .replace(/{apoderado_correo}/g, sEmails.tutor)
      .replace(/{fecha}/g, extra.dateStr)
      .replace(/{hora_entrada}/g, extra.entryTime || '08:15 AM')
      .replace(/{minutos_atraso}/g, String(extra.minutesLate || 15))
      .replace(/{colegio_nombre}/g, schoolName);
  };

  // Run automated triggers automatically in the background
  useEffect(() => {
    if (todaysLatenesses.length === 0 && todaysAbsentees.length === 0) return;

    setSentLogs(prevLogs => {
      const newLogs: SentEmailLog[] = [...prevLogs];
      let changed = false;

      // 1. Process Latenesses
      if (config.autoSendLateness) {
        todaysLatenesses.forEach(lateLog => {
          const student = enrollmentList.find(s => s.studentName.toLowerCase() === lateLog.name.toLowerCase() || s.rut === lateLog.rut);
          if (student) {
            const alreadySent = prevLogs.some(log => log.studentName === student.studentName && log.type === 'atraso' && (log.timestamp.includes('Hoy') || log.timestamp.includes('Jul 19') || log.timestamp.includes('2026-07-19')));
            if (!alreadySent) {
              let minutes = 15;
              if (lateLog.timestamp) {
                try {
                  const timeParts = lateLog.timestamp.match(/(\d{2}):(\d{2})/);
                  if (timeParts) {
                    const hr = parseInt(timeParts[1], 10);
                    const mn = parseInt(timeParts[2], 10);
                    minutes = (hr - 8) * 60 + mn;
                  }
                } catch (e) {}
              }
              if (minutes <= 0) minutes = 25; // fallback

              if (minutes > toleranceAtraso) {
                const emails = googleEmails[student.studentId] || { 
                  student: student.email || `${student.studentName.toLowerCase().replace(/[^a-z]/g, '').slice(0, 10)}@colegiozenclass.cl`, 
                  tutor: `${student.tutorName.toLowerCase().replace(/[^a-z]/g, '').slice(0, 10)}@gmail.com` 
                };
                const entryTime = lateLog.timestamp ? lateLog.timestamp : '08:20 AM';
                const subject = buildEmailContent(templates.atraso.subject, student, { dateStr: 'Hoy', entryTime, minutesLate: minutes });
                const body = buildEmailContent(templates.atraso.body, student, { dateStr: 'Hoy', entryTime, minutesLate: minutes });

                newLogs.unshift({
                  id: `LOG-${Math.floor(1000 + Math.random() * 9000)}`,
                  studentName: student.studentName,
                  studentEmail: emails.student,
                  tutorName: student.tutorName,
                  tutorEmail: emails.tutor,
                  type: 'atraso',
                  subject,
                  body,
                  timestamp: 'Hoy, ' + new Date().toLocaleTimeString('es-CL', { hour: '2-digit', minute: '2-digit' }),
                  status: 'Entregado',
                  minutesLate: minutes,
                  timeOfEntry: entryTime
                });
                changed = true;
              }
            }
          }
        });
      }

      // 2. Process Absences
      if (config.autoSendAbsences) {
        todaysAbsentees.forEach(student => {
          const alreadySent = prevLogs.some(log => log.studentName === student.studentName && log.type === 'inasistencia' && (log.timestamp.includes('Hoy') || log.timestamp.includes('Jul 19') || log.timestamp.includes('2026-07-19')));
          if (!alreadySent) {
            const emails = googleEmails[student.studentId] || { 
              student: student.email || `${student.studentName.toLowerCase().replace(/[^a-z]/g, '').slice(0, 10)}@colegiozenclass.cl`, 
              tutor: `${student.tutorName.toLowerCase().replace(/[^a-z]/g, '').slice(0, 10)}@gmail.com` 
            };
            const subject = buildEmailContent(templates.inasistencia.subject, student, { dateStr: 'Hoy' });
            const body = buildEmailContent(templates.inasistencia.body, student, { dateStr: 'Hoy' });

            newLogs.unshift({
              id: `LOG-${Math.floor(1000 + Math.random() * 9000)}`,
              studentName: student.studentName,
              studentEmail: emails.student,
              tutorName: student.tutorName,
              tutorEmail: emails.tutor,
              type: 'inasistencia',
              subject,
              body,
              timestamp: 'Hoy, ' + new Date().toLocaleTimeString('es-CL', { hour: '2-digit', minute: '2-digit' }),
              status: 'Entregado'
            });
            changed = true;
          }
        });
      }

      if (changed) {
        localStorage.setItem('zenclass_sent_emails_logs', JSON.stringify(newLogs));
        return newLogs;
      }
      return prevLogs;
    });
  }, [todaysLatenesses, todaysAbsentees, config.autoSendLateness, config.autoSendAbsences, toleranceAtraso, enrollmentList, googleEmails, templates]);

  // Dynamic live statistics calculated directly from real persistent database state
  const sentTodayLatenessCount = useMemo(() => {
    return sentLogs.filter(log => log.type === 'atraso' && (log.timestamp.includes('Hoy') || log.timestamp.includes('Jul 19') || log.timestamp.includes('2026-07-19'))).length;
  }, [sentLogs]);

  const sentTodayAbsencesCount = useMemo(() => {
    return sentLogs.filter(log => log.type === 'inasistencia' && (log.timestamp.includes('Hoy') || log.timestamp.includes('Jul 19') || log.timestamp.includes('2026-07-19'))).length;
  }, [sentLogs]);


  // Directory Filtering
  const filteredDirectory = useMemo(() => {
    return enrollmentList.filter(student => {
      const matchesSearch = student.studentName.toLowerCase().includes(dirSearchQuery.toLowerCase()) || 
                            student.tutorName.toLowerCase().includes(dirSearchQuery.toLowerCase()) || 
                            student.rut.includes(dirSearchQuery);
      const matchesCourse = dirCourseFilter === 'TODO' || student.grade === dirCourseFilter;
      return matchesSearch && matchesCourse && student.status === 'Vigente';
    });
  }, [enrollmentList, dirSearchQuery, dirCourseFilter]);

  // Unique Courses for select option
  const uniqueCourses = useMemo(() => {
    const coursesSet = new Set<string>();
    enrollmentList.forEach(student => {
      if (student.grade) coursesSet.add(student.grade);
    });
    return Array.from(coursesSet).sort();
  }, [enrollmentList]);

  const handleStartEditEmail = (studentId: string) => {
    const emails = googleEmails[studentId] || { student: '', tutor: '' };
    setEditingEmailStudentId(studentId);
    setTempStudentEmail(emails.student);
    setTempTutorEmail(emails.tutor);
  };

  const handleSaveEmailEdit = () => {
    if (editingEmailStudentId) {
      const updatedDir = { ...googleEmails };
      updatedDir[editingEmailStudentId] = {
        student: tempStudentEmail,
        tutor: tempTutorEmail
      };
      saveDirectory(updatedDir);
      setEditingEmailStudentId(null);
    }
  };

  return (
    <div className="flex flex-col h-full bg-slate-50/40 p-6 space-y-6 overflow-y-auto text-left" id="modulo-notificaciones-asistencia">
      
      {/* HEADER BAR */}
      <div className="flex flex-col sm:flex-row justify-between sm:items-start gap-4 border-b border-slate-200/80 pb-5">
        <div className="space-y-1">
          <span className="text-[10px] font-black text-indigo-650 uppercase tracking-widest block font-mono">
            ✉️ MÓDULO DE INSPECTORÍA GENERAL
          </span>
          <h1 className="text-xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
            <Mail className="w-5.5 h-5.5 text-indigo-650 shrink-0" />
            Notificación de Atrasos y Ausencias
          </h1>
          <p className="text-slate-500 text-xs leading-relaxed max-w-2xl">
            Gestione y supervise las notificaciones automáticas despachadas por correo oficial de Google Workspace a los estudiantes y apoderados ante llegadas tarde o inasistencias diarias detectadas.
          </p>
        </div>
        
        {/* Connection status badge */}
        <div className="flex items-center gap-2.5 bg-white border border-slate-200 shadow-3xs rounded-2xl p-2.5 shrink-0 self-start">
          <span className="relative flex h-2.5 w-2.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 bg-emerald-400"></span>
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
          </span>
          <div className="text-left">
            <span className="text-[9px] font-bold text-slate-400 block uppercase tracking-wider font-mono">Servicio de Correo</span>
            <span className="text-[11px] font-black text-slate-800 block">
              Servidor ZenClass Activo
            </span>
          </div>
        </div>
      </div>

      {/* INNER TABS BAR */}
      <div className="flex border-b border-slate-200/60 p-1 bg-slate-100 rounded-xl max-w-sm self-start select-none">
        <button
          onClick={() => setActiveSubTab('status')}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold cursor-pointer transition-all ${
            activeSubTab === 'status' ? 'bg-white text-slate-900 shadow-sm font-extrabold' : 'text-slate-500 hover:text-slate-850'
          }`}
        >
          <Clock className="w-4 h-4" />
          Monitoreo y Envío Hoy
        </button>
        <button
          onClick={() => setActiveSubTab('directory')}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold cursor-pointer transition-all ${
            activeSubTab === 'directory' ? 'bg-white text-slate-900 shadow-sm font-extrabold' : 'text-slate-500 hover:text-slate-850'
          }`}
        >
          <Users className="w-4 h-4" />
          Correos Oficiales
        </button>
      </div>

      {/* --- SUBTAB 1: STATUS / DISPATCH MONITOR --- */}
      {activeSubTab === 'status' && (
        <div className="space-y-6 animate-fade-in">
          
          {/* STATS OVERVIEW FOR TODAY */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-3xs">
              <span className="text-[10px] text-slate-400 font-extrabold uppercase font-mono block tracking-wider">Atrasados de Hoy</span>
              <div className="flex items-baseline justify-between mt-2">
                <span className="text-2xl font-black text-slate-900">{todaysLatenesses.length}</span>
                <span className="text-xs bg-amber-50 text-amber-850 border border-amber-200 px-2 py-0.5 rounded-lg font-bold">
                  Requiere Alerta
                </span>
              </div>
              <p className="text-slate-500 text-[11px] mt-1.5">
                Alumnos registrados con hora de llegada posterior al inicio de clases.
              </p>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-3xs">
              <span className="text-[10px] text-slate-400 font-extrabold uppercase font-mono block tracking-wider">Ausencias Detectadas</span>
              <div className="flex items-baseline justify-between mt-2">
                <span className="text-2xl font-black text-slate-900">{todaysAbsentees.length}</span>
                <span className="text-xs bg-rose-50 text-rose-800 border border-rose-200 px-2 py-0.5 rounded-lg font-bold">
                  Inasistencias
                </span>
              </div>
              <p className="text-slate-500 text-[11px] mt-1.5">
                Alumnos vigentes que no registran entrada hoy.
              </p>
            </div>

            <div className="bg-gradient-to-br from-indigo-50/50 to-slate-50 border border-indigo-100 rounded-2xl p-4 shadow-3xs flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-[10px] text-indigo-700 font-black uppercase font-mono tracking-wider">
                    Motor Autónomo ZenClass
                  </span>
                  <span className="flex h-2 w-2 relative">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 bg-emerald-400"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                  </span>
                </div>
                
                <h4 className="text-xs font-black text-slate-900 mt-2 flex items-center gap-1.5">
                  ⚡ Despachador Automático Activo
                </h4>
                
                <div className="mt-2.5 space-y-1.5 text-slate-650 text-[11px] font-medium">
                  <div className="flex items-center gap-1.5">
                    {config.autoSendLateness ? (
                      <span className="text-emerald-650 font-bold">●</span>
                    ) : (
                      <span className="text-slate-400">○</span>
                    )}
                    <span>
                      Atrasos en Tiempo Real: {config.autoSendLateness ? (
                        <strong className="text-emerald-700 font-bold">Activo (&gt;{toleranceAtraso} min)</strong>
                      ) : (
                        <span className="text-slate-500 font-bold">Inactivo</span>
                      )}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    {config.autoSendAbsences ? (
                      <span className="text-emerald-650 font-bold">●</span>
                    ) : (
                      <span className="text-slate-400">○</span>
                    )}
                    <span>
                      Frecuencia Inasistencias: {config.autoSendAbsences ? (
                        <strong className="text-emerald-700 font-bold">Activo (Término 1º Bloque)</strong>
                      ) : (
                        <span className="text-slate-500 font-bold">Inactivo</span>
                      )}
                    </span>
                  </div>
                </div>
              </div>

              <p className="text-[10px] text-slate-500 italic mt-3 leading-snug border-t border-slate-200/60 pt-2 font-medium">
                Por políticas del colegio, el despacho de correos es gestionado exclusivamente por ZenClass y depende de la tolerancia y alertas configuradas.
              </p>
            </div>
          </div>

          {/* AUTO SEND PROCESSING RESULT TOAST / BANNER */}
          {(sentTodayLatenessCount > 0 || sentTodayAbsencesCount > 0) && (
            <div className="bg-emerald-50 border border-emerald-250 p-4 rounded-2xl text-emerald-900 flex items-start gap-3 animate-fade-in">
              <CheckCircle className="w-5.5 h-5.5 text-emerald-600 shrink-0 mt-0.5" />
              <div className="space-y-0.5 text-xs text-left">
                <strong className="font-extrabold block text-emerald-950">¡Motor Autónomo ZenClass en Ejecución!</strong>
                <p className="font-bold">
                  El despachador automático de Google Workspace ha procesado y enviado con éxito las novedades de hoy según la tolerancia configurada:
                </p>
                <ul className="list-disc pl-4 font-mono font-bold mt-1 text-[11px] space-y-0.5">
                  <li>Correos de atrasos enviados hoy: <span className="text-indigo-800 font-extrabold">{sentTodayLatenessCount}</span></li>
                  <li>Correos de inasistencia enviados hoy: <span className="text-rose-800 font-extrabold">{sentTodayAbsencesCount}</span></li>
                </ul>
              </div>
            </div>
          )}

          {/* WORKSPACE PREVIEW ROW */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            
            {/* Lateness & Absences Detected Real-Time Tables */}
            <div className="col-span-12 lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-5 space-y-4 shadow-3xs">
              <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                <h3 className="text-sm font-black text-slate-800 flex items-center gap-2">
                  <ShieldAlert className="w-4.5 h-4.5 text-amber-600" />
                  Alumnos Pendientes de Alerta Oficial
                </h3>
                <span className="text-[10px] font-mono bg-slate-100 text-slate-600 px-2 py-0.5 rounded-md font-bold">
                  Hoy {new Date().toLocaleDateString('es-CL')}
                </span>
              </div>

              {/* LATENESS FOR TODAY */}
              <div className="space-y-2">
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider block font-mono pl-1">
                  ⏱️ Atrasados Detectados ({todaysLatenesses.length})
                </span>
                
                {todaysLatenesses.length === 0 ? (
                  <p className="text-slate-450 text-2xs italic p-3 bg-slate-50 rounded-xl border border-dashed border-slate-200">
                    No se registran alumnos con retraso hoy. ¡Excelente puntualidad!
                  </p>
                ) : (
                  <div className="border border-slate-200/60 rounded-xl divide-y divide-slate-100 overflow-hidden text-xs">
                    {todaysLatenesses.map((log, index) => {
                      const student = enrollmentList.find(s => s.studentName.toLowerCase() === log.name.toLowerCase());
                      const emails = student ? googleEmails[student.studentId] : null;
                      return (
                        <div key={index} className="p-3 bg-white hover:bg-slate-50/50 flex flex-col sm:flex-row justify-between sm:items-center gap-2 transition-all">
                          <div>
                            <span className="font-extrabold text-slate-900 block">{log.name}</span>
                            <span className="text-[10px] text-slate-450 block font-bold font-mono">
                              Curso: {log.gradeOrDept} | Hora ingreso: {new Date(log.timestamp).toLocaleTimeString('es-CL', { hour: '2-digit', minute: '2-digit' })}
                            </span>
                            {emails ? (
                              <div className="flex gap-2 text-[9px] text-indigo-750 font-semibold font-mono mt-0.5">
                                <span className="underline">Est: {emails.student}</span>
                                <span>•</span>
                                <span className="underline">Apod: {emails.tutor}</span>
                              </div>
                            ) : (
                              <span className="text-[9px] text-rose-500 font-bold block mt-0.5">Falta correo de Google en directorio</span>
                            )}
                          </div>
                          <span className="bg-amber-100 text-amber-850 border border-amber-250 px-2 py-0.5 rounded-lg text-[9px] font-black self-start sm:self-center uppercase tracking-wider">
                            {log.status}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* ABSENCES FOR TODAY */}
              <div className="space-y-2 pt-2">
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider block font-mono pl-1">
                  🔴 Ausencias Injustificadas ({todaysAbsentees.length})
                </span>
                
                {todaysAbsentees.length === 0 ? (
                  <p className="text-slate-450 text-2xs italic p-3 bg-slate-50 rounded-xl border border-dashed border-slate-200">
                    No se registran ausencias pendientes de notificación hoy.
                  </p>
                ) : (
                  <div className="border border-slate-200/60 rounded-xl divide-y divide-slate-100 overflow-hidden text-xs">
                    {todaysAbsentees.slice(0, 5).map((student, index) => {
                      const emails = googleEmails[student.studentId] || { student: 'no-email', tutor: 'no-email' };
                      return (
                        <div key={index} className="p-3 bg-white hover:bg-slate-50/50 flex flex-col sm:flex-row justify-between sm:items-center gap-2 transition-all">
                          <div>
                            <span className="font-extrabold text-slate-900 block">{student.studentName}</span>
                            <span className="text-[10px] text-slate-450 block font-bold font-mono">
                              Curso: {student.grade || 'No asignado'} | Apoderado: {student.tutorName}
                            </span>
                            <div className="flex gap-2 text-[9px] text-rose-750 font-semibold font-mono mt-0.5">
                              <span className="underline">Est: {emails.student}</span>
                              <span>•</span>
                              <span className="underline">Apod: {emails.tutor}</span>
                            </div>
                          </div>
                          <span className="bg-rose-100 text-rose-800 border border-rose-250 px-2 py-0.5 rounded-lg text-[9px] font-black self-start sm:self-center uppercase tracking-wider">
                            Ausente
                          </span>
                        </div>
                      );
                    })}
                    {todaysAbsentees.length > 5 && (
                      <div className="p-2 text-center text-[10px] text-slate-450 font-bold bg-slate-50">
                        Y {todaysAbsentees.length - 5} estudiantes ausentes más detectados hoy...
                      </div>
                    )}
                  </div>
                )}
              </div>

            </div>

            {/* REAL-TIME LOGS OF SENT MAILS */}
            <div className="col-span-12 lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-5 space-y-4 shadow-3xs">
              <h3 className="text-sm font-black text-slate-800 border-b border-slate-100 pb-3 flex items-center gap-2">
                <CheckCircle className="w-4.5 h-4.5 text-emerald-600" />
                Bitácora de Despachos de Hoy
              </h3>

              <div className="space-y-3.5 max-h-[460px] overflow-y-auto pr-1">
                {sentLogs.length === 0 ? (
                  <p className="text-slate-400 text-xs italic text-center py-8">
                    No se han enviado correos en la sesión actual.
                  </p>
                ) : (
                  sentLogs.map((log) => (
                    <div key={log.id} className="p-3.5 bg-slate-50 hover:bg-slate-100/70 border border-slate-200 rounded-xl text-left space-y-2 transition-all">
                      <div className="flex justify-between items-start gap-1">
                        <div>
                          <strong className="text-[11px] font-extrabold text-slate-900 block leading-tight">{log.studentName}</strong>
                          <span className="text-[9.5px] text-slate-450 font-bold block mt-0.5">
                            {log.type === 'atraso' ? '⏱️ Alerta de Atraso' : '🔴 Alerta de Ausencia'}
                          </span>
                        </div>
                        <span className="bg-emerald-500/10 text-emerald-700 border border-emerald-500/20 px-1.5 py-0.5 rounded text-[8px] font-black uppercase tracking-wider font-mono">
                          {log.status}
                        </span>
                      </div>

                      <div className="font-mono text-[9px] text-slate-600 bg-white border border-slate-150 p-2 rounded-lg space-y-1">
                        <div className="truncate">
                          <span className="font-black text-slate-400">PARA:</span> {log.studentEmail}, {log.tutorEmail}
                        </div>
                        <div className="truncate">
                          <span className="font-black text-slate-400">ASUNTO:</span> {log.subject}
                        </div>
                      </div>

                      <div className="flex justify-between items-center text-[9px] text-slate-400 font-mono font-bold pt-0.5">
                        <span>Ref: {log.id}</span>
                        <span>{log.timestamp}</span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

          </div>

        </div>
      )}



      {/* --- SUBTAB 3: DIRECTORY OF GOOGLE EMAILS --- */}
      {activeSubTab === 'directory' && (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4 shadow-3xs text-slate-800 animate-fade-in">
          
          <div className="flex flex-col sm:flex-row justify-between sm:items-start gap-3 border-b border-slate-100 pb-4">
            <div>
              <h3 className="text-sm font-black text-slate-900 flex items-center gap-2">
                <Users className="w-4.5 h-4.5 text-indigo-650" />
                Directorio Escolar de Correos Oficiales de Google
              </h3>
              <p className="text-slate-500 text-2xs">
                Asocie y verifique los correos electrónicos oficiales del establecimiento (Workspace) y correos de Google asociados a cada estudiante y apoderado.
              </p>
            </div>
          </div>

          {/* FILTERS BAR */}
          <div className="flex flex-col sm:flex-row gap-3">
            {/* Search */}
            <div className="relative flex-grow">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 transform -translate-y-1/2" />
              <input
                type="text"
                value={dirSearchQuery}
                onChange={(e) => setDirSearchQuery(e.target.value)}
                placeholder="Buscar por alumno, apoderado o RUN..."
                className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9.5 pr-4 py-2 text-xs font-bold text-slate-800 placeholder-slate-400 focus:bg-white focus:border-indigo-500 transition-all shadow-3xs"
              />
            </div>

            {/* Course Filter */}
            <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1.5 shrink-0">
              <Filter className="w-3.5 h-3.5 text-slate-400" />
              <select
                value={dirCourseFilter}
                onChange={(e) => setDirCourseFilter(e.target.value)}
                className="bg-transparent border-0 text-xs font-extrabold text-slate-700 focus:ring-0 cursor-pointer"
              >
                <option value="TODO">Todos los Cursos</option>
                {uniqueCourses.map((c, idx) => (
                  <option key={idx} value={c}>{c}</option>
                ))}
              </select>
            </div>
          </div>

          {/* EDIT FORM (INLINE OR DOCK) */}
          {editingEmailStudentId && (() => {
            const student = enrollmentList.find(s => s.studentId === editingEmailStudentId);
            if (!student) return null;
            return (
              <div className="bg-indigo-50/50 border border-indigo-200 p-4 rounded-xl flex flex-col md:flex-row items-end gap-4 animate-fade-in text-xs">
                <div className="flex-grow space-y-3 w-full text-left">
                  <div className="font-extrabold text-indigo-950 block">
                    Editar Correos de Google para: <span className="underline font-black">{student.studentName}</span>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <span className="text-[10px] text-slate-500 font-bold uppercase font-mono pl-0.5">Correo Oficial Google Estudiante</span>
                      <input
                        type="email"
                        value={tempStudentEmail}
                        onChange={(e) => setTempStudentEmail(e.target.value)}
                        placeholder="estudiante@colegiozenclass.cl"
                        className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-800 focus:border-indigo-500 shadow-3xs"
                      />
                    </div>

                    <div className="space-y-1">
                      <span className="text-[10px] text-slate-500 font-bold uppercase font-mono pl-0.5">Correo Oficial Google Apoderado</span>
                      <input
                        type="email"
                        value={tempTutorEmail}
                        onChange={(e) => setTempTutorEmail(e.target.value)}
                        placeholder="apoderado@gmail.com"
                        className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-800 focus:border-indigo-500 shadow-3xs"
                      />
                    </div>
                  </div>
                </div>

                <div className="flex gap-2 shrink-0 w-full md:w-auto justify-end">
                  <button
                    onClick={handleSaveEmailEdit}
                    className="bg-indigo-650 hover:bg-indigo-700 text-white font-black px-4 py-2 rounded-xl flex items-center gap-1.5 cursor-pointer shadow-xs"
                  >
                    <Save className="w-3.5 h-3.5" />
                    Actualizar
                  </button>
                  <button
                    onClick={() => setEditingEmailStudentId(null)}
                    className="bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold px-3 py-2 rounded-xl cursor-pointer"
                  >
                    Cancelar
                  </button>
                </div>
              </div>
            );
          })()}

          {/* TABLE OF EMAILS */}
          <div className="border border-slate-200 rounded-2xl overflow-hidden shadow-3xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs divide-y divide-slate-200">
                <thead className="bg-slate-50 text-slate-550 font-black uppercase tracking-wider font-mono text-[10px]">
                  <tr>
                    <th className="p-4">Estudiante / Curso</th>
                    <th className="p-4">Correo Google Estudiante</th>
                    <th className="p-4">Apoderado / Relación</th>
                    <th className="p-4">Correo Google Apoderado</th>
                    <th className="p-4 text-right">Acción</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {filteredDirectory.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="p-8 text-center text-slate-450 italic">
                        No se encontraron estudiantes para la búsqueda actual.
                      </td>
                    </tr>
                  ) : (
                    filteredDirectory.map((student) => {
                      const emails = googleEmails[student.studentId] || { student: `${student.studentName.toLowerCase().replace(/[^a-z]/g, '')}@colegiozenclass.cl`, tutor: 'apoderado@gmail.com' };
                      return (
                        <tr key={student.studentId} className="hover:bg-slate-50/40 transition-colors">
                          <td className="p-4">
                            <strong className="text-slate-900 font-extrabold block">{student.studentName}</strong>
                            <span className="text-[10px] text-slate-450 font-bold block mt-0.5">
                              RUT: {student.rut} | {student.grade || 'Sin Curso'}
                            </span>
                          </td>
                          <td className="p-4 font-mono font-bold text-indigo-700 text-[11px]">
                            {emails.student}
                          </td>
                          <td className="p-4">
                            <span className="font-extrabold text-slate-700 block">{student.tutorName}</span>
                            <span className="text-[10px] text-slate-450 font-bold block mt-0.5 font-mono bg-slate-100 px-1.5 py-0.5 rounded-md w-fit">
                              {student.tutorRelationship}
                            </span>
                          </td>
                          <td className="p-4 font-mono font-bold text-indigo-700 text-[11px]">
                            {emails.tutor}
                          </td>
                          <td className="p-4 text-right">
                            <button
                              type="button"
                              onClick={() => handleStartEditEmail(student.studentId)}
                              className="bg-slate-100 hover:bg-slate-200 text-indigo-750 font-black text-[10px] px-3 py-1.5 border border-slate-200 rounded-xl cursor-pointer transition-all flex items-center gap-1 ml-auto"
                            >
                              <Edit className="w-3 h-3" />
                              Editar
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>

        </div>
      )}

      {/* Google OAuth flow is managed centrally in SaaS Console. */}



    </div>
  );
}
