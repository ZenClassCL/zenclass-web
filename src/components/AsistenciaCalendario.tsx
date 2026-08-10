import React, { useState, useEffect, useMemo } from 'react';
import { MineducEnrollmentEntry, AccessLogEntry, CalendarDay, Course, ClassAttendanceSession } from '../types';
import { 
  Calendar as CalendarIcon, 
  BookOpen, 
  Users, 
  Search, 
  Download, 
  FileSpreadsheet, 
  AlertCircle, 
  CheckCircle, 
  ArrowLeft, 
  Clock, 
  ShieldAlert, 
  FileText, 
  HelpCircle,
  FileCheck2,
  BookmarkCheck,
  Building,
  Plus,
  Trash2,
  CalendarDays,
  FileCode,
  Sliders,
  Settings,
  Grid,
  CheckCircle2,
  FilePlus2,
  UploadCloud,
  FileUp,
  Briefcase,
  ToggleLeft,
  ToggleRight,
  Info,
  Layers
} from 'lucide-react';

interface AsistenciaCalendarioProps {
  enrollmentList: MineducEnrollmentEntry[];
  accessLogs: AccessLogEntry[];
  calendarDays: CalendarDay[];
  setCalendarDays: React.Dispatch<React.SetStateAction<CalendarDay[]>>;
  courses: Course[];
  activeRole: string;
  currentWorkerId: string;
  activeStudentId?: string;
  attendanceSessions?: ClassAttendanceSession[];
  selectedPeriod?: string;
}

interface ScheduleCell {
  subject: string;
  teacherId: string;
  teacherName: string;
  room?: string;
}

interface SchedulePeriod {
  id: string;
  name: string;
  timeStart: string;
  timeEnd: string;
  type: 'clase' | 'recreo';
  monday?: ScheduleCell;
  tuesday?: ScheduleCell;
  wednesday?: ScheduleCell;
  thursday?: ScheduleCell;
  friday?: ScheduleCell;
}

interface RexResolution {
  id: string;
  rexNumber: string;
  emittedDate: string;
  title: string;
  description: string;
  regionSeremi: string;
  status: 'Aprobada' | 'En Revisión' | 'Archivada';
  fileName?: string;
}

