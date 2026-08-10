import React, { useState, useEffect } from 'react';
import { 
  Course, 
  SchedulePeriod, 
  Worker, 
  CalendarDay, 
  ScheduleCell, 
  SubjectConfig, 
  ScheduleVersion, 
  ScheduleConfig 
} from '../types';
import { 
  Clock, 
  Plus, 
  Trash2, 
  Settings, 
  Calendar, 
  Save, 
  X, 
  BookOpen, 
  Layers, 
  AlertTriangle, 
  CheckCircle, 
  Printer, 
  History, 
  FileText, 
  PlusCircle, 
  RefreshCw,
  Copy,
  Users,
  AlertCircle,
  FileSpreadsheet,
  ArrowUp,
  ArrowDown,
  Info,
  CalendarDays,
  Sparkles,
  Award,
  Bookmark,
  ShieldAlert
} from 'lucide-react';

const STORAGE_KEY_DEMANDS = 'school_course_subject_demands';
const STORAGE_KEY_SUSPENSIONS = 'school_schedule_suspensions';
const STORAGE_KEY_OVERRIDES = 'school_course_schedule_overrides';

interface SubjectDemand {
  subjectName: string;
  hoursRequired: number;
  teacherId?: string; // assigned teacher for this course-subject
}

interface CourseDemand {
  courseId: string;
  demands: SubjectDemand[];
}

interface SuspensionRecord {
  id: string;
  reason: string;
  suspendedDate: string; // YYYY-MM-DD
  recoveryDate: string;  // YYYY-MM-DD
  notes?: string;
  affectedCourses?: string[]; // Empty or contains ID -> empty means All courses
  recoveryMethod?: string;    // e.g., Sábado presencial, Extensión Horaria, Sesión Virtual
  hoursToRecover?: number;
}

// Course-specific schedule overrides for differentiated schedules
interface CourseScheduleOverride {
  courseId: string;
  entryTime: string;          // e.g. "08:15"
  periodDuration: number;     // e.g. 45
  lunchDuration: number;      // e.g. 60
  lunchEnabled: boolean;
  recess1Duration: number;    // e.g. 15
  recess2Duration: number;    // e.g. 15
  recess3Duration: number;    // e.g. 10
  allowSaturday?: boolean;    // Custom weekend active days
  allowSunday?: boolean;
}

export interface MineducRegulation {
  id: string;
  category: string;
  levelGroup: string;
  hoursWithJec: number;
  hoursWithoutJec: number;
  flatHours?: number;
}

export const DEFAULT_MINEDUC_REGULATIONS: MineducRegulation[] = [
  {
    id: "parvularia",
    category: "Educación Parvularia",
    levelGroup: "Pre-kinder y Kinder",
    hoursWithJec: 30,
    hoursWithoutJec: 30,
    flatHours: 30
  },
  {
    id: "basica_1_2",
    category: "Educación Básica",
    levelGroup: "1º y 2º Año Básico",
    hoursWithJec: 38,
    hoursWithoutJec: 30
  },
  {
    id: "basica_3_8",
    category: "Educación Básica",
    levelGroup: "3º a 8º Año Básico",
    hoursWithJec: 38,
    hoursWithoutJec: 33
  },
  {
    id: "media_hc",
    category: "Educación Media HC",
    levelGroup: "1º a 4º Medio Humanístico-Científico",
    hoursWithJec: 42,
    hoursWithoutJec: 36
  },
  {
    id: "media_tp",
    category: "Educación Media TP",
    levelGroup: "1º a 4º Medio Técnico-Profesional y Artística",
    hoursWithJec: 42,
    hoursWithoutJec: 38
  },
  {
    id: "epja_basica_1",
    category: "EPJA Adultos (Básica)",
    levelGroup: "Educación Básica Adultos - Primer Nivel (1º a 4º equivalente)",
    hoursWithJec: 10,
    hoursWithoutJec: 10,
    flatHours: 10
  },
  {
    id: "epja_basica_2_3",
    category: "EPJA Adultos (Básica)",
    levelGroup: "Educación Básica Adultos - Segundo y Tercer Nivel (5º a 8º)",
    hoursWithJec: 16,
    hoursWithoutJec: 16,
    flatHours: 16
  },
  {
    id: "epja_media",
    category: "EPJA Adultos (Media)",
    levelGroup: "Educación Media Adultos (HC o TP) - Primer a Tercer Nivel",
    hoursWithJec: 26,
    hoursWithoutJec: 26,
    flatHours: 26
  },
  {
    id: "especial",
    category: "Educación Especial Diferencial",
    levelGroup: "Escuelas Especiales (Discapacidad Intelectual, Visual, etc.)",
    hoursWithJec: 38,
    hoursWithoutJec: 30
  },
  {
    id: "tel",
    category: "Educación Especial Diferencial",
    levelGroup: "Trastornos Específicos del Lenguaje (TEL)",
    hoursWithJec: 6,
    hoursWithoutJec: 6,
    flatHours: 6
  }
];

const getRecommendedRegulationId = (courseName: string): string => {
  const name = courseName.toLowerCase();
  
  if (name.includes('parvularia') || name.includes('kinder') || name.includes('pre-kinder') || name.includes('prekinder')) {
    return 'parvularia';
  }
  
  if (name.includes('primer nivel') || name.includes('1er nivel')) {
    if (name.includes('medio') || name.includes('media') || name.includes('hc') || name.includes('tp')) {
      return 'epja_media';
    }
    return 'epja_basica_1';
  }
  
  if (name.includes('segundo nivel') || name.includes('2º nivel') || name.includes('2° nivel') || name.includes('2do nivel')) {
    if (name.includes('medio') || name.includes('media') || name.includes('hc') || name.includes('tp')) {
      return 'epja_media';
    }
    return 'epja_basica_2_3';
  }
  
  if (name.includes('tercer nivel') || name.includes('3er nivel') || name.includes('3º nivel') || name.includes('3° nivel') || name.includes('3ro nivel')) {
    return 'epja_media';
  }
  
  if (name.includes('especial') || name.includes('diferencial')) {
    return 'especial';
  }
  
  if (name.includes('lenguaje') || name.includes('tel')) {
    return 'tel';
  }
  
  if (name.includes('media') || name.includes('medio') || name.includes('hc') || name.includes('humanistico') || name.includes('cientifico')) {
    return 'media_hc';
  }
  
  if (name.includes('tecnico') || name.includes('técnico') || name.includes('tp') || name.includes('profesional')) {
    return 'media_tp';
  }
  
  if (name.includes('1º') || name.includes('2º') || name.includes('1°') || name.includes('2°') || name.includes('primero') || name.includes('segundo')) {
    return 'basica_1_2';
  }
  
  return 'basica_3_8';
};

interface HorariosConfigProps {
  courses: Course[];
  workers: Worker[];
  calendarDays: CalendarDay[];
  courseSchedules: { [courseId: string]: ScheduleVersion[] };
  setCourseSchedules: React.Dispatch<React.SetStateAction<{ [courseId: string]: ScheduleVersion[] }>>;
  subjectConfigs: SubjectConfig[];
  setSubjectConfigs: React.Dispatch<React.SetStateAction<SubjectConfig[]>>;
  globalScheduleConfig: ScheduleConfig;
  setGlobalScheduleConfig: React.Dispatch<React.SetStateAction<ScheduleConfig>>;
}

