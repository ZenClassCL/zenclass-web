import React, { useState, useEffect } from 'react';
import { PIERecord, Student, MineducEnrollmentEntry, Worker, UserRole, Course } from '../types';
import { getCollection, saveDocument } from '../lib/api';
import MineducDocsBuilder from './MineducDocsBuilder';
import { sendSimulatedEmail } from './MailboxWidget';
import { 
  Award, 
  Plus, 
  Search, 
  FileText, 
  Calendar, 
  Users, 
  CheckCircle, 
  AlertTriangle, 
  Clock, 
  BookOpen, 
  Sparkles, 
  Check, 
  ShieldCheck, 
  Briefcase, 
  ChevronRight, 
  UserCheck, 
  Lock, 
  Flame, 
  Database, 
  Activity, 
  Layers, 
  DollarSign, 
  Printer, 
  FileCheck, 
  Upload, 
  Eye, 
  X, 
  BrainCircuit, 
  Grid,
  Download,
  Stethoscope,
  Send,
  MessageSquare,
  Trash2,
  Bell,
  Settings,
  Mail
} from 'lucide-react';

interface PieModuleProps {
  pieLog: PIERecord[];
  students: Student[];
  onAddPieRecord: (record: Omit<PIERecord, 'id' | 'lastEvaluationDate'>) => void;
  onUpdatePaciNote: (id: string, note: string) => void;
  enrollmentList?: MineducEnrollmentEntry[];
  workers?: Worker[];
  activeRole: UserRole;
  currentUserEmail?: string;
  currentUserName?: string;
  schoolLogo?: string;
  courses?: Course[];
  selectedPeriod?: string;
  schoolName?: string;
  schoolRbd?: string;
  schoolAddress?: string;
}

// Structures for expanded PIE module data
interface MedicalDoc {
  id: string;
  studentId: string;
  title: string;
  docType: 'Certificado Médico' | 'Informe Clínico' | 'Informe Psicológico' | 'Informe Neurológico' | 'Informe Fonoaudiológico' | 'Evaluación Psicomotriz';
  issueDate: string;
  expiryDate: string;
  issuerProfessional: string;
  institution: string;
  status: 'Vigente' | 'Próximo a Vencer' | 'Vencido';
}

interface EvaluationRecord {
  id: string;
  studentId: string;
  evalType: 'Diagnóstica' | 'Psicopedagógica' | 'Psicológica' | 'Fonoaudiológica' | 'Ocupacional' | 'Médica';
  date: string;
  professional: string;
  instrumentsUsed: string;
  results: string;
  conclusions: string;
  recommendations: string;
}

interface SpecialistCare {
  id: string;
  studentId: string;
  date: string;
  startTime: string;
  endTime: string;
  durationMinutes: number;
  careType: 'Individual' | 'Grupal' | 'Co-docencia Aula' | 'Reunión Familia' | 'Consejo Técnico';
  objectives: string;
  activities: string;
  resultsObserved: string;
  specialistName: string;
  specialistRut: string;
  signatureBase64?: string;
}

interface PAIPlan {
  studentId: string;
  generalObjectives: string;
  specificObjectives: string;
  strategies: string;
  curricularAdaptations: string; // Decreto 83 specifics
  responsibles: string;
  indicators: string;
  currentAdvance: number; // Percentage 0 - 100
  status: 'Creado' | 'En Ejecución' | 'Evaluado' | 'Finalizado';
}

interface PieProfessional {
  id: string;
  workerId?: string;
  name: string;
  rut: string;
  profession: 'Coordinador PIE' | 'Profesor Diferencial' | 'Psicólogo' | 'Fonoaudiólogo' | 'Terapeuta Ocupacional' | 'Psicopedagogo';
  specialty: string;
  nationalRegistryNum: string; // SENADIS / SIS health registry (Decreto 170 compliance)
  contractedHours: number;
  executedHours: number;
  assignedCourses: string[];
  assignedStudentIds?: string[];
}

interface MedicalDoctor {
  id: string;
  name: string;
  rut: string;
  specialty: string;
  nationalRegistryNum: string; // SIS / Minsal Registration
  email: string;
  phone: string;
  institution: string;
}

interface PieAppointment {
  id: string;
  studentId: string;
  studentName: string;
  apoderadoName: string;
  professionalId: string;
  professionalName: string;
  date: string;
  time: string;
  type: 'Entrevista Apoderado' | 'Cita Estudiante' | 'Reunión Aula';
  status: 'Programada' | 'Enviada' | 'Confirmada' | 'Cancelada';
  messageText: string;
}

// Detailed Audit Logging
interface PieAuditLog {
  id: string;
  user: string;
  role: string;
  action: string;
  details: string;
  timestamp: string;
}

interface SimCourse {
  id: string;
  name: string;
  permanentCount: number;
  transitoryCount: number;
  modality: 'basica' | 'basica_adultos' | 'media_hc' | 'media_hc_adultos' | 'media_tp' | 'media_tp_adultos' | 'parvularia' | 'especial';
  baseEducatorHours: number;
  colabHours: number;
}

const DEFAULT_SEED_RECORDS: PIERecord[] = [];

const DEFAULT_SEED_MEDICAL_DOCS: MedicalDoc[] = [];