export default function AsistenciaCalendario({
  enrollmentList,
  accessLogs,
  calendarDays,
  setCalendarDays,
  courses,
  activeRole,
  currentWorkerId,
  activeStudentId,
  attendanceSessions = [],
  selectedPeriod
}: AsistenciaCalendarioProps) {
  // Main Module navigation: 'sige' (asistencia) | 'horarios' | 'calendario-rex'
  const [mainTab, setMainTab] = useState<'sige' | 'horarios' | 'calendario-rex'>('sige');

  const isPeriodClosed = useMemo(() => {
    try {
      const stored = localStorage.getItem('school_period_parameters');
      const params = stored ? JSON.parse(stored) : {};
      const activeP = selectedPeriod || localStorage.getItem('selected_period') || '2026';
      return params[activeP]?.status === 'Cerrado';
    } catch {
      return false;
    }
  }, [selectedPeriod]);

  // SUB-TAB inside SIGE
  const [sigeTab, setSigeTab] = useState<'mensual' | 'bienvenida' | 'diaria' | 'reportes'>('mensual');
  const [selectedYear, setSelectedYear] = useState<number>(2026);
  const [selectedMonth, setSelectedMonth] = useState<number>(5); // 0-indexed: 5 = JUNIO

  // Selected Course for SIGE detailed grid
  const [activeCourseId, setActiveCourseId] = useState<string | null>(null);
  
  // Local state for feedback alerts
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Load registered workers/teachers
  const [workersList] = useState<any[]>(() => {
    try {
      const stored = localStorage.getItem('school_workers');
      if (stored) return JSON.parse(stored);
    } catch (e) {
      console.error(e);
    }
    return [
      { id: 'WRK-001', name: 'Carlos Espinoza V.', role: 'Director', email: 'director@colegio.cl' },
      { id: 'WRK-002', name: 'Francisca Antileo', role: 'Profesor', email: 'francisca.antileo@colegio.cl' },
      { id: 'WRK-003', name: 'Sebastián Lagos B.', role: 'Profesor', email: 'sebastián.lagos@colegio.cl' },
      { id: 'WRK-004', name: 'María Inés Oyarzún', role: 'UTP', email: 'maria.oyarzun@colegio.cl' },
      { id: 'WRK-005', name: 'Verónica Saavedra', role: 'EspecialistaPIE', email: 'veronica.pie@colegio.cl' }
    ];
  });

  const monthsList = [
    { value: 2, label: 'MARZO', indexDigit: 3 },
    { value: 3, label: 'ABRIL', indexDigit: 4 },
    { value: 4, label: 'MAYO', indexDigit: 5 },
    { value: 5, label: 'JUNIO', indexDigit: 6 },
    { value: 6, label: 'JULIO', indexDigit: 7 },
    { value: 7, label: 'AGOSTO', indexDigit: 8 },
    { value: 8, label: 'SEPTIEMBRE', indexDigit: 9 },
    { value: 9, label: 'OCTUBRE', indexDigit: 10 },
    { value: 10, label: 'NOVIEMBRE', indexDigit: 11 },
    { value: 11, label: 'DICIEMBRE', indexDigit: 12 }
  ];

  // If a Teacher is logged in, auto filter or restrict
  const isProfesor = activeRole === 'Profesor';
  const assignedCourse = courses.find(c => c.teacherId === currentWorkerId);

  useEffect(() => {
    if (isProfesor && assignedCourse && mainTab === 'sige') {
      setActiveCourseId(assignedCourse.id);
    }
  }, [isProfesor, assignedCourse, mainTab]);

  // ==========================================
  // STATE & DEFAULTS FOR "HORARIOS POR CURSO"
  // ==========================================
  const [selectedHorarioCourseId, setSelectedHorarioCourseId] = useState<string>(() => {
    if (courses.length > 0) return courses[0].id;
    return '';
  });

  // State to manage weekly timetable blocks for all courses
  const [courseSchedules, setCourseSchedules] = useState<{ [courseId: string]: SchedulePeriod[] }>(() => {
    try {
      const stored = localStorage.getItem('school_course_schedules');
      if (stored) return JSON.parse(stored);
    } catch (e) {
      console.error(e);
    }

    if (localStorage.getItem('zenclass_official_blank_production_v15')) {
      return {};
    }

    const defaultPeriods: SchedulePeriod[] = [
      {
        id: 'bp1',
        name: '1° Bloque',
        timeStart: '08:15',
        timeEnd: '09:45',
        type: 'clase',
        monday: { subject: 'Matemática', teacherId: 'WRK-002', teacherName: 'Francisca Antileo' },
        tuesday: { subject: 'Lenguaje y Comunicación', teacherId: 'WRK-003', teacherName: 'Sebastián Lagos B.' },
        wednesday: { subject: 'Ciencias Naturales', teacherId: 'WRK-002', teacherName: 'Francisca Antileo' },
        thursday: { subject: 'Historia y Geografía', teacherId: 'WRK-003', teacherName: 'Sebastián Lagos B.' },
        friday: { subject: 'Inglés', teacherId: 'WRK-003', teacherName: 'Sebastián Lagos B.' }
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
        type: 'clase',
        monday: { subject: 'Artes Visuales', teacherId: 'WRK-003', teacherName: 'Sebastián Lagos B.' },
        tuesday: { subject: 'Matemática', teacherId: 'WRK-002', teacherName: 'Francisca Antileo' },
        wednesday: { subject: 'Historia y Geografía', teacherId: 'WRK-003', teacherName: 'Sebastián Lagos B.' },
        thursday: { subject: 'Lenguaje y Comunicación', teacherId: 'WRK-003', teacherName: 'Sebastián Lagos B.' },
        friday: { subject: 'Música', teacherId: 'WRK-002', teacherName: 'Francisca Antileo' }
      },
      {
        id: 'br2',
        name: 'Recreo Almuerzo',
        timeStart: '11:30',
        timeEnd: '12:15',
        type: 'recreo'
      },
      {
        id: 'bp3',
        name: '3° Bloque',
        timeStart: '12:15',
        timeEnd: '13:45',
        type: 'clase',
        monday: { subject: 'Tecnología', teacherId: 'WRK-002', teacherName: 'Francisca Antileo' },
        tuesday: { subject: 'Educación Física y Salud', teacherId: 'WRK-003', teacherName: 'Sebastián Lagos B.' },
        wednesday: { subject: 'Matemática', teacherId: 'WRK-002', teacherName: 'Francisca Antileo' },
        thursday: { subject: 'Inglés', teacherId: 'WRK-003', teacherName: 'Sebastián Lagos B.' },
        friday: { subject: 'Consejo de Curso / Orientación', teacherId: 'WRK-001', teacherName: 'Carlos Espinoza V.' }
      }
    ];

    return {
      'default': defaultPeriods
    };
  });

  useEffect(() => {
    localStorage.setItem('school_course_schedules', JSON.stringify(courseSchedules));
  }, [courseSchedules]);

  // Active schedule periods for the currently selected course on "Horarios por Curso"
  const currentSchedule: SchedulePeriod[] = courseSchedules[selectedHorarioCourseId] || courseSchedules['default'] || [];

  // Editing single cell modal/form states
  const [editingCell, setEditingCell] = useState<{
    periodId: string;
    dayKey: 'monday' | 'tuesday' | 'wednesday' | 'thursday' | 'friday';
  } | null>(null);
  const [cellSubject, setCellSubject] = useState<string>('');
  const [cellTeacherId, setCellTeacherId] = useState<string>('');

  // Editing Block periods states (to add/remove periods)
  const [newPeriodName, setNewPeriodName] = useState<string>('');
  const [newPeriodStart, setNewPeriodStart] = useState<string>('14:00');
  const [newPeriodEnd, setNewPeriodEnd] = useState<string>('15:30');
  const [newPeriodType, setNewPeriodType] = useState<'clase' | 'recreo'>('clase');

  // ==========================================
  // STATE & DEFAULTS FOR "CALENDARIO ANUAL REX"
  // ==========================================
  const [academicModel, setAcademicModel] = useState<'Semestral' | 'Trimestral'>(() => {
    return (localStorage.getItem('school_academic_model') as 'Semestral' | 'Trimestral') || 'Semestral';
  });

  // Active worked days of the week (Chilean school standard is Mon-Fri or Mon-Sat)
  const [workedDays, setWorkedDays] = useState<string[]>(() => {
    const stored = localStorage.getItem('school_calendar_worked_days_v2');
    return stored ? JSON.parse(stored) : ['LU', 'MA', 'MI', 'JU', 'VI'];
  });

  const [courseWorkedDaysMap] = useState<Record<string, string[]>>(() => {
    const stored = localStorage.getItem('school_course_worked_days');
    if (stored) {
      try { return JSON.parse(stored); } catch (e) {}
    }
    return {};
  });

  const [modalityWorkedDaysMap] = useState<Record<string, string[]>>(() => {
    const stored = localStorage.getItem('school_modality_worked_days');
    if (stored) {
      try { return JSON.parse(stored); } catch (e) {}
    }
    return {};
  });

  const [courseModalityMap] = useState<Record<string, string>>(() => {
    const stored = localStorage.getItem('school_course_modality_map');
    if (stored) {
      try { return JSON.parse(stored); } catch (e) {}
    }
    return {};
  });

  const getCourseModalityId = (course: any) => {
    if (courseModalityMap[course?.id]) {
      return courseModalityMap[course.id];
    }
    const name = (course?.name || '').toLowerCase();
    if (name.includes('parvularia') || name.includes('kinder') || name.includes('transición') || name.includes('párvulo') || name.includes('jardín')) {
      return 'parvularia';
    }
    if (name.includes('media') || name.includes('medio') || name.includes('secundaria')) {
      if (name.includes('tecnico') || name.includes('técnico') || name.includes('tp')) {
        return 'media_tp';
      }
      return 'media_hc';
    }
    if (name.includes('adulto') || name.includes('epja') || name.includes('vespertino') || name.includes('noche')) {
      return 'adultos_epja';
    }
    return 'basica_jec';
  };

  // Active educational modalities with their active plans and required lecture weeks
  const [modalities, setModalities] = useState<any[]>(() => {
    const defaultModalities = [
      { id: 'parvularia', name: 'Educación Parvularia / Infantil', active: true, start: '2026-03-02', end: '2026-12-11', weeks: 38 },
      { id: 'basica_jec', name: 'Educación Básica Regular (con Jornada Completa)', active: true, start: '2026-03-02', end: '2026-12-18', weeks: 38 },
      { id: 'basica_sin_jec', name: 'Educación Básica Regular (sin Jornada Completa)', active: false, start: '2026-03-02', end: '2026-12-25', weeks: 40 },
      { id: 'media_hc', name: 'Educación Media Humanístico-Científica', active: true, start: '2026-03-02', end: '2026-11-27', weeks: 38 },
      { id: 'media_tp', name: 'Educación Media Técnico-Profesional', active: false, start: '2026-03-02', end: '2026-11-27', weeks: 38 },
      { id: 'adultos_epja', name: 'Educación de Adultos (EPJA)', active: false, start: '2026-03-02', end: '2026-11-20', weeks: 36 }
    ];
    const stored = localStorage.getItem('school_calendar_modalities_v2');
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      } catch (e) {
        // Fallback
      }
    }
    return defaultModalities;
  });

  useEffect(() => {
    if (!selectedPeriod) return;
    const yearStr = selectedPeriod;
    const yr = Number(selectedPeriod);
    if (!isNaN(yr)) {
      setSelectedYear(yr);
    }

    const repY = (dStr: string | undefined): string => {
      if (!dStr) return '';
      const parts = dStr.split('-');
      if (parts.length >= 1) {
        parts[0] = yearStr;
      }
      return parts.join('-');
    };

    // 1. workedDays
    const storedWorkedDays = localStorage.getItem(`school_calendar_worked_days_v2_${yearStr}`);
    if (storedWorkedDays) {
      setWorkedDays(JSON.parse(storedWorkedDays));
    } else {
      const oldVal = localStorage.getItem('school_calendar_worked_days_v2');
      setWorkedDays(oldVal ? JSON.parse(oldVal) : ['LU', 'MA', 'MI', 'JU', 'VI']);
    }

    // 2. modalities
    let loadedModalities = null;
    const storedModalities = localStorage.getItem(`school_calendar_modalities_v2_${yearStr}`);
    if (storedModalities) {
      try {
        const parsed = JSON.parse(storedModalities);
        if (Array.isArray(parsed) && parsed.length > 0) {
          loadedModalities = parsed;
        }
      } catch (e) {
        // Ignore and fallback
      }
    }

    if (loadedModalities) {
      setModalities(loadedModalities);
    } else {
      const defaultModalities = [
        { id: 'parvularia', name: 'Educación Parvularia / Infantil', active: true, start: repY('2026-03-02'), end: repY('2026-12-11'), weeks: 38 },
        { id: 'basica_jec', name: 'Educación Básica Regular (con Jornada Completa)', active: true, start: repY('2026-03-02'), end: repY('2026-12-18'), weeks: 38 },
        { id: 'basica_sin_jec', name: 'Educación Básica Regular (sin Jornada Completa)', active: false, start: repY('2026-03-02'), end: repY('2026-12-25'), weeks: 40 },
        { id: 'media_hc', name: 'Educación Media Humanístico-Científica', active: true, start: repY('2026-03-02'), end: repY('2026-11-27'), weeks: 38 },
        { id: 'media_tp', name: 'Educación Media Técnico-Profesional', active: false, start: repY('2026-03-02'), end: repY('2026-11-27'), weeks: 38 },
        { id: 'adultos_epja', name: 'Educación de Adultos (EPJA)', active: false, start: repY('2026-03-02'), end: repY('2026-11-20'), weeks: 36 }
      ];
      setModalities(defaultModalities);
    }

    // 3. academicModel
    const storedModel = localStorage.getItem(`school_academic_model_${yearStr}`);
    if (storedModel) {
      setAcademicModel(storedModel as 'Semestral' | 'Trimestral');
    } else {
      const oldVal = localStorage.getItem('school_academic_model');
      setAcademicModel((oldVal as 'Semestral' | 'Trimestral') || 'Semestral');
    }

    // 4. semester / trimester / vacation dates
    setSemestre1Start(localStorage.getItem(`school_semestre1_start_${yearStr}`) || repY('2026-03-02'));
    setSemestre1End(localStorage.getItem(`school_semestre1_end_${yearStr}`) || repY('2026-07-10'));
    setSemestre2Start(localStorage.getItem(`school_semestre2_start_${yearStr}`) || repY('2026-07-27'));
    setSemestre2End(localStorage.getItem(`school_semestre2_end_${yearStr}`) || repY('2026-12-11'));

    setTrimestre1Start(localStorage.getItem(`school_trimestre1_start_${yearStr}`) || repY('2026-03-02'));
    setTrimestre1End(localStorage.getItem(`school_trimestre1_end_${yearStr}`) || repY('2026-05-29'));
    setTrimestre2Start(localStorage.getItem(`school_trimestre2_start_${yearStr}`) || repY('2026-06-01'));
    setTrimestre2End(localStorage.getItem(`school_trimestre2_end_${yearStr}`) || repY('2026-09-11'));
    setTrimestre3Start(localStorage.getItem(`school_trimestre3_start_${yearStr}`) || repY('2026-09-14'));
    setTrimestre3End(localStorage.getItem(`school_trimestre3_end_${yearStr}`) || repY('2026-12-11'));

    setVacacionesInviernoStart(localStorage.getItem(`school_vacaciones_invierno_start_${yearStr}`) || repY('2026-07-13'));
    setVacacionesInviernoEnd(localStorage.getItem(`school_vacaciones_invierno_end_${yearStr}`) || repY('2026-07-24'));
    setCustomDayDate(repY('2026-12-14'));

    // 5. REX resolutions
    const storedRex = localStorage.getItem(`school_rex_resolutions_${yearStr}`);
    if (storedRex) {
      setResList(JSON.parse(storedRex));
    } else {
      setResList([
        {
          id: `REX-${yearStr}-056`,
          rexNumber: `REX Nº 0341 / ${yearStr}`,
          emittedDate: repY('2026-04-12'),
          title: 'Modificación Calendario Escolar Regional - Suspensión Temporal de Clases',
          description: 'Seremi de Educación autoriza interferiado del día 30 de abril a recuperar el día sábado 16 de mayo.',
          regionSeremi: 'Región Metropolitana de Santiago',
          status: 'Aprobada',
          fileName: 'rex_0341_modificacion_calendario.pdf'
        },
        {
          id: `REX-${yearStr}-089`,
          rexNumber: `REX Nº 0982 / ${yearStr}`,
          emittedDate: repY('2026-05-18'),
          title: 'Suspensión Extraordinaria por Preemergencia Ambiental',
          description: 'Decreto SEREMI susbana actividades físicas y suspende la jornada del 19 de mayo por mala calidad del aire.',
          regionSeremi: 'Región de Valparaíso',
          status: 'Aprobada',
          fileName: 'rex_0982_preemergencia_ambiental.pdf'
        }
      ]);
    }
  }, [selectedPeriod]);

  useEffect(() => {
    localStorage.setItem('school_calendar_worked_days_v2', JSON.stringify(workedDays));
    if (selectedPeriod) {
      localStorage.setItem(`school_calendar_worked_days_v2_${selectedPeriod}`, JSON.stringify(workedDays));
    }
  }, [workedDays, selectedPeriod]);

  useEffect(() => {
    if (modalities && Array.isArray(modalities) && modalities.length > 0) {
      localStorage.setItem('school_calendar_modalities_v2', JSON.stringify(modalities));
      if (selectedPeriod) {
        localStorage.setItem(`school_calendar_modalities_v2_${selectedPeriod}`, JSON.stringify(modalities));
      }
    }
  }, [modalities, selectedPeriod]);

  const [calendarConfigTab, setCalendarConfigTab] = useState<'estructura' | 'modalidades' | 'feriados'>('estructura');

  // Dates configuration for visual display
  const [semestre1Start, setSemestre1Start] = useState<string>('2026-03-02');
  const [semestre1End, setSemestre1End] = useState<string>('2026-07-10');
  const [semestre2Start, setSemestre2Start] = useState<string>('2026-07-27');
  const [semestre2End, setSemestre2End] = useState<string>('2026-12-11');

  const [trimestre1Start, setTrimestre1Start] = useState<string>('2026-03-02');
  const [trimestre1End, setTrimestre1End] = useState<string>('2026-05-29');
  const [trimestre2Start, setTrimestre2Start] = useState<string>('2026-06-01');
  const [trimestre2End, setTrimestre2End] = useState<string>('2026-09-11');
  const [trimestre3Start, setTrimestre3Start] = useState<string>('2026-09-14');
  const [trimestre3End, setTrimestre3End] = useState<string>('2026-12-11');

  const [vacacionesInviernoStart, setVacacionesInviernoStart] = useState<string>('2026-07-13');
  const [vacacionesInviernoEnd, setVacacionesInviernoEnd] = useState<string>('2026-07-24');

  // List of official REX resolutions log
  const [resList, setResList] = useState<RexResolution[]>(() => {
    const stored = localStorage.getItem('school_rex_resolutions');
    if (stored) return JSON.parse(stored);
    if (localStorage.getItem('zenclass_official_blank_production_v15')) {
      return [];
    }
    return [
      {
        id: 'REX-2026-056',
        rexNumber: 'REX Nº 0341 / 2026',
        emittedDate: '2026-04-12',
        title: 'Modificación Calendario Escolar Regional - Suspensión Temporal de Clases',
        description: 'Seremi de Educación autoriza interferiado del día 30 de abril a recuperar el día sábado 16 de mayo.',
        regionSeremi: 'Región Metropolitana de Santiago',
        status: 'Aprobada',
        fileName: 'rex_0341_modificacion_calendario.pdf'
      },
      {
        id: 'REX-2026-089',
        rexNumber: 'REX Nº 0982 / 2026',
        emittedDate: '2026-05-18',
        title: 'Suspensión Extraordinaria por Preemergencia Ambiental',
        description: 'Decreto SEREMI susbana actividades físicas y suspende la jornada del 19 de mayo por mala calidad del aire.',
        regionSeremi: 'Región de Valparaíso',
        status: 'Aprobada',
        fileName: 'rex_0982_preemergencia_ambiental.pdf'
      }
    ];
  });

  // State to upload/register a new resolution (REX)
  const [newRexNum, setNewRexNum] = useState<string>('');
  const [newRexDate, setNewRexDate] = useState<string>('2026-06-09');
  const [newRexTitle, setNewRexTitle] = useState<string>('');
  const [newRexDesc, setNewRexDesc] = useState<string>('');
  const [newRexSeremi, setNewRexSeremi] = useState<string>('Región Metropolitana de Santiago');
  const [uploadedFileName, setUploadedFileName] = useState<string>('');
  const [isDragging, setIsDragging] = useState<boolean>(false);

  // States to easily configure toggled/custom days
  const [customDayDate, setCustomDayDate] = useState<string>('2026-12-14');
  const [customDayType, setCustomDayType] = useState<'Feriado' | 'Vacaciones' | 'Clase a Recuperar' | 'Clases Suspendidas' | 'Recuperación Fin de Año'>('Feriado');
  const [customDayTitle, setCustomDayTitle] = useState<string>('');
  const [customDayScope, setCustomDayScope] = useState<'todos' | 'curso' | 'modalidad'>('todos');
  const [customDayCourseId, setCustomDayCourseId] = useState<string>('');
  const [customDayModalityId, setCustomDayModalityId] = useState<string>('');

  // Enhanced Holiday state fields
  const [customDayRexNumber, setCustomDayRexNumber] = useState<string>('');
  const [customDayRexDate, setCustomDayRexDate] = useState<string>('');
  const [customDayRexIssuer, setCustomDayRexIssuer] = useState<string>('SEREMI de Educación');
  const [customDayCategory, setCustomDayCategory] = useState<'feriado_ley' | 'suspension_programada' | 'fuerza_mayor' | 'recuperacion'>('feriado_ley');
  const [customDayIsWorked, setCustomDayIsWorked] = useState<boolean>(false);
  const [customDayFileName, setCustomDayFileName] = useState<string>('');
  const [customDayFileDragging, setCustomDayFileDragging] = useState<boolean>(false);

  // Custom Inline Confirmation States (to bypass iframe sandboxed alert/confirm blocks)
  const [showDeleteAllConfirm, setShowDeleteAllConfirm] = useState<boolean>(false);
  const [dayToConfirmDelete, setDayToConfirmDelete] = useState<any | null>(null);
  
  // Simulated official document viewer
  const [previewingDayDoc, setPreviewingDayDoc] = useState<any | null>(null);

  useEffect(() => {
    localStorage.setItem('school_rex_resolutions', JSON.stringify(resList));
    if (selectedPeriod) {
      localStorage.setItem(`school_rex_resolutions_${selectedPeriod}`, JSON.stringify(resList));
    }
  }, [resList, selectedPeriod]);

  useEffect(() => {
    localStorage.setItem('school_academic_model', academicModel);
    if (selectedPeriod) {
      localStorage.setItem(`school_academic_model_${selectedPeriod}`, academicModel);
    }
  }, [academicModel, selectedPeriod]);

  // ==========================================
  // ATTENDANCE CALCULATION VARIABLES (SIGE)
  // ==========================================
  const totalDaysInMonth = new Date(selectedYear, selectedMonth + 1, 0).getDate();
  const daysArray = Array.from({ length: totalDaysInMonth }, (_, i) => i + 1);

  const isWeekend = (dayNum: number, courseId?: string) => {
    const d = new Date(selectedYear, selectedMonth, dayNum);
    const dayOfWeek = d.getDay();
    const dayLetters = ['DO', 'LU', 'MA', 'MI', 'JU', 'VI', 'SA'];
    const dayLetter = dayLetters[dayOfWeek];

    let activeWorkedDays = workedDays;
    const targetCourseId = courseId || activeCourseId;
    if (targetCourseId) {
      if (courseWorkedDaysMap[targetCourseId]) {
        activeWorkedDays = courseWorkedDaysMap[targetCourseId];
      } else {
        const courseObj = courses.find(c => c.id === targetCourseId);
        if (courseObj) {
          const modId = getCourseModalityId(courseObj);
          if (modId && modalityWorkedDaysMap[modId]) {
            activeWorkedDays = modalityWorkedDaysMap[modId];
          }
        }
      }
    } else {
      // Fallback if no course is selected
      return dayOfWeek === 0 || dayOfWeek === 6;
    }
    return !activeWorkedDays.includes(dayLetter);
  };

  const getWeekdayLetter = (dayNum: number): string => {
    const daysName = ['D', 'L', 'M', 'M', 'J', 'V', 'S'];
    const d = new Date(selectedYear, selectedMonth, dayNum);
    return daysName[d.getDay()];
  };

  const formatDateString = (dayNum: number): string => {
    const yyyy = selectedYear;
    const mm = String(selectedMonth + 1).padStart(2, '0');
    const dd = String(dayNum).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  };

  const getDayConfig = (dayNum: number): CalendarDay | undefined => {
    const fDate = formatDateString(dayNum);
    return calendarDays.find(c => c.date === fDate);
  };

  const getCourseStatusDot = (courseName: string): 'green' | 'red' => {
    const mmStr = String(selectedMonth + 1).padStart(2, '0');
    const hasAnySession = attendanceSessions.some(session => {
      return session.grade === courseName && session.date.substring(0, 7) === `${selectedYear}-${mmStr}`;
    });
    return hasAnySession ? 'green' : 'red';
  };

  const getStudentsForCourse = (courseName: string) => {
    return enrollmentList.filter(s => s.grade === courseName && !s.isDeleted && s.status === 'Vigente')
      .sort((a, b) => a.studentName.localeCompare(b.studentName));
  };

  const getMineducAttendanceForStudent = (studentId: string, dayNum: number, courseName: string): 'presente' | 'ausente' | 'no-matriculado' | 'sin-registro' | 'no-trabajado' => {
    const fDate = formatDateString(dayNum);
    
    const crs = courses.find(c => c.name === courseName);
    const config = getDayConfig(dayNum);
    if (isWeekend(dayNum, crs?.id) || (config && config.isBlocked)) {
      return 'no-trabajado';
    }

    const studentObj = enrollmentList.find(s => s.id === studentId);
    if (studentObj && studentObj.enrollmentDate && studentObj.enrollmentDate > fDate) {
      return 'no-matriculado';
    }

    const daySessions = attendanceSessions.filter(s => s.grade === courseName && s.date === fDate);
    
    if (daySessions.length === 0) {
      return 'sin-registro';
    }

    const wasAbsent = daySessions.some(s => s.absents && s.absents.includes(studentId));
    if (wasAbsent) {
      return 'ausente';
    }

    const wasPresent = daySessions.some(s => s.presents && s.presents.includes(studentId));
    if (wasPresent) {
      return 'presente';
    }

    return 'sin-registro';
  };

  const calculateSchoolAttendanceStats = (studentId: string, courseName: string) => {
    let lectiveDaysCount = 0;
    let presentDaysCount = 0;

    daysArray.forEach(dayNum => {
      const status = getMineducAttendanceForStudent(studentId, dayNum, courseName);
      if (status === 'presente' || status === 'ausente') {
        lectiveDaysCount++;
        if (status === 'presente') {
          presentDaysCount++;
        }
      }
    });

    if (lectiveDaysCount === 0) return { percent: 100, present: 0, total: 0 };
    return {
      percent: Math.round((presentDaysCount / lectiveDaysCount) * 100),
      present: presentDaysCount,
      total: lectiveDaysCount
    };
  };

  const activeCourse = courses.find(c => c.id === activeCourseId);

  const handleDeclareSIGE = () => {
    if (isPeriodClosed) {
      alert('⚠️ Operación Denegada: El período académico se encuentra cerrado.');
      return;
    }
    if (!activeCourse) return;
    setSuccessMessage(`¡Cierre de Registro Exitoso! Se ha guardado y cerrado la planilla de asistencia del curso ${activeCourse.name} para el mes de ${monthsList.find(m => m.value === selectedMonth)?.label} 2026 de forma local en el sistema de gestión. Los datos coinciden plenamente con el Libro de Clases.`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setTimeout(() => {
      setSuccessMessage(null);
    }, 7000);
  };

  // ==========================================
  // HANDLERS FOR "HORARIOS POR CURSO"
  // ==========================================
  const handleOpenCellEditor = (periodId: string, dayKey: 'monday' | 'tuesday' | 'wednesday' | 'thursday' | 'friday') => {
    const targetPeriod = currentSchedule.find(p => p.id === periodId);
    if (!targetPeriod) return;
    
    const cell = targetPeriod[dayKey] || { subject: '', teacherId: '', teacherName: '' };
    setCellSubject(cell.subject);
    setCellTeacherId(cell.teacherId || '');
    setEditingCell({ periodId, dayKey });
  };

  const handleSaveCell = (e: React.FormEvent) => {
    e.preventDefault();
    if (isPeriodClosed) {
      alert('⚠️ Operación Denegada: El período académico se encuentra cerrado.');
      return;
    }
    if (!editingCell) return;

    const { periodId, dayKey } = editingCell;
    const assignedTeacher = workersList.find(w => w.id === cellTeacherId);
    const updatedCell: ScheduleCell = {
      subject: cellSubject,
      teacherId: cellTeacherId,
      teacherName: assignedTeacher ? assignedTeacher.name : 'No Asignado'
    };

    setCourseSchedules(prev => {
      const currentPeriods = prev[selectedHorarioCourseId] || prev['default'] || [];
      const updatedPeriods = currentPeriods.map(p => {
        if (p.id === periodId) {
          return {
            ...p,
            [dayKey]: updatedCell
          };
        }
        return p;
      });
      return {
        ...prev,
        [selectedHorarioCourseId]: updatedPeriods
      };
    });

    setEditingCell(null);
    setSuccessMessage(`Bloque de horario editado exitosamente para el curso.`);
    setTimeout(() => setSuccessMessage(null), 4000);
  };

  const handleAddAndConfigurePeriod = (e: React.FormEvent) => {
    e.preventDefault();
    if (isPeriodClosed) {
      alert('⚠️ Operación Denegada: El período académico se encuentra cerrado.');
      return;
    }
    if (!newPeriodName) return;

    const newPeriod: SchedulePeriod = {
      id: 'custom-' + Date.now(),
      name: newPeriodName,
      timeStart: newPeriodStart,
      timeEnd: newPeriodEnd,
      type: newPeriodType
    };

    setCourseSchedules(prev => {
      const currentList = prev[selectedHorarioCourseId] || prev['default'] || [];
      const newList = [...currentList, newPeriod].sort((a, b) => a.timeStart.localeCompare(b.timeStart));
      return {
        ...prev,
        [selectedHorarioCourseId]: newList
      };
    });

    setNewPeriodName('');
    setSuccessMessage(`Nuevo período/recreo de clases "${newPeriodName}" creado.`);
    setTimeout(() => setSuccessMessage(null), 4000);
  };

  const handleDeletePeriod = (periodId: string) => {
    if (isPeriodClosed) {
      alert('⚠️ Operación Denegada: El período académico se encuentra cerrado.');
      return;
    }
    if (!confirm('¿Está seguro de eliminar este bloque de clases o recreo del horario del curso?')) return;
    setCourseSchedules(prev => {
      const currentList = prev[selectedHorarioCourseId] || prev['default'] || [];
      const newList = currentList.filter(p => p.id !== periodId);
      return {
        ...prev,
        [selectedHorarioCourseId]: newList
      };
    });
    setSuccessMessage('Bloque eliminado del horario.');
    setTimeout(() => setSuccessMessage(null), 4000);
  };

  // ==========================================
  // HANDLERS FOR "CALENDARIO ANUAL REX" & RESOLUTIONS
  // ==========================================
  const handleAddRexResolution = (e: React.FormEvent) => {
    e.preventDefault();
    if (isPeriodClosed) {
      alert('⚠️ Operación Denegada: El período académico se encuentra cerrado.');
      return;
    }
    if (!newRexNum || !newRexTitle) {
      alert('Por favor ingrese el número de resolución y el título.');
      return;
    }

    const newRex: RexResolution = {
      id: 'REX-' + Date.now(),
      rexNumber: newRexNum,
      emittedDate: newRexDate,
      title: newRexTitle,
      description: newRexDesc,
      regionSeremi: newRexSeremi,
      status: 'Aprobada',
      fileName: uploadedFileName || 'documento_adjunto_rex.pdf'
    };

    setResList(prev => [newRex, ...prev]);
    setNewRexNum('');
    setNewRexTitle('');
    setNewRexDesc('');
    setUploadedFileName('');
    setSuccessMessage(`Se ha ingresado la resolución exenta Mineduc "${newRex.rexNumber}" al registro del colegio.`);
    setTimeout(() => setSuccessMessage(null), 5000);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const file = e.dataTransfer.files[0];
      setUploadedFileName(file.name);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setUploadedFileName(e.target.files[0].name);
    }
  };

  // Add custom unworked/holiday day in calendarDays prop
  const handleToggleOrConfigureDay = (dateStr: string, isCurrentlyBlocked: boolean) => {
    if (isPeriodClosed) {
      alert('⚠️ Operación Denegada: El período académico se encuentra cerrado.');
      return;
    }
    if (isCurrentlyBlocked) {
      // Switch back to worked day (remove from calendarDays)
      setCalendarDays(prev => prev.filter(c => c.date !== dateStr));
      setSuccessMessage(`El día ${dateStr} ha sido modificado exitosamente a DÍA TRABAJADO / REGULAR.`);
    } else {
      // Toggle to unworked / blocked
      const title = prompt('Motivo de la suspensión o feriado (ej: Interferiado, Clima extrema, Vacaciones, Aniversario del Colegio):', 'Suspendido por Planificación');
      if (title === null) return; // Cancelled
      
      const newBlockedDay: CalendarDay = {
        date: dateStr,
        type: 'Feriado',
        title: title || 'Feriado Escolar / Suspensión REX',
        isBlocked: true
      };
      setCalendarDays(prev => {
        // Prevent duplicate
        const filtered = prev.filter(c => c.date !== dateStr);
        return [...filtered, newBlockedDay];
      });
      setSuccessMessage(`El día ${dateStr} ha sido suspendido: "${title}". Se actualizó el Libro de Clases.`);
    }
    setTimeout(() => setSuccessMessage(null), 5000);
  };

  // Helper inside calendar days loop
  const isDayBlocked = (dayNum: number): boolean => {
    const fDate = formatDateString(dayNum);
    const config = calendarDays.find(c => c.date === fDate);
    if (config) {
      return !!config.isBlocked;
    }
    return isWeekend(dayNum, activeCourseId || undefined);
  };

  const getDayConfigTitle = (dayNum: number): string => {
    if (isWeekend(dayNum, activeCourseId || undefined)) return 'Fin de Semana';
    const fDate = formatDateString(dayNum);
    const config = calendarDays.find(c => c.date === fDate);
    return config ? `${config.type}: ${config.title}` : 'Día Hábil Regular de Actividades';
  };

  return (
    <div className="font-sans" id="sige-attendance-container">
      
      {/* 📋 Sige Specific sub-tabs inside 'sige' */}
      {mainTab === 'sige' && (
        <div className="bg-slate-100 border-b border-slate-300 flex flex-wrap text-xs font-bold">
          <button 
            onClick={() => { setSigeTab('bienvenida'); setActiveCourseId(null); }}
            className={`px-5 py-3.5 transition-colors cursor-pointer border-r ${sigeTab === 'bienvenida' ? 'bg-[#FFF9EA] text-indigo-950 border-b-2 border-b-[#003480]' : 'text-slate-600 hover:bg-slate-200'}`}
          >
            Inicio Asistencia
          </button>
          <button 
            onClick={() => { setSigeTab('mensual'); }}
            className={`px-5 py-3.5 transition-colors cursor-pointer border-r ${sigeTab === 'mensual' ? 'bg-[#FFF9EA] text-indigo-950 border-b-2 border-b-[#003480]' : 'text-slate-600 hover:bg-slate-200'}`}
          >
            Asistencia Mensual / Rezagada
          </button>
          <button 
            onClick={() => setSigeTab('diaria')}
            className={`px-5 py-3.5 transition-colors cursor-pointer border-r ${sigeTab === 'diaria' ? 'bg-[#FFF9EA] text-indigo-950 border-b-2 border-b-[#003480]' : 'text-slate-600 hover:bg-slate-200'}`}
          >
            Asistencia Diaria Directa
          </button>
          <button 
            onClick={() => setSigeTab('reportes')}
            className={`px-5 py-3.5 transition-colors cursor-pointer border-r ${sigeTab === 'reportes' ? 'bg-[#FFF9EA] text-indigo-950 border-b-2 border-b-[#003480]' : 'text-slate-600 hover:bg-slate-200'}`}
          >
            Reportes y Archivos de Asistencia
          </button>

        </div>
      )}

      {/* 🌿 Khaki Sub-navbar like school style */}
      <div className="bg-[#F0ECD8] border-b border-[#D8D2BC] px-6 py-2.5 flex justify-between items-center text-xs font-semibold text-[#5A543F]">
        <div className="flex items-center space-x-3">
          <span className="font-extrabold text-[#7D7355] uppercase">MODO ACTIVO:</span>
          {mainTab === 'sige' && (
            <span className="text-[#6d6345] uppercase">Control de Asistencia General • {activeCourseId ? `Planilla Activa: ${activeCourse?.name}` : 'Directorio General'}</span>
          )}
          {mainTab === 'horarios' && (
            <span className="text-[#6d6345] uppercase">Planificador de Bloques de Horas y Carga Docente</span>
          )}
          {mainTab === 'calendario-rex' && (
            <span className="text-[#6d6345] uppercase">Planificador Permanente • Feriados y Festivos • Modificación de Días Laborables</span>
          )}
        </div>
        <div className="text-[11px] text-slate-600 font-bold select-none">
          Módulo de Control y Planificación de Jornadas de Clases
        </div>
      </div>

      {isPeriodClosed && (
        <div className="mx-6 mt-6 p-5 bg-amber-50 border-l-4 border-amber-500 text-amber-900 rounded-r-xl flex items-start gap-4 text-xs shadow-3xs font-sans">
          <svg className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
          <div>
            <span className="font-extrabold block text-sm text-amber-950 uppercase tracking-tight">Período Académico Cerrado ({selectedPeriod})</span>
            <p className="mt-1 text-slate-600 leading-relaxed font-sans">
              El período académico seleccionado se encuentra cerrado definitivamente. Los cambios, adición o remoción de asistencia diaria, bloques de horario, feriados oficiales, resoluciones REX o modalidades educativas no están permitidos. Toda la información mostrada es estrictamente de <strong>Solo Lectura</strong>.
            </p>
          </div>
        </div>
      )}

      {/* ⚠️ Feedback Messages */}
      {successMessage && (
        <div className="m-6 p-4 bg-emerald-50 border-l-4 border-emerald-600 rounded-lg text-emerald-900 text-xs flex items-start space-x-3 shadow-sm">
          <CheckCircle className="w-5 h-5 text-emerald-650 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <span className="font-black text-sm uppercase block">Sincronización Confirmada</span>
            <p className="font-medium text-xs leading-relaxed">{successMessage}</p>
          </div>
        </div>
      )}

      {/* 📌 MAIN COMPONENTS CONTAINER */}
      <div className="p-6">

        {/* =========================================================================
            SECTION 1: SIGE DECLARATION MODULE (ASISTENCIA)
            ========================================================================= */}
        {mainTab === 'sige' && (
          <div className="space-y-6">
            
            {/* 1.1 VIEW: WELCOME SCREEN (Bienvenida) */}
            {sigeTab === 'bienvenida' && !activeCourseId && (
              <div className="bg-white rounded-xl border p-8 max-w-4xl mx-auto text-slate-700 space-y-5 shadow-xs" id="sige-welcome">
                <div className="text-center space-y-2">
                  <span className="text-xs uppercase text-[#003480] font-black tracking-widest bg-blue-50 px-3 py-1 rounded-full border border-blue-100">Gestión Escolar Interna</span>
                  <h2 className="text-xl font-black text-slate-800">Bienvenido al Módulo de Registro de Asistencia Oficial</h2>
                  <p className="text-slate-500 text-xs">Atención del sistema interno de control de asistencia general del establecimiento.</p>
                </div>

                <div className="border bg-slate-50 p-5 rounded-xl text-xs leading-relaxed space-y-3">
                  <span className="font-black text-slate-900 block text-xs uppercase text-indigo-900">📚 Consideraciones de la Gestión de Asistencia:</span>
                  <p>
                    De conformidad con las normas de organización interna del establecimiento, la asistencia mensual registrada constituye el insumo primordial para el control de permanencia escolar de cada estudiante.
                  </p>
                  <p>
                    Este módulo se encuentra <strong>interconectado exclusivamente con el Libro de Clases Digital</strong>. No requiere doble digitación: evalúa de forma directa las firmas y clases registradas por el cuerpo docente y consolida la asistencia mensual para los procesos de reporte y control de la dirección del establecimiento.
                  </p>
                </div>

                <div className="flex justify-center pt-2">
                  <button 
                    onClick={() => setSigeTab('mensual')}
                    className="bg-[#003480] hover:bg-[#002863] text-white font-extrabold px-6 py-2.5 rounded-lg text-xs cursor-pointer shadow-sm flex items-center space-x-2"
                  >
                    <span>Acceder al Registro de Asistencia del Mes</span>
                  </button>
                </div>
              </div>
            )}

            {/* 1.2 VIEW: MAIN COURSE SELECTOR */}
            {sigeTab === 'mensual' && !activeCourseId && (
              <div className="space-y-6 animate-fade-in" id="sige-course-selector-view">
                
                {/* Header Title block mimicking standard label */}
                <div className="border-b pb-2 flex justify-between items-center">
                  <div>
                    <h2 className="text-[#003480] text-lg font-black tracking-tight uppercase flex items-center">
                      <FileText className="w-5 h-5 mr-1.5 shrink-0 text-[#003480]" />
                      Ingresar Asistencia Alumnos
                    </h2>
                    <p className="text-xs text-slate-500 font-semibold italic mt-0.5">Seleccione el periodo de registro y el curso correspondientes para administrar la periodicidad.</p>
                  </div>
                </div>

                {/* Simbología Box (Screenshot Match!) */}
                <div className="bg-[#FAF9F5] border border-[#E9E4DC] p-4 text-xs text-[#524B3E] space-y-1 rounded-md">
                  <span className="font-black uppercase text-[#887D65] block tracking-wide mb-1.5 text-[11px]">Simbología de Gestión del Mes:</span>
                  <div className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-8 font-medium">
                    <span className="flex items-center">
                      <span className="w-3.5 h-3.5 rounded-full bg-red-600 inline-block mr-2 border border-red-800"></span>
                      El curso tiene alumnos sin asistencia registrada en el Libro de Clases para este mes.
                    </span>
                    <span className="flex items-center">
                      <span className="w-3.5 h-3.5 rounded-full bg-emerald-600 inline-block mr-2 border border-emerald-800"></span>
                      El curso cuenta con asistencia declarada / conciliada al 100% con firmas digitales.
                    </span>
                  </div>
                  <p className="text-[10px] text-slate-405 italic pt-1 font-semibold">
                    * Entre paréntesis se indica el número de alumnos con matrícula activa en cada curso. Para modificar feriados o días festivos, use la pestaña de "Planificador Calendario Anual" arriba.
                  </p>
                </div>

                {/* Periodo de Declaración Box (Screenshot Match!) */}
                <div className="bg-white border rounded-lg p-5 shadow-3xs space-y-4">
                  <span className="text-[#003480] font-black text-xs uppercase block border-b pb-1">Periodo de Declaración</span>
                  <p className="text-xs text-slate-500 font-semibold leading-relaxed">
                    Seleccione el año y mes a informar. Recuerde que: <strong className="text-slate-800">Todos los meses deben ser declarados por esta vía (marzo a diciembre 2026) sin excepción alguna.</strong>
                  </p>

                  <div className="flex flex-wrap gap-6 items-center text-xs">
                    <div className="space-y-1">
                      <label className="block font-black text-slate-650">Año Escolar:</label>
                      <select 
                        value={selectedYear}
                        onChange={e => setSelectedYear(Number(e.target.value))}
                        className="bg-white border rounded-md p-2 font-black font-mono w-28 text-slate-850"
                      >
                        <option value={2026}>2026</option>
                        <option value={2025}>2025</option>
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="block font-black text-slate-650">Mes de Declaración:</label>
                      <select 
                        value={selectedMonth}
                        onChange={e => setSelectedMonth(Number(e.target.value))}
                        className="bg-white border rounded-md p-2 font-mono font-black text-[#003480] w-64"
                      >
                        {monthsList.map(m => (
                          <option key={m.value} value={m.value}>
                            {m.label} (Digitación Mes [{m.indexDigit}])
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>

                {/* Simulated educational category - Educación Básica/Media */}
                <div className="space-y-4">
                  <div className="bg-[#003480] text-white px-4 py-2 font-black text-xs tracking-wider uppercase rounded-t-lg select-none">
                    363 - EDUCACIÓN GENERAL BÁSICA & MEDIA COMÚN (CONSOLIDADO DE MATRÍCULAS GENERAL)
                  </div>
                  
                  <div className="bg-white border-x border-b p-5 rounded-b-lg grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {courses.length === 0 ? (
                      <div className="col-span-full py-12 text-center text-slate-400 space-y-2">
                        <BookOpen className="w-10 h-10 mx-auto text-slate-300" />
                        <p className="text-xs font-black">No se registran cursos creados en este establecimiento militar u oficial.</p>
                        <p className="text-[11px] text-slate-400">Vaya al módulo de "Cursos" en matrícula para configurar su estructura educativa regular.</p>
                      </div>
                    ) : (
                      courses.map(course => {
                        const statusDot = getCourseStatusDot(course.name);
                        const courseStudents = getStudentsForCourse(course.name);

                        return (
                          <button
                            key={course.id}
                            onClick={() => setActiveCourseId(course.id)}
                            className="p-4 rounded-xl border border-slate-205 hover:bg-[#FAF9F5] hover:border-slate-350 text-left transition-all cursor-pointer group flex items-start justify-between shadow-3xs"
                          >
                            <div className="space-y-1">
                              <div className="flex items-center space-x-2">
                                <span className={`w-3 h-3 rounded-full shrink-0 border ${statusDot === 'green' ? 'bg-emerald-600 border-emerald-800' : 'bg-red-600 border-red-800'}`} />
                                <strong className="text-xs text-slate-800 font-extrabold group-hover:text-[#003480] truncate block w-40">{course.name}</strong>
                              </div>
                              <span className="block text-[10px] text-slate-400 font-mono font-bold uppercase">{course.id} • JORNADA: {course.jornada}</span>
                            </div>
                            <div className="bg-slate-100 px-2 py-1 rounded text-center min-w-[50px]">
                              <span className="block text-[11px] font-black font-mono text-slate-700">{courseStudents.length}</span>
                              <span className="text-[8px] uppercase font-bold text-slate-400">MATRIC.</span>
                            </div>
                          </button>
                        );
                      })
                    )}
                  </div>
                </div>

              </div>
            )}

            {/* 1.3 VIEW: THE MAJESTIC INTERACTIVE SIGE MATRICULAR ATTENDANCE GRID */}
            {sigeTab === 'mensual' && activeCourseId && activeCourse && (
              <div className="space-y-6 animate-fade-in" id="sige-attendance-matrix-view">
                
                {/* Header bar back to courses */}
                <div className="flex justify-between items-center border-b pb-2 flex-wrap gap-2">
                  <div>
                    <h2 className="text-[#003480] text-lg font-black tracking-tight uppercase">
                      Declarar Asistencia Alumnos
                    </h2>
                    <div className="text-slate-600 text-xs font-bold leading-relaxed space-y-0.5 mt-0.5">
                      <div>Régimen: <strong className="text-slate-800">Educación Regular</strong> — Nivel/Curso: <strong className="text-indigo-900 uppercase">{activeCourse.name}</strong></div>
                      <div>Mes a Informar: <strong className="text-[#003480]">{monthsList.find(m => m.value === selectedMonth)?.label} {selectedYear}</strong></div>
                    </div>
                  </div>
                  <button 
                    onClick={() => setActiveCourseId(null)}
                    className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-705 rounded-lg text-xs font-bold flex items-center space-x-1.5 transition-all text-slate-800 cursor-pointer border"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>Volver a Cursos</span>
                  </button>
                </div>

                {/* Simbología Box */}
                <div className="bg-[#FAF9F5] border border-[#E9E4DC] p-4 text-xs text-[#524B3E] space-y-2 rounded-md">
                  <span className="font-black uppercase text-[#887D65] block tracking-wide text-[11px]">Simbología Oficial de Asistencia:</span>
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3 font-medium text-[11px]">
                    <span className="flex items-center">
                      <span className="w-5 h-5 bg-[#FFFBEA] text-emerald-850 border-orange-200 border font-mono font-black rounded flex items-center justify-center text-[10px] mr-1.5">✔️</span>
                      Presente
                    </span>
                    <span className="flex items-center">
                      <span className="w-5 h-5 bg-white text-rose-700 border-slate-300 border font-mono font-medium rounded flex items-center justify-center text-[10px] mr-1.5">❌</span>
                      Ausente
                    </span>
                    <span className="flex items-center">
                      <span className="w-5 h-5 bg-rose-100 text-rose-800 border-rose-350 border rounded-full font-mono font-black flex items-center justify-center text-[9px] mr-1.5">✖️</span>
                      Día no trabajado / Feriado
                    </span>
                    <span className="flex items-center">
                      <span className="w-5 h-5 bg-sky-100 text-sky-800 border-sky-350 border font-mono font-black rounded-full flex items-center justify-center text-[9px] mr-1.5">➖</span>
                      No matriculado / retirado
                    </span>
                    <span className="flex items-center">
                      <span className="w-3.5 h-3.5 bg-sky-400 border border-sky-650 rounded-full inline-block mr-1.5"></span>
                      Sin registro docente
                    </span>
                  </div>
                  <p className="text-[10px] text-slate-400 italic pt-1.5 font-semibold">
                    * Los datos que visualiza se nutren automáticamente y de forma exclusiva de las actas de clases firmadas del Libro de Clases Digital. Toda rectificación debe coordinarse con el profesor de asignatura.
                  </p>
                </div>

                {/* Attendance matrix container */}
                <div className="bg-white rounded-lg border border-slate-205 shadow-3xs overflow-hidden">
                  <div className="overflow-x-auto max-w-full">
                    <table className="w-full text-left border-collapse min-w-[1100px]">
                      <thead>
                        <tr className="bg-slate-50 text-[10px] font-mono text-slate-550 border-b">
                          <th className="p-3 sticky left-0 bg-slate-50 z-20 border-r min-w-[40px] text-center">№</th>
                          <th className="p-3 sticky left-0 z-20 bg-slate-50 border-r min-w-[210px] left-[40px]">Apellidos, Nombres del Estudiante</th>
                          <th className="p-2 text-center text-rose-850 bg-rose-50/50 border-r w-14 font-black">Asist. %</th>
                          
                          {daysArray.map(dayNum => {
                            const isWe = isWeekend(dayNum, activeCourse.id);
                            const config = getDayConfig(dayNum);
                            const isUnworked = isWe || (config && config.isBlocked);
                            
                            return (
                              <th 
                                key={dayNum} 
                                className={`p-1 text-center font-bold border-r min-w-[32px] ${isUnworked ? 'bg-rose-50 text-rose-900 border-rose-100' : 'bg-slate-100 text-slate-800'}`}
                                title={getDayConfigTitle(dayNum)}
                              >
                                <span className="block font-black text-[10px]">{dayNum}</span>
                                <span className="text-[8.5px] font-extrabold uppercase text-slate-400">{getWeekdayLetter(dayNum)}</span>
                              </th>
                            );
                          })}
                          <th className="p-3 text-center text-rose-800 bg-rose-50 border-l font-black w-14">Pres.</th>
                        </tr>
                      </thead>
                      
                      <tbody className="divide-y text-[11.5px] font-medium text-slate-700">
                        {getStudentsForCourse(activeCourse.name).map((student, idx) => {
                          const stats = calculateSchoolAttendanceStats(student.id, activeCourse.name);
                          
                          return (
                            <tr key={student.id} className="hover:bg-slate-50/50 transition-colors">
                              
                              {/* Row Index */}
                              <td className="p-2 text-center font-mono font-medium text-slate-400 border-r sticky left-0 bg-white z-10">
                                {idx + 1}
                              </td>
                              
                              {/* Student Identity */}
                              <td className="p-2 font-bold text-slate-900 sticky left-[40px] bg-white z-10 border-r shadow-3xs max-w-[210px] truncate">
                                <span className="block truncate uppercase text-slate-800">{student.studentName}</span>
                                <span className="text-[9.5px] font-bold text-slate-400 font-mono uppercase">{student.rut}</span>
                              </td>
                              
                              {/* Percent column */}
                              <td className={`p-2 text-center border-r font-mono font-extrabold text-[11.5px] text-slate-850 ${stats.percent >= 85 ? 'bg-emerald-50 text-emerald-800 font-black' : 'bg-rose-50 text-rose-800'}`}>
                                {stats.percent}%
                              </td>

                              {/* Day Columns */}
                              {daysArray.map(dayNum => {
                                const status = getMineducAttendanceForStudent(student.id, dayNum, activeCourse.name);
                                
                                let cellText = '•';
                                let cellStyle = 'bg-white text-slate-350';
                                let cellTitle = 'Falta registro';

                                if (status === 'presente') {
                                  cellText = '✔️';
                                  cellStyle = 'bg-[#FFFBEA] text-emerald-850 font-extrabold text-[10.5px]';
                                  cellTitle = 'Presente';
                                } else if (status === 'ausente') {
                                  cellText = '❌';
                                  cellStyle = 'bg-white text-rose-750 font-black text-[10px]';
                                  cellTitle = 'Ausente';
                                } else if (status === 'no-trabajado') {
                                  cellText = '✖️';
                                  cellStyle = 'bg-rose-50 text-rose-500 font-extrabold text-[9px] border-rose-100';
                                  cellTitle = getDayConfigTitle(dayNum);
                                } else if (status === 'no-matriculado') {
                                  cellText = '➖';
                                  cellStyle = 'bg-sky-55/40 text-sky-400 font-bold';
                                  cellTitle = 'No matriculado aún';
                                } else if (status === 'sin-registro') {
                                  cellText = '●';
                                  cellStyle = 'bg-white text-sky-400 font-bold text-[9px]';
                                  cellTitle = 'Sin registro docente';
                                }

                                return (
                                  <td 
                                    key={dayNum} 
                                    className={`p-1.5 text-center border-r font-mono border-dashed border-slate-200 ${cellStyle}`}
                                    title={`${cellTitle} - Día ${dayNum}`}
                                  >
                                    {cellText}
                                  </td>
                                );
                              })}

                              {/* Total Presents */}
                              <td className="p-2 text-center font-bold font-mono text-[11.5px] text-rose-650 bg-rose-50 border-l font-black">
                                {stats.present}
                              </td>

                            </tr>
                          );
                        })}

                        {getStudentsForCourse(activeCourse.name).length === 0 && (
                          <tr>
                            <td colSpan={totalDaysInMonth + 4} className="p-12 text-center text-slate-400">
                              <Users className="w-10 h-10 mx-auto text-slate-250 mb-2" />
                              <span className="font-extrabold text-xs block">El libro de matrícula general no registra alumnos vigentes para el curso {activeCourse.name}.</span>
                              <span className="text-[11px] text-slate-405 block">Registre matrículas en el módulo respectivo para matricular a sus alumnos.</span>
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Declare officially button (verification match concept) */}
                {getStudentsForCourse(activeCourse.name).length > 0 && (
                  <div className="bg-slate-50 border p-4 rounded-lg flex flex-col sm:flex-row justify-between items-center gap-4">
                    <div className="text-xs text-slate-500 font-bold max-w-lg">
                      <span className="text-[#003480] uppercase block mb-1">Declaración de fe de asistencia</span>
                      Al presionar el botón declara que las asistencias aquí consolidadas corresponden plenamente con las firmas electrónicas del docente recopiladas en la plataforma.
                    </div>
                    
                    <button
                      onClick={handleDeclareSIGE}
                      className="bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold py-3 px-6 rounded-lg text-xs cursor-pointer shadow-md transition-colors flex items-center space-x-2"
                    >
                      <FileCheck2 className="w-4 h-4 shrink-0" />
                      <span>Guardar Declaración de Asistencia</span>
                    </button>
                  </div>
                )}

              </div>
            )}

            {/* 1.4 VIEW: REGULAR DAILY ATTENDANCE (Asistencia Diaria) */}
            {sigeTab === 'diaria' && (
              <div className="bg-white rounded-xl border p-6 text-slate-700 space-y-5 shadow-3xs" id="sige-diaria">
                <div>
                  <h3 className="font-extrabold text-slate-900 text-sm tracking-tight flex items-center gap-1.5 uppercase text-[#003480]">
                    <Clock className="w-4 h-4 text-[#003480]" />
                    Asistencia Diaria Directa
                  </h3>
                  <p className="text-slate-400 text-[11px]">Monitoreo en tiempo real de los bloques cursados durante la jornada oficial actual.</p>
                </div>

                <div className="max-w-2xl mx-auto rounded-xl border p-5 space-y-4">
                  <span className="font-black text-xs text-slate-800 uppercase block">Consultar Bitácora por Módulo o Asignatura</span>
                  <p className="text-xs text-slate-500">
                    A continuación puede visualizar los reportes consolidados del libro de asistencia por asignatura. Seleccione un curso e ingrese para ver los bloques firmados pedagógicamente.
                  </p>

                  <div className="grid grid-cols-2 gap-3 text-xs">
                    {courses.map(c => (
                      <button
                        key={c.id}
                        onClick={() => {
                          setActiveCourseId(c.id);
                          setSigeTab('mensual');
                        }}
                        className="p-3 border rounded-lg text-left hover:bg-slate-105 transition-colors font-bold text-slate-800 uppercase block cursor-pointer"
                      >
                        🏫 {c.name}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* 1.5 VIEW: REPORT MODULE (Reportes sige) */}
            {sigeTab === 'reportes' && (
              <div className="bg-white rounded-xl border p-6 text-slate-700 space-y-5 shadow-3xs hover:border-slate-350 transition-all" id="sige-reportes-view">
                <div>
                  <h3 className="font-extrabold text-slate-900 text-sm uppercase tracking-tight flex items-center gap-1.5 text-[#003480]">
                    <BookmarkCheck className="w-4 h-4 text-[#003480]" />
                    Reportes de Consolidación de Asistencia Interna
                  </h3>
                  <p className="text-slate-400 text-[11px]">Módulo de exportación masiva de planillas firmadas para auditorías y controles de la administración del establecimiento.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="border p-4 rounded-xl hover:bg-slate-50 transition-colors">
                    <span className="font-black text-xs text-slate-800 block uppercase mb-1">Informe General de Asistencia SEP (Excel)</span>
                    <p className="text-[11px] text-slate-400 leading-snug mb-3">Tasa consolidada de alumnos prioritarios/preferentes con régimen SEP para subvención diferenciada.</p>
                    <button 
                      onClick={() => alert(`Generando planilla de exportación de Asistencia SEP en formato .xlsx para el mes de ${monthsList.find(m => m.value === selectedMonth)?.label}...`)}
                      className="bg-slate-800 hover:bg-slate-900 text-white font-extrabold px-3 py-1.5 rounded text-[10.5px] cursor-pointer flex items-center gap-1.5"
                    >
                      <FileSpreadsheet className="w-3.5 h-3.5" /> Exportar Planilla SEP
                    </button>
                  </div>

                  <div className="border p-4 rounded-xl hover:bg-slate-50 transition-colors">
                    <span className="font-black text-xs text-slate-800 block uppercase mb-1">Informe de Asistencia y Gestión (PDF)</span>
                    <p className="text-[11px] text-slate-400 leading-snug mb-3">Expediente oficial foliado con bitácoras de atrasos justificativos médicos y asistencia de asignaturas firmadas.</p>
                    <button 
                      onClick={() => alert(`Generando expediente de fiscalización certificado PDF para el mes de ${monthsList.find(m => m.value === selectedMonth)?.label}...`)}
                      className="bg-[#003480] hover:bg-blue-900 text-white font-extrabold px-3 py-1.5 rounded text-[10.5px] cursor-pointer flex items-center gap-1.5"
                    >
                      <Download className="w-3.5 h-3.5" /> Descargar Bitácora PDF
                    </button>
                  </div>
                </div>
              </div>
            )}

          </div>
        )}

        {/* =========================================================================
            SECTION 2: HORARIOS Y DOCENTES POR CURSO MODULE
            ========================================================================= */}
        {mainTab === 'horarios' && (
          <div className="space-y-6 animate-fade-in" id="horarios-cursos-module">
            
            {/* Header */}
            <div className="border-b pb-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h2 className="text-[#003480] text-lg font-black tracking-tight uppercase flex items-center gap-2">
                  <Clock className="w-5 h-5 text-[#003480]" />
                  Planificación de Horarios de Clases y Recreos
                </h2>
                <p className="text-xs text-slate-500">Configure la matriz horaria semanal de cada curso asignando asignaturas y docentes.</p>
              </div>

              {/* Course Selector Filter */}
              <div className="flex items-center space-x-2 text-xs">
                <span className="font-extrabold text-slate-750">Curso Activo:</span>
                <select
                  value={selectedHorarioCourseId}
                  onChange={(e) => setSelectedHorarioCourseId(e.target.value)}
                  className="bg-white border text-sm font-bold text-[#003480] rounded-lg p-2 max-w-xs focus:ring-2 focus:ring-[#003480]"
                >
                  {courses.map(c => (
                    <option key={c.id} value={c.id}>{c.name} ({c.jornada})</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Helper tips */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              {/* Form to add/insert custom time periods */}
              <div className="bg-white p-5 rounded-xl border space-y-4 shadow-3xs lg:col-span-1">
                <div className="border-b pb-1">
                  <h3 className="font-extrabold text-slate-800 text-xs uppercase flex items-center gap-1">
                    <Sliders className="w-4 h-4 text-emerald-600" />
                    Nuevo Bloque Horario
                  </h3>
                  <p className="text-[10px] text-slate-400">Inserte un recreo o bloque pedagógico a la jornada semanal de clases.</p>
                </div>

                <form onSubmit={handleAddAndConfigurePeriod} className="space-y-3.5 text-xs text-slate-700">
                  <div className="space-y-1">
                    <label className="block font-bold">Nombre del Bloque/Periodo:</label>
                    <input 
                      type="text" 
                      required 
                      value={newPeriodName}
                      onChange={e => setNewPeriodName(e.target.value)}
                      placeholder="Ej: 5° Bloque, Recreo Largo"
                      className="w-full text-xs p-2 border rounded bg-slate-50"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-1">
                      <label className="block font-bold">Inicio (Hora):</label>
                      <input 
                        type="time" 
                        required 
                        value={newPeriodStart}
                        onChange={e => setNewPeriodStart(e.target.value)}
                        className="w-full text-xs p-1.5 border rounded bg-slate-50 font-mono"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="block font-bold">Término (Hora):</label>
                      <input 
                        type="time" 
                        required 
                        value={newPeriodEnd}
                        onChange={e => setNewPeriodEnd(e.target.value)}
                        className="w-full text-xs p-1.5 border rounded bg-slate-50 font-mono"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="block font-bold">Tipo de Período:</label>
                    <div className="flex gap-4">
                      <label className="flex items-center space-x-1.5 font-semibold cursor-pointer">
                        <input 
                          type="radio" 
                          name="periodType" 
                          checked={newPeriodType === 'clase'} 
                          onChange={() => setNewPeriodType('clase')} 
                        />
                        <span>Horas de Clase</span>
                      </label>
                      <label className="flex items-center space-x-1.5 font-semibold cursor-pointer">
                        <input 
                          type="radio" 
                          name="periodType" 
                          checked={newPeriodType === 'recreo'} 
                          onChange={() => setNewPeriodType('recreo')} 
                        />
                        <span>Recreo / Almuerzo</span>
                      </label>
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-[#003480] hover:bg-slate-800 text-white font-extrabold py-2 px-3 rounded text-xs tracking-wide transition-all uppercase flex justify-center items-center gap-1 shrink-0"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Insertar Período</span>
                  </button>
                </form>

                <div className="bg-amber-50 p-3 rounded-lg border border-amber-200 text-[10.5px] leading-relaxed text-amber-900 font-medium">
                  <div className="flex items-center gap-1 font-bold uppercase text-[11px] text-amber-950 mb-1">
                    <Info className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                    Consejo de Horarios y Clases
                  </div>
                  Los horarios que configure aquí sincronizan de forma directa las pautas diarias del Libro de Clases Oficial para facilitar firmas biométricas/clave única.
                </div>
              </div>

              {/* Majestic Schedule Grid Table */}
              <div className="lg:col-span-2 space-y-4">
                
                {/* Editing Inline Cell Panel */}
                {editingCell && (
                  <div className="bg-[#FFF9EA] border-2 border-amber-200 p-4 rounded-xl shadow-xs space-y-3 animate-fade-in text-xs text-indigo-950">
                    <span className="font-extrabold block text-sm uppercase text-amber-900">
                      ✏️ Editar Celda de Horario: Bloque {editingCell.periodId} (Día: {editingCell.dayKey === 'monday' ? 'Lunes' : editingCell.dayKey === 'tuesday' ? 'Martes' : editingCell.dayKey === 'wednesday' ? 'Miércoles' : editingCell.dayKey === 'thursday' ? 'Jueves' : 'Viernes'})
                    </span>

                    <form onSubmit={handleSaveCell} className="grid grid-cols-1 md:grid-cols-3 gap-3 items-end">
                      <div className="space-y-1">
                        <label className="block font-bold">Asignatura Escolar:</label>
                        <select 
                          value={cellSubject} 
                          onChange={e => setCellSubject(e.target.value)}
                          className="w-full bg-white border p-2 rounded text-xs font-semibold"
                        >
                          <option value="">-- Sin Asignatura --</option>
                          <option value="Matemática">Matemática</option>
                          <option value="Lenguaje y Comunicación">Lenguaje y Comunicación</option>
                          <option value="Ciencias Naturales">Ciencias Naturales</option>
                          <option value="Historia y Geografía">Historia y Geografía</option>
                          <option value="Inglés">Inglés</option>
                          <option value="Educación Física y Salud">Educación Física y Salud</option>
                          <option value="Artes Visuales">Artes Visuales</option>
                          <option value="Música">Música</option>
                          <option value="Tecnología">Tecnología</option>
                          <option value="Filosofía">Filosofía</option>
                          <option value="Consejo de Curso / Orientación">Consejo de Curso / Orientación</option>
                        </select>
                      </div>

                      <div className="space-y-1">
                        <label className="block font-bold">Docente Titular:</label>
                        <select 
                          value={cellTeacherId} 
                          onChange={e => setCellTeacherId(e.target.value)}
                          className="w-full bg-white border p-2 rounded text-xs font-semibold animate-fade-in"
                        >
                          <option value="">-- Seleccionar Docente --</option>
                          {workersList.map(w => (
                            <option key={w.id} value={w.id}>{w.name} ({w.role})</option>
                          ))}
                        </select>
                      </div>

                      <div className="flex gap-2">
                        <button 
                          type="submit" 
                          className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold p-2 rounded text-xs cursor-pointer"
                        >
                          Guardar
                        </button>
                        <button 
                          type="button" 
                          onClick={() => setEditingCell(null)}
                          className="bg-slate-350 hover:bg-slate-400 text-slate-800 font-bold p-2 rounded text-xs bg-slate-200 cursor-pointer"
                        >
                          Cancelar
                        </button>
                      </div>
                    </form>
                  </div>
                )}

                <div className="bg-white rounded-xl border overflow-hidden shadow-3xs">
                  <div className="bg-slate-50 p-3.5 border-b flex justify-between items-center text-xs">
                    <span className="font-black text-slate-700 uppercase">Matriz Timetable Semanal para {courses.find(c => c.id === selectedHorarioCourseId)?.name || 'Curso'}</span>
                    <span className="text-[10px] font-mono font-bold text-slate-450 uppercase">RBD 40115</span>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs min-w-[750px]">
                      <thead>
                        <tr className="bg-slate-100 text-slate-600 font-extrabold border-b text-[10.5px]">
                          <th className="p-3 border-r w-32">Bloque / Horario</th>
                          <th className="p-3 border-r w-1/5 bg-slate-50/70">LUNES</th>
                          <th className="p-3 border-r w-1/5">MARTES</th>
                          <th className="p-3 border-r w-1/5 bg-slate-50/70">MIÉRCOLES</th>
                          <th className="p-3 border-r w-1/5">JUEVES</th>
                          <th className="p-3 w-1/5 bg-slate-50/70">VIERNES</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y font-medium text-slate-700">
                        {currentSchedule.map((p) => {
                          const isRecess = p.type === 'recreo';

                          if (isRecess) {
                            return (
                              <tr key={p.id} className="bg-indigo-50/30 text-indigo-950">
                                <td className="p-2.5 font-bold border-r bg-indigo-50 font-mono">
                                  <div className="text-[10.5px] uppercase tracking-wider text-indigo-700">{p.name}</div>
                                  <div className="text-[10px] text-slate-450">{p.timeStart} - {p.timeEnd}</div>
                                </td>
                                <td colSpan={5} className="p-3.5 text-center font-extrabold text-[11px] uppercase tracking-widest text-[#7C7A58] bg-[#FAF9F5] select-none border-dashed border-sky-100">
                                  ☕ {p.name} (Pausa Pedagógica y Recreo)
                                </td>
                              </tr>
                            );
                          }

                          return (
                            <tr key={p.id} className="hover:bg-slate-50/50">
                              {/* Period Name & Times */}
                              <td className="p-2.5 font-bold border-r bg-slate-50/80 font-mono select-none flex flex-col justify-between h-full min-h-[70px]">
                                <div>
                                  <div className="text-[11px] text-slate-800">{p.name}</div>
                                  <div className="text-[10px] text-slate-400 font-bold">{p.timeStart} - {p.timeEnd}</div>
                                </div>
                                <button
                                  onClick={() => handleDeletePeriod(p.id)}
                                  className="text-red-500 hover:text-red-700 font-bold text-[9px] uppercase mt-4 flex items-center gap-0.5"
                                >
                                  <Trash2 className="w-3 h-3" /> Eliminar
                                </button>
                              </td>

                              {/* Timetable Days Cells */}
                              {(['monday', 'tuesday', 'wednesday', 'thursday', 'friday'] as const).map((dayKey) => {
                                const cell = p[dayKey];
                                const hasSubject = cell && cell.subject;

                                return (
                                  <td 
                                    key={dayKey}
                                    onClick={() => handleOpenCellEditor(p.id, dayKey)}
                                    className={`p-2 border-r hover:bg-[#FFF9EA] cursor-pointer transition-colors relative group h-full h-16`}
                                  >
                                    {hasSubject ? (
                                      <div className="space-y-1 pr-4">
                                        <div className="font-extrabold text-[#003480] text-[11px] tracking-tight leading-tight uppercase">
                                          {cell.subject}
                                        </div>
                                        <div className="text-[9.5px] font-bold text-slate-450 truncate">
                                          {cell.teacherName}
                                        </div>
                                        <div className="text-[8px] bg-slate-100 uppercase font-bold text-slate-400 px-1 rounded inline-block">
                                          CLASE
                                        </div>
                                      </div>
                                    ) : (
                                      <span className="text-[10px] font-bold text-slate-350 italic block text-center py-2 select-none group-hover:text-[#003480]">
                                        + Asignar clase
                                      </span>
                                    )}
                                    <span className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 text-[10px] text-slate-400">✏️</span>
                                  </td>
                                );
                              })}
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>

              </div>
            </div>

          </div>
        )}

        {/* =========================================================================
            SECTION 3: PLANIFICADOR CALENDARIO ANUAL REX MODULE
            ========================================================================= */}
        {mainTab === 'calendario-rex' && (
          <div className="space-y-6 animate-fade-in" id="calendario-anual-rex-module">
            
            {/* Header */}
            <div className="border-b pb-4">
              <h2 className="text-[#003480] text-lg font-black tracking-tight uppercase flex items-center gap-2">
                <CalendarDays className="w-5 h-5 text-[#003480]" />
                Planificador de Calendario Escolar Anual
              </h2>
              <p className="text-xs text-slate-500">
                Mapee y configure la planificación académica oficial del año. Defina días semanales de jornada general, regímenes semestrales o trimestrales, semanas lectivas por plan de estudio y gestione el calendario de interferiados y días a recuperar.
              </p>
            </div>

            {/* Sub-navigation inside configuration module */}
            <div className="flex border-b border-slate-300 bg-slate-50 p-1.5 rounded-lg gap-2">
              <button
                type="button"
                onClick={() => setCalendarConfigTab('estructura')}
                className={`flex-1 sm:flex-initial py-2.5 px-4 rounded-md text-xs font-bold uppercase transition-all cursor-pointer flex items-center justify-center gap-2 ${calendarConfigTab === 'estructura' ? 'bg-[#003480] text-white shadow-xs' : 'text-slate-600 hover:bg-slate-200'}`}
              >
                <Settings className="w-4 h-4" />
                1. Estructura y Régimen Escolar
              </button>
              <button
                type="button"
                onClick={() => setCalendarConfigTab('modalidades')}
                className={`flex-1 sm:flex-initial py-2.5 px-4 rounded-md text-xs font-bold uppercase transition-all cursor-pointer flex items-center justify-center gap-2 ${calendarConfigTab === 'modalidades' ? 'bg-[#003480] text-white shadow-xs' : 'text-slate-600 hover:bg-slate-200'}`}
              >
                <BookOpen className="w-4 h-4" />
                2. Modalidades Educativas
              </button>
              <button
                type="button"
                onClick={() => setCalendarConfigTab('feriados')}
                className={`flex-1 sm:flex-initial py-2.5 px-4 rounded-md text-xs font-bold uppercase transition-all cursor-pointer flex items-center justify-center gap-2 ${calendarConfigTab === 'feriados' ? 'bg-[#003480] text-white shadow-xs' : 'text-slate-600 hover:bg-slate-200'}`}
              >
                <CalendarIcon className="w-4 h-4" />
                3. Feriados y Días a Recuperar
              </button>
            </div>

            {/* TAB 1: ESTRUCTURA Y JORNADA SEMANAL */}
            {calendarConfigTab === 'estructura' && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fade-in" id="cal-tab-estructura">
                
                {/* Structure config parameters */}
                <div className="bg-white p-5 rounded-xl border space-y-5 shadow-3xs lg:col-span-3">
                  <div className="border-b pb-2 flex justify-between items-center">
                    <div>
                      <h3 className="font-extrabold text-slate-800 text-sm uppercase flex items-center gap-1.5">
                        <Sliders className="w-4.5 h-4.5 text-[#003480]" />
                        Estructura del Régimen y Periodo Académico
                      </h3>
                      <p className="text-[10px] text-slate-400">Año de calendario escolar, días de jornada habitual y periodización del año.</p>
                    </div>
                    <span className="bg-[#003480] text-white text-[10px] font-bold px-2 py-0.5 rounded-full uppercase">Año General {selectedYear}</span>
                  </div>

                  <div className="space-y-4 text-xs text-slate-700">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* Year Selector */}
                      <div className="space-y-1">
                        <label className="block font-bold text-slate-700">Año de Planificación Calendario:</label>
                        <select
                          value={selectedYear}
                          onChange={(e) => setSelectedYear(Number(e.target.value))}
                          className="w-full p-2 border rounded-lg bg-slate-50 font-bold text-slate-850"
                        >
                          <option value={2026}>Periodo Escolar 2026</option>
                          <option value={2027}>Periodo Escolar 2027</option>
                          <option value={2025}>Periodo Escolar 2025</option>
                        </select>
                      </div>

                      {/* Division Type */}
                      <div className="space-y-1">
                        <label className="block font-bold text-slate-700">Régimen de División del Año:</label>
                        <div className="grid grid-cols-2 gap-2">
                          <button
                            type="button"
                            onClick={() => setAcademicModel('Semestral')}
                            className={`p-2 rounded-lg border text-xs font-bold text-center cursor-pointer transition-all ${academicModel === 'Semestral' ? 'bg-[#003480] text-white border-blue-900' : 'bg-slate-50 text-slate-650 hover:bg-slate-100'}`}
                          >
                            Semestral (2 periodos)
                          </button>
                          <button
                            type="button"
                            onClick={() => setAcademicModel('Trimestral')}
                            className={`p-2 rounded-lg border text-xs font-bold text-center cursor-pointer transition-all ${academicModel === 'Trimestral' ? 'bg-[#003480] text-white border-blue-900' : 'bg-slate-50 text-slate-650 hover:bg-slate-100'}`}
                          >
                            Trimestral (3 periodos)
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Días Trabajados Habituales de la Semana */}
                    <div className="space-y-2 border-t pt-3">
                      <label className="block font-bold text-slate-700">Días Trabajados Habituales (Jornada Semanal):</label>
                      <p className="text-[10px] text-slate-400">Marque los días de la semana en los cuales el establecimiento imparte clases regularmente para cómputos de asistencia.</p>
                      
                      <div className="grid grid-cols-7 gap-2">
                        {['LU', 'MA', 'MI', 'JU', 'VI', 'SA', 'DO'].map((day) => {
                          const isWorked = workedDays.includes(day);
                          const dayNamesFull: Record<string, string> = {
                            'LU': 'Lunes', 'MA': 'Martes', 'MI': 'Miércoles', 'JU': 'Jueves', 'VI': 'Viernes', 'SA': 'Sábado', 'DO': 'Domingo'
                          };
                          return (
                            <button
                              key={day}
                              type="button"
                              onClick={() => {
                                if (isWorked) {
                                  setWorkedDays(prev => prev.filter(d => d !== day));
                                } else {
                                  setWorkedDays(prev => [...prev, day]);
                                }
                              }}
                              className={`p-2.5 rounded-lg border flex flex-col items-center justify-center transition-all cursor-pointer ${isWorked ? 'bg-emerald-50 text-emerald-800 border-emerald-300 shadow-3xs' : 'bg-slate-50 text-slate-400 border-slate-200 hover:bg-slate-100'}`}
                            >
                              <span className="font-extrabold text-sm block">{day}</span>
                              <span className="text-[8px] uppercase">{dayNamesFull[day]}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Semester or Trimester Dates inputs */}
                    <div className="border-t pt-3 mt-3">
                      <h4 className="font-extrabold text-slate-800 mb-2">Fechas de Períodos Escolares</h4>
                      {academicModel === 'Semestral' ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="space-y-3 bg-slate-50 p-3 rounded-lg border">
                            <span className="font-black text-[#003480] uppercase text-[10px] block border-b pb-1">Primer Semestre</span>
                            <div className="grid grid-cols-2 gap-2 pt-1">
                              <div>
                                <span className="block text-[9px] font-bold text-slate-500 uppercase">Inicio:</span>
                                <input 
                                  type="date" 
                                  value={semestre1Start} 
                                  onChange={(e) => setSemestre1Start(e.target.value)}
                                  className="w-full p-1 border rounded bg-white font-mono text-[10.5px]"
                                />
                              </div>
                              <div>
                                <span className="block text-[9px] font-bold text-slate-500 uppercase">Término:</span>
                                <input 
                                  type="date" 
                                  value={semestre1End} 
                                  onChange={(e) => setSemestre1End(e.target.value)}
                                  className="w-full p-1 border rounded bg-white font-mono text-[10.5px]"
                                />
                              </div>
                            </div>
                          </div>

                          <div className="space-y-3 bg-slate-50 p-3 rounded-lg border">
                            <span className="font-black text-[#003480] uppercase text-[10px] block border-b pb-1">Segundo Semestre</span>
                            <div className="grid grid-cols-2 gap-2 pt-1">
                              <div>
                                <span className="block text-[9px] font-bold text-slate-500 uppercase">Inicio:</span>
                                <input 
                                  type="date" 
                                  value={semestre2Start} 
                                  onChange={(e) => setSemestre2Start(e.target.value)}
                                  className="w-full p-1 border rounded bg-white font-mono text-[10.5px]"
                                />
                              </div>
                              <div>
                                <span className="block text-[9px] font-bold text-slate-500 uppercase">Término:</span>
                                <input 
                                  type="date" 
                                  value={semestre2End} 
                                  onChange={(e) => setSemestre2End(e.target.value)}
                                  className="w-full p-1 border rounded bg-white font-mono text-[10.5px]"
                                />
                              </div>
                            </div>
                          </div>
                        </div>
                      ) : (
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                          <div className="space-y-2 bg-slate-50 p-2.5 rounded-lg border">
                            <span className="font-black text-[#003480] uppercase text-[10px] block border-b pb-1">1° Trimestre</span>
                            <div className="space-y-1.5 pt-1">
                              <div>
                                <span className="block text-[8px] font-bold text-slate-500">Inicio:</span>
                                <input type="date" value={trimestre1Start} onChange={e => setTrimestre1Start(e.target.value)} className="w-full p-1 border rounded bg-white font-mono text-[10px]" />
                              </div>
                              <div>
                                <span className="block text-[8px] font-bold text-slate-500">Término:</span>
                                <input type="date" value={trimestre1End} onChange={e => setTrimestre1End(e.target.value)} className="w-full p-1 border rounded bg-white font-mono text-[10px]" />
                              </div>
                            </div>
                          </div>

                          <div className="space-y-2 bg-slate-50 p-2.5 rounded-lg border">
                            <span className="font-black text-[#003480] uppercase text-[10px] block border-b pb-1">2° Trimestre</span>
                            <div className="space-y-1.5 pt-1">
                              <div>
                                <span className="block text-[8px] font-bold text-slate-500">Inicio:</span>
                                <input type="date" value={trimestre2Start} onChange={e => setTrimestre2Start(e.target.value)} className="w-full p-1 border rounded bg-white font-mono text-[10px]" />
                              </div>
                              <div>
                                <span className="block text-[8px] font-bold text-slate-500">Término:</span>
                                <input type="date" value={trimestre2End} onChange={e => setTrimestre2End(e.target.value)} className="w-full p-1 border rounded bg-white font-mono text-[10px]" />
                              </div>
                            </div>
                          </div>

                          <div className="space-y-2 bg-slate-50 p-2.5 rounded-lg border">
                            <span className="font-black text-[#003480] uppercase text-[10px] block border-b pb-1">3° Trimestre</span>
                            <div className="space-y-1.5 pt-1">
                              <div>
                                <span className="block text-[8px] font-bold text-slate-500">Inicio:</span>
                                <input type="date" value={trimestre3Start} onChange={e => setTrimestre3Start(e.target.value)} className="w-full p-1 border rounded bg-white font-mono text-[10px]" />
                              </div>
                              <div>
                                <span className="block text-[8px] font-bold text-slate-500">Término:</span>
                                <input type="date" value={trimestre3End} onChange={e => setTrimestre3End(e.target.value)} className="w-full p-1 border rounded bg-white font-mono text-[10px]" />
                              </div>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Winter holidays */}
                    <div className="space-y-2 border-t pt-3">
                      <span className="block font-bold text-slate-700 uppercase text-[10px]">Vacaciones Oficiales de Invierno Inter-período:</span>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <span className="block text-[9px] font-bold text-slate-400">Fecha Inicio de Vacaciones:</span>
                          <input 
                            type="date" 
                            value={vacacionesInviernoStart} 
                            onChange={(e) => setVacacionesInviernoStart(e.target.value)}
                            className="p-2 border rounded-lg w-full bg-slate-50 font-mono text-xs"
                          />
                        </div>
                        <div>
                          <span className="block text-[9px] font-bold text-slate-400">Fecha Fin de Vacaciones:</span>
                          <input 
                            type="date" 
                            value={vacacionesInviernoEnd} 
                            onChange={(e) => setVacacionesInviernoEnd(e.target.value)}
                            className="p-2 border rounded-lg w-full bg-slate-50 font-mono text-xs"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="pt-3">
                      <button
                        type="button"
                        onClick={() => {
                          if (isPeriodClosed) {
                            alert('⚠️ Operación Denegada: El período académico se encuentra cerrado.');
                            return;
                          }
                          const yearStr = selectedPeriod || localStorage.getItem('selected_period') || '2026';
                          localStorage.setItem('school_academic_model', academicModel);
                          localStorage.setItem(`school_academic_model_${yearStr}`, academicModel);
                          localStorage.setItem('school_calendar_worked_days_v2', JSON.stringify(workedDays));
                          localStorage.setItem(`school_calendar_worked_days_v2_${yearStr}`, JSON.stringify(workedDays));

                          // Guardar vacaciones y fechas por periodo
                          localStorage.setItem(`school_semestre1_start_${yearStr}`, semestre1Start);
                          localStorage.setItem(`school_semestre1_end_${yearStr}`, semestre1End);
                          localStorage.setItem(`school_semestre2_start_${yearStr}`, semestre2Start);
                          localStorage.setItem(`school_semestre2_end_${yearStr}`, semestre2End);

                          localStorage.setItem(`school_trimestre1_start_${yearStr}`, trimestre1Start);
                          localStorage.setItem(`school_trimestre1_end_${yearStr}`, trimestre1End);
                          localStorage.setItem(`school_trimestre2_start_${yearStr}`, trimestre2Start);
                          localStorage.setItem(`school_trimestre2_end_${yearStr}`, trimestre2End);
                          localStorage.setItem(`school_trimestre3_start_${yearStr}`, trimestre3Start);
                          localStorage.setItem(`school_trimestre3_end_${yearStr}`, trimestre3End);

                          localStorage.setItem(`school_vacaciones_invierno_start_${yearStr}`, vacacionesInviernoStart);
                          localStorage.setItem(`school_vacaciones_invierno_end_${yearStr}`, vacacionesInviernoEnd);

                          alert(`💾 Estructura de periodo escolar guardada de forma persistente para el periodo ${yearStr}.`);
                        }}
                        className="w-full bg-[#003480] hover:bg-slate-800 text-white font-extrabold py-3 px-4 rounded-lg uppercase transition-all shadow-xs"
                      >
                        ✓ Guardar Estructura Anual de Periodos
                      </button>
                    </div>

                  </div>
                </div>

                {/* Right Column Help / Metrics */}
                <div className="lg:col-span-3 grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="bg-[#FFF9EA] border border-[#FFEAB6] p-5 rounded-xl space-y-3.5 text-slate-850 text-xs">
                    <h4 className="font-extrabold uppercase text-[#6B5A10] flex items-center gap-1">
                      <Info className="w-4 h-4" />
                      Indicadores de Estructura de Jornada
                    </h4>
                    <p className="leading-relaxed text-[11px] text-slate-600">
                      En Chile, la cantidad oficial de días que se consideran hábiles y las semanas de clases inciden directamente en las planificaciones anuales de cobertura curricular. 
                    </p>
                    <div className="space-y-2 border-t border-[#F2DEAA] pt-2.5">
                      <div className="flex justify-between font-bold">
                        <span>Días hábiles planificados:</span>
                        <span className="text-[#003480]">{workedDays.length} días p/semana</span>
                      </div>
                      <div className="flex justify-between font-bold">
                        <span>Periodos académicos:</span>
                        <span className="text-[#003480]">{academicModel === 'Semestral' ? '2 Semestres' : '3 Trimestres'}</span>
                      </div>
                      <div className="flex justify-between font-bold">
                        <span>Modelo activo:</span>
                        <span className="bg-[#e0ecff] text-[#003480] px-1.5 py-0.5 rounded text-[10px]">Régimen Regular</span>
                      </div>
                    </div>
                  </div>

                  <div className="bg-slate-50 border p-5 rounded-xl text-xs space-y-3">
                    <h4 className="font-extrabold text-slate-800 uppercase">Instrucciones Sostenedor</h4>
                    <ul className="list-disc pl-4 space-y-1 text-[11px] text-slate-600">
                      <li>El primer día de clases de cada período debe concordar con lo visado por las directivas regionales.</li>
                      <li>Los sábados no se computan como hábiles a menos que se ingresen específicamente como "Días a Recuperar" por alguna suspensión aprobada.</li>
                    </ul>
                  </div>
                </div>

              </div>
            )}

            {/* TAB 2: MODALIDADES EDUCATIVAS */}
            {calendarConfigTab === 'modalidades' && (
              <div className="bg-white p-5 rounded-xl border space-y-5 shadow-3xs animate-fade-in" id="cal-tab-modalidades">
                <div className="border-b pb-2 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
                  <div>
                    <h3 className="font-extrabold text-[#003480] text-sm uppercase flex items-center gap-1.5">
                      <BookOpen className="w-4.5 h-4.5 text-[#003480]" />
                      Modalidades Educativas
                    </h3>
                    <p className="text-[10px] text-slate-400 font-sans">Configure las fechas oficiales de inicio/término y la cantidad mínima de Semanas Lectivas exigidas para cada modalidad educativa.</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const defaultModalities = [
                        { id: 'parvularia', name: 'Educación Parvularia / Infantil', active: true, start: '2026-03-02', end: '2026-12-11', weeks: 38 },
                        { id: 'basica_jec', name: 'Educación Básica Regular (con Jornada Completa)', active: true, start: '2026-03-02', end: '2026-12-18', weeks: 38 },
                        { id: 'basica_sin_jec', name: 'Educación Básica Regular (sin Jornada Completa)', active: false, start: '2026-03-02', end: '2026-12-25', weeks: 40 },
                        { id: 'media_hc', name: 'Educación Media Humanístico-Científica', active: true, start: '2026-03-02', end: '2026-11-27', weeks: 38 },
                        { id: 'media_tp', name: 'Educación Media Técnico-Profesional', active: false, start: '2026-03-02', end: '2026-11-27', weeks: 38 },
                        { id: 'adultos_epja', name: 'Educación de Adultos (EPJA)', active: false, start: '2026-03-02', end: '2026-11-20', weeks: 36 }
                      ];
                      setModalities(defaultModalities);
                      setSuccessMessage('Modalidades reestablecidas a los valores de fábrica.');
                      setTimeout(() => setSuccessMessage(null), 3000);
                    }}
                    className="bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 text-[10px] font-bold px-2.5 py-1 rounded-lg transition-all flex items-center gap-1 cursor-pointer shadow-3xs"
                  >
                    🔄 Reestablecer Valores de Fábrica
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {modalities.map((mod, idx) => (
                    <div 
                      key={mod.id} 
                      className={`p-4 rounded-xl border relative transition-all flex flex-col justify-between ${mod.active ? 'bg-indigo-50/50 border-indigo-200' : 'bg-slate-50 border-slate-200 text-slate-400'}`}
                    >
                      <div>
                        {/* Modality Top Badge */}
                        <div className="flex justify-between items-start mb-2">
                          <span className={`font-black text-xs block ${mod.active ? 'text-indigo-950' : 'text-slate-500'}`}>{mod.name}</span>
                          <button
                            type="button"
                            onClick={() => {
                              const updated = [...modalities];
                              updated[idx].active = !updated[idx].active;
                              setModalities(updated);
                            }}
                            className={`text-[9.5px] font-bold px-2 py-0.5 rounded border transition-colors cursor-pointer ${mod.active ? 'bg-emerald-100 border-emerald-300 text-emerald-800' : 'bg-slate-200 border-slate-300 text-slate-600'}`}
                          >
                            {mod.active ? 'Activo' : 'Inactivo'}
                          </button>
                        </div>

                        {/* Modality Date inputs */}
                        <div className="space-y-2 mt-3 text-[11px]">
                          <div className="grid grid-cols-2 gap-2">
                            <div>
                              <span className="block text-[8.5px] font-bold text-slate-500">Fecha Inicio:</span>
                              <input 
                                type="date" 
                                disabled={!mod.active}
                                value={mod.start} 
                                onChange={(e) => {
                                  const updated = [...modalities];
                                  updated[idx].start = e.target.value;
                                  setModalities(updated);
                                }}
                                className="w-full p-1 border rounded bg-white font-mono text-[10px]"
                              />
                            </div>
                            <div>
                              <span className="block text-[8.5px] font-bold text-slate-500">Fecha Término:</span>
                              <input 
                                type="date" 
                                disabled={!mod.active}
                                value={mod.end} 
                                onChange={(e) => {
                                  const updated = [...modalities];
                                  updated[idx].end = e.target.value;
                                  setModalities(updated);
                                }}
                                className="w-full p-1 border rounded bg-white font-mono text-[10px]"
                              />
                            </div>
                          </div>

                          {/* Weeks required */}
                          <div className="pt-1.5 space-y-1">
                            <label className="block text-[8.5px] font-extrabold text-slate-500">Semanas Lectivas Requeridas por Plan de Estudio:</label>
                            <div className="flex items-center gap-1.5">
                              <input 
                                type="number" 
                                min={34} 
                                max={44}
                                disabled={!mod.active}
                                value={mod.weeks} 
                                onChange={(e) => {
                                  const updated = [...modalities];
                                  updated[idx].weeks = Number(e.target.value);
                                  setModalities(updated);
                                }}
                                className="w-16 p-1 border rounded bg-white text-center font-bold text-[#003480]"
                              />
                              <span className="font-semibold text-[10px]">Semanas de Clases Mínimas</span>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Info hint decoration */}
                      {mod.active && (
                        <div className="mt-3.5 border-t border-indigo-100 pt-2 flex items-center justify-between text-[9px] text-[#003480] font-semibold uppercase">
                          <span>Plan Oficial Regular</span>
                          <span>{mod.weeks * 5} Días Estimados</span>
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                <div className="border-t pt-4">
                  <button
                    type="button"
                    onClick={() => {
                      localStorage.setItem('school_calendar_modalities_v2', JSON.stringify(modalities));
                      alert('💾 Configuración de modalidades y semanas lectivas mínimas guardada exitosamente.');
                    }}
                    className="w-full bg-[#003480] hover:bg-slate-800 text-white font-extrabold py-3 px-4 rounded-lg uppercase text-xs transition-colors"
                  >
                    ✓ Guardar Configuración de Modalidades Educativas Activas
                  </button>
                </div>
              </div>
            )}

            {/* TAB 3: FERIADOS, SUSPENSIONES Y DÍAS A RECUPERAR */}
            {calendarConfigTab === 'feriados' && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fade-in" id="cal-tab-feriados">
                
                {/* Left controls: New holiday */}
                <div className="space-y-6 lg:col-span-1">

                  {/* Manual insertion tool */}
                  <div className="bg-white p-5 rounded-xl border border-slate-200 space-y-4 shadow-3xs text-xs text-slate-800 text-left">
                    <div className="border-b pb-1.5 text-left">
                      <h3 className="font-extrabold text-[#003480] text-xs uppercase flex items-center gap-1.5 font-sans">
                        <Plus className="w-4 h-4 text-[#003480]" />
                        Registrar Evento o Día a Recuperar
                      </h3>
                      <p className="text-[10px] text-slate-400 font-medium font-sans">Configure feriados legales, suspensiones programadas o emergencias con su correspondiente acto administrativo.</p>
                    </div>

                    <div className="space-y-3">
                      {/* 1. Categoría del Evento */}
                      <div className="space-y-1">
                        <label className="block text-[10px] font-black text-slate-500 uppercase font-sans">Categoría del Evento:</label>
                        <div className="grid grid-cols-2 gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setCustomDayCategory('feriado_ley');
                              setCustomDayIsWorked(false);
                              if (!customDayTitle) setCustomDayTitle('Feriado Legal');
                            }}
                            className={`p-2 rounded-lg border text-[10px] font-extrabold transition-all text-center flex flex-col items-center justify-center gap-1 ${
                              customDayCategory === 'feriado_ley'
                                ? 'bg-rose-50 border-rose-500 text-rose-800 ring-2 ring-rose-200'
                                : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                            }`}
                          >
                            <span className="text-sm">🇨🇱</span>
                            <span>Feriado de Ley</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setCustomDayCategory('suspension_programada');
                              setCustomDayIsWorked(false);
                            }}
                            className={`p-2 rounded-lg border text-[10px] font-extrabold transition-all text-center flex flex-col items-center justify-center gap-1 ${
                              customDayCategory === 'suspension_programada'
                                ? 'bg-blue-50 border-blue-500 text-blue-800 ring-2 ring-blue-200'
                                : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                            }`}
                          >
                            <span className="text-sm">📅</span>
                            <span>Suspensión Programada</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setCustomDayCategory('fuerza_mayor');
                              setCustomDayIsWorked(false);
                            }}
                            className={`p-2 rounded-lg border text-[10px] font-extrabold transition-all text-center flex flex-col items-center justify-center gap-1 ${
                              customDayCategory === 'fuerza_mayor'
                                ? 'bg-amber-50 border-amber-500 text-amber-800 ring-2 ring-amber-200'
                                : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                            }`}
                          >
                            <span className="text-sm">⚠️</span>
                            <span>Fuerza Mayor / Clima</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setCustomDayCategory('recuperacion');
                              setCustomDayIsWorked(true);
                            }}
                            className={`p-2 rounded-lg border text-[10px] font-extrabold transition-all text-center flex flex-col items-center justify-center gap-1 ${
                              customDayCategory === 'recuperacion'
                                ? 'bg-emerald-50 border-emerald-500 text-emerald-800 ring-2 ring-emerald-200'
                                : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                            }`}
                          >
                            <span className="text-sm">🔄</span>
                            <span>Día de Recuperación</span>
                          </button>
                        </div>
                      </div>

                      {/* 2. Seleccionar Fecha */}
                      <div className="space-y-1">
                        <label className="block text-[10px] font-black text-slate-500 uppercase font-sans">Fecha del Evento:</label>
                        <input 
                          type="date" 
                          value={customDayDate}
                          onChange={(e) => setCustomDayDate(e.target.value)}
                          className="w-full p-2 border font-mono rounded-lg bg-slate-50 text-slate-850 text-xs font-bold focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                        />
                      </div>

                      {/* 3. Trabajado o No Trabajado */}
                      <div className="space-y-1 bg-slate-50 p-2.5 rounded-lg border border-slate-200">
                        <label className="block text-[10px] font-black text-slate-500 uppercase font-sans mb-1">Régimen de Asistencia Escolar:</label>
                        <div className="grid grid-cols-2 gap-2">
                          <button
                            type="button"
                            onClick={() => setCustomDayIsWorked(true)}
                            className={`py-1.5 px-2 rounded-md font-extrabold text-[10px] uppercase transition-colors text-center ${
                              customDayIsWorked 
                                ? 'bg-emerald-600 text-white shadow-xs' 
                                : 'bg-white border text-slate-500 hover:bg-slate-100'
                            }`}
                          >
                            💼 Trabajado
                          </button>
                          <button
                            type="button"
                            onClick={() => setCustomDayIsWorked(false)}
                            className={`py-1.5 px-2 rounded-md font-extrabold text-[10px] uppercase transition-colors text-center ${
                              !customDayIsWorked 
                                ? 'bg-rose-600 text-white shadow-xs' 
                                : 'bg-white border text-slate-500 hover:bg-slate-100'
                            }`}
                          >
                            🛑 No Trabajado
                          </button>
                        </div>
                        <p className="text-[9px] text-slate-450 mt-1.5 font-sans leading-tight">
                          {customDayIsWorked 
                            ? '✓ Se computa asistencia de estudiantes de forma ordinaria. Ideal para días compensatorios o jornadas hábiles.'
                            : '✗ Clases suspendidas por completo. El día se marca como inhábil y no afecta el porcentaje de asistencia general.'}
                        </p>
                      </div>

                      {/* 4. Acto Administrativo que Autoriza (REX) */}
                      {customDayCategory !== 'feriado_ley' && (
                        <div className="p-3 bg-indigo-50/40 rounded-lg border border-indigo-100/70 space-y-2">
                          <span className="text-[10px] font-black text-indigo-900 uppercase font-sans block flex items-center gap-1">
                            <FileText className="w-3.5 h-3.5 text-indigo-600" /> Acto Administrativo (Resolución REX):
                          </span>
                          
                          <div className="grid grid-cols-2 gap-2">
                            <div className="space-y-0.5">
                              <label className="block text-[9px] font-bold text-slate-500 uppercase">Número REX:</label>
                              <input 
                                type="text"
                                value={customDayRexNumber}
                                onChange={e => setCustomDayRexNumber(e.target.value)}
                                placeholder="Ej: REX N° 1402"
                                className="w-full p-1.5 border rounded-md bg-white font-sans text-xs font-bold text-slate-800"
                              />
                            </div>
                            <div className="space-y-0.5">
                              <label className="block text-[9px] font-bold text-slate-500 uppercase">Fecha Resolución:</label>
                              <input 
                                type="date"
                                value={customDayRexDate}
                                onChange={e => setCustomDayRexDate(e.target.value)}
                                className="w-full p-1.5 border rounded-md bg-white font-mono text-xs font-bold text-slate-800"
                              />
                            </div>
                          </div>

                          <div className="space-y-0.5">
                            <label className="block text-[9px] font-bold text-slate-500 uppercase">Ente Emisor:</label>
                            <input 
                              type="text"
                              value={customDayRexIssuer}
                              onChange={e => setCustomDayRexIssuer(e.target.value)}
                              placeholder="Ej: SEREMI Región Metropolitana"
                              className="w-full p-1.5 border rounded-md bg-white font-sans text-[11px] font-semibold text-slate-800"
                            />
                          </div>

                          {/* Document Upload Option */}
                          <div className="space-y-1 pt-1">
                            <label className="block text-[9px] font-bold text-slate-500 uppercase">Documento Oficial de Respaldo:</label>
                            
                            {customDayFileName ? (
                              <div className="flex items-center justify-between bg-white p-1.5 rounded-md border border-emerald-200">
                                <span className="text-[10px] font-extrabold text-emerald-800 truncate max-w-[150px] flex items-center gap-1">
                                  📎 {customDayFileName}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => setCustomDayFileName('')}
                                  className="text-rose-600 hover:text-rose-800 font-extrabold text-[10px] px-1 hover:bg-rose-50 rounded"
                                >
                                  Quitar
                                </button>
                              </div>
                            ) : (
                              <div 
                                onDragOver={(e) => { e.preventDefault(); setCustomDayFileDragging(true); }}
                                onDragLeave={() => setCustomDayFileDragging(false)}
                                onDrop={(e) => {
                                  e.preventDefault();
                                  setCustomDayFileDragging(false);
                                  if (e.dataTransfer.files?.[0]) {
                                    setCustomDayFileName(e.dataTransfer.files[0].name);
                                  }
                                }}
                                className={`border border-dashed p-3 rounded-md text-center cursor-pointer transition-all ${
                                  customDayFileDragging 
                                    ? 'bg-indigo-50 border-indigo-500' 
                                    : 'bg-white border-slate-300 hover:bg-slate-50'
                                }`}
                                onClick={() => document.getElementById('custom-day-file')?.click()}
                              >
                                <UploadCloud className="w-5 h-5 mx-auto text-slate-400 mb-1" />
                                <span className="text-[9px] font-extrabold text-slate-500 block">Arrastre o haga clic para subir REX</span>
                                <span className="text-[7.5px] text-slate-400 block font-medium mt-0.5">(PDF, JPG, PNG máx 5MB)</span>
                                <input 
                                  type="file" 
                                  id="custom-day-file" 
                                  className="hidden" 
                                  onChange={(e) => {
                                    if (e.target.files?.[0]) {
                                      setCustomDayFileName(e.target.files[0].name);
                                    }
                                  }}
                                />
                              </div>
                            )}
                          </div>
                        </div>
                      )}

                      {/* 5. Alcance */}
                      <div className="space-y-1">
                        <label className="block text-[10px] font-black text-slate-500 uppercase font-sans">Alcance de la Medida:</label>
                        <select
                          value={customDayScope}
                          onChange={(e) => setCustomDayScope(e.target.value as any)}
                          className="w-full p-2 border rounded-lg bg-slate-50 font-semibold cursor-pointer text-xs font-sans text-slate-800"
                        >
                          <option value="todos">Masiva (Todo el Plantel)</option>
                          <option value="curso">Por Curso Específico</option>
                          <option value="modalidad">Por Modalidad Educativa</option>
                        </select>
                      </div>

                      {customDayScope === 'curso' && (
                        <div className="space-y-1 animate-fade-in bg-slate-50 p-2 rounded-lg border border-slate-150">
                          <label className="block text-[10px] font-black text-slate-500 uppercase font-sans">Seleccionar Curso Aplicable:</label>
                          <select
                            value={customDayCourseId}
                            onChange={(e) => setCustomDayCourseId(e.target.value)}
                            className="w-full p-2 border border-slate-200 rounded-md bg-white font-bold text-xs text-slate-850"
                          >
                            <option value="">-- Elija un curso --</option>
                            {courses?.map((course: any) => (
                              <option key={course.id} value={course.id}>{course.name}</option>
                            ))}
                          </select>
                        </div>
                      )}

                      {customDayScope === 'modalidad' && (
                        <div className="space-y-1 animate-fade-in bg-slate-50 p-2 rounded-lg border border-slate-150">
                          <label className="block text-[10px] font-black text-slate-500 uppercase font-sans">Seleccionar Modalidad Aplicable:</label>
                          <select
                            value={customDayModalityId}
                            onChange={(e) => setCustomDayModalityId(e.target.value)}
                            className="w-full p-2 border border-slate-200 rounded-md bg-white font-bold text-xs text-slate-850"
                          >
                            <option value="">-- Elija una modalidad --</option>
                            {modalities.map((m: any) => (
                              <option key={m.id} value={m.id}>{m.name}</option>
                            ))}
                          </select>
                        </div>
                      )}

                      {/* 6. Descripción */}
                      <div className="space-y-1">
                        <label className="block text-[10px] font-black text-slate-500 uppercase font-sans">Descripción / Glosa del Evento:</label>
                        <input 
                          type="text"
                          value={customDayTitle}
                          onChange={e => setCustomDayTitle(e.target.value)}
                          placeholder="Ej: Aniversario del Colegio, Recuperación de Jornada por Lluvias"
                          className="w-full p-2 border rounded-lg bg-slate-50 font-sans text-xs font-semibold text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                        />
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          if (!customDayDate) {
                            setSuccessMessage('❌ Por favor, elija una fecha primero.');
                            setTimeout(() => setSuccessMessage(null), 3000);
                            return;
                          }

                          // Weekday checks for Recuperación
                          const dateParts = customDayDate.split('-');
                          const year = parseInt(dateParts[0], 10);
                          const month = parseInt(dateParts[1], 10) - 1;
                          const day = parseInt(dateParts[2], 10);
                          const dateObj = new Date(year, month, day);
                          const dayOfWeek = dateObj.getDay();

                          if (customDayCategory === 'recuperacion' && (dayOfWeek === 0)) {
                            setSuccessMessage('❌ No se permite registrar días de recuperación un domingo.');
                            setTimeout(() => setSuccessMessage(null), 4000);
                            return;
                          }

                          if (customDayScope === 'curso' && !customDayCourseId) {
                            setSuccessMessage('❌ Por favor, seleccione el curso aplicable.');
                            setTimeout(() => setSuccessMessage(null), 3000);
                            return;
                          }

                          if (customDayScope === 'modalidad' && !customDayModalityId) {
                            setSuccessMessage('❌ Por favor, seleccione la modalidad aplicable.');
                            setTimeout(() => setSuccessMessage(null), 3000);
                            return;
                          }
                          
                          const formatted = customDayDate;
                          
                          // Compatibility type calculation
                          const mappedType = 
                            customDayCategory === 'recuperacion' ? 'Lectivo' :
                            customDayCategory === 'feriado_ley' ? 'Feriado' :
                            customDayCategory === 'suspension_programada' ? 'Vacaciones' : 'Feriado';

                          const scopeLabel = 
                            customDayScope === 'curso' ? ` [Curso: ${courses?.find((cr: any) => cr.id === customDayCourseId)?.name}]` :
                            customDayScope === 'modalidad' ? ` [Mod.: ${modalities?.find((md: any) => md.id === customDayModalityId)?.name?.split(' ')[0]}]` : '';

                          const newDayConfig = {
                            date: formatted,
                            type: mappedType,
                            title: customDayTitle || (
                              customDayCategory === 'feriado_ley' ? `Feriado Legal${scopeLabel}` :
                              customDayCategory === 'suspension_programada' ? `Suspensión Programada${scopeLabel}` :
                              customDayCategory === 'fuerza_mayor' ? `Suspensión Fuerza Mayor${scopeLabel}` : `Recuperación Académica${scopeLabel}`
                            ),
                            isBlocked: !customDayIsWorked,
                            scope: customDayScope,
                            courseId: customDayScope === 'curso' ? customDayCourseId : undefined,
                            modalityId: customDayScope === 'modalidad' ? customDayModalityId : undefined,
                            recoveryTermType: customDayType === 'Recuperación Fin de Año' ? 'fin_año_escolar' : undefined,
                            
                            // Enhanced metadata - Only set if not a feriado
                            rexNumber: customDayCategory !== 'feriado_ley' ? (customDayRexNumber || undefined) : undefined,
                            rexDate: customDayCategory !== 'feriado_ley' ? (customDayRexDate || undefined) : undefined,
                            rexIssuer: customDayCategory !== 'feriado_ley' ? (customDayRexIssuer || undefined) : undefined,
                            category: customDayCategory,
                            isWorked: !!customDayIsWorked,
                            attachedDocName: customDayCategory !== 'feriado_ley' ? (customDayFileName || undefined) : undefined
                          };

                          setCalendarDays((prev: any[]) => [...prev.filter(c => !(
                            c.date === formatted && 
                            (c.scope || 'todos') === (customDayScope || 'todos') && 
                            (customDayScope === 'curso' ? c.courseId === customDayCourseId : true) &&
                            (customDayScope === 'modalidad' ? c.modalityId === customDayModalityId : true)
                          )), newDayConfig]);

                          setSuccessMessage(`✓ Evento "${formatted}" registrado exitosamente.`);
                          setCustomDayTitle('');
                          setCustomDayRexNumber('');
                          setCustomDayRexDate('');
                          setCustomDayFileName('');
                          setTimeout(() => setSuccessMessage(null), 3500);
                        }}
                        className="w-full bg-[#003480] hover:bg-slate-800 text-white font-extrabold py-2.5 px-3 rounded-lg uppercase transition-colors flex justify-center items-center gap-1.5 cursor-pointer text-xs font-sans shadow-xs mt-4"
                      >
                        <FilePlus2 className="w-4 h-4" />
                        <span>Registrar en Calendario</span>
                      </button>
                    </div>
                  </div>

                </div>

                {/* Right columns: Historical modifications log and the Month interactive Day Switcher */}
                <div className="lg:col-span-2 space-y-6">
                  
                  {/* Table of configured special days */}
                  <div className="bg-white p-5 rounded-xl border border-slate-200 space-y-4 shadow-3xs text-left">
                    <div className="border-b pb-1.5 flex justify-between items-center text-left">
                      <div>
                        <h3 className="font-extrabold text-slate-800 text-xs uppercase">
                          Días Especiales y Compensaciones Registradas
                        </h3>
                        <p className="text-[10px] text-slate-400">
                          Resumen oficial de feriados legales, suspensiones programadas o de fuerza mayor y días a recuperar.
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        {calendarDays.length > 0 && (
                          <button
                            type="button"
                            onClick={() => {
                              setShowDeleteAllConfirm(true);
                            }}
                            className="bg-rose-600 hover:bg-rose-700 text-white text-[10px] font-black uppercase px-2.5 py-1.5 rounded-md transition-colors cursor-pointer shadow-xs flex items-center gap-1"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Borrar Todos</span>
                          </button>
                        )}
                        <span className="text-slate-500 font-bold text-[10px] bg-slate-100 px-2 py-1 rounded">Total: {calendarDays.length}</span>
                      </div>
                    </div>

                    {/* Inline Confirmation Banner for Delete All (Safe from Iframe blocks) */}
                    {showDeleteAllConfirm && (
                      <div className="bg-rose-50 border border-rose-300 p-3.5 rounded-lg text-xs space-y-2 animate-fade-in">
                        <p className="font-extrabold text-rose-900 flex items-center gap-1.5">
                          <AlertCircle className="w-4 h-4 text-rose-600" />
                          ¿Está completamente seguro de eliminar TODOS los registros de feriados y días especiales?
                        </p>
                        <p className="text-rose-700 text-[10.5px]">
                          El calendario académico del establecimiento retornará de forma automática al régimen ordinario general y se perderán todos los respaldos y REX subidas.
                        </p>
                        <div className="flex gap-2 pt-1">
                          <button
                            type="button"
                            onClick={() => {
                              setCalendarDays([]);
                              setShowDeleteAllConfirm(false);
                              setSuccessMessage('🗑️ Todos los registros han sido borrados de forma definitiva.');
                              setTimeout(() => setSuccessMessage(null), 3000);
                            }}
                            className="bg-rose-600 hover:bg-rose-700 text-white font-bold text-[10px] uppercase px-3 py-1.5 rounded"
                          >
                            Sí, Borrar Todo
                          </button>
                          <button
                            type="button"
                            onClick={() => setShowDeleteAllConfirm(false)}
                            className="bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold text-[10px] uppercase px-3 py-1.5 rounded"
                          >
                            Cancelar
                          </button>
                        </div>
                      </div>
                    )}

                    <div className="border rounded-xl overflow-hidden max-h-[380px] overflow-y-auto">
                      <table className="w-full text-xs text-left bg-white font-sans">
                        <thead className="bg-slate-100 text-[9.5px] font-black text-slate-500 uppercase tracking-widest border-b">
                          <tr>
                            <th className="p-3">Fecha Evento</th>
                            <th className="p-3">Categoría / Tipo</th>
                            <th className="p-3">Glosa / Detalle</th>
                            <th className="p-3">Alcance</th>
                            <th className="p-3 text-center">Régimen</th>
                            <th className="p-3">Respaldo / REX</th>
                            <th className="p-3 text-center">Acciones</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-150 text-slate-700">
                          {calendarDays.length === 0 ? (
                            <tr>
                              <td colSpan={7} className="p-8 text-center text-slate-400 italic font-medium">
                                No se han registrado feriados, suspensiones ni días especiales. Use el formulario lateral.
                              </td>
                            </tr>
                          ) : (
                            [...calendarDays].sort((a, b) => a.date.localeCompare(b.date)).map((c: any) => {
                              const isThisDayConfirming = dayToConfirmDelete && 
                                dayToConfirmDelete.date === c.date && 
                                (dayToConfirmDelete.scope || 'todos') === (c.scope || 'todos') && 
                                (dayToConfirmDelete.courseId || '') === (c.courseId || '') && 
                                (dayToConfirmDelete.modalityId || '') === (c.modalityId || '');

                              return (
                                <tr key={`${c.date}-${c.scope || 'todos'}-${c.courseId || ''}-${c.modalityId || ''}`} className="hover:bg-slate-50 text-[11px] font-semibold text-slate-850 transition-colors">
                                  <td className="p-3 font-mono font-extrabold text-[#003480] whitespace-nowrap">{c.date}</td>
                                  <td className="p-3">
                                    {c.category === 'feriado_ley' || c.type === 'Feriado' && !c.category ? (
                                      <span className="inline-flex items-center gap-1 text-[8.5px] font-black px-2 py-0.5 rounded-full uppercase border bg-rose-50 border-rose-200 text-rose-800">
                                        🇨🇱 Feriado de Ley
                                      </span>
                                    ) : c.category === 'suspension_programada' || c.type === 'Vacaciones' && !c.category ? (
                                      <span className="inline-flex items-center gap-1 text-[8.5px] font-black px-2 py-0.5 rounded-full uppercase border bg-blue-50 border-blue-200 text-blue-800">
                                        📅 Suspensión Prog.
                                      </span>
                                    ) : c.category === 'fuerza_mayor' ? (
                                      <span className="inline-flex items-center gap-1 text-[8.5px] font-black px-2 py-0.5 rounded-full uppercase border bg-amber-50 border-amber-200 text-amber-800">
                                        ⚠️ Fuerza Mayor
                                      </span>
                                    ) : (
                                      <span className="inline-flex items-center gap-1 text-[8.5px] font-black px-2 py-0.5 rounded-full uppercase border bg-emerald-50 border-emerald-200 text-emerald-800">
                                        🔄 Recuperación
                                      </span>
                                    )}
                                  </td>
                                  <td className="p-3 font-bold text-slate-900">{c.title}</td>
                                  <td className="p-3 whitespace-nowrap">
                                    {!c.scope || c.scope === 'todos' ? (
                                      <span className="inline-flex items-center gap-1 font-sans font-extrabold uppercase text-[8.5px] bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded border border-slate-200">
                                        <Users className="w-2.5 h-2.5" /> Todo el Plantel
                                      </span>
                                    ) : c.scope === 'curso' ? (
                                      <span className="inline-flex items-center gap-1 font-sans font-extrabold uppercase text-[8.5px] bg-indigo-50 text-indigo-700 px-1.5 py-0.5 rounded border border-indigo-100">
                                        <BookOpen className="w-2.5 h-2.5" /> Curso: {courses?.find((crs: any) => crs.id === c.courseId)?.name || c.courseId}
                                      </span>
                                    ) : (
                                      <span className="inline-flex items-center gap-1 font-sans font-extrabold uppercase text-[8.5px] bg-purple-50 text-purple-700 px-1.5 py-0.5 rounded border border-purple-100">
                                        <Layers className="w-2.5 h-2.5" /> Mod.: {modalities?.find((m: any) => m.id === c.modalityId)?.name?.split(' ')[0] || c.modalityId}
                                      </span>
                                    )}
                                  </td>
                                  <td className="p-3 text-center whitespace-nowrap">
                                    {c.isBlocked ? (
                                      <span className="inline-flex items-center gap-0.5 text-rose-700 bg-rose-50 border border-rose-100 px-1.5 py-0.5 rounded font-black text-[9.5px]">
                                        🛑 No Trab.
                                      </span>
                                    ) : (
                                      <span className="inline-flex items-center gap-0.5 text-emerald-700 bg-emerald-50 border border-emerald-100 px-1.5 py-0.5 rounded font-black text-[9.5px]">
                                        💼 Trabajado
                                      </span>
                                    )}
                                  </td>
                                  <td className="p-3 text-[10.5px]">
                                    {c.rexNumber ? (
                                      <div className="space-y-0.5">
                                        <div className="font-extrabold text-slate-800 flex items-center gap-0.5">
                                          <FileCheck2 className="w-3 h-3 text-indigo-600" />
                                          {c.rexNumber}
                                        </div>
                                        <div className="text-[9px] text-slate-400">
                                          {c.rexDate ? c.rexDate : 'Sin fecha'} • {c.rexIssuer || 'SEREMI'}
                                        </div>
                                        {c.attachedDocName && (
                                          <button
                                            type="button"
                                            onClick={() => setPreviewingDayDoc(c)}
                                            className="text-indigo-600 hover:text-indigo-800 text-[9px] font-black underline flex items-center gap-0.5 cursor-pointer mt-0.5 bg-indigo-50 px-1 py-0.5 rounded"
                                          >
                                            <Download className="w-2.5 h-2.5" />
                                            <span>Ver REX Adjunto</span>
                                          </button>
                                        )}
                                      </div>
                                    ) : (
                                      <span className="text-slate-400 italic text-[9.5px]">Sin resolución</span>
                                    )}
                                  </td>
                                  <td className="p-3 text-center">
                                    {isThisDayConfirming ? (
                                      <div className="flex flex-col items-center gap-1 bg-rose-50 p-1.5 rounded border border-rose-200">
                                        <span className="text-[9px] text-rose-700 font-bold">¿Borrar?</span>
                                        <div className="flex gap-1">
                                          <button
                                            type="button"
                                            onClick={() => {
                                              setCalendarDays((prev: any[]) => prev.filter((item: any) => !(
                                                item.date === c.date &&
                                                (item.scope || 'todos') === (c.scope || 'todos') &&
                                                (c.scope === 'curso' ? item.courseId === c.courseId : true) &&
                                                (c.scope === 'modalidad' ? item.modalityId === c.modalityId : true)
                                              )));
                                              setDayToConfirmDelete(null);
                                              setSuccessMessage(`🗑️ Se ha eliminado el día especial ${c.date}.`);
                                              setTimeout(() => setSuccessMessage(null), 3000);
                                            }}
                                            className="bg-rose-600 text-white font-bold text-[9px] px-1.5 py-0.5 rounded hover:bg-rose-700 cursor-pointer"
                                          >
                                            Sí
                                          </button>
                                          <button
                                            type="button"
                                            onClick={() => setDayToConfirmDelete(null)}
                                            className="bg-slate-200 text-slate-700 font-bold text-[9px] px-1.5 py-0.5 rounded hover:bg-slate-300 cursor-pointer"
                                          >
                                            No
                                          </button>
                                        </div>
                                      </div>
                                    ) : (
                                      <button
                                        type="button"
                                        onClick={() => {
                                          setDayToConfirmDelete(c);
                                        }}
                                        className="text-rose-600 hover:text-rose-800 font-extrabold cursor-pointer hover:bg-rose-50 px-2 py-1 rounded-md transition-colors"
                                      >
                                        Eliminar
                                      </button>
                                    )}
                                  </td>
                                </tr>
                              );
                            })
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* 3.4 MODIFICATE ACTIVE DAYS AND SESSIONS IN SELECTED MONTH */}
                  <div className="bg-white p-5 rounded-xl border space-y-4 shadow-3xs">
                    <div className="border-b pb-1">
                      <h3 className="font-extrabold text-[#003480] text-sm uppercase flex items-center gap-1.5">
                        <CalendarDays className="w-4.5 h-4.5 text-[#003480]" />
                        Modificar Días Trabajados de {monthsList.find(m => m.value === selectedMonth)?.label} {selectedYear}
                      </h3>
                      <p className="text-[10.5px] text-slate-400">Presione cualquier día para alternar su estado entre laborado y festivo, o configure feriados puntuales.</p>
                    </div>

                    {/* Calendar select filter duplicate for ease of use */}
                    <div className="flex gap-4 items-center text-xs bg-slate-50 p-3 rounded-lg border border-slate-200">
                      <div className="flex items-center space-x-2">
                        <span className="font-bold text-slate-600">Mes a Configurar:</span>
                        <select 
                          value={selectedMonth}
                          onChange={e => setSelectedMonth(Number(e.target.value))}
                          className="bg-white border rounded p-1 font-extrabold text-[#003480]"
                        >
                          {monthsList.map(m => (
                            <option key={m.value} value={m.value}>{m.label}</option>
                          ))}
                        </select>
                      </div>
                      <span className="text-[10.5px] text-slate-450 italic font-medium">Visualice días configurados como feriados (rojos) versus trabajados regulares (verdes).</span>
                    </div>

                    {/* List/matrix representation of currently configured days */}
                    <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3.5 pt-2">
                      {daysArray.map((dayNum) => {
                        const isWe = isWeekend(dayNum, activeCourseId || undefined);
                        const config = getDayConfig(dayNum);
                        const blocked = isDayBlocked(dayNum);
                        const fDate = formatDateString(dayNum);

                        return (
                          <div 
                            key={dayNum}
                            onClick={() => {
                              if (blocked) {
                                // Deactivate special block state to make it normal
                                setCalendarDays(prev => prev.filter(c => c.date !== fDate));
                              } else {
                                // Add a manual block day
                                const newBlocked: CalendarDay = {
                                  date: fDate,
                                  type: 'Feriado',
                                  title: 'Feriado/Suspensión Manual',
                                  isBlocked: true
                                };
                                setCalendarDays(prev => [...prev.filter(c => c.date !== fDate), newBlocked]);
                              }
                            }}
                            className={`p-2.5 rounded-xl border text-center relative cursor-pointer group transition-all ${blocked ? 'bg-rose-50/50 border-rose-200 text-rose-900 shadow-3xs' : 'bg-emerald-50/50 border-emerald-200 text-emerald-950 hover:bg-slate-50'}`}
                          >
                            <span className="block font-mono font-black text-sm">{dayNum}</span>
                            <span className="block text-[8px] uppercase tracking-wider font-extrabold text-slate-400 bg-white/60 p-0.5 rounded-md mt-0.5 border border-slate-200/40">
                              {getWeekdayLetter(dayNum)} {isWe ? 'FINDE' : 'HÁBIL'}
                            </span>
                            
                            <div className="mt-2 flex justify-center">
                              {blocked ? (
                                <span className="text-[9px] bg-rose-600 text-white px-1 py-0.5 rounded-full font-bold">
                                  Suspendido
                                </span>
                              ) : (
                                <span className="text-[9px] bg-emerald-600 text-white px-1.5 py-0.5 rounded-full font-bold">
                                  Trabajado
                                </span>
                              )}
                            </div>
                            
                            {/* Optional visual overlay for tooltip/hover */}
                            <div className="absolute inset-0 bg-black/5 opacity-0 group-hover:opacity-100 rounded-xl flex items-center justify-center">
                              <span className="text-[8.5px] bg-[#003480] text-white p-1 rounded font-bold uppercase tracking-wider shadow-md">
                                Alternar Estado
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                </div>

              </div>
            )}

          </div>
        )}

      </div>

    </div>
  );
}
