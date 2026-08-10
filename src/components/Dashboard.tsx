import React, { useState, useEffect } from 'react';
import { 
  GraduationCap, 
  Users, 
  Calendar, 
  DollarSign, 
  Bell, 
  Clock, 
  TrendingUp, 
  AlertTriangle, 
  Plus, 
  ChevronRight, 
  BookOpen,
  CheckCircle2,
  Settings,
  Eye,
  EyeOff,
  User,
  Activity,
  Award,
  Pin,
  ClipboardList
} from 'lucide-react';
import { Student, Teacher, BillingRecord, Announcement, Worker, Course, AccessLogEntry } from '../types';
import { motion, AnimatePresence } from 'motion/react';

// Define the exact props we receive from App.tsx
interface DashboardProps {
  students: Student[];
  teachers: Teacher[];
  billing: BillingRecord[];
  announcements: Announcement[];
  onAddAnnouncement: (announcement: Omit<Announcement, 'id' | 'date'>) => void;
  onNavigateToTab: (tab: string) => void;
  schoolName?: string;
  activeRole?: string;
  activeStudentId?: string;
  workers?: Worker[];
  courses?: Course[];
}

export default function Dashboard({ 
  students, 
  teachers, 
  billing, 
  announcements, 
  onAddAnnouncement,
  onNavigateToTab,
  schoolName,
  activeRole = 'Director',
  activeStudentId = 'EST-001',
  workers = [],
  courses = []
}: DashboardProps) {
  const [showAddAnnence, setShowAddAnnence] = useState(false);
  const [newAnnTitle, setNewAnnTitle] = useState('');
  const [newAnnContent, setNewAnnContent] = useState('');
  const [newAnnCategory, setNewAnnCategory] = useState<'Urgente' | 'Académico' | 'Finanzas' | 'Evento'>('Académico');
  const [newAnnAuthor, setNewAnnAuthor] = useState('Coordinación General');

  // Load justifications and access logs internally for dashboard stats
  const [justificaciones, setJustificaciones] = useState<any[]>(() => {
    try {
      const stored = localStorage.getItem('school_justificativos_records');
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  const [accessLogs, setAccessLogs] = useState<AccessLogEntry[]>(() => {
    try {
      const stored = localStorage.getItem('school_access_logs');
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  const [allInternalNotifications, setAllInternalNotifications] = useState<any[]>(() => {
    try {
      const stored = localStorage.getItem('school_internal_notifications');
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  // Customize Sostenedor dashboard widgets visibility state
  const [customizedWidgets, setCustomizedWidgets] = useState(() => {
    const defaultWidgets = {
      showMatriculaActiva: true,
      showCuerpoDocente: true,
      showAsistenciaPromedio: true,
      showCobranzaMes: true,
      showBloquesHorario: true,
      showDiarioMural: true
    };
    try {
      const stored = localStorage.getItem('school_sostenedor_dashboard_widgets');
      return stored ? JSON.parse(stored) : defaultWidgets;
    } catch {
      return defaultWidgets;
    }
  });

  const [showCustomizer, setShowCustomizer] = useState(false);

  // Load configuration for Trabajador if the user has a worker role (excluding admin roles: Sostenedor, Director, SaaSAdmin)
  const isWorkerRole = activeRole !== 'Sostenedor' && activeRole !== 'Director' && activeRole !== 'Estudiante' && activeRole !== 'Apoderado' && activeRole !== 'SaaSAdmin';

  const [workerConfig, setWorkerConfig] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('dashboard_config_Trabajador');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && Array.isArray(parsed.enabledModules)) {
          return parsed.enabledModules;
        }
      }
    } catch (e) {
      console.error(e);
    }
    // Default fallback: all enabled
    return ['asistencia', 'calificaciones', 'convivencia', 'agenda', 'mensajeria', 'remuneraciones'];
  });

  // Load configuration for Alumno/Apoderado
  const isStudentOrParentRole = activeRole === 'Estudiante' || activeRole === 'Apoderado';
  const currentRoleForConfig = activeRole === 'Estudiante' ? 'Alumno' : 'Apoderado';

  const [studentParentConfig, setStudentParentConfig] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(`dashboard_config_${currentRoleForConfig}`);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && Array.isArray(parsed.enabledModules)) {
          return parsed.enabledModules;
        }
      }
    } catch (e) {
      console.error(e);
    }
    // Default fallback: all enabled
    return ['asistencia', 'calificaciones', 'convivencia', 'agenda', 'mensajeria'];
  });

  useEffect(() => {
    if (isWorkerRole) {
      try {
        const saved = localStorage.getItem('dashboard_config_Trabajador');
        if (saved) {
          const parsed = JSON.parse(saved);
          if (parsed && Array.isArray(parsed.enabledModules)) {
            setWorkerConfig(parsed.enabledModules);
          }
        }
      } catch (e) {
        console.error(e);
      }
    }
    if (isStudentOrParentRole) {
      try {
        const saved = localStorage.getItem(`dashboard_config_${currentRoleForConfig}`);
        if (saved) {
          const parsed = JSON.parse(saved);
          if (parsed && Array.isArray(parsed.enabledModules)) {
            setStudentParentConfig(parsed.enabledModules);
          }
        }
      } catch (e) {
        console.error(e);
      }
    }
  }, [activeRole]);

  const isWorkerModuleEnabled = (modId: string) => {
    if (!isWorkerRole) return true;
    return workerConfig.includes(modId);
  };

  const isStudentParentModuleEnabled = (modId: string) => {
    if (!isStudentOrParentRole) return true;
    return studentParentConfig.includes(modId);
  };

  // Save Sostenedor customized widgets state in local storage
  const handleToggleWidget = (widgetKey: string) => {
    const updated = {
      ...customizedWidgets,
      [widgetKey]: !customizedWidgets[widgetKey as keyof typeof customizedWidgets]
    };
    setCustomizedWidgets(updated);
    localStorage.setItem('school_sostenedor_dashboard_widgets', JSON.stringify(updated));
  };

  // Math stats for admin role
  const totalStudents = students.length;
  const totalTeachers = teachers.length;
  
  // Average attendance calculation
  const averageAttendance = Math.round(
    students.reduce((acc, curr) => acc + curr.attendanceRate, 0) / (totalStudents || 1)
  );

  // Revenue math
  const totalMonthlyExpected = billing.reduce((acc, curr) => acc + curr.amount, 0);
  const totalCollected = billing
    .filter(rec => rec.status === 'Paid')
    .reduce((acc, curr) => acc + curr.amount, 0);
  const collectionPercentage = Math.round((totalCollected / (totalMonthlyExpected || 1)) * 100);

  // Post announcement handler
  const handlePostAnnouncement = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAnnTitle || !newAnnContent) return;
    onAddAnnouncement({
      title: newAnnTitle,
      content: newAnnContent,
      category: newAnnCategory,
      author: newAnnAuthor || 'Coordinación Académica'
    });
    setNewAnnTitle('');
    setNewAnnContent('');
    setShowAddAnnence(false);
  };

  // -------------------------------------------------------------
  // STUDENT SPECIFIC DATA CALCULATION FOR ESTUDIANTE PORTAL VIEW
  // -------------------------------------------------------------
  const myStudent = students.find(s => s.id === activeStudentId) || students[0] || {
    id: activeStudentId,
    name: 'Estudiante Invitado',
    grade: '10° Básico',
    attendanceRate: 94,
    rut: '19.345.112-K',
    overallAverage: 6.2,
    tuitionStatus: 'Paid'
  };

  // 1. Profesor Jefe (Homeroom Teacher) matching
  const myCourse = courses.find(c => c.name === myStudent.grade) || courses[0];
  const myProfesorJefeWorker = myCourse?.teacherId 
    ? workers.find(w => w.id === myCourse.teacherId) 
    : workers.find(w => w.role === 'Profesor' || w.position?.toLowerCase().includes('jefe'));
  const myProfesorJefeName = myProfesorJefeWorker?.name || 'Francisca Antileo Orozco (Asignada)';

  // 2. Attendance & Annual Calendar Math Parameters
  const diasAnualesTotales = 190; // Standard school year days in Chile
  const diasTranscurridosHastaLaFecha = 85; // Current date elapsed (June 10th period)
  const diasPendientes = diasAnualesTotales - diasTranscurridosHastaLaFecha; // 105 days pending

  // Student specific attendance percentage
  const myAttendanceRate = myStudent.attendanceRate || 95; // 0 to 100
  // Absences and Done calculations
  const diasAsistidos = Math.round((myAttendanceRate / 100) * diasTranscurridosHastaLaFecha);
  const diasDeInasistencia = Math.max(0, diasTranscurridosHastaLaFecha - diasAsistidos);

  // Percentages requested:
  // - Porcentaje cumplido desglosado (how much of the year has elapsed)
  const porcentajeCumplido = Math.round((diasTranscurridosHastaLaFecha / diasAnualesTotales) * 100);
  // - Porcentaje pendiente de cumplir (how much is left of the year)
  const porcentajePendienteDeCumplir = 100 - porcentajeCumplido;
  // - Porcentaje de inasistencia (absence rate relative to current period)
  const porcentajeDeInasistencia = 100 - myAttendanceRate;
  // - Porcentaje de asistencia de acuerdo con los días anuales totales
  const porcentajeAsistenciaDiasAnuales = Math.round((diasAsistidos / diasAnualesTotales) * 100);

  // 3. Resumen de Atrasos for this student
  // Filter logs for this student name/rut with status Atrasado or Atraso Justificado
  const myAtrasoLogs = accessLogs.filter(log => 
    log.name.toLowerCase() === myStudent.name.toLowerCase() && 
    (log.status === 'Atrasado' || log.status === 'Atraso Justificado')
  );

  // Fallback default delays if list is empty, representing realistic student profile
  const calculatedAtrasos = myAtrasoLogs.length > 0 ? myAtrasoLogs : [
    { id: 'atr-1', timestamp: '2026-06-02T08:24:00Z', status: 'Atrasado', action: 'Entrada', gradeOrDept: myStudent.grade },
    { id: 'atr-2', timestamp: '2026-06-08T08:35:00Z', status: 'Atraso Justificado', action: 'Entrada', gradeOrDept: myStudent.grade }
  ];

  // 4. Resumen de Justificativos for this student
  const myJustificativos = justificaciones.filter(j => 
    j.studentName.toLowerCase() === myStudent.name.toLowerCase() || 
    j.studentId === myStudent.id
  );

  // Fallback defaults if list is empty
  const calculatedJustificativos = myJustificativos.length > 0 ? myJustificativos : [
    { id: 'JUST-001', absenceDate: '2026-06-04', reason: 'Médica (Licencia Médica)', status: 'Aprobado', details: 'Cuadro gripal de 72 horas.' }
  ];

  // 5. Notificaciones targeted to this student
  // Filter internalNotifications where receiverId is 'todos', student grade, or student id
  const myNotifications = allInternalNotifications.filter(not => 
    not.receiverId === 'todos' || 
    not.receiverId?.toLowerCase() === myStudent.grade?.toLowerCase() || 
    not.receiverId?.toLowerCase() === myStudent.id?.toLowerCase()
  );

  // Fallback notifications if none
  const calculatedNotifications = myNotifications.length > 0 ? myNotifications : [
    {
      id: 'notif-1',
      senderName: 'Francisca Antileo Orozco',
      senderRole: 'Profesor Jefe',
      title: '📋 Entrega de Ficha Diagnóstica',
      content: 'Estimados alumnos, recuerden que mañana vence el plazo para entregar la ficha científica y diagnóstica firmada por su apoderado.',
      date: '2026-06-09'
    },
    {
      id: 'notif-2',
      senderName: 'Dirección Escolar',
      senderRole: 'Director',
      title: '❄️ Tolerancia de Entrada por Invierno',
      content: 'Debido a las heladas matinales, rige un periodo de tolerancia climática de entrada hasta las 08:20 AM para los cursos de enseñanza básica.',
      date: '2026-06-10'
    }
  ];

  // 6. Horario Semanal del Curso (Get schedule from storage or fallback)
  const [courseSchedules, setCourseSchedules] = useState<any>(() => {
    try {
      const stored = localStorage.getItem('school_course_schedules');
      if (stored) return JSON.parse(stored);
    } catch {}
    return null;
  });

  const studentSchedule = (courseSchedules && (courseSchedules[myStudent.grade] || courseSchedules['default'])) || [
    {
      id: 'bp1',
      name: '1° Bloque',
      timeStart: '08:15',
      timeEnd: '09:45',
      monday: { subject: 'Matemática', teacherName: 'Francisca Antileo' },
      tuesday: { subject: 'Lenguaje y Comunicación', teacherName: 'Sebastián Lagos B.' },
      wednesday: { subject: 'Ciencias Naturales', teacherName: 'Francisca Antileo' },
      thursday: { subject: 'Historia y Geografía', teacherName: 'Sebastián Lagos B.' },
      friday: { subject: 'Inglés', teacherName: 'Sebastián Lagos B.' }
    },
    {
      id: 'br1',
      name: 'Recreo Corto',
      timeStart: '09:45',
      timeEnd: '10:00',
      type: 'recreo'
    },
    {
      id: 'bp2',
      name: '2° Bloque',
      timeStart: '10:00',
      timeEnd: '11:30',
      monday: { subject: 'Artes Visuales', teacherName: 'Sebastián Lagos B.' },
      tuesday: { subject: 'Matemática', teacherName: 'Francisca Antileo' },
      wednesday: { subject: 'Historia y Geografía', teacherName: 'Sebastián Lagos B.' },
      thursday: { subject: 'Lenguaje y Comunicación', teacherName: 'Sebastián Lagos B.' },
      friday: { subject: 'Música', teacherName: 'Francisca Antileo' }
    },
    {
      id: 'br2',
      name: 'Recreo Almuerzo',
      timeStart: '11:45',
      timeEnd: '12:30',
      type: 'recreo'
    },
    {
      id: 'bp3',
      name: '3° Bloque',
      timeStart: '12:30',
      timeEnd: '14:00',
      monday: { subject: 'Tecnología', teacherName: 'Francisca Antileo' },
      tuesday: { subject: 'Educación Física y Salud', teacherName: 'Sebastián Lagos B.' },
      wednesday: { subject: 'Matemática', teacherName: 'Francisca Antileo' },
      thursday: { subject: 'Inglés', teacherName: 'Sebastián Lagos B.' },
      friday: { subject: 'Consejo de Curso / Orientación', teacherName: 'Carlos Espinoza V.' }
    }
  ];

  // RENDER CASE 1: STUDENT ROLE (Estudiante) & APODERADO ROLE (Apoderado)
  // MUST only show: notifications, summary of delays, summary of justifications, homeroom teacher,
  // attendance percentage based on annual days, days of absence, pending days,
  // fulfilled percentage, pending percentage, absence percentage, and curso weekly schedule.
  if (activeRole === 'Estudiante' || activeRole === 'Apoderado') {
    return (
      <div className="space-y-6 text-slate-800" id="student-portal-dashboard">
        
        {/* Student Welcome Banner */}
        <div className="bg-slate-100 border border-violet-200 border-l-4 border-l-violet-600 text-slate-800 rounded-2xl p-6 shadow-xs text-left relative overflow-hidden" id="student-main-header">
          <div className="relative z-10 space-y-2 max-w-2xl">
            <span className="text-[10px] font-bold tracking-wider px-2.5 py-0.5 bg-slate-200 text-slate-600 border border-slate-300 rounded-full inline-block">
              Portal {activeRole === 'Apoderado' ? 'del Apoderado' : 'del Alumno'} Oficial &bull; ZenClass 2026
            </span>
            <h1 className="text-xl md:text-2xl font-black text-slate-900">
              Hola, {myStudent.name} 👋
            </h1>
            <p className="text-slate-600 text-xs">
              Bienvenido a tu panel de monitoreo escolar del alumno/a. Revisa registros oficiales de asistencia, justificaciones visadas, avisos y horarion de clases semanal.
            </p>
          </div>
        </div>

        {/* Stats Section for Student/Parent */}
        {(isStudentParentModuleEnabled('asistencia') || isStudentParentModuleEnabled('calificaciones') || isStudentParentModuleEnabled('convivencia')) && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6" id="student-stats-summary">
            {isStudentParentModuleEnabled('asistencia') && (
              <div className="bg-white border border-indigo-100 rounded-xl p-5 shadow-xs flex items-center gap-4">
                <div className="bg-emerald-50 text-emerald-600 p-3 rounded-lg"><Activity className="w-6 h-6" /></div>
                <div>
                  <p className="text-[10px] uppercase font-bold text-slate-500">Asistencia</p>
                  <p className="text-lg font-black text-slate-900">{myStudent.attendanceRate}%</p>
                </div>
              </div>
            )}
            {isStudentParentModuleEnabled('calificaciones') && (
              <div className="bg-white border border-indigo-100 rounded-xl p-5 shadow-xs flex items-center gap-4">
                <div className="bg-indigo-50 text-indigo-600 p-3 rounded-lg"><BookOpen className="w-6 h-6" /></div>
                <div>
                  <p className="text-[10px] uppercase font-bold text-slate-500">Promedio General</p>
                  <p className="text-lg font-black text-slate-900">{myStudent.overallAverage || 'N/A'}</p>
                </div>
              </div>
            )}
            {isStudentParentModuleEnabled('convivencia') && (
              <div className="bg-white border border-indigo-100 rounded-xl p-5 shadow-xs flex items-center gap-4">
                <div className="bg-amber-50 text-amber-600 p-3 rounded-lg"><Clock className="w-6 h-6" /></div>
                <div>
                  <p className="text-[10px] uppercase font-bold text-slate-500">Atrasos</p>
                  <p className="text-lg font-black text-slate-900">{calculatedAtrasos.length}</p>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Bento Grid: Homeroom Teacher & Analytics (Asistencia) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          {/* Card 1: Profesor Jefe (Homeroom Teacher) */}
          <div className="bg-white border border-slate-205 rounded-xl p-5 shadow-xs flex flex-col justify-between text-left" id="student-homeroom-card">
            <div className="space-y-3">
              <span className="text-[9px] uppercase tracking-wider font-bold text-indigo-650 bg-indigo-55/70 px-2 py-0.5 rounded-md border border-indigo-150 inline-block">
                Docente Encargado Jefatura
              </span>
              <h3 className="font-extrabold text-slate-900 text-sm">Profesor Jefe Activo</h3>
              <div className="bg-slate-50/50 p-3 rounded-lg border border-slate-150 relative">
                <p className="font-bold text-slate-900 text-xs">{myProfesorJefeName}</p>
                <p className="text-[10px] text-slate-400 font-medium">Estamento: Docente de Aula Titular</p>
                <p className="text-[10.5px] text-indigo-750 font-bold mt-1.5 font-sans">Curso: {myStudent.grade}</p>
              </div>
            </div>
            <div className="pt-4 border-t border-slate-100 text-[10.5px] text-slate-500 leading-snug">
              Puedes consultarle tus dudas académicas, justificar permisos extraordinarios o solicitar certificados del establecimiento.
            </div>
          </div>

          {/* Card 2 & 3: Consolidated Attendance Metrics (Porcentaje de asistencia, Pendiente, Inasistencias, etc) */}
          {isStudentParentModuleEnabled('asistencia') && (
            <div className="bg-white border border-slate-205 rounded-xl p-5 shadow-xs md:col-span-2 text-left space-y-4" id="student-attendance-metrics">
              <div className="flex justify-between items-center border-b pb-2">
                <span className="text-[9px] uppercase tracking-wider font-bold text-emerald-800 bg-emerald-58/50 px-2.5 py-0.5 rounded border border-emerald-150">
                  Resumen de Calendario Docente y Asistencia Anual
                </span>
                <span className="text-[11px] font-mono text-slate-500">Periodo Lectivo: 2026</span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
                <div className="bg-slate-50 border p-3 rounded-xl">
                  <span className="block text-[10px] text-slate-550 uppercase">Días Transcurridos</span>
                  <span className="text-xl font-bold text-slate-900 font-mono">{diasTranscurridosHastaLaFecha}</span>
                  <span className="block text-[9px] text-slate-400">del total anual</span>
                </div>
                <div className="bg-slate-50 border p-3 rounded-xl">
                  <span className="block text-[10px] text-slate-550 uppercase">Días Pendientes</span>
                  <span className="text-xl font-bold text-amber-700 font-mono">{diasPendientes}</span>
                  <span className="block text-[9px] text-slate-400">por completar</span>
                </div>
                <div className="bg-emerald-50/40 border border-emerald-150 p-3 rounded-xl">
                  <span className="block text-[10px] text-slate-550 uppercase">Días Presente</span>
                  <span className="text-xl font-bold text-emerald-700 font-mono">{diasAsistidos}</span>
                  <span className="block text-[9px] text-emerald-500">asistidos</span>
                </div>
                <div className="bg-rose-50/40 border border-rose-150 p-3 rounded-xl">
                  <span className="block text-[10px] text-slate-550 uppercase">Días Inasistencia</span>
                  <span className="text-xl font-bold text-rose-700 font-mono">{diasDeInasistencia}</span>
                  <span className="block text-[9px] text-rose-500">inasistencias</span>
                </div>
              </div>

              {/* The 6 exact required percentages columns */}
              <div className="grid grid-cols-2 md:grid-cols-5 gap-3 pt-2">
                <div className="bg-slate-550/5 border border-slate-150/70 p-2.5 rounded-lg text-left">
                  <span className="text-[9.5px] uppercase font-bold text-slate-500 block">Asistencia / Año Anual</span>
                  <span className="text-base font-black text-indigo-950 block font-mono mt-0.5">{porcentajeAsistenciaDiasAnuales}%</span>
                  <p className="text-[8.5px] text-slate-455 leading-tight">Asistidos respecto al calendario completo</p>
                </div>

                <div className="bg-slate-550/5 border border-slate-150/70 p-2.5 rounded-lg text-left">
                  <span className="text-[9.5px] uppercase font-bold text-slate-500 block">Inasistencia Acumulada</span>
                  <span className="text-base font-black text-rose-700 block font-mono mt-0.5">{porcentajeDeInasistencia}%</span>
                  <p className="text-[8.5px] text-slate-455 leading-tight">Inasistencia en el transcurso actual</p>
                </div>

                <div className="bg-indigo-50/30 border border-indigo-150 p-2.5 rounded-lg text-left">
                  <span className="text-[9.5px] uppercase font-bold text-indigo-850 block">Asistencia Clases</span>
                  <span className="text-base font-black text-indigo-700 block font-mono mt-0.5">{myAttendanceRate}%</span>
                  <p className="text-[8.5px] text-indigo-500 leading-tight">De cumplimiento del semestre actual</p>
                </div>

                <div className="bg-slate-550/5 border border-slate-150/70 p-2.5 rounded-lg text-left">
                  <span className="text-[9.5px] uppercase font-bold text-slate-500 block">Porcentaje Cumplido</span>
                  <span className="text-base font-black text-emerald-700 block font-mono mt-0.5">{porcentajeCumplido}%</span>
                  <p className="text-[8.5px] text-slate-455 leading-tight">Días transcurridos hasta junio total</p>
                </div>

                <div className="bg-slate-550/5 border border-slate-150/70 p-2.5 rounded-lg text-left col-span-2 md:col-span-1">
                  <span className="text-[9.5px] uppercase font-bold text-slate-500 block">Pendiente x Cumplir</span>
                  <span className="text-base font-black text-slate-700 block font-mono mt-0.5">{porcentajePendienteDeCumplir}%</span>
                  <p className="text-[8.5px] text-slate-455 leading-tight">Porcentaje restante para terminar año</p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Notificaciones & Commits Section */}
        {(isStudentParentModuleEnabled('mensajeria') || isStudentParentModuleEnabled('convivencia')) && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* Notificaciones container */}
            {isStudentParentModuleEnabled('mensajeria') && (
              <div className={`bg-white border border-slate-205 rounded-xl p-5 shadow-xs flex flex-col h-[340px] text-left ${
                isStudentParentModuleEnabled('convivencia') ? 'md:col-span-1' : 'md:col-span-3'
              }`} id="student-notificaciones-panel">
                <h3 className="font-extrabold text-slate-900 text-sm border-b pb-2 mb-3 flex items-center justify-between">
                  <span>🔔 Mis Notificaciones Escolares</span>
                  <span className="text-[9px] bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded-full font-bold">
                    {calculatedNotifications.length} Mensajes
                  </span>
                </h3>

                <div className="flex-1 overflow-y-auto space-y-3.5 pr-1 text-slate-800">
                  {calculatedNotifications.map((n: any) => (
                    <div key={n.id || `not-${Math.floor(Math.random() * 900)}`} className="bg-slate-50 p-3 rounded-lg border border-slate-150 text-[11px] space-y-1">
                      <div className="flex justify-between font-bold text-slate-900">
                        <span className="font-black text-slate-800 text-[11.5px]">{n.title}</span>
                        <span className="font-mono text-[9px] text-slate-400 shrink-0">{n.date}</span>
                      </div>
                      <p className="text-slate-650 leading-relaxed break-words">{n.content}</p>
                      <p className="text-[9.5px] text-indigo-600 font-bold italic pt-1 border-t border-slate-200/50">Por: {n.senderName} ({n.senderRole || 'Profesor'})</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Resumen de Atrasos & Resumen de Justificativos */}
            {isStudentParentModuleEnabled('convivencia') && (
              <div className={`bg-white border border-slate-205 rounded-xl p-5 shadow-xs grid grid-cols-1 sm:grid-cols-2 gap-5 h-[340px] ${
                isStudentParentModuleEnabled('mensajeria') ? 'md:col-span-2' : 'md:col-span-3'
              }`} id="student-justifications-tardiness-panel">
                
                {/* Atrasos Section */}
                <div className="flex flex-col h-full text-left">
                  <h3 className="font-extrabold text-slate-900 text-sm border-b pb-2 mb-3 flex items-center justify-between">
                    <span>⚠️ Resumen de Mis Atrasos</span>
                    <span className="text-[9px] bg-orange-100 text-orange-850 px-2.5 py-0.5 rounded-full font-bold">
                      {calculatedAtrasos.length} Registrados
                    </span>
                  </h3>

                  <div className="flex-1 overflow-y-auto space-y-2 pr-1 text-slate-800">
                    {calculatedAtrasos.map((atr: any, idx) => (
                      <div key={atr.id || idx} className="p-2.5 rounded-lg border bg-amber-50/20 border-amber-150 text-[10.5px] flex justify-between items-center">
                        <div className="space-y-0.5">
                          <p className="font-bold text-slate-900">Acceso: {atr.action || 'Entrada'}</p>
                          <p className="text-[9.5px] text-slate-450 font-mono">{atr.timestamp ? new Date(atr.timestamp).toLocaleString('es-CL') : '08:24 AM'}</p>
                        </div>
                        <span className={`px-2 py-0.5 rounded text-[9px] font-black uppercase ${
                          atr.status === 'Atraso Justificado' 
                            ? 'bg-emerald-100 text-emerald-800 border-emerald-200' 
                            : 'bg-orange-100 text-orange-800 border-orange-200 animate-pulse'
                        }`}>
                          {atr.status}
                        </span>
                      </div>
                    ))}
                    {calculatedAtrasos.length === 0 && (
                      <div className="h-full flex items-center justify-center p-4 text-slate-400 text-center font-medium">
                        Excelente. No posees atrasos registrados de entrada este mes.
                      </div>
                    )}
                  </div>
                </div>

                {/* Justificativos Section */}
                <div className="flex flex-col h-full text-left">
                  <h3 className="font-extrabold text-slate-900 text-sm border-b pb-2 mb-3 flex items-center justify-between">
                    <span>🩺 Resumen de Justificativos</span>
                    <span className="text-[9px] bg-sky-100 text-sky-850 px-2.5 py-0.5 rounded-full font-bold">
                      {calculatedJustificativos.length} Registros
                    </span>
                  </h3>

                  <div className="flex-1 overflow-y-auto space-y-2 pr-1 text-slate-800">
                    {calculatedJustificativos.map((just: any, idx) => (
                      <div key={just.id || idx} className="p-2.5 rounded-lg border bg-slate-50 border-slate-200 text-[10.5px]">
                        <div className="flex justify-between mb-1.5 items-center">
                          <strong className="text-slate-950 font-bold block">{just.reason}</strong>
                          <span className={`px-2 py-0.5 rounded text-[8.5px] font-black uppercase ${
                            just.status === 'Aprobado' 
                              ? 'bg-emerald-100 text-emerald-850 border border-emerald-250' 
                              : just.status === 'Pendiente'
                              ? 'bg-amber-100 text-amber-850 border border-amber-250'
                              : 'bg-rose-100 text-rose-850 border border-rose-250'
                          }`}>
                            {just.status}
                          </span>
                        </div>
                        <p className="text-[9.5px] text-slate-500 block leading-tight clamp-2">{just.details}</p>
                        <p className="text-[8.5px] text-slate-400 text-right mt-1.5 font-mono">Inasistencia: {just.absenceDate}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Section: Course Weekly Timetable Weekly Schedule */}
        {isStudentParentModuleEnabled('agenda') && (
          <div className="bg-white border border-slate-205 rounded-xl p-5 shadow-xs text-left text-xs" id="student-timetable-card">
            <div className="flex justify-between items-center mb-4 pb-2 border-b">
              <div>
                <h3 className="font-extrabold text-slate-900 text-sm flex items-center gap-1.5">
                  <Calendar className="w-4.5 h-4.5 text-indigo-600" />
                  Horario de Clases Semanal del Curso
                </h3>
                <p className="text-[10px] text-slate-450 mt-0.5">Calendario de bloques cronológicos asignados para {myStudent.grade}</p>
              </div>
              <span className="text-[11px] bg-slate-100 text-slate-700 px-3 py-1 border rounded-lg font-bold font-mono uppercase">
                Periodo Regular 2026
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse font-sans">
                <thead>
                  <tr className="bg-slate-50 border border-slate-200/80">
                    <th className="p-2.5 font-bold text-slate-700 text-[10.5px] border-r w-32 uppercase tracking-wide">Bloque / Hora</th>
                    <th className="p-2.5 font-bold text-slate-700 text-[10.5px] border-r text-center uppercase tracking-wide">Lunes</th>
                    <th className="p-2.5 font-bold text-slate-700 text-[10.5px] border-r text-center uppercase tracking-wide">Martes</th>
                    <th className="p-2.5 font-bold text-slate-700 text-[10.5px] border-r text-center uppercase tracking-wide">Miércoles</th>
                    <th className="p-2.5 font-bold text-slate-705 text-[10.5px] border-r text-center uppercase tracking-wide">Jueves</th>
                    <th className="p-2.5 font-bold text-slate-750 text-[10.5px] text-center uppercase tracking-wide">Viernes</th>
                  </tr>
                </thead>
                <tbody>
                  {studentSchedule.map((p: any, idx: number) => {
                    if (p.type === 'recreo') {
                      return (
                        <tr key={p.id || idx} className="bg-slate-100/60 border border-slate-150 text-center font-bold">
                          <td className="p-2 border-r text-left text-[9.5px] text-slate-500 uppercase tracking-widest bg-slate-50 font-mono">
                            {p.timeStart} - {p.timeEnd}
                          </td>
                          <td colSpan={5} className="p-1.5 text-slate-400 tracking-wider text-[9px] uppercase">
                            ☕ Recreo de Confraternidad Escolar ({p.name})
                          </td>
                        </tr>
                      );
                    }
                    return (
                      <tr key={p.id || idx} className="border hover:bg-slate-50/40">
                        <td className="p-2.5 border-r bg-slate-50/30 text-slate-700 font-mono text-[10.5px] font-bold">
                          <span className="block font-black text-slate-901 text-[11px]">{p.name}</span>
                          <span className="block text-[9px] text-slate-400 font-normal">{p.timeStart} - {p.timeEnd}</span>
                        </td>
                        <td className="p-2 border-r text-center">
                          <span className="block font-bold text-indigo-950 text-[11px]">{p.monday?.subject || 'Llibre / Estudio'}</span>
                          <span className="block text-[8.5px] text-slate-400">{p.monday?.teacherName || ''}</span>
                        </td>
                        <td className="p-2 border-r text-center">
                          <span className="block font-bold text-indigo-950 text-[11px]">{p.tuesday?.subject || 'Libre / Estudio'}</span>
                          <span className="block text-[8.5px] text-slate-400">{p.tuesday?.teacherName || ''}</span>
                        </td>
                        <td className="p-2 border-r text-center col-span-1">
                          <span className="block font-bold text-indigo-950 text-[11px]">{p.wednesday?.subject || 'Libre / Estudio'}</span>
                          <span className="block text-[8.5px] text-slate-400">{p.wednesday?.teacherName || ''}</span>
                        </td>
                        <td className="p-2 border-r text-center">
                          <span className="block font-bold text-indigo-950 text-[11px]">{p.thursday?.subject || 'Libre / Estudio'}</span>
                          <span className="block text-[8.5px] text-slate-400">{p.thursday?.teacherName || ''}</span>
                        </td>
                        <td className="p-2 text-center">
                          <span className="block font-bold text-indigo-950 text-[11px]">{p.friday?.subject || 'Libre / Estudio'}</span>
                          <span className="block text-[8.5px] text-slate-400">{p.friday?.teacherName || ''}</span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

      </div>
    );
  }

  // -------------------------------------------------------------
  // ADMINISTRATIVE PORTAL VIEW (Sostenedor / Director / etc)
  // -------------------------------------------------------------
  const isSostenedorOrDirector = activeRole === 'Sostenedor' || activeRole === 'Director';

  return (
    <div className="space-y-6" id="dashboard-tab">
      
      {/* Widgets Customizer button ONLY shown for Sostenedores/Directors */}
      {isSostenedorOrDirector && (
        <div className="flex justify-end" id="dashboard-customizer-trigger-container">
          <button
            type="button"
            id="customize-widgets-btn"
            onClick={() => setShowCustomizer(!showCustomizer)}
            className="bg-indigo-600 hover:bg-indigo-700 text-white border border-indigo-500/40 text-[11px] px-3.5 py-1.5 rounded-lg flex items-center gap-1.5 transition-all font-black cursor-pointer shadow-xs"
          >
            <Settings className="w-3.5 h-3.5 text-white" />
            <span>Personalizar Mi Dashboard (Sostenedor)</span>
          </button>
        </div>
      )}

      {/* Sostenedor Widget Customization Manager Drawer */}
      <AnimatePresence>
        {showCustomizer && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="bg-slate-50 border border-slate-205 rounded-xl p-5 text-left text-xs"
            id="sostenedor-widgets-customizer"
          >
            <h3 className="font-extrabold text-slate-900 text-sm mb-1.5 flex items-center gap-1">
              🛠️ Panel de Selección de Widgets del Dashboard (Sostenedor)
            </h3>
            <p className="text-slate-500 text-[11px] mb-4">
              Configura de forma modular qué bloques analíticos, económicos o logísticas prefieres que se proyecten en este dashboard principal. Los cambios se asocian a tu perfil local de administrador.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <label className="flex items-center space-x-2 bg-white p-3 rounded-lg border border-slate-200 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={customizedWidgets.showMatriculaActiva}
                  onChange={() => handleToggleWidget('showMatriculaActiva')}
                  className="accent-indigo-650"
                />
                <span className="font-bold text-slate-800">Matrícula Activa</span>
              </label>

              <label className="flex items-center space-x-2 bg-white p-3 rounded-lg border border-slate-200 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={customizedWidgets.showCuerpoDocente}
                  onChange={() => handleToggleWidget('showCuerpoDocente')}
                  className="accent-indigo-650"
                />
                <span className="font-bold text-slate-800">Cuerpo Docente</span>
              </label>

              <label className="flex items-center space-x-2 bg-white p-3 rounded-lg border border-slate-200 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={customizedWidgets.showAsistenciaPromedio}
                  onChange={() => handleToggleWidget('showAsistenciaPromedio')}
                  className="accent-indigo-650"
                />
                <span className="font-bold text-slate-800">Asistencia Promedio</span>
              </label>

              <label className="flex items-center space-x-2 bg-white p-3 rounded-lg border border-slate-200 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={customizedWidgets.showCobranzaMes}
                  onChange={() => handleToggleWidget('showCobranzaMes')}
                  className="accent-indigo-650"
                />
                <span className="font-bold text-slate-800">Cobranza del Mes</span>
              </label>

              <label className="flex items-center space-x-2 bg-white p-3 rounded-lg border border-slate-200 cursor-pointer select-none col-span-1 md:col-span-1">
                <input
                  type="checkbox"
                  checked={customizedWidgets.showBloquesHorario}
                  onChange={() => handleToggleWidget('showBloquesHorario')}
                  className="accent-indigo-650"
                />
                <span className="font-bold text-slate-800">Bloques Lectivos</span>
              </label>

              <label className="flex items-center space-x-2 bg-white p-3 rounded-lg border border-slate-200 cursor-pointer select-none col-span-1 md:col-span-1">
                <input
                  type="checkbox"
                  checked={customizedWidgets.showDiarioMural}
                  onChange={() => handleToggleWidget('showDiarioMural')}
                  className="accent-indigo-650"
                />
                <span className="font-bold text-slate-800">Diario Mural Público</span>
              </label>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Urgent announcement ticker */}
      {announcements.length > 0 && (
        <div className="bg-amber-50/70 border border-amber-200 rounded-2xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs shadow-3xs text-left" id="dashboard-urgent-ticker">
          <div className="flex items-start gap-3">
            <span className="shrink-0 bg-amber-500 font-extrabold text-white px-2.5 py-1 rounded-lg text-[9px] uppercase tracking-wider flex items-center gap-1.5 mt-0.5">
              ⚠️ COMUNICADO OFICIAL
            </span>
            <div className="space-y-0.5">
              <h4 className="font-extrabold text-slate-900 text-sm">{announcements[announcements.length - 1].title}</h4>
              <p className="text-slate-650 leading-relaxed max-w-3xl">{announcements[announcements.length - 1].content}</p>
            </div>
          </div>
          <div className="shrink-0 flex items-center gap-2 text-slate-400 font-bold font-mono text-[10.5px]">
            <span>{announcements[announcements.length - 1].date}</span>
          </div>
        </div>
      )}

      {/* Numerical Stats Grid based on toggled customized weights */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4" id="stats-grid">
        {/* Total Students Card */}
        {customizedWidgets.showMatriculaActiva && isWorkerModuleEnabled('calificaciones') && (
          <motion.div 
            whileHover={{ y: -3 }}
            onClick={() => onNavigateToTab('students')}
            className="bg-white p-5 rounded-xl border border-slate-100 shadow-xs flex items-center justify-between cursor-pointer group hover:border-indigo-200 transition-all text-left"
            id="stat-students"
          >
            <div className="space-y-1">
              <span className="text-xs text-slate-500 font-medium uppercase tracking-wider">Matrícula Activa</span>
              <div className="flex items-baseline space-x-2">
                <span className="text-2xl font-bold text-slate-900">{totalStudents}</span>
                <span className="text-xs text-emerald-600 font-semibold bg-emerald-50 px-1.5 py-0.5 rounded flex items-center">
                  +12% <TrendingUp className="w-3 h-3 ml-0.5" />
                </span>
              </div>
              <span className="text-xs text-slate-400 block group-hover:text-indigo-600 transition-colors">Ver lista de alumnos &rarr;</span>
            </div>
            <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-lg flex items-center justify-center group-hover:bg-indigo-600 group-hover:text-white transition-colors">
              <GraduationCap className="w-6 h-6" />
            </div>
          </motion.div>
        )}

        {/* Total Teachers Card */}
        {customizedWidgets.showCuerpoDocente && isWorkerModuleEnabled('calificaciones') && (
          <motion.div 
            whileHover={{ y: -3 }}
            onClick={() => onNavigateToTab('teachers')}
            className="bg-white p-5 rounded-xl border border-slate-100 shadow-xs flex items-center justify-between cursor-pointer group hover:border-indigo-200 transition-all text-left"
            id="stat-teachers"
          >
            <div className="space-y-1">
              <span className="text-xs text-slate-500 font-medium uppercase tracking-wider">Cuerpo Docente</span>
              <div className="flex items-baseline space-x-2">
                <span className="text-2xl font-bold text-slate-900">{totalTeachers}</span>
                <span className="text-xs text-slate-505 text-slate-650 bg-slate-100 px-1.5 py-0.5 rounded font-bold">
                  100% Activo
                </span>
              </div>
              <span className="text-xs text-slate-400 block group-hover:text-indigo-600 transition-colors">Ver funcionarios &rarr;</span>
            </div>
            <div className="w-12 h-12 bg-sky-50 text-sky-600 rounded-lg flex items-center justify-center group-hover:bg-sky-600 group-hover:text-white transition-colors">
              <Users className="w-6 h-6" />
            </div>
          </motion.div>
        )}

        {/* Average Attendance Card */}
        {customizedWidgets.showAsistenciaPromedio && isWorkerModuleEnabled('asistencia') && (
          <motion.div 
            whileHover={{ y: -3 }}
            className="bg-white p-5 rounded-xl border border-slate-100 shadow-xs flex items-center justify-between hover:border-emerald-200 transition-all text-left"
            id="stat-attendance"
          >
            <div className="space-y-1">
              <span className="text-xs text-slate-500 font-medium uppercase tracking-wider">Asistencia Promedio</span>
              <div className="flex items-baseline space-x-2">
                <span className="text-2xl font-bold text-slate-900">{averageAttendance || 94}%</span>
                <span className="text-xs font-semibold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded">
                  Asistencia Alta
                </span>
              </div>
              <div className="w-32 bg-slate-100 h-1.5 rounded-full overflow-hidden mt-1">
                <div className="bg-emerald-500 h-full rounded-full" style={{ width: `${averageAttendance || 94}%` }} />
              </div>
            </div>
            <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-lg flex items-center justify-center">
              <CheckCircle2 className="w-6 h-6" />
            </div>
          </motion.div>
        )}

        {/* Recaudación Mensual Card */}
        {customizedWidgets.showCobranzaMes && isWorkerModuleEnabled('remuneraciones') && (
          <motion.div 
            whileHover={{ y: -3 }}
            onClick={() => onNavigateToTab('finances')}
            className="bg-white p-5 rounded-xl border border-slate-100 shadow-xs flex items-center justify-between cursor-pointer group hover:border-amber-200 transition-all text-left"
            id="stat-finances"
          >
            <div className="space-y-1">
              <span className="text-xs text-slate-500 font-medium uppercase tracking-wider">Cobranza del Mes</span>
              <div className="flex items-baseline space-x-2">
                <span className="text-2xl font-bold text-slate-900">
                  ${totalCollected.toLocaleString('es-CL')}
                </span>
                <span className="text-xs text-amber-600 font-bold bg-amber-50 px-1.5 py-0.5 rounded">
                  {collectionPercentage || 100}%
                </span>
              </div>
              <span className="text-xs text-slate-400 block group-hover:text-amber-800 transition-colors">Ver recaudación &rarr;</span>
            </div>
            <div className="w-12 h-12 bg-amber-50 text-amber-600 rounded-lg flex items-center justify-center group-hover:bg-amber-600 group-hover:text-white transition-colors">
              <DollarSign className="w-6 h-6" />
            </div>
          </motion.div>
        )}
      </div>

      {/* Main Grid Panels content */}
      <div className="grid grid-cols-1 gap-6" id="dashboard-panels">
        
        {/* Diario Mural Widget */}
        <div className="space-y-6">
          {customizedWidgets.showDiarioMural && isWorkerModuleEnabled('mensajeria') && (
            <div className="bg-white rounded-xl border border-slate-100 p-6 shadow-xs flex flex-col h-[520px] relative text-left">
              <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-100">
                <div className="flex items-center space-x-1.5">
                  <Bell className="w-5 h-5 text-indigo-600 animate-pulse" />
                  <h3 className="font-semibold text-slate-900 text-lg">Mural de Novedades</h3>
                </div>
                <button 
                  onClick={() => setShowAddAnnence(!showAddAnnence)}
                  className="p-1 px-2.5 bg-indigo-600 text-white rounded-lg text-xs font-semibold hover:bg-indigo-700 flex items-center transition-colors"
                  id="add-announcement-btn"
                >
                  <Plus className="w-3.5 h-3.5 mr-1" />
                  Publicar
                </button>
              </div>

              {/* Form to submit announcements */}
              <AnimatePresence>
                {showAddAnnence && (
                  <motion.form 
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    onSubmit={handlePostAnnouncement}
                    className="bg-slate-50 border border-slate-200 p-4 rounded-xl mb-4 space-y-3 text-xs"
                    id="announcement-form"
                  >
                    <h4 className="font-bold text-slate-700 text-sm">Nueva Circular Oficial</h4>
                    <div>
                      <label className="block text-slate-550 mb-1 font-bold">Título</label>
                      <input 
                        type="text" 
                        required
                        placeholder="Ej: Reunión extraordinaria de apoderados"
                        value={newAnnTitle}
                        onChange={e => setNewAnnTitle(e.target.value)}
                        className="w-full bg-white border border-slate-200 rounded px-2.5 py-1.5 focus:outline-none focus:border-indigo-505 focus:border-indigo-500 font-bold"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-slate-555 mb-1 font-semibold">Categoría</label>
                        <select 
                          value={newAnnCategory} 
                          onChange={e => setNewAnnCategory(e.target.value as any)}
                          className="w-full bg-white border border-slate-200 rounded px-2 py-1.5 focus:outline-none"
                        >
                          <option value="Académico">Académico</option>
                          <option value="Urgente">Urgente</option>
                          <option value="Finanzas">Finanzas</option>
                          <option value="Evento">Evento</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-slate-555 mb-1 font-semibold">Autor</label>
                        <input 
                          type="text" 
                          required
                          value={newAnnAuthor}
                          onChange={e => setNewAnnAuthor(e.target.value)}
                          className="w-full bg-white border border-slate-200 rounded px-2 py-1.5 focus:outline-none font-bold"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-slate-555 mb-2 font-semibold">Contenido del anuncio</label>
                      <textarea 
                        required
                        rows={3}
                        placeholder="Escriba las directivas del comunicado..."
                        value={newAnnContent}
                        onChange={e => setNewAnnContent(e.target.value)}
                        className="w-full bg-white border border-slate-200 rounded p-2.5 focus:outline-none focus:border-indigo-500"
                      />
                    </div>
                    <div className="flex justify-end space-x-2">
                      <button 
                        type="button" 
                        onClick={() => setShowAddAnnence(false)}
                        className="px-3 py-1.5 bg-slate-200 text-slate-700 rounded hover:bg-slate-305 hover:bg-slate-300 font-bold"
                      >
                        Cancelar
                      </button>
                      <button 
                        type="submit" 
                        className="px-3 py-1.5 bg-indigo-600 text-white rounded hover:bg-indigo-705 hover:bg-indigo-700 font-black"
                      >
                        Publicar ahora
                      </button>
                    </div>
                  </motion.form>
                )}
              </AnimatePresence>

              {/* Announcement List */}
              <div className="flex-1 overflow-y-auto space-y-4 pr-1 scrollbar-thin text-slate-800">
                {announcements.map((item) => (
                  <div 
                    key={item.id} 
                    className={`p-4 rounded-xl border transition-all text-xs relative ${
                      item.category === 'Urgente'
                        ? 'bg-rose-50/50 border-rose-150/70 hover:border-rose-300'
                        : item.category === 'Finanzas'
                        ? 'bg-amber-50/50 border-amber-150/70 hover:border-amber-300'
                        : item.category === 'Evento'
                        ? 'bg-sky-50/50 border-sky-150/70 hover:border-sky-300'
                        : 'bg-slate-50 border-slate-150/70 hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                        item.category === 'Urgente'
                          ? 'bg-rose-100 text-rose-800 animate-pulse'
                          : item.category === 'Finanzas'
                          ? 'bg-amber-100 text-amber-805 text-amber-800'
                          : item.category === 'Evento'
                          ? 'bg-sky-100 text-sky-850'
                          : 'bg-slate-200 text-slate-750'
                      }`}>
                        {item.category}
                      </span>
                      <span className="text-slate-400 font-mono text-[11px]">{item.date}</span>
                    </div>
                    <h4 className="font-bold text-slate-900 text-sm mb-1 leading-snug">{item.title}</h4>
                    <p className="text-slate-600 leading-relaxed break-words">{item.content}</p>
                    <div className="border-t border-slate-100/50 mt-2.5 pt-2 flex items-center justify-between text-[11px] text-slate-505 text-slate-500 font-medium">
                      <span>Emitido por: {item.author}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

      </div>

    </div>
  );
}