export default function PieModule({
  pieLog: initialPieLog,
  students,
  onAddPieRecord,
  onUpdatePaciNote,
  enrollmentList = [],
  workers = [],
  activeRole: externalActiveRole,
  currentUserEmail = '',
  currentUserName = '',
  schoolLogo,
  courses = [],
  selectedPeriod = '2026',
  schoolName = 'Liceo Bicentenario ZenClass',
  schoolRbd = '10491-8',
  schoolAddress = 'Santiago, Chile'
}: PieModuleProps) {
  const pieParams = (() => {
    try {
      const saved = localStorage.getItem('saas_pie_global_params');
      if (saved) {
        const parsed = JSON.parse(saved);
        return {
          baseEducatorHours: parsed.baseEducatorHours ?? 10,
          educatorPermanentFactor: parsed.educatorPermanentFactor ?? 2,
          colabTeacherHours: parsed.colabTeacherHours ?? 3,
          psychoTransitoryFactor: parsed.psychoTransitoryFactor ?? 0.5,
          psychoPermanentFactor: parsed.psychoPermanentFactor ?? 1.0,
          otherTransitoryFactor: parsed.otherTransitoryFactor ?? 0.25,
          otherPermanentFactor: parsed.otherPermanentFactor ?? 0.75,
          coordHours: parsed.coordHours ?? 1.5
        };
      }
    } catch(e) {}
    return {
      baseEducatorHours: 10,
      educatorPermanentFactor: 2,
      colabTeacherHours: 3,
      psychoTransitoryFactor: 0.5,
      psychoPermanentFactor: 1.0,
      otherTransitoryFactor: 0.25,
      otherPermanentFactor: 0.75,
      coordHours: 1.5
    };
  })();
  
  // Active role for permissions (enforced by parent)
  const activeRole = externalActiveRole || 'Sostenedor';
  
  // Persisted state hooks
  const [pieRecords, setPieRecords] = useState<PIERecord[]>(initialPieLog && initialPieLog.length > 0 ? initialPieLog : []);

  useEffect(() => {
    getCollection<PIERecord>('pie_records').then(data => {
      if (data.length > 0) setPieRecords(data);
    });
  }, []);

  // Professionals State
  const [professionalList, setProfessionalList] = useState<PieProfessional[]>([]);

  useEffect(() => {
    getCollection<PieProfessional>('pie_professionals').then(data => {
      if (data.length > 0) setProfessionalList(data);
    });
  }, []);

  // Medical Documents State
  const [medicalDocs, setMedicalDocs] = useState<MedicalDoc[]>([]);

  useEffect(() => {
    getCollection<MedicalDoc>('pie_medical_docs').then(data => {
      if (data.length > 0) setMedicalDocs(data);
    });
  }, []);

  // Saved Mineduc Documents State (Chilean Ministry of Education Official Forms)
  const [mineducSavedDocs, setMineducSavedDocs] = useState<any[]>(() => {
    const loaded = localStorage.getItem('zenclass_saved_mineduc_docs_v1');
    if (loaded) return JSON.parse(loaded);
    return [];
  });

  // Active loaded Mineduc Document ID for editing
  const [loadedMineducDocId, setLoadedMineducDocId] = useState<string | null>(null);

  // Evaluations State
  const [evaluations, setEvaluations] = useState<EvaluationRecord[]>([]);

  useEffect(() => {
    getCollection<EvaluationRecord>('pie_evaluations').then(data => {
      if (data.length > 0) setEvaluations(data);
    });
  }, []);

  // Specialist Care Logs
  const [atenciones, setAtenciones] = useState<SpecialistCare[]>([]);

  useEffect(() => {
    getCollection<SpecialistCare>('pie_atenciones').then(data => {
      if (data.length > 0) setAtenciones(data);
    });
  }, []);

  // PAI plans State
  const [paiPlans, setPaiPlans] = useState<PAIPlan[]>([]);

  useEffect(() => {
    getCollection<PAIPlan>('pie_pai_plans').then(data => {
      if (data.length > 0) setPaiPlans(data);
    });
  }, []);

  // Registry of Medical Doctors
  const [doctorsList, setDoctorsList] = useState<MedicalDoctor[]>([]);

  useEffect(() => {
    getCollection<MedicalDoctor>('pie_doctors').then(data => {
      if (data.length > 0) setDoctorsList(data);
    });
  }, []);

  // Scheduled Appointments / Communications with Students and parents
  const [pieAppointments, setPieAppointments] = useState<PieAppointment[]>([]);

  useEffect(() => {
    getCollection<PieAppointment>('pie_appointments').then(data => {
      if (data.length > 0) setPieAppointments(data);
    });
  }, []);

  // Audit State
  const [auditLogs, setAuditLogs] = useState<PieAuditLog[]>(() => {
    const loaded = localStorage.getItem('zenclass_pie_audit_logs');
    if (loaded) return JSON.parse(loaded);
    return [];
  });

  // Synchronizers
  useEffect(() => {
    pieRecords.forEach(r => saveDocument('pie_records', r.id, r).catch(console.error));
  }, [pieRecords]);
  useEffect(() => {
    professionalList.forEach(p => saveDocument('pie_professionals', p.id, p).catch(console.error));
  }, [professionalList]);
  useEffect(() => {
    medicalDocs.forEach(d => saveDocument('pie_medical_docs', d.id, d).catch(console.error));
  }, [medicalDocs]);
  useEffect(() => {
    evaluations.forEach(e => saveDocument('pie_evaluations', e.id, e).catch(console.error));
  }, [evaluations]);
  useEffect(() => {
    atenciones.forEach(a => saveDocument('pie_atenciones', a.id, a).catch(console.error));
  }, [atenciones]);
  useEffect(() => {
    paiPlans.forEach(p => saveDocument('pie_pai_plans', p.studentId, p).catch(console.error));
  }, [paiPlans]);
  useEffect(() => {
    doctorsList.forEach(d => saveDocument('pie_doctors', d.id, d).catch(console.error));
  }, [doctorsList]);
  useEffect(() => {
    pieAppointments.forEach(a => saveDocument('pie_appointments', a.id, a).catch(console.error));
  }, [pieAppointments]);
  useEffect(() => {
    localStorage.setItem('zenclass_pie_audit_logs', JSON.stringify(auditLogs));
  }, [auditLogs]);

  useEffect(() => {
    localStorage.setItem('zenclass_saved_mineduc_docs_v1', JSON.stringify(mineducSavedDocs));
  }, [mineducSavedDocs]);

  // Tab control inside modules
  const [activeTab, setActiveTab] = useState<'dashboard' | 'nomina' | 'ficha' | 'recursos_humanos' | 'atenciones_pie' | 'agenda' | 'registro_medicos' | 'auditoria' | 'reportes' | 'documentos_mineduc' | 'config_notificaciones'>('dashboard');

  // Configuration panel for automatic evaluation notifications
  const [notifConfig, setNotifConfig] = useState<{
    daysBefore: number;
    frequency: 'daily' | 'weekly' | 'instant';
    recipients: {
      apoderados: boolean;
      estudiantes: boolean;
      especialistas: boolean;
      coordinadora: boolean;
    };
    channels: {
      email: boolean;
      push: boolean;
    };
  }>(() => {
    const saved = localStorage.getItem('zenclass_pie_notif_config');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        // remove sms if loaded
        if (parsed && parsed.channels) {
          delete parsed.channels.sms;
          return parsed;
        }
      } catch (e) {
        // fallback
      }
    }
    return {
      daysBefore: 3,
      frequency: 'daily',
      recipients: {
        apoderados: true,
        estudiantes: false,
        especialistas: true,
        coordinadora: true,
      },
      channels: {
        email: true,
        push: true,
      },
    };
  });

  const [simulationLogs, setSimulationLogs] = useState<{
    id: string;
    timestamp: string;
    recipient: string;
    recipientEmail: string;
    student: string;
    evaluationType: string;
    date: string;
    channel: string;
    status: string;
    message: string;
  }[]>(() => {
    const saved = localStorage.getItem('zenclass_pie_notif_sim_logs');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        // fallback
      }
    }
    return [];
  });

  useEffect(() => {
    localStorage.setItem('zenclass_pie_notif_config', JSON.stringify(notifConfig));
  }, [notifConfig]);

  useEffect(() => {
    localStorage.setItem('zenclass_pie_notif_sim_logs', JSON.stringify(simulationLogs));
  }, [simulationLogs]);

  // Interactive filters
  const [filterSearch, setFilterSearch] = useState('');
  const [filterCategory, setFilterCategory] = useState<'Todos' | 'Permanente' | 'Transitoria'>('Todos');
  const [filterDiagnosis, setFilterDiagnosis] = useState<'Todos' | 'TEA' | 'TDAH' | 'TEL' | 'FIL' | 'Otra'>('Todos');

  // Selected student for detailed ficha views
  const [selectedStudentId, setSelectedStudentId] = useState<string>(pieRecords[0]?.studentId || '');
  const detailedStudent = pieRecords.find(p => p.studentId === selectedStudentId);

  // Student details from main ERP database if matches
  const erpStudentDetail = enrollmentList.find(e => e.id === selectedStudentId || e.rut?.replace(/\./g, '').split('-')[0] === selectedStudentId);

  // Specialist form state
  const [showSpecialistForm, setShowSpecialistForm] = useState(false);
  const [specName, setSpecName] = useState('');
  const [specRut, setSpecRut] = useState('');
  const [specProfession, setSpecProfession] = useState<PieProfessional['profession']>('Profesor Diferencial');
  const [specSpecialty, setSpecSpecialty] = useState('');
  const [specRegistry, setSpecRegistry] = useState('');
  const [specHours, setSpecHours] = useState(30);

  // Add Admission PIE State
  const [showAddForm, setShowAddForm] = useState(false);
  const [formStudentId, setFormStudentId] = useState('');
  const [formDiagnosisType, setFormDiagnosisType] = useState<'Permanente' | 'Transitoria'>('Transitoria');
  const [formDiagnosticCode, setFormDiagnosticCode] = useState<'DEA' | 'TDAH' | 'FIL' | 'TEL' | 'TEA' | 'Discapacidad Intelectual' | 'Otra'>('TDAH');
  const [formSpecialist, setFormSpecialist] = useState('');
  const [formHours, setFormHours] = useState(8);
  const [formPaciNote, setFormPaciNote] = useState('');

  // Medical Document Upload form
  const [showDocForm, setShowDocForm] = useState(false);
  const [docTitle, setDocTitle] = useState('');
  const [docType, setDocType] = useState<MedicalDoc['docType']>('Certificado Médico');
  const [docIssueDate, setDocIssueDate] = useState(new Date().toISOString().split('T')[0]);
  const [docExpiryDate, setDocExpiryDate] = useState(new Date(Date.now() + 180 * 24 * 3600 * 1000).toISOString().split('T')[0]);
  const [docIssuer, setDocIssuer] = useState('');
  const [docInstitution, setDocInstitution] = useState('');

  // Atenciones Form state
  const [showAtencionForm, setShowAtencionForm] = useState(false);
  const [atDate, setAtDate] = useState(new Date().toISOString().split('T')[0]);
  const [atStart, setAtStart] = useState('09:00');
  const [atEnd, setAtEnd] = useState('10:00');
  const [atType, setAtType] = useState<SpecialistCare['careType']>('Individual');
  const [atObjectives, setAtObjectives] = useState('');
  const [atActivities, setAtActivities] = useState('');
  const [atResults, setAtResults] = useState('');
  const [atSignRut, setAtSignRut] = useState('');

  // Doctor form states
  const [drName, setDrName] = useState('');
  const [drRut, setDrRut] = useState('');
  const [drSpecialty, setDrSpecialty] = useState('Neuropediatra');
  const [drRegistry, setDrRegistry] = useState('');
  const [drEmail, setDrEmail] = useState('');
  const [drPhone, setDrPhone] = useState('');
  const [drInstitution, setDrInstitution] = useState('');
  const [showDrForm, setShowDrForm] = useState(false);

  // Appointment/comunicaciones form states
  const [appStudentId, setAppStudentId] = useState('');
  const [appProfId, setAppProfId] = useState('PIE-PRO-1');
  const [appDate, setAppDate] = useState('');
  const [appTime, setAppTime] = useState('');
  const [appType, setAppType] = useState<'Cita Estudiante' | 'Entrevista Apoderado'>('Cita Estudiante');
  const [appMessage, setAppMessage] = useState('');
  const [showAppForm, setShowAppForm] = useState(false);

  // Reports and fiscalization generator states
  const [repType, setRepType] = useState<'ficha_completa' | 'atenciones' | 'paci_adecuaciones' | 'informe_psico' | 'ficha_medica' | 'derivacion' | 'ficha_apoderado' | 'superintendencia'>('ficha_completa');
  const [repCustomDate, setRepCustomDate] = useState('2026-06-14');
  const [repResolution, setRepResolution] = useState('Ej: Dictamen de Ingreso N° 123-2026');
  const [repSignProf, setRepSignProf] = useState('Ej: Juan Pérez - Coordinador PIE');
  const [repWatermark, setRepWatermark] = useState('COPIA DE EJEMPLO - DOCUMENTO DE PRUEBA');
  const [isGeneratingRep, setIsGeneratingRep] = useState(false);
  const [repProgress, setRepProgress] = useState(0);
  const [repLogs, setRepLogs] = useState<string[]>([]);

  // Helpers for offical compilations & print isolation
  const getDynamicHTMLContent = (): string => {
    const element = document.getElementById('certificate-print-area');
    const contentHtml = element ? element.innerHTML : '';
    return `
      <!DOCTYPE html>
      <html lang="es">
      <head>
        <meta charset="UTF-8">
        <title>Expediente Oficial Compilado PIE</title>
        <script src="https://cdn.tailwindcss.com"></script>
        <style>
          @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap');
          body {
            font-family: 'Inter', sans-serif;
            background-color: #f8fafc;
            padding: 3rem 1rem;
          }
          #print-wrapper {
            background: white;
            border: 1px solid #cbd5e1;
            padding: 3rem;
            max-width: 800px;
            margin: 0 auto;
            border-radius: 0.75rem;
            box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.1);
            position: relative;
            min-height: 1000px;
          }
          @media print {
            body {
              background: white;
              padding: 0;
            }
            #print-wrapper {
              border: none;
              box-shadow: none;
              padding: 0;
              max-width: 100%;
            }
          }
        </style>
      </head>
      <body>
        <div id="print-wrapper">
          ${contentHtml}
        </div>
      </body>
      </html>
    `;
  };

  const printIsolatedDocument = () => {
    const originalTitle = document.title;
    document.title = `REPORTE_PIE_${detailedStudent?.studentName || ''}`.toUpperCase();
    
    // Create temporary print style element
    const style = document.createElement('style');
    style.id = 'temp-print-style';
    style.innerHTML = `
      @media print {
        body {
          background-color: white !important;
          color: black !important;
        }
        /* Hide everything */
        body > *:not(#temp-print-wrapper) {
          display: none !important;
        }
        #temp-print-wrapper {
          display: block !important;
          position: absolute;
          left: 0;
          top: 0;
          width: 100%;
          padding: 0;
          margin: 0;
          background: white;
          font-family: system-ui, sans-serif;
        }
      }
    `;
    document.head.appendChild(style);

    const printArea = document.getElementById('certificate-print-area');
    if (printArea) {
      const container = document.createElement('div');
      container.id = 'temp-print-wrapper';
      container.innerHTML = printArea.innerHTML;
      document.body.appendChild(container);

      // Trigger standard system print in sandboxed iframe environment safely
      window.print();

      // Clean up after print dialog is closed or accepted
      setTimeout(() => {
        const styleNode = document.getElementById('temp-print-style');
        if (styleNode) styleNode.remove();
        
        const wrapperNode = document.getElementById('temp-print-wrapper');
        if (wrapperNode) wrapperNode.remove();
        
        document.title = originalTitle;
      }, 500);
    }
  };

  // AI Adaptations / Advisors
  const [generatingAI, setGeneratingAI] = useState(false);
  const [aiResult, setAiResult] = useState<string | null>(null);
  const [aiError, setAiError] = useState<string | null>(null);

  // Calculator/Simulation custom states for PIE team
  const [simCourses, setSimCourses] = useState<SimCourse[]>(() => {
    const loaded = localStorage.getItem('zenclass_sim_courses');
    if (loaded) {
      try {
        const parsed = JSON.parse(loaded);
        // Ensure legacy data is upgraded if missing some of the new modalities
        if (parsed.length > 0) return parsed;
      } catch (e) {
        console.error(e);
      }
    }
    return [];
  });
  const [selectedSimCourseId, setSelectedSimCourseId] = useState<string>('');
  const [simActiveTab, setSimActiveTab] = useState<'actual' | 'simulador'>('actual');
  const [showSimExceptions, setShowSimExceptions] = useState(false);

  const [selectedAllocProfId, setSelectedAllocProfId] = useState<string>('PIE-PRO-1');
  const [allocCourses, setAllocCourses] = useState<string[]>([]);
  const [allocStudents, setAllocStudents] = useState<string[]>([]);

  // Active courses list for PIE specialist assignment
  const [pieCourseList, setPieCourseList] = useState<string[]>(() => {
    const loaded = localStorage.getItem('zenclass_pie_active_courses_v5');
    if (loaded) return JSON.parse(loaded);
    
    const initialList: string[] = [];
    if (courses && courses.length > 0) {
      courses.forEach(c => {
        if (c.name && !initialList.includes(c.name)) {
          initialList.push(c.name);
        }
      });
    }
    // Only use created/configured courses
    return initialList;
  });

  const [newPieCourseInput, setNewPieCourseInput] = useState('');

  // Save changes
  useEffect(() => {
    localStorage.setItem('zenclass_pie_active_courses_v5', JSON.stringify(pieCourseList));
  }, [pieCourseList]);

  // Sync assignment checkboxes when selected specialist changes
  useEffect(() => {
    const prof = professionalList.find(p => p.id === selectedAllocProfId);
    if (prof) {
      setAllocCourses(prof.assignedCourses || []);
      setAllocStudents(prof.assignedStudentIds || []);
    }
  }, [selectedAllocProfId, professionalList]);

  // Sync simulator state to localStorage
  useEffect(() => {
    localStorage.setItem('zenclass_sim_courses', JSON.stringify(simCourses));
  }, [simCourses]);

  // Auditor Logger Helper
  const addAuditLog = (action: string, details: string) => {
    const newLog: PieAuditLog = {
      id: `LOG-${Date.now().toString().slice(-4)}`,
      user: currentUserName || 'Usuario ERP',
      role: activeRole,
      action,
      details,
      timestamp: new Date().toISOString().replace('T', ' ').slice(0, 16)
    };
    setAuditLogs(prev => [newLog, ...prev]);
  };

  // Add Alumno PIE Submit
  const handleAddPieSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formStudentId) return;

    // Resolve name
    const matchesEnroll = enrollmentList.find(en => en.id === formStudentId);
    let resolvedName = 'Alumno No Matriculado';
    let resolvedGrade = 'Sin Curso';
    if (matchesEnroll) {
      resolvedName = matchesEnroll.studentName || 'Alumno Matriculado';
      resolvedGrade = `${matchesEnroll.descGrado || ''} ${matchesEnroll.letraCurso || ''}`.trim() || 'Sin Curso';
    } else {
      const altStudent = students.find(s => s.id === formStudentId);
      if (altStudent) {
        resolvedName = altStudent.name;
        resolvedGrade = altStudent.grade;
      }
    }

    const newRec: PIERecord = {
      id: `PIE-${(pieRecords.length + 1).toString().padStart(3, '0')}`,
      studentId: formStudentId,
      studentName: resolvedName,
      grade: resolvedGrade,
      diagnosisType: formDiagnosisType,
      diagnosticCode: formDiagnosticCode,
      specialistName: formSpecialist || 'Especialista General',
      weeklyHours: Number(formHours),
      individualPlanStatus: 'En Evaluación',
      paciProgressNote: formPaciNote || 'Plan pedagógico en proceso de diseño.',
      lastEvaluationDate: new Date().toISOString().split('T')[0]
    };

    setPieRecords(prev => [...prev, newRec]);
    addAuditLog('Ingreso Alumno PIE', `Agregado alumno ${(resolvedName)} con diagnóstico ${formDiagnosticCode}`);

    // Create a scaffold PAI Plan too
    const scaffoldPAI: PAIPlan = {
      studentId: formStudentId,
      generalObjectives: `Apoyar el tránsito y aprendizaje en asignaturas transversales para ${resolvedName} fundamentado en NEE ${formDiagnosisType}`,
      specificObjectives: 'Desarrollados por diferencial',
      strategies: 'Medidas de acceso aula común',
      curricularAdaptations: formPaciNote,
      responsibles: formSpecialist,
      indicators: 'Evaluación formativa mensual',
      currentAdvance: 10,
      status: 'Creado'
    };
    setPaiPlans(prev => [...prev, scaffoldPAI]);

    setShowAddForm(false);
    setSelectedStudentId(formStudentId);
    setFormPaciNote('');
  };

  // Add Specialist Submit
  const handleAddSpecialistSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!specName || !specRut) return;

    const newSpec: PieProfessional = {
      id: `PIE-PRO-${professionalList.length + 1}`,
      name: specName,
      rut: specRut,
      profession: specProfession,
      specialty: specSpecialty || 'Educación Diferencial',
      nationalRegistryNum: specRegistry || 'N/A',
      contractedHours: Number(specHours),
      executedHours: 0,
      assignedCourses: []
    };

    setProfessionalList(prev => [...prev, newSpec]);
    addAuditLog('Contratación Directa Profesional', `Agregado especialista ${specName} con rol ${specProfession}`);
    
    // Clear forms
    setSpecName('');
    setSpecRut('');
    setSpecSpecialty('');
    setSpecRegistry('');
    setShowSpecialistForm(false);
  };

  // Assign professional to courses and students
  const handleAssignProfessional = (profId: string, courses: string[], studentIds: string[]) => {
    setProfessionalList(prev => prev.map(p => {
      if (p.id === profId) {
        return {
          ...p,
          assignedCourses: courses,
          assignedStudentIds: studentIds
        };
      }
      return p;
    }));
    
    const prof = professionalList.find(p => p.id === profId);
    if (prof) {
      addAuditLog('Asignación de Profesional', `Actualizadas asignaciones de establecimiento: ${courses.length} cursos y ${studentIds.length} alumnos para ${prof.name}`);
    }
  };

  // Add Doctors Submit
  const handleAddDoctorSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!drName || !drRut) {
      alert('Por favor complete el Nombre y el RUT obligatorio del facultativo clínico.');
      return;
    }
    const newDr: MedicalDoctor = {
      id: `DR-${(doctorsList.length + 1).toString().padStart(3, '0')}`,
      name: drName,
      rut: drRut,
      specialty: drSpecialty,
      nationalRegistryNum: drRegistry || 'N/A',
      email: drEmail || 'contacto@minsal.cl',
      phone: drPhone || '+56 9 9999 9999',
      institution: drInstitution || 'Establecimiento de Salud Público'
    };
    setDoctorsList(prev => [...prev, newDr]);
    addAuditLog('Registro Médico Externo', `Se registró al profesional médico habilitante ${drName}, especialidad ${drSpecialty}.`);
    
    // Clear forms
    setDrName('');
    setDrRut('');
    setDrSpecialty('Neuropediatra');
    setDrRegistry('');
    setDrEmail('');
    setDrPhone('');
    setDrInstitution('');
    setShowDrForm(false);
    alert(`Profesional Médico habilitante ${newDr.name} registrado con éxito.`);
  };

  // Add Appointment/Comunicacion Submit
  const handleAddAppointmentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!appStudentId || !appProfId || !appDate || !appTime) {
      alert('Por favor complete todos los campos obligatorios correspondientes.');
      return;
    }
    const student = pieRecords.find(r => r.studentId === appStudentId);
    const prof = professionalList.find(p => p.id === appProfId);
    if (!student || !prof) return;

    const newApp: PieAppointment = {
      id: `APP-${(pieAppointments.length + 1).toString().padStart(3, '0')}`,
      studentId: appStudentId,
      studentName: student.studentName,
      apoderadoName: student.studentName.split(' ')[0] + ' ' + (student.studentName.split(' ').slice(-1)[0] || 'Silva') + ' (Apoderado)', // parent
      professionalId: appProfId,
      professionalName: prof.name,
      date: appDate,
      time: appTime,
      type: appType,
      status: 'Programada',
      messageText: appMessage || `Se ha agendado una convocatoria para cita de co-formación clínica y PIE el día ${appDate} a las ${appTime}.`
    };

    setPieAppointments(prev => [...prev, newApp]);
    addAuditLog('Agendamiento de Cita', `Programada cita del tipo ${appType} con el alumno ${student.studentName} para el especialista ${prof.name}`);
    
    // Clear
    setAppStudentId('');
    setAppDate('');
    setAppTime('');
    setAppMessage('');
    setShowAppForm(false);
    alert(`Citación/Comunicación registrada y despachada exitosamente al perfil de ${newApp.studentName} y su respectivo apoderado.`);
  };

  // HELPER FUNCTIONS FOR CONFIGURACIÓN DE NOTIFICACIONES PIE
  const getUpcomingEvaluations = () => {
    const list: {
      id: string;
      studentId: string;
      studentName: string;
      diagnosticCode: string;
      type: string;
      date: string;
      daysRemaining: number;
      recipientContact: string;
      professionalName: string;
    }[] = [];

    const today = new Date('2026-06-22');

    // 1. From pieRecords Decreto 170 anual re-evaluations
    pieRecords.forEach(rec => {
      const baseDate = new Date(rec.lastEvaluationDate || '2025-08-15');
      let nextDate = new Date(baseDate);
      nextDate.setFullYear(baseDate.getFullYear() + 1);
      
      if (nextDate < today) {
        nextDate = new Date('2026-08-15');
      }

      const timeDiff = nextDate.getTime() - today.getTime();
      const daysDiff = Math.ceil(timeDiff / (1000 * 3600 * 24));

      const erp = enrollmentList.find(e => e.id === rec.studentId || e.studentName === rec.studentName);
      const tutorName = erp?.tutorName || 'Apoderado Titular';
      const tutorPhone = erp?.tutorPhone || '+56 9 8452 1192';

      list.push({
        id: `EV-D170-${rec.id}`,
        studentId: rec.studentId,
        studentName: rec.studentName,
        diagnosticCode: rec.diagnosticCode,
        type: 'Reevaluación Integral Anual (Decreto 170)',
        date: nextDate.toISOString().split('T')[0],
        daysRemaining: daysDiff,
        recipientContact: `${tutorName} (${tutorPhone})`,
        professionalName: rec.specialistName || 'Coordinadora PIE'
      });
    });

    // 2. From pieAppointments
    pieAppointments.forEach(app => {
      const appDate = new Date(app.date);
      if (appDate >= today) {
        const timeDiff = appDate.getTime() - today.getTime();
        const daysDiff = Math.ceil(timeDiff / (1000 * 3600 * 24));
        list.push({
          id: `EV-APP-${app.id}`,
          studentId: app.studentId,
          studentName: app.studentName,
          diagnosticCode: 'PIE',
          type: `Citación / Convocatoria: ${app.type}`,
          date: app.date,
          daysRemaining: daysDiff,
          recipientContact: app.apoderadoName,
          professionalName: app.professionalName
        });
      }
    });

    // 3. From medicalDocs
    medicalDocs.forEach(doc => {
      const expDate = new Date(doc.expiryDate);
      if (expDate >= today) {
        const timeDiff = expDate.getTime() - today.getTime();
        const daysDiff = Math.ceil(timeDiff / (1000 * 3600 * 24));
        const student = pieRecords.find(p => p.studentId === doc.studentId);
        if (student) {
          list.push({
            id: `EV-MED-${doc.id}`,
            studentId: doc.studentId,
            studentName: student.studentName,
            diagnosticCode: student.diagnosticCode,
            type: `Actualización de Informe: ${doc.docType}`,
            date: doc.expiryDate,
            daysRemaining: daysDiff,
            recipientContact: 'Médico Tratante / Apoderado',
            professionalName: doc.issuerProfessional || 'Neurólogo Habilitante'
          });
        }
      }
    });

    return list.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  };

  const handleSaveNotifConfig = (e: React.FormEvent) => {
    e.preventDefault();
    localStorage.setItem('zenclass_pie_notif_config', JSON.stringify(notifConfig));
    addAuditLog('Ajustes de Notificaciones', `Parámetros actualizados: antelación ${notifConfig.daysBefore} días, frecuencia ${notifConfig.frequency}`);
    alert('Configuración de Notificaciones PIE guardada exitosamente. Se reajustaron los envíos automáticos según los nuevos parámetros.');
  };

  const handleTriggerBatchSimulation = () => {
    const upcoming = getUpcomingEvaluations();
    if (upcoming.length === 0) {
      alert('No se detectaron próximas evaluaciones escolarizadas en la agenda para notificar.');
      return;
    }

    let logsAdded = 0;
    const newLogs = [...simulationLogs];

    upcoming.forEach(evalu => {
      // Send to Apoderado if checked
      if (notifConfig.recipients.apoderados) {
        const student = pieRecords.find(p => p.studentId === evalu.studentId);
        const erp = enrollmentList.find(e => e.id === evalu.studentId);
        const email = erp?.tutorEmail || 'ejemplo.apoderado@correo.cl';
        const apoderado = erp?.tutorName || 'Apoderado Titular';
        
        const subject = `📅 [ZenClass PIE] Recordatorio de Próxima Evaluación: ${evalu.studentName}`;
        const template = `Estimado(a) ${apoderado},
        
Le recordamos que según planificación del Programa de Integración Escolar (PIE) y Decreto 170, el estudiante ${evalu.studentName} (${evalu.diagnosticCode}) tiene programada la siguiente sesión:

• Actividad / Tipo: ${evalu.type}
• Fecha Programada: ${evalu.date}
• Especialista Asignado: ${evalu.professionalName}

Esta evaluación nos permite monitorear y actualizar sus adecuaciones curriculares individuales. Agradecemos su puntualidad.

Atentamente,
Coordinación de Proyecto de Integración (PIE)
${schoolName}`;

        if (notifConfig.channels.email) {
          sendSimulatedEmail(email, subject, template, "");
          newLogs.unshift({
            id: `LOG-${Math.floor(10000 + Math.random() * 90000)}`,
            timestamp: new Date().toLocaleString('es-CL'),
            recipient: `${apoderado} (Apoderado)`,
            recipientEmail: email,
            student: evalu.studentName,
            evaluationType: evalu.type,
            date: evalu.date,
            channel: 'Correo Electrónico',
            status: 'Entregado 🟢',
            message: template,
          });
          logsAdded++;
        }

        if (notifConfig.channels.push) {
          newLogs.unshift({
            id: `LOG-${Math.floor(10000 + Math.random() * 90000)}`,
            timestamp: new Date().toLocaleString('es-CL'),
            recipient: `${apoderado} (Apoderado - Portal ZenClass)`,
            recipientEmail: 'Notificación Interna',
            student: evalu.studentName,
            evaluationType: evalu.type,
            date: evalu.date,
            channel: 'Alerta Interna ZenClass',
            status: 'Publicado 🔵',
            message: `🔔 ALERTA DE PORTAL APODERADOS:\nSu pupilo(a) ${evalu.studentName} registra una sesión académica (${evalu.type}) con el especialista ${evalu.professionalName} fijada para el día ${evalu.date}. Por favor confirme asistencia ingresando al aula virtual.`,
          });
          logsAdded++;
        }
      }

      // Send to Especialistas
      if (notifConfig.recipients.especialistas) {
        const email = 'ejemplo.especialista@correo.cl';
        const subject = `🧠 [PIE Planificación] Turno de Evaluación Multidisciplinaria: ${evalu.studentName}`;
        const template = `Estimado(a) Colega ${evalu.professionalName},
        
Se le notifica que se encuentra en agenda la evaluación multidisciplinaria correspondiente para el estudiante:

• Estudiante PIE: ${evalu.studentName} (${evalu.diagnosticCode})
• Tipo de Evaluación: ${evalu.type}
• Fecha Límite de Registro: ${evalu.date}

Por favor, proceda a preparar las pruebas estandarizadas (Decreto 170 y Decreto 83) y registrar los documentos correspondientes en el portal ZenClass.

Atentamente,
Coordinación Técnica PIE`;

        if (notifConfig.channels.email) {
          sendSimulatedEmail(email, subject, template, "");
          newLogs.unshift({
            id: `LOG-${Math.floor(10000 + Math.random() * 90000)}`,
            timestamp: new Date().toLocaleString('es-CL'),
            recipient: `${evalu.professionalName} (Especialista PIE)`,
            recipientEmail: email,
            student: evalu.studentName,
            evaluationType: evalu.type,
            date: evalu.date,
            channel: 'Correo Electrónico',
            status: 'Entregado 🟢',
            message: template,
          });
          logsAdded++;
        }

        if (notifConfig.channels.push) {
          newLogs.unshift({
            id: `LOG-${Math.floor(10000 + Math.random() * 90000)}`,
            timestamp: new Date().toLocaleString('es-CL'),
            recipient: `${evalu.professionalName} (Especialista PIE - Portal Docente)`,
            recipientEmail: 'Notificación Interna',
            student: evalu.studentName,
            evaluationType: evalu.type,
            date: evalu.date,
            channel: 'Alerta Interna ZenClass',
            status: 'Publicado 🔵',
            message: `🔔 ALERTA DE PLANIFICACIÓN PIE:\nColega, prepare el material de evaluación integral para ${evalu.studentName} (${evalu.diagnosticCode}). Fecha límite: ${evalu.date}.`,
          });
          logsAdded++;
        }
      }

      // Send to Coordinadora
      if (notifConfig.recipients.coordinadora) {
        const email = 'ejemplo.coordinador@correo.cl';
        const subject = `📊 [PIE Control] Reporte de Alarma de Plazo: ${evalu.studentName}`;
        const template = `Estimado Coordinador PIE,
        
Se ha despachado una alerta automática de reevaluación pendiente para el estudiante ${evalu.studentName} (${evalu.diagnosticCode}).

Alerta fijada a los ${notifConfig.daysBefore} días de antelación.
Fecha Límite: ${evalu.date}

Favor velar por la recolección del Formulario Único del Mineduc de forma satisfactoria.

Soporte Escolar ZenClass`;

        if (notifConfig.channels.email) {
          sendSimulatedEmail(email, subject, template, "");
          newLogs.unshift({
            id: `LOG-${Math.floor(10000 + Math.random() * 90000)}`,
            timestamp: new Date().toLocaleString('es-CL'),
            recipient: 'Ej: Juan Pérez (Coordinador PIE)',
            recipientEmail: email,
            student: evalu.studentName,
            evaluationType: evalu.type,
            date: evalu.date,
            channel: 'Correo Electrónico',
            status: 'Notificado 🟢',
            message: template,
          });
          logsAdded++;
        }

        if (notifConfig.channels.push) {
          newLogs.unshift({
            id: `LOG-${Math.floor(10000 + Math.random() * 90000)}`,
            timestamp: new Date().toLocaleString('es-CL'),
            recipient: 'Ej: Juan Pérez (Coordinador PIE - Portal Interno)',
            recipientEmail: 'Notificación Interna',
            student: evalu.studentName,
            evaluationType: evalu.type,
            date: evalu.date,
            channel: 'Alerta Interna ZenClass',
            status: 'Publicado 🔵',
            message: `🔔 REPORTE DE GESTIÓN PIE:\nAlerta automática despachada para el estudiante ${evalu.studentName}. Plazo máximo de recopilación de antecedentes fijada para el ${evalu.date}.`,
          });
          logsAdded++;
        }
      }
    });

    setSimulationLogs(newLogs);
    addAuditLog('Despacho Notificaciones', `Lanzamiento por lote para ${upcoming.length} evaluaciones correspondientes.`);
    alert(`⚡ Envío por Lote Completado: Se han generado y despachado ${logsAdded} notificaciones correspondientes a las próximas evaluaciones oficiales en el sistema.`);
  };

  const handleTriggerSingleNotification = (evalu: any) => {
    const newLogs = [...simulationLogs];
    const erp = enrollmentList.find(e => e.id === evalu.studentId);
    const email = erp?.tutorEmail || 'ejemplo.apoderado@correo.cl';
    const apoderado = erp?.tutorName || 'Apoderado Titular';
    let added = 0;

    const subject = `📅 [ZenClass PIE] Recordatorio de Próxima Evaluación: ${evalu.studentName}`;
    const template = `Estimado(a) ${apoderado},
    
Le recordamos que de acuerdo a las fechas del Programa de Integración Escolar (PIE), el estudiante ${evalu.studentName} (${evalu.diagnosticCode}) tiene programada su '${evalu.type}' para el día ${evalu.date}.

Agradecemos que asista con el alumno para la entrevista formativa con ${evalu.professionalName} y firme los informes requeridos por Decreto 170.

Atentamente,
Programa de Integración Escolar PIE
${schoolName}`;

    if (notifConfig.channels.email) {
      sendSimulatedEmail(email, subject, template, "");

      newLogs.unshift({
        id: `LOG-${Math.floor(10000 + Math.random() * 90000)}`,
        timestamp: new Date().toLocaleString('es-CL'),
        recipient: `${apoderado} (Apoderado)`,
        recipientEmail: email,
        student: evalu.studentName,
        evaluationType: evalu.type,
        date: evalu.date,
        channel: 'Correo Electrónico',
        status: 'Entregado 🟢',
        message: template,
      });
      added++;
    }

    if (notifConfig.channels.push) {
      newLogs.unshift({
        id: `LOG-${Math.floor(10000 + Math.random() * 90000)}`,
        timestamp: new Date().toLocaleString('es-CL'),
        recipient: `${apoderado} (Apoderado - Portal)`,
        recipientEmail: 'Notificación Interna',
        student: evalu.studentName,
        evaluationType: evalu.type,
        date: evalu.date,
        channel: 'Alerta Interna ZenClass',
        status: 'Publicado 🔵',
        message: `🔔 ALERTA APODERADOS: Recordatorio de sesión académica programada para el estudiante ${evalu.studentName}. Actividad: ${evalu.type}. Fecha: ${evalu.date}. Profesional: ${evalu.professionalName}.`,
      });
      added++;
    }

    setSimulationLogs(newLogs);
    addAuditLog('Notificación Alumno', `Despachada recordatorio individual para el alumno ${evalu.studentName}`);
    alert(`📬 Recordatorio individual despachado exitosamente${notifConfig.channels.email ? ` (Correo oficial enviado a ${email})` : ''}${notifConfig.channels.push ? ' e incorporado al tablón de avisos de ZenClass.' : '.'} El log ha quedado registrado en el buzón transaccional de salida abajo.`);
  };

  // Save Medical Doc
  const handleAddDocSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!docTitle || !selectedStudentId) return;

    const expiresSoon = new Date(docExpiryDate).getTime() - Date.now() < 30 * 24 * 3600 * 1000;
    const isExpired = new Date(docExpiryDate).getTime() < Date.now();
    const status: MedicalDoc['status'] = isExpired ? 'Vencido' : expiresSoon ? 'Próximo a Vencer' : 'Vigente';

    const newDoc: MedicalDoc = {
      id: `DOC-${Date.now().toString().slice(-3)}`,
      studentId: selectedStudentId,
      title: docTitle,
      docType,
      issueDate: docIssueDate,
      expiryDate: docExpiryDate,
      issuerProfessional: docIssuer,
      institution: docInstitution,
      status
    };

    setMedicalDocs(prev => [...prev, newDoc]);
    addAuditLog('Carga Expediente Médico', `Cargado documento ${docTitle} para el estudiante`);
    setShowDocForm(false);
    setDocTitle('');
    setDocIssuer('');
    setDocInstitution('');
  };

  // Add intervention attention log with digital signature
  const handleAddAtencionSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!atObjectives || !atActivities || !selectedStudentId) return;

    // Calculate duration
    const [hStart, mStart] = atStart.split(':').map(Number);
    const [hEnd, mEnd] = atEnd.split(':').map(Number);
    let diffMins = (hEnd * 60 + mEnd) - (hStart * 60 + mStart);
    if (diffMins <= 0) diffMins = 45; // Default block

    const activePres = professionalList.find(p => p.rut === atSignRut) || professionalList[0];
    const newAt: SpecialistCare = {
      id: `AT-${Date.now().toString().slice(-4)}`,
      studentId: selectedStudentId,
      date: atDate,
      startTime: atStart,
      endTime: atEnd,
      durationMinutes: diffMins,
      careType: atType,
      objectives: atObjectives,
      activities: atActivities,
      resultsObserved: atResults || 'Comportamiento cooperador y buena respuesta formativa',
      specialistName: activePres ? activePres.name : 'Profesional PIE Autenticado',
      specialistRut: atSignRut || 'FUT-SIGN-12',
      signatureBase64: 'DigitalSigned_ChileRutAuth_Approved'
    };

    setAtenciones(prev => [...prev, newAt]);
    addAuditLog('Firma Atención Clínica', `Registrada intervención por ${newAt.specialistName} de ${diffMins} min.`);
    
    // Increment executed hours of professional
    if (activePres) {
      setProfessionalList(prev => prev.map(p => p.id === activePres.id ? { ...p, executedHours: p.executedHours + Math.ceil(diffMins / 60) } : p));
    }

    setShowAtencionForm(false);
    setAtObjectives('');
    setAtActivities('');
    setAtResults('');
  };

  // AI Copilot advisors: Call real Gemini advisor endpoints on server!
  const triggerAICura = async (promptMsg: string) => {
    setGeneratingAI(true);
    setAiResult(null);
    setAiError(null);
    try {
      setAiResult("La asistencia de inteligencia artificial (Hermes) ha sido deshabilitada en este módulo.");
      addAuditLog('Asistente IA Decreto 83', `Solicitud de pauta cancelada (AI offline)`);
    } catch (err: any) {
      setAiError(err.message || 'Error.');
    } finally {
      setGeneratingAI(false);
    }
  };

  const handleGeneratePAI_AI = () => {
    if (!detailedStudent) return;
    const promptMsg = `Diseña una propuesta de PLAN DE APOYO INDIVIDUAL (PAI) formal bajo directrices Decreto 83 MINEDUC Chile.
    Estudiante: ${detailedStudent.studentName}
    Necesidad Educativa: ${detailedStudent.diagnosisType} (Código: ${detailedStudent.diagnosticCode})
    Detalles diagnósticos: "${detailedStudent.paciProgressNote}"
    Redacta un esquema con:
    1. Propósitos y Objetivos Específicos para planificar con el equipo directivo.
    2. Estrategias de mediación en Aula Regular (donde asiste el alumno).
    3. Criterios de evaluación formativa de aprendizajes.
    Escribe de forma formal y estructurada en Chile español.`;
    triggerAICura(promptMsg);
  };

  const handleGenerateMedicalAssessmentAI = () => {
    if (!detailedStudent) return;
    const promptMsg = `Desarrolla un modelo de pauta evaluativa clínica psicopedagógica sugerida para el diagnóstico ${detailedStudent.diagnosticCode} de ${detailedStudent.studentName}.
    Explica qué instrumentos nacionales estandarizados en Chile (como WISC-V, EVALÚA, TEVI-R, PEFE o similares según corresponda) se recomiendan para reevaluación diagnóstica según Decreto 170.`;
    triggerAICura(promptMsg);
  };

  const handleGenerateInformReportAI = () => {
    if (!detailedStudent) return;
    const promptMsg = `Genera un INFORME PIE DE SÍNTESIS SEMESTRAL Y RECOMENDACIONES para el Centro Educativo y el Apoderado.
    Estudiante: ${detailedStudent.studentName}
    RBD Escuela: 40115
    Diagnóstico: ${detailedStudent.diagnosticCode}
    Progreso actual: ${detailedStudent.paciProgressNote}
    Escribe un informe oficial de 4 secciones con firmas simuladas del psicólogo y del director.`;
    triggerAICura(promptMsg);
  };

  // Filter lists of active patients
  const displayedRecords = pieRecords.filter(r => {
    const matchesSearch = r.studentName.toLowerCase().includes(filterSearch.toLowerCase()) || r.weeklyHours.toString() === filterSearch;
    const matchesCat = filterCategory === 'Todos' || r.diagnosisType === filterCategory;
    const matchesDiag = filterDiagnosis === 'Todos' || r.diagnosticCode === filterDiagnosis;
    return matchesSearch && matchesCat && matchesDiag;
  });

  // Calculate high-level Statistics
  const totalPie = pieRecords.length;
  const filterPerm = pieRecords.filter(r => r.diagnosisType === 'Permanente').length;
  const filterTrans = pieRecords.filter(r => r.diagnosisType === 'Transitoria').length;
  const totalHoursContracted = professionalList.reduce((acc, p) => acc + p.contractedHours, 0);
  const totalHoursExecuted = professionalList.reduce((acc, p) => acc + p.executedHours, 0) + atenciones.reduce((acc, a) => acc + Math.ceil(a.durationMinutes / 60), 0);

  // Active alarms count
  const vencidosCount = medicalDocs.filter(d => d.status === 'Vencido').length;
  const proximosCount = medicalDocs.filter(d => d.status === 'Próximo a Vencer').length;
  const pendingAtenciones = displayedRecords.filter(r => r.individualPlanStatus === 'En Evaluación').length;

  // Render role layout warnings & permissions
  const canModifyGlobal = activeRole === 'Sostenedor' || activeRole === 'Director' || activeRole === 'Coordinador PIE';
  const canLogInterventions = activeRole === 'EspecialistaPIE' || activeRole === 'Coordinador PIE';
  const isFamilyRole = activeRole === 'Apoderado' || activeRole === 'Estudiante';

  return (
    <div className="w-full text-slate-800 font-sans" id="pie-root-module">

      {/* activePeriod status alert banner */}
      {(() => {
        const yrNum = Number(selectedPeriod);
        if (isNaN(yrNum)) return null;

        const savedOfficial = localStorage.getItem('official_active_period');
        let presentPeriodNum = 2026;
        if (savedOfficial) {
          presentPeriodNum = Number(savedOfficial);
        } else {
          try {
            const raw = localStorage.getItem('school_period_parameters');
            if (raw) {
              const parsed = JSON.parse(raw);
              const openPeriods = Object.keys(parsed).filter(yr => parsed[yr]?.status !== 'Cerrado');
              if (openPeriods.length > 0) {
                presentPeriodNum = Number(openPeriods.sort().reverse()[0]);
              }
            }
          } catch (e) {}
        }

        let pLabel = "";
        let pDesc = "";
        let pToneClass = "";
        let pIconStr = "";
        if (yrNum === presentPeriodNum) {
          pLabel = `PIE Activo - Año Escolar Activo (${presentPeriodNum})`;
          pDesc = `Bajo control del Programa de Integración Escolar del periodo lectivo oficial ${presentPeriodNum}. Los planes individuales correspondientes se evalúan conforme a decretos chilenos.`;
          pToneClass = "bg-indigo-50 border-indigo-200 text-indigo-900";
          pIconStr = "🏛️";
        } else if (yrNum > presentPeriodNum) {
          pLabel = `PIE: Planificación Año Siguiente: ${selectedPeriod}`;
          pDesc = `Visualizando base de datos del programa especial para el año escolar futuro ${selectedPeriod}. Toda alta médica, registro de atenciones o planificaciones se guardan por separado.`;
          pToneClass = "bg-emerald-50 border-emerald-350 text-emerald-950 ring-2 ring-emerald-100";
          pIconStr = "🚀";
        } else {
          pLabel = `Archivo Histórico PIE: Expediente del Año Anterior: ${selectedPeriod}`;
          pDesc = `Visualizando registros y expedientes del programa del año escolar anterior ${selectedPeriod}. Los planes pedagógicos individuales se visualizan para consulta histórica.`;
          pToneClass = "bg-slate-50 border-slate-300 text-slate-900";
          pIconStr = "📂";
        }

        return (
          <div className="p-4 rounded-2xl border flex gap-3.5 items-start text-xs leading-normal animate-fade-in bg-white mb-6" style={{ borderColor: yrNum === presentPeriodNum ? '#c7d2fe' : yrNum > presentPeriodNum ? '#86efac' : '#cbd5e1' }}>
            <span className="text-xl shrink-0 select-none">{pIconStr}</span>
            <div className="space-y-0.5 text-left text-slate-800">
              <strong className="text-sm font-black block" style={{ color: yrNum === presentPeriodNum ? '#3730a3' : yrNum > presentPeriodNum ? '#064e3b' : '#334155' }}>{pLabel}</strong>
              <p className="text-[11.5px] opacity-90">{pDesc}</p>
            </div>
          </div>
        );
      })()}

      <div className="w-full space-y-6">
        
        {/* Module Header Cards */}
        <div className="bg-slate-100 border border-violet-200 border-l-4 border-l-violet-600 text-left rounded-2xl p-5 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 shadow-xs">
          <div>
            <h2 className="text-xl font-bold text-slate-900 tracking-tight flex items-center">
              👑 Consola del Programa de Integración Escolar
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Doble resguardo legal, custodia de fichas clínicas autorizadas y planificación pedagógica diferencial del establecimiento.
            </p>
            {isFamilyRole && (
              <div className="mt-2 text-xs bg-amber-50 border border-amber-200 text-amber-800 p-2.5 rounded-lg flex items-center font-bold">
                <ShieldCheck className="w-4 h-4 mr-1.5 text-amber-600 flex-shrink-0" />
                <span>Vista Restringida: Por Ley de Derechos del Paciente N° 20.584, el historial clínico completo está cifrado y bajo llave del equipo de Coordinación.</span>
              </div>
            )}
          </div>

          <div className="flex gap-2 flex-wrap">
            {canModifyGlobal && (
              <button
                onClick={() => setShowAddForm(true)}
                className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs px-4 py-2.5 rounded-lg flex items-center shadow-xs transition-all cursor-pointer"
              >
                <Plus className="w-4 h-4 mr-1.5" /> Postular/Ingresar Alumno PIE
              </button>
            )}
            <button
              onClick={() => {
                window.print();
              }}
              className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs px-3 py-2.5 rounded-lg flex items-center border border-slate-300 transition-all cursor-pointer"
            >
              <Printer className="w-4 h-4 mr-1.5" /> Imprimir Vista Actual
            </button>
          </div>
        </div>

        {/* Collapsible New Admission PIE Form */}
        {showAddForm && (
          <form onSubmit={handleAddPieSubmit} className="bg-white p-6 border-2 border-indigo-600 rounded-xl shadow-md text-left text-xs space-y-4 animate-fade-in">
            <div className="flex justify-between items-center border-b pb-2">
              <h3 className="font-extrabold text-slate-900 text-sm flex items-center">
                <UserCheck className="w-5 h-5 text-indigo-600 mr-2" />
                Admisión y Registro Oficial de Alumno en PIE (Periodo Académico 2026)
              </h3>
              <button type="button" onClick={() => setShowAddForm(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-slate-700 mb-1 font-bold">1. Seleccionar Estudiante de Matrícula</label>
                <select
                  required
                  value={formStudentId}
                  onChange={e => setFormStudentId(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 p-2 rounded-lg focus:bg-white text-xs"
                >
                  <option value="">-- Buscar en Matrícula --</option>
                  {enrollmentList.length > 0 ? (
                    enrollmentList.map(e => (
                      <option key={e.id} value={e.id}>{e.studentName} ({e.descGrado || 'Sin curso'})</option>
                    ))
                  ) : (
                    students.map(s => (
                      <option key={s.id} value={s.id}>{s.name} ({s.grade})</option>
                    ))
                  )}
                </select>
              </div>

              <div>
                <label className="block text-slate-700 mb-1 font-bold font-mono">2. Categoría NEE (Decreto 170)</label>
                <select
                  value={formDiagnosisType}
                  onChange={e => setFormDiagnosisType(e.target.value as any)}
                  className="w-full bg-slate-50 border border-slate-300 p-2 rounded-lg focus:bg-white text-xs"
                >
                  <option value="Transitoria">Transitoria (Apoyos acotados temporalmente)</option>
                  <option value="Permanente">Permanente (Discapacidad de por vida / Neurodiversidad profunda)</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-700 mb-1 font-bold">3. Diagnóstico Oficial de Ingreso</label>
                <select
                  value={formDiagnosticCode}
                  onChange={e => setFormDiagnosticCode(e.target.value as any)}
                  className="w-full bg-slate-50 border border-slate-300 p-2 rounded-lg focus:bg-white text-xs font-bold text-indigo-700"
                >
                  <option value="TEA">Trastorno del Espectro Autista (TEA)</option>
                  <option value="TDAH">Trastorno por Déficit Atencional con/sin Hiperactividad</option>
                  <option value="TEL">Trastorno Específico del Lenguaje (TEL Expressivo/Mixto)</option>
                  <option value="FIL">Funcionamiento Intelectual Limítrofe (FIL / CI Limítrofe)</option>
                  <option value="DEA">Dificultad Específica del Aprendizaje (DEA Lectura, Cálculo)</option>
                  <option value="Discapacidad Intelectual">Discapacidad Intelectual (Leve - Moderada)</option>
                  <option value="Otra">Otra Necesidad Educativa Especial</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-slate-700 mb-1 font-bold">Sugerir Coordinador o Especialista Guía</label>
                <select
                  value={formSpecialist}
                  onChange={e => setFormSpecialist(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 p-2 rounded-lg focus:bg-white text-xs"
                >
                  <option value="">-- Seleccionar Profesional --</option>
                  {professionalList.map(p => (
                    <option key={p.id} value={`${p.name} (${p.profession})`}>{p.name} - {p.profession}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-slate-700 mb-1 font-bold">Horas de Apoyo Semanales Recomendadas</label>
                <input
                  type="number"
                  min={1}
                  max={44}
                  value={formHours}
                  onChange={e => setFormHours(Number(e.target.value))}
                  className="w-full bg-slate-50 border border-slate-300 p-2 rounded-lg focus:bg-white text-xs"
                />
              </div>

              <div>
                <label className="block text-slate-700 mb-1 font-bold">Fecha de Registro Formal</label>
                <input
                  type="date"
                  className="w-full bg-slate-50 border border-slate-300 p-2 rounded-lg text-xs"
                  defaultValue={new Date().toISOString().split('T')[0]}
                />
              </div>
            </div>

            <div>
              <label className="block text-[#1e293b] mb-1 font-bold">Síntesis inicial diagnóstica (Bases PACI)</label>
              <textarea
                required
                rows={3}
                placeholder="Indique brevemente los apoyos que se proponen implementar en el aula (ej: Adaptaciones visuales, pruebas cortas, tutores par, etc.)..."
                value={formPaciNote}
                onChange={e => setFormPaciNote(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 p-2.5 rounded-lg focus:bg-white text-xs font-mono"
              />
            </div>

            <div className="flex justify-end space-x-2 pt-3 border-t">
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                className="px-4 py-2 bg-slate-200 hover:bg-slate-300 rounded-lg font-bold"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-extrabold shadow-sm"
              >
                Ingresar Alumno al Programa PIE
              </button>
            </div>
          </form>
        )}

        {/* Dynamic Nav Tabs */}
        <div className="flex flex-wrap border-b border-slate-200 gap-1 bg-white p-1 rounded-xl shadow-xs">
          <button
            onClick={() => setActiveTab('dashboard')}
            className={`flex items-center space-x-1.5 px-3 py-2 rounded-lg text-xs font-black transition-all cursor-pointer ${
              activeTab === 'dashboard' ? 'bg-slate-900 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <Activity className="w-4 h-4" />
            <span>Resumen General</span>
          </button>
          
          <button
            onClick={() => setActiveTab('nomina')}
            className={`flex items-center space-x-1.5 px-3 py-2 rounded-lg text-xs font-black transition-all cursor-pointer ${
              activeTab === 'nomina' ? 'bg-slate-900 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <Users className="w-4 h-4" />
            <span>Nómina Alumnos PIE</span>
          </button>

          <button
            onClick={() => setActiveTab('ficha')}
            className={`flex items-center space-x-1.5 px-3 py-2 rounded-lg text-xs font-black transition-all cursor-pointer ${
              activeTab === 'ficha' ? 'bg-slate-900 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <FileText className="w-4 h-4" />
            <span>Ficha del Estudiante</span>
          </button>

          <button
            onClick={() => setActiveTab('recursos_humanos')}
            className={`flex items-center space-x-1.5 px-4 py-2 rounded-lg text-xs font-black transition-all cursor-pointer ${
              activeTab === 'recursos_humanos' ? 'bg-slate-900 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <Briefcase className="w-4 h-4" />
            <span>Profesionales PIE</span>
          </button>

          <button
            onClick={() => setActiveTab('atenciones_pie')}
            className={`flex items-center space-x-1.5 px-3 py-2 rounded-lg text-xs font-black transition-all cursor-pointer ${
              activeTab === 'atenciones_pie' ? 'bg-slate-900 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <FileCheck className="w-4 h-4 text-emerald-500" />
            <span>Registro de Atenciones</span>
          </button>

          <button
            onClick={() => setActiveTab('registro_medicos')}
            className={`flex items-center space-x-1.5 px-3 py-2 rounded-lg text-xs font-black transition-all cursor-pointer ${
              activeTab === 'registro_medicos' ? 'bg-slate-900 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <Stethoscope className="w-4 h-4 text-indigo-500" />
            <span>Registro de Médicos</span>
          </button>

          <button
            onClick={() => setActiveTab('agenda')}
            className={`flex items-center space-x-1.5 px-3 py-2 rounded-lg text-xs font-black transition-all cursor-pointer ${
              activeTab === 'agenda' ? 'bg-slate-900 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <Calendar className="w-4 h-4" />
            <span>Agenda & Calendario</span>
          </button>


          <button
            onClick={() => setActiveTab('auditoria')}
            className={`flex items-center space-x-1.5 px-3 py-2 rounded-lg text-xs font-black transition-all cursor-pointer ${
              activeTab === 'auditoria' ? 'bg-slate-900 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <ShieldCheck className="w-4 h-4 text-pink-500" />
            <span>Auditoría de Cambios</span>
          </button>

          <button
            onClick={() => setActiveTab('reportes')}
            className={`flex items-center space-x-1.5 px-3 py-2 rounded-lg text-xs font-black transition-all cursor-pointer ${
              activeTab === 'reportes' ? 'bg-slate-900 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <Printer className="w-4 h-4 text-emerald-600" />
            <span>Generador de Reportes & PDF</span>
          </button>

          <button
            onClick={() => setActiveTab('documentos_mineduc')}
            className={`flex items-center space-x-1.5 px-3 py-2 rounded-lg text-xs font-black transition-all cursor-pointer ${
              activeTab === 'documentos_mineduc' ? 'bg-slate-900 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <FileText className="w-4 h-4 text-orange-600 animate-pulse" />
            <span className="text-indigo-900">🇨🇱 Documentos MINEDUC D170</span>
          </button>

          <button
            onClick={() => setActiveTab('config_notificaciones')}
            className={`flex items-center space-x-1.5 px-3 py-2 rounded-lg text-xs font-black transition-all cursor-pointer ${
              activeTab === 'config_notificaciones' ? 'bg-slate-900 text-white shadow-sm' : 'text-rose-700 hover:bg-rose-50/50'
            }`}
          >
            <Bell className="w-4 h-4 text-red-500 hover:scale-110 transition-transform" />
            <span>Notificaciones de Evaluaciones</span>
          </button>
        </div>

        {/* TAB 1: DASHBOARD STATS */}
        {activeTab === 'dashboard' && (
          <div className="space-y-6 animate-fade-in" id="pie-dashboard-view">
            {/* Quick KPI stats row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white border rounded-xl p-4 flex items-center space-x-4">
                <div className="bg-indigo-50 p-3 rounded-lg text-indigo-600">
                  <Users className="w-6 h-6" />
                </div>
                <div className="text-left">
                  <span className="text-[10px] uppercase font-bold text-slate-400">Total Estudiantes PIE</span>
                  <p className="text-2xl font-black text-slate-900">{totalPie}</p>
                  <p className="text-[9px] text-slate-500 mt-0.5">Integración institucional activa</p>
                </div>
              </div>

              <div className="bg-white border rounded-xl p-4 flex items-center space-x-4">
                <div className="bg-purple-50 p-3 rounded-lg text-purple-600">
                  <Award className="w-6 h-6" />
                </div>
                <div className="text-left">
                  <span className="text-[10px] uppercase font-bold text-slate-400">NEE Permanente / Transitoria</span>
                  <p className="text-lg font-black text-slate-900">{filterPerm} Perm. / {filterTrans} Trans.</p>
                  <p className="text-[9px] text-slate-500 mt-0.5">Clasificación Decreto 170</p>
                </div>
              </div>

              <div className="bg-white border rounded-xl p-4 flex items-center space-x-4">
                <div className="bg-emerald-50 p-3 rounded-lg text-emerald-600">
                  <Clock className="w-6 h-6" />
                </div>
                <div className="text-left">
                  <span className="text-[10px] uppercase font-bold text-slate-400">Carga Horaria Ejecutada</span>
                  <p className="text-2xl font-black text-slate-900">{totalHoursExecuted} hrs / {totalHoursContracted} hrs</p>
                  <p className="text-[9px] text-slate-500 mt-0.5">Rendimiento profesionales contr.</p>
                </div>
              </div>

              <div className="bg-white border rounded-xl p-4 flex items-center space-x-4">
                <div className="bg-rose-50 p-3 rounded-lg text-rose-600">
                  <AlertTriangle className="w-6 h-6" />
                </div>
                <div className="text-left">
                  <span className="text-[10px] uppercase font-bold text-slate-400">Alertas de Vencimiento</span>
                  <p className="text-xl font-black text-slate-900 text-rose-600">{vencidosCount} Vencidos / {proximosCount} Próx.</p>
                  <p className="text-[9px] text-slate-500 mt-0.5">Control de certificados médicos</p>
                </div>
              </div>
            </div>

            {/* Sub-block charts & visual bento layout */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 text-left">
              
              <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-5 space-y-4 shadow-xs">
                <h3 className="font-extrabold text-slate-900 text-xs uppercase tracking-wider flex items-center">
                  <Layers className="w-4 h-4 mr-1.5 text-indigo-500" />
                  Distribución Institucional PIE por Diagnóstico Educativo
                </h3>
                
                {(() => {
                  const teaCount = pieRecords.filter(r => r.diagnosticCode === 'TEA').length;
                  const tdahCount = pieRecords.filter(r => r.diagnosticCode === 'TDAH').length;
                  const telCount = pieRecords.filter(r => r.diagnosticCode === 'TEL').length;
                  const filCount = pieRecords.filter(r => r.diagnosticCode === 'FIL' || r.diagnosticCode === 'Discapacidad Intelectual').length;
                  const otherCount = pieRecords.filter(r => r.diagnosticCode === 'DEA' || r.diagnosticCode === 'Otra').length;
                  const maxVal = Math.max(teaCount, tdahCount, telCount, filCount, otherCount, 1);

                  return (
                    <div className="space-y-3 pt-2">
                      <div>
                        <div className="flex justify-between items-center text-xs text-slate-600 mb-1">
                          <span className="font-bold flex items-center"><span className="w-2.5 h-2.5 rounded bg-blue-500 mr-2"></span>Trastorno Espectro Autista (TEA)</span>
                          <span className="font-mono font-bold">{teaCount} {teaCount === 1 ? 'Alumno' : 'Alumnos'} (Permanente)</span>
                        </div>
                        <div className="w-full bg-slate-100 rounded-full h-2">
                          <div className="bg-blue-600 rounded-full h-2 transition-all duration-350" style={{ width: `${(teaCount / maxVal) * 100}%` }}></div>
                        </div>
                      </div>

                      <div>
                        <div className="flex justify-between items-center text-xs text-slate-600 mb-1">
                          <span className="font-bold flex items-center"><span className="w-2.5 h-2.5 rounded bg-amber-500 mr-2"></span>TDAH - Déficit Atencional</span>
                          <span className="font-mono font-bold">{tdahCount} {tdahCount === 1 ? 'Alumno' : 'Alumnos'} (Transitoria)</span>
                        </div>
                        <div className="w-full bg-slate-100 rounded-full h-2">
                          <div className="bg-amber-500 rounded-full h-2 transition-all duration-350" style={{ width: `${(tdahCount / maxVal) * 100}%` }}></div>
                        </div>
                      </div>

                      <div>
                        <div className="flex justify-between items-center text-xs text-slate-600 mb-1">
                          <span className="font-bold flex items-center"><span className="w-2.5 h-2.5 rounded bg-indigo-500 mr-2"></span>Trastorno Específico de Lenguaje (TEL)</span>
                          <span className="font-mono font-bold">{telCount} {telCount === 1 ? 'Alumno' : 'Alumnos'} (Transitoria)</span>
                        </div>
                        <div className="w-full bg-slate-100 rounded-full h-2">
                          <div className="bg-indigo-500 rounded-full h-2 transition-all duration-350" style={{ width: `${(telCount / maxVal) * 100}%` }}></div>
                        </div>
                      </div>

                      <div>
                        <div className="flex justify-between items-center text-xs text-slate-600 mb-1">
                          <span className="font-bold flex items-center"><span className="w-2.5 h-2.5 rounded bg-rose-500 mr-2"></span>Discapacidad Intelectual / FIL</span>
                          <span className="font-mono font-bold">{filCount} {filCount === 1 ? 'Alumno' : 'Alumnos'} (Permanente)</span>
                        </div>
                        <div className="w-full bg-slate-100 rounded-full h-2">
                          <div className="bg-rose-500 rounded-full h-2 transition-all duration-350" style={{ width: `${(filCount / maxVal) * 100}%` }}></div>
                        </div>
                      </div>

                      {otherCount > 0 && (
                        <div>
                          <div className="flex justify-between items-center text-xs text-slate-600 mb-1">
                            <span className="font-bold flex items-center"><span className="w-2.5 h-2.5 rounded bg-slate-500 mr-2"></span>Otras Necesidades (DEA/Otros)</span>
                            <span className="font-mono font-bold">{otherCount} {otherCount === 1 ? 'Alumno' : 'Alumnos'}</span>
                          </div>
                          <div className="w-full bg-slate-100 rounded-full h-2">
                            <div className="bg-slate-500 rounded-full h-2 transition-all duration-350" style={{ width: `${(otherCount / maxVal) * 100}%` }}></div>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })()}

                <div className="bg-slate-50 p-4 border border-slate-150 rounded-lg text-xs leading-relaxed text-slate-600">
                  <h4 className="font-bold text-slate-800 flex items-center mb-1 text-[11px] uppercase">
                    💡 Cumplimiento de Normativa Nacional
                  </h4>
                  <span>De acuerdo a la **Ley General de Educación** y el **Decreto 170 (Mineduc)**, cada curso de aula común financiado con subvención de integración estatal pie no debe superar el límite de **2 alumnos con NEE permanentes** y **5 transitorias** matriculados en paralelo. El sistema controla el sobrecupo automáticamente.</span>
                </div>
              </div>

              {/* Sidebar alerts */}
              <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-5 space-y-4 shadow-xs">
                <h3 className="font-extrabold text-slate-900 text-xs uppercase tracking-wider flex items-center">
                  <Flame className="w-4 h-4 mr-1.5 text-pink-500" />
                  Alertas de Gestión y Vencimientos
                </h3>

                <div className="space-y-3">
                  {/* Real expired or warning documents */}
                  {medicalDocs.filter(d => d.status === 'Vencido' || d.status === 'Próximo a Vencer').map((doc) => {
                    const student = pieRecords.find(r => r.studentId === doc.studentId);
                    const name = student ? student.studentName : 'Estudiante';
                    const isVencido = doc.status === 'Vencido';
                    return (
                      <div key={doc.id} className={`${isVencido ? 'bg-rose-50 border border-rose-100 text-rose-800' : 'bg-amber-50 border border-amber-100 text-amber-805'} rounded-lg p-3 text-xs leading-relaxed`}>
                        <div className="flex items-start">
                          <AlertTriangle className={`w-4 h-4 mr-1.5 ${isVencido ? 'text-rose-600' : 'text-amber-600'} flex-shrink-0 mt-0.5`} />
                          <div>
                            <p className="font-bold">{doc.title} - {name}</p>
                            <p className="text-[10px] mt-0.5">Tipo: {doc.docType}. Vence: {doc.expiryDate} ({isVencido ? 'VENCIDO' : 'PRÓXIMO'}).</p>
                          </div>
                        </div>
                      </div>
                    );
                  })}

                  {/* Evaluations alert */}
                  {(() => {
                    const pendingEvsCount = pieRecords.filter(r => r.individualPlanStatus === 'En Evaluación').length;
                    if (pendingEvsCount > 0) {
                      return (
                        <div className="bg-amber-50 border border-amber-100 rounded-lg p-3 text-xs leading-relaxed text-amber-800">
                          <div className="flex items-start">
                            <Clock className="w-4 h-4 mr-1.5 text-amber-600 flex-shrink-0 mt-0.5" />
                            <div>
                              <p className="font-bold">Evaluaciones en Diagnóstico ({pendingEvsCount})</p>
                              <p className="text-[10px] text-amber-600 mt-0.5">Se registran {pendingEvsCount} alumnos en proceso de reevaluación o diagnóstico activo.</p>
                            </div>
                          </div>
                        </div>
                      );
                    }
                    return null;
                  })()}

                  {/* If there are absolutely no alerts, display nice status indicators */}
                  {medicalDocs.filter(d => d.status === 'Vencido' || d.status === 'Próximo a Vencer').length === 0 && (
                    <div className="bg-emerald-50 border border-emerald-100 rounded-lg p-3 text-xs leading-relaxed text-emerald-800">
                      <div className="flex items-start">
                        <CheckCircle className="w-4 h-4 mr-1.5 text-emerald-600 flex-shrink-0 mt-0.5" />
                        <div>
                          <p className="font-bold">Certificaciones Médicas al Día</p>
                          <p className="text-[10px] text-emerald-600 mt-0.5">Todos los expedientes médicos vigentes cumplen con la normativa Decreto 170.</p>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Core constant systems status */}
                  <div className="bg-indigo-50 border border-indigo-100 rounded-lg p-3 text-xs leading-relaxed text-indigo-850">
                    <div className="flex items-start">
                      <CheckCircle className="w-4 h-4 mr-1.5 text-indigo-600 flex-shrink-0 mt-0.5" />
                      <div>
                        <p className="font-bold">Soporte Curricular Mineduc Activo</p>
                        <p className="text-[10px] text-indigo-505 mt-0.5">Sincronizado para validaciones Decreto 83 en aula común.</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* --- SECTOR EXPLICITO: CURSOS Y ALUMNOS PIE ACTIVOS EN ESTABLECIMIENTO --- */}
            <div className="bg-white border border-slate-200 rounded-xl p-6 text-left space-y-6 shadow-sm">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b pb-4">
                <div>
                  <h3 className="font-extrabold text-[#0f172a] text-sm tracking-tight flex items-center gap-2">
                    <Grid className="w-5 h-5 text-indigo-600" />
                    Cursos y Alumnos Integrados PIE
                  </h3>
                  <p className="text-xs text-slate-500 mt-1">
                    Cursos vigentes con sus respectivos alumnos asignados, estado de cupos Decreto 170 y cobertura horaria.
                  </p>
                </div>
                <div className="flex items-center space-x-2 text-[11px] font-semibold text-slate-500 bg-slate-50 px-3 py-1.5 rounded-lg border">
                  <span>Límite Legal Mineduc:</span>
                  <span className="bg-purple-100 text-purple-700 font-bold px-1.5 py-0.5 rounded">≤ 2 Permanente</span>
                  <span className="bg-blue-100 text-blue-700 font-bold px-1.5 py-0.5 rounded">≤ 5 Transitoria</span>
                </div>
              </div>

              {/* Grouping Logic */}
              {(() => {
                // Group active pieRecords by grade
                const courseGroups: Record<string, typeof pieRecords> = {};
                pieRecords.forEach(record => {
                  const courseName = record.grade || 'Curso Sin Especificar';
                  if (!courseGroups[courseName]) {
                    courseGroups[courseName] = [];
                  }
                  courseGroups[courseName].push(record);
                });

                const courseNames = Object.keys(courseGroups);
                if (courseNames.length === 0) {
                  return (
                    <div className="text-center py-8 text-slate-400 text-xs">
                      No hay alumnos registrados con cursos vigentes en el Programa PIE.
                    </div>
                  );
                }

                return (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {courseNames.map(course => {
                      const studentsInCourse = courseGroups[course];
                      const permanentCount = studentsInCourse.filter(s => s.diagnosisType === 'Permanente').length;
                      const transitoryCount = studentsInCourse.filter(s => s.diagnosisType === 'Transitoria').length;
                      
                      const permExceeded = permanentCount > 2;
                      const transExceeded = transitoryCount > 5;
                      const hasAlert = permExceeded || transExceeded;

                      // Support hours calculations for this specific course group
                      const diffEducatorHrs = pieParams.baseEducatorHours + (permanentCount * pieParams.educatorPermanentFactor);
                      const teacherColabHrs = pieParams.colabTeacherHours;
                      const psychoHrs = (transitoryCount * pieParams.psychoTransitoryFactor) + (permanentCount * pieParams.psychoPermanentFactor);
                      const fonoHrs = (transitoryCount * pieParams.otherTransitoryFactor) + (permanentCount * pieParams.otherPermanentFactor);
                      const totalCourseHrs = diffEducatorHrs + teacherColabHrs + psychoHrs + fonoHrs;

                      return (
                        <div key={course} className={`border rounded-xl shadow-xs overflow-hidden transition-all hover:shadow-md ${hasAlert ? 'border-rose-200 bg-rose-50/5' : 'border-slate-200 bg-white'}`}>
                          {/* Course Header Banner */}
                          <div className={`px-4 py-3 border-b flex justify-between items-center ${hasAlert ? 'bg-rose-50' : 'bg-slate-50'}`}>
                            <div className="text-left font-bold text-[#0f172a] text-xs flex items-center space-x-2">
                              <span className="bg-slate-800 text-white text-[10px] px-2 py-0.5 rounded font-mono font-bold">{course}</span>
                            </div>
                            <div className="flex gap-1.5">
                              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${permanentCount > 2 ? 'bg-amber-100 text-amber-805 border border-amber-300' : 'bg-purple-100 text-purple-705'}`}>
                                {permanentCount} Perm
                              </span>
                              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${transitoryCount > 5 ? 'bg-rose-100 text-rose-805' : 'bg-blue-100 text-blue-705'}`}>
                                {transitoryCount} Trans
                              </span>
                            </div>
                          </div>

                          {/* Body Content */}
                          <div className="p-4 space-y-3.5">
                            {/* Warning Indicator */}
                            {hasAlert && (
                              <div className="bg-rose-50 border border-rose-200 text-rose-800 p-2 rounded-lg text-[10px] flex items-center space-x-1 font-bold leading-tight">
                                <AlertTriangle className="w-3.5 h-3.5 text-rose-600 flex-shrink-0" />
                                <span>Límite Decreto 170 superado. Requiere autorización excepcional de la Dirección Provincial (DEPROV) o reubicación de cupos.</span>
                              </div>
                            )}

                            {/* Students nested list */}
                            <div className="space-y-2">
                              <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block text-left">Alumnos de este curso en PIE:</span>
                              <div className="divide-y divide-slate-100 max-h-[160px] overflow-y-auto pr-1">
                                {studentsInCourse.map(stud => (
                                  <div key={stud.id} className="py-2 flex justify-between items-center text-xs">
                                    <div className="truncate pr-2 text-left">
                                      <p className="font-extrabold text-slate-800 truncate">{stud.studentName}</p>
                                      <p className="text-[10px] text-slate-500 font-mono mt-0.5">RUT: {stud.studentId} • {stud.specialistName}</p>
                                    </div>
                                    <div className="flex-shrink-0 flex items-center space-x-1">
                                      <span className={`text-[9px] font-black px-1.5 py-0.5 rounded ${stud.diagnosisType === 'Permanente' ? 'bg-pink-100 text-pink-700' : 'bg-sky-100 text-sky-700'}`}>
                                        {stud.diagnosticCode}
                                      </span>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>

                            {/* Standard Calculated Hours Indicators */}
                            <div className="bg-slate-50 rounded-lg p-3 border border-slate-100 space-y-2">
                              <div className="flex justify-between items-center text-[10px] uppercase tracking-wide text-slate-500 font-mono">
                                <span className="font-bold">Acompañamiento Semanal Necesario:</span>
                                <span className="font-bold text-slate-850">{totalCourseHrs.toFixed(1)} hrs</span>
                              </div>
                              <div className="grid grid-cols-2 gap-2 text-[10.5px]">
                                <div className="text-left">
                                  <span className="text-slate-500 block">Diferencial PIE:</span>
                                  <span className="font-bold text-indigo-700">{diffEducatorHrs} hrs</span>
                                </div>
                                <div className="text-right">
                                  <span className="text-slate-500 block">Profesor Aula:</span>
                                  <span className="font-bold text-emerald-700">{teacherColabHrs} hrs</span>
                                </div>
                                <div className="text-left">
                                  <span className="text-slate-500 block">Psicólogo:</span>
                                  <span className="font-bold text-slate-700">{psychoHrs.toFixed(1)} hrs</span>
                                </div>
                                <div className="text-right">
                                  <span className="text-slate-500 block">Fono/Otros:</span>
                                  <span className="font-bold text-purple-700">{fonoHrs.toFixed(1)} hrs</span>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                );
              })()}
            </div>

            {/* --- SECTOR EXPLICITO: CALCULADOR DE HORAS REQUERIDAS DE EQUIPO PIE --- */}
            <div className="bg-white border border-slate-200 rounded-xl p-6 text-left space-y-6 shadow-sm" id="pie-calculator-widget">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b pb-4">
                <div>
                  <div className="flex items-center space-x-2">
                    <BrainCircuit className="w-5 h-5 text-indigo-600" />
                    <h3 className="font-black text-slate-[#0f172a] text-sm tracking-tight uppercase">
                      Calculador de Horas de Equipo PIE (MIneduc)
                    </h3>
                  </div>
                  <p className="text-xs text-slate-500 mt-1">
                    Proyecta la dotación total de profesionales requerida según la cantidad de alumnos por curso y sus necesidades.
                  </p>
                </div>

                <div className="bg-slate-100 p-1.5 rounded-lg flex space-x-1 border">
                  <button
                    type="button"
                    onClick={() => {
                      setSimActiveTab('actual');
                      addAuditLog('Calculadora PIE', 'Visualizando dotación real de la escuela');
                    }}
                    className={`px-3 py-1 rounded text-xs font-bold transition-all cursor-pointer ${simActiveTab === 'actual' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-650 hover:text-slate-900'}`}
                  >
                    Resumen Real Escuela
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSimActiveTab('simulador');
                      addAuditLog('Calculadora PIE', 'Cargando sandbox simulador de dotación de curso');
                    }}
                    className={`px-3 py-1 rounded text-xs font-bold transition-all cursor-pointer ${simActiveTab === 'simulador' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-650 hover:text-slate-900'}`}
                  >
                    Simulador Sandbox
                  </button>
                </div>
              </div>

              {simActiveTab === 'actual' ? (
                /* ACTUAL SCHOOL METHODOLOGY */
                <div className="space-y-5 animate-fade-in text-left">
                  {(() => {
                    // Group records
                    const courseGroups: Record<string, typeof pieRecords> = {};
                    pieRecords.forEach(record => {
                      const courseName = record.grade || 'Curso Sin Especificar';
                      if (!courseGroups[courseName]) courseGroups[courseName] = [];
                      courseGroups[courseName].push(record);
                    });

                    const totalCoursesCount = Object.keys(courseGroups).length;
                    const totalPermCount = pieRecords.filter(s => s.diagnosisType === 'Permanente').length;
                    const totalTransCount = pieRecords.filter(s => s.diagnosisType === 'Transitoria').length;

                    // Consolidated Sum of Hours
                    const sumEducatorHrs = (totalCoursesCount * pieParams.baseEducatorHours) + (totalPermCount * pieParams.educatorPermanentFactor);
                    const sumTeacherHrs = totalCoursesCount * pieParams.colabTeacherHours;
                    const sumPsychoHrs = (totalTransCount * pieParams.psychoTransitoryFactor) + (totalPermCount * pieParams.psychoPermanentFactor);
                    const sumFonoHrs = (totalTransCount * pieParams.otherTransitoryFactor) + (totalPermCount * pieParams.otherPermanentFactor);
                    const sumCoordHrs = totalCoursesCount * pieParams.coordHours;
                    const sumTotalHrs = sumEducatorHrs + sumTeacherHrs + sumPsychoHrs + sumFonoHrs + sumCoordHrs;

                    // FTE equivalents (Full time equivalents at 44 hours)
                    const fteEducator = (sumEducatorHrs / 44).toFixed(1);
                    const fteSpecialist = ((sumPsychoHrs + sumFonoHrs) / 44).toFixed(1);

                    return (
                      <div className="space-y-4">
                        <div className="bg-slate-900 text-white p-5 rounded-xl grid grid-cols-1 md:grid-cols-4 gap-4">
                          <div className="text-left border-r border-slate-800 pr-4 last:border-0">
                            <span className="text-[9px] uppercase tracking-wider text-indigo-305 font-bold">Consolidado Total de Horas</span>
                            <p className="text-2xl font-black mt-1 text-white">{sumTotalHrs.toFixed(1)} hrs/sem</p>
                            <p className="text-[9px] text-slate-400 mt-1 leading-tight">Carga total obligatoria de contratación del equipo</p>
                          </div>
                          
                          <div className="text-left border-r border-slate-800 pr-4 last:border-0">
                            <span className="text-[9px] uppercase tracking-wider text-indigo-305 font-bold">Cursos Integrados PIE</span>
                            <p className="text-2xl font-black mt-1 text-white">{totalCoursesCount} Cursos</p>
                            <p className="text-[9px] text-slate-400 mt-1 leading-tight">Aulas con apoyo y co-docencia</p>
                          </div>

                          <div className="text-left border-r border-slate-800 pr-4 last:border-0">
                            <span className="text-[9px] uppercase tracking-wider text-indigo-305 font-bold">FTE Educadores (44 h)</span>
                            <p className="text-2xl font-black mt-1 text-teal-400">{fteEducator} <span className="text-xs font-normal text-slate-300">Docentes</span></p>
                            <p className="text-[9px] text-slate-400 mt-1 leading-tight">Personal de educación diferencial necesario</p>
                          </div>

                          <div className="text-left pr-4 last:border-0">
                            <span className="text-[9px] uppercase tracking-wider text-indigo-305 font-bold">FTE Especialistas (44 h)</span>
                            <p className="text-2xl font-black mt-1 text-teal-400">{fteSpecialist} <span className="text-xs font-normal text-slate-300">Apoyos</span></p>
                            <p className="text-[9px] text-slate-400 mt-1 leading-tight">Psicólogos, fonoaudiólogos y otros especialistas</p>
                          </div>
                        </div>

                        {/* Detailed distribution cards */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
                          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 text-left leading-tight">
                            <span className="text-[9px] font-black text-indigo-700 uppercase">Educadora Diferencial</span>
                            <p className="text-xl font-black text-slate-900 mt-1">{sumEducatorHrs} hrs</p>
                            <p className="text-[10px] text-slate-500 mt-1">{pieParams.baseEducatorHours}h base p/curso + {pieParams.educatorPermanentFactor}h por Permanente. Co-enseñanza y aula de recursos.</p>
                          </div>

                          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 text-left leading-tight">
                            <span className="text-[9px] font-black text-emerald-700 uppercase">Profesor de Aula (Acompañamiento)</span>
                            <p className="text-xl font-black text-slate-900 mt-1">{sumTeacherHrs} hrs</p>
                            <p className="text-[10px] text-slate-500 mt-1">{pieParams.colabTeacherHours}h de planificación conjunta con diferencial asignada por ley.</p>
                          </div>

                          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 text-left leading-tight">
                            <span className="text-[9px] font-black text-pink-700 uppercase">Psicólogo / Especialista</span>
                            <p className="text-xl font-black text-slate-900 mt-1">{sumPsychoHrs.toFixed(1)} hrs</p>
                            <p className="text-[10px] text-slate-500 mt-1">{pieParams.psychoTransitoryFactor}h por Transitorio + {pieParams.psychoPermanentFactor}h por Permanente semanal.</p>
                          </div>

                          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 text-left leading-tight">
                            <span className="text-[9px] font-black text-purple-700 uppercase">Otros (Fono/T. Ocup)</span>
                            <p className="text-xl font-black text-slate-900 mt-1">{sumFonoHrs.toFixed(1)} hrs</p>
                            <p className="text-[10px] text-slate-500 mt-1">{pieParams.otherTransitoryFactor}h Transitorio + {pieParams.otherPermanentFactor}h Permanente para estimulación integral.</p>
                          </div>

                          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 text-left leading-tight">
                            <span className="text-[9px] font-black text-slate-800 uppercase">Coordinación PIE</span>
                            <p className="text-xl font-black text-slate-900 mt-1">{sumCoordHrs.toFixed(1)} hrs</p>
                            <p className="text-[10px] text-slate-500 mt-1">{pieParams.coordHours}h de administración técnica, informes y carga de plataformas.</p>
                          </div>
                        </div>

                        <div className="bg-amber-50 border border-amber-200 p-3 rounded-lg text-xs leading-relaxed text-amber-805">
                          <strong>💡 Análisis de Cobertura Financiera:</strong> Tu equipo contratado actualmente declara <strong>{totalHoursContracted} horas semanales</strong>. La dotación mínima teórica por normativa es de <strong>{sumTotalHrs.toFixed(1)} horas</strong>. Esto representa un {totalHoursContracted >= sumTotalHrs ? 'adecuado cumplimiento (superávit de +' + (totalHoursContracted - sumTotalHrs).toFixed(1) + ' hrs)' : 'déficit normativo de ' + (sumTotalHrs - totalHoursContracted).toFixed(1) + ' hrs semanales.'}
                        </div>
                      </div>
                    );
                  })()}
                </div>
              ) : (
                /* HIGH FIDELITY INTERACTIVE SANDBOX SIMULATOR - SCHOOL WIDE PROJECTION */
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-fade-in text-xs text-left" id="simulator-sandbox-main">
                  {(() => {
                    // Core Calculations
                    const calculatedCourses = simCourses.map(course => {
                      const diffHrs = pieParams.baseEducatorHours + (course.permanentCount * pieParams.educatorPermanentFactor);
                      const teacherHrs = pieParams.colabTeacherHours;
                      const psychoHrs = (course.transitoryCount * pieParams.psychoTransitoryFactor) + (course.permanentCount * pieParams.psychoPermanentFactor);
                      const otherHrs = (course.transitoryCount * pieParams.otherTransitoryFactor) + (course.permanentCount * pieParams.otherPermanentFactor);
                      const coordHrs = pieParams.coordHours;
                      const totalHrs = diffHrs + teacherHrs + psychoHrs + otherHrs + coordHrs;
                      
                      return {
                        ...course,
                        diffHrs,
                        teacherHrs,
                        psychoHrs,
                        otherHrs,
                        coordHrs,
                        totalHrs
                      };
                    });

                    const totalSchoolCourses = calculatedCourses.length;
                    const totalSchoolPermanent = calculatedCourses.reduce((sum, c) => sum + c.permanentCount, 0);
                    const totalSchoolTransitory = calculatedCourses.reduce((sum, c) => sum + c.transitoryCount, 0);
                    const totalSchoolStudents = totalSchoolPermanent + totalSchoolTransitory;

                    const schoolDiffHrs = calculatedCourses.reduce((sum, c) => sum + c.diffHrs, 0);
                    const schoolDiffInClassHrs = calculatedCourses.reduce((sum, c) => sum + Math.min(c.baseEducatorHours, 8), 0);
                    const schoolDiffInResourceHrs = calculatedCourses.reduce((sum, c) => sum + (c.diffHrs - Math.min(c.baseEducatorHours, 8)), 0);
                    const schoolTeacherHrs = calculatedCourses.reduce((sum, c) => sum + c.teacherHrs, 0);
                    const schoolPsychoHrs = calculatedCourses.reduce((sum, c) => sum + c.psychoHrs, 0);
                    const schoolOtherHrs = calculatedCourses.reduce((sum, c) => sum + c.otherHrs, 0);
                    const schoolCoordHrs = calculatedCourses.reduce((sum, c) => sum + c.coordHrs, 0);
                    const schoolGrandTotalHrs = schoolDiffHrs + schoolTeacherHrs + schoolPsychoHrs + schoolOtherHrs + schoolCoordHrs;

                    const fteEducators = (schoolDiffHrs / 44).toFixed(1);
                    const fteSpecialists = ((schoolPsychoHrs + schoolOtherHrs) / 44).toFixed(1);

                    const selectedCourse = calculatedCourses.find(c => c.id === selectedSimCourseId) || calculatedCourses[0];

                    // Helper to update specific fields for the currently selected course
                    const updateCourse = (fields: Partial<Omit<SimCourse, 'id'>>) => {
                      if (!selectedCourse) return;
                      setSimCourses(prev => prev.map(c => c.id === selectedCourse.id ? { ...c, ...fields } : c));
                    };

                    // Add a new course
                    const handleAddCourse = () => {
                      const newId = `sc-${Date.now()}`;
                      const countNum = simCourses.length + 1;
                      const newCourse: SimCourse = {
                        id: newId,
                        name: `${countNum}º Año Grado Integrado`,
                        permanentCount: 2,
                        transitoryCount: 5,
                        modality: 'basica',
                        baseEducatorHours: 10,
                        colabHours: 3
                      };
                      setSimCourses(prev => [...prev, newCourse]);
                      setSelectedSimCourseId(newId);
                      addAuditLog('Simulador PIE', `Agregado nuevo curso simulado: ${newCourse.name}`);
                    };

                    // Delete a course
                    const handleDeleteCourse = (idToDelete: string, e: React.MouseEvent) => {
                      e.stopPropagation();
                      if (simCourses.length <= 1) return; // Prevent empty pool
                      
                      const deleted = simCourses.find(c => c.id !== idToDelete);
                      const toDeleteObj = simCourses.find(c => c.id === idToDelete);
                      setSimCourses(prev => prev.filter(c => c.id !== idToDelete));
                      if (selectedSimCourseId === idToDelete) {
                        const remaining = simCourses.filter(c => c.id !== idToDelete);
                        setSelectedSimCourseId(remaining[0]?.id || '');
                      }
                      
                      if (toDeleteObj) {
                        addAuditLog('Simulador PIE', `Eliminado curso simulado: ${toDeleteObj.name}`);
                      }
                    };

                    // Subjects maps
                    let modalityLabel = "";
                    let subjectsList: { name: string; hours: number; desc: string }[] = [];

                    if (selectedCourse) {
                      if (selectedCourse.modality === "basica") {
                        modalityLabel = "Educación Básica Regular (1º a 8º Básico)";
                        subjectsList = [
                          { name: "Lenguaje y Comunicación", hours: 4, desc: "Foco en decodificación lectora, habilidades discursivas, léxico y ortografía." },
                          { name: "Educación Matemática", hours: 4, desc: "Estrategias con material concreto (COPISI) y resolución de problemas cotidianos." },
                          { name: "Ciencias Naturales o Historia", hours: 2, desc: "Guiado con Diseño Universal de Aprendizaje (DUA) y mapas conceptuales." }
                        ];
                      } else if (selectedCourse.modality === "basica_adultos") {
                        modalityLabel = "Educación Básica de Adultos (EPJA)";
                        subjectsList = [
                          { name: "Lengua Nacional y Comunicación", hours: 3, desc: "Comprensión lectora funcional, redacción de documentos laborales e inducción crítica." },
                          { name: "Educación Matemática - Adultos", hours: 3, desc: "Modelamiento financiero básico, operaciones prácticas y resolución de problemas laborales." },
                          { name: "Ciencias Naturales y Ciencias Sociales", hours: 2, desc: "Módulos integrados para desarrollo de habilidades cívicas e higiene ambiental." }
                        ];
                      } else if (selectedCourse.modality === "media_hc") {
                        modalityLabel = "Educación Media Humanístico-Científica (1º a 4º Medio)";
                        subjectsList = [
                          { name: "Lengua y Literatura", hours: 4, desc: "Organización de ensayos, análisis crítico de textos lógicos y debates orales." },
                          { name: "Matemática", hours: 4, desc: "Conceptos algebraicos complejos, análisis geométricos guiados y pre-cálculo adaptado." },
                          { name: "Ciencias para la Ciudadanía o Historia", hours: 2, desc: "Proyectos integrados de ciudadanía, mapas temporales y debates grupales." }
                        ];
                      } else if (selectedCourse.modality === "media_hc_adultos") {
                        modalityLabel = "Educación Media H-C de Adultos (EPJA)";
                        subjectsList = [
                          { name: "Lengua Castellana y Comunicación EPJA", hours: 3, desc: "Habilidades discursivas orientadas a la inserción social, argumentación y uso de de medios tecnológicos." },
                          { name: "Educación Matemática EPJA", hours: 3, desc: "Estadística aplicada, razonamiento numérico para la toma de decisiones y álgebra general adaptable." },
                          { name: "Módulo Ciencias Integradas EPJA", hours: 2, desc: "Salud ocupacional, química del hogar e historia de los procesos sociales de Chile." }
                        ];
                      } else if (selectedCourse.modality === "media_tp") {
                        modalityLabel = "Educación Media Técnico-Profesional (TP) (1º a 4º Medio)";
                        subjectsList = [
                          { name: "Módulos de Especialidad Técnica", hours: 4, desc: "Adaptación de manuales del taller, andamiaje de normas de seguridad de maquinaria." },
                          { name: "Matemática Aplicada / Comercial", hours: 3, desc: "Cálculo técnico, cubicación de materiales y mediciones constructivas." },
                          { name: "Lengua y Literatura (Comunicación Técnica)", hours: 3, desc: "Redacción de bitácoras, informes de terreno y comprensión de planos." }
                        ];
                      } else if (selectedCourse.modality === "media_tp_adultos") {
                        modalityLabel = "Educación Media T-P de Adultos (EPJA)";
                        subjectsList = [
                          { name: "Módulos de Especialidad Técnica Adaptada", hours: 3, desc: "Flexibilización curricular de talleres prácticos para reinserción laboral célere." },
                          { name: "Matemática Aplicada / Contabilidad Básica", hours: 3, desc: "Planillas de cálculo, presupuestos, cálculo mercantil e interpretación técnica de datos." },
                          { name: "Comunicación y Lengua en el Contexto Laboral", hours: 2, desc: "Comprensión de contratos, leyes laborales y optimización de habilidades blandas." }
                        ];
                      } else if (selectedCourse.modality === "parvularia") {
                        modalityLabel = "Educación Parvularia / Prebásica (NT1 - NT2 / Kinder)";
                        subjectsList = [
                          { name: "Ámbito Comunicación Integral", hours: 4, desc: "Dramatización, conciencia fonológica lúdica, desarrollo del habla precoz y narración." },
                          { name: "Ámbito Interacción y Comprensión", hours: 4, desc: "Nociones de espacio-tiempo, agrupaciones sensoriales de objetos, ciencias de exploración." },
                          { name: "Ámbito Desarrollo Personal y Social", hours: 2, desc: "Andamiaje psicomotriz, manejo regulado de frustración e integración corporal." }
                        ];
                      } else {
                        modalityLabel = "Educación Especializada (Opción 4 / Aula de Recursos integral)";
                        subjectsList = [
                          { name: "PACI Avanzado y Adecuaciones Curriculares", hours: 6, desc: "Diseño e implementación de adaptaciones de acceso de nivel 1 y 2, DUA intensivo y andamiaje curricular prioritario." },
                          { name: "Taller de Autonomía y Habilidades de Vida Independiente", hours: 4, desc: "Entrenamiento en destrezas de autorregulación, inserción social, autodeterminación y movilidad comunitaria." },
                          { name: "Estimulación Neurocognitiva y Sensorial Integrada", hours: 4, desc: "Intervenciones específicas en aula de recursos con especialistas en terapia ocupacional y fonoaudiología." }
                        ];
                      }
                    }

                    return (
                      <>
                        {/* LEFT COLUMN: SIMULATION COURSES LIST & ACTIVE COURSE EDITING */}
                        <div className="lg:col-span-12 xl:col-span-5 bg-slate-50 border border-slate-200 rounded-xl p-4 md:p-5 space-y-4 md:space-y-5">
                          {/* Title */}
                          <div className="border-b pb-2 flex justify-between items-center">
                            <div>
                              <h4 className="font-extrabold text-[#0f172a] uppercase text-[10px] tracking-wide">
                                🏫 Cursos Planificados de la Escuela
                              </h4>
                              <p className="text-[10px] text-slate-500 mt-0.5">Configure la nómina de salas del PIE individualmente.</p>
                            </div>
                            <button
                              type="button"
                              onClick={handleAddCourse}
                              className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-[10px] px-2.5 py-1.5 rounded-lg flex items-center gap-1 cursor-pointer transition-all shadow-xs"
                            >
                              <Plus className="w-3 h-3" /> Añadir Curso
                            </button>
                          </div>

                          {/* Interactive List of Courses */}
                          <div className="max-h-56 overflow-y-auto space-y-2 pr-1 divide-y divide-slate-100 bg-white border rounded-xl p-2.5">
                            {simCourses.map((c) => {
                              const isSelected = selectedSimCourseId === c.id;
                              const hasOverLimit = c.permanentCount > 2 || c.transitoryCount > 5;
                              
                              let modeBadgeColor = "bg-indigo-55 text-indigo-700 hover:bg-indigo-100";
                              let modeLabel = c.modality;
                              if (c.modality === "basica") {
                                modeBadgeColor = "bg-blue-50 text-blue-700 hover:bg-blue-100 border border-blue-200/50";
                                modeLabel = "Básica";
                              } else if (c.modality === "basica_adultos") {
                                modeBadgeColor = "bg-teal-50 text-teal-700 hover:bg-teal-100 border border-teal-200/50";
                                modeLabel = "EPJA Básica";
                              } else if (c.modality === "media_hc") {
                                modeBadgeColor = "bg-sky-50 text-sky-700 hover:bg-sky-100 border border-sky-200/50";
                                modeLabel = "Media HC";
                              } else if (c.modality === "media_hc_adultos") {
                                modeBadgeColor = "bg-cyan-50 text-cyan-700 hover:bg-cyan-100 border border-cyan-200/50";
                                modeLabel = "EPJA HC";
                              } else if (c.modality === "media_tp") {
                                modeBadgeColor = "bg-amber-50 text-amber-700 hover:bg-amber-100 border border-amber-200/50";
                                modeLabel = "Media TP";
                              } else if (c.modality === "media_tp_adultos") {
                                modeBadgeColor = "bg-orange-50 text-orange-700 hover:bg-orange-100 border border-orange-200/50";
                                modeLabel = "EPJA TP";
                              } else if (c.modality === "parvularia") {
                                modeBadgeColor = "bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200/50";
                                modeLabel = "Parvularia";
                              } else if (c.modality === "especial") {
                                modeBadgeColor = "bg-rose-50 text-rose-700 hover:bg-rose-100 border border-rose-200/50";
                                modeLabel = "Especial";
                              }

                              return (
                                <div
                                  key={c.id}
                                  onClick={() => setSelectedSimCourseId(c.id)}
                                  className={`p-2.5 rounded-lg border text-left cursor-pointer transition-all flex justify-between items-center ${
                                    isSelected 
                                      ? 'border-indigo-600 bg-indigo-50/40 shadow-xs ring-1 ring-indigo-300' 
                                      : 'border-slate-100 hover:bg-slate-50'
                                  }`}
                                >
                                  <div>
                                    <div className="flex items-center gap-1.5">
                                      <span className="font-extrabold text-slate-850 text-xs">{c.name}</span>
                                      <span className={`text-[9px] px-1.5 py-0.2 rounded font-black uppercase ${modeBadgeColor}`}>
                                        {modeLabel}
                                      </span>
                                    </div>
                                    <div className="flex gap-2.5 text-[10px] text-slate-500 mt-1">
                                      <span className="flex items-center gap-0.5">
                                        <span className="w-1.5 h-1.5 rounded-full bg-pink-500"></span>
                                        <strong>{c.permanentCount}</strong> Perm.
                                      </span>
                                      <span className="flex items-center gap-0.5">
                                        <span className="w-1.5 h-1.5 rounded-full bg-indigo-500"></span>
                                        <strong>{c.transitoryCount}</strong> Trans.
                                      </span>
                                      {hasOverLimit && (
                                        <span className="text-rose-600 font-bold flex items-center bg-rose-50 px-1 rounded text-[9px] animate-pulse">
                                          ⚠️ Excedido
                                        </span>
                                      )}
                                    </div>
                                  </div>

                                  <div className="flex items-center gap-1.5">
                                    <span className="text-[10px] font-mono font-bold bg-slate-100 text-slate-700 px-1.5 py-0.5 rounded">
                                      {(pieParams.baseEducatorHours + (c.permanentCount * pieParams.educatorPermanentFactor) + pieParams.colabTeacherHours + ((c.transitoryCount * pieParams.psychoTransitoryFactor) + (c.permanentCount * pieParams.psychoPermanentFactor)) + ((c.transitoryCount * pieParams.otherTransitoryFactor) + (c.permanentCount * pieParams.otherPermanentFactor)) + pieParams.coordHours).toFixed(1)} hrs
                                    </span>
                                    {simCourses.length > 1 && (
                                      <button
                                        type="button"
                                        onClick={(e) => handleDeleteCourse(c.id, e)}
                                        className="text-slate-400 hover:text-red-700 p-1 rounded hover:bg-rose-50 transition-colors"
                                        title="Eliminar curso"
                                      >
                                        <X className="w-3.5 h-3.5" />
                                      </button>
                                    )}
                                  </div>
                                </div>
                              );
                            })}
                          </div>

                          {/* PARAMETERS FORM: ACTIVE COURSE SELECTED ONLY */}
                          {selectedCourse ? (
                            <div className="bg-white rounded-xl p-4 border border-slate-200 text-left space-y-4 animate-fade-in">
                              <div className="border-b pb-2 flex justify-between items-center">
                                <span className="font-extrabold text-[#0f172a] text-xs uppercase block">
                                  ⚙️ Configuración: {selectedCourse.name}
                                </span>
                                <span className="font-mono text-[9px] uppercase px-2 py-0.5 bg-indigo-50 text-indigo-700 rounded-md font-bold">
                                  Editar curso activo
                                </span>
                              </div>

                              {/* Course Name field */}
                              <div>
                                <label className="block text-slate-650 mb-1 font-bold text-[10px] uppercase">
                                  Nombre o Identificación de la Sección:
                                </label>
                                <input
                                  type="text"
                                  value={selectedCourse.name}
                                  onChange={(e) => updateCourse({ name: e.target.value })}
                                  className="bg-slate-50 border border-slate-200 text-left p-1.5 rounded text-xs w-full font-bold focus:outline-indigo-600 focus:bg-white"
                                />
                              </div>

                              {/* Modality field */}
                              <div>
                                <label className="block text-slate-650 mb-1 font-bold text-[10px] uppercase">
                                  Modalidad del Curso:
                                </label>
                                <select
                                  value={selectedCourse.modality}
                                  onChange={(e) => updateCourse({ modality: e.target.value as any })}
                                  className="bg-slate-50 border border-slate-200 text-left p-1.5 rounded text-xs w-full font-bold focus:outline-indigo-600 cursor-pointer"
                                >
                                  <option value="basica">Educación Básica Regular (1º a 8º Básico)</option>
                                  <option value="basica_adultos">Educación Básica Jov. y Adultos (EPJA Básica)</option>
                                  <option value="media_hc">Educación Media Regular Humanístico-Científica (HC)</option>
                                  <option value="media_hc_adultos">Educación Media Jov. y Adultos HC (EPJA HC)</option>
                                  <option value="media_tp">Educación Media Regular Técnico-Profesional (TP)</option>
                                  <option value="media_tp_adultos">Educación Media Jov. y Adultos TP (EPJA TP)</option>
                                  <option value="parvularia">Educación Parvularia / Prebásica (NT1 - NT2)</option>
                                  <option value="especial">Educación Especializada (Opción 4 / Aula de Recursos)</option>
                                </select>
                              </div>

                              {/* Student counts inputs with neat step controls/sliders */}
                              <div className="space-y-3.5 pt-2 border-t border-slate-100">
                                <div>
                                  <div className="flex justify-between font-bold text-slate-700 mb-1">
                                    <span>Alumnos NEE Permanente:</span>
                                    <span className={`px-1.5 py-0.2 rounded font-mono text-[10.5px] ${selectedCourse.permanentCount > 2 ? 'bg-rose-100 text-rose-700 font-extrabold' : 'bg-slate-100 text-slate-800'}`}>
                                      {selectedCourse.permanentCount} Alumnos
                                    </span>
                                  </div>
                                  <input
                                    type="range"
                                    min={0}
                                    max={5}
                                    value={selectedCourse.permanentCount}
                                    onChange={(e) => updateCourse({ permanentCount: Number(e.target.value) })}
                                    className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                                  />
                                  <div className="flex justify-between text-[9px] text-slate-400 mt-1">
                                    <span>0</span>
                                    <span className="font-bold text-indigo-600">2 (Límite Legal Directo)</span>
                                    <span>5</span>
                                  </div>
                                </div>

                                <div>
                                  <div className="flex justify-between font-bold text-slate-700 mb-1">
                                    <span>Alumnos NEE Transitoria:</span>
                                    <span className={`px-1.5 py-0.2 rounded font-mono text-[10.5px] ${selectedCourse.transitoryCount > 5 ? 'bg-rose-200 text-rose-850 font-extrabold' : 'bg-slate-100 text-slate-800'}`}>
                                      {selectedCourse.transitoryCount} Alumnos
                                    </span>
                                  </div>
                                  <input
                                    type="range"
                                    min={0}
                                    max={12}
                                    value={selectedCourse.transitoryCount}
                                    onChange={(e) => updateCourse({ transitoryCount: Number(e.target.value) })}
                                    className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                                  />
                                  <div className="flex justify-between text-[9px] text-slate-400 mt-1">
                                    <span>0</span>
                                    <span className="font-bold text-indigo-605">5 (Límite Legal Directo)</span>
                                    <span>12</span>
                                  </div>
                                </div>
                              </div>

                              {/* Base Educator and collaboration select controls */}
                              <div className="grid grid-cols-2 gap-3 pt-2.5 border-t border-slate-100">
                                <div>
                                  <label className="block text-slate-600 mb-1 font-bold text-[10px]">Base Diferencial</label>
                                  <select
                                    value={selectedCourse.baseEducatorHours}
                                    onChange={(e) => updateCourse({ baseEducatorHours: Number(e.target.value) })}
                                    className="bg-slate-50 border border-slate-200 text-left p-1 rounded text-xs w-full font-bold focus:outline-indigo-600 cursor-pointer"
                                  >
                                    <option value={8}>8h (Mínimo)</option>
                                    <option value={10}>10h (Mineduc)</option>
                                    <option value={12}>12h (Reforzado)</option>
                                  </select>
                                </div>

                                <div>
                                  <label className="block text-slate-600 mb-1 font-bold text-[10px]">Acomp. Profesor</label>
                                  <select
                                    value={selectedCourse.colabHours}
                                    onChange={(e) => updateCourse({ colabHours: Number(e.target.value) })}
                                    className="bg-slate-50 border border-slate-200 text-left p-1 rounded text-xs w-full font-bold focus:outline-indigo-600 cursor-pointer"
                                  >
                                    <option value={2}>2 hrs/sem</option>
                                    <option value={3}>3 hrs (Dec 170)</option>
                                    <option value={4}>4 hrs/sem</option>
                                  </select>
                                </div>
                              </div>

                              {/* Course hour breakdown and professional title compliance */}
                              <div className="bg-slate-50 border border-slate-200 p-3 rounded-lg text-[10.5px] leading-relaxed space-y-2">
                                <div className="flex justify-between items-center border-b border-slate-200 pb-1.5">
                                  <p className="font-extrabold text-slate-700 flex items-center gap-1 uppercase tracking-wider text-[9px]">
                                    <Clock className="w-3.5 h-3.5 text-indigo-600" />
                                    Apoyos e Idoneidad Profesional (Curso Activo)
                                  </p>
                                  <button
                                    type="button"
                                    onClick={() => setShowSimExceptions(!showSimExceptions)}
                                    className="text-[9.5px] font-black text-indigo-700 hover:text-indigo-900 px-2 py-0.5 bg-indigo-50 hover:bg-indigo-100 rounded border border-indigo-200/50 transition-all cursor-pointer flex items-center gap-1"
                                  >
                                    <span>{showSimExceptions ? 'Cerrar' : 'Excepciones'}</span>
                                    <span>{showSimExceptions ? '✕' : '🎓'}</span>
                                  </button>
                                </div>
                                
                                <div className="space-y-1.5 pt-1">
                                  <div className="flex justify-between items-start gap-2 bg-white p-2 rounded border border-slate-100">
                                    <div className="text-left">
                                      <p className="font-bold text-slate-800">1. Apoyo Diferencial en Aula Común</p>
                                      <p className="text-[9.5px] text-slate-500 leading-tight">Co-enseñanza presencial directa y trabajo frente a alumnos en la sala común.</p>
                                      <p className="text-[9px] text-indigo-600 font-bold mt-1">🎓 Profesionales Idóneos:</p>
                                      <p className="text-[9px] text-slate-600 italic">Prof. de Educación Diferencial/Especial (con mención afín).</p>
                                    </div>
                                    <span className="font-mono bg-indigo-50 text-indigo-700 text-xs px-2 py-0.5 rounded font-black flex-shrink-0">
                                      {Math.min(selectedCourse.baseEducatorHours, 8)} hrs
                                    </span>
                                  </div>

                                  <div className="flex justify-between items-start gap-2 bg-white p-2 rounded border border-slate-100">
                                    <div className="text-left">
                                      <p className="font-bold text-slate-800">2. Apoyo en Aula de Recursos / Preparación</p>
                                      <p className="text-[9.5px] text-slate-500 leading-tight">Trabajo personalizado/grupal en aula de recursos, adecuación curricular PACI/DUA.</p>
                                      <p className="text-[9px] text-indigo-600 font-bold mt-1">🎓 Profesionales Idóneos:</p>
                                      <p className="text-[9px] text-slate-600 italic">Educadora Diferencial o Psicopedagogo(a) con habilitación docente Mineduc.</p>
                                    </div>
                                    <span className="font-mono bg-rose-50 text-rose-700 text-xs px-2 py-0.5 rounded font-black flex-shrink-0">
                                      {(selectedCourse.baseEducatorHours - Math.min(selectedCourse.baseEducatorHours, 8) + (selectedCourse.permanentCount * 2))} hrs
                                    </span>
                                  </div>

                                  <div className="flex justify-between items-start gap-2 bg-white p-2 rounded border border-slate-100">
                                    <div className="text-left">
                                      <p className="font-bold text-slate-800">3. Apoyo en Aula Regular (Profesor General)</p>
                                      <p className="text-[9.5px] text-slate-500 leading-tight">Planes de co-enseñanza y planificación conjunta con el educador diferencial.</p>
                                      <p className="text-[9px] text-indigo-600 font-bold mt-1">🎓 Profesionales Idóneos:</p>
                                      <p className="text-[9px] text-slate-600 italic">Prof. de Educación Básica regular, Educadora de Párvulos o Profesor de Enseñanza Media.</p>
                                    </div>
                                    <span className="font-mono bg-emerald-50 text-emerald-700 text-xs px-2 py-0.5 rounded font-black flex-shrink-0">
                                      {selectedCourse.colabHours} hrs
                                    </span>
                                  </div>
                                </div>

                                {/* Extended Legislative and Administrative exceptions (collapsible) */}
                                {showSimExceptions && (
                                  <div className="bg-amber-50/70 border border-amber-200/80 p-2.5 rounded-lg text-[10px] leading-relaxed space-y-2 mt-2 animate-fade-in text-slate-700">
                                    <p className="font-bold text-amber-900 border-b border-amber-200 pb-1 uppercase tracking-wider text-[8.5px] flex items-center gap-1">
                                      <span>⚙️ Excepciones Legales y Habilitantes Especiales (Mineduc)</span>
                                    </p>
                                    
                                    <div className="space-y-2">
                                      <div>
                                        <p className="font-bold text-amber-950">A. Autorizaciones Especiales de la SEREMI (Casos de Escasez):</p>
                                        <p className="text-[9.5px] text-slate-600 leading-tight">
                                          En zonas con escasez acreditada de especialistas o comunas de difícil desempeño, la SEREMI de Educación puede otorgar un <strong className="text-amber-900">Permiso Provisorio habilitante</strong> para ejercer la función diferencial a Licenciados en Educación Regular (básica o media), Psicopedagogos o estudiantes formales del último año de la carrera con mención afín, requiriendo registro previo.
                                        </p>
                                      </div>
                                      
                                      <div>
                                        <p className="font-bold text-amber-950">B. Equivalencia del Título de Psicopedagogía:</p>
                                        <p className="text-[9.5px] text-slate-600 leading-tight">
                                          Los Psicopedagogos son idóneos para <strong className="text-amber-900">Aula de Recursos en Educación Básica y Media</strong> y para coordinar de forma práctica, pero <span className="underline">no</span> para el Aula Común de Co-enseñanza Regular ni Educación Parvularia, salvo que acrediten un Postítulo en Deficiencias del Aprendizaje o cuenten con evaluación de equivalencia de título visada administrativamente (D.F.L. Nº 2 / Art. 2).
                                        </p>
                                      </div>

                                      <div>
                                        <p className="font-bold text-amber-950">C. Compatibilidad de Mención Cruzada (Dec. 170):</p>
                                        <p className="text-[9.5px] text-slate-600 leading-tight">
                                          Educadoras Diferenciales con mención específica en una NEE (ej. Trastornos de la Audición o Lenguaje) están capacitadas para brindar apoyos a otras NEE complementarias (ej. Trastornos del Aprendizaje o Dificultades Intelectuales) si se acredita una capacitación mínima o mediante un plan de acompañamiento integral validado por el coordinador PIE.
                                        </p>
                                      </div>
                                    </div>
                                  </div>
                                )}
                              </div>

                              {/* Course limit warning */}
                              {(selectedCourse.permanentCount > 2 || selectedCourse.transitoryCount > 5) && (
                                <div className="bg-rose-50 border border-rose-100 p-2.5 rounded-lg text-[10px] leading-tight text-rose-850 space-y-1">
                                  <p className="font-extrabold flex items-center">
                                    <AlertTriangle className="w-3.5 h-3.5 text-rose-600 mr-1 flex-shrink-0 animate-pulse" />
                                    Exceso de Cupo Decreto 170
                                  </p>
                                  <p>Este curso excede el límite estándar normativo de 2 Permanentes y 5 Transitorias.</p>
                                </div>
                              )}
                            </div>
                          ) : (
                            <div className="bg-white rounded-xl p-6 border text-center text-slate-400">
                              Selecciona o crea un curso para configurar sus parámetros.
                            </div>
                          )}
                        </div>

                        {/* RIGHT COLUMN: GRAND SUMMARY (SCHOOL CO-FINANCING & PROJECTION) */}
                        <div className="lg:col-span-12 xl:col-span-7 bg-slate-900 text-white rounded-xl p-4 md:p-5 flex flex-col justify-between space-y-6">
                          <div>
                            <div className="flex justify-between items-center mb-4 text-slate-400">
                              <span className="font-black text-[10px] uppercase tracking-wider text-teal-400 flex items-center gap-1.5">
                                <span className="w-2.5 h-2.5 bg-teal-500 rounded-full"></span>
                                Proyección de Dotación de Todo el Colegio
                              </span>
                              <span className="bg-slate-800 text-slate-300 text-[10px] px-2.5 py-1 rounded font-mono font-bold border border-slate-700 shadow-3xs">
                                {totalSchoolCourses} Cursos Simula
                              </span>
                            </div>

                            {/* Aggregations */}
                            <div className="space-y-4">
                              {/* Summary Indicators Panel */}
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                <div className="bg-slate-800/80 p-4 border border-slate-700/60 rounded-xl text-center">
                                  <span className="text-[10px] uppercase text-teal-400 block font-bold tracking-wider">Carga Total Requerida Colegio</span>
                                  <span className="text-3xl font-black text-white mt-1 block">{schoolGrandTotalHrs.toFixed(1)} hrs/sem</span>
                                  <p className="text-[9.5px] text-slate-350 mt-1">Suma acumulada de {totalSchoolCourses} cursos integrados</p>
                                </div>

                                <div className="bg-slate-800/80 p-4 border border-slate-700/60 rounded-xl text-center flex flex-col justify-center">
                                  <span className="text-[10px] uppercase text-[#38bdf8] block font-bold tracking-wider">Población de Estudiantes PIE</span>
                                  <span className="text-2xl font-black text-white mt-1 block">{totalSchoolStudents} Alumnos</span>
                                  <div className="flex justify-center gap-2 mt-1 text-[9.5px] text-slate-300">
                                    <span className="font-semibold text-pink-300">{totalSchoolPermanent} Permanentes</span>
                                    <span>•</span>
                                    <span className="font-semibold text-sky-305">{totalSchoolTransitory} Transitorios</span>
                                  </div>
                                </div>
                              </div>

                              {/* FTE Calculations */}
                              <div className="grid grid-cols-2 gap-2 text-[10px] bg-slate-800/40 p-3 rounded-lg border border-slate-700/50">
                                <div className="text-left">
                                  <span className="text-[#94a3b8] block uppercase text-[8.5px] tracking-wider font-bold">Docentes Diferenciales (44h):</span>
                                  <span className="text-sm font-black text-teal-400">{fteEducators} <span className="font-normal text-slate-300 text-[11px]">Jornadas Completas (FTE)</span></span>
                                </div>
                                <div className="text-left border-l border-slate-800 pl-3">
                                  <span className="text-[#94a3b8] block uppercase text-[8.5px] tracking-wider font-bold">Especialistas Clínicos (44h):</span>
                                  <span className="text-sm font-black text-teal-400">{fteSpecialists} <span className="font-normal text-slate-300 text-[11px]">Jornadas Completas (FTE)</span></span>
                                </div>
                              </div>

                              {/* Hourly distribution details for the whole school */}
                              <div className="space-y-1.5 text-xs">
                                <span className="text-[10px] font-bold text-slate-400 uppercase block tracking-wider mb-1">Cálculo de Horas Semanales Consolidadas:</span>
                                
                                <div className="space-y-2 bg-slate-850/40 p-2.5 rounded-lg border border-slate-800/85">
                                  <div className="flex justify-between items-start bg-slate-800/30 p-2.5 rounded hover:bg-slate-800/50 transition-colors">
                                    <div className="text-left max-w-[80%]">
                                      <span className="flex items-center text-teal-300 font-bold text-[11px]">
                                        <span className="w-1.5 h-1.5 rounded-full bg-teal-400 mr-2"></span>
                                        Apoyo Diferencial en Aula Común:
                                      </span>
                                      <span className="text-[9.5px] text-slate-400 block mt-0.5 font-medium leading-tight">
                                        Co-enseñanza presencial obligatoria frente a alumnos en la sala común. <strong className="text-teal-200">Títulos Habilitantes:</strong> Profesor(a) de Educación Diferencial o Especial con mención idónea según la NEE.
                                      </span>
                                    </div>
                                    <span className="font-mono font-bold text-white text-right text-xs bg-slate-900 px-2 py-0.5 rounded shadow-2xs mt-0.5">{schoolDiffInClassHrs.toFixed(1)} hrs</span>
                                  </div>

                                  <div className="flex justify-between items-start bg-slate-800/30 p-2.5 rounded hover:bg-slate-800/50 transition-colors">
                                    <div className="text-left max-w-[80%]">
                                      <span className="flex items-center text-[#38bdf8] font-bold text-[11px]">
                                        <span className="w-1.5 h-1.5 rounded-full bg-sky-400 mr-2"></span>
                                        Apoyo Diferencial en Aula de Recursos:
                                      </span>
                                      <span className="text-[9.5px] text-slate-400 block mt-0.5 font-medium leading-tight">
                                        Atención adaptada individual/grupal complementaria y preparación DUA/PACI. <strong className="text-sky-305">Títulos Habilitantes:</strong> Prof. de Educación Diferencial o Psicopedagogo(a) habilitado por el D.F.L. Nº 2.
                                      </span>
                                    </div>
                                    <span className="font-mono font-bold text-white text-right text-xs bg-slate-900 px-2 py-0.5 rounded shadow-2xs mt-0.5">{schoolDiffInResourceHrs.toFixed(1)} hrs</span>
                                  </div>

                                  <div className="flex justify-between items-start bg-slate-800/30 p-2.5 rounded hover:bg-slate-800/50 transition-colors">
                                    <div className="text-left max-w-[80%]">
                                      <span className="flex items-center text-emerald-300 font-bold text-[11px]">
                                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 mr-2"></span>
                                        Profesores de Aula Regular (Co-Docencia & Coordinación):
                                      </span>
                                      <span className="text-[9.5px] text-slate-400 block mt-0.5 font-medium leading-tight">
                                        Horas de plan escolar ordinario destinadas a planificación conjunta y codocencia. <strong className="text-emerald-250">Títulos Habilitantes:</strong> Docente de Educación Parvularia, Básica Regular o Enseñanza Media habilitado.
                                      </span>
                                    </div>
                                    <span className="font-mono font-bold text-white text-right text-xs bg-slate-900 px-2 py-0.5 rounded shadow-2xs mt-0.5">{schoolTeacherHrs.toFixed(1)} hrs</span>
                                  </div>

                                  <div className="flex justify-between items-start bg-slate-800/30 p-2.5 rounded hover:bg-slate-800/50 transition-colors">
                                    <div className="text-left max-w-[80%]">
                                      <span className="flex items-center text-pink-300 font-bold text-[11px]">
                                        <span className="w-1.5 h-1.5 rounded-full bg-pink-400 mr-2"></span>
                                        Psicólogos PIE / Terapeutas de Regulación:
                                      </span>
                                      <span className="text-[9.5px] text-slate-400 block mt-0.5 font-medium leading-tight">
                                        Evaluaciones, diagnóstico multidisciplinar, contención adaptada y talleres. <strong className="text-pink-200">Títulos Habilitantes:</strong> Licenciatura en Psicología y Título de Psicólogo(a) Clínico/Educacional.
                                      </span>
                                    </div>
                                    <span className="font-mono font-bold text-[#ffccd5] text-right text-xs bg-slate-900 px-2 py-0.5 rounded shadow-2xs mt-0.5">{schoolPsychoHrs.toFixed(1)} hrs</span>
                                  </div>

                                  <div className="flex justify-between items-start bg-slate-800/30 p-2.5 rounded hover:bg-slate-800/50 transition-colors">
                                    <div className="text-left max-w-[80%]">
                                      <span className="flex items-center text-purple-300 font-bold text-[11px]">
                                        <span className="w-1.5 h-1.5 rounded-full bg-purple-400 mr-2"></span>
                                        Fonoaudiólogos u Otros Especialistas de Salud:
                                      </span>
                                      <span className="text-[9.5px] text-slate-400 block mt-0.5 font-medium leading-tight">
                                        Trastornos espectro autista (TEA), TEL, integración psicomotriz y sensorial. <strong className="text-purple-250">Títulos Habilitantes:</strong> Fonoaudiólogo(a), Terapeuta Ocupacional o Kinesiólogo(a) registrado en la Sup. de Salud.
                                      </span>
                                    </div>
                                    <span className="font-mono font-bold text-white text-right text-xs bg-slate-900 px-2 py-0.5 rounded shadow-2xs mt-0.5">{schoolOtherHrs.toFixed(1)} hrs</span>
                                  </div>

                                  <div className="flex justify-between items-start bg-slate-800/30 p-2.5 rounded border-t border-slate-800 pt-2 hover:bg-slate-800/50 transition-colors">
                                    <div className="text-left max-w-[80%]">
                                      <span className="flex items-center text-slate-300 font-bold text-[11px]">
                                        <span className="w-1.5 h-1.5 rounded-full bg-slate-400 mr-2"></span>
                                        Coordinador PIE Establecimiento (Gestión técnica):
                                      </span>
                                      <span className="text-[9.5px] text-slate-400 block mt-0.5 font-medium leading-tight">
                                        Articulación de informes trimestrales, cumplimiento ante Supereduc y firma biométrica. <strong className="text-slate-205">Títulos Habilitantes:</strong> Educador Diferencial o Psicopedagogo(a) con postítulo o curso de Coordinación PIE de al menos 80 horas.
                                      </span>
                                    </div>
                                    <span className="font-mono font-bold text-white text-right text-xs bg-slate-900 px-2 py-0.5 rounded shadow-2xs mt-0.5">{schoolCoordHrs.toFixed(1)} hrs</span>
                                  </div>
                                </div>

                                {/* Professional title exceptions block for school summary */}
                                <div className="bg-slate-800/40 border border-slate-800 p-2.5 rounded-lg text-[10px] leading-relaxed text-slate-300 space-y-2 mt-2">
                                  <p className="font-extrabold text-teal-400 uppercase tracking-wider text-[8.5px] flex items-center gap-1">
                                    <span>📢 Excepciones e Idoneidades Especiales de Contratación (PIE):</span>
                                  </p>
                                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-[9.5px]">
                                    <div className="border-r border-slate-800/80 pr-2 text-left">
                                      <p className="font-bold text-teal-300 text-[10px] mb-0.5">1. Coordinador(a) Establecimiento:</p>
                                      <span className="leading-tight block text-slate-400">
                                        A falta de Educador Diferencial calificado, <strong className="text-white">Psicopedagogos u otros profesionales del área psicosocial</strong> con postítulos afines o capacitación en gestión PIE (mínimo 80 horas) pueden asumir la coordinación transitoria mediante una <strong className="text-amber-300">Declaración de Idoneidad / Autorización de la Dirección Provincial</strong>, limitado a funciones técnicas y administrativas.
                                      </span>
                                    </div>
                                    <div className="text-left">
                                      <p className="font-bold text-teal-300 text-[10px] mb-0.5">2. Licenciatura e Inscripción de Salud:</p>
                                      <span className="leading-tight block text-slate-400">
                                        <strong className="text-white">Psicólogos, Fonoaudiólogos y Terapeutas Ocupacionales</strong> extranjeros o con licenciaturas afines pueden postular a puestos PIE siempre que cuenten con su título apostillado / revalidado por la Universidad de Chile y posean su inscripción vigente en el <strong className="text-sky-305">Registro de Prestadores Individuales de la Superintendencia de Salud (SIS)</strong>, requisito exclusivo para emitir diagnósticos válidos de NEE.
                                      </span>
                                    </div>
                                  </div>
                                </div>
                              </div>

                              {/* DYNAMIC SUBJECT CHIPS BASED ON TEACHING MODALITY OF THE ACTIVE COURSE */}
                              {selectedCourse && (
                                <div className="bg-slate-800/50 p-3.5 rounded-xl border border-slate-700/80 space-y-2 text-left">
                                  <span className="text-[10px] font-bold text-indigo-300 uppercase block tracking-wider flex items-center gap-1.5">
                                    <BookOpen className="w-3.5 h-3.5 text-indigo-400" />
                                    Asignaturas e Imputación Horaria ({selectedCourse.name})
                                  </span>
                                  <p className="text-[10px] text-slate-405 italic">Estudiado según modalidad {modalityLabel}</p>
                                  <div className="divide-y divide-slate-800 pt-1">
                                    {subjectsList.map((subj, idx) => (
                                      <div key={idx} className="py-2.5 first:pt-0 last:pb-0 flex justify-between gap-3 text-[11px]">
                                        <div className="text-left">
                                          <p className="font-extrabold text-teal-300">{subj.name}</p>
                                          <p className="text-[10px] text-slate-400 mt-0.5 leading-tight">{subj.desc}</p>
                                        </div>
                                        <div className="text-right flex-shrink-0">
                                          <span className="bg-indigo-900/80 text-teal-350 text-[10px] px-2 py-0.5 rounded font-mono font-bold block">
                                            {subj.hours} hrs/sem
                                          </span>
                                          <span className="text-[9px] text-[#94a3b8] block mt-0.5 font-sans text-right">Por curso</span>
                                        </div>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              )}
                            </div>
                          </div>

                          <div className="pt-3 border-t border-slate-800 text-[9.5px] text-slate-400 leading-relaxed text-left">
                            💡 <strong>Fórmula de Co-financiamiento:</strong> Las fracciones horarias son calculadas normativamente para asegurar el cumplimiento en los procesos de fiscalización ante la Superintendencia de Educación, requiriendo firma de registros biométricos de cada sesión.
                          </div>
                        </div>
                      </>
                    );
                  })()}
                </div>
              )}

              {/* DETALLE Y EXPLICACIÓN DE JUSTIFICACIÓN DE ESPECIALISTAS Y ASIGNATURAS PLANIFICADAS */}
              <div className="border-t border-slate-200 pt-6 mt-6 space-y-6">
                <div>
                  <h4 className="font-extrabold text-[#0f172a] text-xs uppercase tracking-wider flex items-center gap-2 mb-2">
                    <Activity className="w-4 h-4 text-emerald-600" />
                    Guía de Justificación de Especialistas y Asignaturas PIE
                  </h4>
                  <p className="text-xs text-slate-500">
                    Sustento técnico-normativo conforme a los decretos de Educación Especial en Chile (Decreto 170 y Decreto 83) para justificar horas de contratación y distribución en aula común.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Especialistas Justificación */}
                  <div className="bg-slate-50 rounded-xl p-5 border border-slate-200">
                    <div className="flex items-center space-x-2 border-b pb-3 mb-3">
                      <Users className="w-4 h-4 text-indigo-600" />
                      <span className="font-extrabold text-slate-800 text-xs uppercase">Sustento Horas Especialistas</span>
                    </div>

                    <div className="space-y-4">
                      <div className="bg-white p-3.5 rounded-lg border border-slate-100 shadow-3xs leading-relaxed">
                        <div className="flex justify-between items-center mb-1.5">
                          <span className="font-bold text-slate-900 text-xs flex items-center gap-1.5">
                            <span className="w-2.5 h-2.5 rounded-full bg-pink-500"></span>
                            Psicólogo / Psicopedagogo
                          </span>
                          <span className="text-[10px] font-mono font-bold bg-pink-50 text-pink-700 px-2 py-0.5 rounded">
                            0.5h Trans. | 1.0h Perm.
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-650">
                          <strong>Justificación clínica:</strong> Evaluaciones multidimensionales, aplicación de pruebas (WISC-V, Baterías Psicopedagógicas), seguimiento de convivencia, talleres de regulación emocional y contención ante descompensaciones de alumnos con TEA o Discapacidad Intelectual.
                        </p>
                      </div>

                      <div className="bg-white p-3.5 rounded-lg border border-slate-100 shadow-3xs leading-relaxed">
                        <div className="flex justify-between items-center mb-1.5">
                          <span className="font-bold text-slate-900 text-xs flex items-center gap-1.5">
                            <span className="w-2.5 h-2.5 rounded-full bg-purple-500"></span>
                            Fonoaudiólogo(a) / Terapeuta
                          </span>
                          <span className="text-[10px] font-mono font-bold bg-purple-50 text-purple-700 px-2 py-0.5 rounded">
                            0.25h Trans. | 0.75h Perm.
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-650">
                          <strong>Justificación clínica:</strong> Intervención en Trastornos de Comunicación (TEL mixto/expresivo), estimulación del lenguaje comprensivo/expresivo, terapia de adaptación sensorial para integración en la sala común y andamiaje psicomotriz en NEE permanentes severas.
                        </p>
                      </div>

                      <div className="bg-rose-50/50 p-3 rounded-lg border border-rose-100/80 text-[11px] text-rose-800 leading-tight">
                        <strong>📌 Nota Técnica fiscalizable:</strong> La Superintendencia de Educación exige que cada sesión de estos especialistas cuente con registro de firma del apoderado, RUT del profesional e informe trimestral que justifique los fondos PIE.
                      </div>
                    </div>
                  </div>

                  {/* Asignaturas Recomendadas */}
                  <div className="bg-slate-50 rounded-xl p-5 border border-slate-200">
                    <div className="flex items-center space-x-2 border-b pb-3 mb-3">
                      <BookOpen className="w-4 h-4 text-emerald-600" />
                      <span className="font-extrabold text-slate-800 text-xs uppercase">Asignaturas con Co-docencia PIE</span>
                    </div>

                    <div className="space-y-3.5">
                      <p className="text-[11px] text-slate-600 leading-relaxed">
                        Las orientaciones ministeriales obligan dictar co-docencia de Educadora Diferencial en aula regular, priorizando las siguientes asignaturas troncales y de acceso:
                      </p>

                      <div className="space-y-2">
                        <div className="flex justify-between items-start bg-white p-2.5 rounded-lg border border-slate-100">
                          <div className="text-left">
                            <span className="font-bold text-slate-900 text-xs block">Lenguaje y Comunicación</span>
                            <span className="text-[10px] text-slate-500 leading-tight block mt-0.5">Andamiaje de habilidades de lectoescritura, vocabulario y comprensión lectora.</span>
                          </div>
                          <span className="text-[10.5px] font-bold bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded-md flex-shrink-0">
                            4 hrs/sem
                          </span>
                        </div>

                        <div className="flex justify-between items-start bg-white p-2.5 rounded-lg border border-slate-100">
                          <div className="text-left">
                            <span className="font-bold text-slate-900 text-xs block">Matemáticas</span>
                            <span className="text-[10px] text-slate-500 leading-tight block mt-0.5">Adaptaciones COPISI (concreto-pictórico-simbólico) y resolución simplificada.</span>
                          </div>
                          <span className="text-[10.5px] font-bold bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded-md flex-shrink-0">
                            4 hrs/sem
                          </span>
                        </div>

                        <div className="flex justify-between items-start bg-white p-2.5 rounded-lg border border-slate-100">
                          <div className="text-left">
                            <span className="font-bold text-slate-900 text-xs block">Historia / Ciencias o Acceso</span>
                            <span className="text-[10px] text-slate-500 leading-tight block mt-0.5">Evaluación diversificada (Decreto 83), glosarios ilustrados y talleres de aula de recursos.</span>
                          </div>
                          <span className="text-[10.5px] font-bold bg-slate-100 text-slate-700 px-2 py-0.5 rounded-md flex-shrink-0">
                            2 hrs/sem
                          </span>
                        </div>
                      </div>

                      <div className="bg-indigo-50/50 p-2.5 rounded-lg border border-indigo-100 text-[10.5px] text-indigo-905 leading-tight">
                        <strong>ℹ️ Decreto 83:</strong> Permite flexibilizar los tiempos, objetivos y evaluaciones para que estas asignaturas se adapten al ritmo del estudiante utilizando el Diseño Universal para el Aprendizaje (DUA).
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Quick guide of responsibilities */}
            <div className="bg-slate-900 text-white rounded-xl p-6 text-left space-y-4">
              <div className="flex items-center space-x-2">
                <ShieldCheck className="w-5 h-5 text-indigo-400" />
                <h3 className="font-extrabold text-sm tracking-wider uppercase">Políticas Corporativas de Doble Resguardo y Privacidad PIE</h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs text-slate-300">
                <div className="space-y-1">
                  <h4 className="font-bold text-white uppercase text-[10px] tracking-wide text-indigo-400">1. Segregación de Roles</h4>
                  <p className="leading-relaxed">Los docentes de asignatura solo visualizan las adecuaciones metodológicas de aula (PACI), sin tener acceso a los diagnósticos psiquiátricos crudos de la carpeta médica.</p>
                </div>
                <div className="space-y-1">
                  <h4 className="font-bold text-white uppercase text-[10px] tracking-wide text-indigo-400">2. Firmas Digitales Auditadas</h4>
                  <p className="leading-relaxed">Cada sesión clínica individual o grupal ejecutada con fondos PIE debe estar grabada y firmada digitalmente con token único del profesional para auditoría de Superintendencia.</p>
                </div>
                <div className="space-y-1">
                  <h4 className="font-bold text-white uppercase text-[10px] tracking-wide text-indigo-400">3. Control Financiero Sostenedor</h4>
                  <p className="leading-relaxed">La Subvención PIE se rige por rendición de cuentas estricta. El Sostener puede controlar el total de horas facturadas versus las reportadas en libreta clínica.</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: NÓMINA DE ALUMNOS PIE */}
        {activeTab === 'nomina' && (
          <div className="space-y-4 animate-fade-in text-left" id="pie-nomina-view">
            {/* Filters Bar */}
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="flex flex-wrap items-center gap-3">
                <div className="relative">
                  <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Buscar por nombre, RUT o ID..."
                    value={filterSearch}
                    onChange={(e) => setFilterSearch(e.target.value)}
                    className="pl-9 pr-4 py-2 bg-slate-50 border rounded-lg focus:bg-white focus:outline-none w-[200px]"
                  />
                </div>

                <div className="flex items-center space-x-1.5">
                  <span className="font-semibold text-slate-500">Categoría NEE:</span>
                  <select
                    value={filterCategory}
                    onChange={(e) => setFilterCategory(e.target.value as any)}
                    className="bg-slate-50 border rounded-lg p-1.5 text-xs font-semibold cursor-pointer"
                  >
                    <option value="Todos">Todos</option>
                    <option value="Permanente">Permanente (Autismo, Intelectual, Visual)</option>
                    <option value="Transitoria">Transitoria (TDAH, Lenguaje, DEA)</option>
                  </select>
                </div>

                <div className="flex items-center space-x-1.5">
                  <span className="font-semibold text-slate-500">Diagnóstico:</span>
                  <select
                    value={filterDiagnosis}
                    onChange={(e) => setFilterDiagnosis(e.target.value as any)}
                    className="bg-slate-50 border rounded-lg p-1.5 text-xs font-semibold cursor-pointer"
                  >
                    <option value="Todos">Todos</option>
                    <option value="TEA">TEA</option>
                    <option value="TDAH">TDAH</option>
                    <option value="TEL">TEL</option>
                    <option value="FIL">FIL</option>
                    <option value="Otra">Otra</option>
                  </select>
                </div>
              </div>

              <div className="text-[11px] font-mono font-bold text-slate-500">
                Mostrando {displayedRecords.length} de {pieRecords.length} alumnos PIE
              </div>
            </div>

            {/* Grid display */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {displayedRecords.map((record) => {
                const matchesEnroll = enrollmentList.find(e => e.id === record.studentId);
                const hasCriticalAlert = medicalDocs.some(d => d.studentId === record.studentId && d.status === 'Vencido');

                return (
                  <div key={record.id} className="bg-white border rounded-xl p-5 shadow-xs flex flex-col justify-between space-y-4 hover:border-indigo-400 transition-all">
                    
                    <div className="space-y-2">
                      <div className="flex justify-between items-start">
                        <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest">EXPEDIENTE {record.id}</span>
                        <div className="flex space-x-1">
                          <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold ${
                            record.diagnosisType === 'Permanente' 
                              ? 'bg-purple-100 text-purple-700 border border-purple-200' 
                              : 'bg-indigo-100 text-indigo-700 border border-indigo-200'
                          }`}>
                            {record.diagnosisType}
                          </span>
                          <span className="bg-slate-900 text-slate-100 text-[9px] font-extrabold px-2 py-0.5 rounded font-mono">
                            {record.diagnosticCode}
                          </span>
                        </div>
                      </div>

                      <div className="space-y-0.5">
                        <h4 className="font-extrabold text-slate-900 text-sm">{record.studentName}</h4>
                        <p className="text-xs text-slate-500 font-semibold">{record.grade}</p>
                        {matchesEnroll?.rut && (
                          <p className="text-[10px] text-slate-400 font-mono">RUT: {matchesEnroll.rut}</p>
                        )}
                      </div>
                    </div>

                    <div className="bg-slate-50 p-3 rounded-lg border border-slate-100 text-xs text-slate-600 leading-relaxed italic">
                      <span className="font-bold text-[9px] uppercase tracking-wide text-slate-450 block not-italic mb-1">Adecuación de Aula (Decreto 83):</span>
                      &ldquo;{record.paciProgressNote.slice(0, 100)}...&rdquo;
                    </div>

                    <div className="space-y-2.5 pt-2 border-t text-xs text-slate-500">
                      <div className="flex justify-between">
                        <span>Horas Semanales de Apoyo:</span>
                        <span className="font-bold text-slate-800">{record.weeklyHours} hrs</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Profesional Coordinador:</span>
                        <span className="font-bold text-slate-800">{record.specialistName}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span>Carpeta Médica:</span>
                        {hasCriticalAlert ? (
                          <span className="text-rose-600 font-extrabold flex items-center bg-rose-50 px-1.5 py-0.5 rounded text-[10px]">
                            <AlertTriangle className="w-3.5 h-3.5 mr-1" /> Certificado Vencido
                          </span>
                        ) : (
                          <span className="text-emerald-700 font-extrabold flex items-center bg-emerald-50 px-1.5 py-0.5 rounded text-[10px]">
                            <CheckCircle className="w-3.5 h-3.5 mr-1" /> Expediente al Día
                          </span>
                        )}
                      </div>
                    </div>

                    <button
                      onClick={() => {
                        setSelectedStudentId(record.studentId);
                        setActiveTab('ficha');
                      }}
                      className="w-full bg-slate-900 hover:bg-slate-950 text-white font-bold text-xs py-2 rounded-lg flex items-center justify-center gap-1 cursor-pointer transition-all"
                    >
                      Ver Ficha PIE Completa <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                );
              })}

              {displayedRecords.length === 0 && (
                <div className="col-span-full bg-white text-center py-12 rounded-xl border border-dashed text-slate-400">
                  <Search className="w-8 h-8 mx-auto mb-2 text-slate-300" />
                  <p className="font-bold">No se encontraron alumnos con los filtros seleccionados.</p>
                  <p className="text-xs">Pruebe modificando los términos de búsqueda.</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 3: FICHA PIE INTEGRAL */}
        {activeTab === 'ficha' && (
          <div className="space-y-6 animate-fade-in text-left" id="pie-ficha-view">
            {/* Student selector banner */}
            <div className="bg-white border text-left border-slate-200 rounded-xl p-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
              <div className="flex items-center space-x-2.5">
                <span className="font-bold text-xs text-slate-500 uppercase">Seleccionar Alumno Activo:</span>
                <select
                  value={selectedStudentId}
                  onChange={(e) => setSelectedStudentId(e.target.value)}
                  className="bg-slate-50 border rounded-lg px-3 py-1.5 text-xs font-bold text-indigo-700 cursor-pointer focus:bg-white"
                >
                  {pieRecords.map(r => (
                    <option key={r.id} value={r.studentId}>{r.studentName} ({r.grade})</option>
                  ))}
                </select>
              </div>

              {detailedStudent && (
                <div className="flex space-x-2">
                  <span className="bg-slate-100 text-slate-700 px-3 py-1 rounded text-xs font-mono font-bold">
                    Código Interno PIE: {detailedStudent.id}
                  </span>
                </div>
              )}
            </div>

            {detailedStudent ? (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                
                {/* Left side: Personal details, timeline and document control */}
                <div className="lg:col-span-4 space-y-6">
                  {/* Student profile card */}
                  <div className="bg-white border rounded-xl p-5 space-y-4 shadow-xs">
                    <div className="flex items-center space-x-3.5">
                      <div className="w-12 h-12 rounded-full bg-slate-900 text-white flex items-center justify-center font-black text-sm">
                        {detailedStudent.studentName.split(' ')[0][0]}{detailedStudent.studentName.split(' ')[1]?.[0] || 'S'}
                      </div>
                      <div>
                        <h3 className="font-extrabold text-slate-900 text-sm">{detailedStudent.studentName}</h3>
                        <p className="text-xs text-slate-500 font-semibold">{detailedStudent.grade}</p>
                      </div>
                    </div>

                    <div className="space-y-2 text-xs pt-1">
                      <div className="flex justify-between border-b pb-1.5 border-slate-100">
                        <span className="text-slate-450 font-medium">RUN:</span>
                        <span className="font-mono font-bold text-slate-800">{erpStudentDetail?.rut || '19.123.456-7'}</span>
                      </div>
                      <div className="flex justify-between border-b pb-1.5 border-slate-100">
                        <span className="text-slate-450 font-medium">F. Nacimiento:</span>
                        <span className="font-bold text-slate-800">{erpStudentDetail?.birthDate || '26-04-2008'}</span>
                      </div>
                      <div className="flex justify-between border-b pb-1.5 border-slate-100">
                        <span className="text-slate-450 font-medium">Apoderado Titular:</span>
                        <span className="font-bold text-slate-800">{erpStudentDetail?.tutorName || 'Yasna Silva Olivares'}</span>
                      </div>
                      <div className="flex justify-between border-b pb-1.5 border-slate-100">
                        <span className="text-slate-450 font-medium">Fono de Contacto:</span>
                        <span className="font-bold text-indigo-600 underline font-mono">{erpStudentDetail?.tutorPhone || '+56 9 6896 3094'}</span>
                      </div>
                      <div className="flex justify-between border-b pb-1.5 border-slate-100">
                        <span className="text-slate-450 font-medium">Asistencia Promedio:</span>
                        <span className="font-bold text-slate-800 font-mono">{erpStudentDetail?.attendanceRate || 95}%</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-450 font-medium">Rendimiento Académico:</span>
                        <span className="font-bold text-emerald-700 bg-emerald-50 px-1.5 rounded font-mono">Prom. {(erpStudentDetail?.finalAverage || 5.8).toFixed(1)}</span>
                      </div>
                    </div>
                  </div>

                  {/* Medical documents shelf */}
                  <div className="bg-white border rounded-xl p-5 space-y-4 shadow-xs">
                    <div className="flex justify-between items-center">
                      <h4 className="font-bold text-xs uppercase tracking-wider text-slate-900 flex items-center">
                        <ShieldCheck className="w-4 h-4 mr-1.5 text-indigo-500" />
                        Documentación Médica / Exámenes
                      </h4>
                      {canModifyGlobal && (
                        <button
                          onClick={() => setShowDocForm(true)}
                          className="text-[11px] text-indigo-600 hover:underline font-bold flex items-center cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5 mr-0.5" /> Agregar
                        </button>
                      )}
                    </div>

                    {showDocForm && (
                      <form onSubmit={handleAddDocSubmit} className="bg-slate-50 p-3.5 border rounded-lg space-y-3 text-xs leading-none">
                        <div>
                          <label className="block text-slate-650 font-semibold mb-1">Nombre Documento</label>
                          <input
                            type="text"
                            required
                            placeholder="Ej: Informe Neurológico Dr. Rojas"
                            value={docTitle}
                            onChange={(e) => setDocTitle(e.target.value)}
                            className="bg-white border w-full p-1.5 rounded focus:outline-none"
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className="block text-slate-650 font-semibold mb-1">Tipo</label>
                            <select
                              value={docType}
                              onChange={(e) => setDocType(e.target.value as any)}
                              className="bg-white border w-full p-1 rounded"
                            >
                              <option value="Certificado Médico">Certificado Médico</option>
                              <option value="Informe Clínico">Informe Clínico</option>
                              <option value="Informe Psicológico">Informe Psicológico</option>
                              <option value="Informe Neurológico">Informe Neurológico</option>
                              <option value="Informe Fonoaudiológico">Informe Fonoaudiológico</option>
                            </select>
                          </div>
                          <div>
                            <label className="block text-slate-650 font-semibold mb-1">Emisor (Especialista)</label>
                            <input
                              type="text"
                              required
                              placeholder="Ej: Dra. Castro"
                              value={docIssuer}
                              onChange={(e) => setDocIssuer(e.target.value)}
                              className="bg-white border w-full p-1 rounded focus:outline-none"
                            />
                          </div>
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className="block text-slate-650 font-semibold mb-1">F. Emisión</label>
                            <input
                              type="date"
                              value={docIssueDate}
                              onChange={(e) => setDocIssueDate(e.target.value)}
                              className="bg-white border w-full p-1 rounded"
                            />
                          </div>
                          <div>
                            <label className="block text-slate-650 font-semibold mb-1">F. Expiración</label>
                            <input
                              type="date"
                              value={docExpiryDate}
                              onChange={(e) => setDocExpiryDate(e.target.value)}
                              className="bg-white border w-full p-1 rounded"
                            />
                          </div>
                        </div>
                        <div>
                          <label className="block text-slate-655 font-semibold mb-1">Institución Médica</label>
                          <input
                            type="text"
                            placeholder="Ej: Clínica San Fernando o CESFAM"
                            value={docInstitution}
                            onChange={(e) => setDocInstitution(e.target.value)}
                            className="bg-white border w-full p-1 rounded focus:outline-none"
                          />
                        </div>
                        <div className="flex justify-end space-x-1.5 pt-1.5 border-t">
                          <button type="button" onClick={() => setShowDocForm(false)} className="px-2.5 py-1 bg-slate-200 hover:bg-slate-300 rounded font-bold">Cancelar</button>
                          <button type="submit" className="px-3 py-1 bg-indigo-600 hover:bg-indigo-700 text-white rounded font-bold">Guardar</button>
                        </div>
                      </form>
                    )}

                    <div className="space-y-2">
                      {medicalDocs
                        .filter(d => d.studentId === selectedStudentId)
                        .map(doc => (
                          <div key={doc.id} className="border border-slate-100 rounded-lg p-3 bg-slate-50 text-xs text-slate-600 space-y-2">
                            <div className="flex justify-between items-start">
                              <div>
                                <span className="text-[9px] uppercase tracking-wider font-mono text-indigo-500 font-bold block">{doc.docType}</span>
                                <h5 className="font-extrabold text-slate-900 mt-0.5">{doc.title}</h5>
                              </div>
                              <span className={`px-2 py-0.5 rounded text-[9px] font-bold ${
                                doc.status === 'Vigente' 
                                  ? 'bg-emerald-100 text-emerald-800' 
                                  : doc.status === 'Vencido' 
                                    ? 'bg-rose-100 text-rose-800 animate-pulse' 
                                    : 'bg-amber-100 text-amber-800'
                              }`}>
                                {doc.status}
                              </span>
                            </div>

                            <div className="text-[10px] space-y-0.5 text-slate-500">
                              <p><span className="font-bold text-slate-700">Por:</span> {doc.issuerProfessional} ({doc.institution})</p>
                              <p><span className="font-bold text-slate-700">Emisión:</span> {doc.issueDate} &mdash; <span className="font-bold text-slate-700">Vence:</span> {doc.expiryDate}</p>
                            </div>

                            <div className="flex space-x-2 pt-1 border-t border-slate-150">
                              <button 
                                onClick={() => alert(`Simulando visualización segura decodificada de PDF:\nNombre: ${doc.title}\nID: ${doc.id}\nFirma digital de emisor y verificación nacional con prestadores de salud activa.`)}
                                className="text-[10px] text-indigo-600 hover:underline font-bold flex items-center cursor-pointer"
                              >
                                <Eye className="w-3 h-3 mr-1" /> Previsualizar
                              </button>
                              <button 
                                onClick={() => alert('Archivo descargado en formato encriptado conforme estándar clínico HIPAA Chileno.')}
                                className="text-[10px] text-slate-500 hover:underline font-bold flex items-center cursor-pointer"
                              >
                                <Upload className="w-3 h-3 mr-1" /> Descargar copia
                              </button>
                            </div>
                          </div>
                      ))}

                      {medicalDocs.filter(d => d.studentId === selectedStudentId).length === 0 && (
                        <p className="text-center text-slate-400 py-4 italic text-[11px]">No se registran certificados médicos para este alumno.</p>
                      )}
                    </div>
                  </div>

                  {/* Documentos Oficiales MINEDUC Guardados */}
                  <div className="bg-white border rounded-xl p-5 space-y-4 shadow-xs mt-4">
                    <div className="flex justify-between items-center">
                      <h4 className="font-bold text-xs uppercase tracking-wider text-slate-900 flex items-center">
                        <FileText className="w-4 h-4 mr-1.5 text-indigo-500" />
                        Formularios Mineduc Guardados
                      </h4>
                      <button
                        onClick={() => {
                          setLoadedMineducDocId(null);
                          setActiveTab('documentos_mineduc');
                        }}
                        className="text-[11px] text-indigo-650 hover:underline font-bold flex items-center cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5 mr-0.5" /> Nuevo
                      </button>
                    </div>

                    <div className="space-y-2">
                      {mineducSavedDocs
                        .filter(d => d.studentId === selectedStudentId)
                        .map(doc => {
                          const docTypeLabels: Record<string, string> = {
                            consentimiento: 'Consentimiento Informado',
                            salud: 'Valoración de Salud',
                            anamnesis: 'Anamnesis Integral',
                            pedagogico: 'Informe Pedagógico',
                            especializada: `Inf. Especialista (${doc.specSubtype === 'psicologico' ? 'Psicólogo' : doc.specSubtype === 'fonoaudiologico' ? 'Fonoaudiólogo' : 'Médico'})`,
                            planificacion: 'Registro / Bitácora PIE',
                            anual_familia: 'Informe Técnico Anual'
                          };
                          
                          return (
                            <div key={doc.id} className="border border-slate-100 rounded-lg p-3 bg-slate-50 text-xs text-slate-600 space-y-2">
                              <div className="flex justify-between items-start">
                                <div>
                                  <span className="text-[9px] uppercase tracking-wider font-mono text-indigo-600 font-bold block">
                                    {docTypeLabels[doc.docType] || doc.docType}
                                  </span>
                                  <h5 className="font-extrabold text-slate-900 mt-0.5">{doc.title}</h5>
                                </div>
                              </div>

                              <div className="text-[10px] space-y-0.5 text-slate-500">
                                <p><span className="font-bold text-slate-700">Guardado el:</span> {new Date(doc.savedAt).toLocaleDateString('es-CL')} {new Date(doc.savedAt).toLocaleTimeString('es-CL', {hour: '2-digit', minute: '2-digit'})}</p>
                              </div>

                              <div className="flex space-x-2 pt-1 border-t border-slate-150 font-semibold">
                                <button
                                  onClick={() => {
                                    setLoadedMineducDocId(doc.id);
                                    setActiveTab('documentos_mineduc');
                                  }}
                                  className="text-[10px] text-indigo-600 hover:underline font-bold flex items-center cursor-pointer"
                                >
                                  <FileCheck className="w-3.5 h-3.5 mr-1" /> Editar / Imprimir
                                </button>
                                <button
                                  onClick={() => {
                                    if (confirm('¿Está seguro de eliminar este documento guardado?')) {
                                      setMineducSavedDocs(prev => prev.filter(d => d.id !== doc.id));
                                    }
                                  }}
                                  className="text-[10px] text-rose-500 hover:underline font-bold flex items-center cursor-pointer"
                                >
                                  Eliminar
                                </button>
                              </div>
                            </div>
                          );
                        })}

                      {mineducSavedDocs.filter(d => d.studentId === selectedStudentId).length === 0 && (
                        <p className="text-center text-slate-400 py-3 italic text-[11px]">No hay formularios Mineduc oficiales guardados para este alumno.</p>
                      )}
                    </div>
                  </div>
                </div>

                {/* Right side Tabs for detailed school files (Evaluaciones, Atenciones, PAI, Informes, etc.) */}
                <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-5 shadow-xs space-y-4">
                  <div className="flex border-b pb-2 flex-wrap gap-2 text-xs font-bold col-span-full">
                    <span className="text-slate-450 mr-2 border-r pr-2 flex items-center uppercase tracking-wider text-[10px]">Expediente Clínico:</span>
                    <button className="text-indigo-600 border-b-2 border-indigo-600 pb-1 px-1">Ficha Clínica Principal</button>
                  </div>

                  {/* Diagnosis detail block */}
                  <div className="space-y-4">
                    <div className="flex justify-between items-center bg-slate-900 text-white p-4 rounded-lg">
                      <div>
                        <span className="text-[10px] uppercase font-mono text-purple-400 tracking-wider font-bold">Diagnóstico Base PIE</span>
                        <h4 className="text-base font-black">{detailedStudent.diagnosticCode} &mdash; Need Educativa {detailedStudent.diagnosisType}</h4>
                        <p className="text-[10px] text-slate-400">Coordinado por {detailedStudent.specialistName} &bull; Horas: {detailedStudent.weeklyHours} semanales</p>
                      </div>
                      <span className="bg-indigo-600 text-white font-mono rounded px-2.5 py-1 text-xs font-bold">{detailedStudent.individualPlanStatus}</span>
                    </div>

                    {/* PACI Progress narrative */}
                    <div className="space-y-1">
                      <label className="text-[10px] uppercase tracking-widest text-slate-400 font-bold block">
                        Bitácora y Orientaciones Curriculares (PACI)
                      </label>
                      <textarea
                        rows={3}
                        value={detailedStudent.paciProgressNote}
                        onChange={(e) => onUpdatePaciNote(detailedStudent.studentId, e.target.value)}
                        className="w-full bg-slate-50 border border-slate-300 rounded-lg p-3 text-xs leading-relaxed focus:bg-white focus:outline-none font-sans"
                        placeholder="Edite las adecuaciones curriculares aquí..."
                      />
                      <span className="text-[10px] text-slate-405 leading-none">Esta nota asume el doble resguardo legal para consulta exclusiva docente. Es autoguardada instantáneamente en local.</span>
                    </div>

                    {/* Plan de Apoyo Individual (PAI) Section */}
                    <div className="p-4 border border-indigo-150 rounded-xl bg-indigo-50/40 space-y-4">
                      <div className="flex justify-between items-center border-b border-indigo-100 pb-2">
                        <div className="flex items-center space-x-2">
                          <BrainCircuit className="w-5 h-5 text-indigo-600" />
                          <h4 className="font-extrabold text-xs uppercase tracking-wider text-slate-900">Plan de Apoyo Individual (PAI) & Decreto 83</h4>
                        </div>
                        <button
                          onClick={handleGeneratePAI_AI}
                          disabled={generatingAI}
                          className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-[11px] px-3 py-1.5 rounded flex items-center transition-all disabled:opacity-45"
                        >
                          <Sparkles className="w-3.5 h-3.5 mr-1" />
                          {generatingAI ? 'Razonando...' : 'Asesor AI Decreto 83'}
                        </button>
                      </div>

                      {paiPlans.find(p => p.studentId === selectedStudentId) ? (
                        <div className="space-y-3 text-xs text-slate-600">
                          <div>
                            <span className="font-extrabold text-slate-800 block text-[11px]">Objetivos Generales de Aprendizaje:</span>
                            <p className="bg-white border rounded p-2 mt-1 leading-relaxed">
                              {paiPlans.find(p => p.studentId === selectedStudentId)?.generalObjectives}
                            </p>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div>
                              <span className="font-extrabold text-slate-800 block text-[11px]">Objetivos Específicos:</span>
                              <p className="bg-white border rounded p-2 mt-1 whitespace-pre-wrap leading-relaxed">
                                {paiPlans.find(p => p.studentId === selectedStudentId)?.specificObjectives}
                              </p>
                            </div>
                            <div>
                               <span className="font-extrabold text-slate-800 block text-[11px]">Adecuaciones Curriculares Evaluativas:</span>
                              <p className="bg-white border rounded p-2 mt-1 whitespace-pre-wrap leading-relaxed">
                                {paiPlans.find(p => p.studentId === selectedStudentId)?.curricularAdaptations}
                              </p>
                            </div>
                          </div>

                          <div className="flex justify-between items-center pt-2 text-[10px]">
                            <div>
                              <span className="font-semibold text-slate-750">Responsables Directos:</span> {paiPlans.find(p => p.studentId === selectedStudentId)?.responsibles}
                            </div>
                            <div>
                              <span className="font-bold text-slate-755">Procentaje de Avance General:</span> 
                              <span className="font-mono text-indigo-755 ml-1 bg-indigo-100 px-1.5 py-0.5 rounded font-extrabold">{paiPlans.find(p => p.studentId === selectedStudentId)?.currentAdvance}%</span>
                            </div>
                          </div>
                        </div>
                      ) : (
                        <p className="text-center text-slate-400 py-4 italic text-xs">No hay un plan PAI estructurado activo. Haga clic en Asesor AI o complete el formulario.</p>
                      )}
                    </div>

                    {/* Clinical interventions care registry and timeline */}
                    <div className="space-y-4">
                      <div className="flex justify-between items-center border-b pb-1.5">
                        <h4 className="font-bold text-xs uppercase text-slate-900 flex items-center">
                          <Clock className="w-4.5 h-4.5 mr-1 text-slate-500" />
                          Historial de Atenciones Clínicas y Co-docencia
                        </h4>
                        {canLogInterventions && (
                          <button
                            onClick={() => setShowAtencionForm(true)}
                            className="bg-slate-900 border text-slate-100 hover:bg-slate-950 text-[11px] font-bold px-3 py-1.5 rounded-lg flex items-center cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5 mr-1" /> Registrar Sesión / Atención
                          </button>
                        )}
                      </div>

                      {showAtencionForm && (
                        <form onSubmit={handleAddAtencionSubmit} className="bg-slate-50 p-4 border border-slate-205 rounded-xl text-xs space-y-3">
                          <h5 className="font-bold text-slate-800">Registrar Intervención en Ficha Clínica</h5>
                          <div className="grid grid-cols-1 md:grid-cols-4 gap-2">
                            <div>
                              <label className="block text-slate-600 mb-0.5">Fecha Atención</label>
                              <input type="date" value={atDate} onChange={e => setAtDate(e.target.value)} className="w-full bg-white border p-1 rounded" />
                            </div>
                            <div>
                              <label className="block text-slate-600 mb-0.5">Inicio Bloque</label>
                              <input type="time" value={atStart} onChange={e => setAtStart(e.target.value)} className="w-full bg-white border p-1 rounded" />
                            </div>
                            <div>
                              <label className="block text-slate-600 mb-0.5">Término Bloque</label>
                              <input type="time" value={atEnd} onChange={e => setAtEnd(e.target.value)} className="w-full bg-white border p-1 rounded" />
                            </div>
                            <div>
                              <label className="block text-slate-650 mb-0.5">Modalidad</label>
                              <select value={atType} onChange={e => setAtType(e.target.value as any)} className="w-full bg-white border p-1 rounded text-[11px]">
                                <option value="Individual">Individual en Aula de Recursos</option>
                                <option value="Grupal">Grupal en Taller Multidisciplinario</option>
                                <option value="Co-docencia Aula">Co-docencia en Aula Común</option>
                                <option value="Reunión Familia">Reunión de Apoderado / Tutor</option>
                              </select>
                            </div>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            <div>
                              <label className="block text-slate-600 mb-0.5 font-semibold">Objetivos de la Sesión</label>
                              <input type="text" required placeholder="Ej: Ejercicio de lectoescritura adaptada" value={atObjectives} onChange={e => setAtObjectives(e.target.value)} className="w-full bg-white border p-1.5 rounded" />
                            </div>
                            <div>
                              <label className="block text-slate-600 mb-0.5 font-semibold">Actividades Pedagógicas / Clínicas</label>
                              <input type="text" required placeholder="Ej: Lecturas guiadas con pictogramas y mapa conceptual" value={atActivities} onChange={e => setAtActivities(e.target.value)} className="w-full bg-white border p-1.5 rounded" />
                            </div>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            <div>
                              <label className="block text-slate-600 mb-0.5">Resultados Observados</label>
                              <input type="text" placeholder="Ej: Se observa menor tasa de fatiga cognitiva" value={atResults} onChange={e => setAtResults(e.target.value)} className="w-full bg-white border p-1.5 rounded" />
                            </div>
                            <div>
                              <label className="block text-slate-600 mb-0.5 font-bold font-mono text-indigo-700">Firma Metropolitana Certificadora (RUT Especialista)</label>
                              <select value={atSignRut} onChange={e => setAtSignRut(e.target.value)} className="w-full bg-white border p-1.5 rounded font-mono font-bold text-slate-800">
                                <option value="">-- Elige especialista para firmar con token fiscal --</option>
                                {professionalList.map(p => (
                                  <option key={p.id} value={p.rut}>{p.name} ({p.profession} - RUT: {p.rut})</option>
                                ))}
                              </select>
                            </div>
                          </div>

                          <div className="flex justify-end space-x-2 pt-2 border-t">
                            <button type="button" onClick={() => setShowAtencionForm(false)} className="px-3 py-1.5 bg-slate-200 hover:bg-slate-300 rounded font-bold">Cancelar</button>
                            <button type="submit" className="px-4 py-1.5 bg-slate-900 text-white rounded font-bold">Firmar & Registrar Atención</button>
                          </div>
                        </form>
                      )}

                      <div className="space-y-2">
                        {atenciones
                          .filter(a => a.studentId === selectedStudentId)
                          .map(at => (
                            <div key={at.id} className="border rounded-xl p-4 bg-white border-slate-150 space-y-3">
                              <div className="flex justify-between items-center text-xs flex-wrap gap-2">
                                <span className="bg-indigo-50 border border-indigo-100 text-indigo-800 font-bold px-2 py-0.5 rounded">
                                  Intervención {at.careType}
                                </span>
                                <div className="text-slate-400 font-mono text-[10px] flex items-center">
                                  <Calendar className="w-3.5 h-3.5 mr-1" /> {at.date} &bull; {at.startTime} - {at.endTime} ({at.durationMinutes} minutos)
                                </div>
                              </div>

                              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-slate-600">
                                <div>
                                  <p className="font-bold text-slate-850">Objetivo:</p>
                                  <p className="text-slate-600 mt-0.5">{at.objectives}</p>
                                </div>
                                <div>
                                  <p className="font-bold text-slate-850">Actividades Realizadas:</p>
                                  <p className="text-slate-600 mt-0.5">{at.activities}</p>
                                </div>
                              </div>

                              <div className="pt-2.5 border-t border-slate-100 flex justify-between items-center text-[11px] text-slate-450 flex-wrap gap-2 bg-slate-50 p-2 rounded-lg">
                                <div>
                                  <span className="font-bold text-slate-700">Por Especialista:</span> {at.specialistName}
                                </div>
                                {at.signatureBase64 && (
                                  <div className="text-emerald-700 font-mono font-bold flex items-center">
                                    <ShieldCheck className="w-3.5 h-3.5 mr-1 text-emerald-600" /> FIRMADO DIGITALMENTE (RUT {at.specialistRut})
                                  </div>
                                )}
                              </div>
                            </div>
                        ))}
                      </div>
                    </div>

                    {/* AI result preview panel */}
                    {aiResult && (
                      <div className="border border-indigo-200 bg-indigo-50/50 rounded-xl p-5 space-y-3 animate-fade-in text-xs text-slate-650">
                        <div className="flex justify-between items-center border-b border-indigo-150 pb-2">
                          <h4 className="font-extrabold text-slate-905 flex items-center">
                            <Sparkles className="w-4 h-4 mr-1.5 text-indigo-600" />
                            Propuesta Diseñada por Copiloto AI ZenClass
                          </h4>
                          <button onClick={() => setAiResult(null)} className="text-slate-400 hover:text-slate-600">
                            <X className="w-4.5 h-4.5" />
                          </button>
                        </div>
                        <div className="max-h-[280px] overflow-y-auto whitespace-pre-wrap bg-white p-4 rounded-lg border border-slate-201 font-mono leading-relaxed max-w-full text-[11px] text-slate-800">
                          {aiResult}
                        </div>
                        <div className="flex gap-2">
                          <button
                            onClick={() => {
                              const blob = new Blob([aiResult], { type: 'text/plain;charset=utf-8' });
                              const url = URL.createObjectURL(blob);
                              const link = document.createElement('a');
                              link.href = url;
                              link.download = `SINTESIS_PIE_REPORTE_${detailedStudent?.studentName.replace(/\s+/g, '_')}.txt`;
                              document.body.appendChild(link);
                              link.click();
                              document.body.removeChild(link);
                            }}
                            className="bg-slate-900 text-white font-bold px-3 py-1.5 rounded text-[11px] flex items-center transition-all"
                          >
                            <Download className="w-3.5 h-3.5 mr-1" /> Guardar TXT Oficial
                          </button>
                        </div>
                      </div>
                    )}

                    {aiError && (
                      <div className="bg-rose-50 border border-rose-150 text-rose-800 p-3 rounded-lg text-xs font-mono">
                        {aiError}
                      </div>
                    )}

                    {/* Report actions block */}
                    <div className="flex flex-wrap gap-2 pt-2 border-t text-xs">
                      <span className="text-slate-400 font-bold self-center mr-1">Imprimir Reportes Oficiales:</span>
                      <button
                        onClick={handleGenerateInformReportAI}
                        disabled={generatingAI}
                        className="bg-slate-100 hover:bg-slate-200 text-slate-800 font-mono font-black border border-slate-300 rounded px-2.5 py-1.5 cursor-pointer"
                      >
                        📄 Síntesis Semestral
                      </button>
                      <button 
                        onClick={() => alert('Generando Informe de Reevaluación para Apoderado conforme Decretos 170.')}
                        className="bg-slate-100 hover:bg-slate-200 text-slate-800 font-mono font-black border border-slate-300 rounded px-2.5 py-1.5 cursor-pointer"
                      >
                        👨‍👩‍👦 Ficha para Apoderado
                      </button>
                      <button
                        onClick={handleGenerateMedicalAssessmentAI}
                        disabled={generatingAI}
                        className="bg-indigo-50 hover:bg-indigo-100 text-indigo-805 font-mono font-black border border-indigo-200 rounded px-2.5 py-1.5 cursor-pointer"
                      >
                        🧬 Ficha para Psiquiatra / Neurólogo (Derivación)
                      </button>
                    </div>

                  </div>
                </div>

              </div>
            ) : (
              <p className="text-center text-slate-400 py-12">Por favor ingrese un estudiante en PIE para comenzar.</p>
            )}
          </div>
        )}

        {/* TAB 4: RECURSOS HUMANOS / PROFESIONALES PIE */}
        {activeTab === 'recursos_humanos' && (
          <div className="space-y-6 animate-fade-in text-left text-xs" id="pie-rh-view">
            <div className="bg-white border border-slate-200 shadow-sm rounded-xl p-5 space-y-4">
              <div className="flex justify-between items-center border-b pb-2 flex-wrap gap-2">
                <div>
                  <h3 className="font-extrabold text-sm text-slate-900 uppercase">Equipo de Especialistas Multidisciplinario PIE</h3>
                  <p className="text-[11px] text-slate-500">Gestores de aula de recursos, psicólogos clínicos, fonoaudiólogos e inspectores evaluadores.</p>
                </div>
                {canModifyGlobal && (
                  <button
                    onClick={() => setShowSpecialistForm(!showSpecialistForm)}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-3.5 py-2 rounded-lg flex items-center transition-all cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5 mr-1" /> Reclutación Directa Especialistas
                  </button>
                )}
              </div>

              {showSpecialistForm && (
                <form onSubmit={handleAddSpecialistSubmit} className="bg-slate-50 border p-4 rounded-xl space-y-3">
                  <h4 className="font-bold text-slate-800">Contratar Funcionario en Módulo PIE</h4>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-slate-650 font-semibold mb-1">Nombre Completo</label>
                      <input type="text" required placeholder="Ej: Marcela Paz Alarcón" value={specName} onChange={e => setSpecName(e.target.value)} className="w-full bg-white border p-1.5 rounded focus:outline-none" />
                    </div>
                    <div>
                      <label className="block text-slate-650 font-semibold mb-1">RUT Nacional chileno</label>
                      <input type="text" required placeholder="Ej: 15.662.118-K" value={specRut} onChange={e => setSpecRut(e.target.value)} className="w-full bg-white border p-1.5 rounded focus:outline-none" />
                    </div>
                    <div>
                      <label className="block text-slate-650 font-semibold mb-1">Profesión / Función Especializada</label>
                      <select value={specProfession} onChange={e => setSpecProfession(e.target.value as any)} className="w-full bg-white border p-1 rounded font-bold">
                        <option value="Profesor Diferencial">Profesor Diferencial / Educación Especial</option>
                        <option value="Coordinador PIE">Coordinador Principal PIE</option>
                        <option value="Psicólogo">Psicólogo Infanto-Juvenil</option>
                        <option value="Fonoaudiólogo">Fonoaudiólogo Clínico</option>
                        <option value="Terapeuta Ocupacional">Terapeuta Ocupacional</option>
                        <option value="Psicopedagogo">Psicopedagogo</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-slate-650 font-semibold mb-1">Especialización de Postgrado</label>
                      <input type="text" placeholder="Ej: Máster en Neurodiversidad" value={specSpecialty} onChange={e => setSpecSpecialty(e.target.value)} className="w-full bg-white border p-1.5 rounded focus:outline-none" />
                    </div>
                    <div>
                      <label className="block text-slate-650 font-semibold mb-1">Registro Nacional de Salud (Minsal / SENADIS)</label>
                      <input type="text" placeholder="Ej: REG-201948" value={specRegistry} onChange={e => setSpecRegistry(e.target.value)} className="w-full bg-white border p-1.5 rounded focus:outline-none" />
                    </div>
                    <div>
                      <label className="block text-slate-650 font-semibold mb-1">Horas de Contrato Semanales</label>
                      <input type="number" min={1} max={44} value={specHours} onChange={e => setSpecHours(Number(e.target.value))} className="w-full bg-white border p-1.5 rounded focus:outline-none" />
                    </div>
                  </div>

                  <div className="flex justify-end space-x-1.5 pt-2 border-t">
                    <button type="button" onClick={() => setShowSpecialistForm(false)} className="px-3.5 py-1.5 bg-slate-200 text-slate-705 rounded font-bold">Cancelar</button>
                    <button type="submit" className="px-4 py-1.5 bg-indigo-600 text-white rounded font-bold">Contratar Funcionario</button>
                  </div>
                </form>
              )}

              {/* Grid table */}
              <div className="overflow-x-auto">
                <table className="w-full border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b text-[10px] uppercase tracking-wider font-extrabold text-slate-500">
                      <th className="p-3 text-left">Profesional / RUN</th>
                      <th className="p-3 text-left">Especialidad</th>
                      <th className="p-3 text-center">N° Registro Clínico</th>
                      <th className="p-3 text-center">Horas Contrato</th>
                      <th className="p-3 text-center">Horas Ejecutadas</th>
                      <th className="p-3 text-center">Estado de Desempeño</th>
                      <th className="p-3 text-center">Acciones</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y text-slate-700">
                    {professionalList.map(spec => (
                      <tr key={spec.id} className="hover:bg-slate-50">
                        <td className="p-3">
                          <span className="font-extrabold text-slate-900 block">{spec.name}</span>
                          <span className="text-[10px] text-slate-400 font-mono">RUT: {spec.rut} &bull; {spec.profession}</span>
                        </td>
                        <td className="p-3">
                          <span className="font-bold text-slate-700 block">{spec.specialty}</span>
                          <span className="text-[10px] text-indigo-600 font-semibold">Cursos: {spec.assignedCourses.join(', ') || 'Global'}</span>
                        </td>
                        <td className="p-3 text-center font-mono font-bold text-slate-600">
                          {spec.nationalRegistryNum}
                        </td>
                        <td className="p-3 text-center font-mono font-bold text-slate-800">
                          {spec.contractedHours} hrs
                        </td>
                        <td className="p-3 text-center font-mono text-indigo-700 font-black">
                          {spec.executedHours} hrs
                        </td>
                        <td className="p-3 text-center">
                          <span className="bg-emerald-50 text-emerald-800 px-2 py-0.5 rounded font-bold text-[10px] border border-emerald-200">
                            98% Excelente
                          </span>
                        </td>
                        <td className="p-3 text-center">
                          <button
                            onClick={() => alert(`Ficha laboral auditada de: ${spec.name}\nRegistro Ministerial: ${spec.nationalRegistryNum}\nHoras acumuladas: ${spec.executedHours} de ${spec.contractedHours}\nRendimiento clínico óptimo conforme estándares de Superintendencia.`)}
                            className="text-indigo-600 hover:underline font-bold"
                          >
                            Ver Expediente
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* ASIGNADOR DE PROFESIONALES POR CURSO Y ALUMNOS */}
            <div className="bg-white border border-slate-200 shadow-sm rounded-xl p-5 space-y-4">
              <div>
                <h3 className="font-extrabold text-sm text-slate-900 uppercase flex items-center gap-1.5">
                  <Users className="w-5 h-5 text-indigo-600" />
                  Asignador de Especialistas por Curso y Alumnos
                </h3>
                <p className="text-[11px] text-slate-500">
                  Configure los cursos asignados para co-enseñanza y los alumnos específicos asignados bajo tutoría individualizada PIE.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2">
                {/* Col 1: Seleccionar Especialista */}
                <div className="space-y-3 bg-slate-50/50 p-4 rounded-xl border border-slate-100 text-left">
                  <label className="block text-slate-705 font-extrabold text-[11px] uppercase tracking-wider">
                    1. Seleccionar Profesional PIE
                  </label>
                  <select 
                    value={selectedAllocProfId} 
                    onChange={(e) => setSelectedAllocProfId(e.target.value)} 
                    className="w-full bg-white border border-slate-200 p-2 rounded-lg font-bold text-slate-800 focus:outline-none"
                  >
                    {professionalList.map(p => (
                      <option key={p.id} value={p.id}>
                        {p.name} ({p.profession})
                      </option>
                    ))}
                  </select>

                  {/* Selected specialist detail card */}
                  {(() => {
                    const prof = professionalList.find(p => p.id === selectedAllocProfId);
                    if (!prof) return null;
                    return (
                      <div className="bg-white border border-indigo-100 p-3 rounded-lg space-y-1.5 text-[10.5px]">
                        <p className="font-bold text-indigo-950">{prof.name}</p>
                        <p className="text-slate-500">{prof.profession} &bull; Reg: {prof.nationalRegistryNum}</p>
                        <p className="text-slate-505 font-mono">Contratado: {prof.contractedHours} hrs</p>
                        <div className="pt-1.5 border-t text-[10px] text-slate-600">
                          <span className="font-bold text-indigo-600">Asignaciones Actuales:</span>
                          <p className="mt-0.5">&bull; Cursos: {prof.assignedCourses?.join(', ') || 'Ninguno'}</p>
                          <p>&bull; Alumnos asignados: {pieRecords.filter(r => prof.assignedStudentIds?.includes(r.studentId)).length} alumnos</p>
                        </div>
                      </div>
                    );
                  })()}
                </div>

                {/* Col 2: Cursos de Co-enseñanza */}
                <div className="space-y-3 bg-slate-50/50 p-4 rounded-xl border border-slate-100 text-left">
                  <label className="block text-slate-705 font-extrabold text-[11px] uppercase tracking-wider">
                    2. Cursos Académicos Asignados
                  </label>
                  <p className="text-[10px] text-slate-400">Marque los cursos donde realiza co-enseñanza el especialista.</p>
                  
                  <div className="space-y-1.5 max-h-[180px] overflow-y-auto bg-white p-2 rounded-lg border border-slate-200/50">
                    {pieCourseList.length === 0 ? (
                      <p className="text-slate-400 text-center py-4 text-[10.5px]">No hay cursos asignados. Añada los vigentes abajo.</p>
                    ) : (
                      pieCourseList.map(courseName => {
                        const isChecked = allocCourses.includes(courseName);
                        return (
                          <div key={courseName} className="flex items-center justify-between p-1 hover:bg-slate-50 rounded text-slate-700">
                            <label className="flex items-center space-x-2 cursor-pointer flex-1">
                              <input 
                                type="checkbox" 
                                checked={isChecked}
                                onChange={() => {
                                  if (isChecked) {
                                    setAllocCourses(prev => prev.filter(c => c !== courseName));
                                  } else {
                                    setAllocCourses(prev => [...prev, courseName]);
                                  }
                                }}
                                className="rounded border-slate-300 text-indigo-650 focus:ring-indigo-500" 
                              />
                              <span className="font-semibold text-[11px]">{courseName}</span>
                            </label>
                            
                            <button
                              type="button"
                              onClick={() => {
                                setPieCourseList(prev => prev.filter(c => c !== courseName));
                                setAllocCourses(prev => prev.filter(c => c !== courseName));
                              }}
                              className="text-slate-400 hover:text-rose-600 p-1 rounded hover:bg-slate-100 transition-colors cursor-pointer"
                              title="Eliminar curso de la lista"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        );
                      })
                    )}
                  </div>

                  {/* Dynamic course addition inner input form */}
                  <div className="pt-2 border-t border-slate-200 space-y-1.5">
                    <label className="block text-[10px] font-bold text-slate-500 uppercase">
                      + Agregar Curso Vigente
                    </label>
                    <div className="flex gap-1.5">
                      <input
                        type="text"
                        placeholder="Ej: 1° Medio A"
                        value={newPieCourseInput}
                        onChange={(e) => setNewPieCourseInput(e.target.value)}
                        className="flex-1 min-w-0 bg-white border border-slate-200 px-2 py-1 text-[11px] rounded-md focus:outline-none focus:border-indigo-500"
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            if (newPieCourseInput.trim()) {
                              const name = newPieCourseInput.trim();
                              if (!pieCourseList.includes(name)) {
                                setPieCourseList(prev => [...prev, name].sort());
                              }
                              setNewPieCourseInput('');
                            }
                          }
                        }}
                      />
                      <button
                        type="button"
                        onClick={() => {
                          if (newPieCourseInput.trim()) {
                            const name = newPieCourseInput.trim();
                            if (!pieCourseList.includes(name)) {
                              setPieCourseList(prev => [...prev, name].sort());
                            }
                            setNewPieCourseInput('');
                          }
                        }}
                        className="bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-[10.5px] px-2.5 py-1 rounded-md transition-all cursor-pointer"
                      >
                        Añadir
                      </button>
                    </div>
                  </div>
                </div>

                {/* Col 3: Alumnos Individuales */}
                <div className="space-y-3 bg-slate-50/50 p-4 rounded-xl border border-slate-100 text-left">
                  <label className="block text-slate-707 font-extrabold text-[11px] uppercase tracking-wider">
                    3. Alumnos Específicos Asignados
                  </label>
                  <p className="text-[10px] text-slate-404">Marque los alumnos bajo tutela o diagnóstico de este profesional.</p>
                  
                  <div className="space-y-2 max-h-[180px] overflow-y-auto bg-white p-2 rounded-lg border border-slate-200/50">
                    {pieRecords.map(student => {
                      const isChecked = allocStudents.includes(student.studentId);
                      return (
                        <label key={student.studentId} className="flex items-center justify-between p-1.5 hover:bg-slate-50 rounded cursor-pointer text-slate-700">
                          <div className="flex items-center space-x-2">
                            <input 
                              type="checkbox" 
                              checked={isChecked}
                              onChange={() => {
                                if (isChecked) {
                                  setAllocStudents(prev => prev.filter(s => s !== student.studentId));
                                } else {
                                  setAllocStudents(prev => [...prev, student.studentId]);
                                }
                              }}
                              className="rounded border-slate-300 text-indigo-650 focus:ring-indigo-500" 
                            />
                            <div>
                              <span className="font-bold text-[11px] block leading-tight text-slate-900">{student.studentName}</span>
                              <span className="text-[9px] text-slate-400 block font-mono">RUT: {student.studentId} &bull; {student.diagnosticCode}</span>
                            </div>
                          </div>
                        </label>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="flex justify-end pt-3 border-t">
                <button
                  type="button"
                  onClick={() => {
                    handleAssignProfessional(selectedAllocProfId, allocCourses, allocStudents);
                    alert(`Asignaciones de co-docencia y alumnos guardadas de forma certificada para el especialista.`);
                  }}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold px-5 py-2.5 rounded-lg text-xs shadow-sm cursor-pointer transition-all flex items-center gap-1"
                >
                  <CheckCircle className="w-4 h-4" /> Guardar Cambios de Asignación
                </button>
              </div>
            </div>
          </div>
        )}

        {/* TAB 5: REGISTRO DE ATENCIONES PIE */}
        {activeTab === 'atenciones_pie' && (
          <div className="space-y-6 animate-fade-in text-left text-xs" id="pie-atenciones-view">
            <div className="bg-white border border-slate-200 shadow-sm rounded-xl p-5 space-y-4">
              <div className="flex justify-between items-center border-b pb-3 flex-wrap gap-2">
                <div>
                  <h3 className="font-extrabold text-sm text-slate-900 uppercase flex items-center gap-1.5">
                    <FileCheck className="w-5 h-5 text-emerald-600" />
                    Módulo PIE - Registro de Intervenciones y Atenciones Autónomas
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Registre las horas de apoyo efectivo (aula regular vs aula de recursos) brindadas a sus estudiantes asignados.
                  </p>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="text-[10px] text-slate-400 font-bold">Firmando como Profesional:</span>
                  <select 
                    value={atSignRut} 
                    onChange={e => setAtSignRut(e.target.value)} 
                    className="p-1.5 bg-slate-50 border border-slate-250 rounded font-bold font-mono text-slate-700 focus:outline-none"
                  >
                    <option value="">-- Seleccionar Tu Perfil --</option>
                    {professionalList.map(p => (
                      <option key={p.id} value={p.rut}>{p.name} ({p.profession})</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Formulario de registro */}
                <div className="lg:col-span-5 bg-slate-50/50 p-4 rounded-xl border border-slate-150 space-y-3.5">
                  <h4 className="font-extrabold text-[11px] uppercase tracking-wider text-slate-700 pb-1.5 border-b">
                    Ingresar Sesión de Apoyo PIE
                  </h4>

                  <form onSubmit={(e) => {
                    if (!atSignRut) {
                      e.preventDefault();
                      alert('Debe seleccionar el Profesional PIE que firma la sesión para poder autenticar el registro.');
                      return;
                    }
                    handleAddAtencionSubmit(e);
                    alert('Atención guardada exitosamente. Las horas ejecutadas del profesional han sido acreditadas.');
                  }} className="space-y-3">
                    
                    {/* Alumno Asignado Selector */}
                    <div>
                      <label className="block text-slate-650 font-bold mb-1">1. Alumno PIE Beneficiario</label>
                      <select 
                        value={selectedStudentId} 
                        onChange={(e) => setSelectedStudentId(e.target.value)} 
                        className="w-full bg-white border p-2 rounded-lg font-bold text-slate-800 focus:outline-none"
                        required
                      >
                        <option value="">-- Seleccione el alumno --</option>
                        {(() => {
                          const activeProf = professionalList.find(p => p.rut === atSignRut);
                          return pieRecords.map(student => {
                            const isAssigned = activeProf?.assignedStudentIds?.includes(student.studentId);
                            return (
                              <option key={student.studentId} value={student.studentId}>
                                {student.studentName} ({student.diagnosticCode}) {isAssigned ? '⭐ [Asignado a ti]' : ''}
                              </option>
                            );
                          });
                        })()}
                      </select>
                      <span className="text-[9.5px] text-slate-400 block mt-1">
                        Los alumnos co-asignados con prioridad académica se indican con el prefijo ⭐.
                      </span>
                    </div>

                    {/* Fecha y rango de horas */}
                    <div className="grid grid-cols-3 gap-2">
                      <div>
                        <label className="block text-slate-650 font-bold mb-1">Fecha</label>
                        <input type="date" value={atDate} onChange={e => setAtDate(e.target.value)} className="w-full bg-white border p-1.5 rounded-lg focus:outline-none" required />
                      </div>
                      <div>
                        <label className="block text-slate-650 font-bold mb-1">Inicio</label>
                        <input type="time" value={atStart} onChange={e => setAtStart(e.target.value)} className="w-full bg-white border p-1.5 rounded-lg focus:outline-none" required />
                      </div>
                      <div>
                        <label className="block text-slate-650 font-bold mb-1">Término</label>
                        <input type="time" value={atEnd} onChange={e => setAtEnd(e.target.value)} className="w-full bg-white border p-1.5 rounded-lg focus:outline-none" required />
                      </div>
                    </div>

                    {/* Tipo de Modalidad */}
                    <div>
                      <label className="block text-slate-650 font-bold mb-1 mb-1">2. Modalidad de Apoyo / Espacio</label>
                      <select 
                        value={atType} 
                        onChange={e => setAtType(e.target.value as any)} 
                        className="w-full bg-white border p-2 rounded-lg font-semibold text-slate-850 focus:outline-none"
                      >
                        <option value="Individual">Apoyo Diferencial en Aula de Recursos (Individual)</option>
                        <option value="Grupal">Acompañamiento en Aula Común (Aula Regular)</option>
                        <option value="Asesoría Docente">Trabajo Colaborativo con Docente de Aula Regular</option>
                      </select>
                    </div>

                    {/* Objetivos */}
                    <div>
                      <label className="block text-slate-650 font-bold mb-1">3. Objetivos Abordados (PAI)</label>
                      <textarea 
                        rows={2} 
                        placeholder="Ej: Estimular la co-modulación escolar frente a tareas complejas..."
                        value={atObjectives} 
                        onChange={e => setAtObjectives(e.target.value)} 
                        className="w-full bg-white border p-2 rounded-lg font-medium focus:outline-none"
                        required
                      />
                    </div>

                    {/* Actividades */}
                    <div>
                      <label className="block text-slate-650 font-bold mb-1">4. Estrategias / Actividades de Co-docencia</label>
                      <textarea 
                        rows={2} 
                        placeholder="Ej: Uso de rúbricas visuales de auto-monitoreo de conducta..."
                        value={atActivities} 
                        onChange={e => setAtActivities(e.target.value)} 
                        className="w-full bg-white border p-2 rounded-lg font-medium focus:outline-none"
                        required
                      />
                    </div>

                    {/* Resultados */}
                    <div>
                      <label className="block text-slate-650 font-bold mb-1">5. Resultados y Observaciones</label>
                      <input 
                        type="text" 
                        placeholder="Ej: Cumple la meta escolar fijada positivamente." 
                        value={atResults} 
                        onChange={e => setAtResults(e.target.value)} 
                        className="w-full bg-white border p-2 rounded-lg font-medium focus:outline-none"
                      />
                    </div>

                    <button 
                      type="submit" 
                      className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold py-2.5 rounded-lg tracking-wider uppercase transition-colors text-[10.5px] cursor-pointer"
                    >
                      ✓ Guardar y Firmar Digitalmente
                    </button>
                  </form>
                </div>

                {/* Historial de atenciones reales */}
                <div className="lg:col-span-7 space-y-4">
                  <div className="bg-white border rounded-xl p-4 space-y-3">
                    <div className="flex justify-between items-center pb-2 border-b">
                      <h4 className="font-extrabold text-slate-800 uppercase tracking-tight">
                        Historial de Intervenciones Registradas
                      </h4>
                      <span className="bg-slate-100 text-slate-700 px-2 py-0.5 rounded-full font-mono font-bold text-[9.5px]">
                        {atenciones.length} registros en total
                      </span>
                    </div>

                    <div className="space-y-4 max-h-[460px] overflow-y-auto pr-1">
                      {atenciones.map(item => {
                        const stud = pieRecords.find(st => st.studentId === item.studentId);
                        return (
                          <div key={item.id} className="p-3.5 border rounded-lg hover:border-slate-300 transition-colors bg-white relative space-y-1.5 text-left">
                            <div className="flex justify-between items-start">
                              <div>
                                <span className="font-black text-slate-900 text-sm block leading-snug">{stud ? stud.studentName : 'Estudiante PIE'}</span>
                                <span className="text-[10px] text-slate-400 block font-mono mt-0.5">DNI/RUT: {item.studentId} &bull; Folio: {item.id}</span>
                              </div>
                              <span className={`px-2 py-0.5 rounded font-extrabold text-[9px] ${
                                item.careType === 'Individual' ? 'bg-indigo-50 text-indigo-750 border border-indigo-200' : 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                              }`}>
                                {item.careType === 'Individual' ? 'Aula Recursos (Apoyo Dif.)' : 'Aula Regular (Co-enseñanza)'}
                              </span>
                            </div>

                            <div className="bg-slate-50 p-2.5 rounded space-y-1 text-slate-600 font-medium">
                              <p><span className="font-extrabold text-slate-900 text-[10px]">Objetivo:</span> {item.objectives}</p>
                              <p><span className="font-extrabold text-slate-900 text-[10px]">Estrategias:</span> {item.activities}</p>
                              <p><span className="font-extrabold text-slate-900 text-[10px]">Logro:</span> {item.resultsObserved}</p>
                            </div>

                            <div className="flex justify-between items-center pt-2 border-t text-[10px] text-slate-500">
                              <p>Fecha: <span className="font-bold text-slate-800">{item.date}</span> ({item.startTime} - {item.endTime}) &bull; <span className="font-bold text-slate-900">{item.durationMinutes} min</span></p>
                              <div className="flex items-center space-x-1 bg-teal-50 border border-teal-100 text-teal-800 font-extrabold px-1.5 py-0.5 rounded text-[8.5px]">
                                <span className="w-1.5 h-1.5 bg-teal-500 rounded-full"></span>
                                <span>FIRMADO: {item.specialistName}</span>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 5b: REGISTRO DE MÉDICOS HABILITANTES */}
        {activeTab === 'registro_medicos' && (
          <div className="space-y-6 animate-fade-in text-left text-xs" id="pie-doctors-view">
            <div className="bg-white border border-slate-200 shadow-sm rounded-xl p-5 space-y-4">
              <div className="flex justify-between items-center border-b pb-3 flex-wrap gap-2 text-left">
                <div>
                  <h3 className="font-extrabold text-sm text-slate-900 uppercase flex items-center gap-1.5">
                    <Stethoscope className="w-5 h-5 text-indigo-600" />
                    Registro Clínico de Médicos Habilitantes Externos
                  </h3>
                  <p className="text-[11px] text-slate-500 text-left">
                    Administración de credenciales de Neurólogos, Psiquiatras y Fisiatras externos facultados para emitir diagnósticos válidos en el Decreto 170.
                  </p>
                </div>
                <button
                  onClick={() => setShowDrForm(!showDrForm)}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white font-black px-4 py-2 rounded-lg text-xs cursor-pointer"
                >
                  {showDrForm ? '✕ Cerrar Formulario' : '＋ Registrar Médico Externo'}
                </button>
              </div>

              {showDrForm && (
                <form onSubmit={handleAddDoctorSubmit} className="bg-slate-50 p-4 border border-slate-200 rounded-xl space-y-3.5">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-slate-650 font-bold mb-1 text-left">Nombre Completo del Facultativo</label>
                      <input 
                        type="text" 
                        required 
                        placeholder="Ej: Dr. Manuel Antonio Rosas" 
                        value={drName} 
                        onChange={e => setDrName(e.target.value)} 
                        className="w-full bg-white border p-2 rounded-lg font-bold focus:outline-none" 
                      />
                    </div>
                    <div>
                      <label className="block text-slate-650 font-bold mb-1 text-left">RUT Médico</label>
                      <input 
                        type="text" 
                        required 
                        placeholder="Ej: 14.201.839-8" 
                        value={drRut} 
                        onChange={e => setDrRut(e.target.value)} 
                        className="w-full bg-white border p-2 rounded-lg font-bold focus:outline-none" 
                      />
                    </div>
                    <div>
                      <label className="block text-slate-650 font-bold mb-1 text-left">Especialidad Clínica</label>
                      <select 
                        value={drSpecialty} 
                        onChange={e => setDrSpecialty(e.target.value)} 
                        className="w-full bg-white border p-2 rounded-lg font-bold focus:outline-none"
                      >
                        <option value="Neuropediatra">Neuropediatra</option>
                        <option value="Psiquiatra Infantil">Psiquiatra Infantil y de la Adolescencia</option>
                        <option value="Fisiatra">Fisiatra / Especialista en Rehabilitación</option>
                        <option value="Pediatra">Pediatra General</option>
                        <option value="Médico Familiar">Médico Familiar / Neurodesarrollo</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                    <div>
                      <label className="block text-slate-650 font-bold mb-1 text-left">Registro Minsal (N° SIS)</label>
                      <input 
                        type="text" 
                        placeholder="Ej: SIS-491902" 
                        value={drRegistry} 
                        onChange={e => setDrRegistry(e.target.value)} 
                        className="w-full bg-white border p-2 rounded-lg font-mono font-bold focus:outline-none" 
                      />
                    </div>
                    <div>
                      <label className="block text-slate-650 font-bold mb-1 text-left">Correo Electrónico</label>
                      <input 
                        type="email" 
                        placeholder="Ej: dr.rosas@redsalud.cl" 
                        value={drEmail} 
                        onChange={e => setDrEmail(e.target.value)} 
                        className="w-full bg-white border p-2 rounded-lg focus:outline-none" 
                      />
                    </div>
                    <div>
                      <label className="block text-slate-650 font-bold mb-1 text-left">Contacto Telefónico</label>
                      <input 
                        type="text" 
                        placeholder="Ej: +56 9 8295 4400" 
                        value={drPhone} 
                        onChange={e => setDrPhone(e.target.value)} 
                        className="w-full bg-white border p-2 rounded-lg focus:outline-none" 
                      />
                    </div>
                    <div>
                      <label className="block text-slate-650 font-bold mb-1 text-left">Centro de Salud / Consulta</label>
                      <input 
                        type="text" 
                        placeholder="Hospital Clínico San Borja" 
                        value={drInstitution} 
                        onChange={e => setDrInstitution(e.target.value)} 
                        className="w-full bg-white border p-2 rounded-lg focus:outline-none" 
                      />
                    </div>
                  </div>

                  <div className="flex justify-end space-x-2 border-t pt-2.5">
                    <button 
                      type="button" 
                      onClick={() => setShowDrForm(false)} 
                      className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold rounded-lg cursor-pointer"
                    >
                      Cancelar
                    </button>
                    <button 
                      type="submit" 
                      className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold rounded-lg cursor-pointer"
                    >
                      ✓ Registrar Credenciales Médicas
                    </button>
                  </div>
                </form>
              )}

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {doctorsList.map(dr => (
                  <div key={dr.id} className="border border-slate-200 bg-slate-50/50 p-4 rounded-xl space-y-3 relative overflow-hidden flex flex-col justify-between hover:border-indigo-200 transition-all text-left">
                    {/* Visual accent bar */}
                    <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-teal-400 to-indigo-500"></div>
                    
                    <div className="space-y-2">
                      <div className="flex justify-between items-center text-[10px] font-mono mt-1">
                        <span className="text-slate-400 font-bold">Código Interno: {dr.id}</span>
                        <span className="bg-indigo-50 border border-indigo-100 text-indigo-750 px-2 py-0.5 rounded text-[9px] font-extrabold">
                          SIS: {dr.nationalRegistryNum}
                        </span>
                      </div>
                      <h4 className="font-extrabold text-sm text-slate-900 leading-tight">{dr.name}</h4>
                      <p className="text-teal-850 font-black text-[10px] uppercase tracking-wide bg-teal-50 border border-teal-100 inline-block px-1.5 py-0.5 rounded">
                        {dr.specialty}
                      </p>
                      
                      <div className="pt-2 border-t space-y-1 text-slate-505 font-medium">
                        <p><span className="font-bold text-slate-700">RUT:</span> {dr.rut}</p>
                        <p><span className="font-bold text-slate-700">Hospital:</span> {dr.institution}</p>
                        <p><span className="font-bold text-slate-700">Fono:</span> {dr.phone}</p>
                        <p><span className="font-bold text-slate-700">Email:</span> {dr.email}</p>
                      </div>
                    </div>

                    <div className="pt-3 border-t">
                      <button 
                        type="button" 
                        onClick={() => alert(`Acreditación de: ${dr.name}\nEspecialidad: ${dr.specialty}\nRegistro Superintendencia: ${dr.nationalRegistryNum}\nHabilitado para diagnosticar discapacidades de carácter Permanente y Transitorio según Decreto 170.`)}
                        className="w-full bg-white hover:bg-slate-150 text-slate-700 font-black py-1.5 border border-slate-200 rounded-lg text-[10px] tracking-wide uppercase transition-colors cursor-pointer"
                      >
                        👁️ Validar Registro SIS
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 6: AGENDA PIE / CALENDARIO COMPLETO Y COMUNICACIONES */}
        {activeTab === 'agenda' && (
          <div className="space-y-6 animate-fade-in text-left text-xs" id="pie-agenda-view">
            <div className="bg-white border border-slate-200 shadow-sm rounded-xl p-5 space-y-5">
              <div className="flex justify-between items-center border-b pb-3 flex-wrap gap-2 text-left">
                <div>
                  <h3 className="font-extrabold text-sm text-slate-900 uppercase flex items-center gap-1.5">
                    <Calendar className="w-5 h-5 text-indigo-600" />
                    Agenda & Canal de Comunicación con Alumnos y Apoderados
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Planifique citaciones o entrevistas, envíe comunicados instantáneos y verifique la confirmación de asistencia en tiempo real por parte de los apoderados.
                  </p>
                </div>
                <button
                  onClick={() => setShowAppForm(!showAppForm)}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white font-black px-4 py-2 rounded-lg text-xs cursor-pointer flex items-center gap-1"
                >
                  {showAppForm ? '✕ Cerrar Programador' : '＋ Programar Nueva Citación'}
                </button>
              </div>

              {showAppForm && (
                <form onSubmit={handleAddAppointmentSubmit} className="bg-slate-50 p-4 border border-slate-205 rounded-xl space-y-3.5 text-left">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-slate-650 font-bold mb-1 col-span-3">1. Alumno PIE destinatario</label>
                      <select 
                        required 
                        value={appStudentId} 
                        onChange={e => setAppStudentId(e.target.value)} 
                        className="w-full bg-white border border-slate-350 p-2 rounded-lg font-bold text-slate-800 focus:outline-none"
                      >
                        <option value="">-- Seleccionar Alumno --</option>
                        {pieRecords.map(r => (
                          <option key={r.studentId} value={r.studentId}>
                            {r.studentName} ({r.diagnosticCode})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-slate-650 font-bold mb-1">2. Especialista que convoca</label>
                      <select 
                        value={appProfId} 
                        onChange={e => setAppProfId(e.target.value)} 
                        className="w-full bg-white border border-slate-350 p-2 rounded-lg font-bold text-slate-800 focus:outline-none"
                      >
                        {professionalList.map(p => (
                          <option key={p.id} value={p.id}>
                            {p.name} ({p.profession})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-slate-650 font-bold mb-1">Tipo de Actividad</label>
                      <select 
                        value={appType} 
                        onChange={e => setAppType(e.target.value as any)} 
                        className="w-full bg-white border border-slate-350 p-2 rounded-lg font-bold text-slate-800 focus:outline-none"
                      >
                        <option value="Cita Estudiante">Cita Estudiante (Apoyo Extraordinario)</option>
                        <option value="Entrevista Apoderado">Entrevista Formal con Apoderado / Tutor</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-slate-650 font-bold mb-1">Fecha Programada</label>
                      <input 
                        type="date" 
                        required 
                        value={appDate} 
                        onChange={e => setAppDate(e.target.value)} 
                        className="w-full bg-white border p-2 rounded-lg focus:outline-none" 
                      />
                    </div>
                    <div>
                      <label className="block text-slate-650 font-bold mb-1">Hora Estimada</label>
                      <input 
                        type="time" 
                        required 
                        value={appTime} 
                        onChange={e => setAppTime(e.target.value)} 
                        className="w-full bg-white border p-2 rounded-lg focus:outline-none" 
                      />
                    </div>
                    <div>
                      <label className="block text-slate-650 font-bold mb-1">Canal de Comunicación Activo</label>
                      <input 
                        type="text" 
                        disabled 
                        value="SMS Certificado + Multi-Portal Apoderado ZenClass" 
                        className="w-full bg-slate-100 border p-2 rounded-lg font-semibold text-slate-500" 
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-slate-650 font-bold mb-1 text-left">Cuerpo del Comunicado formal enviado al Apoderado</label>
                    <textarea 
                      rows={2} 
                      placeholder="Estimada familia, le convocamos a un encuentro académico para coordinar esfuerzos PAI..." 
                      value={appMessage} 
                      onChange={e => setAppMessage(e.target.value)} 
                      className="w-full bg-white border p-2 rounded-lg font-medium focus:outline-none"
                    />
                    <span className="text-[10px] text-slate-400 mt-1 block">
                      Su mensaje se notificará automáticamente en el perfil de alumno y apoderado de manera inmediata al despachar.
                    </span>
                  </div>

                  <div className="flex justify-end space-x-2 border-t pt-2.5">
                    <button 
                      type="button" 
                      onClick={() => setShowAppForm(false)} 
                      className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-705 rounded-lg font-bold"
                    >
                      Cancelar
                    </button>
                    <button 
                      type="submit" 
                      className="px-5 py-2 bg-indigo-650 hover:bg-indigo-750 text-white font-extrabold rounded-lg flex items-center gap-1.5"
                    >
                      <Send className="w-3.5 h-3.5" /> Despachar Convocatoria Real
                    </button>
                  </div>
                </form>
              )}

              {/* Grid Layout: Calendar days vs Parent Communications */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-1 text-left">
                {/* Col Left: Day Planner Calendar */}
                <div className="lg:col-span-4 space-y-4">
                  <h4 className="font-extrabold text-slate-705 uppercase tracking-wider pb-1.5 border-b block">
                    Planificador Semanal PIE
                  </h4>
                  
                  {['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes'].map(dayName => {
                    // Match appointments in this day range
                    const dayApps = pieAppointments.filter(app => {
                      // Basic day mapping based on date or custom rule just to keep it realistic
                      const days = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
                      const appDayIdx = new Date(app.date).getDay();
                      const appDayName = days[appDayIdx === 0 ? 0 : appDayIdx];
                      return appDayName === dayName;
                    });

                    return (
                      <div key={dayName} className="border rounded-xl bg-slate-50/75 p-3 space-y-2 text-left">
                        <span className="font-extrabold text-slate-900 block leading-tight text-[11px] uppercase border-b pb-1">
                          {dayName}
                        </span>
                        {dayApps.length === 0 ? (
                          <p className="text-[10px] text-slate-400 italic">No hay citaciones agendadas para hoy.</p>
                        ) : (
                          <div className="space-y-1.5">
                            {dayApps.map(app => (
                              <div key={app.id} className="bg-indigo-50 border border-indigo-150 p-2 rounded-lg text-[10px] leading-snug">
                                <div className="flex justify-between items-center">
                                  <span className="font-black text-indigo-950">{app.time} - {app.type === 'Cita Estudiante' ? 'Clínica' : 'Apoderado'}</span>
                                  <span className="text-[9px] text-slate-500 font-bold">{app.id}</span>
                                </div>
                                <p className="text-slate-707 mt-0.5 font-semibold">Alu: {app.studentName}</p>
                                <p className="text-slate-400 text-[9px] truncate">Prof: {app.professionalName.split(' ')[0]}</p>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Col Right: Parent-Student Communication Feeds */}
                <div className="lg:col-span-8 space-y-4">
                  <div className="flex justify-between items-center pb-1.5 border-b">
                    <h4 className="font-extrabold text-slate-705 uppercase tracking-wider">
                      Canal de Comunicaciones y Notificaciones Apoderados
                    </h4>
                    <span className="bg-teal-50 border border-teal-100 text-teal-800 px-2.5 py-0.5 rounded font-mono font-extrabold text-[9px]">
                      CONEXIÓN TELEFÓNICA ACTIVA 🛰️
                    </span>
                  </div>

                  <div className="space-y-4 max-h-[500px] overflow-y-auto pr-1">
                    {pieAppointments.map(app => (
                      <div key={app.id} className="border rounded-xl bg-white p-4 space-y-3 relative hover:border-slate-350 transition-colors">
                        <div className="flex justify-between items-start flex-wrap gap-1">
                          <div>
                            <span className="text-[9px] font-mono uppercase bg-indigo-50 border border-indigo-100 text-indigo-750 px-2 py-0.5 rounded font-black">
                              ID: {app.id} &bull; {app.type}
                            </span>
                            <h4 className="font-black text-sm text-slate-900 mt-1.5 block">
                              {app.studentName}
                            </h4>
                            <p className="text-slate-505 font-bold">
                              Apoderado Titular: <span className="text-slate-805 font-extrabold">{app.apoderadoName}</span>
                            </p>
                          </div>

                          <div className="text-right flex flex-col items-end">
                            <span className={`px-2 py-0.5 rounded font-extrabold text-[9.5px] ${
                              app.status === 'Confirmada' 
                                ? 'bg-emerald-100 text-emerald-800' 
                                : app.status === 'Cancelada' 
                                  ? 'bg-rose-100 text-rose-800' 
                                  : 'bg-amber-100 text-amber-800 animate-pulse'
                            }`}>
                              ● {app.status}
                            </span>
                            <span className="text-[9.5px] text-slate-400 font-mono mt-1 mt-1">Convocado para: {app.date} a las {app.time}</span>
                          </div>
                        </div>

                        {/* Speech Bubble representation */}
                        <div className="bg-slate-50 border border-slate-100 rounded-lg p-3 space-y-1 relative">
                          <span className="text-[9.5px] text-slate-400 block font-bold">Mensaje enviado por {app.professionalName}:</span>
                          <p className="text-slate-707 font-medium italic">"{app.messageText}"</p>
                          
                          {/* Parent Response Channel Simulator */}
                          <div className="pt-2 mt-2 border-t flex justify-between items-center text-[10px] text-slate-500">
                            <span>Canal: Multi-Portal SMS + Email</span>
                            <div className="flex gap-1.5">
                              <button 
                                type="button" 
                                onClick={() => {
                                  setPieAppointments(prev => prev.map(a => a.id === app.id ? { ...a, status: 'Confirmada' } : a));
                                  addAuditLog('Confirmación Apoderado', `Apoderado ${app.apoderadoName} confirmó cita ${app.id} vía SMS`);
                                  alert('Simulación exitosa: El apoderado ha hecho clic en el enlace SMS y confirmó asistencia.');
                                }} 
                                className="bg-emerald-50 hover:bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded border border-emerald-200 font-bold cursor-pointer"
                              >
                                Simular Confirmación
                              </button>
                              <button 
                                type="button" 
                                onClick={() => {
                                  setPieAppointments(prev => prev.map(a => a.id === app.id ? { ...a, status: 'Cancelada' } : a));
                                  addAuditLog('Cancelación Apoderado', `Apoderado ${app.apoderadoName} declinó cita ${app.id} por motivos laborales`);
                                  alert('Simulación exitosa: El apoderado notificó inasistencia.');
                                }} 
                                className="bg-rose-50 hover:bg-rose-100 text-rose-700 px-2 py-0.5 rounded border border-rose-200 font-bold cursor-pointer"
                              >
                                Declinar Cita
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}


        {/* TAB 8: AUDITORÍA DE SEGURIDAD */}
        {activeTab === 'auditoria' && (
          <div className="space-y-4 animate-fade-in text-left text-xs" id="pie-audit-view">
            <div className="bg-white border rounded-xl p-5 shadow-sm space-y-4">
              <div>
                <h3 className="font-extrabold text-sm text-slate-900 uppercase">Historial de Operaciones y Seguridad (Control de Acceso Clínico)</h3>
                <p className="text-[11px] text-slate-500">Cada adición de informe, carga de certificado médico o modificaciones de objetivos por parte del equipo differential es catalogado para resguardo legal.</p>
              </div>

              <div className="space-y-2">
                {auditLogs.map(log => (
                  <div key={log.id} className="border border-slate-100 p-3 rounded-lg bg-slate-50/50 flex justify-between items-center text-xs flex-wrap gap-2 leading-none">
                    <div>
                      <span className="font-bold text-slate-800">{log.user} ({log.role})</span> &mdash; <span className="text-indigo-650 font-bold font-mono">{log.action}:</span> {log.details}
                    </div>
                    <span className="text-slate-400 font-mono text-[10px]">
                      {log.timestamp}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 9: GENERADOR DE REPORTES Y DOSSIER DE FISCALIZACIÓN */}
        {activeTab === 'reportes' && (
          <div className="space-y-6 animate-fade-in text-left text-xs" id="pie-reports-panel">
            <div className="bg-slate-900 text-white rounded-xl p-5 border border-slate-700 shadow-md flex justify-between items-center flex-wrap gap-4">
              <div className="text-left">
                <h2 className="font-extrabold text-base tracking-tight uppercase flex items-center gap-1.5 text-emerald-450">
                  <Printer className="w-5 h-5 text-emerald-400" />
                  Módulo de Reportes Certificados & Expedientes Escolares PIE
                </h2>
                <p className="text-[11px] text-slate-300">
                  Compile expedientes foliados con validez de control interno y marcas de agua de seguridad para las auditorías institucionales y el resguardo técnico del Liceo.
                </p>
              </div>
              <div className="flex gap-2">
                <span className="bg-emerald-950 border border-emerald-800 text-emerald-400 font-extrabold px-3 py-1 rounded-full text-[10px] uppercase font-mono tracking-wider animate-pulse">
                  ● Resguardo Escolar Interno
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* PANEL IZQUIERDO: CONFIGURADOR DE DOCUMENTO */}
              <div className="lg:col-span-4 bg-slate-50 border border-slate-200 p-5 rounded-xl space-y-5 text-left">
                <div className="space-y-1.5 pb-3.5 border-b border-slate-200">
                  <h4 className="font-extrabold text-[11px] uppercase tracking-wider text-slate-700 flex items-center gap-1">
                    <Grid className="w-4 h-4 text-slate-500" />
                    Parámetros de Compilación
                  </h4>
                  <p className="text-[10px] text-slate-500">Configure las variables formales del certificado a expedir.</p>
                </div>

                {/* Selección de Alumno */}
                <div className="space-y-1">
                  <label className="block text-slate-700 font-extrabold text-[10.5px]">1. Seleccione Estudiante PIE</label>
                  <select
                    value={selectedStudentId}
                    onChange={e => {
                      setSelectedStudentId(e.target.value);
                      addAuditLog('Consulta Reporte', `Cambiado estudiante de reporte a RUT: ${e.target.value}`);
                    }}
                    className="w-full bg-white border border-slate-300 p-2.5 rounded-lg font-bold text-slate-800 focus:outline-none"
                  >
                    {pieRecords.map(student => (
                      <option key={student.studentId} value={student.studentId}>
                        {student.studentName} ({student.diagnosticCode} - {student.diagnosisType})
                      </option>
                    ))}
                  </select>
                </div>

                {/* Selección de Formato / Plantilla de Reporte */}
                <div className="space-y-1">
                  <label className="block text-slate-700 font-extrabold text-[10.5px]">2. Tipo de Informe / Expediente</label>
                  <select
                    value={repType}
                    onChange={e => setRepType(e.target.value as any)}
                    className="w-full bg-white border border-slate-300 p-2.5 rounded-lg font-bold text-slate-800 focus:outline-none"
                  >
                    <option value="ficha_completa">Ficha de Admisión / Ficha del Alumno (Decreto 170)</option>
                    <option value="atenciones">Planilla de Apoyos y Atenciones Efectivas</option>
                    <option value="paci_adecuaciones">Detalle de Adecuaciones Curriculares (PACI / Decreto 83)</option>
                    <option value="ficha_medica">Ficha Médica & Certificados Habilitantes Clínicos</option>
                    <option value="derivacion">Formulario Único de Derivación Multidisciplinaria</option>
                    <option value="informe_psico">Informe Psicopedagógico y Clínico de Control</option>
                    <option value="ficha_apoderado">Ficha Informativa & Compromisos para Apoderados</option>
                    <option value="superintendencia">Dossier de Acreditación y Carpeta de Control Interno PIE</option>
                  </select>
                </div>

                {/* Campos Personalizables */}
                <div className="space-y-3.5 p-3.5 bg-white border border-slate-200 rounded-xl">
                  <h5 className="font-extrabold text-[10px] uppercase tracking-wider text-slate-550 border-b pb-1 flex items-center gap-1">
                    <Sparkles className="w-3.5 h-3.5 text-indigo-500" />
                    Campos de Personalización Formal
                  </h5>

                  <div className="space-y-2">
                    <div>
                      <label className="block text-[10px] text-slate-500 font-bold mb-0.5">Fecha Oficial de Emisión</label>
                      <input
                        type="date"
                        value={repCustomDate}
                        onChange={e => setRepCustomDate(e.target.value)}
                        className="w-full bg-slate-50 border p-1.5 rounded font-bold text-slate-850 text-[11px]"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] text-slate-500 font-bold mb-0.5">Resolución / Folio de Ingreso</label>
                      <input
                        type="text"
                        value={repResolution}
                        onChange={e => setRepResolution(e.target.value)}
                        className="w-full bg-slate-50 border p-1.5 rounded font-bold text-slate-850 text-[11px]"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] text-slate-500 font-bold mb-0.5">Certificado de Firma / Coordinador</label>
                      <input
                        type="text"
                        value={repSignProf}
                        onChange={e => setRepSignProf(e.target.value)}
                        className="w-full bg-slate-50 border p-1.5 rounded font-extrabold text-slate-850 text-[11px]"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] text-slate-500 font-bold mb-0.5">Marca de Agua de Resguardo</label>
                      <input
                        type="text"
                        value={repWatermark}
                        onChange={e => setRepWatermark(e.target.value)}
                        className="w-full bg-slate-50 border p-1.5 rounded text-slate-600 text-[10.5px]"
                      />
                    </div>
                  </div>
                </div>

                {/* Botones de Acción Formales */}
                <div className="space-y-2 pt-2">
                  {isGeneratingRep ? (
                    <div className="bg-indigo-50/80 border border-indigo-200 rounded-xl p-4 text-center space-y-2">
                      <div className="flex justify-between text-[10px] font-black text-indigo-950 font-mono">
                        <span>COMPILANDO EXPEDIENTE...</span>
                        <span>{repProgress}%</span>
                      </div>
                      <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                        <div 
                          className="bg-indigo-600 h-full transition-all duration-300"
                          style={{ width: `${repProgress}%` }}
                        ></div>
                      </div>
                      <div className="text-[9px] text-slate-500 italic max-h-[80px] overflow-y-auto font-mono text-left space-y-0.5 border-t pt-1.5 mt-1.5 leading-tight">
                        {repLogs.map((logStr, lIdx) => (
                          <p key={lIdx}>&bull; {logStr}</p>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <button
                        type="button"
                        onClick={() => {
                          setIsGeneratingRep(true);
                          setRepProgress(0);
                          setRepLogs([
                            'Cargando compilador criptográfico ZenClass...',
                            'Buscando estudiante coincidente en la nómina certificada...'
                          ]);
                          
                          const steps = [
                            { progress: 25, log: 'Recuperando registros históricos de intervenciones e informes...' },
                            { progress: 50, log: 'Consultando estado civil de profesionales en registro nacional SIS...' },
                            { progress: 75, log: 'Enlazando marcas de agua institucionales y estampillas electrónicas...' },
                            { progress: 90, log: 'Estructurando firma con encriptación SHA-256 e ID del Coordinador...' },
                            { progress: 100, log: 'Expediente compilado. Iniciando empaquetado del archivo legal...' }
                          ];

                          steps.forEach((step, idx) => {
                            setTimeout(() => {
                              setRepProgress(step.progress);
                              setRepLogs(prev => [...prev, step.log]);
                              if (step.progress === 100) {
                                setTimeout(() => {
                                  setIsGeneratingRep(false);
                                  
                                  // Trigger physical download of certified HTML File mimicking a PDF document.
                                  const rawHtml = getDynamicHTMLContent();
                                  const textBlob = new Blob([rawHtml], { type: 'text/html' });
                                  const downloadLink = document.createElement('a');
                                  downloadLink.href = URL.createObjectURL(textBlob);
                                  const formattedName = detailedStudent?.studentName.replace(/ /g, '_') || 'ALUMNO';
                                  downloadLink.download = `REPORTE_FOLIADO_${formattedName}_${repType.toUpperCase()}_CERTIFICADO.html`;
                                  document.body.appendChild(downloadLink);
                                  downloadLink.click();
                                  document.body.removeChild(downloadLink);

                                  // Write audit log
                                  addAuditLog('Descarga Reporte', `Exportado archivo foliado (${repType}) para el estudiante: ${detailedStudent?.studentName}`);
                                  alert(`¡Expediente Escolar Compilado!\n\nSe ha generado el archivo descargable oficial de uso interno de ${schoolName}. El expediente queda registrado en la bitácora de control de nuestro establecimiento.`);
                                }, 800);
                              }
                            }, (idx + 1) * 700);
                          });
                        }}
                        className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold py-2.5 rounded-xl uppercase tracking-wider transition-colors shadow-sm cursor-pointer flex items-center justify-center gap-1.5"
                      >
                        <Download className="w-4 h-4" />
                        Compilar & Descargar PDF Ofic.
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          printIsolatedDocument();
                        }}
                        className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold py-2.5 rounded-xl uppercase tracking-wider transition-colors shadow-sm cursor-pointer flex items-center justify-center gap-1.5"
                      >
                        <Printer className="w-4 h-4" />
                        Imprimir Formato PDF Ofic.
                      </button>
                    </div>
                  )}
                </div>

                {/* Nota de validez de Expedientes */}
                <div className="bg-emerald-50 border border-emerald-200 p-3 rounded-xl flex items-start space-x-2">
                  <CheckCircle className="w-4.5 h-4.5 text-emerald-700 shrink-0 mt-0.5" />
                  <p className="text-[10px] text-emerald-900 leading-normal">
                    <strong>Acreditación Institucional:</strong> Los documentos emitidos por este módulo incorporan el timbre oficial de {schoolName} y las firmas electrónicas validadas del equipo directivo y coordinadores de integración escolar, de forma autónoma para fines de control interno y resguardo legal del establecimiento.
                  </p>
                </div>
              </div>

              {/* PANEL DERECHO: PREVISUALIZACIÓN DE HOJA MINISTERIAL (A4) */}
              <div className="lg:col-span-8 space-y-4">
                <div className="flex justify-between items-center bg-white border p-3 rounded-lg flex-wrap gap-2">
                  <span className="font-extrabold text-slate-700 uppercase tracking-tight text-[11px] flex items-center gap-1">
                    <Eye className="w-4 h-4 text-indigo-500" />
                    Vista Previa del Documento Oficial de Resguardo
                  </span>
                  <span className="bg-slate-100 px-2 py-0.5 rounded text-[10px] font-mono text-slate-600 font-bold">
                    FOLIO: PIE-2026-{(selectedStudentId || '000000').slice(-4)}
                  </span>
                </div>

                {/* Hoja Formato A4 */}
                <div 
                  id="certificate-print-area" 
                  className="bg-white border text-left text-slate-800 p-8 sm:p-11 rounded-xl shadow-md border-slate-300 relative mx-auto max-w-full overflow-x-auto select-none"
                  style={{ minHeight: '842px', fontSize: '11px', fontFamily: 'system-ui, sans-serif' }}
                >
                  {/* WATERMARK */}
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none overflow-hidden select-none z-0 opacity-[0.04]">
                    <div className="text-slate-800 rotate-[-35deg] font-mono font-black text-4xl text-center leading-relaxed tracking-wider uppercase border-4 border-slate-900 p-5 break-words max-w-[550px]">
                      {repWatermark || 'COPIA CERTIFICADA'}
                    </div>
                  </div>

                  {/* HEADER OFICIAL COLEGIO */}
                  <div className="border-b-2 border-slate-900 pb-5 mb-5 flex justify-between items-center z-10 relative">
                    <div className="flex items-center space-x-3.5">
                      {/* LOGO DEL COLEGIO - ESCUDO INTEGRADO DE ZENCLASS O PERSONALIZADO */}
                      {schoolLogo && schoolLogo !== '🛡️' ? (
                        <div className="w-12 h-12 bg-white rounded-lg flex items-center justify-center shrink-0 border border-slate-300 p-1 shadow-xs overflow-hidden">
                          <img 
                            src={schoolLogo} 
                            alt="Logo del Establecimiento" 
                            className="w-full h-full object-contain"
                            referrerPolicy="no-referrer"
                          />
                        </div>
                      ) : (
                        <div className="w-12 h-12 bg-indigo-900 text-indigo-100 rounded-lg flex items-center justify-center font-bold tracking-tighter shrink-0 border border-indigo-950 p-1 shadow-sm">
                          <div className="border border-indigo-200/30 w-full h-full rounded flex flex-col items-center justify-center relative bg-indigo-950">
                            {schoolLogo && schoolLogo === '🛡️' ? (
                              <span className="text-2xl">{schoolLogo}</span>
                            ) : (
                              <>
                                <svg className="w-6 h-6 text-indigo-300" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 21a9.004 9.004 0 008.716-6.747M12 21a9.004 9.004 0 01-8.716-6.747M12 21c2.485 0 4.5-4.03 4.5-9S14.485 3 12 3m0 18c-2.485 0-4.5-4.03-4.5-9s2.015-9 4.5-9m0 0a9.015 9.015 0 010 18M12 3a9 9 0 000 18M12 3a9 9 0 010 18" />
                                </svg>
                                <span className="absolute bottom-0 text-[6px] font-mono font-black scale-90 tracking-wider text-indigo-200 uppercase">ZEN</span>
                              </>
                            )}
                          </div>
                        </div>
                      )}

                      <div className="space-y-0.5">
                        <h1 className="text-slate-950 font-black tracking-tight text-[13px] uppercase">
                          {schoolName}
                        </h1>
                        <p className="text-[9.5px] text-slate-700 font-bold uppercase leading-none">
                          Expediente del Proyecto de Integración Escolar (PIE)
                        </p>
                        <p className="text-[8.5px] text-slate-450 font-semibold leading-tight mt-0.5">
                          RBD: {schoolRbd} &bull; {schoolAddress} &bull; Registro Escolar de Resguardo
                        </p>
                      </div>
                    </div>

                    <div className="text-right space-y-1">
                      {/* Barcode / QR Simulation */}
                      <div className="inline-block border p-1 rounded bg-white">
                        <div className="grid grid-cols-5 gap-0.5">
                          {[...Array(25)].map((_, i) => (
                            <div 
                              key={i} 
                              className={`w-1.5 h-1.5 ${
                                (i % 3 === 0 || i % 7 === 1 || i === 12 || i === 18 || i === 0 || i === 24) ? 'bg-slate-900' : 'bg-transparent'
                              }`}
                            ></div>
                          ))}
                        </div>
                      </div>
                      <div className="font-mono text-[9px] text-slate-400 block font-bold leading-none">
                        COD. VERIFICACIÓN:<br/>
                        <span className="text-slate-800 font-bold font-mono">ZEN-SEC-{(selectedStudentId || 'RUT').slice(-4)}</span>
                      </div>
                    </div>
                  </div>

                  {/* CONTENIDO PRINCIPAL DEPENDIENDO DE LA PLANTILLA */}
                  <div className="space-y-5 z-10 relative">
                    {/* PLANILLA 1: FICHA_COMPLETA */}
                    {repType === 'ficha_completa' && (
                      <div className="space-y-4">
                        <div className="text-center space-y-1 py-1 bg-slate-50 border border-slate-200">
                          <h3 className="font-black text-slate-950 text-xs tracking-wider uppercase">
                            FORMULARIO ÚNICO - FICHA DE IDENTIFICACIÓN DE ESTUDIANTE PIE
                          </h3>
                          <p className="text-[10px] text-slate-500 font-bold font-mono uppercase leading-none">
                            MODALIDAD DE ATENCIÓN DECRETO N° 170 / MARCO REGULATORIO INTERNO
                          </p>
                        </div>

                        {/* Ficha General de Alumno */}
                        <div>
                          <h4 className="border-b font-extrabold text-[10px] uppercase text-indigo-900 pb-0.5 mb-2">
                            I. ANTECEDENTES PERSONALES DEL ESTUDIANTE
                          </h4>
                          <table className="w-full text-slate-800 border-collapse">
                            <tbody>
                              <tr className="border-b">
                                <td className="py-1.5 font-bold text-slate-500 w-[180px]">Nombre del Estudiante:</td>
                                <td className="py-1.5 font-black text-slate-900">{detailedStudent?.studentName}</td>
                              </tr>
                              <tr className="border-b">
                                <td className="py-1.5 font-bold text-slate-500">RUT / Identificador:</td>
                                <td className="py-1.5 font-black font-mono text-slate-900">{detailedStudent?.studentId}</td>
                              </tr>
                              <tr className="border-b">
                                <td className="py-1.5 font-bold text-slate-500">Curso Académico Actual:</td>
                                <td className="py-1.5 font-bold text-slate-800">{detailedStudent?.grade}</td>
                              </tr>
                              <tr className="border-b">
                                <td className="py-1.5 font-bold text-slate-500">Fecha de Nacimiento (Est.):</td>
                                <td className="py-1.5 font-medium text-slate-800">12 de Abril de 2011 (15 Años)</td>
                              </tr>
                              <tr className="border-b">
                                <td className="py-1.5 font-bold text-slate-500">Apoderado Responsable:</td>
                                <td className="py-1.5 font-bold text-slate-800">
                                  {detailedStudent?.studentName.includes('Olivares') ? 'María Isabel Silva Troncoso' : 'Claudio Andrés Olmedo Becerra'}
                                </td>
                              </tr>
                            </tbody>
                          </table>
                        </div>

                        {/* Ficha Diagnóstico Mineduc */}
                        <div>
                          <h4 className="border-b font-extrabold text-[10px] uppercase text-indigo-900 pb-0.5 mb-2">
                            II. DIAGNÓSTICO CLÍNICO E INTEGRACIÓN ESCOLAR
                          </h4>
                          <table className="w-full text-slate-800 border-collapse">
                            <tbody>
                              <tr className="border-b">
                                <td className="py-1.5 font-bold text-slate-500 w-[180px]">Tipo de Diagnóstico PIE:</td>
                                <td className="py-1.5 font-black text-indigo-900">
                                  Necesidad Educativa Especial {detailedStudent?.diagnosisType}
                                </td>
                              </tr>
                              <tr className="border-b">
                                <td className="py-1.5 font-bold text-slate-500">Código de Diagnóstico (Decreto 170):</td>
                                <td className="py-1.5 font-extrabold font-mono text-emerald-800 bg-emerald-50 px-2 rounded inline-block my-1">
                                  {detailedStudent?.diagnosticCode} &mdash; Definitivo Incorporado en SIGE
                                </td>
                              </tr>
                              <tr className="border-b">
                                <td className="py-1.5 font-bold text-slate-500">Horas de Apoyo Semanales:</td>
                                <td className="py-1.5 font-black text-slate-900">{detailedStudent?.weeklyHours} Horas Cronológicas</td>
                              </tr>
                              <tr className="border-b">
                                <td className="py-1.5 font-bold text-slate-500">Especialista Coordinador:</td>
                                <td className="py-1.5 font-bold text-slate-800">{detailedStudent?.specialistName}</td>
                              </tr>
                              <tr className="border-b">
                                <td className="py-1.5 font-bold text-slate-500">Fecha de Certificación / Ingreso:</td>
                                <td className="py-1.5 font-bold font-mono text-slate-705">
                                  {detailedStudent?.lastEvaluationDate || repCustomDate}
                                </td>
                              </tr>
                            </tbody>
                          </table>
                        </div>

                        {/* Notas Académicas de Progreso */}
                        <div>
                          <h4 className="border-b font-extrabold text-[10px] uppercase text-indigo-900 pb-0.5 mb-1.5">
                            III. SÍNTESIS DE APOYOS EN CONSEJO TÉCNICO DE PROFESORES
                          </h4>
                          <div className="bg-slate-50 p-3 rounded-lg border border-slate-200 italic font-medium leading-relaxed text-slate-700">
                            "{detailedStudent?.paciProgressNote || 'Estudiante cuenta con adecuaciones curriculares de acceso, metodología fragmentada y evaluación adaptada.'}"
                          </div>
                        </div>
                      </div>
                    )}

                    {/* PLANILLA 2: ATENCIONES */}
                    {repType === 'atenciones' && (
                      <div className="space-y-4">
                        <div className="text-center space-y-1 py-1 bg-slate-50 border border-slate-200">
                          <h3 className="font-black text-slate-950 text-xs tracking-wider uppercase">
                            REGISTRO DE INTERVENCIONES Y ATENCIONES CON ESTUDIANTES PIE
                          </h3>
                          <p className="text-[10px] text-slate-500 font-bold font-mono uppercase leading-none">
                            DECLARACIÓN JURADA DE HORAS CUMPLIDAS BAJO PROTOCOLO DECO-ENSEÑANZA Y AULA DE RECURSOS
                          </p>
                        </div>

                        {/* Cumulative info */}
                        <div className="grid grid-cols-3 gap-2 text-center text-[10px] bg-slate-100 p-2.5 rounded border">
                          <div>
                            <span className="text-slate-400 font-bold uppercase block leading-none">Sesiones Registradas</span>
                            <span className="font-black text-xs text-slate-905">
                              {atenciones.filter(at => at.studentId === selectedStudentId).length}
                            </span>
                          </div>
                          <div>
                            <span className="text-slate-400 font-bold uppercase block leading-none">Minutos de Apoyo Totales</span>
                            <span className="font-black text-xs text-indigo-805">
                              {atenciones.filter(at => at.studentId === selectedStudentId).reduce((ac, el) => ac + (el.durationMinutes || 0), 0)} min
                            </span>
                          </div>
                          <div>
                            <span className="text-slate-400 font-bold uppercase block leading-none">Estado de Cobertura</span>
                            <span className="font-black text-xs text-emerald-800 uppercase block py-0.5 bg-emerald-50 rounded">
                              ● CUMPLE CO-ENS.
                            </span>
                          </div>
                        </div>

                        {/* List format */}
                        <div className="space-y-3.5">
                          <h4 className="border-b font-extrabold text-[10px] uppercase text-indigo-900 pb-0.5">
                            CRONOLOGÍA DETALLADA DE ATENCIONES EFECTUADAS
                          </h4>

                          {atenciones.filter(at => at.studentId === selectedStudentId).length === 0 ? (
                            <p className="italic text-slate-400 text-center py-5">
                              No hay atenciones ingresadas en el historial para este estudiante.
                            </p>
                          ) : (
                            <div className="space-y-3">
                              {atenciones.filter(at => at.studentId === selectedStudentId).map((item, idx) => (
                                <div key={item.id || idx} className="p-3 border rounded-lg bg-slate-50/50 space-y-1.5">
                                  <div className="flex justify-between font-extrabold text-[10px]">
                                    <span className="text-slate-905 font-black uppercase text-xs">Atención Folio N° {item.id}</span>
                                    <span className="text-indigo-800 font-mono">
                                      Fecha: {item.date} ({item.startTime} a {item.endTime}) | T: {item.durationMinutes} min
                                    </span>
                                  </div>
                                  <p className="text-slate-600 leading-normal font-medium text-[10.5px]">
                                    <strong className="text-slate-900 text-[10px] uppercase block mb-0.5">Objetivos de Intervención:</strong>
                                    {item.objectives}
                                  </p>
                                  <p className="text-slate-650 leading-normal font-medium text-[10.5px] border-t pt-1">
                                    <strong className="text-slate-900 text-[10px] uppercase block mb-0.5">Estrategias de Aprendizaje:</strong>
                                    {item.activities}
                                  </p>
                                  <div className="flex justify-between items-center text-[9px] pt-1.5 border-t border-dashed mt-1.5 font-bold text-slate-400">
                                    <span>Efectiva: {item.resultsObserved}</span>
                                    <span className="bg-teal-50 border border-teal-100 text-teal-800 px-2 py-0.5 rounded uppercase font-extrabold font-mono tracking-tight leading-none">
                                      ✓ FIRMÓ: {item.specialistName} &bull; RUT {item.specialistRut}
                                    </span>
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    )}

                    {/* PLANILLA 3: PACI_ADECUACIONES (Decreto 83) */}
                    {repType === 'paci_adecuaciones' && (
                      <div className="space-y-4">
                        <div className="text-center space-y-1 py-1 bg-slate-50 border border-slate-205">
                          <h3 className="font-black text-slate-950 text-xs tracking-wider uppercase">
                            PLAN DE ADECUACIÓN CURRICULAR INDIVIDUAL (PACI) - DECRETO 83
                          </h3>
                          <p className="text-[10px] text-slate-500 font-bold font-mono uppercase leading-none">
                            DETALLE FORMAL DE ADECUACIONES, METODOLOGÍAS Y ESTRUCTURAS EVALUATIVAS SEGUNDO SEMESTRE
                          </p>
                        </div>

                        {(() => {
                          const plan = paiPlans.find(p => p.studentId === selectedStudentId) || {
                            studentId: selectedStudentId,
                            generalObjectives: 'Garantizar el acceso al currículo de primer año de enseñanza media, aplicando flexibilización en materias como Matemáticas e Historia, priorizando las competencias socio-comunicativas curriculares.',
                            specificObjectives: '1. Lograr identificar información explícita e implícita en textos argumentativos sencillos.\n2. Incorporar y retener formulas matemáticas asistido por herramientas concretas/visuales.',
                            strategies: 'Uso de cronograma visual estructurado al inicio de cada bloque. Divisores físicos en el escritorio o sentarse en espacios silenciosos. Evaluaciones diferenciadas con tiempos complementarios.',
                            curricularAdaptations: 'Evaluación alternativa escrita en sala de recursos, tiempo adicional del 100% en pruebas de cálculo, flexibilización de evaluación oral y escala de exigencia fijada al 50%.',
                            responsibles: 'Ej: María Silva (Docente Diferencial), Juan Pérez (Coordinador PIE), Profesor Tutor de Asignatura',
                            indicators: 'Completación autónoma del 80% de tareas, reducción de episodios de desatención de 5 a 2 por bloque de clase.',
                            currentAdvance: 75,
                            status: 'En Ejecución'
                          };

                          return (
                            <div className="space-y-4">
                              <div>
                                <h4 className="border-b font-extrabold text-[10px] uppercase text-indigo-900 pb-0.5">
                                  I. OBJETIVO GENERAL DE APRENDIZAJE (PACI)
                                </h4>
                                <p className="pt-1.5 font-semibold text-slate-701 leading-relaxed text-[10.5px]">
                                  {plan.generalObjectives}
                                </p>
                              </div>

                              <div>
                                <h4 className="border-b font-extrabold text-[10px] uppercase text-indigo-900 pb-0.5">
                                  II. DETALLE DE ADECUACIONES EN ACCESO Y METODOLOGÍA (DECRETO 83)
                                </h4>
                                <div className="mt-1.5 bg-slate-50 p-3 rounded-lg border border-slate-200 text-[10.5px] leading-relaxed text-slate-700 font-semibold space-y-1.5">
                                  <p><strong>Adaptaciones metodológicas curriculares:</strong></p>
                                  <p>{plan.curricularAdaptations}</p>
                                  <p className="pt-1 border-t border-dashed mt-1"><strong>Estrategias de co-docencia:</strong> {plan.strategies}</p>
                                </div>
                              </div>

                              <div>
                                <h4 className="border-b font-extrabold text-[10px] uppercase text-indigo-900 pb-0.5">
                                  III. OBJETIVOS ESPECÍFICOS E INDICADORES DE LOGRO
                                </h4>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-1.5">
                                  <div className="border p-2.5 rounded-lg bg-teal-50/20 text-[10.5px] leading-relaxed">
                                    <strong className="text-teal-900 text-[10px] uppercase block">Metas de Aprendizaje:</strong>
                                    <p className="font-medium whitespace-pre-line mt-1">{plan.specificObjectives}</p>
                                  </div>
                                  <div className="border p-2.5 rounded-lg bg-indigo-50/20 text-[10.5px] leading-relaxed">
                                    <strong className="text-indigo-900 text-[10px] uppercase block">Responsables y Seguimiento:</strong>
                                    <p className="font-bold text-slate-700 mt-1 whitespace-pre-line leading-snug">
                                      Prof. Responsables: {plan.responsibles}<br/>
                                      Indicadores: {plan.indicators}<br/>
                                      Estado del Alumno: <span className="text-emerald-800 uppercase font-black">{plan.status}</span> ({plan.currentAdvance}% avance)
                                    </p>
                                  </div>
                                </div>
                              </div>
                            </div>
                          );
                        })()}
                      </div>
                    )}

                    {/* PLANILLA 4: FICHA_MEDICA & CLÍNICA */}
                    {repType === 'ficha_medica' && (
                      <div className="space-y-4">
                        <div className="text-center space-y-1 py-1 bg-slate-50 border border-slate-200">
                          <h3 className="font-black text-slate-950 text-xs tracking-wider uppercase">
                            REGISTRO DE CERTIFICACIONES MÉDICAS - DECRETO 170
                          </h3>
                          <p className="text-[10px] text-slate-500 font-bold font-mono uppercase leading-none">
                            CONTROL DE CERTIFICADOS CLÍNICOS EMITIDOS POR FACULTATIVOS HABILITADOS
                          </p>
                        </div>

                        <div className="space-y-3.5">
                          <h4 className="border-b font-extrabold text-[10px] uppercase text-indigo-900 pb-0.5">
                            I. CERTIFICADOS CARGADOS EN EXPEDIENTE DE INTEGRACIÓN
                          </h4>

                          {medicalDocs.filter(d => d.studentId === selectedStudentId).length === 0 ? (
                            <p className="italic text-slate-400 text-center py-5">
                              No hay documentos médicos cargados en el expediente de este estudiante.
                            </p>
                          ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-left">
                              {medicalDocs.filter(d => d.studentId === selectedStudentId).map((doc, idx) => (
                                <div key={doc.id || idx} className="border rounded-lg p-3 bg-slate-50 relative overflow-hidden">
                                  <span className={`absolute top-2 right-2 px-1.5 py-0.5 rounded font-black text-[8px] uppercase tracking-wider ${
                                    doc.status === 'Vigente' ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                                  }`}>
                                    {doc.status}
                                  </span>
                                  <span className="text-[8.5px] font-mono text-slate-400 block">ID: {doc.id} | Tipo: {doc.docType}</span>
                                  <h4 className="font-black text-[11.5px] text-slate-900 mt-1 leading-tight">{doc.title}</h4>
                                  
                                  <div className="mt-2 text-[10px] space-y-0.5 font-bold text-slate-650">
                                    <p><span className="text-slate-400">Médico Emisor:</span> {doc.issuerProfessional}</p>
                                    <p><span className="text-slate-400">Institución:</span> {doc.institution}</p>
                                    <p><span className="text-slate-400">Vence:</span> <span className="font-mono text-slate-800">{doc.issueDate} hasta {doc.expiryDate}</span></p>
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}

                          <h4 className="border-b font-extrabold text-[10px] uppercase text-indigo-900 pb-0.5 pt-2">
                            II. RELACIÓN DE MÉDICOS HABILITANTES CONVALIDADOS POR EL COLEGIO
                          </h4>
                          <p className="text-[10px] text-slate-500">
                            Facultativos autorizados externamente para emitir el dictamen médico clínico correspondiente según Ley de Integración:
                          </p>

                          <div className="space-y-2">
                            {doctorsList.slice(0, 3).map(dr => (
                              <div key={dr.id} className="p-2 border rounded bg-white text-[10px] flex justify-between items-center flex-wrap gap-1">
                                <div>
                                  <span className="font-black text-slate-900">{dr.name}</span> &mdash; <span className="text-emerald-800 font-bold">{dr.specialty}</span>
                                </div>
                                <span className="bg-slate-100 font-mono text-[9px] px-1.5 py-0.5 rounded font-extrabold">
                                  REG. MINSAL N° {dr.nationalRegistryNum}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}

                    {/* PLANILLA 5: DERIVACION MULTIDISCIPLINAR */}
                    {repType === 'derivacion' && (
                      <div className="space-y-4">
                        <div className="text-center space-y-1 py-1 bg-slate-50 border border-slate-200">
                          <h3 className="font-black text-slate-950 text-xs tracking-wider uppercase">
                            FORMULARIO DE DERIVACIÓN MULTIDISCIPLINARIA PIE
                          </h3>
                          <p className="text-[10px] text-slate-500 font-bold font-mono uppercase leading-none">
                            SOLICITUD DE EVALUACIÓN CLÍNICA Y APOYO ACADÉMICO EXTRAORDINARIO
                          </p>
                        </div>

                        <div className="space-y-4">
                          <div>
                            <h4 className="border-b font-extrabold text-[10px] uppercase text-indigo-900 pb-0.5 mb-2">
                              I. MOTIVO DE LA DERIVACIÓN ESCOLAR
                            </h4>
                            <p className="font-semibold text-slate-700 leading-relaxed text-[10.5px]">
                              Estudiante "{detailedStudent?.studentName}" presenta indicadores significativos en el aula común que justifican la derivación integral al equipo multidisciplinario PIE (Diagnóstico base: {detailedStudent?.diagnosticCode}). Destaca persistencia de dificultades para consolidar atención, autorregulación conductual en dinámicas intensivas, y respuesta desproporcionada ante cambios imprevistos en la planificación de asignaturas troncales.
                            </p>
                          </div>

                          <div>
                            <h4 className="border-b font-extrabold text-[10px] uppercase text-indigo-900 pb-0.5 mb-2">
                              II. DERIVACIÓN RESTRINGIDA A ESPECIALISTAS HABILITADOS
                            </h4>
                            <table className="w-full text-left text-slate-830 border-collapse">
                              <thead>
                                <tr className="bg-slate-100 border-b">
                                  <th className="p-1 px-2 font-black text-slate-800 text-[10px] uppercase">Especialista Requerido</th>
                                  <th className="p-1 px-2 font-black text-slate-800 text-[10px] uppercase">Indicador Temprano de Conducta</th>
                                  <th className="p-1 px-2 font-black text-slate-800 text-[10px] uppercase">Prioridad</th>
                                </tr>
                              </thead>
                              <tbody>
                                <tr className="border-b">
                                  <td className="p-1 px-2 font-bold">1. Psicopedagogo / Educador Diferencial</td>
                                  <td className="p-1 px-2 font-medium">Bajo rendimiento sostenido, desorganización en el procesamiento de información escrita.</td>
                                  <td className="p-1 px-2 text-rose-800 font-extrabold">Alta</td>
                                </tr>
                                <tr className="border-b">
                                  <td className="p-1 px-2 font-bold">2. Psicólogo Escolar</td>
                                  <td className="p-1 px-2 font-medium">Dificultad en modulación de la tolerancia al error, necesidad de co-rregulación y cronogramas.</td>
                                  <td className="p-1 px-2 text-rose-800 font-extrabold">Alta</td>
                                </tr>
                                <tr className="border-b">
                                  <td className="p-1 px-2 font-bold">3. Fonoaudiólogo Especialista</td>
                                  <td className="p-1 px-2 font-medium">Dificultad pragmática de la comunicación en trabajos grupales y sociabilización.</td>
                                  <td className="p-1 px-2 text-indigo-850 font-bold">Media</td>
                                </tr>
                              </tbody>
                            </table>
                          </div>

                          <div className="bg-amber-50 border border-amber-200 p-2.5 rounded-lg">
                            <span className="font-extrabold text-amber-900 text-[10px] uppercase block mb-1">Medidas de Acomodo Preliminares Recomendas (En Aula Regular):</span>
                            <ul className="list-disc list-inside space-y-0.5 text-[10px] font-semibold text-amber-950">
                              <li>Fragmentar lecturas largas y proporcionar rúbricas de autocontrol.</li>
                              <li>Uso de audífonos con cancelación de ruido pasivo en bloques de pruebas.</li>
                              <li>Aviso anticipado individual de cambios de sala o docentes de cátedra.</li>
                            </ul>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* PLANILLA 6: INFORME PSICOPEDAGOGICO */}
                    {repType === 'informe_psico' && (
                      <div className="space-y-4">
                        <div className="text-center space-y-1 py-1 bg-slate-50 border border-slate-205">
                          <h3 className="font-black text-slate-950 text-xs tracking-wider uppercase">
                            INFORME PSICOPEDAGÓGICO DE EVALUACIÓN INTEGRAL PIE
                          </h3>
                          <p className="text-[10px] text-slate-500 font-bold font-mono uppercase leading-none">
                            RESULTADOS PSICOMETRICOS, INSTRUMENTOS APLICADOS Y RECOMENDACIONES CLÍNICAS
                          </p>
                        </div>

                        <div className="space-y-4">
                          {/* Student Identification brief */}
                          <div className="bg-slate-100 p-2 text-[10.5px] border font-bold flex justify-between">
                            <span>Alumno: {detailedStudent?.studentName}</span>
                            <span>RUT: {detailedStudent?.studentId}</span>
                          </div>

                          <div>
                            <h4 className="border-b font-extrabold text-[10px] uppercase text-indigo-900 pb-0.5">
                              I. INSTRUMENTOS DE EVALUACIÓN PSICOPEDAGÓGICA APLICADOS
                            </h4>
                            <div className="mt-1.5 grid grid-cols-2 gap-2 text-[10.5px]">
                              <div className="p-2 border rounded bg-white">
                                <span className="font-black text-slate-800 block">ADAPT / ADOS-2:</span>
                                <p className="text-slate-500 mt-0.5">Batería de observación formal de TEA y control de conducta social.</p>
                              </div>
                              <div className="p-2 border rounded bg-white">
                                <span className="font-black text-slate-800 block">WISC-V CHILE:</span>
                                <p className="text-slate-500 mt-0.5">Escala de inteligencia dintel de razonamiento verbal y memoria.</p>
                              </div>
                            </div>
                          </div>

                          <div>
                            <h4 className="border-b font-extrabold text-[10px] uppercase text-indigo-900 pb-0.5">
                              II. SÍNTESIS DE RESULTADOS Y DIAGNÓSTICO INTEGRAL
                            </h4>
                            <p className="pt-1.5 font-semibold text-slate-710 leading-relaxed text-[10.5px]">
                              El estudiante puntúa dentro de los rangos esperados para su edad en madurez cognitiva general, evidenciando un perfil disarmónico característico. Muestra deficiencias reactivas en pruebas de velocidad de procesamiento bajo presión lúdica, pero un excelente dominio en vocabulario de interés restrictivo. Cumple de manera clara con el espectro de integración {detailedStudent?.diagnosticCode} y requiere apoyos de co-docencia estables.
                            </p>
                          </div>

                          <div>
                            <h4 className="border-b font-extrabold text-[10px] uppercase text-indigo-900 pb-0.5">
                              III. PROPUESTA DE APOYO ACADÉMICO PIE (RECOMENDACIONES)
                            </h4>
                            <div className="bg-slate-50 border p-3 rounded-lg text-[10.5px] leading-relaxed font-semibold text-slate-700">
                              <p>1. Continuar con apoyo psicopedagógico en aula de recursos durante {detailedStudent?.weeklyHours || 8} horas semanales.</p>
                              <p>2. Aplicar adaptaciones del PACI en las materias del examen general.</p>
                              <p>3. Planificar talleres con el grupo curso para mejorar la integración intercultural y el respeto a la diversidad.</p>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* PLANILLA 7: APODERADOS COMPROMISOS */}
                    {repType === 'ficha_apoderado' && (
                      <div className="space-y-4">
                        <div className="text-center space-y-1 py-1 bg-slate-50 border border-slate-200">
                          <h3 className="font-black text-slate-950 text-xs tracking-wider uppercase">
                            COMPROMISO FORMAL DE LA FAMILIA & CO-RESPONSABILIDAD PIE
                          </h3>
                          <p className="text-[10px] text-slate-500 font-bold font-mono uppercase leading-none">
                            ALIANZA DE APRENDIZAJE ENTRE EL ESTABLECIMIENTO Y EL TUTOR LEGAL
                          </p>
                        </div>

                        <div className="space-y-4">
                          <div className="border rounded-xl p-3 bg-indigo-50/20 text-[10.5px] leading-relaxed">
                            <span className="font-extrabold text-indigo-950 text-[11px] block uppercase">Compromisos de la Familia / Apoderado:</span>
                            <p className="font-medium text-slate-700 mt-1">
                              Como apoderado legal de <strong>{detailedStudent?.studentName}</strong>, declaro conocer y consentir el Plan de Adecuación Curricular (PACI) y el apoyo educativo diferencial asignado al estudiante. Me comprometo formalmente a:
                            </p>
                            <ul className="list-disc list-inside space-y-1 text-slate-800 mt-1.5 font-semibold">
                              <li>Fomentar la asistencia regular a clases comunes y sesiones en Aula de Recursos.</li>
                              <li>Establecer en el hogar los ambientes estructurados propicios para el estudio autónomo.</li>
                              <li>Asistir a las entrevistas periódicas convocadas por el equipo PIE para analizar el avance.</li>
                            </ul>
                          </div>

                          <div>
                            <h4 className="border-b font-extrabold text-[10px] uppercase text-indigo-900 pb-0.5">
                              II. HORARIOS DE ENTREVISTA CON APOYOS ESPECIALISTAS (2026)
                            </h4>
                            <table className="w-full text-slate-800 text-[10.5px] border-collapse mt-2">
                              <thead>
                                <tr className="border-b bg-slate-50 font-bold">
                                  <th className="p-1">Especialista</th>
                                  <th className="p-1">Día de Atención</th>
                                  <th className="p-1">Hora Bloque</th>
                                </tr>
                              </thead>
                              <tbody>
                                <tr className="border-b">
                                  <td className="p-1.5 font-bold">Ej: Carolina Silva (Coordinadora Psicopedagogía)</td>
                                  <td className="p-1.5">Jueves</td>
                                  <td className="p-1.5 font-mono">14:30 - 15:30</td>
                                </tr>
                                <tr className="border-b">
                                  <td className="p-1.5 font-bold">Ej: Roberto Muñoz (Psicólogo Escolar)</td>
                                  <td className="p-1.5">Martes</td>
                                  <td className="p-1.5 font-mono">11:00 - 12:00</td>
                                </tr>
                              </tbody>
                            </table>
                          </div>

                          <div className="border border-slate-200 p-2.5 rounded-lg bg-slate-50/50 text-[9.5px] text-slate-500 font-medium">
                            <p className="leading-snug">
                              "Autorizo explícitamente el resguardo, procesamiento y custodia clínica de los datos personales sensibles y certificados médicos del estudiante de conformidad con la Ley N° 19.628 en Chile."
                            </p>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* PLANILLA 8: DOSSIER DE ACREDITACION COLEGIO */}
                    {repType === 'superintendencia' && (
                      <div className="space-y-4">
                        <div className="text-center space-y-1 py-1.5 bg-indigo-900 text-indigo-100 border border-indigo-950 rounded">
                          <h3 className="font-extrabold text-xs tracking-wider uppercase text-white">
                            DOSSIER RESUMEN DE INTEGRACIÓN Y ACREDITACIÓN DE PROCESOS PIE
                          </h3>
                          <p className="text-[9.5px] text-indigo-200 font-bold font-mono uppercase leading-none">
                            EVALUACIÓN DE CUMPLIMIENTO CON DECRETO 170 / DECRETO 83 &bull; REVISIÓN INTERNA DE CALIDAD
                          </p>
                        </div>

                        {/* Cumplimiento Matrix */}
                        <div className="space-y-3.5">
                          <h4 className="border-b font-extrabold text-[10px] uppercase text-indigo-950 pb-0.5">
                            MATRIZ DE SEGUIMIENTO Y CUMPLIMIENTO DE ESTÁNDARES EDUCATIVOS
                          </h4>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-[10px]">
                            {/* Requisito 1 */}
                            <div className="p-2 px-3 border rounded bg-white flex justify-between items-center">
                              <div>
                                <span className="font-black text-slate-900 block">1. Relación Horas Especialista</span>
                                <span className="text-slate-500">Mínimo 8 horas cronológicas por alumno.</span>
                              </div>
                              <span className="bg-emerald-100 text-emerald-850 px-2 py-0.5 rounded font-black text-[9px]">
                                CUMPLE ({detailedStudent?.weeklyHours || 8} hrs)
                              </span>
                            </div>

                            {/* Requisito 2 */}
                            <div className="p-2 px-3 border rounded bg-white flex justify-between items-center">
                              <div>
                                <span className="font-black text-slate-900 block">2. Ficha de Matrícula SIGE</span>
                                <span className="text-slate-500">Validación de nómina de alumnos PIE.</span>
                              </div>
                              <span className="bg-emerald-100 text-emerald-850 px-2 py-0.5 rounded font-black text-[9px]">
                                ACTIVO CUMPLE
                              </span>
                            </div>

                            {/* Requisito 3 */}
                            <div className="p-2 px-3 border rounded bg-white flex justify-between items-center">
                              <div>
                                <span className="font-black text-slate-900 block">3. Habilitación de Docentes (SIS)</span>
                                <span className="text-slate-500">Control de registro nacional de prestadores.</span>
                              </div>
                              <span className="bg-emerald-100 text-emerald-855 px-2 py-0.5 rounded font-black text-[9px]">
                                VALIDADO SIS
                              </span>
                            </div>

                            {/* Requisito 4 */}
                            <div className="p-2 px-3 border rounded bg-white flex justify-between items-center">
                              <div>
                                <span className="font-black text-slate-905 block">4. Certificación Médica Vigente</span>
                                <span className="text-slate-500">Diagnósticos firmados por médicos capacitados.</span>
                              </div>
                              <span className={`px-2 py-0.5 rounded font-black text-[9px] ${
                                medicalDocs.some(d => d.studentId === selectedStudentId && d.status === 'Vigente')
                                  ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800 animate-pulse'
                              }`}>
                                {medicalDocs.some(d => d.studentId === selectedStudentId && d.status === 'Vigente') ? 'CUMPLE VIGENTE' : 'CO-ALERTA'}
                              </span>
                            </div>

                            {/* Requisito 5 */}
                            <div className="p-2 px-3 border rounded bg-white flex justify-between items-center col-span-1 md:col-span-2">
                              <div>
                                <span className="font-black text-slate-900 block">5. Evidencia de Horas de Co-docencia</span>
                                <span className="text-slate-500">Acreditación física o digital de asistencia efectiva en aula.</span>
                              </div>
                              <span className="bg-emerald-100 text-emerald-850 px-2 py-0.5 rounded font-black text-[9px]">
                                100% AUDITADO EN LÍNEA
                              </span>
                            </div>
                          </div>

                          <h4 className="border-b font-extrabold text-[10px] uppercase text-indigo-950 pb-0.5 pt-2">
                            II. BITÁCORA DE CONTROL DE OPERACIONES (SEGURIDAD DE DATOS CLÍNICOS)
                          </h4>
                          <p className="text-[10px] text-slate-500">
                            Últimos accesos de control registrados en el expediente para resguardo de la Ley 19.628:
                          </p>

                          <div className="space-y-1.5 font-mono text-[9.5px]">
                            {auditLogs.slice(0, 3).map(log => (
                              <div key={log.id} className="p-2 bg-slate-50 border rounded text-slate-700 leading-none">
                                <span className="text-indigo-805 font-bold tracking-tight">[{log.timestamp}]</span> &mdash; <span className="font-black text-slate-900">{log.user}:</span> {log.action}
                              </div>
                            ))}
                          </div>

                          <div className="bg-indigo-50/40 border border-indigo-150 p-2.5 rounded-lg text-indigo-950 font-semibold text-[10.5px]">
                            Acreditamos que el dossier del alumno <strong>{detailedStudent?.studentName}</strong> se encuentra completo y resguardado para la validación escolar interna de este período, conforme al plan de adecuación del establecimiento.
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* FIRMAS Y TIMBRES LEGALES */}
                  <div className="pt-11 mt-11 border-t-2 border-slate-900 grid grid-cols-1 md:grid-cols-2 gap-6 z-10 relative text-center">
                    {/* Firma Especialista */}
                    <div className="flex flex-col items-center justify-between">
                      <div className="text-[10px] text-slate-400 font-mono italic select-none">
                        [Firmado electrónicamente SHA-256]
                      </div>
                      
                      {/* Interactive visual Stamp */}
                      <div className="my-2 p-2.5 border-2 border-indigo-600 rounded-lg text-indigo-700 uppercase font-mono font-black text-[9px] rotate-[-3deg] inline-block scale-95 select-none leading-tight bg-indigo-50/40">
                        ✓ CERTIFICACIÓN PIE<br/>
                        REGISTRO DOCENTE: #REG-105432<br/>
                        {schoolName.toUpperCase()}
                      </div>

                      <div className="border-t border-slate-400 w-44 pt-1 font-bold text-slate-700 text-[10.5px]">
                        {repSignProf || 'Ej: Coordinador(a) PIE'}<br/>
                        <span className="text-slate-450 text-[9px] font-medium leading-none block mt-0.5">Coordinador PIE Establecimiento</span>
                      </div>
                    </div>

                    {/* Sello Oficial Colegio */}
                    <div className="flex flex-col items-center justify-between">
                      <div className="text-[10px] text-slate-300 font-mono italic select-none">
                        [Sello de Agua Integrado]
                      </div>

                      {/* Official round visual Seal stamp */}
                      <div className="my-2.5 w-16 h-16 border-4 border-dashed border-red-750 text-red-900 rounded-full flex flex-col justify-center items-center text-[8px] font-black uppercase rotate-6 bg-red-50/30 font-sans leading-none leading-tight scale-95 select-none">
                        <span>TIMBRE</span>
                        <span className="text-[7px] text-red-600 my-0.5 truncate max-w-[55px]">{schoolName.split(' ')[0].toUpperCase() || 'PIE'}</span>
                        <span>PIE-2026</span>
                      </div>

                      <div className="border-t border-slate-400 w-44 pt-1 font-bold text-slate-700 text-[10.5px]">
                        Director del Establecimiento<br/>
                        <span className="text-slate-450 text-[9px] font-medium leading-none block mt-0.5">Registro y Certificación Interna</span>
                      </div>
                    </div>
                  </div>

                  {/* PIE DE PÁGINA */}
                  <div className="pt-6 mt-11 border-t text-[9px] text-slate-400 font-bold flex justify-between flex-wrap gap-2 leading-none z-10 relative">
                    <span>REGISTRO INTERNO PIE &bull; {schoolName.toUpperCase()}</span>
                    <span>FOLIO DE CONTROL: PIE-SEC-RD-{(selectedStudentId || '2026').slice(-4)}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'documentos_mineduc' && (
          <div className="animate-fade-in" id="pie-docs-mineduc">
            <MineducDocsBuilder 
              pieRecords={pieRecords} 
              enrollmentList={enrollmentList} 
              workers={workers} 
              savedDocs={mineducSavedDocs}
              setSavedDocs={setMineducSavedDocs}
              loadedDocId={loadedMineducDocId}
              setLoadedDocId={setLoadedMineducDocId}
              activeStudentId={selectedStudentId}
              setActiveStudentId={setSelectedStudentId}
              schoolName={schoolName}
              schoolRbd={schoolRbd}
            />
          </div>
        )}

        {/* TAB 12: CONFIGURACIÓN DE NOTIFICACIONES AUTO (PRÓXIMAS FECHAS EVALUACIÓN PIE) */}
        {activeTab === 'config_notificaciones' && (
          <div className="space-y-6 animate-fade-in text-left text-xs" id="pie-notifications-config-view">
            {/* Header Banner */}
            <div className="bg-slate-100 border border-violet-200 border-l-4 border-l-violet-600 text-slate-800 rounded-2xl p-6 shadow-xs relative overflow-hidden">
              <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
                <Bell className="w-48 h-48 animate-pulse rotate-12 text-slate-400" />
              </div>
              <div className="relative z-10 space-y-2">
                <span className="bg-rose-100 text-rose-700 border border-rose-300 px-2.5 py-0.5 rounded-full font-mono text-[9px] uppercase tracking-wider font-extrabold inline-block">
                  Módulo de Gestión de Calendarios & Alertas PIE &bull; Decreto 170
                </span>
                <h3 className="text-lg font-black tracking-tight uppercase flex items-center gap-2 text-slate-900">
                  <Bell className="w-5 h-5 text-rose-600 animate-bounce" />
                  Configuración de Notificaciones de Próximas Evaluaciones
                </h3>
                <p className="text-[11px] text-slate-600 max-w-3xl leading-relaxed">
                  Planifique e instrumente el envío automatizado de avisos para reevaluaciones anuales, vencimientos de informes diagnósticos médicos y citaciones. Garantice el cumplimiento normativo exigido por la Superintendencia de Educación y el Mineduc antes de los cierres de subvenciones especiales.
                </p>
              </div>
            </div>

            {/* Config & Gateway Overview Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Left Column: Form Adjustments */}
              <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl shadow-xs overflow-hidden flex flex-col">
                <div className="bg-slate-50 border-b p-4">
                  <h4 className="font-extrabold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                    <Settings className="w-4 h-4 text-indigo-600" />
                    Parámetros de Frecuencia y Destinatarios
                  </h4>
                </div>

                <form onSubmit={handleSaveNotifConfig} className="p-5 space-y-5 flex-1">
                  {/* 1. Days before notification */}
                  <div className="space-y-2">
                    <label className="block text-slate-700 font-extrabold text-[11px] uppercase tracking-wider">
                      📅 1. Antelación para la Alerta Inicial:
                    </label>
                    <p className="text-[10.5px] text-slate-500">
                      Indica con cuántos días de anticipación a la fecha de la evaluación se debe despachar el primer recordatorio.
                    </p>
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => setNotifConfig(prev => ({ ...prev, daysBefore: Math.max(1, prev.daysBefore - 1) }))}
                        className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold flex items-center justify-center text-xs border border-slate-300 transition-colors"
                      >
                        -
                      </button>
                      <div className="bg-indigo-50 border border-indigo-200 px-4 py-1 rounded-lg text-center min-w-[70px]">
                        <span className="text-md font-black text-indigo-900">{notifConfig.daysBefore}</span>
                        <span className="text-[9px] text-indigo-700 block font-bold">Días antes</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setNotifConfig(prev => ({ ...prev, daysBefore: Math.min(30, prev.daysBefore + 1) }))}
                        className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold flex items-center justify-center text-xs border border-slate-300 transition-colors"
                      >
                        +
                      </button>

                      {/* Quick presets */}
                      <div className="flex gap-1 ml-auto">
                        {[3, 7, 15, 30].map(val => (
                          <button
                            key={val}
                            type="button"
                            onClick={() => setNotifConfig(prev => ({ ...prev, daysBefore: val }))}
                            className={`px-2.5 py-1 rounded text-[10px] font-bold border transition-all ${
                              notifConfig.daysBefore === val 
                                ? 'bg-indigo-600 text-white border-indigo-600 shadow-3xs' 
                                : 'bg-white text-slate-705 hover:bg-slate-50 border-slate-300'
                            }`}
                          >
                            {val}d
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* 2. Frequency */}
                  <div className="space-y-2 border-t pt-4">
                    <label className="block text-slate-700 font-extrabold text-[11px] uppercase tracking-wider">
                      🔄 2. Frecuencia de Re-notificación:
                    </label>
                    <p className="text-[10.5px] text-slate-500">
                      Determine la periodicidad del reenvío de mensajes si la cita no ha sido confirmada electrónicamente por el apoderado.
                    </p>
                    <div className="grid grid-cols-3 gap-2">
                      {[
                        { key: 'instant', label: 'Inmediata al registrar', desc: 'Sin re-envío' },
                        { key: 'daily', label: 'Notificación Diaria', desc: 'Cada 24 horas' },
                        { key: 'weekly', label: 'Resumen Semanal', desc: 'Cada lunes' }
                      ].map(option => (
                        <label 
                          key={option.key} 
                          className={`border rounded-xl p-2.5 flex flex-col items-start gap-1 cursor-pointer transition-all ${
                            notifConfig.frequency === option.key 
                              ? 'bg-slate-900 text-white border-slate-900 shadow-3xs' 
                              : 'bg-white text-slate-700 border-slate-250 hover:bg-slate-50'
                          }`}
                        >
                          <div className="flex items-center gap-1.5 w-full">
                            <input 
                              type="radio" 
                              name="pie_notif_freq"
                              value={option.key}
                              checked={notifConfig.frequency === option.key}
                              onChange={() => setNotifConfig(prev => ({ ...prev, frequency: option.key as any }))}
                              className="accent-rose-500"
                            />
                            <span className="font-extrabold text-[10px]">{option.label}</span>
                          </div>
                          <span className={`text-[9px] block ${notifConfig.frequency === option.key ? 'text-slate-300' : 'text-slate-400'}`}>
                            {option.desc}
                          </span>
                        </label>
                      ))}
                    </div>
                  </div>

                  {/* 3. Recipients (Destinatarios) */}
                  <div className="space-y-2 border-t pt-4">
                    <label className="block text-slate-700 font-extrabold text-[11px] uppercase tracking-wider">
                      👥 3. Destinatarios de la Alerta:
                    </label>
                    <p className="text-[10.5px] text-slate-500">
                      Seleccione los estamentos que deben recibir la copia del recordatorio para resguardar la agenda de los profesionales PIE.
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <label className="flex items-center justify-between p-2.5 border rounded-xl hover:bg-slate-50 cursor-pointer">
                        <div className="space-y-0.5">
                          <span className="font-extrabold block text-slate-800">Apoderado Titular</span>
                          <span className="text-[9px] text-slate-400 block">Envío por correo electrónico del tutor y notificación interna de portal</span>
                        </div>
                        <input 
                          type="checkbox"
                          checked={notifConfig.recipients.apoderados}
                          onChange={(e) => setNotifConfig(prev => ({
                            ...prev, 
                            recipients: { ...prev.recipients, apoderados: e.target.checked }
                          }))}
                          className="w-4 h-4 accent-indigo-650"
                        />
                      </label>

                      <label className="flex items-center justify-between p-2.5 border rounded-xl hover:bg-slate-50 cursor-pointer">
                        <div className="space-y-0.5">
                          <span className="font-extrabold block text-slate-800">Profesionales a Cargo</span>
                          <span className="text-[9px] text-slate-400 block">Notifica al docente de apoyo, terapeuta o fonoaudiólogo asignado</span>
                        </div>
                        <input 
                          type="checkbox"
                          checked={notifConfig.recipients.especialistas}
                          onChange={(e) => setNotifConfig(prev => ({
                            ...prev, 
                            recipients: { ...prev.recipients, especialistas: e.target.checked }
                          }))}
                          className="w-4 h-4 accent-indigo-650"
                        />
                      </label>

                      <label className="flex items-center justify-between p-2.5 border rounded-xl hover:bg-slate-50 cursor-pointer">
                        <div className="space-y-0.5">
                          <span className="font-extrabold block text-slate-800">Estudiante PIE</span>
                          <span className="text-[9px] text-slate-400 block">Asigna una alerta en el portal del alumno (Acciones DUA)</span>
                        </div>
                        <input 
                          type="checkbox"
                          checked={notifConfig.recipients.estudiantes}
                          onChange={(e) => setNotifConfig(prev => ({
                            ...prev, 
                            recipients: { ...prev.recipients, estudiantes: e.target.checked }
                          }))}
                          className="w-4 h-4 accent-indigo-650"
                        />
                      </label>

                      <label className="flex items-center justify-between p-2.5 border rounded-xl hover:bg-slate-50 cursor-pointer">
                        <div className="space-y-0.5">
                          <span className="font-extrabold block text-slate-800">Coordinadora / UTP</span>
                          <span className="text-[9px] text-slate-400 block">Reporte consolidado diario de control de citaciones</span>
                        </div>
                        <input 
                          type="checkbox"
                          checked={notifConfig.recipients.coordinadora}
                          onChange={(e) => setNotifConfig(prev => ({
                            ...prev, 
                            recipients: { ...prev.recipients, coordinadora: e.target.checked }
                          }))}
                          className="w-4 h-4 accent-indigo-650"
                        />
                      </label>
                    </div>
                  </div>

                  {/* 4. Active Communication Channels */}
                  <div className="space-y-2 border-t pt-4">
                    <label className="block text-slate-700 font-extrabold text-[11px] uppercase tracking-wider">
                      🔌 4. Canales de Notificación Habilitados:
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      <label className={`border rounded-xl p-2 flex items-center justify-center gap-2 cursor-pointer transition-colors ${
                        notifConfig.channels.email ? 'bg-indigo-50 border-indigo-300' : 'bg-white border-slate-200'
                      }`}>
                        <input 
                          type="checkbox"
                          checked={notifConfig.channels.email}
                          onChange={(e) => setNotifConfig(prev => ({
                            ...prev, 
                            channels: { ...prev.channels, email: e.target.checked }
                          }))}
                          className="accent-indigo-600"
                        />
                        <div className="text-left leading-none">
                          <strong className="block text-[10.5px] text-slate-800">E-mail</strong>
                          <span className="text-[8px] text-slate-400 font-bold uppercase">Buzón de Salida</span>
                        </div>
                      </label>

                      <label className={`border rounded-xl p-2 flex items-center justify-center gap-2 cursor-pointer transition-colors ${
                        notifConfig.channels.push ? 'bg-indigo-50 border-indigo-300' : 'bg-white border-slate-200'
                      }`}>
                        <input 
                          type="checkbox"
                          checked={notifConfig.channels.push}
                          onChange={(e) => setNotifConfig(prev => ({
                            ...prev, 
                            channels: { ...prev.channels, push: e.target.checked }
                          }))}
                          className="accent-indigo-600"
                        />
                        <div className="text-left leading-none">
                          <strong className="block text-[10.5px] text-slate-800">Push App / Portal</strong>
                          <span className="text-[8px] text-slate-400 font-bold uppercase">ZenClass Alert</span>
                        </div>
                      </label>
                    </div>
                  </div>

                  {/* Save config button */}
                  <div className="border-t pt-4 text-right">
                    <button
                      type="submit"
                      className="bg-slate-900 border border-slate-800 hover:bg-black text-white hover:text-white font-extrabold px-6 py-2.5 rounded-xl text-xs cursor-pointer inline-flex items-center gap-1.5 transition-all shadow-sm"
                    >
                      <CheckCircle className="w-4 h-4 text-emerald-400" />
                      Guardar Configuración de Parámetros
                    </button>
                  </div>
                </form>
              </div>

              {/* Right Column: Server & Regulatory Compliance Status */}
              <div className="lg:col-span-5 space-y-6 flex flex-col">
                {/* Integration status info */}
                <div className="bg-white border border-slate-200 rounded-2xl shadow-xs p-5 space-y-4">
                  <h4 className="font-extrabold text-slate-900 uppercase tracking-wider border-b pb-2">
                    Estado de Integración de Mensajería
                  </h4>
                  
                  <div className="space-y-3.5">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
                        <span className="font-extrabold text-slate-700">SMTP Server ZenClass</span>
                      </div>
                      <span className="text-[9px] font-mono font-bold bg-emerald-50 border border-emerald-250 text-emerald-800 px-2 py-0.5 rounded">
                        CONECTADO ⚡
                      </span>
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
                        <span className="font-extrabold text-slate-700">ZenClass Push Notification Channel</span>
                      </div>
                      <span className="text-[9px] font-mono font-bold bg-emerald-50 border border-emerald-250 text-emerald-800 px-2 py-0.5 rounded">
                        SISTEMA ACTIVO 🔔
                      </span>
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        <span className="w-2.5 h-2.5 rounded-full bg-indigo-500 animate-pulse"></span>
                        <span className="font-extrabold text-slate-700">Buzón de Salida y Notificaciones</span>
                      </div>
                      <span className="text-[9px] font-mono font-bold bg-indigo-50 border border-indigo-250 text-indigo-800 px-2 py-0.5 rounded">
                        VINCULADO DIRECTO
                      </span>
                    </div>
                  </div>
                  
                  <div className="text-[10px] text-slate-500 bg-slate-50 p-2.5 rounded-lg border border-slate-200 leading-normal">
                    💡 Los correos electrónicos dirigidos a apoderados y especialistas se despachan mediante el servicio de notificaciones institucionales de ZenClass. El registro de envíos exitosos queda auditado en la tabla histórica inferior.
                  </div>
                </div>

                {/* Regulatory Guidelines box */}
                <div className="bg-rose-50/50 border border-rose-100 rounded-2xl p-5 space-y-4 flex-1">
                  <div className="flex items-center gap-2 text-rose-900 font-extrabold text-[12px] uppercase tracking-wider border-b border-rose-100 pb-2">
                    <ShieldCheck className="w-5 h-5 text-rose-600" />
                    Auditoría Mineduc Decreto 170 / RICE
                  </div>

                  <ul className="space-y-3.5 text-rose-950 font-semibold leading-relaxed">
                    <li className="flex gap-2 items-start">
                      <span className="text-rose-600 mt-0.5 shrink-0">✔</span>
                      <span><strong>Reevaluación Integral Anual:</strong> Decreto 170 exige que todos los alumnos de educación especial transitoria o permanente incorporados al PIE cuenten con una reevaluación multidisciplinaria para renovar la subvención especial anual.</span>
                    </li>
                    <li className="flex gap-2 items-start">
                      <span className="text-rose-600 mt-0.5 shrink-0">✔</span>
                      <span><strong>Constancia y Firma:</strong> Los apoderados deben ser citados con acuse escrito formal para consentir y firmar las reevaluaciones e ingresar observaciones de satisfacción curricular.</span>
                    </li>
                    <li className="flex gap-2 items-start">
                      <span className="text-rose-600 mt-0.5 shrink-0">✔</span>
                      <span><strong>Protocolo RICE:</strong> Las notificaciones automáticas con historial acreditan esfuerzos diligentes de comunicación del Liceo ante la Superintendencia de Educación.</span>
                    </li>
                  </ul>
                </div>
              </div>
            </div>

            {/* Middle Section: Dynamic Detection list of upcoming evaluations */}
            <div className="bg-white border border-slate-200 rounded-2xl shadow-xs overflow-hidden">
              <div className="bg-slate-50 border-b p-4 flex justify-between items-center flex-wrap gap-2">
                <div className="text-left">
                  <h4 className="font-extrabold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                    <Calendar className="w-4 h-4 text-rose-500" />
                    Planificación & Detección de Próximas Fechas de Evaluación
                  </h4>
                  <p className="text-[10.5px] text-slate-500">
                    A continuación se listan las fechas de evaluación calculadas según el registro del alumno (Decreto 170 - 1 año tras su última evaluación) y las citaciones de agenda pendientes.
                  </p>
                </div>
                
                <button
                  type="button"
                  onClick={handleTriggerBatchSimulation}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold px-4.5 py-2.5 rounded-lg text-xs cursor-pointer flex items-center gap-1.5 transition-all shadow-md hover:shadow-lg active:scale-95"
                >
                  <Send className="w-3.5 h-3.5 text-indigo-200" />
                  Ejecutar Despacho Automatizado Hoy
                </button>
              </div>

              {getUpcomingEvaluations().length === 0 ? (
                <div className="p-10 text-center space-y-2">
                  <AlertTriangle className="w-12 h-12 text-slate-300 mx-auto" />
                  <p className="text-slate-500 font-extrabold text-sm">No se han detectado próximas evaluaciones escolares programadas.</p>
                  <p className="text-slate-400 text-xs">Cargue nuevos estudiantes en PIE o registre citaciones en la Agenda para verlas aquí.</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-[11px] leading-tight text-left">
                    <thead className="bg-slate-50 border-b border-slate-200 font-bold text-slate-650 uppercase tracking-wider text-[9.5px]">
                      <tr>
                        <th className="p-3">ID / Tipo</th>
                        <th className="p-3">Estudiante</th>
                        <th className="p-3">Categoría Diagnóstica</th>
                        <th className="p-3">Destinatario / Tutor</th>
                        <th className="p-3">Especialista a Cargo</th>
                        <th className="p-3">Fecha Límite</th>
                        <th className="p-3">Días Restantes</th>
                        <th className="p-3 text-right">Acción de Alerta</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {getUpcomingEvaluations().map((evalu) => {
                        const isUrgent = evalu.daysRemaining <= 7;
                        return (
                          <tr key={evalu.id} className="hover:bg-slate-50/50 transition-all font-medium text-slate-700">
                            <td className="p-3">
                              <span className="font-extrabold text-slate-900 block">{evalu.id.split('-').slice(-1)[0]}</span>
                              <span className="text-[9px] text-slate-500 block truncate max-w-[190px]">{evalu.type}</span>
                            </td>
                            <td className="p-3">
                              <strong className="text-slate-900 block text-xs">{evalu.studentName}</strong>
                              <span className="text-[9px] text-slate-450">ID Alumno: {evalu.studentId}</span>
                            </td>
                            <td className="p-3">
                              <span className={`px-2 py-0.5 rounded-full font-extrabold text-[9px] border inline-block ${
                                evalu.diagnosticCode === 'TEA' ? 'bg-blue-50 text-blue-800 border-blue-200' :
                                evalu.diagnosticCode === 'TDAH' ? 'bg-purple-50 text-purple-800 border-purple-200' :
                                evalu.diagnosticCode === 'TEL' ? 'bg-amber-50 text-amber-800 border-amber-200' :
                                evalu.diagnosticCode === 'FIL' ? 'bg-rose-50 text-rose-800 border-rose-200' :
                                'bg-slate-50 text-slate-800 border-slate-200'
                              }`}>
                                {evalu.diagnosticCode}
                              </span>
                            </td>
                            <td className="p-3 text-slate-600">
                              <span className="font-bold block">{evalu.recipientContact.split(' (')[0]}</span>
                              <span className="text-[9.5px] text-slate-450 font-mono italic">{evalu.recipientContact.match(/\(([^)]+)\)/)?.[1] || ''}</span>
                            </td>
                            <td className="p-3 text-slate-600 block pt-4 truncate max-w-[140px]" title={evalu.professionalName}>
                              👤 {evalu.professionalName}
                            </td>
                            <td className="p-3 font-bold font-mono">
                              {evalu.date}
                            </td>
                            <td className="p-3">
                              <span className={`px-2.5 py-1 rounded font-extrabold font-mono text-[10px] inline-flex items-center gap-1 ${
                                evalu.daysRemaining <= 0 ? 'bg-stone-100 text-stone-800 border border-stone-250Done' :
                                evalu.daysRemaining <= 5 ? 'bg-rose-50 text-rose-700 border border-rose-200 animate-pulse font-black' :
                                evalu.daysRemaining <= 15 ? 'bg-amber-50 text-amber-700 border border-amber-200' :
                                'bg-emerald-50 text-emerald-700 border border-emerald-150'
                              }`}>
                                {evalu.daysRemaining <= 0 ? '⌛ Expirado' : `⏳ ${evalu.daysRemaining} días`}
                              </span>
                            </td>
                            <td className="p-3 text-right">
                              <button
                                type="button"
                                onClick={() => handleTriggerSingleNotification(evalu)}
                                className="bg-white border hover:border-slate-450 shadow-3xs text-slate-800 font-extrabold px-2.5 py-1.5 rounded-lg text-[10px] cursor-pointer inline-flex items-center gap-1 transition-colors hover:bg-slate-50"
                              >
                                <Mail className="w-3.5 h-3.5 text-rose-500" />
                                Recordar Apoderado
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Bottom Section: Active simulations Outbox history log */}
            <div className="bg-white border border-slate-200 rounded-2xl shadow-xs overflow-hidden">
              <div className="bg-slate-50 border-b p-4 flex justify-between items-center flex-wrap gap-2">
                <div>
                  <h4 className="font-extrabold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                    <Mail className="w-4 h-4 text-indigo-600" />
                    📬 Historial de Notificaciones de Salida (Buzón Transaccional)
                  </h4>
                  <p className="text-[10.5px] text-slate-500 text-left">
                    Verifique el registro detallado y la bitácora de mensajes despachados al correo y mensajería celular de los destinatarios.
                  </p>
                </div>
                {simulationLogs.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setSimulationLogs([]);
                      localStorage.removeItem('zenclass_pie_notif_sim_logs');
                    }}
                    className="text-stone-500 hover:text-red-600 border border-stone-250 hover:border-red-200 bg-white hover:bg-red-50/50 font-bold px-3 py-1.5 rounded-lg cursor-pointer text-[10px] transition-colors"
                  >
                    Quitar Historial
                  </button>
                )}
              </div>

              {simulationLogs.length === 0 ? (
                <div className="p-8 text-center text-slate-400 font-bold italic">
                  No se registran despachos de alertas de evaluación acumulados en esta sesión escolar. Pulse en "Despachar Alerta" o ejecute el control por lote de arriba.
                </div>
              ) : (
                <div className="overflow-x-auto max-h-[350px] overflow-y-auto">
                  <table className="w-full text-[11px] leading-tight text-left">
                    <thead className="bg-slate-50 border-b text-slate-650 font-bold text-[9.5px]">
                      <tr>
                        <th className="p-3">ID Log</th>
                        <th className="p-3">Fecha/Hora Envío</th>
                        <th className="p-3">Destinatario</th>
                        <th className="p-3">Estudiante PIE</th>
                        <th className="p-3">Tipo / Motivo</th>
                        <th className="p-3">Canal</th>
                        <th className="p-3">Contenido del Mensaje</th>
                        <th className="p-3">Estado Enlace</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 font-mono text-[10px]">
                      {simulationLogs.map((log) => (
                        <tr key={log.id} className="hover:bg-slate-50/40">
                          <td className="p-3 font-bold text-slate-500">{log.id}</td>
                          <td className="p-3 text-slate-500">{log.timestamp}</td>
                          <td className="p-3 text-slate-800 font-bold font-sans">
                            {log.recipient} <br />
                            <span className="text-[9px] text-slate-400">{log.recipientEmail}</span>
                          </td>
                          <td className="p-3 font-sans text-slate-800 font-bold">{log.student}</td>
                          <td className="p-3 font-sans text-slate-600 truncate max-w-[140px]" title={log.evaluationType}>
                            {log.evaluationType}
                          </td>
                          <td className="p-3">
                            <span className="bg-slate-100 text-slate-700 px-1.5 py-0.5 rounded border border-slate-205 font-sans font-bold">
                              {log.channel}
                            </span>
                          </td>
                          <td className="p-3 font-sans max-w-[200px] text-xs">
                            <details className="cursor-pointer group">
                              <summary className="text-[10px] text-indigo-700 font-bold hover:underline select-none">
                                Ver contenido de la plantilla despachada ({Math.min(50, log.message?.length || 0)} chars...)
                              </summary>
                              <div className="p-2.5 mt-1 bg-stone-50 border border-stone-200 rounded-lg text-[10px] leading-snug text-stone-750 font-mono whitespace-pre-line z-10 max-h-[160px] overflow-y-auto">
                                {log.message}
                              </div>
                            </details>
                          </td>
                          <td className="p-3">
                            <span className="text-emerald-700 bg-emerald-50 border border-emerald-150 py-0.5 px-2 rounded-lg font-sans font-extrabold text-[9.5px]">
                              {log.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