export default function HorariosConfig({ 
  courses, 
  workers, 
  calendarDays, 
  courseSchedules, 
  setCourseSchedules, 
  subjectConfigs, 
  setSubjectConfigs, 
  globalScheduleConfig, 
  setGlobalScheduleConfig 
}: HorariosConfigProps) {
  
  // PRIMARY STATES
  const [selectedCourseId, setSelectedCourseId] = useState<string>(courses.length > 0 ? courses[0].id : '');
  const [activeTab, setActiveTab] = useState<'scheduler' | 'subjects'>('scheduler');
  const [subjectSubTab, setSubjectSubTab] = useState<'catalog' | 'assignments'>('assignments');
  const [newSubjectName, setNewSubjectName] = useState('');
  const [newSubjectColor, setNewSubjectColor] = useState('#3b82f6');
  const [newSubjectTeacherId, setNewSubjectTeacherId] = useState('');
  const [editingSubjectId, setEditingSubjectId] = useState<string | null>(null);
  const [editingSubjectName, setEditingSubjectName] = useState('');
  const [editingSubjectColor, setEditingSubjectColor] = useState('#3b82f6');
  const [editingSubjectTeacherId, setEditingSubjectTeacherId] = useState('');
  const [editingCell, setEditingCell] = useState<{ periodId: string; day: string } | null>(null);
  
  // MODALS CONTROL
  const [showSubjectConfigModal, setShowSubjectConfigModal] = useState(false);
  const [showGlobalConfigModal, setShowGlobalConfigModal] = useState(false);
  const [showPrintModal, setShowPrintModal] = useState(false);
  const [showAddBlockModal, setShowAddBlockModal] = useState(false);

  // CUSTOM DELIGHTFUL CONFIRMATION DIALOG FOR IFRAMES (NO BLOCKED window.confirm)
  const [confirmModal, setConfirmModal] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    confirmText?: string;
    cancelText?: string;
    isDestructive?: boolean;
    onConfirm?: () => void;
  }>({
    isOpen: false,
    title: '',
    message: '',
    confirmText: 'Confirmar',
    cancelText: 'Cancelar',
    isDestructive: false,
  });

  const triggerConfirmation = (options: {
    title: string;
    message: string;
    confirmText?: string;
    cancelText?: string;
    isDestructive?: boolean;
    onConfirm: () => void;
  }) => {
    setConfirmModal({
      isOpen: true,
      title: options.title,
      message: options.message,
      confirmText: options.confirmText || 'Confirmar',
      cancelText: options.cancelText || 'Cancelar',
      isDestructive: options.isDestructive || false,
      onConfirm: options.onConfirm
    });
  };
  
  // INLINE FORM HELPERS
  const [tempCell, setTempCell] = useState<{ 
    subjectId: string; 
    teacherId: string; 
    replacementTeacherId: string;
    room: string;
  }>({ subjectId: '', teacherId: '', replacementTeacherId: '', room: '' });

  // Custom added block form helper
  const [newBlockType, setNewBlockType] = useState<'clase' | 'recreo'>('clase');
  const [newBlockName, setNewBlockName] = useState('');
  const [newBlockDuration, setNewBlockDuration] = useState(45);

  // Edit block form helper
  const [editingPeriod, setEditingPeriod] = useState<SchedulePeriod | null>(null);
  const [editPeriodName, setEditPeriodName] = useState('');
  const [editPeriodType, setEditPeriodType] = useState<'clase' | 'recreo'>('clase');
  const [editPeriodDuration, setEditPeriodDuration] = useState(45);
  const [showEditBlockModal, setShowEditBlockModal] = useState(false);
  
  // DENSE COURSE TARGET SPECIFIC DEMANDS STATE
  const [courseDemands, setCourseDemands] = useState<CourseDemand[]>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY_DEMANDS);
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  // COURSE LEVEL TIME OVERRIDES STATE
  const [courseOverrides, setCourseOverrides] = useState<CourseScheduleOverride[]>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY_OVERRIDES);
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  // SUSPENSION AND RECOVERY STATE 
  const [suspensions, setSuspensions] = useState<SuspensionRecord[]>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY_SUSPENSIONS);
      if (stored) return JSON.parse(stored);
      if (localStorage.getItem('zenclass_official_blank_production_v15')) {
        return [];
      }
      return [
        { 
          id: 'SUSP-01', 
          reason: 'Fuerza Mayor - Alerta de Temporal de Lluvia y Viento', 
          suspendedDate: '2026-06-15', 
          recoveryDate: '2026-06-20', 
          notes: 'Suspensión decretada por la delegación presidencial. Recuperación presencial en modalidad de jornada sabatina con acompañamiento docente.',
          affectedCourses: [], // All courses
          recoveryMethod: 'Sábado Modular Presencial',
          hoursToRecover: 6
        }
      ];
    } catch {
      return [];
    }
  });

  // Printing state
  const [printSelectedCourseIds, setPrintSelectedCourseIds] = useState<string[]>([]);
  const [printValidityPeriod, setPrintValidityPeriod] = useState<string>('Segundo Semestre 2026');

  // New Suspension record form state
  const [newSuspension, setNewSuspension] = useState({
    reason: '',
    suspendedDate: '',
    recoveryDate: '',
    notes: '',
    affectedCourses: [] as string[],
    recoveryMethod: 'Sábado Modular Presencial',
    hoursToRecover: 6
  });

  // NEW WIZARD SYSTEM STATE FOR GUIDING SCHEDULE SETUP STEP-BY-STEP
  const [wizardStep, setWizardStep] = useState<number>(1);
  const [wizardJornada, setWizardJornada] = useState<'Mañana' | 'Tarde' | 'Noche' | 'Jornada Completa'>('Mañana');
  const [wizardStartTime, setWizardStartTime] = useState<string>('08:00');
  const [wizardRegulationId, setWizardRegulationId] = useState<string>('basica_3_8');
  const [wizardJEC, setWizardJEC] = useState<boolean>(true);

  // MINEDUC REGULATIONS STATE - CAN BE ACCESSED AND RECONFIGURED BY DIRECTOR Tab
  const [mineducRegulations, setMineducRegulations] = useState<MineducRegulation[]>(() => {
    const stored = localStorage.getItem('school_mineduc_hours_config');
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      } catch (e) {
        console.error("No se pudo cargar la configuración de Mineduc de localStorage:", e);
      }
    }
    return DEFAULT_MINEDUC_REGULATIONS;
  });

  // Sync mineducRegulations to localStorage
  useEffect(() => {
    localStorage.setItem('school_mineduc_hours_config', JSON.stringify(mineducRegulations));
  }, [mineducRegulations]);

  // Sync wizard to course change
  useEffect(() => {
    setWizardStep(1);
    if (course) {
      const defaultJornada = (course.jornada as any) || 'Mañana';
      setWizardJornada(defaultJornada);
      const defaultTime = defaultJornada === 'Tarde' ? '14:00' : defaultJornada === 'Noche' ? '18:45' : '08:00';
      setWizardStartTime(defaultTime);
      
      const recId = getRecommendedRegulationId(course.name);
      setWizardRegulationId(recId);
      
      const isCompleta = defaultJornada === 'Jornada Completa';
      setWizardJEC(isCompleta);
    }
  }, [selectedCourseId]);

  // Save changes to demands
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_DEMANDS, JSON.stringify(courseDemands));
  }, [courseDemands]);

  // Save changes to suspensions
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_SUSPENSIONS, JSON.stringify(suspensions));
  }, [suspensions]);

  // Save changes to overrides
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_OVERRIDES, JSON.stringify(courseOverrides));
  }, [courseOverrides]);

  // DETECT IF TEACHER ALREADY HAS CLASH WITH ANOTHER COURSE AT SAME TIME
  const getTeacherClashInfo = (teacherId: string, day: string, timeStart: string, timeEnd: string, currentCourseId: string) => {
    if (!teacherId || !day || !timeStart || !timeEnd) return null;
    
    // Check other courses' active schedules
    for (const otherCourse of courses) {
      if (otherCourse.id === currentCourseId) continue;
      
      const versions = courseSchedules[otherCourse.id] || [];
      const activeVer = versions.find(v => v && v.isActive) || versions[0];
      if (!activeVer || !Array.isArray(activeVer.periods)) continue;
      
      for (const p of activeVer.periods) {
        if (p.type !== 'clase') continue;
        
        const startOverlap = p.timeStart;
        const endOverlap = p.timeEnd;
        if (!startOverlap || !endOverlap) continue;
        
        // Overlap logic: start1 < end2 && start2 < end1
        const hasTimeOverlap = timeStart < endOverlap && startOverlap < timeEnd;
        if (!hasTimeOverlap) continue;
        
        const cell = (p as any)[day] as ScheduleCell;
        if (cell && (cell.teacherId === teacherId || cell.replacementTeacherId === teacherId)) {
          return {
            courseName: otherCourse.name,
            periodName: p.name,
            timeStart: p.timeStart,
            timeEnd: p.timeEnd,
            subject: cell.subject
          };
        }
      }
    }
    return null;
  };

  // HELPER DATA RESOLUTION
  const course = courses.find(c => c.id === selectedCourseId);
  const teacherJefe = workers.find(w => w.id === course?.teacherId);
  
  // Resolve current active version
  const rawScheduleVers = courseSchedules ? courseSchedules[selectedCourseId] : [];
  const currentScheduleVers = Array.isArray(rawScheduleVers) ? rawScheduleVers : [];
  const activeVersion = currentScheduleVers.find(v => v && v.isActive) || currentScheduleVers[0];
  const periods = (activeVersion && Array.isArray(activeVersion.periods)) ? activeVersion.periods : [];

  // DYNAMIC DAYS LIST SUPPORTING SATURDAY AND SUNDAY
  const days = React.useMemo(() => {
    const list = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday'];
    if (!course) return list;

    try {
      // 1. Check Modality level setting
      const storedModalities = localStorage.getItem('school_calendar_modalities_v2');
      const parsedModalities = storedModalities ? JSON.parse(storedModalities) : [];

      const courseModalityMapStr = localStorage.getItem('school_course_modality_map');
      const courseModalityMap = courseModalityMapStr ? JSON.parse(courseModalityMapStr) : {};
      const modId = courseModalityMap[course.id];
      const matchingMod = parsedModalities.find((m: any) => m.id === modId);

      // 2. Check Course Override level setting
      const storedOverrides = localStorage.getItem('school_course_schedule_overrides');
      const overrides = storedOverrides ? JSON.parse(storedOverrides) : [];
      const currentOverride = overrides.find((o: any) => o && o.courseId === course.id);

      // Check localStorage for the new modality & course worked days mapping
      const courseWorkedDaysStr = localStorage.getItem('school_course_worked_days');
      const modWorkedDaysStr = localStorage.getItem('school_modality_worked_days');
      const generalWorkedDaysStr = localStorage.getItem('school_calendar_worked_days_v2');

      const courseWorkedDaysMap = courseWorkedDaysStr ? JSON.parse(courseWorkedDaysStr) : {};
      const modWorkedDaysMap = modWorkedDaysStr ? JSON.parse(modWorkedDaysStr) : {};
      const generalWorkedDays = generalWorkedDaysStr ? JSON.parse(generalWorkedDaysStr) : ['LU', 'MA', 'MI', 'JU', 'VI'];

      let activeWorkedDays = generalWorkedDays;
      if (course.id && courseWorkedDaysMap[course.id]) {
        activeWorkedDays = courseWorkedDaysMap[course.id];
      } else if (modId && modWorkedDaysMap[modId]) {
        activeWorkedDays = modWorkedDaysMap[modId];
      }

      const allowSat = activeWorkedDays.includes('SA') || (matchingMod && (matchingMod.allowSaturday || matchingMod.activeDays?.includes('SA'))) || (currentOverride && currentOverride.allowSaturday);
      const allowSun = activeWorkedDays.includes('DO') || (matchingMod && (matchingMod.allowSunday || matchingMod.activeDays?.includes('DO'))) || (currentOverride && currentOverride.allowSunday);

      if (allowSat) {
        list.push('saturday');
      }
      if (allowSun) {
        list.push('sunday');
      }
    } catch (e) {
      console.error("Error computing dynamic schedule days:", e);
    }
    return list;
  }, [course, courseSchedules]);

  const dayLabels: { [key: string]: string } = React.useMemo(() => ({
    monday: 'Lunes',
    tuesday: 'Martes',
    wednesday: 'Miércoles',
    thursday: 'Jueves',
    friday: 'Viernes',
    saturday: 'Sábado',
    sunday: 'Domingo'
  }), []);

  // CURRENT COURSE OVERRIDES RESOLVER AND DEFAULTS
  const getGlobalShiftStart = (jornadaStr?: string) => {
    if (!jornadaStr) return '08:00';
    const j = jornadaStr.toLowerCase();
    if (j.includes('tarde')) {
      return globalScheduleConfig?.shifts?.find((s: any) => s.id === 'afternoon' || s.name === 'Tarde')?.startTime || '14:00';
    }
    if (j.includes('noche') || j.includes('epja') || j.includes('vesp')) {
      return globalScheduleConfig?.shifts?.find((s: any) => s.id === 'night' || s.name === 'Noche')?.startTime || '18:45';
    }
    if (j.includes('completa')) {
      return globalScheduleConfig?.shifts?.find((s: any) => s.id === 'full' || s.name === 'Jornada Completa')?.startTime || '08:00';
    }
    return globalScheduleConfig?.shifts?.find((s: any) => s.id === 'morning' || s.name === 'Mañana')?.startTime || '08:00';
  };

  const globalDefaultOverride: CourseScheduleOverride = {
    courseId: selectedCourseId,
    entryTime: getGlobalShiftStart(course?.jornada),
    periodDuration: globalScheduleConfig?.periodDurationDefault || 45,
    lunchDuration: globalScheduleConfig?.lunchBreak?.durationMinutes || 45,
    lunchEnabled: (globalScheduleConfig?.lunchBreak?.enabled !== undefined ? globalScheduleConfig.lunchBreak.enabled : true) && (course?.jornada === 'Jornada Completa'),
    recess1Duration: globalScheduleConfig?.recesses?.[0]?.durationMinutes || 15,
    recess2Duration: globalScheduleConfig?.recesses?.[1]?.durationMinutes || 15,
    recess3Duration: globalScheduleConfig?.recesses?.[2]?.durationMinutes || 10
  };

  const rawCourseOverrides = courseOverrides;
  const safeCourseOverrides = Array.isArray(rawCourseOverrides) ? rawCourseOverrides : [];
  const storedOverride = safeCourseOverrides.find(o => o && o.courseId === selectedCourseId);
  const currentOverride: CourseScheduleOverride = storedOverride 
    ? { ...globalDefaultOverride, ...storedOverride }
    : globalDefaultOverride;

  // BACKWARDS COMPATIBILITY SYNC FUNCTION
  const syncToLegacyKey = (courseId: string, updatedPeriods: SchedulePeriod[]) => {
    try {
      const rawStored = localStorage.getItem('school_course_schedules');
      let legacyStorage: { [cid: string]: any } = {};
      if (rawStored) {
        legacyStorage = JSON.parse(rawStored);
      }
      legacyStorage[courseId] = updatedPeriods;
      localStorage.setItem('school_course_schedules', JSON.stringify(legacyStorage));
    } catch (e) {
      console.error("No se pudo sincronizar el horario antiguo:", e);
    }
  };

  // LOAD POPULAR PRESET DEMAND (PREDEFINED PLANS REMOVED)
  const getMineducPresetForHours = (targetHours: number, regulationId: string): SubjectDemand[] => {
    // Predefined plans removed. The Director is fully responsible for configuring study plans.
    return [];
  };

  const handleLoadFirstLevelPreset = () => {
    if (!course) return;
    // Clears the demands so the Director can start with a clean slate
    setCourseDemands(prev => {
      const filtered = prev.filter(d => d.courseId !== course.id);
      return [...filtered, { courseId: course.id, demands: [] }];
    });
  };

  // UPDATE DEMAND LECTURING HOUR
  const handleUpdateDemandHour = (subjName: string, hours: number) => {
    if (!course) return;
    setCourseDemands(prev => {
      const filtered = prev.filter(d => d.courseId !== course.id);
      const activeD = prev.find(d => d.courseId === course.id) || { courseId: course.id, demands: [] };
      const subDemandFiltered = activeD.demands.filter(x => x.subjectName !== subjName);
      
      let updatedDemands = [...subDemandFiltered];
      if (hours > 0) {
        const existing = activeD.demands.find(x => x.subjectName === subjName);
        updatedDemands.push({ 
          subjectName: subjName, 
          hoursRequired: hours,
          teacherId: existing?.teacherId || ''
        });
      }
      return [...filtered, { courseId: course.id, demands: updatedDemands }];
    });
  };

  // UPDATE COURSE SUBJECT CONFIG (HOURS & TEACHERS DIRECTLY)
  const handleUpdateCourseSubjectAssignment = (
    courseId: string, 
    subjName: string, 
    options: { hoursRequired?: number; teacherId?: string; isActive?: boolean }
  ) => {
    setCourseDemands(prev => {
      const filtered = prev.filter(d => d.courseId !== courseId);
      const activeD = prev.find(d => d.courseId === courseId) || { courseId: courseId, demands: [] };
      const subDemandFiltered = activeD.demands.filter(x => x.subjectName !== subjName);
      const currentDemand = activeD.demands.find(x => x.subjectName === subjName);
      
      let updatedDemands = [...subDemandFiltered];

      if (options.isActive !== false) {
        if (currentDemand) {
          // Update existing
          updatedDemands.push({
            ...currentDemand,
            hoursRequired: options.hoursRequired !== undefined ? options.hoursRequired : currentDemand.hoursRequired,
            teacherId: options.teacherId !== undefined ? options.teacherId : currentDemand.teacherId
          });
        } else {
          // Add new
          updatedDemands.push({
            subjectName: subjName,
            hoursRequired: options.hoursRequired !== undefined ? options.hoursRequired : 2,
            teacherId: options.teacherId !== undefined ? options.teacherId : ''
          });
        }
      }

      return [...filtered, { courseId, demands: updatedDemands }];
    });
  };

  // Get active demands for current course
  const currentCourseDemands = courseDemands.find(d => d.courseId === selectedCourseId)?.demands || [];

  // DYNAMIC COMPLIANCE METER
  const getSubjectScheduledHours = (subName: string): number => {
    return periods.reduce((acc, p) => {
      days.forEach(day => {
        const cell = (p as any)[day] as ScheduleCell;
        if (cell && cell.subject === subName) {
          acc++;
        }
      });
      return acc;
    }, 0);
  };

  const uniqueCourseDemands = currentCourseDemands.filter((d, index, self) => 
    self.findIndex(x => x.subjectName === d.subjectName) === index &&
    subjectConfigs.some(s => s.name === d.subjectName)
  );
  const totalDemandedHours = uniqueCourseDemands.reduce((acc, d) => acc + d.hoursRequired, 0);
  const totalScheduledHours = periods.reduce((acc, p) => {
    if (p.type !== 'clase') return acc;
    let counted = 0;
    days.forEach(day => {
      const cell = (p as any)[day] as ScheduleCell;
      if (cell && cell.subject) counted++;
    });
    return acc + counted;
  }, 0);

  // AUTOMATIC PERIOD TIME RE-CALCULATOR WITH DIFFERENTIATED SHIFTS AND FLEXIBLE RECESSES
  const updateScheduleTimes = (overridePeriods?: SchedulePeriod[]) => {
    if (!course) return;
    
    // Determine the periods to calculate times for
    let targetPeriods: SchedulePeriod[] = [];
    if (overridePeriods && Array.isArray(overridePeriods)) {
      targetPeriods = overridePeriods;
    } else {
      targetPeriods = periods;
    }

    if (!targetPeriods || targetPeriods.length === 0) {
      // Try resolving directly from schedules state
      const rawVersions = courseSchedules ? courseSchedules[selectedCourseId] : [];
      const latestVersions = Array.isArray(rawVersions) ? rawVersions : [];
      const latestActive = latestVersions.find(v => v && v.isActive) || latestVersions[0];
      if (latestActive && Array.isArray(latestActive.periods)) {
        targetPeriods = latestActive.periods;
      }
    }

    if (!targetPeriods || targetPeriods.length === 0) return;

    let currentTime = currentOverride.entryTime;
    if (!currentTime || typeof currentTime !== 'string' || !currentTime.includes(':')) {
      currentTime = '08:00';
    }
    const parts = currentTime.split(':');
    const h = parseInt(parts[0], 10) || 8;
    const m = parseInt(parts[1], 10) || 0;
    
    let date = new Date();
    date.setHours(h, m, 0, 0);

    let recessCount = 0;

    const updatedPeriods = targetPeriods.map((p) => {
      if (p.type === 'clase') {
        const start = date.toTimeString().substring(0, 5);
        const dur = p.durationMinutes || currentOverride.periodDuration || 45;
        date.setMinutes(date.getMinutes() + dur);
         const end = date.toTimeString().substring(0, 5);
        return { 
          ...p, 
          timeStart: start, 
          timeEnd: end, 
          durationMinutes: dur 
        };
      } else {
        // Recess duration logic
        recessCount++;
        let duration = p.durationMinutes;
        
        if (!duration) {
          duration = 15;
          // Match specific recess indexes
          if (recessCount === 1) duration = currentOverride.recess1Duration || 15;
          else if (recessCount === 2) duration = currentOverride.recess2Duration || 15;
          else if (p.id === 'ALM' || p.name.toLowerCase().includes('almuerzo')) {
            duration = currentOverride.lunchDuration || 45;
          } else {
            duration = currentOverride.recess3Duration || 10;
          }
        }

        // Lunch override if named ALM or almuerzo and no explicit custom duration
        if ((p.id === 'ALM' || p.name.toLowerCase().includes('almuerzo')) && !p.durationMinutes) {
          duration = currentOverride.lunchDuration || 45;
        }

        const start = date.toTimeString().substring(0, 5);
        date.setMinutes(date.getMinutes() + duration);
        const end = date.toTimeString().substring(0, 5);
        return { 
          ...p, 
          timeStart: start, 
          timeEnd: end, 
          durationMinutes: duration 
        };
      }
    });

    // Save in schedules and sync legacy
    setCourseSchedules(prev => {
      const rawVersions = prev[selectedCourseId];
      const versions = Array.isArray(rawVersions) ? rawVersions : [];
      if (versions.length === 0) {
        return prev;
      }
      const latestActive = versions.find(v => v && v.isActive) || versions[0];
      if (!latestActive) return prev;
      
      const updatedVersions = versions.map(v => (v && latestActive && v.id === latestActive.id) ? { ...v, periods: updatedPeriods } : v);
      return { ...prev, [selectedCourseId]: updatedVersions };
    });
    
    syncToLegacyKey(selectedCourseId, updatedPeriods);
  };

  // UPDATE INDIVIDUAL COURSE OVERRIDE FIELD
  const updateCourseOverrideField = (key: keyof CourseScheduleOverride, value: any) => {
    setCourseOverrides(prev => {
      const filtered = prev.filter(o => o.courseId !== selectedCourseId);
      const updated = {
        ...currentOverride,
        [key]: value
      };
      return [...filtered, updated];
    });
  };

  // INITIAL SETUP FOR NEW TIMETABLE (Differentiated by shift defaults with safe synchronous calculation)
  const handleCreateSchedule = () => {
    if (!course) return;

    // Safety validation block: enforce order and Mineduc compliance
    const selectedReg = mineducRegulations.find(r => r.id === wizardRegulationId) || mineducRegulations[0];
    const requiredMinHours = selectedReg.flatHours !== undefined 
      ? selectedReg.flatHours 
      : (wizardJEC ? selectedReg.hoursWithJec : selectedReg.hoursWithoutJec);

    const proceedWithCreation = () => {
      const isTarde = wizardJornada === 'Tarde';
      const isNoche = wizardJornada === 'Noche';
      const isCompleta = wizardJornada === 'Jornada Completa';

      let startTime = wizardStartTime || '08:00';
      if (!startTime || typeof startTime !== 'string' || !startTime.includes(':')) {
        startTime = isTarde ? '14:00' : isNoche ? '18:45' : '08:00';
      }

      // Build periods
      const basePeriods: SchedulePeriod[] = [
        { id: '1', name: '1° Bloque', timeStart: startTime, timeEnd: '', type: 'clase', durationMinutes: 45 },
        { id: '2', name: '2° Bloque', timeStart: '', timeEnd: '', type: 'clase', durationMinutes: 45 },
        { id: 'R1', name: 'Recreo 1', timeStart: '', timeEnd: '', type: 'recreo', durationMinutes: 15 },
        { id: '3', name: '3° Bloque', timeStart: '', timeEnd: '', type: 'clase', durationMinutes: 45 },
        { id: '4', name: '4° Bloque', timeStart: '', timeEnd: '', type: 'clase', durationMinutes: 45 },
        { id: 'R2', name: 'Recreo 2', timeStart: '', timeEnd: '', type: 'recreo', durationMinutes: 15 },
        { id: '5', name: '5° Bloque', timeStart: '', timeEnd: '', type: 'clase', durationMinutes: 45 },
        { id: '6', name: '6° Bloque', timeStart: '', timeEnd: '', type: 'clase', durationMinutes: 45 },
      ];

      // Append Lunch block and afternoon blocks if full-day/completa
      if (isCompleta) {
        basePeriods.push({ id: 'ALM', name: 'Almuerzo Institucional', timeStart: '', timeEnd: '', type: 'recreo', durationMinutes: 45 });
        basePeriods.push({ id: '7', name: '7° Bloque (Tarde)', timeStart: '', timeEnd: '', type: 'clase', durationMinutes: 45 });
        basePeriods.push({ id: '8', name: '8° Bloque (Tarde)', timeStart: '', timeEnd: '', type: 'clase', durationMinutes: 45 });
      }

      // Calculate start & end times synchronously 
      let parts = startTime.split(':');
      let h = parseInt(parts[0], 10) || 8;
      let m = parseInt(parts[1], 10) || 0;
      let date = new Date();
      date.setHours(h, m, 0, 0);

      let recessCount = 0;
      const computedPeriods = basePeriods.map((p) => {
        if (p.type === 'clase') {
          const start = date.toTimeString().substring(0, 5);
          const dur = 45;
          date.setMinutes(date.getMinutes() + dur);
          const end = date.toTimeString().substring(0, 5);
          return { 
            ...p, 
            timeStart: start, 
            timeEnd: end, 
            durationMinutes: dur 
          };
        } else {
          recessCount++;
          let duration = 15;
          
          // Match specific recess indexes
          if (recessCount === 1) duration = 15;
          else if (recessCount === 2) duration = 15;
          else if (recessCount >= 100 || p.id === 'ALM' || p.name.toLowerCase().includes('almuerzo')) {
            duration = 45;
          } else {
            duration = 10;
          }

          if (p.id === 'ALM' || p.name.toLowerCase().includes('almuerzo')) {
            duration = 45;
          }

          const start = date.toTimeString().substring(0, 5);
          date.setMinutes(date.getMinutes() + duration);
          const end = date.toTimeString().substring(0, 5);
          return { 
            ...p, 
            timeStart: start, 
            timeEnd: end, 
            durationMinutes: duration 
          };
        }
      });

      const firstVersion: ScheduleVersion = {
        id: 'VER-1',
        courseId: course.id,
        name: `Horario ZenClass Oficial (${wizardJornada})`,
        startDate: new Date().toISOString().substring(0, 10),
        endDate: '',
        isActive: true,
        periods: computedPeriods,
        teacherId: course.teacherId || '',
        createdAt: new Date().toISOString()
      };

      setCourseSchedules(prev => {
        const safePrev = typeof prev === 'object' && prev !== null ? prev : {};
        return {
          ...safePrev,
          [course.id]: [firstVersion]
        };
      });

      // Setup overrides immediately
      setCourseOverrides(prev => {
        const rawOverrides = prev;
        const safeOverrides = Array.isArray(rawOverrides) ? rawOverrides : [];
        const filtered = safeOverrides.filter(o => o && o.courseId !== course.id);
        const initialOverride: CourseScheduleOverride = {
          courseId: course.id,
          entryTime: startTime,
          periodDuration: 45,
          lunchDuration: 45,
          lunchEnabled: isCompleta,
          recess1Duration: 15,
          recess2Duration: 15,
          recess3Duration: 10
        };
        return [...filtered, initialOverride];
      });

      // Sync legacy directly
      syncToLegacyKey(course.id, computedPeriods);
    };

    if (totalDemandedHours < requiredMinHours) {
      triggerConfirmation({
        title: '⚠️ Advertencia de Carga Horaria',
        message: `El plan de estudios actual (${totalDemandedHours} hrs) es menor que el mínimo regulado nacional de ${requiredMinHours} hrs exigido por el Mineduc para esta categoría. ¿Desea crear e inicializar la plantilla del horario de todas formas para completarla o ajustarla más tarde?`,
        confirmText: 'Sí, inicializar de todas formas',
        cancelText: 'Volver a Paso 2',
        onConfirm: proceedWithCreation
      });
      return;
    }

    proceedWithCreation();
  };

  // VERSION CONTROL: DUPLICATE & ARCHIVE
  const handleCreateVersion = () => {
    if (!course || !activeVersion) return;
    const nextVersionNum = currentScheduleVers.length + 1;
    
    const newVersion: ScheduleVersion = {
      id: 'VER-' + Date.now(),
      courseId: course.id,
      name: `Versión Académica ${nextVersionNum} (${new Date().toLocaleDateString()})`,
      startDate: new Date().toISOString().substring(0, 10),
      endDate: '',
      isActive: true,
      periods: JSON.parse(JSON.stringify(periods)),
      teacherId: course.teacherId || '',
      createdAt: new Date().toISOString()
    };

    setCourseSchedules(prev => {
      const oldVersions = prev[course.id] || [];
      const updatedOldVersions = oldVersions.map(v => ({ ...v, isActive: false }));
      return {
        ...prev,
        [course.id]: [...updatedOldVersions, newVersion]
      };
    });

    syncToLegacyKey(course.id, newVersion.periods);
  };

  // RESTORE HISTORIC VERSION AS THE ACTIVE ONE
  const handleRestoreVersion = (versionId: string) => {
    if (!course) return;
    setCourseSchedules(prev => {
      const versions = prev[course.id] || [];
      const restored = versions.map(v => ({
        ...v,
        isActive: v.id === versionId
      }));
      
      const newlyActive = restored.find(v => v.id === versionId);
      if (newlyActive) {
        syncToLegacyKey(course.id, newlyActive.periods);
      }
      return {
        ...prev,
        [course.id]: restored
      };
    });
  };

  // UPDATE SPECIFIC SUBJECT/TEACHER CELL IN CELL PICKER
  const updateCell = (periodId: string, day: string) => {
    const subj = subjectConfigs.find(s => s.id === tempCell.subjectId);
    if (!subj) {
      // Clear cell if empty selected
      setCourseSchedules(prev => {
        const updatedPeriods = periods.map(p => {
          if (p.id === periodId) {
            const updated = { ...p };
            delete (updated as any)[day];
            return updated;
          }
          return p;
        });
        const versions = prev[selectedCourseId] || [];
        const updatedVersions = versions.map(v => (v && activeVersion && v.id === activeVersion.id) ? { ...v, periods: updatedPeriods } : v);
        syncToLegacyKey(selectedCourseId, updatedPeriods);
        return { ...prev, [selectedCourseId]: updatedVersions };
      });
      setEditingCell(null);
      return;
    }

    const tId = tempCell.teacherId || subj.defaultTeacherId;
    const teacher = workers.find(w => w.id === tId);
    const repTeacher = workers.find(w => w.id === tempCell.replacementTeacherId);

    const updatedCellData: ScheduleCell = {
      subject: subj.name,
      teacherId: teacher?.id || '',
      teacherName: teacher?.name || 'Docente no asignado',
      room: tempCell.room || '',
      color: subj.color,
      replacementTeacherId: repTeacher?.id || undefined
    };

    setCourseSchedules(prev => {
      const updatedPeriods = periods.map(p => {
        if (p.id === periodId) {
          return {
            ...p,
            [day]: updatedCellData
          };
        }
        return p;
      });

      const versions = prev[selectedCourseId] || [];
      const updatedVersions = versions.map(v => (v && activeVersion && v.id === activeVersion.id) ? { ...v, periods: updatedPeriods } : v);
      
      syncToLegacyKey(selectedCourseId, updatedPeriods);
      return { ...prev, [selectedCourseId]: updatedVersions };
    });

    setEditingCell(null);
  };

  // DYNAMICALLY ADD A CUSTOM CLASS BLOCK OR RECESS IN REAL-TIME
  const handleAddNewBlock = () => {
    if (!course || !activeVersion) return;
    if (!newBlockName.trim()) {
      triggerConfirmation({
        title: 'Error de Validación',
        message: 'Por favor, escriba un nombre válido para el bloque.',
        confirmText: 'Entendido',
        onConfirm: () => {}
      });
      return;
    }

    const brandNewBlock: SchedulePeriod = {
      id: `${newBlockType === 'clase' ? 'CLK' : 'REC'}-${Date.now()}`,
      name: newBlockName,
      timeStart: '',
      timeEnd: '',
      type: newBlockType,
      durationMinutes: newBlockDuration
    };

    const updatedPeriods = [...periods, brandNewBlock];
    
    setCourseSchedules(prev => {
      const versions = prev[course.id] || [];
      const updatedVersions = versions.map(v => (v && activeVersion && v.id === activeVersion.id) ? { ...v, periods: updatedPeriods } : v);
      return { ...prev, [course.id]: updatedVersions };
    });

    setShowAddBlockModal(false);
    setNewBlockName('');
    
    // Automatically recalculate times
    setTimeout(() => {
      updateScheduleTimes();
    }, 100);
  };

  // DYNAMICALLY UPDATE/EDIT A BLOCK IN REAL-TIME
  const handleUpdatePeriod = () => {
    if (!course || !activeVersion || !editingPeriod) return;
    if (!editPeriodName.trim()) {
      triggerConfirmation({
        title: 'Error de Validación',
        message: 'Por favor, escriba un nombre válido para el bloque.',
        confirmText: 'Entendido',
        onConfirm: () => {}
      });
      return;
    }

    const updatedPeriods = periods.map(p => {
      if (p.id === editingPeriod.id) {
        return {
          ...p,
          name: editPeriodName,
          type: editPeriodType,
          durationMinutes: editPeriodDuration
        };
      }
      return p;
    });

    setCourseSchedules(prev => {
      const versions = prev[course.id] || [];
      const updatedVersions = versions.map(v => (v && activeVersion && v.id === activeVersion.id) ? { ...v, periods: updatedPeriods } : v);
      return { ...prev, [course.id]: updatedVersions };
    });

    setShowEditBlockModal(false);
    setEditingPeriod(null);

    // Automatically recalculate times with custom durations
    setTimeout(() => {
      updateScheduleTimes(updatedPeriods);
    }, 100);
  };

  // DYNAMICALLY REMOVE A BLOCK IN REAL-TIME
  const handleRemoveBlock = (periodId: string) => {
    if (!course || !activeVersion) return;
    triggerConfirmation({
      title: 'Eliminar Bloque Horario',
      message: '¿Seguro que desea eliminar permanentemente este bloque (clase o recreo) del horario? Las asignaciones del bloque se perderán.',
      isDestructive: true,
      confirmText: 'Sí, eliminar',
      onConfirm: () => {
        const updatedPeriods = periods.filter(p => p.id !== periodId);

        setCourseSchedules(prev => {
          const versions = prev[course.id] || [];
          const updatedVersions = versions.map(v => (v && activeVersion && v.id === activeVersion.id) ? { ...v, periods: updatedPeriods } : v);
          return { ...prev, [course.id]: updatedVersions };
        });

        setTimeout(() => {
          updateScheduleTimes();
        }, 100);
      }
    });
  };

  // SHIFT BLOCK POSITION (Up / Down)
  const handleMoveBlock = (index: number, direction: 'up' | 'down') => {
    if (!course || !activeVersion) return;
    if (direction === 'up' && index === 0) return;
    if (direction === 'down' && index === periods.length - 1) return;

    const updatedPeriods = [...periods];
    const swapWithIndex = direction === 'up' ? index - 1 : index + 1;
    
    const temp = updatedPeriods[index];
    updatedPeriods[index] = updatedPeriods[swapWithIndex];
    updatedPeriods[swapWithIndex] = temp;

    setCourseSchedules(prev => {
      const versions = prev[course.id] || [];
      const updatedVersions = versions.map(v => (v && activeVersion && v.id === activeVersion.id) ? { ...v, periods: updatedPeriods } : v);
      return { ...prev, [course.id]: updatedVersions };
    });

    setTimeout(() => {
      updateScheduleTimes();
    }, 100);
  };

  // SUSPENSION & RECOVERY ACTIONS
  const handleAddSuspension = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSuspension.reason || !newSuspension.suspendedDate || !newSuspension.recoveryDate) {
      triggerConfirmation({
        title: 'Campos requeridos',
        message: 'Por favor rellene todos los campos requeridos.',
        confirmText: 'Entendido',
        onConfirm: () => {}
      });
      return;
    }

    const record: SuspensionRecord = {
      id: 'SUSP-' + Date.now(),
      reason: newSuspension.reason,
      suspendedDate: newSuspension.suspendedDate,
      recoveryDate: newSuspension.recoveryDate,
      notes: newSuspension.notes,
      affectedCourses: newSuspension.affectedCourses.length > 0 ? newSuspension.affectedCourses : undefined,
      recoveryMethod: newSuspension.recoveryMethod,
      hoursToRecover: newSuspension.hoursToRecover
    };

    setSuspensions(prev => [record, ...prev]);
    setNewSuspension({ 
      reason: '', 
      suspendedDate: '', 
      recoveryDate: '', 
      notes: '', 
      affectedCourses: [], 
      recoveryMethod: 'Sábado Modular Presencial', 
      hoursToRecover: 6 
    });
  };

  const handleRemoveSuspension = (id: string) => {
    triggerConfirmation({
      title: 'Eliminar Suspensión de Clases',
      message: '¿Seguro que desea eliminar este registro de suspensión de clases?',
      isDestructive: true,
      confirmText: 'Sí, eliminar',
      onConfirm: () => {
        setSuspensions(prev => prev.filter(s => s.id !== id));
      }
    });
  };

  // RESOLVE SUSPENSION WARNER FOR THE ACTIVE SELECTED COURSE
  const activeCourseSuspensions = suspensions.filter(s => {
    if (!s.affectedCourses || s.affectedCourses.length === 0) return true; // affects all
    return s.affectedCourses.includes(selectedCourseId);
  });

  const handleAddRemovePrintSelection = (cid: string) => {
    setPrintSelectedCourseIds(prev => 
      prev.includes(cid) ? prev.filter(id => id !== cid) : [...prev, cid]
    );
  };

  const isScheduleFullyCompliant = () => {
    if (currentCourseDemands.length === 0) return true;
    return currentCourseDemands.every(d => {
      const sched = getSubjectScheduledHours(d.subjectName);
      return sched === d.hoursRequired;
    });
  };

  // ROLE AUTHORIZATION CHECK - DIRECTOR RESPONSIBILITY
  const activeRole = (() => {
    try {
      return localStorage.getItem('school_active_role') || 'Director';
    } catch (e) {
      return 'Director';
    }
  })();
  const isAuthorized = ['Director', 'Sostenedor', 'SaaSAdmin', 'UTP'].includes(activeRole);

  if (!isAuthorized) {
    return (
      <div className="p-6 max-w-2xl mx-auto my-12 text-center space-y-6 bg-white border border-slate-200 rounded-3xl shadow-xl p-8 relative overflow-hidden animate-fade-in">
        <div className="absolute top-0 right-0 w-32 h-32 bg-rose-50 rounded-full opacity-50 blur-xl pointer-events-none transform translate-x-12 -translate-y-12" />
        <div className="w-16 h-16 bg-rose-100 text-rose-600 rounded-2xl flex items-center justify-center mx-auto shadow-md">
          <ShieldAlert className="w-8 h-8" />
        </div>
        <div className="space-y-2">
          <h2 className="text-xl font-black text-slate-900 tracking-tight">Acceso Exclusivo de Dirección</h2>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            Este módulo de planificación horaria, gestión de asignaturas y decretos curriculares está restringido. 
            Es responsabilidad del <strong>Director de Estudios, Sostenedor o UTP</strong> realizar estas configuraciones.
          </p>
        </div>
        <div className="p-4 bg-slate-50 rounded-2xl border border-slate-150 inline-block text-[11px] text-slate-600 font-semibold select-none">
          Rol Actual Detectado: <span className="font-extrabold text-rose-600 font-mono">{activeRole}</span>
        </div>
        <div className="pt-2">
          <p className="text-[10px] text-slate-400">Por favor, inicie sesión con una cuenta de perfil directivo para realizar modificaciones.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 w-full font-sans" id="horarios-config-root">
      
      {/* PROFESSIONAL TITLE STAGE AND TAB CONTROLLER */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-xs relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-50 rounded-full opacity-50 blur-xl pointer-events-none transform translate-x-12 -translate-y-12" />
        <div className="relative z-10">
          <span className="bg-indigo-50 text-indigo-700 text-xs px-2.5 py-1 rounded-full font-black uppercase tracking-wider flex items-center gap-1 w-fit mb-1.5 border border-indigo-200/50">
            <Sparkles className="w-3 h-3 text-indigo-600 animate-pulse" /> MÓDULO DE PLANIFICACIÓN ACADÉMICA ZENCLASS
          </span>
          <h2 className="text-2xl font-black text-slate-900 tracking-tight">Horarios Corporativos, Flexibilidad de Bloques y Planes Contingentes</h2>
          <p className="text-xs text-slate-500 font-medium mt-1">Configure ingresos diferenciados por estamentos, bloques flexibles, periodos de almuerzo y mitigación de fuerza mayor con posterior recuperación de clases.</p>
        </div>

        {/* CONTROLS */}
        <div className="flex flex-wrap gap-2 relative z-10">
          <button 
            onClick={() => setShowGlobalConfigModal(true)} 
            className="flex items-center gap-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 px-4 py-2.5 rounded-xl font-bold text-xs transition-all border shadow-3xs"
          >
            <Clock size={14} className="text-slate-500" /> Configuración Global de Jornadas (Estándar)
          </button>
          
          <button 
            onClick={() => setShowSubjectConfigModal(true)} 
            className="flex items-center gap-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 px-4 py-2.5 rounded-xl font-bold text-xs transition-all border border-indigo-150 shadow-3xs"
          >
            <BookOpen size={14} className="text-indigo-600" /> Catálogo Core de Asignaturas
          </button>
          
          <button 
            onClick={() => {
              setPrintSelectedCourseIds([selectedCourseId]);
              setShowPrintModal(true);
            }} 
            className="flex items-center gap-1.5 bg-emerald-650 hover:bg-emerald-700 text-white bg-emerald-600 px-4 py-2.5 rounded-xl font-bold text-xs transition-all shadow-3xs"
          >
            <Printer size={14} /> Impresión de Horarios
          </button>
        </div>
      </div>

      {/* INTERNAL NAVIGATION - Styled consistently with other configurations having tabs */}
      <div className="bg-slate-100 rounded-2xl p-1.5 border border-slate-200">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('scheduler')}
            className={`flex items-center justify-start gap-3 py-3 px-4 rounded-xl font-extrabold text-xs transition-all cursor-pointer border ${
              activeTab === 'scheduler'
                ? 'bg-white text-indigo-950 shadow-sm border-slate-200/80 font-black'
                : 'border-transparent text-slate-600 hover:text-slate-900 hover:bg-white/50'
            }`}
          >
            <span className="text-base select-none shrink-0">📅</span>
            <div className="text-left min-w-0">
              <span className="block leading-none font-black truncate text-[11px]">Distribuidor Semanal Modular</span>
              <span className="block text-[9px] text-slate-400 font-medium mt-1 truncate">Planificación de bloques y clases</span>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('subjects')}
            className={`flex items-center justify-start gap-3 py-3 px-4 rounded-xl font-extrabold text-xs transition-all cursor-pointer border ${
              activeTab === 'subjects'
                ? 'bg-white text-indigo-950 shadow-sm border-slate-200/80 font-black'
                : 'border-transparent text-slate-600 hover:text-slate-900 hover:bg-white/50'
            }`}
          >
            <span className="text-base select-none shrink-0">🏆</span>
            <div className="text-left min-w-0">
              <span className="block leading-none font-black truncate text-[11px]">Carga Académica y Asignaturas</span>
              <span className="block text-[9px] text-slate-400 font-medium mt-1 truncate">Gestión de docentes y asignaturas</span>
            </div>
          </button>
        </div>
      </div>

      {/* COMPACT SUSPENSIONS ALERT ON SELECTED ACTIVE COURSE DETECTED */}
      {activeCourseSuspensions.length > 0 && activeTab === 'scheduler' && (
        <div className="bg-rose-50 border border-rose-150 p-4 rounded-xl flex items-start gap-3 animate-slide-in select-none">
          <div className="p-2 bg-rose-100 text-rose-700 rounded-lg shrink-0 mt-0.5 border border-rose-200">
            <AlertTriangle className="w-4 h-4 text-rose-600 animate-bounce" />
          </div>
          <div className="space-y-1">
            <h4 className="text-[11.5px] font-extrabold text-rose-950 uppercase tracking-wider flex items-center gap-1.5">
              ⚠️ PLAN DE MITIGACIÓN ACTIVO POR INTERRUPCIÓN DE CLASES
            </h4>
            <div className="text-[11px] text-rose-900 leading-relaxed font-semibold">
              Este curso registra <strong className="font-extrabold text-rose-700">{activeCourseSuspensions.length} suspensión(es) decretada(s)</strong> con plan de contingencia obligatorio:
              <ul className="list-disc pl-4 mt-1 space-y-1 text-[10.5px]">
                {activeCourseSuspensions.map(s => (
                  <li key={s.id}>
                    <strong>Motivo:</strong> {s.reason} &bull; <strong>Día Suspensión:</strong> {s.suspendedDate} &bull; <span className="bg-rose-200 text-rose-950 font-black px-1 rounded">Día Recuperación: {s.recoveryDate} ({s.recoveryMethod})</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* COMBINED LAYOUT FOR SCHEDULER & SUBJECTS */}
      {(activeTab === 'scheduler' || activeTab === 'subjects') && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          
          {/* SIDEBAR: LEVEL CHANGER & COURSE LEVEL SHIFT OVERRIDES */}
          <div className="lg:col-span-3 xl:col-span-2 space-y-5">
            
            {/* COURSE LEVEL CHANGER */}
            <div className="bg-white p-4 rounded-2xl border border-slate-200 space-y-3 shadow-3xs">
              <span className="text-xs font-black uppercase text-slate-450 tracking-wider block border-b pb-2 select-none">Curso en Configuración</span>
              
              <div className="space-y-2 max-h-[280px] overflow-y-auto pr-1">
                {courses.map(c => {
                  const hasSchedule = courseSchedules && courseSchedules[c.id] && courseSchedules[c.id].length > 0;
                  const groupChef = workers.find(w => w.id === c.teacherId);
                  const isSelected = selectedCourseId === c.id;

                  return (
                    <button
                      key={c.id}
                      onClick={() => setSelectedCourseId(c.id)}
                      className={`w-full p-3 text-left rounded-xl font-bold transition-all relative border ${
                        isSelected 
                          ? 'bg-indigo-600 text-white shadow-md shadow-indigo-100 border-indigo-700' 
                          : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-100'
                      }`}
                    >
                      <div className="flex justify-between items-start">
                        <span className="text-xs font-extrabold truncate max-w-[140px]">{c.name}</span>
                        <span className={`text-[8.5px] px-1.5 py-0.5 rounded font-black uppercase ${
                          isSelected ? 'bg-indigo-550 bg-indigo-500 text-white' : 'bg-slate-200 text-slate-600'
                        }`}>
                          {c.jornada}
                        </span>
                      </div>
                      
                      <div className={`text-[9.5px] font-medium mt-1.5 flex justify-between items-center ${
                        isSelected ? 'text-indigo-200' : 'text-slate-400'
                      }`}>
                        <span className="truncate max-w-[120px]">Prof. Jefe: {groupChef ? groupChef.name : 'No Asignado'}</span>
                        <span className="font-extrabold text-[8px]">
                          {hasSchedule ? '✔ PLANTILLA' : '✕ INSTANCIA'}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* DYNAMIC SHIFT OVERRIDES DIRECTLY PER COURSE (SURPRISE AND MODALITIES!) */}
            {course && activeTab === 'scheduler' && periods.length > 0 && (
              <div className="bg-white p-4.5 p-4 rounded-2xl border border-slate-200 space-y-4 shadow-3xs text-slate-800">
                <span className="text-xs font-black uppercase text-indigo-950 tracking-wide block border-b pb-2 flex items-center gap-1">
                  <Settings className="w-3.5 h-3.5 text-indigo-605 text-indigo-600 animate-spin" /> Control de Jornada del Curso
                </span>
                <p className="text-[10px] text-slate-450 leading-tight">
                  Adapte de forma única de acuerdo a estamento o jornada del curso. No alterará a las demás aulas del plantel.
                </p>

                {/* Entry starting hour */}
                <div className="space-y-1">
                  <label className="block text-[10px] font-bold text-slate-600 uppercase">Hora de Entrada:</label>
                  <input
                    type="time"
                    value={currentOverride.entryTime}
                    onChange={e => updateCourseOverrideField('entryTime', e.target.value)}
                    className="w-full text-xs p-1.5 bg-slate-50 border border-slate-250 rounded font-bold"
                  />
                </div>

                {/* Minutes per learning class block */}
                <div className="space-y-1">
                  <label className="block text-[10px] font-bold text-slate-600 uppercase">Minutos por Bloque de Clase:</label>
                  <select
                    value={currentOverride.periodDuration}
                    onChange={e => updateCourseOverrideField('periodDuration', Number(e.target.value))}
                    className="w-full text-xs p-1.5 bg-slate-50 border border-slate-250 rounded font-bold"
                  >
                    <option value="30">30 Minutos (Micro jornada)</option>
                    <option value="40">40 Minutos</option>
                    <option value="45">45 Minutos (Estándar MINEDUC)</option>
                    <option value="50">50 Minutos (Extendido)</option>
                    <option value="60">60 Minutos (Bloque Regular)</option>
                    <option value="90">90 Minutos (Bloque de PSU/PAES)</option>
                  </select>
                </div>

                {/* Recess durations customizable independently! */}
                <div className="space-y-2 border-t pt-3">
                  <span className="block text-[9.5px] font-black text-slate-600 uppercase tracking-widest uppercase">Duración de Recreos (Diferenciados):</span>
                  
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div>
                      <label className="block text-[9px] text-slate-500 font-bold uppercase">Recreo 1:</label>
                      <input
                        type="number"
                        min={1}
                        value={currentOverride.recess1Duration}
                        onChange={e => updateCourseOverrideField('recess1Duration', Number(e.target.value))}
                        className="w-full p-1 border rounded text-center text-xs font-bold"
                      />
                    </div>
                    <div>
                      <label className="block text-[9px] text-slate-500 font-bold uppercase">Recreo 2:</label>
                      <input
                        type="number"
                        min={1}
                        value={currentOverride.recess2Duration}
                        onChange={e => updateCourseOverrideField('recess2Duration', Number(e.target.value))}
                        className="w-full p-1 border rounded text-center text-xs font-bold"
                      />
                    </div>
                  </div>

                  {/* Lunch toggling & duration */}
                  <div className="space-y-1 pt-2 border-t">
                    <label className="flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={currentOverride.lunchEnabled}
                        onChange={e => updateCourseOverrideField('lunchEnabled', e.target.checked)}
                        className="accent-indigo-600"
                      />
                      <span className="text-[10px] font-bold text-slate-700">Contener Bloque de Almuerzo</span>
                    </label>

                    {currentOverride.lunchEnabled && (
                      <div className="flex items-center gap-1.5 bg-indigo-50/50 border border-indigo-100 p-1.5 rounded mt-1.5 text-xs">
                        <span className="text-[9.5px] text-slate-500 uppercase font-bold shrink-0">Almuerzo:</span>
                        <input
                          type="number"
                          min={1}
                          value={currentOverride.lunchDuration}
                          onChange={e => updateCourseOverrideField('lunchDuration', Number(e.target.value))}
                          className="w-14 p-0.5 text-center bg-white border rounded font-black text-xs"
                        />
                        <span className="text-[9.5px] text-slate-400">mins</span>
                      </div>
                    )}
                  </div>

                  {/* Weekend working days per course! */}
                  <div className="space-y-1.5 pt-2 border-t mt-2">
                    <span className="block text-[9.5px] font-black text-slate-600 uppercase tracking-widest leading-none mb-1.5">🔏 Clases Fines de Semana:</span>
                    <div className="flex gap-4">
                      <label className="flex items-center gap-1.5 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={!!currentOverride.allowSaturday}
                          onChange={e => updateCourseOverrideField('allowSaturday', e.target.checked)}
                          className="accent-indigo-600 rounded"
                        />
                        <span className="text-[10px] font-extrabold text-[#003480]">Sábado</span>
                      </label>
                      <label className="flex items-center gap-1.5 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={!!currentOverride.allowSunday}
                          onChange={e => updateCourseOverrideField('allowSunday', e.target.checked)}
                          className="accent-indigo-600 rounded"
                        />
                        <span className="text-[10px] font-extrabold text-[#003480]">Domingo</span>
                      </label>
                    </div>
                    <span className="text-[8.5px] text-slate-400 block leading-tight">Al activar, se habilitará la columna del día para diseñar el horario del curso.</span>
                  </div>
                </div>

                <button 
                  onClick={() => updateScheduleTimes()}
                  className="w-full bg-slate-900 hover:bg-indigo-750 text-white p-2 text-xs rounded-xl font-black mt-2 transition-all shadow-3xs hover:shadow-2xs uppercase tracking-wide flex items-center justify-center gap-1 hover:bg-indigo-600"
                >
                  <RefreshCw size={11} className="animate-spin" /> Aplicar Configuración Curso
                </button>
              </div>
            )}

            {/* VERSION LOG CARD */}
            {course && (
              <div className="bg-white p-4 rounded-2xl border border-slate-200 space-y-3 shadow-3xs select-none">
                <div className="flex justify-between items-center border-b pb-2">
                  <span className="text-xs font-black uppercase text-slate-450 tracking-wider flex items-center gap-1">
                    <History className="w-3.5 h-3.5" /> Bitácora del Horario
                  </span>
                  <button 
                    onClick={handleCreateVersion}
                    className="p-1 px-2 bg-indigo-50 text-indigo-700 rounded-lg hover:bg-indigo-100 transition-colors font-bold text-[10px] flex items-center gap-0.5"
                    title="Crear Nueva Versión en Historial"
                  >
                    <Plus size={12} /> Copiar
                  </button>
                </div>

                <div className="space-y-2 max-h-[140px] overflow-y-auto pr-1">
                  {currentScheduleVers.length === 0 ? (
                    <p className="text-[10px] font-medium text-slate-400 italic text-center">Sin versiones previas registradas.</p>
                  ) : (
                    currentScheduleVers.map((v) => (
                      <div 
                        key={v.id} 
                        className={`p-2 rounded-xl border text-[11px] flex justify-between items-center ${
                          v.isActive 
                            ? 'bg-emerald-50 border-emerald-200 text-emerald-800 font-extrabold shadow-3xs' 
                            : 'bg-slate-50 border-slate-100 text-slate-500 hover:bg-slate-100/50'
                        }`}
                      >
                        <div className="min-w-0 flex-1">
                          <p className="truncate font-bold text-[10.5px]">{v.name}</p>
                          <span className="text-[8.5px] text-slate-400 block">F. Alta: {new Date(v.createdAt).toLocaleDateString()}</span>
                        </div>
                        
                        {!v.isActive && (
                          <button 
                            onClick={() => handleRestoreVersion(v.id)}
                            className="bg-indigo-600 hover:bg-indigo-700 text-white px-2 py-0.5 rounded text-[9.5px] font-bold ml-1.5 shrink-0 transition-all hover:scale-105"
                          >
                            Activar
                          </button>
                        )}
                        {v.isActive && (
                          <span className="bg-emerald-200 text-emerald-990 text-[8px] px-1.5 py-0.5 rounded uppercase font-black ml-1.5 shrink-0 text-emerald-900 border border-emerald-300">ACTIVA</span>
                        )}
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          {/* MAIN PLATFORM WORKSPACE: SELECTED ACTIVE COURSE EDITOR */}
          <div className="lg:col-span-9 xl:col-span-10 space-y-6">
            
            {/* HEROBAR OF THE SELECTED ACTIVE CLASSROOM */}
            {course && (
              <div className="bg-slate-100 border border-violet-200 border-l-4 border-l-violet-600 text-slate-800 rounded-2xl p-5 shadow-xs flex flex-col md:flex-row justify-between items-start md:items-center gap-4 relative overflow-hidden select-none">
                <div className="absolute top-0 right-0 w-64 h-64 bg-slate-200/20 rounded-full blur-3xl pointer-events-none transform translate-x-12 -translate-y-12" />
                
                <div className="flex items-center gap-3.5 relative z-10">
                  <div className="p-3 bg-slate-200 border border-slate-300 text-slate-700 rounded-xl">
                    <BookOpen size={24} />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-[9px] bg-slate-200 text-slate-750 border border-slate-300 px-2 py-0.5 rounded-full font-black uppercase tracking-wider">
                        ZenClass Aula Activa
                      </span>
                      <span className="text-[9px] bg-slate-200 text-slate-600 px-2 rounded font-black uppercase tracking-wider">
                        {course.jornada}
                      </span>
                    </div>
                    <h3 className="text-xl font-black tracking-tight text-slate-900 mt-1">
                      {course.name}
                    </h3>
                    <p className="text-[11px] text-slate-600 mt-1 font-semibold">
                      Profesor Jefe: <strong className="text-slate-800 font-extrabold">{teacherJefe ? teacherJefe.name : 'No Asignado'}</strong> | Jornada de Entrada Registrada: <span className="font-bold underline">{currentOverride.entryTime} Hrs</span>
                    </p>
                  </div>
                </div>
                
                {/* COMPLIANCE HORAS STATS */}
                <div className="flex gap-4 bg-white/5 border border-white/10 rounded-xl p-3 text-xs w-full md:w-auto justify-around relative z-10 font-mono">
                  <div className="text-center px-4 border-r border-white/10">
                    <span className="text-slate-450 text-[9px] uppercase font-bold block mb-0.5">Exigido Plan</span>
                    <strong className="text-white text-sm font-black">{totalDemandedHours} hrs</strong>
                  </div>
                  <div className="text-center px-4">
                    <span className="text-slate-450 text-[9px] uppercase font-bold block mb-0.5">Semana Programada</span>
                    <strong className={`text-sm font-black ${isScheduleFullyCompliant() ? 'text-emerald-400' : 'text-amber-400'}`}>
                      {totalScheduledHours} hrs
                    </strong>
                  </div>
                </div>
              </div>
            )}

            {/* TAB CONTENT: DISTRIBUIDOR SEMANAL (WEEKLY SCHEDULER MATRIX) */}
            {activeTab === 'scheduler' && (
              <div className="space-y-4">
                
                {/* COMPLIANCE STATUS BANNER */}
                {course && (
                  <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 shadow-3xs flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                    <div className="space-y-0.5">
                      <h4 className="font-extrabold text-slate-850 flex items-center gap-1.5 text-xs text-slate-800">
                        Estado y Ratio de Horas del Horario
                        {isScheduleFullyCompliant() ? (
                          <span className="bg-emerald-100 text-emerald-800 text-[9.5px] px-2 py-0.5 rounded-full font-black uppercase flex items-center gap-1 border border-emerald-350">
                            <CheckCircle size={10}/> Horario Cuadrado
                          </span>
                        ) : (
                          <span className="bg-amber-100 text-amber-800 text-[9.5px] px-2 py-0.5 rounded-full font-black uppercase flex items-center gap-1 border border-amber-300">
                            <AlertTriangle size={10}/> Por Ajustar Contra Exigencias
                          </span>
                        )}
                      </h4>
                      <p className="text-[11px] text-slate-500">
                        Hay <strong className="text-slate-800">{totalScheduledHours} horas</strong> en bloques asignados, frente a las <strong className="text-slate-800">{totalDemandedHours || '0'} horas estipuladas</strong> en el plan de estudios ministeriales.
                      </p>
                    </div>

                    <div className="flex gap-2">
                      {periods.length > 0 && (
                        <button
                          onClick={() => {
                            // Default template setting loaded
                            setNewBlockType('clase');
                            setNewBlockName('');
                            setNewBlockDuration(currentOverride.periodDuration);
                            setShowAddBlockModal(true);
                          }}
                          className="bg-indigo-650 hover:bg-indigo-700 bg-indigo-600 text-white px-3.5 py-1.5 rounded-xl font-extrabold text-xs transition-colors flex items-center gap-1 shadow-3xs"
                        >
                          <Plus size={13} /> Agregar Bloque Variable
                        </button>
                      )}
                      
                      {currentCourseDemands.length === 0 && (
                        <button 
                          onClick={handleLoadFirstLevelPreset}
                          className="bg-indigo-50 hover:bg-indigo-150 text-indigo-700 px-3 py-1.5 rounded-xl font-bold text-xs"
                        >
                          Cargar Exigencias Predefinidas
                        </button>
                      )}
                      
                      {periods.length > 0 && (
                        <button 
                          onClick={() => updateScheduleTimes()}
                          className="bg-amber-600 hover:bg-amber-700 text-white px-3 py-1.5 rounded-xl font-bold text-xs flex items-center gap-1"
                        >
                          <RefreshCw size={12}/> Sincronizar Horas
                        </button>
                      )}
                    </div>
                  </div>
                )}

                {/* THE TIMETABLE GRID SHEET WRAPPER */}
                <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-3xs relative overflow-hidden">
                  {periods.length === 0 ? (
                    <div className="max-w-3xl mx-auto py-4">
                      {/* Progress Tracker Bar */}
                      <div className="flex items-center justify-between mb-8 select-none relative">
                        <div className="absolute top-1/2 left-0 right-0 h-0.5 bg-slate-100 -translate-y-1/2 z-0"></div>
                        
                        {/* Step 1 indicator */}
                        <div className="relative z-10 flex flex-col items-center">
                          <div className={`w-9 h-9 rounded-full flex items-center justify-center font-black text-xs transition-all ${
                            wizardStep >= 1 ? 'bg-indigo-600 text-white ring-4 ring-indigo-100' : 'bg-slate-100 text-slate-400'
                          }`}>
                            1
                          </div>
                          <span className="text-[10px] uppercase font-black tracking-wider mt-1.5 text-slate-800">Jornada</span>
                        </div>

                        {/* Connection line 1 */}
                        <div className={`flex-1 h-0.5 mx-2 z-0 transition-all ${wizardStep >= 2 ? 'bg-indigo-600' : 'bg-slate-100'}`}></div>

                        {/* Step 2 indicator */}
                        <div className="relative z-10 flex flex-col items-center">
                          <div className={`w-9 h-9 rounded-full flex items-center justify-center font-black text-xs transition-all ${
                            wizardStep >= 2 ? 'bg-indigo-600 text-white ring-4 ring-indigo-100' : 'bg-slate-100 text-slate-400'
                          }`}>
                            2
                          </div>
                          <span className="text-[10px] uppercase font-black tracking-wider mt-1.5 text-slate-800">Malla de Horas</span>
                        </div>

                        {/* Connection line 2 */}
                        <div className={`flex-1 h-0.5 mx-2 z-0 transition-all ${wizardStep >= 3 ? 'bg-indigo-600' : 'bg-slate-100'}`}></div>

                        {/* Step 3 indicator */}
                        <div className="relative z-10 flex flex-col items-center">
                          <div className={`w-9 h-9 rounded-full flex items-center justify-center font-black text-xs transition-all ${
                            wizardStep >= 3 ? 'bg-indigo-600 text-white ring-4 ring-indigo-100' : 'bg-slate-100 text-slate-400'
                          }`}>
                            3
                          </div>
                          <span className="text-[10px] uppercase font-black tracking-wider mt-1.5 text-slate-800">Inicializar</span>
                        </div>
                      </div>

                      {/* STEP 1 CONTROLLER */}
                      {wizardStep === 1 && (
                        <div className="space-y-6">
                          <div className="text-center max-w-lg mx-auto space-y-2">
                            <h4 className="text-base font-black text-slate-800 flex items-center justify-center gap-2">
                              <Clock className="w-5 h-5 text-indigo-600" /> Paso 1: Configurar Jornada y Normativa Escolar
                            </h4>
                            <p className="text-xs text-slate-500">
                              Seleccione la jornada diaria de clases y la regulación de horas semanales decretada por Mineduc para el curso <strong className="text-slate-700">{course?.name}</strong>.
                            </p>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-2xl mx-auto">
                            {(['Mañana', 'Tarde', 'Noche', 'Jornada Completa'] as const).map(jorn => {
                              const isSelected = wizardJornada === jorn;
                              let desc = '';
                              let defaultTime = '08:00';
                              if (jorn === 'Mañana') {
                                desc = 'Horario de mañana estándar chileno. Bloques de 45 min con recreos intermedios.';
                                defaultTime = '08:00';
                              } else if (jorn === 'Tarde') {
                                desc = 'Perfecto para enseñanza modular vespertina o educación básica de tarde.';
                                defaultTime = '14:00';
                              } else if (jorn === 'Noche') {
                                desc = 'Régimen nocturno para educación de adultos (EPJA).';
                                defaultTime = '18:45';
                              } else if (jorn === 'Jornada Completa') {
                                desc = 'Jornada continua obligatoria (JEC). Incluye almuerzo institucional y bloque extendido.';
                                defaultTime = '08:00';
                              }

                              return (
                                <button
                                  type="button"
                                  key={jorn}
                                  onClick={() => {
                                    setWizardJornada(jorn);
                                    setWizardStartTime(defaultTime);
                                    if (jorn === 'Jornada Completa') {
                                      setWizardJEC(true);
                                    } else {
                                      setWizardJEC(false);
                                    }
                                  }}
                                  className={`p-4 text-left rounded-xl border-2 transition-all relative ${
                                    isSelected 
                                      ? 'border-indigo-600 bg-indigo-50/45 text-slate-900 shadow-3xs' 
                                      : 'border-slate-200 bg-white hover:border-slate-300 text-slate-700'
                                  }`}
                                >
                                  <div className="flex justify-between items-center mb-1">
                                    <span className="font-extrabold text-xs uppercase tracking-wide">{jorn}</span>
                                    {isSelected && (
                                      <span className="bg-indigo-600 text-white p-0.5 rounded-full">
                                        <CheckCircle className="w-3.5 h-3.5" />
                                      </span>
                                    )}
                                  </div>
                                  <p className="text-[11px] text-slate-450 font-medium leading-relaxed">{desc}</p>
                                  <div className="mt-3 text-[10px] font-mono font-bold text-indigo-700">
                                    Hora de ingreso sugerida: {defaultTime} hrs
                                  </div>
                                </button>
                              );
                            })}
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-2xl mx-auto">
                            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 flex items-center justify-between">
                              <label className="text-xs font-black text-slate-600 uppercase tracking-wider shrink-0">Hora de Inicio:</label>
                              <div className="flex items-center gap-2">
                                <input
                                  type="time"
                                  className="border border-slate-350 bg-white p-2 rounded-lg font-mono font-bold text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                  value={wizardStartTime}
                                  onChange={(e) => setWizardStartTime(e.target.value)}
                                />
                                <span className="text-[10px] text-slate-400 font-bold">hrs</span>
                              </div>
                            </div>

                            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 flex flex-col justify-center space-y-1">
                              <span className="text-[10px] font-extrabold text-slate-455 uppercase tracking-wider block font-sans">Bloques Autogenerados</span>
                              <p className="text-[11px] text-slate-500 font-medium leading-relaxed">Se configurarán recreos y horario de almuerzo legal.</p>
                            </div>
                          </div>

                          {/* DYNAMIC REGULATION ASSIGNMENT FOR CHILEAN MINEDUC */}
                          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-3xs max-w-2xl mx-auto space-y-4">
                            <div className="flex items-center gap-2 pb-2 border-b border-slate-100 select-none">
                              <Award className="w-4.5 h-4.5 text-indigo-600" />
                              <h5 className="text-xs font-black text-slate-800 uppercase tracking-wider">Regulación de Horas y Modalidad Escolar</h5>
                            </div>

                            <div className="space-y-4">
                              <div className="space-y-1.5">
                                <label className="text-xs font-black text-slate-700 block">Esquema / Nivel Oficial Decretado:</label>
                                <select
                                  id="wizard_regulation_selector_select"
                                  className="w-full text-xs font-bold text-slate-700 bg-slate-50 border p-2.5 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                  value={wizardRegulationId}
                                  onChange={(e) => {
                                    setWizardRegulationId(e.target.value);
                                    const selected = mineducRegulations.find(r => r.id === e.target.value);
                                    if (selected) {
                                      if (selected.flatHours !== undefined) {
                                        setWizardJEC(false);
                                      } else if (wizardJornada === 'Jornada Completa') {
                                        setWizardJEC(true);
                                      } else {
                                        setWizardJEC(false);
                                      }
                                    }
                                  }}
                                >
                                  {mineducRegulations.map(reg => (
                                    <option key={reg.id} value={reg.id}>{reg.category} &mdash; {reg.levelGroup}</option>
                                  ))}
                                </select>
                              </div>

                              {/* JEC Toggle/Display */}
                              {(() => {
                                const selectedReg = mineducRegulations.find(r => r.id === wizardRegulationId) || mineducRegulations[0];
                                const hasJecAlternative = selectedReg.hoursWithJec !== selectedReg.hoursWithoutJec;
                                const requiredHours = selectedReg.flatHours !== undefined 
                                  ? selectedReg.flatHours 
                                  : (wizardJEC ? selectedReg.hoursWithJec : selectedReg.hoursWithoutJec);
                                
                                return (
                                  <div className="p-3.5 bg-indigo-50/40 rounded-xl border border-indigo-100 flex flex-col md:flex-row md:items-center justify-between gap-3">
                                    <div className="space-y-1">
                                      <div className="text-xs font-extrabold text-indigo-950 flex items-center gap-1.5 font-mono">
                                        <span>Exigencia: {requiredHours} Horas Semanales</span>
                                        <span className="text-[10px] text-slate-500 font-normal">({requiredHours * 45} mins totales)</span>
                                      </div>
                                      <p className="text-[11.5px] text-indigo-900 leading-normal font-medium">
                                        Mineduc exige por ley un mínimo de <strong className="font-extrabold">{requiredHours} horas pedagógicas</strong> semanales para esta modalidad.
                                      </p>
                                    </div>

                                    {hasJecAlternative ? (
                                      <div className="flex gap-2 shrink-0 select-none">
                                        <button
                                          type="button"
                                          onClick={() => setWizardJEC(true)}
                                          className={`px-3 py-1.5 rounded-lg text-xs font-black border transition-all ${
                                            wizardJEC 
                                              ? 'bg-indigo-650 text-white border-indigo-650 shadow-3xs' 
                                              : 'bg-white text-slate-650 border-slate-200 hover:bg-slate-50'
                                          }`}
                                        >
                                          Con JEC ({selectedReg.hoursWithJec} hrs)
                                        </button>
                                        <button
                                          type="button"
                                          onClick={() => setWizardJEC(false)}
                                          className={`px-3 py-1.5 rounded-lg text-xs font-black border transition-all ${
                                            !wizardJEC 
                                              ? 'bg-indigo-600 text-white border-indigo-600 shadow-3xs' 
                                              : 'bg-white text-slate-650 border-slate-200 hover:bg-slate-50'
                                          }`}
                                        >
                                          Sin JEC ({selectedReg.hoursWithoutJec} hrs)
                                        </button>
                                      </div>
                                    ) : (
                                      <div className="bg-amber-100 text-amber-850 px-3 py-1.5 rounded-lg text-[10px] font-bold shrink-0 self-start md:self-auto select-none">
                                        Cifra Fija de Clases
                                      </div>
                                    )}
                                  </div>
                                );
                              })()}
                            </div>
                          </div>

                          <div className="pt-4 flex justify-end max-w-2xl mx-auto">
                            <button
                              type="button"
                              onClick={() => setWizardStep(2)}
                              className="bg-indigo-600 hover:bg-indigo-750 text-white px-5 py-2.5 rounded-xl text-xs font-black transition-all shadow-md select-none"
                            >
                              Siguiente Paso &rarr;
                            </button>
                          </div>
                        </div>
                      )}

                      {/* STEP 2 CONTROLLER */}
                      {wizardStep === 2 && (
                        <div className="space-y-6 animate-fade-in">
                          <div className="text-center max-w-2xl mx-auto space-y-2">
                            <h4 className="text-base font-black text-slate-800 flex items-center justify-center gap-2">
                              <Bookmark className="w-5 h-5 text-indigo-600" /> Paso 2: Plan de Estudios & Carga Horaria (Manual)
                            </h4>
                            <p className="text-xs text-slate-500">
                              Asigne las horas pedagógicas semanales de forma manual para diseñar el plan de estudios de <strong className="text-slate-700">{course?.name} ({wizardJornada})</strong>.
                            </p>
                          </div>

                          <div className="max-w-xl mx-auto space-y-4">
                            <div className="bg-slate-50 border p-3.5 rounded-2xl flex justify-between items-center select-none shadow-3xs">
                              <span className="text-xs font-black text-slate-700 uppercase tracking-wider">Carga Curricular Acumulada:</span>
                              <span className="text-xs font-black bg-indigo-50 text-indigo-700 px-3.5 py-1.5 rounded-xl border border-indigo-150 font-mono">
                                {totalDemandedHours} hrs semanales
                              </span>
                            </div>

                            <div className="bg-white border rounded-2xl divide-y max-h-[300px] overflow-y-auto pr-1 shadow-3xs">
                              {subjectConfigs.map(s => {
                                const currentDemand = currentCourseDemands.find(d => d.subjectName === s.name);
                                const hours = currentDemand ? currentDemand.hoursRequired : 0;
                                return (
                                  <div key={s.id} className="flex justify-between items-center p-3 text-xs hover:bg-slate-50/50 transition-colors">
                                    <div className="flex items-center gap-2 min-w-0">
                                      <span className="w-3 h-3 rounded-full shrink-0 border border-slate-200" style={{ backgroundColor: s.color || '#cccccc' }} />
                                      <span className="font-extrabold text-slate-700 truncate">{s.name}</span>
                                    </div>
                                    <div className="flex items-center gap-2 select-none">
                                      <button
                                        type="button"
                                        onClick={() => handleUpdateDemandHour(s.name, Math.max(0, hours - 1))}
                                        className="w-7 h-7 bg-white border border-slate-300 hover:bg-slate-100 rounded-lg font-black flex items-center justify-center text-xs transition-colors shadow-3xs"
                                      >
                                        -
                                      </button>
                                      <span className="w-10 text-center font-black font-mono text-xs">{hours} hrs</span>
                                      <button
                                        type="button"
                                        onClick={() => handleUpdateDemandHour(s.name, hours + 1)}
                                        className="w-7 h-7 bg-white border border-slate-300 hover:bg-slate-100 rounded-lg font-black flex items-center justify-center text-xs transition-colors shadow-3xs"
                                      >
                                        +
                                      </button>
                                    </div>
                                  </div>
                                );
                              })}
                            </div>

                            {(() => {
                              const selectedReg = mineducRegulations.find(r => r.id === wizardRegulationId) || mineducRegulations[0];
                              const requiredMinHours = selectedReg.flatHours !== undefined 
                                ? selectedReg.flatHours 
                                : (wizardJEC ? selectedReg.hoursWithJec : selectedReg.hoursWithoutJec);
                              
                              return totalDemandedHours < requiredMinHours ? (
                                <div className="bg-amber-50 border border-amber-300 p-4 rounded-xl flex items-start gap-3">
                                  <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                                  <div className="space-y-1">
                                    <h5 className="font-extrabold text-xs text-amber-950 uppercase tracking-wider">Sugerencia de Cumplimiento (Mineduc)</h5>
                                    <p className="text-[10.5px] text-amber-900 leading-relaxed font-semibold">
                                      El plan suma <strong className="font-extrabold text-amber-700 bg-white ring-1 ring-amber-250 px-1.5 py-0.5 rounded">{totalDemandedHours} hrs</strong>.
                                      La recomendación legal para <strong className="font-extrabold">{selectedReg.category}</strong> es un mínimo de <strong className="font-extrabold text-indigo-700 bg-white ring-1 ring-indigo-200 px-1.5 py-0.5 rounded">{requiredMinHours} hrs</strong>.
                                    </p>
                                    <p className="text-[10px] text-slate-500 font-medium">
                                      Como Director, tiene la autonomía para proceder con la carga actual.
                                    </p>
                                  </div>
                                </div>
                              ) : (
                                <div className="bg-emerald-50 border border-emerald-300 p-4 rounded-xl flex items-start gap-3">
                                  <CheckCircle className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                                  <div className="space-y-1">
                                    <h5 className="font-extrabold text-xs text-emerald-950 uppercase tracking-wider">Carga Sugerida Satisfecha</h5>
                                    <p className="text-[10.5px] text-emerald-900 font-semibold leading-relaxed">
                                      ¡Excelente! El plan manual cumple con el mínimo sugerido de <strong className="font-extrabold">{requiredMinHours} hrs</strong> para esta modalidad.
                                    </p>
                                  </div>
                                </div>
                              );
                            })()}
                          </div>
 
                          <div className="pt-4 flex justify-between max-w-xl mx-auto select-none">
                            <button
                              type="button"
                              onClick={() => setWizardStep(1)}
                              className="border border-slate-350 text-slate-600 px-4 py-2 rounded-xl text-xs font-bold hover:bg-slate-50 transition-colors"
                            >
                              &larr; Volver
                            </button>
                            {(() => {
                              const isBlocked = totalDemandedHours === 0;
                              return (
                                <button
                                  type="button"
                                  disabled={isBlocked}
                                  onClick={() => setWizardStep(3)}
                                  className={`px-5 py-2.5 rounded-xl text-xs font-black transition-all ${
                                    !isBlocked 
                                      ? 'bg-indigo-600 hover:bg-indigo-750 text-white shadow-md' 
                                      : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                                  }`}
                                >
                                  Siguiente Paso &rarr;
                                </button>
                              );
                            })()}
                          </div>
                        </div>
                      )}

                      {/* STEP 3 CONTROLLER */}
                      {wizardStep === 3 && (
                        <div className="space-y-6 animate-fade-in">
                          <div className="text-center max-w-lg mx-auto space-y-2">
                            <h4 className="text-base font-black text-slate-800 flex items-center justify-center gap-2">
                              <Sparkles className="w-5 h-5 text-indigo-650 animate-pulse" /> Paso 3: Inicializar Plantilla de Horario
                            </h4>
                            <p className="text-xs text-slate-500">
                              Usted está a punto de crear el horario para el curso <strong className="text-slate-700">{course?.name}</strong>. Revise el plan antes de proceder:
                            </p>
                          </div>

                          <div className="bg-slate-50 border border-slate-200 p-6 rounded-2xl max-w-md mx-auto space-y-4">
                            <h5 className="font-extrabold text-slate-700 uppercase tracking-wider text-[10px] block select-none border-b pb-1.5">Resumen de Configuración Inicial</h5>
                            
                            <div className="space-y-2 text-xs">
                              <div className="flex justify-between">
                                <span className="text-slate-500 font-medium font-bold">Curso / Nivel:</span>
                                <strong className="text-slate-800">{course?.name}</strong>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-slate-500 font-medium font-bold">Jornada Escolar:</span>
                                <strong className="bg-indigo-100 text-indigo-800 px-2 py-0.5 rounded font-black text-[10.5px] uppercase">{wizardJornada}</strong>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-slate-500 font-medium font-bold">Hora de Ingreso:</span>
                                <strong className="text-slate-800 font-mono font-bold">{wizardStartTime} hrs</strong>
                              </div>
                              <div className="flex justify-between border-t pt-2 mt-2">
                                <span className="text-slate-500 font-medium font-bold">Total Asignaturas:</span>
                                <strong className="text-slate-800">{currentCourseDemands.length} asignaturas</strong>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-slate-500 font-medium font-bold">Total Exigencias:</span>
                                <strong className="text-indigo-700 font-black">{totalDemandedHours} hrs semanales</strong>
                              </div>
                            </div>

                            <div className="bg-teal-50 border border-teal-200 p-3 rounded-xl flex items-start gap-2.5">
                              <CheckCircle className="w-4 h-4 text-teal-650 shrink-0 mt-0.5" />
                              <p className="text-[10.5px] text-teal-950 font-medium leading-relaxed">
                                Se generarán automáticamente los bloques lectivos oficiales y recreos intermedios. El horario quedará listo para ser asignado en forma manual con arrastrar y colocar.
                              </p>
                            </div>
                          </div>

                          <div className="pt-4 flex justify-between max-w-md mx-auto select-none">
                            <button
                              type="button"
                              onClick={() => setWizardStep(2)}
                              className="border border-slate-350 text-slate-600 px-4 py-2 rounded-xl text-xs font-bold hover:bg-slate-50 transition-colors"
                            >
                              &larr; Volver
                            </button>
                            <button
                              type="button"
                              onClick={handleCreateSchedule}
                              className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2.5 rounded-xl text-xs font-extrabold transition-all shadow-md flex items-center justify-center gap-1.5 cursor-pointer"
                            >
                              <CalendarDays className="w-4 h-4" /> Crear e Inicializar Horario
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="space-y-4">
                      
                      {/* COMPLIANCE CHIP ROW */}
                      {currentCourseDemands.length > 0 && (
                        <div className="border border-slate-100 rounded-xl p-3 bg-slate-50 space-y-1">
                          <span className="text-[9.5px] font-black text-slate-450 uppercase tracking-widest block select-none">Cumplimiento Horas Semanales de Plan de Estudio:</span>
                          <div className="flex flex-wrap gap-1.5 pt-1">
                            {currentCourseDemands.map(d => {
                              const sched = getSubjectScheduledHours(d.subjectName);
                              const isOk = sched === d.hoursRequired;
                              const subObj = subjectConfigs.find(s => s.name === d.subjectName);
                              const subColor = subObj?.color || '#cccccc';
                              return (
                                <div 
                                  key={d.subjectName} 
                                  className={`text-[9.5px] px-2.5 py-1 rounded-full font-bold border transition-all flex items-center gap-1.5 ${
                                    isOk 
                                      ? 'bg-green-50 text-green-700 border-green-200 font-extrabold' 
                                      : 'bg-rose-50 text-rose-700 border-rose-200 font-extrabold'
                                  }`}
                                >
                                  <span className="w-2 h-2 rounded-full shrink-0 border border-slate-300" style={{ backgroundColor: subColor }} />
                                  <span>{d.subjectName}: <strong className="font-black">{sched}/{d.hoursRequired} hrs</strong></span>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      {/* MAIN MATRIX TABLE */}
                      <div className="overflow-x-auto">
                        <table className="w-full border-collapse">
                          <thead>
                            <tr className="border-b border-slate-100 bg-slate-50 select-none">
                              <th className="p-3 text-left text-[10px] font-extrabold text-slate-450 uppercase tracking-widest min-w-[140px] lg:min-w-[170px]">MÓDULO / HORARIO</th>
                              {days.map(d => (
                                <th key={d} className="p-3 text-center text-[10px] font-black text-slate-700 uppercase tracking-wider bg-slate-50/20 min-w-[110px] lg:min-w-[135px]">
                                  {dayLabels[d]}
                                </th>
                              ))}
                            </tr>
                          </thead>
                          <tbody>
                            {periods.map((period, index) => (
                              <tr key={period.id} className="border-b border-slate-100 group transition-all">
                                
                                {/* PERIOD TIME & ACTIONS INDIVIDUAL OVERLAYS (EXTENSIONS & LARGER JORNADAS ENABLED!) */}
                                <td className="p-3 bg-slate-50/20 group-hover:bg-slate-50 transition-colors">
                                  <div className="flex items-center justify-between gap-1 group/row">
                                    <div className="space-y-0.5">
                                      <span className="text-[11px] font-black text-slate-805 text-slate-800 uppercase block leading-tight">{period.name}</span>
                                      <span className="text-[10px] font-mono font-extrabold text-indigo-700 tracking-wider block">
                                        {period.timeStart || '00:00'} - {period.timeEnd || '00:00'}
                                      </span>
                                      <span className={`inline-block text-[8px] font-black uppercase px-2 py-0.5 rounded tracking-wide ${
                                        period.type === 'clase' ? 'bg-indigo-50 text-indigo-700 border border-indigo-100' : 'bg-amber-50 text-amber-700 border border-amber-100'
                                      }`}>
                                        {period.type === 'clase' ? 'Clase' : 'Recreo'} &middot; {period.durationMinutes} min
                                      </span>
                                    </div>

                                    {/* Action items to move or remove blocks to support customizable longer/shorter school days! */}
                                    <div className="opacity-0 group-hover:opacity-100 group-hover/row:opacity-100 flex items-center gap-0.5 shrink-0 transition-opacity select-none">
                                      <button
                                        type="button"
                                        onClick={() => handleMoveBlock(index, 'up')}
                                        disabled={index === 0}
                                        className="p-1 text-slate-400 hover:text-indigo-600 hover:bg-slate-200 rounded disabled:opacity-20 transition-colors"
                                        title="Subir Bloque"
                                      >
                                        <ArrowUp size={11} />
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => handleMoveBlock(index, 'down')}
                                        disabled={index === periods.length - 1}
                                        className="p-1 text-slate-400 hover:text-indigo-600 hover:bg-slate-200 rounded disabled:opacity-20 transition-colors"
                                        title="Bajar Bloque"
                                      >
                                        <ArrowDown size={11} />
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => {
                                          setEditingPeriod(period);
                                          setEditPeriodName(period.name);
                                          setEditPeriodType(period.type);
                                          setEditPeriodDuration(period.durationMinutes || 45);
                                          setShowEditBlockModal(true);
                                        }}
                                        className="p-1 text-slate-400 hover:text-indigo-600 hover:bg-slate-200 rounded transition-colors"
                                        title="Configurar/Editar Bloque"
                                      >
                                        <Settings size={11} />
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => handleRemoveBlock(period.id)}
                                        className="p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded transition-colors"
                                        title="Eliminar Bloque"
                                      >
                                        <Trash2 size={11} />
                                      </button>
                                    </div>
                                  </div>
                                </td>

                                {/* DAYS CELLS */}
                                {days.map(day => {
                                  const cell = (period as any)[day] as ScheduleCell;
                                  const isEditing = editingCell?.periodId === period.id && editingCell?.day === day;
                                  
                                  const activeTeacherId = cell?.replacementTeacherId || cell?.teacherId;
                                  const clashInfo = activeTeacherId 
                                    ? getTeacherClashInfo(activeTeacherId, day, period.timeStart || '', period.timeEnd || '', selectedCourseId)
                                    : null;
                                  
                                  if (period.type === 'recreo') {
                                    return (
                                      <td key={day} className="p-1 bg-amber-50/20 text-center font-bold text-amber-900/50 font-mono text-[9px] uppercase border shadow-3xs hover:bg-amber-50/30 transition-all select-none">
                                        🍱 {period.name}
                                      </td>
                                    );
                                  }

                                  return (
                                    <td key={day} className="p-1 border border-slate-100 align-top">
                                      {isEditing ? (
                                        <div className="mb-2 bg-amber-50 border-2 border-amber-300 p-3 rounded-xl shadow-lg space-y-2 z-20 relative animate-fade-in text-[10.5px]">
                                          <div className="flex justify-between items-center bg-amber-100/50 p-1 rounded">
                                            <span className="font-extrabold text-amber-950 block uppercase text-[8.5px]">Editar Bloque Escolar</span>
                                            <button 
                                              type="button" 
                                              onClick={() => setEditingCell(null)}
                                              className="text-amber-600 font-bold hover:text-amber-900"
                                            >
                                              <X className="w-3 h-3" />
                                            </button>
                                          </div>
                                          
                                          <div>
                                            <label className="block text-[8.5px] font-black text-slate-500 uppercase">Asignatura</label>
                                            <select 
                                              className="w-full text-xs p-1.5 border rounded bg-white font-bold text-slate-900 focus:ring-1 focus:ring-amber-300" 
                                              value={tempCell.subjectId}
                                              onChange={e => {
                                                const sub = subjectConfigs.find(x => x.id === e.target.value);
                                                setTempCell(t => ({ 
                                                  ...t, 
                                                  subjectId: e.target.value,
                                                  teacherId: sub?.defaultTeacherId || ''
                                                }));
                                              }}
                                            >
                                              <option value="">-- Vaciar Celda --</option>
                                              {subjectConfigs.map(s => (
                                                <option key={s.id} value={s.id}>{s.name}</option>
                                              ))}
                                            </select>
                                          </div>

                                          <div>
                                            <label className="block text-[8.5px] font-black text-slate-500 uppercase">Profesor Titular</label>
                                            <select 
                                              className="w-full text-xs p-1.5 border rounded bg-white font-bold text-slate-900 focus:ring-1 focus:ring-amber-300"
                                              value={tempCell.teacherId}
                                              onChange={e => setTempCell(t => ({ ...t, teacherId: e.target.value }))}
                                            >
                                              <option value="">-- Seleccionar Docente --</option>
                                              {workers.filter(w => w.workerType === 'Docente' && w.status === 'Activo').map(w => (
                                                <option key={w.id} value={w.id}>{w.name}</option>
                                              ))}
                                            </select>
                                          </div>

                                          <div>
                                            <label className="block text-[8.5px] font-black text-slate-500 uppercase">Profesor Reemplazo (Licencia)</label>
                                            <select 
                                              className="w-full text-xs p-1.5 border border-rose-350 rounded bg-white text-rose-800 font-bold"
                                              value={tempCell.replacementTeacherId}
                                              onChange={e => setTempCell(t => ({ ...t, replacementTeacherId: e.target.value }))}
                                            >
                                              <option value="">-- Sin Reemplazo Activo --</option>
                                              {workers.filter(w => w.workerType === 'Docente').map(w => (
                                                <option key={w.id} value={w.id}>{w.name} ({w.status})</option>
                                              ))}
                                            </select>
                                          </div>

                                          <div>
                                            <label className="block text-[8.5px] font-black text-slate-500 uppercase">Aula / Sala</label>
                                            <input 
                                              type="text" 
                                              className="w-full text-xs p-1.5 border rounded bg-white font-bold text-slate-900 focus:ring-1 focus:ring-amber-300" 
                                              placeholder="Ej: Sala Multipropósito, Lab"
                                              value={tempCell.room}
                                              onChange={e => setTempCell(t => ({ ...t, room: e.target.value }))}
                                            />
                                          </div>

                                          <div className="flex justify-end gap-1.5 pt-1.5">
                                            <button 
                                              type="button"
                                              onClick={() => setEditingCell(null)} 
                                              className="bg-slate-200 text-slate-700 px-2 py-1 rounded font-bold hover:bg-slate-300 text-[9.5px]"
                                            >
                                              Cerrar
                                            </button>
                                            <button 
                                              type="button"
                                              onClick={() => updateCell(period.id, day)} 
                                              className="bg-indigo-600 text-white px-3 py-1 rounded font-black hover:bg-indigo-700 text-[9.5px]"
                                            >
                                              Guardar
                                            </button>
                                          </div>
                                        </div>
                                      ) : (
                                        <div 
                                          onClick={() => {
                                            setEditingCell({ periodId: period.id, day });
                                            const subObj = subjectConfigs.find(s => s.name === cell?.subject);
                                            setTempCell({
                                              subjectId: subObj?.id || '',
                                              teacherId: cell?.teacherId || '',
                                              replacementTeacherId: cell?.replacementTeacherId || '',
                                              room: cell?.room || ''
                                            });
                                          }}
                                          className="min-h-[78px] p-2.5 rounded-xl cursor-pointer transition-all border border-solid hover:scale-[1.01] hover:shadow-2xs group/card relative flex flex-col justify-between"
                                          style={{
                                            borderLeft: (cell && cell.subject && cell.color) ? `5px solid ${cell.color}` : '1px solid #f1f5f9',
                                            borderTopColor: (cell && cell.subject && cell.color) ? `${cell.color}45` : '#f1f5f9',
                                            borderRightColor: (cell && cell.subject && cell.color) ? `${cell.color}45` : '#f1f5f9',
                                            borderBottomColor: (cell && cell.subject && cell.color) ? `${cell.color}45` : '#f1f5f9',
                                            backgroundColor: (cell && cell.subject && cell.color) ? `${cell.color}1c` : '#f8fafc'
                                          }}
                                        >
                                          {cell && cell.subject ? (
                                            <div className="space-y-1 text-left">
                                              <div className="flex justify-between items-start gap-1">
                                                <span 
                                                  className="font-black text-[10px] leading-tight block break-words"
                                                  style={{ color: cell.color || '#3730e3' }}
                                                >
                                                  {cell.subject}
                                                </span>
                                                
                                                {cell.replacementTeacherId && (
                                                  <span className="bg-rose-105 bg-rose-200 text-rose-800 text-[7px] px-1 rounded font-black shrink-0 animate-pulse border border-rose-300">
                                                    REEMPLAZO
                                                  </span>
                                                )}
                                              </div>
                                              
                                              <div className="space-y-0.5">
                                                <span className="text-[9.5px] font-extrabold text-slate-700 block truncate leading-none pt-1">
                                                  👤 {cell.replacementTeacherId 
                                                    ? (workers.find(w => w.id === cell.replacementTeacherId)?.name || 'Prof. Reemplazo') 
                                                    : cell.teacherName}
                                                </span>
                                                
                                                {cell.replacementTeacherId && (
                                                  <span className="text-[8px] text-slate-400 block italic truncate line-through">
                                                    Titular: {cell.teacherName}
                                                  </span>
                                                )}

                                                {cell.room && (
                                                  <span className="text-[9px] text-indigo-700 block font-semibold pt-0.5">
                                                    📍 {cell.room}
                                                  </span>
                                                )}

                                                {clashInfo && (
                                                  <span className="mt-1.5 p-1 bg-red-50 border border-red-150 rounded text-[7.5px] font-black text-rose-700 leading-tight block animate-pulse">
                                                    ⚠️ CHOQUE: {clashInfo.courseName}
                                                  </span>
                                                )}
                                              </div>
                                            </div>
                                          ) : (
                                            <div className="flex flex-col items-center justify-center py-4 opacity-10 group-hover/card:opacity-100 transition-opacity select-none">
                                              <PlusCircle size={14} className="text-slate-400" />
                                              <span className="text-[8.5px] text-slate-400 font-black mt-1 uppercase">Acloplar</span>
                                            </div>
                                          )}
                                        </div>
                                      )}
                                    </td>
                                  );
                                })}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>

                    </div>
                  )}
                </div>
              </div>
            )}

            {/* TAB CONTENT: GESTIÓN DE ASIGNATURAS Y CARGA CURRICULAR DE DIRECTOR */}
            {activeTab === 'subjects' && (
              <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-6 animate-fade-in">
                
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 pb-4 border-b">
                  <div>
                    <h3 className="text-lg font-black text-slate-900 flex items-center gap-2">
                      <BookOpen className="text-indigo-600 w-5 h-5" /> Gestión de Asignaturas y Carga Docente
                    </h3>
                    <p className="text-xs text-slate-500">
                      Defina el catálogo global de asignaturas y asigne la carga de horas semanales y profesores correspondientes por curso.
                    </p>
                  </div>
                  
                  <button 
                    onClick={() => {
                      triggerConfirmation({
                        title: 'Reiniciar Plan de Estudios',
                        message: '¿Estás seguro de reiniciar el plan de estudios del curso actual a cero?',
                        isDestructive: true,
                        confirmText: 'Sí, reiniciar',
                        onConfirm: () => {
                          setCourseDemands(prev => prev.filter(cd => cd.courseId !== selectedCourseId));
                        }
                      });
                    }}
                    className="bg-slate-100 hover:bg-slate-200 text-slate-700 px-4 py-2 rounded-xl text-xs font-black transition-all border border-slate-300 shadow-3xs"
                  >
                    Reiniciar Plan Actual
                  </button>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                  
                  {/* LEFT PANEL: CATALOGO GLOBAL DE ASIGNATURAS */}
                  <div className="lg:col-span-5 space-y-4">
                    <div className="bg-slate-50/50 p-4 border rounded-2xl space-y-4">
                      <h4 className="text-xs font-black text-slate-800 uppercase tracking-wider flex items-center gap-2">
                        <Layers className="w-4 h-4 text-slate-500" /> Catálogo de Asignaturas
                      </h4>

                      {/* NEW SUBJECT FORM */}
                      <form onSubmit={(e) => {
                        e.preventDefault();
                        if (!newSubjectName.trim()) return;
                        if (subjectConfigs.some(s => s.name.toLowerCase() === newSubjectName.trim().toLowerCase())) {
                          triggerConfirmation({
                            title: 'Asignatura Duplicada',
                            message: '⚠️ Ya existe una asignatura con este nombre en el catálogo.',
                            confirmText: 'Entendido',
                            onConfirm: () => {}
                          });
                          return;
                        }
                        const newSubj = {
                          id: `SUB-${Date.now()}`,
                          name: newSubjectName.trim(),
                          color: newSubjectColor,
                          defaultTeacherId: newSubjectTeacherId || undefined
                        };
                        setSubjectConfigs(prev => [...prev, newSubj]);
                        setNewSubjectName('');
                        setNewSubjectTeacherId('');
                      }} className="space-y-3 bg-white p-3 border rounded-xl shadow-3xs">
                        <div className="space-y-1">
                          <label className="text-[10px] font-black text-slate-500 uppercase">Nombre de Asignatura</label>
                          <input
                            type="text"
                            placeholder="Ej. Programación Avanzada, Taller de Teatro..."
                            value={newSubjectName}
                            onChange={(e) => setNewSubjectName(e.target.value)}
                            className="w-full text-xs font-bold p-2.5 border rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500"
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                          <div className="space-y-1">
                            <label className="text-[10px] font-black text-slate-500 uppercase">Profesor Por Defecto</label>
                            <select
                              value={newSubjectTeacherId}
                              onChange={(e) => setNewSubjectTeacherId(e.target.value)}
                              className="w-full text-xs font-bold p-2 border rounded-lg focus:outline-none"
                            >
                              <option value="">(Ninguno)</option>
                              {workers.map(w => (
                                <option key={w.id} value={w.id}>{w.name}</option>
                              ))}
                            </select>
                          </div>

                          <div className="space-y-1">
                            <label className="text-[10px] font-black text-slate-500 uppercase">Color Asociado</label>
                            <div className="flex gap-2 items-center">
                              <input
                                type="color"
                                value={newSubjectColor}
                                onChange={(e) => setNewSubjectColor(e.target.value)}
                                className="w-8 h-8 rounded-lg cursor-pointer border p-0 overflow-hidden"
                              />
                              <span className="text-[10px] font-mono font-bold text-slate-500 uppercase">{newSubjectColor}</span>
                            </div>
                          </div>
                        </div>

                        <button
                          type="submit"
                          disabled={!newSubjectName.trim()}
                          className="w-full py-2 bg-indigo-600 hover:bg-indigo-750 text-white rounded-lg text-xs font-black transition-colors flex items-center justify-center gap-1.5 shadow-3xs disabled:opacity-55"
                        >
                          <Plus className="w-4 h-4" /> Agregar al Catálogo
                        </button>
                      </form>

                      {/* CATALOG LIST */}
                      <div className="space-y-2 max-h-[350px] overflow-y-auto pr-1">
                        {subjectConfigs.map(s => {
                          const isEditing = editingSubjectId === s.id;
                          const defaultTeacher = workers.find(w => w.id === s.defaultTeacherId);

                          return (
                            <div key={s.id} className="bg-white p-3 border rounded-xl flex items-center justify-between gap-3 shadow-3xs hover:border-slate-300 transition-colors">
                              {isEditing ? (
                                <div className="flex-1 space-y-2">
                                  <input
                                    type="text"
                                    value={editingSubjectName}
                                    onChange={(e) => setEditingSubjectName(e.target.value)}
                                    className="w-full text-xs font-bold p-1.5 border rounded-lg focus:outline-none"
                                  />
                                  <div className="flex gap-2 items-center">
                                    <select
                                      value={editingSubjectTeacherId}
                                      onChange={(e) => setEditingSubjectTeacherId(e.target.value)}
                                      className="text-xs font-bold p-1 border rounded-lg focus:outline-none flex-1"
                                    >
                                      <option value="">Sin Profesor</option>
                                      {workers.map(w => (
                                        <option key={w.id} value={w.id}>{w.name}</option>
                                      ))}
                                    </select>
                                    <input
                                      type="color"
                                      value={editingSubjectColor}
                                      onChange={(e) => setEditingSubjectColor(e.target.value)}
                                      className="w-6 h-6 rounded cursor-pointer shrink-0"
                                    />
                                    <button
                                      type="button"
                                      onClick={() => {
                                        if (!editingSubjectName.trim()) return;
                                        setSubjectConfigs(prev => prev.map(item => {
                                          if (item.id === s.id) {
                                            return {
                                              ...item,
                                              name: editingSubjectName.trim(),
                                              color: editingSubjectColor,
                                              defaultTeacherId: editingSubjectTeacherId || undefined
                                            };
                                          }
                                          return item;
                                        }));
                                        // Update in courseDemands if name changed
                                        if (s.name !== editingSubjectName.trim()) {
                                          setCourseDemands(prev => prev.map(cd => ({
                                            ...cd,
                                            demands: cd.demands.map(d => d.subjectName === s.name ? { ...d, subjectName: editingSubjectName.trim() } : d)
                                          })));
                                        }
                                        setEditingSubjectId(null);
                                      }}
                                      className="px-2.5 py-1 bg-indigo-600 text-white rounded text-[10px] font-black"
                                    >
                                      Guardar
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => setEditingSubjectId(null)}
                                      className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded text-[10px] font-bold"
                                    >
                                      <X className="w-3 h-3" />
                                    </button>
                                  </div>
                                </div>
                              ) : (
                                <>
                                  <div className="flex items-center gap-2.5 min-w-0">
                                    <span className="w-3.5 h-3.5 rounded-full shrink-0 border border-slate-150" style={{ backgroundColor: s.color || '#cccccc' }} />
                                    <div className="min-w-0">
                                      <p className="font-extrabold text-xs text-slate-800 truncate">{s.name}</p>
                                      <p className="text-[10px] font-semibold text-slate-500 truncate">
                                        {defaultTeacher ? `Profesor por defecto: ${defaultTeacher.name}` : 'Sin profesor predefinido'}
                                      </p>
                                    </div>
                                  </div>

                                  <div className="flex gap-1 shrink-0">
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setEditingSubjectId(s.id);
                                        setEditingSubjectName(s.name);
                                        setEditingSubjectColor(s.color || '#3b82f6');
                                        setEditingSubjectTeacherId(s.defaultTeacherId || '');
                                      }}
                                      className="p-1.5 hover:bg-slate-100 rounded text-slate-500 hover:text-slate-850 transition-colors"
                                    >
                                      <RefreshCw className="w-3.5 h-3.5" />
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        triggerConfirmation({
                                          title: 'Eliminar Asignatura',
                                          message: `⚠️ ¿Está seguro que desea eliminar la asignatura "${s.name}"? Se removerá del catálogo y de todos los planes de estudio de los cursos.`,
                                          isDestructive: true,
                                          confirmText: 'Sí, eliminar',
                                          onConfirm: () => {
                                            setSubjectConfigs(prev => prev.filter(item => item.id !== s.id));
                                            setCourseDemands(prev => prev.map(cd => ({
                                              ...cd,
                                              demands: cd.demands.filter(d => d.subjectName !== s.name)
                                            })));
                                          }
                                        });
                                      }}
                                      className="p-1.5 hover:bg-rose-50 rounded text-rose-500 hover:text-rose-700 transition-colors"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                </>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  {/* RIGHT PANEL: ASIGNACION CURSO & PROFESOR */}
                  <div className="lg:col-span-7 space-y-4">
                    <div className="bg-white border rounded-2xl p-5 space-y-5 shadow-3xs">
                      
                      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                        <div className="space-y-0.5">
                          <h4 className="text-sm font-black text-slate-800">Carga Académica de Cursos</h4>
                          <p className="text-[11px] text-slate-500">Seleccione un curso para configurar las asignaturas activas y profesores.</p>
                        </div>

                        <select
                          value={selectedCourseId}
                          onChange={(e) => setSelectedCourseId(e.target.value)}
                          className="text-xs font-black p-2 bg-slate-50 hover:bg-slate-100 border rounded-xl focus:outline-none cursor-pointer"
                        >
                          {courses.map(c => (
                            <option key={c.id} value={c.id}>{c.name}</option>
                          ))}
                        </select>
                      </div>

                      {(() => {
                        const targetCourse = courses.find(c => c.id === selectedCourseId) || courses[0];
                        if (!targetCourse) return <p className="text-xs text-slate-400 font-bold text-center py-8">Cree un curso primero para configurar la carga académica.</p>;

                        const currentDemands = courseDemands.find(cd => cd.courseId === targetCourse.id)?.demands || [];
                        const uniqueDemands = currentDemands.filter((d, index, self) => 
                          self.findIndex(x => x.subjectName === d.subjectName) === index &&
                          subjectConfigs.some(s => s.name === d.subjectName)
                        );
                        const totalHours = uniqueDemands.reduce((sum, d) => sum + d.hoursRequired, 0);

                        return (
                          <div className="space-y-4">
                            <div className="bg-indigo-50/40 border border-indigo-100 p-3.5 rounded-xl flex justify-between items-center text-xs select-none">
                              <span className="font-extrabold text-indigo-900">Plan de estudios para {targetCourse.name}:</span>
                              <span className="font-black bg-indigo-100 text-indigo-700 px-3.5 py-1 rounded-lg font-mono">
                                {totalHours} horas semanales asignadas
                              </span>
                            </div>

                            <div className="space-y-3.5 max-h-[400px] overflow-y-auto pr-1">
                              {subjectConfigs.map(s => {
                                const currentDemand = currentDemands.find(d => d.subjectName === s.name);
                                const isActive = !!currentDemand;
                                const hours = currentDemand ? currentDemand.hoursRequired : 0;
                                const teacherId = currentDemand ? currentDemand.teacherId : '';

                                return (
                                  <div key={s.id} className={`p-3.5 border rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4 transition-all ${isActive ? 'bg-white border-slate-200' : 'bg-slate-50/50 border-slate-150 opacity-65'}`}>
                                    
                                    {/* Subject Title and Active State Toggle */}
                                    <div className="flex items-center gap-3 min-w-0">
                                      <input
                                        type="checkbox"
                                        checked={isActive}
                                        id={`chk-${s.id}`}
                                        onChange={(e) => {
                                          if (e.target.checked) {
                                            // Activate with default 2 hours and default teacher if defined
                                            handleUpdateCourseSubjectAssignment(targetCourse.id, s.name, {
                                              hoursRequired: 2,
                                              teacherId: s.defaultTeacherId || ''
                                            });
                                          } else {
                                            // Deactivate
                                            handleUpdateCourseSubjectAssignment(targetCourse.id, s.name, {
                                              isActive: false
                                            });
                                          }
                                        }}
                                        className="w-4 h-4 rounded border-slate-350 text-indigo-650 focus:ring-indigo-500 cursor-pointer"
                                      />
                                      <div className="min-w-0">
                                        <label htmlFor={`chk-${s.id}`} className="font-black text-xs text-slate-800 cursor-pointer flex items-center gap-2 truncate">
                                          <span className="w-2.5 h-2.5 rounded-full shrink-0 border" style={{ backgroundColor: s.color || '#ccc' }} />
                                          {s.name}
                                        </label>
                                        <span className="text-[10px] font-bold text-slate-500 block">
                                          {isActive ? 'Asignada al plan curricular' : 'Inactiva para este curso'}
                                        </span>
                                      </div>
                                    </div>

                                    {/* Hours control and teacher assignment if active */}
                                    {isActive && (
                                      <div className="flex flex-wrap items-center gap-4 select-none">
                                        
                                        {/* Hours Adjuster */}
                                        <div className="flex items-center gap-1.5 border rounded-lg bg-slate-50 p-1">
                                          <button
                                            type="button"
                                            onClick={() => handleUpdateCourseSubjectAssignment(targetCourse.id, s.name, {
                                              hoursRequired: Math.max(1, hours - 1)
                                            })}
                                            className="w-6 h-6 bg-white hover:bg-slate-100 border text-slate-700 font-extrabold flex items-center justify-center rounded-md text-xs shadow-3xs"
                                          >
                                            -
                                          </button>
                                          <span className="w-9 text-center font-black font-mono text-xs">{hours} hrs</span>
                                          <button
                                            type="button"
                                            onClick={() => handleUpdateCourseSubjectAssignment(targetCourse.id, s.name, {
                                              hoursRequired: hours + 1
                                            })}
                                            className="w-6 h-6 bg-white hover:bg-slate-100 border text-slate-700 font-extrabold flex items-center justify-center rounded-md text-xs shadow-3xs"
                                          >
                                            +
                                          </button>
                                        </div>

                                        {/* Teacher Dropdown Selector */}
                                        <div className="flex flex-col gap-0.5 min-w-[150px]">
                                          <label className="text-[9px] font-black text-slate-450 uppercase tracking-wide">Profesor Titular</label>
                                          <select
                                            value={teacherId || ''}
                                            onChange={(e) => handleUpdateCourseSubjectAssignment(targetCourse.id, s.name, {
                                              teacherId: e.target.value || ''
                                            })}
                                            className="text-xs font-bold p-1 bg-white border rounded-lg focus:outline-none cursor-pointer text-slate-700"
                                          >
                                            <option value="">Sin Profesor</option>
                                            {workers.map(w => (
                                              <option key={w.id} value={w.id}>{w.name}</option>
                                            ))}
                                          </select>
                                        </div>

                                      </div>
                                    )}

                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        );
                      })()}
                    </div>
                  </div>

                </div>

              </div>
            )}

          </div>
        </div>
      )}

      {/* MODAL 1: SUBJECT CONFIGURATION & COLLEGE DICTIONARY */}
      {showSubjectConfigModal && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-xs animate-fade-in">
          <div className="bg-white rounded-3xl p-6 w-full max-w-2xl shadow-2xl border border-slate-100 max-h-[90vh] overflow-y-auto space-y-4">
            
            <div className="flex justify-between items-center pb-4 border-b">
              <div className="flex items-center gap-2 select-none">
                <BookOpen className="text-indigo-600" />
                <div>
                  <h3 className="text-sm font-black text-slate-900 uppercase tracking-wide">Catálogo Oficial de Asignaturas de ZenClass</h3>
                  <p className="text-xs text-slate-400">Administra las nomenclaturas y los colores identificatorios para la planificación curricular general.</p>
                </div>
              </div>
              <button 
                onClick={() => setShowSubjectConfigModal(false)}
                className="p-1.5 text-slate-400 hover:text-slate-700 rounded-full hover:bg-slate-100"
              >
                <X size={16} />
              </button>
            </div>

            <div className="space-y-2 max-h-[460px] overflow-y-auto pr-1">
              {subjectConfigs.map(s => (
                <div key={s.id} className="flex gap-2 items-center flex-wrap md:flex-nowrap p-2 bg-slate-50 border rounded-xl">
                  <input 
                    value={s.name} 
                    onChange={(e) => setSubjectConfigs(prev => prev.map(x => x.id === s.id ? { ...x, name: e.target.value } : x))} 
                    className="flex-1 p-1.5 bg-white border border-slate-300 rounded-lg text-xs font-bold text-slate-950 focus:outline-none" 
                    placeholder="Escriba nombre de la asignatura..."
                  />
                  
                  <input 
                    type="color" 
                    value={s.color} 
                    onChange={(e) => setSubjectConfigs(prev => prev.map(x => x.id === s.id ? { ...x, color: e.target.value } : x))} 
                    className="w-9 h-9 p-0.5 bg-white border border-slate-350 rounded cursor-pointer shrink-0" 
                  />

                  <button 
                    onClick={() => {
                      triggerConfirmation({
                        title: 'Eliminar Asignatura',
                        message: `¿Desea eliminar permanentemente la materia ${s.name}?`,
                        isDestructive: true,
                        confirmText: 'Sí, eliminar',
                        onConfirm: () => {
                          setSubjectConfigs(prev => prev.filter(x => x.id !== s.id));
                        }
                      });
                    }} 
                    className="p-2 text-rose-500 hover:text-white hover:bg-rose-600 rounded-lg transition-colors border border-transparent hover:border-rose-700"
                  >
                    <Trash2 size={13}/>
                  </button>
                </div>
              ))}
              
              <button 
                onClick={() => setSubjectConfigs(prev => [
                  ...prev, 
                  { id: 'NEW-'+Date.now(), name: 'Nueva Asignatura Escolar', totalHours: 2, color: '#6366f1' }
                ])} 
                className="w-full flex items-center justify-center gap-1.5 p-2.5 border-2 border-dashed rounded-xl font-extrabold text-xs text-slate-500 hover:bg-slate-50 hover:text-slate-805 transition-colors cursor-pointer select-none"
              >
                <PlusCircle size={14} /> Incorporar Nueva Asignatura Académica
              </button>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t">
              <button 
                onClick={() => setShowSubjectConfigModal(false)}
                className="bg-indigo-600 text-white font-black px-6 py-2 rounded-xl text-xs hover:bg-slate-900 transition-colors shadow-lg cursor-pointer select-none"
              >
                Guardar Cambios & Cerrar
              </button>
            </div>

          </div>
        </div>
      )}

      {/* MODAL 2: SHIFT AND TIEMPOS CONFIGURATION (GLOBAL SETTING) */}
      {showGlobalConfigModal && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-xs animate-fade-in animate-scale-up">
          <div className="bg-white rounded-3xl p-6 w-full max-w-lg shadow-2xl border border-slate-105 space-y-4">
            
            <div className="flex justify-between items-center pb-3 border-b">
              <div className="flex items-center gap-2 select-none">
                <Clock className="text-indigo-600" />
                <h3 className="font-extrabold text-sm uppercase tracking-wider text-slate-905 text-slate-900">Configuración Estándar de Jornada Escolar</h3>
              </div>
              <button onClick={() => setShowGlobalConfigModal(false)} className="text-slate-400 hover:text-slate-700 p-1.5 rounded-full hover:bg-slate-50 cursor-pointer">
                <X size={16}/>
              </button>
            </div>

            <div className="space-y-4 text-xs text-slate-800">
              
              <div className="space-y-2">
                <h4 className="font-extrabold text-[#1a1b4b] uppercase tracking-wider text-[9.5px]">1. Entrada Referencial por Jornadas</h4>
                <div className="grid grid-cols-2 gap-2 bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                  {globalScheduleConfig.shifts.map((s, idx) => (
                    <div key={s.id} className="space-y-1 p-2 bg-white rounded border select-none">
                      <strong className="text-slate-800 font-bold block">{s.name}</strong>
                      <input 
                        type="time" 
                        value={s.startTime} 
                        onChange={(e) => setGlobalScheduleConfig(prev => ({
                          ...prev,
                          shifts: prev.shifts.map((x, i) => i === idx ? { ...x, startTime: e.target.value } : x)
                        }))}
                        className="w-full text-xs p-1 border rounded bg-slate-50 font-bold"
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <h4 className="font-extrabold text-[#1a1b4b] uppercase tracking-wider text-[9.5px]">2. Recreos Estándar de Establecimiento</h4>
                <div className="space-y-1.5 bg-slate-50 p-2.5 rounded-xl border border-slate-100 max-h-[120px] overflow-y-auto">
                  {globalScheduleConfig.recesses.map((r, idx) => (
                    <div key={r.id} className="flex gap-2 items-center bg-white p-1.5 border rounded">
                      <input 
                        value={r.name} 
                        onChange={(e) => setGlobalScheduleConfig(prev => ({
                          ...prev,
                          recesses: prev.recesses.map((x, i) => i === idx ? { ...x, name: e.target.value } : x)
                        }))} 
                        className="flex-grow p-1 border rounded text-xs px-2" 
                        placeholder="Ej: Recreo Corto"
                      />
                      <input 
                        type="number" 
                        value={r.durationMinutes} 
                        onChange={(e) => setGlobalScheduleConfig(prev => ({
                          ...prev,
                          recesses: prev.recesses.map((x, i) => i === idx ? { ...x, durationMinutes: parseInt(e.target.value) || 15 } : x)
                        }))} 
                        className="w-12 p-1 border rounded text-xs text-center font-bold" 
                      />
                      <span className="text-[10px] text-slate-400 font-bold">min</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-2 pt-1">
                <h4 className="font-extrabold text-[#1a1b4b] uppercase tracking-wider text-[9.5px]">3. Almuerzos & Bloques Predeterminados</h4>
                
                <div className="grid grid-cols-2 gap-3 items-end">
                  <div className="bg-slate-50 p-2.5 rounded border space-y-1">
                    <label className="block text-slate-650 font-extrabold text-[10px] uppercase">Minutos Lectivos por Bloque:</label>
                    <input 
                      type="number" 
                      value={globalScheduleConfig.periodDurationDefault} 
                      onChange={(e) => setGlobalScheduleConfig(prev => ({ ...prev, periodDurationDefault: parseInt(e.target.value) || 45 }))} 
                      className="w-full p-1 border rounded bg-white font-mono font-black"
                    />
                  </div>

                  <div className="bg-slate-50 p-2.5 rounded border space-y-1.5">
                    <div className="flex items-center gap-1.5 select-none">
                      <input 
                        type="checkbox" 
                        id="chkLunchGlobal"
                        checked={globalScheduleConfig.lunchBreak.enabled} 
                        onChange={(e) => setGlobalScheduleConfig(prev => ({
                          ...prev,
                          lunchBreak: { ...prev.lunchBreak, enabled: e.target.checked }
                        }))} 
                        className="accent-indigo-600 cursor-pointer"
                      />
                      <label htmlFor="chkLunchGlobal" className="font-extrabold text-slate-700 block cursor-pointer">Activar Almuerzo</label>
                    </div>
                    {globalScheduleConfig.lunchBreak.enabled && (
                      <div className="flex gap-2 items-center pt-1 border-t">
                        <input 
                          type="number" 
                          value={globalScheduleConfig.lunchBreak.durationMinutes}
                          onChange={(e) => setGlobalScheduleConfig(prev => ({
                            ...prev,
                            lunchBreak: { ...prev.lunchBreak, durationMinutes: parseInt(e.target.value) || 60 }
                          }))}
                          className="w-12 p-0.5 border text-center rounded text-[10.5px] font-bold" 
                        />
                        <span className="text-[9px] text-slate-400 font-bold uppercase">Minutos</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>

            </div>

            <div className="flex gap-2 pt-3 border-t">
              <button 
                onClick={() => setShowGlobalConfigModal(false)}
                className="flex-grow bg-slate-100 hover:bg-slate-200 text-slate-600 font-black p-2 rounded-lg text-xs"
              >
                Cerrar sin Recalcular
              </button>
              <button 
                onClick={() => {
                  updateScheduleTimes();
                  setShowGlobalConfigModal(false);
                }} 
                className="flex-grow bg-indigo-650 hover:bg-indigo-700 bg-indigo-600 text-white font-black p-2 rounded-lg text-xs shadow-md"
              >
                Guardar & Autodetectar
              </button>
            </div>

          </div>
        </div>
      )}

      {/* MODAL 3: INLINE BLOCK CREATION (Surprise customizable sections!) */}
      {showAddBlockModal && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-xs animate-fade-in">
          <div className="bg-white rounded-2xl p-5 w-full max-w-sm shadow-2xl border space-y-4">
            <div className="flex justify-between items-center pb-2 border-b select-none">
              <h3 className="font-extrabold text-slate-800 text-xs uppercase tracking-wider">🛠️ Añadir Bloque al Horario</h3>
              <button onClick={() => setShowAddBlockModal(false)} className="text-slate-400 hover:text-slate-600 pr-1">
                <X size={14} />
              </button>
            </div>

            <div className="space-y-3.5 text-xs text-slate-700">
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setNewBlockType('clase');
                    if (!newBlockName) setNewBlockName('9° Bloque - Taller');
                  }}
                  className={`p-2 rounded font-black border transition-all uppercase text-[10px] ${
                    newBlockType === 'clase' 
                      ? 'bg-indigo-50 border-indigo-300 text-indigo-700' 
                      : 'bg-slate-50 border-slate-250 text-slate-500'
                  }`}
                >
                  Bloque Clase
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setNewBlockType('recreo');
                    if (!newBlockName || newBlockName.includes('Bloque')) setNewBlockName('Recreo Extendido');
                  }}
                  className={`p-2 rounded font-black border transition-all uppercase text-[10px] ${
                    newBlockType === 'recreo' 
                      ? 'bg-amber-50 border-amber-300 text-amber-700' 
                      : 'bg-slate-50 border-slate-250 text-slate-500'
                  }`}
                >
                  Bloque Recreo
                </button>
              </div>

              <div className="space-y-1">
                <label className="block text-[9.5px] font-black uppercase text-slate-500">Etiqueta o Nombre:</label>
                <input
                  type="text"
                  required
                  placeholder="Ej: Reforzamiento PSU, Taller Científico"
                  value={newBlockName}
                  onChange={e => setNewBlockName(e.target.value)}
                  className="w-full text-xs p-2 border border-slate-300 rounded font-bold text-slate-900"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-[9.5px] font-black uppercase text-slate-500">Duración del Módulo (minutos):</label>
                <input
                  type="number"
                  min={1}
                  max={240}
                  value={newBlockDuration}
                  onChange={e => setNewBlockDuration(Number(e.target.value))}
                  className="w-full text-xs p-2 border border-slate-300 rounded font-mono font-black"
                />
              </div>
            </div>

            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowAddBlockModal(false)}
                className="flex-1 p-2 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded text-xs font-bold"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleAddNewBlock}
                className="flex-1 p-2 bg-indigo-650 hover:bg-indigo-700 bg-indigo-600 text-white rounded text-xs font-black"
              >
                Insertar Bloque
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 4: INLINE BLOCK EDITING (Super flexible period adjustment!) */}
      {showEditBlockModal && editingPeriod && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-xs animate-fade-in">
          <div className="bg-white rounded-2xl p-5 w-full max-w-sm shadow-2xl border space-y-4 text-slate-800">
            <div className="flex justify-between items-center pb-2 border-b select-none">
              <h3 className="font-extrabold text-slate-800 text-xs uppercase tracking-wider">⚙️ Configurar Bloque Horario</h3>
              <button onClick={() => { setShowEditBlockModal(false); setEditingPeriod(null); }} className="text-slate-400 hover:text-slate-600 pr-1">
                <X size={14} />
              </button>
            </div>

            <div className="space-y-3.5 text-xs">
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setEditPeriodType('clase')}
                  className={`p-2 rounded font-black border transition-all uppercase text-[10px] ${
                    editPeriodType === 'clase' 
                      ? 'bg-indigo-50 border-indigo-300 text-indigo-700' 
                      : 'bg-slate-50 border-slate-250 text-slate-500'
                  }`}
                >
                  Bloque Clase
                </button>
                <button
                  type="button"
                  onClick={() => setEditPeriodType('recreo')}
                  className={`p-2 rounded font-black border transition-all uppercase text-[10px] ${
                    editPeriodType === 'recreo' 
                      ? 'bg-amber-50 border-amber-300 text-amber-700' 
                      : 'bg-slate-50 border-slate-250 text-slate-500'
                  }`}
                >
                  Recreo / Almuerzo
                </button>
              </div>

              <div className="space-y-1">
                <label className="block text-[9.5px] font-black uppercase text-slate-500">Nombre del Bloque o Recreo:</label>
                <input
                  type="text"
                  required
                  placeholder="Ej: 1° Bloque, Recreo 1, Almuerzo"
                  value={editPeriodName}
                  onChange={e => setEditPeriodName(e.target.value)}
                  className="w-full text-xs p-2 border border-slate-300 rounded font-bold text-slate-900"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-[9.5px] font-black uppercase text-slate-500">Duración (minutos):</label>
                <input
                  type="number"
                  min={1}
                  max={240}
                  value={editPeriodDuration}
                  onChange={e => setEditPeriodDuration(Number(e.target.value))}
                  className="w-full text-xs p-2 border border-slate-300 rounded font-mono font-black"
                />
              </div>
            </div>

            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={() => { setShowEditBlockModal(false); setEditingPeriod(null); }}
                className="flex-1 p-2 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded text-xs font-bold"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleUpdatePeriod}
                className="flex-1 p-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded text-xs font-black"
              >
                Guardar Cambios
              </button>
            </div>
          </div>
        </div>
      )}

      {/* PRINT DIALOG */}
      {showPrintModal && (
        <div className="fixed inset-0 bg-black/75 z-55 flex items-center justify-center p-4 backdrop-blur-sm overflow-y-auto">
          <div className="bg-white rounded-3xl p-6 w-full max-w-6xl xl:max-w-[1250px] shadow-2xl space-y-6 my-8">
            
            <div className="flex justify-between items-center pb-3 border-b no-print">
              <div>
                <h3 className="font-black text-lg text-slate-900 flex items-center gap-2"><Printer/> Centro de Impresión Horarios Escolares</h3>
                <p className="text-xs text-slate-500">Selecciona los cursos que deseas imprimir juntos para el diario mural, libros o dosieres.</p>
              </div>
              <button 
                onClick={() => setShowPrintModal(false)} 
                className="p-1.5 bg-slate-105 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100"
              >
                <X size={18}/>
              </button>
            </div>

            {/* PRINT SELECTION FORM */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 pb-4 border-b no-print text-xs text-slate-700">
              <div className="md:col-span-4 space-y-2">
                <span className="text-[10px] uppercase font-black text-slate-400 block tracking-wider">Muestra de Periodos</span>
                <label className="block text-slate-600 font-bold">Período de Vigencia / Título:</label>
                <input 
                  type="text" 
                  value={printValidityPeriod} 
                  onChange={e => setPrintValidityPeriod(e.target.value)}
                  className="p-2 border border-slate-350 rounded-xl w-full text-xs font-black text-slate-900"
                  placeholder="Ej: Segundo Semestre 2026"
                />
              </div>

              <div className="md:col-span-8 space-y-2">
                <span className="text-[10px] uppercase font-black text-slate-400 block tracking-wider">Cursos a Imprimir (Selección Múltiple)</span>
                <div className="flex flex-wrap gap-2 pt-1">
                  {courses.map(c => {
                    const selected = printSelectedCourseIds.includes(c.id);
                    return (
                      <button
                        key={c.id}
                        onClick={() => handleAddRemovePrintSelection(c.id)}
                        className={`px-3 py-1.5 rounded-xl font-bold border transition-all text-xs ${
                          selected 
                            ? 'bg-indigo-650 text-white bg-indigo-600 border-indigo-600 shadow-3xs' 
                            : 'bg-slate-50 text-slate-600 border-slate-250 hover:bg-slate-100'
                        }`}
                      >
                        {c.name}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* PRINTABLE AREA SCHEDULER LAYOUT */}
            <div className="print-area space-y-6 p-4 max-h-[50vh] overflow-y-auto bg-slate-50 rounded-2xl">
              
              {printSelectedCourseIds.length === 0 ? (
                <div className="text-center py-10 text-slate-400 font-bold">
                  Ningún curso seleccionado para previsualización. Configure arriba.
                </div>
              ) : (
                printSelectedCourseIds.map(cid => {
                  const targetCourse = courses.find(c => c.id === cid);
                  const chef = workers.find(w => w.id === targetCourse?.teacherId);
                  const groupVers = (courseSchedules && courseSchedules[cid]) || [];
                  const verActive = groupVers.find(v => v.isActive) || groupVers[0];
                  const verPeriods = verActive ? verActive.periods : [];

                  return (
                    <div key={cid} className="bg-white p-8 border border-slate-300 rounded-2xl shadow-3xs space-y-6 break-after-page page-break prt-block">
                      
                      {/* SCHOOL OFFICIAL HEADER */}
                      <div className="flex justify-between items-start border-b pb-4 select-none">
                        <div>
                          <h4 className="font-black text-slate-900 text-sm uppercase tracking-widest">Planificación de Horarios</h4>
                          <span className="text-[9px] text-slate-400 font-mono block">RBD: 11099-2 / Sostenedor Chile</span>
                        </div>
                        <div className="text-right">
                          <span className="bg-slate-100 text-slate-90px text-slate-800 text-[8.5px] px-2 py-0.5 rounded font-black border border-slate-200">HOJA DIGITAL HORARIOS</span>
                          <span className="text-[9px] text-slate-400 block mt-1">Sincronización: {new Date().toLocaleDateString()}</span>
                        </div>
                      </div>

                      {/* WORKER AND TARGET COURSE STATISTICS */}
                      <div className="grid grid-cols-3 gap-4 bg-slate-50 p-4 rounded-xl text-xs select-none">
                        <div>
                          <span className="text-[9px] text-slate-400 uppercase font-black block">Curso o Nivel:</span>
                          <strong className="text-slate-800 text-xs">{targetCourse?.name || 'Varios'}</strong>
                        </div>
                        <div>
                          <span className="text-[9px] text-slate-400 uppercase font-black block">Profesor Jefe Directo:</span>
                          <strong className="text-slate-800 text-xs">{chef ? chef.name : 'Por asignar'}</strong>
                        </div>
                        <div>
                          <span className="text-[9px] text-slate-400 uppercase font-black block">Período de Vigencia:</span>
                          <strong className="text-indigo-800 text-xs">{printValidityPeriod}</strong>
                        </div>
                      </div>

                      {/* GRID DATA TABLES SHEET */}
                      {verPeriods.length === 0 ? (
                        <p className="text-center text-slate-400 italic py-6">Este curso no registra un horario construido.</p>
                      ) : (
                        <table className="w-full border-collapse border border-slate-200 text-xs">
                          <thead>
                            <tr className="bg-slate-100 text-slate-800 border-b border-slate-200 select-none">
                              <th className="p-2 text-left text-[9.5px] font-black uppercase border border-slate-200">MÓDULO LECTIVO</th>
                              {days.map(d => (
                                <th key={d} className="p-2 text-center text-[9.5px] font-black uppercase border border-slate-200">
                                  {dayLabels[d]}
                                </th>
                              ))}
                            </tr>
                          </thead>
                          <tbody>
                            {verPeriods.map(p => (
                              <tr key={p.id} className="border-b border-slate-200">
                                <td className="p-2 text-[10px] font-extrabold bg-slate-50 border border-slate-200 select-none text-left">
                                  <span className="font-extrabold text-slate-800 block leading-tight">{p.name}</span>
                                  <span className="block text-[8.5px] text-indigo-700 font-mono">{p.timeStart} - {p.timeEnd}</span>
                                </td>
                                {days.map(d => {
                                  const cl = (p as any)[d] as ScheduleCell;
                                  if (p.type === 'recreo') {
                                    return (
                                      <td 
                                        key={d} 
                                        className="p-2 font-mono text-center text-[9px] uppercase border border-slate-200 select-none font-bold"
                                        style={{
                                          backgroundColor: '#fffbeb',
                                          color: '#b45309',
                                          WebkitPrintColorAdjust: 'exact',
                                          printColorAdjust: 'exact'
                                        } as any}
                                      >
                                        recreo
                                      </td>
                                    );
                                  }
                                  return (
                                    <td 
                                      key={d} 
                                      className="p-2 text-[9.5px] text-center border relative"
                                      style={{
                                        borderLeft: (cl && cl.subject && cl.color) ? `4px solid ${cl.color}` : '1px solid #e2e8f0',
                                        backgroundColor: (cl && cl.subject && cl.color) ? `${cl.color}1c` : undefined,
                                        WebkitPrintColorAdjust: 'exact',
                                        printColorAdjust: 'exact'
                                      } as any}
                                    >
                                      {cl && cl.subject ? (
                                        <div className="space-y-1">
                                          <strong className="uppercase block font-black text-[9.5px]" style={{ color: cl.color || '#1e293b' }}>
                                            {cl.subject}
                                          </strong>
                                          <div className="flex flex-col gap-0.5 select-none">
                                            <span className="text-[8px] text-slate-700 font-bold block truncate max-w-[120px] mx-auto">
                                              {cl.teacherName}
                                            </span>
                                            {cl.room && (
                                              <span className="inline-block bg-slate-100 text-slate-800 text-[7px] px-1.5 py-0.2 rounded font-black border border-slate-200 uppercase w-max mx-auto">
                                                Sala: {cl.room}
                                              </span>
                                            )}
                                          </div>
                                        </div>
                                      ) : (
                                        <span className="text-slate-300 opacity-30">-</span>
                                      )}
                                    </td>
                                  );
                                })}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      )}

                      {/* FIRMAS */}
                      <div className="grid grid-cols-2 gap-12 pt-10 text-center text-[10.5px] select-none">
                        <div className="space-y-1">
                          <div className="border-t w-48 mx-auto pt-1 border-slate-400 font-black">Firma Dirección General</div>
                          <span className="text-[8.5px] text-slate-400 block">ZenClass Sostenedor</span>
                        </div>
                        <div className="space-y-1">
                          <div className="border-t w-48 mx-auto pt-1 border-slate-400 font-black">Unidad Técnica Pedagógica (UTP)</div>
                          <span className="text-[8.5px] text-slate-400 block">Validación y Acompañamiento</span>
                        </div>
                      </div>

                    </div>
                  );
                })
              )}

            </div>

            {/* BUTTON SUBMIT DIALOG TRG */}
            <div className="flex justify-end gap-2 pt-2 no-print border-t">
              <button 
                onClick={() => setShowPrintModal(false)}
                className="bg-slate-200 hover:bg-slate-300 text-slate-700 px-6 py-2.5 rounded-xl font-bold cursor-pointer transition-all text-xs"
              >
                Cerrar Previsualización
              </button>
              <button 
                onClick={() => window.print()}
                className="bg-green-600 hover:bg-green-700 text-white font-black px-6 py-2.5 rounded-xl flex items-center gap-1.5 shadow-lg cursor-pointer transition-all text-xs"
              >
                <Printer size={14}/> Imprimir Horarios / Generar PDF
              </button>
            </div>

          </div>
        </div>
      )}

      {/* DIALOG DE CONFIRMACIÓN PERSONALIZADO PARA ENTORNO IFRAME */}
      {confirmModal.isOpen && (
        <div className="fixed inset-0 bg-slate-950/60 z-50 flex items-center justify-center p-4 backdrop-blur-xs animate-fade-in">
          <div className="bg-white rounded-3xl p-6 w-full max-w-md shadow-2xl border border-slate-100 space-y-5">
            <div className="flex items-start gap-3.5">
              <div className={`p-3 rounded-2xl shrink-0 ${confirmModal.isDestructive ? 'bg-rose-50 text-rose-600' : 'bg-indigo-50 text-indigo-600'}`}>
                <AlertTriangle className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <h3 className="text-base font-black text-slate-900 leading-tight">
                  {confirmModal.title}
                </h3>
                <p className="text-xs text-slate-500 leading-relaxed">
                  {confirmModal.message}
                </p>
              </div>
            </div>

            <div className="flex justify-end gap-2.5 pt-2 border-t">
              <button
                type="button"
                onClick={() => setConfirmModal(prev => ({ ...prev, isOpen: false }))}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-black transition-colors"
              >
                {confirmModal.cancelText}
              </button>
              <button
                type="button"
                onClick={() => {
                  if (confirmModal.onConfirm) {
                    confirmModal.onConfirm();
                  }
                  setConfirmModal(prev => ({ ...prev, isOpen: false }));
                }}
                className={`px-5 py-2 text-white rounded-xl text-xs font-black transition-colors shadow-3xs ${
                  confirmModal.isDestructive 
                    ? 'bg-rose-600 hover:bg-rose-700 shadow-rose-100' 
                    : 'bg-indigo-600 hover:bg-indigo-700 shadow-indigo-100'
                }`}
              >
                {confirmModal.confirmText}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
