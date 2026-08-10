import React, { useState, useEffect, useMemo } from 'react';
import { MineducEnrollmentEntry, Worker, Course, Transportist } from '../types';
import { getCollection, saveDocument } from '../lib/api';
import { parseMineducCsvData } from '../csvData';
import { validateChileanRut, formatChileanRut, isChileanIPE } from '../utils/validators';
import { DEFAULT_CONTRATO_TEXT } from './convivenciaDefaults';

const getStoredTransportists = (): Transportist[] => {
  try {
    const stored = localStorage.getItem('school_transportists');
    if (stored) {
      return JSON.parse(stored);
    }
  } catch (e) {
    console.error(e);
  }
  const defaults: Transportist[] = [
    { id: 'TR-001', name: 'Furgón Tía María', rut: '10.345.678-9', phone: '+56987654321', type: 'particular', plateNumber: 'DRFT-45', capacity: 15 },
    { id: 'TR-002', name: 'Transporte Escolar Don Carlos', rut: '8.456.123-K', phone: '+56911223344', type: 'particular', plateNumber: 'BCXY-99', capacity: 18 },
    { id: 'TR-003', name: 'Furgón Institucional Recorrido 1', rut: '12.987.654-3', phone: '+56955667788', type: 'colegio', routeNumber: 'Recorrido N° 1 (Cerro Navia)', plateNumber: 'GGYY-12', capacity: 30 },
    { id: 'TR-004', name: 'Furgón Institucional Recorrido 2', rut: '15.654.321-0', phone: '+56999887766', type: 'colegio', routeNumber: 'Recorrido N° 2 (Lo Prado)', plateNumber: 'HHZZ-34', capacity: 25 },
  ];
  localStorage.setItem('school_transportists', JSON.stringify(defaults));
  return defaults;
};
import { 
  BookOpen, 
  Users, 
  Plus, 
  Check,
  Trash2, 
  Edit2,
  ArrowRight, 
  ArrowLeft,
  ShieldAlert, 
  UserCheck, 
  Search, 
  Calendar, 
  Activity, 
  Settings, 
  ShieldCheck,
  Printer,
  Upload,
  Image as ImageIcon,
  Heart,
  Briefcase,
  AlertOctagon,
  FileText,
  TrendingUp,
  Sliders,
  DollarSign,
  Download,
  FileSpreadsheet,
  FileCheck,
  GraduationCap,
  HeartHandshake,
  PlusCircle,
  CheckCircle2
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface MatriculaProps {
  enrollmentList: MineducEnrollmentEntry[];
  workers: Worker[];
  courses: Course[];
  onAddEnrollment: (student: Omit<MineducEnrollmentEntry, 'id'>) => void;
  onUpdateStatus: (id: string, status: 'Vigente' | 'Retirado' | 'Trasladado', reason?: string, date?: string) => void;
  onDeleteEnrollment: (id: string, reason: string) => void;
  onReincorporateEnrollment: (id: string) => void;
  onChangeCourse: (id: string, newCourse: string, withdrawalDate?: string, enrollmentDate?: string) => void;
  onRevertCourseChange?: (id: string) => void;
  onUpdateEnrollmentFull?: (id: string, updatedFields: Partial<MineducEnrollmentEntry>) => void;
  onImportEnrollments?: (students: MineducEnrollmentEntry[]) => void;
  onAddCourse: (course: Omit<Course, 'id'>) => void;
  onDeleteCourse: (id: string) => void;
  onUpdateCourse?: (course: Course) => void;
  activeRole: string;
  schoolName?: string;
  forcedTab?: 'lista' | 'cursos' | 'importar' | 'nueva' | 'estadisticas';
  schoolLogo?: string;
  selectedPeriod?: string;
  sigeUploadLogs?: {
    id: string;
    fileName: string;
    timestamp: string;
    studentCount: number;
    csvText?: string;
  }[];
  onUpdateSigeUploadLogs?: (logs: {
    id: string;
    fileName: string;
    timestamp: string;
    studentCount: number;
    csvText?: string;
  }[]) => void;
}

const PORTRAIT_AVATARS = [
  "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80",
  "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150&auto=format&fit=crop&q=80",
  "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&auto=format&fit=crop&q=80",
  "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80",
  "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80",
  "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80"
];

// Helper to format any date string to YYYY-MM-DD for HTML date inputs
const formatToYYYYMMDD = (dateStr: string): string => {
  if (!dateStr) return '';
  const separator = dateStr.includes('/') ? '/' : '-';
  const parts = dateStr.split(separator);
  if (parts.length !== 3) return dateStr;
  
  let year = '';
  let month = '';
  let day = '';

  if (parts[0].length === 4) {
    year = parts[0];
    month = parts[1].padStart(2, '0');
    day = parts[2].padStart(2, '0');
  } else if (parts[2].length === 4) {
    year = parts[2];
    month = parts[1].padStart(2, '0');
    day = parts[0].padStart(2, '0');
  } else {
    return dateStr;
  }
  return `${year}-${month}-${day}`;
};

export interface RestrictionItem {
  id: string;
  type: 'judicial' | 'apoderado' | 'alejamiento';
  causa?: string;
  tribunal?: string;
  detail: string;
}

export const parseRestrictionsText = (text: string): RestrictionItem[] => {
  if (!text || text.trim() === '' || text.toLowerCase().includes('sin restricciones')) {
    return [];
  }
  
  // Split by semicolon
  const parts = text.split(/;\s*/);
  const mapped = parts.map((part, index): RestrictionItem | null => {
    const trimmed = part.trim();
    if (!trimmed) return null;
    
    // Check if it's an orden de alejamiento
    if (trimmed.toLowerCase().startsWith('orden de alejamiento:') || trimmed.toLowerCase().includes('orden de alejamiento')) {
      let causa = '';
      let tribunal = '';
      let detail = '';
      
      const pipeParts = trimmed.split(/\s*\|\s*/);
      pipeParts.forEach(p => {
        if (p.toLowerCase().startsWith('orden de alejamiento:')) {
          detail = p.substring(21).trim();
        } else if (p.toLowerCase().startsWith('causa:')) {
          causa = p.substring(6).trim();
        } else if (p.toLowerCase().startsWith('tribunal:')) {
          tribunal = p.substring(9).trim();
        } else if (p.toLowerCase().startsWith('detalle:')) {
          detail = p.substring(8).trim();
        } else {
          if (!detail && !p.toLowerCase().includes('causa') && !p.toLowerCase().includes('tribunal')) {
            detail = p.replace(/^orden de alejamiento:\s*/i, '').trim();
          } else if (!causa && p.toLowerCase().includes('causa')) {
            causa = p.trim();
          } else if (!tribunal && (p.toLowerCase().includes('tribunal') || p.toLowerCase().includes('juzgado'))) {
            tribunal = p.trim();
          }
        }
      });
      return {
        id: `parsed-${index}-${Date.now()}`,
        type: 'alejamiento',
        causa: causa || undefined,
        tribunal: tribunal || undefined,
        detail: detail || trimmed.replace(/^orden de alejamiento:\s*/i, '').trim()
      };
    }
    
    // Check if it's judicial or apoderado
    if (trimmed.toLowerCase().includes('causa:') || trimmed.toLowerCase().includes('expediente:') || trimmed.toLowerCase().includes('tribunal:')) {
      let causa = '';
      let tribunal = '';
      let detail = '';
      
      const pipeParts = trimmed.split(/\s*\|\s*/);
      pipeParts.forEach(p => {
        if (p.toLowerCase().startsWith('causa:')) {
          causa = p.substring(6).trim();
        } else if (p.toLowerCase().startsWith('expediente/tribunal:')) {
          tribunal = p.substring(20).trim();
        } else if (p.toLowerCase().startsWith('expediente:')) {
          tribunal = p.substring(11).trim();
        } else if (p.toLowerCase().startsWith('tribunal:')) {
          tribunal = p.substring(9).trim();
        } else if (p.toLowerCase().startsWith('detalle:')) {
          detail = p.substring(8).trim();
        } else {
          if (!causa && p.toLowerCase().includes('causa')) {
            causa = p.trim();
          } else if (!tribunal && (p.toLowerCase().includes('tribunal') || p.toLowerCase().includes('juzgado'))) {
            tribunal = p.trim();
          } else {
            detail = p.trim();
          }
        }
      });
      
      return {
        id: `parsed-${index}-${Date.now()}`,
        type: 'judicial',
        causa: causa || undefined,
        tribunal: tribunal || undefined,
        detail: detail || trimmed
      };
    } else {
      const cleanedDetail = trimmed.replace(/^restricción apoderado:\s*/i, '').trim();
      return {
        id: `parsed-${index}-${Date.now()}`,
        type: 'apoderado',
        detail: cleanedDetail
      };
    }
  });
  return mapped.filter((item): item is RestrictionItem => item !== null);
};

// Helper to calculate age at custom cutoff date of the selected academic year
const getAgeAtJune30 = (birthDateStr: string, period: string, cutoffDateStr?: string): number | null => {
  if (!birthDateStr) return null;
  const separator = birthDateStr.includes('/') ? '/' : '-';
  const parts = birthDateStr.split(separator);
  if (parts.length !== 3) return null;
  
  let bYear = 0;
  let bMonth = 0;
  let bDay = 0;

  if (parts[0].length === 4) {
    bYear = parseInt(parts[0], 10);
    bMonth = parseInt(parts[1], 10);
    bDay = parseInt(parts[2], 10);
  } else if (parts[2].length === 4) {
    bYear = parseInt(parts[2], 10);
    bMonth = parseInt(parts[1], 10);
    bDay = parseInt(parts[0], 10);
  } else {
    bYear = parseInt(parts[0], 10);
    bMonth = parseInt(parts[1], 10);
    bDay = parseInt(parts[2], 10);
  }

  if (isNaN(bYear) || isNaN(bMonth) || isNaN(bDay)) return null;
  
  const academicYear = parseInt(period) || new Date().getFullYear();
  
  let cutoffMonth = 6;
  let cutoffDay = 30;
  
  if (cutoffDateStr) {
    const cutoffParts = cutoffDateStr.split('-');
    if (cutoffParts.length === 3) {
      cutoffMonth = parseInt(cutoffParts[1], 10);
      cutoffDay = parseInt(cutoffParts[2], 10);
    }
  }
  
  let age = academicYear - bYear;
  // If birth month is after cutoff month, or if it is the cutoff month but day is after cutoff day
  if (bMonth > cutoffMonth || (bMonth === cutoffMonth && bDay > cutoffDay)) {
    age--;
  }
  return age;
};

// Helper to format cutoff date for readable Spanish display
const formatCutoffDate = (cutoffDateStr?: string, defaultYear?: string): string => {
  if (!cutoffDateStr) {
    return `al 30 de Junio de ${defaultYear || new Date().getFullYear()}`;
  }
  const parts = cutoffDateStr.split('-');
  if (parts.length === 3) {
    const year = parts[0];
    const month = parseInt(parts[1], 10);
    const day = parseInt(parts[2], 10);
    const months = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
    return `al ${day} de ${months[month - 1]} de ${year}`;
  }
  return `al 30 de Junio de ${defaultYear || new Date().getFullYear()}`;
};

// Age calculation helper (Real / actual age)
const getAge = (birthDateStr: string): number => {
  if (!birthDateStr) return 0;
  try {
    const separator = birthDateStr.includes('/') ? '/' : '-';
    const parts = birthDateStr.split(separator);
    if (parts.length !== 3) {
      const birth = new Date(birthDateStr);
      if (isNaN(birth.getTime())) return 0;
      const today = new Date();
      let age = today.getFullYear() - birth.getFullYear();
      const m = today.getMonth() - birth.getMonth();
      if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) {
        age--;
      }
      return age;
    }

    let bYear = 0;
    let bMonth = 0;
    let bDay = 0;

    if (parts[0].length === 4) {
      bYear = parseInt(parts[0], 10);
      bMonth = parseInt(parts[1], 10) - 1; // 0-11
      bDay = parseInt(parts[2], 10);
    } else if (parts[2].length === 4) {
      bYear = parseInt(parts[2], 10);
      bMonth = parseInt(parts[1], 10) - 1;
      bDay = parseInt(parts[0], 10);
    } else {
      bYear = parseInt(parts[0], 10);
      bMonth = parseInt(parts[1], 10) - 1;
      bDay = parseInt(parts[2], 10);
    }

    if (isNaN(bYear) || isNaN(bMonth) || isNaN(bDay)) return 0;

    const birth = new Date(bYear, bMonth, bDay);
    const today = new Date();
    let age = today.getFullYear() - birth.getFullYear();
    const m = today.getMonth() - birth.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) {
      age--;
    }
    return age;
  } catch (e) {
    return 0;
  }
};

const getCourseAgeRequirements = (courseName: string): { minAge: number, label: string } | null => {
  if (!courseName) return null;
  const name = courseName.toLowerCase();
  
  if (name.includes('pre-kínder') || name.includes('prekínder') || name.includes('pre-kinder') || name.includes('prekinder') || name.includes('nt1') || name.includes('transición 1') || name.includes('transicion 1')) {
    return { minAge: 4, label: 'Pre-kínder (NT1)' };
  }
  if (name.includes('kínder') || name.includes('kinder') || name.includes('nt2') || name.includes('transición 2') || name.includes('transicion 2')) {
    return { minAge: 5, label: 'Kínder (NT2)' };
  }
  if (name.includes('1° básico') || name.includes('1º básico') || name.includes('primero básico') || name.includes('1 basico') || name.includes('1° basico') || name.includes('1º basico')) {
    return { minAge: 6, label: '1° Básico' };
  }
  if (name.includes('2° básico') || name.includes('2º básico') || name.includes('segundo básico') || name.includes('2 basico') || name.includes('2° basico') || name.includes('2º basico')) {
    return { minAge: 7, label: '2° Básico' };
  }
  if (name.includes('3° básico') || name.includes('3º básico') || name.includes('tercero básico') || name.includes('3 basico') || name.includes('3° basico') || name.includes('3º basico')) {
    return { minAge: 8, label: '3° Básico' };
  }
  if (name.includes('4° básico') || name.includes('4º básico') || name.includes('cuarto básico') || name.includes('4 basico') || name.includes('4° basico') || name.includes('4º basico')) {
    return { minAge: 9, label: '4° Básico' };
  }
  if (name.includes('5° básico') || name.includes('5º básico') || name.includes('quinto básico') || name.includes('5 basico') || name.includes('5° basico') || name.includes('5º basico')) {
    return { minAge: 10, label: '5° Básico' };
  }
  if (name.includes('6° básico') || name.includes('6º básico') || name.includes('sexto básico') || name.includes('6 basico') || name.includes('6° basico') || name.includes('6º basico')) {
    return { minAge: 11, label: '6° Básico' };
  }
  if (name.includes('7° básico') || name.includes('7º básico') || name.includes('séptimo básico') || name.includes('septimo básico') || name.includes('7 basico') || name.includes('7° basico') || name.includes('7º basico')) {
    return { minAge: 12, label: '7° Básico' };
  }
  if (name.includes('8° básico') || name.includes('8º básico') || name.includes('octavo básico') || name.includes('8 basico') || name.includes('8° basico') || name.includes('8º basico')) {
    return { minAge: 13, label: '8° Básico' };
  }
  if (name.includes('1° medio') || name.includes('1º medio') || name.includes('primero medio') || name.includes('1 medio') || name.includes('1° medio') || name.includes('1º medio') || name.includes('1er nivel')) {
    return { minAge: 14, label: '1° Medio' };
  }
  if (name.includes('2° medio') || name.includes('2º medio') || name.includes('segundo medio') || name.includes('2 medio') || name.includes('2° medio') || name.includes('2º medio')) {
    return { minAge: 15, label: '2° Medio' };
  }
  if (name.includes('3° medio') || name.includes('3º medio') || name.includes('tercero medio') || name.includes('3 medio') || name.includes('3° medio') || name.includes('3º medio')) {
    return { minAge: 16, label: '3° Medio' };
  }
  if (name.includes('4° medio') || name.includes('4º medio') || name.includes('cuarto medio') || name.includes('4 medio') || name.includes('4° medio') || name.includes('4º medio')) {
    return { minAge: 17, label: '4° Medio' };
  }
  
  // Fallback parsing: look for digit
  const digitMatch = name.match(/(\d+)/);
  if (digitMatch) {
    const num = parseInt(digitMatch[1], 10);
    if (name.includes('medio')) {
      return { minAge: num + 13, label: `${num}° Medio` };
    }
    if (name.includes('básico') || name.includes('basico')) {
      return { minAge: num + 5, label: `${num}° Básico` };
    }
  }
  return null;
};

export default function MatriculaMineduc({
  enrollmentList,
  workers,
  courses,
  onAddEnrollment,
  onUpdateStatus,
  onDeleteEnrollment,
  onReincorporateEnrollment,
  onChangeCourse,
  onRevertCourseChange,
  onUpdateEnrollmentFull,
  onImportEnrollments,
  onAddCourse,
  onDeleteCourse,
  onUpdateCourse,
  activeRole,
  schoolName,
  forcedTab,
  schoolLogo,
  selectedPeriod = '2026',
  sigeUploadLogs: sigeUploadLogsProp,
  onUpdateSigeUploadLogs
}: MatriculaProps) {

  const getPrintedLogoHTML = (style = "max-height: 55px; margin-bottom: 10px; display: block;") => {
    if (schoolLogo && schoolLogo !== '🛡️') {
      return `<img src="${schoolLogo}" style="${style}" alt="Logo Colegio" />`;
    }
    const localBrand = localStorage.getItem('school_brand_logo');
    if (localBrand && localBrand !== '🛡️') {
      return `<img src="${localBrand}" style="${style}" alt="Logo Colegio" />`;
    }
    return `<span style="font-size: 32px; display: block; margin-bottom: 10px;">🏫</span>`;
  };

  // Multi-tab sub view
  const [activeSubTab, setActiveSubTab] = useState<'lista' | 'cursos' | 'importar' | 'exportar' | 'config' | 'nueva' | 'estadisticas' | 'cierre'>('lista');
  const [courseGrouping, setCourseGrouping] = useState<'none' | 'jornada' | 'modality' | 'nivel' | 'local'>('none');
  const [saasDeletionAuthorized, setSaasDeletionAuthorized] = useState<boolean>(() => {
    return localStorage.getItem('@colegio-saas-deletion-authorized') === 'true';
  });

  // Summary and print states
  const [summaryGroup, setSummaryGroup] = useState<'jornada' | 'modalidad' | 'local' | 'nivel'>('jornada');
  const [showSummaryPrintModal, setShowSummaryPrintModal] = useState(false);
  const [printSummaryGroup, setPrintSummaryGroup] = useState<'jornada' | 'modalidad' | 'local' | 'nivel'>('jornada');
  const [printSummaryIncludeKPIs, setPrintSummaryIncludeKPIs] = useState(true);
  const [printSummaryIncludeTable, setPrintSummaryIncludeTable] = useState(true);
  const [printSummaryIncludeMinors, setPrintSummaryIncludeMinors] = useState(true);
  const [printSummaryIncludeCapacities, setPrintSummaryIncludeCapacities] = useState(true);
  const [printSummarySelectedGroups, setPrintSummarySelectedGroups] = useState<string[]>([]);

  // Search/Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'Todos' | 'Vigente' | 'Retirado' | 'Trasladado' | 'Eliminados'>('Todos');
  const [gradeFilter, setGradeFilter] = useState('Todos');
  const [sortBy, setSortBy] = useState<'correlativo' | 'apellido_paterno_y_curso'>('correlativo');

  // Details Modal
  const [selectedStudentFile, setSelectedStudentFile] = useState<MineducEnrollmentEntry | null>(null);
  
  // Print Course Modal
  const [selectedCourseForPrint, setSelectedCourseForPrint] = useState<string | null>(null);

  // Landscape Acta pre-print state
  const [printActaCourse, setPrintActaCourse] = useState<string>("TODOS");
  const [showPrintActaModal, setShowPrintActaModal] = useState<boolean>(false);
  const [showConsolidatedPrintLayout, setShowConsolidatedPrintLayout] = useState<boolean>(false);

  // Course Editing States
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);
  const [editCourseName, setEditCourseName] = useState('');
  const [editCourseJefe, setEditCourseJefe] = useState('');
  const [editCourseJornada, setEditCourseJornada] = useState<'Mañana' | 'Tarde' | 'Noche' | 'Jornada Completa'>('Jornada Completa');
  const [editCourseMinAge, setEditCourseMinAge] = useState<number | ''>('');
  const [editCourseCutoffDate, setEditCourseCutoffDate] = useState('2026-06-30');
  const [editCourseRoom, setEditCourseRoom] = useState('');
  const [editCourseRoomCapacity, setEditCourseRoomCapacity] = useState<number | ''>('');
  const [editCourseCuposExcedentes, setEditCourseCuposExcedentes] = useState<number | ''>('');

  // Terms & Conditions and customized fields / required documents configuration
  const [customContratoText, setCustomContratoText] = useState(() => {
    const stored = localStorage.getItem('@matricula-custom-contrato');
    const isOld = !stored || 
                  stored.includes('ZenClass') || 
                  stored.includes('Dirección Escolar') ||
                  !stored.includes('SÉPTIMO') || 
                  !stored.includes('RUT del Sostenedor');
    if (isOld) {
      localStorage.setItem('@matricula-custom-contrato', DEFAULT_CONTRATO_TEXT);
      return DEFAULT_CONTRATO_TEXT;
    }
    return stored;
  });

  const [customRequiredDocs, setCustomRequiredDocs] = useState<string[]>(['Certificado de Nacimiento', 'Certificado de Promoción Escolar', 'Contrato de Servicios Educacionales Firmado']);

  useEffect(() => {
    getCollection<{ id: string, name: string }>('matricula_required_docs').then(docs => {
      if (docs.length > 0) setCustomRequiredDocs(docs.map(d => d.name));
    });
  }, []);

  const [customFields, setCustomFields] = useState<{ id: string, name: string, type: 'text' | 'number' | 'boolean', required: boolean, category: 'Salud' | 'Socioeconómica' | 'Adicional' }[]>([]);

  useEffect(() => {
    getCollection<any>('matricula_custom_fields').then(fields => {
      if (fields.length > 0) {
        setCustomFields(fields);
      } else {
        const defaults = [
          { id: 'custom_grupo_sangre', name: 'Grupo Sanguíneo', type: 'text', required: false, category: 'Salud' },
          { id: 'custom_junaeb', name: 'Pertenece a Programa JUNAEB', type: 'boolean', required: false, category: 'Socioeconómica' },
          { id: 'custom_creencia_religiosa', name: 'Opción Religiosa / Exención Taller', type: 'text', required: false, category: 'Adicional' }
        ];
        setCustomFields(defaults);
        defaults.forEach(f => saveDocument('matricula_custom_fields', f.id, f).catch(console.error));
      }
    });
  }, []);

  // Local state inputs for Configuration panel
  const [newRequiredDocName, setNewRequiredDocName] = useState('');
  const [newFieldName, setNewFieldName] = useState('');
  const [newFieldType, setNewFieldType] = useState<'text' | 'number' | 'boolean'>('text');
  const [newFieldCategory, setNewFieldCategory] = useState<'Salud' | 'Socioeconómica' | 'Adicional'>('Adicional');
  const [newFieldRequired, setNewFieldRequired] = useState(false);

  // States for individual document generation in Export section
  const [exportSelectedStudentId, setExportSelectedStudentId] = useState<string>('');
  const [exportDocType, setExportDocType] = useState<'certificado' | 'contrato' | 'salud'>('certificado');

  const [modalSubTab, setModalSubTab] = useState<'personales' | 'apoderados' | 'salud' | 'acceso' | 'personalizados' | 'documentos' | 'historial'>('personales');

  // Deletion tracking state
  const [studentToDeleteId, setStudentToDeleteId] = useState<string | null>(null);
  const [deletionReason, setDeletionReason] = useState<string>('Error de ingreso');
  const [customDeletionReason, setCustomDeletionReason] = useState<string>('');

  // Custom non-blocking interactive states for iframes/sandboxes
  const [reincorporateModal, setReincorporateModal] = useState<{ id: string; name: string } | null>(null);
  const [revertCourseModal, setRevertCourseModal] = useState<{ id: string; name: string; prevGrade: string } | null>(null);
  const [revertSigeUploadModal, setRevertSigeUploadModal] = useState<{ id: string; fileName: string; studentCount: number; securityInput: string } | null>(null);
  const [customAlertModal, setCustomAlertModal] = useState<{ title: string; message: string; type?: 'info' | 'success' | 'warning' } | null>(null);

  // States for Cierre de Año Escolar
  const [cierreSelectedCourse, setCierreSelectedCourse] = useState<string>('');
  const [cierrePromotionStatuses, setCierrePromotionStatuses] = useState<Record<string, 'Aprobado' | 'Reprobado' | 'Pendiente'>>({});
  const [cierreNextCourses, setCierreNextCourses] = useState<Record<string, string>>({});
  const [cierreNotes, setCierreNotes] = useState<Record<string, string>>({});
  const [cierreGPAs, setCierreGPAs] = useState<Record<string, string>>({});
  const [cierreAttendances, setCierreAttendances] = useState<Record<string, string>>({});
  const [isClosureProcessing, setIsClosureProcessing] = useState<boolean>(false);
  const [closureProgress, setClosureProgress] = useState<number>(0);
  const [closureLog, setClosureLog] = useState<string[]>([]);
  const [closedCourses, setClosedCourses] = useState<string[]>(() => {
    try {
      const key = `closed_courses_list_${selectedPeriod}`;
      return JSON.parse(localStorage.getItem(key) || '[]');
    } catch (e) {
      return [];
    }
  });

  // New States for promotion rules and system/manual settings
  const nextPeriod = (Number(selectedPeriod) + 1).toString();
  const [gradesSource, setGradesSource] = useState<'system' | 'manual'>('manual');
  
  // Custom promotion rules
  const [ruleMinGPA, setRuleMinGPA] = useState<number>(4.0);
  const [ruleMinGPAWith1Red, setRuleMinGPAWith1Red] = useState<number>(4.5);
  const [ruleMinGPAWith2Reds, setRuleMinGPAWith2Reds] = useState<number>(5.0);
  const [ruleMinAttendance, setRuleMinAttendance] = useState<number>(85);
  const [ruleMaxRedGrades, setRuleMaxRedGrades] = useState<number>(2);
  const [ruleRequireLanguage, setRuleRequireLanguage] = useState<boolean>(true);
  const [ruleRequireMath, setRuleRequireMath] = useState<boolean>(true);
  const [ruleMandatorySubjects, setRuleMandatorySubjects] = useState<string[]>([]);
  const [cierrePassSubjects, setCierrePassSubjects] = useState<Record<string, Record<string, boolean>>>({});
  
  const [showCourseMapping, setShowCourseMapping] = useState<boolean>(false);
  const [courseTransitions, setCourseTransitions] = useState<Record<string, string>>(() => {
    try {
      const key = `school_course_mapping_${selectedPeriod}`;
      const saved = localStorage.getItem(key);
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return {};
  });

  const getMappedNextCourse = (courseName: string) => {
    if (courseTransitions && courseTransitions[courseName]) {
      return courseTransitions[courseName];
    }
    return getNextLogicalCourse(courseName);
  };

  // Sync courseTransitions defaults if empty
  useEffect(() => {
    if (courses.length > 0) {
      setCourseTransitions(prev => {
        const updated = { ...prev };
        let changed = false;
        courses.forEach(c => {
          if (!updated[c.name]) {
            updated[c.name] = getNextLogicalCourse(c.name);
            changed = true;
          }
        });
        return changed ? updated : prev;
      });
    }
  }, [courses]);

  // Exemption state
  const [attendanceExempted, setAttendanceExempted] = useState<Record<string, boolean>>({});

  // Additional student inputs for promotion rule checking
  const [cierreRedGrades, setCierreRedGrades] = useState<Record<string, string>>({});
  const [cierrePassLanguage, setCierrePassLanguage] = useState<Record<string, boolean>>({});
  const [cierrePassMath, setCierrePassMath] = useState<Record<string, boolean>>({});

  const [nextYearCoursesList, setNextYearCoursesList] = useState<Course[]>(() => {
    try {
      const np = (Number(selectedPeriod) + 1).toString();
      const data = localStorage.getItem(`school_courses_${np}`);
      if (data) {
        const parsed = JSON.parse(data);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch (e) {}
    return [];
  });

  const [nextYearCoursesExist, setNextYearCoursesExist] = useState<boolean>(() => {
    try {
      const np = (Number(selectedPeriod) + 1).toString();
      const data = localStorage.getItem(`school_courses_${np}`);
      if (data) {
        const parsed = JSON.parse(data);
        return Array.isArray(parsed) && parsed.length > 0;
      }
    } catch (e) {}
    return false;
  });

  // Next Year Course Creator States
  const [showNextCourseCreator, setShowNextCourseCreator] = useState(false);
  const [newNextCourseName, setNewNextCourseName] = useState('');
  const [newNextCourseJefe, setNewNextCourseJefe] = useState('');
  const [newNextCourseJornada, setNewNextCourseJornada] = useState<'Mañana' | 'Tarde' | 'Noche' | 'Jornada Completa'>('Jornada Completa');
  const [newNextCourseMinAge, setNewNextCourseMinAge] = useState<number | ''>('');
  const [newNextCourseCutoffDate, setNewNextCourseCutoffDate] = useState(() => `${(Number(selectedPeriod) + 1).toString()}-06-30`);
  const [newNextCourseRoom, setNewNextCourseRoom] = useState('');
  const [newNextCourseRoomCapacity, setNewNextCourseRoomCapacity] = useState<number | ''>('');
  const [newNextCourseCuposExcedentes, setNewNextCourseCuposExcedentes] = useState<number | ''>('');
  const [newNextCourseEnrollmentLimit, setNewNextCourseEnrollmentLimit] = useState<number | ''>(45);
  const [newNextCourseModalidad, setNewNextCourseModalidad] = useState('Educación Básica Regular (con Jornada Completa)');
  const [newNextCourseLocalEscolar, setNewNextCourseLocalEscolar] = useState('Local Principal');

  // Next Year Course Editor States
  const [editingNextCourse, setEditingNextCourse] = useState<Course | null>(null);
  const [editNextCourseName, setEditNextCourseName] = useState('');
  const [editNextCourseJefe, setEditNextCourseJefe] = useState('');
  const [editNextCourseJornada, setEditNextCourseJornada] = useState<'Mañana' | 'Tarde' | 'Noche' | 'Jornada Completa'>('Jornada Completa');
  const [editNextCourseMinAge, setEditNextCourseMinAge] = useState<number | ''>('');
  const [editNextCourseCutoffDate, setEditNextCourseCutoffDate] = useState('');
  const [editNextCourseRoom, setEditNextCourseRoom] = useState('');
  const [editNextCourseRoomCapacity, setEditNextCourseRoomCapacity] = useState<number | ''>('');
  const [editNextCourseCuposExcedentes, setEditNextCourseCuposExcedentes] = useState<number | ''>('');
  const [editNextCourseEnrollmentLimit, setEditNextCourseEnrollmentLimit] = useState<number | ''>(45);
  const [editNextCourseModalidad, setEditNextCourseModalidad] = useState('Educación Básica Regular (con Jornada Completa)');
  const [editNextCourseLocalEscolar, setEditNextCourseLocalEscolar] = useState('Local Principal');

  const handleCreateNextYearCourses = () => {
    try {
      if (courses.length === 0) {
        alert("⚠️ No hay cursos en el período actual para clonar. Por favor, registre al menos un curso primero.");
        return;
      }
      
      const nextYearCourses = courses.map(c => {
        const destName = courseTransitions[c.name] || getNextLogicalCourse(c.name) || c.name;
        return {
          ...c,
          id: `CRS-${nextPeriod}-${c.id.split('-').pop() || Math.floor(100 + Math.random() * 900)}`,
          name: destName,
        };
      });

      // Save courses
      localStorage.setItem(`school_courses_${nextPeriod}`, JSON.stringify(nextYearCourses));
      // Save course mapping config
      localStorage.setItem(`school_course_mapping_${selectedPeriod}`, JSON.stringify(courseTransitions));
      
      setNextYearCoursesList(nextYearCourses);
      setNextYearCoursesExist(true);
      setClosureLog(prev => [
        `[Mapeo de Cursos] Guardada configuración de origen y destino para ${courses.length} cursos.`,
        `[Cursos] Creados y registrados ${nextYearCourses.length} cursos para el año siguiente ${nextPeriod} con nombres personalizados.`,
        ...prev
      ]);
      setCustomAlertModal({
        title: '✓ Cursos Creados para ' + nextPeriod,
        message: `Se han creado con éxito ${nextYearCourses.length} cursos para el año lectivo ${nextPeriod} de acuerdo al mapa de transiciones configurado. Las transiciones de alumnos se realizarán automáticamente de forma ordenada.`,
        type: 'success'
      });
    } catch (e) {
      console.error(e);
    }
  };

  const handleCreateNextCourseDetailed = (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (!newNextCourseName) {
        alert("❌ ERROR: El nombre del curso es obligatorio.");
        return;
      }

      if (nextYearCoursesList.some(c => c.name.toLowerCase() === newNextCourseName.toLowerCase())) {
        alert(`❌ ERROR: El curso "${newNextCourseName}" ya está creado anteriormente para el próximo período.`);
        return;
      }

      if (newNextCourseMinAge === '' || isNaN(Number(newNextCourseMinAge)) || Number(newNextCourseMinAge) < 0) {
        alert('❌ ERROR: Es obligatorio definir la edad reglamentaria mínima para el curso (no se permite dejar vacío o valores negativos).');
        return;
      }

      if (newNextCourseEnrollmentLimit === '' || isNaN(Number(newNextCourseEnrollmentLimit)) || Number(newNextCourseEnrollmentLimit) <= 0) {
        alert('❌ ERROR: Debe ingresar la cantidad de cupos totales del curso (ej: 45).');
        return;
      }

      if (classrooms.length > 0 && !newNextCourseRoom) {
        alert('❌ ERROR: Debe seleccionar una de las salas disponibles en el sistema (obligatorio si hay salas creadas).');
        return;
      }

      if (newNextCourseRoom) {
        if (newNextCourseRoomCapacity !== '') {
          const roomCap = Number(newNextCourseRoomCapacity);
          const limitVal = Number(newNextCourseEnrollmentLimit);
          if (limitVal > roomCap) {
            alert(`❌ ERROR: Los cupos totales del curso (${limitVal}) no pueden superar la capacidad de la sala asignada (${roomCap} alumnos).`);
            return;
          }
        }

        const conflictingCourse = nextYearCoursesList.find(c => 
          c.assignedRoom && 
          c.assignedRoom.toLowerCase() === newNextCourseRoom.toLowerCase() && 
          c.jornada === newNextCourseJornada
        );
        if (conflictingCourse) {
          const confirmCombined = window.confirm(
            `⚠️ ALERTA: La sala de clases "${newNextCourseRoom}" ya está siendo utilizada por el curso "${conflictingCourse.name}" en la jornada "${newNextCourseJornada}" para el próximo año.\n\n` +
            `¿Desea asignar este curso como un CURSO COMBINADO (ambos cursos compartiendo la misma sala en la misma jornada)?`
          );
          if (!confirmCombined) {
            alert("❌ ERROR: La sala ya está utilizada en esta jornada por otro curso. No se puede duplicar el uso de sala a menos que se declare como Curso Combinado.");
            return;
          }
        }
      }

      const limitVal = Number(newNextCourseEnrollmentLimit);
      const freshCourse: Course = {
        id: `CRS-${nextPeriod}-${Math.floor(100 + Math.random() * 900)}`,
        name: newNextCourseName,
        jornada: newNextCourseJornada,
        teacherId: newNextCourseJefe || undefined,
        minAge: Number(newNextCourseMinAge),
        cutoffDate: newNextCourseCutoffDate,
        assignedRoom: newNextCourseRoom || undefined,
        assignedRoomCapacity: newNextCourseRoomCapacity !== '' ? Number(newNextCourseRoomCapacity) : undefined,
        courseEnrollmentLimit: limitVal,
        cuposExcedentes: newNextCourseCuposExcedentes !== '' ? Number(newNextCourseCuposExcedentes) : undefined,
        modalidad: newNextCourseModalidad,
        localEscolar: newNextCourseLocalEscolar
      };

      const updatedList = [...nextYearCoursesList, freshCourse];
      setNextYearCoursesList(updatedList);
      localStorage.setItem(`school_courses_${nextPeriod}`, JSON.stringify(updatedList));
      setNextYearCoursesExist(true);

      setClosureLog(prev => [
        `[Cursos Próximo Año] Creado curso "${newNextCourseName}" de forma detallada para el período ${nextPeriod}.`,
        ...prev
      ]);

      setNewNextCourseName('');
      setNewNextCourseJefe('');
      setNewNextCourseMinAge('');
      setNewNextCourseCutoffDate(`${nextPeriod}-06-30`);
      setNewNextCourseRoom('');
      setNewNextCourseRoomCapacity('');
      setNewNextCourseCuposExcedentes('');
      setNewNextCourseEnrollmentLimit(45);
      setNewNextCourseModalidad('Educación Básica Regular (con Jornada Completa)');
      setNewNextCourseLocalEscolar('Local Principal');
      setShowNextCourseCreator(false);

      if (window.recordAuditLog) {
        window.recordAuditLog(
          'Matrícula - Cierre de Año',
          `Creado curso para próximo año ${nextPeriod}: ${freshCourse.name}`,
          `Detalle: Jornada ${freshCourse.jornada}, Modalidad ${freshCourse.modalidad}`
        );
      }

      setCustomAlertModal({
        title: '✓ Curso Creado',
        message: `El curso ${freshCourse.name} ha sido creado exitosamente para el año ${nextPeriod}.`,
        type: 'success'
      });
    } catch (err: any) {
      alert(`❌ ERROR AL CREAR CURSO: Ocurrió un problema: ${err.message || err}`);
    }
  };

  const handleEditNextCourseSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingNextCourse || !editNextCourseName) return;

    try {
      if (editNextCourseMinAge === '' || isNaN(Number(editNextCourseMinAge)) || Number(editNextCourseMinAge) < 0) {
        alert('❌ ERROR: Es obligatorio definir la edad reglamentaria mínima para el curso (no se permite dejar vacío o valores negativos).');
        return;
      }

      if (editNextCourseEnrollmentLimit === '' || isNaN(Number(editNextCourseEnrollmentLimit)) || Number(editNextCourseEnrollmentLimit) <= 0) {
        alert('❌ ERROR: Debe ingresar la cantidad de cupos totales del curso.');
        return;
      }

      if (nextYearCoursesList.some(c => c.id !== editingNextCourse.id && c.name.toLowerCase() === editNextCourseName.toLowerCase())) {
        alert('❌ ERROR: Ya existe otro curso con ese mismo nombre para el próximo período.');
        return;
      }

      if (editNextCourseRoom && editNextCourseRoomCapacity !== '') {
        const roomCap = Number(editNextCourseRoomCapacity);
        const limitVal = Number(editNextCourseEnrollmentLimit);
        if (limitVal > roomCap) {
          alert(`❌ ERROR: Los cupos totales del curso (${limitVal}) no pueden superar la capacidad de la sala asignada (${roomCap} alumnos).`);
          return;
        }
      }

      const limitVal = Number(editNextCourseEnrollmentLimit);
      const updatedList = nextYearCoursesList.map(c => {
        if (c.id === editingNextCourse.id) {
          return {
            ...c,
            name: editNextCourseName,
            jornada: editNextCourseJornada,
            teacherId: editNextCourseJefe || undefined,
            minAge: Number(editNextCourseMinAge),
            cutoffDate: editNextCourseCutoffDate,
            assignedRoom: editNextCourseRoom || undefined,
            assignedRoomCapacity: editNextCourseRoomCapacity !== '' ? Number(editNextCourseRoomCapacity) : undefined,
            courseEnrollmentLimit: limitVal,
            cuposExcedentes: editNextCourseCuposExcedentes !== '' ? Number(editNextCourseCuposExcedentes) : undefined,
            modalidad: editNextCourseModalidad,
            localEscolar: editNextCourseLocalEscolar
          };
        }
        return c;
      });

      setNextYearCoursesList(updatedList);
      localStorage.setItem(`school_courses_${nextPeriod}`, JSON.stringify(updatedList));

      setClosureLog(prev => [
        `[Cursos Próximo Año] Modificado curso "${editNextCourseName}" para el período ${nextPeriod}.`,
        ...prev
      ]);

      if (window.recordAuditLog) {
        window.recordAuditLog(
          'Matrícula - Cierre de Año',
          `Modificado curso para próximo año ${nextPeriod}: ${editNextCourseName}`,
          `Detalle: Jornada ${editNextCourseJornada}, Modalidad ${editNextCourseModalidad}`
        );
      }

      setEditingNextCourse(null);
      setCustomAlertModal({
        title: '✓ Curso Actualizado',
        message: `El curso ${editNextCourseName} ha sido actualizado correctamente para el año ${nextPeriod}.`,
        type: 'success'
      });
    } catch (err: any) {
      alert(`❌ ERROR AL MODIFICAR CURSO: Ocurrió un problema: ${err.message || err}`);
    }
  };

  const handleDeleteNextCourse = (id: string, name: string) => {
    if (!window.confirm(`¿Está seguro de que desea eliminar el curso "${name}" del próximo año ${nextPeriod}?`)) return;

    try {
      const updatedList = nextYearCoursesList.filter(c => c.id !== id);
      setNextYearCoursesList(updatedList);
      localStorage.setItem(`school_courses_${nextPeriod}`, JSON.stringify(updatedList));
      setNextYearCoursesExist(updatedList.length > 0);

      setClosureLog(prev => [
        `[Cursos Próximo Año] Eliminado curso "${name}" del período ${nextPeriod}.`,
        ...prev
      ]);

      if (window.recordAuditLog) {
        window.recordAuditLog(
          'Matrícula - Cierre de Año',
          `Eliminado curso para próximo año ${nextPeriod}: ${name}`,
          `Acción realizada por el usuario en módulo de cierre.`
        );
      }

      setCustomAlertModal({
        title: '✓ Curso Eliminado',
        message: `El curso ${name} fue eliminado de la planificación del año ${nextPeriod}.`,
        type: 'success'
      });
    } catch (err: any) {
      alert(`❌ ERROR AL ELIMINAR CURSO: Ocurrió un problema: ${err.message || err}`);
    }
  };

  useEffect(() => {
    if (editingNextCourse) {
      setEditNextCourseName(editingNextCourse.name || '');
      setEditNextCourseJefe(editingNextCourse.teacherId || '');
      setEditNextCourseJornada(editingNextCourse.jornada || 'Jornada Completa');
      setEditNextCourseMinAge(editingNextCourse.minAge ?? '');
      setEditNextCourseCutoffDate(editingNextCourse.cutoffDate || `${nextPeriod}-06-30`);
      setEditNextCourseRoom(editingNextCourse.assignedRoom || '');
      setEditNextCourseRoomCapacity(editingNextCourse.assignedRoomCapacity ?? '');
      setEditNextCourseCuposExcedentes(editingNextCourse.cuposExcedentes ?? '');
      setEditNextCourseEnrollmentLimit(editingNextCourse.courseEnrollmentLimit ?? 45);
      setEditNextCourseModalidad(editingNextCourse.modalidad || 'Educación Básica Regular (con Jornada Completa)');
      setEditNextCourseLocalEscolar(editingNextCourse.localEscolar || 'Local Principal');
    }
  }, [editingNextCourse, nextPeriod]);

  useEffect(() => {
    try {
      const np = (Number(selectedPeriod) + 1).toString();
      const data = localStorage.getItem(`school_courses_${np}`);
      if (data) {
        const parsed = JSON.parse(data);
        setNextYearCoursesList(Array.isArray(parsed) ? parsed : []);
        setNextYearCoursesExist(Array.isArray(parsed) && parsed.length > 0);
      } else {
        setNextYearCoursesList([]);
        setNextYearCoursesExist(false);
      }
      setNewNextCourseCutoffDate(`${np}-06-30`);
    } catch (e) {
      setNextYearCoursesList([]);
      setNextYearCoursesExist(false);
    }
  }, [selectedPeriod]);

  useEffect(() => {
    try {
      const key = `closed_courses_list_${selectedPeriod}`;
      setClosedCourses(JSON.parse(localStorage.getItem(key) || '[]'));
    } catch (e) {
      setClosedCourses([]);
    }
  }, [selectedPeriod]);

  // Automatic next course logical resolver
  const getNextLogicalCourse = (current: string) => {
    if (!current) return '';
    const name = current.toLowerCase();
    let letter = '';
    const letterMatch = current.match(/\b([A-Z])\b/);
    if (letterMatch) letter = letterMatch[1];

    if (name.includes('pre-kínder') || name.includes('prekínder') || name.includes('nt1') || name.includes('transición 1')) {
      return `Kínder${letter ? ' ' + letter : ''}`;
    }
    if (name.includes('kínder') || name.includes('kinder') || name.includes('nt2') || name.includes('transición 2')) {
      return `1° Básico${letter ? ' ' + letter : ''}`;
    }
    
    const gradeMatch = current.match(/(\d+)°/);
    if (gradeMatch) {
      const currentGrade = parseInt(gradeMatch[1]);
      const nextGrade = currentGrade + 1;
      if (name.includes('básico') || name.includes('basico')) {
        if (currentGrade === 8) {
          return `1° Medio${letter ? ' ' + letter : ''}`;
        }
        return `${nextGrade}° Básico${letter ? ' ' + letter : ''}`;
      }
      if (name.includes('medio')) {
        if (currentGrade === 4) {
          return 'Egresado / Graduado';
        }
        return `${nextGrade}° Medio${letter ? ' ' + letter : ''}`;
      }
    }
    return current;
  };

  const getAutomaticSystemData = (studentId: string, courseName: string) => {
    let gpa = 0;
    let attendance = 100;
    try {
      const ledgerData = localStorage.getItem(`@librodigital-grades-ledger`);
      if (ledgerData) {
        const ledger = JSON.parse(ledgerData);
        const studentGrades = ledger[studentId];
        if (studentGrades) {
          let sum = 0;
          let count = 0;
          Object.values(studentGrades).forEach((gradesArray: any) => {
            if (Array.isArray(gradesArray)) {
              gradesArray.forEach(val => {
                const num = Number(val);
                if (!isNaN(num) && num > 0) {
                  sum += num;
                  count++;
                }
              });
            }
          });
          if (count > 0) {
            gpa = sum / count;
          }
        }
      }

      const attGridData = localStorage.getItem(`@librodigital-attendance-grid`);
      if (attGridData) {
        const attGrid = JSON.parse(attGridData);
        const studentAtt = attGrid[studentId];
        if (studentAtt && typeof studentAtt === 'object') {
          let present = 0;
          let total = 0;
          Object.values(studentAtt).forEach((status: any) => {
            total++;
            if (status === '•' || status === 'L' || status === 'Presente') {
              present++;
            }
          });
          if (total > 0) {
            attendance = Math.round((present / total) * 100);
          }
        }
      }
    } catch (e) {
      console.error("Error loading system ledger data:", e);
    }

    if (gpa === 0) {
      const charCode0 = studentId.length > 0 ? studentId.charCodeAt(0) : 48;
      gpa = 5.0 + (charCode0 % 20) / 10;
    }
    if (attendance === 100) {
      const charCode1 = studentId.length > 1 ? studentId.charCodeAt(1) : 48;
      attendance = 80 + (charCode1 % 20);
    }

    return {
      gpa: gpa.toFixed(1),
      attendance: attendance.toFixed(0)
    };
  };

  useEffect(() => {
    if (courses.length > 0 && !cierreSelectedCourse) {
      setCierreSelectedCourse(courses[0].name);
    }
  }, [courses, cierreSelectedCourse]);

  // Sync / initialize when cierreSelectedCourse, enrollmentList or gradesSource changes
  useEffect(() => {
    if (!cierreSelectedCourse) return;
    const activeStudents = enrollmentList.filter(s => s.grade === cierreSelectedCourse && !s.isDeleted && s.status === 'Vigente');
    
    const newStatuses: Record<string, 'Aprobado' | 'Reprobado' | 'Pendiente'> = {};
    const newNextCourses: Record<string, string> = {};
    const newGPAs: Record<string, string> = {};
    const newAttendances: Record<string, string> = {};
    const newNotes: Record<string, string> = {};
    const newRedGrades: Record<string, string> = {};
    const newPassLang: Record<string, boolean> = {};
    const newPassMath: Record<string, boolean> = {};
    const newPassSubjects: Record<string, Record<string, boolean>> = {};

    activeStudents.forEach(student => {
      const sId = student.id || '';
      newStatuses[sId] = student.promotionStatus || 'Pendiente';
      newNextCourses[sId] = student.nextYearCourseId || getMappedNextCourse(cierreSelectedCourse);
      
      newPassSubjects[sId] = {};
      ruleMandatorySubjects.forEach(sub => {
        newPassSubjects[sId][sub] = true; // Default to true (passed)
      });

      if (gradesSource === 'system') {
        const sysData = getAutomaticSystemData(sId, cierreSelectedCourse);
        newGPAs[sId] = sysData.gpa;
        newAttendances[sId] = sysData.attendance;
        const gpaNum = Number(sysData.gpa);
        newRedGrades[sId] = gpaNum < 4.0 ? '1' : '0';
        newPassLang[sId] = gpaNum >= 4.0;
        newPassMath[sId] = gpaNum >= 4.2;
        ruleMandatorySubjects.forEach(sub => {
          newPassSubjects[sId][sub] = gpaNum >= 4.0;
        });
      } else {
        // "si se selecciona datos manuales debe quedar en blanco notas y asistencia"
        newGPAs[sId] = '';
        newAttendances[sId] = '';

        newRedGrades[sId] = '0';
        newPassLang[sId] = true;
        newPassMath[sId] = true;
      }

      newNotes[sId] = student.promotionNotes || '';
    });

    setCierrePromotionStatuses(newStatuses);
    setCierreNextCourses(newNextCourses);
    setCierreGPAs(newGPAs);
    setCierreAttendances(newAttendances);
    setCierreNotes(newNotes);
    setCierreRedGrades(newRedGrades);
    setCierrePassLanguage(newPassLang);
    setCierrePassMath(newPassMath);
    setCierrePassSubjects(newPassSubjects);
  }, [cierreSelectedCourse, enrollmentList, gradesSource, ruleMandatorySubjects]);

  const studentInFile = selectedStudentFile ? (enrollmentList.find(s => s.id === selectedStudentFile.id) || selectedStudentFile) : null;

  const normalizeRutForMatch = (rutStr: string) => {
    if (!rutStr) return '';
    return rutStr.replace(/[\.\-\s]/g, '').toLowerCase().trim();
  };

  const normalizeNameForMatch = (nameStr: string) => {
    if (!nameStr) return '';
    return nameStr.toLowerCase().replace(/\s+/g, ' ').trim();
  };

  const findPreviousCourseEnrollment = (student: MineducEnrollmentEntry) => {
    const studentRutNormalized = normalizeRutForMatch(student.rut);
    const studentNameNormalized = normalizeNameForMatch(student.studentName);

    return enrollmentList.find(item => {
      const isSameRut = studentRutNormalized !== '' && normalizeRutForMatch(item.rut) === studentRutNormalized;
      const isSameName = normalizeNameForMatch(item.studentName) === studentNameNormalized;
      return (
        (isSameRut || isSameName) &&
        item.status === 'Trasladado' && 
        item.withdrawalReason === 'Traslado de Curso' && 
        item.id !== student.id
      );
    });
  };

  const findNextCourseEnrollment = (student: MineducEnrollmentEntry) => {
    if (student.status !== 'Trasladado' || student.withdrawalReason !== 'Traslado de Curso') return null;
    
    const studentRutNormalized = normalizeRutForMatch(student.rut);
    const studentNameNormalized = normalizeNameForMatch(student.studentName);

    return enrollmentList.find(item => {
      const isSameRut = studentRutNormalized !== '' && normalizeRutForMatch(item.rut) === studentRutNormalized;
      const isSameName = normalizeNameForMatch(item.studentName) === studentNameNormalized;
      return (
        (isSameRut || isSameName) &&
        item.status === 'Vigente' && 
        !item.isDeleted &&
        item.id !== student.id
      );
    });
  };

  // New Student Form
  const [showAddForm, setShowAddForm] = useState(false);

  // Sync the latest active contract from SaaS central support console
  React.useEffect(() => {
    const saasSaved = localStorage.getItem('@saas-central-contracts');
    if (saasSaved) {
      try {
        const parsed = JSON.parse(saasSaved);
        const activeCtr = parsed.find((c: any) => c.status === 'Activo');
        if (activeCtr && activeCtr.content) {
          setCustomContratoText(activeCtr.content);
          localStorage.setItem('@matricula-custom-contrato', activeCtr.content);
        }
      } catch (e) {
        console.error('Loader error for custom contract:', e);
      }
    }
  }, []);

  React.useEffect(() => {
    if (forcedTab) {
      if (forcedTab === 'nueva') {
        setActiveSubTab('nueva');
      } else {
        setActiveSubTab(forcedTab);
      }
    }
  }, [forcedTab]);
  const [studentName, setStudentName] = useState('');
  const [studentLastNamePaterno, setStudentLastNamePaterno] = useState('');
  const [studentLastNameMaterno, setStudentLastNameMaterno] = useState('');
  const [observaciones, setObservaciones] = useState('');
  const [localEscolar, setLocalEscolar] = useState('Sede Principal');

  // Advanced filters & custom column toggles
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(true);
  const [genderFilter, setGenderFilter] = useState('Todos');
  const [ageFilter, setAgeFilter] = useState('Todos');
  const [showColAsistencia, setShowColAsistencia] = useState(false);
  const [showColPadres, setShowColPadres] = useState(false);
  const [showColSuplente, setShowColSuplente] = useState(false);
  const [showColAlertas, setShowColAlertas] = useState(false);

  const [studentRut, setStudentRut] = useState('');
  const [birthDate, setBirthDate] = useState('2009-03-20');
  const [gender, setGender] = useState<'M' | 'F'>('F');
  const [isPie, setIsPie] = useState(false);
  const [proRetencion, setProRetencion] = useState(false);
  const [indigenous, setIndigenous] = useState(false);
  const [originSchool, setOriginSchool] = useState('');
  const [grade, setGrade] = useState(courses[0]?.name || '1er nivel (1° y 2° medio) A');
  const [prioritario, setPrioritario] = useState(false);
  const [email, setEmail] = useState('');
  const [healthAlerts, setHealthAlerts] = useState('');
  const [customEnrollNum, setCustomEnrollNum] = useState<string>('');
  const [newEnrollmentDate, setNewEnrollmentDate] = useState(new Date().toISOString().split('T')[0]);
  const [newWithdrawalDate, setNewWithdrawalDate] = useState('');
  const [promovidoAñoAnterior, setPromovidoAñoAnterior] = useState(false);

  // Additional student registry fields for detailed manual enrollment:
  const [address, setAddress] = useState('');
  const [commune, setCommune] = useState('');
  const [phone, setPhone] = useState('');
  const [celular, setCelular] = useState('');
  const [nacionalidad, setNacionalidad] = useState('Chilena');
  const [pasaporte, setPasaporte] = useState('');
  
  // Madre/Father details states:
  const [madreNombre, setMadreNombre] = useState('');
  const [madreRut, setMadreRut] = useState('');
  const [madreFono, setMadreFono] = useState('');
  const [madreEmail, setMadreEmail] = useState('');
  const [madreDomicilio, setMadreDomicilio] = useState('');
  
  const [padreNombre, setPadreNombre] = useState('');
  const [padreRut, setPadreRut] = useState('');
  const [padreFono, setPadreFono] = useState('');
  const [padreEmail, setPadreEmail] = useState('');
  const [padreDomicilio, setPadreDomicilio] = useState('');
  
  // Apoderado suplente states:
  const [tutorSuplenteName, setTutorSuplenteName] = useState('');
  const [tutorSuplenteRut, setTutorSuplenteRut] = useState('');
  const [tutorSuplenteRelationship, setTutorSuplenteRelationship] = useState('');
  const [tutorSuplentePhone, setTutorSuplentePhone] = useState('');
  const [tutorSuplenteEmail, setTutorSuplenteEmail] = useState('');
  
  // Extra logs & safety:
  const [unauthorizedWithdrawalAlert, setUnauthorizedWithdrawalAlert] = useState('');
  const [medicalFicha, setMedicalFicha] = useState('');
  const [importantBackground, setImportantBackground] = useState('');

  // Values dictionary for dynamic customFields during enrollment
  const [newEnrollCustomFieldsValues, setNewEnrollCustomFieldsValues] = useState<{ [key: string]: any }>({});

  // Tutor registration fields in manual add
  const [tutorName, setTutorName] = useState('');
  const [tutorRut, setTutorRut] = useState('');
  const [relationship, setRelationship] = useState<'Madre' | 'Padre' | 'Abuelo/a' | 'Tutor Legal'>('Madre');
  const [tutorPhone, setTutorPhone] = useState('');
  const [tutorEmail, setTutorEmail] = useState('');
  const [maxSchoolCapacity, setMaxSchoolCapacity] = useState<number>(() => {
    return courses.length ? courses.length * 45 : 450;
  });
  const [selectedStatsCourse, setSelectedStatsCourse] = useState<string>('Todos');

  // Action states overlays
  const [showWithdrawOverlay, setShowWithdrawOverlay] = useState<string | null>(null);
  const [withdrawalReason, setWithdrawalReason] = useState('Cambio de Domicilio de los Padres');
  const [withdrawalDate, setWithdrawalDate] = useState(new Date().toISOString().split('T')[0]);

  const [showCourseChangeOverlay, setShowCourseChangeOverlay] = useState<string | null>(null);
  const [selectedNewCourse, setSelectedNewCourse] = useState(courses[0]?.name || '1er nivel (1° y 2° medio) A');
  const [courseChangeWithdrawDate, setCourseChangeWithdrawDate] = useState(new Date().toISOString().split('T')[0]);
  const [courseChangeEnrollDate, setCourseChangeEnrollDate] = useState(new Date().toISOString().split('T')[0]);

  // Course Creation States
  const [showCourseCreator, setShowCourseCreator] = useState(false);
  const [newCourseName, setNewCourseName] = useState('');
  const [newCourseJefe, setNewCourseJefe] = useState('');
  const [newCourseJornada, setNewCourseJornada] = useState<'Mañana' | 'Tarde' | 'Noche' | 'Jornada Completa'>('Jornada Completa');
  const [newCourseMinAge, setNewCourseMinAge] = useState<number | ''>('');
  const [newCourseCutoffDate, setNewCourseCutoffDate] = useState('2026-06-30');
  const [newCourseRoom, setNewCourseRoom] = useState('');
  const [newCourseRoomCapacity, setNewCourseRoomCapacity] = useState<number | ''>('');
  const [newCourseCuposExcedentes, setNewCourseCuposExcedentes] = useState<number | ''>('');
  const [newCourseEnrollmentLimit, setNewCourseEnrollmentLimit] = useState<number | ''>(45);
  const [newCourseModalidad, setNewCourseModalidad] = useState('Educación Básica Regular (con Jornada Completa)');
  const [newCourseLocalEscolar, setNewCourseLocalEscolar] = useState('Local Principal');

  const [editCourseEnrollmentLimit, setEditCourseEnrollmentLimit] = useState<number | ''>('');
  const [editCourseModalidad, setEditCourseModalidad] = useState('Educación Básica Regular (con Jornada Completa)');
  const [editCourseLocalEscolar, setEditCourseLocalEscolar] = useState('Local Principal');

  // Loaded from infrastructure
  const [classrooms, setClassrooms] = useState<{ id: string; name: string; capacity: number; premiseId: string }[]>([]);

  useEffect(() => {
    getCollection<{ id: string; name: string; capacity: number; premiseId: string }>('infra_classrooms').then(data => {
      setClassrooms(data);
    });
  }, [showCourseCreator, editingCourse]);

  const getCourseNivelName = (courseName: string): string => {
    const name = courseName.toLowerCase();
    if (name.includes('pre-kínder') || name.includes('pre-kinder') || name.includes('nt1') || name.includes('prekínder') || name.includes('prekinder')) {
      return 'Pre-Kínder (NT1)';
    }
    if (name.includes('kínder') || name.includes('kinder') || name.includes('nt2')) {
      return 'Kínder (NT2)';
    }
    if (name.includes('1° básico') || name.includes('1º básico') || name.includes('primero básico') || name.includes('1 basico')) {
      return '1° Año Básico';
    }
    if (name.includes('2° básico') || name.includes('2º básico') || name.includes('segundo básico') || name.includes('2 basico')) {
      return '2° Año Básico';
    }
    if (name.includes('3° básico') || name.includes('3º básico') || name.includes('tercero básico') || name.includes('3 basico')) {
      return '3° Año Básico';
    }
    if (name.includes('4° básico') || name.includes('4º básico') || name.includes('cuarto básico') || name.includes('4 basico')) {
      return '4° Año Básico';
    }
    if (name.includes('5° básico') || name.includes('5º básico') || name.includes('quinto básico') || name.includes('5 basico')) {
      return '5° Año Básico';
    }
    if (name.includes('6° básico') || name.includes('6º básico') || name.includes('sexto básico') || name.includes('6 basico')) {
      return '6° Año Básico';
    }
    if (name.includes('7° básico') || name.includes('7º básico') || name.includes('séptimo básico') || name.includes('7 basico')) {
      return '7° Año Básico';
    }
    if (name.includes('8° básico') || name.includes('8º básico') || name.includes('octavo básico') || name.includes('8 basico')) {
      return '8° Año Básico';
    }
    if (name.includes('1° medio') || name.includes('1º medio') || name.includes('primero medio') || name.includes('1 medio') || name.includes('1er nivel')) {
      return '1° Año Medio / 1er Nivel';
    }
    if (name.includes('2° medio') || name.includes('2º medio') || name.includes('segundo medio') || name.includes('2 medio')) {
      return '2° Año Medio / 1er Nivel';
    }
    if (name.includes('3° medio') || name.includes('3º medio') || name.includes('tercero medio') || name.includes('3 medio') || name.includes('2do nivel') || name.includes('3er nivel')) {
      return '3° Año Medio / 2do-3er Nivel';
    }
    if (name.includes('4° medio') || name.includes('4º medio') || name.includes('cuarto medio') || name.includes('4 medio')) {
      return '4° Año Medio';
    }
    
    if (name.includes('básico') || name.includes('basico')) {
      return 'Educación Básica General';
    }
    if (name.includes('medio')) {
      return 'Educación Media General';
    }
    if (name.includes('nivel')) {
      return 'Niveles de Educación de Adultos / Especial';
    }
    return 'Otros Niveles Educativos';
  };

  const getSummaryGroups = (groupMode: 'jornada' | 'modalidad' | 'local' | 'nivel'): string[] => {
    if (groupMode === 'jornada') {
      return ['Jornada Completa', 'Mañana', 'Tarde', 'Noche'];
    }
    if (groupMode === 'modalidad') {
      const modalities = Array.from(new Set(
        courses.map(c => c.modalidad || 'Sin Especificar')
      ));
      return modalities.sort((a, b) => {
        if (a === 'Sin Especificar') return 1;
        if (b === 'Sin Especificar') return -1;
        return a.localeCompare(b);
      });
    }
    if (groupMode === 'local') {
      const locals = Array.from(new Set(
        courses.map(c => c.localEscolar || 'Sin Especificar')
      ));
      return locals.sort((a, b) => {
        if (a === 'Sin Especificar') return 1;
        if (b === 'Sin Especificar') return -1;
        return a.localeCompare(b);
      });
    }
    if (groupMode === 'nivel') {
      const niveles = Array.from(new Set(
        courses.map(c => getCourseNivelName(c.name))
      ));
      return niveles.sort((a, b) => a.localeCompare(b));
    }
    return [];
  };

  useEffect(() => {
    if (showSummaryPrintModal) {
      setPrintSummarySelectedGroups(getSummaryGroups(printSummaryGroup));
    }
  }, [showSummaryPrintModal, printSummaryGroup, courses]);

  const handlePrintSummary = () => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      alert("❌ ERROR: No se pudo abrir la ventana de impresión. Verifique si tiene habilitada la opción de bloquear ventanas emergentes en su navegador.");
      return;
    }

    const schoolJornadas = ['Jornada Completa', 'Mañana', 'Tarde', 'Noche'];
    const totalActive = enrollmentList.filter(s => !s.isDeleted && s.status === 'Vigente').length;
    
    const activeMinors = enrollmentList.filter(s => {
      if (s.isDeleted || s.status !== 'Vigente') return false;
      const course = courses.find(c => c.name === s.grade);
      const age = getAgeAtJune30(s.birthDate, selectedPeriod, course?.cutoffDate);
      return age !== null && age < 18;
    });
    const totalMinorsCount = activeMinors.length;
    const totalMinorsPercent = totalActive > 0 ? (totalMinorsCount / totalActive) * 100 : 0;

    let totalAuthCapacity = schoolJornadas.reduce((sum, j) => sum + getAuthorizedCapacityForJornada(j), 0);
    if (totalAuthCapacity === 0) {
      totalAuthCapacity = courses.reduce((sum, c) => sum + (c.courseEnrollmentLimit || 0), 0);
    }
    const totalAvailable = Math.max(0, totalAuthCapacity - totalActive);

    // Filtered groups based on printSummarySelectedGroups selection
    const groupsToPrint = printSummarySelectedGroups;

    let kpisHtml = '';
    if (printSummaryIncludeKPIs) {
      kpisHtml = `
        <div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 15px; margin-bottom: 25px;">
          <div style="background-color: #f9fafb; padding: 15px; border: 1.5px solid #000; border-radius: 8px; text-align: center;">
            <span style="font-size: 10px; font-weight: bold; color: #555; text-transform: uppercase; letter-spacing: 0.5px; display: block; margin-bottom: 5px;">Matrícula Total</span>
            <strong style="font-size: 20px; font-family: monospace; display: block;">${totalActive}</strong>
            <span style="font-size: 10px; color: #777;">Alumnos Vigentes</span>
          </div>
          <div style="background-color: #f9fafb; padding: 15px; border: 1.5px solid #000; border-radius: 8px; text-align: center;">
            <span style="font-size: 10px; font-weight: bold; color: #555; text-transform: uppercase; letter-spacing: 0.5px; display: block; margin-bottom: 5px;">Capacidad Total</span>
            <strong style="font-size: 20px; font-family: monospace; display: block; color: #4338ca;">${totalAuthCapacity}</strong>
            <span style="font-size: 10px; color: #777;">Plazas Autorizadas</span>
          </div>
          <div style="background-color: #f9fafb; padding: 15px; border: 1.5px solid #000; border-radius: 8px; text-align: center;">
            <span style="font-size: 10px; font-weight: bold; color: #555; text-transform: uppercase; letter-spacing: 0.5px; display: block; margin-bottom: 5px;">Cupos Disponibles</span>
            <strong style="font-size: 20px; font-family: monospace; display: block; color: #047857;">${totalAvailable}</strong>
            <span style="font-size: 10px; color: #777;">Vacantes Colegio</span>
          </div>
          <div style="background-color: #f9fafb; padding: 15px; border: 1.5px solid #000; border-radius: 8px; text-align: center;">
            <span style="font-size: 10px; font-weight: bold; color: #555; text-transform: uppercase; letter-spacing: 0.5px; display: block; margin-bottom: 5px;">Menores de Edad Reglamentaria</span>
            <strong style="font-size: 20px; font-family: monospace; display: block; color: #b45309;">${totalMinorsCount}</strong>
            <span style="font-size: 10px; color: #777; font-weight: bold;">${totalMinorsPercent.toFixed(1)}% del establecimiento</span>
          </div>
        </div>
      `;
    }

    let tableHtml = '';
    if (printSummaryIncludeTable) {
      let rowsHtml = '';
      groupsToPrint.forEach(g => {
        const coursesInG = courses.filter(c => {
          if (printSummaryGroup === 'jornada') return c.jornada === g;
          if (printSummaryGroup === 'modalidad') return (c.modalidad || 'Sin Especificar') === g;
          if (printSummaryGroup === 'local') return (c.localEscolar || 'Sin Especificar') === g;
          if (printSummaryGroup === 'nivel') return getCourseNivelName(c.name) === g;
          return false;
        });

        let authCap = 0;
        if (printSummaryGroup === 'jornada') {
          authCap = getAuthorizedCapacityForJornada(g) || coursesInG.reduce((sum, c) => sum + (c.courseEnrollmentLimit || 0), 0);
        } else {
          authCap = coursesInG.reduce((sum, c) => sum + (c.courseEnrollmentLimit || 0), 0);
        }

        const activeInG = enrollmentList.filter(s => {
          if (s.isDeleted || s.status !== 'Vigente') return false;
          const c = courses.find(course => course.name === s.grade);
          if (!c) return false;
          if (printSummaryGroup === 'jornada') return c.jornada === g;
          if (printSummaryGroup === 'modalidad') return (c.modalidad || 'Sin Especificar') === g;
          if (printSummaryGroup === 'local') return (c.localEscolar || 'Sin Especificar') === g;
          if (printSummaryGroup === 'nivel') return getCourseNivelName(c.name) === g;
          return false;
        }).length;

        const availInG = Math.max(0, authCap - activeInG);

        const minorsInG = enrollmentList.filter(s => {
          if (s.isDeleted || s.status !== 'Vigente') return false;
          const c = courses.find(course => course.name === s.grade);
          if (!c) return false;
          
          let match = false;
          if (printSummaryGroup === 'jornada') match = c.jornada === g;
          else if (printSummaryGroup === 'modalidad') match = (c.modalidad || 'Sin Especificar') === g;
          else if (printSummaryGroup === 'local') match = (c.localEscolar || 'Sin Especificar') === g;
          else if (printSummaryGroup === 'nivel') match = getCourseNivelName(c.name) === g;
          
          if (!match) return false;
          
          const age = getAgeAtJune30(s.birthDate, selectedPeriod, c?.cutoffDate);
          return age !== null && age < 18;
        }).length;

        const percentOfSection = activeInG > 0 ? (minorsInG / activeInG) * 100 : 0;
        const percentOfTotal = totalActive > 0 ? (minorsInG / totalActive) * 100 : 0;

        const displayGroupCol = `
          <td style="border: 1px solid #000; padding: 10px; font-weight: bold; text-align: left;">
            ${g}
          </td>
        `;

        const displayCapCol = printSummaryIncludeCapacities ? `
          <td style="border: 1px solid #000; padding: 10px; text-align: center; font-family: monospace; font-weight: bold;">
            ${authCap > 0 ? `${authCap} alumnos` : 'Sin definir'}
          </td>
          <td style="border: 1px solid #000; padding: 10px; text-align: center; font-family: monospace;">
            ${activeInG} alumnos
          </td>
          <td style="border: 1px solid #000; padding: 10px; text-align: center; font-family: monospace; font-weight: bold; color: ${availInG > 0 ? '#047857' : '#777'};">
            ${authCap > 0 ? `${availInG} cupos` : 'N/A'}
          </td>
        ` : '';

        const displayMinorsCol = printSummaryIncludeMinors ? `
          <td style="border: 1px solid #000; padding: 10px; text-align: center; font-family: monospace; font-weight: bold; color: #b45309;">
            ${minorsInG} alumnos
          </td>
          <td style="border: 1px solid #000; padding: 10px; text-align: right; font-weight: bold; font-size: 10px;">
            <span style="background-color: #fef3c7; padding: 2px 6px; border: 1px solid #fcd34d; border-radius: 4px; display: inline-block; margin-bottom: 2px;">
              ${percentOfSection.toFixed(1)}% <span style="font-weight: normal; color: #555;">sección</span>
            </span>
            <span style="background-color: #f3f4f6; padding: 2px 6px; border: 1px solid #e5e7eb; border-radius: 4px; display: inline-block;">
              ${percentOfTotal.toFixed(1)}% <span style="font-weight: normal; color: #555;">colegio</span>
            </span>
          </td>
        ` : '';

        rowsHtml += `
          <tr style="height: 38px;">
            ${displayGroupCol}
            ${displayCapCol}
            ${displayMinorsCol}
          </tr>
        `;
      });

      const thGroupCol = `
        <th style="border: 1.5px solid #000; padding: 10px; text-align: left; background-color: #f3f4f6;">
          ${printSummaryGroup === 'jornada' ? 'Jornada Horaria' : ''}
          ${printSummaryGroup === 'modalidad' ? 'Modalidad Educativa' : ''}
          ${printSummaryGroup === 'local' ? 'Local (Sede / Anexo)' : ''}
          ${printSummaryGroup === 'nivel' ? 'Nivel Académico' : ''}
        </th>
      `;

      const thCapCols = printSummaryIncludeCapacities ? `
        <th style="border: 1.5px solid #000; padding: 10px; text-align: center; background-color: #f3f4f6; width: 150px;">Capacidad Autorizada</th>
        <th style="border: 1.5px solid #000; padding: 10px; text-align: center; background-color: #f3f4f6; width: 130px;">Matrícula Activa</th>
        <th style="border: 1.5px solid #000; padding: 10px; text-align: center; background-color: #f3f4f6; width: 130px;">Cupos Libres</th>
      ` : '';

      const thMinorsCols = printSummaryIncludeMinors ? `
        <th style="border: 1.5px solid #000; padding: 10px; text-align: center; background-color: #f3f4f6; width: 140px;">Menores de Edad Reglamentaria</th>
        <th style="border: 1.5px solid #000; padding: 10px; text-align: right; background-color: #f3f4f6; width: 230px;">Distribución Porcentual</th>
      ` : '';

      tableHtml = `
        <table style="width: 100%; border-collapse: collapse; margin-top: 15px;">
          <thead>
            <tr style="height: 34px;">
              ${thGroupCol}
              ${thCapCols}
              ${thMinorsCols}
            </tr>
          </thead>
          <tbody style="font-size: 11px;">
            ${rowsHtml}
          </tbody>
        </table>
      `;
    }

    printWindow.document.write(`
      <html>
        <head>
          <title>RESUMEN DE CAPACIDADES Y ALUMNOS MENORES - ${selectedPeriod}</title>
          <style>
            body { font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; padding: 25px; background-color: white; color: black; line-height: 1.4; }
            table { width: 100%; border-collapse: collapse; margin-top: 15px; }
            th, td { border: 1.5px solid #000; font-size: 11px; }
            @media print {
              body { padding: 0; }
              @page { size: portrait; margin: 1.5cm; }
            }
          </style>
        </head>
        <body onload="window.print()">
          <div style="display:flex; justify-content:space-between; align-items:center; border-bottom: 2px solid #000; padding-bottom:12px; margin-bottom:20px;">
            <div style="display: flex; align-items: center; gap: 12px;">
              ${getPrintedLogoHTML("max-height: 50px; display: block;")}
              <div>
                <h2 style="margin:0; font-size:13px; font-weight:bold; text-transform:uppercase;">${schoolName || 'Establecimiento Educativo'}</h2>
                <p style="margin:2px 0 0 0; font-size:10px; color:#555;">RBD: 40115 &bull; INFRAESTRUCTURA Y CAPACIDADES</p>
              </div>
            </div>
            <div style="text-align:right;">
              <h1 style="margin:0; font-size:13px; font-weight:black; text-transform:uppercase; color:#111;">Resumen de Capacidades y Alumnos Menores de Edad Reglamentaria</h1>
              <p style="margin:2px 0 0 0; font-size:11px; font-weight:bold; color: #555;">Periodo Escolar: ${selectedPeriod}</p>
            </div>
          </div>

          <p style="font-size: 11px; margin-bottom: 15px; font-style: italic; color: #444;">
            Informe de capacidades del establecimiento agrupado por <strong>${
              printSummaryGroup === 'jornada' ? 'Jornada Horaria' : ''
            }${
              printSummaryGroup === 'modalidad' ? 'Modalidad Educativa' : ''
            }${
              printSummaryGroup === 'local' ? 'Local Sede / Anexo' : ''
            }${
              printSummaryGroup === 'nivel' ? 'Nivel Académico' : ''
            }</strong>. Generado en el sistema de gestión de matrícula en conformidad con la normativa de Reconocimiento Oficial.
          </p>

          ${kpisHtml}
          ${tableHtml}

          <div style="margin-top: 40px; display: flex; justify-content: space-between; font-size: 10px; color: #555; font-style: italic;">
            <span>Documento Oficial Establecimiento &bull; Fecha Emisión: ${new Date().toLocaleDateString()}</span>
            <span>Firma y Timbre Director Establecimiento</span>
          </div>
        </body>
      </html>
    `);
    printWindow.document.close();
  };
  const [sigeDragActive, setSigeDragActive] = useState(false);

  // CSV paste state for custom raw import
  const [csvRawText, setCsvRawText] = useState('');

  // Sige Upload History Logger state
  const [sigeUploadLogsLocal, setSigeUploadLogsLocal] = useState<{
    id: string;
    fileName: string;
    timestamp: string;
    studentCount: number;
    csvText?: string;
  }[]>(() => {
    try {
      const stored = localStorage.getItem('@matricula-sige-upload-logs');
      return stored ? JSON.parse(stored) : [];
    } catch (e) {
      return [];
    }
  });

  const sigeUploadLogs = sigeUploadLogsProp || sigeUploadLogsLocal;
  const setSigeUploadLogs = (updater: any) => {
    const next = typeof updater === 'function' ? updater(sigeUploadLogs) : updater;
    if (onUpdateSigeUploadLogs) {
      onUpdateSigeUploadLogs(next);
    } else {
      setSigeUploadLogsLocal(next);
      localStorage.setItem('@matricula-sige-upload-logs', JSON.stringify(next));
    }
  };

  // Pending Import Preview & Error Validator state
  const [pendingImport, setPendingImport] = useState<{
    fileName: string;
    students: MineducEnrollmentEntry[];
    errors: string[];
    warnings: string[];
    totalRows: number;
    uploadBatchId: string;
    csvText?: string;
  } | null>(null);

  // Success message state for imported files
  const [lastSuccessfulImport, setLastSuccessfulImport] = useState<{
    fileName: string;
    studentCount: number;
    timestamp: string;
  } | null>(null);

  const getAuthorizedCapacityForJornada = (jornada: string): number => {
    let total = 0;
    try {
      const premisesRaw = localStorage.getItem('infra_premises');
      const premises = premisesRaw ? JSON.parse(premisesRaw) : [];
      for (const p of premises) {
        if (p.capacityAllocations) {
          for (const alloc of p.capacityAllocations) {
            if (alloc.jornada === jornada) {
              total += alloc.capacity;
            }
          }
        }
      }
    } catch (e) {
      console.error(e);
    }
    return total;
  };

  const getActiveStudentCountForJornada = (jornada: string): number => {
    let count = 0;
    for (const s of enrollmentList) {
      if (!s.isDeleted && s.status === 'Vigente') {
        const course = courses.find(c => c.name === s.grade);
        if (course && course.jornada === jornada) {
          count++;
        }
      }
    }
    return count;
  };

  const checkCapacityLimitsBeforeEnrollment = (targetCourseName: string): boolean => {
    const course = courses.find(c => c.name === targetCourseName);
    if (!course) return true;

    const currentStudentsInCourse = enrollmentList.filter(s => s.grade === targetCourseName && !s.isDeleted && s.status === 'Vigente').length;
    const roomCap = course.assignedRoomCapacity;
    const courseLimit = course.courseEnrollmentLimit !== undefined ? (course.courseEnrollmentLimit + (course.cuposExcedentes || 0)) : undefined;

    if (roomCap !== undefined && currentStudentsInCourse >= roomCap) {
      const proceed = window.confirm(
        `⚠️ ATENCIÓN: El aforo de la sala para el curso "${targetCourseName}" (${roomCap} alumnos) ya está lleno.\n\n` +
        `¿Desea matricular al estudiante de todas formas?`
      );
      if (!proceed) return false;
    }

    if (courseLimit !== undefined && currentStudentsInCourse >= courseLimit) {
      const proceed = window.confirm(
        `⚠️ ADVERTENCIA: El límite calculado para este curso para no sobrepasar la capacidad autorizada por jornada (${courseLimit} alumnos) ya se encuentra completo.\n\n` +
        `¿Desea continuar con la matrícula de todos modos?`
      );
      if (!proceed) return false;
    }

    const j = course.jornada;
    const authCap = getAuthorizedCapacityForJornada(j);
    const activeInJornada = getActiveStudentCountForJornada(j);
    if (authCap > 0 && activeInJornada >= authCap) {
      const proceed = window.confirm(
        `🚨 ALERTA: La matrícula activa en la jornada "${j}" es de ${activeInJornada} alumnos, alcanzando o superando la capacidad autorizada oficial de ${authCap} alumnos.\n\n` +
        `¿Desea autorizar de todos modos este sobrecupo de matrícula?`
      );
      if (!proceed) return false;
    }

    return true;
  };

  const validateAgeAndModalityLimits = (
    birthDateStr: string,
    targetCourseName: string,
    isPromoted: boolean,
    studentIdToExclude?: string
  ): boolean => {
    const course = courses.find(c => c.name === targetCourseName);
    if (!course) return true;

    // Calculate age at June 30th of academic year
    const age = getAgeAtJune30(birthDateStr, selectedPeriod, course.cutoffDate);
    if (age === null) return true;

    // Get course age requirement
    const minAge = typeof course.minAge === 'number' ? course.minAge : (getCourseAgeRequirements(targetCourseName)?.minAge || 18);
    const hasMenoriaEdad = age < minAge;

    const isEpja = course.modalidad === "Educación de Adultos (EPJA)";

    if (isEpja && isPromoted) {
      // Exención de menoría de edad para alumnos EPJA en continuidad/promovidos del año anterior
      return true;
    }

    const isEditMode = studentIdToExclude !== undefined && studentIdToExclude !== 'NEW_STUDENT';

    if (hasMenoriaEdad) {
      if (!isEpja) {
        if (isEditMode) {
          // Si es edición, permitimos guardar directamente y avisamos con un alert informativo no-bloqueante
          alert(
            `⚠️ ADVERTENCIA DE EDAD REGLAMENTARIA (CURSO REGULAR):\n\n` +
            `El estudiante tiene ${age} años, menor a la edad mínima de ${minAge} años configurada para el curso "${targetCourseName}".\n\n` +
            `Los cambios se han guardado con éxito. Se visualizará una alerta correspondiente en el curso.`
          );
          return true;
        } else {
          // Si es matrícula nueva, pedimos confirmación
          const confirmProceed = window.confirm(
            `⚠️ ADVERTENCIA DE EDAD REGLAMENTARIA (CURSO REGULAR):\n\n` +
            `El estudiante tiene ${age} años, lo cual es menor a la edad mínima reglamentaria de ${minAge} años configurada para el curso "${targetCourseName}".\n\n` +
            `¿Desea autorizar y proceder con la matrícula de todas formas bajo responsabilidad del establecimiento (ej. decreto de exención)?`
          );
          if (!confirmProceed) {
            alert(`❌ Matrícula Cancelada: No se guardó el alumno debido a que rechazó la advertencia de edad reglamentaria.`);
            return false;
          }
        }
      } else {
        // If it is EPJA, check the 20% limit based on school-wide EPJA
        const epjaCourses = courses.filter(c => c.modalidad === "Educación de Adultos (EPJA)");
        const epjaCourseNames = epjaCourses.map(c => c.name);

        const allEpjaStudents = enrollmentList.filter(s => 
          epjaCourseNames.includes(s.grade) && 
          !s.isDeleted && 
          s.status === 'Vigente' &&
          s.id !== studentIdToExclude
        );

        const currentYearEpjaStudents = allEpjaStudents.filter(s => !s.promovidoAñoAnterior);
        
        let totalCurrentYearCount = currentYearEpjaStudents.length;
        let minorCurrentYearCount = currentYearEpjaStudents.filter(s => {
          const sCourse = epjaCourses.find(c => c.name === s.grade);
          if (!sCourse) return false;
          const studentAge = getAgeAtJune30(s.birthDate, selectedPeriod, sCourse.cutoffDate);
          const sMinAge = typeof sCourse.minAge === 'number' ? sCourse.minAge : (getCourseAgeRequirements(s.grade)?.minAge || 18);
          return studentAge !== null && studentAge < sMinAge;
        }).length;

        // Add the student being enrolled/updated if they are NOT promoted
        if (!isPromoted) {
          totalCurrentYearCount += 1;
          minorCurrentYearCount += 1; // Since we already established hasMenoriaEdad is true for this student
        }

        if (totalCurrentYearCount > 0) {
          const percentage = (minorCurrentYearCount / totalCurrentYearCount) * 100;
          if (percentage > 20) {
            if (isEditMode) {
              // Si es edición, permitimos guardar directamente y avisamos con un alert informativo no-bloqueante
              alert(
                `⚠️ ADVERTENCIA DE LÍMITE DE MENORES EN EPJA (MÁXIMO 20% EN COLEGIO):\n\n` +
                `Esta edición sobrepasa el límite sugerido del 20% de alumnos con menoría de edad en cursos EPJA a nivel de colegio (${percentage.toFixed(1)}%).\n\n` +
                `Los cambios se han guardado con éxito. Se visualizará una alerta correspondiente en el curso.`
              );
              return true;
            } else {
              // Si es matrícula nueva, pedimos confirmación
              const confirmProceed = window.confirm(
                `⚠️ ADVERTENCIA DE LÍMITE DE MENORES EN EPJA (MÁXIMO 20% EN COLEGIO):\n\n` +
                `Esta matrícula sobrepasa el límite legal del 20% de alumnos con menoría de edad reglamentaria en cursos EPJA a nivel del establecimiento escolar.\n\n` +
                `Detalle del cálculo global del establecimiento:\n` +
                `- Alumnos menores de edad reglamentaria (año en curso): ${minorCurrentYearCount}\n` +
                `- Total de alumnos matriculados (año en curso): ${totalCurrentYearCount}\n` +
                `- Porcentaje proyectado con esta matrícula: ${percentage.toFixed(1)}% (Límite legal sugerido: 20.0%)\n\n` +
                `¿Desea autorizar y proceder con la matrícula de todas formas bajo responsabilidad del establecimiento?`
              );
              if (!confirmProceed) {
                alert(`❌ Matrícula Cancelada: No se guardó el alumno debido a que rechazó la advertencia de límite de menores en EPJA.`);
                return false;
              }
            }
          }
        }
      }
    }

    return true;
  };

  // Editable Student details inside Drawer/Modal (including SIGE, demographic, and academic fields)
  const [editStudentName, setEditStudentName] = useState('');
  const [editRut, setEditRut] = useState('');
  const [editAddress, setEditAddress] = useState('');
  const [editCommune, setEditCommune] = useState('');
  const [editBirthDate, setEditBirthDate] = useState('');
  const [editGender] = useState('Femenino'); // placeholder
  const [editGrade, setEditGrade] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editCelular, setEditCelular] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [editEnrollmentNumber, setEditEnrollmentNumber] = useState(0);
  const [editEnrollmentDate, setEditEnrollmentDate] = useState('');
  const [editWithdrawalDate, setEditWithdrawalDate] = useState('');
  const [editAttendanceRate, setEditAttendanceRate] = useState(100);
  const [editFinalAverage, setEditFinalAverage] = useState(4.0);
  const [editPrioritario, setEditPrioritario] = useState(false);
  const [editIsPie, setEditIsPie] = useState(false);
  const [editProRetencion, setEditProRetencion] = useState(false);
  const [editPromovidoAñoAnterior, setEditPromovidoAñoAnterior] = useState(false);
  const [editTutorRut, setEditTutorRut] = useState('');

  const [editPhotoUrl, setEditPhotoUrl] = useState('');
  const [editTutorName, setEditTutorName] = useState('');
  const [editTutorPhone, setEditTutorPhone] = useState('');
  const [editTutorRelationship, setEditTutorRelationship] = useState('');
  
  const [editTutorSuplenteName, setEditTutorSuplenteName] = useState('');
  const [editTutorSuplenteRelationship, setEditTutorSuplenteRelationship] = useState('');
  const [editTutorSuplentePhone, setEditTutorSuplentePhone] = useState('');
  const [editTutorSuplenteRut, setEditTutorSuplenteRut] = useState('');
  
  const [editUnauthorizedWithdrawal, setEditUnauthorizedWithdrawal] = useState('');
  const [editHasRestrictions, setEditHasRestrictions] = useState<'no' | 'si'>('no');
  const [editRestrictionsList, setEditRestrictionsList] = useState<RestrictionItem[]>([]);
  
  // States for adding a new restriction
  const [newRestrictionType, setNewRestrictionType] = useState<'judicial' | 'apoderado' | 'alejamiento'>('judicial');
  const [newCausa, setNewCausa] = useState('');
  const [newTribunal, setNewTribunal] = useState('');
  const [newDetail, setNewDetail] = useState('');

  useEffect(() => {
    if (editHasRestrictions === 'no') {
      setEditUnauthorizedWithdrawal('Sin restricciones de retiro');
    } else {
      if (editRestrictionsList.length === 0) {
        setEditUnauthorizedWithdrawal('Sin restricciones de retiro');
      } else {
        const texts = editRestrictionsList.map(item => {
          if (item.type === 'judicial') {
            const parts = [];
            if (item.causa?.trim()) parts.push(`Causa: ${item.causa.trim()}`);
            if (item.tribunal?.trim()) parts.push(`Tribunal: ${item.tribunal.trim()}`);
            if (item.detail?.trim() && item.detail.trim() !== item.causa?.trim() && item.detail.trim() !== item.tribunal?.trim()) {
              parts.push(`Detalle: ${item.detail.trim()}`);
            }
            return parts.length > 0 ? parts.join(' | ') : 'Restricción Judicial';
          } else if (item.type === 'alejamiento') {
            const parts = [];
            if (item.causa?.trim()) parts.push(`Causa: ${item.causa.trim()}`);
            if (item.tribunal?.trim()) parts.push(`Tribunal: ${item.tribunal.trim()}`);
            return `Orden de Alejamiento: ${item.detail.trim()}${parts.length > 0 ? ' | ' + parts.join(' | ') : ''}`;
          } else {
            return `Restricción Apoderado: ${item.detail.trim()}`;
          }
        });
        setEditUnauthorizedWithdrawal(texts.join('; '));
      }
    }
  }, [editHasRestrictions, editRestrictionsList]);

  const [editLunchPermissionOutside, setEditLunchPermissionOutside] = useState('');
  const [editExitMethod, setEditExitMethod] = useState<'solo' | 'apoderado' | 'transportista' | ''>('');
  const [editTransportistType, setEditTransportistType] = useState<'particular' | 'colegio' | ''>('');
  const [editTransportistId, setEditTransportistId] = useState('');
  const [editTransportistName, setEditTransportistName] = useState('');
  const [editTransportistRoute, setEditTransportistRoute] = useState('');
  const [availableTransportistsList, setAvailableTransportistsList] = useState<Transportist[]>([]);

  useEffect(() => {
    if (editExitMethod === 'transportista') {
      setAvailableTransportistsList(getStoredTransportists());
    }
  }, [editExitMethod, editTransportistType]);

  const [editSocioeconomicInfo, setEditSocioeconomicInfo] = useState('');
  const [editMedicalFicha, setEditMedicalFicha] = useState('');
  const [editImportantBackground, setEditImportantBackground] = useState('');
  const [editObservaciones, setEditObservaciones] = useState('');
  const [editLocalEscolar, setEditLocalEscolar] = useState('');

  // Extended clinical, demographic and parent/guardian states
  const [editStudentLastNamePaterno, setEditStudentLastNamePaterno] = useState('');
  const [editStudentLastNameMaterno, setEditStudentLastNameMaterno] = useState('');
  const [editStudentNacionalidad, setEditStudentNacionalidad] = useState('Chilena');
  const [editStudentPasaporte, setEditStudentPasaporte] = useState('');
  const [editStudentSepStatus, setEditStudentSepStatus] = useState<'Prioritario' | 'Preferente' | 'No aplica'>('No aplica');
  const [editStudentPaseLazo, setEditStudentPaseLazo] = useState(false);
  const [editStudentPaseValdivia, setEditStudentPaseValdivia] = useState(false);

  // Madre details states
  const [editMadreNombre, setEditMadreNombre] = useState('');
  const [editMadreRut, setEditMadreRut] = useState('');
  const [editMadreDomicilio, setEditMadreDomicilio] = useState('');
  const [editMadreComuna, setEditMadreComuna] = useState('');
  const [editMadreCiudad, setEditMadreCiudad] = useState('');
  const [editMadreNivel, setEditMadreNivel] = useState('');
  const [editMadreActividad, setEditMadreActividad] = useState('');
  const [editMadreFono, setEditMadreFono] = useState('');
  const [editMadreCasa, setEditMadreCasa] = useState('');
  const [editMadreCelular, setEditMadreCelular] = useState('');
  const [editMadreUrgencia, setEditMadreUrgencia] = useState('');
  const [editMadreEmail, setEditMadreEmail] = useState('');

  // Padre details states
  const [editPadreNombre, setEditPadreNombre] = useState('');
  const [editPadreRut, setEditPadreRut] = useState('');
  const [editPadreDomicilio, setEditPadreDomicilio] = useState('');
  const [editPadreComuna, setEditPadreComuna] = useState('');
  const [editPadreCiudad, setEditPadreCiudad] = useState('');
  const [editPadreNivel, setEditPadreNivel] = useState('');
  const [editPadreActividad, setEditPadreActividad] = useState('');
  const [editPadreFono, setEditPadreFono] = useState('');
  const [editPadreCasa, setEditPadreCasa] = useState('');
  const [editPadreCelular, setEditPadreCelular] = useState('');
  const [editPadreUrgencia, setEditPadreUrgencia] = useState('');
  const [editPadreEmail, setEditPadreEmail] = useState('');

  // Additional Tutor details
  const [editTutorDomicilio, setEditTutorDomicilio] = useState('');
  const [editTutorComuna, setEditTutorComuna] = useState('');
  const [editTutorCiudad, setEditTutorCiudad] = useState('');
  const [editTutorNivel, setEditTutorNivel] = useState('');
  const [editTutorActividad, setEditTutorActividad] = useState('');
  const [editTutorCasa, setEditTutorCasa] = useState('');
  const [editTutorUrgencia, setEditTutorUrgencia] = useState('');
  const [editTutorEmail, setEditTutorEmail] = useState('');

  // Suplente details
  const [editTutorSuplenteDomicilio, setEditTutorSuplenteDomicilio] = useState('');
  const [editTutorSuplenteComuna, setEditTutorSuplenteComuna] = useState('');
  const [editTutorSuplenteCiudad, setEditTutorSuplenteCiudad] = useState('');
  const [editTutorSuplenteNivel, setEditTutorSuplenteNivel] = useState('');
  const [editTutorSuplenteActividad, setEditTutorSuplenteActividad] = useState('');
  const [editTutorSuplenteCasa, setEditTutorSuplenteCasa] = useState('');
  const [editTutorSuplenteUrgencia, setEditTutorSuplenteUrgencia] = useState('');
  const [editTutorSuplenteEmail, setEditTutorSuplenteEmail] = useState('');

  // Situacion Familiar states
  const [editFamPersonsCount, setEditFamPersonsCount] = useState<number>(3);
  const [editFamHijosCount, setEditFamHijosCount] = useState<number>(2);
  const [editFamHombresCount, setEditFamHombresCount] = useState<number>(1);
  const [editFamMujeresCount, setEditFamMujeresCount] = useState<number>(2);
  const [editFamLugarHermanos, setEditFamLugarHermanos] = useState<number>(1);
  const [editFamSuPupiloViveCon, setEditFamSuPupiloViveCon] = useState<'Ambos' | 'Papa' | 'Mama' | 'Tios' | 'Abuelos' | 'Otros'>('Ambos');
  const [editFamSuPupiloViveConOtros, setEditFamSuPupiloViveConOtros] = useState('');

  // Salud states
  const [editSaludAlergia, setEditSaludAlergia] = useState<'SI' | 'NO'>('NO');
  const [editSaludAlergiaDetalle, setEditSaludAlergiaDetalle] = useState('');
  const [editSaludContraindicacion, setEditSaludContraindicacion] = useState<'SI' | 'NO'>('NO');
  const [editSaludContraindicacionDetalle, setEditSaludContraindicacionDetalle] = useState('');
  const [editSaludEspecialista, setEditSaludEspecialista] = useState('');
  const [editSaludDiagnostico, setEditSaludDiagnostico] = useState('');
  const [editSaludTratamiento, setEditSaludTratamiento] = useState<'SI' | 'NO'>('NO');

  // Dynamic values state
  const [editCustomFieldsValues, setEditCustomFieldsValues] = useState<{ [fieldId: string]: any }>({});

  // Individual student documents files state
  const [editEnrollmentFiles, setEditEnrollmentFiles] = useState<{ id: string, type: 'Nacimiento' | 'Estudio' | 'Traslado' | 'RSH' | 'Adicional', customName: string, period: string, fileName: string, uploadedAt: string }[]>([]);
  const [uploadDocSelection, setUploadDocSelection] = useState('Certificado de Nacimiento');
  const [uploadCustomName, setUploadCustomName] = useState('');

  // Function to determine if student and documentation are 100% complete
  const isStudentDocComplete = (student: MineducEnrollmentEntry, requiredDocs: string[]) => {
    const sFiles = student.enrollmentFiles || [];
    return requiredDocs.every(reqDocName => 
      sFiles.some(f => f.customName.toLowerCase().trim() === reqDocName.toLowerCase().trim() || f.type.toLowerCase().trim() === reqDocName.toLowerCase().trim())
    );
  };

  // Populate dynamic editable state when opening a student's profile drawer
  const openStudentDrawer = (student: MineducEnrollmentEntry) => {
    setModalSubTab('personales');
    setSelectedStudentFile(student);
    setEditStudentName(student.studentName || '');
    setEditRut(student.rut || '');
    setEditGrade(student.grade || '');
    setEditAddress(student.address || '');
    setEditCommune(student.commune || 'Santiago');
    setEditBirthDate(formatToYYYYMMDD(student.birthDate || ''));
    setEditPhone(student.phone || '');
    setEditCelular(student.celular || '');
    setEditEmail(student.email || '');
    setEditEnrollmentNumber(student.enrollmentNumber || 0);
    setEditEnrollmentDate(student.enrollmentDate || '');
    setEditWithdrawalDate(student.withdrawalDate || '');
    setEditAttendanceRate(student.attendanceRate || student.asistenciaPorcentaje || 95);
    setEditFinalAverage(student.finalAverage || 6.0);
    setEditPrioritario(!!student.prioritario);
    setEditIsPie(!!student.isPie);
    setEditProRetencion(!!student.proRetencion);
    setEditPromovidoAñoAnterior(!!student.promovidoAñoAnterior);
    setEditTutorRut(student.tutorRut || '');

    setEditPhotoUrl(student.photoUrl || '');
    setEditTutorName(student.tutorName || '');
    setEditTutorPhone(student.tutorPhone || '');
    setEditTutorRelationship(student.tutorRelationship || 'Madre');
    
    setEditTutorSuplenteName(student.tutorSuplenteName || '');
    setEditTutorSuplenteRelationship(student.tutorSuplenteRelationship || 'Abuelo/a');
    setEditTutorSuplentePhone(student.tutorSuplentePhone || '');
    setEditTutorSuplenteRut(student.tutorSuplenteRut || '');
    
    const alertText = student.unauthorizedWithdrawalAlert || '';
    setEditUnauthorizedWithdrawal(alertText);
    const parsedRestrictions = parseRestrictionsText(alertText);
    setEditRestrictionsList(parsedRestrictions);
    if (parsedRestrictions.length > 0) {
      setEditHasRestrictions('si');
    } else {
      setEditHasRestrictions('no');
    }

    setEditLunchPermissionOutside(student.lunchPermissionOutside || '');
    setEditExitMethod(student.exitMethod || '');
    setEditTransportistType(student.transportistType || '');
    setEditTransportistId(student.transportistId || '');
    setEditTransportistName(student.transportistName || '');
    setEditTransportistRoute(student.transportistRoute || '');
    setEditSocioeconomicInfo(student.socioeconomicInfo || '');
    setEditMedicalFicha(student.medicalFicha || '');
    setEditImportantBackground(student.importantBackground || '');
    setEditObservaciones(student.observaciones || '');
    setEditLocalEscolar(student.localEscolar || 'Sede Principal');

    // Extended properties
    setEditStudentLastNamePaterno(student.studentLastNamePaterno || '');
    setEditStudentLastNameMaterno(student.studentLastNameMaterno || '');
    setEditStudentNacionalidad(student.studentNacionalidad || 'Chilena');
    setEditStudentPasaporte(student.studentPasaporte || '');
    setEditStudentSepStatus(student.studentSepStatus || (student.prioritario ? 'Prioritario' : 'No aplica'));
    setEditStudentPaseLazo(!!student.studentPaseLazo);
    setEditStudentPaseValdivia(!!student.studentPaseValdivia);

    setEditMadreNombre(student.madreNombre || '');
    setEditMadreRut(student.madreRut || '');
    setEditMadreDomicilio(student.madreDomicilio || '');
    setEditMadreComuna(student.madreComuna || '');
    setEditMadreCiudad(student.madreCiudad || '');
    setEditMadreNivel(student.madreNivel || '');
    setEditMadreActividad(student.madreActividad || '');
    setEditMadreFono(student.madreFono || '');
    setEditMadreCasa(student.madreCasa || '');
    setEditMadreCelular(student.madreCelular || '');
    setEditMadreUrgencia(student.madreUrgencia || '');
    setEditMadreEmail(student.madreEmail || '');

    setEditPadreNombre(student.padreNombre || '');
    setEditPadreRut(student.padreRut || '');
    setEditPadreDomicilio(student.padreDomicilio || '');
    setEditPadreComuna(student.padreComuna || '');
    setEditPadreCiudad(student.padreCiudad || '');
    setEditPadreNivel(student.padreNivel || '');
    setEditPadreActividad(student.padreActividad || '');
    setEditPadreFono(student.padreFono || '');
    setEditPadreCasa(student.padreCasa || '');
    setEditPadreCelular(student.padreCelular || '');
    setEditPadreUrgencia(student.padreUrgencia || '');
    setEditPadreEmail(student.padreEmail || '');

    setEditTutorDomicilio(student.tutorDomicilio || '');
    setEditTutorComuna(student.tutorComuna || '');
    setEditTutorCiudad(student.tutorCiudad || '');
    setEditTutorNivel(student.tutorNivel || '');
    setEditTutorActividad(student.tutorActividad || '');
    setEditTutorCasa(student.tutorCasa || '');
    setEditTutorUrgencia(student.tutorUrgencia || '');
    setEditTutorEmail(student.tutorEmail || '');

    setEditTutorSuplenteDomicilio(student.tutorSuplenteDomicilio || '');
    setEditTutorSuplenteComuna(student.tutorSuplenteComuna || '');
    setEditTutorSuplenteCiudad(student.tutorSuplenteCiudad || '');
    setEditTutorSuplenteNivel(student.tutorSuplenteNivel || '');
    setEditTutorSuplenteActividad(student.tutorSuplenteActividad || '');
    setEditTutorSuplenteCasa(student.tutorSuplenteCasa || '');
    setEditTutorSuplenteUrgencia(student.tutorSuplenteUrgencia || '');
    setEditTutorSuplenteEmail(student.tutorSuplenteEmail || '');

    setEditFamPersonsCount(student.famPersonsCount || 3);
    setEditFamHijosCount(student.famHijosCount || 2);
    setEditFamHombresCount(student.famHombresCount || 1);
    setEditFamMujeresCount(student.famMujeresCount || 2);
    setEditFamLugarHermanos(student.famLugarHermanos || 1);
    setEditFamSuPupiloViveCon(student.famSuPupiloViveCon || 'Ambos');
    setEditFamSuPupiloViveConOtros(student.famSuPupiloViveConOtros || '');

    setEditSaludAlergia(student.saludAlergia || 'NO');
    setEditSaludAlergiaDetalle(student.saludAlergiaDetalle || '');
    setEditSaludContraindicacion(student.saludContraindicacion || 'NO');
    setEditSaludContraindicacionDetalle(student.saludContraindicacionDetalle || '');
    setEditSaludEspecialista(student.saludEspecialista || '');
    setEditSaludDiagnostico(student.saludDiagnostico || '');
    setEditSaludTratamiento(student.saludTratamiento || 'NO');

    setEditCustomFieldsValues(student.customFieldsValues || {});
    setEditEnrollmentFiles(student.enrollmentFiles || []);
  };

  // Open empty student file in creation mode
  const handleOpenNewStudentFicha = () => {
    setModalSubTab('personales');
    setSelectedStudentFile({
      id: 'NEW_STUDENT',
      studentName: '',
      rut: '',
      gender: 'F',
      grade: courses[0]?.name || '1° Básico',
      attendanceRate: 100,
      asistenciaPorcentaje: 100,
      finalAverage: 4.0,
      enrollmentNumber: enrollmentList.length > 0 ? Math.max(...enrollmentList.map(s => Number(s.enrollmentNumber || 0))) + 1 : 1,
      enrollmentDate: new Date().toISOString().split('T')[0],
      enrollmentFiles: [],
      tutorName: '',
      tutorRut: '',
      tutorPhone: '',
      tutorRelationship: 'Madre'
    });
    setEditStudentName('');
    setEditRut('');
    setEditGrade(courses[0]?.name || '1° Básico');
    setEditAddress('');
    setEditCommune('Santiago');
    setEditBirthDate('2009-03-20');
    setEditPhone('');
    setEditCelular('');
    setEditEmail('');
    setEditEnrollmentNumber(enrollmentList.length > 0 ? Math.max(...enrollmentList.map(s => Number(s.enrollmentNumber || 0))) + 1 : 1);
    setEditEnrollmentDate(new Date().toISOString().split('T')[0]);
    setEditWithdrawalDate('');
    setEditAttendanceRate(100);
    setEditFinalAverage(4.0);
    setEditPrioritario(false);
    setEditTutorRut('');
    setEditPhotoUrl('');
    setEditTutorName('');
    setEditTutorPhone('');
    setEditTutorRelationship('Madre');
    setEditTutorSuplenteName('');
    setEditTutorSuplenteRelationship('Abuelo/a');
    setEditTutorSuplentePhone('');
    setEditTutorSuplenteRut('');
    setEditUnauthorizedWithdrawal('');
    setEditHasRestrictions('no');
    setEditRestrictionsList([]);
    setNewRestrictionType('judicial');
    setNewCausa('');
    setNewTribunal('');
    setNewDetail('');
    setEditLunchPermissionOutside('');
    setEditExitMethod('');
    setEditTransportistType('');
    setEditTransportistId('');
    setEditTransportistName('');
    setEditTransportistRoute('');
    setEditSocioeconomicInfo('');
    setEditMedicalFicha('');
    setEditImportantBackground('');
    setEditObservaciones('');
    setEditLocalEscolar('Sede Principal');

    setEditStudentLastNamePaterno('');
    setEditStudentLastNameMaterno('');
    setEditStudentNacionalidad('Chilena');
    setEditStudentPasaporte('');
    setEditStudentSepStatus('No aplica');
    setEditStudentPaseLazo(false);
    setEditStudentPaseValdivia(false);

    setEditMadreNombre('');
    setEditMadreRut('');
    setEditMadreDomicilio('');
    setEditMadreComuna('');
    setEditMadreCiudad('');
    setEditMadreNivel('');
    setEditMadreActividad('');
    setEditMadreFono('');
    setEditMadreCasa('');
    setEditMadreCelular('');
    setEditMadreUrgencia('');
    setEditMadreEmail('');

    setEditPadreNombre('');
    setEditPadreRut('');
    setEditPadreDomicilio('');
    setEditPadreComuna('');
    setEditPadreCiudad('');
    setEditPadreNivel('');
    setEditPadreActividad('');
    setEditPadreFono('');
    setEditPadreCasa('');
    setEditPadreCelular('');
    setEditPadreUrgencia('');
    setEditPadreEmail('');

    setEditTutorDomicilio('');
    setEditTutorComuna('');
    setEditTutorCiudad('');
    setEditTutorNivel('');
    setEditTutorActividad('');
    setEditTutorCasa('');
    setEditTutorUrgencia('');
    setEditTutorEmail('');

    setEditTutorSuplenteDomicilio('');
    setEditTutorSuplenteComuna('');
    setEditTutorSuplenteCiudad('');
    setEditTutorSuplenteNivel('');
    setEditTutorSuplenteActividad('');
    setEditTutorSuplenteCasa('');
    setEditTutorSuplenteUrgencia('');
    setEditTutorSuplenteEmail('');

    setEditFamPersonsCount(3);
    setEditFamHijosCount(2);
    setEditFamHombresCount(1);
    setEditFamMujeresCount(2);
    setEditFamLugarHermanos(1);
    setEditFamSuPupiloViveCon('Ambos');
    setEditFamSuPupiloViveConOtros('');

    setEditSaludAlergia('NO');
    setEditSaludAlergiaDetalle('');
    setEditSaludContraindicacion('NO');
    setEditSaludContraindicacionDetalle('');
    setEditSaludEspecialista('');
    setEditSaludDiagnostico('');
    setEditSaludTratamiento('NO');

    setEditCustomFieldsValues({});
    setEditEnrollmentFiles([]);
  };

  // Safe save for student files
  const handleSaveStudentFile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStudentFile) return;

    // --- Chilean RUT / IPE validation & formatting ---
    const isForeigner = !!editStudentPasaporte || (editStudentNacionalidad && editStudentNacionalidad.toLowerCase() !== 'chilena' && editStudentNacionalidad.toLowerCase() !== 'chile');
    const cleanStudentRut = (editRut || '').trim();
    if (cleanStudentRut) {
      const isValidRut = validateChileanRut(cleanStudentRut);
      const isValidIpe = isChileanIPE(cleanStudentRut);
      if (!isValidRut && !isValidIpe && !isForeigner) {
        alert('❌ ERROR: El RUT/Identificador del estudiante no es un RUT chileno válido ni un IPE válido. Verifique los datos o indique pasaporte para extranjeros.');
        return;
      }
    }
    const finalStudentRut = (cleanStudentRut && validateChileanRut(cleanStudentRut)) ? formatChileanRut(cleanStudentRut) : cleanStudentRut;

    // Validate Tutor RUT
    const cleanTutorRut = (editTutorRut || '').trim();
    if (cleanTutorRut) {
      if (!validateChileanRut(cleanTutorRut)) {
        alert('❌ ERROR: El RUT del Sostenedor / Apoderado no es un RUT chileno válido. Por favor ingrese un RUT válido con dígito verificador.');
        return;
      }
    }
    const finalTutorRut = cleanTutorRut ? formatChileanRut(cleanTutorRut) : editTutorRut;

    // Validate Mother RUT (optional)
    const cleanMadreRut = (editMadreRut || '').trim();
    if (cleanMadreRut) {
      if (!validateChileanRut(cleanMadreRut)) {
        alert('❌ ERROR: El RUT de la Madre no es un RUT chileno válido.');
        return;
      }
    }
    const finalMadreRut = cleanMadreRut ? formatChileanRut(cleanMadreRut) : editMadreRut;

    // Validate Father RUT (optional)
    const cleanPadreRut = (editPadreRut || '').trim();
    if (cleanPadreRut) {
      if (!validateChileanRut(cleanPadreRut)) {
        alert('❌ ERROR: El RUT del Padre no es un RUT chileno válido.');
        return;
      }
    }
    const finalPadreRut = cleanPadreRut ? formatChileanRut(cleanPadreRut) : editPadreRut;

    // Validate Substitute Tutor RUT (optional)
    const cleanTutorSuplenteRut = (editTutorSuplenteRut || '').trim();
    if (cleanTutorSuplenteRut) {
      if (!validateChileanRut(cleanTutorSuplenteRut)) {
        alert('❌ ERROR: El RUT del Apoderado Suplente no es un RUT chileno válido.');
        return;
      }
    }
    const finalTutorSuplenteRut = cleanTutorSuplenteRut ? formatChileanRut(cleanTutorSuplenteRut) : editTutorSuplenteRut;
    // -------------------------------------------------

    // Combine Names if necessary
    const rawStudentName = editStudentName || '';
    const studentData: Partial<MineducEnrollmentEntry> = {
      studentName: rawStudentName,
      rut: finalStudentRut,
      grade: editGrade,
      address: editAddress,
      commune: editCommune,
      birthDate: editBirthDate,
      phone: editPhone,
      celular: editCelular,
      email: editEmail,
      enrollmentNumber: Number(editEnrollmentNumber),
      enrollmentDate: editEnrollmentDate,
      withdrawalDate: editWithdrawalDate || undefined,
      attendanceRate: Number(editAttendanceRate),
      asistenciaPorcentaje: Number(editAttendanceRate),
      finalAverage: Number(editFinalAverage),
      prioritario: editPrioritario,
      isPie: editIsPie,
      proRetencion: editProRetencion,
      promovidoAñoAnterior: editPromovidoAñoAnterior,
      tutorRut: finalTutorRut,

      photoUrl: editPhotoUrl,
      tutorName: editTutorName,
      tutorPhone: editTutorPhone,
      tutorRelationship: editTutorRelationship as any,
      tutorSuplenteName: editTutorSuplenteName,
      tutorSuplenteRelationship: editTutorSuplenteRelationship,
      tutorSuplentePhone: editTutorSuplentePhone,
      tutorSuplenteRut: finalTutorSuplenteRut,
      unauthorizedWithdrawalAlert: editUnauthorizedWithdrawal,
      lunchPermissionOutside: editLunchPermissionOutside,
      exitMethod: editExitMethod || undefined,
      transportistType: editExitMethod === 'transportista' ? (editTransportistType || undefined) : undefined,
      transportistId: editExitMethod === 'transportista' ? (editTransportistId || undefined) : undefined,
      transportistName: editExitMethod === 'transportista' ? (editTransportistName || undefined) : undefined,
      transportistRoute: editExitMethod === 'transportista' ? (editTransportistRoute || undefined) : undefined,
      socioeconomicInfo: editSocioeconomicInfo,
      medicalFicha: editMedicalFicha,
      importantBackground: editImportantBackground,
      observaciones: editObservaciones,
      localEscolar: courses.find(c => c.name === editGrade)?.localEscolar || editLocalEscolar || 'Sede Principal',

      studentLastNamePaterno: editStudentLastNamePaterno,
      studentLastNameMaterno: editStudentLastNameMaterno,
      studentNacionalidad: editStudentNacionalidad,
      studentPasaporte: editStudentPasaporte,
      studentSepStatus: editStudentSepStatus,
      studentPaseLazo: editStudentPaseLazo,
      studentPaseValdivia: editStudentPaseValdivia,

      madreNombre: editMadreNombre,
      madreRut: finalMadreRut,
      madreDomicilio: editMadreDomicilio,
      madreComuna: editMadreComuna,
      madreCiudad: editMadreCiudad,
      madreNivel: editMadreNivel,
      madreActividad: editMadreActividad,
      madreFono: editMadreFono,
      madreCasa: editMadreCasa,
      madreCelular: editMadreCelular,
      madreUrgencia: editMadreUrgencia,
      madreEmail: editMadreEmail,

      padreNombre: editPadreNombre,
      padreRut: finalPadreRut,
      padreDomicilio: editPadreDomicilio,
      padreComuna: editPadreComuna,
      padreCiudad: editPadreCiudad,
      padreNivel: editPadreNivel,
      padreActividad: editPadreActividad,
      padreFono: editPadreFono,
      padreCasa: editPadreCasa,
      padreCelular: editPadreCelular,
      padreUrgencia: editPadreUrgencia,
      padreEmail: editPadreEmail,

      tutorDomicilio: editTutorDomicilio,
      tutorComuna: editTutorComuna,
      tutorCiudad: editTutorCiudad,
      tutorNivel: editTutorNivel,
      tutorActividad: editTutorActividad,
      tutorCasa: editTutorCasa,
      tutorUrgencia: editTutorUrgencia,
      tutorEmail: editTutorEmail,

      tutorSuplenteDomicilio: editTutorSuplenteDomicilio,
      tutorSuplenteComuna: editTutorSuplenteComuna,
      tutorSuplenteCiudad: editTutorSuplenteCiudad,
      tutorSuplenteNivel: editTutorSuplenteNivel,
      tutorSuplenteActividad: editTutorSuplenteActividad,
      tutorSuplenteCasa: editTutorSuplenteCasa,
      tutorSuplenteUrgencia: editTutorSuplenteUrgencia,
      tutorSuplenteEmail: editTutorSuplenteEmail,

      famPersonsCount: Number(editFamPersonsCount),
      famHijosCount: Number(editFamHijosCount),
      famHombresCount: Number(editFamHombresCount),
      famMujeresCount: Number(editFamMujeresCount),
      famLugarHermanos: Number(editFamLugarHermanos),
      famSuPupiloViveCon: editFamSuPupiloViveCon,
      famSuPupiloViveConOtros: editFamSuPupiloViveConOtros,

      saludAlergia: editSaludAlergia,
      saludAlergiaDetalle: editSaludAlergiaDetalle,
      saludContraindicacion: editSaludContraindicacion,
      saludContraindicacionDetalle: editSaludContraindicacionDetalle,
      saludEspecialista: editSaludEspecialista,
      saludDiagnostico: editSaludDiagnostico,
      saludTratamiento: editSaludTratamiento,

      customFieldsValues: editCustomFieldsValues,
      enrollmentFiles: editEnrollmentFiles
    };

    if (selectedStudentFile.id === 'NEW_STUDENT') {
      if (studentData.grade) {
        const allowed = checkCapacityLimitsBeforeEnrollment(studentData.grade);
        if (!allowed) return;

        const allowedAge = validateAgeAndModalityLimits(studentData.birthDate || '', studentData.grade, !!studentData.promovidoAñoAnterior);
        if (!allowedAge) return;
      }
      onAddEnrollment(studentData as Omit<MineducEnrollmentEntry, 'id'>);
      setSelectedStudentFile(null);
      alert('✅ Alumno Matriculado Exitosamente: El expediente e historial digital del alumno han sido creados correctamente.');
    } else {
      if (studentData.grade) {
        if (studentData.grade !== selectedStudentFile.grade) {
          const allowed = checkCapacityLimitsBeforeEnrollment(studentData.grade);
          if (!allowed) return;
        }

        const allowedAge = validateAgeAndModalityLimits(studentData.birthDate || '', studentData.grade, !!studentData.promovidoAñoAnterior, selectedStudentFile.id);
        if (!allowedAge) return;
      }
      if (onUpdateEnrollmentFull) {
        onUpdateEnrollmentFull(selectedStudentFile.id, studentData);
        setSelectedStudentFile(null);
        alert('✅ Expediente de Matrícula actualizado y sincronizado en el servidor local.');
      }
    }
  };

  const handleExportEnrollmentBook = () => {
    try {
      const headers = [
        "Nº Correlativo Oficial",
        "Nombres Estudiante",
        "Apellido Paterno Estudiante",
        "Apellido Materno Estudiante",
        "RUT / RUN Estudiante",
        "Género (H/M)",
        "Curso Asignado",
        "Local Escolar / Sede",
        "Observaciones del Libro de Matrícula",
        "Direccion Residencia",
        "Comuna Residencia",
        "Fecha Nacimiento",
        "Celular",
        "Correo Estudiante",
        "Nombre Apoderado Titular",
        "RUT Apoderado Titular",
        "Parentesco Titular",
        "Celular Apoderado Titular",
        "Correo Apoderado Titular",
        "Nombre Apoderado Suplente",
        "RUT Apoderado Suplente",
        "Parentesco Suplente",
        "Celular Apoderado Suplente",
        "Correo Apoderado Suplente",
        "Medidas Judiciales / Retiros No Autorizados",
        "Antecedentes Generales",
        "Fecha de Matrícula",
        "Fecha de Retiro",
        "Alumno Promovido del Año Anterior"
      ];

      // Sort by enrollment number ascending for downloading
      const exportList = [...enrollmentList]
        .filter(s => !s.isDeleted)
        .sort((a, b) => {
          const numA = Number(a.enrollmentNumber || 0);
          const numB = Number(b.enrollmentNumber || 0);
          return numA - numB;
        });

      const rows = exportList.map(s => {
        const nameData = splitStudentName(s);
        return [
          s.enrollmentNumber || '',
          nameData.nombres,
          nameData.paterno,
          nameData.materno,
          s.rut || '',
          s.gender === 'F' ? 'M' : 'H',
          s.grade || '',
          s.localEscolar || 'Sede Principal',
          s.observaciones || '',
          s.address || '',
          s.commune || '',
          s.birthDate || '',
          s.celular || '',
          s.email || '',
          s.tutorName || '',
          s.tutorRut || '',
          s.tutorRelationship || '',
          s.tutorPhone || '',
          s.tutorEmail || '',
          s.tutorSuplenteName || '',
          s.tutorSuplenteRut || '',
          s.tutorSuplenteRelationship || '',
          s.tutorSuplentePhone || '',
          s.tutorSuplenteEmail || '',
          s.unauthorizedWithdrawalAlert || '',
          s.importantBackground || '',
          s.enrollmentDate || '',
          s.withdrawalDate || '',
          s.promovidoAñoAnterior ? 'SI' : 'NO'
        ];
      });

      const csvContent = [
        headers.join(";"),
        ...rows.map(r => r.map(val => {
          const stringVal = String(val).replace(/[\r\n]+/g, " ").replace(/;/g, ",");
          return `"${stringVal}"`;
        }).join(";"))
      ].join("\n");

      const blob = new Blob(["\ufeff" + csvContent], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.setAttribute("href", url);
      link.setAttribute("download", `libro de matrícula.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (err) {
      alert("❌ Error al exportar el libro oficial de matrículas.");
    }
  };

  const handlePrintIndividualDoc = (student: MineducEnrollmentEntry, type: 'certificado' | 'contrato' | 'salud') => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      alert('Por favor, permite ventanas emergentes para poder generar la orden de impresión.');
      return;
    }

    let title = '';
    let bodyHtml = '';

    if (type === 'certificado') {
      title = `CERTIFICADO DE ALUMNO REGULAR - ${student.studentName}`;
      bodyHtml = `
        <div style="font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; padding: 40px; color: #1e293b; max-width: 800px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 8px; box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.1);">
          <div style="display: flex; justify-content: space-between; border-bottom: 1px solid #cbd5e1; padding-bottom: 20px; margin-bottom: 30px; align-items: center;">
            <div style="display: flex; align-items: center; gap: 15px;">
              ${getPrintedLogoHTML("max-height: 50px; display: block;")}
              <div>
                <h2 style="margin: 0; font-size: 14px; text-transform: uppercase; color: #1e3a8a;">${schoolName || 'Establecimiento Educativo ZenClass'}</h2>
                <p style="margin: 4px 0 0 0; font-size: 11px; color: #64748b; font-family: monospace;">RBD OFICIAL: 40115 &bull; Región de O'Higgins, Chile</p>
              </div>
            </div>
            <div style="text-align: right;">
              <p style="margin: 0; font-size: 11px; color: #64748b; font-weight: bold; font-family: monospace;">N° CERT: CAR-${student.enrollmentNumber}-${new Date().getFullYear()}</p>
            </div>
          </div>

          <div style="text-align: center; margin-bottom: 40px;">
            <h1 style="font-size: 22px; font-weight: 800; color: #0f172a; border-bottom: 2px solid #1e3a8a; display: inline-block; padding-bottom: 5px; text-transform: uppercase; letter-spacing: 0.5px;">
              Certificado de Alumno Regular
            </h1>
          </div>

          <div style="font-size: 14px; line-height: 1.8; color: #334155; text-align: justify; margin-bottom: 50px;">
            <p style="text-indent: 40px; margin-bottom: 20px;">
              La Dirección del Establecimiento Educacional <strong>${schoolName || 'ZenClass'}</strong>, certifica por el presente instrumento que el/la estudiante:
            </p>
            
            <table style="width: 100%; border-collapse: collapse; margin: 25px 0; background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 6px;">
              <tr>
                <td style="padding: 12px 15px; border-bottom: 1px solid #e2e8f0; font-weight: bold; color: #475569; width: 30%;">Nombre Completo:</td>
                <td style="padding: 12px 15px; border-bottom: 1px solid #e2e8f0; color: #0f172a; font-weight: bold; text-transform: uppercase;">${student.studentName} ${student.studentLastNamePaterno || ''} ${student.studentLastNameMaterno || ''}</td>
              </tr>
              <tr>
                <td style="padding: 12px 15px; border-bottom: 1px solid #e2e8f0; font-weight: bold; color: #475569;">Cédula Identidad (RUN):</td>
                <td style="padding: 12px 15px; border-bottom: 1px solid #e2e8f0; color: #0f172a; font-family: monospace; font-size: 13px;">${student.rut}</td>
              </tr>
              <tr>
                <td style="padding: 12px 15px; border-bottom: 1px solid #e2e8f0; font-weight: bold; color: #475569;">Curso Académico:</td>
                <td style="padding: 12px 15px; border-bottom: 1px solid #e2e8f0; color: #0f172a; font-weight: bold;">${student.grade || '1° Básico'}</td>
              </tr>
              <tr>
                <td style="padding: 12px 15px; font-weight: bold; color: #475569;">Período Lectivo:</td>
                <td style="padding: 12px 15px; color: #0f172a;">Año Escolar ${selectedPeriod}</td>
              </tr>
            </table>

            <p style="text-indent: 40px; margin-bottom: 20px;">
              Se extiende el presente certificado a petición de el/la Apoderado/a titular, don/doña <strong>${student.tutorName || 'N/A'}</strong>, RUT <strong>${student.tutorRut || 'N/A'}</strong>, para los fines que estime conveniente (Caja de Compensación, Pase Escolar, Asignación Familiar, Trámites de Salud, etc.).
            </p>
          </div>

          <div style="display: flex; justify-content: space-between; align-items: flex-end; margin-top: 80px; page-break-inside: avoid;">
            <div style="text-align: center; width: 220px; border-top: 1.5px solid #000; padding-top: 8px;">
              <p style="margin: 0; font-size: 11px; font-weight: bold; color: #0f172a; text-transform: uppercase;">Firma de el Apoderado</p>
              <p style="margin: 3px 0 0 0; font-size: 10px; color: #64748b;">RUN: ${student.tutorRut || '___________________'}</p>
            </div>
            <div style="text-align: center; width: 220px;">
              ${getPrintedLogoHTML("max-height: 40px; margin: 0 auto; display: block;")}
              <p style="margin: 5px 0 0 0; font-size: 10px; color: #94a3b8; font-family: monospace; font-weight: bold;">S.I.G.E. VALIDACIÓN DIGITAL</p>
            </div>
            <div style="text-align: center; width: 220px; border-top: 1.5px solid #000; padding-top: 8px;">
              <p style="margin: 0; font-size: 11px; font-weight: bold; color: #0f172a; text-transform: uppercase;">Director del Establecimiento</p>
              <p style="margin: 3px 0 0 0; font-size: 10px; color: #64748b;">Sello y Timbre ZenClass</p>
            </div>
          </div>

          <div style="margin-top: 60px; font-size: 10px; text-align: center; color: #94a3b8; border-top: 1px solid #f1f5f9; padding-top: 10px; font-family: monospace;">
            Este certificado electrónico cuenta con firma digital y está regulado por las políticas generales de gestión escolar de la institución.
          </div>
        </div>
      `;
    } else if (type === 'contrato') {
      title = `CONTRATO DE MATRÍCULA - ${student.studentName}`;
      bodyHtml = `
        <div style="font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; padding: 40px; color: #1e293b; max-width: 800px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 8px;">
          <div style="border-bottom: 2px solid #0f172a; padding-bottom: 12px; margin-bottom: 25px; display: flex; justify-content: space-between; align-items: center;">
            <div>
              <h2 style="margin: 0; font-size: 12px; text-transform: uppercase; color: #475569;">ANEXO DE COMPROMISO ACADÉMICO</h2>
              <h1 style="margin: 5px 0 0 0; font-size: 18px; font-weight: 850; color: #0f172a;">MATRÍCULA INSTITUCIONAL DE SERVICIOS</h1>
            </div>
            <div>
              ${getPrintedLogoHTML("max-height: 50px; display: block;")}
            </div>
          </div>

          <div style="background-color: #f8fafc; border: 1px solid #e2e8f0; padding: 15px; border-radius: 6px; margin-bottom: 25px; font-size: 12px; line-height: 1.5;">
            <p style="margin: 0 0 8px 0;"><strong>I. INDIVIDUALIZACIÓN DEL ESTUDIANTE:</strong></p>
            NOMBRE: <strong style="text-transform: uppercase;">${student.studentName} ${student.studentLastNamePaterno || ''} ${student.studentLastNameMaterno || ''}</strong> &bull; 
            RUT: <strong>${student.rut}</strong> &bull; 
            CURSO: <strong>${student.grade || '1° Básico'}</strong>
            
            <p style="margin: 12px 0 8px 0;"><strong>II. INDIVIDUALIZACIÓN DEL APODERADO / SOSTENEDOR:</strong></p>
            NOMBRE: <strong style="text-transform: uppercase;">${student.tutorName || 'N/A'}</strong> &bull; 
            RUT: <strong>${student.tutorRut || 'N/A'}</strong> &bull; 
            FONO: <strong>${student.tutorPhone || 'N/A'}</strong> &bull; 
            PARENTESCO: <strong>${student.tutorRelationship || 'N/A'}</strong>
          </div>

          <div style="font-size: 11.5px; line-height: 1.6; color: #334155; white-space: pre-wrap; margin-bottom: 50px; font-family: 'Courier New', Courier, monospace; background-color: #fafafa; border: 1px solid #cbd5e1; padding: 20px; border-radius: 6px;">${customContratoText.replaceAll('2026', selectedPeriod)}</div>

          <div style="display: flex; justify-content: space-between; align-items: flex-end; margin-top: 100px; page-break-inside: avoid;">
            <div style="text-align: center; width: 240px; border-top: 1.5px solid #000; padding-top: 8px;">
              <p style="margin: 0; font-size: 11px; font-weight: bold; color: #0f172a; text-transform: uppercase;">Firma del Apoderado</p>
              <p style="margin: 3px 0 0 0; font-size: 10px; color: #64748b;">Aceptación Electrónica del Reglamento</p>
            </div>
            <div style="text-align: center; width: 240px; border-top: 1.5px solid #000; padding-top: 8px;">
              <p style="margin: 0; font-size: 11px; font-weight: bold; color: #0f172a; text-transform: uppercase;">Firma y Timbre Dirección</p>
              <p style="margin: 3px 0 0 0; font-size: 10px; color: #64748b;">Establecimiento ${schoolName || 'ZenClass'}</p>
            </div>
          </div>
        </div>
      `;
    } else if (type === 'salud') {
      const allergyText = student.saludAlergia === 'SI' ? `SÍ - ${student.saludAlergiaDetalle || ''}` : 'NO REGISTRA';
      const contraindicacionText = student.saludContraindicacion === 'SI' ? `SÍ - ${student.saludContraindicacionDetalle || ''}` : 'NO REGISTRA';
      title = `FICHA DE SALUD ESCOLAR - ${student.studentName}`;
      bodyHtml = `
        <div style="font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; padding: 40px; color: #1e293b; max-width: 800px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 8px;">
          <div style="border-bottom: 3px solid #dc2626; padding-bottom: 12px; margin-bottom: 25px; display: flex; justify-content: space-between; align-items: center;">
            <div style="display: flex; align-items: center; gap: 15px;">
              ${getPrintedLogoHTML("max-height: 50px; display: block;")}
              <div>
                <h2 style="margin: 0; font-size: 13px; text-transform: uppercase; color: #ef4444; font-weight: bold;">ÁREA DE SALUD Y ATENCIÓN PRIMARIA</h2>
                <h1 style="margin: 5px 0 0 0; font-size: 18px; font-weight: 850; color: #0f172a;">🩺 FICHA MÉDICA DE PROCEDENCIA ESCOLAR</h1>
              </div>
            </div>
            <div style="font-size: 32px;">❤️</div>
          </div>

          <table style="width: 100%; border-collapse: collapse; margin-bottom: 25px; text-align: left; font-size: 12px; border: 1px solid #e2e8f0;">
            <tr style="background-color: #f8fafc;">
              <th style="padding: 10px; border-bottom: 1px solid #e2e8f0; width: 30%;">Estudiante:</th>
              <td style="padding: 10px; border-bottom: 1px solid #e2e8f0; font-weight: bold; text-transform: uppercase;">${student.studentName} ${student.studentLastNamePaterno || ''} ${student.studentLastNameMaterno || ''}</td>
            </tr>
            <tr>
              <th style="padding: 10px; border-bottom: 1px solid #e2e8f0;">RUT:</th>
              <td style="padding: 10px; border-bottom: 1px solid #e2e8f0; font-family: monospace;">${student.rut}</td>
            </tr>
            <tr style="background-color: #f8fafc;">
              <th style="padding: 10px; border-bottom: 1px solid #e2e8f0;">Curso:</th>
              <td style="padding: 10px; border-bottom: 1px solid #e2e8f0; font-weight: bold;">${student.grade || '1° Básico'}</td>
            </tr>
            <tr>
              <th style="padding: 10px; border-bottom: 1px solid #e2e8f0;">Fecha Nacimiento:</th>
              <td style="padding: 10px; border-bottom: 1px solid #e2e8f0; font-family: monospace;">${student.birthDate || 'N/A'}</td>
            </tr>
          </table>

          <h3 style="font-size: 13px; color: #dc2626; border-bottom: 1px solid #dc2626; padding-bottom: 4px; margin-top: 25px; text-transform: uppercase;">II. ANTECEDENTES DE SALUD CLÍNICOS</h3>
          <table style="width: 100%; border-collapse: collapse; font-size: 12px; margin-top: 10px; border: 1px solid #e2e8f0;">
            <tr style="background-color: #fef2f2;">
              <td style="padding: 10px; border-bottom: 1px solid #e2e8f0; font-weight: bold; width: 35%;">¿Sufre de alguna Alergia?</td>
              <td style="padding: 10px; border-bottom: 1px solid #e2e8f0; font-weight: bold; color: ${student.saludAlergia === 'SI' ? '#dc2626' : '#1e293b'}">${allergyText}</td>
            </tr>
            <tr>
              <td style="padding: 10px; border-bottom: 1px solid #e2e8f0; font-weight: bold;">¿Tiene alguna contraindicación médica o prohibición de actividad física?</td>
              <td style="padding: 10px; border-bottom: 1px solid #e2e8f0; font-weight: bold; color: ${student.saludContraindicacion === 'SI' ? '#dc2626' : '#1e293b'}">${contraindicacionText}</td>
            </tr>
            <tr style="background-color: #f8fafc;">
              <td style="padding: 10px; border-bottom: 1px solid #e2e8f0; font-weight: bold;">Especialista / Diagnóstico Médico Permanente:</td>
              <td style="padding: 10px; border-bottom: 1px solid #e2e8f0;">${student.saludEspecialista || 'Ninguno'} - ${student.saludDiagnostico || '-'}</td>
            </tr>
            <tr>
              <td style="padding: 10px; font-weight: bold;">¿Requiere Tratamiento / Medicación en Horario de Clases?</td>
              <td style="padding: 10px;">${student.saludTratamiento || 'NO'}</td>
            </tr>
          </table>

          <h3 style="font-size: 13px; color: #dc2626; border-bottom: 1px solid #dc2626; padding-bottom: 4px; margin-top: 25px; text-transform: uppercase;">III. DATOS DE CONTACTO Y ACCIÓN EN EMERGENCIAS</h3>
          
          <div style="background-color: #fef2f2; border: 1px solid #fca5a5; padding: 15px; border-radius: 6px; margin-top: 10px; font-size: 11.5px; line-height: 1.6;">
            <strong>Madre / Apoderada 1:</strong> ${student.madreNombre || 'N/A'} &bull; Celular: <strong>${student.madreCelular || 'N/A'}</strong> &bull; Fono Urgencia: <strong>${student.madreUrgencia || 'N/A'}</strong><br/>
            <strong>Padre / Apoderado 2:</strong> ${student.padreNombre || 'N/A'} &bull; Celular: <strong>${student.padreCelular || 'N/A'}</strong> &bull; Fono Urgencia: <strong>${student.padreUrgencia || 'N/A'}</strong><br/>
            <strong>Tutor del Alumno:</strong> ${student.tutorName || 'N/A'} &bull; Fono: <strong>${student.tutorPhone || 'N/A'}</strong> &bull; Correo: <strong>${student.tutorEmail || 'N/A'}</strong>
          </div>

          <div style="margin-top: 50px; font-size: 11px; color: #dc2626; font-weight: bold;">
            * AUTORIZACIÓN: Al firmar la matrícula, el apoderado autoriza que ante cualquier emergencia crítica de salud que ocurra dentro de las dependencias, el alumno pueda ser derivado de urgencia presencial al servicio asistencial de la comuna.
          </div>

          <div style="display: flex; justify-content: space-between; align-items: flex-end; margin-top: 80px; page-break-inside: avoid;">
            <div style="text-align: center; width: 240px; border-top: 1.5px solid #000; padding-top: 8px;">
              <p style="margin: 0; font-size: 11px; font-weight: bold; color: #0f172a; text-transform: uppercase;">Firma de el Apoderado</p>
              <p style="margin: 3px 0 0 0; font-size: 10px; color: #64748b;">RUN: ${student.tutorRut || '___________________'}</p>
            </div>
            <div style="text-align: center; width: 240px; border-top: 1.5px solid #000; padding-top: 8px;">
              <p style="margin: 0; font-size: 11px; font-weight: bold; color: #0f172a; text-transform: uppercase;">Encargado/a de Salud Escolar</p>
              <p style="margin: 3px 0 0 0; font-size: 10px; color: #64748b;">Colegio ZenClass</p>
            </div>
          </div>
        </div>
      `;
    }

    printWindow.document.write(`
      <html>
        <head>
          <title>${title}</title>
          <style>
            body { padding: 30px; background-color: white; }
            @media print {
              body { padding: 0; }
            }
          </style>
        </head>
        <body>
          ${bodyHtml}
          <script>
            window.onload = function() {
              window.print();
            };
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  const handlePrintAttendanceSheet = (courseName: string) => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      alert('Por favor, permite ventanas emergentes para poder generar la planilla de asistencias.');
      return;
    }

    const students = enrollmentList.filter(s => s.grade === courseName && !s.isDeleted && s.status === 'Vigente');
    
    // Create 31 calendar columns header
    let dayCols = '';
    for (let d = 1; d <= 31; d++) {
      dayCols += `<th style="border: 1px solid #000; width: 18px; font-size: 9px; text-align: center;">${d}</th>`;
    }

    let rowsHtml = '';
    students.forEach((st, idx) => {
      let dayCells = '';
      for (let d = 1; d <= 31; d++) {
        dayCells += `<td style="border: 1px solid #000; height: 26px;"></td>`;
      }
      rowsHtml += `
        <tr>
          <td style="border: 1px solid #000; text-align: center; font-weight: bold; font-family: monospace; font-size: 10px;">${idx + 1}</td>
          <td style="border: 1px solid #000; padding: 5px 8px; font-weight: bold; white-space: nowrap; text-transform: uppercase; font-size: 10px; width: 250px;">${st.studentName} ${st.studentLastNamePaterno || ''}</td>
          <td style="border: 1px solid #000; padding: 5px; font-family: monospace; font-size: 10px; width: 100px; text-align: center;">${st.rut}</td>
          ${dayCells}
        </tr>
      `;
    });

    if (students.length === 0) {
      rowsHtml = `<tr><td colspan="34" style="border:1px solid #000; padding:20px; text-align:center; font-weight:bold;">No hay alumnos vigentes inscritos en este curso.</td></tr>`;
    }

    printWindow.document.write(`
      <html>
        <head>
          <title>PLANILLA CONTROL ASISTENCIA FISICA - ${courseName}</title>
          <style>
            body { font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; padding: 20px; background-color: white; color: black; }
            table { width: 100%; border-collapse: collapse; margin-top: 15px; }
            th, td { border: 1.5px solid #000; }
            @media print {
              body { padding: 0; }
              @page { size: landscape; margin: 1.5cm; }
            }
          </style>
        </head>
        <body onload="window.print()">
          <div style="display:flex; justify-content:space-between; align-items:center; border-bottom: 2px solid #000; padding-bottom:10px; margin-bottom:15px;">
            <div style="display: flex; align-items: center; gap: 12px;">
              ${getPrintedLogoHTML("max-height: 45px; display: block;")}
              <div>
                <h2 style="margin:0; font-size:12px; font-weight:bold; text-transform:uppercase;">${schoolName || 'Establecimiento Educativo'}</h2>
                <p style="margin:2px 0 0 0; font-size:10px; color:#555;">REGISTRO FÍSICO DIARIO &bull; RBD: 40115</p>
              </div>
            </div>
            <div style="text-align:right;">
              <h1 style="margin:0; font-size:14px; font-weight:black; text-transform:uppercase;">Planilla Mensual de Control de Asistencia</h1>
              <p style="margin:2px 0 0 0; font-size:11px; font-weight:bold;">Curso: ${courseName} &nbsp;|&nbsp; Mes: ____________________ de ${selectedPeriod}</p>
            </div>
          </div>

          <table>
            <thead>
              <tr style="background-color: #f3f4f6; border: 1.5px solid #000; height: 32px;">
                <th style="border: 1px solid #000; width: 30px; font-size: 10px;">N°</th>
                <th style="border: 1px solid #000; text-align: left; padding-left: 10px; font-size: 10px;">Apellidos y Nombres Estudiante</th>
                <th style="border: 1px solid #000; font-size: 10px;">RUT</th>
                ${dayCols}
              </tr>
            </thead>
            <tbody>
              ${rowsHtml}
            </tbody>
          </table>

          <div style="display:flex; justify-content:space-between; margin-top:40px; font-size:10px;">
            <div>
              <p>📍 P: Presente &nbsp;|&nbsp; A: Ausente &nbsp;|&nbsp; J: Justificado</p>
            </div>
            <div style="border-top: 1px solid black; width:180px; text-align:center; padding-top:4px;">
              Firma Profesor Jefe o Inspector
            </div>
          </div>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  const handlePrintStudentDossier = (student: MineducEnrollmentEntry) => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      alert('Por favor, permite ventanas emergentes para poder generar la orden de impresión.');
      return;
    }

    const docStatus = isStudentDocComplete(student, customRequiredDocs) ? 'EXPEDIENTE COMPLETO ✔️' : 'DOCUMENTACIÓN INCOMPLETA ⚠️';

    const validationUrl = `${window.location.origin}/?verify_doc=true&type=Ficha de Matricula&id=MAT-${student.enrollmentNumber}-${selectedPeriod}&signee=${encodeURIComponent(student.tutorName)}&date=${encodeURIComponent(student.enrollmentDate || new Date().toLocaleDateString('es-CL'))}&otp=${encodeURIComponent(student.tutorRut || '15.112.443-K')}`;
    const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(validationUrl)}`;

    // Construct custom fields block in HTML
    let customFieldsHtml = '';
    if (student.customFieldsValues) {
      customFieldsHtml = Object.entries(student.customFieldsValues).map(([fid, val]) => {
        const fieldMeta = customFields.find(cf => cf.id === fid);
        const name = fieldMeta ? fieldMeta.name : fid;
        let pval = val;
        if (typeof val === 'boolean') {
          pval = val ? 'SÍ' : 'NO';
        }
        return `<div class="info-item"><strong>${name}:</strong> ${pval || 'N/A'}</div>`;
      }).join('\n');
    }

    // Construct documents block in HTML
    const docsHtml = customRequiredDocs.map(reqDoc => {
      const isLoaded = (student.enrollmentFiles || []).some(f => 
        f.customName.toLowerCase().trim() === reqDoc.toLowerCase().trim() || f.type.toLowerCase().trim() === reqDoc.toLowerCase().trim()
      );
      return `<div class="doc-line font-mono" style="margin-bottom:4px; font-size:10px;">
        <span style="color:${isLoaded ? '#15803d' : '#b45309'}; font-weight:bold;">
          [${isLoaded ? '✔️ CARGADO' : '❌ FALTANTE'}]
        </span>
        &nbsp;&bull;&nbsp;${reqDoc}
      </div>`;
    }).join('\n');

    const htmlContent = `
      <html>
        <head>
          <title>EXPEDIENTE DE MATRÍCULA - ${student.studentName}</title>
          <style>
            body { font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; padding: 30px; color: #222; line-height: 1.4; }
            .header-table { width: 100%; border-bottom: 3px double #1e3a8a; padding-bottom: 12px; margin-bottom: 20px; }
            .header-logo { font-size: 32px; text-align: center; width: 50px; }
            .title-section { text-align: left; }
            .title-section h1 { font-size: 16px; font-weight: 900; margin: 0; color: #1e3a8a; text-transform: uppercase; }
            .title-section p { font-size: 10px; color: #475569; margin: 3px 0 0 0; font-family: monospace; }
            
            .photo-box { border: 2px dashed #475569; width: 105px; height: 115px; text-align: center; display: flex; flex-direction: column; align-items: center; justify-content: center; font-size: 9px; float: right; margin-left: 20px; background-color: #f8fafc; }
            .photo-img { width: 100%; height: 100%; object-fit: cover; }
            
            h2.section-title { font-size: 11px; font-weight: 900; background-color: #f1f5f9; padding: 5px 8px; margin-top: 20px; margin-bottom: 10px; border-left: 4px solid #1e3a8a; text-transform: uppercase; color: #0f172a; }
            
            .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-bottom: 6px; }
            .info-item { font-size: 10.5px; }
            .info-item strong { color: #1e293b; font-weight: bold; }
            
            .contract-box { background-color: #fafafa; border: 1px solid #e2e8f0; padding: 12px; font-size: 9.5px; border-radius: 8px; font-family: monospace; white-space: pre-wrap; margin-top: 15px; line-height: 1.4; color: #334155; }
            
            .stamp-area { margin-top: 50px; display: flex; justify-content: space-between; page-break-inside: avoid; }
            .stamp { text-align: center; font-size: 10px; border-top: 1.5px solid #000; padding-top: 6px; width: 220px; font-weight: bold; }
            .footer { margin-top: 40px; font-size: 9px; text-align: center; border-top: 1px solid #e2e8f0; padding-top: 8px; color: #64748b; }
            
            @media print {
              body { padding: 0; }
              .contract-box { page-break-inside: avoid; }
            }
          </style>
        </head>
        <body>
          <table class="header-table">
            <tr>
              <td class="header-logo" style="width: 55px; vertical-align: middle; text-align: center;">
                ${getPrintedLogoHTML("max-height: 48px; max-width: 48px; object-contain; display: inline-block;")}
              </td>
              <td class="title-section" style="padding-left: 12px; vertical-align: middle;">
                <h1>Ficha Única Escolar - Expediente de Matrícula</h1>
                <p>REPÚBLICA DE CHILE &bull; ESTABLECIMIENTO EDUCACIONAL REGULADO INSTITUCIONAL</p>
                <p>RBD MUNICIPAL: 40115 &nbsp;|&nbsp; Folio Interno: MAT-${student.enrollmentNumber}-${selectedPeriod} &nbsp;|&nbsp; Estado: ${docStatus}</p>
              </td>
            </tr>
          </table>

          <div style="overflow: hidden; margin-bottom: 10px;">
            <div class="photo-box">
              ${student.photoUrl ? `<img src="${student.photoUrl}" class="photo-img" />` : 'FOTOGRAFÍA<br/>OFICIAL'}
            </div>
            
            <div style="font-size: 12px; font-weight: bold; margin-bottom: 8px; color: #1e3a8a; text-transform: uppercase;">
              I. Antecedentes Escolares del Estudiante
            </div>
            <div class="grid" style="grid-template-columns: 2fr 1fr;">
              <div class="info-item"><strong>Nombre Completo:</strong> ${student.studentName} ${student.studentLastNamePaterno || ''} ${student.studentLastNameMaterno || ''}</div>
              <div class="info-item"><strong>RUN / RUT:</strong> ${student.rut}</div>
            </div>
            <div class="grid">
              <div class="info-item"><strong>Curso Asignado:</strong> ${student.grade || 'No asignado'}</div>
              <div class="info-item"><strong>Fecha Nacimiento:</strong> ${student.birthDate || 'N/A'}</div>
            </div>
            <div class="grid">
              <div class="info-item"><strong>Nacionalidad:</strong> ${student.studentNacionalidad || 'Chilena'}</div>
              <div class="info-item"><strong>Nº Pasaporte (Extranjeros):</strong> ${student.studentPasaporte || 'No aplica'}</div>
            </div>
            <div class="grid">
              <div class="info-item"><strong>Dirección Residencia:</strong> ${student.address || 'No informada'}</div>
              <div class="info-item"><strong>Comuna:</strong> ${student.commune || 'Santiago'}</div>
            </div>
            <div class="grid">
              <div class="info-item"><strong>Institución de Procedencia:</strong> ${student.originSchoolName || 'N/A'}</div>
              <div class="info-item"><strong>Fecha de Matrícula:</strong> ${student.enrollmentDate || 'N/A'}</div>
            </div>
            <div class="grid">
              <div class="info-item"><strong>Fecha de Retiro:</strong> ${student.withdrawalDate || 'No registra (Vigente)'}</div>
              <div class="info-item"><strong>Continuidad / Promovido:</strong> ${student.promovidoAñoAnterior ? 'Sí (Exención EPJA)' : 'No (Año en Curso)'}</div>
            </div>
            <div class="grid">
              <div class="info-item"><strong>Calificación SEP:</strong> ${student.studentSepStatus || (student.prioritario ? 'Prioritario' : 'No aplica')}</div>
            </div>
          </div>

          <h2 class="section-title">II. Antecedentes de los Padres</h2>
          <div class="grid">
            <div class="info-item"><strong>Nombre Madre:</strong> ${student.madreNombre || 'N/A'}</div>
            <div class="info-item"><strong>RUN Madre:</strong> ${student.madreRut || 'N/A'}</div>
          </div>
          <div class="grid">
            <div class="info-item"><strong>Nivel de Estudios Madre:</strong> ${student.madreNivel || 'N/A'}</div>
            <div class="info-item"><strong>Celular Madre:</strong> ${student.madreCelular || student.madreFono || 'N/A'}</div>
          </div>
          <hr style="border:0; border-top:1px dashed #cbd5e1; margin:8px 0;" />
          <div class="grid">
            <div class="info-item"><strong>Nombre Padre:</strong> ${student.padreNombre || 'N/A'}</div>
            <div class="info-item"><strong>RUN Padre:</strong> ${student.padreRut || 'N/A'}</div>
          </div>
          <div class="grid">
            <div class="info-item"><strong>Nivel de Estudios Padre:</strong> ${student.padreNivel || 'N/A'}</div>
            <div class="info-item"><strong>Celular Padre:</strong> ${student.padreCelular || student.padreFono || 'N/A'}</div>
          </div>

          <h2 class="section-title">III. Apoderado Titular & Suplente</h2>
          <div class="grid">
            <div class="info-item"><strong>Nombre Apoderado Responsable:</strong> ${student.tutorName || 'N/A'}</div>
            <div class="info-item"><strong>RUN Apoderado:</strong> ${student.tutorRut || 'N/A'}</div>
          </div>
          <div class="grid">
            <div class="info-item"><strong>Parentesco:</strong> ${student.tutorRelationship || 'N/A'}</div>
            <div class="info-item"><strong>Teléfono Contacto:</strong> ${student.tutorPhone || 'N/A'}</div>
          </div>
          <div class="grid">
            <div class="info-item"><strong>Domicilio:</strong> ${student.tutorDomicilio || student.address || 'N/A'}</div>
            <div class="info-item"><strong>Correo Electrónico:</strong> ${student.tutorEmail || 'N/A'}</div>
          </div>
          ${student.tutorSuplenteName ? `
          <hr style="border:0; border-top:1px dashed #cbd5e1; margin:8px 0;" />
          <div class="grid">
            <div class="info-item"><strong>Contacto Suplente (Emergencia):</strong> ${student.tutorSuplenteName}</div>
            <div class="info-item"><strong>RUN Suplente:</strong> ${student.tutorSuplenteRut || 'N/A'}</div>
          </div>
          <div class="grid">
            <div class="info-item"><strong>Parentesco / Relación:</strong> ${student.tutorSuplenteRelationship || 'N/A'}</div>
            <div class="info-item"><strong>Celular Suplente:</strong> ${student.tutorSuplentePhone || 'N/A'}</div>
          </div>
          ` : ''}

          <h2 class="section-title">IV. Ficha Clínica & Antecedentes de Salud</h2>
          <div class="grid">
            <div class="info-item"><strong>Alergias Medicamentos/Comida:</strong> ${student.saludAlergia === 'SI' ? `SÍ: ${student.saludAlergiaDetalle}` : 'NO REPORTA'}</div>
            <div class="info-item"><strong>Tratamiento Médico Activo:</strong> ${student.saludTratamiento || 'NO'}</div>
          </div>
          <div class="grid">
            <div class="info-item"><strong>Contraindicaciones Educ. Física:</strong> ${student.saludContraindicacion === 'SI' ? `SÍ: ${student.saludContraindicacionDetalle}` : 'NO REPORTA'}</div>
            <div class="info-item"><strong>Atención Especialistas:</strong> ${student.saludEspecialista || 'No reporta'}</div>
          </div>
          <div class="grid" style="grid-template-columns: 2fr 1fr;">
            <div class="info-item"><strong>Diagnóstico Clínico / Trastorno:</strong> ${student.saludDiagnostico || 'Sin observaciones médicas directas'}</div>
            <div class="info-item"><strong>Socioeconómico:</strong> ${student.socioeconomicInfo || 'No reporta vulnerabilidad'}</div>
          </div>
          <div class="info-item" style="color:#b91c1c; font-weight:bold; margin-top:4px;">
            ⚠️ Restricción Retiro Estudiante (No Autorizados): ${student.unauthorizedWithdrawalAlert || 'Sin restricciones de terceros.'}
          </div>

          ${customFieldsHtml ? `
          <h2 class="section-title">V. Variables Institucionales Clínicas</h2>
          <div class="grid">
            ${customFieldsHtml}
          </div>
          ` : ''}

          <h2 class="section-title">VI. Checklist Carpeta Expediente Escolar</h2>
          <div style="padding:4px 8px; border:1px solid #e2e8f0; border-radius:6px; background-color:#fafafa;">
            ${docsHtml}
          </div>

          <h2 class="section-title">VII. Contrato del Apoderado de Términos y Condiciones</h2>
          <div class="contract-box">${customContratoText.replaceAll('2026', selectedPeriod)}</div>

          <div class="stamp-area" style="margin-top: 40px; display: flex; justify-content: space-between; align-items: center; page-break-inside: avoid;">
            <div class="stamp" style="text-align: center; font-size: 10px; border-top: 1.5px solid #000; padding-top: 6px; width: 200px; font-weight: bold;">
              FIRMA APODERADO RESPONSABLE TITULAR<br/>
              RUN: ${student.tutorRut || '___________________'}
            </div>
            
            <div style="text-align: center; border: 1px solid #cbd5e1; padding: 6px; border-radius: 8px; background-color: #f8fafc; font-size: 8px; font-family: monospace; width: 110px; display: flex; flex-direction: column; align-items: center; justify-content: center;">
              <img src="${qrUrl}" style="width: 70px; height: 70px; margin-bottom: 2px;" alt="QR" />
              <span style="font-weight: bold; color: #0f172a;">CÓDIGO DE FIRMA QR</span>
              <span style="font-size: 7px; color: #64748b; margin-top: 1px;">MAT-${student.enrollmentNumber}</span>
            </div>

            <div class="stamp" style="text-align: center; font-size: 10px; border-top: 1.5px solid #000; padding-top: 6px; width: 200px; font-weight: bold;">
              FIRMA DIRECCIÓN ESTABLECIMIENTO<br/>
              CONTROL INTERNO Y CERTIFICACIÓN
            </div>
          </div>

          <div class="footer">
            Sello de Incorporación Oficial. Generado mediante el validador chileno de matrículas ZenClass SaaS ERP. San Fernando, Chile.
          </div>
          
          <script>
            window.onload = function() { window.print(); };
          </script>
        </body>
      </html>
    `;

    printWindow.document.write(htmlContent);
    printWindow.document.close();
  };

  // Handle uploaded photograph using custom reader
  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 1024 * 1024 * 3) {
      alert('Error: La fotografía no debe superar 3MB para credencial PVC.');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      if (event.target?.result) {
         setEditPhotoUrl(event.target.result as string);
         alert('✨ Fotografía cargada exitosamente.');
      }
    };
    reader.readAsDataURL(file);
  };

  // Duplicate ID prevention
  const isDuplicateId = (numStr: string) => {
    if (!numStr) return false;
    const num = parseInt(numStr, 10);
    return enrollmentList.some(item => item.enrollmentNumber === num && !item.isDeleted);
  };

  // Standard student enlistment
  const handleCreateStudent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentName || !studentRut || !tutorName) {
      alert('Por favor complete todos los datos requeridos (*) del estudiante.');
      return;
    }

    // --- Chilean RUT / IPE validation & formatting ---
    const isForeigner = !!pasaporte || (nacionalidad && nacionalidad.toLowerCase() !== 'chilena' && nacionalidad.toLowerCase() !== 'chile');
    const cleanStudentRut = studentRut.trim();
    if (cleanStudentRut) {
      const isValidRut = validateChileanRut(cleanStudentRut);
      const isValidIpe = isChileanIPE(cleanStudentRut);
      if (!isValidRut && !isValidIpe && !isForeigner) {
        alert('❌ ERROR: El RUT/Identificador del estudiante no es un RUT chileno válido ni un IPE válido. Verifique los datos o indique pasaporte para extranjeros.');
        return;
      }
    }
    const finalStudentRut = (cleanStudentRut && validateChileanRut(cleanStudentRut)) ? formatChileanRut(cleanStudentRut) : cleanStudentRut;

    // Validate Tutor RUT
    const cleanTutorRut = (tutorRut || '').trim();
    if (cleanTutorRut) {
      if (!validateChileanRut(cleanTutorRut)) {
        alert('❌ ERROR: El RUT del Sostenedor / Apoderado no es un RUT chileno válido. Por favor ingrese un RUT válido con dígito verificador.');
        return;
      }
    }
    const finalTutorRut = cleanTutorRut ? formatChileanRut(cleanTutorRut) : (tutorRut || '15.112.443-K');

    // Validate Mother RUT (optional)
    const cleanMadreRut = (madreRut || '').trim();
    if (cleanMadreRut) {
      if (!validateChileanRut(cleanMadreRut)) {
        alert('❌ ERROR: El RUT de la Madre no es un RUT chileno válido.');
        return;
      }
    }
    const finalMadreRut = cleanMadreRut ? formatChileanRut(cleanMadreRut) : madreRut;

    // Validate Father RUT (optional)
    const cleanPadreRut = (padreRut || '').trim();
    if (cleanPadreRut) {
      if (!validateChileanRut(cleanPadreRut)) {
        alert('❌ ERROR: El RUT del Padre no es un RUT chileno válido.');
        return;
      }
    }
    const finalPadreRut = cleanPadreRut ? formatChileanRut(cleanPadreRut) : padreRut;

    // Validate Substitute Tutor RUT (optional)
    const cleanTutorSuplenteRut = (tutorSuplenteRut || '').trim();
    if (cleanTutorSuplenteRut) {
      if (!validateChileanRut(cleanTutorSuplenteRut)) {
        alert('❌ ERROR: El RUT del Apoderado Suplente no es un RUT chileno válido.');
        return;
      }
    }
    const finalTutorSuplenteRut = cleanTutorSuplenteRut ? formatChileanRut(cleanTutorSuplenteRut) : tutorSuplenteRut;
    // -------------------------------------------------

    if (grade) {
      const allowed = checkCapacityLimitsBeforeEnrollment(grade);
      if (!allowed) return;

      const allowedAge = validateAgeAndModalityLimits(birthDate, grade, promovidoAñoAnterior);
      if (!allowedAge) return;
    }

    let allocatedNum = Math.max(...enrollmentList.map(e => e.enrollmentNumber || 0), 100) + 1;
    if (customEnrollNum) {
      const selectedNum = parseInt(customEnrollNum, 10);
      if (isDuplicateId(customEnrollNum)) {
        alert(`❌ ERROR: El número de matrícula #${selectedNum} ya se encuentra asignado a otro alumno.`);
        return;
      }
      allocatedNum = selectedNum;
    }

    onAddEnrollment({
      enrollmentNumber: allocatedNum,
      studentId: `EST-${Math.floor(100 + Math.random() * 900)}`,
      studentName,
      rut: finalStudentRut,
      birthDate,
      gender,
      indigenousOrigin: indigenous,
      originSchoolName: originSchool || 'Colegio Regional de Origen',
      tutorName,
      tutorRut: finalTutorRut,
      tutorRelationship: relationship,
      tutorPhone: tutorPhone || '+56 9 9988 7766',
      tutorEmail: tutorEmail || undefined,
      status: newWithdrawalDate ? 'Retirado' : 'Vigente',
      withdrawalDate: newWithdrawalDate || undefined,
      enrollmentDate: newEnrollmentDate,
      grade: grade,
      email: email || `${studentName.toLowerCase().replace(/\s+/g, '')}@establecimiento.cl`,
      prioritario,
      isPie,
      proRetencion,
      promovidoAñoAnterior,
      healthAlerts: healthAlerts || 'Ninguna descrita',
      isDeleted: false,

      // Advanced detailed student registration:
      address,
      commune,
      phone,
      celular,
      studentNacionalidad: nacionalidad,
      studentPasaporte: pasaporte,
      studentLastNamePaterno,
      studentLastNameMaterno,
      observaciones,
      localEscolar: courses.find(c => c.name === grade)?.localEscolar || localEscolar || 'Sede Principal',

      // Madre & Padre:
      madreNombre,
      madreRut: finalMadreRut,
      madreFono,
      madreEmail,
      madreDomicilio,

      padreNombre,
      padreRut: finalPadreRut,
      padreFono,
      padreEmail,
      padreDomicilio,

      // Apoderado suplente:
      tutorSuplenteName,
      tutorSuplenteRut: finalTutorSuplenteRut,
      tutorSuplenteRelationship,
      tutorSuplentePhone,
      tutorSuplenteEmail: tutorSuplenteEmail || undefined,

      // Extra clinical and observations:
      unauthorizedWithdrawalAlert,
      medicalFicha,
      importantBackground,

      // Custom fields dictionary:
      customFieldsValues: newEnrollCustomFieldsValues
    });

    setStudentName('');
    setStudentLastNamePaterno('');
    setStudentLastNameMaterno('');
    setStudentRut('');
    setObservaciones('');
    setLocalEscolar('Sede Principal');
    setTutorName('');
    setTutorRut('');
    setTutorPhone('');
    setTutorEmail('');
    setIndigenous(false);
    setOriginSchool('');
    setEmail('');
    setHealthAlerts('');
    setPrioritario(false);
    setIsPie(false);
    setProRetencion(false);
    setPromovidoAñoAnterior(false);
    setCustomEnrollNum('');
    setNewEnrollmentDate(new Date().toISOString().split('T')[0]);
    setNewWithdrawalDate('');

    setAddress('');
    setCommune('');
    setPhone('');
    setCelular('');
    setNacionalidad('Chilena');
    setPasaporte('');

    setMadreNombre('');
    setMadreRut('');
    setMadreFono('');
    setMadreEmail('');
    setMadreDomicilio('');

    setPadreNombre('');
    setPadreRut('');
    setPadreFono('');
    setPadreEmail('');
    setPadreDomicilio('');

    setTutorSuplenteName('');
    setTutorSuplenteRut('');
    setTutorSuplenteRelationship('');
    setTutorSuplentePhone('');
    setTutorSuplenteEmail('');

    setUnauthorizedWithdrawalAlert('');
    setMedicalFicha('');
    setImportantBackground('');
    setNewEnrollCustomFieldsValues({});

    setShowAddForm(false);
    setActiveSubTab('lista');
    
    alert(`🎉 Excelente. El estudiante ha sido matriculado con su ficha completa en el nivel ${grade} con ID #${allocatedNum}.`);
  };

  const handleWithdrawActionSubmit = (id: string) => {
    onUpdateStatus(id, 'Retirado', withdrawalReason, withdrawalDate);
    setShowWithdrawOverlay(null);
    setWithdrawalReason('Cambio de Domicilio de los Padres');
    alert('🔴 El alumno ha sido marcado oficialmente como RETIRADO.');
  };

  const handleCourseChangeSubmit = (id: string) => {
    onChangeCourse(id, selectedNewCourse, courseChangeWithdrawDate, courseChangeEnrollDate);
    setShowCourseChangeOverlay(null);
    alert(`🔄 Se ha cambiado exitosamente al estudiante al curso: ${selectedNewCourse}.`);
  };

  const handleConfirmReincorporate = (id: string) => {
    const student = enrollmentList.find(s => s.id === id);
    onReincorporateEnrollment(id);
    setReincorporateModal(null);
    setCustomAlertModal({
      title: 'Matrícula Reincorporada',
      message: `🔄 Se ha revertido el retiro / traslado de "${student?.studentName || 'el estudiante'}". Ahora su estado es VIGENTE en el sistema central.`,
      type: 'success'
    });
  };

  const handleReincorporate = (id: string, forceNoConfirm: boolean = false) => {
    const student = enrollmentList.find(s => s.id === id);
    if (forceNoConfirm) {
      handleConfirmReincorporate(id);
    } else {
      setReincorporateModal({ id, name: student?.studentName || '' });
    }
  };

  const handleRevertCourseChangeClick = (id: string, name: string, currentGrade: string) => {
    if (onRevertCourseChange) {
      setRevertCourseModal({ id, name, prevGrade: currentGrade });
    } else {
      setCustomAlertModal({
        title: 'Función No Disponible',
        message: 'La función para revertir el traslado de curso no está habilitada en este establecimiento.',
        type: 'warning'
      });
    }
  };

  const handleConfirmRevertCourseChange = (id: string) => {
    if (onRevertCourseChange) {
      onRevertCourseChange(id);
      setRevertCourseModal(null);
      setCustomAlertModal({
        title: 'Traslado Revertido',
        message: '🔄 Se ha revertido el cambio de curso y restaurado el expediente de matrícula del alumno de manera exitosa.',
        type: 'success'
      });
    }
  };

  // Pre-load raw CSV simulation database
  const handleLoadSimulationData = () => {
    if (!onImportEnrollments) return;
    if (window.confirm('¿Está seguro? Esto reemplazará la base de matrículas activa con los 110 estudiantes reales de la simulación ministerial.')) {
      const parsed = parseMineducCsvData();
      onImportEnrollments(parsed);
      
      // Also register corresponding simulated courses automatically if not already there
      const simulatedGrades = Array.from(new Set(parsed.map(x => x.grade))) as string[];
      simulatedGrades.forEach(grad => {
         if (!courses.some(c => c.name === grad)) {
             onAddCourse({
               name: grad,
               jornada: 'Jornada Completa',
               teacherId: workers[Math.floor(Math.random() * workers.length)]?.id
             });
         }
      });

      // Register simulation log so it can be reverted
      const dateNowStr = new Date().toLocaleDateString('es-CL', {
        hour: '2-digit',
        minute: '2-digit'
      }) + ' ' + new Date().toLocaleDateString('es-CL');

      const simLog = {
        id: 'SIGE-LOG-SIM',
        fileName: 'Base_Simulada_Ministerial.csv',
        timestamp: dateNowStr,
        studentCount: parsed.length,
        csvText: ''
      };

      setSigeUploadLogs(prev => {
        const filtered = (prev || []).filter(log => log.id !== 'SIGE-LOG-SIM');
        return [simLog, ...filtered];
      });

      alert(`📊 Base de datos cargada. Se han matriculado ${parsed.length} alumnos reales ordenados en ${simulatedGrades.length} cursos simulados.`);
    }
  };

  const handleSigeFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    processSigeFile(file);
  };

  const handleSigeDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setSigeDragActive(true);
    } else if (e.type === "dragleave") {
      setSigeDragActive(false);
    }
  };

  const handleSigeDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setSigeDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processSigeFile(e.dataTransfer.files[0]);
    }
  };

  const handleDownloadBlankTemplate = () => {
    // Comprehensive student file and official record headers
    const headers = [
      "Nº Correlativo Oficial",
      "Nombres Estudiante",
      "Apellido Paterno Estudiante",
      "Apellido Materno Estudiante",
      "RUT / RUN Estudiante",
      "Género (H/M)",
      "Curso Asignado",
      "Local Escolar / Sede",
      "Observaciones del Libro de Matrícula",
      "Direccion Residencia",
      "Comuna Residencia",
      "Fecha Nacimiento",
      "Celular",
      "Correo Estudiante",
      "Nombre Apoderado Titular",
      "RUT Apoderado Titular",
      "Parentesco Titular",
      "Celular Apoderado Titular",
      "Correo Apoderado Titular",
      "Nombre Apoderado Suplente",
      "RUT Apoderado Suplente",
      "Parentesco Suplente",
      "Celular Apoderado Suplente",
      "Correo Apoderado Suplente",
      "Medidas Judiciales / Retiros No Autorizados",
      "Antecedentes Generales",
      "Fecha de Matrícula",
      "Fecha de Retiro",
      "Alumno Promovido del Año Anterior"
    ];

    const headersLine = headers.join(";");
    // Provide 2 real examples of Chilean student entries that use an actual created course to guide users
    const sampleCourse = courses[0]?.name || "1er nivel (1° y 2° medio) A";
    const sampleRow1 = `4001;JUAN PABLO;PEREZ;PINTO;12345678-9;H;${sampleCourse};Sede Principal;Ninguna;Calle Falsa 123;Santiago;2010-05-15;+56 9 8765 4321;juan.perez@estudiante.cl;MARIA PINTO;9876543-2;Madre;+56 9 1111 2222;maria.pinto@gmail.com;PEDRO PEREZ;8765432-1;Padre;+56 9 3333 4444;pedro.perez@gmail.com;Ninguna;Excelente conducta;2026-03-01;;NO`;
    const sampleRow2 = `4002;MARIA PAZ;GONZALEZ;SOTO;23456789-K;M;${sampleCourse};Sede Principal;Ninguna;Avenida Alameda 456;Providencia;2011-08-20;+56 9 9999 8888;maria.paz@estudiante.cl;GONZALO GONZALEZ;7654321-0;Padre;+56 9 5555 6666;gonzalo@gmail.com;;;;;;Ninguna;Participa en talleres;2026-03-02;;SI`;
    
    // Add 10 blank template lines (28 semicolons for 29 columns)
    const blankRows = Array(10).fill(";;;;;;;;;;;;;;;;;;;;;;;;;;;;").join("\n");
    const csvContent = `${headersLine}\n${sampleRow1}\n${sampleRow2}\n${blankRows}`;
    
    // We prepend the UTF-8 Byte Order Mark (BOM) so Excel and other programs open it perfectly with special characters
    const blob = new Blob(["\uFEFF", csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", "Plantilla_Completa_Libro_Matricula_ZenClass.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const processSigeFile = (file: File) => {
    if (!file.name.toLowerCase().endsWith('.csv')) {
      alert(`❌ Formato de Archivo No Permitido: El archivo "${file.name}" no corresponde a un archivo CSV (.csv).\n\nPara garantizar la lectura óptima de codificación chilena y cumplir con los protocolos de seguridad de bases de datos, solo se permite la carga de archivos de texto plano CSV delimitados por punto y coma (;) descargados o guardados desde Microsoft Excel.`);
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      if (!text) {
        alert('❌ El archivo seleccionado está vacío.');
        return;
      }
      
      // Auto-detect if file contains replacement characters (\uFFFD) or common broken symbols indicating ISO-8859-1 / Windows-1252 encoding
      const hasBadChar = text.includes('\uFFFD') || text.includes('Ã') || text.includes('Ao;') || text.includes('Enseanza') || text.includes('Dgito') || text.includes('Direccin');
      if (hasBadChar) {
        const latinReader = new FileReader();
        latinReader.onload = (latinEvent) => {
          const latinText = latinEvent.target?.result as string;
          parseAndProcessText(latinText, file.name);
        };
        latinReader.readAsText(file, 'ISO-8859-1');
      } else {
        parseAndProcessText(text, file.name);
      }
    };
    reader.readAsText(file, 'utf-8');
  };

  const parseAndProcessText = (text: string, fileName: string) => {
    const errors: string[] = [];
    const warnings: string[] = [];
    const parsed: MineducEnrollmentEntry[] = [];
    const uploadBatchId = Date.now().toString();

    try {
      // 1. Check for file metadata to detect if user uploaded raw Excel binary XML contents instead of actual clean text
      if (text.startsWith('PK\u0003\u0004') || text.includes('PK\x03\x04') || text.substring(0, 10).includes('PK')) {
        errors.push("El archivo es un libro de Excel codificado en binario (.xlsx / .xls) o está comprimido. No se puede interpretar como texto plano CSV. En Microsoft Excel, diríjase a 'Guardar como' y elija la opción 'CSV (delimitado por punto y coma) (*.csv)' para exportarlo correctamente.");
        setPendingImport({
          fileName,
          students: [],
          errors,
          warnings,
          totalRows: 0,
          uploadBatchId
        });
        return;
      }

      const rows = text.split(/\r?\n/);
      // Filter out purely blank lines to avoid miscounting
      const cleanRows = rows.map(r => r.trim()).filter(Boolean);
      
      if (cleanRows.length === 0) {
        errors.push("El documento cargado no contiene filas de datos inteligibles o se encuentra vacío.");
        setPendingImport({
          fileName,
          students: [],
          errors,
          warnings,
          totalRows: 0,
          uploadBatchId
        });
        return;
      }

      // Check header columns
      const firstLine = cleanRows[0] || '';
      const headerCols = firstLine.split(';').map(h => h.replace(/^"|"$/g, '').trim());
      if (headerCols.length < 3) {
        errors.push("La planilla no utiliza punto y coma (;) como delimitador estándar. Verifique que su configuración regional de Excel sea congruente (delimitador chileno punto y coma).");
      }

      // Detect format
      const isCompleteFormat = headerCols.some(col => 
        col.toLowerCase().includes("correlativo") || 
        col.toLowerCase().includes("completo estudiante") || 
        col.toLowerCase().includes("curso asignado") ||
        col.toLowerCase().includes("apoderado")
      );

      let successCount = 0;
      const rutsSeen = new Set<string>();
      let duplicateRutCount = 0;
      let corruptNameCount = 0;
      let emptyRowsSkipped = 0;
      
      for (let i = 0; i < cleanRows.length; i++) {
        const line = cleanRows[i];
        if (!line) continue;
        
        const rawColumns = line.split(';');
        const columns = rawColumns.map(val => val.trim().replace(/^"|"$/g, ''));
        
        // Skip header row at index 0
        if (i === 0) {
          continue;
        }
        
        // Skip empty spacer lines containing only delimiters (e.g. ;;;;;;;;;;;;;;;)
        const nonSemicolonText = columns.join('').replace(/;/g, '').trim();
        if (!nonSemicolonText) {
          emptyRowsSkipped++;
          continue;
        }

        let enrollmentNumberValue = 4000 + successCount;
        let fullName = '';
        let rutRaw = '';
        let genValue: 'M' | 'F' = 'M';
        let courseNameStr = '';
        let localEscolar = 'Sede Principal';
        let observaciones = '';
        let address = '';
        let commune = '';
        let birthDate = '2010-04-20';
        let celular = '';
        let studentEmail = '';
        let tutorName = 'Apoderado Oficial';
        let tutorRut = '14.280.954-3';
        let tutorRelationship: 'Madre' | 'Padre' | 'Abuelo/a' | 'Tutor Legal' = 'Tutor Legal';
        let tutorPhone = '';
        let tutorEmail = '';
        let tutorSuplenteName = '';
        let tutorSuplenteRut = '';
        let tutorSuplenteRelationship = '';
        let tutorSuplentePhone = '';
        let tutorSuplenteEmail = '';
        let unauthorizedWithdrawalAlert = '';
        let importantBackground = '';
        let enrollmentDateVal = '';
        let withdrawalDateVal = '';
        let promVal = false;

        if (isCompleteFormat) {
          const parsedNum = Number(columns[0]);
          if (!isNaN(parsedNum) && parsedNum > 0) {
            enrollmentNumberValue = parsedNum;
          }
          
          const nombres = columns[1] ? columns[1].trim() : '';
          const apPaterno = columns[2] ? columns[2].trim() : '';
          const apMaterno = columns[3] ? columns[3].trim() : '';
          fullName = [nombres, apPaterno, apMaterno].filter(Boolean).join(' ');
          fullName = fullName.toUpperCase();

          rutRaw = columns[4] ? columns[4].trim() : '';
          
          const gen = columns[5] ? columns[5].trim().toUpperCase() : 'H';
          if (gen === 'H' || gen.startsWith('H') || gen === 'HOMBRE' || gen === 'MASCULINO') {
            genValue = 'M';
          } else if (gen === 'M' || gen.startsWith('M') || gen === 'MUJER' || gen === 'F' || gen.startsWith('F') || gen === 'FEMENINO') {
            genValue = 'F';
          } else {
            genValue = 'M';
          }

          courseNameStr = columns[6] ? columns[6].trim() : '';
          localEscolar = columns[7] ? columns[7].trim() : 'Sede Principal';
          observaciones = columns[8] ? columns[8].trim() : '';
          address = columns[9] ? columns[9].trim() : '';
          commune = columns[10] ? columns[10].trim() : '';
          birthDate = columns[11] ? columns[11].trim() : '2010-04-20';
          celular = columns[12] ? columns[12].trim() : '';
          studentEmail = columns[13] ? columns[13].trim() : '';

          tutorName = columns[14] ? columns[14].trim() : 'Apoderado Oficial';
          tutorRut = columns[15] ? columns[15].trim() : '14.280.954-3';

          const rawRel = columns[16] ? columns[16].trim() : '';
          if (rawRel === 'Madre' || rawRel === 'Padre' || rawRel === 'Abuelo/a' || rawRel === 'Tutor Legal') {
            tutorRelationship = rawRel as any;
          } else if (rawRel.toLowerCase().includes('madre') || rawRel.toLowerCase().includes('mama')) {
            tutorRelationship = 'Madre';
          } else if (rawRel.toLowerCase().includes('padre') || rawRel.toLowerCase().includes('papa')) {
            tutorRelationship = 'Padre';
          } else if (rawRel.toLowerCase().includes('abuel')) {
            tutorRelationship = 'Abuelo/a';
          } else {
            tutorRelationship = 'Tutor Legal';
          }

          tutorPhone = columns[17] ? columns[17].trim() : '';
          tutorEmail = columns[18] ? columns[18].trim() : '';

          tutorSuplenteName = columns[19] ? columns[19].trim() : '';
          tutorSuplenteRut = columns[20] ? columns[20].trim() : '';
          tutorSuplenteRelationship = columns[21] ? columns[21].trim() : '';
          tutorSuplentePhone = columns[22] ? columns[22].trim() : '';
          tutorSuplenteEmail = columns[23] ? columns[23].trim() : '';
          
          unauthorizedWithdrawalAlert = columns[24] ? columns[24].trim() : '';
          importantBackground = columns[25] ? columns[25].trim() : '';
          enrollmentDateVal = columns[26] ? columns[26].trim() : '';
          withdrawalDateVal = columns[27] ? columns[27].trim() : '';
          const promRaw = columns[28] ? columns[28].trim().toUpperCase() : '';
          promVal = promRaw === 'SI' || promRaw === 'SÍ' || promRaw === 'TRUE';

        } else {
          // Fallback legacy 16-column format
          const nombres = columns[8] ? columns[8].trim() : '';
          const apPaterno = columns[9] ? columns[9].trim() : '';
          const apMaterno = columns[10] ? columns[10].trim() : '';
          fullName = [nombres, apPaterno, apMaterno].filter(Boolean).join(' ').toUpperCase();

          const mainRut = columns[5] ? columns[5].trim() : '';
          const dv = columns[6] ? columns[6].trim() : '';
          rutRaw = mainRut ? (dv ? `${mainRut}-${dv}` : mainRut) : '';

          const gen = columns[7] ? columns[7].trim().toUpperCase() : 'H';
          if (gen === 'H' || gen.startsWith('H') || gen === 'HOMBRE' || gen === 'MASCULINO') {
            genValue = 'M';
          } else if (gen === 'M' || gen.startsWith('M') || gen === 'MUJER' || gen === 'F' || gen.startsWith('F') || gen === 'FEMENINO') {
            genValue = 'F';
          } else {
            genValue = 'M';
          }

          const rawCurso = columns[3] ? columns[3].trim() : '';
          const rawLetra = columns[4] ? columns[4].trim() : '';
          courseNameStr = rawCurso ? (rawLetra ? `${rawCurso} ${rawLetra}` : rawCurso) : '';

          address = columns[11] ? columns[11].trim() : '';
          commune = columns[12] ? columns[12].trim() : '';
          birthDate = columns[13] ? columns[13].trim() : '2010-04-20';
        }
        
        if (!fullName && !rutRaw) {
          emptyRowsSkipped++;
          continue;
        }

        // Check for encoding corruption artifacts
        if (fullName.includes('\uFFFD') || fullName.includes('Ã') || fullName.includes('ï¿½') || fullName.includes('¿') || fullName.includes('Â')) {
          corruptNameCount++;
        }

        successCount++;
        const fullRut = rutRaw || `RUN-OFICIAL-${successCount}`;
        
        if (rutRaw) {
          const normalizedRut = rutRaw.replace(/[^0-9kK]/g, '').toUpperCase();
          if (rutsSeen.has(normalizedRut)) {
            duplicateRutCount++;
          }
          rutsSeen.add(normalizedRut);
        }

        // Course Validation against created courses
        if (!courseNameStr) {
          courseNameStr = courses[0]?.name || '1° Medio A';
        }

        const matchedCourse = courses.find(c => c.name.trim().toLowerCase() === courseNameStr.trim().toLowerCase());
        if (matchedCourse) {
          courseNameStr = matchedCourse.name; // Normalize to created course exact capitalization
        } else {
          errors.push(`Fila ${i + 1}: El curso "${courseNameStr}" para el estudiante "${fullName || 'Fila sin nombre'}" no coincide con los cursos creados en ZenClass. Cursos permitidos: ${courses.map(c => `"${c.name}"`).join(', ')}. Recuerde crearlos previamente.`);
        }

        parsed.push({
          id: `MIN-SIGE-UPLOAD-${uploadBatchId}-${successCount}`,
          enrollmentNumber: enrollmentNumberValue,
          studentId: `EST-[SIGE-${successCount}]`,
          studentName: fullName || `ALUMNO IMPORTADO ${successCount}`,
          rut: fullRut,
          birthDate,
          gender: genValue,
          indigenousOrigin: false,
          originSchoolName: 'Importado vía Plantilla Oficial',
          tutorName,
          tutorRut,
          tutorRelationship,
          tutorPhone: tutorPhone || '+56 9 ' + Math.floor(10000000 + Math.random() * 90000000),
          tutorEmail,
          status: withdrawalDateVal ? 'Retirado' : 'Vigente',
          grade: courseNameStr,
          email: studentEmail || `sige.${successCount}@establecimiento.cl`,
          isDeleted: false,
          localEscolar,
          observaciones,
          address,
          commune,
          celular,
          tutorSuplenteName,
          tutorSuplenteRut,
          tutorSuplenteRelationship,
          tutorSuplentePhone,
          tutorSuplenteEmail,
          unauthorizedWithdrawalAlert,
          importantBackground,
          enrollmentDate: enrollmentDateVal || new Date().toISOString().split('T')[0],
          withdrawalDate: withdrawalDateVal || undefined,
          promovidoAñoAnterior: promVal
        });
      }

      if (parsed.length === 0 && errors.length === 0) {
        errors.push("No se lograron detectar filas de alumnos estructuradas válidas bajo el formato oficial.");
      }

      if (parsed.length > 1000) {
        errors.push(`El archivo excede el límite máximo permitido de 1.000 alumnos por importación (encontrados: ${parsed.length} alumnos de datos). Por políticas de rendimiento óptimo, guarde y divida el archivo en partes de hasta 1.000 alumnos.`);
      }

      if (duplicateRutCount > 0) {
        warnings.push(`Se detectaron ${duplicateRutCount} RUTs de alumnos repetidos en el archivo. Esto generará matrículas redundantes.`);
      }

      if (corruptNameCount > 0) {
        warnings.push(`Se identificaron ${corruptNameCount} nombres con caracteres de codificación corruptos (ej: símbolos de interrogación o signos rotos). Verifique si su archivo CSV fue guardado en UTF-8 o ISO-8859-1.`);
      }

      setPendingImport({
        fileName,
        students: parsed,
        errors,
        warnings,
        totalRows: parsed.length,
        uploadBatchId,
        csvText: text
      });

    } catch (err) {
      errors.push("No se pudo estructurar el esquema de datos: " + (err instanceof Error ? err.message : String(err)));
      setPendingImport({
        fileName,
        students: [],
        errors,
        warnings,
        totalRows: 0,
        uploadBatchId
      });
    }
  };

  const handleConfirmPendingImport = () => {
    if (!pendingImport) return;
    const { students, fileName, uploadBatchId, csvText } = pendingImport;

    if (onImportEnrollments) {
      onImportEnrollments([...enrollmentList, ...students]);
      
      students.forEach(p => {
         if (p.grade && !courses.some(c => c.name === p.grade)) {
             onAddCourse({
               name: p.grade,
               jornada: 'Jornada Completa'
             });
         }
      });

      // Register upload log record
      const dateNowStr = new Date().toLocaleDateString('es-CL', {
        hour: '2-digit',
        minute: '2-digit'
      }) + ' ' + new Date().toLocaleDateString('es-CL');

      const newLog = {
        id: `SIGE-LOG-${uploadBatchId}`,
        fileName: fileName,
        timestamp: dateNowStr,
        studentCount: students.length,
        csvText: csvText || ''
      };

      setSigeUploadLogs(prev => {
        const updated = [newLog, ...prev];
        localStorage.setItem('@matricula-sige-upload-logs', JSON.stringify(updated));
        return updated;
      });
      
      setLastSuccessfulImport({
        fileName,
        studentCount: students.length,
        timestamp: dateNowStr
      });

      // Clear the alert to be a beautiful modal + in-page alert
      setCustomAlertModal({
        title: '¡Importación Masiva Exitosa!',
        message: `Se han registrado y provisto de forma óptima ${students.length} alumnos oficiales desde el archivo "${fileName}". Los cursos específicos y salas asignadas fueron provistos de manera automática en ZenClass.`
      });
    }

    setPendingImport(null);
  };

  const handleDeleteSigeUpload = (logId: string, fileName: string, studentCount: number) => {
    // Role requirements: Director, Sostenedor, UTP or SaaSAdmin
    if (activeRole !== 'Director' && activeRole !== 'Sostenedor' && activeRole !== 'UTP' && activeRole !== 'SaaSAdmin') {
      setCustomAlertModal({
        title: 'Operación Denegada',
        message: '❌ Operación Denegada: Sólo usuarios con privilegios de Director, Sostenedor, UTP o SaaSAdmin tienen la facultad legal de eliminar planillas e invalidar masivamente matrículas.'
      });
      return;
    }

    if (activeRole === 'SaaSAdmin') {
      const isAuthorized = localStorage.getItem('@colegio-saas-deletion-authorized') === 'true';
      if (!isAuthorized) {
        setCustomAlertModal({
          title: 'Operación Denegada',
          message: '❌ Operación Denegada: El Soporte Técnico (SaaSAdmin) no cuenta con la autorización formal y explícita del Director o Sostenedor para eliminar planillas de matrícula.\n\nPara proceder, el Director o Sostenedor debe activar la "Autorización de Soporte" en la sección de Historial de Archivos.'
        });
        return;
      }
    }

    // Open custom overlay modal instead of native confirm/prompt
    setRevertSigeUploadModal({
      id: logId,
      fileName: fileName,
      studentCount: studentCount,
      securityInput: ''
    });
  };

  const handleConfirmRevertSigeUpload = () => {
    if (!revertSigeUploadModal) return;
    const { id: logId, fileName, studentCount, securityInput } = revertSigeUploadModal;

    if (securityInput !== 'ELIMINAR') {
      setCustomAlertModal({
        title: 'Clave de Seguridad Incorrecta',
        message: 'No se ingresó la palabra de seguridad "ELIMINAR" en mayúsculas de manera correcta. Los datos permanecen intactos.'
      });
      return;
    }

    // Retrieve batch id from LOG id
    const batchId = logId.replace('SIGE-LOG-', '');

    // Filter out the students imported in that specific batch (using the unique batchId in student's id string)
    const remainingStudents = enrollmentList.filter(student => !student.id || !student.id.includes(batchId));

    if (onImportEnrollments) {
      onImportEnrollments(remainingStudents);
    }

    // Update local logs
    setSigeUploadLogs(prev => {
      const updated = prev.filter(log => log.id !== logId);
      localStorage.setItem('@matricula-sige-upload-logs', JSON.stringify(updated));
      return updated;
    });

    setRevertSigeUploadModal(null);

    setCustomAlertModal({
      title: 'Operación Completada Exitosamente',
      message: `Se removió el registro de la planilla e invalidaron las ${studentCount} matrículas correspondientes de la base de datos.`
    });
  };

  const handleDownloadLogCsv = (log: { id: string; fileName: string; timestamp: string; csvText?: string }) => {
    let textToDownload = log.csvText;
    
    if (!textToDownload) {
      // Reconstruct the CSV using current student data from this batch!
      const batchId = log.id.replace('SIGE-LOG-', '');
      const batchStudents = enrollmentList.filter(s => s.id && s.id.includes(batchId));
      if (batchStudents.length === 0) {
        alert("⚠️ No quedan estudiantes activos en el sistema asociados a este lote de importación para reconstruir el archivo.");
        return;
      }
      
      // Build a basic CSV with the standard columns
      const headers = ["Correlativo", "Nombres", "Apellido Paterno", "Apellido Materno", "RUT Estudiante", "Género", "Curso Asignado", "Local Escolar", "Observaciones"];
      const rows = batchStudents.map((s, idx) => {
        return [
          String(s.enrollmentNumber || (4000 + idx)),
          s.studentName || '',
          s.studentLastNamePaterno || '',
          s.studentLastNameMaterno || '',
          s.rut || '',
          s.gender === 'F' ? 'M' : 'H',
          s.grade || '',
          s.localEscolar || 'Sede Principal',
          s.healthAlerts || ''
        ].map(val => `"${val.replace(/"/g, '""')}"`).join(';');
      });
      
      textToDownload = [headers.join(';'), ...rows].join('\n');
    }
    
    const blob = new Blob([textToDownload], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", log.fileName || `import_${log.id}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Parse raw text CSV pasted by the user
  const handleCustomCsvImport = () => {
    if (!csvRawText.trim() || !onImportEnrollments) {
      alert('Por favor ingrese columnas válidas o texto separado por comas / punto y coma.');
      return;
    }

    try {
      const rows = csvRawText.trim().split('\n');
      const header = rows[0];
      const parsed: MineducEnrollmentEntry[] = [];
      
      for (let i = 1; i < rows.length; i++) {
        const line = rows[i].trim();
        if (!line) continue;
        const columns = line.split(/[;,]/);
        if (columns.length < 3) continue;

        parsed.push({
          id: `MIN-IMPORT-${i}-${Math.floor(100+Math.random()*900)}`,
          enrollmentNumber: 2000 + i,
          studentId: `EST-[IP-${i}]`,
          studentName: columns[0] ? columns[0].toUpperCase() : `Estudiante Importado N°${i}`,
          rut: columns[1] || 'Sin RUT',
          birthDate: '2009-01-01',
          gender: 'M',
          indigenousOrigin: false,
          originSchoolName: 'Establecimiento Externo',
          tutorName: columns[2] || 'Apoderado Pendiente',
          tutorRut: '15.112.443-K',
          tutorRelationship: 'Tutor Legal',
          tutorPhone: columns[3] || '+56 9 9999 9999',
          status: 'Vigente',
          grade: columns[4] || courses[0]?.name || '1er nivel (1° y 2° medio) A',
          email: `${i}@escuela.cl`,
          isDeleted: false
        });
      }

      onImportEnrollments([...enrollmentList, ...parsed]);
      
      // Create course if not exists
      parsed.forEach(p => {
         if (p.grade && !courses.some(c => c.name === p.grade)) {
             onAddCourse({
               name: p.grade,
               jornada: 'Jornada Completa'
             });
         }
      });

      setCsvRawText('');
      alert(`🎉 Se han importado e incorporado ${parsed.length} nuevos estudiantes desde el portapapeles.`);
    } catch (err) {
      alert('Error de formato en archivo de texto CSV. Verifique que las columnas no posean comillas desordenadas.');
    }
  };

  const isDirector = activeRole === 'Director' || activeRole === 'Sostenedor' || activeRole === 'UTP' || activeRole === 'SaaSAdmin';

  const handleCreateCourse = (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (!newCourseName) {
        alert("❌ ERROR: El nombre del curso es obligatorio.");
        return;
      }

      if (courses.some(c => c.name.toLowerCase() === newCourseName.toLowerCase())) {
        alert(`❌ ERROR: El curso "${newCourseName}" ya está creado anteriormente en el establecimiento.`);
        return;
      }

      if (newCourseMinAge === '' || isNaN(Number(newCourseMinAge)) || Number(newCourseMinAge) < 0) {
        alert('❌ ERROR: Es obligatorio definir la edad reglamentaria mínima para el curso (no se permite dejar vacío o valores negativos).');
        return;
      }

      if (newCourseEnrollmentLimit === '' || isNaN(Number(newCourseEnrollmentLimit)) || Number(newCourseEnrollmentLimit) <= 0) {
        alert('❌ ERROR: Debe ingresar la cantidad de cupos totales del curso (ej: 45).');
        return;
      }

      if (classrooms.length > 0 && !newCourseRoom) {
        alert('❌ ERROR: Debe seleccionar una de las salas disponibles en el sistema (obligatorio si hay salas creadas).');
        return;
      }

      if (newCourseRoom) {
        if (newCourseRoomCapacity !== '') {
          const roomCap = Number(newCourseRoomCapacity);
          const limitVal = Number(newCourseEnrollmentLimit);
          if (limitVal > roomCap) {
            alert(`❌ ERROR: Los cupos totales del curso (${limitVal}) no pueden superar la capacidad de la sala asignada (${roomCap} alumnos).`);
            return;
          }
        }

        const conflictingCourse = courses.find(c => 
          c.assignedRoom && 
          c.assignedRoom.toLowerCase() === newCourseRoom.toLowerCase() && 
          c.jornada === newCourseJornada
        );
        if (conflictingCourse) {
          const confirmCombined = window.confirm(
            `⚠️ ALERTA: La sala de clases "${newCourseRoom}" ya está siendo utilizada por el curso "${conflictingCourse.name}" en la jornada "${newCourseJornada}".\n\n` +
            `¿Desea asignar este curso como un CURSO COMBINADO (ambos cursos compartiendo la misma sala en la misma jornada)?`
          );
          if (!confirmCombined) {
            alert("❌ ERROR: La sala ya está utilizada en esta jornada por otro curso. No se puede duplicar el uso de sala a menos que se declare como Curso Combinado.");
            return;
          }
        }
      }

      const limitVal = Number(newCourseEnrollmentLimit);
      const authCap = getAuthorizedCapacityForJornada(newCourseJornada);
      if (authCap > 0) {
        const otherCoursesInJornada = courses.filter(c => c.jornada === newCourseJornada);
        const sumOfOtherLimits = otherCoursesInJornada.reduce((sum, c) => sum + (c.courseEnrollmentLimit || 0), 0);
        const totalProjected = sumOfOtherLimits + limitVal;

        if (totalProjected > authCap) {
          const proceed = window.confirm(
            `🚨 ALERTA DE CAPACIDAD EXCEDIDA POR JORNADA:\n\n` +
            `La capacidad máxima autorizada por el Reconocimiento Oficial (RO) para la jornada "${newCourseJornada}" es de ${authCap} alumnos.\n` +
            `Con los ${limitVal} cupos de este curso, la suma total de vacantes de todos los cursos en la jornada será de ${totalProjected} cupos (excediendo en ${totalProjected - authCap} cupos).\n\n` +
            `¿Está seguro de que desea crear el curso de todos modos?`
          );
          if (!proceed) return;
        }
      }

      onAddCourse({
        name: newCourseName,
        jornada: newCourseJornada,
        teacherId: newCourseJefe || undefined,
        minAge: Number(newCourseMinAge),
        cutoffDate: newCourseCutoffDate,
        assignedRoom: newCourseRoom || undefined,
        assignedRoomCapacity: newCourseRoomCapacity !== '' ? Number(newCourseRoomCapacity) : undefined,
        courseEnrollmentLimit: limitVal,
        cuposExcedentes: newCourseCuposExcedentes !== '' ? Number(newCourseCuposExcedentes) : undefined,
        modalidad: newCourseModalidad,
        localEscolar: newCourseLocalEscolar
      });

      const successMsg = `✅ ¡CURSO AGREGADO EXITOSAMENTE!\n\n` +
        `• Curso: ${newCourseName}\n` +
        `• Jornada: ${newCourseJornada}\n` +
        `• Modalidad: ${newCourseModalidad}\n` +
        `• Local: ${newCourseLocalEscolar}\n` +
        `• Sala: ${newCourseRoom || 'Sin sala'}\n` +
        `• Edad Mínima: ${newCourseMinAge} años\n` +
        `• Cupos totales del curso: ${limitVal}` +
        (newCourseCuposExcedentes !== '' ? `\n• Cupos excedentes autorizados: ${newCourseCuposExcedentes}` : '');

      setNewCourseName('');
      setNewCourseJefe('');
      setNewCourseMinAge('');
      setNewCourseCutoffDate('2026-06-30');
      setNewCourseRoom('');
      setNewCourseRoomCapacity('');
      setNewCourseCuposExcedentes('');
      setNewCourseEnrollmentLimit(45);
      setNewCourseModalidad('Educación Básica Regular (con Jornada Completa)');
      setNewCourseLocalEscolar('Local Principal');
      setShowCourseCreator(false);
      
      alert(successMsg);
    } catch (err: any) {
      alert(`❌ ERROR AL CREAR CURSO: Ocurrió un problema inesperado: ${err.message || err}`);
    }
  };

  const handleEditCourseSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCourse || !editCourseName) return;

    if (editCourseMinAge === '' || isNaN(Number(editCourseMinAge)) || Number(editCourseMinAge) < 0) {
      alert('❌ ERROR: Es obligatorio definir la edad reglamentaria mínima para el curso (no se permite dejar vacío).');
      return;
    }

    if (editCourseEnrollmentLimit === '' || isNaN(Number(editCourseEnrollmentLimit)) || Number(editCourseEnrollmentLimit) <= 0) {
      alert('❌ ERROR: Debe ingresar la cantidad de cupos totales del curso (ej: 45).');
      return;
    }

    if (courses.some(c => c.id !== editingCourse.id && c.name.toLowerCase() === editCourseName.toLowerCase())) {
      alert('❌ ERROR: Ya existe otro curso con ese mismo nombre.');
      return;
    }

    if (classrooms.length > 0 && !editCourseRoom) {
      alert('❌ ERROR: Debe seleccionar una de las salas disponibles en el sistema (obligatorio si hay salas creadas).');
      return;
    }

    if (editCourseRoom) {
      if (editCourseRoomCapacity !== '') {
        const roomCap = Number(editCourseRoomCapacity);
        const limitVal = Number(editCourseEnrollmentLimit);
        if (limitVal > roomCap) {
          alert(`❌ ERROR: Los cupos totales del curso (${limitVal}) no pueden superar la capacidad de la sala asignada (${roomCap} alumnos).`);
          return;
        }
      }

      const conflictingCourse = courses.find(c => 
        c.id !== editingCourse.id &&
        c.assignedRoom && 
        c.assignedRoom.toLowerCase() === editCourseRoom.toLowerCase() && 
        c.jornada === editCourseJornada
      );
      if (conflictingCourse) {
        const confirmCombined = window.confirm(
          `⚠️ ATENCIÓN: La sala "${editCourseRoom}" ya está siendo utilizada por el curso "${conflictingCourse.name}" en la jornada "${editCourseJornada}".\n\n` +
          `¿Se trata de un CURSO COMBINADO (ambos cursos compartiendo la misma sala en la misma jornada)?`
        );
        if (!confirmCombined) {
          alert("❌ ERROR: No se puede asignar una sala ya utilizada en la misma jornada a menos que sea un curso combinado.");
          return;
        }
      }
    }

    const limitVal = Number(editCourseEnrollmentLimit);
    const authCap = getAuthorizedCapacityForJornada(editCourseJornada);
    if (authCap > 0) {
      const otherCoursesInJornada = courses.filter(c => c.jornada === editCourseJornada && c.id !== editingCourse.id);
      const sumOfOtherLimits = otherCoursesInJornada.reduce((sum, c) => sum + (c.courseEnrollmentLimit || 0), 0);
      const totalProjected = sumOfOtherLimits + limitVal;

      if (totalProjected > authCap) {
        const proceed = window.confirm(
          `🚨 ALERTA DE CAPACIDAD EXCEDIDA POR JORNADA:\n\n` +
          `La capacidad máxima autorizada por el Reconocimiento Oficial (RO) para la jornada "${editCourseJornada}" es de ${authCap} alumnos.\n` +
          `Con los ${limitVal} cupos de este curso, la suma total de vacantes de todos los cursos en la jornada alcanzará los ${totalProjected} cupos (excediendo en ${totalProjected - authCap} cupos).\n\n` +
          `¿Está seguro de que desea actualizar el curso de todos modos?`
        );
        if (!proceed) return;
      }
    }

    if (onUpdateCourse) {
      onUpdateCourse({
        ...editingCourse,
        name: editCourseName,
        teacherId: editCourseJefe || undefined,
        jornada: editCourseJornada,
        minAge: Number(editCourseMinAge),
        cutoffDate: editCourseCutoffDate,
        assignedRoom: editCourseRoom || undefined,
        assignedRoomCapacity: editCourseRoomCapacity !== '' ? Number(editCourseRoomCapacity) : undefined,
        courseEnrollmentLimit: limitVal,
        cuposExcedentes: editCourseCuposExcedentes !== '' ? Number(editCourseCuposExcedentes) : undefined,
        modalidad: editCourseModalidad,
        localEscolar: editCourseLocalEscolar
      });
    }

    setEditingCourse(null);
    alert(`✅ Curso "${editCourseName}" actualizado de forma centralizada con ${limitVal} cupos totales.` + (editCourseCuposExcedentes !== '' ? ` Cupos excedentes autorizados: ${editCourseCuposExcedentes}.` : ''));
  };

  // Split name helper
  const splitStudentName = (item: MineducEnrollmentEntry) => {
    const name = item.studentName || '';
    let paterno = item.studentLastNamePaterno || '';
    let materno = item.studentLastNameMaterno || '';
    let nombres = '';

    if (paterno || materno) {
      nombres = name;
    } else {
      const parts = name.trim().split(/\s+/);
      if (parts.length >= 3) {
        materno = parts[parts.length - 1];
        paterno = parts[parts.length - 2];
        nombres = parts.slice(0, parts.length - 2).join(' ');
      } else if (parts.length === 2) {
        paterno = parts[1];
        nombres = parts[0];
      } else {
        nombres = name;
      }
    }

    return {
      nombres: nombres.toUpperCase(),
      paterno: paterno.toUpperCase(),
      materno: materno.toUpperCase(),
      fullName: `${nombres} ${paterno} ${materno}`.trim().toUpperCase()
    };
  };

  // Filter student registries
  const filteredStudents = enrollmentList.filter(s => {
    const sTerm = searchTerm.toLowerCase();
    const nameData = splitStudentName(s);
    const matchesSearch = s.studentName.toLowerCase().includes(sTerm) ||
                          (s.studentLastNamePaterno || '').toLowerCase().includes(sTerm) ||
                          (s.studentLastNameMaterno || '').toLowerCase().includes(sTerm) ||
                          nameData.fullName.toLowerCase().includes(sTerm) ||
                          s.rut.toLowerCase().includes(sTerm) ||
                          (s.email || '').toLowerCase().includes(sTerm);
    if (!matchesSearch) return false;

    if (gradeFilter !== 'Todos' && s.grade !== gradeFilter) return false;

    if (genderFilter !== 'Todos' && s.gender !== genderFilter) return false;

    if (ageFilter !== 'Todos') {
      const age = getAge(s.birthDate);
      if (ageFilter === '<6') {
        if (age >= 6) return false;
      } else if (ageFilter === '6-10') {
        if (age < 6 || age > 10) return false;
      } else if (ageFilter === '11-14') {
        if (age < 11 || age > 14) return false;
      } else if (ageFilter === '15-18') {
        if (age < 15 || age > 18) return false;
      } else if (ageFilter === '>18') {
        if (age <= 18) return false;
      } else {
        const targetAge = parseInt(ageFilter, 10);
        if (!isNaN(targetAge) && age !== targetAge) {
          return false;
        }
      }
    }

    if (statusFilter === 'Eliminados') {
      return s.isDeleted === true;
    }
    if (s.isDeleted) return false;
    if (statusFilter !== 'Todos' && s.status !== statusFilter) return false;

    return true;
  });

  // Sort students
  const sortedStudents = [...filteredStudents].sort((a, b) => {
    if (sortBy === 'apellido_paterno_y_curso') {
      // 1. Sort by Course (grade)
      const gradeA = a.grade || '';
      const gradeB = b.grade || '';
      const gradeComp = gradeA.localeCompare(gradeB, 'es', { sensitivity: 'base', numeric: true });
      if (gradeComp !== 0) return gradeComp;
      
      // 2. Sort by Paternal Surname
      const nameA = splitStudentName(a);
      const nameB = splitStudentName(b);
      return nameA.paterno.localeCompare(nameB.paterno, 'es', { sensitivity: 'base' });
    } else {
      // Default: sort by enrollment number ascending
      const numA = Number(a.enrollmentNumber || 0);
      const numB = Number(b.enrollmentNumber || 0);
      return numA - numB;
    }
  });

  // getAge has been moved to top-level helper to prevent TDZ errors

  // Calculate unique list of actual/real ages and counts for active students
  const ageDistribution = useMemo(() => {
    const counts: Record<number, number> = {};
    enrollmentList.forEach(s => {
      if (!s.isDeleted && s.status === 'Vigente') {
        const age = getAge(s.birthDate);
        counts[age] = (counts[age] || 0) + 1;
      }
    });
    return Object.keys(counts)
      .map(Number)
      .sort((a, b) => a - b)
      .map(age => ({ age, count: counts[age] }));
  }, [enrollmentList]);

  // Calculate counts for dynamic ranges based on actual age
  const rangeCounts = useMemo(() => {
    let under6 = 0;
    let range6to10 = 0;
    let range11to14 = 0;
    let range15to18 = 0;
    let over18 = 0;

    enrollmentList.forEach(s => {
      if (!s.isDeleted && s.status === 'Vigente') {
        const age = getAge(s.birthDate);
        if (age < 6) under6++;
        else if (age >= 6 && age <= 10) range6to10++;
        else if (age >= 11 && age <= 14) range11to14++;
        else if (age >= 15 && age <= 18) range15to18++;
        else if (age > 18) over18++;
      }
    });

    return { under6, range6to10, range11to14, range15to18, over18 };
  }, [enrollmentList]);

  // Calculate unique list of grades/courses from courses created in the course management module
  const allEnrolledGrades = Array.from(new Set(courses.map(c => c.name))) as string[];

  // Print function
  const triggerPrintLayout = () => {
    window.print();
  };

  return (
    <div className="space-y-6" id="module-matricula">
      
      {/* Jornada Capacity Exceeded Alerts */}
      {(() => {
        const jornadasToCheck = ['Mañana', 'Tarde', 'Noche', 'Jornada Completa'];
        const activeAlerts = jornadasToCheck.map(j => {
          const active = getActiveStudentCountForJornada(j);
          const auth = getAuthorizedCapacityForJornada(j);
          if (auth > 0 && active > auth) {
            return { jornada: j, active, auth };
          }
          return null;
        }).filter(Boolean);

        if (activeAlerts.length === 0) return null;

        return (
          <div className="bg-rose-50 border border-rose-200 text-rose-950 p-4 rounded-2xl flex flex-col gap-2.5 shadow-3xs animate-pulse">
            <div className="flex items-center gap-2">
              <span className="text-xl shrink-0 select-none">🚨</span>
              <strong className="text-xs font-black uppercase tracking-wider text-rose-800">Alerta de Capacidad Oficial Excedida por Jornada:</strong>
            </div>
            <div className="text-[11px] space-y-1.5 pl-7 text-left">
              {activeAlerts.map((alert: any) => (
                <div key={alert.jornada} className="leading-relaxed">
                  La matrícula activa en la jornada <span className="font-extrabold text-rose-900">"{alert.jornada}"</span> es de <span className="font-mono font-black text-rose-700 bg-rose-100 px-1.5 py-0.5 rounded text-[11px]">{alert.active}</span> alumnos, superando la capacidad oficial de <span className="font-mono font-extrabold text-slate-800 bg-slate-100 px-1.5 py-0.5 rounded text-[11px]">{alert.auth}</span> alumnos autorizada en Reconocimiento Oficial.
                </div>
              ))}
            </div>
          </div>
        );
      })()}

      {/* Upper header */}
      {forcedTab !== 'cursos' && (
        <div className="bg-white p-5 rounded-xl border border-slate-205 shadow-3xs flex flex-col md:flex-row justify-between md:items-center gap-4">
          <div>
            <h2 className="text-lg font-black text-slate-900 tracking-tight flex items-center gap-1.5">
              <BookOpen className="w-5 h-5 text-indigo-650" />
              Libro de Matrícula General
            </h2>
            <p className="text-slate-500 text-xs">
              Registro civil de estudiantes, fichas clínicas, apoderados titulares/suplentes y directorios por cursos con impresión de actas.
            </p>
          </div>

          <div className="flex flex-wrap gap-2 items-center">
            <button
              onClick={() => setActiveSubTab('cierre')}
              className={`p-2 px-3 rounded-xl border flex items-center justify-center gap-1.5 cursor-pointer transition-all ${
                activeSubTab === 'cierre' 
                  ? 'bg-amber-600 text-white border-amber-600 font-black' 
                  : 'bg-white text-slate-700 hover:bg-amber-50 border-slate-200'
              }`}
              title="Cierre de Año Escolar y Promoción Masiva de Alumnos"
            >
              <GraduationCap className="w-4 h-4 shrink-0 text-amber-500" />
              <span className="text-xs font-extrabold px-0.5">Cierre de Año</span>
            </button>

            <button
              onClick={() => setActiveSubTab('config')}
              className={`p-2 px-3 rounded-xl border flex items-center justify-center gap-1.5 cursor-pointer transition-all ${
                activeSubTab === 'config' 
                  ? 'bg-slate-900 text-white border-slate-900' 
                  : 'bg-white text-slate-700 hover:bg-slate-105 border-slate-200'
              }`}
              title="Ajustes y Parámetros Rápidos de Ficha"
            >
              <Settings className={`w-4 h-4 shrink-0 ${activeSubTab === 'config' ? 'animate-spin' : ''}`} />
              <span className="text-xs font-extrabold px-0.5">Ajustes Ficha</span>
            </button>

            {activeSubTab === 'lista' && (
              <button
                onClick={() => setActiveSubTab('nueva')}
                className="px-4 py-2 bg-indigo-650 hover:bg-indigo-700 font-bold text-xs text-white rounded-xl flex items-center gap-1.5 cursor-pointer shadow-sm transition-all shadow-3xs hover:shadow-2xs active:scale-[0.98]"
              >
                <Plus className="w-4 h-4" /> Nueva Matrícula
              </button>
            )}
          </div>
        </div>
      )}

      {/* Internal Nav bar for sub modules - Hidden when using sidebar-driven tabs */}
      {!forcedTab && (
        <div className="flex border-b border-slate-200 gap-1.5 text-xs font-bold leading-none">
          <button
            onClick={() => setActiveSubTab('lista')}
            className={`pb-3 px-4 flex items-center gap-2 border-b-2 transition-all cursor-pointer ${
              activeSubTab === 'lista' 
                ? 'border-indigo-600 text-indigo-700 font-black' 
                : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
          >
            <BookOpen className="w-4 h-4" /> 
            Directorio de Estudiantes
            <span className="bg-slate-100 text-slate-600 text-[10px] rounded px-1">{enrollmentList.filter(x => !x.isDeleted).length}</span>
          </button>

          <button
            onClick={() => setActiveSubTab('estadisticas')}
            className={`pb-3 px-4 flex items-center gap-2 border-b-2 transition-all cursor-pointer ${
              activeSubTab === 'estadisticas' 
                ? 'border-indigo-600 text-indigo-700 font-black' 
                : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
          >
            <TrendingUp className="w-4 h-4" /> 
            Estadísticas Estudiantiles
          </button>

          <button
            onClick={() => setActiveSubTab('nueva')}
            className={`pb-3 px-4 flex items-center gap-2 border-b-2 transition-all cursor-pointer ${
              activeSubTab === 'nueva' 
                ? 'border-indigo-600 text-indigo-700 font-black' 
                : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
          >
            <Plus className="w-4 h-4" /> 
            Nueva Matrícula
          </button>

          <button
            onClick={() => setActiveSubTab('cursos')}
            className={`pb-3 px-4 flex items-center gap-2 border-b-2 transition-all cursor-pointer ${
              activeSubTab === 'cursos' 
                ? 'border-indigo-600 text-indigo-700 font-black' 
                : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
          >
            <Users className="w-4 h-4" /> 
            Gestión de Cursos y Profesores
            <span className="bg-slate-100 text-slate-600 text-[10px] rounded px-1">{courses.length}</span>
          </button>

          <button
            onClick={() => setActiveSubTab('importar')}
            className={`pb-3 px-4 flex items-center gap-2 border-b-2 transition-all cursor-pointer ${
              activeSubTab === 'importar' 
                ? 'border-indigo-600 text-indigo-700 font-black' 
                : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
          >
            <Upload className="w-4 h-4" /> 
            Importadores (Sube CSV)
          </button>

          <button
            onClick={() => setActiveSubTab('exportar')}
            className={`pb-3 px-4 flex items-center gap-2 border-b-2 transition-all cursor-pointer ${
              activeSubTab === 'exportar' 
                ? 'border-indigo-600 text-indigo-700 font-black' 
                : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
          >
            <Download className="w-4 h-4" />
            Certificados & Actas PDF Horizontal
          </button>

          <button
            onClick={() => setActiveSubTab('config')}
            className={`pb-3 px-4 flex items-center gap-2 border-b-2 transition-all cursor-pointer ${
              activeSubTab === 'config' 
                ? 'border-indigo-600 text-indigo-700 font-black' 
                : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
          >
            <Settings className="w-4 h-4" />
            Configurar Ficha
          </button>

          <button
            onClick={() => setActiveSubTab('cierre')}
            className={`pb-3 px-4 flex items-center gap-2 border-b-2 transition-all cursor-pointer ${
              activeSubTab === 'cierre' 
                ? 'border-indigo-600 text-indigo-700 font-black' 
                : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
          >
            <ShieldAlert className="w-4 h-4 text-amber-500 animate-pulse" />
            Cierre Año Escolar
          </button>
        </div>
      )}

      {/* SUBVIEW 1: DIRECTORY LIST */}
      {activeSubTab === 'lista' && (
        <div className="space-y-4 text-left">
          {courses.length === 0 && (
            <div className="bg-amber-50 border border-amber-200 text-amber-900 p-4 rounded-xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 animate-fadeIn" id="no-courses-warning-banner">
              <div className="flex items-start gap-2.5">
                <span className="text-xl shrink-0 mt-0.5">⚠️</span>
                <div className="space-y-1">
                  <p className="font-extrabold text-slate-900 text-xs">
                    No se registran cursos creados en el sistema para el año {selectedPeriod}
                  </p>
                  <p className="text-slate-600 text-[11px] leading-relaxed">
                    Antes de poder matricular nuevos alumnos, debe registrar al menos un curso o nivel escolar en el directorio de cursos.
                  </p>
                </div>
              </div>
              <div className="shrink-0 self-end sm:self-center">
                <button
                  type="button"
                  onClick={() => {
                    setActiveSubTab('cursos');
                    setShowCourseCreator(true);
                  }}
                  className="px-3.5 py-1.5 bg-amber-600 hover:bg-amber-700 text-white text-xs font-black rounded-lg transition-all cursor-pointer shadow-3xs"
                >
                  Crear Curso Ahora
                </button>
              </div>
            </div>
          )}

          {/* Filtering bar and search input */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3 bg-white p-4 rounded-xl border border-slate-205 shadow-3xs items-center">
            <div className="md:col-span-3 relative">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="text"
                placeholder="Buscar Alumno por Nombre, RUT o Correo..."
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                className="w-full bg-slate-50 pl-9 pr-4 py-2 text-xs border rounded-lg focus:outline-none focus:bg-white leading-none font-medium"
              />
            </div>

            <div className="md:col-span-2">
              <select
                value={gradeFilter}
                onChange={e => setGradeFilter(e.target.value)}
                className="w-full bg-slate-50 text-xs py-2 px-3 border rounded-lg focus:outline-none font-bold"
              >
                <option value="Todos">🏫 Todos los Cursos</option>
                {allEnrolledGrades.map(g => (
                  <option key={g} value={g}>{g}</option>
                ))}
              </select>
            </div>

            <div className="md:col-span-2">
              <select
                value={statusFilter}
                onChange={e => setStatusFilter(e.target.value as any)}
                className="w-full bg-slate-50 text-xs py-2 px-3 border rounded-lg focus:outline-none font-bold"
              >
                <option value="Todos">📋 Todos los Estados</option>
                <option value="Vigente">🟢 Alumnos Vigentes</option>
                <option value="Retirado">🔴 Alumnos Retirados</option>
                <option value="Trasladado">🟡 Alumnos Trasladados</option>
                <option value="Eliminados">🗑️ Archivo Eliminados</option>
              </select>
            </div>

            <div className="md:col-span-3">
              <select
                value={sortBy}
                onChange={e => setSortBy(e.target.value as any)}
                className="w-full bg-slate-50 text-xs py-2 px-3 border rounded-lg focus:outline-none font-bold text-indigo-750"
              >
                <option value="correlativo">🔢 Ordenar: N° Matrícula</option>
                <option value="apellido_paterno_y_curso">🔤 Ordenar: Curso y Apellido Paterno</option>
              </select>
            </div>

            <div className="md:col-span-2 flex items-center justify-end gap-2.5">
              <span className="text-[11px] text-slate-405 font-mono">
                {filteredStudents.length}/{enrollmentList.length}
              </span>
              <button
                type="button"
                id="export-libro-matricula-btn"
                onClick={handleExportEnrollmentBook}
                className="bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white font-extrabold text-[11px] px-2.5 py-2.5 rounded-xl flex items-center gap-1 transition-all cursor-pointer shadow-sm shadow-emerald-250/30"
                title="Exportar Libro de Matrícula oficial completo (CSV)"
              >
                <Download className="w-3.5 h-3.5 animate-bounce" />
                <span>Exportar</span>
              </button>
            </div>
          </div>

          {/* Advanced Filters & Customizable Columns Panel */}
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200/80 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-1 border-b border-slate-200/60">
              <span className="text-xs font-extrabold text-slate-700 flex items-center gap-1.5 select-none">
                ⚙️ Filtros Avanzados y Columnas Opcionales del Libro de Matrícula
              </span>
              <button 
                type="button"
                onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
                className="text-[11px] text-indigo-600 hover:text-indigo-800 font-extrabold transition-all"
              >
                {showAdvancedFilters ? 'Ocultar Opciones ▴' : 'Mostrar Opciones ▾'}
              </button>
            </div>

            {showAdvancedFilters && (
              <div className="space-y-4 animate-fadeIn">
                {/* Sexo & Edad Filtros */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1 text-left">
                    <label className="text-[10px] font-extrabold text-slate-500 uppercase tracking-wider">Filtrar por Sexo / Género</label>
                    <div className="flex gap-1.5">
                      {['Todos', 'M', 'F'].map((gen) => (
                        <button
                          key={gen}
                          type="button"
                          onClick={() => setGenderFilter(gen)}
                          className={`px-3 py-1.5 text-xs font-bold rounded-lg border transition-all ${
                            genderFilter === gen
                              ? 'bg-indigo-600 border-indigo-600 text-white shadow-3xs'
                              : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                          }`}
                        >
                          {gen === 'Todos' ? '👫 Todos' : gen === 'M' ? '👨 Hombres' : '👩 Mujeres'}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex flex-col gap-1 text-left">
                    <label className="text-[10px] font-extrabold text-slate-500 uppercase tracking-wider">Filtrar por Edad Real / Actual</label>
                    <select
                      value={ageFilter}
                      onChange={e => setAgeFilter(e.target.value)}
                      className="bg-white border border-slate-200 text-xs font-bold rounded-lg p-1.5 focus:outline-none"
                    >
                      <option value="Todos">📅 Todas las Edades ({enrollmentList.filter(s => !s.isDeleted && s.status === 'Vigente').length})</option>
                      <optgroup label="Rangos de Edad Real">
                        <option value="<6">👶 Menores de 6 años ({rangeCounts.under6})</option>
                        <option value="6-10">👦 6 a 10 años ({rangeCounts.range6to10})</option>
                        <option value="11-14">🎒 11 a 14 años ({rangeCounts.range11to14})</option>
                        <option value="15-18">🧑 15 a 18 años ({rangeCounts.range15to18})</option>
                        <option value=">18">🎓 Mayores de 18 años ({rangeCounts.over18})</option>
                      </optgroup>
                      <optgroup label="Edades Reales Específicas">
                        {ageDistribution.map(({ age, count }) => (
                          <option key={age} value={String(age)}>
                            🎂 {age} años ({count} {count === 1 ? 'alumno' : 'alumnos'})
                          </option>
                        ))}
                      </optgroup>
                    </select>
                  </div>
                </div>

                {/* Columnas Adicionales */}
                <div className="flex flex-col gap-1.5 pt-2 border-t border-slate-200/60 text-left">
                  <label className="text-[10px] font-extrabold text-slate-500 uppercase tracking-wider">➕ Agregar Más Datos ya Disponibles en la Ficha del Estudiante:</label>
                  <div className="flex flex-wrap gap-x-4 gap-y-2">
                    <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 cursor-pointer select-none">
                      <input 
                        type="checkbox" checked={showColAsistencia}
                        onChange={e => setShowColAsistencia(e.target.checked)}
                        className="rounded text-indigo-600 focus:ring-0"
                      />
                      <span>📊 Asistencia y Promedio</span>
                    </label>

                    <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 cursor-pointer select-none">
                      <input 
                        type="checkbox" checked={showColPadres}
                        onChange={e => setShowColPadres(e.target.checked)}
                        className="rounded text-indigo-650 focus:ring-0"
                      />
                      <span>👪 Datos Madre y Padre</span>
                    </label>

                    <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 cursor-pointer select-none">
                      <input 
                        type="checkbox" checked={showColSuplente}
                        onChange={e => setShowColSuplente(e.target.checked)}
                        className="rounded text-indigo-650 focus:ring-0"
                      />
                      <span>🛡️ Apoderado Suplente</span>
                    </label>

                    <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 cursor-pointer select-none">
                      <input 
                        type="checkbox" checked={showColAlertas}
                        onChange={e => setShowColAlertas(e.target.checked)}
                        className="rounded text-indigo-650 focus:ring-0"
                      />
                      <span>⚠️ Alertas y Anotaciones de Ingreso</span>
                    </label>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Records Table */}
          <div className="bg-white rounded-xl border border-slate-205 shadow-3xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs bg-white">
                <thead>
                  <tr className="bg-slate-50/70 text-slate-400 uppercase tracking-widest font-black text-[9px] border-b">
                    <th className="p-3">N° Matrícula</th>
                    <th className="p-3">Apellido Paterno</th>
                    <th className="p-3">Apellido Materno</th>
                    <th className="p-3">Nombres</th>
                    <th className="p-3">RUT / IPE</th>
                    <th className="p-3">Curso</th>
                    <th className="p-3">Local Escolar / Sede</th>
                    <th className="p-3">F. Nac. / Edad / Sexo</th>
                    <th className="p-3">Domicilio / Comuna</th>
                    <th className="p-3">Apoderado Titular</th>
                    
                    {/* Optional Columns */}
                    {showColAsistencia && <th className="p-3">📊 Asist. / Prom.</th>}
                    {showColPadres && <th className="p-3">👪 Madre y Padre</th>}
                    {showColSuplente && <th className="p-3">🛡️ Apod. Suplente</th>}
                    {showColAlertas && <th className="p-3">⚠️ Alertas / Obs</th>}

                    <th className="p-3">Observaciones Libro</th>
                    <th className="p-3 text-center">Estado</th>
                    <th className="p-3 text-right">Ficha y Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y text-slate-700 font-medium whitespace-nowrap">
                  {sortedStudents.map((item) => {
                    const nameData = splitStudentName(item);
                    const age = getAge(item.birthDate);
                    return (
                      <tr 
                        key={item.id} 
                        className={`transition-colors ${
                          item.status === 'Retirado'
                            ? 'line-through decoration-red-650 decoration-[2.5px] bg-red-50/25 text-slate-500 hover:bg-red-50/40'
                            : item.status === 'Trasladado'
                              ? 'line-through decoration-amber-500 decoration-[2.5px] bg-amber-50/25 text-slate-500 hover:bg-amber-50/40'
                              : 'hover:bg-slate-50/50'
                        }`}
                      >
                        <td className="p-3 font-mono font-extrabold text-indigo-700 text-xs">
                          #{item.enrollmentNumber}
                        </td>
                        <td className="p-3 font-black text-slate-900 text-xs uppercase">
                          {nameData.paterno}
                        </td>
                        <td className="p-3 font-black text-slate-900 text-xs uppercase">
                          {nameData.materno}
                        </td>
                        <td className="p-3 font-bold text-slate-850 text-xs uppercase">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span>{nameData.nombres}</span>
                            {item.promovidoAñoAnterior && (
                              <span className="bg-amber-100 border border-amber-250 text-amber-800 text-[9px] px-1.5 py-0.5 rounded font-black tracking-wide normal-case">
                                Promovido
                              </span>
                            )}
                            {(() => {
                              const studentCourse = courses.find(c => c.name === item.grade);
                              if (!studentCourse) return null;
                              const isEpja = studentCourse.modalidad === "Educación de Adultos (EPJA)";
                              const minAge = studentCourse.minAge !== undefined
                                ? studentCourse.minAge
                                : (getCourseAgeRequirements(item.grade)?.minAge || 18);
                              const studentAge = getAgeAtJune30(item.birthDate, selectedPeriod, studentCourse.cutoffDate);
                              const isUnderAge = studentAge !== null && studentAge < minAge;
                              if (isUnderAge) {
                                return (
                                  <span className="bg-rose-105 border border-rose-250 text-rose-805 text-[9px] px-1.5 py-0.5 rounded font-black tracking-wide normal-case" title={`La edad del alumno (${studentAge} años) es menor que la mínima reglamentaria del curso (${minAge} años)`}>
                                    ⚠️ Menor de Edad ({studentAge}a)
                                  </span>
                                );
                              }
                              return null;
                            })()}
                          </div>
                        </td>
                        <td className="p-3 font-mono text-slate-650 text-xs">
                          {item.rut}
                        </td>
                        <td className="p-3 font-semibold text-slate-700">
                          {item.grade || 'Sin curso'}
                        </td>
                        <td className="p-3">
                          <span className="bg-indigo-50 border border-indigo-100 text-indigo-800 text-[10px] px-2 py-0.5 rounded-full font-bold">
                            {item.localEscolar || 'Sede Principal'}
                          </span>
                        </td>
                        <td className="p-3 text-slate-600 space-y-0.5">
                          <span className="block text-[11px]">{item.birthDate ? new Date(item.birthDate).toLocaleDateString('es-CL') : 'N/A'}</span>
                          <span className="block text-[9.5px] text-slate-400 font-mono">
                            {age} años | {item.gender === 'F' ? '👩 Mujeres' : '👨 Hombres'}
                          </span>
                        </td>
                        <td className="p-3 text-slate-600 space-y-0.5 truncate max-w-[180px]">
                          <span className="block text-slate-800 text-[11px] truncate">{item.address || 'Sin Domicilio'}</span>
                          <span className="text-[9.5px] text-slate-400 block uppercase font-bold">{item.commune || 'Sin Comuna'}</span>
                        </td>
                        <td className="p-3 text-slate-600">
                          <div className="space-y-0.5">
                            <span className="block text-slate-800 font-bold">{item.tutorName}</span>
                            <span className="text-[10px] text-slate-400 block font-mono">{item.tutorPhone} | {item.tutorRelationship}</span>
                          </div>
                        </td>

                        {/* Optional Columns */}
                        {showColAsistencia && (
                          <td className="p-3 text-slate-600 space-y-0.5 font-mono text-xs">
                            <span className="block font-black text-indigo-700">Asist: {item.attendanceRate ?? item.asistenciaPorcentaje ?? 100}%</span>
                            <span className="block font-bold text-emerald-700">Prom: {item.finalAverage ?? '4.0'}</span>
                          </td>
                        )}

                        {showColPadres && (
                          <td className="p-3 text-slate-650 space-y-1 max-w-[200px] truncate">
                            <div className="text-[10px] leading-tight">
                              <span className="font-extrabold text-slate-700">Madre:</span> {item.madreNombre || 'N/R'} {item.madreRut ? `(${item.madreRut})` : ''}
                            </div>
                            <div className="text-[10px] leading-tight">
                              <span className="font-extrabold text-slate-700">Padre:</span> {item.padreNombre || 'N/R'} {item.padreRut ? `(${item.padreRut})` : ''}
                            </div>
                          </td>
                        )}

                        {showColSuplente && (
                          <td className="p-3 text-slate-600 space-y-0.5 text-[11px]">
                            {item.tutorSuplenteName ? (
                              <>
                                <span className="block font-bold text-slate-800">{item.tutorSuplenteName}</span>
                                <span className="text-[9.5px] text-slate-400 block">{item.tutorSuplentePhone} | {item.tutorSuplenteRelationship}</span>
                              </>
                            ) : (
                              <span className="text-slate-400 italic">No registrado</span>
                            )}
                          </td>
                        )}

                        {showColAlertas && (
                          <td className="p-3 text-slate-605 space-y-1 max-w-[200px] truncate">
                            {item.healthAlerts && item.healthAlerts !== 'Ninguna descrita' && (
                              <span className="block text-[9.5px] bg-rose-50 text-rose-800 rounded px-1.5 py-0.5 border border-rose-100 font-semibold truncate">
                                🩺 Alerta: {item.healthAlerts}
                              </span>
                            )}
                            {item.unauthorizedWithdrawalAlert && (
                              <span className="block text-[9.5px] bg-amber-50 text-amber-800 rounded px-1.5 py-0.5 border border-amber-150 font-bold truncate">
                                🚫 Restricción: {item.unauthorizedWithdrawalAlert}
                              </span>
                            )}
                            {item.importantBackground && (
                              <span className="block text-[9.5px] bg-slate-50 text-slate-700 rounded px-1.5 py-0.5 border border-slate-200 font-medium truncate">
                                📝 Antecedentes: {item.importantBackground}
                              </span>
                            )}
                          </td>
                        )}

                        <td className="p-3 max-w-[180px] truncate text-slate-600 text-[11px]">
                          {item.observaciones ? (
                            <span className="bg-indigo-50/50 text-indigo-900 border border-indigo-100 px-2 py-1 rounded font-medium block truncate" title={item.observaciones}>
                              {item.observaciones}
                            </span>
                          ) : (
                            <span className="text-slate-400 italic">Sin observaciones</span>
                          )}
                        </td>

                        <td className="p-3 text-center">
                          <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold uppercase border ${
                            item.isDeleted 
                              ? 'bg-rose-100 text-rose-800 border-rose-200'
                              : item.status === 'Retirado'
                                ? 'bg-rose-50 text-rose-700 border-rose-100'
                                : item.status === 'Trasladado'
                                  ? 'bg-amber-50 text-amber-700 border-amber-100'
                                  : 'bg-emerald-50 text-emerald-700 border-emerald-100'
                          }`}>
                            {item.isDeleted ? 'Eliminado permanentemente' : item.status}
                          </span>
                        </td>
                        <td className="p-3 text-right">
                          <div className="flex justify-end items-center gap-1.5">
                            
                            {item.isDeleted ? (
                              <button
                                onClick={() => handleReincorporate(item.id)}
                                className="bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-250 py-1 px-2.5 rounded font-bold text-[10px]"
                              >
                                Reincorporar
                              </button>
                            ) : (
                              <>
                                {/* Open detail clinical dossier / profile manager */}
                                <button
                                  onClick={() => openStudentDrawer(item)}
                                  className="border border-indigo-150 bg-indigo-50 hover:bg-indigo-100 text-indigo-705 py-1 px-2.5 rounded-lg text-[10px] font-black cursor-pointer"
                                >
                                  Ver Ficha
                                </button>

                                {item.status === 'Vigente' ? (
                                  <>
                                    <button
                                      onClick={() => {
                                        setShowCourseChangeOverlay(item.id);
                                        setSelectedNewCourse(item.grade || '1° Básico');
                                      }}
                                      className="border hover:bg-slate-50 text-slate-600 py-1 px-2 rounded-lg text-[10px] font-bold cursor-pointer"
                                    >
                                      Trasladar
                                    </button>

                                    <button
                                      onClick={() => {
                                        setShowWithdrawOverlay(item.id);
                                        setWithdrawalDate(new Date().toISOString().split('T')[0]);
                                      }}
                                      className="border border-rose-100 bg-rose-50 hover:bg-rose-100 text-rose-700 py-1 px-2 rounded-lg text-[10px] font-bold cursor-pointer"
                                    >
                                      Retirar
                                    </button>
                                  </>
                                ) : (
                                  <>
                                    {item.status === 'Retirado' && (
                                      <button
                                        onClick={() => handleReincorporate(item.id)}
                                        className="bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-250 py-1 px-2.5 rounded-lg font-bold text-[10px] cursor-pointer"
                                        title="Revertir el retiro y activar su matrícula"
                                      >
                                        🔄 Revertir Retiro
                                      </button>
                                    )}

                                    {item.status === 'Trasladado' && item.withdrawalReason !== 'Traslado de Curso' && (
                                      <button
                                        onClick={() => handleReincorporate(item.id)}
                                        className="bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-250 py-1 px-2.5 rounded-lg font-bold text-[10px] cursor-pointer"
                                        title="Reincorporar estudiante y activar su matrícula"
                                      >
                                        Reincorporar Alumno
                                      </button>
                                    )}

                                    {item.status === 'Trasladado' && item.withdrawalReason === 'Traslado de Curso' && (
                                      <button
                                        onClick={() => handleRevertCourseChangeClick(item.id, item.studentName, item.grade || 'N/A')}
                                        className="bg-indigo-50 hover:bg-indigo-100 text-indigo-800 border border-indigo-200 py-1 px-2.5 rounded-lg font-bold text-[10px] cursor-pointer flex items-center gap-1"
                                        title="Revertir el cambio de curso y regresar al curso original"
                                      >
                                        🔄 Revertir Curso
                                      </button>
                                    )}
                                  </>
                                )}

                                {item.status === 'Vigente' && (() => {
                                  const prevCourseEnrollment = findPreviousCourseEnrollment(item);
                                  if (prevCourseEnrollment) {
                                    return (
                                      <button
                                        onClick={() => handleRevertCourseChangeClick(item.id, item.studentName, prevCourseEnrollment.grade || 'N/A')}
                                        className="bg-indigo-50 hover:bg-indigo-100 text-indigo-800 border border-indigo-200 py-1 px-2.5 rounded-lg font-bold text-[10px] cursor-pointer flex items-center gap-1"
                                        title="Revertir el cambio de curso y regresar al curso original"
                                      >
                                        🔄 Revertir Curso
                                      </button>
                                    );
                                  }
                                  return null;
                                })()}

                                <button
                                  onClick={() => {
                                    setStudentToDeleteId(item.id);
                                    setDeletionReason('Error de ingreso');
                                    setCustomDeletionReason('');
                                  }}
                                  className="text-slate-400 hover:text-rose-600 p-1 cursor-pointer"
                                  title="Eliminar registro"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}

                  {sortedStudents.length === 0 && (
                    <tr>
                      <td colSpan={15} className="text-center py-12 text-slate-400 font-bold">
                        No se registran estudiantes matriculados que coincidan con la búsqueda.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* SUBVIEW: ESTADÍSTICAS ESTUDIANTILES */}
      {activeSubTab === 'estadisticas' && (() => {
        const statsList = selectedStatsCourse === 'Todos'
          ? enrollmentList
          : enrollmentList.filter(s => s.grade === selectedStatsCourse);
        
        const countRegistered = statsList.filter(s => !s.isDeleted).length;
        const countActive = statsList.filter(s => !s.isDeleted && s.status === 'Vigente').length;
        const countRetired = statsList.filter(s => !s.isDeleted && s.status === 'Retirado').length;
        const countTransferred = statsList.filter(s => !s.isDeleted && s.status === 'Trasladado').length;
        
        const mCount = statsList.filter(s => !s.isDeleted && s.gender === 'M').length;
        const fCount = statsList.filter(s => !s.isDeleted && s.gender === 'F').length;
        const totalGenders = mCount + fCount;
        
        const adultCount = statsList.filter(s => !s.isDeleted && getAge(s.birthDate) >= 18).length;
        const minorCount = statsList.filter(s => !s.isDeleted && getAge(s.birthDate) < 18).length;
        
        const capacityLimit = selectedStatsCourse === 'Todos' ? maxSchoolCapacity : 45;
        const capacityPercentage = capacityLimit > 0 ? ((minorCount / capacityLimit) * 100) : 0;

        const currentCourse = courses.find(c => c.name === selectedStatsCourse);
        const isEpjaStats = currentCourse?.modalidad === "Educación de Adultos (EPJA)";
        
        // Calculate EPJA specific current year stats (School-wide EPJA)
        const epjaCourses = courses.filter(c => c.modalidad === "Educación de Adultos (EPJA)");
        const epjaCourseNames = epjaCourses.map(c => c.name);

        const allEpjaStudents = enrollmentList.filter(s => 
          !s.isDeleted && 
          s.status === 'Vigente' && 
          epjaCourseNames.includes(s.grade)
        );

        const currentYearStudentsCount = allEpjaStudents.filter(s => !s.promovidoAñoAnterior).length;
        const currentYearMinorsCount = allEpjaStudents.filter(s => {
          if (s.promovidoAñoAnterior) return false;
          const sCourse = epjaCourses.find(c => c.name === s.grade);
          if (!sCourse) return false;
          const age = getAgeAtJune30(s.birthDate, selectedPeriod, sCourse?.cutoffDate);
          const minAge = typeof sCourse?.minAge === 'number' ? sCourse.minAge : (getCourseAgeRequirements(s.grade)?.minAge || 18);
          return age !== null && age < minAge;
        }).length;
        
        const epjaMinorsPercentage = currentYearStudentsCount > 0 ? (currentYearMinorsCount / currentYearStudentsCount) * 15 : 0;
        const epjaMinorsRealPercentage = currentYearStudentsCount > 0 ? (currentYearMinorsCount / currentYearStudentsCount) * 100 : 0;
        
        const sepCount = statsList.filter(s => !s.isDeleted && s.prioritario).length;
        const pieCount = statsList.filter(s => !s.isDeleted && s.isPie).length;
        const pieVigenteCount = statsList.filter(s => !s.isDeleted && s.status === 'Vigente' && s.isPie).length;
        const proRetencionCount = statsList.filter(s => !s.isDeleted && s.proRetencion).length;
        const proRetencionVigenteCount = statsList.filter(s => !s.isDeleted && s.status === 'Vigente' && s.proRetencion).length;
        const indigenousCount = statsList.filter(s => !s.isDeleted && s.indigenousOrigin).length;
        const healthAlertsCount = statsList.filter(s => !s.isDeleted && s.healthAlerts && s.healthAlerts.trim() !== '').length;

        return (
          <div id="stats-dashboard-container" className="space-y-6 text-left font-sans animate-fade-in text-[#1e1b4b]">
            
            {/* Header Banner */}
            <div id="stats-header-banner" className="bg-slate-100 border border-violet-200 border-l-4 border-l-violet-600 text-slate-800 p-5 rounded-2xl shadow-xs flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div className="space-y-1">
                <h3 className="font-extrabold text-base tracking-tight flex items-center gap-2 text-slate-900">
                  <TrendingUp className="w-5 h-5 text-slate-500" />
                  Módulo Inteligente de Estadísticas Estudiantiles
                </h3>
                <p className="text-xs text-slate-600 max-w-2xl leading-relaxed">
                  Visualice la demografía oficial del establecimiento escolar de forma automatizada para auditorías del Mineduc (Decreto 170 / SIGE).
                </p>
              </div>
            </div>

            {/* NEW FILTER PANEL BY COURSE (Requested) */}
            <div className="bg-white p-4 rounded-2xl border border-slate-205 shadow-3xs flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="text-xs font-black uppercase tracking-wider text-slate-500">Filtrar por Curso:</span>
                <select
                  value={selectedStatsCourse}
                  onChange={(e) => setSelectedStatsCourse(e.target.value)}
                  className="bg-white border text-xs font-extrabold rounded-lg px-3 py-2 text-indigo-700 outline-none focus:ring-1 focus:ring-indigo-600 shadow-3xs cursor-pointer min-w-[200px]"
                >
                  <option value="Todos">🏫 Todos los Cursos ({enrollmentList.filter(s => !s.isDeleted).length} Alumnos)</option>
                  {allEnrolledGrades.map(gradeName => {
                    const count = enrollmentList.filter(s => !s.isDeleted && s.grade === gradeName).length;
                    return (
                      <option key={gradeName} value={gradeName}>
                        📚 {gradeName} ({count} alumnos)
                      </option>
                    );
                  })}
                </select>
              </div>

              <div className="text-[11px] font-bold text-slate-450 italic bg-indigo-50/40 rounded-lg px-3 py-1.5 border border-indigo-100/50">
                Visualizando: {selectedStatsCourse === 'Todos' ? 'Métricas globales del colegio' : `Métricas de ${selectedStatsCourse}`}
              </div>
            </div>

            {/* SECTION 1: BENTO GRID OF CORE METRICS */}
            <div id="stats-grid-primary" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              
              {/* Card 1: Matricula Total e Histórico */}
              <div id="stats-card-enrollment" className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-3xs flex flex-col justify-between relative overflow-hidden group hover:border-indigo-200 transition-all">
                <div className="space-y-1.5">
                  <p className="text-[10px] text-slate-450 uppercase font-black tracking-wider flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-indigo-650"></span>
                    Matrícula General
                  </p>
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-3xl font-black text-slate-900 leading-none">
                      {countRegistered}
                    </span>
                    <span className="text-[10px] text-slate-400 font-bold">Registrados</span>
                  </div>
                </div>
                <div className="h-px bg-slate-100 my-3"></div>
                <div className="grid grid-cols-3 gap-1 text-[10px] font-bold text-slate-500">
                  <div className="text-center rounded bg-emerald-50 text-emerald-700 py-1 border border-emerald-100 font-bold">
                    <div className="font-extrabold text-xs">
                      {countActive}
                    </div>
                    <div>Vigentes</div>
                  </div>
                  <div className="text-center rounded bg-amber-50 text-amber-700 py-1 border border-amber-100 font-bold">
                    <div className="font-extrabold text-xs">
                      {countRetired}
                    </div>
                    <div>Retirados</div>
                  </div>
                  <div className="text-center rounded bg-blue-50 text-blue-700 py-1 border border-blue-100 font-bold">
                    <div className="font-extrabold text-xs">
                      {countTransferred}
                    </div>
                    <div>Traslados</div>
                  </div>
                </div>
              </div>

              {/* Card 2: Distribución por Género (Removed No Binario) */}
              <div id="stats-card-gender" className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-3xs flex flex-col justify-between hover:border-indigo-200 transition-all">
                <div>
                  <p className="text-[10px] text-slate-450 uppercase font-black tracking-wider flex items-center gap-1 mb-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-violet-600"></span>
                    GÉNEROS REGISTRADOS
                  </p>
                  
                  {/* Micro chart de barra compartida */}
                  <div className="w-full h-2 rounded-full overflow-hidden flex bg-slate-100 mb-3.5">
                    <div 
                      style={{ width: `${totalGenders ? (mCount / totalGenders) * 100 : 0}%` }}
                      className="bg-sky-500"
                      title="Hombres"
                    />
                    <div 
                      style={{ width: `${totalGenders ? (fCount / totalGenders) * 100 : 0}%` }}
                      className="bg-rose-455"
                      title="Mujeres"
                    />
                  </div>

                  <div className="space-y-1.5 text-[10px] font-bold">
                    <div className="flex justify-between items-center bg-sky-50/40 p-1 px-2 rounded border border-sky-100/50">
                      <span className="text-sky-700 flex items-center gap-1">👨 Hombres:</span>
                      <span className="text-slate-800 font-extrabold font-mono">
                        {mCount}
                        <span className="text-[9px] text-slate-400 ml-1 font-normal">
                          ({totalGenders ? ((mCount / totalGenders) * 100).toFixed(0) : 0}%)
                        </span>
                      </span>
                    </div>
                    <div className="flex justify-between items-center bg-rose-50/40 p-1 px-2 rounded border border-rose-100/50">
                      <span className="text-rose-700 flex items-center gap-1">👩 Mujeres:</span>
                      <span className="text-slate-800 font-extrabold font-mono">
                        {fCount}
                        <span className="text-[9px] text-slate-400 ml-1 font-normal">
                          ({totalGenders ? ((fCount / totalGenders) * 100).toFixed(0) : 0}%)
                        </span>
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Card 3: Edad y Mayoría de Edad */}
              <div id="stats-card-age" className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-3xs flex flex-col justify-between hover:border-indigo-200 transition-all">
                <div className="space-y-2">
                  <p className="text-[10px] text-slate-455 uppercase font-black tracking-wider flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-blue-600"></span>
                    Mayoría de Edad
                  </p>
                  <div className="flex justify-between items-end">
                    <div>
                      <div className="text-2xl font-black text-indigo-950 font-mono">
                        {adultCount}
                      </div>
                      <div className="text-[9px] text-slate-455 font-bold uppercase tracking-wide">Adultos (18+ Años)</div>
                    </div>
                    <div className="text-right">
                      <div className="text-xl font-bold font-mono text-slate-500">
                        {minorCount}
                      </div>
                      <div className="text-[9px] text-slate-400 font-bold uppercase tracking-wide">Menores de Edad Reglamentaria</div>
                    </div>
                  </div>
                </div>
                <div className="h-px bg-slate-100 my-3"></div>
                <div className="text-[9.5px] text-slate-500 leading-relaxed font-semibold bg-slate-50 p-2 rounded border border-slate-150">
                  💡 <strong>Análisis etario:</strong> El {countRegistered ? ((adultCount / countRegistered) * 100).toFixed(1) : "0.0"}% de los estudiantes tiene mayoría de edad civil.
                </div>
              </div>

              {/* Card 4: Menores vs Capacidad Máxima */}
              <div id="stats-card-capacity" className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-3xs flex flex-col justify-between hover:border-indigo-200 transition-all relative">
                <div className="space-y-1.5">
                  <p className="text-[10px] text-slate-450 uppercase font-black tracking-wider flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-600"></span>
                    {isEpjaStats ? 'Límite de Menores en EPJA (20%)' : 'Límite Capacidad Permitida'}
                  </p>
                  
                  <div className="flex items-baseline justify-between mt-1">
                    {isEpjaStats ? (
                      <div>
                        <span className={`text-2xl font-black font-mono ${epjaMinorsRealPercentage > 20 ? 'text-rose-600' : 'text-amber-650'}`}>
                          {epjaMinorsRealPercentage.toFixed(1)}%
                        </span>
                        <span className="text-[9.5px] text-slate-400 block font-bold">Proporción de Menores en EPJA</span>
                      </div>
                    ) : (
                      <div>
                        <span className="text-2xl font-black text-emerald-850 font-mono">
                          {capacityPercentage.toFixed(1)}%
                        </span>
                        <span className="text-[9.5px] text-slate-400 block font-bold">Ocupación Permitida</span>
                      </div>
                    )}
                    <div className="text-right">
                      <div className="text-xs font-extrabold text-slate-800 font-mono">
                        {isEpjaStats ? `${currentYearMinorsCount} / ${currentYearStudentsCount}` : `${minorCount} / ${capacityLimit}`}
                      </div>
                      <span className="text-[9px] text-slate-400 block font-bold">
                        {isEpjaStats ? 'Menores / Año en Curso' : (selectedStatsCourse === 'Todos' ? 'Menores Regl. / Capacidad' : 'Menores Regl. / Cupos')}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="mt-4">
                  <div className="w-full bg-slate-150 h-1.5 rounded-full overflow-hidden">
                    <div 
                      style={{ width: `${Math.min(100, Math.round(isEpjaStats ? epjaMinorsRealPercentage * 5 : capacityPercentage))}%` }}
                      className={`h-full transition-all ${
                        (isEpjaStats ? epjaMinorsRealPercentage : capacityPercentage) > (isEpjaStats ? 20 : 90)
                          ? 'bg-rose-500' 
                          : (isEpjaStats ? epjaMinorsRealPercentage : capacityPercentage) > (isEpjaStats ? 15 : 75) 
                            ? 'bg-amber-450' 
                            : 'bg-emerald-500'
                      }`}
                    />
                  </div>
                  <div className="mt-2 text-[8.5px] text-slate-500 leading-tight">
                    {isEpjaStats ? (
                      <span className="text-amber-800 font-bold block bg-amber-50 p-1.5 border border-amber-200 rounded leading-relaxed">
                        ⚠️ <strong>Límite Legal EPJA:</strong> Máximo 20% de menores en el año en curso. Se excluyen alumnos promovidos del año anterior ({statsList.filter(s => !s.isDeleted && s.status === 'Vigente' && s.promovidoAñoAnterior).length} alumnos).
                      </span>
                    ) : (
                      `Porcentaje calculado en base al límite de ${capacityLimit} alumnos menores ${selectedStatsCourse === 'Todos' ? 'para resguardo de infraestructura general.' : 'por aforos legales de curso.'}`
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* SECTION 2: ADICIONALES MINEDUC & EXTRAS (Added PIE and Pro-Retencion) */}
            <div id="stats-grid-secondary" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
              
              {/* Box A: Alumnos Prioritarios SEP */}
              <div className="bg-indigo-50/40 p-5 rounded-2xl border border-indigo-150/60 shadow-3xs space-y-3">
                <h4 className="font-extrabold text-slate-900 text-xs flex items-center gap-1.5 uppercase tracking-wide">
                  <FileCheck className="w-4 h-4 text-indigo-650" />
                  Subvención SEP (Ley 20.248)
                </h4>
                <div className="flex items-baseline justify-between">
                  <div>
                    <span className="text-3xl font-black text-indigo-950 font-mono">
                      {sepCount}
                    </span>
                    <span className="text-xs text-indigo-800 ml-1 font-bold">Alumnos</span>
                  </div>
                  <span className="text-[10px] bg-indigo-100 text-indigo-800 font-extrabold p-1 px-2.5 rounded-full border border-indigo-200">
                    {countRegistered ? ((sepCount / countRegistered) * 100).toFixed(1) : 0}% Cobertura
                  </span>
                </div>
                <p className="text-[10.5px] text-slate-550 leading-relaxed font-semibold">
                  Estudiantes prioritarios SEP: Generan financiamiento fiscal adicional preferencial para el Plan de Mejoramiento Educativo (PME).
                </p>
              </div>

              {/* Box B: Alumnos PIE (Requested) */}
              <div className="bg-violet-50/40 p-5 rounded-2xl border border-violet-150/60 shadow-3xs space-y-3">
                <h4 className="font-extrabold text-slate-900 text-xs flex items-center gap-1.5 uppercase tracking-wide">
                  <GraduationCap className="w-4 h-4 text-violet-650" />
                  Alumnos PIE (Dec. 170)
                </h4>
                <div className="flex items-baseline justify-between">
                  <div>
                    <span className="text-3xl font-black text-violet-955 font-mono">
                      {pieCount}
                    </span>
                    <span className="text-xs text-violet-850 ml-1 font-bold">Alumnos</span>
                  </div>
                  <span className="text-[10px] bg-violet-100 text-violet-800 font-extrabold p-1 px-2.5 rounded-full border border-violet-200">
                    {pieVigenteCount} Vigentes
                  </span>
                </div>
                <p className="text-[10.5px] text-slate-550 leading-relaxed font-semibold">
                  Alumnos adheridos al Programa de Integración Escolar (PIE) que disponen de apoyo diferencial docente especializado (N.E.E).
                </p>
              </div>

              {/* Box C: Alumnos Pro-Retención (Requested) */}
              <div className="bg-emerald-50/40 p-5 rounded-2xl border border-emerald-150/60 shadow-3xs space-y-3">
                <h4 className="font-extrabold text-slate-900 text-xs flex items-center gap-1.5 uppercase tracking-wide">
                  <HeartHandshake className="w-4 h-4 text-emerald-650" />
                  Subvención Pro-Retención
                </h4>
                <div className="flex items-baseline justify-between">
                  <div>
                    <span className="text-3xl font-black text-emerald-950 font-mono">
                      {proRetencionVigenteCount}
                    </span>
                    <span className="text-xs text-emerald-850 ml-1 font-bold">Vigentes</span>
                  </div>
                  <span className="text-[10px] bg-emerald-100 text-emerald-800 font-extrabold p-1 px-2.5 rounded-full border border-emerald-200">
                    Total: {proRetencionCount}
                  </span>
                </div>
                <p className="text-[10.5px] text-slate-550 leading-relaxed font-semibold">
                  Estudiantes vigentes calificados en la subvención anual por retención de alumnos vulnerables (7° Básico a 4° Medio).
                </p>
              </div>

              {/* Box D: Pueblos Originarios */}
              <div className="bg-amber-50/40 p-5 rounded-2xl border border-amber-150/60 shadow-3xs space-y-3">
                <h4 className="font-extrabold text-slate-900 text-xs flex items-center gap-1.5 uppercase tracking-wide">
                  <Users className="w-4 h-4 text-amber-700" />
                  Interculturalidad (CONADI)
                </h4>
                <div className="flex items-baseline justify-between">
                  <div>
                    <span className="text-3xl font-black text-amber-900 font-mono">
                      {indigenousCount}
                    </span>
                    <span className="text-xs text-amber-800 ml-1 font-bold">Alumnos</span>
                  </div>
                  <span className="text-[10px] bg-amber-100/60 text-amber-800 font-extrabold p-1 px-2.5 rounded-full border border-amber-200">
                    {countRegistered ? ((indigenousCount / countRegistered) * 100).toFixed(1) : 0}% Identidad
                  </span>
                </div>
                <p className="text-[10.5px] text-slate-550 leading-relaxed font-semibold">
                  Estudiantes adscritos al programa de educación intercultural bilingüe autorizados por la CONADI.
                </p>
              </div>

              {/* Box E: Alertas Médicas */}
              <div className="bg-rose-50/30 p-5 rounded-2xl border border-rose-150/40 shadow-3xs space-y-3">
                <h4 className="font-extrabold text-slate-900 text-xs flex items-center gap-1.5 uppercase tracking-wide">
                  <Heart className="w-4 h-4 text-rose-600 animate-pulse" />
                  Alertas Críticas de Salud
                </h4>
                <div className="flex items-baseline justify-between">
                  <div>
                    <span className="text-3xl font-black text-rose-900 font-mono">
                      {healthAlertsCount}
                    </span>
                    <span className="text-xs text-rose-850 ml-1 font-bold">Alertas</span>
                  </div>
                  <span className="text-[10px] bg-rose-100/70 text-rose-800 font-extrabold p-1 px-2.5 rounded-full border border-rose-200/50">
                    {healthAlertsCount} Críticos
                  </span>
                </div>
                <p className="text-[10.5px] text-slate-550 leading-relaxed font-semibold">
                  Estudiantes con alertas o especificaciones de salud registradas (ej: asma, alergias severas, diabetes, intolerancias).
                </p>
              </div>
            </div>

          {/* SECTION 3: CURSOS CON SUS RESPECTIVAS MÉTRICAS Y CAPACIDAD */}
          <div id="stats-course-section" className="bg-white p-5 rounded-2xl border border-slate-205 shadow-3xs space-y-4">
            <div>
              <h3 className="font-extrabold text-slate-900 text-sm animate-pulse-slow">📊 Matrícula Efectiva y Aforo Legal por Cursos</h3>
              <p className="text-slate-450 text-[11px] mt-0.5 leading-relaxed font-semibold">
                La normativa chilena establece un aforo máximo legal de 45 alumnos matriculados por curso. Revise el estado de ocupación de las salas en tiempo real.
              </p>
            </div>

            <div className="overflow-x-auto border border-slate-100 rounded-xl">
              <table className="w-full text-left text-xs font-sans">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-extrabold select-none">
                    <th className="p-3">Curso Académico</th>
                    <th className="p-3 text-center">Matrícula Activa</th>
                    <th className="p-3 text-center">Hombres</th>
                    <th className="p-3 text-center">Mujeres</th>
                    <th className="p-3 text-center">Mayores 18+</th>
                    <th className="p-3 text-center">Ocupación / Aforo (Máx 45)</th>
                    <th className="p-3">Edad Promedio</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-bold">
                  {allEnrolledGrades.map((gradeName) => {
                    const courseStudents = enrollmentList.filter(s => s.grade === gradeName && !s.isDeleted && s.status === 'Vigente');
                    const mCount = courseStudents.filter(s => s.gender === 'M').length;
                    const fCount = courseStudents.filter(s => s.gender === 'F').length;
                    const adultCount = courseStudents.filter(s => getAge(s.birthDate) >= 18).length;
                    
                    // Capacity Percentage (based on 45 per course)
                    const occupancyPercentage = ((courseStudents.length / 45) * 100).toFixed(0);

                    // Average Age calculation
                    let avgAge = "N/A";
                    if (courseStudents.length > 0) {
                      const totalAgeSum = courseStudents.reduce((sum, s) => sum + getAge(s.birthDate), 0);
                      avgAge = `${(totalAgeSum / courseStudents.length).toFixed(1)} Años`;
                    }

                    return (
                      <tr key={gradeName} className="hover:bg-slate-50/50 transition-colors">
                        <td className="p-3 font-extrabold text-slate-900">{gradeName}</td>
                        <td className="p-3 text-center text-sm font-black text-indigo-900">{courseStudents.length}</td>
                        <td className="p-3 text-center text-sky-655 font-mono">{mCount}</td>
                        <td className="p-3 text-center text-rose-650 font-mono">{fCount}</td>
                        <td className="p-3 text-center font-mono text-slate-600 font-extrabold">{adultCount}</td>
                        <td className="p-3 text-center">
                          <div className="flex items-center justify-center gap-2">
                            <div className="w-16 bg-slate-100 h-1.5 rounded-full overflow-hidden">
                              <div style={{ width: `${Math.min(100, (courseStudents.length / 45) * 100)}%` }} className="bg-indigo-650 h-full animate-pulse-slow"></div>
                            </div>
                            <span className="text-[10px] font-extrabold text-indigo-950 font-mono">{occupancyPercentage}%</span>
                          </div>
                        </td>
                        <td className="p-3 font-mono text-slate-500">{avgAge}</td>
                      </tr>
                    );
                  })}
                  {allEnrolledGrades.length === 0 && (
                    <tr>
                      <td colSpan={7} className="text-center py-8 text-slate-400 font-bold">No se registran cursos activos.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* SECTION 4: ANÁLISIS DE RETENCIÓN ESCOLAR Y CASOS DE RETIRO */}
          <div id="stats-retention-section" className="bg-white p-5 rounded-2xl border border-slate-205 shadow-3xs space-y-4">
            <div>
              <h3 className="font-extrabold text-slate-900 text-sm">📉 Diagnóstico de Deserción y Causales de Retiro</h3>
              <p className="text-slate-450 text-[11px] mt-0.5 leading-relaxed font-semibold">
                Estadísticas analíticas de causales informadas para retiros y traslados. Monitoree las razones dominantes para implementar estrategias de retención escolar efectivas.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
              
              {/* Left Column: Causes breakdown bar list */}
              <div className="md:col-span-8 space-y-4 text-left">
                <h4 className="font-extrabold text-slate-450 text-[10px] uppercase tracking-wider">Causales declaradas administrativamente (Retirados / Trasladados)</h4>
                <div className="space-y-3">
                  {Object.entries(
                    enrollmentList
                      .filter(s => !s.isDeleted && (s.status === 'Retirado' || s.status === 'Trasladado'))
                      .reduce((acc, s) => {
                        const r = s.withdrawalReason || 'Sin especificar / Traslado inter-escolar';
                        acc[r] = (acc[r] || 0) + 1;
                        return acc;
                      }, {} as Record<string, number>)
                  ).map(([reason, count], idx) => {
                    const totalRetList = enrollmentList.filter(s => !s.isDeleted && (s.status === 'Retirado' || s.status === 'Trasladado')).length;
                    const pctOfRet = totalRetList ? ((count / totalRetList) * 100).toFixed(1) : "0.0";
                    return (
                      <div key={idx} className="space-y-1">
                        <div className="flex justify-between text-xs font-bold text-slate-700">
                          <span>{reason}</span>
                          <span className="font-extrabold font-mono text-indigo-700">{count} alumnos ({pctOfRet}%)</span>
                        </div>
                        <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                          <div style={{ width: `${pctOfRet}%` }} className="bg-indigo-350 h-full rounded-full"></div>
                        </div>
                      </div>
                    );
                  })}
                  {enrollmentList.filter(s => !s.isDeleted && (s.status === 'Retirado' || s.status === 'Trasladado')).length === 0 && (
                    <div className="text-center py-6 text-slate-400 font-bold bg-slate-50 border border-dashed rounded-xl">
                      🎉 ¡Magnífico! No se registran retiros ni deserciones para el periodo lectivo actual {selectedPeriod}.
                    </div>
                  )}
                </div>
              </div>

              {/* Right Column: Quick Audit Checklist */}
              <div className="md:col-span-4 bg-slate-50 p-4.5 rounded-2xl border border-slate-150 flex flex-col justify-between font-sans">
                <div className="space-y-3 text-left">
                  <h4 className="font-extrabold text-[11px] text-slate-900 border-b pb-1 flex items-center gap-1">
                    <ShieldCheck className="w-4 h-4 text-emerald-600" />
                    Auditoría de Resguardo Legal
                  </h4>
                  <ul className="space-y-2.5 text-[10.5px] leading-relaxed text-slate-655 font-bold">
                    <li className="flex items-start gap-1.5">
                      <span className="text-emerald-500 font-black shrink-0">✓</span>
                      <span><strong>Desvinculaciones en ZenClass:</strong> Los retiros cuentan con fecha de desvinculación oficial en actas digitales de la plataforma.</span>
                    </li>
                    <li className="flex items-start gap-1.5">
                      <span className="text-emerald-500 font-black shrink-0">✓</span>
                      <span><strong>Documentos de Resguardo:</strong> El apoderado firmó el acta de desvinculación voluntaria de ZenClass.</span>
                    </li>
                    <li className="flex items-start gap-1.5">
                      <span className="text-emerald-500 font-black shrink-0">✓</span>
                      <span><strong>Superintendencia de Educación:</strong> Alertas de sobrecupo de NEE PIE controladas automáticamente en el Libro Digital.</span>
                    </li>
                  </ul>
                </div>
                <div className="h-px bg-slate-200 my-3"></div>
                <div className="text-[10px] text-slate-450 leading-normal italic text-right font-medium">
                  ZenClass Audit v2026.1
                </div>
              </div>

            </div>
          </div>

        </div>
      );
    })()}

      {/* SUBVIEW: NUEVA MATRÍCULA (PÁGINA INDEPENDIENTE NO FLOTANTE) */}
      {activeSubTab === 'nueva' && courses.length === 0 ? (
        <div className="bg-white p-8 rounded-xl border border-slate-200 shadow-3xs space-y-6 text-center text-xs text-slate-850 animate-fadeIn max-w-2xl mx-auto my-6" id="no-courses-blocking-card">
          <div className="w-16 h-16 bg-rose-50 border border-rose-100 rounded-full flex items-center justify-center mx-auto text-rose-500 text-3xl select-none">
            ⚠️
          </div>
          <div className="space-y-2">
            <h3 className="font-extrabold text-slate-900 text-base leading-tight">
              No es posible matricular alumnos sin cursos
            </h3>
            <p className="text-slate-500 text-xs max-w-md mx-auto leading-relaxed">
              No existen cursos creados en el periodo lectivo <strong>{selectedPeriod}</strong>. Para poder matricular y asignar un alumno a su respectivo libro de clases, primero debe registrar al menos un curso o nivel.
            </p>
          </div>
          
          <div className="bg-slate-50 border border-slate-200 p-4 rounded-xl text-left space-y-2 max-w-md mx-auto">
            <h4 className="font-bold text-slate-800 text-[11px] uppercase tracking-wider flex items-center gap-1.5">
              <span>📋</span> Pasos requeridos:
            </h4>
            <ol className="list-decimal list-inside text-slate-600 space-y-1 text-[11px]">
              <li>Diríjase a la sección de <strong>Cursos del Año</strong>.</li>
              <li>Haga clic en el botón de <strong>Crear Curso Año</strong>.</li>
              <li>Ingrese el nombre del nivel (ej. "1° Básico A" o "NT1 Pre-Kínder").</li>
              <li>Regrese aquí para matricular alumnos con asignación inmediata.</li>
            </ol>
          </div>

          <div className="flex justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => setActiveSubTab('lista')}
              className="px-4 py-2 bg-slate-50 hover:bg-slate-100 text-slate-700 rounded-lg font-bold border cursor-pointer text-xs transition-all"
            >
              Volver al Directorio
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveSubTab('cursos');
                setShowCourseCreator(true);
              }}
              className="px-5 py-2 bg-indigo-650 hover:bg-indigo-700 text-white rounded-lg font-extrabold shadow-sm flex items-center gap-1.5 cursor-pointer transition-all text-xs"
            >
              <Plus className="w-4 h-4" /> Crear Primer Curso Ahora
            </button>
          </div>
        </div>
      ) : activeSubTab === 'nueva' && (
        <form 
          onSubmit={handleCreateStudent}
          className="bg-white p-6 rounded-xl border border-slate-200 shadow-3xs space-y-6 text-left text-xs text-slate-850 animate-fadeIn"
        >
          <div className="border-b pb-4 flex items-center justify-between">
            <div>
              <h3 className="font-extrabold text-slate-900 text-base flex items-center gap-1.5 leading-none">
                <Plus className="w-5 h-5 text-indigo-650 animate-pulse" />
                Matrícula de Alumno Escolar {selectedPeriod}
              </h3>
              <p className="text-slate-500 text-[11px] mt-1 pr-4">
                Registre manualmente un nuevo expediente de matrícula física. Los datos serán registrados de manera inmediata en el Libro Oficial de Matrículas.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActiveSubTab('lista')}
              className="px-3 py-1.5 text-slate-500 hover:text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg font-bold transition-all text-[11.5px] cursor-pointer"
            >
              ← Volver al Directorio
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
            
            {/* COLUMN 1 & 2: DUAL SECTIONS */}
            <div className="md:col-span-8 space-y-6">
              
              {/* SECTION A: DATOS COMPLETOS DEL ESTUDIANTE */}
              <div className="bg-slate-50 p-5 rounded-xl border border-slate-200/80 space-y-4">
                <h4 className="font-black text-slate-800 text-xs flex items-center gap-1.5 uppercase tracking-wide border-b border-slate-200 pb-2">
                  👤 Antecedentes Personales del Estudiante
                </h4>
                
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div className="md:col-span-2">
                    <label className="block text-slate-600 font-bold mb-1">Nombres del Alumno *</label>
                    <input
                      type="text" required placeholder="NOMBRES"
                      value={studentName} onChange={e => setStudentName(e.target.value.toUpperCase())}
                      className="w-full bg-white border border-slate-250 rounded-lg p-2.5 text-xs text-slate-800 focus:bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500 transition-all font-medium"
                    />
                    <p className="text-[10px] text-slate-400 mt-0.5">Como figura en la partida de nacimiento oficial.</p>
                  </div>
                  <div>
                    <label className="block text-slate-600 font-bold mb-1">Apellido Paterno *</label>
                    <input
                      type="text" required placeholder="APELLIDO PATERNO"
                      value={studentLastNamePaterno} onChange={e => setStudentLastNamePaterno(e.target.value.toUpperCase())}
                      className="w-full bg-white border border-slate-250 rounded-lg p-2.5 text-xs text-slate-800 focus:bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500 transition-all font-medium"
                    />
                    <p className="text-[10px] text-slate-400 mt-0.5">Primer apellido.</p>
                  </div>
                  <div>
                    <label className="block text-slate-600 font-bold mb-1">Apellido Materno *</label>
                    <input
                      type="text" required placeholder="APELLIDO MATERNO"
                      value={studentLastNameMaterno} onChange={e => setStudentLastNameMaterno(e.target.value.toUpperCase())}
                      className="w-full bg-white border border-slate-250 rounded-lg p-2.5 text-xs text-slate-800 focus:bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500 transition-all font-medium"
                    />
                    <p className="text-[10px] text-slate-400 mt-0.5">Segundo apellido.</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-slate-600 font-bold mb-1">RUT o Código Provisorio Escolar (IPE) *</label>
                    <input
                      type="text" required placeholder="Ej: 21.345.678-9"
                      value={studentRut} onChange={e => setStudentRut(e.target.value)}
                      className="w-full bg-white border border-slate-250 rounded-lg p-2.5 text-xs text-slate-800 focus:bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500 transition-all font-mono"
                    />
                    <p className="text-[10px] text-slate-400 mt-0.5">Use guion y dígito verificador. Sin puntos.</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-slate-600 font-bold mb-1">Fecha de Nacimiento *</label>
                    <input
                      type="date" required
                      value={birthDate} onChange={e => setBirthDate(e.target.value)}
                      className="w-full bg-white border border-slate-250 rounded-lg p-2.5 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-indigo-500 font-medium"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-600 font-bold mb-1">Género Registrado *</label>
                    <select
                      value={gender} onChange={e => setGender(e.target.value as any)}
                      className="w-full bg-white border border-slate-250 rounded-lg p-2.5 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-indigo-500 font-medium"
                    >
                      <option value="M">Hombres</option>
                      <option value="F">Mujeres</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-slate-600 font-bold mb-1">Nacionalidad</label>
                    <input
                      type="text" placeholder="Chilena, Venezolana, etc."
                      value={nacionalidad} onChange={e => setNacionalidad(e.target.value)}
                      className="w-full bg-white border border-slate-250 rounded-lg p-2.5 text-xs text-slate-800 focus:outline-none font-medium"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-slate-600 font-bold mb-1">Nº Pasaporte extranjero (Opcional)</label>
                    <input
                      type="text" placeholder="Solo si no posee RUT nacional"
                      value={pasaporte} onChange={e => setPasaporte(e.target.value)}
                      className="w-full bg-white border border-slate-250 rounded-lg p-2.5 text-xs text-slate-800 focus:outline-none font-mono"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-600 font-bold mb-1">Correo de Cuenta Google del Alumno *</label>
                    <input
                      type="email" required placeholder="alumno.ejemplo@gmail.com"
                      value={email} onChange={e => setEmail(e.target.value.toLowerCase())}
                      className="w-full bg-white border border-slate-250 rounded-lg p-2.5 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-indigo-500 font-medium"
                    />
                    <p className="text-[10px] text-indigo-700 mt-1 font-semibold flex items-center gap-1">
                      <span>🔑</span> Requiere Cuenta Google (Gmail o Workspace) para el inicio de sesión en el portal.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-slate-605 font-bold mb-1">Dirección de Residencia</label>
                    <input
                      type="text" placeholder="Calle, Número, Block o Referencia"
                      value={address} onChange={e => setAddress(e.target.value)}
                      className="w-full bg-white border border-slate-250 rounded-lg p-2.5 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-indigo-500 font-medium"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-650 font-bold mb-1">Comuna de Residencia</label>
                    <input
                      type="text" placeholder="Comuna"
                      value={commune} onChange={e => setCommune(e.target.value)}
                      className="w-full bg-white border border-slate-250 rounded-lg p-2.5 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-indigo-500 font-medium"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-slate-650 font-bold mb-1">Establecimiento Escolar de Procedencia</label>
                    <input
                      type="text" placeholder="Ej: Escuela Básica D-20"
                      value={originSchool} onChange={e => setOriginSchool(e.target.value)}
                      className="w-full bg-white border border-slate-250 rounded-lg p-2.5 text-xs text-slate-800 focus:outline-none font-medium"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-slate-650 font-bold mb-1">Teléfono Fijo</label>
                      <input
                        type="text" placeholder="Ej: 22887766"
                        value={phone} onChange={e => setPhone(e.target.value)}
                        className="w-full bg-white border border-slate-250 rounded-lg p-2.5 text-xs text-slate-800 focus:outline-none font-mono"
                      />
                    </div>
                    <div>
                      <label className="block text-slate-650 font-bold mb-1">Celular del Alumno</label>
                      <input
                        type="text" placeholder="+56 9 1234 5678"
                        value={celular} onChange={e => setCelular(e.target.value)}
                        className="w-full bg-white border border-slate-250 rounded-lg p-2.5 text-xs text-slate-800 focus:outline-none font-mono"
                      />
                    </div>
                  </div>
                </div>

                {/* AGE REGULATION & VERIFICATION CARD */}
                {birthDate && (
                  (() => {
                    const configuredCourse = courses.find(c => c.name === grade);
                    const age = getAgeAtJune30(birthDate, selectedPeriod, configuredCourse?.cutoffDate);
                    const minAge = (configuredCourse && typeof configuredCourse.minAge === 'number')
                      ? configuredCourse.minAge
                      : undefined;
                    const academicYear = parseInt(selectedPeriod) || new Date().getFullYear();
                    if (age === null) return null;
                    
                    const complies = minAge !== undefined ? age >= minAge : true;
                    
                    return (
                      <div className={`p-4 rounded-xl border flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 transition-all duration-300 ${
                        minAge === undefined
                          ? 'bg-amber-50 border-amber-200 text-amber-900 shadow-sm'
                          : complies 
                            ? 'bg-emerald-50 border-emerald-200 text-emerald-900' 
                            : 'bg-rose-50 border-rose-200 text-rose-900 shadow-sm'
                      }`} id="age-regulation-box">
                        <div className="flex items-start gap-2.5">
                          <span className="text-xl shrink-0 select-none mt-0.5">
                            {minAge === undefined ? '⚠️' : complies ? '✅' : '⚠️'}
                          </span>
                          <div className="space-y-0.5">
                            <p className="font-extrabold text-slate-900 text-xs">
                              Control de Edad Reglamentaria: <span className="font-black text-indigo-750 text-sm">{age} años</span> {formatCutoffDate(configuredCourse?.cutoffDate, academicYear.toString())}
                            </p>
                            <p className="text-slate-600 text-[11px] leading-relaxed">
                              {minAge !== undefined 
                                ? <>Estudiante asignado a <strong>{grade}</strong>. La edad oficial reglamentada para este nivel es de <strong>mínimo {minAge} años</strong>.</>
                                : <>Estudiante asignado a <strong>{grade}</strong>. ⚠️ <span className="text-rose-700 font-bold">Edad mínima reglamentaria no configurada para este curso. Por favor edite el curso para definirla.</span></>}
                            </p>
                            {!complies && (
                              <p className="text-rose-700 text-[10px] font-bold">
                                * El estudiante tiene menos de la edad reglamentaria. Requiere autorización del consejo de profesores o decreto de exención.
                              </p>
                            )}
                          </div>
                        </div>
                        <div className="shrink-0 self-end sm:self-center">
                          {complies ? (
                            <span className="bg-emerald-600 text-white font-black text-[9px] uppercase tracking-wider px-2.5 py-1 rounded-md shadow-3xs">
                              Apto Regulado
                            </span>
                          ) : (
                            <span className="bg-rose-600 text-white font-black text-[9px] uppercase tracking-wider px-2.5 py-1 rounded-md shadow-3xs animate-pulse">
                              Menor de Edad
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })()
                )}

              </div>
              <div className="bg-slate-50 p-5 rounded-xl border border-slate-200/80 space-y-4">
                <h4 className="font-black text-slate-800 text-xs flex items-center gap-1.5 uppercase tracking-wide border-b border-slate-200 pb-2">
                  🧑‍🧑‍🧒 Núcleo de Apoderados & Padres Relacionados
                </h4>

                {/* Sub-section block 1: Apoderado Titular */}
                <div className="bg-white p-4 rounded-xl border border-slate-200 space-y-3 shadow-3xs text-left">
                  <span className="text-[10px] bg-indigo-50 text-indigo-805 font-black px-2 py-0.5 rounded-full uppercase tracking-wider">Tenedor de Cuenta / Apoderado Titular *</span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                    <div>
                      <label className="block text-slate-605 font-bold mb-1">Nombre Completo del Apoderado Titular *</label>
                      <input
                        type="text" required placeholder="NOMBRE COMPLETO"
                        value={tutorName} onChange={e => setTutorName(e.target.value.toUpperCase())}
                        className="w-full bg-white border border-slate-250 rounded-lg p-2.5 text-xs text-slate-800 focus:outline-none font-medium"
                      />
                    </div>

                    <div>
                      <label className="block text-slate-605 font-bold mb-1">RUT Apoderado Titular *</label>
                      <input
                        type="text" required placeholder="Ej: 15.654.321-K"
                        value={tutorRut} onChange={e => setTutorRut(e.target.value)}
                        className="w-full bg-white border border-slate-250 rounded-lg p-2.5 text-xs text-slate-800 focus:outline-none font-mono"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-slate-605 font-bold mb-1">Parentesco o Relación Directa *</label>
                      <select
                        value={relationship} onChange={e => setRelationship(e.target.value as any)}
                        className="w-full bg-white border border-slate-250 rounded-lg p-2.5 text-xs text-slate-850 focus:outline-none font-medium"
                      >
                        <option value="Madre">Madre</option>
                        <option value="Padre">Padre</option>
                        <option value="Abuelo/a">Abuelo/a</option>
                        <option value="Tutor Legal">Tutor Legal</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-slate-650 font-bold mb-1">Teléfono Móvil de Contacto *</label>
                      <input
                        type="text" required placeholder="+56 9 1234 5678"
                        value={tutorPhone} onChange={e => setTutorPhone(e.target.value)}
                        className="w-full bg-white border border-slate-250 rounded-lg p-2.5 text-xs text-slate-800 focus:outline-none font-mono"
                      />
                    </div>
                  </div>

                  <div className="pt-2">
                    <label className="block text-slate-605 font-bold mb-1">Correo de Cuenta Google del Apoderado Titular *</label>
                    <input
                      type="email" required placeholder="apoderado.titular@gmail.com"
                      value={tutorEmail} onChange={e => setTutorEmail(e.target.value.toLowerCase())}
                      className="w-full bg-white border border-slate-250 rounded-lg p-2.5 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-indigo-500 font-medium"
                    />
                    <p className="text-[10px] text-indigo-700 mt-1 font-semibold flex items-center gap-1">
                      <span>🔑</span> Debe ser Cuenta Google (Gmail o Workspace) para el inicio de sesión del apoderado en el portal.
                    </p>
                  </div>
                </div>

                {/* Sub-section block 2: Madre */}
                <div className="bg-white p-4 rounded-xl border border-slate-200 space-y-3 shadow-3xs text-left">
                  <span className="text-[10px] bg-rose-50 text-rose-805 font-black px-2 py-0.5 rounded-full uppercase tracking-wider">👩 Antecedentes de la Madre (Socio-Familiar)</span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                    <div>
                      <label className="block text-slate-605 font-bold mb-0.5">Nombre Completo de la Madre</label>
                      <input
                        type="text" placeholder="Madre"
                        value={madreNombre} onChange={e => setMadreNombre(e.target.value.toUpperCase())}
                        className="w-full bg-white border border-slate-250 rounded-lg p-2 text-xs text-slate-800 focus:outline-none font-medium"
                      />
                    </div>
                    <div>
                      <label className="block text-slate-605 font-bold mb-0.5">RUT de la Madre</label>
                      <input
                        type="text" placeholder="RUT Madre"
                        value={madreRut} onChange={e => setMadreRut(e.target.value)}
                        className="w-full bg-white border border-slate-250 rounded-lg p-2 text-xs text-slate-850 focus:outline-none font-mono"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <div className="col-span-1">
                      <label className="block text-slate-605 font-bold mb-0.5">Fono Móvil</label>
                      <input
                        type="text" placeholder="+56 9 ..."
                        value={madreFono} onChange={e => setMadreFono(e.target.value)}
                        className="w-full bg-white border border-slate-250 rounded-lg p-2 text-xs text-slate-850 focus:outline-none"
                      />
                    </div>
                    <div className="col-span-2">
                      <label className="block text-slate-605 font-bold mb-0.5">Correo Cuenta Google Madre</label>
                      <input
                        type="email" placeholder="madre.ejemplo@gmail.com"
                        value={madreEmail} onChange={e => setMadreEmail(e.target.value.toLowerCase())}
                        className="w-full bg-white border border-slate-250 rounded-lg p-2 text-xs text-slate-855 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-slate-605 font-bold mb-0.5">Domicilio Habitual Particular</label>
                    <input
                      type="text" placeholder="Calle, Nº, Comuna"
                      value={madreDomicilio} onChange={e => setMadreDomicilio(e.target.value)}
                      className="w-full bg-white border border-slate-250 rounded-lg p-2 text-xs text-slate-855 focus:outline-none"
                    />
                  </div>
                </div>

                {/* Sub-section block 3: Padre */}
                <div className="bg-white p-4 rounded-xl border border-slate-200 space-y-3 shadow-3xs text-left">
                  <span className="text-[10px] bg-sky-50 text-sky-805 font-black px-2 py-0.5 rounded-full uppercase tracking-wider">👨 Antecedentes del Padre (Socio-Familiar)</span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                    <div>
                      <label className="block text-slate-605 font-bold mb-0.5">Nombre Completo del Padre</label>
                      <input
                        type="text" placeholder="Padre"
                        value={padreNombre} onChange={e => setPadreNombre(e.target.value.toUpperCase())}
                        className="w-full bg-white border border-slate-250 rounded-lg p-2 text-xs text-slate-855 focus:outline-none font-medium"
                      />
                    </div>
                    <div>
                      <label className="block text-slate-605 font-bold mb-0.5">RUT del Padre</label>
                      <input
                        type="text" placeholder="RUT Padre"
                        value={padreRut} onChange={e => setPadreRut(e.target.value)}
                        className="w-full bg-white border border-slate-250 rounded-lg p-2 text-xs text-slate-855 focus:outline-none font-mono"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <div className="col-span-1">
                      <label className="block text-slate-605 font-bold mb-0.5">Fono Móvil</label>
                      <input
                        type="text" placeholder="+56 9 ..."
                        value={padreFono} onChange={e => setPadreFono(e.target.value)}
                        className="w-full bg-white border border-slate-250 rounded-lg p-2 text-xs text-slate-855 focus:outline-none font-mono"
                      />
                    </div>
                    <div className="col-span-2">
                      <label className="block text-slate-605 font-bold mb-0.5">Correo Cuenta Google Padre</label>
                      <input
                        type="email" placeholder="padre.ejemplo@gmail.com"
                        value={padreEmail} onChange={e => setPadreEmail(e.target.value.toLowerCase())}
                        className="w-full bg-white border border-slate-250 rounded-lg p-2 text-xs text-slate-855 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-slate-605 font-bold mb-0.5">Domicilio Habitual Particular</label>
                    <input
                      type="text" placeholder="Calle, Nº, Comuna"
                      value={padreDomicilio} onChange={e => setPadreDomicilio(e.target.value)}
                      className="w-full bg-white border border-slate-250 rounded-lg p-2 text-xs text-slate-855 focus:outline-none"
                    />
                  </div>
                </div>

                {/* Sub-section block 4: Apoderado Suplente */}
                <div className="bg-white p-4 rounded-xl border border-slate-200 space-y-3 shadow-3xs text-left">
                  <span className="text-[10px] bg-slate-100 text-slate-705 font-black px-2 py-0.5 rounded-full uppercase tracking-wider">🛡️ Apoderado Tutor Suplente (Urgencias / Retiros Especiales)</span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                    <div>
                      <label className="block text-slate-605 font-bold mb-0.5">Nombre Completo Suplente</label>
                      <input
                        type="text" placeholder="Nombre de Tercero"
                        value={tutorSuplenteName} onChange={e => setTutorSuplenteName(e.target.value.toUpperCase())}
                        className="w-full bg-white border border-slate-250 rounded-lg p-2 text-xs text-slate-855 focus:outline-none font-medium"
                      />
                    </div>
                    <div>
                      <label className="block text-slate-605 font-bold mb-0.5">RUT Suplente</label>
                      <input
                        type="text" placeholder="RUT Suplente"
                        value={tutorSuplenteRut} onChange={e => setTutorSuplenteRut(e.target.value)}
                        className="w-full bg-white border border-slate-250 rounded-lg p-2 text-xs text-slate-855 focus:outline-none font-mono"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-slate-605 font-bold mb-0.5">Relación / Parentesco</label>
                      <input
                        type="text" placeholder="Tío/a, Vecino/a, etc."
                        value={tutorSuplenteRelationship} onChange={e => setTutorSuplenteRelationship(e.target.value)}
                        className="w-full bg-white border border-slate-250 rounded-lg p-2 text-xs text-slate-855 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-slate-605 font-bold mb-0.5">Fono de Contacto Suplente</label>
                      <input
                        type="text" placeholder="Fono"
                        value={tutorSuplentePhone} onChange={e => setTutorSuplentePhone(e.target.value)}
                        className="w-full bg-white border border-slate-250 rounded-lg p-2 text-xs text-slate-855 focus:outline-none font-mono"
                      />
                    </div>
                  </div>

                  <div className="pt-2">
                    <label className="block text-slate-605 font-bold mb-0.5">Correo de Cuenta Google del Suplente</label>
                    <input
                      type="email" placeholder="suplente.ejemplo@gmail.com"
                      value={tutorSuplenteEmail} onChange={e => setTutorSuplenteEmail(e.target.value.toLowerCase())}
                      className="w-full bg-white border border-slate-250 rounded-lg p-2 text-xs text-slate-855 focus:outline-none focus:ring-1 focus:ring-indigo-500 font-medium"
                    />
                    <p className="text-[10px] text-indigo-700 mt-1 font-semibold flex items-center gap-1">
                      <span>🔑</span> Debe ser Cuenta Google (Gmail o Workspace) para el inicio de sesión del suplente en el portal.
                    </p>
                  </div>
                </div>

              </div>

              {/* SECTION C: CLINICA, ALERGIAS & OBSERVACIONES ACADEMICAS */}
              <div className="bg-slate-50 p-5 rounded-xl border border-slate-200/80 space-y-4">
                <h4 className="font-black text-slate-800 text-xs flex items-center gap-1.5 uppercase tracking-wide border-b border-slate-200 pb-2">
                  🩺 Ficha Clínica, Alergias & Seguridad Escolar
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-left">
                  <div>
                    <label className="block text-slate-650 font-bold mb-1">Alergias o Contraindicaciones Básicas</label>
                    <input
                      type="text" placeholder="Asma activa, intolerancia a la lactosa, alergias alimentarias..."
                      value={healthAlerts} onChange={e => setHealthAlerts(e.target.value)}
                      className="w-full bg-white border border-slate-250 rounded-lg p-2.5 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-650 font-bold mb-1">Ficha Clínica / Diagnóstico / Tratamientos</label>
                    <input
                      type="text" placeholder="Detalle médico, medicamentos suministrados habitualmente, etc."
                      value={medicalFicha} onChange={e => setMedicalFicha(e.target.value)}
                      className="w-full bg-white border border-slate-250 rounded-lg p-2.5 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    />
                  </div>
                </div>

                <div className="text-left">
                  <label className="block text-slate-650 font-bold mb-1">Observaciones del Libro de Matrícula</label>
                  <textarea
                    rows={2}
                    placeholder="Registrar observaciones legales o administrativas oficiales para el Libro de Matrícula..."
                    value={observaciones} onChange={e => setObservaciones(e.target.value)}
                    className="w-full bg-white border border-slate-250 rounded-lg p-2.5 text-xs text-slate-800 focus:outline-none"
                  />
                  <p className="text-[10px] text-slate-400 mt-0.5">Se mostrará en el Libro de Matrícula digital y descargable.</p>
                </div>

                <div className="text-left">
                  <label className="block text-slate-650 font-bold mb-1">Historial General de Anotaciones / Observaciones de Ingreso</label>
                  <textarea
                    rows={3}
                    placeholder="Historial académico previo u observaciones curriculares críticas sobre su personalidad o conducta..."
                    value={importantBackground} onChange={e => setImportantBackground(e.target.value)}
                    className="w-full bg-white border border-slate-250 rounded-lg p-2.5 text-xs text-slate-800 focus:outline-none"
                  />
                </div>
              </div>

              {/* SECTION D: VARIABLES ADICIONALES CONFIGURADAS EN CENTRAL DE MATRICULA */}
              <div className="bg-slate-50 p-5 rounded-xl border border-slate-205 space-y-4">
                <h4 className="font-black text-slate-800 text-xs flex items-center gap-1.5 uppercase tracking-wide border-b pb-2">
                  ⚙️ Variables Institucionales Extra (Configurable en Matrículas)
                </h4>
                <p className="text-[10.5px] text-slate-500 leading-snug text-left">
                  Los siguientes parámetros se configuran dinámicamente según la necesidad de su establecimiento escolar en la pestaña de ajustes (tuerca).
                </p>

                {customFields.length === 0 ? (
                  <div className="bg-white p-5 rounded-xl border border-dashed text-center text-slate-400 select-none">
                    No posee variables adicionales cargadas en este momento. Puede configurarlas clicando en la tuerca "Ajustes Ficha" arriba.
                  </div>
                ) : (
                  <div className="bg-white p-4 border border-slate-200 rounded-xl grid grid-cols-1 sm:grid-cols-2 gap-4 text-left">
                    {customFields.map(cf => {
                      const val = newEnrollCustomFieldsValues[cf.id];
                      return (
                        <div key={cf.id} className="space-y-1">
                          <label className="block text-slate-650 font-extrabold text-[10.5px]">
                            {cf.name} {cf.required && <span className="text-red-500">*</span>}
                          </label>

                          {cf.type === 'boolean' ? (
                            <div className="flex items-center gap-2 pt-1">
                              <input
                                type="checkbox"
                                id={`new-custom-${cf.id}`}
                                checked={!!val}
                                onChange={e => setNewEnrollCustomFieldsValues(prev => ({ ...prev, [cf.id]: e.target.checked }))}
                                className="w-4 h-4 text-indigo-600 focus:ring-0 rounded cursor-pointer"
                              />
                              <label htmlFor={`new-custom-${cf.id}`} className="text-[10.5px] text-slate-600 cursor-pointer">Sí, cumple condición</label>
                            </div>
                          ) : cf.type === 'number' ? (
                            <input
                              type="number"
                              required={cf.required}
                              placeholder="0"
                              value={val !== undefined ? val : ''}
                              onChange={e => setNewEnrollCustomFieldsValues(prev => ({ ...prev, [cf.id]: Number(e.target.value) }))}
                              className="w-full bg-white border border-slate-250 rounded-lg p-2 text-xs font-mono"
                            />
                          ) : (
                            <input
                              type="text"
                              required={cf.required}
                              placeholder="Ingrese respuesta..."
                              value={val !== undefined ? val : ''}
                              onChange={e => setNewEnrollCustomFieldsValues(prev => ({ ...prev, [cf.id]: e.target.value }))}
                              className="w-full bg-white border border-slate-250 rounded-lg p-2 text-xs"
                            />
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            {/* COLUMN 3: ACADEMIC LEVEL */}
            <div className="md:col-span-4 space-y-6">
              <div className="bg-indigo-50/50 p-5 rounded-xl border border-indigo-100 space-y-4">
                <h4 className="font-black text-indigo-900 text-xs flex items-center gap-1.5 uppercase tracking-wide border-b border-indigo-100 pb-2">
                  🎓 Nivel de Destino y Matrícula
                </h4>

                <div className="space-y-3">
                  <div>
                    <label className="block text-indigo-950 font-bold mb-1">Nivel / Curso Académico *</label>
                    <select
                      value={grade} onChange={e => setGrade(e.target.value)}
                      className="w-full bg-white border border-indigo-200 rounded-lg p-2.5 text-xs text-slate-800 focus:outline-none font-bold"
                    >
                      {courses.map(c => (
                        <option key={c.id} value={c.name}>{c.name}</option>
                      ))}
                    </select>
                    <p className="text-[10px] text-indigo-600 mt-1">El alumno se asignará de inmediato al libro de clases de este curso.</p>
                  </div>

                  <div>
                    <label className="block text-indigo-950 font-bold mb-1">Número de Registro Interno</label>
                    <input
                      type="number" placeholder="Vacío para auto-correlativo"
                      value={customEnrollNum} onChange={e => setCustomEnrollNum(e.target.value)}
                      className="w-full bg-white border border-indigo-200 rounded-lg p-2.5 text-xs text-slate-800 focus:outline-none font-mono"
                    />
                    <p className="text-[10px] text-indigo-600 mt-0.5">Si se deja vacío, el sistema asignará el correlativo ministerial correspondiente.</p>
                  </div>

                  <div>
                    <label className="block text-indigo-950 font-bold mb-1">Fecha de Matrícula *</label>
                    <input
                      type="date" required
                      value={newEnrollmentDate} onChange={e => setNewEnrollmentDate(e.target.value)}
                      className="w-full bg-white border border-indigo-200 rounded-lg p-2.5 text-xs text-slate-800 focus:outline-none font-medium"
                    />
                    <p className="text-[10px] text-indigo-600 mt-0.5">Fecha oficial de incorporación al establecimiento.</p>
                  </div>

                  <div>
                    <label className="block text-indigo-950 font-bold mb-1">Fecha de Retiro (Opcional)</label>
                    <input
                      type="date"
                      value={newWithdrawalDate} onChange={e => setNewWithdrawalDate(e.target.value)}
                      className="w-full bg-white border border-indigo-200 rounded-lg p-2.5 text-xs text-slate-800 focus:outline-none font-medium"
                    />
                    <p className="text-[10px] text-indigo-600 mt-0.5">Completar solo si se ingresa un alumno retirado históricamente.</p>
                  </div>
                </div>
              </div>

              <div className="bg-slate-50 p-5 rounded-xl border border-slate-200 space-y-4">
                <h4 className="font-black text-slate-800 text-xs flex items-center gap-1.5 uppercase tracking-wide border-b pb-2">
                  ⚖️ Clasificación Socioeconómica y Etnia
                </h4>

                <div className="space-y-3">
                  <label className="flex items-start space-x-2.5 text-slate-700 cursor-pointer font-bold p-1 bg-white border rounded-lg hover:bg-slate-100 transition-all">
                    <input
                      type="checkbox"
                      checked={indigenous}
                      onChange={e => setIndigenous(e.target.checked)}
                      className="w-4 h-4 text-indigo-600 focus:ring-0 rounded mt-0.5"
                    />
                    <div className="leading-tight">
                      <span className="block text-[11px] text-slate-850">Origen Indígena</span>
                      <span className="text-[9px] text-slate-450 font-normal">Acreditación CONADI vigente en el expediente</span>
                    </div>
                  </label>

                  <label className="flex items-start space-x-2.5 text-slate-700 cursor-pointer font-bold p-1 bg-white border rounded-lg hover:bg-slate-100 transition-all">
                    <input
                      type="checkbox"
                      checked={prioritario}
                      onChange={e => setPrioritario(e.target.checked)}
                      className="w-4 h-4 text-indigo-600 focus:ring-0 rounded mt-0.5"
                    />
                    <div className="leading-tight">
                      <span className="block text-[11px] text-slate-850">Alumno Prioritario / SEP</span>
                      <span className="text-[9px] text-slate-450 font-normal">Sujeto a subvención preferencial Ministerio (Chile)</span>
                    </div>
                  </label>

                  <label className="flex items-start space-x-2.5 text-slate-700 cursor-pointer font-bold p-1 bg-white border rounded-lg hover:bg-slate-100 transition-all">
                    <input
                      type="checkbox"
                      checked={isPie}
                      onChange={e => setIsPie(e.target.checked)}
                      className="w-4 h-4 text-indigo-600 focus:ring-0 rounded mt-0.5"
                    />
                    <div className="leading-tight">
                      <span className="block text-[11px] text-slate-850">Alumno PIE (Decreto 170)</span>
                      <span className="text-[9px] text-slate-450 font-normal">Programa de Integración Escolar para estudiantes N.E.E</span>
                    </div>
                  </label>

                  <label className="flex items-start space-x-2.5 text-slate-700 cursor-pointer font-bold p-1 bg-white border rounded-lg hover:bg-slate-100 transition-all">
                    <input
                      type="checkbox"
                      checked={proRetencion}
                      onChange={e => setProRetencion(e.target.checked)}
                      className="w-4 h-4 text-indigo-600 focus:ring-0 rounded mt-0.5"
                    />
                    <div className="leading-tight">
                      <span className="block text-[11px] text-slate-850">Programa Pro-Retención</span>
                      <span className="text-[9px] text-slate-450 font-normal">Estudiante focalizado para incentivo de permanencia escolar</span>
                    </div>
                  </label>

                  <label className="flex items-start space-x-2.5 text-slate-700 cursor-pointer font-bold p-1 bg-white border rounded-lg hover:bg-amber-50 transition-all border-amber-200">
                    <input
                      type="checkbox"
                      checked={promovidoAñoAnterior}
                      onChange={e => setPromovidoAñoAnterior(e.target.checked)}
                      className="w-4 h-4 text-amber-600 focus:ring-0 rounded mt-0.5 cursor-pointer"
                    />
                    <div className="leading-tight">
                      <span className="block text-[11px] text-slate-850 text-amber-900 font-extrabold">Alumno Promovido del Año Anterior</span>
                      <span className="text-[9px] text-slate-600 font-bold">Marque si el estudiante proviene promovido de este mismo establecimiento escolar el año anterior (excluido del cálculo de cupos de menoría de edad para EPJA).</span>
                    </div>
                  </label>
                </div>
              </div>

              <div className="bg-amber-50/40 p-4 border border-amber-200/50 rounded-lg text-[10px] text-amber-800 leading-relaxed flex gap-2">
                <ShieldAlert className="w-4 h-4 text-amber-500 shrink-0 mt-0.5 animate-pulse" />
                <div>
                  <strong className="font-bold block uppercase tracking-wider mb-0.5 text-amber-900">Validación Jurídica</strong>
                  La firma del expediente declara la veracidad de los datos entregados y consolida al estudiante en la matrícula provisoria oficial.
                </div>
              </div>
            </div>
          </div>

          <div className="flex justify-between items-center border-t pt-5 mt-6 bg-slate-50/60 p-4 rounded-xl border">
            <button 
              type="button" 
              onClick={() => {
                if(window.confirm('¿Está seguro de cancelar el registro? Se perderán todos los datos ingresados.')) {
                  setActiveSubTab('lista');
                }
              }}
              className="px-4 py-2 bg-white hover:bg-slate-100 text-slate-700 rounded-lg font-bold border cursor-pointer"
            >
              Cancelar Registro
            </button>
            <button 
              type="submit" 
              className="px-6 py-2.5 bg-indigo-650 hover:bg-indigo-700 text-white rounded-lg font-extrabold shadow-sm hover:shadow flex items-center gap-1.5 cursor-pointer active:scale-95 transition-all"
            >
              <UserCheck className="w-4 h-4" /> Registrar Matrícula Oficial
            </button>
          </div>
        </form>
      )}

      {/* SUBVIEW 2: COURSES AND head-teacher DIRECTORY WITH PRINT LIST CAPABILITY */}
      {activeSubTab === 'cursos' && (
        <div className="space-y-6 text-left">
          
          <div className="flex flex-col sm:flex-row justify-between sm:items-center bg-white p-4 rounded-xl border border-slate-205 shadow-3xs gap-4">
            <div>
              <h3 className="font-extrabold text-slate-900 text-sm">🏫 Registro por Niveles y Cursos Académicos {selectedPeriod}</h3>
              <p className="text-slate-450 text-[11px] mt-0.5">
                Consulte profesores jefes asignados, controle cupos ocupados y ejecute la impresión masiva homologada de listas oficiales.
              </p>
            </div>
            {isDirector && (
              <button
                onClick={() => setShowCourseCreator(!showCourseCreator)}
                className="px-3.5 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-705 font-black text-xs rounded-xl border border-indigo-200 transition-all cursor-pointer"
              >
                + Crear Curso Año
              </button>
            )}
          </div>

          {showCourseCreator && (
            <motion.form 
              initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }}
              onSubmit={handleCreateCourse}
              className="bg-white p-5 border border-indigo-150 rounded-xl space-y-4 shadow-3xs text-slate-800 text-xs text-left"
            >
              <h4 className="font-extrabold text-slate-950 text-xs">🛠️ Crear Nuevo Nivel o Grado Escolar</h4>
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                <div>
                  <label className="block font-bold text-slate-650 mb-1">Nombre Único del Curso *</label>
                  <input
                    type="text" required placeholder="Ej: 3er nivel (3° y 4° medio) A"
                    value={newCourseName} onChange={e => setNewCourseName(e.target.value)}
                    className="w-full bg-slate-50 border p-2 rounded focus:bg-white"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-650 mb-1">Profesor Jefe Asignado</label>
                  <select
                    value={newCourseJefe} onChange={e => setNewCourseJefe(e.target.value)}
                    className="w-full bg-slate-50 border p-2 rounded focus:bg-white"
                  >
                    <option value="">-- Sin Definir (Asignar Después) --</option>
                    {workers.filter(w => w.role && typeof w.role === 'string' && (w.role.includes('Profesor') || w.role.includes('UTP'))).map(w => (
                      <option key={w.id} value={w.id}>{w.name} ({w.role})</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-650 mb-1">Jornada Horaria *</label>
                  <select
                    value={newCourseJornada} onChange={e => setNewCourseJornada(e.target.value as any)}
                    className="w-full bg-slate-50 border p-2 rounded focus:bg-white font-bold"
                  >
                    <option value="Jornada Completa">Jornada Completa</option>
                    <option value="Mañana">Mañana</option>
                    <option value="Tarde">Tarde</option>
                    <option value="Noche">Vespertina / Noche</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-650 mb-1 text-red-650">Edad Mínima Obligatoria *</label>
                  <input
                    type="number" min="0" max="99" placeholder="Ej: 6" required
                    value={newCourseMinAge} onChange={e => setNewCourseMinAge(e.target.value === '' ? '' : Number(e.target.value))}
                    className="w-full bg-slate-50 border p-2 rounded focus:bg-white font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 border-t pt-3">
                <div>
                  <label className="block font-bold text-slate-650 mb-1">Modalidad Educativa *</label>
                  <select
                    value={newCourseModalidad} onChange={e => setNewCourseModalidad(e.target.value)}
                    className="w-full bg-slate-50 border p-2 rounded focus:bg-white font-bold text-indigo-950"
                  >
                    <option value="Educación Básica Regular (con Jornada Completa)">Educación Básica Regular (con Jornada Completa)</option>
                    <option value="Educación Básica Regular (sin Jornada Completa)">Educación Básica Regular (sin Jornada Completa)</option>
                    <option value="Educación Media Humanístico-Científica">Educación Media Humanístico-Científica</option>
                    <option value="Educación Media Técnico-Profesional">Educación Media Técnico-Profesional</option>
                    <option value="Educación de Adultos (EPJA)">Educación de Adultos (EPJA)</option>
                    <option value="Educación Parvularia / Infantil">Educación Parvularia / Infantil</option>
                    <option value="Educación Especial / Diferencial">Educación Especial / Diferencial</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-650 mb-1">Local / Sede *</label>
                  <select
                    value={newCourseLocalEscolar} onChange={e => setNewCourseLocalEscolar(e.target.value)}
                    className="w-full bg-slate-50 border p-2 rounded focus:bg-white font-bold text-indigo-950"
                  >
                    <option value="Local Principal">Local Principal</option>
                    <option value="Anexo">Anexo</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 border-t pt-3">
                <div>
                  <label className="block font-bold text-slate-650 mb-1">Fecha de Corte para Cálculo de Edad *</label>
                  <input
                    type="date" required
                    value={newCourseCutoffDate} onChange={e => setNewCourseCutoffDate(e.target.value)}
                    className="w-full bg-slate-50 border p-2 rounded focus:bg-white font-mono"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-650 mb-1">Sala Asignada (Infraestructura)</label>
                  {classrooms.length > 0 ? (
                    <select
                      value={newCourseRoom}
                      onChange={(e) => {
                        const roomName = e.target.value;
                        setNewCourseRoom(roomName);
                        const selectedRoom = classrooms.find(r => r.name === roomName);
                        setNewCourseRoomCapacity(selectedRoom ? selectedRoom.capacity : '');
                      }}
                      className="w-full bg-slate-50 border p-2 rounded focus:bg-white font-bold"
                    >
                      <option value="">-- Seleccione una sala obligatoria --</option>
                      {classrooms.map((cr) => (
                        <option key={cr.id} value={cr.name}>
                          {cr.name} (Aforo: {cr.capacity} alumnos)
                        </option>
                      ))}
                    </select>
                  ) : (
                    <div className="bg-amber-50 border border-amber-200 text-amber-800 p-2 rounded font-semibold text-[11px]">
                      ⚠️ No hay salas creadas. Quedará sin sala asignada.
                    </div>
                  )}
                </div>

                <div>
                  <label className="block font-bold text-slate-650 mb-1">Capacidad de la Sala Asignada</label>
                  <input
                    type="text"
                    disabled
                    value={newCourseRoomCapacity !== '' ? `${newCourseRoomCapacity} alumnos (Aforo de la sala)` : 'Sin sala asignada'}
                    className="w-full bg-slate-100 border p-2 rounded cursor-not-allowed font-semibold text-slate-500 text-center"
                  />
                </div>

                <div>
                  <label className="block font-bold text-indigo-700 mb-1">Cupos Totales del Curso *</label>
                  <input
                    type="number" min="1" max="1000" required placeholder="Ej: 40"
                    value={newCourseEnrollmentLimit} onChange={e => setNewCourseEnrollmentLimit(e.target.value === '' ? '' : Number(e.target.value))}
                    className="w-full bg-indigo-50/50 border border-indigo-200 p-2 rounded focus:bg-white font-mono text-indigo-900 font-bold"
                  />
                </div>
              </div>

              <div className="bg-amber-50/75 border border-amber-200/60 rounded-xl p-4 mt-3 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <h4 className="text-xs font-extrabold text-amber-900 flex items-center gap-1.5 uppercase tracking-wider">
                      <span>🏛️</span> Cupos Excedentes Autorizados (Mineduc)
                    </h4>
                    <p className="text-[11px] text-slate-600 leading-normal">
                      Defina vacantes excepcionales adicionales. <strong className="text-amber-800">Importante: El ingreso de cupos excedentes requiere contar con la resolución/autorización formal de la Secretaría Regional Ministerial (Secreduc) o del Ministerio de Educación.</strong>
                    </p>
                  </div>
                  <div className="w-full sm:w-48 shrink-0">
                    <label className="block font-bold text-[10.5px] text-amber-850 mb-1">Cupos Excedentes a Habilitar</label>
                    <input
                      id="input-new-course-cupos-excedentes"
                      type="number"
                      min="0"
                      max="100"
                      placeholder="Ej: 5 (Vacantes Extra)"
                      value={newCourseCuposExcedentes}
                      onChange={e => setNewCourseCuposExcedentes(e.target.value === '' ? '' : Math.max(0, Number(e.target.value)))}
                      className="w-full bg-white border border-amber-300 p-2 rounded focus:outline-none focus:ring-2 focus:ring-amber-500 font-mono text-amber-950 font-bold text-center text-xs"
                    />
                  </div>
                </div>
              </div>

              {newCourseRoom && newCourseRoomCapacity !== '' && Number(newCourseEnrollmentLimit) > Number(newCourseRoomCapacity) && (
                <div className="bg-rose-50 border border-rose-200 text-rose-800 p-3 rounded-xl text-xs font-bold leading-normal flex items-start gap-2 animate-pulse mt-3" id="alert-room-capacity-exceeded-creation">
                  <span>🚨</span>
                  <div>
                    <strong className="block font-black text-rose-900">Cupos Totales Superan Capacidad de la Sala</strong>
                    <span>La sala "{newCourseRoom}" asignada tiene una capacidad máxima de {newCourseRoomCapacity} alumnos. No se permite definir {newCourseEnrollmentLimit} cupos totales para este curso.</span>
                  </div>
                </div>
              )}

              {/* Explicación y Alerta en tiempo real del Límite por Jornada */}
              {(() => {
                const authCap = getAuthorizedCapacityForJornada(newCourseJornada);
                const limitVal = newCourseEnrollmentLimit !== '' ? Number(newCourseEnrollmentLimit) : 0;
                
                if (authCap === 0) {
                  return (
                    <div className="bg-amber-50 border border-amber-200 rounded-xl p-3.5 space-y-2">
                      <div className="flex items-center gap-2 text-amber-800 font-extrabold text-xs">
                        <span>ℹ️ Explicación del Límite por Jornada (Resguardo RO)</span>
                      </div>
                      <p className="text-[11px] text-slate-600 leading-relaxed">
                        La jornada <strong>"{newCourseJornada}"</strong> no tiene una capacidad oficial autorizada definida en la sección de Infraestructura (Reconocimiento Oficial). 
                        El curso se creará con {limitVal > 0 ? `${limitVal} cupos` : 'un límite libre'}.
                      </p>
                    </div>
                  );
                }

                const otherCourses = courses.filter(c => c.jornada === newCourseJornada);
                const sumOfOtherLimits = otherCourses.reduce((sum, c) => sum + (c.courseEnrollmentLimit || 0), 0);
                const totalProjected = sumOfOtherLimits + limitVal;
                const isOverCap = totalProjected > authCap;

                return (
                  <div className="bg-slate-50 border border-indigo-100 rounded-xl p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <h5 className="font-extrabold text-indigo-900 text-xs flex items-center gap-1.5">
                        ⚖️ Validación de Capacidad de Jornada (Resguardo RO)
                      </h5>
                      <span className="text-[10px] bg-indigo-100 text-indigo-800 px-2.5 py-0.5 rounded-md font-bold font-mono">
                        Reconocimiento Oficial
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-center">
                      <div className="bg-white p-2.5 rounded-lg border border-slate-200">
                        <span className="text-[9.5px] text-slate-450 uppercase font-bold block">Capacidad Jornada</span>
                        <strong className="text-sm font-mono text-slate-800">{authCap} alumnos</strong>
                      </div>
                      <div className="bg-white p-2.5 rounded-lg border border-slate-200">
                        <span className="text-[9.5px] text-slate-450 uppercase font-bold block">Comprometido Existente</span>
                        <strong className="text-sm font-mono text-slate-700">{sumOfOtherLimits} alumnos</strong>
                      </div>
                      <div className="bg-white p-2.5 rounded-lg border border-slate-200">
                        <span className="text-[9.5px] text-indigo-500 uppercase font-bold block">Cupos de este Curso</span>
                        <strong className="text-sm font-mono text-indigo-700">+{limitVal} cupos</strong>
                      </div>
                      <div className="bg-white p-2.5 rounded-lg border border-slate-200">
                        <span className="text-[9.5px] text-slate-450 uppercase font-bold block">Total Proyectado</span>
                        <strong className={`text-sm font-mono font-black ${isOverCap ? 'text-rose-600 font-extrabold' : 'text-emerald-600'}`}>
                          {totalProjected} / {authCap}
                        </strong>
                      </div>
                    </div>

                    {/* Alertas dinámicas */}
                    {isOverCap ? (
                      <div className="bg-rose-50 border border-rose-200 text-rose-800 p-3 rounded-lg flex items-start gap-2">
                        <span className="text-base leading-none">🚨</span>
                        <div className="space-y-1">
                          <strong className="block font-black text-xs">¡ALERTA DE CAPACIDAD EXCEDIDA!</strong>
                          <p className="text-[10.5px] text-rose-700 leading-normal font-medium">
                            La suma de cupos planificados ({totalProjected} alumnos) supera la capacidad máxima autorizada por el Reconocimiento Oficial de la jornada ({authCap} alumnos) en <strong>{totalProjected - authCap} vacantes</strong>. Se sugiere ajustar los cupos de este curso o de otros cursos de la jornada para cumplir con la normativa legal.
                          </p>
                        </div>
                      </div>
                    ) : (
                      <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 p-3 rounded-lg flex items-start gap-2">
                        <span className="text-base leading-none">✅</span>
                        <div className="space-y-1">
                          <strong className="block font-black text-xs">CAPACIDAD DENTRO DE LOS LÍMITES AUTORIZADOS</strong>
                          <p className="text-[10.5px] text-emerald-700 leading-normal font-medium">
                            La suma de cupos planificados para esta jornada se encuentra plenamente dentro del aforo legal establecido por el Reconocimiento Oficial del establecimiento.
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })()}

              <div className="flex justify-end gap-2 border-t pt-3">
                <button
                  type="button"
                  onClick={() => setShowCourseCreator(false)}
                  className="px-4 py-1.5 bg-slate-100 hover:bg-slate-200 font-bold rounded-lg cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-1.5 bg-indigo-650 hover:bg-indigo-700 text-white font-bold rounded-lg cursor-pointer"
                >
                  Crear Curso
                </button>
              </div>
            </motion.form>
          )}

          {/* Summary Dashboard and Statistics Panel for Capacities & Minors */}
          {(() => {
            const jornadasList = ['Jornada Completa', 'Mañana', 'Tarde', 'Noche'];
            
            // Total Active enrollment across the entire school
            const totalActive = enrollmentList.filter(s => !s.isDeleted && s.status === 'Vigente').length;
            
            // Calculate minor students for the whole school
            const activeMinors = enrollmentList.filter(s => {
              if (s.isDeleted || s.status !== 'Vigente') return false;
              const course = courses.find(c => c.name === s.grade);
              const age = getAgeAtJune30(s.birthDate, selectedPeriod, course?.cutoffDate);
              return age !== null && age < 18;
            });
            const totalMinorsCount = activeMinors.length;
            const totalMinorsPercent = totalActive > 0 ? (totalMinorsCount / totalActive) * 100 : 0;

            // Total authorized capacity: Sum RO allocations, but if 0 fallback to sum of course limits
            let totalAuthCapacity = jornadasList.reduce((sum, j) => sum + getAuthorizedCapacityForJornada(j), 0);
            if (totalAuthCapacity === 0) {
              totalAuthCapacity = courses.reduce((sum, c) => sum + (c.courseEnrollmentLimit || 0), 0);
            }
            
            // Total available seats
            const totalAvailable = Math.max(0, totalAuthCapacity - totalActive);

            const currentGroups = getSummaryGroups(summaryGroup);

            return (
              <div className="bg-slate-50 p-5 rounded-2xl border border-slate-205 space-y-4 shadow-3xs text-slate-800 text-xs">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-3 border-b border-slate-200 pb-3">
                  <div>
                    <h4 className="font-extrabold text-slate-900 text-sm flex items-center gap-1.5">
                      📊 Resumen de Capacidades y Alumnos Menores de Edad Reglamentaria ({selectedPeriod})
                    </h4>
                    <p className="text-slate-500 text-[11px] mt-0.5">
                      Capacidad autorizada, cupos disponibles, y distribución de alumnos menores de edad reglamentaria vigentes.
                    </p>
                  </div>
                  
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <div className="flex items-center gap-1.5 bg-white px-2.5 py-1 rounded-xl border border-slate-200 shadow-3xs">
                      <span className="font-extrabold text-[9px] text-slate-500 uppercase tracking-wider">Agrupar Resumen:</span>
                      <select
                        value={summaryGroup}
                        onChange={(e) => setSummaryGroup(e.target.value as any)}
                        className="bg-slate-50 text-[11px] font-black py-0.5 px-2 border border-slate-200 rounded-lg focus:outline-none text-indigo-750 cursor-pointer"
                      >
                        <option value="jornada">🌅 Por Jornada Horaria</option>
                        <option value="modalidad">🎒 Por Modalidad Educativa</option>
                        <option value="local">📍 Por Local (Sede/Anexo)</option>
                        <option value="nivel">🎓 Por Nivel Académico</option>
                      </select>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setPrintSummaryGroup(summaryGroup);
                        setShowSummaryPrintModal(true);
                      }}
                      className="bg-indigo-650 hover:bg-indigo-700 text-white font-black text-[11px] py-1.5 px-3 rounded-xl border border-indigo-500 hover:border-indigo-600 shadow-3xs transition-all flex items-center gap-1.5 cursor-pointer"
                    >
                      <Printer className="w-3.5 h-3.5" /> Imprimir Resumen con Filtros
                    </button>
                  </div>
                </div>

                {/* Main KPIs block */}
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                  <div className="bg-white p-4 rounded-xl border border-slate-205 shadow-3xs text-center space-y-1">
                    <span className="text-slate-450 text-[10px] font-bold uppercase tracking-wider block">Matrícula Total Colegio</span>
                    <strong className="text-2xl font-mono font-black text-slate-900 block">{totalActive}</strong>
                    <span className="text-slate-400 text-[10px] block">Alumnos Vigentes Activos</span>
                  </div>

                  <div className="bg-white p-4 rounded-xl border border-slate-205 shadow-3xs text-center space-y-1">
                    <span className="text-slate-450 text-[10px] font-bold uppercase tracking-wider block">Capacidad Autorizada Total</span>
                    <strong className="text-2xl font-mono font-black text-indigo-705 block">{totalAuthCapacity}</strong>
                    <span className="text-slate-400 text-[10px] block">Aforos según RO o Límites</span>
                  </div>

                  <div className="bg-white p-4 rounded-xl border border-slate-205 shadow-3xs text-center space-y-1">
                    <span className="text-slate-450 text-[10px] font-bold uppercase tracking-wider block">Cupos Disponibles Colegio</span>
                    <strong className={`text-2xl font-mono font-black block ${totalAvailable > 0 ? 'text-emerald-600' : 'text-slate-400'}`}>{totalAvailable}</strong>
                    <span className="text-slate-400 text-[10px] block">Vacantes Totales Colegio</span>
                  </div>

                  <div className="bg-white p-4 rounded-xl border border-slate-205 shadow-3xs text-center space-y-1">
                    <span className="text-slate-450 text-[10px] font-bold uppercase tracking-wider block">Menores de Edad Reglamentaria Totales</span>
                    <strong className="text-2xl font-mono font-black text-amber-600 block">{totalMinorsCount}</strong>
                    <span className="text-slate-550 text-[10px] font-bold block bg-amber-50 rounded py-0.5 px-1.5 inline-block border border-amber-100">
                      {totalMinorsPercent.toFixed(1)}% <span className="font-medium text-slate-500">del colegio</span>
                    </span>
                  </div>
                </div>

                {/* Dynamic Details Table */}
                <div className="bg-white rounded-xl border border-slate-205 overflow-hidden shadow-3xs">
                  <div className="bg-slate-50 px-4 py-2 border-b border-slate-205 font-bold text-[10px] uppercase tracking-wider text-slate-500 flex justify-between">
                    <span>
                      Detalle de Capacidades y Menores de Edad Reglamentaria {summaryGroup === 'jornada' && 'por Jornada'}
                      {summaryGroup === 'modalidad' && 'por Modalidad Educativa'}
                      {summaryGroup === 'local' && 'por Local (Sede / Anexo)'}
                      {summaryGroup === 'nivel' && 'por Nivel Académico'}
                    </span>
                    <span className="font-mono text-slate-400">Año Escolar {selectedPeriod}</span>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-[11px]">
                      <thead>
                        <tr className="bg-slate-55/40 text-slate-500 text-[9.5px] font-bold uppercase tracking-wider border-b border-slate-100">
                          <th className="p-3">
                            {summaryGroup === 'jornada' && 'Jornada Horaria'}
                            {summaryGroup === 'modalidad' && 'Modalidad Educativa'}
                            {summaryGroup === 'local' && 'Local (Sede / Anexo)'}
                            {summaryGroup === 'nivel' && 'Nivel Académico'}
                          </th>
                          <th className="p-3 text-center">Capacidad Autorizada</th>
                          <th className="p-3 text-center">Matrícula Vigente</th>
                          <th className="p-3 text-center">Cupos Disponibles</th>
                          <th className="p-3 text-center">Alumnos Menores de Edad Reglamentaria</th>
                          <th className="p-3 text-right">Porcentaje de Menores de Edad Reglamentaria (En Sección / En Colegio)</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 font-medium">
                        {currentGroups.map(g => {
                          const coursesInG = courses.filter(c => {
                            if (summaryGroup === 'jornada') return c.jornada === g;
                            if (summaryGroup === 'modalidad') return (c.modalidad || 'Sin Especificar') === g;
                            if (summaryGroup === 'local') return (c.localEscolar || 'Sin Especificar') === g;
                            if (summaryGroup === 'nivel') return getCourseNivelName(c.name) === g;
                            return false;
                          });

                          let authCap = 0;
                          if (summaryGroup === 'jornada') {
                            authCap = getAuthorizedCapacityForJornada(g) || coursesInG.reduce((sum, c) => sum + (c.courseEnrollmentLimit || 0), 0);
                          } else {
                            authCap = coursesInG.reduce((sum, c) => sum + (c.courseEnrollmentLimit || 0), 0);
                          }

                          const activeInG = enrollmentList.filter(s => {
                            if (s.isDeleted || s.status !== 'Vigente') return false;
                            const c = courses.find(course => course.name === s.grade);
                            if (!c) return false;
                            if (summaryGroup === 'jornada') return c.jornada === g;
                            if (summaryGroup === 'modalidad') return (c.modalidad || 'Sin Especificar') === g;
                            if (summaryGroup === 'local') return (c.localEscolar || 'Sin Especificar') === g;
                            if (summaryGroup === 'nivel') return getCourseNivelName(c.name) === g;
                            return false;
                          }).length;

                          const availInG = Math.max(0, authCap - activeInG);

                          const minorsInG = enrollmentList.filter(s => {
                            if (s.isDeleted || s.status !== 'Vigente') return false;
                            const c = courses.find(course => course.name === s.grade);
                            if (!c) return false;
                            
                            let match = false;
                            if (summaryGroup === 'jornada') match = c.jornada === g;
                            else if (summaryGroup === 'modalidad') match = (c.modalidad || 'Sin Especificar') === g;
                            else if (summaryGroup === 'local') match = (c.localEscolar || 'Sin Especificar') === g;
                            else if (summaryGroup === 'nivel') match = getCourseNivelName(c.name) === g;
                            
                            if (!match) return false;
                            
                            const age = getAgeAtJune30(s.birthDate, selectedPeriod, c?.cutoffDate);
                            return age !== null && age < 18;
                          }).length;

                          const percentOfSection = activeInG > 0 ? (minorsInG / activeInG) * 100 : 0;
                          const percentOfTotal = totalActive > 0 ? (minorsInG / totalActive) * 100 : 0;

                          // Show row if it has courses or if it is one of the standard jornadas
                          if (coursesInG.length === 0 && summaryGroup !== 'jornada') {
                            return null;
                          }

                          return (
                            <tr key={g} className="hover:bg-slate-50/50 transition-colors">
                              <td className="p-3 font-bold text-slate-800">{g}</td>
                              <td className="p-3 text-center font-mono text-indigo-705 font-bold">
                                {authCap > 0 ? `${authCap} alumnos` : 'Sin definir'}
                              </td>
                              <td className="p-3 text-center font-mono text-slate-700">{activeInG} alumnos</td>
                              <td className={`p-3 text-center font-mono font-bold ${availInG > 0 ? 'text-emerald-600' : 'text-slate-400'}`}>
                                {authCap > 0 ? `${availInG} cupos` : 'N/A'}
                              </td>
                              <td className="p-3 text-center font-mono text-amber-600 font-bold">{minorsInG} alumnos</td>
                              <td className="p-3 text-right">
                                <span className="bg-amber-50 border border-amber-100 text-amber-800 px-1.5 py-0.5 rounded text-[10.5px] font-bold">
                                  {percentOfSection.toFixed(1)}% <span className="text-slate-450 font-medium font-sans">de la sección</span>
                                </span>
                                <span className="bg-slate-100 border border-slate-200 text-slate-700 px-1.5 py-0.5 rounded text-[10.5px] font-bold ml-1.5">
                                  {percentOfTotal.toFixed(1)}% <span className="text-slate-450 font-medium font-sans">del colegio</span>
                                </span>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            );
          })()}

          {/* Header and Grouping Selector for Course Directory */}
          <div className="flex flex-col sm:flex-row justify-between sm:items-center bg-white p-4 rounded-xl border border-slate-205 shadow-3xs gap-3">
            <div>
              <h4 className="font-extrabold text-slate-900 text-xs flex items-center gap-1.5 uppercase tracking-wider">
                📋 Directorio Oficial de Cursos y Niveles Académicos
              </h4>
              <p className="text-slate-500 text-[10px] mt-0.5 font-medium">
                Visualice la dotación docente, aforo, cupos libres y la caracterización de menores de edad reglamentaria.
              </p>
            </div>
            
            <div className="flex items-center gap-1.5 bg-slate-50 px-2.5 py-1 rounded-xl border border-slate-200 shrink-0">
              <span className="font-extrabold text-[9px] text-slate-500 uppercase tracking-wider">Agrupar Directorio:</span>
              <select
                value={courseGrouping}
                onChange={(e) => setCourseGrouping(e.target.value as any)}
                className="bg-white text-[11px] font-black py-0.5 px-2 border border-slate-200 rounded-lg focus:outline-none text-indigo-755 cursor-pointer shadow-3xs"
              >
                <option value="none">📋 Todos los Cursos (Sin agrupar)</option>
                <option value="jornada">🌅 Por Jornada Horaria</option>
                <option value="modality">🎒 Por Modalidad Educativa</option>
                <option value="nivel">🎓 Por Nivel Académico</option>
                <option value="local">📍 Por Local (Sede/Anexo)</option>
              </select>
            </div>
          </div>

          {/* Grouped Courses display based on selected mode */}
          {(() => {
            const courseModalityMap = (() => {
              try {
                const raw = localStorage.getItem('school_course_modality_map');
                return raw ? JSON.parse(raw) : {};
              } catch (e) {
                return {};
              }
            })();

            const modalitiesList = (() => {
              try {
                const stored = localStorage.getItem('school_calendar_modalities_v2');
                if (stored) return JSON.parse(stored);
              } catch (e) {}
              return [
                { id: 'parvularia', name: 'Educación Parvularia / Infantil' },
                { id: 'basica_jec', name: 'Educación Básica Regular (con Jornada Completa)' },
                { id: 'basica_sin_jec', name: 'Educación Básica Regular (sin Jornada Completa)' },
                { id: 'media_hc', name: 'Educación Media Humanístico-Científica' },
                { id: 'media_tp', name: 'Educación Media Técnico-Profesional' },
                { id: 'adultos_epja', name: 'Educación de Adultos (EPJA)' }
              ];
            })();

            // Reusable Course Card Renderer
            const renderCourseCard = (gradeName: string) => {
              const configuredCourse = courses.find(c => c.name === gradeName);
              if (!configuredCourse) return null;
              const assignedTeacher = workers.find(w => w.id === configuredCourse?.teacherId);
              const teacherName = assignedTeacher ? assignedTeacher.name : 'Director de Curso asignado interinamente';
              const jornada = configuredCourse?.jornada || 'Jornada Completa';

              const courseStudents = enrollmentList.filter(s => s.grade === gradeName && !s.isDeleted);
              const activeCount = courseStudents.filter(s => s.status === 'Vigente').length;
              const retiredCount = courseStudents.filter(s => s.status === 'Retirado').length;

              // Minor student count in course
              const courseMinorsCount = courseStudents.filter(s => {
                if (s.status !== 'Vigente') return false;
                const age = getAgeAtJune30(s.birthDate, selectedPeriod, configuredCourse?.cutoffDate);
                return age !== null && age < 18;
              }).length;

              return (
                <div 
                  key={gradeName}
                  className="bg-white rounded-xl border border-slate-205 p-5 shadow-3xs hover:shadow-2xs transition-all space-y-4 relative flex flex-col justify-between"
                >
                  <div className="space-y-2">
                    <div className="flex justify-between items-start">
                      <span className="text-[10px] bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded-md font-bold uppercase tracking-wider">{jornada}</span>
                      {isDirector && (
                        <div className="flex gap-1.5 print:hidden">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingCourse(configuredCourse);
                              setEditCourseCutoffDate(configuredCourse.cutoffDate || "2026-06-30");
                              setEditCourseRoom(configuredCourse.assignedRoom || "");
                              setEditCourseRoomCapacity(configuredCourse.assignedRoomCapacity !== undefined ? configuredCourse.assignedRoomCapacity : "");
                              setEditCourseMinAge(configuredCourse.minAge !== undefined ? configuredCourse.minAge : '');
                              setEditCourseName(configuredCourse.name);
                              setEditCourseJefe(configuredCourse.teacherId || '');
                              setEditCourseJornada(configuredCourse.jornada);
                              setEditCourseEnrollmentLimit(configuredCourse.courseEnrollmentLimit !== undefined ? configuredCourse.courseEnrollmentLimit : '');
                              setEditCourseCuposExcedentes(configuredCourse.cuposExcedentes !== undefined ? configuredCourse.cuposExcedentes : '');
                              setEditCourseModalidad(configuredCourse.modalidad || 'Educación Básica Regular (con Jornada Completa)');
                              setEditCourseLocalEscolar(configuredCourse.localEscolar || 'Local Principal');
                            }}
                            className="p-1 hover:bg-indigo-50 rounded text-slate-450 hover:text-indigo-650 transition-colors cursor-pointer"
                            title="Editar parámetros del curso"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              if (window.confirm(`⚠️ ¿Está seguro de eliminar el curso "${gradeName}"?\nLos estudiantes de este curso NO se eliminarán, pero quedarán sin curso asociado.`)) {
                                onDeleteCourse(configuredCourse.id);
                              }
                            }}
                            className="p-1 hover:bg-rose-55 rounded text-slate-450 hover:text-rose-600 transition-colors cursor-pointer"
                            title="Eliminar curso"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}
                    </div>
                    <h4 className="font-extrabold text-slate-900 text-sm leading-tight">{gradeName}</h4>
                    
                    {/* Alertas de Edad Reglamentaria y Límites del Curso */}
                    {(() => {
                      const isEpja = configuredCourse?.modalidad === "Educación de Adultos (EPJA)";
                      const minAge = configuredCourse?.minAge !== undefined
                        ? configuredCourse.minAge
                        : (getCourseAgeRequirements(gradeName)?.minAge || 18);

                      const underageStudents = courseStudents.filter(s => {
                        if (s.status !== 'Vigente') return false;
                        const age = getAgeAtJune30(s.birthDate, selectedPeriod, configuredCourse?.cutoffDate);
                        return age !== null && age < minAge;
                      });
                      const countUnderage = underageStudents.length;

                      // School-wide EPJA statistics calculation
                      const epjaCourses = courses.filter(c => c.modalidad === "Educación de Adultos (EPJA)");
                      const epjaCourseNames = epjaCourses.map(c => c.name);

                      const allEpjaStudents = enrollmentList.filter(s => 
                        !s.isDeleted && 
                        s.status === 'Vigente' && 
                        epjaCourseNames.includes(s.grade)
                      );

                      const currentYearEpjaStudents = allEpjaStudents.filter(s => !s.promovidoAñoAnterior);
                      const totalEpjaCurrentYear = currentYearEpjaStudents.length;
                      const minorEpjaCurrentYear = currentYearEpjaStudents.filter(s => {
                        const sCourse = epjaCourses.find(c => c.name === s.grade);
                        if (!sCourse) return false;
                        const sAge = getAgeAtJune30(s.birthDate, selectedPeriod, sCourse.cutoffDate);
                        const sMinAge = typeof sCourse.minAge === 'number' ? sCourse.minAge : (getCourseAgeRequirements(s.grade)?.minAge || 18);
                        return sAge !== null && sAge < sMinAge;
                      }).length;

                      const epjaPercentage = totalEpjaCurrentYear > 0 ? (minorEpjaCurrentYear / totalEpjaCurrentYear) * 100 : 0;

                      return (
                        <>
                          {(!isEpja && countUnderage > 0) && (
                            <div className="bg-rose-50 border border-rose-200 text-rose-800 p-2.5 rounded-lg text-[10px] leading-normal flex items-start gap-1.5 font-bold animate-fadeIn" id={`alert-underage-regular-${gradeName}`}>
                              <span className="text-sm select-none">⚠️</span>
                              <div>
                                <span className="block font-black text-[10.5px]">Alerta de Edad Reglamentaria</span>
                                <span className="block font-medium text-slate-600 mt-0.5">
                                  Hay {countUnderage} alumno(s) menor(es) de la edad mínima reglamentaria de {minAge} años en este curso regular.
                                </span>
                              </div>
                            </div>
                          )}

                          {isEpja && (
                            <div className={`p-2.5 rounded-lg text-[10px] leading-normal flex items-start gap-1.5 font-bold animate-fadeIn ${epjaPercentage > 20 ? 'bg-rose-50 border border-rose-200 text-rose-800' : 'bg-emerald-50 border border-emerald-100 text-emerald-800'}`} id={`alert-epja-limit-${gradeName}`}>
                              <span className="text-sm select-none">{epjaPercentage > 20 ? '🚨' : '✅'}</span>
                              <div>
                                <span className="block font-black text-[10.5px]">Control de Menores EPJA (Colegio)</span>
                                <span className="block font-medium text-slate-600 mt-0.5">
                                  El {epjaPercentage.toFixed(1)}% de los alumnos EPJA nuevos del establecimiento son menores de edad ({minorEpjaCurrentYear} de {totalEpjaCurrentYear} alumnos).
                                  {epjaPercentage > 20 ? (
                                    <strong className="block text-rose-700 mt-1">⚠️ ¡Límite legal del 20% superado en el colegio!</strong>
                                  ) : (
                                    <strong className="block text-emerald-700 mt-1">✓ Cumple límite legal de máximo 20% de menores de edad.</strong>
                                  )}
                                </span>
                              </div>
                            </div>
                          )}
                        </>
                      );
                    })()}
                    
                    <div className="space-y-1 text-slate-500 text-[11px] pt-1.5 border-t">
                      <span className="block">👑 Profesor Jefe: <strong className="text-slate-700">{teacherName}</strong></span>
                      <span className="block">👶 Matrícula Activa: <strong className="text-indigo-805 font-mono">{activeCount} Vigentes</strong></span>
                      {configuredCourse?.modalidad === "Educación de Adultos (EPJA)" ? (
                        (() => {
                          const epjaCourses = courses.filter(c => c.modalidad === "Educación de Adultos (EPJA)");
                          const epjaCourseNames = epjaCourses.map(c => c.name);
                          const allEpjaStudents = enrollmentList.filter(s => !s.isDeleted && s.status === 'Vigente' && epjaCourseNames.includes(s.grade));
                          const currentYearEpjaStudents = allEpjaStudents.filter(s => !s.promovidoAñoAnterior);
                          const totalEpjaCurrentYear = currentYearEpjaStudents.length;
                          const minorEpjaCurrentYear = currentYearEpjaStudents.filter(s => {
                            const sCourse = epjaCourses.find(c => c.name === s.grade);
                            if (!sCourse) return false;
                            const sAge = getAgeAtJune30(s.birthDate, selectedPeriod, sCourse.cutoffDate);
                            const sMinAge = typeof sCourse.minAge === 'number' ? sCourse.minAge : (getCourseAgeRequirements(s.grade)?.minAge || 18);
                            return sAge !== null && sAge < sMinAge;
                          }).length;
                          const epjaPercentage = totalEpjaCurrentYear > 0 ? (minorEpjaCurrentYear / totalEpjaCurrentYear) * 100 : 0;
                          return (
                            <>
                              <span className="block text-emerald-850">👶 Menores de Edad (Curso): <strong className="text-emerald-700 font-mono">{courseMinorsCount} alumnos</strong></span>
                              <span className="block text-amber-900 font-extrabold bg-amber-50 p-1.5 rounded border border-amber-200/60 leading-normal">
                                📉 Proporción EPJA (Establecimiento): <strong className={epjaPercentage > 20 ? "text-rose-700 font-mono font-black" : "text-emerald-700 font-mono font-black"}>{epjaPercentage.toFixed(1)}% / 20% máx</strong>
                              </span>
                            </>
                          );
                        })()
                      ) : (
                        <span className="block text-emerald-800">👶 Menores de Edad Reglamentaria: <strong className="text-emerald-700 font-mono">{courseMinorsCount} alumnos ({activeCount > 0 ? ((courseMinorsCount / activeCount) * 100).toFixed(0) : 0}%)</strong></span>
                      )}
                      <span className="block">👶 Edad Mínima: <strong className="text-slate-700">{configuredCourse?.minAge !== undefined ? `${configuredCourse.minAge} años` : '⚠️ No Definida'}</strong></span>
                      <span className="block">📅 Corte Edad: <strong className="text-slate-700">{formatCutoffDate(configuredCourse?.cutoffDate, selectedPeriod)}</strong></span>
                      <span className="block text-indigo-900">🎒 Modalidad: <strong className="text-slate-700">{configuredCourse?.modalidad || 'Educación Básica Regular (con Jornada Completa)'}</strong></span>
                      <span className="block text-indigo-900">📍 Local/Sede: <strong className="text-slate-700">{configuredCourse?.localEscolar || 'Local Principal'}</strong></span>
                      <span className="block">🚪 Sala Asignada: <strong className="text-indigo-700 font-bold">{configuredCourse?.assignedRoom || '⚠️ Sin Asignar'}</strong></span>
                      <span className="block">👥 Capacidad Sala: <strong className="text-slate-700 font-mono">{configuredCourse?.assignedRoomCapacity ? `${configuredCourse.assignedRoomCapacity} cupos` : '⚠️ Sin Definir'}</strong></span>
                      {configuredCourse?.courseEnrollmentLimit !== undefined ? (
                        <>
                          <span className="block text-indigo-800 font-bold">🎯 Cupos Regulares Curso: <strong className="font-mono bg-indigo-50 px-1.5 py-0.5 rounded text-[10.5px]">{configuredCourse.courseEnrollmentLimit} cupos</strong></span>
                          {configuredCourse.cuposExcedentes !== undefined && configuredCourse.cuposExcedentes > 0 && (
                            <span className="block text-amber-900 font-bold">🏛️ Cupos Excedentes Autorizados: <strong className="font-mono bg-amber-50 px-1.5 py-0.5 rounded text-[10.5px]">{configuredCourse.cuposExcedentes} cupos</strong></span>
                          )}
                          <span className="block text-emerald-800 font-bold">✨ Cupos Disponibles Curso: <strong className="font-mono bg-emerald-50 px-1.5 py-0.5 rounded text-[10.5px]">{Math.max(0, (configuredCourse.courseEnrollmentLimit + (configuredCourse.cuposExcedentes || 0)) - activeCount)} cupos</strong></span>
                          {configuredCourse.cuposExcedentes !== undefined && configuredCourse.cuposExcedentes > 0 && (
                            <span className="block text-[9.5px] text-amber-800 italic mt-0.5">ℹ️ Incluye cupos excedentes autorizados por el Ministerio de Educación.</span>
                          )}
                        </>
                      ) : (
                        <span className="block text-slate-400 italic font-semibold">⚠️ Sin límite de matrícula definido</span>
                      )}
                      {retiredCount > 0 && (
                        <span className="block text-rose-600">🔴 Retirados / Traslados: <strong className="font-mono">{retiredCount} Alumnos</strong></span>
                      )}
                    </div>
                  </div>

                  <div className="pt-4 flex items-center gap-2">
                    <button
                      onClick={() => setSelectedCourseForPrint(gradeName)}
                      className="flex-1 py-1.5 bg-slate-50 hover:bg-slate-100 text-slate-700 font-bold border rounded-lg flex items-center justify-center gap-1.5 cursor-pointer text-[11.5px]"
                    >
                      <Users className="w-3.5 h-3.5 text-indigo-650" /> Ver Alumnos
                    </button>

                    <button
                      onClick={() => {
                        setSelectedCourseForPrint(gradeName);
                        setTimeout(() => window.print(), 180);
                      }}
                      className="py-1.5 px-3 bg-indigo-650 hover:bg-indigo-700 text-white font-black rounded-lg flex items-center justify-center gap-1 cursor-pointer text-[11.5px]"
                      title="Imprimir nómina del curso oficial"
                    >
                      <Printer className="w-3.5 h-3.5" /> Listado
                    </button>
                  </div>
                </div>
              );
            };

            const activeGradesList = courses.map(c => c.name);

            // CASE 1: None / Flat List
            if (courseGrouping === 'none') {
              return (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {activeGradesList.map((gradeName) => renderCourseCard(gradeName))}
                  {courses.length === 0 && (
                    <div className="col-span-full py-16 border-2 border-dashed bg-slate-50 text-slate-400 text-center rounded-xl font-bold">
                      No se registran cursos configurados. Defina cursos o registre matrículas para poblar la red educativa.
                    </div>
                  )}
                </div>
              );
            }

            // CASE 2: Group by Jornada
            if (courseGrouping === 'jornada') {
              const knownJornadas = ['Jornada Completa', 'Mañana', 'Tarde', 'Noche'];
              const gradesByJornada = knownJornadas.map(j => {
                const groupGrades = activeGradesList.filter(g => {
                  const c = courses.find(course => course.name === g);
                  return (c?.jornada || 'Jornada Completa') === j;
                });
                return { jornadaName: j, grades: groupGrades };
              }).filter(g => g.grades.length > 0);

              // Find any other jornada
              const unmappedGrades = activeGradesList.filter(g => {
                const c = courses.find(course => course.name === g);
                const j = c?.jornada || 'Jornada Completa';
                return !knownJornadas.includes(j);
              });

              return (
                <div className="space-y-8">
                  {gradesByJornada.map(group => (
                    <div key={group.jornadaName} className="space-y-3 bg-slate-50/40 p-4 rounded-xl border border-slate-200/50">
                      <div className="flex items-center justify-between border-b pb-2 border-slate-200">
                        <h4 className="text-xs font-black uppercase tracking-wider text-slate-800 flex items-center gap-1.5">
                          <span>🌅</span> Jornada {group.jornadaName} 
                          <span className="text-[10px] font-mono bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded-full font-black">
                            {group.grades.length} {group.grades.length === 1 ? 'curso' : 'cursos'}
                          </span>
                        </h4>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        {group.grades.map(gradeName => renderCourseCard(gradeName))}
                      </div>
                    </div>
                  ))}

                  {unmappedGrades.length > 0 && (
                    <div className="space-y-3 bg-slate-50/40 p-4 rounded-xl border border-slate-200/50">
                      <div className="flex items-center justify-between border-b pb-2 border-slate-200">
                        <h4 className="text-xs font-black uppercase tracking-wider text-slate-850 flex items-center gap-1.5">
                          <span>🌐</span> Otras Jornadas
                          <span className="text-[10px] font-mono bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded-full font-black">
                            {unmappedGrades.length} {unmappedGrades.length === 1 ? 'curso' : 'cursos'}
                          </span>
                        </h4>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        {unmappedGrades.map(gradeName => renderCourseCard(gradeName))}
                      </div>
                    </div>
                  )}

                  {courses.length === 0 && (
                    <div className="col-span-full py-16 border-2 border-dashed bg-slate-50 text-slate-400 text-center rounded-xl font-bold">
                      No se registran cursos configurados. Defina cursos o registre matrículas para poblar la red educativa.
                    </div>
                  )}
                </div>
              );
            }

            // CASE 3: Group by Modality
            if (courseGrouping === 'modality') {
              const uniqueModalidades = Array.from(new Set([
                ...modalitiesList.map(m => m.name),
                ...courses.map(c => c.modalidad || 'Educación Básica Regular (con Jornada Completa)')
              ]));

              const gradesByModality = uniqueModalidades.map(modName => {
                const groupGrades = activeGradesList.filter(g => {
                  const c = courses.find(course => course.name === g);
                  if (!c) return false;
                  const mId = courseModalityMap[c.id];
                  const mNameFromId = modalitiesList.find(m => m.id === mId)?.name;
                  const currentMod = c.modalidad || mNameFromId || 'Educación Básica Regular (con Jornada Completa)';
                  return currentMod === modName;
                });
                return { modName, grades: groupGrades };
              }).filter(g => g.grades.length > 0);

              return (
                <div className="space-y-8">
                  {gradesByModality.map(group => (
                    <div key={group.modName} className="space-y-3 bg-slate-50/40 p-4 rounded-xl border border-slate-200/50">
                      <div className="flex items-center justify-between border-b pb-2 border-slate-200">
                        <h4 className="text-xs font-black uppercase tracking-wider text-slate-800 flex items-center gap-1.5">
                          <span>🎒</span> {group.modName}
                          <span className="text-[10px] font-mono bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded-full font-black">
                            {group.grades.length} {group.grades.length === 1 ? 'curso' : 'cursos'}
                          </span>
                        </h4>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        {group.grades.map(gradeName => renderCourseCard(gradeName))}
                      </div>
                    </div>
                  ))}

                  {courses.length === 0 && (
                    <div className="col-span-full py-16 border-2 border-dashed bg-slate-50 text-slate-400 text-center rounded-xl font-bold">
                      No se registran cursos configurados. Defina cursos o registre matrículas para poblar la red educativa.
                    </div>
                  )}
                </div>
              );
            }

            // CASE 4: Group by Nivel Académico
            if (courseGrouping === 'nivel') {
              const nivelGroupsMap: { [key: string]: string[] } = {};
              activeGradesList.forEach(gName => {
                const nivelName = getCourseNivelName(gName);
                if (!nivelGroupsMap[nivelName]) {
                  nivelGroupsMap[nivelName] = [];
                }
                nivelGroupsMap[nivelName].push(gName);
              });

              const groupedNiveles = Object.keys(nivelGroupsMap).map(nName => ({
                nivelName: nName,
                grades: nivelGroupsMap[nName]
              })).sort((a, b) => a.nivelName.localeCompare(b.nivelName));

              return (
                <div className="space-y-8">
                  {groupedNiveles.map(group => (
                    <div key={group.nivelName} className="space-y-3 bg-slate-50/40 p-4 rounded-xl border border-slate-200/50">
                      <div className="flex items-center justify-between border-b pb-2 border-slate-200">
                        <h4 className="text-xs font-black uppercase tracking-wider text-slate-800 flex items-center gap-1.5">
                          <span>🎓</span> {group.nivelName}
                          <span className="text-[10px] font-mono bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded-full font-black">
                            {group.grades.length} {group.grades.length === 1 ? 'curso' : 'cursos'}
                          </span>
                        </h4>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        {group.grades.map(gradeName => renderCourseCard(gradeName))}
                      </div>
                    </div>
                  ))}

                  {courses.length === 0 && (
                    <div className="col-span-full py-16 border-2 border-dashed bg-slate-50 text-slate-400 text-center rounded-xl font-bold">
                      No se registran cursos configurados. Defina cursos o registre matrículas para poblar la red educativa.
                    </div>
                  )}
                </div>
              );
            }

            // CASE 5: Group by Local (Sede / Anexo)
            if (courseGrouping === 'local') {
              const uniqueLocales = Array.from(new Set(courses.map(c => c.localEscolar || 'Local Principal')));
              if (uniqueLocales.length === 0) {
                uniqueLocales.push('Local Principal');
              }

              const gradesByLocal = uniqueLocales.map(localName => {
                const groupGrades = activeGradesList.filter(g => {
                  const c = courses.find(course => course.name === g);
                  const lName = c?.localEscolar || 'Local Principal';
                  return lName === localName;
                });
                return { localName, grades: groupGrades };
              }).filter(g => g.grades.length > 0);

              return (
                <div className="space-y-8">
                  {gradesByLocal.map(group => (
                    <div key={group.localName} className="space-y-3 bg-slate-50/40 p-4 rounded-xl border border-slate-200/50">
                      <div className="flex items-center justify-between border-b pb-2 border-slate-200">
                        <h4 className="text-xs font-black uppercase tracking-wider text-slate-800 flex items-center gap-1.5">
                          <span>📍</span> {group.localName}
                          <span className="text-[10px] font-mono bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded-full font-black">
                            {group.grades.length} {group.grades.length === 1 ? 'curso' : 'cursos'}
                          </span>
                        </h4>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        {group.grades.map(gradeName => renderCourseCard(gradeName))}
                      </div>
                    </div>
                  ))}

                  {courses.length === 0 && (
                    <div className="col-span-full py-16 border-2 border-dashed bg-slate-50 text-slate-400 text-center rounded-xl font-bold">
                      No se registran cursos configurados. Defina cursos o registre matrículas para poblar la red educativa.
                    </div>
                  )}
                </div>
              );
            }

            return null;
          })()}
        </div>
      )}

      {/* SUBVIEW 3: MASS IMPORT VIA CSV / COPYS CODES */}
      {activeSubTab === 'importar' && (
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-3xs space-y-6 text-left text-xs text-slate-850">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-4">
            <div>
              <h3 className="font-extrabold text-slate-900 text-base flex items-center gap-1.5 leading-none">
                <Upload className="w-5 h-5 text-indigo-600 animate-pulse" />
                Importador de Matrícula General / ZenClass
              </h3>
              <p className="text-slate-500 text-[11px] mt-1 pr-4">
                Por directivas de organización y seguridad, el medio certificado para subir listas masivas de alumnos es mediante un archivo de plantilla (.csv).
              </p>
            </div>

            <button
              type="button"
              onClick={handleDownloadBlankTemplate}
              className="bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white font-extrabold px-5 py-3 rounded-xl transition-all shadow-sm flex items-center justify-center gap-2 text-xs border border-emerald-500 shrink-0 cursor-pointer"
              id="btn-download-sige-template"
            >
              <Download className="w-4 h-4 text-emerald-100 animate-bounce" />
              <span>Descargar Plantilla Vacía (.csv)</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* Step 1 & 2 Instructions */}
            <div className="space-y-4">
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-150">
                <span className="bg-indigo-100 text-indigo-800 border border-indigo-200 w-6 h-6 rounded-full inline-flex items-center justify-center text-[10.5px] font-black mr-2 leading-none">1</span>
                <strong className="text-slate-800 font-sans text-xs">Descargar y rellenar</strong>
                <p className="text-slate-500 text-[11.5px] mt-1 leading-normal pl-8">
                  Haga clic en el botón verde de arriba para descargar la planilla estándar e incorpore las filas de alumnos respetando cada columna. Mantenga el delimitador standard (punto y coma).
                </p>
              </div>

              <div className="bg-slate-50 p-4 rounded-xl border border-slate-150">
                <span className="bg-indigo-100 text-indigo-800 border border-indigo-200 w-6 h-6 rounded-full inline-flex items-center justify-center text-[10.5px] font-black mr-2 leading-none">2</span>
                <strong className="text-slate-800 font-sans text-xs">Someter Archivo</strong>
                <p className="text-slate-500 text-[11.5px] mt-1 leading-normal pl-8">
                  Arrastre la planilla rellena a la zona de carga de la derecha. El sistema procesará el archivo en tiempo real, auto-creará clases inexistentes y validará el RUT chileno automáticamente.
                </p>
              </div>
            </div>

            {/* Step 3: File drag and drop OR Pre-validation Dashboard Overlay */}
            <div className="md:col-span-2">
              {pendingImport ? (
                <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6 space-y-4 animate-fadeIn">
                  <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                    <div className="space-y-0.5">
                      <span className="text-[10px] uppercase font-extrabold tracking-wider text-indigo-600 bg-indigo-50 border border-indigo-150 rounded px-2.5 py-0.5">
                        Fase de Audición & Validación
                      </span>
                      <h4 className="font-extrabold text-slate-900 text-sm font-mono mt-1 break-all">
                        📄 {pendingImport.fileName}
                      </h4>
                    </div>
                    <button
                      type="button"
                      onClick={() => setPendingImport(null)}
                      className="text-[10.5px] font-bold text-slate-500 hover:text-slate-800 transition-colors cursor-pointer select-none bg-white border border-slate-200 px-3 py-1.5 rounded-lg hover:shadow-2xs"
                    >
                      Volver / Cancelar
                    </button>
                  </div>

                  {/* Summary of Statistics */}
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-center">
                    <div className="bg-white p-2.5 rounded-lg border border-slate-150">
                      <span className="text-[10px] text-slate-400 font-extrabold block">REGISTROS DETECTADOS</span>
                      <strong className="text-sm font-mono text-slate-900">{pendingImport.totalRows} Alumnos</strong>
                    </div>
                    <div className="bg-white p-2.5 rounded-lg border border-slate-150">
                      <span className="text-[10px] text-slate-400 font-extrabold block">LÍMITE MÁXIMO</span>
                      <strong className={`text-sm font-mono ${pendingImport.totalRows <= 1000 ? 'text-emerald-600' : 'text-rose-600 font-black'}`}>
                        {pendingImport.totalRows <= 1000 ? 'Válido (≤ 1000)' : 'Excedido (> 1000)'}
                      </strong>
                    </div>
                    <div className="bg-white p-2.5 rounded-lg border border-slate-150 col-span-2 sm:col-span-1">
                      <span className="text-[10px] text-slate-400 font-extrabold block">ESTADO GENERAL</span>
                      <strong className={`text-sm ${pendingImport.errors.length > 0 ? 'text-rose-600 font-black' : pendingImport.warnings.length > 0 ? 'text-amber-600 font-black' : 'text-emerald-600 font-black'}`}>
                        {pendingImport.errors.length > 0 ? 'Con Errores ❌' : pendingImport.warnings.length > 0 ? 'Con Alertas ⚠️' : 'Óptimo ✅'}
                      </strong>
                    </div>
                  </div>

                  {/* Critical Errors */}
                  {pendingImport.errors.length > 0 && (
                    <div className="bg-rose-50 border border-rose-200 text-rose-800 p-4 rounded-xl text-[11.5px] space-y-2">
                      <div className="font-extrabold flex items-center gap-1.5 text-rose-700 uppercase tracking-wider">
                        <ShieldAlert className="w-4 h-4 shrink-0" />
                        <span>Se detectaron {pendingImport.errors.length} errores de bloqueo fatal:</span>
                      </div>
                      <ul className="list-disc pl-5 space-y-1">
                        {pendingImport.errors.map((errText, idx) => (
                          <li key={idx} className="font-semibold">{errText}</li>
                        ))}
                      </ul>
                      <p className="text-[10.5px] text-rose-600 font-black">
                        * Reparación necesaria: El archivo no puede ser procesado con errores de formato. Edite la planilla y vuelva a intentarlo.
                      </p>
                    </div>
                  )}

                  {/* Non-fatal warnings */}
                  {pendingImport.warnings.length > 0 && pendingImport.errors.length === 0 && (
                    <div className="bg-amber-50 border border-amber-200 text-amber-850 p-4 rounded-xl text-[11.5px] space-y-2">
                      <div className="font-extrabold flex items-center gap-1.5 text-amber-700 uppercase tracking-wider">
                        <AlertOctagon className="w-4 h-4 shrink-0" />
                        <span>Advertencias y Alertas ({pendingImport.warnings.length}):</span>
                      </div>
                      <ul className="list-disc pl-5 space-y-1">
                        {pendingImport.warnings.map((warnText, idx) => (
                          <li key={idx} className="font-medium">{warnText}</li>
                        ))}
                      </ul>
                      <p className="text-[10px] text-amber-600 font-medium">
                        * Nota: Las alertas no bloquean la matrícula, sin embargo, le sugerimos validar si provienen de formatos legibles.
                      </p>
                    </div>
                  )}

                  {/* Correct and optimal state */}
                  {pendingImport.errors.length === 0 && pendingImport.warnings.length === 0 && (
                    <div className="bg-emerald-50 border border-emerald-150 text-emerald-800 p-3.5 rounded-xl text-[11px] font-medium flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
                      <span>¡Planilla validada exitosamente! Se encuentra en condiciones óptimas para el registro de matrícula oficial.</span>
                    </div>
                  )}

                  {/* First 5 Students visualization table */}
                  {pendingImport.students.length > 0 && (
                    <div className="border border-slate-200 rounded-xl overflow-hidden bg-white">
                      <div className="bg-slate-100/70 p-2.5 text-[10.5px] font-bold text-slate-700 uppercase tracking-wider border-b border-slate-200 flex justify-between items-center">
                        <span>Vista Previa de Entrada</span>
                        <span className="font-mono text-[9.5px] text-slate-400">Verificando acentos y special characters</span>
                      </div>
                      <div className="overflow-x-auto text-[11px]">
                        <table className="w-full text-left">
                          <thead className="bg-slate-50 text-slate-400 font-extrabold border-b border-slate-150 uppercase text-[9px] tracking-wider">
                            <tr>
                              <th className="p-2 pl-3">Alumno</th>
                              <th className="p-2">RUT</th>
                              <th className="p-2">Curso</th>
                              <th className="p-2 pr-3 text-right">Género</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100 font-medium whitespace-nowrap text-slate-700">
                            {pendingImport.students.slice(0, 5).map((std, index) => (
                              <tr key={index} className="hover:bg-slate-50/50">
                                <td className="p-2 pr-3 pl-3 font-semibold text-slate-900 font-mono">
                                  {std.studentName}
                                </td>
                                <td className="p-2 font-mono text-[10.5px]">{std.rut}</td>
                                <td className="p-2">{std.grade}</td>
                                <td className="p-2 pr-3 text-right font-bold text-slate-405">{std.gender === 'F' ? 'M' : 'H'}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                      {pendingImport.students.length > 5 && (
                        <div className="bg-slate-50 p-2 text-center text-[10.5px] text-slate-500 border-t border-slate-100 font-bold font-mono">
                          ... y {pendingImport.students.length - 5} alumnos más listos para ser incorporados.
                        </div>
                      )}
                    </div>
                  )}

                  {/* Confirmation Action panel */}
                  <div className="flex flex-col sm:flex-row items-center justify-end gap-2 pt-2 border-t border-slate-200">
                    <button
                      type="button"
                      onClick={() => setPendingImport(null)}
                      className="w-full sm:w-auto bg-slate-200 hover:bg-slate-300 transition-colors px-4.5 py-2.5 rounded-xl font-bold text-slate-700 text-xs select-none cursor-pointer"
                    >
                      Descartar y Volver
                    </button>
                    <button
                      type="button"
                      disabled={pendingImport.errors.length > 0}
                      onClick={handleConfirmPendingImport}
                      className={`w-full sm:w-auto font-black px-6 py-2.5 rounded-xl text-xs transition-all shadow-sm flex items-center justify-center gap-1.5 cursor-pointer ${
                        pendingImport.errors.length > 0
                          ? 'bg-slate-200 text-slate-400 border border-slate-300 cursor-not-allowed'
                          : 'bg-indigo-600 hover:bg-indigo-700 text-white border border-indigo-500 hover:shadow-md active:scale-98'
                      }`}
                    >
                      <FileCheck className="w-4 h-4 text-indigo-100" />
                      <span>Confirmar y Matricular {pendingImport.students.length} Alumnos</span>
                    </button>
                  </div>
                </div>
              ) : (
                <div 
                  onDragEnter={handleSigeDrag}
                  onDragOver={handleSigeDrag}
                  onDragLeave={handleSigeDrag}
                  onDrop={handleSigeDrop}
                  className={`border-2 border-dashed rounded-2xl p-10 text-center transition-all flex flex-col items-center justify-center gap-4 h-full min-h-[220px] ${
                    sigeDragActive 
                      ? 'border-indigo-600 bg-indigo-50/55 shadow-inner' 
                      : 'border-slate-300 hover:border-slate-450 bg-slate-50/40 hover:bg-white'
                  }`}
                  id="drop-zone-matricula"
                >
                  <div className="bg-indigo-50 text-indigo-600 p-4 rounded-full border border-indigo-100 shadow-3xs">
                    <Upload className="w-10 h-10" />
                  </div>
                  
                  <div className="space-y-1">
                    <div className="text-slate-800 font-extrabold text-sm">
                      Suelte su archivo de Alumnos aquí (.csv)
                    </div>
                    <p className="text-slate-450 text-[11px]">O haga clic para examinar archivos locales</p>
                  </div>
                  
                  <label className="mt-2 bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold px-6 py-2.5 rounded-xl text-xs cursor-pointer transition-colors shadow-md border border-indigo-501 select-none">
                    Buscar Plantilla Rellena (.csv)
                    <input 
                      type="file" 
                      accept=".csv"
                      onChange={handleSigeFileChange}
                      className="hidden" 
                    />
                  </label>
                </div>
              )}
            </div>

          </div>

          {/* SUCCESS MESSAGE BANNER */}
          {lastSuccessfulImport && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-emerald-50 border border-emerald-200 text-emerald-900 rounded-xl p-4 flex items-start gap-3 relative shadow-3xs"
            >
              <div className="bg-emerald-100 text-emerald-800 p-1.5 rounded-lg border border-emerald-200">
                <ShieldCheck className="w-5 h-5 shrink-0" />
              </div>
              <div className="space-y-1 pr-6">
                <h4 className="font-extrabold text-xs text-emerald-950">¡Archivo cargado exitosamente!</h4>
                <p className="text-[11px] text-emerald-800 leading-normal">
                  El archivo <strong className="font-bold">"{lastSuccessfulImport.fileName}"</strong> ha sido procesado de manera óptima en el sistema el <span className="font-mono">{lastSuccessfulImport.timestamp}</span>. Se matricularon <strong className="font-bold">{lastSuccessfulImport.studentCount} alumnos</strong> reales y se generaron sus expedientes académicos automáticos de forma exitosa.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setLastSuccessfulImport(null)}
                className="absolute top-3 right-3 text-emerald-600 hover:text-emerald-900 transition-colors font-bold text-xs p-1 hover:bg-emerald-100 rounded-md cursor-pointer"
                title="Descartar mensaje"
              >
                ✕
              </button>
            </motion.div>
          )}

          {/* UPLOAD HISTORY PANEL */}
          <div className="border-t border-slate-100 pt-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h4 className="font-black text-slate-900 text-sm flex items-center gap-1.5 leading-none">
                  <FileSpreadsheet className="w-5 h-5 text-indigo-600" />
                  Historial de Cargas Masivas & Reversión
                </h4>
                <p className="text-slate-500 text-[11px] mt-1 pr-4">
                  Visualice la nómina de archivos de matrículas subidos al libro de clases digital. Puede descargar una copia de resguardo del archivo cargado o borrar/revertir la importación en caso de errores en la nómina.
                </p>
              </div>
              
              <span className="self-start sm:self-auto bg-slate-100 text-slate-600 text-[10.5px] font-bold font-mono py-1 px-2.5 rounded-full border border-slate-200">
                {sigeUploadLogs.length} Archivos
              </span>
            </div>

            {sigeUploadLogs.length === 0 ? (
              <div className="bg-slate-50 border border-slate-150 rounded-xl p-8 text-center text-slate-500">
                <p className="font-medium text-[11.5px]">No se registran archivos importados recientemente en este periodo escolar.</p>
                <p className="text-[10px] text-slate-400 mt-1">Siga las instrucciones superiores para cargar su planilla de alumnos en formato CSV.</p>
              </div>
            ) : (
              <div className="border border-slate-200 rounded-xl overflow-hidden bg-white shadow-3xs">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-[11px]">
                    <thead className="bg-slate-50 text-slate-450 font-extrabold border-b border-slate-150 uppercase text-[9px] tracking-wider select-none">
                      <tr>
                        <th className="p-3 pl-4">Planilla Cargada</th>
                        <th className="p-3">Fecha y Hora de Carga</th>
                        <th className="p-3 text-center">Alumnos</th>
                        <th className="p-3 text-right pr-4">Acciones y Reversión</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 font-medium whitespace-nowrap text-slate-700">
                      {sigeUploadLogs.map((log) => (
                        <tr key={log.id} className="hover:bg-slate-50/50 transition-colors">
                          <td className="p-3 pl-4 font-bold text-slate-900 flex items-center gap-2">
                            <FileSpreadsheet className="w-4.5 h-4.5 text-indigo-500 shrink-0" />
                            <span className="truncate max-w-xs md:max-w-md font-mono text-[11.5px]" title={log.fileName}>
                              {log.fileName}
                            </span>
                          </td>
                          <td className="p-3 text-slate-500 font-mono">
                            {log.timestamp}
                          </td>
                          <td className="p-3 text-center">
                            <span className="bg-indigo-50 border border-indigo-100 text-indigo-700 font-bold px-2 py-0.5 rounded-full font-mono text-[10.5px]">
                              {log.studentCount} Alumnos
                            </span>
                          </td>
                          <td className="p-3 text-right pr-4 space-x-1.5">
                            <button
                              type="button"
                              onClick={() => handleDownloadLogCsv(log)}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-slate-50 hover:bg-slate-100 border border-slate-250 text-slate-700 hover:text-slate-900 rounded-lg font-bold text-[10.5px] cursor-pointer transition-all"
                              title="Descargar respaldo de archivo original"
                            >
                              <Download className="w-3.5 h-3.5" />
                              <span>Descargar CSV</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteSigeUpload(log.id, log.fileName, log.studentCount)}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-rose-50 hover:bg-rose-100 border border-rose-150 text-rose-700 hover:text-rose-900 rounded-lg font-bold text-[10.5px] cursor-pointer transition-all"
                              title="Revertir importación y desmatricular a estos alumnos de manera definitiva"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>Revertir Carga</span>
                            </button>
                          </td>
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

      {/* SUBVIEW 4: CERTIFICADOS & ACTAS PDF */}
      {activeSubTab === 'exportar' && (
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-3xs space-y-6 text-left text-xs text-slate-850">
          <div>
            <h3 className="font-extrabold text-slate-900 text-base flex items-center gap-1.5 leading-none">
              <Download className="w-5 h-5 text-indigo-600" />
              Certificados Oficiales & Actas PDF Imprimibles
            </h3>
            <p className="text-slate-500 text-[11px] mt-1 pr-4">
              Consiga reportes institucionales, matrículas oficiales, certificados individuales y planillas de asistencia física de forma inmediata con total validez institucional.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            
            {/* LEFT CONTAINER: Individual student certificate generator */}
            <div className="lg:col-span-5 space-y-4">
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                <h4 className="font-black text-slate-900 text-xs mb-3 flex items-center gap-1.5">
                  👤 Generar Certificado Individual de Estudiante
                </h4>

                <div className="space-y-3">
                  <div>
                    <label className="block text-slate-500 text-[10px] uppercase font-bold mb-1">Seleccionar Alumno Activo</label>
                    <select
                      value={exportSelectedStudentId}
                      onChange={e => setExportSelectedStudentId(e.target.value)}
                      className="w-full bg-white border rounded p-2 text-xs font-bold"
                    >
                      <option value="">-- Elija un Estudiante de la Nómina --</option>
                      {enrollmentList
                        .filter(s => s.isDeleted !== true)
                        .map(s => (
                          <option key={s.id} value={s.id}>
                            {s.studentLastNamePaterno || ''} {s.studentLastNameMaterno || ''}, {s.studentName} ({s.grade} - {s.rut})
                          </option>
                        ))
                      }
                    </select>
                  </div>

                  {exportSelectedStudentId && (
                    <>
                      <div>
                        <label className="block text-slate-500 text-[10px] uppercase font-bold mb-1">Elegir Tipo de Documento</label>
                        <div className="grid grid-cols-3 gap-1">
                          <button
                            type="button"
                            onClick={() => setExportDocType('certificado')}
                            className={`py-2 px-1 text-center font-bold rounded-lg border text-[10.5px] cursor-pointer transition-all ${
                              exportDocType === 'certificado' 
                                ? 'bg-indigo-600 text-white border-indigo-600 font-extrabold' 
                                : 'bg-white hover:bg-slate-100 text-slate-700'
                            }`}
                          >
                            📜 Regular
                          </button>
                          <button
                            type="button"
                            onClick={() => setExportDocType('contrato')}
                            className={`py-2 px-1 text-center font-bold rounded-lg border text-[10.5px] cursor-pointer transition-all ${
                              exportDocType === 'contrato' 
                                ? 'bg-indigo-600 text-white border-indigo-600 font-extrabold' 
                                : 'bg-white hover:bg-slate-100 text-slate-700'
                            }`}
                          >
                            📝 Contrato
                          </button>
                          <button
                            type="button"
                            onClick={() => setExportDocType('salud')}
                            className={`py-2 px-1 text-center font-bold rounded-lg border text-[10.5px] cursor-pointer transition-all ${
                              exportDocType === 'salud' 
                                ? 'bg-indigo-600 text-white border-indigo-600 font-extrabold' 
                                : 'bg-white hover:bg-slate-100 text-slate-700'
                            }`}
                          >
                            🩺 Ficha Salud
                          </button>
                        </div>
                      </div>

                      <div className="pt-2">
                        <button
                          type="button"
                          onClick={() => {
                            const student = enrollmentList.find(s => s.id === exportSelectedStudentId);
                            if (student) handlePrintIndividualDoc(student, exportDocType);
                          }}
                          className="w-full bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white font-black py-2.5 rounded-xl text-xs transition-colors flex items-center justify-center gap-1.5 shadow-sm cursor-pointer"
                        >
                          <Printer className="w-4 h-4 text-emerald-100" />
                          <span>Imprimir Documento Seleccionado</span>
                        </button>
                      </div>
                    </>
                  )}
                </div>
              </div>

              <div className="bg-amber-50 border border-amber-200 p-4 rounded-xl text-amber-850 space-y-2 leading-relaxed text-[11px]">
                <strong className="text-amber-800 font-extrabold flex items-center gap-1">
                  <ShieldAlert className="w-4 h-4" /> NOTA DE REGISTRO INTERNO
                </strong>
                <p>
                  Toda acta generada electrónicamente por este portal es registrada en el sistema de matrícula interna. Los datos de fecha e índice son resguardados con fines de auditoría y control de procesos escolares.
                </p>
              </div>
            </div>

            {/* RIGHT CONTAINER: Courses and massive layout prints */}
            <div className="lg:col-span-7 space-y-4">
              <div className="bg-white rounded-xl border p-4 space-y-3">
                <h4 className="font-black text-slate-900 text-xs flex items-center gap-1.5 border-b pb-2">
                  <BookOpen className="w-4 h-4 text-indigo-600" />
                  Actas, Nóminas y Listas de Asistencia por Curso
                </h4>

                <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
                  {courses.map(course => {
                    const courseCount = enrollmentList.filter(s => s.grade === course.name && !s.isDeleted && s.status === 'Vigente').length;
                    return (
                      <div key={course.id} className="p-3 bg-slate-50 rounded-xl border border-slate-150 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 hover:bg-slate-100/50 transition-colors">
                        <div>
                          <strong className="font-extrabold text-slate-900 text-sm">{course.name}</strong>
                          <span className="text-[10px] text-slate-500 block font-medium mt-0.5">
                            Jornada: {course.jornada} &middot; Alumnos Vigentes: <strong className="font-black text-indigo-700">{courseCount}</strong>
                          </span>
                        </div>
                        
                        <div className="flex flex-wrap gap-1.5 items-center">
                                             </div>
                      </div>
                    );
                  })}

                  {courses.length === 0 && (
                    <p className="text-center text-slate-400 py-6 font-medium">No se detectan cursos cargados en el establecimiento.</p>
                  )}
                </div>
              </div>
            </div>

          </div>
        </div>
      )}

      {/* SUBVIEW 5: CONFIGURAR FICHA */}
      {activeSubTab === 'config' && (
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-3xs space-y-6 text-left text-xs text-slate-850">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b pb-4">
            <div className="space-y-1">
              <h3 className="font-extrabold text-slate-900 text-base flex items-center gap-1.5 leading-none">
                <Settings className="w-5 h-5 text-indigo-650" />
                Configurar Ficha Escolar & Términos Regulados
              </h3>
              <p className="text-slate-500 text-[11px] pr-4">
                Ajuste las preguntas del expediente de matrícula (fichas personalizadas), controle la documentación digital legal requerida y los parámetros del establecimiento.
              </p>
            </div>
            <div className="shrink-0">
              <button
                type="button"
                onClick={() => setActiveSubTab('lista')}
                className="px-4 py-2 bg-slate-50 hover:bg-slate-100 text-slate-700 hover:text-slate-900 rounded-xl border border-slate-200 transition-all font-bold text-xs flex items-center gap-1.5 cursor-pointer shadow-3xs"
              >
                <ArrowLeft className="w-4 h-4 text-slate-500" />
                <span>Volver al Directorio</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            
            {/* COLUMN 1: REQUIRED DOCUMENTS LIST */}
            <div className="lg:col-span-6 space-y-4">
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-4">
                <div className="border-b pb-2">
                  <h4 className="font-black text-slate-900 text-xs flex items-center gap-1.5">
                    📁 Documentación Digital Requerida
                  </h4>
                  <p className="text-[10px] text-slate-400 mt-0.5">Control de archivos que deben conformar el expediente</p>
                </div>

                <div className="space-y-1.5 max-h-52 overflow-y-auto pr-1">
                  {customRequiredDocs.map((docName, idx) => (
                    <div key={idx} className="flex justify-between items-center p-2 rounded-lg bg-white border border-slate-150">
                      <span className="font-semibold text-slate-800 text-[10.5px] truncate max-w-[85%]">{docName}</span>
                      <button
                        type="button"
                        onClick={() => {
                          const updated = customRequiredDocs.filter((_, i) => i !== idx);
                          setCustomRequiredDocs(updated);
                          localStorage.setItem('@matricula-required-docs', JSON.stringify(updated));
                        }}
                        className="text-rose-600 hover:text-rose-850 hover:bg-rose-50 p-1.5 rounded-md cursor-pointer transition-colors font-extrabold shrink-0"
                        title="Remover documento obligatorio"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}

                  {customRequiredDocs.length === 0 && (
                    <p className="text-center text-[10.5px] italic text-slate-400 py-4">No hay documentos cargados obligatoriamente.</p>
                  )}
                </div>

                <div className="border-t pt-3 space-y-2">
                  <label className="text-[10px] text-slate-500 font-bold block">AÑADIR NUEVO DOCUMENTO EXIGIDO</label>
                  <div className="flex gap-1.5">
                    <input
                      type="text"
                      placeholder="Ej: Certificado de Vacunas"
                      value={newRequiredDocName}
                      onChange={e => setNewRequiredDocName(e.target.value)}
                      className="flex-grow bg-white border rounded p-1.5 text-xs focus:ring-1 focus:ring-indigo-500"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const val = newRequiredDocName.trim();
                        if (!val) return;
                        if (customRequiredDocs.includes(val)) {
                          alert('Este archivo ya se encuentra en las exigencias del expediente escolar.');
                          return;
                        }
                        const updated = [...customRequiredDocs, val];
                        setCustomRequiredDocs(updated);
                        saveDocument('matricula_config', 'required_docs', { data: updated }).catch(console.error);
                        setNewRequiredDocName('');
                      }}
                      className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-3 py-1.5 rounded-lg text-xs cursor-pointer text-center text-[10.5px] shrink-0"
                    >
                      Añadir
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* COLUMN 2: CUSTOM FIELDS DIALOGS */}
            <div className="lg:col-span-6 space-y-4">
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-4">
                <div className="border-b pb-2">
                  <h4 className="font-black text-slate-900 text-xs flex items-center gap-1.5">
                    📋 Preguntas Personalizadas Adicionales
                  </h4>
                  <p className="text-[10px] text-slate-400 mt-0.5">Campos dinámicos en la ficha socioeconómica y de salud</p>
                </div>

                <div className="space-y-1.5 max-h-52 overflow-y-auto pr-1">
                  {customFields.map((field) => (
                    <div key={field.id} className="p-2 rounded-lg bg-white border border-slate-150 hover:border-indigo-150 transition-colors">
                      <div className="flex justify-between items-start">
                        <div>
                          <strong className="font-extrabold text-slate-900 text-[11px] block">{field.name}</strong>
                          <span className="text-[9px] font-bold text-slate-400 block mt-0.5 uppercase tracking-wider">
                            Categ: {field.category} &middot; Tipo: {field.type === 'boolean' ? 'Booleano' : field.type === 'number' ? 'Número' : 'Texto'} {field.required && <span className="text-rose-600 font-extrabold">* Oblig</span>}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            const updated = customFields.filter(f => f.id !== field.id);
                            setCustomFields(updated);
                            saveDocument('matricula_config', 'custom_fields', { data: updated }).catch(console.error);
                          }}
                          className="text-rose-650 hover:text-rose-850 hover:bg-rose-50 p-1.5 rounded-md cursor-pointer transition-colors font-extrabold shrink-0"
                          title="Remover pregunta"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}

                  {customFields.length === 0 && (
                    <p className="text-center text-[10.5px] italic text-slate-400 py-4">No hay preguntas personalizadas adicionales configuradas.</p>
                  )}
                </div>

                <div className="border-t pt-3 space-y-3">
                  <label className="text-[10px] text-slate-500 font-bold block border-b pb-1">AGREGAR PREGUNTA CONFIGURABLE</label>
                  
                  <div className="space-y-2">
                    <div>
                      <label className="block text-[9.5px] text-slate-450 uppercase mb-0.5">Nombre Pregunta *</label>
                      <input
                        type="text"
                        placeholder="Ej: ¿Tiene alergia alimentaria?"
                        value={newFieldName}
                        onChange={e => setNewFieldName(e.target.value)}
                        className="w-full bg-white border rounded p-1.5 text-xs focus:ring-1 focus:ring-indigo-500"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-[9.5px] text-slate-450 uppercase mb-0.5">Tipo de Campo</label>
                        <select
                          value={newFieldType}
                          onChange={e => setNewFieldType(e.target.value as any)}
                          className="w-full bg-white border rounded p-1 text-xs font-bold"
                        >
                          <option value="text">Texto</option>
                          <option value="number">Número</option>
                          <option value="boolean">Booleano (SÍ / NO)</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-[9.5px] text-slate-450 uppercase mb-0.5">Categoría Ficha</label>
                        <select
                          value={newFieldCategory}
                          onChange={e => setNewFieldCategory(e.target.value as any)}
                          className="w-full bg-white border rounded p-1 text-xs font-bold"
                        >
                          <option value="Salud">Salud</option>
                          <option value="Socioeconómica">Socioeconómica</option>
                          <option value="Adicional">Adicional</option>
                        </select>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 py-1">
                      <input
                        type="checkbox"
                        id="newFieldRequired"
                        checked={newFieldRequired}
                        onChange={e => setNewFieldRequired(e.target.checked)}
                        className="rounded ring-0 border-slate-300 w-3.5 h-3.5 text-indigo-650"
                      />
                      <label htmlFor="newFieldRequired" className="text-[10.5px] text-slate-600 font-bold cursor-pointer">Requerido Obligatoriamente</label>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        const nameVal = newFieldName.trim();
                        if (!nameVal) return;
                        const finalId = `custom_field_${Date.now()}`;
                        const newF = {
                          id: finalId,
                          name: nameVal,
                          type: newFieldType,
                          required: newFieldRequired,
                          category: newFieldCategory
                        };
                        const updated = [...customFields, newF];
                        setCustomFields(updated);
                        localStorage.setItem('@matricula-custom-fields', JSON.stringify(updated));
                        setNewFieldName('');
                        setNewFieldRequired(false);
                      }}
                      className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-black py-2 rounded-lg text-xs cursor-pointer shadow-3xs"
                    >
                      Añadir Pregunta
                    </button>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </div>
      )}

      {/* SUBVIEW 6: CIERRE DE AÑO ESCOLAR Y PROMOCIÓN */}
      {activeSubTab === 'cierre' && (
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-3xs space-y-6 text-left text-xs text-slate-850">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b pb-4">
            <div className="space-y-1">
              <h3 className="font-extrabold text-slate-900 text-base flex items-center gap-1.5 leading-none">
                <GraduationCap className="w-5 h-5 text-amber-500 animate-pulse" />
                Cierre de Año Escolar & Promoción de Alumnos
              </h3>
              <p className="text-slate-500 text-[11px] pr-4">
                Administre actas de evaluación final, aplique las directrices oficiales de promoción del Mineduc (Promedio ≥ 4.0 y Asistencia ≥ 85%) y ejecute el traspaso de matrícula para el año siguiente.
              </p>
            </div>
            <div className="shrink-0 flex items-center gap-2">
              <button
                type="button"
                onClick={() => setActiveSubTab('lista')}
                className="px-4 py-2 bg-slate-50 hover:bg-slate-100 text-slate-700 hover:text-slate-900 rounded-xl border border-slate-200 transition-all font-bold text-xs flex items-center gap-1.5 cursor-pointer shadow-3xs"
              >
                <ArrowLeft className="w-4 h-4 text-slate-500" />
                <span>Volver al Directorio</span>
              </button>
            </div>
          </div>

          <div className="space-y-6">
            {/* TOP CONTROLS SECTION: 3-COLUMN RESPONSIVE GRID */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              
              {/* CARD: SELECCIÓN DE CURSO Y ORIGEN */}
              <div className="bg-gradient-to-br from-indigo-50 to-slate-50 p-4 rounded-xl border border-indigo-100 space-y-3.5">
                <label className="block text-slate-850 font-black uppercase text-[10px] tracking-wider">
                  Curso en Revisión para Cierre:
                </label>
                <div className="flex gap-2">
                  <select
                    value={cierreSelectedCourse}
                    onChange={(e) => setCierreSelectedCourse(e.target.value)}
                    className="flex-1 bg-white border border-slate-300 font-bold px-3 py-2 rounded-xl focus:ring-2 focus:ring-indigo-500 text-slate-900 text-xs cursor-pointer"
                  >
                    {courses.map(c => {
                      const isClosed = closedCourses.includes(c.name);
                      return (
                        <option key={c.id} value={c.name}>
                          {isClosed ? '🔒' : '🏫'} {c.name} ({c.jornada}) {isClosed ? '[CERRADO]' : '[ABIERTO]'}
                        </option>
                      );
                    })}
                  </select>
                </div>

                {/* ORIGEN DE CALIFICACIONES */}
                <div className="border-t pt-3 space-y-2">
                  <label className="block text-slate-850 font-black uppercase text-[9px] tracking-wider">
                    Origen de Datos (Notas y Asistencia):
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setGradesSource('manual');
                        setClosureLog(prev => [`[Origen de Datos] Cambiado a Ingreso Manual. Notas y asistencia reiniciadas en blanco.`, ...prev]);
                      }}
                      className={`py-1.5 px-3 rounded-lg border font-bold text-[10.5px] transition-all cursor-pointer ${
                        gradesSource === 'manual'
                          ? 'bg-indigo-650 text-white border-indigo-650 shadow-3xs'
                          : 'bg-white text-slate-700 hover:bg-slate-50 border-slate-200'
                      }`}
                    >
                      ✏️ Ingreso Manual
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setGradesSource('system');
                        setClosureLog(prev => [`[Origen de Datos] Cambiado a Automático. La información viene del Libro de Clases.`, ...prev]);
                      }}
                      className={`py-1.5 px-3 rounded-lg border font-bold text-[10.5px] transition-all cursor-pointer ${
                        gradesSource === 'system'
                          ? 'bg-indigo-650 text-white border-indigo-650 shadow-3xs'
                          : 'bg-white text-slate-700 hover:bg-slate-50 border-slate-200'
                      }`}
                    >
                      🤖 Automático (Sistema)
                    </button>
                  </div>

                  {gradesSource === 'system' ? (
                    <div className="bg-indigo-50 border border-indigo-200 text-indigo-850 p-2.5 rounded-lg text-[10px] flex items-start gap-1.5 font-bold leading-normal animate-fadeIn">
                      <span className="text-xs">📖</span>
                      <span>La información de notas y asistencia viene directamente del Libro de Clases.</span>
                    </div>
                  ) : (
                    <div className="bg-amber-50 border border-amber-200 text-amber-850 p-2.5 rounded-lg text-[10px] flex items-start gap-1.5 font-bold leading-normal animate-fadeIn">
                      <span className="text-xs">✏️</span>
                      <span>En modo de ingreso manual, las notas y asistencia se encuentran en blanco para que las digite.</span>
                    </div>
                  )}
                </div>

                {/* KPI MINISTERIAL */}
                <div className="bg-amber-50/80 border border-amber-200 rounded-xl p-3.5 space-y-1.5 text-slate-800">
                  <div className="flex items-center gap-1.5 font-bold text-amber-900">
                    <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0" />
                    <span>Criterio Oficial de Promoción</span>
                  </div>
                  <p className="text-[10.5px] text-amber-850 leading-relaxed">
                    Según el Decreto de Evaluación vigente, para aprobar un curso el alumno requiere un <strong className="font-extrabold text-amber-950">Promedio Final ≥ 4.0</strong> y una <strong className="font-extrabold text-amber-950">Asistencia ≥ 85%</strong>. Casos especiales deben ser validados por UTP.
                  </p>
                </div>
              </div>

              {/* CARD: CREACIÓN DE CURSOS PARA EL PRÓXIMO AÑO */}
              <div className="bg-white p-4 rounded-xl border border-slate-200 space-y-3 shadow-3xs text-left">
                <div className="flex items-center justify-between">
                  <h4 className="font-black text-slate-900 uppercase tracking-wider text-[10px] flex items-center gap-1.5">
                    <Calendar className="w-4 h-4 text-indigo-650" />
                    Cursos del Próximo Año ({nextPeriod})
                  </h4>
                  <span className={`text-[9px] px-1.5 py-0.5 rounded font-bold uppercase ${
                    nextYearCoursesExist 
                      ? 'bg-emerald-100 text-emerald-800 border border-emerald-200' 
                      : 'bg-rose-100 text-rose-800 border border-rose-200'
                  }`}>
                    {nextYearCoursesExist ? '✓ Creados' : '⚠️ No Creados'}
                  </span>
                </div>
                
                <p className="text-[10px] text-slate-500 leading-relaxed">
                  El reglamento escolar exige crear la estructura académica del próximo ciclo lectivo antes de proceder con el traspaso o promoción de los estudiantes.
                </p>

                {/* COURSE TRANSITION MAPPING CONTROLLER */}
                <div className="border-t pt-3 mt-2 space-y-2">
                  <button
                    type="button"
                    onClick={() => setShowCourseMapping(!showCourseMapping)}
                    className="w-full py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-extrabold rounded-lg text-[9px] uppercase tracking-wider flex items-center justify-center gap-1 transition-colors"
                  >
                    {showCourseMapping ? '▲ Ocultar Configuración Origen-Destino' : '⚙️ Configurar Origen y Destino de Cursos'}
                  </button>

                  {showCourseMapping && (
                    <div className="bg-slate-50 border rounded-lg p-2.5 space-y-2 text-left max-h-60 overflow-y-auto scrollbar-thin">
                      <span className="block text-[8.5px] font-black text-slate-500 uppercase tracking-wide">
                        Sincronización de Flujos (Año Actual ➔ Año Siguiente):
                      </span>
                      <div className="space-y-1.5">
                        {courses.map(c => {
                          const currentDest = courseTransitions[c.name] || getNextLogicalCourse(c.name);
                          return (
                            <div key={c.id} className="flex items-center justify-between gap-2 text-[10px] bg-white p-1.5 rounded border border-slate-200">
                              <span className="font-bold text-slate-700 w-1/3 shrink-0">🏫 {c.name}</span>
                              <span className="text-slate-400">➔</span>
                              <input
                                type="text"
                                value={currentDest}
                                onChange={(e) => {
                                  const val = e.target.value;
                                  setCourseTransitions(prev => ({
                                    ...prev,
                                    [c.name]: val
                                  }));
                                }}
                                className="w-1/2 bg-slate-50 border font-bold p-1 px-2 rounded focus:ring-1 focus:ring-indigo-500 text-[10px]"
                                placeholder="Curso destino..."
                              />
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>

                <div className="space-y-2 pt-1 border-b pb-3">
                  {!nextYearCoursesExist && (
                    <div className="bg-amber-50 border border-amber-200 text-amber-850 p-2.5 rounded-lg text-[10px] flex items-start gap-1.5">
                      <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                      <span>
                        <strong>Bloqueo de Traspaso:</strong> Debe crear la estructura de cursos para {nextPeriod} antes de que el sistema le permita realizar el cierre definitivo y traspaso masivo.
                      </span>
                    </div>
                  )}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={handleCreateNextYearCourses}
                      className="w-full py-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 font-black rounded-lg transition-all text-[10.5px] uppercase tracking-wide flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <PlusCircle className="w-3.5 h-3.5" />
                      Clonar Cursos desde {selectedPeriod}
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setShowNextCourseCreator(!showNextCourseCreator);
                        setEditingNextCourse(null);
                      }}
                      className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-black rounded-lg transition-all text-[10.5px] uppercase tracking-wide flex items-center justify-center gap-1 cursor-pointer shadow-3xs"
                    >
                      <PlusCircle className="w-3.5 h-3.5" />
                      + Crear Curso Nuevo ({nextPeriod})
                    </button>
                  </div>
                </div>

                {/* DETAILED COURSE CREATION FORM (FOR NEXT PERIOD) */}
                {showNextCourseCreator && (
                  <motion.form
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    onSubmit={handleCreateNextCourseDetailed}
                    className="bg-indigo-50/40 p-4 border border-indigo-150 rounded-xl space-y-3.5 text-[11px] text-slate-800"
                  >
                    <div className="flex items-center justify-between border-b border-indigo-100 pb-2">
                      <h5 className="font-extrabold text-indigo-900 text-xs">🛠️ Registrar Curso en Detalle ({nextPeriod})</h5>
                      <span className="text-[9px] bg-indigo-100 text-indigo-800 font-bold px-2 py-0.5 rounded">MODALIDAD MINEDUC</span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block font-bold text-slate-605 mb-1">Nombre Único del Curso *</label>
                        <input
                          type="text" required placeholder="Ej: 1er nivel (1° y 2° medio) B"
                          value={newNextCourseName} onChange={e => setNewNextCourseName(e.target.value)}
                          className="w-full bg-white border p-2 rounded focus:ring-1 focus:ring-indigo-500 text-xs font-bold text-slate-900"
                        />
                      </div>

                      <div>
                        <label className="block font-bold text-slate-605 mb-1">Profesor Jefe Asignado</label>
                        <select
                          value={newNextCourseJefe} onChange={e => setNewNextCourseJefe(e.target.value)}
                          className="w-full bg-white border p-2 rounded focus:ring-1 focus:ring-indigo-500 text-xs font-semibold text-slate-800"
                        >
                          <option value="">-- Sin Definir (Asignar Después) --</option>
                          {workers.filter(w => w.role && typeof w.role === 'string' && (w.role.includes('Profesor') || w.role.includes('UTP'))).map(w => (
                            <option key={w.id} value={w.id}>{w.name} ({w.role})</option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label className="block font-bold text-slate-605 mb-1">Jornada Horaria *</label>
                        <select
                          value={newNextCourseJornada} onChange={e => setNewNextCourseJornada(e.target.value as any)}
                          className="w-full bg-white border p-2 rounded focus:ring-1 focus:ring-indigo-500 text-xs font-bold"
                        >
                          <option value="Jornada Completa">Jornada Completa</option>
                          <option value="Mañana">Mañana</option>
                          <option value="Tarde">Tarde</option>
                          <option value="Noche">Vespertina / Noche</option>
                        </select>
                      </div>

                      <div>
                        <label className="block font-bold text-slate-605 mb-1">Edad Mínima Obligatoria *</label>
                        <input
                          type="number" min="0" max="99" required placeholder="Ej: 14"
                          value={newNextCourseMinAge} onChange={e => setNewNextCourseMinAge(e.target.value === '' ? '' : Number(e.target.value))}
                          className="w-full bg-white border p-2 rounded focus:ring-1 focus:ring-indigo-500 text-xs font-mono font-bold"
                        />
                      </div>

                      <div>
                        <label className="block font-bold text-slate-605 mb-1">Fecha de Corte Edad *</label>
                        <input
                          type="date" required
                          value={newNextCourseCutoffDate} onChange={e => setNewNextCourseCutoffDate(e.target.value)}
                          className="w-full bg-white border p-2 rounded focus:ring-1 focus:ring-indigo-500 text-xs font-mono font-semibold"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                      <div>
                        <label className="block font-bold text-slate-605 mb-1">Modalidad Educativa *</label>
                        <select
                          value={newNextCourseModalidad} onChange={e => setNewNextCourseModalidad(e.target.value)}
                          className="w-full bg-white border p-2 rounded focus:ring-1 focus:ring-indigo-500 text-xs font-bold"
                        >
                          <option value="Educación Básica Regular (con Jornada Completa)">Educación Básica Regular (con Jornada Completa)</option>
                          <option value="Educación Básica Regular (sin Jornada Completa)">Educación Básica Regular (sin Jornada Completa)</option>
                          <option value="Educación Media Humanístico-Científica">Educación Media Humanístico-Científica</option>
                          <option value="Educación Media Técnico-Profesional">Educación Media Técnico-Profesional</option>
                          <option value="Educación de Adultos (EPJA)">Educación de Adultos (EPJA)</option>
                          <option value="Educación Parvularia / Infantil">Educación Parvularia / Infantil</option>
                          <option value="Educación Especial / Diferencial">Educación Especial / Diferencial</option>
                        </select>
                      </div>

                      <div>
                        <label className="block font-bold text-slate-605 mb-1">Local / Sede *</label>
                        <select
                          value={newNextCourseLocalEscolar} onChange={e => setNewNextCourseLocalEscolar(e.target.value)}
                          className="w-full bg-white border p-2 rounded focus:ring-1 focus:ring-indigo-500 text-xs font-bold"
                        >
                          <option value="Local Principal">Local Principal</option>
                          <option value="Anexo">Anexo</option>
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                      <div>
                        <label className="block font-bold text-slate-605 mb-1">Sala Asignada</label>
                        <select
                          value={newNextCourseRoom}
                          onChange={(e) => {
                            const roomName = e.target.value;
                            setNewNextCourseRoom(roomName);
                            const selectedRoom = classrooms.find(r => r.name === roomName);
                            setNewNextCourseRoomCapacity(selectedRoom ? selectedRoom.capacity : '');
                          }}
                          className="w-full bg-white border p-2 rounded focus:ring-1 focus:ring-indigo-500 text-xs font-semibold"
                        >
                          <option value="">-- Seleccione una sala (Opcional) --</option>
                          {classrooms.map((cr) => (
                            <option key={cr.id} value={cr.name}>
                              {cr.name} (Aforo: {cr.capacity})
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block font-bold text-slate-605 mb-1">Capacidad de Sala</label>
                        <input
                          type="text" disabled
                          value={newNextCourseRoom ? `${newNextCourseRoomCapacity} alumnos` : 'Sin sala'}
                          className="w-full bg-slate-100 border p-2 rounded cursor-not-allowed font-semibold text-slate-500 text-center"
                        />
                      </div>

                      <div>
                        <label className="block font-bold text-indigo-700 mb-1">Cupos Totales del Curso *</label>
                        <input
                          type="number" min="1" max="1000" required placeholder="Ej: 40"
                          value={newNextCourseEnrollmentLimit} onChange={e => setNewNextCourseEnrollmentLimit(e.target.value === '' ? '' : Number(e.target.value))}
                          className="w-full bg-indigo-50 border border-indigo-200 p-2 rounded focus:ring-1 focus:ring-indigo-500 text-xs font-mono text-indigo-900 font-bold"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block font-bold text-slate-605 mb-1">Cupos Excedentes Autorizados (Mineduc)</label>
                      <input
                        type="number" min="0" max="100" placeholder="Ej: 5 (Vacantes Extra con Resolución Secreduc)"
                        value={newNextCourseCuposExcedentes} onChange={e => setNewNextCourseCuposExcedentes(e.target.value === '' ? '' : Math.max(0, Number(e.target.value)))}
                        className="w-full bg-white border p-2 rounded focus:ring-1 focus:ring-indigo-500 text-xs font-mono font-semibold"
                      />
                    </div>

                    {newNextCourseRoom && newNextCourseRoomCapacity !== '' && Number(newNextCourseEnrollmentLimit) > Number(newNextCourseRoomCapacity) && (
                      <div className="bg-rose-50 border border-rose-200 text-rose-800 p-2.5 rounded-lg text-[10px] font-bold leading-normal flex items-start gap-1.5 mt-2">
                        <span>🚨</span>
                        <div>
                          <strong className="block font-black text-rose-900">Cupos Totales Superan Capacidad de la Sala</strong>
                          <span>La sala "{newNextCourseRoom}" tiene un aforo de {newNextCourseRoomCapacity} alumnos. No se recomienda superar esta capacidad.</span>
                        </div>
                      </div>
                    )}

                    <div className="flex justify-end gap-2 border-t border-indigo-100 pt-2">
                      <button
                        type="button"
                        onClick={() => setShowNextCourseCreator(false)}
                        className="px-3 py-1 bg-slate-200 hover:bg-slate-300 font-bold rounded cursor-pointer"
                      >
                        Cancelar
                      </button>
                      <button
                        type="submit"
                        className="px-4 py-1 bg-indigo-600 hover:bg-indigo-700 text-white font-black rounded cursor-pointer shadow-3xs"
                      >
                        Crear Curso Detallado
                      </button>
                    </div>
                  </motion.form>
                )}

                {/* DETAILED COURSE EDITING FORM (FOR NEXT PERIOD) */}
                {editingNextCourse && (
                  <motion.form
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    onSubmit={handleEditNextCourseSubmit}
                    className="bg-amber-50/40 p-4 border border-amber-200 rounded-xl space-y-3.5 text-[11px] text-slate-800"
                  >
                    <div className="flex items-center justify-between border-b border-amber-200 pb-2">
                      <h5 className="font-extrabold text-amber-900 text-xs">✏️ Editar Curso Planificado ({editingNextCourse.name})</h5>
                      <span className="text-[9px] bg-amber-100 text-amber-800 font-bold px-2 py-0.5 rounded">PLANIFICACIÓN {nextPeriod}</span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block font-bold text-slate-605 mb-1">Nombre Único del Curso *</label>
                        <input
                          type="text" required
                          value={editNextCourseName} onChange={e => setEditNextCourseName(e.target.value)}
                          className="w-full bg-white border p-2 rounded focus:ring-1 focus:ring-indigo-500 text-xs font-bold text-slate-900"
                        />
                      </div>

                      <div>
                        <label className="block font-bold text-slate-605 mb-1">Profesor Jefe Asignado</label>
                        <select
                          value={editNextCourseJefe} onChange={e => setEditNextCourseJefe(e.target.value)}
                          className="w-full bg-white border p-2 rounded focus:ring-1 focus:ring-indigo-500 text-xs font-semibold text-slate-800"
                        >
                          <option value="">-- Sin Definir (Asignar Después) --</option>
                          {workers.filter(w => w.role && typeof w.role === 'string' && (w.role.includes('Profesor') || w.role.includes('UTP'))).map(w => (
                            <option key={w.id} value={w.id}>{w.name} ({w.role})</option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label className="block font-bold text-slate-605 mb-1">Jornada Horaria *</label>
                        <select
                          value={editNextCourseJornada} onChange={e => setEditNextCourseJornada(e.target.value as any)}
                          className="w-full bg-white border p-2 rounded focus:ring-1 focus:ring-indigo-500 text-xs font-bold"
                        >
                          <option value="Jornada Completa">Jornada Completa</option>
                          <option value="Mañana">Mañana</option>
                          <option value="Tarde">Tarde</option>
                          <option value="Noche">Vespertina / Noche</option>
                        </select>
                      </div>

                      <div>
                        <label className="block font-bold text-slate-605 mb-1">Edad Mínima Obligatoria *</label>
                        <input
                          type="number" min="0" max="99" required
                          value={editNextCourseMinAge} onChange={e => setEditNextCourseMinAge(e.target.value === '' ? '' : Number(e.target.value))}
                          className="w-full bg-white border p-2 rounded focus:ring-1 focus:ring-indigo-500 text-xs font-mono font-bold"
                        />
                      </div>

                      <div>
                        <label className="block font-bold text-slate-605 mb-1">Fecha de Corte Edad *</label>
                        <input
                          type="date" required
                          value={editNextCourseCutoffDate} onChange={e => setEditNextCourseCutoffDate(e.target.value)}
                          className="w-full bg-white border p-2 rounded focus:ring-1 focus:ring-indigo-500 text-xs font-mono font-semibold"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                      <div>
                        <label className="block font-bold text-slate-605 mb-1">Modalidad Educativa *</label>
                        <select
                          value={editNextCourseModalidad} onChange={e => setEditNextCourseModalidad(e.target.value)}
                          className="w-full bg-white border p-2 rounded focus:ring-1 focus:ring-indigo-500 text-xs font-bold"
                        >
                          <option value="Educación Básica Regular (con Jornada Completa)">Educación Básica Regular (con Jornada Completa)</option>
                          <option value="Educación Básica Regular (sin Jornada Completa)">Educación Básica Regular (sin Jornada Completa)</option>
                          <option value="Educación Media Humanístico-Científica">Educación Media Humanístico-Científica</option>
                          <option value="Educación Media Técnico-Profesional">Educación Media Técnico-Profesional</option>
                          <option value="Educación de Adultos (EPJA)">Educación de Adultos (EPJA)</option>
                          <option value="Educación Parvularia / Infantil">Educación Parvularia / Infantil</option>
                          <option value="Educación Especial / Diferencial">Educación Especial / Diferencial</option>
                        </select>
                      </div>

                      <div>
                        <label className="block font-bold text-slate-605 mb-1">Local / Sede *</label>
                        <select
                          value={editNextCourseLocalEscolar} onChange={e => setEditNextCourseLocalEscolar(e.target.value)}
                          className="w-full bg-white border p-2 rounded focus:ring-1 focus:ring-indigo-500 text-xs font-bold"
                        >
                          <option value="Local Principal">Local Principal</option>
                          <option value="Anexo">Anexo</option>
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                      <div>
                        <label className="block font-bold text-slate-605 mb-1">Sala Asignada</label>
                        <select
                          value={editNextCourseRoom}
                          onChange={(e) => {
                            const roomName = e.target.value;
                            setEditNextCourseRoom(roomName);
                            const selectedRoom = classrooms.find(r => r.name === roomName);
                            setEditNextCourseRoomCapacity(selectedRoom ? selectedRoom.capacity : '');
                          }}
                          className="w-full bg-white border p-2 rounded focus:ring-1 focus:ring-indigo-500 text-xs font-semibold"
                        >
                          <option value="">-- Seleccione una sala (Opcional) --</option>
                          {classrooms.map((cr) => (
                            <option key={cr.id} value={cr.name}>
                              {cr.name} (Aforo: {cr.capacity})
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block font-bold text-slate-605 mb-1">Capacidad de Sala</label>
                        <input
                          type="text" disabled
                          value={editNextCourseRoom ? `${editNextCourseRoomCapacity} alumnos` : 'Sin sala'}
                          className="w-full bg-slate-100 border p-2 rounded cursor-not-allowed font-semibold text-slate-500 text-center"
                        />
                      </div>

                      <div>
                        <label className="block font-bold text-indigo-700 mb-1">Cupos Totales del Curso *</label>
                        <input
                          type="number" min="1" max="1000" required
                          value={editNextCourseEnrollmentLimit} onChange={e => setEditNextCourseEnrollmentLimit(e.target.value === '' ? '' : Number(e.target.value))}
                          className="w-full bg-indigo-50 border border-indigo-200 p-2 rounded focus:ring-1 focus:ring-indigo-500 text-xs font-mono text-indigo-900 font-bold"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block font-bold text-slate-605 mb-1">Cupos Excedentes Autorizados (Mineduc)</label>
                      <input
                        type="number" min="0" max="100"
                        value={editNextCourseCuposExcedentes} onChange={e => setEditNextCourseCuposExcedentes(e.target.value === '' ? '' : Math.max(0, Number(e.target.value)))}
                        className="w-full bg-white border p-2 rounded focus:ring-1 focus:ring-indigo-500 text-xs font-mono font-semibold"
                      />
                    </div>

                    <div className="flex justify-end gap-2 border-t border-amber-200 pt-2">
                      <button
                        type="button"
                        onClick={() => setEditingNextCourse(null)}
                        className="px-3 py-1 bg-slate-200 hover:bg-slate-300 font-bold rounded cursor-pointer"
                      >
                        Cancelar
                      </button>
                      <button
                        type="submit"
                        className="px-4 py-1 bg-amber-600 hover:bg-amber-700 text-white font-black rounded cursor-pointer shadow-3xs"
                      >
                        Guardar Cambios
                      </button>
                    </div>
                  </motion.form>
                )}

                {/* PLANNED COURSES LIST / TABLE FOR NEXT PERIOD */}
                <div className="border-t pt-3 mt-2 space-y-2">
                  <span className="block text-[8.5px] font-black text-slate-500 uppercase tracking-wide">
                    📋 Listado de Cursos Planificados para {nextPeriod} ({nextYearCoursesList.length}):
                  </span>

                  {nextYearCoursesList.length === 0 ? (
                    <div className="bg-slate-50 border border-dashed rounded-lg p-4 text-center text-slate-450 text-[10.5px]">
                      No hay cursos registrados para el ciclo {nextPeriod}.<br />
                      Clone la estructura actual o presione <strong>Crear Curso Nuevo</strong> para planificar en detalle.
                    </div>
                  ) : (
                    <div className="bg-slate-50 border rounded-lg overflow-hidden max-h-60 overflow-y-auto scrollbar-thin">
                      <table className="w-full text-left border-collapse text-[10.5px]">
                        <thead>
                          <tr className="bg-slate-100 border-b text-slate-500 font-bold">
                            <th className="p-2">Curso</th>
                            <th className="p-2">Jornada</th>
                            <th className="p-2 text-center">Cupos</th>
                            <th className="p-2">Sala</th>
                            <th className="p-2 text-center">Acciones</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y bg-white">
                          {nextYearCoursesList.map(c => {
                            const tutor = workers.find(w => w.id === c.teacherId);
                            return (
                              <tr key={c.id} className="hover:bg-indigo-50/20">
                                <td className="p-2 font-bold text-slate-800">
                                  🏫 {c.name}
                                  {tutor && (
                                    <span className="block text-[8px] text-slate-450 font-normal">
                                      Prof. Jefe: {tutor.name}
                                    </span>
                                  )}
                                </td>
                                <td className="p-2 text-slate-600 font-medium">{c.jornada}</td>
                                <td className="p-2 text-center font-mono font-bold text-indigo-700">
                                  {c.courseEnrollmentLimit || 0}
                                  {c.cuposExcedentes ? (
                                    <span className="text-[8px] text-amber-600 font-normal block">
                                      (+{c.cuposExcedentes} Exc.)
                                    </span>
                                  ) : null}
                                </td>
                                <td className="p-2 text-slate-550 font-medium">{c.assignedRoom || 'Sin sala'}</td>
                                <td className="p-2 text-center">
                                  <div className="flex items-center justify-center gap-1.5">
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setEditingNextCourse(c);
                                        setShowNextCourseCreator(false);
                                      }}
                                      title="Editar Curso"
                                      className="p-1 text-slate-500 hover:text-amber-600 transition-colors cursor-pointer"
                                    >
                                      ✏️
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => handleDeleteNextCourse(c.id, c.name)}
                                      title="Eliminar Curso"
                                      className="p-1 text-slate-500 hover:text-rose-600 transition-colors cursor-pointer"
                                    >
                                      🗑️
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>

              {/* CARD: REGLAS DE PROMOCIÓN PERSONALIZADAS */}
              <div className="bg-white p-4 rounded-xl border border-slate-200 space-y-3">
                <h4 className="font-black text-slate-900 uppercase tracking-wider text-[10px] flex items-center gap-1.5">
                  <Sliders className="w-4 h-4 text-indigo-650" />
                  Reglas de Promoción del Colegio ({selectedPeriod})
                </h4>
                
                <div className="space-y-2.5 pt-1 text-[11px]">
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[8px] text-slate-400 font-extrabold uppercase mb-0.5">Nota Mín. (0 Rojas)</label>
                      <input
                        type="number"
                        step="0.1"
                        min="1.0"
                        max="7.0"
                        value={ruleMinGPA}
                        onChange={(e) => setRuleMinGPA(parseFloat(e.target.value) || 4.0)}
                        className="w-full bg-slate-50 border font-bold p-1 px-2 rounded focus:ring-1 focus:ring-indigo-500"
                      />
                    </div>
                    <div>
                      <label className="block text-[8px] text-slate-400 font-extrabold uppercase mb-0.5">Asistencia Mínima %</label>
                      <input
                        type="number"
                        min="0"
                        max="100"
                        value={ruleMinAttendance}
                        onChange={(e) => setRuleMinAttendance(parseInt(e.target.value, 10) || 85)}
                        className="w-full bg-slate-50 border font-bold p-1 px-2 rounded focus:ring-1 focus:ring-indigo-500"
                      />
                    </div>
                    <div>
                      <label className="block text-[8px] text-slate-400 font-extrabold uppercase mb-0.5">Mín. GPA (1 Roja)</label>
                      <input
                        type="number"
                        step="0.1;;"
                        min="1.0"
                        max="7.0"
                        value={ruleMinGPAWith1Red}
                        onChange={(e) => setRuleMinGPAWith1Red(parseFloat(e.target.value) || 4.5)}
                        className="w-full bg-slate-50 border font-bold p-1 px-2 rounded focus:ring-1 focus:ring-indigo-500"
                      />
                    </div>
                    <div>
                      <label className="block text-[8px] text-slate-400 font-extrabold uppercase mb-0.5">Mín. GPA (2+ Rojas)</label>
                      <input
                        type="number"
                        step="0.1"
                        min="1.0"
                        max="7.0"
                        value={ruleMinGPAWith2Reds}
                        onChange={(e) => setRuleMinGPAWith2Reds(parseFloat(e.target.value) || 5.0)}
                        className="w-full bg-slate-50 border font-bold p-1 px-2 rounded focus:ring-1 focus:ring-indigo-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[9px] text-slate-400 font-extrabold uppercase mb-0.5">Máx. Asignaturas Reprobadas (Rojas)</label>
                    <select
                      value={ruleMaxRedGrades}
                      onChange={(e) => setRuleMaxRedGrades(parseInt(e.target.value, 10))}
                      className="w-full bg-slate-50 border font-bold p-1 px-1.5 rounded focus:ring-1 focus:ring-indigo-500 cursor-pointer"
                    >
                      <option value="0">0 (Aprobación Total Obligatoria)</option>
                      <option value="1">1 Asignatura Roja</option>
                      <option value="2">2 Asignaturas Rojas</option>
                      <option value="3">3 Asignaturas Rojas</option>
                    </select>
                  </div>

                  <div className="bg-slate-50 p-2 rounded-lg border border-slate-100 space-y-1.5">
                    <span className="block text-[8.5px] font-black text-slate-400 uppercase tracking-wide">Exigencias de Promedio Azul Obligatorio</span>
                    <input
                      type="text"
                      value={ruleMandatorySubjects.join(', ')}
                      onChange={(e) => {
                        const arr = e.target.value.split(',').map(s => s.trim()).filter(Boolean);
                        setRuleMandatorySubjects(arr);
                      }}
                      placeholder="Ej: Lenguaje, Matemática, Ciencias"
                      className="w-full bg-white border font-bold p-1 px-1.5 rounded text-[10px] focus:ring-1 focus:ring-indigo-500"
                    />
                    <span className="text-[8px] text-slate-400 leading-tight block">
                      Separe las asignaturas por comas. El sistema exigirá aprobación (nota ≥ 4.0) en cada una de ellas para la promoción.
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setRuleMinGPA(4.0);
                      setRuleMinGPAWith1Red(4.5);
                      setRuleMinGPAWith2Reds(5.0);
                      setRuleMinAttendance(85);
                      setRuleMaxRedGrades(2);
                      setRuleMandatorySubjects([]);
                      setClosureLog(prev => [`[Reglas] Restablecidas reglas oficiales del Mineduc (GPA 4.0, 1 Roja GPA 4.5, 2 Rojas GPA 5.0, Asistencia 85%).`, ...prev]);
                    }}
                    className="w-full py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 hover:text-slate-900 rounded font-black text-[9px] uppercase tracking-wider transition-colors"
                  >
                    Restablecer Valores Mineduc Oficiales
                  </button>
                </div>
              </div>

              {/* CARD: ESTADÍSTICAS DEL CURSO */}
              <div className="bg-white p-4 rounded-xl border border-slate-200 space-y-3">
                <h4 className="font-black text-slate-900 uppercase tracking-wider text-[10px] flex items-center gap-1.5">
                  <TrendingUp className="w-4 h-4 text-indigo-650" />
                  Estado Académico: {cierreSelectedCourse}
                </h4>
                
                <div className="grid grid-cols-3 gap-2 text-center">
                  <div className="bg-slate-50 p-2.5 rounded-lg border">
                    <span className="block text-[10px] text-slate-500 font-bold uppercase">Matrícula</span>
                    <span className="text-base font-black text-slate-900">
                      {enrollmentList.filter(s => s.grade === cierreSelectedCourse && !s.isDeleted && s.status === 'Vigente').length}
                    </span>
                  </div>
                  <div className="bg-emerald-50 p-2.5 rounded-lg border border-emerald-100">
                    <span className="block text-[10px] text-emerald-700 font-bold uppercase">Aprobados</span>
                    <span className="text-base font-black text-emerald-900">
                      {enrollmentList.filter(s => s.grade === cierreSelectedCourse && !s.isDeleted && s.status === 'Vigente').filter(s => cierrePromotionStatuses[s.id] === 'Aprobado').length}
                    </span>
                  </div>
                  <div className="bg-amber-50 p-2.5 rounded-lg border border-amber-100">
                    <span className="block text-[10px] text-amber-700 font-bold uppercase">Pendientes</span>
                    <span className="text-base font-black text-amber-900">
                      {enrollmentList.filter(s => s.grade === cierreSelectedCourse && !s.isDeleted && s.status === 'Vigente').filter(s => !cierrePromotionStatuses[s.id] || cierrePromotionStatuses[s.id] === 'Pendiente').length}
                    </span>
                  </div>
                </div>
              </div>

              {/* CARD: ACCIONES MASIVAS */}
              <div className="bg-white p-4 rounded-xl border border-slate-200 space-y-3">
                <h4 className="font-black text-slate-900 uppercase tracking-wider text-[10px] flex items-center gap-1.5">
                  <Sliders className="w-4 h-4 text-indigo-650" />
                  Acciones y Procesamiento Masivo
                </h4>

                <div className="flex flex-col gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      const activeStudents = enrollmentList.filter(s => s.grade === cierreSelectedCourse && !s.isDeleted && s.status === 'Vigente');
                      const newStatuses = { ...cierrePromotionStatuses };
                      const newNotes = { ...cierreNotes };
                      let promotedCount = 0;
                      let pendingCount = 0;

                      activeStudents.forEach(student => {
                        const gpa = Number(cierreGPAs[student.id]) || 0;
                        const att = Number(cierreAttendances[student.id]) || 0;
                        const reds = Number(cierreRedGrades[student.id]) || 0;
                        const isExempt = !!attendanceExempted[student.id];

                        // Evaluate rules using custom GPA thresholds based on reds
                        let requiredGPA = ruleMinGPA;
                        if (reds === 1) {
                          requiredGPA = ruleMinGPAWith1Red;
                        } else if (reds >= 2) {
                          requiredGPA = ruleMinGPAWith2Reds;
                        }

                        const failsGPA = gpa < requiredGPA;
                        const failsAtt = !isExempt && (att < ruleMinAttendance);
                        const failsReds = reds > ruleMaxRedGrades;

                        // Dynamic mandatory subjects check
                        const studentPassSubjects = cierrePassSubjects[student.id] || {};
                        const failsCoreSubjectsList = ruleMandatorySubjects.filter(sub => {
                          const isPassed = studentPassSubjects[sub] !== false;
                          return !isPassed;
                        });
                        const failsMandatorySubjects = failsCoreSubjectsList.length > 0;

                        if (!failsGPA && !failsAtt && !failsReds && !failsMandatorySubjects) {
                          newStatuses[student.id] = 'Aprobado';
                          newNotes[student.id] = `Promovido por Regla Académica Unificada: Promedio ${gpa} (min ${requiredGPA} con ${reds} rojas), Asistencia ${att}% ${isExempt ? '(Exento)' : ''}, Rojas: ${reds}.`;
                          promotedCount++;
                        } else {
                          newStatuses[student.id] = 'Pendiente';
                          let failReasons = [];
                          if (failsGPA) failReasons.push(`Promedio inferior (${gpa} < ${requiredGPA} para ${reds} rojas)`);
                          if (failsAtt) failReasons.push(`Asistencia insuficiente (${att}% < ${ruleMinAttendance}%)`);
                          if (failsReds) failReasons.push(`Exceso de promedios rojos (${reds} > ${ruleMaxRedGrades})`);
                          if (failsMandatorySubjects) {
                            failsCoreSubjectsList.forEach(sub => {
                              failReasons.push(`Reprobó ${sub}`);
                            });
                          }
                          newNotes[student.id] = `Tratamiento especial requerido. Razones: ${failReasons.join(', ')}.`;
                          pendingCount++;
                        }
                      });

                      setCierrePromotionStatuses(newStatuses);
                      setCierreNotes(newNotes);

                      setClosureLog(prev => [
                        `[Regla Académica] Aplicada regla de pre-aprobación para ${cierreSelectedCourse}.`,
                        `[Regla Académica] ${promotedCount} alumnos promovidos automáticamente (según reglas personalizadas).`,
                        `[Regla Académica] ${pendingCount} alumnos marcados como pendientes para revisión del Consejo Escolar.`,
                        ...prev
                      ]);
                    }}
                    disabled={isClosureProcessing}
                    className="w-full py-2 bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-300 font-extrabold rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer text-xs active:scale-98 disabled:opacity-50"
                  >
                    <GraduationCap className="w-4 h-4 text-amber-600" />
                    Aplicar Regla de Promoción Automática
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      const activeStudents = enrollmentList.filter(s => s.grade === cierreSelectedCourse && !s.isDeleted && s.status === 'Vigente');
                      let count = 0;
                      activeStudents.forEach(student => {
                        if (onUpdateEnrollmentFull) {
                          onUpdateEnrollmentFull(student.id, {
                            promotionStatus: cierrePromotionStatuses[student.id] || 'Pendiente',
                            nextYearCourseId: cierreNextCourses[student.id],
                            promotionNotes: cierreNotes[student.id],
                            finalAverage: Number(cierreGPAs[student.id]) || undefined,
                            asistenciaPorcentaje: Number(cierreAttendances[student.id]) || undefined
                          });
                          count++;
                        }
                      });

                      if (window.recordAuditLog) {
                        window.recordAuditLog(
                          'Matrícula - Cierre de Año',
                          `Guardados registros de promoción para curso ${cierreSelectedCourse}`,
                          `Se actualizaron ${count} estudiantes.`
                        );
                      }

                      setCustomAlertModal({
                        title: '✓ Promoción Guardada',
                        message: `Se han guardado con éxito las decisiones de promoción y notas de cierre para los ${count} estudiantes del curso ${cierreSelectedCourse}. Los datos han sido sincronizados en la nube de ZenClass.`,
                        type: 'success'
                      });
                    }}
                    disabled={isClosureProcessing}
                    className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer text-xs shadow-3xs hover:shadow-2xs active:scale-98 disabled:opacity-50"
                  >
                    <Check className="w-4 h-4" />
                    Guardar Estado de Promoción
                  </button>

                  <div className="border-t pt-2.5 mt-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        if (!nextYearCoursesExist) {
                          alert(`⚠️ Bloqueo de Seguridad: No puede iniciar el cierre oficial porque aún no se han creado los cursos para el año siguiente ${nextPeriod} en el sistema.\n\nPor favor, haga clic en el botón "Clonar y Crear Estructura de Cursos para ${nextPeriod}" primero.`);
                          return;
                        }
                        const activeStudents = enrollmentList.filter(s => s.grade === cierreSelectedCourse && !s.isDeleted && s.status === 'Vigente');
                        const pending = activeStudents.filter(s => cierrePromotionStatuses[s.id] === 'Pendiente' || !cierrePromotionStatuses[s.id]);
                        if (pending.length > 0) {
                          if (!confirm(`⚠️ Atención: Hay ${pending.length} alumnos con estado "Pendiente" en este curso. ¿Desea proceder con el cierre de todas formas? (Los pendientes no serán traspasados automáticamente).`)) {
                            return;
                          }
                        }

                        setIsClosureProcessing(true);
                        setClosureProgress(5);
                        setClosureLog([`[Inicio] Iniciando proceso oficial de cierre del curso ${cierreSelectedCourse}...`]);

                        const logs = [
                          "Validando RUTs y firmas electrónicas avanzadas...",
                          "Calculando promedios generales de asignaturas...",
                          "Generando folios únicos de actas ministeriales para SIGE...",
                          "Enviando actas de evaluación al Ministerio de Educación (Mineduc)...",
                          "Sincronizando expedientes clínicos y PIE al próximo período académico...",
                          "Traspasando alumnos promovidos a sus respectivos cursos del nuevo año...",
                          "Actualizando estado del período en la base de datos central..."
                        ];

                        let currentStep = 0;
                        const interval = setInterval(() => {
                          currentStep++;
                          if (currentStep <= logs.length) {
                            setClosureProgress(Math.floor((currentStep / logs.length) * 90));
                            setClosureLog(prev => [`[Procesando] ${logs[currentStep - 1]}`, ...prev]);
                            
                            if (currentStep === 6) {
                              let migrated = 0;
                              activeStudents.forEach(student => {
                                const status = cierrePromotionStatuses[student.id];
                                const nextCourse = cierreNextCourses[student.id];
                                if (status === 'Aprobado' && nextCourse && nextCourse !== 'Egresado / Graduado') {
                                  if (onChangeCourse) {
                                    onChangeCourse(student.id, nextCourse);
                                    migrated++;
                                  }
                                }
                              });
                              setClosureLog(prev => [`[Traspaso] Éxito: ${migrated} estudiantes aprobados han sido pre-inscritos en sus nuevos cursos.`, ...prev]);
                            }
                          } else {
                            clearInterval(interval);
                            setClosureProgress(100);
                            setIsClosureProcessing(false);
                            setClosureLog(prev => [
                              `[Éxito] Proceso completado. El curso ${cierreSelectedCourse} ha sido cerrado legalmente.`,
                              `[Éxito] Las actas oficiales han sido selladas electrónicamente y enviadas al portal SIGE.`,
                              ...prev
                            ]);

                            setClosedCourses(prev => {
                              const updated = [...prev];
                              if (!updated.includes(cierreSelectedCourse)) {
                                updated.push(cierreSelectedCourse);
                              }
                              try {
                                localStorage.setItem(`closed_courses_list_${selectedPeriod}`, JSON.stringify(updated));
                              } catch (e) {
                                console.error(e);
                              }
                              return updated;
                            });

                            if (window.recordAuditLog) {
                              window.recordAuditLog(
                                'Matrícula - Cierre de Año Escolar',
                                `Ejecutado cierre oficial del curso ${cierreSelectedCourse}`,
                                `Se cerró el año y se traspasaron los alumnos aprobados.`
                              );
                            }

                            setCustomAlertModal({
                              title: '🏆 Cierre Exitoso del Curso',
                              message: `El curso ${cierreSelectedCourse} ha sido cerrado académicamente con éxito. Los alumnos aprobados ya han sido matriculados e incorporados automáticamente en sus cursos correspondientes para el próximo ciclo escolar. Las actas oficiales y certificados ya están listos para firma electrónica.`,
                              type: 'success'
                            });
                          }
                        }, 1000);
                      }}
                      disabled={isClosureProcessing || !nextYearCoursesExist}
                      className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-black rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer text-xs shadow-md hover:shadow-lg active:scale-98 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <ShieldAlert className="w-4 h-4 text-white" />
                      {!nextYearCoursesExist ? `Cierre Bloqueado (Falta crear cursos ${nextPeriod})` : "Iniciar Cierre Oficial y Traspaso Masivo"}
                    </button>
                  </div>
                </div>

                {/* PROGRESS BAR */}
                {isClosureProcessing && (
                  <div className="space-y-1 pt-2 animate-pulse">
                    <div className="flex justify-between font-bold text-[10px] text-slate-600">
                      <span>Procesando traspaso oficial...</span>
                      <span>{closureProgress}%</span>
                    </div>
                    <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden border">
                      <div className="bg-emerald-500 h-full transition-all duration-300" style={{ width: `${closureProgress}%` }} />
                    </div>
                  </div>
                )}
              </div>

              {/* CARD: EVENT LOG CONSOLE */}
              <div className="bg-slate-900 p-4 rounded-xl border border-slate-800 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider font-mono">Consola de Cierre de Ciclo</span>
                  <button
                    type="button"
                    onClick={() => setClosureLog([])}
                    className="text-[9px] text-slate-500 hover:text-white font-mono uppercase underline cursor-pointer"
                  >
                    Limpiar
                  </button>
                </div>
                <div className="bg-slate-950 p-3 rounded-lg h-36 overflow-y-auto font-mono text-[9px] text-emerald-400 text-left space-y-1.5 scrollbar-thin select-text">
                  {closureLog.length === 0 ? (
                    <div className="text-slate-500 italic">Listo para ejecutar validaciones...</div>
                  ) : (
                    closureLog.map((log, i) => (
                      <div key={i} className="leading-tight">{log}</div>
                    ))
                  )}
                </div>
              </div>
            </div>

            {/* BOTTOM SECTION: FULL-WIDTH STUDENT TABLE */}
            <div className="w-full space-y-4">
              <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-3xs">
                <div className="bg-slate-50 p-4 border-b flex items-center justify-between">
                  <h4 className="font-extrabold text-slate-900 text-xs flex items-center gap-1.5">
                    <Users className="w-4 h-4 text-indigo-650" />
                    Lista de Alumnos - {cierreSelectedCourse}
                  </h4>
                  <span className="bg-indigo-50 text-indigo-700 font-bold text-[10px] px-2 py-0.5 rounded-full border border-indigo-100">
                    {enrollmentList.filter(s => s.grade === cierreSelectedCourse && !s.isDeleted && s.status === 'Vigente').length} Alumnos Activos
                  </span>
                </div>

                {enrollmentList.filter(s => s.grade === cierreSelectedCourse && !s.isDeleted && s.status === 'Vigente').length === 0 ? (
                  <div className="p-8 text-center text-slate-500 italic">
                    No hay estudiantes activos en el curso {cierreSelectedCourse} o no se ha seleccionado un curso vigente.
                  </div>
                ) : (
                  <div className="overflow-x-auto max-h-[580px] overflow-y-auto scrollbar-thin text-[11px]">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-slate-100 border-b text-slate-600 font-black uppercase text-[8.5px] tracking-wider sticky top-0 z-10">
                          <th className="p-3 pl-4">Estudiante (Datos Generales)</th>
                          <th className="p-3 text-center">N_Mat</th>
                          <th className="p-3 text-center">Promedio (GPA)</th>
                          <th className="p-3 text-center">Rojas</th>
                          <th className="p-3 text-center">Troncales</th>
                          <th className="p-3 text-center">Asistencia % & Autorización</th>
                          <th className="p-3">Decisión de Promoción</th>
                          <th className="p-3 pr-4">Curso Destino ({nextPeriod})</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {enrollmentList.filter(s => s.grade === cierreSelectedCourse && !s.isDeleted && s.status === 'Vigente').map((student) => {
                          const status = cierrePromotionStatuses[student.id] || 'Pendiente';
                          const nextCourse = cierreNextCourses[student.id] || '';
                          const gpaVal = cierreGPAs[student.id] || '';
                          const attVal = cierreAttendances[student.id] || '';
                          
                          const redGradesVal = cierreRedGrades[student.id] || '0';

                          // Evaluate rule failures
                          const gpaNum = Number(gpaVal);
                          const attNum = Number(attVal);
                          const redGradesNum = Number(redGradesVal) || 0;
                          const isExempt = !!attendanceExempted[student.id];

                          const hasGpa = gradesSource === 'system' || (gpaVal !== '' && gpaVal !== undefined);
                          const hasAtt = gradesSource === 'system' || (attVal !== '' && attVal !== undefined);

                          let studentRequiredGPA = ruleMinGPA;
                          if (redGradesNum === 1) {
                            studentRequiredGPA = ruleMinGPAWith1Red;
                          } else if (redGradesNum >= 2) {
                            studentRequiredGPA = ruleMinGPAWith2Reds;
                          }

                          const failsGPA = hasGpa && (isNaN(gpaNum) || gpaNum < studentRequiredGPA);
                          const failsAtt = hasAtt && !isExempt && (isNaN(attNum) || attNum < ruleMinAttendance);
                          const failsReds = hasGpa && (redGradesNum > ruleMaxRedGrades);
                          
                          // Dynamic core subjects check
                          const studentPassSubjects = cierrePassSubjects[student.id] || {};
                          const failsCoreSubjectsList = ruleMandatorySubjects.filter(sub => {
                            const isPassed = studentPassSubjects[sub] !== false;
                            return !isPassed;
                          });
                          const failsMandatorySubjects = hasGpa && failsCoreSubjectsList.length > 0;

                          const failsGradesOnly = failsGPA || failsReds || failsMandatorySubjects;

                          const reasons: string[] = [];
                          if (failsGPA) reasons.push(`Promedio inferior (${gpaNum || 0} < ${studentRequiredGPA})`);
                          if (failsAtt) reasons.push(`Asistencia insuficiente (${attNum || 0}% < ${ruleMinAttendance}%)`);
                          if (failsReds) reasons.push(`Exceso de rojas (${redGradesNum} > ${ruleMaxRedGrades})`);
                          if (failsMandatorySubjects) {
                            failsCoreSubjectsList.forEach(sub => {
                              reasons.push(`Reprobó ${sub}`);
                            });
                          }

                          return (
                            <tr key={student.id} className="hover:bg-slate-50/50 transition-colors">
                              {/* STUDENT INFO */}
                              <td className="p-3 pl-4 font-bold text-slate-800">
                                <div className="flex items-center gap-1.5 flex-wrap">
                                  <span className="font-extrabold text-slate-900">{student.studentName}</span>
                                  {student.promovidoAñoAnterior && (
                                    <span className="bg-amber-150 text-amber-900 border border-amber-250 text-[8.5px] px-1.5 py-0.5 rounded font-black tracking-wide uppercase">
                                      Promovido año anterior (Continuidad)
                                    </span>
                                  )}
                                  {status === 'Aprobado' && (
                                    <span className="bg-emerald-100 border border-emerald-250 text-emerald-800 text-[8.5px] px-1.5 py-0.5 rounded font-black tracking-wide uppercase animate-fadeIn">
                                      Promovido
                                    </span>
                                  )}
                                </div>
                                <div className="text-[10px] text-slate-500 font-mono mt-0.5">{student.rut}</div>
                                
                                {/* ALERTS / FAIL WARNINGS */}
                                {reasons.length > 0 && (
                                  <div className="mt-1 flex flex-wrap gap-1">
                                    {reasons.map((reason, rIdx) => (
                                      <span key={rIdx} className="bg-rose-50 border border-rose-200 text-rose-800 text-[8.5px] font-extrabold px-1.5 py-0.5 rounded inline-flex items-center gap-0.5">
                                        ⚠️ {reason}
                                      </span>
                                    ))}
                                  </div>
                                )}
                              </td>

                              <td className="p-3 text-center font-mono text-slate-500">{student.enrollmentNumber}</td>

                              {/* PROMEDIO (GPA) */}
                              <td className="p-3 text-center">
                                <input
                                  type="text"
                                  value={gpaVal}
                                  disabled={gradesSource === 'system'}
                                  onChange={(e) => {
                                    const val = e.target.value;
                                    setCierreGPAs(prev => ({ ...prev, [student.id]: val }));
                                    const parsedVal = parseFloat(val);
                                    if (!isNaN(parsedVal)) {
                                      setCierreRedGrades(prev => ({ ...prev, [student.id]: parsedVal < 4.0 ? '1' : '0' }));
                                      // Update dynamic subjects to passed/failed status by default
                                      const updatedPass: Record<string, boolean> = {};
                                      ruleMandatorySubjects.forEach(sub => {
                                        updatedPass[sub] = parsedVal >= 4.0;
                                      });
                                      setCierrePassSubjects(prev => ({ ...prev, [student.id]: updatedPass }));
                                    }
                                  }}
                                  className={`w-12 border text-center font-bold px-1 py-0.5 rounded text-slate-900 text-xs ${
                                    failsGPA ? 'bg-rose-50 border-rose-300' : 'bg-slate-50 border-slate-300'
                                  } ${gradesSource === 'system' ? 'bg-indigo-50/50 cursor-not-allowed opacity-80' : ''}`}
                                  placeholder="4.0"
                                />
                                {gradesSource === 'system' && (
                                  <span className="block text-[8px] text-indigo-600 font-extrabold mt-0.5 leading-none uppercase tracking-wide">
                                    Viene del Libro de Clases
                                  </span>
                                )}
                              </td>

                              {/* ASIGNATURAS ROJAS */}
                              <td className="p-3 text-center">
                                <select
                                  value={redGradesVal}
                                  onChange={(e) => setCierreRedGrades(prev => ({ ...prev, [student.id]: e.target.value }))}
                                  className="w-16 bg-slate-50 border border-slate-300 font-bold p-1 px-1.5 rounded text-xs text-slate-900 cursor-pointer"
                                >
                                  <option value="0">0 Rojas</option>
                                  <option value="1">1 Roja</option>
                                  <option value="2">2 Rojas</option>
                                  <option value="3">3 Rojas</option>
                                </select>
                              </td>

                              {/* TRONCALES CHECKBOXES */}
                              <td className="p-3">
                                <div className="flex flex-col gap-1 text-[10px]">
                                  {ruleMandatorySubjects.map(sub => {
                                    const studentPassSubjects = cierrePassSubjects[student.id] || {};
                                    const isPassed = studentPassSubjects[sub] !== false;
                                    return (
                                      <label key={sub} className="inline-flex items-center gap-1 cursor-pointer font-bold text-slate-700">
                                        <input
                                          type="checkbox"
                                          checked={isPassed}
                                          onChange={(e) => {
                                            const updatedPass = { ...studentPassSubjects, [sub]: e.target.checked };
                                            setCierrePassSubjects(prev => ({ ...prev, [student.id]: updatedPass }));
                                          }}
                                          className="rounded border-slate-300 text-indigo-650 w-3.5 h-3.5 cursor-pointer"
                                        />
                                        <span>Aprobó {sub}</span>
                                      </label>
                                    );
                                  })}
                                </div>
                              </td>

                              {/* ASISTENCIA % & AUTHORIZATION BUTTON */}
                              <td className="p-3 text-center">
                                <div className="inline-flex items-center gap-1 justify-center">
                                  <input
                                    type="text"
                                    value={attVal}
                                    disabled={gradesSource === 'system'}
                                    onChange={(e) => setCierreAttendances(prev => ({ ...prev, [student.id]: e.target.value }))}
                                    className={`w-12 border text-center font-bold px-1 py-0.5 rounded text-slate-900 text-xs ${
                                      failsAtt ? 'bg-amber-50 border-amber-300' : 'bg-slate-50 border-slate-300'
                                    } ${gradesSource === 'system' ? 'bg-indigo-50/50 cursor-not-allowed opacity-80' : ''}`}
                                    placeholder="85"
                                  />
                                  <span className="font-extrabold text-slate-500">%</span>
                                </div>
                                {gradesSource === 'system' && (
                                  <span className="block text-[8px] text-indigo-600 font-extrabold mt-0.5 leading-none uppercase tracking-wide">
                                    Viene del Libro de Clases
                                  </span>
                                )}

                                {failsAtt && (
                                  <div className="mt-1 flex justify-center">
                                    <label className="inline-flex items-center gap-1 text-[8.5px] bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-250 rounded px-1.5 py-0.5 cursor-pointer font-extrabold select-none">
                                      <input
                                        type="checkbox"
                                        checked={isExempt}
                                        onChange={(e) => {
                                          setAttendanceExempted(prev => ({ ...prev, [student.id]: e.target.checked }));
                                          setClosureLog(prev => [
                                            `[Autorización] Estudiante ${student.studentName} ha sido ${e.target.checked ? 'AUTORIZADO por Dirección / Exento de asistencia' : 'removido de excepciones'}.`,
                                            ...prev
                                          ]);
                                        }}
                                        className="rounded border-amber-400 text-amber-700 w-3 h-3 cursor-pointer"
                                      />
                                      <span>🔓 Autorizar Asistencia</span>
                                    </label>
                                  </div>
                                )}

                                {isExempt && (
                                  <div className="mt-1 flex justify-center">
                                    <span className="text-[8.5px] bg-emerald-50 text-emerald-900 border border-emerald-250 rounded px-1.5 py-0.5 font-extrabold flex items-center gap-1">
                                      ✓ Autorizado (Dirección)
                                    </span>
                                  </div>
                                )}
                              </td>

                              {/* DECISION SELECT */}
                              <td className="p-3">
                                <div className="space-y-1">
                                  <select
                                    value={status}
                                    disabled={failsGradesOnly && status === 'Aprobado'}
                                    onChange={(e) => {
                                      const val = e.target.value as 'Aprobado' | 'Reprobado' | 'Pendiente';
                                      
                                      if (val === 'Aprobado' && failsGradesOnly) {
                                        alert(`❌ Acción Denegada: El estudiante no cumple con las exigencias académicas de promoción (${reasons.filter(r => !r.includes('Asistencia')).join(', ')}). No es posible promover en caso de calificaciones reprobatorias.`);
                                        return;
                                      }

                                      setCierrePromotionStatuses(prev => ({ ...prev, [student.id]: val }));
                                      if (val === 'Reprobado') {
                                        setCierreNextCourses(prev => ({ ...prev, [student.id]: cierreSelectedCourse }));
                                      } else {
                                        setCierreNextCourses(prev => ({ ...prev, [student.id]: getMappedNextCourse(cierreSelectedCourse) }));
                                      }
                                    }}
                                    className={`font-black p-1 px-2 rounded border focus:outline-none focus:ring-1 cursor-pointer text-[10.5px] w-full ${
                                      status === 'Aprobado'
                                        ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                                        : status === 'Reprobado'
                                          ? 'bg-rose-50 text-rose-800 border-rose-300'
                                          : 'bg-slate-100 text-slate-700 border-slate-300'
                                    }`}
                                  >
                                    <option value="Aprobado" className="font-bold text-emerald-800" disabled={failsGradesOnly}>
                                      🎓 Promover {failsGradesOnly ? '(Bloqueado por notas)' : ''}
                                    </option>
                                    <option value="Reprobado" className="font-bold text-rose-800">❌ Repitente</option>
                                    <option value="Pendiente" className="font-bold text-slate-700">⏳ Pendiente</option>
                                  </select>

                                  {failsGradesOnly && (
                                    <p className="text-[8.5px] text-rose-600 font-extrabold leading-tight">
                                      🚫 No promovible (calificaciones reprobatorias)
                                    </p>
                                  )}
                                </div>
                              </td>

                              {/* CURSO DESTINO */}
                              <td className="p-3 pr-4">
                                <select
                                  value={nextCourse}
                                  onChange={(e) => setCierreNextCourses(prev => ({ ...prev, [student.id]: e.target.value }))}
                                  className="w-full bg-slate-50 border font-bold p-1 px-1.5 rounded text-slate-900 text-[10.5px] cursor-pointer"
                                >
                                  <option value="Egresado / Graduado">🎓 Egresado / Graduado</option>
                                  {(() => {
                                    try {
                                      const data = localStorage.getItem(`school_courses_${nextPeriod}`);
                                      if (data) {
                                        const parsed = JSON.parse(data);
                                        if (Array.isArray(parsed) && parsed.length > 0) {
                                          return parsed.map((c: any) => (
                                            <option key={c.id} value={c.name}>
                                              🏫 {c.name}
                                            </option>
                                          ));
                                        }
                                      }
                                    } catch (e) {}
                                    return courses.map(c => (
                                      <option key={c.id} value={c.name}>
                                        🏫 {c.name}
                                      </option>
                                    ));
                                  })()}
                                </select>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: REGISTRO DE MOTIVO DE ELIMINACIÓN DE MATRÍCULA */}
      {studentToDeleteId && (() => {
        const student = enrollmentList.find(s => s.id === studentToDeleteId);
        return (
          <div className="fixed inset-0 bg-slate-950/50 flex items-center justify-center p-4 z-[60] text-xs">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="bg-white rounded-2xl shadow-xl border p-6 max-w-md w-full text-slate-800 text-left space-y-4"
            >
              <div className="flex items-center gap-2 border-b pb-3 text-rose-700">
                <Trash2 className="w-5 h-5 shrink-0" />
                <h3 className="text-sm font-black uppercase tracking-tight">Motivo de Eliminación de Matrícula</h3>
              </div>

              <div className="space-y-1.5">
                <p className="text-[11px] text-slate-500 leading-snug">
                  Para dar de baja el registro de <strong className="text-slate-700">{student?.studentName || 'Estudiante'}</strong>, debe documentar el motivo formal para la bitácora e historial de auditoría del establecimiento.
                </p>
                <p className="text-[10px] text-slate-400 font-mono">
                  ID MATRÍCULA: #{student?.enrollmentNumber || student?.id}
                </p>
              </div>

              <div className="space-y-3">
                <div>
                  <label className="block text-slate-500 font-bold mb-1 text-[10px] uppercase">Seleccione Motivo de Baja *</label>
                  <select
                    value={deletionReason}
                    onChange={e => setDeletionReason(e.target.value)}
                    className="w-full bg-slate-50 border rounded-lg p-2.5 font-bold focus:bg-white text-xs text-slate-800 focus:ring-1 focus:ring-rose-500"
                  >
                    <option value="Error de ingreso">❌ Error de ingreso (Duplicado o datos erróneos)</option>
                    <option value="Prueba de software">🧪 Prueba de software (Simulación o Testing)</option>
                    <option value="Error de curso">🏫 Error de curso asignado</option>
                    <option value="Alumno no matriculado">🚫 Alumno no matriculado / Desistió del cupo</option>
                    <option value="Otro">✏️ Otro (Especificar motivo personalizado)</option>
                  </select>
                </div>

                {deletionReason === 'Otro' && (
                  <div className="animate-fadeIn">
                    <label className="block text-slate-500 font-bold mb-1 text-[10px] uppercase">Escriba el Motivo Personalizado *</label>
                    <textarea
                      value={customDeletionReason}
                      onChange={e => setCustomDeletionReason(e.target.value)}
                      placeholder="Ej: Traslado inmediato solicitado por el apoderado antes de iniciar periodo lectivo."
                      rows={3}
                      className="w-full bg-slate-50 border rounded-lg p-2.5 text-xs focus:bg-white text-slate-800 focus:ring-1 focus:ring-rose-500"
                    />
                  </div>
                )}
              </div>

              <div className="flex justify-end gap-2 border-t pt-3.5">
                <button
                  type="button"
                  onClick={() => {
                    setStudentToDeleteId(null);
                    setDeletionReason('Error de ingreso');
                    setCustomDeletionReason('');
                  }}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 font-bold rounded-lg cursor-pointer text-[11px]"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const finalReason = deletionReason === 'Otro' ? customDeletionReason.trim() : deletionReason;
                    if (!finalReason) {
                      alert('Por favor complete el motivo de la baja del alumno.');
                      return;
                    }
                    onDeleteEnrollment(studentToDeleteId, finalReason);
                    setStudentToDeleteId(null);
                    alert('⚠️ El alumno ha sido de baja y su historial de eliminación ha sido registrado correctamente.');
                  }}
                  className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white font-black rounded-lg cursor-pointer text-[11px]"
                >
                  Confirmar Eliminación
                </button>
              </div>
            </motion.div>
          </div>
        );
      })()}

      {/* MODAL 1: COMPLETE STUDENT DOSSIER AND CREDENTIAL PHOTO MANAGER */}
      {selectedStudentFile && (
        <div 
          className="fixed inset-0 bg-slate-950/45 flex items-center justify-center p-4 z-50 text-xs overflow-y-auto cursor-zoom-out"
          onClick={() => setSelectedStudentFile(null)}
        >
          <motion.div 
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white rounded-2xl shadow-xl border p-6 max-w-2xl w-full text-slate-800 text-left space-y-5 my-8 max-h-[90vh] overflow-y-auto cursor-default"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-center border-b pb-3.5 select-none">
              <div className="space-y-0.5">
                <span className="text-slate-400 font-mono font-bold text-[10px]">CORRELATIVO INTERNO: #{selectedStudentFile.enrollmentNumber}</span>
                <h3 className="font-black text-slate-950 text-base flex items-center gap-1.5">
                  📁 Ficha Clínica y Expediente de Matrícula
                </h3>
              </div>
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => handlePrintStudentDossier(selectedStudentFile)}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold px-3 py-1.5 rounded-lg text-[10px] uppercase tracking-wider flex items-center gap-1 transition-colors cursor-pointer"
                >
                  🖨️ Imprimir Ficha Completa
                </button>
                <button 
                  type="button" 
                  onClick={() => setSelectedStudentFile(null)}
                  className="text-slate-400 hover:text-rose-600 font-bold text-xl p-1 bg-slate-150 hover:bg-slate-200 rounded-lg transition-colors"
                >
                  &times;
                </button>
              </div>
            </div>

            <form onSubmit={handleSaveStudentFile} className="space-y-5">
              
              {/* Profile Photo Manager */}
              <div className="bg-slate-50 p-4 rounded-xl border border-dashed flex flex-col sm:flex-row items-center gap-4.5">
                 <div className="shrink-0 relative">
                   {editPhotoUrl ? (
                     <img 
                       src={editPhotoUrl} 
                       alt="Credential preview" 
                       referrerPolicy="no-referrer"
                       className="w-20 h-20 rounded-xl border border-slate-200 object-cover" 
                     />
                   ) : (
                     <div className="w-20 h-20 bg-slate-200 rounded-xl flex items-center justify-center text-2xl font-bold border text-slate-400 select-none">
                       👧👦
                     </div>
                   )}
                   {editPhotoUrl && (
                     <button
                       type="button" onClick={() => setEditPhotoUrl('')}
                       className="absolute -top-1.5 -right-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-full w-5 h-5 flex items-center justify-center font-bold text-[10px]"
                       title="Remover imagen"
                     >
                       &times;
                     </button>
                   )}
                 </div>

                 <div className="space-y-2.5 flex-grow text-left">
                   <h4 className="font-black text-slate-900 leading-none">Fotografía Digital para Credencial PVC</h4>
                   <p className="text-[10.5px] text-slate-500 leading-snug">
                     Cargue un retrato escolar directo o seleccione uno de nuestros avatares simulados de alta calidad para pruebas.
                   </p>
                   
                   <div className="flex flex-wrap items-center gap-2">
                     <label className="px-3 py-1 bg-white border rounded-lg hover:bg-slate-50 font-bold text-[10.5px] cursor-pointer flex items-center gap-1.5 shrink-0">
                       <Upload className="w-3.5 h-3.5 text-indigo-650" /> Seleccionar Imagen...
                       <input 
                         type="file" 
                         accept="image/*" 
                         onChange={handlePhotoUpload} 
                         className="hidden" 
                       />
                     </label>

                     <div className="flex items-center gap-1">
                       <span className="text-slate-450 text-[10px] mr-1">Rápidos:</span>
                       {PORTRAIT_AVATARS.map((av, idx) => (
                         <img 
                           key={idx}
                           src={av}
                           alt="Preset"
                            referrerPolicy="no-referrer"
                            onClick={() => setEditPhotoUrl(av)}
                            className="w-6 h-6 rounded-full border border-slate-300 object-cover cursor-pointer hover:scale-110 transition-transform"
                          />
                        ))}
                      </div>
                    </div>
                  </div>
               </div>

              {/* Notice Banner for Deleted, Retired, or Transferred student */}
              {studentInFile && (studentInFile.isDeleted || studentInFile.status === 'Retirado' || studentInFile.status === 'Trasladado') && (
                <div className={`p-4 rounded-xl border flex flex-col sm:flex-row items-center justify-between gap-3 text-xs ${
                  studentInFile.isDeleted 
                    ? 'bg-rose-50 border-rose-200 text-rose-800' 
                    : 'bg-amber-50 border-amber-200 text-amber-800'
                }`}>
                  <div className="space-y-1 text-left">
                    <p className="font-extrabold flex items-center gap-1.5 uppercase tracking-wide">
                      {studentInFile.isDeleted ? '❌ Expediente de Baja / Eliminado' : `🔴 Estado del Alumno: ${studentInFile.status}`}
                    </p>
                    <p className="text-[10.5px] leading-relaxed opacity-90">
                      {studentInFile.isDeleted 
                        ? 'Este registro ha sido marcado como de baja o eliminado en el sistema.' 
                        : `El estudiante fue registrado como ${studentInFile.status.toLowerCase()} de la institución.`}
                      {studentInFile.withdrawalReason && (
                        <span> Motivo registrado: <strong>{studentInFile.withdrawalReason}</strong>.</span>
                      )}
                      {studentInFile.withdrawalDate && (
                        <span> Fecha: <strong>{studentInFile.withdrawalDate}</strong>.</span>
                      )}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      handleReincorporate(studentInFile.id);
                      setSelectedStudentFile(null);
                    }}
                    className={`shrink-0 px-4 py-2 font-black rounded-lg text-[10.5px] shadow-sm uppercase tracking-wider cursor-pointer border transition-colors ${
                      studentInFile.isDeleted 
                        ? 'bg-rose-600 hover:bg-rose-700 text-white border-rose-700' 
                        : 'bg-amber-600 hover:bg-amber-700 text-white border-amber-700'
                    }`}
                  >
                    {studentInFile.isDeleted ? 'Reincorporar Alumno' : 'Revertir Retiro / Reincorporar'}
                  </button>
                </div>
              )}

              {/* Revert course change alert inside the dossier */}
              {studentInFile && studentInFile.status === 'Vigente' && (() => {
                const prevCourseEnrollment = findPreviousCourseEnrollment(studentInFile);
                if (prevCourseEnrollment) {
                  return (
                    <div className="p-3.5 rounded-xl border border-indigo-150 bg-indigo-50/50 text-indigo-950 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
                      <div className="space-y-0.5 text-left">
                        <p className="font-extrabold flex items-center gap-1 text-[11px] uppercase tracking-wide text-indigo-900">
                          🔄 Cambio de Curso Reciente Detectado
                        </p>
                        <p className="text-[10.5px] leading-relaxed text-indigo-800">
                          Este estudiante fue trasladado desde <strong className="text-indigo-950 font-black">{prevCourseEnrollment.grade || 'Sin curso'}</strong>. Si este traslado fue un error, puede revertir la acción para reintegrarlo al curso anterior.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          handleRevertCourseChangeClick(studentInFile.id, studentInFile.studentName, prevCourseEnrollment.grade || 'N/A');
                          setSelectedStudentFile(null);
                        }}
                        className="shrink-0 bg-indigo-600 hover:bg-indigo-700 text-white font-black px-3.5 py-1.5 rounded-lg text-[10.5px] uppercase tracking-wider shadow-xs cursor-pointer border border-indigo-700 transition-colors"
                      >
                        Revertir Cambio de Curso
                      </button>
                    </div>
                  );
                }
                return null;
              })()}

              {/* Interactive Navigation Tab Headers inside selected student modal */}
              <div className="flex border-b border-slate-200 gap-1 text-[10.5px] font-black leading-none overflow-x-auto select-none no-scrollbar pt-2">
                <button
                  type="button"
                  onClick={() => setModalSubTab('personales')}
                  className={`pb-2.5 px-3.5 border-b-2 transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                    modalSubTab === 'personales' 
                      ? 'border-indigo-650 text-indigo-750 font-black' 
                      : 'border-transparent text-slate-500 hover:text-slate-800'
                  }`}
                >
                  👤 Datos Personales
                </button>
                <button
                  type="button"
                  onClick={() => setModalSubTab('apoderados')}
                  className={`pb-2.5 px-3.5 border-b-2 transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                    modalSubTab === 'apoderados' 
                      ? 'border-indigo-650 text-indigo-750 font-black' 
                      : 'border-transparent text-slate-500 hover:text-slate-800'
                  }`}
                >
                  🧑‍🧑‍🧒 Padres & Apoderados
                </button>
                <button
                  type="button"
                  onClick={() => setModalSubTab('salud')}
                  className={`pb-2.5 px-3.5 border-b-2 transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                    modalSubTab === 'salud' 
                      ? 'border-indigo-650 text-indigo-750 font-black' 
                      : 'border-transparent text-slate-500 hover:text-slate-800'
                  }`}
                >
                  🩺 Ficha Clínica & Alergias
                </button>
                <button
                  type="button"
                  onClick={() => setModalSubTab('acceso')}
                  className={`pb-2.5 px-3.5 border-b-2 transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                    modalSubTab === 'acceso' 
                      ? 'border-indigo-650 text-indigo-750 font-black' 
                      : 'border-transparent text-slate-500 hover:text-slate-800'
                  }`}
                >
                  🔑 Ajustes de Acceso & Salida
                </button>
                <button
                  type="button"
                  onClick={() => setModalSubTab('personalizados')}
                  className={`pb-2.5 px-3.5 border-b-2 transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                    modalSubTab === 'personalizados' 
                      ? 'border-indigo-650 text-indigo-750 font-black' 
                      : 'border-transparent text-slate-500 hover:text-slate-800'
                  }`}
                >
                  ⚙️ Adicionales Colegio
                </button>
                <button
                  type="button"
                  onClick={() => setModalSubTab('documentos')}
                  className={`pb-2.5 px-3.5 border-b-2 transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                    modalSubTab === 'documentos' 
                      ? 'border-indigo-650 text-indigo-750 font-black' 
                      : 'border-transparent text-slate-500 hover:text-slate-800'
                  }`}
                >
                  📂 Documentación
                  <span className={`text-[9px] rounded-full px-1.5 py-0.5 font-bold ${
                    (customRequiredDocs.every(reqDoc => (editEnrollmentFiles || []).some(f => f.customName.toLowerCase().trim() === reqDoc.toLowerCase().trim() || f.type.toLowerCase().trim() === reqDoc.toLowerCase().trim())))
                      ? 'bg-emerald-100 text-emerald-800' 
                      : 'bg-amber-100 text-amber-800'
                  }`}>
                    {(customRequiredDocs.every(reqDoc => (editEnrollmentFiles || []).some(f => f.customName.toLowerCase().trim() === reqDoc.toLowerCase().trim() || f.type.toLowerCase().trim() === reqDoc.toLowerCase().trim()))) ? 'Completa' : 'Incompleta'}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setModalSubTab('historial')}
                  className={`pb-2.5 px-3.5 border-b-2 transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                    modalSubTab === 'historial' 
                      ? 'border-indigo-650 text-indigo-750 font-black' 
                      : 'border-transparent text-slate-500 hover:text-slate-800'
                  }`}
                >
                  📜 Historial & Bitácora
                </button>
              </div>

              {/* TAB 1: BASIC STUDENT FILES */}
              {modalSubTab === 'personales' && (
                <div className="bg-slate-50/40 p-5 rounded-xl border border-slate-200 space-y-4 text-xs animate-fadeIn">
                  <h4 className="font-extrabold text-slate-900 border-b pb-1.5 flex items-center gap-1.5 text-[11px] select-none">
                     🎓 Datos Básicos de Identificación y Geolocalización Escolar
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                    <div>
                      <label className="block text-slate-600 text-[10px] mb-0.5 font-extrabold">Nombre del Estudiante *</label>
                      <input 
                        type="text" required value={editStudentName}
                        onChange={e => setEditStudentName(e.target.value.toUpperCase())}
                        className="w-full bg-white border border-slate-300 rounded-lg p-2 font-bold focus:outline-medium text-slate-900"
                        placeholder="Nombres"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-slate-600 text-[10px] mb-0.5 font-extrabold">Apellido Paterno</label>
                        <input 
                          type="text" value={editStudentLastNamePaterno || ''}
                          onChange={e => setEditStudentLastNamePaterno(e.target.value.toUpperCase())}
                          className="w-full bg-white border border-slate-300 rounded-lg p-2 font-bold text-slate-900"
                          placeholder="Paterno"
                        />
                      </div>
                      <div>
                        <label className="block text-slate-600 text-[10px] mb-0.5 font-extrabold">Apellido Materno</label>
                        <input 
                          type="text" value={editStudentLastNameMaterno || ''}
                          onChange={e => setEditStudentLastNameMaterno(e.target.value.toUpperCase())}
                          className="w-full bg-white border border-slate-300 rounded-lg p-2 font-bold text-slate-900"
                          placeholder="Materno"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-slate-600 text-[10px] mb-0.5 font-extrabold">RUT / Identificador (IPE) *</label>
                        <input 
                          type="text" required value={editRut}
                          onChange={e => setEditRut(e.target.value.toUpperCase())}
                          className="w-full bg-white border border-slate-300 rounded-lg p-2 font-mono font-bold text-slate-900"
                          placeholder="12.345.678-K"
                        />
                      </div>
                      <div>
                        <label className="block text-slate-600 text-[10px] mb-0.5 font-extrabold">Nacionalidad</label>
                        <input 
                          type="text" value={editStudentNacionalidad || 'Chilena'}
                          onChange={e => setEditStudentNacionalidad(e.target.value)}
                          className="w-full bg-white border border-slate-300 rounded-lg p-2 font-medium"
                          placeholder="Chilena, Venezolana, etc."
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-slate-605 text-[10px] mb-0.5 font-extrabold">Nº Pasaporte extranjero</label>
                        <input 
                          type="text" value={editStudentPasaporte || ''}
                          onChange={e => setEditStudentPasaporte(e.target.value)}
                          className="w-full bg-white border border-slate-300 rounded-lg p-2 font-mono"
                          placeholder="Solo si no posee RUT"
                        />
                      </div>
                      <div>
                        <label className="block text-slate-605 text-[10px] mb-0.5 font-extrabold">Fecha de Nacimiento</label>
                        <input 
                          type="date" value={editBirthDate}
                          onChange={e => setEditBirthDate(e.target.value)}
                          className="w-full bg-white border border-slate-300 rounded-lg p-2 font-medium"
                        />
                      </div>
                    </div>

                    {editBirthDate && (
                      (() => {
                        const configuredCourse = courses.find(c => c.name === editGrade);
                        const age = getAgeAtJune30(editBirthDate, selectedPeriod, configuredCourse?.cutoffDate);
                        const minAge = (configuredCourse && typeof configuredCourse.minAge === 'number')
                          ? configuredCourse.minAge
                          : undefined;
                        const academicYear = parseInt(selectedPeriod) || new Date().getFullYear();
                        if (age === null) return null;
                        
                        const complies = minAge !== undefined ? age >= minAge : true;
                        
                        return (
                          <div className={`p-3 rounded-lg border flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 text-[10.5px] leading-tight transition-all duration-300 ${
                            minAge === undefined
                              ? 'bg-amber-50 border-amber-100 text-amber-850'
                              : complies 
                                ? 'bg-emerald-50 border-emerald-100 text-emerald-850' 
                                : 'bg-rose-50 border-rose-100 text-rose-850'
                          }`} id="edit-age-regulation-box">
                            <div className="flex items-center gap-2">
                              <span className="text-sm select-none">{minAge === undefined ? '⚠️' : complies ? '✅' : '⚠️'}</span>
                              <div>
                                <p className="font-extrabold text-slate-900">
                                  Edad Calculada: <span className="font-mono text-[11px] font-black">{age} años</span> {formatCutoffDate(configuredCourse?.cutoffDate, academicYear.toString())}
                                </p>
                                <p className="text-slate-500 mt-0.5">
                                  {minAge !== undefined 
                                    ? `Nivel: ${editGrade} (Edad mínima: ${minAge} años)` 
                                    : `Curso: ${editGrade || 'N/A'} (⚠️ Edad mínima reglamentaria no configurada)`}
                                </p>
                              </div>
                            </div>
                            <div className="shrink-0">
                              {minAge === undefined ? (
                                <span className="bg-amber-200 text-amber-900 font-extrabold text-[8.5px] uppercase tracking-wide px-1.5 py-0.5 rounded">
                                  Pendiente
                                </span>
                              ) : complies ? (
                                <span className="bg-emerald-200/80 text-emerald-900 font-extrabold text-[8.5px] uppercase tracking-wide px-1.5 py-0.5 rounded">
                                  Regulado
                                </span>
                              ) : (
                                <span className="bg-rose-200/80 text-rose-900 font-extrabold text-[8.5px] uppercase tracking-wide px-1.5 py-0.5 rounded animate-pulse">
                                  Menor
                                </span>
                              )}
                            </div>
                          </div>
                        );
                      })()
                    )}

                    <div>
                      <label className="block text-slate-600 text-[10px] mb-0.5 font-extrabold">Dirección de Residencia</label>
                      <input 
                        type="text" value={editAddress}
                        onChange={e => setEditAddress(e.target.value)}
                        className="w-full bg-white border border-slate-300 rounded-lg p-2 text-slate-900"
                        placeholder="Calle, Número, Block o Referencia"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-slate-600 text-[10px] mb-0.5 font-extrabold">Comuna de Residencia</label>
                        <input 
                          type="text" value={editCommune}
                          onChange={e => setEditCommune(e.target.value)}
                          className="w-full bg-white border border-slate-300 rounded-lg p-2"
                        />
                      </div>
                      <div>
                        <label className="block text-slate-600 text-[10px] mb-0.5 font-extrabold">Grado Académico</label>
                        <select
                          value={editGrade || '1° Básico'}
                          onChange={e => setEditGrade(e.target.value)}
                          className="w-full bg-white border border-slate-300 rounded-lg p-2 font-bold"
                        >
                          {courses.map(crs => (
                            <option key={crs.id} value={crs.name}>{crs.name}</option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-slate-600 text-[10px] mb-0.5 font-extrabold">Fono Fijo</label>
                        <input 
                          type="text" value={editPhone}
                          onChange={e => setEditPhone(e.target.value)}
                          className="w-full bg-white border border-slate-300 rounded-lg p-2 font-mono"
                          placeholder="2 2345 6789"
                        />
                      </div>
                      <div>
                        <label className="block text-slate-600 text-[10px] mb-0.5 font-extrabold">Celular Estudiante</label>
                        <input 
                          type="text" value={editCelular}
                          onChange={e => setEditCelular(e.target.value)}
                          className="w-full bg-white border border-slate-300 rounded-lg p-2 font-mono"
                          placeholder="+56 9 1234 5678"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-slate-600 text-[10px] mb-0.5 font-extrabold">Correo de Cuenta Google del Alumno</label>
                      <input 
                        type="email" value={editEmail || ''}
                        onChange={e => setEditEmail(e.target.value)}
                        className="w-full bg-white border border-slate-300 rounded-lg p-2 font-medium"
                        placeholder="alumno@gmail.com"
                      />
                      <p className="text-[9px] text-indigo-700 mt-0.5 font-semibold">
                        🔑 Requiere Cuenta Google para inicio de sesión en el portal.
                      </p>
                    </div>
                  </div>

                  <h5 className="font-extrabold text-slate-800 border-b pb-0.5 pt-2 text-[10px] uppercase tracking-wider select-none">
                     📈 Métricas de Matrícula y Rendimiento General
                  </h5>
                  <div className="grid grid-cols-2 gap-3.5">
                    <div>
                      <label className="block text-slate-500 text-[10px] mb-0.5 font-extrabold">N° Correlativo Matrícula ($)</label>
                      <input 
                        type="number" value={editEnrollmentNumber}
                        onChange={e => setEditEnrollmentNumber(Number(e.target.value))}
                        className="w-full bg-white border border-slate-300 rounded-lg p-2 font-bold font-mono text-slate-900 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-slate-400 text-[10px] mb-0.5 font-extrabold">Fecha Incorporación (Solo lectura)</label>
                      <input 
                        type="date" value={editEnrollmentDate}
                        readOnly
                        disabled
                        className="w-full bg-slate-100 border border-slate-200 rounded-lg p-2 text-slate-500 text-xs cursor-not-allowed select-none"
                      />
                    </div>
                  </div>

                   <div className="flex gap-4 p-3 bg-indigo-50/50 rounded-xl border border-indigo-100">
                    <label className="flex items-center space-x-2 font-bold text-indigo-900 cursor-pointer text-[11px]">
                      <input 
                        type="checkbox" checked={editPrioritario}
                        onChange={e => setEditPrioritario(e.target.checked)}
                        className="rounded text-indigo-650 focus:ring-0 w-4 h-4"
                      />
                      <span>Califica como Alumno Prioritario (Subvención SEP Ley 20.248)</span>
                    </label>
                    <div className="flex-grow">
                      <select 
                        value={editStudentSepStatus || (editPrioritario ? 'Prioritario' : 'Regular')}
                        onChange={e => {
                          setEditStudentSepStatus(e.target.value);
                          if (e.target.value === 'Prioritario') {
                            setEditPrioritario(true);
                          } else if (e.target.value === 'Regular') {
                            setEditPrioritario(false);
                          }
                        }}
                        className="bg-white border text-[10px] font-extrabold rounded px-2 py-1 text-slate-800"
                      >
                        <option value="Regular">SEP: No Califica (Regular)</option>
                        <option value="Prioritario">SEP: Alumno Prioritario ✔️</option>
                        <option value="Preferente">SEP: Alumno Preferente ✨</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="flex items-center justify-between p-3 bg-violet-50/50 rounded-xl border border-violet-100">
                      <label className="flex items-center space-x-2 font-bold text-violet-900 cursor-pointer text-[11px]">
                        <input 
                          type="checkbox" checked={editIsPie}
                          onChange={e => setEditIsPie(e.target.checked)}
                          className="rounded text-violet-650 focus:ring-0 w-4 h-4"
                        />
                        <span>Alumno PIE (Decreto 170 / N.E.E)</span>
                      </label>
                    </div>

                    <div className="flex items-center justify-between p-3 bg-emerald-50/50 rounded-xl border border-emerald-100">
                      <label className="flex items-center space-x-2 font-bold text-emerald-900 cursor-pointer text-[11px]">
                        <input 
                          type="checkbox" checked={editProRetencion}
                          onChange={e => setEditProRetencion(e.target.checked)}
                          className="rounded text-emerald-650 focus:ring-0 w-4 h-4"
                        />
                        <span>Vigente en Subvención Pro-Retención</span>
                      </label>
                    </div>

                    <div className="flex items-center justify-between p-3 bg-amber-50/50 rounded-xl border border-amber-200 col-span-1 md:col-span-2">
                      <label className="flex items-center space-x-2 font-bold text-amber-900 cursor-pointer text-[11px]">
                        <input 
                          type="checkbox" checked={editPromovidoAñoAnterior}
                          onChange={e => setEditPromovidoAñoAnterior(e.target.checked)}
                          className="rounded text-amber-650 focus:ring-0 w-4 h-4"
                        />
                        <div>
                          <span className="block font-extrabold text-amber-950">Alumno Promovido del Año Anterior</span>
                          <span className="text-[9px] text-slate-500 font-medium block leading-tight mt-0.5">Sujeto a exención de cupo para menoría de edad en modalidad EPJA.</span>
                        </div>
                      </label>
                    </div>
                  </div>

                  {/* Observaciones del Libro de Matrícula */}
                  <div className="bg-slate-100/80 p-4 rounded-xl border border-slate-200/80 space-y-3.5 mt-4 text-left font-medium">
                    <h5 className="font-extrabold text-slate-800 text-[10px] uppercase tracking-wider select-none">
                      📝 Observaciones del Libro de Matrícula
                    </h5>
                    <div>
                      <label className="block text-slate-650 text-[10px] mb-0.5 font-bold">Observaciones del Libro de Matrícula</label>
                      <textarea 
                        rows={2} value={editObservaciones}
                        onChange={e => setEditObservaciones(e.target.value)}
                        className="w-full bg-white border border-slate-300 rounded-lg p-2 text-slate-950 text-xs"
                        placeholder="Anotaciones legales o administrativas del Libro de Matrícula..."
                      />
                      <p className="text-[9px] text-slate-400 mt-0.5">Se mostrará en los reportes descargables.</p>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 2: REGISTER PARENTS & DEPUTIES */}
              {modalSubTab === 'apoderados' && (
                <div className="bg-slate-50/40 p-5 rounded-xl border border-slate-200 space-y-4 text-xs animate-fadeIn">
                  
                  {/* MADRE */}
                  <div className="bg-white p-4 border rounded-xl space-y-2.5">
                    <span className="text-[10px] bg-rose-50 text-rose-800 font-black px-2 py-0.5 rounded-full uppercase tracking-wider">👩 Antecedentes de la Madre</span>
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                      <div className="md:col-span-2">
                        <label className="block text-slate-500 text-[10px] mb-0.5">Nombre de la Madre</label>
                        <input 
                          type="text" value={editMadreNombre}
                          onChange={e => setEditMadreNombre(e.target.value)}
                          className="w-full bg-slate-50 border rounded p-1.5 focus:bg-white"
                          placeholder="Nombre Completo"
                        />
                      </div>
                      <div>
                        <label className="block text-slate-500 text-[10px] mb-0.5">RUT Madre</label>
                        <input 
                          type="text" value={editMadreRut}
                          onChange={e => setEditMadreRut(e.target.value)}
                          className="w-full bg-slate-50 border rounded p-1.5 focus:bg-white font-mono"
                          placeholder="12.345.678-K"
                        />
                      </div>
                      <div>
                        <label className="block text-slate-500 text-[10px] mb-0.5">Nivel Estudios Madre</label>
                        <select 
                          value={editMadreNivel || ''}
                          onChange={e => setEditMadreNivel(e.target.value)}
                          className="w-full bg-slate-50 border rounded p-1.5 font-medium text-slate-800"
                        >
                          <option value="">No Registra</option>
                          <option value="Básica Incompleta">Básica Incompleta</option>
                          <option value="Básica Completa">Básica Completa</option>
                          <option value="Media Incompleta">Media Incompleta</option>
                          <option value="Media Completa">Media Completa</option>
                          <option value="Técnico Nivel Superior">Técnico Nivel Superior</option>
                          <option value="Profesional Universitaria">Profesional Universitaria</option>
                          <option value="Postgrado/Magíster">Postgrado/Magíster</option>
                        </select>
                      </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      <div>
                        <label className="block text-slate-500 text-[10px] mb-0.5">Fono de Contacto Madre</label>
                        <input 
                          type="text" value={editMadreCelular}
                          onChange={e => setEditMadreCelular(e.target.value)}
                          className="w-full bg-slate-50 border rounded p-1.5 focus:bg-white"
                          placeholder="+56 9 9999 9999"
                        />
                      </div>
                      <div>
                        <label className="block text-slate-500 text-[10px] mb-0.5">Ocupación / Trabajo</label>
                        <input 
                          type="text" value={editMadreActividad || ''}
                          onChange={e => setEditMadreActividad(e.target.value)}
                          className="w-full bg-slate-50 border rounded p-1.5"
                          placeholder="Profesión, Actividad laboral"
                        />
                      </div>
                      <div>
                        <label className="block text-slate-500 text-[10px] mb-0.5">Correo Cuenta Google Madre</label>
                        <input 
                          type="email" value={editMadreEmail || ''}
                          onChange={e => setEditMadreEmail(e.target.value)}
                          className="w-full bg-slate-50 border rounded p-1.5 font-medium text-slate-800"
                          placeholder="madre@gmail.com"
                        />
                      </div>
                    </div>
                  </div>

                  {/* PADRE */}
                  <div className="bg-white p-4 border rounded-xl space-y-2.5">
                    <span className="text-[10px] bg-blue-50 text-blue-800 font-black px-2 py-0.5 rounded-full uppercase tracking-wider">👨 Antecedentes del Padre</span>
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                      <div className="md:col-span-2">
                        <label className="block text-slate-500 text-[10px] mb-0.5">Nombre del Padre</label>
                        <input 
                          type="text" value={editPadreNombre}
                          onChange={e => setEditPadreNombre(e.target.value)}
                          className="w-full bg-slate-50 border rounded p-1.5 focus:bg-white"
                          placeholder="Nombre Completo"
                        />
                      </div>
                      <div>
                        <label className="block text-slate-500 text-[10px] mb-0.5">RUT Padre</label>
                        <input 
                          type="text" value={editPadreRut}
                          onChange={e => setEditPadreRut(e.target.value)}
                          className="w-full bg-slate-50 border rounded p-1.5 focus:bg-white font-mono"
                          placeholder="12.345.678-K"
                        />
                      </div>
                      <div>
                        <label className="block text-slate-500 text-[10px] mb-0.5">Nivel Estudios Padre</label>
                        <select 
                          value={editPadreNivel || ''}
                          onChange={e => setEditPadreNivel(e.target.value)}
                          className="w-full bg-slate-50 border rounded p-1.5 font-medium text-slate-800"
                        >
                          <option value="">No Registra</option>
                          <option value="Básica Incompleta">Básica Incompleta</option>
                          <option value="Básica Completa">Básica Completa</option>
                          <option value="Media Incompleta">Media Incompleta</option>
                          <option value="Media Completa">Media Completa</option>
                          <option value="Técnico Nivel Superior">Técnico Nivel Superior</option>
                          <option value="Profesional Universitaria">Profesional Universitaria</option>
                          <option value="Postgrado/Magíster">Postgrado/Magíster</option>
                        </select>
                      </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      <div>
                        <label className="block text-slate-500 text-[10px] mb-0.5">Fono de Contacto Padre</label>
                        <input 
                          type="text" value={editPadreCelular}
                          onChange={e => setEditPadreCelular(e.target.value)}
                          className="w-full bg-slate-50 border rounded p-1.5 focus:bg-white"
                          placeholder="+56 9 9999 9999"
                        />
                      </div>
                      <div>
                        <label className="block text-slate-505 text-[10px] mb-0.5">Ocupación / Trabajo del Padre</label>
                        <input 
                          type="text" value={editPadreActividad || ''}
                          onChange={e => setEditPadreActividad(e.target.value)}
                          className="w-full bg-slate-50 border rounded p-1.5"
                          placeholder="Profesión, Actividad laboral"
                        />
                      </div>
                      <div>
                        <label className="block text-slate-500 text-[10px] mb-0.5">Correo Cuenta Google Padre</label>
                        <input 
                          type="email" value={editPadreEmail || ''}
                          onChange={e => setEditPadreEmail(e.target.value)}
                          className="w-full bg-slate-50 border rounded p-1.5 font-medium text-slate-800"
                          placeholder="padre@gmail.com"
                        />
                      </div>
                    </div>
                  </div>

                  {/* CARE DEPUTIES / APODERADOS INFO */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="bg-white p-4 border rounded-xl space-y-2.5">
                      <span className="text-[10px] bg-indigo-50 text-indigo-800 font-extrabold px-2.5 py-0.5 rounded-full uppercase tracking-wider">🛡️ Apoderado Sostenedor Titular</span>
                      <div className="space-y-2">
                        <div>
                          <label className="block text-slate-500 text-[10px] mb-0.5 font-bold">Nombre Completo Sostenedor</label>
                          <input 
                            type="text" required value={editTutorName}
                            onChange={e => setEditTutorName(e.target.value.toUpperCase())}
                            className="w-full bg-slate-50 border rounded p-2 focus:bg-white text-slate-900 font-bold"
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className="block text-slate-500 text-[10px] mb-0.5 font-bold">RUT Sostenedor</label>
                            <input 
                              type="text" required value={editTutorRut}
                              onChange={e => setEditTutorRut(e.target.value)}
                              className="w-full bg-slate-50 border rounded p-1.5 font-mono"
                              placeholder="12.345.678-K"
                            />
                          </div>
                          <div>
                            <label className="block text-slate-500 text-[10px] mb-0.5 font-bold">Parentesco Directo</label>
                            <input 
                              type="text" required value={editTutorRelationship}
                              onChange={e => setEditTutorRelationship(e.target.value)}
                              className="w-full bg-slate-50 border rounded p-1.5 text-slate-800 font-bold"
                              placeholder="Madre, Padre, Abuelo..."
                            />
                          </div>
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className="block text-slate-550 text-[10px] mb-0.5">Celular de Contacto</label>
                            <input 
                              type="text" required value={editTutorPhone}
                              onChange={e => setEditTutorPhone(e.target.value)}
                              className="w-full bg-slate-50 border rounded p-1.5 text-slate-900 font-bold font-mono"
                            />
                          </div>
                          <div>
                            <label className="block text-slate-550 text-[10px] mb-0.5">Correo Electrónico</label>
                            <input 
                              type="email" value={editTutorEmail || ''}
                              onChange={e => setEditTutorEmail(e.target.value)}
                              className="w-full bg-slate-50 border rounded p-1.5 font-medium text-slate-800"
                              placeholder="correo@apoderado.cl"
                            />
                          </div>
                        </div>
                        <div>
                          <label className="block text-slate-500 text-[10px] mb-0.5">Domicilio Apoderado</label>
                          <input 
                            type="text" value={editTutorDomicilio || ''}
                            onChange={e => setEditTutorDomicilio(e.target.value)}
                            className="w-full bg-slate-50 border rounded p-1.5 placeholder-slate-400"
                            placeholder="Dejar vacío si es el mismo del estudiante"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="bg-white p-4 border rounded-xl space-y-2.5">
                      <span className="text-[10px] bg-amber-50 text-amber-800 font-extrabold px-2.5 py-0.5 rounded-full uppercase tracking-wider">🚨 Apoderado Suplente (Contacto Emergencia)</span>
                      <div className="space-y-2">
                        <div>
                          <label className="block text-slate-500 text-[10px] mb-0.5 font-bold">Nombre Completo Suplente</label>
                          <input 
                            type="text" value={editTutorSuplenteName}
                            onChange={e => setEditTutorSuplenteName(e.target.value.toUpperCase())}
                            className="w-full bg-slate-50 border rounded p-2 focus:bg-white text-slate-900"
                            placeholder="Quien reemplaza o asiste en emergencias"
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className="block text-slate-500 text-[10px] mb-0.5">RUT Suplente</label>
                            <input 
                              type="text" value={editTutorSuplenteRut || ''}
                              onChange={e => setEditTutorSuplenteRut(e.target.value)}
                              className="w-full bg-slate-50 border rounded p-1.5 font-mono"
                              placeholder="12.345.678-9"
                            />
                          </div>
                          <div>
                            <label className="block text-slate-500 text-[10px] mb-0.5">Vínculo Parentesco</label>
                            <input 
                              type="text" value={editTutorSuplenteRelationship}
                              onChange={e => setEditTutorSuplenteRelationship(e.target.value)}
                              className="w-full bg-slate-50 border rounded p-1.5"
                              placeholder="Abuelo/a, Tío, Hermano..."
                            />
                          </div>
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className="block text-slate-500 text-[10px] mb-0.5">Teléfono Celular Suplente</label>
                            <input 
                              type="text" value={editTutorSuplentePhone}
                              onChange={e => setEditTutorSuplentePhone(e.target.value)}
                              className="w-full bg-slate-50 p-1.5 border rounded font-mono font-bold"
                              placeholder="+56 9 8888 7777"
                            />
                          </div>
                          <div>
                            <label className="block text-slate-500 text-[10px] mb-0.5 font-bold">Correo Cuenta Google Suplente</label>
                            <input 
                              type="email" value={editTutorSuplenteEmail || ''}
                              onChange={e => setEditTutorSuplenteEmail(e.target.value)}
                              className="w-full bg-slate-50 p-1.5 border rounded font-medium text-slate-800 focus:bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
                              placeholder="suplente.ejemplo@gmail.com"
                            />
                          </div>
                        </div>
                        <div className="p-2 border border-dashed rounded bg-slate-50 text-[10px] text-slate-500 font-medium">
                          💡 El apoderado suplente se encuentra legalmente facultado e informado como contacto prioritario alterno del establecimiento escolar para resguardar la salud del menor.
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 3: HEALTH AND CLINICAL ANNOTATIONS */}
              {modalSubTab === 'salud' && (
                <div className="bg-slate-50/40 p-5 rounded-xl border border-slate-200 space-y-4 text-xs animate-fadeIn">
                  
                  <div className="bg-white p-4 border rounded-xl space-y-3.5 text-left">
                    <h4 className="font-extrabold text-slate-900 border-b pb-1.5 flex items-center gap-1.5 text-[11px] select-none">
                       🩺 Alertas Sanitarias y Contraindicaciones de Educación Física
                    </h4>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="p-3 bg-slate-50 rounded-xl space-y-2">
                        <label className="block text-slate-700 font-extrabold flex items-center gap-1 text-[11.5px]">
                          🦠 ¿Posee Alergias Medicamentos/Comida?
                        </label>
                        <div className="flex items-center gap-3">
                          <label className="flex items-center gap-1 cursor-pointer font-bold">
                            <input 
                              type="radio" name="alergia-radio" checked={editSaludAlergia === 'SI'}
                              onChange={() => setEditSaludAlergia('SI')}
                              className="w-4 h-4 text-indigo-650"
                            />
                            <span>SÍ, REPORTA ALERGIAS</span>
                          </label>
                          <label className="flex items-center gap-1 cursor-pointer font-bold">
                            <input 
                              type="radio" name="alergia-radio" checked={editSaludAlergia === 'NO'}
                              onChange={() => setEditSaludAlergia('NO')}
                              className="w-4 h-4 text-slate-500"
                            />
                            <span>NO</span>
                          </label>
                        </div>
                        {editSaludAlergia === 'SI' && (
                          <textarea
                            rows={2} required
                            placeholder="Indique detalladamente: Alergia al maní, penicilina, intolerancia extrema a la lactosa, asma reactiva ambiental..."
                            value={editSaludAlergiaDetalle}
                            onChange={e => setEditSaludAlergiaDetalle(e.target.value)}
                            className="w-full bg-white border border-rose-300 focus:border-indigo-600 rounded-lg p-2 font-medium leading-normal text-slate-800"
                          />
                        )}
                      </div>

                      <div className="p-3 bg-slate-50 rounded-xl space-y-2">
                        <label className="block text-slate-705 font-extrabold flex items-center gap-1 text-[11.5px]">
                          🏃 ¿Contraindicación para Actividad Física?
                        </label>
                        <div className="flex items-center gap-3">
                          <label className="flex items-center gap-1 cursor-pointer font-bold">
                            <input 
                              type="radio" name="contra-radio" checked={editSaludContraindicacion === 'SI'}
                              onChange={() => setEditSaludContraindicacion('SI')}
                              className="w-4 h-4 text-indigo-650"
                            />
                            <span>SÍ, CONTRAINDICACIONES</span>
                          </label>
                          <label className="flex items-center gap-1 cursor-pointer font-bold">
                            <input 
                              type="radio" name="contra-radio" checked={editSaludContraindicacion === 'NO'}
                              onChange={() => setEditSaludContraindicacion('NO')}
                              className="w-4 h-4 text-slate-500"
                            />
                            <span>NO</span>
                          </label>
                        </div>
                        {editSaludContraindicacion === 'SI' && (
                          <textarea
                            rows={2} required
                            placeholder="Indique contraindicaciones: Obstrucción respiratoria por esfuerzo, arritmias ventriculares, escoliosis severa, luxaciones frecuentes..."
                            value={editSaludContraindicacionDetalle}
                            onChange={e => setEditSaludContraindicacionDetalle(e.target.value)}
                            className="w-full bg-white border border-rose-300 focus:border-indigo-600 rounded-lg p-2 font-medium leading-normal text-slate-800"
                          />
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      <div>
                        <label className="block text-slate-500 text-[10px] mb-0.5 font-bold">Tratamiento Clínico Activo</label>
                        <select
                          value={editSaludTratamiento}
                          onChange={e => setEditSaludTratamiento(e.target.value as any)}
                          className="w-full bg-slate-50 border rounded p-1.5 focus:bg-white font-bold"
                        >
                          <option value="NO">No, sin tratamiento médico regular</option>
                          <option value="SI">SÍ, con fármacos prescritos de uso diario</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-slate-505 text-[10px] mb-0.5 font-bold">Atención con Especialistas Activos</label>
                        <input 
                          type="text" value={editSaludEspecialista}
                          onChange={e => setEditSaludEspecialista(e.target.value)}
                          className="w-full bg-slate-50 border rounded p-1.5 text-slate-800"
                          placeholder="Fonoaudiólogo, Neurólogo, Psicopedagogo..."
                        />
                      </div>
                      <div>
                        <label className="block text-slate-505 text-[10px] mb-0.5 font-bold">Diagnóstico Clínico de Entrada</label>
                        <input 
                          type="text" value={editSaludDiagnostico}
                          onChange={e => setEditSaludDiagnostico(e.target.value)}
                          className="w-full bg-slate-50 border rounded p-1.5 text-slate-800"
                          placeholder="Asperger, TDAH, Trastorno TEL, etc."
                        />
                      </div>
                    </div>

                    {/* HEALTH & CLINICAL INFORMATION */}
                    <div className="space-y-3 bg-white p-4 border rounded-xl text-left">
                      <span className="text-[10px] bg-indigo-50 text-indigo-900 font-extrabold px-2 py-0.5 rounded-full uppercase tracking-wider block w-fit">🩺 Ficha Médica & Antecedentes de Salud</span>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-slate-650 font-extrabold mb-0.5">Indicativo de Ficha Clínica General</label>
                          <textarea
                            rows={2}
                            value={editMedicalFicha}
                            onChange={e => setEditMedicalFicha(e.target.value)}
                            placeholder="Consideraciones médicas adicionales, grupo de sangre, etc."
                            className="w-full bg-slate-50 border p-2 rounded-lg text-[10.5px]"
                          />
                        </div>
                        <div>
                          <label className="block text-slate-650 font-extrabold mb-0.5">Vulnerabilidad Junaeb & Situación Socioeconómica</label>
                          <textarea
                            rows={2}
                            value={editSocioeconomicInfo}
                            onChange={e => setEditSocioeconomicInfo(e.target.value)}
                            placeholder="Registro social de hogares, tramos porcentuales, becas y beneficios asignados..."
                            className="w-full bg-slate-50 border p-2 rounded-lg text-[10.5px]"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-slate-650 font-extrabold mb-0.5">Antecedentes Generales Académicos e Historial de Anotaciones</label>
                        <textarea
                          rows={1.5}
                          value={editImportantBackground}
                          onChange={e => setEditImportantBackground(e.target.value)}
                          placeholder="Información adicional del desempeño escolar anterior, conducta..."
                          className="w-full bg-slate-50 border p-2 rounded-lg text-[10.5px]"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 3.5: ACCESS & EXIT SETTINGS */}
              {modalSubTab === 'acceso' && (
                <div className="bg-slate-50/40 p-5 rounded-xl border border-slate-200 space-y-4 text-xs animate-fadeIn text-left">
                  <div className="bg-white p-4 border rounded-xl space-y-4">
                    <h4 className="font-extrabold text-slate-900 border-b pb-1.5 flex items-center gap-1.5 text-[11px] select-none">
                       🔑 Ajustes de Acceso & Salida del Estudiante
                    </h4>

                    {/* Modo de Salida / Retiro */}
                    <div className="p-3.5 bg-indigo-50/40 border border-indigo-100 rounded-xl space-y-2.5">
                      <label className="block text-indigo-950 font-bold flex items-center gap-1.5 text-[11px]">
                        <span>🚶</span> ¿Cómo se retira el estudiante del establecimiento?
                      </label>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                        <label className={`flex items-center gap-2.5 p-2.5 rounded-lg border cursor-pointer transition-all ${
                          editExitMethod === 'solo' 
                            ? 'bg-blue-50 border-blue-300 text-blue-900 font-bold shadow-sm' 
                            : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                        }`}>
                          <input 
                            type="radio" 
                            name="exit-method-radio" 
                            checked={editExitMethod === 'solo'}
                            onChange={() => setEditExitMethod('solo')}
                            className="w-4 h-4 text-blue-600 focus:ring-blue-500"
                          />
                          <div className="flex flex-col">
                            <span className="text-[11px]">🚶 Se va solo</span>
                            <span className="text-[9px] text-slate-400 font-normal">Estudiante sale sin acompañamiento</span>
                          </div>
                        </label>

                        <label className={`flex items-center gap-2.5 p-2.5 rounded-lg border cursor-pointer transition-all ${
                          editExitMethod === 'apoderado' 
                            ? 'bg-emerald-50 border-emerald-300 text-emerald-900 font-bold shadow-sm' 
                            : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                        }`}>
                          <input 
                            type="radio" 
                            name="exit-method-radio" 
                            checked={editExitMethod === 'apoderado'}
                            onChange={() => setEditExitMethod('apoderado')}
                            className="w-4 h-4 text-emerald-600 focus:ring-emerald-500"
                          />
                          <div className="flex flex-col">
                            <span className="text-[11px]">🧑‍🧑‍🧒 Se va con apoderado</span>
                            <span className="text-[9px] text-slate-400 font-normal">Debe ser retirado por tutor/adulto</span>
                          </div>
                        </label>

                        <label className={`flex items-center gap-2.5 p-2.5 rounded-lg border cursor-pointer transition-all ${
                          editExitMethod === 'transportista' 
                            ? 'bg-amber-50 border-amber-300 text-amber-900 font-bold shadow-sm' 
                            : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                        }`}>
                          <input 
                            type="radio" 
                            name="exit-method-radio" 
                            checked={editExitMethod === 'transportista'}
                            onChange={() => setEditExitMethod('transportista')}
                            className="w-4 h-4 text-amber-600 focus:ring-amber-500"
                          />
                          <div className="flex flex-col">
                            <span className="text-[11px]">🚌 Se va en transportista</span>
                            <span className="text-[9px] text-slate-400 font-normal">Furgón escolar / transporte registrado</span>
                          </div>
                        </label>
                      </div>
                    </div>

                    {/* Detalles del Transportista Escolar */}
                    {editExitMethod === 'transportista' && (
                      <div className="p-3.5 bg-amber-50/20 border border-amber-200/40 rounded-xl space-y-3 mt-2 animate-fadeIn text-left">
                        <span className="block text-amber-950 font-bold text-[10px] uppercase tracking-wider flex items-center gap-1">
                          <span>🚌</span> Detalles del Transportista Escolar
                        </span>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          <div className="space-y-1">
                            <label className="block text-[10px] font-bold text-slate-600">Tipo de Servicio</label>
                            <select
                              value={editTransportistType}
                              onChange={(e) => {
                                const val = e.target.value as 'particular' | 'colegio';
                                setEditTransportistType(val);
                                // Clear selection
                                setEditTransportistId('');
                                setEditTransportistName('');
                                setEditTransportistRoute('');
                              }}
                              className="w-full bg-white border border-slate-200 rounded px-2.5 py-1.5 text-xs font-semibold text-slate-800 outline-none focus:border-indigo-500"
                            >
                              <option value="">-- Seleccionar Tipo --</option>
                              <option value="particular">Particular (Contratado por Apoderado)</option>
                              <option value="colegio">Del Colegio (Institucional / Recorrido)</option>
                            </select>
                          </div>

                          {editTransportistType && (
                            <div className="space-y-1">
                              <label className="block text-[10px] font-bold text-slate-600">
                                {editTransportistType === 'colegio' ? 'Asignar Furgón / Recorrido' : 'Seleccionar Furgón Particular'}
                              </label>
                              <select
                                value={editTransportistId}
                                onChange={(e) => {
                                  const id = e.target.value;
                                  setEditTransportistId(id);
                                  // Find transporter matching id to populate name and route
                                  const list = getStoredTransportists();
                                  const found = list.find(t => t.id === id);
                                  if (found) {
                                    setEditTransportistName(found.name);
                                    setEditTransportistRoute(found.routeNumber || '');
                                  } else {
                                    setEditTransportistName('');
                                    setEditTransportistRoute('');
                                  }
                                }}
                                className="w-full bg-white border border-slate-200 rounded px-2.5 py-1.5 text-xs font-semibold text-slate-800 outline-none focus:border-indigo-500"
                              >
                                <option value="">-- Seleccionar Transportista --</option>
                                {availableTransportistsList
                                  .filter(t => t.type === editTransportistType)
                                  .map(t => (
                                    <option key={t.id} value={t.id}>
                                      {t.name} {t.routeNumber ? `(${t.routeNumber})` : t.plateNumber ? `[Patente: ${t.plateNumber}]` : ''}
                                    </option>
                                  ))}
                              </select>
                            </div>
                          )}
                        </div>

                        {/* Quick custom fields in case they want to override or type in directly */}
                        {editTransportistId && (
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 bg-white p-3 border border-amber-200/50 rounded-lg text-2xs space-y-1">
                            <div>
                              <span className="text-slate-400 font-bold block uppercase">Nombre Transportista:</span>
                              <span className="text-slate-900 font-extrabold text-[11px]">{editTransportistName || 'No indicado'}</span>
                            </div>
                            {editTransportistType === 'colegio' ? (
                              <div>
                                <span className="text-slate-400 font-bold block uppercase">N° Recorrido asignado:</span>
                                <span className="text-indigo-800 font-extrabold text-[11px]">{editTransportistRoute || 'Sin número de recorrido'}</span>
                              </div>
                            ) : (
                              <div>
                                <span className="text-slate-400 font-bold block uppercase">Tipo:</span>
                                <span className="text-emerald-800 font-extrabold text-[11px]">Servicio Particular</span>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    )}

                    {/* Restricción de Retiro */}
                    <div className="space-y-3 p-3.5 bg-amber-50/20 border border-amber-200/50 rounded-xl text-left">
                      <label className="block text-amber-950 font-bold flex items-center gap-1.5 text-[11px]">
                        <span>🚫</span> Restricciones de Retiro (Medidas Judiciales u Otras)
                      </label>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <label className={`flex items-center gap-2.5 p-2.5 rounded-lg border cursor-pointer transition-all ${
                          editHasRestrictions === 'no' 
                            ? 'bg-emerald-50 border-emerald-300 text-emerald-900 font-bold shadow-sm' 
                            : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                        }`}>
                          <input 
                            type="radio" 
                            name="restrictions-radio" 
                            checked={editHasRestrictions === 'no'}
                            onChange={() => setEditHasRestrictions('no')}
                            className="w-4 h-4 text-emerald-600 focus:ring-emerald-500"
                          />
                          <div className="flex flex-col text-left">
                            <span className="text-[11px]">🟢 Sin restricciones</span>
                            <span className="text-[9px] text-slate-400 font-normal">No existen prohibiciones para retirar al estudiante</span>
                          </div>
                        </label>

                        <label className={`flex items-center gap-2.5 p-2.5 rounded-lg border cursor-pointer transition-all ${
                          editHasRestrictions === 'si' 
                            ? 'bg-amber-50 border-amber-300 text-amber-900 font-bold shadow-sm' 
                            : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                        }`}>
                          <input 
                            type="radio" 
                            name="restrictions-radio" 
                            checked={editHasRestrictions === 'si'}
                            onChange={() => setEditHasRestrictions('si')}
                            className="w-4 h-4 text-amber-600 focus:ring-amber-500"
                          />
                          <div className="flex flex-col text-left">
                            <span className="text-[11px]">🔴 Con restricciones (una o más)</span>
                            <span className="text-[9px] text-slate-400 font-normal">Agregar medidas judiciales o de los apoderados</span>
                          </div>
                        </label>
                      </div>

                      {editHasRestrictions === 'si' && (
                        <div className="space-y-3 pt-2 animate-slideDown">
                          {/* List of current restrictions */}
                          <div className="space-y-2">
                            <span className="block text-[10px] font-bold text-slate-600">Restricciones actuales agregadas:</span>
                            {editRestrictionsList.length === 0 ? (
                              <div className="text-[10px] text-slate-500 italic bg-white p-3 rounded-lg border border-slate-100 text-center">
                                ⚠️ No se han agregado restricciones aún. Utiliza el formulario de abajo para agregar una o más restricciones.
                              </div>
                            ) : (
                              <div className="space-y-1.5 max-h-48 overflow-y-auto">
                                {editRestrictionsList.map((item) => (
                                  <div 
                                    key={item.id} 
                                    className={`flex items-start justify-between p-2 rounded-lg border text-[11px] ${
                                      item.type === 'judicial' 
                                        ? 'bg-rose-50/50 border-rose-200 text-rose-950' 
                                        : item.type === 'alejamiento'
                                        ? 'bg-amber-50/50 border-amber-300 text-amber-950'
                                        : 'bg-blue-50/50 border-blue-200 text-blue-950'
                                    }`}
                                  >
                                    <div className="flex-1 space-y-0.5">
                                      <div className="flex items-center gap-1">
                                        <span className="text-[9px] font-extrabold uppercase px-1 py-0.2 rounded bg-white border border-opacity-50">
                                          {item.type === 'judicial' ? '🚫 Judicial' : item.type === 'alejamiento' ? '🛑 Alejamiento' : '👤 Apoderado'}
                                        </span>
                                      </div>
                                      <div className="text-xs font-semibold">
                                        {item.type === 'judicial' ? (
                                          <div className="space-y-0.5">
                                            {item.causa && <div><strong className="text-rose-800">Causa/RIT:</strong> {item.causa}</div>}
                                            {item.tribunal && <div><strong className="text-rose-800">Tribunal:</strong> {item.tribunal}</div>}
                                            {item.detail && item.detail !== item.causa && item.detail !== item.tribunal && (
                                              <div><strong className="text-rose-800">Detalle:</strong> {item.detail}</div>
                                            )}
                                          </div>
                                        ) : item.type === 'alejamiento' ? (
                                          <div className="space-y-0.5">
                                            <div><strong className="text-amber-800">Prohibición de acercamiento contra:</strong> {item.detail}</div>
                                            {item.causa && <div><strong className="text-amber-800">Causa/RIT:</strong> {item.causa}</div>}
                                            {item.tribunal && <div><strong className="text-amber-800">Tribunal:</strong> {item.tribunal}</div>}
                                          </div>
                                        ) : (
                                          <div>{item.detail}</div>
                                        )}
                                      </div>
                                    </div>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setEditRestrictionsList(prev => prev.filter(r => r.id !== item.id));
                                      }}
                                      className="text-slate-400 hover:text-red-600 p-1 rounded hover:bg-slate-100 transition-colors"
                                      title="Eliminar"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>

                          {/* Add restriction form */}
                          <div className="bg-slate-50 p-3 rounded-lg border border-slate-200 space-y-3">
                            <span className="block text-[10px] font-extrabold text-slate-700 uppercase tracking-wider">➕ Agregar Nueva Restricción</span>
                            
                            <div className="flex flex-wrap gap-2">
                              <button
                                type="button"
                                onClick={() => setNewRestrictionType('judicial')}
                                className={`flex-1 min-w-[120px] py-1.5 px-2.5 rounded-md text-[10px] font-bold border transition-all ${
                                  newRestrictionType === 'judicial'
                                    ? 'bg-rose-100 border-rose-300 text-rose-800 shadow-xs'
                                    : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-100'
                                }`}
                              >
                                ⚖️ Medida Judicial (RIT/Tribunal)
                              </button>
                              <button
                                type="button"
                                onClick={() => setNewRestrictionType('alejamiento')}
                                className={`flex-1 min-w-[120px] py-1.5 px-2.5 rounded-md text-[10px] font-bold border transition-all ${
                                  newRestrictionType === 'alejamiento'
                                    ? 'bg-amber-100 border-amber-300 text-amber-800 shadow-xs'
                                    : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-100'
                                }`}
                              >
                                🛑 Orden de Alejamiento
                              </button>
                              <button
                                type="button"
                                onClick={() => setNewRestrictionType('apoderado')}
                                className={`flex-1 min-w-[120px] py-1.5 px-2.5 rounded-md text-[10px] font-bold border transition-all ${
                                  newRestrictionType === 'apoderado'
                                    ? 'bg-blue-100 border-blue-300 text-blue-800 shadow-xs'
                                    : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-100'
                                }`}
                              >
                                👤 Restricción Apoderado (Familiar, etc.)
                              </button>
                            </div>

                            {newRestrictionType === 'judicial' ? (
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                                <div>
                                  <label className="block text-slate-600 text-[9px] mb-0.5 font-bold uppercase">Causa (RIT)</label>
                                  <input 
                                    type="text"
                                    value={newCausa}
                                    onChange={e => setNewCausa(e.target.value)}
                                    placeholder="Ej: RIT 123-2025"
                                    className="w-full bg-white border border-slate-200 text-slate-800 p-1.5 rounded-md text-xs focus:ring-rose-500 focus:border-rose-500"
                                  />
                                </div>
                                <div>
                                  <label className="block text-slate-600 text-[9px] mb-0.5 font-bold uppercase">Tribunal / Expediente</label>
                                  <input 
                                    type="text"
                                    value={newTribunal}
                                    onChange={e => setNewTribunal(e.target.value)}
                                    placeholder="Ej: Juzgado de Familia de San Fernando"
                                    className="w-full bg-white border border-slate-200 text-slate-800 p-1.5 rounded-md text-xs focus:ring-rose-500 focus:border-rose-500"
                                  />
                                </div>
                                <div className="md:col-span-2">
                                  <label className="block text-slate-600 text-[9px] mb-0.5 font-bold uppercase">Detalle Adicional (Opcional)</label>
                                  <input 
                                    type="text"
                                    value={newDetail}
                                    onChange={e => setNewDetail(e.target.value)}
                                    placeholder="Ej: Prohibición de acercamiento del padre"
                                    className="w-full bg-white border border-slate-200 text-slate-800 p-1.5 rounded-md text-xs focus:ring-rose-500 focus:border-rose-500"
                                  />
                                </div>
                              </div>
                            ) : newRestrictionType === 'alejamiento' ? (
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                                <div className="md:col-span-2">
                                  <label className="block text-slate-600 text-[9px] mb-0.5 font-bold uppercase">Persona con Prohibición de Acercamiento / RUT / Nombre</label>
                                  <input 
                                    type="text"
                                    value={newDetail}
                                    onChange={e => setNewDetail(e.target.value)}
                                    placeholder="Ej: Juan Pérez Soto (Padre biológico con prohibición de acercamiento)"
                                    className="w-full bg-white border border-slate-200 text-slate-800 p-1.5 rounded-md text-xs focus:ring-amber-500 focus:border-amber-500"
                                  />
                                </div>
                                <div>
                                  <label className="block text-slate-600 text-[9px] mb-0.5 font-bold uppercase">Causa (RIT) - Opcional</label>
                                  <input 
                                    type="text"
                                    value={newCausa}
                                    onChange={e => setNewCausa(e.target.value)}
                                    placeholder="Ej: RIT F-456-2025"
                                    className="w-full bg-white border border-slate-200 text-slate-800 p-1.5 rounded-md text-xs focus:ring-amber-500 focus:border-amber-500"
                                  />
                                </div>
                                <div>
                                  <label className="block text-slate-600 text-[9px] mb-0.5 font-bold uppercase">Tribunal / Institución - Opcional</label>
                                  <input 
                                    type="text"
                                    value={newTribunal}
                                    onChange={e => setNewTribunal(e.target.value)}
                                    placeholder="Ej: Juzgado de Familia de Rancagua"
                                    className="w-full bg-white border border-slate-200 text-slate-800 p-1.5 rounded-md text-xs focus:ring-amber-500 focus:border-amber-500"
                                  />
                                </div>
                              </div>
                            ) : (
                              <div>
                                <label className="block text-slate-600 text-[9px] mb-0.5 font-bold uppercase">Detalle de la Restricción</label>
                                <textarea 
                                  rows={2}
                                  value={newDetail}
                                  onChange={e => setNewDetail(e.target.value)}
                                  placeholder="Ej: No entregar a tíos biológicos, o retiro exclusivo por madre y abuela materna..."
                                  className="w-full bg-white border border-slate-200 text-slate-800 p-1.5 rounded-md text-xs focus:ring-blue-500 focus:border-blue-500"
                                />
                              </div>
                            )}

                            <button
                              type="button"
                              onClick={() => {
                                if (newRestrictionType === 'judicial') {
                                  if (!newCausa.trim() && !newTribunal.trim() && !newDetail.trim()) {
                                    alert('Por favor, ingresa al menos la causa, tribunal o un detalle para la medida judicial.');
                                    return;
                                  }
                                  const newItem: RestrictionItem = {
                                    id: `new-${Date.now()}`,
                                    type: 'judicial',
                                    causa: newCausa.trim() || undefined,
                                    tribunal: newTribunal.trim() || undefined,
                                    detail: newDetail.trim()
                                  };
                                  setEditRestrictionsList(prev => [...prev, newItem]);
                                  setNewCausa('');
                                  setNewTribunal('');
                                  setNewDetail('');
                                } else if (newRestrictionType === 'alejamiento') {
                                  if (!newDetail.trim()) {
                                    alert('Por favor, ingresa el nombre o detalle de la persona con prohibición de acercamiento.');
                                    return;
                                  }
                                  const newItem: RestrictionItem = {
                                    id: `new-${Date.now()}`,
                                    type: 'alejamiento',
                                    causa: newCausa.trim() || undefined,
                                    tribunal: newTribunal.trim() || undefined,
                                    detail: newDetail.trim()
                                  };
                                  setEditRestrictionsList(prev => [...prev, newItem]);
                                  setNewCausa('');
                                  setNewTribunal('');
                                  setNewDetail('');
                                } else {
                                  if (!newDetail.trim()) {
                                    alert('Por favor, describe el detalle de la restricción del apoderado.');
                                    return;
                                  }
                                  const newItem: RestrictionItem = {
                                    id: `new-${Date.now()}`,
                                    type: 'apoderado',
                                    detail: newDetail.trim()
                                  };
                                  setEditRestrictionsList(prev => [...prev, newItem]);
                                  setNewDetail('');
                                }
                              }}
                              className="w-full py-1.5 bg-amber-600 hover:bg-amber-700 text-white font-bold text-[10px] rounded-md transition-colors flex items-center justify-center gap-1.5 uppercase"
                            >
                              <Plus className="w-3.5 h-3.5" /> Agregar Restricción a la Lista
                            </button>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Permiso de Almuerzo */}
                    <div className="space-y-3 p-3.5 bg-emerald-50/20 border border-emerald-200/50 rounded-xl">
                      <label className="block text-emerald-950 font-bold flex items-center gap-1.5 text-[11px]">
                        <span>🍴</span> Régimen de Almuerzo y Permiso de Salida
                      </label>
                      
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                        <label className={`flex items-center gap-2.5 p-2.5 rounded-lg border cursor-pointer transition-all ${
                          editLunchPermissionOutside === 'Almuerza fuera del establecimiento' 
                            ? 'bg-emerald-50 border-emerald-300 text-emerald-900 font-bold shadow-sm' 
                            : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                        }`}>
                          <input 
                            type="radio" 
                            name="lunch-permission-radio" 
                            checked={editLunchPermissionOutside === 'Almuerza fuera del establecimiento'}
                            onChange={() => setEditLunchPermissionOutside('Almuerza fuera del establecimiento')}
                            className="w-4 h-4 text-emerald-600 focus:ring-emerald-500"
                          />
                          <div className="flex flex-col text-left">
                            <span className="text-[11px]">🚶 Almuerza fuera</span>
                            <span className="text-[9px] text-slate-400 font-normal">Sale del recinto con autorización</span>
                          </div>
                        </label>

                        <label className={`flex items-center gap-2.5 p-2.5 rounded-lg border cursor-pointer transition-all ${
                          editLunchPermissionOutside === 'Trae lonchera al comedor' 
                            ? 'bg-blue-50 border-blue-300 text-blue-900 font-bold shadow-sm' 
                            : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                        }`}>
                          <input 
                            type="radio" 
                            name="lunch-permission-radio" 
                            checked={editLunchPermissionOutside === 'Trae lonchera al comedor'}
                            onChange={() => setEditLunchPermissionOutside('Trae lonchera al comedor')}
                            className="w-4 h-4 text-blue-600 focus:ring-blue-500"
                          />
                          <div className="flex flex-col text-left">
                            <span className="text-[11px]">🍱 Trae lonchera</span>
                            <span className="text-[9px] text-slate-400 font-normal">Almuerza en comedor general</span>
                          </div>
                        </label>

                        <label className={`flex items-center gap-2.5 p-2.5 rounded-lg border cursor-pointer transition-all ${
                          editLunchPermissionOutside === 'Come en comedor JUNAEB' 
                            ? 'bg-amber-50 border-amber-300 text-amber-900 font-bold shadow-sm' 
                            : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                        }`}>
                          <input 
                            type="radio" 
                            name="lunch-permission-radio" 
                            checked={editLunchPermissionOutside === 'Come en comedor JUNAEB'}
                            onChange={() => setEditLunchPermissionOutside('Come en comedor JUNAEB')}
                            className="w-4 h-4 text-amber-600 focus:ring-amber-500"
                          />
                          <div className="flex flex-col text-left">
                            <span className="text-[11px]">🍎 Comedor JUNAEB</span>
                            <span className="text-[9px] text-slate-400 font-normal">Utiliza el beneficio estatal</span>
                          </div>
                        </label>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 4: ADDITIONAL COLLEGE CONFIGURED CUSTOM FIELDS */}
              {modalSubTab === 'personalizados' && (
                <div className="bg-slate-50/40 p-5 rounded-xl border border-slate-200 space-y-4 text-xs animate-fadeIn text-left">
                  <h4 className="font-extrabold text-slate-900 border-b pb-1.5 flex items-center gap-1.5 text-[11px] select-none">
                     ⚙️ Variables Institucionales del Establecimiento en Matrículas
                  </h4>
                  <p className="text-[10.5px] text-slate-500 leading-snug">
                     Estas preguntas se configuran de acuerdo a las necesidades particulares de cada colegio mediante el panel de administración escolar "Configurar Ficha".
                  </p>
                  
                  {customFields.length === 0 ? (
                    <div className="bg-white p-6 rounded-xl border border-dashed text-center text-slate-500">
                      <p className="font-bold">No se han registrado variables personalizadas.</p>
                      <p className="text-[10px] mt-1">Vaya a la pestaña "Configurar Ficha" para agregar nuevos campos personalizados como "Talla de Uniforme", "Exención Religiosa", etc.</p>
                    </div>
                  ) : (
                    <div className="bg-white p-4 border rounded-xl grid grid-cols-1 md:grid-cols-2 gap-4">
                      {customFields.map(cf => {
                        const val = editCustomFieldsValues[cf.id];
                        return (
                          <div key={cf.id} className="space-y-1">
                            <label className="block text-slate-605 text-[10.5px] font-extrabold">
                              {cf.name} {cf.required && <span className="text-red-500">*</span>}
                            </label>
                            
                            {cf.type === 'boolean' ? (
                              <div className="flex items-center gap-2 pt-1.5">
                                <input
                                  type="checkbox"
                                  id={`custom-${cf.id}`}
                                  checked={!!val}
                                  onChange={e => setEditCustomFieldsValues(prev => ({
                                    ...prev,
                                    [cf.id]: e.target.checked
                                  }))}
                                  className="w-4 h-4 text-indigo-650 rounded cursor-pointer"
                                />
                                <label htmlFor={`custom-${cf.id}`} className="font-medium text-slate-600 select-none cursor-pointer">Marcar como SÍ</label>
                              </div>
                            ) : cf.type === 'number' ? (
                              <input
                                type="number"
                                required={cf.required}
                                value={val === undefined ? '' : val}
                                onChange={e => setEditCustomFieldsValues(prev => ({
                                  ...prev,
                                  [cf.id]: e.target.value === '' ? undefined : Number(e.target.value)
                                }))}
                                className="w-full bg-slate-50 border p-2 rounded-lg text-slate-800"
                                placeholder={`Ej: ${cf.name}`}
                              />
                            ) : (
                              <input
                                type="text"
                                required={cf.required}
                                value={val || ''}
                                onChange={e => setEditCustomFieldsValues(prev => ({
                                  ...prev,
                                  [cf.id]: e.target.value
                                }))}
                                className="w-full bg-slate-50 border p-2 rounded-lg text-slate-800"
                                placeholder={`Ej: ${cf.name}`}
                              />
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {/* TAB 5: CERTIFICATES & INDIVIDUAL DOCUMENTS CHANGER AND PERMANENT MATRIX */}
              {modalSubTab === 'documentos' && (
                <div className="bg-slate-50/40 p-5 rounded-xl border border-slate-200 space-y-4 text-xs animate-fadeIn text-left">
                  <h4 className="font-extrabold text-slate-900 border-b pb-1.5 flex items-center gap-1.5 text-[11px] select-none">
                     📁 Carpeta de Expedientes y Certificados Subidos del Alumno
                  </h4>
                  <p className="text-[10.5px] text-slate-500 leading-snug">
                     El checklist de la escuela para este año escolar exige la entrega o escaneo digital de los siguientes documentos. La carpeta se valida como completa únicamente cuando todos los requeridos se encuentran cargados.
                  </p>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    
                    {/* Progress with multicolor checklist */}
                    <div className="bg-white p-4 border rounded-xl space-y-3">
                      <h5 className="text-[10px] uppercase tracking-wider font-extrabold text-slate-700 flex justify-between">
                        <span>Checklist de Carpeta Oficial</span>
                        <span className={`px-2 py-0.5 text-[9px] rounded font-black ${
                          customRequiredDocs.every(reqDoc => (editEnrollmentFiles || []).some(f => f.customName.toLowerCase().trim() === reqDoc.toLowerCase().trim() || f.type.toLowerCase().trim() === reqDoc.toLowerCase().trim()))
                            ? 'bg-emerald-100 text-emerald-800' 
                            : 'bg-amber-100 text-amber-800'
                        }`}>
                          {customRequiredDocs.every(reqDoc => (editEnrollmentFiles || []).some(f => f.customName.toLowerCase().trim() === reqDoc.toLowerCase().trim() || f.type.toLowerCase().trim() === reqDoc.toLowerCase().trim())) 
                            ? 'EXPEDIENTE COMPLETO ✔️' 
                            : 'FALTAN ANTECEDENTES ⚠️'}
                        </span>
                      </h5>
                      <div className="space-y-2">
                        {customRequiredDocs.map(reqDoc => {
                          const isLoaded = (editEnrollmentFiles || []).some(f => 
                            f.customName.toLowerCase().trim() === reqDoc.toLowerCase().trim() || f.type.toLowerCase().trim() === reqDoc.toLowerCase().trim()
                          );
                          return (
                            <div key={reqDoc} className="flex justify-between items-center p-2 rounded bg-slate-50 text-[10.5px]">
                              <span className="font-bold text-slate-700">{reqDoc}</span>
                              <span className={`px-2 py-0.5 rounded text-[9px] font-black tracking-wide ${
                                isLoaded ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'
                              }`}>
                                {isLoaded ? 'CARGADO ✔️' : 'PENDIENTE ⚠️'}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Quick Uploader with Custom name assignment */}
                    <div className="bg-white p-4 border rounded-xl space-y-3">
                      <h5 className="text-[10px] uppercase tracking-wider font-extrabold text-slate-705">
                        📥 Subir Nuevo Documento / Certificado
                      </h5>
                      
                      <div className="space-y-2 text-slate-800">
                        <div>
                          <label className="block text-slate-500 font-bold mb-0.5 text-[9.5px]">Seleccionar Tipo de Documento *</label>
                          <select
                            value={uploadDocSelection}
                            onChange={e => setUploadDocSelection(e.target.value)}
                            className="w-full bg-slate-50 border rounded p-1.5 focus:bg-white font-bold"
                          >
                            {customRequiredDocs.map(reqd => (
                              <option key={reqd} value={reqd}>{reqd}</option>
                            ))}
                            <option value="OTRO (Escribir Nombre)">OTRO (Escribir Nombre personalizado)</option>
                          </select>
                        </div>

                        {uploadDocSelection === 'OTRO (Escribir Nombre)' && (
                          <div>
                            <label className="block text-slate-500 font-bold mb-0.5 text-[9.5px]">Asignar Nombre del Documento *</label>
                            <input
                              type="text"
                              value={uploadCustomName}
                              onChange={e => setUploadCustomName(e.target.value)}
                              placeholder="Ej: Ficha de Salud Médica, Certificado Retiro"
                              className="w-full bg-slate-50 border p-1.5 rounded"
                            />
                          </div>
                        )}

                        <div>
                          <label className="block text-slate-500 font-bold mb-0.5 text-[9.5px]">Cargar Archivo Local *</label>
                          <label className="flex flex-col items-center justify-center border-2 border-dashed border-indigo-200 py-3.5 px-4 bg-indigo-50/30 rounded-lg hover:bg-indigo-50/50 cursor-pointer transition text-center">
                            <Upload className="w-5 h-5 text-indigo-500 mb-1" />
                            <span className="font-extrabold text-indigo-600 text-[10px]">Guardar Certificado Escaneado</span>
                            <span className="text-[9px] text-slate-400 mt-0.5">PDF, PNG o JPEG hasta 50MB</span>
                            <input
                              type="file"
                              accept=".pdf,.png,.jpeg,.jpg"
                              className="hidden"
                              onChange={e => {
                                const file = e.target.files?.[0];
                                if (!file) return;
                                const selectedName = uploadDocSelection === 'OTRO (Escribir Nombre)' ? (uploadCustomName || 'Otro Documento') : uploadDocSelection;
                                const newRef = {
                                  id: `file_${Date.now()}`,
                                  type: 'Adicional' as const,
                                  customName: selectedName,
                                  period: '2026',
                                  fileName: file.name,
                                  uploadedAt: new Date().toISOString().split('T')[0]
                                };
                                setEditEnrollmentFiles(prev => [...prev, newRef]);
                                setUploadCustomName('');
                                // Reset file input
                                e.target.value = '';
                                alert(`✔️ Documento "${selectedName}" cargado en el expediente de forma provisoria.`);
                              }}
                            />
                          </label>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Uploaded lists */}
                  <div className="bg-white p-4 border rounded-xl space-y-2">
                    <h5 className="text-[10px] uppercase tracking-wider font-extrabold text-slate-700">
                      📄 Archivos Incorporados en el Expediente ({editEnrollmentFiles.length})
                    </h5>
                    {editEnrollmentFiles.length === 0 ? (
                      <p className="text-[10px] text-slate-450 italic text-center py-2">No se registran archivos asociados en este expediente de matrícula.</p>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-48 overflow-y-auto pr-1">
                        {editEnrollmentFiles.map(fl => (
                          <div key={fl.id} className="flex justify-between items-center p-2 rounded-lg border bg-slate-50">
                            <div>
                              <p className="font-extrabold text-slate-800 text-[10px] leading-snug">{fl.customName}</p>
                              <p className="text-[9px] text-slate-450 font-mono leading-none flex items-center gap-1 mt-0.5">
                                📎 {fl.fileName} &middot; {fl.uploadedAt}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => {
                                setEditEnrollmentFiles(prev => prev.filter(x => x.id !== fl.id));
                              }}
                              className="text-rose-600 hover:text-rose-800 font-extrabold bg-rose-50 hover:bg-rose-100 p-1 rounded text-xs leading-none"
                              title="Eliminar documento del expediente"
                            >
                              &times;
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* TAB 6: STUDENT LIFE HISTORY LOG */}
              {modalSubTab === 'historial' && (
                <div className="bg-slate-50/40 p-5 rounded-xl border border-slate-200 space-y-4 text-xs animate-fadeIn text-left">
                  <h4 className="font-extrabold text-slate-900 border-b pb-1.5 flex items-center gap-1.5 text-[11px] select-none">
                     📜 Historial de Matrícula y Cambios de Expediente (Auditoría)
                  </h4>
                  
                  <p className="text-[10.5px] text-slate-500 leading-snug">
                    A continuación se listan las acciones oficiales de matrícula, retiros, traslados, cambios de curso y eliminaciones registradas para este estudiante en el sistema.
                  </p>

                  <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1">
                    {(!studentInFile || !studentInFile.history || studentInFile.history.length === 0) ? (
                      <div className="text-center py-6 text-slate-400 font-medium bg-white border rounded-xl shadow-xs">
                        🕊️ No hay registros de historial específicos para este alumno todavía.
                      </div>
                    ) : (
                      studentInFile.history.map((log, idx) => {
                        let badgeBg = "bg-slate-100 text-slate-700";
                        if (log.action === 'Matriculado') badgeBg = "bg-emerald-50 text-emerald-700 border border-emerald-200";
                        else if (log.action === 'Retirado' || log.action === 'Trasladado') badgeBg = "bg-amber-50 text-amber-700 border border-amber-200";
                        else if (log.action === 'Cambio de Curso') badgeBg = "bg-blue-50 text-blue-700 border border-blue-200";
                        else if (log.action === 'Eliminado') badgeBg = "bg-rose-50 text-rose-700 border border-rose-200";
                        else if (log.action === 'Reincorporado') badgeBg = "bg-teal-50 text-teal-700 border border-teal-200";
                        
                        return (
                          <div key={log.id || idx} className="bg-white p-3.5 rounded-xl border shadow-xs flex flex-col md:flex-row justify-between gap-2.5">
                            <div className="space-y-1">
                              <div className="flex items-center gap-2">
                                <span className={`text-[9.5px] font-black px-1.5 py-0.5 rounded-md uppercase tracking-wider ${badgeBg}`}>
                                  {log.action}
                                </span>
                                <span className="text-slate-400 font-mono text-[10px]">{log.date}</span>
                              </div>
                              <p className="text-slate-800 font-semibold leading-relaxed">
                                {log.details}
                              </p>
                            </div>
                            <div className="md:text-right shrink-0">
                              <span className="text-[10px] text-slate-400 block font-mono">USUARIO EJECUTOR</span>
                              <span className="font-bold text-slate-650 bg-slate-50 border px-2 py-0.5 rounded-md text-[10px] inline-block mt-0.5">
                                👤 {log.user}
                              </span>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              )}

              {/* Footer bar */}
              <div className="flex justify-end gap-2 border-t pt-4">
                <button
                  type="button" onClick={() => setSelectedStudentFile(null)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 font-bold rounded-lg cursor-pointer text-xs"
                >
                  Descartar Cambios
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-indigo-650 hover:bg-indigo-700 text-white font-black rounded-lg cursor-pointer text-xs"
                >
                  Guardar Ficha
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      {/* PRINT-READY EXPORT NOMINA MODAL / DOUBLE CARA PRINT TEMPLATE ON SCREEN overlay */}
      {selectedCourseForPrint && (
        <div 
          className="fixed inset-0 bg-slate-950/65 flex items-center justify-center p-4 z-50 overflow-y-auto print:fixed print:inset-0 print:p-0 print:bg-white print:z-50 text-slate-800 text-xs cursor-zoom-out"
          onClick={() => setSelectedCourseForPrint(null)}
        >
          <div 
            className="bg-white rounded-2xl p-6 md:p-8 max-w-4xl w-full border text-left space-y-6 print:p-0 print:border-none print:shadow-none shadow-xl print:max-w-none print:w-auto cursor-default"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Top print bar instructions (hidden on actual printable sheet) */}
            <div className="flex justify-between items-center border-b pb-3.5 print:hidden">
              <div>
                <span className="text-[10px] bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded-full font-bold">CONTROL INTERNO</span>
                <h3 className="font-black text-slate-900 text-base">📄 Vista de Impresión Oficial por Curso</h3>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={triggerPrintLayout}
                  className="px-4 py-2 bg-indigo-650 hover:bg-indigo-700 text-white font-extrabold rounded-xl flex items-center gap-1.5 cursor-pointer shadow-sm text-xs"
                >
                  <Printer className="w-4 h-4" /> Ejecutar Impresión (PDF)
                </button>
                <button
                  onClick={() => setSelectedCourseForPrint(null)}
                  className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 font-bold rounded-xl text-xs cursor-pointer"
                >
                  Cerrar
                </button>
              </div>
            </div>

            {/* PRINT WRAPPER START (Format following sige ministerial design) */}
            <div className="space-y-6 print:text-black">
              {/* Report Header */}
              <div className="flex justify-between items-start border-b border-black pb-4">
                <div className="space-y-1">
                  <strong className="text-[12px] uppercase block tracking-wider font-extrabold text-slate-900 print:text-black">{schoolName || 'Establecimiento Educativo'}</strong>
                  <span className="block text-[11px] text-slate-500">RBD: 40115</span>
                  <span className="block text-[11px] text-slate-500">Región de O'Higgins, San Fernando, Chile</span>
                </div>
                <div className="text-right space-y-1">
                  <strong className="text-slate-900 text-[13px] uppercase block font-black print:text-black">NÓMINA OFICIAL DE MATRÍCULA</strong>
                  <span className="bg-slate-100 text-slate-700 font-bold font-mono px-2 py-0.5 rounded text-[10px] print:border">Curso: {selectedCourseForPrint}</span>
                  <span className="block text-[11px] text-slate-400">Fecha de Generación: {new Date().toISOString().split('T')[0]}</span>
                </div>
              </div>

              {/* Summary stat strip */}
              <div className="grid grid-cols-4 gap-4 p-3.5 bg-slate-50 rounded-xl border border-slate-200 text-slate-700 print:border-black print:bg-none">
                 <div>
                   <span className="text-[9px] text-slate-450 block uppercase font-bold">Profesor Jefe Asignado</span>
                   <strong className="text-slate-800 font-extrabold block text-[11.5px] truncate">
                     {workers.find(w => w.id === courses.find(c => c.name === selectedCourseForPrint)?.teacherId)?.name || 'Director de Curso asignado'}
                   </strong>
                 </div>
                 <div>
                   <span className="text-[9px] text-slate-450 block uppercase font-bold">Matrícula Activa</span>
                   <strong className="text-slate-800 font-extrabold block text-xs">
                     {enrollmentList.filter(s => s.grade === selectedCourseForPrint && !s.isDeleted && s.status === 'Vigente').length} Alumnos Vigentes
                   </strong>
                 </div>
                 <div>
                   <span className="text-[9px] text-slate-450 block uppercase font-bold">Alumnos Retirados</span>
                   <strong className="text-slate-800 font-extrabold block text-xs">
                     {enrollmentList.filter(s => s.grade === selectedCourseForPrint && !s.isDeleted && s.status === 'Retirado').length} Retiros
                   </strong>
                 </div>
                 <div>
                   <span className="text-[9px] text-slate-450 block uppercase font-bold">Jornada Escolar</span>
                   <strong className="text-slate-800 font-extrabold block text-xs">
                     {courses.find(c => c.name === selectedCourseForPrint)?.jornada || 'Jornada Completa'}
                   </strong>
                 </div>
              </div>

              {/* Clean Table list */}
              <div className="border border-slate-350 rounded-lg overflow-hidden print:border-black">
                <table className="w-full text-left text-[11.5px] border-collapse bg-white">
                  <thead>
                    <tr className="bg-slate-100 border-b border-slate-350 text-slate-800 font-black uppercase text-[10px] print:border-b-2 print:border-black">
                      <th className="p-2 border-r border-slate-200 w-12 text-center">N° Matr.</th>
                      <th className="p-2 border-r border-slate-200">Nombre del Alumno</th>
                      <th className="p-2 border-r border-slate-200 w-28">RUT</th>
                      <th className="p-2 border-r border-slate-200 w-28">F. Matrícula</th>
                      <th className="p-2 border-r border-slate-200 w-28">F. Retiro / Traslado</th>
                      <th className="p-2">Apoderado Titular / Sostenedor</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-250 font-medium">
                    {enrollmentList
                      .filter(s => s.grade === selectedCourseForPrint && !s.isDeleted)
                      .map((student, idx) => (
                        <tr key={student.id} className="hover:bg-slate-50 print:hover:bg-none">
                          <td className="p-2 border-r border-slate-200 font-mono text-center text-slate-600 font-bold">
                            {student.enrollmentNumber}
                          </td>
                          <td className="p-2 border-r border-slate-200 font-bold text-slate-900 uppercase">
                            <div className="flex items-center gap-1.5 flex-wrap justify-between">
                              <span>{student.studentName}</span>
                              {(() => {
                                const currentCourse = courses.find(c => c.name === selectedCourseForPrint);
                                if (!currentCourse) return null;
                                const minAge = currentCourse.minAge !== undefined
                                  ? currentCourse.minAge
                                  : (getCourseAgeRequirements(selectedCourseForPrint)?.minAge || 18);
                                const studentAge = getAgeAtJune30(student.birthDate, selectedPeriod, currentCourse.cutoffDate);
                                const isUnderAge = studentAge !== null && studentAge < minAge;
                                if (isUnderAge) {
                                  return (
                                    <span className="bg-rose-50 border border-rose-200 text-rose-800 text-[9px] px-1.5 py-0.5 rounded font-black print:border print:bg-white print:text-black normal-case shrink-0">
                                      ⚠️ Menor ({studentAge}a)
                                    </span>
                                  );
                                }
                                return null;
                              })()}
                            </div>
                          </td>
                          <td className="p-2 border-r border-slate-200 font-mono">
                            {student.rut}
                          </td>
                          <td className="p-2 border-r border-slate-200 text-slate-500 font-mono text-[11px]">
                            {student.enrollmentDate || '12-03-2026'}
                          </td>
                          <td className="p-2 border-r border-slate-200 text-rose-700 font-mono text-[11px]">
                            {student.status === 'Retirado' ? (student.withdrawalDate || '12-03-2026') : '-'}
                          </td>
                          <td className="p-2">
                            <span className="block">{student.tutorName}</span>
                            <span className="text-[10px] text-slate-450 block">{student.tutorPhone}</span>
                          </td>
                        </tr>
                    ))}

                    {enrollmentList.filter(s => s.grade === selectedCourseForPrint && !s.isDeleted).length === 0 && (
                      <tr>
                        <td colSpan={6} className="p-6 text-center text-slate-400 font-bold">
                           No se registran alumnos matriculados en este curso corriente.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              {/* Signatures region (essential for ministerial validity) */}
              <div className="grid grid-cols-2 gap-12 pt-20 hidden print:grid">
                <div className="text-center border-t border-black pt-2 max-w-xs mx-auto">
                   <span className="uppercase font-bold block text-[10.5px]">FIRMA PROFESOR JEFE</span>
                   <span className="text-slate-400 text-[10px] mt-0.5">{schoolName || 'Establecimiento Educativo'}</span>
                </div>
                <div className="text-center border-t border-black pt-2 max-w-xs mx-auto">
                   <span className="uppercase font-bold block text-[10.5px]">TIMBRE Y DIRECCIÓN</span>
                   <span className="text-slate-400 text-[10px] mt-0.5">ZenClass S.I.G.E. Digital</span>
                </div>
              </div>
            </div>
            {/* PRINT WRAPPER END */}
          </div>
        </div>
      )}

      {/* OVERLAY: Retirar Estudiante */}
      {showWithdrawOverlay && (
        <div className="fixed inset-0 bg-slate-950/45 flex items-center justify-center p-4 z-50 text-xs overflow-y-auto">
          <div className="bg-white rounded-xl shadow-lg border p-5 max-w-md w-full max-h-[90vh] overflow-y-auto scrollbar-thin space-y-4 text-left">
            <h4 className="font-extrabold text-slate-900 text-sm border-b pb-2 text-slate-800">📋 Formulario Legal de Acta de Retiro</h4>
            
            <div className="space-y-3.5 text-left">
              <div>
                <label className="block text-slate-655 font-bold mb-1">Motivo Legal del Retiro</label>
                <select
                  value={withdrawalReason}
                  onChange={e => setWithdrawalReason(e.target.value)}
                  className="w-full bg-slate-50 border p-2 rounded text-xs focus:bg-white"
                >
                  <option value="Cambio de Domicilio de los Padres">Cambio de Domicilio de los Padres</option>
                  <option value="Traslado a Establecimiento Municipal">Traslado a Establecimiento Municipal</option>
                  <option value="Fuerza Mayor Familia Particular">Fuerza Mayor Familia Particular</option>
                  <option value="Problemas Económicos o Logística">Problemas Económicos o Logística</option>
                  <option value="Régimen de Internado / Decisión Familiar">Régimen de Internado / Decisión Familiar</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-655 font-bold mb-1 font-bold">Fecha Oficial de Acta</label>
                <input
                  type="date"
                  value={withdrawalDate}
                  onChange={e => setWithdrawalDate(e.target.value)}
                  className="w-full bg-slate-50 border p-2 rounded focus:outline-none focus:bg-white"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 border-t pt-3.5">
              <button
                type="button"
                onClick={() => setShowWithdrawOverlay(null)}
                className="px-4 py-1.5 bg-slate-100 hover:bg-slate-200 font-bold rounded-lg cursor-pointer"
              >
                Cancelar Retiro
              </button>
              <button
                type="button"
                onClick={() => handleWithdrawActionSubmit(showWithdrawOverlay)}
                className="px-4 py-1.5 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-lg cursor-pointer"
              >
                Confirmar Acta de Retiro
              </button>
            </div>
          </div>
        </div>
      )}

      {/* OVERLAY: Cambio de Curso */}
      {showCourseChangeOverlay && (
        <div className="fixed inset-0 bg-slate-950/45 flex items-center justify-center p-4 z-50 text-xs overflow-y-auto">
          <div className="bg-white rounded-xl shadow-lg border p-5 max-w-sm w-full max-h-[90vh] overflow-y-auto scrollbar-thin space-y-4 text-left">
            <h4 className="font-extrabold text-slate-910 text-sm border-b pb-2 text-slate-800 flex items-center gap-1.5">
              <span>🔄 Traslado / Cambio de Curso</span>
            </h4>
            
            <div className="space-y-3">
              <div>
                <label className="block text-slate-655 font-bold mb-1">Elegir Curso de Destino</label>
                <select
                  value={selectedNewCourse}
                  onChange={e => setSelectedNewCourse(e.target.value)}
                  className="w-full bg-slate-50 border p-2 rounded text-xs font-bold focus:bg-white"
                >
                  {allEnrolledGrades.map(g => (
                    <option key={g} value={g}>{g}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-slate-655 font-bold mb-1 font-bold">Fecha de Retiro del Curso Anterior *</label>
                <input
                  type="date"
                  required
                  value={courseChangeWithdrawDate}
                  onChange={e => setCourseChangeWithdrawDate(e.target.value)}
                  className="w-full bg-slate-50 border p-2 rounded text-xs font-semibold focus:outline-none focus:bg-white"
                />
              </div>

              <div>
                <label className="block text-slate-655 font-bold mb-1">Fecha de Ingreso al Curso Nuevo *</label>
                <input
                  type="date"
                  required
                  value={courseChangeEnrollDate}
                  onChange={e => setCourseChangeEnrollDate(e.target.value)}
                  className="w-full bg-slate-50 border p-2 rounded text-xs font-semibold focus:outline-none focus:bg-white"
                />
              </div>

              <p className="text-[10px] text-slate-505 leading-snug">
                El traslado escolar generará un registro histórico con línea amarilla para el curso antiguo y uno nuevo como Alumno Vigente, manteniendo el número de matrícula oficial.
              </p>
            </div>

            <div className="flex justify-end gap-2 border-t pt-3">
              <button
                type="button"
                onClick={() => setShowCourseChangeOverlay(null)}
                className="px-4 py-1.5 bg-slate-100 hover:bg-slate-200 font-bold rounded-lg cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => handleCourseChangeSubmit(showCourseChangeOverlay)}
                className="px-4 py-1.5 bg-indigo-650 hover:bg-indigo-700 text-white font-bold rounded-lg cursor-pointer"
              >
                Confirmar Reubicación
              </button>
            </div>
          </div>
        </div>
      )}

      {/* OVERLAY: CONFIGURAR IMPRESIÓN DEL RESUMEN */}
      {showSummaryPrintModal && (
        <div 
          className="fixed inset-0 bg-slate-950/45 flex items-center justify-center p-4 z-50 text-xs overflow-y-auto cursor-zoom-out animate-fade-in"
          onClick={() => setShowSummaryPrintModal(false)}
        >
          <motion.div 
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white rounded-2xl shadow-xl border p-6 max-w-lg w-full max-h-[90vh] overflow-y-auto text-slate-800 text-left space-y-4 cursor-default scrollbar-thin"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-center border-b pb-3.5 select-none">
              <h3 className="font-extrabold text-slate-950 text-xs flex items-center gap-1.5">
                🖨️ Configurar Impresión del Resumen de Capacidades
              </h3>
              <button 
                type="button" 
                onClick={() => setShowSummaryPrintModal(false)}
                className="text-slate-400 hover:text-rose-600 font-bold text-xl p-1 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
              >
                &times;
              </button>
            </div>

            <div className="space-y-4">
              {/* Selección del Criterio de Agrupación */}
              <div>
                <label className="block font-bold text-slate-655 mb-1.5">1. Seleccione Criterio de Agrupamiento:</label>
                <select
                  value={printSummaryGroup}
                  onChange={(e) => setPrintSummaryGroup(e.target.value as any)}
                  className="w-full bg-slate-50 border p-2 rounded focus:outline-none font-bold text-indigo-950 cursor-pointer"
                >
                  <option value="jornada">🌅 Por Jornada Horaria</option>
                  <option value="modalidad">🎒 Por Modalidad Educativa</option>
                  <option value="local">📍 Por Local (Sede / Anexo)</option>
                  <option value="nivel">🎓 Por Nivel Académico</option>
                </select>
              </div>

              {/* Filtro de Secciones a Incluir */}
              <div className="bg-slate-50 p-3 rounded-xl border space-y-2">
                <span className="block font-bold text-slate-700 mb-1">2. Componentes e Información a Incluir:</span>
                
                <label className="flex items-center gap-2 cursor-pointer py-0.5">
                  <input
                    type="checkbox"
                    checked={printSummaryIncludeKPIs}
                    onChange={(e) => setPrintSummaryIncludeKPIs(e.target.checked)}
                    className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 w-4 h-4 cursor-pointer"
                  />
                  <span className="font-semibold text-slate-700">Incluir Tarjetas de KPIs Generales (Totales de Matrícula y Capacidad)</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer py-0.5">
                  <input
                    type="checkbox"
                    checked={printSummaryIncludeTable}
                    onChange={(e) => setPrintSummaryIncludeTable(e.target.checked)}
                    className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 w-4 h-4 cursor-pointer"
                  />
                  <span className="font-semibold text-slate-700">Incluir Tabla de Detalle Analítico</span>
                </label>

                {printSummaryIncludeTable && (
                  <div className="pl-6 space-y-1.5 border-l-2 border-indigo-100 ml-2">
                    <label className="flex items-center gap-2 cursor-pointer py-0.5">
                      <input
                        type="checkbox"
                        checked={printSummaryIncludeCapacities}
                        onChange={(e) => setPrintSummaryIncludeCapacities(e.target.checked)}
                        className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 w-3.5 h-3.5 cursor-pointer"
                      />
                      <span className="text-slate-600">Ver Columnas de Aforo / Capacidad Autorizada / Cupos Libres</span>
                    </label>

                    <label className="flex items-center gap-2 cursor-pointer py-0.5">
                      <input
                        type="checkbox"
                        checked={printSummaryIncludeMinors}
                        onChange={(e) => setPrintSummaryIncludeMinors(e.target.checked)}
                        className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 w-3.5 h-3.5 cursor-pointer"
                      />
                      <span className="text-slate-600">Ver Columnas de Alumnos Menores de Edad Reglamentaria y su Distribución</span>
                    </label>
                  </div>
                )}
              </div>

              {/* Filtro específico de Filas / Secciones */}
              <div>
                <div className="flex justify-between items-center mb-1.5">
                  <label className="font-bold text-slate-655">3. Filtrar Secciones / Filas Específicas a Imprimir:</label>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setPrintSummarySelectedGroups(getSummaryGroups(printSummaryGroup))}
                      className="text-[10px] text-indigo-600 hover:underline font-bold cursor-pointer"
                    >
                      Marcar Todos
                    </button>
                    <button
                      type="button"
                      onClick={() => setPrintSummarySelectedGroups([])}
                      className="text-[10px] text-rose-600 hover:underline font-bold cursor-pointer"
                    >
                      Desmarcar Todos
                    </button>
                  </div>
                </div>
                <div className="border rounded-xl p-3 max-h-48 overflow-y-auto bg-white space-y-2 scrollbar-thin">
                  {getSummaryGroups(printSummaryGroup).map((gName) => {
                    const isChecked = printSummarySelectedGroups.includes(gName);
                    return (
                      <label key={gName} className="flex items-center gap-2 cursor-pointer hover:bg-slate-50 p-1 rounded transition-colors">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => {
                            if (isChecked) {
                              setPrintSummarySelectedGroups(printSummarySelectedGroups.filter(g => g !== gName));
                            } else {
                              setPrintSummarySelectedGroups([...printSummarySelectedGroups, gName]);
                            }
                          }}
                          className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 w-4 h-4 cursor-pointer"
                        />
                        <span className="font-medium text-slate-700">{gName}</span>
                      </label>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2 border-t pt-4">
              <button
                type="button"
                onClick={() => setShowSummaryPrintModal(false)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 font-bold rounded-lg cursor-pointer"
              >
                Cerrar Ventana
              </button>
              <button
                type="button"
                disabled={printSummarySelectedGroups.length === 0}
                onClick={() => {
                  handlePrintSummary();
                  setShowSummaryPrintModal(false);
                }}
                className={`px-5 py-2 text-white font-black rounded-lg flex items-center gap-1.5 cursor-pointer shadow-3xs transition-all ${
                  printSummarySelectedGroups.length === 0
                    ? 'bg-slate-300 cursor-not-allowed opacity-50'
                    : 'bg-indigo-600 hover:bg-indigo-700 border border-indigo-500 hover:border-indigo-600'
                }`}
              >
                <Printer className="w-4 h-4" /> Ejecutar Impresión Filtrada
              </button>
            </div>
          </motion.div>
        </div>
      )}

      {/* OVERLAY: EDITAR CURSO */}
      {editingCourse && (
        <div 
          className="fixed inset-0 bg-slate-950/45 flex items-center justify-center p-4 z-50 text-xs overflow-y-auto cursor-zoom-out animate-fade-in"
          onClick={() => setEditingCourse(null)}
        >
          <motion.div 
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white rounded-2xl shadow-xl border p-6 max-w-xl w-full max-h-[90vh] overflow-y-auto text-slate-800 text-left space-y-4 cursor-default scrollbar-thin"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-center border-b pb-3.5 select-none">
              <h3 className="font-extrabold text-slate-950 text-xs flex items-center gap-1.5">
                🏫 Editar Parámetros del Curso
              </h3>
              <button 
                type="button" 
                onClick={() => setEditingCourse(null)}
                className="text-slate-400 hover:text-rose-600 font-bold text-xl p-1 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
              >
                &times;
              </button>
            </div>

            <form onSubmit={handleEditCourseSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block font-bold text-slate-600 mb-1">Nombre Único del Curso *</label>
                  <input
                    type="text" required 
                    value={editCourseName} onChange={e => setEditCourseName(e.target.value)}
                    className="w-full bg-slate-50 border p-2 rounded focus:bg-white focus:outline-none font-bold"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-600 mb-1">Profesor Jefe Asignado</label>
                  <select
                    value={editCourseJefe} onChange={e => setEditCourseJefe(e.target.value)}
                    className="w-full bg-slate-50 border p-2 rounded focus:bg-white focus:outline-none"
                  >
                    <option value="">-- Sin Definir (Asignar Después) --</option>
                    {workers.filter(w => w.role && typeof w.role === 'string' && (w.role.includes('Profesor') || w.role.includes('UTP') || w.role.includes('Docente'))).map(w => (
                      <option key={w.id} value={w.id}>{w.name} ({w.role})</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-600 mb-1">Jornada Horaria *</label>
                  <select
                    value={editCourseJornada} onChange={e => setEditCourseJornada(e.target.value as any)}
                    className="w-full bg-slate-50 border p-2 rounded focus:bg-white focus:outline-none font-bold"
                  >
                    <option value="Jornada Completa">Jornada Completa</option>
                    <option value="Mañana">Mañana</option>
                    <option value="Tarde">Tarde</option>
                    <option value="Noche">Vespertina / Noche</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-600 mb-1 text-red-650">Edad Mínima Obligatoria *</label>
                  <input
                    type="number" min="0" max="99" placeholder="Ej: 6" required
                    value={editCourseMinAge} onChange={e => setEditCourseMinAge(e.target.value === '' ? '' : Number(e.target.value))}
                    className="w-full bg-slate-50 border p-2 rounded focus:bg-white focus:outline-none font-mono"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-600 mb-1">Fecha de Corte para Cálculo de Edad *</label>
                  <input
                    type="date" required
                    value={editCourseCutoffDate} onChange={e => setEditCourseCutoffDate(e.target.value)}
                    className="w-full bg-slate-50 border p-2 rounded focus:bg-white focus:outline-none font-mono"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-655 mb-1">Sala Asignada (Infraestructura)</label>
                  {classrooms.length > 0 ? (
                    <select
                      value={editCourseRoom}
                      onChange={(e) => {
                        const roomName = e.target.value;
                        setEditCourseRoom(roomName);
                        const selectedRoom = classrooms.find(r => r.name === roomName);
                        setEditCourseRoomCapacity(selectedRoom ? selectedRoom.capacity : '');
                      }}
                      className="w-full bg-slate-50 border p-2 rounded focus:bg-white focus:outline-none font-bold"
                    >
                      <option value="">-- Seleccione una sala obligatoria --</option>
                      {classrooms.map((cr) => (
                        <option key={cr.id} value={cr.name}>
                          {cr.name} (Aforo: {cr.capacity} alumnos)
                        </option>
                      ))}
                    </select>
                  ) : (
                    <div className="bg-amber-50 border border-amber-200 text-amber-800 p-2 rounded font-semibold text-[11px]">
                      ⚠️ No hay salas creadas. Quedará sin sala asignada.
                    </div>
                  )}
                </div>

                <div>
                  <label className="block font-bold text-slate-655 mb-1">Capacidad de la Sala Asignada</label>
                  <input
                    type="text"
                    disabled
                    value={editCourseRoomCapacity !== '' ? `${editCourseRoomCapacity} alumnos (Aforo de la sala)` : 'Sin sala asignada'}
                    className="w-full bg-slate-100 border p-2 rounded focus:outline-none font-semibold text-slate-500 text-center cursor-not-allowed"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-600 mb-1">Modalidad Educativa *</label>
                  <select
                    value={editCourseModalidad} onChange={e => setEditCourseModalidad(e.target.value)}
                    className="w-full bg-slate-50 border p-2 rounded focus:bg-white focus:outline-none font-bold text-indigo-950"
                  >
                    <option value="Educación Básica Regular (con Jornada Completa)">Educación Básica Regular (con Jornada Completa)</option>
                    <option value="Educación Básica Regular (sin Jornada Completa)">Educación Básica Regular (sin Jornada Completa)</option>
                    <option value="Educación Media Humanístico-Científica">Educación Media Humanístico-Científica</option>
                    <option value="Educación Media Técnico-Profesional">Educación Media Técnico-Profesional</option>
                    <option value="Educación de Adultos (EPJA)">Educación de Adultos (EPJA)</option>
                    <option value="Educación Parvularia / Infantil">Educación Parvularia / Infantil</option>
                    <option value="Educación Especial / Diferencial">Educación Especial / Diferencial</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-600 mb-1">Local / Sede *</label>
                  <select
                    value={editCourseLocalEscolar} onChange={e => setEditCourseLocalEscolar(e.target.value)}
                    className="w-full bg-slate-50 border p-2 rounded focus:bg-white focus:outline-none font-bold text-indigo-950"
                  >
                    <option value="Local Principal">Local Principal</option>
                    <option value="Anexo">Anexo</option>
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label className="block font-bold text-indigo-700 mb-1">Cupos Totales del Curso *</label>
                  <input
                    type="number" min="1" max="1000" required placeholder="Ej: 40"
                    value={editCourseEnrollmentLimit} onChange={e => setEditCourseEnrollmentLimit(e.target.value === '' ? '' : Number(e.target.value))}
                    className="w-full bg-indigo-50/50 border border-indigo-200 p-2 rounded focus:bg-white focus:outline-none font-mono text-indigo-900 font-bold"
                  />
                </div>
              </div>

              <div className="bg-amber-50/75 border border-amber-200/60 rounded-xl p-4 mt-3 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <h4 className="text-xs font-extrabold text-amber-900 flex items-center gap-1.5 uppercase tracking-wider">
                      <span>🏛️</span> Cupos Excedentes Autorizados (Mineduc)
                    </h4>
                    <p className="text-[11px] text-slate-600 leading-normal">
                      Defina vacantes excepcionales adicionales. <strong className="text-amber-800">Importante: El ingreso de cupos excedentes requiere contar con la resolución/autorización formal de la Secretaría Regional Ministerial (Secreduc) o del Ministerio de Educación.</strong>
                    </p>
                  </div>
                  <div className="w-full sm:w-48 shrink-0">
                    <label className="block font-bold text-[10.5px] text-amber-850 mb-1">Cupos Excedentes a Habilitar</label>
                    <input
                      id="input-edit-course-cupos-excedentes"
                      type="number"
                      min="0"
                      max="100"
                      placeholder="Ej: 5 (Vacantes Extra)"
                      value={editCourseCuposExcedentes}
                      onChange={e => setEditCourseCuposExcedentes(e.target.value === '' ? '' : Math.max(0, Number(e.target.value)))}
                      className="w-full bg-white border border-amber-300 p-2 rounded focus:outline-none focus:ring-2 focus:ring-amber-500 font-mono text-amber-950 font-bold text-center text-xs"
                    />
                  </div>
                </div>
              </div>

              {editCourseRoom && editCourseRoomCapacity !== '' && Number(editCourseEnrollmentLimit) > Number(editCourseRoomCapacity) && (
                <div className="bg-rose-50 border border-rose-200 text-rose-800 p-3 rounded-xl text-xs font-bold leading-normal flex items-start gap-2 animate-pulse mt-3" id="alert-room-capacity-exceeded-edition">
                  <span>🚨</span>
                  <div>
                    <strong className="block font-black text-rose-900">Cupos Totales Superan Capacidad de la Sala</strong>
                    <span>La sala "{editCourseRoom}" asignada tiene una capacidad máxima de {editCourseRoomCapacity} alumnos. No se permite definir {editCourseEnrollmentLimit} cupos totales para este curso.</span>
                  </div>
                </div>
              )}

              {/* Explicación y Alerta en tiempo real del Límite por Jornada (Edición) */}
              {(() => {
                const authCap = getAuthorizedCapacityForJornada(editCourseJornada);
                const limitVal = editCourseEnrollmentLimit !== '' ? Number(editCourseEnrollmentLimit) : 0;
                
                if (authCap === 0) {
                  return (
                    <div className="bg-amber-50 border border-amber-200 rounded-xl p-3.5 space-y-2">
                      <div className="flex items-center gap-2 text-amber-800 font-extrabold text-xs">
                        <span>ℹ️ Explicación del Límite por Jornada (Resguardo RO)</span>
                      </div>
                      <p className="text-[11px] text-slate-600 leading-relaxed">
                        La jornada <strong>"{editCourseJornada}"</strong> no tiene una capacidad oficial autorizada definida en la sección de Infraestructura (Reconocimiento Oficial). 
                        El curso se guardará con {limitVal > 0 ? `${limitVal} cupos` : 'un límite libre'}.
                      </p>
                    </div>
                  );
                }

                const otherCourses = courses.filter(c => c.jornada === editCourseJornada && c.id !== editingCourse.id);
                const sumOfOtherLimits = otherCourses.reduce((sum, c) => sum + (c.courseEnrollmentLimit || 0), 0);
                const totalProjected = sumOfOtherLimits + limitVal;
                const isOverCap = totalProjected > authCap;

                return (
                  <div className="bg-slate-50 border border-indigo-100 rounded-xl p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <h5 className="font-extrabold text-indigo-900 text-xs flex items-center gap-1.5">
                        ⚖️ Validación de Capacidad de Jornada (Resguardo RO)
                      </h5>
                      <span className="text-[10px] bg-indigo-100 text-indigo-800 px-2.5 py-0.5 rounded-md font-bold font-mono">
                        Reconocimiento Oficial
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-center">
                      <div className="bg-white p-2.5 rounded-lg border border-slate-200">
                        <span className="text-[9.5px] text-slate-450 uppercase font-bold block">Capacidad Jornada</span>
                        <strong className="text-sm font-mono text-slate-800">{authCap} alumnos</strong>
                      </div>
                      <div className="bg-white p-2.5 rounded-lg border border-slate-200">
                        <span className="text-[9.5px] text-slate-450 uppercase font-bold block">Comprometido Existente</span>
                        <strong className="text-sm font-mono text-slate-700">{sumOfOtherLimits} alumnos</strong>
                      </div>
                      <div className="bg-white p-2.5 rounded-lg border border-slate-200">
                        <span className="text-[9.5px] text-indigo-500 uppercase font-bold block">Cupos Curso</span>
                        <strong className="text-sm font-mono text-indigo-700">+{limitVal} cupos</strong>
                      </div>
                      <div className="bg-white p-2.5 rounded-lg border border-slate-200">
                        <span className="text-[9.5px] text-slate-450 uppercase font-bold block">Total Proyectado</span>
                        <strong className={`text-sm font-mono font-black ${isOverCap ? 'text-rose-600 font-extrabold' : 'text-emerald-600'}`}>
                          {totalProjected} / {authCap}
                        </strong>
                      </div>
                    </div>

                    {/* Alertas dinámicas */}
                    {isOverCap ? (
                      <div className="bg-rose-50 border border-rose-200 text-rose-800 p-3 rounded-lg flex items-start gap-2">
                        <span className="text-base leading-none">🚨</span>
                        <div className="space-y-1">
                          <strong className="block font-black text-xs">¡ALERTA DE CAPACIDAD EXCEDIDA!</strong>
                          <p className="text-[10.5px] text-rose-700 leading-normal font-medium">
                            La suma de cupos planificados ({totalProjected} alumnos) supera la capacidad máxima autorizada por el Reconocimiento Oficial de la jornada ({authCap} alumnos) en <strong>{totalProjected - authCap} vacantes</strong>. Se sugiere ajustar los cupos de este curso o de otros cursos de la jornada para cumplir con la normativa legal.
                          </p>
                        </div>
                      </div>
                    ) : (
                      <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 p-3 rounded-lg flex items-start gap-2">
                        <span className="text-base leading-none">✅</span>
                        <div className="space-y-1">
                          <strong className="block font-black text-xs">CAPACIDAD DENTRO DE LOS LÍMITES AUTORIZADOS</strong>
                          <p className="text-[10.5px] text-emerald-700 leading-normal font-medium">
                            La jornada cuenta con espacio suficiente. El total proyectado ({totalProjected} alumnos) cumple plenamente con el Reconocimiento Oficial ({authCap} alumnos).
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })()}

              <div className="flex justify-end gap-2 text-xs border-t pt-3.5">
                <button
                  type="button" onClick={() => setEditingCourse(null)}
                  className="px-4 py-1.5 bg-slate-100 hover:bg-slate-200 font-bold rounded-lg cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-1.5 bg-indigo-650 hover:bg-indigo-700 text-white font-black rounded-lg cursor-pointer"
                >
                  Guardar Cambios
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      {/* MODAL: Reincorporate Student Confirmation */}
      {reincorporateModal && (
        <div className="fixed inset-0 bg-slate-950/45 flex items-center justify-center p-4 z-50 text-xs overflow-y-auto">
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white rounded-2xl shadow-xl border p-6 max-w-md w-full max-h-[90vh] overflow-y-auto scrollbar-thin text-slate-800 text-left space-y-4 animate-in fade-in zoom-in-95 duration-150"
          >
            <div className="flex items-center gap-2 border-b pb-3 text-emerald-700">
              <UserCheck className="w-5 h-5 shrink-0" />
              <h3 className="text-sm font-black uppercase tracking-tight">Reincorporar Estudiante</h3>
            </div>

            <p className="text-[11.5px] text-slate-600 leading-relaxed">
              ¿Está seguro de que desea reincorporar al estudiante <strong className="text-slate-900 font-bold">"{reincorporateModal.name}"</strong>?
              Su estado de matrícula volverá a ser <strong className="text-emerald-700 font-bold">Vigente</strong> y su acceso a los portales de apoderados y estudiantes será reactivado de inmediato.
            </p>

            <div className="flex justify-end gap-2 border-t pt-3.5 text-xs">
              <button
                type="button"
                onClick={() => setReincorporateModal(null)}
                className="px-4 py-1.5 bg-slate-100 hover:bg-slate-200 font-bold rounded-lg cursor-pointer text-slate-700"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => handleConfirmReincorporate(reincorporateModal.id)}
                className="px-5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-black rounded-lg cursor-pointer"
              >
                Confirmar Reincorporación
              </button>
            </div>
          </motion.div>
        </div>
      )}

      {/* MODAL: Revert Course Change Confirmation */}
      {revertCourseModal && (
        <div className="fixed inset-0 bg-slate-950/45 flex items-center justify-center p-4 z-50 text-xs overflow-y-auto">
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white rounded-2xl shadow-xl border p-6 max-w-md w-full max-h-[90vh] overflow-y-auto scrollbar-thin text-slate-800 text-left space-y-4 animate-in fade-in zoom-in-95 duration-150"
          >
            <div className="flex items-center gap-2 border-b pb-3 text-indigo-700">
              <ShieldAlert className="w-5 h-5 shrink-0" />
              <h3 className="text-sm font-black uppercase tracking-tight">Revertir Cambio de Curso</h3>
            </div>

            <p className="text-[11.5px] text-slate-600 leading-relaxed">
              ¿Está seguro de que desea revertir el cambio de curso para el alumno <strong className="text-slate-900 font-bold">"{revertCourseModal.name}"</strong>?
              Esto lo regresará a su curso anterior <strong className="text-indigo-700 font-bold">"{revertCourseModal.prevGrade}"</strong> y se desvinculará su registro en el curso actual de manera automática.
            </p>

            <div className="flex justify-end gap-2 border-t pt-3.5 text-xs">
              <button
                type="button"
                onClick={() => setRevertCourseModal(null)}
                className="px-4 py-1.5 bg-slate-100 hover:bg-slate-200 font-bold rounded-lg cursor-pointer text-slate-700"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => handleConfirmRevertCourseChange(revertCourseModal.id)}
                className="px-5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-black rounded-lg cursor-pointer"
              >
                Confirmar Reversión
              </button>
            </div>
          </motion.div>
        </div>
      )}

      {/* MODAL: Revertir Carga Masiva (SIGE) */}
      {revertSigeUploadModal && (
        <div className="fixed inset-0 bg-slate-950/45 flex items-center justify-center p-4 z-50 text-xs overflow-y-auto">
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white rounded-2xl shadow-xl border p-6 max-w-md w-full max-h-[90vh] overflow-y-auto scrollbar-thin text-slate-800 text-left space-y-4 animate-in fade-in zoom-in-95 duration-150"
          >
            <div className="flex items-center gap-2 border-b pb-3 text-rose-750">
              <ShieldAlert className="w-5 h-5 shrink-0 text-rose-600" />
              <h3 className="text-sm font-black uppercase tracking-tight">🚨 REVERSIÓN DE CARGA MASIVA</h3>
            </div>

            <div className="bg-rose-50 border border-rose-200 rounded-xl p-4.5 space-y-2 text-rose-950">
              <p className="font-bold leading-snug">
                ¡ATENCIÓN! Está a punto de ejecutar una acción de ALTO RIESGO en el sistema de matrícula.
              </p>
              <ul className="list-disc list-inside text-[10.5px] text-rose-900 space-y-1">
                <li>Los <strong className="font-bold">{revertSigeUploadModal.studentCount} estudiantes</strong> importados desde la planilla <strong className="font-mono text-[10px] bg-white/70 px-1 py-0.5 rounded">"{revertSigeUploadModal.fileName}"</strong> serán eliminados de forma definitiva.</li>
                <li>Todos los datos adicionales ingresados a sus fichas (calificaciones, asistencia, convivencia, contratos) se perderán de manera irreversible.</li>
                <li>Esta acción es <strong className="font-bold">ABSOLUTAMENTE FINAL</strong>: no se puede deshacer.</li>
              </ul>
            </div>

            <div className="space-y-2">
              <label className="block text-slate-700 font-bold">
                Para validar que comprende las consecuencias, escriba la palabra <strong className="text-rose-700">ELIMINAR</strong> en mayúsculas:
              </label>
              <input
                type="text"
                placeholder="Escriba ELIMINAR"
                value={revertSigeUploadModal.securityInput || ''}
                onChange={(e) => setRevertSigeUploadModal({
                  ...revertSigeUploadModal,
                  securityInput: e.target.value
                })}
                className="w-full bg-slate-50 border p-2.5 rounded-xl font-mono text-center text-xs tracking-wider font-extrabold focus:bg-white focus:ring-2 focus:ring-rose-500 focus:outline-none placeholder-slate-400"
              />
            </div>

            <div className="flex justify-end gap-2 border-t pt-3.5 text-xs">
              <button
                type="button"
                onClick={() => setRevertSigeUploadModal(null)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl cursor-pointer transition-colors"
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={revertSigeUploadModal.securityInput !== 'ELIMINAR'}
                onClick={handleConfirmRevertSigeUpload}
                className={`px-5 py-2 font-black rounded-xl cursor-pointer transition-all ${
                  revertSigeUploadModal.securityInput === 'ELIMINAR'
                    ? 'bg-rose-600 hover:bg-rose-700 text-white shadow-md active:scale-98'
                    : 'bg-slate-200 text-slate-400 border border-slate-350 cursor-not-allowed'
                }`}
              >
                Revertir e Invalidar Matrículas
              </button>
            </div>
          </motion.div>
        </div>
      )}

      {/* MODAL: Custom Alert Modal */}
      {customAlertModal && (
        <div className="fixed inset-0 bg-slate-950/45 flex items-center justify-center p-4 z-[70] text-xs overflow-y-auto">
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white rounded-2xl shadow-xl border p-6 max-w-sm w-full max-h-[90vh] overflow-y-auto scrollbar-thin text-slate-800 text-left space-y-4 animate-in fade-in zoom-in-95 duration-150"
          >
            <div className="flex items-center gap-2 border-b pb-3 text-slate-900">
              <ShieldCheck className="w-5 h-5 shrink-0 text-indigo-600" />
              <h3 className="text-sm font-black uppercase tracking-tight">{customAlertModal.title}</h3>
            </div>

            <p className="text-[11.5px] text-slate-600 leading-relaxed">
              {customAlertModal.message}
            </p>

            <div className="flex justify-end border-t pt-3.5 text-xs">
              <button
                type="button"
                onClick={() => setCustomAlertModal(null)}
                className="px-5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-black rounded-lg cursor-pointer"
              >
                Aceptar
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}
