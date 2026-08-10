import React, { useState } from 'react';
import { CoexistenceRecord, Student, UserRole } from '../types';
import { 
  AlertTriangle, 
  BookOpen,
  Clock, 
  HeartHandshake, 
  User, 
  Plus, 
  Search, 
  Sparkles, 
  Download, 
  ArrowRight, 
  Loader2,
  Check, 
  Trash2, 
  Scale, 
  Award, 
  FileText, 
  AlertCircle, 
  Calendar, 
  CheckCircle2, 
  FileCheck, 
  Users, 
  ChevronRight, 
  X,
  Shield,
  Briefcase,
  HelpCircle,
  FileCheck2,
  Phone
} from 'lucide-react';
import { loadFromStorage } from '../data';

interface ConvivenciaProps {
  coexistenceLog: CoexistenceRecord[];
  students: Student[];
  onAddIncident: (incident: Omit<CoexistenceRecord, 'id' | 'date'>) => void;
  onUpdateIncidentStatus: (id: string, status: 'Abierto' | 'En Mediación' | 'Cerrado') => void;
  onUpdateIncident?: (incident: CoexistenceRecord) => void;
  activeRole?: UserRole;
  selectedPeriod?: string;
}

export default function Convivencia({
  coexistenceLog,
  students,
  onAddIncident,
  onUpdateIncidentStatus,
  onUpdateIncident,
  activeRole,
  selectedPeriod = '2026'
}: ConvivenciaProps) {
  // Load the active RICE version for historical context and visual badges
  const activeVersionId = loadFromStorage<string>('school_convivencia_active_version_id', 'v_rice_original');
  const allVersions = loadFromStorage<any[]>('school_convivencia_versions', []);
  const activeVersionName = allVersions.find(v => v.id === activeVersionId)?.name || 'Reglamento Original 2026-A';

  // Load configuration from Sostenedor Parameter module databases
  const protocolsConfig = loadFromStorage<string[]>('school_convivencia_protocols', [
    "Acoso escolar o Bullying (Plazo: 10 días límite)",
    "Ciberacoso / Hostigamiento digital constante (Plazo: 5 días)",
    "Maltrato físico entre estudiantes / Riñas escolares",
    "Agresión física o verbal grave a docentes/asistentes",
    "Consumo, porte o distribución de sustancias prohibidas",
    "Discriminación arbitraria, homofobia, xenofobia o acoso de género",
    "Faltas de respeto graves o desacato reiterado al personal",
    "Daño intencional a la infraestructura o propiedad escolar"
  ]);

  const regulationsConfig = loadFromStorage<string[]>('school_convivencia_regulations', [
    "Artículo 12: Clasificación de Faltas Leves (Amonestaciones de aula)",
    "Artículo 14: Clasificación de Faltas Graves y Gravísimas (OIG)",
    "Artículo 28: Conducto Regular Escolar y Mediación de Pares",
    "Artículo 35: Protocolo Especial de Resguardo ante Agresiones y Violencia Física",
    "Circular Nº 30 de la Superintendencia de Educación (Circular Normas Convivencia)"
  ]);

  const sanctionsCatalog = loadFromStorage<string[]>('school_convivencia_sanctions', [
    "Amonestación escrita y registro prioritario en hoja de vida",
    "Citación forzada a apoderado con firma de compromiso pedagógico-conductual",
    "Sesiones obligatorias de mediación y acompañamiento emocional con psicólogo del colegio",
    "Suspensión voluntaria de actividades extraescolares (recreativas)",
    "Suspensión temporal de clases presenciales con plan de tutoría en el hogar (máx. 5 días)",
    "Condicionalidad del contrato de prestación de servicios educativos",
    "Petición formal de traslado escolar / No renovación de matrícula para año subsiguiente"
  ]);

  const derivationsCatalog = loadFromStorage<string[]>('school_convivencia_derivations', [
    "Psicólogo escolar / Terapeuta Ocupacional de apoyo del Establecimiento (PIE)",
    "OPD (Oficina de Protección de Derechos de la Infancia Comunal)",
    "CESFAM / Centro de Salud Familiar Red Mental",
    "Carabineros de Chile (Plan Cuadrante Escolar / Asuntos de Familia)",
    "Tribunales de Familia correspondientes (Medida de Protección de urgencia)",
    "Fiscalía Local / Regional (Hechos constitutivos de delito grave)",
    "SENDA Previene (Programa de acompañamiento en prevención de consumo)"
  ]);

  const defaultDeadlineDays = loadFromStorage<number>('school_convivencia_deadline_days', 15);
  const workersSystem = loadFromStorage<any[]>('school_workers', []);

  // Multiple PIE teams configurables
  const pieTeamsConfig = loadFromStorage<any[]>('school_convivencia_pie_teams', [
    {
      id: 'pie_team_1',
      name: 'Equipo PIE Educación Básica',
      encargadoName: 'Viviana Cerda Muñoz',
      encargadoEmail: 'v.cerda.convivencia@establecimiento.cl',
      encargadoPhone: '+56 9 8472 1011',
      psicologoName: 'Ricardo Soto Pezo',
      psicologoEmail: 'r.soto.psicologo@establecimiento.cl',
      socialWorkerName: 'Magdalena Díaz Toro',
      socialWorkerEmail: 'm.diaz.social@establecimiento.cl',
      courses: ['1º Básico A', '2º Básico A', '3º Básico A', '4º Básico A', '5º Básico A', '6º Básico A', '7º Básico A', '8º Básico A'],
      jornadas: ['Mañana', 'Completa'],
      modalities: ['Básica', 'Pre-Básica'],
      isActive: true
    },
    {
      id: 'pie_team_2',
      name: 'Equipo PIE Educación Media',
      encargadoName: 'Viviana Cerda Muñoz',
      encargadoEmail: 'v.cerda.convivencia@establecimiento.cl',
      encargadoPhone: '+56 9 8472 1011',
      psicologoName: 'Claudia Godoy Pinto',
      psicologoEmail: 'c.godoy.psicologa@establecimiento.cl',
      socialWorkerName: 'Magdalena Díaz Toro',
      socialWorkerEmail: 'm.diaz.social@establecimiento.cl',
      courses: ['1º Medio A', '2º Medio A', '3º Medio A', '4º Medio A'],
      jornadas: ['Tarde', 'Completa'],
      modalities: ['Media'],
      isActive: true
    }
  ]);

  // UI Navigation states
  const [showAddForm, setShowAddForm] = useState(false);
  const [selectedIncident, setSelectedIncident] = useState<CoexistenceRecord | null>(null);

  // Search / Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [severityFilter, setSeverityFilter] = useState<'Todos' | 'Leve' | 'Grave' | 'Gravísima'>('Todos');
  const [statusFilter, setStatusFilter] = useState<'Todos' | 'Abierto' | 'En Mediación' | 'Cerrado'>('Todos');
  const [pieTeamFilter, setPieTeamFilter] = useState<string>('Todos');

  // Form States for creating a standard/advanced Incident
  const [selectedStudentId, setSelectedStudentId] = useState('');
  const [assignedPieTeamId, setAssignedPieTeamId] = useState<string>('');
  const [incidentType, setIncidentType] = useState<'Leve' | 'Grave' | 'Gravísima'>('Leve');
  const [description, setDescription] = useState('');
  const [measures, setMeasures] = useState('');
  const [reporter, setReporter] = useState('');
  const [interview, setInterview] = useState(false);

  // Advanced fields temp arrays for NEW incident creation
  const [protocolApplied, setProtocolApplied] = useState(protocolsConfig[0] || '');
  const [selectedRegulations, setSelectedRegulations] = useState<string[]>([]);
  const [deadlineDaysOverride, setDeadlineDaysOverride] = useState<number>(defaultDeadlineDays);
  
  // Multi-involved states
  const [involvedStudents, setInvolvedStudents] = useState<{ id: string; name: string; grade: string }[]>([]);
  const [involvedWorkers, setInvolvedWorkers] = useState<{ id: string; name: string; role: string }[]>([]);
  const [involvedGuardians, setInvolvedGuardians] = useState<{ name: string; phone?: string; relation?: string }[]>([]);
  const [involvedThirdParties, setInvolvedThirdParties] = useState<{ name: string; relationToSchool?: string }[]>([]);
  const [witnesses, setWitnesses] = useState<string[]>([]);

  // Input states for temp adders during creation
  const [tmpStudentId, setTmpStudentId] = useState('');
  const [tmpWorkerName, setTmpWorkerName] = useState('');
  const [tmpWorkerRole, setTmpWorkerRole] = useState('');
  const [tmpGuardianName, setTmpGuardianName] = useState('');
  const [tmpGuardianPhone, setTmpGuardianPhone] = useState('');
  const [tmpGuardianRelation, setTmpGuardianRelation] = useState('');
  const [tmpThirdPartyName, setTmpThirdPartyName] = useState('');
  const [tmpThirdPartyRelation, setTmpThirdPartyRelation] = useState('');
  const [tmpWitnessName, setTmpWitnessName] = useState('');

  // Workspace / Case detail active sub-tab
  const [caseActiveTab, setCaseActiveTab] = useState<'overview' | 'involved' | 'interviews' | 'evidence' | 'police' | 'resolution'>('overview');

  // States inside Case details modal (Interviews Logger form)
  const [newIntervieweeName, setNewIntervieweeName] = useState('');
  const [newIntervieweeRole, setNewIntervieweeRole] = useState<'Alumno' | 'Apoderado' | 'Trabajador' | 'Tercero'>('Alumno');
  const [newInterviewDate, setNewInterviewDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [newInterviewSummary, setNewInterviewSummary] = useState('');

  // States inside Case details modal (Evidence attachment form)
  const [newEvidenceName, setNewEvidenceName] = useState('');
  const [newEvidenceDesc, setNewEvidenceDesc] = useState('');
  const [newEvidenceFile, setNewEvidenceFile] = useState<{
    fileData: string;
    fileName: string;
    fileType: string;
    fileSize: string;
  } | null>(null);
  const [isDragOver, setIsDragOver] = useState(false);

  const processFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const dataUrl = e.target?.result as string;
      setNewEvidenceFile({
        fileData: dataUrl,
        fileName: file.name,
        fileType: file.type,
        fileSize: (file.size / 1024).toFixed(1) + ' KB'
      });
      // Auto-fill evidence name if empty
      if (!newEvidenceName) {
        setNewEvidenceName(file.name.split('.').slice(0, -1).join('.') || file.name);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = () => {
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleDownloadFile = (evi: any) => {
    let fileData = evi.fileData;
    let fileName = evi.fileName || `${evi.name}.txt`;
    
    if (!fileData) {
      const content = `RESOLUCIÓN / DOCUMENTO DE RESPALDO ESCOLAR
ID Evidencia: ${evi.id}
Nombre: ${evi.name}
Descripción / Ubicación: ${evi.description}
Fecha de Registro: ${evi.dateAdded}
Establecimiento: Liceo Técnico Nacional / Departamento de Convivencia Escolar Ley 20.536
--------------------------------------------------
Documento administrativo oficial de respaldo de Convivencia Escolar.`;
      fileData = 'data:text/plain;charset=utf-8,' + encodeURIComponent(content);
    }
    
    const link = document.createElement('a');
    link.href = fileData;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // States inside Case details modal (Police / Court tracking form)
  const [policeReported, setPoliceReported] = useState(false);
  const [policeCaseNumber, setPoliceCaseNumber] = useState('');
  const [policeDate, setPoliceDate] = useState('');
  const [policeInstitution, setPoliceInstitution] = useState<'Carabineros' | 'PDI'>('Carabineros');

  const [courtReported, setCourtReported] = useState(false);
  const [courtFileNumber, setCourtFileNumber] = useState('');
  const [courtName, setCourtName] = useState('');
  const [courtReferralDate, setCourtReferralDate] = useState('');

  // States inside Case details modal (Resolution)
  const [activeSanctions, setActiveSanctions] = useState<string[]>([]);
  const [activeDerivations, setActiveDerivations] = useState<string[]>([]);
  const [supportNarrative, setSupportNarrative] = useState('');
  const [resolutionSummary, setResolutionSummary] = useState('');

  // Security filters: If role is Estudiante or Apoderado, they can only view relevant cases
  const isStaff = !['Estudiante', 'Apoderado'].includes(activeRole || '');

  const filteredLogs = coexistenceLog.filter(log => {
    // 1. Basic text search
    const textDesc = log.description.toLowerCase();
    const textStudent = log.studentName.toLowerCase();
    const textReporter = log.reporterName.toLowerCase();
    const textId = log.id.toLowerCase();
    const term = searchTerm.toLowerCase();
    
    const matchesSearch = textDesc.includes(term) || textStudent.includes(term) || textReporter.includes(term) || textId.includes(term);
    
    // 2. Filters
    const matchesSeverity = severityFilter === 'Todos' || log.incidentType === severityFilter;
    const matchesStatus = statusFilter === 'Todos' || log.status === statusFilter;
    const matchesPieTeam = pieTeamFilter === 'Todos' || log.assignedPieTeamId === pieTeamFilter;
    
    // 3. Row level security constraints
    let matchesSecurity = true;
    if (activeRole === 'Estudiante') {
      // Find matches where student is primary or is co-involved
      const matchesPrimary = log.studentId === 'STD-001' || log.studentName === 'Estudiante Demo'; // simulation boundary
      const matchesInvolved = log.involvedStudents?.some(s => s.id === 'STD-001') || false;
      matchesSecurity = matchesPrimary || matchesInvolved;
    } else if (activeRole === 'Apoderado') {
      const matchesPrimary = log.studentId === 'STD-001' || log.studentName === 'Estudiante Demo';
      matchesSecurity = matchesPrimary;
    }

    return matchesSearch && matchesSeverity && matchesStatus && matchesSecurity && matchesPieTeam;
  });

  // Calculate standard expected resolution date
  const computeDeadlineDate = (startStr: string, days: number): string => {
    const basis = new Date(startStr);
    basis.setDate(basis.getDate() + days);
    return basis.toISOString().split('T')[0];
  };

  const handleCreateIncident = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStudentId || !description || !measures) return;

    const mainStudent = students.find(s => s.id === selectedStudentId);
    if (!mainStudent) return;

    const creationDate = new Date().toISOString().split('T')[0];
    const generatedDeadline = computeDeadlineDate(creationDate, deadlineDaysOverride);

    onAddIncident({
      studentId: mainStudent.id,
      studentName: mainStudent.name,
      grade: `${mainStudent.grade} ${mainStudent.group}`,
      incidentType,
      description,
      measuresTaken: measures,
      reporterName: reporter || 'Coordinador(a) de Convivencia Escolar',
      status: 'Abierto',
      interviewWithTutor: interview,
      // Advanced fields
      protocolApplied,
      regulationArticles: selectedRegulations,
      resolutionDeadline: generatedDeadline,
      involvedStudents,
      involvedWorkers,
      involvedGuardians,
      involvedThirdParties,
      witnesses,
       interviews: [],
       evidences: [],
       policeReport: { reported: false },
       courtReport: { reported: false },
       sanctionsApplied: [],
       derivations: [],
       supportNarrative: '',
       resolutionSummary: '',
       assignedPieTeamId: assignedPieTeamId || (() => {
         const studentObj = students.find(s => s.id === mainStudent.id);
         if (!studentObj) return '';
         const matched = pieTeamsConfig.find(team => team.courses && team.courses.includes(studentObj.grade));
         return matched ? matched.id : (pieTeamsConfig[0]?.id || '');
       })(),
       assignedPieTeamName: (() => {
         const targetId = assignedPieTeamId || (() => {
           const studentObj = students.find(s => s.id === mainStudent.id);
           if (!studentObj) return '';
           const matched = pieTeamsConfig.find(team => team.courses && team.courses.includes(studentObj.grade));
           return matched ? matched.id : (pieTeamsConfig[0]?.id || '');
         })();
         const matchedTeam = pieTeamsConfig.find(team => team.id === targetId);
         return matchedTeam ? matchedTeam.name : (pieTeamsConfig[0]?.name || 'Equipo PIE General');
       })()
     });
 
     // Reset Creation form
     setSelectedStudentId('');
     setAssignedPieTeamId('');
     setDescription('');
     setMeasures('');
     setReporter('');
     setInterview(false);
     setInvolvedStudents([]);
     setInvolvedWorkers([]);
     setInvolvedGuardians([]);
     setInvolvedThirdParties([]);
     setWitnesses([]);
     setSelectedRegulations([]);
     setShowAddForm(false);
  };

  // Select incident to open comprehensive Case file tracking (Workspace)
  const handleOpenCaseWorkspace = (incident: CoexistenceRecord) => {
    setSelectedIncident(incident);
    setCaseActiveTab('overview');
    
    // Seed edit states
    setPoliceReported(incident.policeReport?.reported || false);
    setPoliceCaseNumber(incident.policeReport?.caseNumber || '');
    setPoliceDate(incident.policeReport?.reportDate || '');
    setPoliceInstitution(incident.policeReport?.institution || 'Carabineros');

    setCourtReported(incident.courtReport?.reported || false);
    setCourtFileNumber(incident.courtReport?.fileNumber || '');
    setCourtName(incident.courtReport?.courtName || '');
    setCourtReferralDate(incident.courtReport?.referralDate || '');

    setActiveSanctions(incident.sanctionsApplied || []);
    setActiveDerivations(incident.derivations || []);
    setSupportNarrative(incident.supportNarrative || '');
    setResolutionSummary(incident.resolutionSummary || '');
    
    // Clear temp dialog additions
    setNewIntervieweeName('');
    setNewInterviewSummary('');
    setNewEvidenceName('');
    setNewEvidenceDesc('');
  };

  // Add interview statement to current selected incident
  const handleAddInterview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedIncident || !onUpdateIncident || !newIntervieweeName.trim() || !newInterviewSummary.trim()) return;

    const newInterviewItem = {
      id: `INT-${Date.now().toString().slice(-4)}`,
      intervieweeName: newIntervieweeName.trim(),
      role: newIntervieweeRole,
      date: newInterviewDate,
      summary: newInterviewSummary.trim()
    };

    const updatedIncident: CoexistenceRecord = {
      ...selectedIncident,
      interviews: [...(selectedIncident.interviews || []), newInterviewItem]
    };

    onUpdateIncident(updatedIncident);
    setSelectedIncident(updatedIncident);
    
    // Clear form
    setNewIntervieweeName('');
    setNewInterviewSummary('');
  };

  // Remove interview from current selected incident
  const handleRemoveInterview = (interviewId: string) => {
    if (!selectedIncident || !onUpdateIncident) return;

    const updatedIncident: CoexistenceRecord = {
      ...selectedIncident,
      interviews: (selectedIncident.interviews || []).filter(item => item.id !== interviewId)
    };

    onUpdateIncident(updatedIncident);
    setSelectedIncident(updatedIncident);
  };

  // Add evidence to current selected incident
  const handleAddEvidence = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedIncident || !onUpdateIncident || !newEvidenceName.trim() || !newEvidenceDesc.trim()) return;

    const newEvidenceItem = {
      id: `EVI-${Date.now().toString().slice(-4)}`,
      name: newEvidenceName.trim(),
      description: newEvidenceDesc.trim(),
      dateAdded: new Date().toISOString().split('T')[0],
      ...(newEvidenceFile ? {
        fileData: newEvidenceFile.fileData,
        fileName: newEvidenceFile.fileName,
        fileType: newEvidenceFile.fileType,
        fileSize: newEvidenceFile.fileSize
      } : {})
    };

    const updatedIncident: CoexistenceRecord = {
      ...selectedIncident,
      evidences: [...(selectedIncident.evidences || []), newEvidenceItem]
    };

    onUpdateIncident(updatedIncident);
    setSelectedIncident(updatedIncident);

    // Clear form
    setNewEvidenceName('');
    setNewEvidenceDesc('');
    setNewEvidenceFile(null);
  };

  // Remove evidence
  const handleRemoveEvidence = (evidenceId: string) => {
    if (!selectedIncident || !onUpdateIncident) return;

    const updatedIncident: CoexistenceRecord = {
      ...selectedIncident,
      evidences: (selectedIncident.evidences || []).filter(item => item.id !== evidenceId)
    };

    onUpdateIncident(updatedIncident);
    setSelectedIncident(updatedIncident);
  };

  // Save resolution settings
  const handleSaveResolutionInfo = (statusOverride?: 'Cerrado' | 'En Mediación' | 'Abierto') => {
    if (!selectedIncident || !onUpdateIncident) return;

    const isClosing = statusOverride === 'Cerrado';
    const updatedIncident: CoexistenceRecord = {
      ...selectedIncident,
      status: statusOverride || selectedIncident.status,
      policeReport: {
        reported: policeReported,
        caseNumber: policeReported ? policeCaseNumber : undefined,
        reportDate: policeReported ? policeDate : undefined,
        institution: policeReported ? policeInstitution : undefined
      },
      courtReport: {
        reported: courtReported,
        fileNumber: courtReported ? courtFileNumber : undefined,
        courtName: courtReported ? courtName : undefined,
        referralDate: courtReported ? courtReferralDate : undefined
      },
      sanctionsApplied: activeSanctions,
      derivations: activeDerivations,
      supportNarrative: supportNarrative.trim(),
      resolutionSummary: resolutionSummary.trim(),
      closingDate: isClosing ? new Date().toISOString().split('T')[0] : selectedIncident.closingDate
    };

    onUpdateIncident(updatedIncident);
    setSelectedIncident(updatedIncident);
    alert("¡Ficha de resolución y sustentos cargados con éxito en el expediente!");
  };

  // Determine current deadline indicator
  const getDeadlineStatus = (incident: CoexistenceRecord) => {
    if (incident.status === 'Cerrado') {
      return { text: `Resuelto y cerrado el ${incident.closingDate || 'tiempo récord'}`, color: 'text-emerald-700 bg-emerald-55 border-emerald-200' };
    }
    if (!incident.resolutionDeadline) {
      return { text: 'Sin plazo definido', color: 'text-slate-500 bg-slate-100 border-slate-200' };
    }

    const today = new Date();
    const limit = new Date(incident.resolutionDeadline);
    const diffTime = limit.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays < 0) {
      return { 
        text: `🔴 PLAZO EXPIRADO (Atraso de ${Math.abs(diffDays)} días hábiles)`, 
        color: 'text-rose-700 bg-rose-50 border-rose-200 animate-pulse font-bold' 
      };
    } else if (diffDays <= 3) {
      return { 
        text: `⚡ ALERTA DE PLAZO: ${diffDays} días restantes para resolución`, 
        color: 'text-orange-700 bg-orange-50 border-orange-200 font-bold' 
      };
    } else {
      return { 
        text: `⏳ Plazo reglamentario normal: ${diffDays} días para resolver`, 
        color: 'text-indigo-700 bg-indigo-50 border-indigo-150' 
      };
    }
  };

  return (
    <div className="space-y-6" id="convivencia-module">
      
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
          pLabel = `Convivencia Escolar Activa - Año Escolar Activo (${presentPeriodNum})`;
          pDesc = `Bajo control de la bitácora escolar de Convivencia Escolar del periodo lectivo oficial ${presentPeriodNum}. Las actas y resoluciones se registran conforme al RICE en curso.`;
          pToneClass = "bg-indigo-50 border-indigo-200 text-indigo-900";
          pIconStr = "🏛️";
        } else if (yrNum > presentPeriodNum) {
          pLabel = `Convivencia: Planificación Año Siguiente: ${selectedPeriod}`;
          pDesc = `Visualizando registros del módulo de Convivencia para el año escolar futuro ${selectedPeriod}. Las mediaciones o incidencias se respaldan de modo independiente.`;
          pToneClass = "bg-emerald-50 border-emerald-350 text-emerald-950 ring-2 ring-emerald-100";
          pIconStr = "🚀";
        } else {
          pLabel = `Archivo Histórico Convivencia: Registro del Año Anterior: ${selectedPeriod}`;
          pDesc = `Visualizando el expediente reglamentario de disciplina escolar del año escolar anterior ${selectedPeriod}. Toda incidencia, resolución o derivación de Carabineros/OPD se encuentra archivada.`;
          pToneClass = "bg-slate-50 border-slate-300 text-slate-900";
          pIconStr = "📂";
        }

        return (
          <div className="p-4 rounded-2xl border flex gap-3.5 items-start text-xs leading-normal animate-fade-in bg-white" style={{ borderColor: yrNum === presentPeriodNum ? '#c7d2fe' : yrNum > presentPeriodNum ? '#86efac' : '#cbd5e1' }}>
            <span className="text-xl shrink-0 select-none">{pIconStr}</span>
            <div className="space-y-0.5 text-left text-slate-800">
              <strong className="text-sm font-black block" style={{ color: yrNum === presentPeriodNum ? '#3730a3' : yrNum > presentPeriodNum ? '#064e3b' : '#334155' }}>{pLabel}</strong>
              <p className="text-[11.5px] opacity-90">{pDesc}</p>
            </div>
          </div>
        );
      })()}

      {/* HEADER BAR */}
      <div className="bg-slate-100 border border-violet-200 border-l-4 border-l-violet-600 rounded-2xl p-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 shadow-xs">
        <div>
          <div className="flex items-center space-x-2 text-indigo-650 font-bold text-xs uppercase tracking-wider mb-1 select-none">
            <Shield className="w-4.5 h-4.5 text-indigo-600" />
            <span>Tribunal Interno & Convivencia Escolar</span>
          </div>
          <h2 className="text-xl font-extrabold text-slate-900 tracking-tight flex flex-wrap items-center gap-2 leading-none">
            Módulo de Convivencia Escolar - Ley 20.536
            <span className="text-[10px] font-bold text-indigo-700 bg-indigo-50 border border-indigo-150 px-2 py-0.5 rounded-full select-none whitespace-nowrap">
              📖 RICE Activo: {activeVersionName}
            </span>
          </h2>
          <p className="text-xs text-slate-600 mt-1">
            Gestión completa de incidentes, actas de mediación, sustentos de la Circular Nº 30, plazos legales, careos de involucrados, testigos, denuncias policiales y resoluciones oficiales de cierre.
          </p>
        </div>
        {isStaff && (
          <button
            onClick={() => {
              setShowAddForm(!showAddForm);
              setSelectedIncident(null);
            }}
            className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold px-4 py-2.5 rounded-xl flex items-center transition-all cursor-pointer shadow-xs select-none"
          >
            <Plus className="w-4 h-4 mr-1.5 shrink-0" /> Registrar Incidencia RICE
          </button>
        )}
      </div>

      <div className="w-full">
        
        <div className="space-y-4">
          
          {/* ADVANCED REGISTER FORM */}
          {showAddForm && isStaff && (
            <form onSubmit={handleCreateIncident} className="bg-white p-6 border border-slate-200 rounded-2xl shadow-sm space-y-5 text-xs text-left animate-fade-in">
              <div className="flex items-center justify-between border-b pb-3">
                <div className="flex items-center gap-2">
                  <Plus className="w-5 h-5 text-indigo-650" />
                  <div>
                    <h3 className="font-extrabold text-slate-800 text-sm">Nuevo Registro de Incidencia de Convivencia</h3>
                    <p className="text-[10.5px] text-slate-400">Complete conforme a la bitácora RICE legal de resguardo.</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  className="text-slate-400 hover:text-slate-650 p-1"
                >
                  <X className="w-4.5 h-4.5" />
                </button>
              </div>

              {/* 1. Primary Student & Severity */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-slate-600 mb-1 font-bold">Estudiante Principal Sancionado / Involucrado *</label>
                  <select
                    required
                    value={selectedStudentId}
                    onChange={e => {
                      const studentId = e.target.value;
                      setSelectedStudentId(studentId);
                      setReporter("Inspectoria de Convivencia");
                      if (studentId) {
                        const studentObj = students.find(s => s.id === studentId);
                        if (studentObj) {
                          const matched = pieTeamsConfig.find(team => team.courses && team.courses.includes(studentObj.grade));
                          if (matched) {
                            setAssignedPieTeamId(matched.id);
                          } else if (pieTeamsConfig[0]) {
                            setAssignedPieTeamId(pieTeamsConfig[0].id);
                          }
                        }
                      }
                    }}
                    className="w-full bg-white border border-slate-200 p-2.5 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500 font-semibold"
                  >
                    <option value="">-- Seleccionar Estudiante --</option>
                    {students.map(std => (
                      <option key={std.id} value={std.id}>
                        {std.name} ({std.grade} {std.group})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-slate-600 mb-1 font-bold">Gravedad del Evento *</label>
                  <select
                    value={incidentType}
                    onChange={e => setIncidentType(e.target.value as any)}
                    className="w-full bg-white border border-slate-200 p-2.5 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500 font-bold"
                  >
                    <option value="Leve">🟢 Leve (Faltas menores o de aula)</option>
                    <option value="Grave">🟡 Grave (Riñas, faltas de respeto, ciberacoso leve)</option>
                    <option value="Gravísima">🔴 Gravísima (Violencia extrema, porte de armas, drogas)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-600 mb-1 font-bold">Protocolo RICE Aplicado *</label>
                  <select
                    value={protocolApplied}
                    onChange={e => setProtocolApplied(e.target.value)}
                    className="w-full bg-white border border-slate-200 p-2.5 rounded-lg focus:outline-none font-semibold"
                  >
                    {protocolsConfig.map((p, i) => (
                      <option key={i} value={p}>{p}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* PIE Team Segment assignment Section */}
              <div className="p-4 bg-indigo-50/20 border border-slate-200 rounded-xl space-y-3">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
                  <div>
                    <span className="font-extrabold text-[#991b1b] text-[11px] uppercase tracking-wide block">
                      👥 Equipo / Módulo PIE de Convivencia Asignado al Caso
                    </span>
                    <p className="text-[10px] text-slate-500 mt-0.5 font-medium">
                      Este incidente se procesará bajo el acompañamiento específico del equipo correspondiente al curso o asignación manual.
                    </p>
                  </div>
                  <select
                    value={assignedPieTeamId}
                    onChange={e => setAssignedPieTeamId(e.target.value)}
                    className="bg-white border border-slate-350 rounded-lg p-1.5 text-[11px] font-bold text-slate-800 outline-none"
                  >
                    <option value="">-- Cambiar / Asignar Equipo --</option>
                    {pieTeamsConfig.map(team => (
                      <option key={team.id} value={team.id}>🛡️ {team.name}</option>
                    ))}
                  </select>
                </div>

                {/* Display selected team members info */}
                {(() => {
                  const currTeam = pieTeamsConfig.find(t => t.id === assignedPieTeamId);
                  if (!currTeam) return (
                    <div className="text-[10.5px] text-slate-400 italic">
                      Seleccione un estudiante arriba para auto-asignar el equipo PIE de su sección o asigne uno manualmente.
                    </div>
                  );
                  return (
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-white p-2.5 rounded-lg border border-slate-200 text-[10.5px] font-bold">
                      <div className="space-y-0.5">
                        <span className="text-slate-400 font-bold block text-[10px]">Coordinador(a) PIE:</span>
                        <span className="text-slate-800">{currTeam.encargadoName || 'No especificado'}</span>
                        <span className="text-[9.5px] text-slate-500 block font-normal">{currTeam.encargadoEmail || ''}</span>
                      </div>
                      <div className="space-y-0.5 border-t sm:border-t-0 sm:border-l sm:pl-3 pt-1 sm:pt-0">
                        <span className="text-slate-400 font-bold block text-[10px]">Psicólogo(a) del Equipo:</span>
                        <span className="text-slate-800">{currTeam.psicologoName || 'No especificado'}</span>
                        <span className="text-[9.5px] text-slate-500 block font-normal">{currTeam.psicologoEmail || ''}</span>
                      </div>
                      <div className="space-y-0.5 border-t sm:border-t-0 sm:border-l sm:pl-3 pt-1 sm:pt-0">
                        <span className="text-slate-400 font-bold block text-[10px]">Asistente Social / Apoyo:</span>
                        <span className="text-slate-800">{currTeam.socialWorkerName || 'No especificado'}</span>
                        <span className="text-[9.5px] text-slate-500 block font-normal">{currTeam.socialWorkerEmail || ''}</span>
                      </div>
                    </div>
                  );
                })()}
              </div>

              {/* Plazos y Artículos RICE */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-indigo-50/20 p-4 rounded-xl border border-indigo-100/50">
                <div>
                  <label className="block text-indigo-950 mb-1 font-bold">Artículos Reglamentarios RICE Aplicables (Sustento)</label>
                  <div className="space-y-1.5 max-h-24 overflow-y-auto bg-white p-2 border rounded-lg">
                    {regulationsConfig.map((reg, i) => {
                      const isSelected = selectedRegulations.includes(reg);
                      return (
                        <label key={i} className="flex items-center space-x-2 p-1 hover:bg-slate-50 rounded cursor-pointer">
                          <input
                            type="checkbox"
                            checked={isSelected}
                            onChange={() => {
                              if (isSelected) {
                                setSelectedRegulations(selectedRegulations.filter(r => r !== reg));
                              } else {
                                setSelectedRegulations([...selectedRegulations, reg]);
                              }
                            }}
                            className="accent-indigo-600 rounded"
                          />
                          <span className="text-[10px] text-slate-700 leading-tight font-medium">{reg}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="block text-indigo-950 mb-1 font-bold">Plazo Máximo Resolutivo (Días Estimados)</label>
                  <input
                    type="number"
                    min={1}
                    max={60}
                    value={deadlineDaysOverride}
                    onChange={e => setDeadlineDaysOverride(Number(e.target.value))}
                    className="w-full bg-white border border-slate-200 p-2 rounded-lg font-bold mb-1"
                  />
                  <span className="text-[9.5px] text-slate-400 leading-normal block">
                    Calculación autogenerada: El plazo de cierre finalizará alrededor de: <strong className="text-slate-600">{computeDeadlineDate(new Date().toISOString().split('T')[0], deadlineDaysOverride)}</strong>
                  </span>
                </div>
              </div>

              {/* 2. Co-involucrados (Estudiantes, Trabajadores, Apoderados, Terceros) */}
              <div className="space-y-3 bg-slate-50 p-4 rounded-xl border border-slate-200/50">
                <h4 className="font-extrabold text-slate-800 text-xs flex items-center gap-1">
                  <Users className="w-4.5 h-4.5 text-slate-500" />
                  Participantes Co-Involucrados, Testigos y Testimonios
                </h4>
                <p className="text-[10px] text-slate-400">Registre otras personas participantes de forma presencial o indirecta en la incidencia.</p>

                <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 pt-1">
                  {/* Co-Involved Students */}
                  <div className="bg-white p-2.5 rounded-lg border border-slate-150 space-y-2">
                    <span className="font-bold text-[10.5px] block border-b pb-1 text-indigo-900">Alumnos Co-involucrados</span>
                    <div className="space-y-1 max-h-24 overflow-y-auto">
                      {involvedStudents.length === 0 ? (
                        <span className="text-[10px] text-slate-400 block italic">Ninguno</span>
                      ) : (
                        involvedStudents.map((s, idx) => (
                          <div key={idx} className="flex justify-between items-center bg-slate-50 px-1.5 py-0.5 rounded text-[9.5px]">
                            <span className="truncate max-w-[100px]" title={s.name}>{s.name}</span>
                            <button type="button" onClick={() => setInvolvedStudents(involvedStudents.filter((_, i) => i !== idx))} className="text-rose-500 hover:text-rose-700">×</button>
                          </div>
                        ))
                      )}
                    </div>
                    <div className="flex gap-1">
                      <select
                        value={tmpStudentId}
                        onChange={e => setTmpStudentId(e.target.value)}
                        className="flex-1 bg-slate-50 border p-1 rounded text-[10px] focus:outline-none"
                      >
                        <option value="">+ Añadir</option>
                        {students.filter(s => s.id !== selectedStudentId).map(s => (
                          <option key={s.id} value={s.id}>{s.name}</option>
                        ))}
                      </select>
                      <button
                        type="button"
                        onClick={() => {
                          if (!tmpStudentId) return;
                          const st = students.find(s => s.id === tmpStudentId);
                          if (st && !involvedStudents.some(item => item.id === st.id)) {
                            setInvolvedStudents([...involvedStudents, { id: st.id, name: st.name, grade: `${st.grade} ${st.group}` }]);
                          }
                          setTmpStudentId('');
                        }}
                        className="bg-slate-205 border hover:bg-slate-300 p-1 rounded font-bold"
                      >
                        +
                      </button>
                    </div>
                  </div>

                  {/* Involved Workers */}
                  <div className="bg-white p-2.5 rounded-lg border border-slate-150 space-y-2">
                    <span className="font-bold text-[10.5px] block border-b pb-1 text-slate-700">Docentes/Personal</span>
                    <div className="space-y-1 max-h-24 overflow-y-auto">
                      {involvedWorkers.length === 0 ? (
                        <span className="text-[10px] text-slate-400 block italic">Ninguno</span>
                      ) : (
                        involvedWorkers.map((w, idx) => (
                          <div key={idx} className="flex justify-between items-center bg-slate-50 px-1.5 py-0.5 rounded text-[9.5px]">
                            <span className="truncate max-w-[100px]">{w.name} ({w.role})</span>
                            <button type="button" onClick={() => setInvolvedWorkers(involvedWorkers.filter((_, i) => i !== idx))} className="text-rose-500 hover:text-rose-700">×</button>
                          </div>
                        ))
                      )}
                    </div>
                    <div className="space-y-1">
                      <input
                        type="text"
                        placeholder="Nombre"
                        value={tmpWorkerName}
                        onChange={e => setTmpWorkerName(e.target.value)}
                        className="w-full bg-slate-50 border p-1 rounded text-[10px]"
                      />
                      <div className="flex gap-1">
                        <input
                          type="text"
                          placeholder="Cargo"
                          value={tmpWorkerRole}
                          onChange={e => setTmpWorkerRole(e.target.value)}
                          className="flex-1 bg-slate-50 border p-1 rounded text-[10px]"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            if (!tmpWorkerName.trim()) return;
                            setInvolvedWorkers([...involvedWorkers, { id: `WRK-${Date.now().toString().slice(-3)}`, name: tmpWorkerName.trim(), role: tmpWorkerRole.trim() || 'Funcionario' }]);
                            setTmpWorkerName('');
                            setTmpWorkerRole('');
                          }}
                          className="bg-slate-205 border hover:bg-slate-300 p-1 px-2.5 rounded font-bold"
                        >
                          +
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Involved Guardians */}
                  <div className="bg-white p-2.5 rounded-lg border border-slate-150 space-y-2">
                    <span className="font-bold text-[10.5px] block border-b pb-1 text-indigo-900">Padres / Apoderados</span>
                    <div className="space-y-1 max-h-24 overflow-y-auto">
                      {involvedGuardians.length === 0 ? (
                        <span className="text-[10px] text-slate-400 block italic">Ninguno</span>
                      ) : (
                        involvedGuardians.map((g, idx) => (
                          <div key={idx} className="flex justify-between items-center bg-slate-50 px-1.5 py-0.5 rounded text-[9.5px]">
                            <span className="truncate max-w-[100px]">{g.name}</span>
                            <button type="button" onClick={() => setInvolvedGuardians(involvedGuardians.filter((_, i) => i !== idx))} className="text-rose-500 hover:text-rose-700">×</button>
                          </div>
                        ))
                      )}
                    </div>
                    <div className="space-y-1">
                      <input
                        type="text"
                        placeholder="Nombre Apoderado"
                        value={tmpGuardianName}
                        onChange={e => setTmpGuardianName(e.target.value)}
                        className="w-full bg-slate-50 border p-1 rounded text-[10px]"
                      />
                      <div className="flex gap-1">
                        <input
                          type="text"
                          placeholder="Celular"
                          value={tmpGuardianPhone}
                          onChange={e => setTmpGuardianPhone(e.target.value)}
                          className="flex-1 bg-slate-50 border p-1 rounded text-[10px]"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            if (!tmpGuardianName.trim()) return;
                            setInvolvedGuardians([...involvedGuardians, { name: tmpGuardianName.trim(), phone: tmpGuardianPhone.trim() || undefined, relation: 'Apoderado' }]);
                            setTmpGuardianName('');
                            setTmpGuardianPhone('');
                          }}
                          className="bg-slate-205 border hover:bg-slate-300 p-1 px-2.5 rounded font-bold"
                        >
                          +
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Witnesses & Third Parties */}
                  <div className="bg-white p-2.5 rounded-lg border border-slate-150 space-y-2">
                    <span className="font-bold text-[10.5px] block border-b pb-1 text-slate-700">Testigos Oficiales</span>
                    <div className="space-y-1 max-h-24 overflow-y-auto">
                      {witnesses.length === 0 ? (
                        <span className="text-[10px] text-slate-400 block italic">Ninguno</span>
                      ) : (
                        witnesses.map((w, idx) => (
                          <div key={idx} className="flex justify-between items-center bg-slate-50 px-1.5 py-0.5 rounded text-[9.5px]">
                            <span className="truncate max-w-[100px]">{w}</span>
                            <button type="button" onClick={() => setWitnesses(witnesses.filter((_, i) => i !== idx))} className="text-rose-500 hover:text-rose-700">×</button>
                          </div>
                        ))
                      )}
                    </div>
                    <div className="flex gap-1">
                      <input
                        type="text"
                        placeholder="Nombre completo"
                        value={tmpWitnessName}
                        onChange={e => setTmpWitnessName(e.target.value)}
                        className="flex-1 bg-slate-50 border p-1 rounded text-[10px]"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          if (!tmpWitnessName.trim()) return;
                          setWitnesses([...witnesses, tmpWitnessName.trim()]);
                          setTmpWitnessName('');
                        }}
                        className="bg-slate-205 border hover:bg-slate-300 p-1 px-2.5 rounded font-bold animate-pulse text-[10px]"
                      >
                        +
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* 3. Narratives */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-700 mb-1 font-bold">Hechos Constatados (Narración Objetiva del Incidente) *</label>
                  <textarea
                    required
                    rows={4}
                    placeholder="Escriba objetivamente lo ocurrido. Indique lugares, horas del suceso, relatos breves preliminares y cualquier antecedente fáctico de resguardo..."
                    value={description}
                    onChange={e => setDescription(e.target.value)}
                    className="w-full bg-white border border-slate-200 p-2.5 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500 leading-relaxed font-sans"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 mb-1 font-bold">Medidas de Contención Inmediatas o Remediales de Aula *</label>
                  <textarea
                    required
                    rows={4}
                    placeholder="Mencione el primer auxilio conductual aplicado (p.ej., reubicación del estudiante en orientación, talleres restaurativos en aula, etc.). No use lenguaje formal de sanción penal..."
                    value={measures}
                    onChange={e => setMeasures(e.target.value)}
                    className="w-full bg-white border border-slate-200 p-2.5 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500 leading-relaxed font-sans"
                  />
                </div>
              </div>

              {/* Funcionario civil y check de cita */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
                <div>
                  <label className="block text-slate-600 mb-1 font-semibold">Funcionario que Constata / Redacta Ficha *</label>
                  <input
                    type="text"
                    required
                    placeholder="Ej: Inspector General Amanda Céspedes"
                    value={reporter}
                    onChange={e => setReporter(e.target.value)}
                    className="w-full bg-white border border-slate-200 p-2.5 rounded-lg font-semibold"
                  />
                </div>

                <div className="flex items-center space-x-2 pt-4">
                  <input
                    type="checkbox"
                    id="interview"
                    checked={interview}
                    onChange={e => setInterview(e.target.checked)}
                    className="accent-indigo-600 w-4 h-4 cursor-pointer"
                  />
                  <label htmlFor="interview" className="text-slate-700 font-bold cursor-pointer select-none">
                    Exige entrevista y acuerdo firmado por el Apoderado / Tutor
                  </label>
                </div>
              </div>

              {/* Botonera */}
              <div className="flex justify-end space-x-2 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl cursor-pointer shadow-xs transition-all"
                >
                  Confirmar e Ingresar Expediente
                </button>
              </div>
            </form>
          )}

          {/* LIST FILTERS & STATS SUMMARY */}
          <div className="bg-white p-4 border border-slate-200 rounded-xl flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="relative flex-1 w-full">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3.5" />
              <input
                type="text"
                placeholder="Buscar incidentes por código, alumno, hecho o redacción..."
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
              {/* Severity SELECT */}
              <select
                value={severityFilter}
                onChange={e => setSeverityFilter(e.target.value as any)}
                className="bg-slate-50 border border-slate-200 rounded-xl p-2 text-xs font-bold text-slate-700 font-sans"
              >
                <option value="Todos">⚠️ Todos Niveles</option>
                <option value="Leve">🟢 Leves</option>
                <option value="Grave">🟡 Graves</option>
                <option value="Gravísima">🔴 Gravísimas</option>
              </select>

              {/* Status SELECT */}
              <select
                value={statusFilter}
                onChange={e => setStatusFilter(e.target.value as any)}
                className="bg-slate-50 border border-slate-200 rounded-xl p-2 text-xs font-bold text-slate-700 font-sans"
              >
                <option value="Todos">📂 Todos Estados</option>
                <option value="Abierto">🔴 Abiertos</option>
                <option value="En Mediación">🟡 En Mediación</option>
                <option value="Cerrado">🟢 Cerrados</option>
              </select>

              {/* PIE Team SELECT */}
              <select
                value={pieTeamFilter}
                onChange={e => setPieTeamFilter(e.target.value)}
                className="bg-indigo-50 border border-indigo-200 rounded-xl p-2 text-xs font-bold text-indigo-900 font-sans cursor-pointer"
              >
                <option value="Todos font-bold">👥 Todos los Equipos PIE</option>
                {pieTeamsConfig.map(team => (
                  <option key={team.id} value={team.id}>🛡️ {team.name}</option>
                ))}
              </select>
            </div>
          </div>

          {/* CASES LIST TIMELINE */}
          <div className="space-y-4">
            {filteredLogs.length === 0 ? (
              <div className="bg-white p-12 rounded-2xl border text-center text-slate-400 space-y-2">
                <Shield className="w-10 h-10 mx-auto text-slate-300" />
                <h4 className="font-bold text-slate-700 text-sm">Sin expedientes activos</h4>
                <p className="max-w-md mx-auto text-[11px]">
                  No se registran eventos conductuales o de convivencia bajo sus credenciales o de acuerdo a su perfil de acceso. ¡Muy buen clima de convivencia escolar!
                </p>
              </div>
            ) : (
              filteredLogs.map((log) => {
                const deadlineInfo = getDeadlineStatus(log);
                return (
                  <div key={log.id} className="bg-white border hover:border-slate-300 rounded-2xl p-5 shadow-xs transition-all space-y-4 text-left">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded font-black border uppercase">
                            {log.id}
                          </span>
                          <h4 className="font-extrabold text-slate-900 text-sm">
                            {log.studentName}
                          </h4>
                        </div>
                        <p className="text-[11px] text-slate-500 font-medium mt-1 flex flex-wrap items-center gap-1.5">
                          Ref: {log.grade} • Registrado el <span className="font-mono">{log.date}</span>
                          {log.assignedPieTeamName && (
                            <>
                              <span className="text-slate-300">•</span>
                              <span className="text-indigo-650 bg-indigo-50 border border-indigo-150 px-1.5 py-0.2 rounded text-[9.5px] font-extrabold uppercase">
                                🛡️ {log.assignedPieTeamName}
                              </span>
                            </>
                          )}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5 font-sans">
                        <span className={`px-2.5 py-0.5 rounded-full text-[9.5px] font-extrabold uppercase border ${
                          log.incidentType === 'Gravísima' 
                            ? 'bg-rose-50 text-rose-850 border-rose-200' 
                            : log.incidentType === 'Grave' 
                            ? 'bg-amber-50 text-amber-855 border-amber-200' 
                            : 'bg-emerald-50 text-emerald-855 border-emerald-250'
                        }`}>
                          {log.incidentType === 'Gravísima' ? '⚠️ Gravísima' : log.incidentType}
                        </span>

                        <span className={`px-2.5 py-0.5 rounded-full text-[9.5px] font-extrabold border ${
                          log.status === 'Cerrado' 
                            ? 'bg-slate-100 text-slate-700 border-slate-205'
                            : log.status === 'En Mediación'
                            ? 'bg-yellow-50 text-yellow-800 border-yellow-200'
                            : 'bg-rose-105 text-rose-800 border-rose-205'
                        }`}>
                          {log.status}
                        </span>
                      </div>
                    </div>

                    {/* Deadline Badge */}
                    <div className={`px-3 py-1.5 border rounded-lg text-[10.5px] font-medium leading-relaxed ${deadlineInfo.color}`}>
                      {deadlineInfo.text}
                    </div>

                    {/* Brief narrative */}
                    <div className="bg-slate-50 rounded-xl p-3.5 text-xs space-y-2 border">
                      <div className="leading-relaxed">
                        <span className="font-bold text-slate-600 block mb-0.5 uppercase tracking-wider text-[9.5px]">Hechos constatados primarios:</span>
                        <p className="text-slate-800 font-sans whitespace-pre-wrap line-clamp-2">{log.description}</p>
                      </div>
                      
                      {log.protocolApplied && (
                        <div className="text-[10px] text-slate-505 font-medium border-t pt-2 flex items-center gap-1">
                          <strong>Protocolo RICE Aplicado:</strong> {log.protocolApplied}
                        </div>
                      )}
                    </div>

                    {/* Footer Actions */}
                    <div className="flex items-center justify-between text-[11px] text-slate-500 pt-3 border-t border-slate-100 flex-wrap gap-2">
                      <div>
                        <span className="font-semibold text-slate-700">Responsable de Instrucción:</span> {log.reporterName}
                        {log.interviewWithTutor && (
                          <span className="ml-2 font-bold text-rose-600 bg-rose-50 border border-rose-100 px-1.5 py-0.5 rounded text-[9.5px]">
                            Cita Tutor Exigida
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-2">
                        {/* 2. Interactive Case workspace detail toggler */}
                        <button
                          onClick={() => handleOpenCaseWorkspace(log)}
                          className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-3 py-1.5 rounded-lg text-[10.5px] flex items-center gap-0.5 cursor-pointer shadow-xs"
                        >
                          {isStaff ? "Ver Expediente Completo" : "Ver Estado del Caso"}
                          <ChevronRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* COMPREHENSIVE CASE WORKSPACE ACCORDION / DIALOG WORKSPACE (MODAL) */}
      {selectedIncident && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 text-xs overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] flex flex-col shadow-2xl border overflow-hidden animate-scale-in">
            
            {/* Modal Heading Header */}
            <div className="bg-slate-900 text-white p-5 flex justify-between items-center shrink-0">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-[10px] bg-white/10 text-white/90 border border-white/20 px-2 py-0.5 rounded font-black">
                    EXPEDIENTE {selectedIncident.id}
                  </span>
                  <h3 className="font-bold text-sm">
                    Historial de Convivencia y Ajuste RICE - {selectedIncident.studentName}
                  </h3>
                </div>
                <p className="text-[10.5px] text-slate-400 mt-1">
                  Abogado Escolar / Registro de debida diligencia de orientación de acuerdo a protocolos ministeriales.
                </p>
              </div>
              <button 
                onClick={() => setSelectedIncident(null)} 
                className="text-slate-400 hover:text-white p-1 rounded-full hover:bg-white/15 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Sub-tab Navigation inside Workspace */}
            <div className="bg-slate-100 border-b flex overflow-x-auto select-none shrink-0">
              <button
                onClick={() => setCaseActiveTab('overview')}
                className={`px-4 py-3 font-extrabold transition-all border-b-2 flex-grow sm:flex-grow-0 whitespace-nowrap ${caseActiveTab === 'overview' ? 'border-indigo-600 text-indigo-700 bg-white' : 'border-transparent text-slate-600 hover:bg-slate-200/50'}`}
              >
                📂 Resumen & Plazos
              </button>
              <button
                onClick={() => setCaseActiveTab('involved')}
                className={`px-4 py-3 font-extrabold transition-all border-b-2 flex-grow sm:flex-grow-0 whitespace-nowrap ${caseActiveTab === 'involved' ? 'border-indigo-600 text-indigo-700 bg-white' : 'border-transparent text-slate-600 hover:bg-slate-200/50'}`}
              >
                👥 Involucrados & Testigos
              </button>
              <button
                onClick={() => setCaseActiveTab('interviews')}
                className={`px-4 py-3 font-extrabold transition-all border-b-2 flex-grow sm:flex-grow-0 whitespace-nowrap ${caseActiveTab === 'interviews' ? 'border-indigo-600 text-indigo-700 bg-white' : 'border-transparent text-slate-600 hover:bg-slate-200/50'}`}
              >
                🎙️ Historial Entrevistas
              </button>
              <button
                onClick={() => setCaseActiveTab('evidence')}
                className={`px-4 py-3 font-extrabold transition-all border-b-2 flex-grow sm:flex-grow-0 whitespace-nowrap ${caseActiveTab === 'evidence' ? 'border-indigo-600 text-indigo-700 bg-white' : 'border-transparent text-slate-600 hover:bg-slate-200/50'}`}
              >
                📎 Carpeta Evidencias
              </button>
              <button
                onClick={() => setCaseActiveTab('police')}
                className={`px-4 py-3 font-extrabold transition-all border-b-2 flex-grow sm:flex-grow-0 whitespace-nowrap ${caseActiveTab === 'police' ? 'border-indigo-600 text-indigo-700 bg-white' : 'border-transparent text-slate-600 hover:bg-slate-200/50'}`}
              >
                👮 Policía %20& Tribunales
              </button>
              <button
                onClick={() => setCaseActiveTab('resolution')}
                className={`px-4 py-3 font-extrabold transition-all border-b-2 flex-grow sm:flex-grow-0 whitespace-nowrap ${caseActiveTab === 'resolution' ? 'border-indigo-600 text-indigo-700 bg-white' : 'border-transparent text-slate-600 hover:bg-slate-200/50'}`}
              >
                ⚖️ Resolución & Sanciones
              </button>
            </div>

            {/* Scrollable Content Workspace */}
            <div className="p-6 overflow-y-auto flex-1 space-y-6 text-slate-800 text-left">
              
              {/* TAB 1: OVERVIEW & BASIC METADATA */}
              {caseActiveTab === 'overview' && (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="bg-slate-50 border p-3 rounded-lg">
                      <span className="font-bold text-slate-500 text-[10px] block uppercase">Estudiante Principal</span>
                      <p className="font-bold text-slate-900 mt-0.5 text-xs">{selectedIncident.studentName}</p>
                    </div>
                    <div className="bg-slate-50 border p-3 rounded-lg">
                      <span className="font-bold text-slate-500 text-[10px] block uppercase">Grado y Grupo</span>
                      <p className="font-semibold text-slate-900 mt-0.5 text-xs">{selectedIncident.grade}</p>
                    </div>
                    <div className="bg-slate-50 border p-3 rounded-lg">
                      <span className="font-bold text-slate-500 text-[10px] block uppercase">Fecha Ingreso</span>
                      <p className="font-mono text-slate-900 mt-0.5 text-xs">{selectedIncident.date}</p>
                    </div>
                  </div>

                  <div className="bg-indigo-50/30 border border-indigo-150 p-4 rounded-xl space-y-2">
                    <div className="flex items-center gap-1.5 font-bold text-indigo-900 text-xs">
                      <Clock className="w-4.5 h-4.5 text-indigo-600" />
                      <span>Plazo Legal y Estado del Protocolo</span>
                    </div>
                    <div className="text-[11.5px] leading-relaxed text-slate-700 space-y-1">
                      <p><strong>Protocolo Activado:</strong> {selectedIncident.protocolApplied || 'Faltó registrar'}</p>
                      <p><strong>Fecha Límite Plan de Cierre:</strong> <strong className="text-slate-900">{selectedIncident.resolutionDeadline || 'Sin definir de origen'}</strong></p>
                      <p className="flex items-center gap-1.5 mt-2">
                        <strong>Estatus Actual:</strong>
                        <span className="px-2.5 py-0.5 bg-slate-900 text-white font-bold rounded-full text-[10px]">
                          {selectedIncident.status}
                        </span>
                      </p>
                      
                      {/* Detailed countdown readout */}
                      <div className="mt-2 text-xs">
                        {getDeadlineStatus(selectedIncident).text}
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <span className="font-extrabold text-slate-700 text-xs flex items-center gap-1">
                      <FileCheck className="w-4.5 h-4.5 text-slate-500" />
                      Hechos descritos por el denunciante y medidas de aula:
                    </span>
                    <div className="border p-4 rounded-xl bg-orange-50/5 leading-relaxed space-y-4">
                      <div>
                        <strong className="text-slate-600 uppercase text-[9px] block">Detalle de Hechos:</strong>
                        <p className="font-sans whitespace-pre-wrap mt-1 pr-3">{selectedIncident.description}</p>
                      </div>
                      <div className="border-t pt-3">
                        <strong className="text-slate-600 uppercase text-[9px] block">Medidas Correctivas y de Aula Iniciales:</strong>
                        <p className="font-sans italic whitespace-pre-wrap mt-1 pr-3">{selectedIncident.measuresTaken}</p>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 2: INVOLVED PARTIES & WITNESSES */}
              {caseActiveTab === 'involved' && (
                <div className="space-y-4">
                  <h4 className="font-extrabold text-slate-800 text-xs uppercase tracking-wider mb-2">Ficha de Involucrados Secundarios en el Expediente</h4>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* Students involved */}
                    <div className="bg-slate-55 p-3 rounded-lg border">
                      <span className="font-extrabold text-slate-750 block text-[10.5px] border-b pb-1 mb-2">Estudiantes Co-involucrados</span>
                      {(!selectedIncident.involvedStudents || selectedIncident.involvedStudents.length === 0) ? (
                        <p className="text-slate-400 italic">No se agregaron co-involucrados en registro inicial.</p>
                      ) : (
                        <div className="space-y-2">
                          {selectedIncident.involvedStudents.map((s, idx) => (
                            <div key={idx} className="bg-white p-2 rounded border flex items-center gap-2">
                              <span className="w-2 h-2 rounded-full bg-indigo-505" />
                              <span className="font-bold text-slate-850">{s.name}</span>
                              <span className="text-slate-400">({s.grade})</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Workers involved */}
                    <div className="bg-slate-55 p-3 rounded-lg border">
                      <span className="font-extrabold text-slate-750 block text-[10.5px] border-b pb-1 mb-2">Funcionarios / Docentes implicados</span>
                      {(!selectedIncident.involvedWorkers || selectedIncident.involvedWorkers.length === 0) ? (
                        <p className="text-slate-400 italic">Sin trabajadores registrados en el proceso.</p>
                      ) : (
                        <div className="space-y-2">
                          {selectedIncident.involvedWorkers.map((w, idx) => (
                            <div key={idx} className="bg-white p-2 rounded border flex items-center justify-between">
                              <div className="flex items-center gap-2">
                                <Briefcase className="w-3.5 h-3.5 text-slate-500" />
                                <span className="font-bold text-slate-850">{w.name}</span>
                              </div>
                              <span className="text-[10px] bg-slate-100 px-2 py-0.5 rounded font-bold">{w.role}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Guardians involved */}
                    <div className="bg-slate-55 p-3 rounded-lg border">
                      <span className="font-extrabold text-slate-750 block text-[10.5px] border-b pb-1 mb-2">Padres y Cuidadores Convocados</span>
                      {(!selectedIncident.involvedGuardians || selectedIncident.involvedGuardians.length === 0) ? (
                        <p className="text-slate-400 italic">No se indicaron apoderados específicos.</p>
                      ) : (
                        <div className="space-y-2">
                          {selectedIncident.involvedGuardians.map((g, idx) => (
                            <div key={idx} className="bg-white p-2 rounded border space-y-1">
                              <div className="flex justify-between items-center">
                                <span className="font-bold text-slate-850">{g.name}</span>
                                <span className="text-[10px] text-slate-400">Familiar / Apoderado</span>
                              </div>
                              {g.phone && (
                                <p className="text-[10px] font-mono text-slate-500">Tel: {g.phone}</p>
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Witnesses list */}
                    <div className="bg-slate-55 p-3 rounded-lg border">
                      <span className="font-extrabold text-slate-755 block text-[10.5px] border-b pb-1 mb-2">Testigos Registrados de los Hechos</span>
                      {(!selectedIncident.witnesses || selectedIncident.witnesses.length === 0) ? (
                        <p className="text-slate-400 italic">Sin testigos específicos constatados.</p>
                      ) : (
                        <div className="space-y-2">
                          {selectedIncident.witnesses.map((w, idx) => (
                            <div key={idx} className="bg-white p-2 rounded border flex items-center gap-2">
                              <FileCheck2 className="w-3.5 h-3.5 text-amber-500" />
                              <span className="font-medium text-slate-800">{w}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 3: INTERVIEWS LOG & CAREOS */}
              {caseActiveTab === 'interviews' && (
                <div className="space-y-6">
                  {/* Interview Timelines */}
                  <div>
                    <h4 className="font-extrabold text-slate-800 text-xs uppercase tracking-wider mb-3">Registro de Declaraciones y Entrevistas</h4>
                    {(!selectedIncident.interviews || selectedIncident.interviews.length === 0) ? (
                      <div className="p-8 border border-dashed rounded-xl bg-slate-50 text-center text-slate-400">
                        No se registran declaraciones acreditadas bajo este expediente. Utilice el formulario inferior para agregar declaraciones de resguardo corporativo.
                      </div>
                    ) : (
                      <div className="space-y-4 max-h-[300px] overflow-y-auto pr-2">
                        {selectedIncident.interviews.map((item) => (
                          <div key={item.id} className="bg-white border rounded-xl p-4 shadow-2xs space-y-2 text-left relative group">
                            <div className="flex justify-between items-start">
                              <div>
                                <span className="font-mono text-[9px] bg-indigo-50 text-indigo-700 px-1.5 py-0.5 rounded mr-1.5 font-bold uppercase border">
                                  {item.id}
                                </span>
                                <strong className="text-slate-900 text-xs">{item.intervieweeName}</strong>
                                <span className="ml-1.5 text-slate-400 text-[10.5px]">({item.role})</span>
                              </div>
                              <span className="font-mono font-bold text-slate-400 text-[10px]">{item.date}</span>
                            </div>
                            <p className="text-slate-700 leading-relaxed font-sans mt-1 bg-slate-50 p-2.5 border rounded-lg italic">
                              "{item.summary}"
                            </p>
                            {isStaff && (
                              <button
                                type="button"
                                onClick={() => handleRemoveInterview(item.id)}
                                className="absolute right-2 bottom-2 text-rose-500 hover:text-rose-700 opacity-0 group-hover:opacity-100 transition-opacity font-bold uppercase text-[9px] border border-rose-100 bg-rose-50 px-1.5 py-0.5 rounded cursor-pointer"
                              >
                                Eliminar Declaración
                              </button>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Form to Log Interview statement (staff only) */}
                  {isStaff && (
                    <form onSubmit={handleAddInterview} className="bg-slate-50 p-4 rounded-xl border space-y-3">
                      <h4 className="font-bold text-slate-800 text-xs flex items-center gap-1">
                        <Plus className="w-4 h-4 text-indigo-650" />
                        Registrar Declaración Escrita (Debida Diligencia)
                      </h4>
                      <p className="text-[10px] text-slate-400 mb-2">Ingrese las declaraciones directas transcritas del involucrado o testigo en su entrevista formal.</p>
                      
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div>
                          <label className="block text-slate-650 font-bold mb-0.5">Nombre Entrevistado *</label>
                          <input
                            type="text" required placeholder="Ej: Juanito Silva Aravena"
                            value={newIntervieweeName} onChange={e => setNewIntervieweeName(e.target.value)}
                            className="w-full bg-white border border-slate-200 p-2 rounded text-xs focus:ring-1 focus:ring-indigo-500"
                          />
                        </div>
                        <div>
                          <label className="block text-slate-655 font-bold mb-0.5">Rol / Relación *</label>
                          <select
                            value={newIntervieweeRole} onChange={e => setNewIntervieweeRole(e.target.value as any)}
                            className="w-full bg-white border border-slate-200 p-2 rounded text-xs focus:ring-1"
                          >
                            <option value="Alumno">Alumno</option>
                            <option value="Apoderado">Apoderado</option>
                            <option value="Trabajador">Trabajador</option>
                            <option value="Tercero">Tercero / Vecino / Otro</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-slate-650 font-bold mb-0.5">Fecha Entrevista *</label>
                          <input
                            type="date" required
                            value={newInterviewDate} onChange={e => setNewInterviewDate(e.target.value)}
                            className="w-full bg-white border border-slate-200 p-2 rounded text-xs"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-slate-650 font-bold mb-0.5">Declaración Objetiva / Transcripción Resumida *</label>
                        <textarea
                          required rows={3}
                          placeholder="Escriba la declaración verbatim o un resumen objetivo de la mediación con el psicólogo escolar..."
                          value={newInterviewSummary} onChange={e => setNewInterviewSummary(e.target.value)}
                          className="w-full bg-white border border-slate-200 p-2 rounded text-xs"
                        />
                      </div>

                      <div className="flex justify-end">
                        <button
                          type="submit"
                          className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold p-2 px-4 rounded-lg flex items-center text-[10.5px] cursor-pointer shadow-xs transition-colors"
                        >
                          + Guardar Declaración en Expediente
                        </button>
                      </div>
                    </form>
                  )}
                </div>
              )}

              {/* TAB 4: EVIDENCE CARPETA */}
              {caseActiveTab === 'evidence' && (
                <div className="space-y-6">
                  <div>
                    <h4 className="font-extrabold text-slate-800 text-xs uppercase tracking-wider mb-2">Bóveda de Evidencias y Antecedentes de Respaldo</h4>
                    <p className="text-[10px] text-slate-450 mb-3">
                      Bandeja oficial de documentos de respaldo, antecedentes físicos, informes de especialistas y actas firmadas para esta actuación.
                    </p>

                    {(!selectedIncident.evidences || selectedIncident.evidences.length === 0) ? (
                      <div className="p-8 border border-dashed rounded-xl bg-slate-50 text-center text-slate-400">
                        No se registran materiales, documentos o pruebas adjuntas bajo este código de expediente.
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[300px] overflow-y-auto pr-2">
                        {selectedIncident.evidences.map((evi) => (
                          <div key={evi.id} className="bg-white border rounded-xl p-3 shadow-2xs flex flex-col justify-between gap-3 relative group text-left">
                            <div className="space-y-1">
                              <div className="flex justify-between items-start gap-1">
                                <span className="font-mono text-[9px] bg-slate-150 text-slate-600 font-bold px-1.5 py-0.5 rounded">
                                  {evi.id}
                                </span>
                                {isStaff && (
                                  <button
                                    type="button"
                                    onClick={() => handleRemoveEvidence(evi.id)}
                                    className="text-rose-500 hover:text-rose-700 font-bold shrink-0 px-1.5 py-0.5 bg-rose-50 rounded border border-rose-100 cursor-pointer text-xs"
                                    title="Eliminar evidencia"
                                  >
                                    ×
                                  </button>
                                )}
                              </div>
                              <strong className="text-slate-800 text-xs block">{evi.name}</strong>
                              <p className="text-slate-500 font-sans text-[11px] leading-tight mt-0.5">{evi.description}</p>
                              
                              {evi.fileName && (
                                <div className="text-[10px] text-emerald-600 font-medium mt-1 flex items-center gap-1">
                                  <span>📄 {evi.fileName}</span>
                                  {evi.fileSize && <span className="text-slate-400 font-mono text-[10px]/none">({evi.fileSize})</span>}
                                </div>
                              )}
                              
                              <span className="text-[9.5px] font-mono text-slate-400 block pt-1">Agregado: {evi.dateAdded}</span>
                            </div>

                            <button
                              type="button"
                              onClick={() => handleDownloadFile(evi)}
                              className="w-full flex items-center justify-center gap-1.5 text-[10px] bg-indigo-50 hover:bg-indigo-100 text-indigo-750 font-bold py-1.5 px-3 rounded-lg border border-indigo-250 cursor-pointer transition-colors"
                            >
                              <Download className="w-3.5 h-3.5" />
                              {evi.fileData ? 'Descargar Archivo Adjunto' : 'Descargar Ficha Informativa'}
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Add evidence form */}
                  {isStaff && (
                    <form onSubmit={handleAddEvidence} className="bg-slate-50 p-4 rounded-xl border space-y-3">
                      <h4 className="font-bold text-slate-800 text-xs flex items-center gap-1">
                        <Plus className="w-4 h-4 text-indigo-655" />
                        Registrar Evidencia y Cargar Antecedentes
                      </h4>
                      
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-slate-650 font-bold mb-0.5 text-[10px] uppercase">Nombre del Antecedente *</label>
                          <input
                            type="text" required placeholder="Ej: Acta de Compromiso Firmada, Informe Psicosocial..."
                            value={newEvidenceName} onChange={e => setNewEvidenceName(e.target.value)}
                            className="w-full bg-white border border-slate-200 p-2 rounded text-xs"
                          />
                        </div>
                        <div>
                          <label className="block text-slate-650 font-bold mb-0.5 text-[10px] uppercase">Descripción o Ubicación Física *</label>
                          <input
                            type="text" required placeholder="Ej: Archivador Oficina Convivencia, o Caja 4"
                            value={newEvidenceDesc} onChange={e => setNewEvidenceDesc(e.target.value)}
                            className="w-full bg-white border border-slate-200 p-2 rounded text-xs"
                          />
                        </div>
                      </div>

                      {/* File Upload Zone: Drag and Drop & Manual Selection */}
                      <div className="space-y-1">
                        <label className="block text-slate-650 font-bold text-[10px] uppercase">Documento de Respaldo Digital (Opcional)</label>
                        <div 
                          onDragOver={handleDragOver}
                          onDragLeave={handleDragLeave}
                          onDrop={handleDrop}
                          className={`border-2 border-dashed rounded-xl p-4 text-center cursor-pointer transition-all ${
                            isDragOver 
                              ? 'border-indigo-500 bg-indigo-50 text-indigo-700' 
                              : newEvidenceFile 
                                ? 'border-emerald-500 bg-emerald-50 text-emerald-800' 
                                : 'border-slate-300 hover:border-indigo-400 bg-white text-slate-600'
                          }`}
                        >
                          <input 
                            type="file" 
                            id="evidence-file-upload"
                            onChange={handleFileChange}
                            className="hidden" 
                          />
                          <label htmlFor="evidence-file-upload" className="cursor-pointer block text-xs space-y-1.5">
                            {newEvidenceFile ? (
                              <div className="flex flex-col items-center justify-center">
                                <span className="text-xl">✅</span>
                                <p className="font-extrabold text-emerald-700">Archivo preparado: {newEvidenceFile.fileName}</p>
                                <p className="text-[10px] text-slate-500 font-mono">Tipo: {newEvidenceFile.fileType || 'Desconocido'} ({newEvidenceFile.fileSize})</p>
                                <p className="text-[10.5px] text-indigo-600 hover:underline mt-1 font-semibold">Haga clic o arrastre otro archivo para reemplazarlo</p>
                              </div>
                            ) : (
                              <div className="flex flex-col items-center justify-center">
                                <span className="text-xl block mb-1">📁</span>
                                <p className="font-bold text-slate-700">Arrastre y suelte su documento aquí o <span className="text-indigo-600 underline">busque en su dispositivo</span></p>
                                <p className="text-[9px] text-slate-400 mt-1">Archivos PDF, Imágenes, Documentos Word o Excel (se guardarán codificados en base de datos local)</p>
                              </div>
                            )}
                          </label>
                        </div>
                      </div>

                      <div className="flex justify-end font-sans">
                        <button
                          type="submit"
                          className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold p-2 px-4 rounded-lg flex items-center text-[10.5px] cursor-pointer shadow-xs transition-colors"
                        >
                          + Guardar y Adjuntar Antecedente
                        </button>
                      </div>
                    </form>
                  )}
                </div>
              )}

              {/* TAB 5: POLICE & COURT LAW REPORTING */}
              {caseActiveTab === 'police' && (
                <div className="space-y-6">
                  <div className="bg-rose-50 border border-rose-200 p-4 rounded-xl space-y-2 text-rose-950">
                    <div className="flex items-center gap-1.5 font-bold text-xs flex-wrap">
                      <AlertTriangle className="w-5 h-5 text-rose-600" />
                      <span>Obligación Legal de Denuncia (Ley Chilena de Violencia Escolar)</span>
                    </div>
                    <p className="text-[11px] leading-relaxed">
                      De acuerdo con el RICE ajustado a la legislación vigente, todo hecho constituido como delito grave intramuros (abuso, agresión violenta física lesiva, tráfico) **debe denunciarse de manera obligatoria** en un plazo de **24 horas máximo** a la policía uniformada de carabineros o PDI, y/o derivarse directamente a los Tribunales de Familia o Fiscalía.
                    </p>
                  </div>

                  {/* Carabineros y PDI toggler */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2">
                    {/* Carabineros */}
                    <div className="bg-slate-55 p-4 rounded-xl border space-y-4">
                      <div className="flex items-center justify-between">
                        <span className="font-extrabold text-sm text-slate-800 flex items-center gap-1">
                          👮 Denuncia Policial (Fuerza Pública)
                        </span>
                        <input
                          type="checkbox"
                          disabled={!isStaff}
                          checked={policeReported}
                          onChange={e => setPoliceReported(e.target.checked)}
                          className="w-4 h-4 accent-indigo-650 cursor-pointer"
                        />
                      </div>
                      
                      {policeReported && (
                        <div className="space-y-2 animate-fade-in text-[11px]">
                          <div>
                            <label className="block text-slate-600 font-bold mb-0.5">Institución Policial *</label>
                            <select
                              disabled={!isStaff}
                              value={policeInstitution}
                              onChange={e => setPoliceInstitution(e.target.value as any)}
                              className="w-full bg-white border p-2 rounded font-semibold"
                            >
                              <option value="Carabineros">Carabineros de Chile</option>
                              <option value="PDI">PDI (Policía de Investigaciones)</option>
                            </select>
                          </div>
                          <div>
                            <label className="block text-slate-600 font-bold mb-0.5">Número de Parte Policial *</label>
                            <input
                              type="text"
                              disabled={!isStaff}
                              required
                              placeholder="Ej: Parte Nº 1024 / Comisaria Lo Barnechea"
                              value={policeCaseNumber}
                              onChange={e => setPoliceCaseNumber(e.target.value)}
                              className="w-full bg-white border p-2 rounded font-mono font-bold"
                            />
                          </div>
                          <div>
                            <label className="block text-slate-600 font-bold mb-0.5">Fecha de Denuncia Oficial *</label>
                            <input
                              type="date"
                              disabled={!isStaff}
                              required
                              value={policeDate}
                              onChange={e => setPoliceDate(e.target.value)}
                              className="w-full bg-white border p-2 rounded"
                            />
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Tribunales */}
                    <div className="bg-slate-55 p-4 rounded-xl border space-y-4">
                      <div className="flex items-center justify-between">
                        <span className="font-extrabold text-sm text-slate-800 flex items-center gap-1">
                          ⚖️ Fiscalía y Tribunales de Familia
                        </span>
                        <input
                          type="checkbox"
                          disabled={!isStaff}
                          checked={courtReported}
                          onChange={e => setCourtReported(e.target.checked)}
                          className="w-4 h-4 accent-indigo-650 cursor-pointer"
                        />
                      </div>
                      
                      {courtReported && (
                        <div className="space-y-2 animate-fade-in text-[11px]">
                          <div>
                            <label className="block text-slate-600 font-bold mb-0.5">Tribunal Competente / Fiscalía *</label>
                            <input
                              type="text"
                              disabled={!isStaff}
                              required
                              placeholder="Ej: 2º Juzgado de Familia de Santiago o Fiscalía Local"
                              value={courtName}
                              onChange={e => setCourtName(e.target.value)}
                              className="w-full bg-white border p-2 rounded font-semibold"
                            />
                          </div>
                          <div>
                            <label className="block text-slate-600 font-bold mb-0.5">Caso RIT (Tribunales) o RUC (Fiscalía) *</label>
                            <input
                              type="text"
                              disabled={!isStaff}
                              required
                              placeholder="Ej: RIT C-450-2026 / RUC 260023405"
                              value={courtFileNumber}
                              onChange={e => setCourtFileNumber(e.target.value)}
                              className="w-full bg-white border p-2 rounded font-mono font-bold"
                            />
                          </div>
                          <div>
                            <label className="block text-slate-600 font-bold mb-0.5">Fecha de Ingreso de Demanda o Denuncia *</label>
                            <input
                              type="date"
                              disabled={!isStaff}
                              required
                              value={courtReferralDate}
                              onChange={e => setCourtReferralDate(e.target.value)}
                              className="w-full bg-white border p-2 rounded"
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {isStaff && (
                    <div className="flex justify-end pt-2 border-t">
                      <button
                        type="button"
                        onClick={() => handleSaveResolutionInfo()}
                        className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2.5 px-6 rounded-xl shadow-xs transition-colors cursor-pointer"
                      >
                        ✓ Actualizar Denuncias Extraescolares en Expediente
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* TAB 6: RESOLUTION, SANCTIONS & DERIVATIONS */}
              {caseActiveTab === 'resolution' && (
                <div className="space-y-6">
                  <div className="border p-4 bg-slate-50 rounded-xl space-y-4">
                    <h4 className="font-extrabold text-slate-800 text-xs uppercase tracking-wider">Acreditaciones de Cierre, Sancionamientos y Derivaciones</h4>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {/* Sanctions applicable multiselect */}
                      <div className="space-y-1.5">
                        <label className="block text-slate-600 font-extrabold text-[10.5px]">Sanciones y Compromisos Oficiales Aplicados:</label>
                        <div className="border bg-white p-2.5 rounded-lg space-y-1.5 h-36 overflow-y-auto">
                          {sanctionsCatalog.map((sanc, i) => {
                            const isAdded = activeSanctions.includes(sanc);
                            return (
                              <label key={i} className="flex items-start space-x-2 p-1 hover:bg-slate-50 rounded cursor-pointer leading-tight">
                                <input
                                  type="checkbox"
                                  disabled={!isStaff}
                                  checked={isAdded}
                                  onChange={() => {
                                    if (isAdded) {
                                      setActiveSanctions(activeSanctions.filter(item => item !== sanc));
                                    } else {
                                      setActiveSanctions([...activeSanctions, sanc]);
                                    }
                                  }}
                                  className="accent-indigo-600 rounded shrink-0"
                                />
                                <span className="text-[10px] text-slate-750 font-medium">{sanc}</span>
                              </label>
                            );
                          })}
                        </div>
                      </div>

                      {/* Derivations */}
                      <div className="space-y-1.5">
                        <label className="block text-slate-600 font-extrabold text-[10.5px]">Derivaciones de Especialistas Externas:</label>
                        <div className="border bg-white p-2.5 rounded-lg space-y-1.5 h-36 overflow-y-auto">
                          {derivationsCatalog.map((deriv, i) => {
                            const isAdded = activeDerivations.includes(deriv);
                            return (
                              <label key={i} className="flex items-start space-x-2 p-1 hover:bg-slate-50 rounded cursor-pointer leading-tight">
                                <input
                                  type="checkbox"
                                  disabled={!isStaff}
                                  checked={isAdded}
                                  onChange={() => {
                                    if (isAdded) {
                                      setActiveDerivations(activeDerivations.filter(item => item !== deriv));
                                    } else {
                                      setActiveDerivations([...activeDerivations, deriv]);
                                    }
                                  }}
                                  className="accent-indigo-600 rounded shrink-0"
                                />
                                <span className="text-[10px] text-slate-750 font-medium">{deriv}</span>
                              </label>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Sustentos teóricos card */}
                  <div className="space-y-1.5 text-left">
                    <label className="block text-slate-700 font-bold">Sustentos Técnicos o Crítica Socioeducativa de Convivencia (Justificación) *</label>
                    <textarea
                      disabled={!isStaff}
                      rows={3}
                      placeholder="Indique los argumentos técnico-pedagógicos que sustentan la amonestación o derivación, p. ej., reincidencia sistemática de agresiones en recreo de acuerdo a bitácoras de aula..."
                      value={supportNarrative}
                      onChange={e => setSupportNarrative(e.target.value)}
                      className="w-full bg-white border border-slate-200 p-2.5 rounded-lg"
                    />
                  </div>

                  {/* Resolución de Cierre */}
                  <div className="space-y-2 text-left">
                    <label className="block text-slate-700 font-bold mb-0.5">Dictamen de Resolución y Conclusiones de Cierre:</label>
                    <textarea
                      disabled={!isStaff}
                      rows={3}
                      placeholder="Conclusiones finales del Depto. de Convivencia Escolar para dar cierre o mediación definitiva al caso escolar..."
                      value={resolutionSummary}
                      onChange={e => setResolutionSummary(e.target.value)}
                      className="w-full bg-white border border-slate-200 p-2.5 rounded-lg focus:outline-none"
                    />
                  </div>

                  {/* Status closing button trigger (staff only) */}
                  {isStaff && (
                    <div className="bg-indigo-50 border p-4 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 font-sans text-left">
                      <div className="space-y-1">
                        <strong className="text-indigo-950 font-bold text-xs block">Dictamen y Clausura del Expediente</strong>
                        <p className="text-[10.5px] text-slate-500">¿Desea cerrar el expediente marcándolo como resuelto definitivamente o mantenerlo en Mediación?</p>
                      </div>

                      <div className="flex gap-2">
                        {selectedIncident.status !== 'Cerrado' ? (
                          <>
                            <button
                              type="button"
                              onClick={() => {
                                handleSaveResolutionInfo('En Mediación');
                              }}
                              className="bg-yellow-500 hover:bg-yellow-600 text-slate-900 text-xs font-bold px-4 py-2 rounded-lg cursor-pointer transition-colors shadow-xs"
                            >
                              📂 Mantener en Mediación
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                if (!resolutionSummary.trim()) {
                                  alert("Por favor escriba las conclusiones en el dictamen superior para proceder con la clausura legal de la causa.");
                                  return;
                                }
                                handleSaveResolutionInfo('Cerrado');
                              }}
                              className="bg-emerald-600 hover:bg-emerald-750 text-white text-xs font-bold px-4 py-2 rounded-lg cursor-pointer transition-colors shadow-sm"
                            >
                              ✓ Firmar y Cerrar Expediente
                            </button>
                          </>
                        ) : (
                          <div className="flex items-center gap-1 text-emerald-800 bg-emerald-100 border px-3 py-1.5 rounded-lg font-bold">
                            <CheckCircle2 className="w-4 h-4 shrink-0" /> Evaluado, resuelto y cerrado el {selectedIncident.closingDate}
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              )}

            </div>

            {/* Modal Actions Footer */}
            <div className="bg-slate-50 p-4 border-t flex justify-end gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setSelectedIncident(null)}
                className="bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold p-2 px-5 rounded-lg cursor-pointer"
              >
                Cerrar Ventana
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
