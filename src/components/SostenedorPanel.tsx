import React, { useState, useEffect, useMemo } from 'react';
import { SaasSchool, PriceCampaign, SaaSSubscriptionPayment, UserRole, RoleMessagingPolicy, Course, ModalityConfig, PeriodParameters, MonthParameters } from '../types';
import { SAAS_MODULES_LIST, UF_VALUE_CLP, loadFromStorage, saveToStorage } from '../data';
import DashboardConfigManager from './DashboardConfigManager';
import SostenedorConfigDashboardView from './SostenedorConfigDashboardView';
import ColegioSoportePanel from './ColegioSoportePanel';
import ColegioInfraestructuraPanel from './ColegioInfraestructuraPanel';
import { PeriodosManager } from './PeriodosManager';
import ConvivenciaConfig from './ConvivenciaConfig';
import { DEFAULT_CONTRATO_TEXT } from './convivenciaDefaults';
import { 
  Building, 
  Settings, 
  CreditCard, 
  Check, 
  Send,
  Edit,
  FileText, 
  MapPin, 
  Phone, 
  User, 
  Award, 
  AlertTriangle, 
  Layers, 
  TrendingUp, 
  Clock, 
  CheckSquare, 
  Square,
  ShieldAlert,
  Download,
  Archive,
  History,
  CheckCircle2,
  Lock,
  ChevronRight,
  FileCheck,
  ShieldCheck,
  Trash2,
  Wifi,
  Power,
  RefreshCw,
  Smartphone,
  UserCheck,
  Search,
  Users,
  Calendar as CalendarIcon,
  BookOpen,
  CalendarDays,
  Sliders,
  FilePlus2,
  Info,
  HelpCircle,
  Plus,
  FileSpreadsheet,
  Upload,
  Image,
  HeartHandshake
} from 'lucide-react';

interface SostenedorPanelProps {
  activeSchool: SaasSchool;
  priceCampaigns: PriceCampaign[];
  saasPayments: SaaSSubscriptionPayment[];
  onUpdateSchoolProfile: (updatedSchool: SaasSchool) => void;
  onUpdateSchoolCampaignAndModules: (schoolId: string, campaignId: string, contractedModules: string[], manualMonthlyFee?: number) => void;
  onPaySaaSPayment: (paymentId: string) => void;
  onCloseAcademicYear?: (schoolId: string, remainingModules: string[], year: number) => void;
  courses?: Course[];
  onUpdateCourses?: (courses: Course[]) => void;
  forcedSubTab?: 'parametros' | 'periodos' | 'suscripcion' | 'cierre-anio' | 'configuracion-global' | 'control-acceso' | 'calendario-escolar' | 'configuracion-dashboard' | 'configuracion-rrhh' | 'configuracion-convivencia' | 'colegio-soporte' | 'infraestructura';
  initialSubTab?: 'parametros' | 'periodos' | 'suscripcion' | 'cierre-anio' | 'configuracion-global' | 'control-acceso' | 'calendario-escolar' | 'configuracion-dashboard' | 'configuracion-rrhh' | 'configuracion-convivencia' | 'colegio-soporte' | 'infraestructura';
  calendarDays?: any[];
  setCalendarDays?: any;
  workers?: any[];
  onUpdateWorkers?: (workers: any[]) => void;
  schoolNews: any[];
  setSchoolNews: React.Dispatch<React.SetStateAction<any[]>>;
  activeRole: string;
  currentUserName: string;
  schoolLogo?: string;
  setSchoolLogo?: (logo: string) => void;
  allSchools?: SaasSchool[];
  currentUserEmail?: string;
  onSwitchActiveSchool?: (schoolId: string) => void;
  selectedPeriod?: string;
  setSelectedPeriod?: (period: string) => void;
  periodParams?: Record<string, PeriodParameters>;
  setPeriodParams?: (params: Record<string, PeriodParameters>) => void;
  students?: any[];
}

const DEFAULT_ROLE_MESSAGING_POLICIES: RoleMessagingPolicy[] = [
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
    role: 'Personalizado',
    canSend: true,
    scope: 'custom',
    allowedTargets: { todos: false, cursos: true, estudiantes: true, apoderados: true, colegio_roles: true, trabajadores: true }
  }
];

export default function SostenedorPanel({
  activeSchool,
  priceCampaigns,
  saasPayments,
  onUpdateSchoolProfile,
  onUpdateSchoolCampaignAndModules,
  onPaySaaSPayment,
  onCloseAcademicYear,
  courses,
  onUpdateCourses,
  forcedSubTab,
  initialSubTab,
  calendarDays: propsCalendarDays,
  setCalendarDays: propsSetCalendarDays,
  workers,
  onUpdateWorkers,
  schoolNews,
  setSchoolNews,
  activeRole,
  currentUserName,
  schoolLogo,
  setSchoolLogo,
  allSchools,
  currentUserEmail,
  onSwitchActiveSchool,
  selectedPeriod,
  setSelectedPeriod,
  periodParams,
  setPeriodParams,
  students
}: SostenedorPanelProps) {
  // Tabs: 'parametros', 'suscripcion' or 'cierre-anio'
  const [activeSubTab, setActiveSubTab] = useState<'parametros' | 'periodos' | 'suscripcion' | 'cierre-anio' | 'configuracion-global' | 'control-acceso' | 'calendario-escolar' | 'configuracion-dashboard' | 'configuracion-rrhh' | 'configuracion-convivencia' | 'colegio-soporte' | 'infraestructura'>(forcedSubTab || initialSubTab || 'parametros');
  const [accessControlActiveTab, setAccessControlActiveTab] = useState<'alerts' | 'devices' | 'permissions'>('alerts');

  const isPeriodClosed = useMemo(() => {
    try {
      const activeP = selectedPeriod || localStorage.getItem('selected_period') || '2026';
      return periodParams?.[activeP]?.status === 'Cerrado';
    } catch {
      return false;
    }
  }, [selectedPeriod, periodParams]);

  // Local state for editing the period/academic year parameters
  const [editingPeriodYear, setEditingPeriodYear] = useState<string>('2026');
  const [selectedEditingMonth, setSelectedEditingMonth] = useState<string>('Marzo');
  const [newCustomParamName, setNewCustomParamName] = useState<string>('');
  const [newCustomParamValue, setNewCustomParamValue] = useState<string>('');
  const [newCustomParamType, setNewCustomParamType] = useState<'currency' | 'percent' | 'number' | 'text'>('currency');
  const [isAddingCustomParam, setIsAddingCustomParam] = useState<boolean>(false);
  const [activeParamViewMode, setActiveParamViewMode] = useState<'anual' | 'mensual'>('mensual');
  const [paramSaveSuccess, setParamSaveSuccess] = useState<string>('');

  const [logoDragActive, setLogoDragActive] = useState(false);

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

  const handleLogoDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setLogoDragActive(true);
    } else if (e.type === "dragleave") {
      setLogoDragActive(false);
    }
  };

  const handleLogoDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setLogoDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      if (file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onload = (event) => {
          if (event.target?.result && setSchoolLogo) {
            setSchoolLogo(event.target.result as string);
          }
        };
        reader.readAsDataURL(file);
      } else {
        alert('Por favor, selecciona un archivo de imagen válido (PNG, JPG, SVG, etc.)');
      }
    }
  };

  const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onload = (event) => {
          if (event.target?.result && setSchoolLogo) {
            setSchoolLogo(event.target.result as string);
          }
        };
        reader.readAsDataURL(file);
      } else {
        alert('Por favor, selecciona un archivo de imagen válido (PNG, JPG, SVG, etc.)');
      }
    }
  };

  // Global configurations states (tuerca de configuración)
  const [autoAlertAtraso, setAutoAlertAtraso] = useState<boolean>(() => loadFromStorage('school_config_auto_alert_atraso', true));
  const [toleranceAtraso, setToleranceAtraso] = useState<number>(() => {
    const stored = loadFromStorage('school_config_tolerance_atraso', 15);
    return Math.min(Math.max(stored, 1), 30);
  });
  const [autoAlertInasistencia, setAutoAlertInasistencia] = useState<boolean>(() => loadFromStorage('school_config_auto_alert_inasistencia', true));
  const [allowStudentMessaging, setAllowStudentMessaging] = useState<boolean>(() => loadFromStorage('school_config_allow_student_messaging', false));
  const [allowGuardianMessaging, setAllowGuardianMessaging] = useState<boolean>(() => loadFromStorage('school_config_allow_guardian_messaging', false));
  const [allowedCoursesSending, setAllowedCoursesSending] = useState<string>(() => loadFromStorage('school_config_allowed_courses_sending', 'solo_jefatura')); // 'todos' or 'solo_jefatura'
  const [showConfigSavedNotice, setShowConfigSavedNotice] = useState(false);

  // Unified email alert templates state
  const [alertTemplates, setAlertTemplates] = useState<{ atraso: { subject: string; body: string }; inasistencia: { subject: string; body: string } }>(() => {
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

  const [activeTemplateType, setActiveTemplateType] = useState<'atraso' | 'inasistencia'>('atraso');
  const [testingConnection, setTestingConnection] = useState(false);
  const [testSuccess, setTestSuccess] = useState<boolean | null>(null);
  const [showTemplateSavedToast, setShowTemplateSavedToast] = useState(false);

  // Role based messaging policies states
  const [rolePolicies, setRolePolicies] = useState<RoleMessagingPolicy[]>(() => 
    loadFromStorage<RoleMessagingPolicy[]>('school_config_messaging_roles_v2', DEFAULT_ROLE_MESSAGING_POLICIES)
  );
  const [selectedRolePolicy, setSelectedRolePolicy] = useState<UserRole>('Profesor');

  // --- VERSIONADO DE LA CONFIGURACIÓN DE CONVIVENCIA ESCOLAR (RICE) ---
  const [coexistenceVersions, setCoexistenceVersions] = useState<any[]>(() => {
    const stored = loadFromStorage<any[]>('school_convivencia_versions', []);
    if (stored.length === 0) {
      // Create initial version to preserve any legacy/default parameters already saved in storage
      const initialProtocols = loadFromStorage('school_convivencia_protocols', [
        "Acoso escolar o Bullying (Plazo: 10 días límite)",
        "Ciberacoso / Hostigamiento digital constante (Plazo: 5 días)",
        "Maltrato físico entre estudiantes / Riñas escolares",
        "Agresión física o verbal grave a docentes/asistentes",
        "Consumo, porte o distribución de sustancias prohibidas",
        "Discriminación arbitraria, homofobia, xenofobia o acoso de género",
        "Faltas de respeto graves o desacato reiterado al personal",
        "Daño intencional a la infraestructura o propiedad escolar"
      ]);
      const initialRegulations = loadFromStorage('school_convivencia_regulations', [
        "Artículo 12: Clasificación de Faltas Leves (Amonestaciones de aula)",
        "Artículo 14: Clasificación de Faltas Graves y Gravísimas (OIG)",
        "Artículo 28: Conducto Regular Escolar y Mediación de Pares",
        "Artículo 35: Protocolo Especial de Resguardo ante Agresiones y Violencia Física",
        "Circular Nº 30 de la Superintendencia de Educación (Circular Normas Convivencia)"
      ]);
      const initialSanctions = loadFromStorage('school_convivencia_sanctions', [
        "Amonestación escrita y registro prioritario en hoja de vida",
        "Citación forzada a apoderado con firma de compromiso pedagógico-conductual",
        "Sesiones obligatorias de mediación y acompañamiento emocional con psicólogo del colegio",
        "Suspensión voluntaria de actividades extraescolares (recreativas)",
        "Suspensión temporal de clases presenciales con plan de tutoría en el hogar (máx. 5 días)",
        "Condicionalidad del contrato de prestación de servicios educativos",
        "Petición formal de traslado escolar / No renovación de matrícula para año subsiguiente"
      ]);
      const initialDerivations = loadFromStorage('school_convivencia_derivations', [
        "Psicólogo escolar / Terapeuta Ocupacional de apoyo del Establecimiento (PIE)",
        "OPD (Oficina de Protección de Derechos de la Infancia Comunal)",
        "CESFAM / Centro de Salud Familiar Red Mental",
        "Carabineros de Chile (Plan Cuadrante Escolar / Asuntos de Familia)",
        "Tribunales de Familia correspondientes (Medida de Protección de urgencia)",
        "Fiscalía Local / Regional (Hechos constitutivos de delito grave)",
        "SENDA Previene (Programa de acompañamiento en prevención de consumo)"
      ]);
      const initialDeadlineDays = loadFromStorage('school_convivencia_deadline_days', 15);
      const initialTeam = loadFromStorage('school_convivencia_team', {
        encargadoName: 'Viviana Cerda Muñoz',
        encargadoEmail: 'v.cerda.convivencia@establecimiento.cl',
        encargadoPhone: '+56 9 8472 1011',
        psicologoName: 'Ricardo Soto Pezo',
        psicologoEmail: 'r.soto.psicologo@establecimiento.cl',
        socialWorkerName: 'Magdalena Díaz Toro',
        socialWorkerEmail: 'm.diaz.social@establecimiento.cl'
      });
      const initialNotifications = loadFromStorage('school_convivencia_notifications', {
        notifyDirectorOnVerySerious: true,
        notifyGuardianOnOpen: true,
        notifySostenedorOnCritical: false
      });

      const firstVersion = {
        id: 'v_rice_original',
        name: 'Reglamento Original 2026-A',
        createdAt: new Date().toISOString(),
        protocols: initialProtocols,
        regulations: initialRegulations,
        sanctions: initialSanctions,
        derivations: initialDerivations,
        deadlineDays: initialDeadlineDays,
        team: initialTeam,
        notifications: initialNotifications
      };
      
      const list = [firstVersion];
      saveToStorage('school_convivencia_versions', list);
      return list;
    }
    return stored;
  });

  const [coexistenceActiveVersionId, setCoexistenceActiveVersionId] = useState<string>(() => {
    return loadFromStorage('school_convivencia_active_version_id', 'v_rice_original');
  });

  const [newVersionNameInput, setNewVersionNameInput] = useState('');

  const selectAndLoadVersion = (versionId: string) => {
    const version = coexistenceVersions.find(v => v.id === versionId);
    if (version) {
      setCoexistenceActiveVersionId(versionId);
      saveToStorage('school_convivencia_active_version_id', versionId);
      
      // Update local states
      setCoexistenceProtocols(version.protocols);
      setCoexistenceRegulations(version.regulations);
      setCoexistenceSanctions(version.sanctions);
      setCoexistenceDerivations(version.derivations);
      setCoexistenceDeadlineDays(version.deadlineDays);
      setCoexistenceTeam(version.team);
      setCoexistenceNotifications(version.notifications);

      // Save them as active so other components see the active version immediately
      saveToStorage('school_convivencia_protocols', version.protocols);
      saveToStorage('school_convivencia_regulations', version.regulations);
      saveToStorage('school_convivencia_sanctions', version.sanctions);
      saveToStorage('school_convivencia_derivations', version.derivations);
      saveToStorage('school_convivencia_deadline_days', version.deadlineDays);
      saveToStorage('school_convivencia_team', version.team);
      saveToStorage('school_convivencia_notifications', version.notifications);
    }
  };

  const handleCreateNewVersion = (name: string) => {
    if (!name.trim()) return;
    
    const newId = 'v_' + Date.now();
    const newVersion = {
      id: newId,
      name: name.trim(),
      createdAt: new Date().toISOString(),
      protocols: [...coexistenceProtocols],
      regulations: [...coexistenceRegulations],
      sanctions: [...coexistenceSanctions],
      derivations: [...coexistenceDerivations],
      deadlineDays: coexistenceDeadlineDays,
      team: { ...coexistenceTeam },
      notifications: { ...coexistenceNotifications }
    };

    const updated = [...coexistenceVersions, newVersion];
    setCoexistenceVersions(updated);
    saveToStorage('school_convivencia_versions', updated);
    
    // Auto active the new version
    setCoexistenceActiveVersionId(newId);
    saveToStorage('school_convivencia_active_version_id', newId);
    setNewVersionNameInput('');
    alert(`✓ Se ha creado la nueva versión "${name.trim()}" y se ha configurado como la versión activa del establecimiento.`);
  };

  const handleDeleteVersion = (versionId: string) => {
    if (versionId === coexistenceActiveVersionId) {
      alert("⚠️ No puedes eliminar la versión que está seleccionada actualmente como activa.");
      return;
    }
    if (coexistenceVersions.length <= 1) {
      alert("⚠️ Debe existir al menos una versión del Reglamento de Convivencia Escolar en el sistema.");
      return;
    }

    const version = coexistenceVersions.find(v => v.id === versionId);
    if (!version) return;

    if (confirm(`❓ ¿Está seguro de eliminar la versión "${version.name}" permanentemente? Se eliminarán todos sus catálogos históricos. Esta acción es irreversible.`)) {
      const updated = coexistenceVersions.filter(v => v.id !== versionId);
      setCoexistenceVersions(updated);
      saveToStorage('school_convivencia_versions', updated);
    }
  };

  // Convivencia school parameters & protocols configurations
  const [coexistenceProtocols, setCoexistenceProtocols] = useState<string[]>(() => 
    loadFromStorage('school_convivencia_protocols', [
      "Acoso escolar o Bullying (Plazo: 10 días límite)",
      "Ciberacoso / Hostigamiento digital constante (Plazo: 5 días)",
      "Maltrato físico entre estudiantes / Riñas escolares",
      "Agresión física o verbal grave a docentes/asistentes",
      "Consumo, porte o distribución de sustancias prohibidas",
      "Discriminación arbitraria, homofobia, xenofobia o acoso de género",
      "Faltas de respeto graves o desacato reiterado al personal",
      "Daño intencional a la infraestructura o propiedad escolar"
    ])
  );
  const [coexistenceRegulations, setCoexistenceRegulations] = useState<string[]>(() => 
    loadFromStorage('school_convivencia_regulations', [
      "Artículo 12: Clasificación de Faltas Leves (Amonestaciones de aula)",
      "Artículo 14: Clasificación de Faltas Graves y Gravísimas (OIG)",
      "Artículo 28: Conducto Regular Escolar y Mediación de Pares",
      "Artículo 35: Protocolo Especial de Resguardo ante Agresiones y Violencia Física",
      "Circular Nº 30 de la Superintendencia de Educación (Circular Normas Convivencia)"
    ])
  );
  const [coexistenceSanctions, setCoexistenceSanctions] = useState<string[]>(() => 
    loadFromStorage('school_convivencia_sanctions', [
      "Amonestación escrita y registro prioritario en hoja de vida",
      "Citación forzada a apoderado con firma de compromiso pedagógico-conductual",
      "Sesiones obligatorias de mediación y acompañamiento emocional con psicólogo del colegio",
      "Suspensión voluntaria de actividades extraescolares (recreativas)",
      "Suspensión temporal de clases presenciales con plan de tutoría en el hogar (máx. 5 días)",
      "Condicionalidad del contrato de prestación de servicios educativos",
      "Petición formal de traslado escolar / No renovación de matrícula para año subsiguiente"
    ])
  );
  const [coexistenceDerivations, setCoexistenceDerivations] = useState<string[]>(() => 
    loadFromStorage('school_convivencia_derivations', [
      "Psicólogo escolar / Terapeuta Ocupacional de apoyo del Establecimiento (PIE)",
      "OPD (Oficina de Protección de Derechos de la Infancia Comunal)",
      "CESFAM / Centro de Salud Familiar Red Mental",
      "Carabineros de Chile (Plan Cuadrante Escolar / Asuntos de Familia)",
      "Tribunales de Familia correspondientes (Medida de Protección de urgencia)",
      "Fiscalía Local / Regional (Hechos constitutivos de delito grave)",
      "SENDA Previene (Programa de acompañamiento en prevención de consumo)"
    ])
  );
  const [coexistenceDeadlineDays, setCoexistenceDeadlineDays] = useState<number>(() => 
    loadFromStorage('school_convivencia_deadline_days', 15)
  );

  // Convivencia school team config
  const [coexistenceTeam, setCoexistenceTeam] = useState<{
    encargadoName: string;
    encargadoEmail: string;
    encargadoPhone: string;
    psicologoName: string;
    psicologoEmail: string;
    socialWorkerName: string;
    socialWorkerEmail: string;
  }>(() => loadFromStorage('school_convivencia_team', {
    encargadoName: 'Viviana Cerda Muñoz',
    encargadoEmail: 'v.cerda.convivencia@establecimiento.cl',
    encargadoPhone: '+56 9 8472 1011',
    psicologoName: 'Ricardo Soto Pezo',
    psicologoEmail: 'r.soto.psicologo@establecimiento.cl',
    socialWorkerName: 'Magdalena Díaz Toro',
    socialWorkerEmail: 'm.diaz.social@establecimiento.cl'
  }));

  const [coexistenceNotifications, setCoexistenceNotifications] = useState<{
    notifyDirectorOnVerySerious: boolean;
    notifyGuardianOnOpen: boolean;
    notifySostenedorOnCritical: boolean;
  }>(() => loadFromStorage('school_convivencia_notifications', {
    notifyDirectorOnVerySerious: true,
    notifyGuardianOnOpen: true,
    notifySostenedorOnCritical: false
  }));

  // --- INTEGRATED SPLIT PIE / CONVIVENCIA MODULES ---
  const [pieTeams, setPieTeams] = useState<any[]>(() => {
    const defaultTeams = [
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
    ];
    return loadFromStorage<any[]>('school_convivencia_pie_teams', defaultTeams);
  });

  // Form states for creating/editing a split PIE Team
  const [isEditingPieTeamId, setIsEditingPieTeamId] = useState<string | null>(null);
  const [pieTeamName, setPieTeamName] = useState('');
  const [pieTeamEncargadoName, setPieTeamEncargadoName] = useState('');
  const [pieTeamEncargadoEmail, setPieTeamEncargadoEmail] = useState('');
  const [pieTeamEncargadoPhone, setPieTeamEncargadoPhone] = useState('');
  const [pieTeamPsicologoName, setPieTeamPsicologoName] = useState('');
  const [pieTeamPsicologoEmail, setPieTeamPsicologoEmail] = useState('');
  const [pieTeamSocialWorkerName, setPieTeamSocialWorkerName] = useState('');
  const [pieTeamSocialWorkerEmail, setPieTeamSocialWorkerEmail] = useState('');
  const [pieTeamCourses, setPieTeamCourses] = useState<string[]>([]);
  const [pieTeamJornadas, setPieTeamJornadas] = useState<string[]>([]);
  const [pieTeamModalities, setPieTeamModalities] = useState<string[]>([]);

  // New Quick Professional Integration states (ficha activa en RRHH)
  const [quickProfName, setQuickProfName] = useState('');
  const [quickProfRut, setQuickProfRut] = useState('');
  const [quickProfEmail, setQuickProfEmail] = useState('');
  const [quickProfPhone, setQuickProfPhone] = useState('');
  const [quickProfRole, setQuickProfRole] = useState<'Coordinador' | 'Psicología' | 'Asistencia Social' | 'Orientador' | 'Apoyo Familiar'>('Psicología');

  // --- INTEGRATED COEXISTENCE PDF DOCUMENT STATE ---
  const [coexistenceDocs, setCoexistenceDocs] = useState<any[]>(() => {
    const defaultDocs = [
      {
        id: 'doc_rice_2026',
        name: 'Reglamento Interno de Convivencia Escolar (RICE) - Oficial 2026',
        category: 'Reglamento Interno (RICE)',
        fileName: 'RICE_Establecimiento_Oficial_2026.pdf',
        fileSize: '3.4 MB',
        uploadDate: '2026-03-01T12:00:00.000Z',
        isActive: true,
        validityStartDate: '2026-03-01',
        deactivationReason: ''
      },
      {
        id: 'doc_bullying_v1',
        name: 'Protocolo de Prevención y Actuación ante Acoso Escolar (Bullying)',
        category: 'Protocolo de Convivencia',
        fileName: 'Protocolo_Acoso_Escolar_Ley_20536.pdf',
        fileSize: '1.8 MB',
        uploadDate: '2026-03-01T09:30:00.000Z',
        isActive: true,
        validityStartDate: '2026-03-01',
        deactivationReason: ''
      },
      {
        id: 'doc_ciber_v1',
        name: 'Protocolo de Seguridad Escolar y Ciberacoso Educativo',
        category: 'Protocolo de Ciberacoso',
        fileName: 'Protocolo_Seguridad_Ciberacoso_Digital.pdf',
        fileSize: '2.1 MB',
        uploadDate: '2026-03-01T14:45:00.000Z',
        isActive: true,
        validityStartDate: '2026-03-01',
        deactivationReason: ''
      }
    ];
    return loadFromStorage<any[]>('school_convivencia_pdfs', defaultDocs);
  });

  // State for replacement process (which forces uploading the replacement)
  const [deactivatingDocId, setDeactivatingDocId] = useState<string | null>(null);
  const [deactivationMotive, setDeactivationMotive] = useState('');
  const [replacementValidityStartDate, setReplacementValidityStartDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [replacementFileName, setReplacementFileName] = useState('');
  const [replacementFileSize, setReplacementFileSize] = useState('');
  const [replacementFileTitle, setReplacementFileTitle] = useState('');
  const [replacementDragActive, setReplacementDragActive] = useState(false);

  // States for general document creation (adding a completely new one without deactivating an existing one)
  const [newGeneralDocName, setNewGeneralDocName] = useState('');
  const [newGeneralDocCategory, setNewGeneralDocCategory] = useState('Reglamento Interno (RICE)');
  const [newGeneralDocValidityDate, setNewGeneralDocValidityDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [newGeneralDocFileName, setNewGeneralDocFileName] = useState('');
  const [newGeneralDocFileSize, setNewGeneralDocFileSize] = useState('');
  const [generalDocDragActive, setGeneralDocDragActive] = useState(false);

  // Helper inside deactivation: handle drag/drop/select for replacement file
  const handleReplacementDrag = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.type === "dragenter" || e.type === "dragover") {
      setReplacementDragActive(true);
    } else if (e.type === "dragleave") {
      setReplacementDragActive(false);
    }
  };

  const processReplacementFile = (file: File) => {
    if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith('.pdf')) {
      alert("⚠️ Solo se permiten documentos en formato PDF.");
      return;
    }
    setReplacementFileName(file.name);
    // Get pre-formatted size
    const sizeInMB = (file.size / (1024 * 1024)).toFixed(1);
    setReplacementFileSize(`${sizeInMB} MB`);
    // Pre-fill Title nicely based on the file name or category
    setReplacementFileTitle(file.name.replace(/\.[^/.]+$/, "").replace(/[_-]/g, " "));
  };

  const handleReplacementDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setReplacementDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processReplacementFile(e.dataTransfer.files[0]);
    }
  };

  const handleReplacementFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processReplacementFile(e.target.files[0]);
    }
  };

  // Process and perform deactivation + mandatory upload of new document
  const handleExecuteDeactivationAndReplacement = (e: React.FormEvent) => {
    e.preventDefault();
    if (!deactivatingDocId) return;

    if (!deactivationMotive.trim()) {
      alert("⚠️ El motivo de desactivación es obligatorio para auditar el cambio.");
      return;
    }
    if (!replacementFileName) {
      alert("⚠️ Debe subir el nuevo documento PDF vigente para reemplazar la normativa anterior.");
      return;
    }
    if (!replacementFileTitle.trim()) {
      alert("⚠️ Ingrese un título o nombre para el nuevo documento oficial.");
      return;
    }
    if (!replacementValidityStartDate) {
      alert("⚠️ Ingrese la fecha de inicio de vigencia para el nuevo documento.");
      return;
    }

    const previousDoc = coexistenceDocs.find(d => d.id === deactivatingDocId);
    if (!previousDoc) return;

    // Build the updated documents list
    const updatedDocs = coexistenceDocs.map(d => {
      if (d.id === deactivatingDocId) {
        return {
          ...d,
          isActive: false,
          deactivationReason: deactivationMotive.trim(),
          deactivatedAt: new Date().toISOString()
        };
      }
      return d;
    });

    // Append the new active current document
    const newDocId = 'doc_' + Date.now();
    const newDocObj = {
      id: newDocId,
      name: replacementFileTitle.trim(),
      category: previousDoc.category, // replace in same category
      fileName: replacementFileName,
      fileSize: replacementFileSize || '1.5 MB',
      uploadDate: new Date().toISOString(),
      isActive: true,
      validityStartDate: replacementValidityStartDate,
      deactivationReason: ''
    };

    const finalDocsList = [...updatedDocs, newDocObj];
    setCoexistenceDocs(finalDocsList);
    saveToStorage('school_convivencia_pdfs', finalDocsList);

    // Reset states
    setDeactivatingDocId(null);
    setDeactivationMotive('');
    setReplacementFileName('');
    setReplacementFileSize('');
    setReplacementFileTitle('');
    setReplacementValidityStartDate(new Date().toISOString().split('T')[0]);

    alert(`✓ El documento "${previousDoc.name}" ha sido desactivado exitosamente.\n✓ El nuevo documento oficial y vigente "${newDocObj.name}" ha quedado registrado e ingresado con vigencia desde el ${replacementValidityStartDate}.`);
  };

  // Helper inside general upload: handle file selection
  const handleGeneralDrag = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.type === "dragenter" || e.type === "dragover") {
      setGeneralDocDragActive(true);
    } else if (e.type === "dragleave") {
      setGeneralDocDragActive(false);
    }
  };

  const processGeneralFile = (file: File) => {
    if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith('.pdf')) {
      alert("⚠️ Solo se permiten documentos en formato PDF.");
      return;
    }
    setNewGeneralDocFileName(file.name);
    const sizeInMB = (file.size / (1024 * 1024)).toFixed(1);
    setNewGeneralDocFileSize(`${sizeInMB} MB`);
    if (!newGeneralDocName) {
      setNewGeneralDocName(file.name.replace(/\.[^/.]+$/, "").replace(/[_-]/g, " "));
    }
  };

  const handleGeneralDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setGeneralDocDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processGeneralFile(e.dataTransfer.files[0]);
    }
  };

  const handleGeneralFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processGeneralFile(e.target.files[0]);
    }
  };

  // Action to add some completely new document (with upload and details)
  const handleAddGeneralDoc = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGeneralDocName.trim()) {
      alert("⚠️ Ingrese el nombre descriptivo del documento.");
      return;
    }
    if (!newGeneralDocFileName) {
      alert("⚠️ Es obligatorio adjuntar un archivo PDF oficial.");
      return;
    }
    if (!newGeneralDocValidityDate) {
      alert("⚠️ Ingrese la fecha de inicio de vigencia.");
      return;
    }

    const newDocObj = {
      id: 'doc_gen_' + Date.now(),
      name: newGeneralDocName.trim(),
      category: newGeneralDocCategory,
      fileName: newGeneralDocFileName,
      fileSize: newGeneralDocFileSize || '1.0 MB',
      uploadDate: new Date().toISOString(),
      isActive: true,
      validityStartDate: newGeneralDocValidityDate,
      deactivationReason: ''
    };

    const finalDocsList = [...coexistenceDocs, newDocObj];
    setCoexistenceDocs(finalDocsList);
    saveToStorage('school_convivencia_pdfs', finalDocsList);

    // Reset general fields
    setNewGeneralDocName('');
    setNewGeneralDocFileName('');
    setNewGeneralDocFileSize('');
    setNewGeneralDocValidityDate(new Date().toISOString().split('T')[0]);

    alert(`✓ Documento "${newDocObj.name}" subido e incorporado exitosamente.`);
  };

  const [newProtocol, setNewProtocol] = useState('');
  const [newRegulation, setNewRegulation] = useState('');
  const [newSanction, setNewSanction] = useState('');
  const [newDerivation, setNewDerivation] = useState('');
  const [configActiveTab, setConfigActiveTab] = useState<'protocols' | 'regulations' | 'sanctions' | 'derivations'>('protocols');
  const [convivenciaActiveTab, setConvivenciaActiveTab] = useState<'versions-docs' | 'main-team' | 'support-teams' | 'catalogs' | 'deadlines-alerts' | 'matricula-contract'>('versions-docs');
  const [savedSuccessLabel, setSavedSuccessLabel] = useState(false);

  const handleSaveConvivenciaConfig = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    saveToStorage('school_convivencia_protocols', coexistenceProtocols);
    saveToStorage('school_convivencia_regulations', coexistenceRegulations);
    saveToStorage('school_convivencia_sanctions', coexistenceSanctions);
    saveToStorage('school_convivencia_derivations', coexistenceDerivations);
    saveToStorage('school_convivencia_deadline_days', coexistenceDeadlineDays);
    saveToStorage('school_convivencia_team', coexistenceTeam);
    saveToStorage('school_convivencia_notifications', coexistenceNotifications);
    saveToStorage('school_convivencia_pie_teams', pieTeams);

    // Sync into active version array
    const updatedVersions = coexistenceVersions.map(v => {
      if (v.id === coexistenceActiveVersionId) {
        return {
          ...v,
          protocols: coexistenceProtocols,
          regulations: coexistenceRegulations,
          sanctions: coexistenceSanctions,
          derivations: coexistenceDerivations,
          deadlineDays: coexistenceDeadlineDays,
          team: coexistenceTeam,
          notifications: coexistenceNotifications,
          pieTeams: pieTeams
        };
      }
      return v;
    });
    setCoexistenceVersions(updatedVersions);
    saveToStorage('school_convivencia_versions', updatedVersions);

    setSavedSuccessLabel(true);
    setTimeout(() => setSavedSuccessLabel(false), 3000);
  };

  // --- CONTROLLER ACTIONS FOR SPLIT PIE TEAMS ---
  const handleCreateQuickProfessional = () => {
    if (!quickProfName.trim() || !quickProfRut.trim()) {
      alert("⚠️ El nombre completo y RUT son requeridos para activar la ficha en Recursos Humanos.");
      return;
    }
    const normalizedRut = quickProfRut.trim();
    
    // Check duplication
    const duplicate = workersList.find((w: any) => w.rut === normalizedRut);
    if (duplicate) {
      alert(`⚠️ Ya existe un funcionario registrado con el RUT ${normalizedRut} en el sistema.`);
      return;
    }

    const newWorkerId = 'worker_q_' + Date.now();
    let newUserRole: any = 'Convivencia';
    let newPosition = 'Integrante de Convivencia';
    
    if (quickProfRole === 'Coordinador') {
      newUserRole = 'Coordinador PIE';
      newPosition = 'Coordinador(a) de Convivencia y PIE';
    } else if (quickProfRole === 'Psicología') {
      newUserRole = 'EspecialistaPIE';
      newPosition = 'Psicólogo(a) de Convivencia';
    } else if (quickProfRole === 'Asistencia Social') {
      newUserRole = 'Convivencia';
      newPosition = 'Asistente Social / Apoyo Familiar';
    } else if (quickProfRole === 'Orientador') {
      newUserRole = 'Convivencia';
      newPosition = 'Orientador(a) Escolar';
    } else if (quickProfRole === 'Apoyo Familiar') {
      newUserRole = 'Convivencia';
      newPosition = 'Apoyo Familiar Especialista';
    }

    const newWorkerRecord = {
      id: newWorkerId,
      rut: normalizedRut,
      name: quickProfName.trim(),
      email: quickProfEmail.trim() || `${quickProfName.toLowerCase().trim().replace(/\s+/g, '.')}@establecimiento.cl`,
      phone: quickProfPhone.trim() || '+56 9 ' + Math.floor(10000000 + Math.random() * 90000000),
      role: newUserRole,
      status: 'Activo' as const,
      salary: 1350000,
      hireDate: new Date().toISOString().split('T')[0],
      department: 'Apoyo Psicosocial' as const,
      workerType: 'Asistente' as const,
      position: newPosition,
      isPieParticipant: true,
      weeklyHours: 44,
      contractType: 'Indefinido' as const
    };

    // Add directly to school_workers system
    setWorkersList((prev: any[]) => [...prev, newWorkerRecord]);

    // Fast assignment to current team state
    if (quickProfRole === 'Coordinador') {
      setPieTeamEncargadoName(newWorkerRecord.name);
      setPieTeamEncargadoEmail(newWorkerRecord.email);
      setPieTeamEncargadoPhone(newWorkerRecord.phone);
    } else if (quickProfRole === 'Psicología' || quickProfRole === 'Orientador') {
      setPieTeamPsicologoName(newWorkerRecord.name);
      setPieTeamPsicologoEmail(newWorkerRecord.email);
    } else {
      setPieTeamSocialWorkerName(newWorkerRecord.name);
      setPieTeamSocialWorkerEmail(newWorkerRecord.email);
    }

    alert(`✓ Funcionario "${newWorkerRecord.name}" registrado con éxito.\n• Ficha de Recursos Humanos: ACTIVA (Depto. Apoyo Psicosocial)\n• Designación en Convivencia: Auto-asociado en los campos correspondientes.`);
    
    // reset quick fields
    setQuickProfName('');
    setQuickProfRut('');
    setQuickProfEmail('');
    setQuickProfPhone('');
  };

  const handleSavePieTeam = () => {
    if (!pieTeamName.trim()) {
      alert("Por favor ingrese el nombre del Equipo de Convivencia.");
      return;
    }
    if (isEditingPieTeamId) {
      const updated = pieTeams.map(team => {
        if (team.id === isEditingPieTeamId) {
          return {
            ...team,
            name: pieTeamName,
            encargadoName: pieTeamEncargadoName,
            encargadoEmail: pieTeamEncargadoEmail,
            encargadoPhone: pieTeamEncargadoPhone,
            psicologoName: pieTeamPsicologoName,
            psicologoEmail: pieTeamPsicologoEmail,
            socialWorkerName: pieTeamSocialWorkerName,
            socialWorkerEmail: pieTeamSocialWorkerEmail,
            courses: pieTeamCourses,
            jornadas: pieTeamJornadas,
            modalities: pieTeamModalities
          };
        }
        return team;
      });
      setPieTeams(updated);
      saveToStorage('school_convivencia_pie_teams', updated);
      setIsEditingPieTeamId(null);
      alert("✓ Equipo de Convivencia actualizado correctamente.");
    } else {
      const newTeam = {
        id: 'pie_team_' + Date.now(),
        name: pieTeamName,
        encargadoName: pieTeamEncargadoName,
        encargadoEmail: pieTeamEncargadoEmail,
        encargadoPhone: pieTeamEncargadoPhone,
        psicologoName: pieTeamPsicologoName,
        psicologoEmail: pieTeamPsicologoEmail,
        socialWorkerName: pieTeamSocialWorkerName,
        socialWorkerEmail: pieTeamSocialWorkerEmail,
        courses: pieTeamCourses,
        jornadas: pieTeamJornadas,
        modalities: pieTeamModalities,
        isActive: true
      };
      const updated = [...pieTeams, newTeam];
      setPieTeams(updated);
      saveToStorage('school_convivencia_pie_teams', updated);
      alert("✓ Nuevo Equipo de Convivencia creado y registrado exitosamente.");
    }
    resetPieTeamForm();
  };

  const resetPieTeamForm = () => {
    setIsEditingPieTeamId(null);
    setPieTeamName('');
    setPieTeamEncargadoName('');
    setPieTeamEncargadoEmail('');
    setPieTeamEncargadoPhone('');
    setPieTeamPsicologoName('');
    setPieTeamPsicologoEmail('');
    setPieTeamSocialWorkerName('');
    setPieTeamSocialWorkerEmail('');
    setPieTeamCourses([]);
    setPieTeamJornadas([]);
    setPieTeamModalities([]);
  };

  const handleEditPieTeamClick = (team: any) => {
    setIsEditingPieTeamId(team.id);
    setPieTeamName(team.name);
    setPieTeamEncargadoName(team.encargadoName || '');
    setPieTeamEncargadoEmail(team.encargadoEmail || '');
    setPieTeamEncargadoPhone(team.encargadoPhone || '');
    setPieTeamPsicologoName(team.psicologoName || '');
    setPieTeamPsicologoEmail(team.psicologoEmail || '');
    setPieTeamSocialWorkerName(team.socialWorkerName || '');
    setPieTeamSocialWorkerEmail(team.socialWorkerEmail || '');
    setPieTeamCourses(team.courses || []);
    setPieTeamJornadas(team.jornadas || []);
    setPieTeamModalities(team.modalities || []);
  };

  const handleDeletePieTeam = (teamId: string) => {
    if (confirm("⚠️ ¿Desea eliminar definitivamente este equipo/módulo PIE? Las bitácoras reajustarán su rastro asignado.")) {
      const updated = pieTeams.filter(t => t.id !== teamId);
      setPieTeams(updated);
      saveToStorage('school_convivencia_pie_teams', updated);
    }
  };

  const handleUpdatePolicyField = (field: 'canSend' | 'scope', value: any) => {
    setRolePolicies(prev => prev.map(p => {
      if (p.role !== selectedRolePolicy) return p;
      return { ...p, [field]: value };
    }));
  };

  const handleUpdatePolicyTarget = (targetName: keyof RoleMessagingPolicy['allowedTargets'], checked: boolean) => {
    setRolePolicies(prev => prev.map(p => {
      if (p.role !== selectedRolePolicy) return p;
      return {
        ...p,
        allowedTargets: {
          ...p.allowedTargets,
          [targetName]: checked
        }
      };
    }));
  };

  // Cierre de año school checklist states
  const [certAsistencia, setCertAsistencia] = useState(false);
  const [certGastos, setCertGastos] = useState(false);
  const [certFirmas, setCertFirmas] = useState(false);
  const [closureModulesToKeep, setClosureModulesToKeep] = useState<string[]>(activeSchool.contractedModules || []);
  const [cierreCompletadoExitoso, setCierreCompletadoExitoso] = useState(false);
  const [cierreCertificateId, setCierreCertificateId] = useState('');
  const [cierreTimestamp, setCierreTimestamp] = useState('');

  // Simulator internal legacy state definitions to prevent compilation issues
  const [simSelectedModules, setSimSelectedModules] = useState<string[]>(activeSchool.contractedModules || []);
  const [simModulesPrices, setSimModulesPrices] = useState<Record<string, number>>({});
  const [simPricePerStudent, setSimPricePerStudent] = useState<number>(300);
  const [simStudentCount, setSimStudentCount] = useState<number>(activeSchool.studentsCount || 450);
  const [simUfValue, setSimUfValue] = useState<number>(37805);

  // School Parameters Form State
  const [schoolName, setSchoolName] = useState(activeSchool.name);
  const [corporation, setCorporation] = useState(activeSchool.corporation);
  const [sostenedorName, setSostenedorName] = useState(activeSchool.sostenedorName || '');
  const [rut, setRut] = useState(activeSchool.rut || '');
  const [website, setWebsite] = useState(activeSchool.website || '');
  const [contactEmail, setContactEmail] = useState(activeSchool.contactEmail);
  const [rbd, setRbd] = useState(activeSchool.rbd || '10234-8');
  const [directorName, setDirectorName] = useState(activeSchool.directorName || 'Patricia Troncoso Alarcón');
  const [address, setAddress] = useState(activeSchool.address || 'Av. Providencia 1420, Providencia, Santiago');
  const [billingAddress, setBillingAddress] = useState(activeSchool.billingAddress || '');
  const [phone, setPhone] = useState(activeSchool.phone || '+56 2 2456 7890');
  const [fundingType, setFundingType] = useState<SaasSchool['fundingType']>(activeSchool.fundingType || 'Particular Subvencionado');
  const [signatureEnabled, setSignatureEnabled] = useState(activeSchool.signatureEnabled ?? true);

  // New Corporative, Payment Representative, and Platform Representative fields
  const [giro, setGiro] = useState(activeSchool.giro || 'Servicios de Enseñanza Regular General para Enseñanza Básica y Media');
  const [correoSostenedor, setCorreoSostenedor] = useState(activeSchool.correoSostenedor || activeSchool.contactEmail || '');
  const [encargadoPagosName, setEncargadoPagosName] = useState(activeSchool.encargadoPagosName || '');
  const [encargadoPagosRut, setEncargadoPagosRut] = useState(activeSchool.encargadoPagosRut || '');
  const [encargadoPagosPhone, setEncargadoPagosPhone] = useState(activeSchool.encargadoPagosPhone || '');
  const [encargadoPagosEmail, setEncargadoPagosEmail] = useState(activeSchool.encargadoPagosEmail || '');
  const [encargadoPlataformaName, setEncargadoPlataformaName] = useState(activeSchool.encargadoPlataformaName || '');
  const [encargadoPlataformaRut, setEncargadoPlataformaRut] = useState(activeSchool.encargadoPlataformaRut || '');
  const [encargadoPlataformaPhone, setEncargadoPlataformaPhone] = useState(activeSchool.encargadoPlataformaPhone || '');
  const [encargadoPlataformaEmail, setEncargadoPlataformaEmail] = useState(activeSchool.encargadoPlataformaEmail || '');

  // Keep fields synchronized when activeSchool changes
  React.useEffect(() => {
    setSchoolName(activeSchool.name);
    setCorporation(activeSchool.corporation);
    setSostenedorName(activeSchool.sostenedorName || '');
    setRut(activeSchool.rut || '');
    setWebsite(activeSchool.website || '');
    setContactEmail(activeSchool.contactEmail);
    setRbd(activeSchool.rbd || '10234-8');
    setDirectorName(activeSchool.directorName || 'Patricia Troncoso Alarcón');
    setAddress(activeSchool.address || 'Av. Providencia 1420, Providencia, Santiago');
    setBillingAddress(activeSchool.billingAddress || '');
    setPhone(activeSchool.phone || '+56 2 2456 7890');
    setFundingType(activeSchool.fundingType || 'Particular Subvencionado');
    setSignatureEnabled(activeSchool.signatureEnabled ?? true);
    setGiro(activeSchool.giro || 'Servicios de Enseñanza Regular General para Enseñanza Básica y Media');
    setCorreoSostenedor(activeSchool.correoSostenedor || activeSchool.contactEmail || '');
    setEncargadoPagosName(activeSchool.encargadoPagosName || '');
    setEncargadoPagosRut(activeSchool.encargadoPagosRut || '');
    setEncargadoPagosPhone(activeSchool.encargadoPagosPhone || '');
    setEncargadoPagosEmail(activeSchool.encargadoPagosEmail || '');
    setEncargadoPlataformaName(activeSchool.encargadoPlataformaName || '');
    setEncargadoPlataformaRut(activeSchool.encargadoPlataformaRut || '');
    setEncargadoPlataformaPhone(activeSchool.encargadoPlataformaPhone || '');
    setEncargadoPlataformaEmail(activeSchool.encargadoPlataformaEmail || '');
  }, [
    activeSchool.id,
    activeSchool.name,
    activeSchool.corporation,
    activeSchool.sostenedorName,
    activeSchool.rut,
    activeSchool.website,
    activeSchool.contactEmail,
    activeSchool.rbd,
    activeSchool.directorName,
    activeSchool.address,
    activeSchool.billingAddress,
    activeSchool.phone,
    activeSchool.fundingType,
    activeSchool.signatureEnabled,
    activeSchool.giro,
    activeSchool.correoSostenedor,
    activeSchool.encargadoPagosName,
    activeSchool.encargadoPagosRut,
    activeSchool.encargadoPagosPhone,
    activeSchool.encargadoPagosEmail,
    activeSchool.encargadoPlataformaName,
    activeSchool.encargadoPlataformaRut,
    activeSchool.encargadoPlataformaPhone,
    activeSchool.encargadoPlataformaEmail
  ]);

  // Subscription Modular Selection State
  const [selectedModules, setSelectedModules] = useState<string[]>(activeSchool.contractedModules || []);
  const [selectedCampaignId, setSelectedCampaignId] = useState(activeSchool.campaignId || 'CAM-2026-REGULAR');

  React.useEffect(() => {
    const targetTab = forcedSubTab || initialSubTab;
    if (targetTab) {
      if (targetTab === 'suscripcion') {
        setSelectedModules(activeSchool.contractedModules || []);
        setSelectedCampaignId(activeSchool.campaignId || 'CAM-2026-REGULAR');
      } else if (targetTab === 'cierre-anio') {
        setClosureModulesToKeep(activeSchool.contractedModules || []);
      }
      setActiveSubTab(targetTab);
    }
  }, [forcedSubTab, initialSubTab, activeSchool.contractedModules, activeSchool.campaignId]);

  // PDF viewer state
  const [selectedBillForMockPdf, setSelectedBillForMockPdf] = useState<SaaSSubscriptionPayment | null>(null);

  // Filter payments for this specific school
  const filteredPayments = saasPayments.filter(p => p.schoolId === activeSchool.id);

  // ==========================================
  // CONFIGURACIÓN DE CALENDARIO ESCOLAR ANUAL
  // ==========================================
  const [selectedYear, setSelectedYear] = useState<number>(() => {
    const valObj = Number(selectedPeriod);
    return isNaN(valObj) ? 2026 : valObj;
  });

  useEffect(() => {
    if (selectedPeriod) {
      const valObj = Number(selectedPeriod);
      if (!isNaN(valObj)) {
        setSelectedYear(valObj);
      }
      setEditingPeriodYear(selectedPeriod);
    }
  }, [selectedPeriod]);

  const [selectedMonth, setSelectedMonth] = useState<number>(5); // 0-indexed: 5 = JUNIO
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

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

  const [workedDays, setWorkedDays] = useState<string[]>(() => {
    const stored = localStorage.getItem('school_calendar_worked_days_v2');
    return stored ? JSON.parse(stored) : ['LU', 'MA', 'MI', 'JU', 'VI'];
  });

  const [modalityWorkedDaysMap, setModalityWorkedDaysMap] = useState<Record<string, string[]>>(() => {
    const stored = localStorage.getItem('school_modality_worked_days');
    if (stored) {
      try { return JSON.parse(stored); } catch (e) {}
    }
    return {};
  });

  const [courseWorkedDaysMap, setCourseWorkedDaysMap] = useState<Record<string, string[]>>(() => {
    const stored = localStorage.getItem('school_course_worked_days');
    if (stored) {
      try { return JSON.parse(stored); } catch (e) {}
    }
    return {};
  });

  const [courseModalityMap, setCourseModalityMap] = useState<Record<string, string>>(() => {
    const stored = localStorage.getItem('school_course_modality_map');
    if (stored) {
      try {
        return JSON.parse(stored);
      } catch (e) {}
    }
    return {};
  });

  const getCourseModalityId = (course: any) => {
    if (courseModalityMap[course.id]) {
      return courseModalityMap[course.id];
    }
    // Heuristics based on course name
    const name = (course.name || '').toLowerCase();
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
    // Default options
    return 'basica_jec'; // Default to basic JEC
  };

  const handleAssignCourseToModality = (courseId: string, modalityId: string) => {
    if (isPeriodClosed) {
      alert('⚠️ Operación Denegada: No se puede cambiar la modalidad de los cursos porque el año escolar se encuentra cerrado.');
      return;
    }
    const updated = { ...courseModalityMap, [courseId]: modalityId };
    setCourseModalityMap(updated);
    localStorage.setItem('school_course_modality_map', JSON.stringify(updated));
  };

  const renderMonthlyParametersSection = () => {
    if (!periodParams || !setPeriodParams) return null;

    const MONTH_NAMES = [
      'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 
      'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
    ];

    const selectedParamSet = (periodParams[editingPeriodYear] || {
      period: editingPeriodYear,
      ufValue: 37950,
      utmValue: 66200,
      monthlyInterestRate: 1.5,
      baseFeePerStudentUF: 0.02,
      inflationAdjusmentPercent: 4.5
    }) as PeriodParameters;

    const rawMonthly = selectedParamSet.monthlyParams || {};
    const monthlyParamsMap: Record<string, MonthParameters> = {};

    MONTH_NAMES.forEach((m) => {
      if (rawMonthly[m]) {
        monthlyParamsMap[m] = rawMonthly[m];
      } else {
        const pUf = selectedParamSet.ufValue !== undefined ? selectedParamSet.ufValue : 38000;
        const pUtm = selectedParamSet.utmValue !== undefined ? selectedParamSet.utmValue : 66000;
        monthlyParamsMap[m] = {
          month: m,
          ufValue: pUf,
          utmValue: pUtm,
          carreraDocenteCLP: 1450000,
          ipcPercent: 0.3,
          cotizacionAFPPercent: 11.41,
          cotizacionSaludPercent: 7.0,
          sueldoMinimoCLP: 500000,
          useValueCLP: 110000,
          copagoCLP: 45000,
          customParams: {}
        };
      }
    });

    const activeMonthData = monthlyParamsMap[selectedEditingMonth] || {
      month: selectedEditingMonth,
      ufValue: selectedParamSet.ufValue || 38000,
      utmValue: selectedParamSet.utmValue || 66050,
      carreraDocenteCLP: 1450000,
      ipcPercent: 0.3,
      cotizacionAFPPercent: 11.41,
      cotizacionSaludPercent: 7.0,
      sueldoMinimoCLP: 500000,
      useValueCLP: 110000,
      copagoCLP: 45000,
      customParams: {}
    };

    const handleMonthlyValueChange = (monthName: string, field: keyof MonthParameters, val: any) => {
      const updatedMonths = {
        ...rawMonthly,
        [monthName]: {
          ...(monthlyParamsMap[monthName] || {
            month: monthName,
            ufValue: selectedParamSet.ufValue || 38000,
            utmValue: selectedParamSet.utmValue || 66000,
            carreraDocenteCLP: 1450000,
            ipcPercent: 0.3,
            cotizacionAFPPercent: 11.41,
            cotizacionSaludPercent: 7.0,
            sueldoMinimoCLP: 500000,
            useValueCLP: 110000,
            copagoCLP: 45000,
            customParams: {}
          }),
          [field]: val
        }
      };

      const updatedParam: PeriodParameters = {
        ...selectedParamSet,
        monthlyParams: updatedMonths
      };

      const updated = {
        ...periodParams,
        [editingPeriodYear]: updatedParam
      };

      setPeriodParams(updated);
      localStorage.setItem('school_period_parameters', JSON.stringify(updated));
    };

    const handleAddCustomParam = (name: string, value: any, type: 'currency' | 'percent' | 'number' | 'text') => {
      if (!name.trim()) return;
      const cleanKey = name.trim();
      const currentMonth = monthlyParamsMap[selectedEditingMonth] || {
        month: selectedEditingMonth,
        ufValue: selectedParamSet.ufValue || 38000,
        utmValue: selectedParamSet.utmValue || 66050,
        carreraDocenteCLP: 1450000,
        ipcPercent: 0.3,
        cotizacionAFPPercent: 11.41,
        cotizacionSaludPercent: 7.0,
        sueldoMinimoCLP: 500000,
        useValueCLP: 110000,
        copagoCLP: 45000,
        customParams: {}
      };

      const currentCustoms = currentMonth.customParams || {};
      const updatedCustoms = {
        ...currentCustoms,
        [cleanKey]: { label: cleanKey, value, type }
      };

      const updatedMonths = {
        ...rawMonthly,
        [selectedEditingMonth]: {
          ...currentMonth,
          customParams: updatedCustoms
        }
      };

      const updatedParam: PeriodParameters = {
        ...selectedParamSet,
        monthlyParams: updatedMonths
      };

      const updated = {
        ...periodParams,
        [editingPeriodYear]: updatedParam
      };

      setPeriodParams(updated);
      localStorage.setItem('school_period_parameters', JSON.stringify(updated));

      // Reset form inputs
      setNewCustomParamName('');
      setNewCustomParamValue('');
      setIsAddingCustomParam(false);
    };

    const handleRemoveCustomParam = (key: string) => {
      const currentMonth = monthlyParamsMap[selectedEditingMonth];
      if (!currentMonth) return;

      const currentCustoms = { ...(currentMonth.customParams || {}) };
      delete currentCustoms[key];

      const updatedMonths = {
        ...rawMonthly,
        [selectedEditingMonth]: {
          ...currentMonth,
          customParams: currentCustoms
        }
      };

      const updatedParam: PeriodParameters = {
        ...selectedParamSet,
        monthlyParams: updatedMonths
      };

      const updated = {
        ...periodParams,
        [editingPeriodYear]: updatedParam
      };

      setPeriodParams(updated);
      localStorage.setItem('school_period_parameters', JSON.stringify(updated));
    };

    const handleUpdateCustomParamValue = (key: string, value: any) => {
      const currentMonth = monthlyParamsMap[selectedEditingMonth];
      if (!currentMonth) return;

      const currentCustoms = { ...(currentMonth.customParams || {}) };
      if (currentCustoms[key]) {
        currentCustoms[key] = {
          ...currentCustoms[key],
          value: value
        };
      }

      const updatedMonths = {
        ...rawMonthly,
        [selectedEditingMonth]: {
          ...currentMonth,
          customParams: currentCustoms
        }
      };

      const updatedParam: PeriodParameters = {
        ...selectedParamSet,
        monthlyParams: updatedMonths
      };

      const updated = {
        ...periodParams,
        [editingPeriodYear]: updatedParam
      };

      setPeriodParams(updated);
      localStorage.setItem('school_period_parameters', JSON.stringify(updated));
    };

    return (
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-6 font-sans text-left mt-6" id="seccion-parametros-mensuales-wrapper">
        <div className="border-b pb-3 flex flex-col md:flex-row justify-between items-start md:items-center gap-3 border-slate-100">
          <div>
            <h4 className="font-extrabold text-slate-900 text-sm flex items-center gap-1.5 uppercase tracking-wider">
              <Sliders className="w-5 h-5 text-indigo-650" />
              Módulo: Parámetros del Período / Año Académico
            </h4>
            <p className="text-[11px] text-slate-500 mt-0.5 font-sans leading-relaxed">
              Establezca y audite los factores económicos, previsionales e indicadores de facturación del establecimiento escolar para el año {editingPeriodYear}.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Elegir Período:</span>
            <select
              value={editingPeriodYear || ''}
              onChange={(e) => setEditingPeriodYear(e.target.value)}
              className="text-xs font-black bg-slate-50 border border-slate-300 rounded-lg p-2 focus:ring-1 focus:ring-indigo-500 cursor-pointer"
            >
              {Object.keys(periodParams || {}).sort().reverse().map((yr) => (
                <option key={yr} value={yr}>📅 Período Escolar: {yr} ({periodParams?.[yr]?.status || 'Abierto'})</option>
              ))}
            </select>
          </div>
        </div>

        {/* Month Selector Carousel Grid */}
        <div className="space-y-2">
          <label className="text-[11px] font-black uppercase text-slate-500 tracking-wider block">
            Selección Mensual de Facturación y Remuneraciones:
          </label>
          <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-12 gap-1.5">
            {MONTH_NAMES.map((m) => {
              const isSelected = selectedEditingMonth === m;
              const hasDataRecord = !!rawMonthly[m];

              return (
                <button
                  key={m}
                  type="button"
                  onClick={() => setSelectedEditingMonth(m)}
                  className={`py-2 px-1 text-[10px] font-black text-center rounded-lg border-2 cursor-pointer transition-all flex flex-col items-center justify-center leading-none ${
                    isSelected
                      ? 'bg-indigo-600 border-indigo-600 text-white shadow-xs scale-102 font-bold'
                      : 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-700 hover:text-slate-900'
                  }`}
                >
                  <span>{m.substring(0, 3).toUpperCase()}</span>
                  <span className={`w-1.5 h-1.5 rounded-full mt-1 ${hasDataRecord ? (isSelected ? 'bg-amber-300' : 'bg-indigo-600') : 'bg-slate-300'}`} />
                </button>
              );
            })}
          </div>
        </div>

        {activeMonthData && (
          <div className="space-y-6">
            
            {/* SaaS central control banner */}
            <div className="bg-slate-50 border border-slate-250 p-4.5 rounded-2xl flex items-start gap-3.5 shadow-3xs leading-relaxed text-slate-700">
              <div className="p-2.5 bg-slate-200 text-slate-800 rounded-xl">
                <ShieldCheck className="w-5.5 h-5.5" />
              </div>
              <div className="space-y-1.5 flex-1">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="text-[10px] font-black uppercase text-indigo-755 bg-indigo-50 border border-indigo-200 px-2 py-0.5 rounded-md">
                    🔒 Control SaaS Centralizado
                  </span>
                  <span className="text-[10px] font-black uppercase text-emerald-755 bg-emerald-50 border border-emerald-250 px-2 py-0.5 rounded-md">
                    ✔️ Solo Lectura Sincronizada
                  </span>
                </div>
                <h5 className="text-xs font-extrabold text-slate-900 uppercase tracking-tight">
                  Parámetros Regulados por la Administración General
                </h5>
                <p className="text-[11px] text-slate-500 font-medium">
                  Para fines de consistencia tributaria, laboral y de subvenciones oficiales (MINEDUC/Superintendencia), todo el set de parámetros y factores económicos de <strong className="text-slate-800">ZenClass</strong> es de sólo lectura para los colegios. Solo pueden ser agregados, editados o eliminados centralmente por el administrador desde la Consola SaaS corporativa.
                </p>
              </div>
            </div>

            {/* 1. PARÁMETROS DE SUBVENCIONES */}
            <div className="bg-emerald-50/10 p-5 rounded-2xl border border-emerald-200 bg-gradient-to-br from-white to-emerald-50/5 space-y-4">
              <div className="flex items-center gap-2 border-b pb-2.5 border-dashed border-emerald-200">
                <span className="p-1 px-1.5 bg-emerald-50 text-emerald-700 rounded-lg text-xs font-black">Subvenciones</span>
                <h5 className="text-xs font-extrabold text-slate-850 uppercase tracking-wider">
                  📊 Parámetros de Subvenciones y Financiamiento Estatal ({selectedEditingMonth})
                </h5>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5 p-3.5 rounded-xl border border-slate-150 bg-slate-50/50 shadow-3xs">
                  <label className="text-[10.5px] font-bold text-slate-600 block">
                    Subvención de Referencia USE ($ CLP):
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      disabled
                      value={activeMonthData.useValueCLP ? `$ ${activeMonthData.useValueCLP.toLocaleString('es-CL')}` : '$ 0'}
                      className="w-full text-xs font-black font-mono bg-slate-100 border border-slate-205 rounded-lg px-3 py-2 text-slate-500 cursor-not-allowed"
                    />
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 font-mono text-[9px] font-black text-slate-400 uppercase tracking-wider bg-slate-200/50 px-1.5 py-0.5 rounded">USE</span>
                  </div>
                </div>

                <div className="space-y-1.5 p-3.5 rounded-xl border border-slate-150 bg-slate-50/50 shadow-3xs">
                  <label className="text-[10.5px] font-bold text-slate-606 block">
                    Copago Mensual Máximo Sostenedor ($ CLP):
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      disabled
                      value={activeMonthData.copagoCLP ? `$ ${activeMonthData.copagoCLP.toLocaleString('es-CL')}` : '$ 0'}
                      className="w-full text-xs font-black font-mono bg-slate-100 border border-slate-205 rounded-lg px-3 py-2 text-slate-500 cursor-not-allowed"
                    />
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 font-mono text-[9px] font-black text-slate-400 uppercase tracking-wider bg-slate-200/50 px-1.5 py-0.5 rounded">CLP</span>
                  </div>
                </div>
              </div>
            </div>

            {/* 2. INDICADORES PREVISIONALES */}
            <div className="bg-indigo-50/10 p-5 rounded-2xl border border-indigo-200 bg-gradient-to-br from-white to-indigo-50/5 space-y-4">
              <div className="flex items-center gap-2 border-b pb-2.5 border-dashed border-indigo-200">
                <span className="p-1 px-1.5 bg-indigo-50 text-indigo-700 rounded-lg text-xs font-black">Previsionales</span>
                <h5 className="text-xs font-extrabold text-slate-850 uppercase tracking-wider">
                  📈 Indicadores Previsionales y Económicos Nacionales ({selectedEditingMonth})
                </h5>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                <div className="space-y-1.5 p-3 rounded-xl border border-slate-200 bg-slate-50/5 shadow-3xs">
                  <label className="text-[10.5px] font-bold text-slate-600 block">Valor Mensual UF ($ CLP):</label>
                  <input
                    type="text"
                    disabled
                    value={activeMonthData.ufValue ? `$ ${activeMonthData.ufValue.toLocaleString('es-CL')}` : '$ 0'}
                    className="w-full text-xs font-black font-mono bg-slate-100 border border-slate-200 rounded-lg px-3 py-2 text-slate-500 cursor-not-allowed font-mono"
                  />
                </div>

                <div className="space-y-1.5 p-3 rounded-xl border border-slate-200 bg-slate-50/5 shadow-3xs">
                  <label className="text-[10.5px] font-bold text-slate-600 block">Valor Mensual UTM ($ CLP):</label>
                  <input
                    type="text"
                    disabled
                    value={activeMonthData.utmValue ? `$ ${activeMonthData.utmValue.toLocaleString('es-CL')}` : '$ 0'}
                    className="w-full text-xs font-black font-mono bg-slate-100 border border-slate-200 rounded-lg px-3 py-2 text-slate-500 cursor-not-allowed font-mono"
                  />
                </div>

                <div className="space-y-1.5 p-3 rounded-xl border border-slate-200 bg-slate-50/5 shadow-3xs">
                  <label className="text-[10.5px] font-bold text-slate-600 block">Sueldo Mínimo Legal Chile ($):</label>
                  <input
                    type="text"
                    disabled
                    value={activeMonthData.sueldoMinimoCLP ? `$ ${activeMonthData.sueldoMinimoCLP.toLocaleString('es-CL')}` : '$ 0'}
                    className="w-full text-xs font-black font-mono bg-slate-100 border border-slate-200 rounded-lg px-3 py-2 text-slate-500 cursor-not-allowed font-mono"
                  />
                </div>

                <div className="space-y-1.5 p-3 rounded-xl border border-slate-200 bg-slate-50/5 shadow-3xs">
                  <label className="text-[10.5px] font-bold text-slate-600 block">Sueldo Base Carrera Docente ($):</label>
                  <input
                    type="text"
                    disabled
                    value={activeMonthData.carreraDocenteCLP ? `$ ${activeMonthData.carreraDocenteCLP.toLocaleString('es-CL')}` : '$ 0'}
                    className="w-full text-xs font-black font-mono bg-slate-100 border border-slate-200 rounded-lg px-3 py-2 text-slate-500 cursor-not-allowed font-mono"
                  />
                </div>

                <div className="space-y-1.5 p-3 rounded-xl border border-slate-200 bg-slate-50/5 shadow-3xs">
                  <label className="text-[10.5px] font-bold text-slate-600 block">Variación IPC Reajuste (%):</label>
                  <input
                    type="text"
                    disabled
                    value={activeMonthData.ipcPercent ? `${activeMonthData.ipcPercent} %` : '0 %'}
                    className="w-full text-xs font-black font-mono bg-slate-100 border border-slate-200 rounded-lg px-3 py-2 text-slate-500 cursor-not-allowed font-mono"
                  />
                </div>

                <div className="space-y-1.5 p-3 rounded-xl border border-slate-200 bg-slate-50/5 shadow-3xs">
                  <label className="text-[10.5px] font-bold text-slate-600 block">Cotización AFP Promed. (%):</label>
                  <input
                    type="text"
                    disabled
                    value={activeMonthData.cotizacionAFPPercent ? `${activeMonthData.cotizacionAFPPercent} %` : '0 %'}
                    className="w-full text-xs font-black font-mono bg-slate-100 border border-slate-200 rounded-lg px-3 py-2 text-slate-500 cursor-not-allowed font-mono"
                  />
                </div>

                <div className="space-y-1.5 p-3 rounded-xl border border-slate-200 bg-slate-50/5 shadow-3xs">
                  <label className="text-[10.5px] font-bold text-slate-600 block">Cotización Fonasa/Salud (%):</label>
                  <input
                    type="text"
                    disabled
                    value={activeMonthData.cotizacionSaludPercent ? `${activeMonthData.cotizacionSaludPercent} %` : '0 %'}
                    className="w-full text-xs font-black font-mono bg-slate-100 border border-slate-200 rounded-lg px-3 py-2 text-slate-500 cursor-not-allowed font-mono"
                  />
                </div>
              </div>
            </div>

            {/* 3. PARÁMETROS PERSONALIZADOS */}
            <div className="bg-amber-50/10 p-5 rounded-2xl border border-amber-200 bg-gradient-to-br from-white to-amber-50/5 space-y-4">
              <div className="flex justify-between items-center border-b pb-2.5 border-dashed border-amber-200">
                <div className="flex items-center gap-2">
                  <span className="p-1 px-1.5 bg-amber-50 text-amber-700 rounded-lg text-xs font-black border border-amber-200">Personalizados</span>
                  <h5 className="text-xs font-extrabold text-slate-850 uppercase tracking-wider">
                    🛠️ Parámetros Adicionales Activos Sincronizados ({selectedEditingMonth})
                  </h5>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                {Object.keys(activeMonthData.customParams || {}).map((paramName) => {
                  const paramInfo = (activeMonthData.customParams || {})[paramName];
                  if (!paramInfo) return null;

                  return (
                    <div key={paramName} className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/30 flex flex-col justify-between space-y-3.5 text-xs">
                      <div>
                        <p className="text-[9px] font-black uppercase text-slate-400 font-mono tracking-wide leading-none">
                          {paramInfo.type === 'currency' ? 'Monto Dinero' : paramInfo.type === 'percent' ? 'Porcentaje' : 'Variable'}
                        </p>
                        <h6 className="font-extrabold text-xs text-slate-800 tracking-tight mt-1 leading-tight">
                          {paramInfo.label}
                        </h6>
                      </div>

                      <div className="relative">
                        <input
                          type="text"
                          disabled
                          value={paramInfo.type === 'currency' ? `$ ${Number(paramInfo.value).toLocaleString('es-CL')}` : paramInfo.type === 'percent' ? `${paramInfo.value} %` : paramInfo.value}
                          className="w-full text-xs font-mono font-black bg-slate-100 border border-slate-200 rounded-lg px-3 py-1.5 text-slate-500 cursor-not-allowed"
                        />
                      </div>
                    </div>
                  );
                })}

                {Object.keys(activeMonthData.customParams || {}).length === 0 && (
                  <div className="col-span-1 sm:col-span-2 md:col-span-3 text-center py-6 text-slate-400 font-medium bg-slate-50 border border-dashed border-slate-200 rounded-xl leading-relaxed text-[11px]">
                    💡 No hay asignaciones o constantes dinámicas personalizadas configuradas por SaaS para este mes.
                  </div>
                )}
              </div>
            </div>

          </div>
        )}

        <div className="bg-amber-50/50 p-3.5 rounded-xl border border-dashed border-amber-200 text-[10.5px] text-slate-600 leading-relaxed font-sans">
          💡 <strong>¿Cómo afecta al cálculo?</strong> Las fórmulas de facturación toman estos valores dinámicos del almacenamiento local de ZenClass, permitiendo liquidar aranceles, subvenciones estatales, reajustes e imponibles de remuneraciones con las respectivas tasas vigentes.
        </div>
      </div>
    );
  };

  const handleCreateTestCourse = (modId: string) => {
    try {
      const targetJornada = modId === 'adultos_epja' ? 'Noche' : modId === 'parvularia' ? 'Mañana' : 'Jornada Completa';

      if (!onUpdateCourses || !courses) {
        // Direct local storage backup if callbacks are somehow bypassed
        const raw = localStorage.getItem('school_courses');
        const currentList: Course[] = raw ? JSON.parse(raw) : [];
        const nameInput = window.prompt("Ingrese el nombre del nuevo curso (Ej: 3° Básico A, Kinder B, I° Medio B):");
        if (!nameInput) return;
        const cleanName = nameInput.trim();
        if (!cleanName) return;

        if (currentList.some(c => c.name.toLowerCase() === cleanName.toLowerCase())) {
          alert(`❌ ERROR: El curso "${cleanName}" ya está creado anteriormente en el establecimiento.`);
          return;
        }

        // Rooms handling
        let assignedRoom: string | undefined = undefined;
        let assignedRoomCapacity: number | undefined = undefined;
        const roomsRaw = localStorage.getItem('infra_classrooms');
        const rooms = roomsRaw ? JSON.parse(roomsRaw) : [];
        if (rooms.length > 0) {
          const roomPromptText = `Se han detectado salas en el sistema. Ingrese el NOMBRE EXACTO de la sala que desea asignar:\nSalas disponibles: ${rooms.map((r: any) => `"${r.name}" (Aforo: ${r.capacity})`).join(', ')}`;
          const roomInput = window.prompt(roomPromptText);
          if (!roomInput) {
            alert("❌ ERROR: El curso debe tener una sala asignada.");
            return;
          }
          const cleanRoomInput = roomInput.trim();
          const foundRoom = rooms.find((r: any) => r.name.toLowerCase() === cleanRoomInput.toLowerCase());
          if (!foundRoom) {
            alert(`❌ ERROR: La sala "${cleanRoomInput}" no existe en el sistema. El curso debe asignarse a una sala real.`);
            return;
          }
          assignedRoom = foundRoom.name;
          assignedRoomCapacity = foundRoom.capacity;
        }

        if (assignedRoom) {
          const conflictingCourse = currentList.find(c => 
            c.assignedRoom && 
            c.assignedRoom.toLowerCase() === assignedRoom.toLowerCase() && 
            c.jornada === targetJornada
          );
          if (conflictingCourse) {
            const confirmCombined = window.confirm(
              `⚠️ ALERTA: La sala de clases "${assignedRoom}" ya está siendo utilizada por el curso "${conflictingCourse.name}" en la jornada "${targetJornada}".\n\n` +
              `¿Desea asignar este curso como un CURSO COMBINADO (ambos cursos compartiendo la misma sala en la misma jornada)?`
            );
            if (!confirmCombined) {
              alert("❌ ERROR: La sala ya está utilizada en esta jornada por otro curso. No se puede duplicar el uso de sala a menos que se declare como Curso Combinado.");
              return;
            }
          }
        }

        const newCourse: Course = {
          id: `CUR-${Math.floor(100 + Math.random() * 900)}`,
          name: cleanName,
          jornada: targetJornada,
          assignedRoom,
          assignedRoomCapacity
        };

        const nextCourses = [...currentList, newCourse];
        localStorage.setItem('school_courses', JSON.stringify(nextCourses));
        const nextMap = { ...courseModalityMap, [newCourse.id]: modId };
        setCourseModalityMap(nextMap);
        localStorage.setItem('school_course_modality_map', JSON.stringify(nextMap));
        
        alert(`✅ ¡CURSO AGREGADO EXITOSAMENTE!\n\n• Curso: ${cleanName}\n• Jornada: ${targetJornada}\n• Sala: ${assignedRoom || 'Sin sala'}`);
        setSuccessMessage(`Curso "${cleanName}" creado y asignado con éxito a esta modalidad.`);
        setTimeout(() => { setSuccessMessage(null); window.location.reload(); }, 2000);
        return;
      }

      const nameInput = window.prompt("Ingrese el nombre del nuevo curso (Ej: 3° Básico A, Kinder B, I° Medio B):");
      if (!nameInput) return;
      const cleanName = nameInput.trim();
      if (!cleanName) return;

      if (courses.some(c => c.name.toLowerCase() === cleanName.toLowerCase())) {
        alert(`❌ ERROR: El curso "${cleanName}" ya está creado anteriormente en el establecimiento.`);
        return;
      }

      // Rooms handling
      let assignedRoom: string | undefined = undefined;
      let assignedRoomCapacity: number | undefined = undefined;
      const roomsRaw = localStorage.getItem('infra_classrooms');
      const rooms = roomsRaw ? JSON.parse(roomsRaw) : [];
      if (rooms.length > 0) {
        const roomPromptText = `Se han detectado salas en el sistema. Ingrese el NOMBRE EXACTO de la sala que desea asignar:\nSalas disponibles: ${rooms.map((r: any) => `"${r.name}" (Aforo: ${r.capacity})`).join(', ')}`;
        const roomInput = window.prompt(roomPromptText);
        if (!roomInput) {
          alert("❌ ERROR: El curso debe tener una sala asignada.");
          return;
        }
        const cleanRoomInput = roomInput.trim();
        const foundRoom = rooms.find((r: any) => r.name.toLowerCase() === cleanRoomInput.toLowerCase());
        if (!foundRoom) {
          alert(`❌ ERROR: La sala "${cleanRoomInput}" no existe en el sistema. El curso debe asignarse a una sala real.`);
          return;
        }
        assignedRoom = foundRoom.name;
        assignedRoomCapacity = foundRoom.capacity;
      }

      if (assignedRoom) {
        const conflictingCourse = courses.find(c => 
          c.assignedRoom && 
          c.assignedRoom.toLowerCase() === assignedRoom.toLowerCase() && 
          c.jornada === targetJornada
        );
        if (conflictingCourse) {
          const confirmCombined = window.confirm(
            `⚠️ ALERTA: La sala de clases "${assignedRoom}" ya está siendo utilizada por el curso "${conflictingCourse.name}" en la jornada "${targetJornada}".\n\n` +
            `¿Desea asignar este curso como un CURSO COMBINADO (ambos cursos compartiendo la misma sala en la misma jornada)?`
          );
          if (!confirmCombined) {
            alert("❌ ERROR: La sala ya está utilizada en esta jornada por otro curso. No se puede duplicar el uso de sala a menos que se declare como Curso Combinado.");
            return;
          }
        }
      }

      const newCourse: Course = {
        id: `CUR-${Math.floor(100 + Math.random() * 900)}`,
        name: cleanName,
        jornada: targetJornada,
        assignedRoom,
        assignedRoomCapacity
      };

      const nextCourses = [...courses, newCourse];
      onUpdateCourses(nextCourses);
      localStorage.setItem('school_courses', JSON.stringify(nextCourses));

      const nextMap = { ...courseModalityMap, [newCourse.id]: modId };
      setCourseModalityMap(nextMap);
      localStorage.setItem('school_course_modality_map', JSON.stringify(nextMap));

      alert(`✅ ¡CURSO AGREGADO EXITOSAMENTE!\n\n• Curso: ${cleanName}\n• Jornada: ${targetJornada}\n• Sala: ${assignedRoom || 'Sin sala'}`);
      setSuccessMessage(`Curso "${cleanName}" creado y asignado con éxito a esta modalidad.`);
      setTimeout(() => setSuccessMessage(null), 3000);
    } catch (err: any) {
      alert(`❌ ERROR AL CREAR CURSO: Ocurrió un problema inesperado: ${err.message || err}`);
    }
  };

  const [modalities, setModalities] = useState<any[]>(() => {
    const defaultModalities = [
      { id: 'parvularia', name: 'Educación Parvularia / Infantil', active: true, start: '2026-03-02', end: '2026-12-11', weeks: 38, vacationStart: '2026-07-13', vacationEnd: '2026-07-24', vacationStart2: '2026-09-07', vacationEnd2: '2026-09-11', suspendDay: '2026-09-11', recoverDay: '2026-09-26', allowSaturday: false, allowSunday: false },
      { id: 'basica_jec', name: 'Educación Básica Regular (con Jornada Completa)', active: true, start: '2026-03-02', end: '2026-12-18', weeks: 38, vacationStart: '2026-07-13', vacationEnd: '2026-07-24', vacationStart2: '2026-09-07', vacationEnd2: '2026-09-11', suspendDay: '2026-09-11', recoverDay: '2026-09-26', allowSaturday: false, allowSunday: false },
      { id: 'basica_sin_jec', name: 'Educación Básica Regular (sin Jornada Completa)', active: false, start: '2026-03-02', end: '2026-12-25', weeks: 40, vacationStart: '2026-07-13', vacationEnd: '2026-07-24', vacationStart2: '2026-09-07', vacationEnd2: '2026-09-11', suspendDay: '2026-09-11', recoverDay: '2026-09-26', allowSaturday: false, allowSunday: false },
      { id: 'media_hc', name: 'Educación Media Humanístico-Científica', active: true, start: '2026-03-02', end: '2026-11-27', weeks: 38, vacationStart: '2026-07-13', vacationEnd: '2026-07-24', vacationStart2: '2026-09-07', vacationEnd2: '2026-09-11', suspendDay: '2026-09-11', recoverDay: '2026-09-26', allowSaturday: false, allowSunday: false },
      { id: 'media_tp', name: 'Educación Media Técnico-Profesional', active: false, start: '2026-03-02', end: '2026-11-27', weeks: 38, vacationStart: '2026-07-13', vacationEnd: '2026-07-24', vacationStart2: '2026-09-07', vacationEnd2: '2026-09-11', suspendDay: '2026-09-11', recoverDay: '2026-09-26', allowSaturday: false, allowSunday: false },
      { id: 'adultos_epja', name: 'Educación de Adultos (EPJA)', active: false, start: '2026-03-02', end: '2026-11-20', weeks: 36, vacationStart: '2026-07-13', vacationEnd: '2026-07-24', vacationStart2: '2026-09-07', vacationEnd2: '2026-09-11', suspendDay: '2026-09-11', recoverDay: '2026-09-26', allowSaturday: false, allowSunday: false }
    ];
    const stored = localStorage.getItem('school_calendar_modalities_v2');
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed.map((m: any) => ({
            ...m,
            vacationStart: m.vacationStart || '2026-07-13',
            vacationEnd: m.vacationEnd || '2026-07-24',
            vacationStart2: m.vacationStart2 || '2026-09-07',
            vacationEnd2: m.vacationEnd2 || '2026-09-11',
            suspendDay: m.suspendDay || '2026-09-11',
            recoverDay: m.recoverDay || '2026-09-26',
            allowSaturday: m.allowSaturday !== undefined ? m.allowSaturday : false,
            allowSunday: m.allowSunday !== undefined ? m.allowSunday : false
          }));
        }
      } catch (e) {
        // Fallback to default
      }
    }
    return defaultModalities;
  });

  const [calendarConfigTab, setCalendarConfigTab] = useState<'estructura' | 'modalidades' | 'feriados'>('estructura');
  const [academicModel, setAcademicModel] = useState<'Semestral' | 'Trimestral'>(() => {
    return (localStorage.getItem('school_academic_model') as 'Semestral' | 'Trimestral') || 'Semestral';
  });

  const calculateWeeks = (start: string, end: string, vacStart?: string, vacEnd?: string, vacStart2?: string, vacEnd2?: string) => {
    if (!start || !end) return 0;
    const startDate = new Date(start);
    const endDate = new Date(end);
    if (isNaN(startDate.getTime()) || isNaN(endDate.getTime())) return 0;

    let diffInDays = Math.floor((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24));

    // Subtract vacation days if valid
    if (vacStart && vacEnd) {
      const vStart = new Date(vacStart);
      const vEnd = new Date(vacEnd);
      if (!isNaN(vStart.getTime()) && !isNaN(vEnd.getTime()) && vEnd >= vStart) {
        const vacDays = Math.floor((vEnd.getTime() - vStart.getTime()) / (1000 * 60 * 60 * 24)) + 1;
        diffInDays = Math.max(0, diffInDays - vacDays);
      }
    }

    // Subtract second vacation days block if Trimestral and valid
    if (academicModel === 'Trimestral' && vacStart2 && vacEnd2) {
      const vStart2 = new Date(vacStart2);
      const vEnd2 = new Date(vacEnd2);
      if (!isNaN(vStart2.getTime()) && !isNaN(vEnd2.getTime()) && vEnd2 >= vStart2) {
        const vacDays2 = Math.floor((vEnd2.getTime() - vStart2.getTime()) / (1000 * 60 * 60 * 24)) + 1;
        diffInDays = Math.max(0, diffInDays - vacDays2);
      }
    }

    return Math.max(0, Math.floor(diffInDays / 7));
  };

  // Modality handlers
  const updateModality = (idx: number, updates: Partial<any>) => {
    const updated = [...modalities];
    const current = { ...updated[idx], ...updates };
    
    // Automatically calculate weeks
    current.weeks = calculateWeeks(
      current.start, 
      current.end, 
      current.vacationStart, 
      current.vacationEnd,
      current.vacationStart2,
      current.vacationEnd2
    );
    
    updated[idx] = current;
    setModalities(updated);
  };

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

  // States to easily configure toggled/custom days
  const [customDayDate, setCustomDayDate] = useState<string>('2026-12-14');
  const [customDayType, setCustomDayType] = useState<'Feriado' | 'Vacaciones' | 'Clase a Recuperar' | 'Clases Suspendidas' | 'Recuperación Fin de Año'>('Feriado');
  const [customDayTitle, setCustomDayTitle] = useState<string>('');
  const [customDayScope, setCustomDayScope] = useState<'todos' | 'curso' | 'modalidad'>('todos');
  const [customDayCourseId, setCustomDayCourseId] = useState<string>('');
  const [customDayModalityId, setCustomDayModalityId] = useState<string>('');

  // Enhanced state variables for Chilean regulations & easy usability
  const [customDayCategory, setCustomDayCategory] = useState<'feriado_ley' | 'suspension_programada' | 'fuerza_mayor' | 'recuperacion'>('feriado_ley');
  const [customDayIsWorked, setCustomDayIsWorked] = useState<boolean>(false);
  const [customDayRexNumber, setCustomDayRexNumber] = useState<string>('');
  const [customDayRexDate, setCustomDayRexDate] = useState<string>('');
  const [customDayRexIssuer, setCustomDayRexIssuer] = useState<string>('');
  const [customDayFileName, setCustomDayFileName] = useState<string>('');
  const [customDayFileDragging, setCustomDayFileDragging] = useState<boolean>(false);
  const [dayToConfirmDelete, setDayToConfirmDelete] = useState<any | null>(null);
  const [showDeleteAllConfirm, setShowDeleteAllConfirm] = useState<boolean>(false);
  const [previewingDayDoc, setPreviewingDayDoc] = useState<any | null>(null);

  // Sostenedor local proxy for calendarDays state
  const [localCalendarDays, setLocalCalendarDays] = useState<any[]>(() => {
    const stored = localStorage.getItem('school_calendar_days');
    return stored ? JSON.parse(stored) : [];
  });
  
  const [modalitiesConfigs, setModalitiesConfigs] = useState<ModalityConfig[]>(() => {
    const stored = localStorage.getItem('school_modalities_configs');
    return stored ? JSON.parse(stored) : [];
  });

  const [selectedCourseId, setSelectedCourseId] = useState<string>('todos');



  const calendarDays = propsCalendarDays || localCalendarDays;
  const setCalendarDays = (updateFnOrValue: any) => {
    if (propsSetCalendarDays) {
      propsSetCalendarDays(updateFnOrValue);
    } else {
      if (typeof updateFnOrValue === 'function') {
        setLocalCalendarDays(prev => {
          const res = updateFnOrValue(prev);
          localStorage.setItem('school_calendar_days', JSON.stringify(res));
          if (selectedPeriod) {
            localStorage.setItem(`school_calendar_days_${selectedPeriod}`, JSON.stringify(res));
          }
          return res;
        });
      } else {
        setLocalCalendarDays(updateFnOrValue);
        localStorage.setItem('school_calendar_days', JSON.stringify(updateFnOrValue));
        if (selectedPeriod) {
          localStorage.setItem(`school_calendar_days_${selectedPeriod}`, JSON.stringify(updateFnOrValue));
        }
      }
    }
  };

  React.useEffect(() => {
    if (!selectedPeriod) return;
    const yearStr = selectedPeriod;
    const valObj = Number(selectedPeriod);
    if (!isNaN(valObj)) {
      setSelectedYear(valObj);
    }
    setEditingPeriodYear(selectedPeriod);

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

    // 2. modalityWorkedDaysMap
    const storedModWorkedDays = localStorage.getItem(`school_modality_worked_days_${yearStr}`);
    if (storedModWorkedDays) {
      setModalityWorkedDaysMap(JSON.parse(storedModWorkedDays));
    } else {
      setModalityWorkedDaysMap({});
    }

    // 3. courseWorkedDaysMap
    const storedCourseWorkedDays = localStorage.getItem(`school_course_worked_days_${yearStr}`);
    if (storedCourseWorkedDays) {
      setCourseWorkedDaysMap(JSON.parse(storedCourseWorkedDays));
    } else {
      setCourseWorkedDaysMap({});
    }

    // 4. modalities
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
        { id: 'parvularia', name: 'Educación Parvularia / Infantil', active: true, start: repY('2026-03-02'), end: repY('2026-12-11'), weeks: 38, vacationStart: repY('2026-07-13'), vacationEnd: repY('2026-07-24'), vacationStart2: repY('2026-09-07'), vacationEnd2: repY('2026-09-11'), suspendDay: repY('2026-09-11'), recoverDay: repY('2026-09-26'), allowSaturday: false, allowSunday: false },
        { id: 'basica_jec', name: 'Educación Básica Regular (con Jornada Completa)', active: true, start: repY('2026-03-02'), end: repY('2026-12-18'), weeks: 38, vacationStart: repY('2026-07-13'), vacationEnd: repY('2026-07-24'), vacationStart2: repY('2026-09-07'), vacationEnd2: repY('2026-09-11'), suspendDay: repY('2026-09-11'), recoverDay: repY('2026-09-26'), allowSaturday: false, allowSunday: false },
        { id: 'basica_sin_jec', name: 'Educación Básica Regular (sin Jornada Completa)', active: false, start: repY('2026-03-02'), end: repY('2026-12-25'), weeks: 40, vacationStart: repY('2026-07-13'), vacationEnd: repY('2026-07-24'), vacationStart2: repY('2026-09-07'), vacationEnd2: repY('2026-09-11'), suspendDay: repY('2026-09-11'), recoverDay: repY('2026-09-26'), allowSaturday: false, allowSunday: false },
        { id: 'media_hc', name: 'Educación Media Humanístico-Científica', active: true, start: repY('2026-03-02'), end: repY('2026-11-27'), weeks: 38, vacationStart: repY('2026-07-13'), vacationEnd: repY('2026-07-24'), vacationStart2: repY('2026-09-07'), vacationEnd2: repY('2026-09-11'), suspendDay: repY('2026-09-11'), recoverDay: repY('2026-09-26'), allowSaturday: false, allowSunday: false },
        { id: 'media_tp', name: 'Educación Media Técnico-Profesional', active: false, start: repY('2026-03-02'), end: repY('2026-11-27'), weeks: 38, vacationStart: repY('2026-07-13'), vacationEnd: repY('2026-07-24'), vacationStart2: repY('2026-09-07'), vacationEnd2: repY('2026-09-11'), suspendDay: repY('2026-09-11'), recoverDay: repY('2026-09-26'), allowSaturday: false, allowSunday: false },
        { id: 'adultos_epja', name: 'Educación de Adultos (EPJA)', active: false, start: repY('2026-03-02'), end: repY('2026-11-20'), weeks: 36, vacationStart: repY('2026-07-13'), vacationEnd: repY('2026-07-24'), vacationStart2: repY('2026-09-07'), vacationEnd2: repY('2026-09-11'), suspendDay: repY('2026-09-11'), recoverDay: repY('2026-09-26'), allowSaturday: false, allowSunday: false }
      ];
      setModalities(defaultModalities);
    }

    // 5. academicModel
    const storedModel = localStorage.getItem(`school_academic_model_${yearStr}`);
    if (storedModel) {
      setAcademicModel(storedModel as 'Semestral' | 'Trimestral');
    } else {
      const oldVal = localStorage.getItem('school_academic_model');
      setAcademicModel((oldVal as 'Semestral' | 'Trimestral') || 'Semestral');
    }

    // 6. semester / trimester / vacation dates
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

    // 7. localCalendarDays
    const storedCalendar = localStorage.getItem(`school_calendar_days_${yearStr}`);
    if (storedCalendar) {
      setLocalCalendarDays(JSON.parse(storedCalendar));
    } else {
      const oldVal = localStorage.getItem('school_calendar_days');
      setLocalCalendarDays(oldVal ? JSON.parse(oldVal) : []);
    }
  }, [selectedPeriod]);

  React.useEffect(() => {
    localStorage.setItem('school_calendar_worked_days_v2', JSON.stringify(workedDays));
    if (selectedPeriod) {
      localStorage.setItem(`school_calendar_worked_days_v2_${selectedPeriod}`, JSON.stringify(workedDays));
    }
  }, [workedDays, selectedPeriod]);

  React.useEffect(() => {
    localStorage.setItem('school_modality_worked_days', JSON.stringify(modalityWorkedDaysMap));
    if (selectedPeriod) {
      localStorage.setItem(`school_modality_worked_days_${selectedPeriod}`, JSON.stringify(modalityWorkedDaysMap));
    }
  }, [modalityWorkedDaysMap, selectedPeriod]);

  React.useEffect(() => {
    localStorage.setItem('school_course_worked_days', JSON.stringify(courseWorkedDaysMap));
    if (selectedPeriod) {
      localStorage.setItem(`school_course_worked_days_${selectedPeriod}`, JSON.stringify(courseWorkedDaysMap));
    }
  }, [courseWorkedDaysMap, selectedPeriod]);

  React.useEffect(() => {
    if (modalities && Array.isArray(modalities) && modalities.length > 0) {
      localStorage.setItem('school_calendar_modalities_v2', JSON.stringify(modalities));
      if (selectedPeriod) {
        localStorage.setItem(`school_calendar_modalities_v2_${selectedPeriod}`, JSON.stringify(modalities));
      }
    }
  }, [modalities, selectedPeriod]);

  React.useEffect(() => {
    localStorage.setItem('school_academic_model', academicModel);
    if (selectedPeriod) {
      localStorage.setItem(`school_academic_model_${selectedPeriod}`, academicModel);
    }
  }, [academicModel, selectedPeriod]);

  const totalDaysInMonth = new Date(selectedYear, selectedMonth + 1, 0).getDate();
  const daysArray = Array.from({ length: totalDaysInMonth }, (_, i) => i + 1);

  const isWeekend = (dayNum: number) => {
    const d = new Date(selectedYear, selectedMonth, dayNum);
    const dayOfWeek = d.getDay();
    return dayOfWeek === 0 || dayOfWeek === 6;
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

  const getDayConfig = (dayNum: number) => {
    const fDate = formatDateString(dayNum);
    return calendarDays.find((c: any) => c.date === fDate);
  };

  const isDayBlocked = (dayNum: number): boolean => {
    const fDate = formatDateString(dayNum);
    const config = calendarDays.find((c: any) => c.date === fDate);
    if (config) {
      return config.isBlocked;
    }
    const d = new Date(selectedYear, selectedMonth, dayNum);
    const dayOfWeek = d.getDay();
    const dayLetters = ['DO', 'LU', 'MA', 'MI', 'JU', 'VI', 'SA'];
    const dayLetter = dayLetters[dayOfWeek];

    let activeWorkedDays = workedDays;
    if (selectedCourseId && selectedCourseId !== 'todos') {
      if (courseWorkedDaysMap[selectedCourseId]) {
        activeWorkedDays = courseWorkedDaysMap[selectedCourseId];
      } else {
        const courseObj = courses?.find(c => c.id === selectedCourseId);
        if (courseObj) {
          const modId = getCourseModalityId(courseObj);
          if (modId && modalityWorkedDaysMap[modId]) {
            activeWorkedDays = modalityWorkedDaysMap[modId];
          }
        }
      }
    }
    return !activeWorkedDays.includes(dayLetter);
  };

  // ==========================================
  // CONFIGURACIÓN DE ACCESOS Y EQUIPOS (TOTEMS) ELEVADA
  // ==========================================

  const [sostenerRequiredDocs, setSostenerRequiredDocs] = useState<any[]>(() => {
    const defaults = [
      { key: 'autorizacion_docente', label: 'Autorización Docente (Súper o Ministerial)', required: true },
      { key: 'evaluacion_psicologica', label: 'Evaluación Psicológica de Idoneidad', required: true },
      { key: 'idoneidad_moral_psicologica', label: 'Idoneidad Moral y Psicológica', required: true },
      { key: 'registro_maltrato_relevante', label: 'Certificado de Maltrato Relevante / Inhabilidades Maltrato', required: true },
      { key: 'antecedentes_fines_especiales', label: 'Certificado de Antecedentes Fines Especiales', required: true },
      { key: 'antecedentes_fines_particulares', label: 'Certificado de Antecedentes Fines Particulares', required: true },
      { key: 'trabajar_menores_edad', label: 'Certificado de Inhabilidades para Trabajar con Menores', required: true },
      { key: 'curriculum_vitae', label: 'Currículum Vitae Actualizado', required: true },
      { key: 'titulo_profesional', label: 'Certificado de Título Profesional', required: true },
      { key: 'certificado_mencion', label: 'Certificado de Mención Escolar', required: true },
      { key: 'certificado_licenciatura', label: 'Certificado de Licenciatura', required: true },
      { key: 'certificado_especialidad', label: 'Certificado de Postgrados o Especialidades', required: true },
      { key: 'horas_pedagogicas', label: 'Certificado de Horas Pedagógicas y Distribución', required: true },
      { key: 'evaluacion_docente', label: 'Certificado de Portafolio / Evaluación Docente', required: true },
      { key: 'otros_certificados', label: 'Otros antecedentes y certificaciones adicionales', required: false }
    ];
    try {
      const saved = localStorage.getItem('school_required_docs');
      if (saved) return JSON.parse(saved);
    } catch (_) {}
    return defaults;
  });

  // NEW STATE: Contract types
  const [sostenerContractTypes, setSostenerContractTypes] = useState<any[]>(() => {
    const defaults = [
      { id: 'contrato_planta_44', name: 'Planta Docente Completa (44 Hrs)', hours: 44, overtimeRateMultiplier: 1.5 },
      { id: 'contrato_contrata_30', name: 'Contrata Parcial (30 Hrs)', hours: 30, overtimeRateMultiplier: 1.5 },
      { id: 'asistente_educacion_45', name: 'Asistente de la Educación (45 Hrs)', hours: 45, overtimeRateMultiplier: 1.5 },
      { id: 'honorarios_variable', name: 'Prestación Servicios / Honorarios', hours: 22, overtimeRateMultiplier: 1.0 }
    ];
    return loadFromStorage<any[]>('school_contract_types', defaults);
  });

  const handleAddContractType = (name: string, hours: number) => {
    if (!name.trim()) return;
    const newId = `contract_${Date.now()}`;
    const updated = [...sostenerContractTypes, { id: newId, name: name.trim(), hours, overtimeRateMultiplier: 1.5 }];
    setSostenerContractTypes(updated);
    saveToStorage('school_contract_types', updated);
  };

  const handleDeleteContractType = (id: string) => {
    const updated = sostenerContractTypes.filter(ct => ct.id !== id);
    setSostenerContractTypes(updated);
    saveToStorage('school_contract_types', updated);
  };

  // NEW STATE: Career stages (Tramos Carrera Docente)
  const [sostenerCareerStages, setSostenerCareerStages] = useState<any[]>(() => {
    const defaults = [
      { id: 'tramo_acceso', name: 'Tramo de Acceso / Inicial', experienceYearsRequired: 0, bimonthlyAllowancePercent: 5 },
      { id: 'tramo_temprano', name: 'Tramo Temprano', experienceYearsRequired: 4, bimonthlyAllowancePercent: 12 },
      { id: 'tramo_avanzado', name: 'Tramo Avanzado', experienceYearsRequired: 8, bimonthlyAllowancePercent: 24 },
      { id: 'tramo_experto_1', name: 'Tramo Experto I', experienceYearsRequired: 12, bimonthlyAllowancePercent: 36 },
      { id: 'tramo_experto_2', name: 'Tramo Experto II', experienceYearsRequired: 16, bimonthlyAllowancePercent: 48 }
    ];
    return loadFromStorage<any[]>('school_career_stages', defaults);
  });

  const handleUpdateCareerStageAllowance = (id: string, percent: number) => {
    const updated = sostenerCareerStages.map(stage => {
      if (stage.id === id) {
        return { ...stage, bimonthlyAllowancePercent: percent };
      }
      return stage;
    });
    setSostenerCareerStages(updated);
    saveToStorage('school_career_stages', updated);
  };

  // NEW STATE: Leave categories & permissions (Tipos de Permisos / Inasistencias laborales)
  const [sostenerLeaveCategories, setSostenerLeaveCategories] = useState<any[]>(() => {
    const defaults = [
      { id: 'permiso_urgencia', name: 'Permiso de Urgencia Particular', maxDaysPerYear: 6, paid: true },
      { id: 'licencia_medica', name: 'Licencia Médica General', maxDaysPerYear: 90, paid: true },
      { id: 'permiso_sin_goce', name: 'Permiso Administrativo sin Goce de Sueldo', maxDaysPerYear: 15, paid: false },
      { id: 'capacitacion_oficial', name: 'Capacitación Oficial / Beca CPEIP', maxDaysPerYear: 30, paid: true }
    ];
    return loadFromStorage<any[]>('school_leave_categories', defaults);
  });

  const handleToggleLeavePaid = (id: string) => {
    const updated = sostenerLeaveCategories.map(cat => {
      if (cat.id === id) {
        return { ...cat, paid: !cat.paid };
      }
      return cat;
    });
    setSostenerLeaveCategories(updated);
    saveToStorage('school_leave_categories', updated);
  };

  const handleUpdateLeaveMaxDays = (id: string, days: number) => {
    const updated = sostenerLeaveCategories.map(cat => {
      if (cat.id === id) {
        return { ...cat, maxDaysPerYear: days };
      }
      return cat;
    });
    setSostenerLeaveCategories(updated);
    saveToStorage('school_leave_categories', updated);
  };

  const handleAddSostenerDoc = (newLabel: string) => {
    if (!newLabel.trim()) return;
    const newKey = `custom_doc_${Date.now()}`;
    const updated = [...sostenerRequiredDocs, { key: newKey, label: newLabel.trim(), required: true }];
    setSostenerRequiredDocs(updated);
    localStorage.setItem('school_required_docs', JSON.stringify(updated));
    alert('📋 Nuevo antecedente requerido registrado para la plantilla del colegio.');
  };

  const handleToggleSostenerDocRequired = (key: string) => {
    const updated = sostenerRequiredDocs.map(doc => {
      if (doc.key === key) {
        return { ...doc, required: !doc.required };
      }
      return doc;
    });
    setSostenerRequiredDocs(updated);
    localStorage.setItem('school_required_docs', JSON.stringify(updated));
  };

  const handleDeleteSostenerDoc = (key: string) => {
    if (!confirm('¿Está seguro de remover este requisito antecedente de la plantilla del establecimiento?')) return;
    const updated = sostenerRequiredDocs.filter(doc => doc.key !== key);
    setSostenerRequiredDocs(updated);
    localStorage.setItem('school_required_docs', JSON.stringify(updated));
  };

  const [internalWorkers, setInternalWorkers] = useState<any[]>(() => {
    return loadFromStorage<any[]>('school_workers', []);
  });

  const workersListIncludingSaaS = workers || internalWorkers;
  const workersList = workersListIncludingSaaS.filter((w: any) => w.role !== 'SaaSAdmin');
  
  const setWorkersList = (updater: any) => {
    const nextListRaw = typeof updater === 'function' ? updater(workersListIncludingSaaS) : updater;
    const saasWorkers = workersListIncludingSaaS.filter((w: any) => w.role === 'SaaSAdmin');
    const nonSaasWorkers = (nextListRaw || []).filter((w: any) => w.role !== 'SaaSAdmin');
    const nextList = [...saasWorkers, ...nonSaasWorkers];

    setInternalWorkers(nextList);
    if (onUpdateWorkers) {
      onUpdateWorkers(nextList);
    } else {
      saveToStorage('school_workers', nextList);
    }
  };

  const [accessPoints, setAccessPoints] = useState<any[]>(() => {
    return loadFromStorage<any[]>('school_access_points', []);
  });

  const [accessLogs, setAccessLogs] = useState<any[]>(() => {
    return loadFromStorage<any[]>('school_access_logs', []);
  });

  const [editingWorkerPermsId, setEditingWorkerPermsId] = useState<string | null>(null);
  const [tempPermissions, setTempPermissions] = useState<any>({});

  const [studentsList, setStudentsList] = useState<any[]>(() => {
    const loaded = loadFromStorage<any[]>('school_students', []);
    if (loaded.length === 0) {
      if (localStorage.getItem('zenclass_official_blank_production_v17')) {
        return [];
      }
      return [
        { id: 'stu-1', name: 'Alonso Beltrán Letelier', grade: '2° Medio A' },
        { id: 'stu-2', name: 'Camila Jara Fuentealba', grade: '1° Medio B' },
        { id: 'stu-3', name: 'Benjamín Muñoz Castro', grade: '4° Medio A' },
        { id: 'stu-4', name: 'Florencia Ortiz Toledo', grade: '3° Medio B' },
        { id: 'stu-5', name: 'Ignacio Valdés Rojas', grade: '2° Medio B' },
        { id: 'stu-6', name: 'Valentina Soto Alarcón', grade: '3° Medio A' }
      ];
    }
    return loaded;
  });

  // State forms for Inspectors
  const [newInspName, setNewInspName] = useState('');
  const [newInspRut, setNewInspRut] = useState('');
  const [newInspEmail, setNewInspEmail] = useState('');
  const [newInspPhone, setNewInspPhone] = useState('');
  const [newInspPosition, setNewInspPosition] = useState('Inspector General');

  // State forms for Access Points
  const [newApName, setNewApName] = useState('');
  const [newApDeviceType, setNewApDeviceType] = useState('Tótem Biométrico Facial');
  const [newApIdentifier, setNewApIdentifier] = useState('');
  const [newApInspectorId, setNewApInspectorId] = useState('');

  // Student Scan Simulation state forms
  const [simScanApId, setSimScanApId] = useState('');
  const [simScanStudentId, setSimScanStudentId] = useState('');
  const [simScanType, setSimScanType] = useState<'Ingreso' | 'Salida'>('Ingreso');
  const [simScanMethod, setSimScanMethod] = useState<'Facial' | 'Tarjeta RFID' | 'Registro Manual'>('Facial');

  // State for dynamic required document registrations
  const [sostNewDocText, setSostNewDocText] = useState('');

  const handleClearAccessControl = () => {
    const warningMessage = 
      "🚨 ADVERTENCIA CRÍTICA: BORRADO DE CONTROL DE ACCESO\n\n" +
      "Está a punto de reiniciar por completo la base de datos de control de acceso. " +
      "Esta acción es totalmente irreversible y eliminará los siguientes elementos de todas las bases de datos locales:\n\n" +
      "1. 📋 REGISTRO DE TRÁNSITOS: Se borrarán permanentemente todos los logs de entradas, salidas, e ingresos clínicos diarios de alumnos y docentes.\n" +
      "2. 🎛️ EQUIPOS Y ACCESORIOS: Se desvincularán y eliminarán todos los Tótems Biométricos, Lectores de Tarjetas RFID, Tablets y terminales de paso configurados.\n" +
      "3. 🚪 PORTEROS Y PERSONAL DE TURNO: Se eliminarán los perfiles con posiciones y roles de 'Portero', 'Vigilante', o 'Inspector' vinculados al sistema de control de accesos.\n\n" +
      "¿Desea proceder con la eliminación y dejar el sistema en blanco?";

    if (!confirm(warningMessage)) {
      return;
    }

    const doubleCheck = confirm(
      "🛡️ CONFIRMACIÓN DE SEGURIDAD (Paso 2 de 2):\n\n" +
      "¿Realmente desea borrar todo? Los porteros vinculados a accesos activos se eliminarán y los logs históricos dejarán de existir en las planillas de matrículas y reportes fiscales.\n\n" +
      "Presione 'Aceptar' para confirmar la desinstalación y vaciado definitivo."
    );

    if (!doubleCheck) {
      return;
    }

    try {
      setAccessLogs([]);
      saveToStorage('school_access_logs', []);
      setAccessPoints([]);
      saveToStorage('school_access_points', []);

      // Wipe workers with Portero or Inspector roles
      const clearedWorkers = workersList.filter((w: any) => 
        !(w.position?.toLowerCase().includes('portero') || 
          w.position?.toLowerCase().includes('inspect') ||
          w.position?.toLowerCase().includes('vigilante'))
      );
      setWorkersList(clearedWorkers);
      saveToStorage('school_workers', clearedWorkers);

      alert('⚡ Súper: Todos los datos de Control de Acceso (entradas, accesorios, y porteros) han sido borrados con éxito y están en blanco.');
    } catch (err: any) {
      alert('❌ Ocurrió un error inesperado al borrar los datos de acceso: ' + err.message);
    }
  };

  const handleCreateInspector = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newInspName || !newInspRut) {
      alert('⚠️ Por favor complete el Nombre y RUT del Inspector.');
      return;
    }
    const newInsp = {
      id: 'staff-insp-' + Date.now(),
      rbd: activeSchool.rbd || '10234-8',
      schoolRbd: activeSchool.rbd || '10234-8',
      rut: newInspRut,
      name: newInspName,
      email: newInspEmail || `${newInspName.toLowerCase().replace(/\s+/g, '')}@zenclass.cl`,
      phone: newInspPhone || '+56 9 1234 5678',
      role: 'Personalizado',
      position: newInspPosition,
      status: 'Activo',
      department: 'Administración',
      workerType: 'Asistente',
      weeklyHours: 44,
      salary: 800000,
      hireDate: new Date().toISOString().substring(0, 10)
    };
    const updated = [...workersList, newInsp];
    setWorkersList(updated);
    saveToStorage('school_workers', updated);

    // Reset fields
    setNewInspName('');
    setNewInspRut('');
    setNewInspEmail('');
    setNewInspPhone('');
    alert(`🎉 Perfil de Inspector Escolar "${newInsp.name}" creado con éxito en ZenClass.`);
  };

  const handleCreateAccessPoint = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newApName || !newApIdentifier || !newApInspectorId) {
      alert('⚠️ Indique el nombre del acceso, identificador del equipo y asigne un inspector responsable.');
      return;
    }
    const newAp = {
      id: 'ap-' + Date.now(),
      name: newApName,
      deviceType: newApDeviceType,
      identifier: newApIdentifier,
      isOnline: true, 
      inspectorId: newApInspectorId,
      lastActivity: 'Equipo Inicializado'
    };
    const updated = [...accessPoints, newAp];
    setAccessPoints(updated);
    saveToStorage('school_access_points', updated);

    // Reset fields
    setNewApName('');
    setNewApIdentifier('');
    alert(`🎉 Punto de acceso y equipo "${newAp.name}" registrados con éxito.`);
  };

  const handleToggleApSession = (apId: string) => {
    const updated = accessPoints.map(ap => {
      if (ap.id === apId) {
        const nextOnline = !ap.isOnline;
        return {
          ...ap,
          isOnline: nextOnline,
          lastActivity: nextOnline ? 'Sesión Abierta' : 'Sesión Cerrada'
        };
      }
      return ap;
    });
    setAccessPoints(updated);
    saveToStorage('school_access_points', updated);
  };

  const handleDeleteAccessPoint = (apId: string) => {
    if (!confirm('¿Está seguro de eliminar este punto de acceso y desvincular el equipo de control?')) return;
    const updated = accessPoints.filter(ap => ap.id !== apId);
    setAccessPoints(updated);
    saveToStorage('school_access_points', updated);
  };

  const handleSimulateScan = (e: React.FormEvent) => {
    e.preventDefault();
    if (!simScanApId || !simScanStudentId) {
      alert('⚠️ Seleccione un equipo de acceso y un estudiante para simular el tránsito.');
      return;
    }

    const selectedAp = accessPoints.find(ap => ap.id === simScanApId);
    if (!selectedAp) return;

    if (!selectedAp.isOnline) {
      alert(`❌ ERROR DE TRANSMISIÓN:\n\nEl equipo "${selectedAp.name}" tiene su sesión cerrada. Active la sesión del inspector responsable para poder transmitir lecturas biométricas/manuales en tiempo real.`);
      return;
    }

    const selectedStu = studentsList.find(s => s.id === simScanStudentId);
    if (!selectedStu) return;

    const assignedInspector = workersList.find(w => w.id === selectedAp.inspectorId);
    const inspectorName = assignedInspector ? assignedInspector.name : 'Inspector Guardia';

    const now = new Date();
    const formattedTime = now.toLocaleTimeString('es-CL', { hour: '2-digit', minute: '2-digit', hour12: true });

    const newLog = {
      id: 'al-' + Date.now(),
      studentId: selectedStu.id,
      studentName: selectedStu.name,
      course: selectedStu.grade || selectedStu.letraCurso ? `${selectedStu.grade || ''} ${selectedStu.letraCurso || ''}` : 'Curso No Registrado',
      accessPointName: selectedAp.name,
      inspectorName: inspectorName,
      type: simScanType,
      timestamp: formattedTime,
      method: simScanMethod
    };

    const updatedLogs = [newLog, ...accessLogs];
    setAccessLogs(updatedLogs);
    saveToStorage('school_access_logs', updatedLogs);

    // Update last activity text
    const updatedAps = accessPoints.map(ap => {
      if (ap.id === selectedAp.id) {
        return { ...ap, lastActivity: `Tránsito registrado (${formattedTime})` };
      }
      return ap;
    });
    setAccessPoints(updatedAps);
    saveToStorage('school_access_points', updatedAps);

    alert(`🟢 REGISTRO EXITOSO (Enviado a Servidor):\n\nEstudiante: ${newLog.studentName}\nTránsito: ${newLog.type === 'Ingreso' ? '📥 INGRESO' : '📤 EGRESO'}\nAcceso: ${newLog.accessPointName}\nResponsable: ${newLog.inspectorName}\nMétodo: ${newLog.method}`);
  };

  // Save parameters to profile
  const handleSaveParameters = (e: React.FormEvent) => {
    e.preventDefault();
    const updated: SaasSchool = {
      ...activeSchool,
      name: schoolName,
      corporation,
      sostenedorName,
      rut,
      website,
      contactEmail,
      rbd,
      directorName,
      address,
      billingAddress,
      phone,
      fundingType,
      signatureEnabled,
      // Adding new corporate/contract fields
      giro,
      correoSostenedor,
      encargadoPagosName,
      encargadoPagosRut,
      encargadoPagosPhone,
      encargadoPagosEmail,
      encargadoPlataformaName,
      encargadoPlataformaRut,
      encargadoPlataformaPhone,
      encargadoPlataformaEmail
    };
    onUpdateSchoolProfile(updated);
    alert('⚙️ Cambios guardados con éxito. Los parámetros oficiales del establecimiento y del sostenedor se han actualizado correctamente.');
  };

  // Handle module contract update
  const handleSaveContract = () => {
    if (selectedModules.length === 0) {
      if (!confirm('⚠️ Está inhabilitando todos los módulos para su establecimiento. Esto ocultará las secciones asociadas del menú lateral. ¿Seguro que desea continuar?')) {
        return;
      }
    }
    onUpdateSchoolCampaignAndModules(activeSchool.id, selectedCampaignId, selectedModules);
    alert(`✓ Contrato Modular Actualizado con éxito.\nAhora cuenta con ${selectedModules.length} módulos habilitados.\nEl menú lateral de su rol y el de sus funcionarios se ha adaptado instantáneamente.\nSu nueva cuota será recalculada en pesos chilenos según el valor actual de la UF.`);
  };

  // Find price campaign applied
  const currentCampaign = priceCampaigns.find(c => c.id === selectedCampaignId) || priceCampaigns[0];

  // Calculate live price based on selected campaign and modules
  const currentTotalUF = selectedModules.reduce((sum, modId) => {
    return sum + (currentCampaign?.modulePrices[modId] || 0);
  }, 0);
  const calculatedCLPFee = Math.round(currentTotalUF * UF_VALUE_CLP);

  // Remaining days in billing cycle (today is June 6, 2026, so calendar month June has 30 days)
  const billingCycleDay = 6;
  const billingCycleTotalDays = 30;
  const remainingBillingDays = billingCycleTotalDays - billingCycleDay; // 24

  // Filter out which checked modules are actually newly added during this configuration
  const brandNewModulesList = selectedModules.filter(id => !activeSchool.contractedModules?.includes(id));
  
  const newModulesProportionalDetails = brandNewModulesList.map(modId => {
    const mod = SAAS_MODULES_LIST.find(m => m.id === modId);
    const ufPrice = currentCampaign?.modulePrices[modId] || 0;
    const clpPrice = Math.round(ufPrice * UF_VALUE_CLP);
    const proportionalCLP = Math.round((clpPrice * remainingBillingDays) / billingCycleTotalDays);
    return {
      id: modId,
      name: mod?.name || modId,
      originalCLP: clpPrice,
      proportionalCLP
    };
  });

  const totalProportionalNewCLP = newModulesProportionalDetails.reduce((sum, item) => sum + item.proportionalCLP, 0);

  const getSubTabHeader = () => {
    switch (activeSubTab) {
      case 'parametros':
        return {
          title: 'Parámetros Institucionales',
          description: 'Gestión de la ficha oficial del colegio, representantes legales, firma electrónica y datos de contacto comercial.',
          icon: <Building className="w-5 h-5 text-indigo-600" />
        };
      case 'periodos':
        return {
          title: 'Gestión de Periodos y Años Académicos',
          description: 'Apertura de periodos de matrícula, proyección de alumnos y planificación estratégica escolar.',
          icon: <CalendarDays className="w-5 h-5 text-indigo-600" />
        };
      case 'suscripcion':
        return {
          title: 'Suscripción y Finanzas SaaS',
          description: 'Monitoreo de estado de licencia ZenClass, cobros por estudiante y facturación mensual de la corporación.',
          icon: <CreditCard className="w-5 h-5 text-indigo-600" />
        };
      case 'cierre-anio':
        return {
          title: 'Cierre de Año Escolar',
          description: 'Proceso formal de consolidación de actas, firmas digitales y egreso de alumnos.',
          icon: <Archive className="w-5 h-5 text-indigo-600" />
        };
      case 'configuracion-global':
        return {
          title: 'Configuraciones Globales y Mensajería',
          description: 'Políticas de notificaciones masivas de ZenClass, integraciones y variables globales del sistema.',
          icon: <Settings className="w-5 h-5 text-indigo-600" />
        };
      case 'control-acceso':
        return {
          title: 'Control de Acceso y Permisos de Usuarios',
          description: 'Gestión de roles ministeriales, bloqueo de perfiles de funcionario y niveles de acceso a la base de datos.',
          icon: <ShieldCheck className="w-5 h-5 text-indigo-600" />
        };
      case 'calendario-escolar':
        return {
          title: 'Calendario Escolar Oficial',
          description: 'Planificación anual del establecimiento, interferiados, vacaciones de invierno/verano y efemérides.',
          icon: <CalendarIcon className="w-5 h-5 text-indigo-600" />
        };
      case 'configuracion-dashboard':
        return {
          title: 'Personalización de Dashboard',
          description: 'Administración del mural de anuncios, noticias institucionales y alertas visibles para docentes y apoderados.',
          icon: <Layers className="w-5 h-5 text-indigo-600" />
        };
      case 'configuracion-rrhh':
        return {
          title: 'Parámetros de Recursos Humanos',
          description: 'Gestión de escalas de sueldos, asignación de horas de docencia PIE y tipos de contratos.',
          icon: <Users className="w-5 h-5 text-indigo-600" />
        };
      case 'configuracion-convivencia':
        return {
          title: 'Parámetros RICE de Convivencia Escolar',
          description: 'Configuración del reglamento interno de convivencia escolar, escalas de gravedad de faltas y medidas de apoyo.',
          icon: <HeartHandshake className="w-5 h-5 text-indigo-600" />
        };
      case 'colegio-soporte':
        return {
          title: 'Soporte Técnico de la Plataforma',
          description: 'Centro de ayuda para funcionarios, tickets activos, de soporte técnico oficial de ZenClass.',
          icon: <HelpCircle className="w-5 h-5 text-indigo-600" />
        };
      case 'infraestructura':
        return {
          title: 'Infraestructura del Establecimiento',
          description: 'Configuración de salas de clases, pabellones, laboratorios, capacidad máxima de aforo y asignación de salas a cursos.',
          icon: <MapPin className="w-5 h-5 text-indigo-600" />
        };
      default:
        return {
          title: 'Configuración del Colegio',
          description: 'Administración y parámetros generales de la plataforma escolar.',
          icon: <Settings className="w-5 h-5 text-indigo-600" />
        };
    }
  };

  return (
    <div className="space-y-6 w-full" id="sostenedor-root">
      
      {/* Dynamic Title Card */}
      <div className="bg-slate-100 border border-violet-200 border-l-4 border-l-violet-600 p-6 rounded-2xl shadow-xs flex flex-col md:flex-row justify-between items-start md:items-center gap-4 text-left">
        <div className="flex items-center gap-3.5">
          <div className="p-3 bg-slate-200 text-slate-700 rounded-xl shrink-0">
            {getSubTabHeader().icon}
          </div>
          <div>
            <div className="flex items-center space-x-2 text-indigo-700 font-bold text-xs uppercase tracking-wider mb-1 select-none">
              <span>Zona del Sostenedor • {activeSchool.name}</span>
            </div>
            <h2 className="text-xl font-extrabold text-slate-900 tracking-tight">
              {getSubTabHeader().title}
            </h2>
            <p className="text-xs text-slate-600">
              {getSubTabHeader().description}
            </p>
          </div>
        </div>


      </div>



      {/* Pane Content */}
      {activeSubTab === 'periodos' ? (
        <PeriodosManager
          periodParams={periodParams || {}}
          setPeriodParams={setPeriodParams || (() => {})}
          selectedPeriod={selectedPeriod || '2026'}
          setSelectedPeriod={setSelectedPeriod || (() => {})}
          activeRole={activeRole}
          students={students || []}
          courses={courses || []}
          workers={workers || []}
        />
      ) : activeSubTab === 'parametros' ? (
        <div className="space-y-6 w-full text-left">
          {/* Main profile form card */}
          <div className="bg-white p-8 rounded-xl border border-border shadow-none space-y-8">
            <div className="border-b border-border pb-6">
              <h3 className="font-bold text-primary-text text-lg flex items-center gap-1.5 leading-none">
                Parámetros Institucionales
              </h3>
              <p className="text-secondary-text text-xs mt-2">Gestiona la información oficial del establecimiento para fines administrativos y certificados.</p>
            </div>

            <form onSubmit={handleSaveParameters} className="space-y-4 text-xs font-sans">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-slate-600 font-bold mb-1">Nombre Oficial del Establecimiento *</label>
                  <input
                    type="text" required value={schoolName} onChange={e => setSchoolName(e.target.value)}
                    className="w-full bg-surface border border-border rounded-lg p-2.5 font-bold focus:bg-white focus:ring-1 focus:ring-accent"
                  />
                  <span className="text-[10px] text-slate-400">Verificar coincidencia con timbre oficial.</span>
                </div>
                <div>
                  <label className="block text-slate-600 font-bold mb-1">Corporación o Fundación Principal *</label>
                  <input
                    type="text" required value={corporation} onChange={e => setCorporation(e.target.value)}
                    className="w-full bg-surface border border-border rounded-lg p-2.5 font-bold focus:bg-white focus:ring-1 focus:ring-accent"
                  />
                  <span className="text-[10px] text-slate-400">Sociedad educadora receptora de subvenciones.</span>
                </div>
                <div>
                  <label className="block text-slate-600 font-bold mb-1">Nombre del Sostenedor / Representante *</label>
                  <input
                    type="text" required value={sostenedorName} onChange={e => setSostenedorName(e.target.value)}
                    className="w-full bg-surface border border-border rounded-lg p-2.5 font-bold focus:bg-white focus:ring-1 focus:ring-accent"
                  />
                  <span className="text-[10px] text-slate-400">Persona natural o jurídica autorizada.</span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-slate-600 font-bold mb-1">RBD (Rol Base de Datos) *</label>
                  <input
                    type="text" required value={rbd} onChange={e => setRbd(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 font-mono font-bold focus:bg-white focus:ring-1 focus:ring-indigo-550"
                  />
                  <span className="text-[10px] text-slate-400">Código Identificador Interno.</span>
                </div>
                <div>
                  <label className="block text-slate-600 font-bold mb-1">Director(a) del Establecimiento *</label>
                  <input
                    type="text" required value={directorName} onChange={e => setDirectorName(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 font-bold focus:bg-white focus:ring-1 focus:ring-indigo-550"
                  />
                  <span className="text-[10px] text-slate-400">Firma legal en actas.</span>
                </div>
                <div>
                  <label className="block text-slate-600 font-bold mb-1">Régimen Administrativo / Financiero</label>
                  <select
                    value={fundingType || ''} onChange={e => setFundingType(e.target.value as SaasSchool['fundingType'])}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 font-bold focus:bg-white"
                  >
                    <option value="Particular">Particular</option>
                    <option value="Particular subvencionado gratuito">Particular subvencionado gratuito</option>
                    <option value="Particular subvencionado copago">Particular subvencionado copago</option>
                    <option value="Publico">Publico / Municipal / SLEP</option>
                    <option value="Particular Subvencionado">Particular Subvencionado (Tradicional)</option>
                    <option value="Municipal (SLEP)">Servicio Local (SLEP) / Municipal</option>
                    <option value="Particular Pagado">Particular Pagado (Tradicional)</option>
                  </select>
                  <span className="text-[10px] text-slate-400">Tipo de financiamiento general.</span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="col-span-3 grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-slate-600 font-bold mb-1">Dirección Física del Local Escolar *</label>
                    <input
                      type="text" required value={address} onChange={e => setAddress(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 focus:bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-600 font-bold mb-1">Dirección de Facturación</label>
                    <input
                      type="text" value={billingAddress} onChange={e => setBillingAddress(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 focus:bg-white"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-slate-600 font-bold mb-1">Teléfono Administración *</label>
                  <input
                    type="text" required value={phone} onChange={e => setPhone(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 font-mono"
                  />
                </div>
              </div>

              {/* SECCIÓN 1: RAZÓN SOCIAL DE LA CORPORACIÓN O COLEGIO */}
              <div className="border-t border-slate-100 pt-6 mt-6">
                <div className="flex items-center gap-2 mb-4">
                  <div className="bg-indigo-50 p-1.5 rounded-lg text-indigo-650">
                    <Building className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="font-extrabold text-sm text-indigo-950 uppercase tracking-wide">Datos de la Razón Social & Sostenedor</h4>
                    <p className="text-[10px] text-slate-400">Información de constitución jurídica y obligaciones fiscales de la institución.</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                  <div>
                    <label className="block text-slate-600 font-bold mb-1">RUT de la Razón Social *</label>
                    <input
                      type="text" required value={rut} onChange={e => setRut(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 focus:bg-white font-mono font-bold"
                      placeholder="Ej. 76.123.456-K"
                    />
                    <span className="text-[9px] text-slate-400">RUT tributario de la entidad sostenedora.</span>
                  </div>
                  <div>
                    <label className="block text-slate-600 font-bold mb-1">Página Web del Colegio</label>
                    <input
                      type="text" value={website} onChange={e => setWebsite(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 focus:bg-white font-medium"
                      placeholder="Ej. www.colegio.cl"
                    />
                    <span className="text-[9px] text-slate-400">Sitio oficial del establecimiento.</span>
                  </div>
                  <div>
                    <label className="block text-slate-600 font-bold mb-1">Giro Comercial *</label>
                    <input
                      type="text" required value={giro} onChange={e => setGiro(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 focus:bg-white font-medium"
                      placeholder="Ej. Servicios de Enseñanza Regular de Básica y Media"
                    />
                    <span className="text-[9px] text-slate-400">Actividad registrada ante el SII.</span>
                  </div>
                  <div>
                    <label className="block text-slate-600 font-bold mb-1">Correo del Sostenedor *</label>
                    <input
                      type="email" required value={correoSostenedor} onChange={e => setCorreoSostenedor(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 focus:bg-white font-medium"
                      placeholder="Ej. sostenedor@corporacion.cl"
                    />
                    <span className="text-[9px] text-slate-400">Casilla oficial de comunicación legal.</span>
                  </div>
                </div>
              </div>

              {/* SECCIÓN 2: ENCARGADO DE PAGOS */}
              <div className="border-t border-slate-100 pt-6 mt-6">
                <div className="flex items-center gap-2 mb-4">
                  <div className="bg-emerald-50 p-1.5 rounded-lg text-emerald-650">
                    <CreditCard className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="font-extrabold text-sm text-emerald-950 uppercase tracking-wide">Encargado de Pagos de la Institución</h4>
                    <p className="text-[10px] text-slate-400">Administrador responsable de cobranzas, facturas de recaudación, y transferencias.</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                  <div className="sm:col-span-2">
                    <label className="block text-slate-600 font-bold mb-1">Nombre Completo Encargado Pagos *</label>
                    <input
                      type="text" required value={encargadoPagosName} onChange={e => setEncargadoPagosName(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 focus:bg-white font-medium"
                      placeholder="Ej. Juan Pérez González"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-600 font-bold mb-1">RUT Encargado Pagos *</label>
                    <input
                      type="text" required value={encargadoPagosRut} onChange={e => setEncargadoPagosRut(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 focus:bg-white font-mono font-medium"
                      placeholder="Ej. 12.345.678-9"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-600 font-bold mb-1">Teléfono de Contacto *</label>
                    <input
                      type="text" required value={encargadoPagosPhone} onChange={e => setEncargadoPagosPhone(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 focus:bg-white font-mono"
                      placeholder="Ej. +56 9 1234 5678"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-slate-600 font-bold mb-1">Correo Electrónico de Contacto *</label>
                    <input
                      type="email" required value={encargadoPagosEmail} onChange={e => setEncargadoPagosEmail(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 focus:bg-white font-medium"
                      placeholder="pagos@establecimiento.cl"
                    />
                  </div>
                </div>
              </div>

              {/* SECCIÓN 3: ENCARGADO DE LA PLATAFORMA */}
              <div className="border-t border-slate-100 pt-6 mt-6">
                <div className="flex items-center gap-2 mb-4">
                  <div className="bg-indigo-50 p-1.5 rounded-lg text-indigo-650">
                    <Settings className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="font-extrabold text-sm text-indigo-950 uppercase tracking-wide">Encargado de la Plataforma (TI Admin)</h4>
                    <p className="text-[10px] text-slate-400">Responsable técnico de cara a ZenClass, soporte del portal escolar e integración.</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                  <div className="sm:col-span-2">
                    <label className="block text-slate-600 font-bold mb-1">Nombre Completo Encargado Plataforma *</label>
                    <input
                      type="text" required value={encargadoPlataformaName} onChange={e => setEncargadoPlataformaName(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 focus:bg-white font-medium"
                      placeholder="Ej. Andrés Valdés Pérez"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-600 font-bold mb-1">RUT Encargado Plataforma *</label>
                    <input
                      type="text" required value={encargadoPlataformaRut} onChange={e => setEncargadoPlataformaRut(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 focus:bg-white font-mono font-medium"
                      placeholder="Ej. 15.678.901-2"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-600 font-bold mb-1">Teléfono de Contacto *</label>
                    <input
                      type="text" required value={encargadoPlataformaPhone} onChange={e => setEncargadoPlataformaPhone(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 focus:bg-white font-mono"
                      placeholder="Ej. +56 9 8765 4321"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-slate-600 font-bold mb-1">Correo Electrónico de Contacto *</label>
                    <input
                      type="email" required value={encargadoPlataformaEmail} onChange={e => setEncargadoPlataformaEmail(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 focus:bg-white font-medium"
                      placeholder="soporte.tic@establecimiento.cl"
                    />
                  </div>
                </div>
              </div>

              {/* SECCIÓN 4: LOGOTIPO INSTITUCIONAL */}
              <div className="border-t border-slate-100 pt-6 mt-6">
                <div className="flex items-center gap-2 mb-4">
                  <div className="bg-indigo-50 p-1.5 rounded-lg text-indigo-650">
                    <Image className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="font-extrabold text-sm text-indigo-950 uppercase tracking-wide">Logotipo del Colegio</h4>
                    <p className="text-[10px] text-slate-400">Logotipo oficial que se utilizará en el ERP y documentos certificados del establecimiento.</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-slate-50/50 p-4 rounded-xl border border-slate-100">
                  {/* Left Column: Drag & Drop Zone */}
                  <div 
                    onDragEnter={handleLogoDrag}
                    onDragOver={handleLogoDrag}
                    onDragLeave={handleLogoDrag}
                    onDrop={handleLogoDrop}
                    className={`border-2 border-dashed rounded-xl p-4 text-center cursor-pointer transition-all ${
                      logoDragActive 
                        ? 'border-indigo-550 bg-indigo-50/50 scale-[0.99] text-indigo-700' 
                        : 'border-slate-300 hover:border-indigo-455 hover:bg-slate-50/50 text-slate-505 bg-white'
                    }`}
                  >
                    <input 
                      type="file" 
                      id="logo-upload-input" 
                      className="hidden" 
                      accept="image/*" 
                      onChange={handleLogoChange}
                    />
                    <label htmlFor="logo-upload-input" className="cursor-pointer block space-y-1.5 py-4">
                      <Upload className="w-6 h-6 text-indigo-550 mx-auto" />
                      <div className="text-[11px] font-bold text-slate-700">
                        Arrastra tu archivo aquí o <span className="text-indigo-650 underline">búscalo en tu PC</span>
                      </div>
                      <p className="text-[9.5px] text-slate-400">Formatos: PNG, JPG o SVG (Máx. 2MB)</p>
                    </label>
                  </div>

                  {/* Right Column: Visual Preview and Controls */}
                  <div className="flex flex-col justify-between space-y-3">
                    <div className="border border-dashed border-slate-200 rounded-xl p-3 bg-white flex flex-col items-center justify-center space-y-2 select-none relative overflow-hidden h-full min-h-[110px]">
                      {schoolLogo && schoolLogo !== '🛡\uFE0F' ? (
                        <div className="relative">
                          <img
                            src={schoolLogo}
                            alt="Logo del Colegio"
                            className="max-h-20 object-contain rounded"
                            referrerPolicy="no-referrer"
                          />
                        </div>
                      ) : (
                        <div className="text-4xl py-2 filter drop-shadow">
                          🛡\uFE0F
                        </div>
                      )}
                      <div className="text-[9px] text-slate-400 font-medium font-mono text-center">
                        Logo actual: {schoolLogo && schoolLogo !== '🛡\uFE0F' ? (schoolLogo === '/logo.png' ? 'Logo Institucional (/logo.png)' : 'Imagen Personalizada') : 'Emblema Estándar'}
                      </div>
                    </div>

                    {/* Revert / Restore Default Shield Logo button if custom uploaded */}
                    {schoolLogo && schoolLogo !== '/logo.png' && schoolLogo !== '🛡\uFE0F' && (
                      <button
                        type="button"
                        onClick={() => {
                          if (setSchoolLogo) {
                            setSchoolLogo('/logo.png');
                            alert('Se ha restaurado el logo por defecto (/logo.png)');
                          }
                        }}
                        className="w-full bg-slate-100 hover:bg-slate-200 text-slate-705 text-[10.5px] font-bold py-2 rounded-lg border border-slate-300 transition-colors flex items-center justify-center gap-1 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5 text-rose-550" /> Restaurar Logo por Defecto
                      </button>
                    )}
                  </div>
                </div>

                {/* RECOMENDACIONES DE SUBIDA DEL LOGO */}
                <div className="mt-4 bg-indigo-50/40 border border-indigo-100/55 p-4 rounded-xl text-left space-y-3">
                  <h5 className="text-[11px] font-extrabold text-indigo-950 uppercase tracking-wider flex items-center gap-1.5">
                    <Info className="w-3.5 h-3.5 text-indigo-650" />
                    Especificaciones y Recomendaciones de Subida
                  </h5>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-[10px]">
                    <div className="space-y-1">
                      <span className="font-bold text-slate-800 block">📐 Medidas Recomendadas</span>
                      <p className="text-slate-500 leading-relaxed font-medium">
                        Proporción ideal **cuadrada (1:1)**. Dimensión recomendada de **512 × 512 píxeles** (mínimo 256 × 256 px) para garantizar una óptima nitidez en reportes impresos y cabeceras digitales.
                      </p>
                    </div>
                    <div className="space-y-1 border-t sm:border-t-0 sm:border-l border-slate-200 pt-2 sm:pt-0 sm:pl-4">
                      <span className="font-bold text-slate-800 block">🖼️ Formato de Archivo</span>
                      <p className="text-slate-500 leading-relaxed font-medium">
                        Se sugiere subir imágenes en formato **PNG con fondo transparente** para que se integre correctamente con cualquier fondo. También se admite **SVG** vectorial o **JPG** de alta calidad (máximo **2 MB**).
                      </p>
                    </div>
                    <div className="space-y-1 border-t sm:border-t-0 sm:border-l border-slate-200 pt-2 sm:pt-0 sm:pl-4">
                      <span className="font-bold text-slate-800 block">🛡️ Tipo de Logo Ideal</span>
                      <p className="text-slate-500 leading-relaxed font-medium">
                        Se aconseja utilizar el **emblema, escudo o insignia oficial** de la institución con estilo plano, evitando fotografías complejas, marcos pesados o sombras degradadas para mejorar la legibilidad.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 border-t pt-4">
                <div>
                  <label className="block text-slate-600 font-bold mb-1">Casilla Postal / E-mail de Contacto Comercial *</label>
                  <input
                    type="email" required value={contactEmail} onChange={e => setContactEmail(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 font-semibold"
                  />
                  <span className="text-[10px] text-slate-400">Destinatario del cobro de facturas SaaS de ZenClass.</span>
                </div>
              </div>

              <div className="flex justify-end pt-2 border-t">
                <button
                  type="submit"
                  className="bg-indigo-650 hover:bg-indigo-700 text-white font-bold py-2.5 px-6 rounded-xl shadow-xs transition-colors cursor-pointer"
                >
                  ✓ Guardar Parámetros y Actualizar Ficha
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : activeSubTab === 'suscripcion' ? (
        localStorage.getItem('zenclass_official_blank_production_v17') ? (
          <div className="bg-white rounded-2xl border border-slate-100 p-8 text-center space-y-4 shadow-3xs text-slate-800">
            <div className="w-12 h-12 bg-slate-50 border border-slate-100 rounded-xl flex items-center justify-center mx-auto text-slate-400">
              <CreditCard className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <h3 className="font-extrabold text-slate-900 text-base">No hay Suscripción Activa</h3>
              <p className="text-slate-500 text-xs max-w-md mx-auto leading-relaxed">
                El establecimiento se encuentra en modo de demostración limpio y no registra contratos de suscripción SaaS vigentes. Configure su plan y módulos desde el panel de administración central de ZenClass.
              </p>
            </div>
          </div>
        ) : (
          /* SaaS modular subscription active */
          <div className="space-y-6">

          {/* SECCIÓN CONSOLIDADA DE COLEGIOS Y PLANES (REQUERIDO POR SOSTENEDOR) */}
          {(() => {
            const schoolsSource = allSchools || loadFromStorage<SaasSchool[]>('saas_schools', []) || [];
            const currentEmailVal = currentUserEmail || loadFromStorage<string>('school_current_email', '') || 'corporacioneducpaulofreire@gmail.com';
            const normEmail = currentEmailVal.toLowerCase().trim();

            const sostenedorSchools = schoolsSource.filter(s => {
              const isEmailMatch = (s.contactEmail || '').toLowerCase().trim() === normEmail ||
                                   (s.sostenedorUsername || '').toLowerCase().trim() === normEmail ||
                                   (s.correoSostenedor || '').toLowerCase().trim() === normEmail ||
                                   (s.encargadoPagosEmail || '').toLowerCase().trim() === normEmail;
              const isCorpMatch = s.corporation && activeSchool.corporation &&
                                  s.corporation.toLowerCase().trim() === activeSchool.corporation.toLowerCase().trim();
              return isEmailMatch || isCorpMatch;
            });

            if (sostenedorSchools.length === 0) return null;

            // Consolidated metrics
            const totalConsolidatedSchools = sostenedorSchools.length;
            const totalConsolidatedStudents = sostenedorSchools.reduce((sum, s) => sum + (s.studentsCount || 0), 0);
            const totalConsolidatedFee = sostenedorSchools.reduce((sum, s) => sum + (s.monthlyFee || 0), 0);

            return (
              <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200 text-left space-y-6 shadow-3xs" id="consorcio-suscripcion-section">
                <div>
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
                    <div>
                      <span className="text-[10px] font-black tracking-wider text-indigo-700 uppercase bg-indigo-50 px-2.5 py-0.5 rounded border border-indigo-150">
                        💼 Vista Corporativa: Sostenedor ERP
                      </span>
                      <h3 className="text-base font-black text-slate-900 flex items-center gap-2 mt-1.5 leading-none">
                        <Building className="w-5 h-5 text-indigo-600 shrink-0" />
                        Consorcio Educativo: Colegio(s) y Planes Contratados
                      </h3>
                      <p className="text-slate-500 text-xs leading-relaxed font-sans mt-1">
                        Informes consolidados globales para todos sus colegios y desglose de licenciamiento activo e individual de cada establecimiento.
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-[10.5px] font-bold text-slate-500 bg-white border border-slate-200 px-3 py-1.5 rounded-lg shadow-3xs">
                        Sostenedor activo: <strong className="text-slate-800 font-extrabold">{activeSchool.corporation || 'Fundación'}</strong>
                      </span>
                    </div>
                  </div>
                </div>

                {/* 1. Métrica Consolidada ("Todos") */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="bg-white p-4 rounded-xl border border-slate-150 flex items-center gap-3.5 shadow-3xs">
                    <div className="p-3 bg-indigo-55 rounded-lg shrink-0 text-indigo-600">
                      <Building className="w-5 h-5" />
                    </div>
                    <div className="leading-tight">
                      <span className="text-[10px] text-slate-400 block font-bold uppercase font-sans">Total Establecimientos</span>
                      <strong className="text-lg font-black text-slate-900 font-mono">{totalConsolidatedSchools}</strong>
                      <span className="text-[9px] text-emerald-600 block font-bold mt-0.5">● 100% Homologados</span>
                    </div>
                  </div>

                  <div className="bg-white p-4 rounded-xl border border-slate-150 flex items-center gap-3.5 shadow-3xs">
                    <div className="p-3 bg-amber-55 rounded-lg shrink-0 text-amber-600">
                      <Users className="w-5 h-5" />
                    </div>
                    <div className="leading-tight">
                      <span className="text-[10px] text-slate-400 block font-bold uppercase font-sans">Estudiantes Totales</span>
                      <strong className="text-lg font-black text-slate-900 font-mono">{totalConsolidatedStudents.toLocaleString('es-CL')}</strong>
                      <span className="text-[9px] text-slate-500 block mt-0.5">Matrícula Colectiva</span>
                    </div>
                  </div>

                  <div className="bg-white p-4 rounded-xl border border-slate-150 flex items-center gap-3.5 shadow-3xs">
                    <div className="p-3 bg-emerald-55 rounded-lg shrink-0 text-emerald-600">
                      <CreditCard className="w-5 h-5" />
                    </div>
                    <div className="leading-tight">
                      <span className="text-[10px] text-slate-400 block font-bold uppercase font-sans">Licenciamiento Consolidado</span>
                      <strong className="text-lg font-black text-emerald-700 font-mono">${totalConsolidatedFee.toLocaleString('es-CL')} CLP/mes</strong>
                      <span className="text-[9px] text-slate-500 block mt-0.5">Total de cuotas de todos los colegios</span>
                    </div>
                  </div>
                </div>

                {/* 2. Listado Detallado ("Cada Uno") */}
                <div className="space-y-3">
                  <h4 className="text-xs font-bold text-slate-600 font-sans tracking-wide uppercase">
                    📋 Desglose de Planes y Licencias Individuales (Cada Uno)
                  </h4>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {sostenedorSchools.map((sch) => {
                      const isActive = sch.id === activeSchool.id;
                      const isGold = (sch.subscriptionPlan || '').toLowerCase() === 'oro';
                      const isPlata = (sch.subscriptionPlan || '').toLowerCase() === 'plata';

                      const modulesCount = sch.contractedModules?.length || 0;

                      return (
                        <div 
                          key={sch.id}
                          className={`p-5 rounded-xl border transition-all flex flex-col justify-between gap-4 ${
                            isActive 
                              ? 'bg-indigo-50/20 border-indigo-250 ring-2 ring-indigo-600/5 shadow-2xs' 
                              : 'bg-white border-slate-200/80 hover:border-slate-300 shadow-3xs hover:shadow-2xs'
                          }`}
                        >
                          <div className="space-y-2 text-left">
                            <div className="flex justify-between items-start gap-2">
                              <div className="leading-tight space-y-0.5 text-left">
                                <h5 className="font-extrabold text-xs text-slate-900 flex items-center gap-1">
                                  🏢 {sch.name}
                                </h5>
                                <div className="flex items-center gap-2 text-[10px] text-slate-400 font-mono">
                                  <span>RBD: {sch.rbd}</span>
                                  <span>•</span>
                                  <span>{sch.studentsCount} matrículas</span>
                                </div>
                              </div>

                              <div className="shrink-0">
                                {isGold ? (
                                  <span className="bg-amber-50 text-amber-700 border border-amber-200 font-black text-[9px] px-2 py-0.5 rounded-full flex items-center gap-0.5 uppercase tracking-wide">
                                    ⭐ Plan {sch.subscriptionPlan}
                                  </span>
                                ) : isPlata ? (
                                  <span className="bg-blue-50 text-blue-700 border border-blue-150 font-black text-[9px] px-2 py-0.5 rounded-full flex items-center gap-0.5 uppercase tracking-wide">
                                    🛡️ Plan {sch.subscriptionPlan}
                                  </span>
                                ) : (
                                  <span className="bg-purple-50 text-purple-700 border border-purple-150 font-black text-[9px] px-2 py-0.5 rounded-full flex items-center gap-0.5 uppercase tracking-wide">
                                    💎 Plan {sch.subscriptionPlan}
                                  </span>
                                )}
                              </div>
                            </div>

                            <div className="bg-slate-50 p-3 rounded-lg border border-slate-150 space-y-2 text-[11px] font-sans">
                              <div className="flex justify-between text-slate-600">
                                <span>Costo Licencia Mensual:</span>
                                <span className="font-mono font-bold text-slate-900">${(sch.monthlyFee || 0).toLocaleString('es-CL')} CLP</span>
                              </div>
                              <div className="flex justify-between text-slate-600">
                                <span>Módulos Activos:</span>
                                <span className="font-bold text-indigo-700 font-mono">{modulesCount} de 9 activos</span>
                              </div>
                              <div className="flex justify-between text-slate-600">
                                <span>Estado Licencia:</span>
                                <span className={`font-bold inline-flex items-center gap-1 ${
                                  sch.subscriptionStatus === 'Activo' ? 'text-emerald-700 font-extrabold' : 'text-rose-700 font-extrabold'
                                }`}>
                                  <span className="w-1.5 h-1.5 bg-current rounded-full inline-block animate-pulse" />
                                  {sch.subscriptionStatus}
                                </span>
                              </div>
                            </div>

                            {sch.contractedModules && sch.contractedModules.length > 0 && (
                              <div className="space-y-1">
                                <span className="text-[9px] text-slate-400 font-extrabold uppercase block tracking-wider">Módulos habilitados:</span>
                                <div className="flex flex-wrap gap-1 leading-none">
                                  {sch.contractedModules.map(modId => {
                                    const modName = SAAS_MODULES_LIST.find(m => m.id === modId)?.name || modId;
                                    return (
                                      <span key={modId} className="bg-slate-100 text-slate-600 text-[9px] px-1.5 py-0.5 rounded border border-slate-200 select-none">
                                        {modName}
                                      </span>
                                    );
                                  })}
                                </div>
                              </div>
                            )}
                          </div>

                          <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
                            {isActive ? (
                              <div className="flex items-center gap-1.5 text-[10px] text-emerald-700 font-black bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-150 select-none">
                                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse inline-block" />
                                <span>🎯 Colegio Seleccionado Activo</span>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => {
                                  saveToStorage('saas_active_school_id', sch.id);
                                  if (onSwitchActiveSchool) {
                                    onSwitchActiveSchool(sch.id);
                                  } else {
                                    window.location.reload();
                                  }
                                }}
                                className="bg-white hover:bg-indigo-50 text-indigo-650 hover:text-indigo-800 border border-indigo-200 hover:border-indigo-300 font-black py-1 px-3 rounded-lg text-[10px] cursor-pointer transition-colors flex items-center gap-1 shadow-3xs"
                              >
                                <span>⚙️ Gestionar Módulos y Facturas de este Establecimiento</span>
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Note: Parameters moved to the dedicated Parámetros subtab */}

              </div>
            );
          })()}

          {/* Warning banner of pricing campaign locked in */}
          <div className="bg-amber-50 p-4 rounded-xl border border-amber-205 text-amber-950 font-sans text-xs leading-relaxed flex items-start gap-2.5 text-left">
            <ShieldAlert className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <strong>🔒 Matriz Tarifaria Fijada para la Cuenta:</strong> Su establecimiento se encuentra asociado a la campaña comercial: <code className="bg-amber-100 font-bold font-mono px-1 rounded">{currentCampaign?.name || activeSchool.campaignId || 'Tarifa Estándar'}</code>.
              Esto significa que su tarifa por módulo de clases ERP está fijada bajo las condiciones de esa campaña comercial, independientemente de variaciones posteriores. Puede habilitar o inhabilitar módulos de acuerdo al requerimiento de su institución, recalculando la cuota automáticamente.
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Left Col: Interactive Modules Contract Toggling */}
            <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-slate-100 space-y-5 shadow-3xs">
              <div className="border-b pb-3">
                <h3 className="font-bold text-slate-900 text-sm flex items-center gap-1.5 leading-none">
                  🛡️ Configurar Accesos y Módulos Activos (Auto-Servicio)
                </h3>
                <p className="text-slate-400 text-[11px] mt-1">
                  Marque o desmarque los módulos que desea operar en el ecosistema digital de su colegio. Los módulos desmarcados se ocultarán del menú principal para evitar distracciones en el personal pedagógico.
                </p>
              </div>

              {/* Grid of active selection module items */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-96 overflow-y-auto pr-1">
                {SAAS_MODULES_LIST.map((mod) => {
                  const isChecked = selectedModules.includes(mod.id);
                  const ufModulePrice = currentCampaign?.modulePrices[mod.id] || 0;
                  const clpModulePrice = Math.round(ufModulePrice * UF_VALUE_CLP);
                  return (
                    <div 
                      key={mod.id}
                      onClick={() => {
                        const wasAlreadyContracted = activeSchool.contractedModules?.includes(mod.id);
                        if (isChecked) {
                          if (wasAlreadyContracted) {
                            alert(`⚠️ Restricción de Contrato Interno:\n\nNo se pueden dar de baja módulos que están habilitados en el año escolar activo ("${mod.name}").\n\nPor regulaciones de seguridad de datos y consistencia interna de ZenClass, los módulos contratados solo se pueden eliminar al término del año escolar mediante el proceso reglamentario de "Cierre de Año Escolar" (Pestaña 3).`);
                            return;
                          }
                          setSelectedModules(prev => prev.filter(id => id !== mod.id));
                        } else {
                          setSelectedModules(prev => [...prev, mod.id]);
                        }
                      }}
                      className={`p-3.5 rounded-xl border transition-all cursor-pointer select-none flex items-start gap-3 ${
                        isChecked 
                          ? 'bg-indigo-50/50 border-indigo-200 text-slate-900 shadow-3xs' 
                          : 'bg-white border-slate-200/80 hover:bg-slate-50 text-slate-500'
                      }`}
                    >
                      <div className="mt-0.5">
                        {isChecked ? (
                          <div className="w-4.5 h-4.5 rounded bg-indigo-650 hover:bg-indigo-700 flex items-center justify-center text-white"><Check className="w-3 h-3 stroke-[3]" /></div>
                        ) : (
                          <div className="w-4.5 h-4.5 rounded border border-slate-350 bg-white" />
                        )}
                      </div>
                      
                      <div className="leading-tight text-left space-y-1">
                        <span className="text-xs font-bold block text-slate-800">{mod.name}</span>
                        <p className="text-[10px] text-slate-400 font-sans leading-relaxed select-none">{mod.description}</p>
                        <div className="text-[10px] font-mono font-bold text-indigo-705 pt-1">
                          {ufModulePrice.toFixed(2)} UF/mes 
                          <span className="text-slate-350 font-normal ml-1">
                            (~${clpModulePrice.toLocaleString('es-CL')} CLP)
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Proportional calculation banner with remaining days */}
              {newModulesProportionalDetails.length > 0 && (
                <div className="bg-emerald-50 border border-emerald-200 p-4 rounded-xl text-left space-y-3 shadow-3xs">
                  <div className="flex items-center space-x-1.5 text-emerald-800 font-extrabold text-[11px] uppercase tracking-wider leading-none">
                    <CheckCircle2 className="w-4.5 h-4.5 text-emerald-600 shrink-0" />
                    <span>Habilitación Inmediata de Módulos (Cálculo Proporcional)</span>
                  </div>
                  
                  <p className="text-slate-600 text-[11px] leading-relaxed font-sans">
                    Ha marcado <strong>{newModulesProportionalDetails.length} nuevos módulos</strong> para incorporar al ERP de su colegio. Como restan <strong>{remainingBillingDays} días restantes</strong> en el ciclo de mes vigente (hoy es 6 de Junio), se cobrará la fracción proporcional del mes antes de comenzar el cobro regular:
                  </p>

                  <div className="divide-y divide-emerald-150 bg-white rounded-lg border border-emerald-200/60 p-2 text-[11.5px]">
                    {newModulesProportionalDetails.map(item => (
                      <div key={item.id} className="py-2 flex justify-between items-center px-1.5">
                        <div>
                          <span className="font-bold text-slate-800 brick">{item.name}</span>
                          <span className="text-[10px] text-slate-400 block font-sans">Mensualidad normal: ${item.originalCLP.toLocaleString('es-CL')} CLP</span>
                        </div>
                        <div className="text-right leading-tight">
                          <span className="font-mono font-extrabold text-emerald-800 text-xs block">${item.proportionalCLP.toLocaleString('es-CL')}</span>
                          <span className="text-[9px] text-slate-400 tracking-tight font-mono">{remainingBillingDays} / {billingCycleTotalDays} días</span>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="flex justify-between items-center pt-2 border-t border-emerald-200/80 leading-none">
                    <span className="text-xs font-extrabold text-slate-700">Subtotal Proporcional a Facturar Hoy:</span>
                    <span className="font-mono font-black text-emerald-800 text-sm bg-emerald-100/50 px-2.5 py-1 rounded-md border border-emerald-200">${totalProportionalNewCLP.toLocaleString('es-CL')} CLP</span>
                  </div>
                </div>
              )}

              {/* live calculation summary banner */}
              <div className="bg-indigo-50 border border-indigo-100 p-4 rounded-xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                <div className="space-y-0.5 leading-none">
                  <span className="text-[10px] text-indigo-600 block font-bold uppercase tracking-wider">Cálculo de Cotización Mensual</span>
                  <div className="text-sm font-black text-slate-900 font-mono">
                    {currentTotalUF.toFixed(2)} UF/mes contratados
                  </div>
                  <span className="text-[9.5px] text-slate-400 block font-mono">UF de referencia fijada: ${UF_VALUE_CLP.toLocaleString('es-CL')} CLP</span>
                </div>

                <div className="text-right leading-none space-y-1">
                  <span className="text-[10px] text-slate-400 block uppercase font-mono">Nueva Cuota Estimada CLP</span>
                  <div className="text-lg font-black text-indigo-700 font-mono select-none">
                    ${calculatedCLPFee.toLocaleString('es-CL')} <span className="text-xs font-normal text-slate-500">CLP/mes</span>
                  </div>
                </div>
              </div>

              <div className="flex justify-end pt-2 border-t">
                <button
                  type="button"
                  onClick={handleSaveContract}
                  className="bg-indigo-650 hover:bg-indigo-700 text-white font-bold py-2.5 px-6 rounded-xl shadow-xs transition-colors cursor-pointer flex items-center gap-1.5"
                >
                  <Check className="w-4 h-4" />
                  <span>✓ Confirmar & Actualizar Contrato Modular</span>
                </button>
              </div>

            </div>

            {/* Right col: Subscription Billing & History & Invoice Download */}
            <div className="space-y-6">
              
              {/* Financial Box overview */}
              <div className="bg-slate-900 text-white p-5 rounded-2xl shadow-sm space-y-4">
                <h4 className="font-extrabold text-xs uppercase tracking-widest text-indigo-300 flex items-center gap-1 leading-none border-b border-slate-800 pb-2">
                  <TrendingUp className="w-4 h-4" /> RESUMEN FINANCIERO SAAS
                </h4>

                <div className="space-y-3 text-xs">
                  <div className="flex justify-between items-center pb-2 border-b border-white/5 leading-none">
                    <span className="text-slate-400">Cuota Actual Contratada:</span>
                    <span className="font-bold text-white font-mono">${activeSchool.monthlyFee.toLocaleString('es-CL')} CLP</span>
                  </div>
                  <div className="flex justify-between items-center pb-2 border-b border-white/5 leading-none">
                    <span className="text-slate-400 font-sans">Módulos Habilitados:</span>
                    <span className="font-bold text-indigo-300">{activeSchool.contractedModules?.length || 0} de 12</span>
                  </div>
                  <div className="flex justify-between items-center pb-2 border-b border-white/5 leading-none">
                    <span className="text-slate-400">Plan Asignado Colegios:</span>
                    <span className="font-bold text-white">{activeSchool.subscriptionPlan}</span>
                  </div>
                  <div className="flex justify-between items-center leading-none">
                    <span className="text-slate-400">Campaña Fijada:</span>
                    <span className="font-mono text-[10px] bg-indigo-950 text-indigo-200 px-1.5 py-0.5 rounded font-bold" title={currentCampaign?.id}>
                      {currentCampaign?.name || activeSchool.campaignId || 'BASE-2026'}
                    </span>
                  </div>
                </div>

                <div className="bg-white/5 p-3 rounded-lg border border-white/10 space-y-1 text-[11px] leading-relaxed text-indigo-200">
                  <span>💡 <strong>Evolución Modular:</strong> Habilite nuevos módulos de <em>Finanzas y rendición de cuentas</em> o <em>Mensajería</em> cuando su presupuesto lo permita. El sistema no cobra costos de instalación ni multas por desuscripción.</span>
                </div>
              </div>

              {/* Payment of license bills history */}
              <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-3xs space-y-3">
                <h4 className="font-bold text-slate-900 text-xs flex items-center gap-1.5 border-b pb-2">
                  <Clock className="w-4 h-4 text-indigo-650" /> Historial de Invoices & Facturas de Licencia
                </h4>

                {filteredPayments.length === 0 ? (
                  <p className="text-slate-400 text-[11px] py-4 text-center">No se registran documentos de facturaciones pendientes o cobradas para este establecimiento.</p>
                ) : (
                  <div className="space-y-2.5 max-h-64 overflow-y-auto pr-1">
                    {filteredPayments.map((pay) => (
                      <div key={pay.id} className="p-3 border rounded-xl hover:bg-slate-50 transition-all text-xs font-sans space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="font-mono font-bold text-slate-800">{pay.id}</span>
                          <span className={`px-2 py-0.5 rounded text-[9px] font-black uppercase inline-block ${
                            pay.status === 'Pagado'
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-rose-100 text-rose-800'
                          }`}>
                            {pay.status}
                          </span>
                        </div>

                        <div className="flex justify-between items-center leading-tight">
                          <div>
                            <span className="text-slate-400 text-[10px] block">Monto Factura:</span>
                            <span className="font-mono font-extrabold text-slate-950">${pay.amount.toLocaleString('es-CL')} CLP</span>
                          </div>
                          <div className="text-right">
                            <span className="text-slate-400 text-[10px] block">Vence o Venció el:</span>
                            <span className="font-mono text-slate-650">{pay.dueDate}</span>
                          </div>
                        </div>

                        {/* Actions for this invoice */}
                        <div className="flex justify-between items-center pt-1 border-t border-slate-100">
                          <button
                            onClick={() => setSelectedBillForMockPdf(pay)}
                            className="text-[10px] text-indigo-600 hover:text-indigo-800 font-bold flex items-center gap-1 p-0.5 cursor-pointer"
                          >
                            <Download className="w-3.5 h-3.5" /> Descargar Factura
                          </button>

                          {pay.status !== 'Pagado' && (
                            <button
                              onClick={() => {
                                onPaySaaSPayment(pay.id);
                                alert(`💳 Simulación de Pago Recibida!\nSe ha completado la transacción WebPay para el Invoice [${pay.id}] por un importe de $${pay.amount.toLocaleString('es-CL')} CLP.\nSu cuenta escolar se encuentra totalmente al día.`);
                              }}
                              className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-1 px-2.5 rounded-lg text-[9.5px] cursor-pointer"
                            >
                              Pagar Vía WebPay
                            </button>
                          )}
                        </div>

                      </div>
                    ))}
                  </div>
                )}
              </div>

            </div>

          </div>

        </div>
        )
      ) : activeSubTab === 'configuracion-dashboard' ? (
        <SostenedorConfigDashboardView 
          activeRole={activeRole}
          currentUserName={currentUserName}
        />
      ) : activeSubTab === 'configuracion-global' ? (
        /* Global configurations wrench subpanel */
        <div className="space-y-6 text-left animate-fade-in animate-slide-in" id="global-config-panel">
          <div className="bg-slate-900 rounded-xl p-5 border border-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <span className="text-[10px] font-black tracking-wider text-emerald-400 uppercase bg-emerald-500/10 px-2.5 py-0.5 rounded border border-emerald-500/20">
                🔧 Canal de Comunicaciones
              </span>
              <h3 className="text-sm font-black text-white flex items-center gap-1.5 leading-none">
                <Settings className="w-4 h-4 text-[#22c55e] animate-spin-slow" />
                Configurar Mensajería Escolar
              </h3>
              <p className="text-slate-400 text-[11px] leading-tight">
                Configure las directivas, regulaciones de redacción, restricciones y privilegios comunicativos de cada rol de la comunidad.
              </p>
            </div>
            {showConfigSavedNotice && (
              <span className="text-[10px] bg-[#22c55e] text-slate-950 font-extrabold px-3 py-1 rounded-lg animate-pulse shrink-0">
                ✓ Ajustes Guardados en Servidor
              </span>
            )}
          </div>

          <div className="w-full space-y-6 font-sans text-xs">
            {/* Form options */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-6 shadow-3xs text-slate-800">
              
              {/* Section: Mensajería por Roles o Personalizado */}
              <div className="space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b pb-3">
                  <div>
                    <h4 className="font-extrabold text-slate-900 text-[13px] flex items-center gap-1.5 text-indigo-900">
                      🛡️ Configuración de Privilegios y Ámbitos de Alcance por Rol
                    </h4>
                    <p className="text-slate-500 text-[10.5px] mt-0.5 leading-normal">
                      Gestione las atribuciones comunicativas de cada estamento escolar (incluidos Estudiantes y Apoderados). Defina quiénes pueden redactar, su nivel de alcance y qué tipos de destinatarios pueden contactar de manera personalizada.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                      {/* Left list of roles - lg:col-span-5 */}
                      <div className="lg:col-span-5 border border-slate-200 rounded-xl bg-slate-50/50 p-4 space-y-2.5 max-h-[460px] overflow-y-auto">
                        <span className="block text-[9.5px] font-extrabold text-slate-400 uppercase tracking-widest mb-1">
                          Seleccionar Rol de Comunidad
                        </span>
                        {rolePolicies.map(policy => {
                          const isSelected = selectedRolePolicy === policy.role;
                          let scopeBadgeColor = 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-350';
                          if (policy.scope === 'global') {
                            scopeBadgeColor = 'bg-indigo-50 text-indigo-700 border border-indigo-100';
                          } else if (policy.scope === 'jefatura') {
                            scopeBadgeColor = 'bg-amber-50 text-amber-700 border border-amber-100';
                          } else if (policy.scope === 'custom') {
                            scopeBadgeColor = 'bg-violet-50 text-violet-700 border border-violet-100';
                          }

                          return (
                            <button
                              key={policy.role}
                              type="button"
                              onClick={() => setSelectedRolePolicy(policy.role)}
                              className={`w-full text-left p-3 rounded-xl border text-xs transition-all duration-150 flex items-center justify-between cursor-pointer ${
                                isSelected 
                                  ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm font-bold scale-[1.01]' 
                                  : 'bg-white hover:bg-slate-50 text-slate-850 border-slate-200 hover:border-slate-300'
                              }`}
                            >
                              <div className="flex flex-col space-y-1">
                                <span className="font-bold flex items-center gap-1.5 text-[11.5px]">
                                  {policy.role === 'Personalizado' && '⚙️ Cargo Personalizado / Delegado'}
                                  {policy.role === 'Sostenedor' && '💼 Sostenedor'}
                                  {policy.role === 'Director' && '👑 Director(a)'}
                                  {policy.role === 'UTP' && '📚 Coordinador UTP'}
                                  {policy.role === 'Finanzas' && '💰 Finanzas'}
                                  {policy.role === 'Profesor' && '👨‍🏫 Docente / Profesor'}
                                  {policy.role === 'EspecialistaPIE' && '🎯 Especialista PIE'}
                                  {policy.role === 'Convivencia' && '🤝 Convivencia Escolar'}
                                  {policy.role === 'Estudiante' && '👨‍🎓 Estudiante / Apoderado'}
                                </span>
                                <div className="flex items-center gap-1.5">
                                  <span className={`text-[9px] px-1.5 py-0.2 rounded font-semibold ${
                                    isSelected ? 'bg-indigo-500 text-white' : scopeBadgeColor
                                  }`}>
                                    Alcance: {policy.scope === 'global' ? 'Global' : policy.scope === 'jefatura' ? 'Solo Jefatura' : 'Personalizado'}
                                  </span>
                                </div>
                              </div>
                              <span className={`px-2 py-0.5 rounded text-[8.5px] font-black uppercase tracking-wider ${
                                policy.canSend 
                                  ? isSelected ? 'bg-indigo-500 text-white border border-indigo-400' : 'bg-emerald-100 text-emerald-800'
                                  : isSelected ? 'bg-slate-700 text-slate-300' : 'bg-slate-200 text-slate-600'
                              }`}>
                                {policy.canSend ? '✍️ Redacta' : '📩 Recibe'}
                              </span>
                            </button>
                          );
                        })}
                      </div>

                      {/* Right detailed settings for selected role - lg:col-span-7 */}
                      <div className="lg:col-span-7">
                        {selectedRolePolicy && (() => {
                          const activePolicy = rolePolicies.find(p => p.role === selectedRolePolicy);
                          if (!activePolicy) return null;
                          return (
                            <div className="border border-slate-200 rounded-xl bg-white p-5 space-y-5 shadow-3xs text-slate-800">
                              
                              {/* Header & Main Authorization Switch */}
                              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b pb-4">
                                <div>
                                  <span className="text-[9.5px] text-slate-400 font-extrabold uppercase tracking-wider">Configuración del Estamento</span>
                                  <h5 className="font-extrabold text-slate-950 text-sm mt-0.5 flex items-center gap-1.5">
                                    {activePolicy.role === 'Personalizado' && '⚙️ Cargo Personalizado / Delegado'}
                                    {activePolicy.role === 'Sostenedor' && '💼 Sostenedor'}
                                    {activePolicy.role === 'Director' && '👑 Director(a)'}
                                    {activePolicy.role === 'UTP' && '📚 Coordinador UTP'}
                                    {activePolicy.role === 'Finanzas' && '💰 Finanzas'}
                                    {activePolicy.role === 'Profesor' && '👨‍🏫 Docente / Profesor'}
                                    {activePolicy.role === 'EspecialistaPIE' && '🎯 Especialista PIE'}
                                    {activePolicy.role === 'Convivencia' && '🤝 Convivencia Escolar'}
                                    {activePolicy.role === 'Estudiante' && '👨‍🎓 Estudiante / Apoderado'}
                                  </h5>
                                </div>

                                <label className="relative inline-flex items-center cursor-pointer select-none bg-slate-50 hover:bg-slate-100 p-2 rounded-lg border transition-colors shrink-0">
                                  <input 
                                    type="checkbox" 
                                    checked={activePolicy.canSend} 
                                    onChange={e => handleUpdatePolicyField('canSend', e.target.checked)}
                                    className="sr-only peer"
                                  />
                                  <div className="w-8 h-4.5 bg-slate-250 rounded-full peer peer-checked:after:translate-x-3.5 peer-checked:after:border-white after:content-[''] after:absolute after:top-[10px] after:left-[10px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-3.5 after:w-3.5 after:transition-all peer-checked:bg-indigo-600"></div>
                                  <span className="ml-2 font-bold text-[10px] text-slate-700">Permitir Redactar</span>
                                </label>
                              </div>

                              {/* Authorization Status Alert Box */}
                              <div className={`p-3 rounded-lg border text-[10.5px] leading-relaxed flex items-start gap-2.5 ${
                                activePolicy.canSend 
                                  ? 'bg-emerald-50/50 border-emerald-200/60 text-emerald-950' 
                                  : 'bg-slate-50 border-slate-200 text-slate-550'
                              }`}>
                                <span className="text-sm shrink-0">{activePolicy.canSend ? '✅' : '🔒'}</span>
                                <div>
                                  <p className="font-bold">{activePolicy.canSend ? 'Privilegio de Redactor Autorizado' : 'Buzón Limitado a Solo Recepción'}</p>
                                  <p className="text-[10px] opacity-90 mt-0.5">
                                    {activePolicy.canSend 
                                      ? 'Este estamento tiene permisos para iniciar correspondencia y emitir comunicados oficiales según el ámbito configurado abajo.' 
                                      : 'Este rol solo actúa de oyente pasivo de anuncios. No podrá ver el botón de Redactar ni enviar circulares en la mensajería.'}
                                  </p>
                                </div>
                              </div>

                              {activePolicy.canSend ? (
                                <div className="space-y-5 pt-1">
                                  {/* Scope Selection Box (Fully Custom Card Buttons) */}
                                  <div className="space-y-2">
                                    <span className="block text-[9.5px] font-extrabold text-slate-400 uppercase tracking-widest select-none">
                                      Ámbito de Alcance y Difusión
                                    </span>
                                    
                                    <div className="grid grid-cols-1 gap-2.5">
                                      {[
                                        {
                                          id: 'global',
                                          title: '🌐 Ámbito Global y Abierto',
                                          desc: 'Emisión libre a cualquier estamento de la comunidad escolar (estudiantes, apoderados, docentes y administrativos) sin filtros restrictivos.',
                                          details: 'Permite enviar circulares masivas a todo el establecimiento con un solo clic. Ideal para coordinar decisiones estratégicas e institucionales de carácter general.',
                                          examples: '💡 Ejemplos: Circular de suspensión de clases por fuerza mayor, informativos de mensualidades, comunicados institucionales de Dirección.',
                                          targetRoles: '🎯 Perfiles ideales: Sostenedores, Directores, Coordinadores UTP Generales.'
                                        },
                                        {
                                          id: 'jefatura',
                                          title: '🏫 Ámbito de Jefatura / Grupo',
                                          desc: 'Restringe la difusión comunicativa estrictamente a los estudiantes y apoderados de su propio curso jefatura o talleres asignados.',
                                          details: 'El emisor solo puede ver e interactuar con los alumnos y familias del aula o taller que tiene a cargo en el sistema, evitando saturar a otros cursos.',
                                          examples: '💡 Ejemplos: Recordatorio de reunión de apoderados de su curso jefatura, pauta de evaluaciones mensuales del nivel, avisos de conducta localizada.',
                                          targetRoles: '🎯 Perfiles ideales: Profesores Jefes, Profesores de Asignatura, Talleristas o Instructores.'
                                        },
                                        {
                                          id: 'custom',
                                          title: '⚙️ Ámbito Personalizado y Selectivo',
                                          desc: 'Permite definir de manera manual los tipos de destinatarios permitidos que aparecerán en su interfaz de redacción.',
                                          details: 'Activa o desactiva selectores específicos de forma quirúrgica. Proporciona control total para perfiles técnicos u operativos intermedios.',
                                          examples: '💡 Ejemplos: Especialistas PIE que solo contactan a alumnos integrados y a sus respectivos tutores, administrativos de admisión o secretaría.',
                                          targetRoles: '🎯 Perfiles ideales: Especialistas PIE, Psicopedagogos, Psicólogos, Inspectores de ciclo.'
                                        }
                                      ].map((scOption) => {
                                        const isSelected = activePolicy.scope === scOption.id;
                                        return (
                                          <button
                                            key={scOption.id}
                                            type="button"
                                            onClick={() => handleUpdatePolicyField('scope', scOption.id)}
                                            className={`w-full text-left p-4 rounded-xl border transition-all text-xs flex items-start gap-3.5 cursor-pointer ${
                                              isSelected 
                                                ? 'bg-indigo-50/50 border-indigo-400 ring-1 ring-indigo-400/50 text-indigo-950 font-bold' 
                                                : 'bg-white hover:bg-slate-50 border-slate-200 text-slate-700'
                                            }`}
                                          >
                                            <div className="mt-0.5 shrink-0">
                                              <div className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                                                isSelected ? 'border-indigo-600 bg-indigo-600 text-white' : 'border-slate-300 bg-white'
                                              }`}>
                                                {isSelected && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                                              </div>
                                            </div>
                                            <div className="space-y-1.5 w-full">
                                              <span className={`font-bold block text-[11.5px] ${isSelected ? 'text-indigo-900' : 'text-slate-900'}`}>
                                                {scOption.title}
                                              </span>
                                              <span className="text-[10px] font-medium text-slate-500 leading-snug block">
                                                {scOption.desc}
                                              </span>
                                              
                                              {/* Extended details and practical examples */}
                                              <div className={`pt-2 mt-1.5 border-t border-dashed space-y-1 text-[9.5px] leading-relaxed font-sans ${
                                                isSelected ? 'border-indigo-200 text-indigo-900/90' : 'border-slate-100 text-slate-500'
                                              }`}>
                                                <p className="font-medium">{scOption.details}</p>
                                                <p className="font-semibold text-slate-700 dark:text-slate-300">{scOption.examples}</p>
                                                <p className="font-bold text-indigo-600/95">{scOption.targetRoles}</p>
                                              </div>
                                            </div>
                                          </button>
                                        );
                                      })}
                                    </div>
                                  </div>

                                  {/* Custom Destinatarios Checkbox Cards */}
                                  <div className="space-y-2.5 pt-2 border-t border-slate-100">
                                    <div className="flex items-center justify-between">
                                      <span className="block text-[9.5px] font-extrabold text-slate-400 uppercase tracking-widest select-none">
                                        Destinatarios Permitidos en Redacción
                                      </span>
                                      {activePolicy.scope !== 'custom' && (
                                        <span className="text-[9px] bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded font-bold uppercase select-none">
                                          Preestablecido por Ámbito
                                        </span>
                                      )}
                                    </div>
                                    
                                    <p className="text-[10px] text-slate-400 leading-tight">
                                      Defina con precisión qué pestañas y filtros de selección de destinatarios se activarán en el formulario de envío:
                                    </p>

                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-1.5">
                                      {[
                                        { key: 'todos', label: 'Toda la Comunidad', badge: 'Global', desc: 'Emisiones masivas generales', icon: '🌍', color: 'emerald' },
                                        { key: 'cursos', label: 'Curso / Nivel Completo', badge: 'Grupal', desc: 'Filtros de cursos completos', icon: '👨‍🎓', color: 'blue' },
                                        { key: 'estudiantes', label: 'Estudiante Individual', badge: 'Focalizado', desc: 'Envío uno a uno a estudiantes', icon: '👦', color: 'amber' },
                                        { key: 'apoderados', label: 'Apoderado del Alumno', badge: 'Familia', desc: 'Mensajería directa a apoderados', icon: '👪', color: 'violet' },
                                        { key: 'colegio_roles', label: 'Roles de Funcionarios', badge: 'Interno', desc: 'Envío masivo por estamentos', icon: '🛡️', color: 'rose' },
                                        { key: 'trabajadores', label: 'Funcionario Individual', badge: 'Colegas', desc: 'Mensajería privada directiva', icon: '👷', color: 'slate' }
                                      ].map((target) => {
                                        const isChecked = activePolicy.allowedTargets[target.key as keyof RoleMessagingPolicy['allowedTargets']];
                                        const isDisabled = activePolicy.scope !== 'custom';
                                        
                                        // Auto-determined status based on scope presets to make UX exceptionally clean
                                        let activeState = isChecked;
                                        if (activePolicy.scope === 'global') {
                                          activeState = true; // All targets allowed in global
                                        } else if (activePolicy.scope === 'jefatura') {
                                          // Only cursors, students, parents allowed
                                          activeState = ['cursos', 'estudiantes', 'apoderados'].includes(target.key);
                                        }

                                        let cardColorStyle = 'border-slate-200 bg-white hover:bg-slate-50';
                                        if (activeState) {
                                          if (target.color === 'emerald') cardColorStyle = 'border-emerald-200 bg-emerald-50/20 text-emerald-950 ring-1 ring-emerald-300/30';
                                          else if (target.color === 'blue') cardColorStyle = 'border-blue-200 bg-blue-50/20 text-blue-950 ring-1 ring-blue-300/30';
                                          else if (target.color === 'amber') cardColorStyle = 'border-amber-200 bg-amber-50/20 text-amber-950 ring-1 ring-amber-300/30';
                                          else if (target.color === 'violet') cardColorStyle = 'border-violet-200 bg-violet-50/20 text-violet-950 ring-1 ring-violet-300/30';
                                          else if (target.color === 'rose') cardColorStyle = 'border-rose-200 bg-rose-50/20 text-rose-950 ring-1 ring-rose-300/30';
                                          else cardColorStyle = 'border-slate-300 bg-slate-50 text-slate-900 ring-1 ring-slate-300/30';
                                        }

                                        return (
                                          <div
                                            key={target.key}
                                            onClick={() => {
                                              if (!isDisabled) {
                                                handleUpdatePolicyTarget(target.key as any, !isChecked);
                                              }
                                            }}
                                            className={`p-2.5 rounded-xl border text-left transition-all flex items-start gap-2.5 ${cardColorStyle} ${
                                              isDisabled ? 'opacity-85 cursor-not-allowed' : 'cursor-pointer select-none hover:scale-[1.01]'
                                            }`}
                                          >
                                            <div className="mt-1 shrink-0">
                                              <input 
                                                type="checkbox" 
                                                disabled={isDisabled}
                                                checked={activeState} 
                                                onChange={() => {}} // handled by div onClick
                                                className={`rounded pointer-events-none ${
                                                  target.color === 'emerald' ? 'text-emerald-600 focus:ring-emerald-500' :
                                                  target.color === 'blue' ? 'text-blue-600 focus:ring-blue-500' :
                                                  target.color === 'amber' ? 'text-amber-600 focus:ring-amber-500' :
                                                  target.color === 'violet' ? 'text-violet-600 focus:ring-violet-500' :
                                                  target.color === 'rose' ? 'text-rose-600 focus:ring-rose-500' :
                                                  'text-indigo-600 focus:ring-indigo-500'
                                                }`} 
                                              />
                                            </div>
                                            <div className="space-y-0.5">
                                              <div className="flex items-center gap-1.5">
                                                <span className="text-[10.5px] font-bold text-slate-800 leading-none">
                                                  {target.icon} {target.label}
                                                </span>
                                              </div>
                                              <span className="text-[9px] text-slate-450 block leading-tight">
                                                {target.desc}
                                              </span>
                                            </div>
                                          </div>
                                        );
                                      })}
                                    </div>
                                  </div>
                                </div>
                              ) : (
                                <div className="flex flex-col items-center justify-center p-8 border border-dashed rounded-xl bg-slate-50/50 text-center space-y-2.5 select-none my-4">
                                  <span className="text-2xl">🔏</span>
                                  <span className="font-extrabold text-[11px] text-slate-700">Canal de Comunicación Pasivo</span>
                                  <p className="text-[10px] text-slate-450 max-w-[280px] leading-relaxed mx-auto">
                                    Los usuarios con perfil de <strong>{activePolicy.role}</strong> no dispondrán de atribuciones de redacción en su buzón de mensajería, limitándose a un uso pasivo como receptores y lectores autorizados de circulares oficiales.
                                  </p>
                                </div>
                              )}
                            </div>
                          );
                        })()}
                      </div>
                    </div>
                  </div>

                {/* Guardado */}
              <div className="pt-4 border-t flex justify-end gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => {
                    // Save values to localStorage
                    saveToStorage('school_config_auto_alert_atraso', autoAlertAtraso);
                    saveToStorage('school_config_tolerance_atraso', toleranceAtraso);
                    saveToStorage('school_config_auto_alert_inasistencia', autoAlertInasistencia);
                    saveToStorage('school_config_allow_student_messaging', allowStudentMessaging);
                    saveToStorage('school_config_allow_guardian_messaging', allowGuardianMessaging);
                    saveToStorage('school_config_allowed_courses_sending', allowedCoursesSending);
                    saveToStorage('school_config_messaging_roles_v2', rolePolicies);
                    
                    setShowConfigSavedNotice(true);
                    setTimeout(() => setShowConfigSavedNotice(false), 3000);
                    alert('⚙️ AJUSTES ESCOLARES GUARDADOS:\n\nLas políticas y privilegios comunicativos de la comunidad ZenClass para cada rol han sido propagados exitosamente en la base de datos local y simulada del establecimiento.');
                  }}
                  className="bg-indigo-650 hover:bg-indigo-700 text-white font-extrabold px-6 py-2.5 rounded-xl shadow-xs transition-colors cursor-pointer"
                >
                  ✓ Confirmar y Aplicar Políticas
                </button>
              </div>

            </div>
          </div>
        </div>
      ) : activeSubTab === 'control-acceso' ? (
        /* Config. Control de Acceso subpanel */
        <div className="space-y-6 text-left animate-fade-in animate-slide-in" id="control-acceso-panel">
          
          {/* Top Banner and Quick Stats */}
          <div className="bg-slate-900 rounded-2xl p-6 border border-slate-800 space-y-4">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div className="space-y-1">
                <span className="text-[10px] font-black tracking-wider text-[#38bdf8] uppercase bg-[#38bdf8]/10 px-2.5 py-0.5 rounded border border-[#38bdf8]/20">
                  🔒 Config. Control de Acceso y Portal de Seguridad
                </span>
                <h3 className="text-base font-black text-white flex items-center gap-1.5 leading-none">
                  <ShieldCheck className="w-5 h-5 text-[#38bdf8]" />
                  Control de Terminales de Acceso & Perfil Oficial de Portería/Inspectores
                </h3>
                <p className="text-slate-400 text-[11px] leading-tight max-w-2xl">
                  Defina las entradas y accesos del establecimiento, administre tótems y equipos con sesiones inspectoras en vivo y cree perfiles de portería para auditar la trazabilidad de entrada y salida de cada alumno.
                </p>
              </div>
               <div className="flex items-center gap-2 shrink-0">
                {showConfigSavedNotice && (
                  <span className="text-[10px] bg-[#22c55e] text-slate-950 font-extrabold px-3 py-1 rounded-lg animate-pulse">
                    ✓ Sincronizado con Hardware
                  </span>
                )}
              </div>
            </div>

            {/* Dashboard Quick Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-2 border-t border-slate-850 text-white font-mono">
              <div className="bg-slate-950/40 p-3 rounded-xl border border-slate-800">
                <span className="text-slate-500 text-[9px] block uppercase">Puntos de Acceso / Accesos</span>
                <span className="text-lg font-black text-[#38bdf8]">{accessPoints.length} Registrados</span>
              </div>
              <div className="bg-slate-950/40 p-3 rounded-xl border border-slate-800">
                <span className="text-slate-500 text-[9px] block uppercase">Personal Inspectores/Portería</span>
                <span className="text-lg font-black text-indigo-300">{workersList.filter(w => w.position?.toLowerCase().includes('inspect') || w.position?.toLowerCase().includes('port')).length} Activos</span>
              </div>
              <div className="bg-slate-950/40 p-3 rounded-xl border border-slate-800">
                <span className="text-slate-500 text-[9px] block uppercase">Equipos en Sesión en Vivo</span>
                <span className="text-lg font-black text-emerald-400">{accessPoints.filter(ap => ap.isOnline).length} ON / {accessPoints.length}</span>
              </div>
              <div className="bg-slate-950/40 p-3 rounded-xl border border-slate-800">
                <span className="text-slate-500 text-[9px] block uppercase">Trazabilidad de Tránsito (Hoy)</span>
                <span className="text-lg font-black text-amber-300">{accessLogs.length} Registros</span>
              </div>
            </div>
          </div>

          <div className="space-y-6 w-full font-sans text-xs">
            
            {/* Navigational Sub-Tabs for streamlined control */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 bg-slate-100 p-1.5 rounded-2xl border border-slate-200">
              <button
                type="button"
                onClick={() => setAccessControlActiveTab('alerts')}
                className={`flex items-center justify-center gap-3 py-3 px-4 rounded-xl font-extrabold text-xs transition-all cursor-pointer ${
                  accessControlActiveTab === 'alerts'
                    ? 'bg-white text-indigo-950 shadow-sm border border-slate-200/80'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-white/50'
                }`}
              >
                <span className="text-base">📟</span>
                <div className="text-left">
                  <span className="block leading-none font-black">Alertas y Tolerancias</span>
                  <span className="block text-[9px] text-slate-450 font-medium mt-1">Alertas en tiempo real para apoderados</span>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setAccessControlActiveTab('devices')}
                className={`flex items-center justify-center gap-3 py-3 px-4 rounded-xl font-extrabold text-xs transition-all cursor-pointer ${
                  accessControlActiveTab === 'devices'
                    ? 'bg-white text-indigo-950 shadow-sm border border-slate-200/80'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-white/50'
                }`}
              >
                <span className="text-base">🎛️</span>
                <div className="text-left">
                  <span className="block leading-none font-black">Terminales y Accesos</span>
                  <span className="block text-[9px] text-slate-450 font-medium mt-1">{accessPoints.length} puntos de control biométrico</span>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setAccessControlActiveTab('permissions')}
                className={`flex items-center justify-center gap-3 py-3 px-4 rounded-xl font-extrabold text-xs transition-all cursor-pointer ${
                  accessControlActiveTab === 'permissions'
                    ? 'bg-white text-indigo-950 shadow-sm border border-slate-200/80'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-white/50'
                }`}
              >
                <span className="text-base">🔑</span>
                <div className="text-left">
                  <span className="block leading-none font-black">Permisos de Funcionarios</span>
                  <span className="block text-[9px] text-slate-450 font-medium mt-1">Matriz granular de privilegios</span>
                </div>
              </button>
            </div>

            {/* TAB CONTENT 1: ALERTS & TOLERANCE */}
            {accessControlActiveTab === 'alerts' && (
              <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-6 shadow-3xs text-slate-800 animate-slide-in">
                <div className="border-b pb-4">
                  <h4 className="font-extrabold text-slate-900 text-sm flex items-center gap-2 text-indigo-900">
                    <span>📟</span> Panel Central de Alertas, Tolerancias y Comunicados
                  </h4>
                  <p className="text-slate-500 text-2xs mt-1 leading-normal">
                    Administre de forma centralizada la configuración del canal de correos automáticos, márgenes de tolerancia de atraso en portería y las plantillas oficiales que se despachan a los apoderados.
                  </p>
                </div>
                
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                  
                  {/* Left Column: Directives & Mailer Channel Status */}
                  <div className="lg:col-span-5 space-y-5">
                    
                    {/* General Rules Card */}
                    <div className="bg-slate-50/60 border border-slate-200 rounded-2xl p-4.5 space-y-4">
                      <h5 className="text-[11px] font-black uppercase tracking-wider text-indigo-950 flex items-center gap-1.5 border-b pb-2 border-slate-200/60">
                        <Settings className="w-3.5 h-3.5 text-indigo-600" />
                        Directivas de Envío
                      </h5>

                      {/* Lateness Toggle */}
                      <div className="flex items-start justify-between gap-3">
                        <div className="space-y-0.5">
                          <span className="font-bold text-slate-950 text-xs block">Envíos de Atrasos en Tiempo Real</span>
                          <p className="text-slate-500 text-[10px] leading-snug">
                            Alerta al apoderado vía email al marcar retraso en tótems o tiqueteras.
                          </p>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer select-none shrink-0 mt-0.5">
                          <input 
                            type="checkbox" 
                            checked={autoAlertAtraso} 
                            onChange={e => setAutoAlertAtraso(e.target.checked)}
                            className="sr-only peer"
                          />
                          <div className="w-9 h-5 bg-slate-200 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-350 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-indigo-650"></div>
                        </label>
                      </div>

                      {/* Lateness Tolerance Slider */}
                      {autoAlertAtraso && (
                        <div className="p-3 bg-indigo-50/30 rounded-xl border border-indigo-100/65 space-y-2.5 animate-slide-in">
                          <div className="flex justify-between items-center text-2xs">
                            <span className="font-black text-indigo-950">Tolerancia de Atraso Registrado</span>
                            <span className="font-mono font-black text-indigo-700 bg-white px-2 py-0.5 rounded border border-indigo-200 text-xs shadow-3xs">{toleranceAtraso} min.</span>
                          </div>
                          <input 
                            type="range"
                            min="1" 
                            max="30" 
                            step="1" 
                            value={toleranceAtraso} 
                            onChange={e => setToleranceAtraso(Number(e.target.value))}
                            className="w-full accent-indigo-650 cursor-pointer h-1.5 bg-slate-200 rounded-lg"
                          />
                          <p className="text-[9.5px] text-indigo-650 leading-tight font-medium">
                            Los retrasos inferiores a este límite no dispararán alarmas urgentes al tutor, tolerando imprevistos de transporte.
                          </p>
                        </div>
                      )}

                      {/* Absence Toggle */}
                      <div className="flex items-start justify-between gap-3 pt-2 border-t border-slate-200/50">
                        <div className="space-y-0.5">
                          <span className="font-bold text-slate-950 text-xs block">Alerta Masiva de Inasistencias</span>
                          <p className="text-slate-500 text-[10px] leading-snug">
                            Despacha notificaciones de alumnos ausentes al cierre del primer bloque de asistencia lectiva.
                          </p>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer select-none shrink-0 mt-0.5">
                          <input 
                            type="checkbox" 
                            checked={autoAlertInasistencia} 
                            onChange={e => setAutoAlertInasistencia(e.target.checked)}
                            className="sr-only peer"
                          />
                          <div className="w-9 h-5 bg-slate-200 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-350 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-indigo-650"></div>
                        </label>
                      </div>
                    </div>

                    {/* Centralized Mailer Card */}
                    <div className="bg-slate-50/60 border border-slate-200 rounded-2xl p-4.5 space-y-3.5">
                      <h5 className="text-[11px] font-black uppercase tracking-wider text-indigo-950 flex items-center gap-1.5 border-b pb-2 border-slate-200/60">
                        <ShieldAlert className="w-3.5 h-3.5 text-indigo-600" />
                        Servicio Central ZenClass Mailer
                      </h5>
                      <p className="text-[11px] text-slate-650 leading-normal">
                        Para resguardar la seguridad y reputación del dominio educativo del colegio, la entrega de correos se procesa de forma directa mediante la pasarela autorizada de <strong>ZenClass</strong>. No requiere ingresar claves de SMTP locales.
                      </p>

                      <div className="border border-slate-200/60 rounded-xl bg-white p-3 space-y-2 text-2xs font-semibold text-slate-700">
                        <div className="flex justify-between items-center border-b border-slate-100 pb-1.5">
                          <span className="text-slate-450">Remitente:</span>
                          <span className="font-mono text-indigo-700 bg-indigo-50/50 px-1.5 py-0.5 rounded">notificaciones@zenclass.cl</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-slate-450">Tasa de Entrega:</span>
                          <span className="text-emerald-700 font-extrabold flex items-center gap-1">
                            <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                            99.8% (Verificado)
                          </span>
                        </div>
                      </div>

                      <div className="pt-1">
                        <button
                          type="button"
                          onClick={() => {
                            setTestingConnection(true);
                            setTestSuccess(null);
                            setTimeout(() => {
                              setTestingConnection(false);
                              setTestSuccess(true);
                            }, 1500);
                          }}
                          disabled={testingConnection}
                          className="w-full bg-slate-200/70 hover:bg-slate-200 text-slate-800 border border-slate-250 font-extrabold text-[10.5px] px-3.5 py-2 rounded-xl cursor-pointer transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                        >
                          {testingConnection ? (
                            <>
                              <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                              Verificando canal central...
                            </>
                          ) : (
                            <>
                              <Send className="w-3.5 h-3.5 text-slate-600" />
                              Verificar Canal de Correo
                            </>
                          )}
                        </button>
                        
                        {testSuccess && (
                          <div className="mt-2 text-center text-[10px] text-emerald-800 bg-emerald-50 border border-emerald-150 py-1.5 px-2 rounded-lg font-bold flex items-center justify-center gap-1 animate-fade-in">
                            <Check className="w-3.5 h-3.5 text-emerald-600" />
                            Servicio ZenClass Mailer Activo y Conectado
                          </div>
                        )}
                      </div>
                    </div>

                  </div>

                  {/* Right Column: Templates Editor */}
                  <div className="lg:col-span-7 bg-slate-50/50 border border-slate-200 rounded-2xl p-5 space-y-4">
                    <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3 border-b border-slate-200/60 pb-3">
                      <div>
                        <h5 className="text-[11px] font-black uppercase tracking-wider text-indigo-950 flex items-center gap-1.5">
                          <FileText className="w-3.5 h-3.5 text-indigo-650" />
                          Contenido de Plantillas
                        </h5>
                        <p className="text-slate-500 text-[10px] mt-0.5">
                          Escriba el asunto y cuerpo de los avisos automáticos.
                        </p>
                      </div>

                      {/* Template Toggle Bar */}
                      <div className="flex bg-slate-200/80 rounded-lg p-0.5 border border-slate-300/40 select-none self-start shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            setActiveTemplateType('atraso');
                            setTestSuccess(null);
                          }}
                          className={`px-2.5 py-1 rounded text-[10px] font-extrabold cursor-pointer transition-all ${
                            activeTemplateType === 'atraso' ? 'bg-white text-slate-900 shadow-3xs' : 'text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          ⏱️ Atraso
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setActiveTemplateType('inasistencia');
                            setTestSuccess(null);
                          }}
                          className={`px-2.5 py-1 rounded text-[10px] font-extrabold cursor-pointer transition-all ${
                            activeTemplateType === 'inasistencia' ? 'bg-white text-slate-900 shadow-3xs' : 'text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          🔴 Inasistencia
                        </button>
                      </div>
                    </div>

                    <div className="space-y-3.5">
                      {/* Email Subject */}
                      <div className="space-y-1">
                        <label className="block text-[9.5px] font-black text-slate-500 uppercase tracking-wider pl-0.5">
                          Asunto del Correo (Subject)
                        </label>
                        <input
                          type="text"
                          value={alertTemplates[activeTemplateType].subject}
                          onChange={(e) => {
                            const val = e.target.value;
                            setAlertTemplates(prev => ({
                              ...prev,
                              [activeTemplateType]: {
                                ...prev[activeTemplateType],
                                subject: val
                              }
                            }));
                          }}
                          placeholder={`Ej: Notificación de ${activeTemplateType === 'atraso' ? 'Atraso' : 'Inasistencia'}`}
                          className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-800 placeholder-slate-400 focus:border-indigo-500 transition-all shadow-3xs"
                        />
                      </div>

                      {/* Email Body */}
                      <div className="space-y-1">
                        <label className="block text-[9.5px] font-black text-slate-500 uppercase tracking-wider pl-0.5">
                          Cuerpo de Mensaje (Texto Plano / HTML)
                        </label>
                        <textarea
                          rows={7}
                          value={alertTemplates[activeTemplateType].body}
                          onChange={(e) => {
                            const val = e.target.value;
                            setAlertTemplates(prev => ({
                              ...prev,
                              [activeTemplateType]: {
                                ...prev[activeTemplateType],
                                body: val
                              }
                            }));
                          }}
                          className="w-full bg-white border border-slate-200 rounded-xl p-3 font-mono text-[11px] leading-relaxed text-slate-700 focus:border-indigo-500 transition-all shadow-3xs whitespace-pre-wrap"
                        />
                      </div>

                      {/* Dynamic placeholders helper card */}
                      <div className="p-3 bg-white border border-slate-200/80 rounded-xl">
                        <div className="flex items-center gap-1.5 text-slate-800 text-[10.5px] font-bold border-b pb-1.5 mb-1.5">
                          <Info className="w-3.5 h-3.5 text-indigo-650" />
                          <span>Etiquetas dinámicas disponibles:</span>
                        </div>
                        <div className="grid grid-cols-2 gap-1.5 font-mono text-[9.5px]">
                          <div className="text-slate-600"><span className="text-indigo-600 font-extrabold">{`{estudiante_nombre}`}</span>: Nombre Alumno</div>
                          <div className="text-slate-600"><span className="text-indigo-600 font-extrabold">{`{apoderado_nombre}`}</span>: Nombre Apoderado</div>
                          <div className="text-slate-600"><span className="text-indigo-600 font-extrabold">{`{estudiante_rut}`}</span>: RUT Alumno</div>
                          <div className="text-slate-600"><span className="text-indigo-600 font-extrabold">{`{curso}`}</span>: Curso del Alumno</div>
                          <div className="text-slate-600"><span className="text-indigo-600 font-extrabold">{`{fecha}`}</span>: Fecha de incidencia</div>
                          {activeTemplateType === 'atraso' && (
                            <>
                              <div className="text-slate-600"><span className="text-indigo-600 font-extrabold">{`{hora_entrada}`}</span>: Hora Marcada</div>
                              <div className="text-slate-600"><span className="text-indigo-600 font-extrabold">{`{minutos_atraso}`}</span>: Min. Atraso</div>
                            </>
                          )}
                          <div className="text-slate-600"><span className="text-indigo-600 font-extrabold">{`{colegio_nombre}`}</span>: Su Colegio</div>
                        </div>
                      </div>
                    </div>

                  </div>

                </div>

                {/* Save Sostenedor unified alerts & tolerances config */}
                <div className="pt-4 border-t flex justify-end gap-2 text-xs">
                  {showTemplateSavedToast && (
                    <div className="bg-emerald-550 text-white px-4 py-2 rounded-xl text-xs font-black flex items-center gap-1.5 animate-fade-in shadow-3xs">
                      <Check className="w-4 h-4 text-white" />
                      ¡Configuraciones de alerta y plantillas sincronizadas con éxito!
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      // Save general rules
                      saveToStorage('school_config_auto_alert_atraso', autoAlertAtraso);
                      saveToStorage('school_config_tolerance_atraso', toleranceAtraso);
                      saveToStorage('school_config_auto_alert_inasistencia', autoAlertInasistencia);

                      // Save templates
                      localStorage.setItem('zenclass_email_templates', JSON.stringify(alertTemplates));

                      // Set visual indicators
                      setShowConfigSavedNotice(true);
                      setShowTemplateSavedToast(true);
                      setTimeout(() => {
                        setShowConfigSavedNotice(false);
                        setShowTemplateSavedToast(false);
                      }, 3500);

                      // Alert fallback for traditional Sostenedor updates
                      alert('⚙️ CONFIGURACIÓN DE ALERTAS UNIFICADA:\n\nSe han guardado de forma sincronizada las tolerancias de ingreso, las directivas de automatización y las plantillas oficiales de envío para Atrasos e Inasistencias.');
                    }}
                    className="bg-slate-900 hover:bg-black text-white font-extrabold px-6 py-2.5 rounded-xl shadow-xs transition-colors cursor-pointer border border-slate-700 flex items-center gap-1.5"
                  >
                    <span>✓</span> Guardar Configuración y Plantillas de Alerta
                  </button>
                </div>
              </div>
            )}

            {/* TAB CONTENT 2: HARDWARE ACCESS POINTS */}
            {accessControlActiveTab === 'devices' && (
              <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-6 shadow-3xs text-slate-800 animate-slide-in">
                <div className="border-b pb-3 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
                  <div>
                    <h4 className="font-extrabold text-slate-900 text-[13px] flex items-center gap-2 text-indigo-900">
                      <span>🎛️</span> Terminales Físicos y Accesos del Establecimiento
                    </h4>
                    <p className="text-slate-500 text-[10.5px] mt-1 leading-normal">
                      Vincule y administre los ordenadores, tablets y lectores biométricos instalados en las puertas y porterías del establecimiento educativo.
                    </p>
                  </div>
                  <span className="text-[10px] bg-sky-50 text-sky-700 border border-sky-200/50 font-mono font-black px-2.5 py-1 rounded-lg">
                    {accessPoints.length} Terminales Vinculados
                  </span>
                </div>

                <div className="space-y-4">
                  {accessPoints.length === 0 ? (
                    <div className="p-8 text-center bg-slate-50 rounded-xl border border-dashed text-slate-450 space-y-1">
                      <span className="text-2xl">⚠️</span>
                      <p className="font-bold text-[11px] text-slate-700">No hay terminales configurados</p>
                      <p className="text-[10px]">Utilice el formulario de abajo para registrar la primera puerta de acceso.</p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 gap-3.5">
                      {accessPoints.map((ap) => {
                        const assignedInsp = workersList.find(w => w.id === ap.inspectorId);
                        return (
                          <div key={ap.id} className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-3.5 transition-all hover:shadow-3xs hover:border-slate-350">
                            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                              <div className="space-y-1">
                                <div className="flex items-center gap-2 flex-wrap">
                                  <span className="font-black text-slate-900 text-[11.5px]">{ap.name}</span>
                                  <span className="text-[9px] font-mono text-slate-500 bg-slate-200/60 px-2 py-0.5 rounded font-bold">
                                    SERIAL: {ap.identifier}
                                  </span>
                                </div>
                                <p className="text-slate-450 text-[10px]">
                                  Hardware: <strong className="text-slate-600 font-bold">{ap.deviceType}</strong> | Última sincronización: <span className="font-mono text-indigo-650 font-bold">{ap.lastActivity || 'Sin actividad registrada'}</span>
                                </p>
                              </div>

                              {/* Status indicators & inline actions */}
                              <div className="flex items-center gap-2 shrink-0 flex-wrap">
                                {ap.isOnline ? (
                                  <span className="inline-flex items-center gap-1.5 font-mono text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-lg font-black text-[9px] uppercase tracking-wider shadow-3xs">
                                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 animate-ping"></span>
                                    ONLINE — ACTIVO
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center gap-1.5 font-mono text-rose-600 bg-rose-50 border border-rose-150 px-2.5 py-1 rounded-lg font-black text-[9px] uppercase tracking-wider">
                                    OFFLINE — CERRADO
                                  </span>
                                )}
                                
                                {/* Toggle Session action */}
                                <button
                                  type="button"
                                  onClick={() => handleToggleApSession(ap.id)}
                                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-extrabold text-[10px] border shadow-3xs cursor-pointer transition-all ${
                                    ap.isOnline 
                                      ? 'bg-amber-50 hover:bg-amber-100 text-amber-700 border-amber-200 hover:scale-102' 
                                      : 'bg-emerald-650 hover:bg-emerald-700 text-white border-emerald-700 hover:scale-102'
                                  }`}
                                  title={ap.isOnline ? "Cerrar sesión de inspección" : "Abrir sesión para permitir marcación"}
                                >
                                  <Power className="w-3.5 h-3.5" />
                                  {ap.isOnline ? 'Cerrar Sesión' : 'Iniciar Sesión'}
                                </button>

                                {/* Delete point of control */}
                                <button
                                  type="button"
                                  onClick={() => handleDeleteAccessPoint(ap.id)}
                                  className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg border border-transparent hover:border-rose-100 transition-colors cursor-pointer"
                                  title="Eliminar Acceso"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </div>

                            {/* Inspector asignado internal card */}
                            <div className="bg-white p-3 rounded-xl border border-slate-150 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-[10.5px]">
                              <div className="flex items-center gap-2.5 text-slate-700">
                                <span className="bg-indigo-50 text-indigo-700 p-1.5 rounded-full shrink-0">
                                  <User className="w-4 h-4" />
                                </span>
                                <div>
                                  <span className="text-slate-400 font-extrabold block text-[8.5px] uppercase leading-none">Inspector Responsable en Puerta</span>
                                  <span className="font-extrabold text-slate-800">
                                    {assignedInsp ? assignedInsp.name : 'No Asignado'} 
                                  </span>
                                  <span className="font-mono text-slate-400 text-[9.5px] ml-1.5 font-bold">
                                    ({assignedInsp ? (assignedInsp.position || 'Inspector de Acceso') : 'Sin inspector asignado'})
                                  </span>
                                </div>
                              </div>
                              
                              {assignedInsp && (
                                <div className="text-right text-slate-450 text-[9.5px] font-mono shrink-0 hidden sm:block">
                                  <span>RUT: {assignedInsp.rut}</span>
                                  <span className="block mt-0.5">Contacto: {assignedInsp.phone}</span>
                                </div>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Registration of new access point */}
                <form onSubmit={handleCreateAccessPoint} className="bg-slate-50 border border-dashed border-slate-200 rounded-2xl p-5 space-y-4">
                  <div className="flex items-center gap-2 text-xs font-black text-slate-800 uppercase tracking-wide border-b pb-2">
                    <span className="text-sm">➕</span> Configurar y Registrar Nuevo Acceso con Equipo Técnico
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="space-y-1">
                      <label className="text-slate-500 text-[9.5px] font-black uppercase">Nombre del Acceso / Puerta o Portón</label>
                      <input 
                        type="text" 
                        placeholder="Ej: Portón Sur Ciclo Medio"
                        value={newApName}
                        onChange={e => setNewApName(e.target.value)}
                        className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 focus:outline-indigo-500 focus:border-indigo-500 text-[11px] font-bold"
                      />
                    </div>
                    
                    <div className="space-y-1">
                      <label className="text-slate-500 text-[9.5px] font-black uppercase">Tipo de Hardware / Sensor</label>
                      <select
                        value={newApDeviceType || ''}
                        onChange={e => setNewApDeviceType(e.target.value)}
                        className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 focus:outline-indigo-500 focus:border-indigo-500 text-[11px] font-bold text-slate-800"
                      >
                        <option value="Tótem Biométrico Facial">Tótem Biométrico Facial</option>
                        <option value="Torniquete Tap RFID">Torniquete Huella/Tap RFID</option>
                        <option value="Tablet Lectora Manual">Tablet Electrónica Directa</option>
                        <option value="Pistola Lectora Código QR">Escáner Código QR Credencial</option>
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-slate-500 text-[9.5px] font-black uppercase">Identificador Serial del Equipo</label>
                      <input 
                        type="text" 
                        placeholder="Ej: EQ-HW-NFC4"
                        value={newApIdentifier}
                        onChange={e => setNewApIdentifier(e.target.value)}
                        className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 focus:outline-indigo-500 focus:border-indigo-500 font-mono text-[11px]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
                    <div className="md:col-span-2 space-y-1">
                      <label className="text-slate-500 text-[9.5px] font-black uppercase block">Portero o Inspector de Acceso Responsable</label>
                      <select
                        value={newApInspectorId || ''}
                        onChange={e => setNewApInspectorId(e.target.value)}
                        className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 focus:outline-indigo-500 focus:border-indigo-500 text-[11px] font-bold text-slate-800"
                      >
                        <option value="">-- Seleccione el Inspector Responsable --</option>
                        {workersList.map((worker) => (
                          <option key={worker.id} value={worker.id}>
                            {worker.name} ({worker.position || 'Inspector'} - {worker.rut})
                          </option>
                        ))}
                      </select>
                    </div>

                    <button
                      type="submit"
                      className="bg-indigo-650 hover:bg-indigo-700 text-white font-extrabold px-4 py-2 rounded-xl shadow-xs transition-all cursor-pointer w-full text-[11px] h-9 hover:scale-101"
                    >
                      ✓ Vincular Equipo y Crear Acceso
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* TAB CONTENT 3: GRANULAR PERMISSIONS MATRIX */}
            {accessControlActiveTab === 'permissions' && (
              <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-6 shadow-3xs text-slate-800 animate-slide-in" id="tablero-permisos-trabajador">
                <div className="border-b pb-3 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
                  <div>
                    <h4 className="font-extrabold text-slate-900 text-[13px] flex items-center gap-2 text-indigo-900">
                      <span>🔑</span> Matriz de Accesos y Permisos Granulares por Trabajador
                    </h4>
                    <p className="text-slate-500 text-[10.5px] mt-1 leading-normal">
                      Establezca las atribuciones y visibilidad de los diferentes módulos del portal de manera independiente para cada colaborador de la institución.
                    </p>
                  </div>
                  <span className="text-[10px] bg-indigo-50 text-indigo-700 border border-indigo-200/50 font-mono font-black px-2.5 py-1 rounded-lg">
                    Personalización en Vivo Activa
                  </span>
                </div>

                <div className="space-y-4">
                  {workersList.map((worker) => {
                    const isEditing = editingWorkerPermsId === worker.id;
                    const basePerms = worker.modulePermissions || {};
                    
                    // Helper to get helper text for active permission
                    const getModulePermLabel = (moduleKey: string) => {
                      const perm = basePerms[moduleKey];
                      if (perm === 'lectura') return <span className="text-amber-700 bg-amber-50 px-2 py-0.5 rounded-md font-extrabold border border-amber-200">Lectura</span>;
                      if (perm === 'oculto') return <span className="text-rose-700 bg-rose-50 px-2 py-0.5 rounded-md font-extrabold border border-rose-200">Oculto</span>;
                      return <span className="text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-md font-extrabold border border-emerald-250">Editar</span>;
                    };

                    const handleStartEdit = () => {
                      setEditingWorkerPermsId(worker.id);
                      setTempPermissions({
                        matricula: basePerms.matricula || 'editar',
                        librodigital: basePerms.librodigital || 'editar',
                        pie: basePerms.pie || 'editar',
                        convivencia: basePerms.convivencia || 'editar',
                        superintendencia: basePerms.superintendencia || 'editar',
                        facturacion: basePerms.facturacion || 'editar',
                        controlacceso: basePerms.controlacceso || 'editar'
                      });
                    };

                    const handleSavePerms = () => {
                      const updatedWorkers = workersList.map(w => {
                        if (w.id === worker.id) {
                          return {
                            ...w,
                            modulePermissions: { ...tempPermissions }
                          };
                        }
                        return w;
                      });
                      setWorkersList(updatedWorkers);
                      setEditingWorkerPermsId(null);
                      alert(`✓ PERMISOS ACTUALIZADOS CORRECTAMENTE:\n\nLos privilegios de acceso para ${worker.name} han sido sincronizados y aplicados en tiempo real.`);
                    };

                    const MODULES_INFO = [
                      { key: 'matricula', label: '📖 Matrícula' },
                      { key: 'librodigital', label: '📒 Libro Digital' },
                      { key: 'pie', label: '🎯 Módulo PIE' },
                      { key: 'convivencia', label: '🤝 Convivencia' },
                      { key: 'superintendencia', label: '💰 Rendición' },
                      { key: 'facturacion', label: '🧾 Facturación' },
                      { key: 'controlacceso', label: '🔒 Acceso/Puertas' }
                    ];

                    return (
                      <div key={worker.id} className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-4 transition-all hover:border-slate-350 hover:shadow-3xs">
                        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                          <div className="space-y-1">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="font-extrabold text-slate-900 text-xs">{worker.name}</span>
                              <span className="text-[9.5px] bg-slate-200 text-slate-600 px-2 py-0.5 rounded font-bold font-mono">RUT: {worker.rut}</span>
                              <span className="text-[9.5px] bg-indigo-50 text-indigo-700 border border-indigo-200/50 px-2 py-0.5 rounded font-black uppercase tracking-wider">{worker.position || 'Funcionario'}</span>
                            </div>
                            <p className="text-slate-450 text-[10px] leading-none">
                              Correo electrónico: <strong className="text-slate-650">{worker.email || 'Sin correo asociado'}</strong> | Portal: <span className="font-mono text-emerald-600 font-bold">Autenticación Google Activa 🔑</span>
                            </p>
                          </div>

                          <div className="shrink-0">
                            {!isEditing ? (
                              <button
                                type="button"
                                onClick={handleStartEdit}
                                className="bg-white hover:bg-slate-100 text-indigo-755 border border-slate-200 font-extrabold px-3 py-1.5 rounded-lg shadow-3xs cursor-pointer text-[10px] transition-all flex items-center gap-1.5"
                              >
                                ⚙️ Ajustar Privilegios
                              </button>
                            ) : (
                              <div className="flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={handleSavePerms}
                                  className="bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold px-3 py-1.5 rounded-lg shadow-3xs cursor-pointer text-[10px] transition-all flex items-center gap-1.5"
                                >
                                  ✓ Guardar
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setEditingWorkerPermsId(null)}
                                  className="bg-slate-200 hover:bg-slate-300 text-slate-700 font-extrabold px-3 py-1.5 rounded-lg shadow-3xs cursor-pointer text-[10px] transition-all"
                                >
                                  Cancelar
                                </button>
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Summary of Permissions / Edit Board */}
                        {!isEditing ? (
                          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-2 pt-3 border-t border-slate-200/60 text-center font-mono text-[9px]">
                            {MODULES_INFO.map(mod => (
                              <div key={mod.key} className="bg-white p-2 rounded-xl border border-slate-150 flex flex-col justify-between items-center space-y-1.5">
                                <span className="text-[8.5px] text-slate-400 font-black block truncate w-full" title={mod.label}>
                                  {mod.label.split(' ').slice(1).join(' ')}
                                </span>
                                <span className="scale-90">{getModulePermLabel(mod.key)}</span>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <div className="bg-white p-4 rounded-xl border border-indigo-150 space-y-3 pt-3 animate-slide-in">
                            <span className="text-[10px] uppercase font-black text-indigo-900 block border-b pb-1.5 flex items-center gap-1.5">
                              <span>🛠️</span> Matriz de Acceso y Visibilidad de Módulos para {worker.name}
                            </span>
                            <div className="space-y-2 text-xs">
                              {MODULES_INFO.map(mod => {
                                const activeValue = tempPermissions[mod.key] || 'editar';
                                return (
                                  <div key={mod.key} className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 py-1.5 border-b border-slate-100 last:border-0">
                                    <span className="font-extrabold text-slate-700 text-[11px]">{mod.label}</span>
                                    <div className="flex bg-slate-100 rounded-lg p-0.5 border gap-0.5 h-7">
                                      <button
                                        type="button"
                                        onClick={() => setTempPermissions(prev => ({ ...prev, [mod.key]: 'editar' }))}
                                        className={`px-3 py-0.5 text-[10px] font-extrabold rounded-md transition-all cursor-pointer ${
                                          activeValue === 'editar' 
                                            ? 'bg-emerald-600 text-white shadow-3xs' 
                                            : 'text-slate-500 hover:text-slate-800'
                                        }`}
                                      >
                                        Editar
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => setTempPermissions(prev => ({ ...prev, [mod.key]: 'lectura' }))}
                                        className={`px-3 py-0.5 text-[10px] font-extrabold rounded-md transition-all cursor-pointer ${
                                          activeValue === 'lectura' 
                                            ? 'bg-amber-500 text-white shadow-3xs' 
                                            : 'text-slate-500 hover:text-slate-800'
                                        }`}
                                      >
                                        Solo Lectura
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => setTempPermissions(prev => ({ ...prev, [mod.key]: 'oculto' }))}
                                        className={`px-3 py-0.5 text-[10px] font-extrabold rounded-md transition-all cursor-pointer ${
                                          activeValue === 'oculto' 
                                            ? 'bg-rose-600 text-white shadow-3xs' 
                                            : 'text-slate-500 hover:text-slate-800'
                                        }`}
                                      >
                                        Oculto
                                      </button>
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                            <div className="flex justify-end pt-1">
                              <button
                                type="button"
                                onClick={handleSavePerms}
                                className="bg-indigo-650 hover:bg-indigo-700 text-white font-extrabold px-4 py-1.5 rounded-lg text-[10.5px] cursor-pointer"
                              >
                                ✓ Guardar Cambios en este Perfil
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

          </div>
        </div>
      ) : activeSubTab === 'configuracion-rrhh' ? (
        <div className="space-y-6 text-left animate-fade-in animate-slide-in" id="configuracion-rrhh-panel">
          <div className="bg-slate-950 rounded-2xl p-6 border border-slate-800 space-y-4">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div className="space-y-1">
                <span className="text-[10px] font-black tracking-wider text-[#38bdf8] uppercase bg-[#38bdf8]/10 px-2.5 py-0.5 rounded border border-[#38bdf8]/20">
                  👥 Config. de Recursos Humanos y Fichas Laborales
                </span>
                <h3 className="text-base font-black text-white flex items-center gap-1.5 leading-none">
                  <Users className="w-5 h-5 text-[#38bdf8]" />
                  Parámetros y Configuraciones de Personal
                </h3>
                <p className="text-slate-400 text-[11px] leading-tight max-w-2xl">
                  Establezca las plantillas de acreditaciones de idoneidad, configure tipo de contratos, asigne incentivos de carrera docente y administre topes anuales de permisos administrativos de la institución escolar.
                </p>
              </div>
            </div>
          </div>

          <div className="w-full space-y-6">
              {/* SECCIÓN 1: PLANTILLA DE ANTECEDENTES REQUERIDOS (FICHA ERP) */}
              <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4 shadow-3xs text-slate-800" id="plantilla-antecedentes-colegio">
                <div className="border-b pb-2 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-1">
                  <h4 className="font-extrabold text-slate-900 text-[12px] flex items-center gap-1.5 text-indigo-900 leading-none">
                    📋 1. Plantilla de Antecedentes y Certificaciones Oficiales Requeridas
                  </h4>
                </div>
                
                <p className="text-slate-500 text-[10.5px] leading-relaxed">
                  Agregue, quite o cambie la criticidad de los certificados e idoneidades del personal de acuerdo a la realidad de su colegio. Los cambios se heredarán de inmediato por el panel de expediente laboral (RRHH) de cada funcionario.
                </p>

                {/* List of custom required documents */}
                <div className="space-y-1.5 max-h-[300px] overflow-y-auto pr-1">
                  {sostenerRequiredDocs.map((doc: any) => (
                    <div key={doc.key} className="flex items-center justify-between p-2.5 bg-slate-50 border rounded-lg hover:border-indigo-150 transition-colors shadow-3xs text-[11px] font-bold text-slate-800">
                      <div className="flex items-center gap-2">
                        <span className="text-indigo-600 text-sm">📋</span>
                        <div>
                          <span className="text-slate-900 font-bold block">{doc.label}</span>
                          <span className="text-slate-400 font-mono text-[9px]">Código de sistema: {doc.key}</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        {/* Toggle Required pill */}
                        <button
                          type="button"
                          onClick={() => handleToggleSostenerDocRequired(doc.key)}
                          className={`px-2 py-0.5 rounded text-[9.5px] font-extrabold cursor-pointer transition-colors ${
                            doc.required 
                              ? 'bg-rose-100 text-rose-700 border border-rose-200 hover:bg-rose-200' 
                              : 'bg-slate-200 text-slate-600 border border-slate-300 hover:bg-slate-300'
                          }`}
                        >
                          {doc.required ? '★ OBLIGATORIO' : '☆ OPCIONAL'}
                        </button>

                        {/* Delete doc pill */}
                        <button
                          type="button"
                          onClick={() => handleDeleteSostenerDoc(doc.key)}
                          className="p-1 text-rose-600 hover:text-rose-800 hover:bg-rose-50 rounded cursor-pointer shrink-0"
                          title="Eliminar requisito de la plantilla"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Inline form to append a new required document type */}
                <div className="p-3 bg-indigo-50 border border-indigo-100 rounded-xl space-y-2">
                  <span className="text-[10px] font-black uppercase text-indigo-950 block">➕ Registrar Nuevo Antecedente / Requisito Particular del Colegio</span>
                  <div className="flex gap-2">
                    <input 
                      type="text"
                      placeholder="Ej: Certificado de Capacitación Primeros Auxilios Mutual, Test Psicolaboral"
                      value={sostNewDocText}
                      onChange={e => setSostNewDocText(e.target.value)}
                      className="flex-grow bg-white border border-indigo-200 rounded px-2.5 py-1 text-[11px] focus:outline-indigo-550 focus:border-indigo-550 text-slate-900 font-bold"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (!sostNewDocText.trim()) {
                          alert('Por favor, ingrese un nombre para el antecedente.');
                          return;
                        }
                        handleAddSostenerDoc(sostNewDocText);
                        setSostNewDocText('');
                      }}
                      className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-[11px] font-black rounded-lg cursor-pointer transition-colors active:scale-95 animate-fade-in"
                    >
                      Añadir Requisito
                    </button>
                  </div>
                  <p className="text-[9.5px] text-slate-450 leading-tight">
                    * Al añadirlo se incorporará al checklist de expedientes de todos los funcionarios vigentes de la institución.
                  </p>
                </div>
              </div>
          </div>
        </div>
      ) : activeSubTab === 'configuracion-convivencia' ? (
        <ConvivenciaConfig workersList={workersList} setWorkersList={setWorkersList} courses={courses} />
      ) : activeSubTab === 'calendario-escolar' ? (
        <div className="space-y-6 text-left animate-fade-in animate-slide-in" id="calendario-escolar-sostenedor-pane">
          {isPeriodClosed && (
            <div className="bg-amber-50 border-l-4 border-amber-500 text-amber-900 p-5 rounded-r-2xl flex items-start gap-4 text-xs shadow-3xs font-sans">
              <svg className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
              <div>
                <span className="font-extrabold block text-sm text-amber-950 uppercase tracking-tight">Período Académico Cerrado ({selectedPeriod})</span>
                <p className="mt-1 text-slate-600 leading-relaxed font-sans">
                  El período académico seleccionado se encuentra cerrado definitivamente. Los cambios, adición o remoción de calendarios, feriados oficiales, resoluciones REX o modalidades educativas no están permitidos. Toda la información mostrada es estrictamente de <strong>Solo Lectura</strong>.
                </p>
              </div>
            </div>
          )}
          {successMessage && (
            <div className="bg-emerald-50 border border-emerald-300 text-emerald-900 px-4 py-3 rounded-xl flex items-center space-x-2 text-xs font-black">
              <span>✓ {successMessage}</span>
            </div>
          )}

          {/* Header */}
          <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-3xs space-y-2">
            <h2 className="text-[#003480] text-base font-black tracking-tight uppercase flex items-center gap-2">
              <CalendarDays className="w-5 h-5 text-[#003480]" />
              Planificador de Calendario Escolar Anual (Sostenedor)
            </h2>
            <p className="text-xs text-slate-500 leading-relaxed font-sans">
              Mapee y configure la planificación académica oficial del año bajo directrices del Ministerio de Educación. Defina días semanales de jornada general, regímenes semestrales o trimestrales, semanas lectivas por plan de estudio y gestione el calendario de interferiados y días a recuperar. Al guardar, quedará registrado para toda la comunidad docente y directiva.
            </p>
          </div>

          {/* Sub-navigation inside configuration module */}
          <div className="bg-slate-100 rounded-2xl p-1.5 border border-slate-200">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {[
                { id: 'estructura', label: 'Estructura y Régimen', emoji: '⚙️', desc: 'Régimen escolar y jornada' },
                { id: 'modalidades', label: 'Modalidades Educativas', emoji: '📖', desc: 'Planes de estudio por nivel' },
                { id: 'feriados', label: 'Feriados y Recuperaciones', emoji: '📅', desc: 'Días feriados e interferiados' }
              ].map(tab => {
                const isActive = calendarConfigTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setCalendarConfigTab(tab.id as any)}
                    className={`flex items-center justify-start gap-3 py-3 px-4 rounded-xl font-extrabold text-xs transition-all cursor-pointer border ${
                      isActive
                        ? 'bg-white text-indigo-950 shadow-sm border-slate-200/80 font-black'
                        : 'border-transparent text-slate-600 hover:text-slate-900 hover:bg-white/50'
                    }`}
                  >
                    <span className="text-base select-none shrink-0">{tab.emoji}</span>
                    <div className="text-left min-w-0">
                      <span className="block leading-none font-black truncate text-[11px]">{tab.label}</span>
                      <span className="block text-[9px] text-slate-400 font-medium mt-1 truncate">{tab.desc}</span>
                    </div>
                  </button>
                );
              })}
            </div>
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
                    <p className="text-[10px] text-slate-400 font-sans">Año de calendario escolar, días de jornada habitual y periodización del año.</p>
                  </div>
                  <span className="bg-[#003480] text-white text-[10px] font-bold px-2 py-0.5 rounded-full uppercase">Año General {selectedYear}</span>
                </div>

                <div className="space-y-4 text-xs text-slate-700">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Year Selector */}
                    <div className="space-y-1">
                      <label className="block font-bold text-slate-700">Año de Planificación Calendario:</label>
                      <select
                        value={selectedYear ?? ''}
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
                    <p className="text-[10px] text-slate-400 font-sans">Marque los días de la semana en los cuales el establecimiento imparte clases regularmente para cómputos de asistencia en el Libro Escolar.</p>
                    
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
                            className={`p-2 rounded-lg border flex flex-col items-center justify-center transition-all cursor-pointer ${isWorked ? 'bg-emerald-50 text-emerald-800 border-emerald-300 shadow-3xs' : 'bg-slate-50 text-slate-400 border-slate-200 hover:bg-slate-100'}`}
                          >
                            <span className="font-extrabold text-xs block">{day}</span>
                            <span className="text-[7px] uppercase font-sans">{dayNamesFull[day]}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* CONFIGURACIÓN AVANZADA: DÍAS HABITUALES POR CURSO Y MODALIDAD */}
                  <div className="space-y-4 border-t pt-4">
                    <div className="flex items-center gap-2">
                      <span className="p-1.5 bg-[#003480]/10 text-[#003480] rounded-lg">
                        <Layers size={16} />
                      </span>
                      <h4 className="font-extrabold text-slate-800 text-xs uppercase tracking-wider">
                        Días Habituales por Modalidad y Curso
                      </h4>
                    </div>
                    <p className="text-[11px] text-slate-500 font-sans leading-relaxed">
                      Configure de manera independiente los días de clases habituales. Útil si en su colegio se imparte una modalidad de <strong>Lunes a Jueves</strong> y otra de <strong>Lunes a Sábado</strong>. Los cursos individuales también pueden heredar o sobrescribir estos valores.
                    </p>

                    {/* MODALITIES SUBSECTION */}
                    <div className="bg-slate-50 p-4 rounded-xl border border-slate-200/60 space-y-3">
                      <h5 className="font-bold text-xs text-slate-700 flex items-center gap-1.5 font-sans">
                        <span>🏫 1. Régimen por Modalidad de Enseñanza:</span>
                      </h5>
                      <div className="space-y-3">
                        {modalities.map((mod) => {
                          const currentDays = modalityWorkedDaysMap[mod.id] || workedDays;
                          const hasCustom = !!modalityWorkedDaysMap[mod.id];
                          const dayNamesFull: Record<string, string> = {
                            'LU': 'Lunes', 'MA': 'Martes', 'MI': 'Miércoles', 'JU': 'Jueves', 'VI': 'Viernes', 'SA': 'Sábado', 'DO': 'Domingo'
                          };

                          return (
                            <div key={mod.id} className="p-3 bg-white rounded-lg border border-slate-200/85 shadow-3xs flex flex-col md:flex-row md:items-center md:justify-between gap-3">
                              <div className="space-y-0.5 text-left">
                                <span className={`text-[11px] font-black block ${mod.active ? 'text-slate-800' : 'text-slate-400'}`}>
                                  {mod.name}
                                </span>
                                <div className="flex items-center gap-2">
                                  <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${mod.active ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-400'}`}>
                                    {mod.active ? 'Activa' : 'Inactiva'}
                                  </span>
                                  <span className="text-[10px] text-slate-400 font-sans font-medium">
                                    {hasCustom ? '⚡ Régimen Personalizado' : '🌐 Hereda de la General'}
                                  </span>
                                </div>
                              </div>

                              <div className="flex items-center gap-1 flex-wrap">
                                {workedDays.map((day) => {
                                  const isActive = currentDays.includes(day);
                                  return (
                                    <button
                                      key={day}
                                      type="button"
                                      disabled={!mod.active}
                                      onClick={() => {
                                        const baseList = modalityWorkedDaysMap[mod.id] ? [...modalityWorkedDaysMap[mod.id]] : [...workedDays];
                                        let nextList: string[];
                                        if (baseList.includes(day)) {
                                          nextList = baseList.filter(d => d !== day);
                                        } else {
                                          nextList = [...baseList, day];
                                        }
                                        setModalityWorkedDaysMap(prev => ({
                                          ...prev,
                                          [mod.id]: nextList
                                        }));
                                      }}
                                      className={`px-2 py-1 rounded text-[10px] font-extrabold border transition-all cursor-pointer ${
                                        isActive 
                                          ? 'bg-[#003480] text-white border-blue-900 shadow-3xs' 
                                          : 'bg-slate-50 text-slate-400 border-slate-200 hover:bg-slate-100'
                                      } ${!mod.active && 'opacity-50 cursor-not-allowed'}`}
                                      title={dayNamesFull[day]}
                                    >
                                      {day}
                                    </button>
                                  );
                                })}

                                {hasCustom && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const nextMap = { ...modalityWorkedDaysMap };
                                      delete nextMap[mod.id];
                                      setModalityWorkedDaysMap(nextMap);
                                    }}
                                    className="ml-1 text-[9px] font-bold text-rose-650 hover:text-rose-800 underline bg-rose-50 px-1.5 py-0.5 rounded cursor-pointer"
                                  >
                                    Restablecer
                                  </button>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* COURSES SUBSECTION */}
                    <div className="bg-slate-50 p-4 rounded-xl border border-slate-200/60 space-y-3">
                      <h5 className="font-bold text-xs text-slate-700 flex items-center gap-1.5 font-sans">
                        <span>📚 2. Régimen por Curso Individual (Opcional):</span>
                      </h5>
                      <div className="max-h-[320px] overflow-y-auto space-y-2 pr-1">
                        {(courses || []).length === 0 ? (
                          <p className="text-[10.5px] text-slate-400 italic font-medium p-2 text-center">No hay cursos creados aún para configurar.</p>
                        ) : (
                          (courses || []).map((course) => {
                            const modId = getCourseModalityId(course);
                            const modName = modalities.find(m => m.id === modId)?.name || 'Sin modalidad';
                            const modDays = modalityWorkedDaysMap[modId] || workedDays;
                            const currentDays = courseWorkedDaysMap[course.id] || modDays;
                            const hasCustom = !!courseWorkedDaysMap[course.id];
                            const dayNamesFull: Record<string, string> = {
                              'LU': 'Lunes', 'MA': 'Martes', 'MI': 'Miércoles', 'JU': 'Jueves', 'VI': 'Viernes', 'SA': 'Sábado', 'DO': 'Domingo'
                            };

                            return (
                              <div key={course.id} className="p-2.5 bg-white rounded-lg border border-slate-100 shadow-3xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                                <div className="space-y-0.5 text-left">
                                  <span className="text-[11px] font-black text-slate-800 block uppercase">
                                    {course.name}
                                  </span>
                                  <span className="text-[9.5px] text-slate-400 font-sans font-bold block">
                                    {modName.split(' ')[0]} • {hasCustom ? '⚡ Personalizado' : '📋 Heredado de modalidad'}
                                  </span>
                                </div>

                                <div className="flex items-center gap-1 flex-wrap">
                                  {workedDays.map((day) => {
                                    const isActive = currentDays.includes(day);
                                    return (
                                      <button
                                        key={day}
                                        type="button"
                                        onClick={() => {
                                          const baseList = courseWorkedDaysMap[course.id] ? [...courseWorkedDaysMap[course.id]] : [...modDays];
                                          let nextList: string[];
                                          if (baseList.includes(day)) {
                                            nextList = baseList.filter(d => d !== day);
                                          } else {
                                            nextList = [...baseList, day];
                                          }
                                          setCourseWorkedDaysMap(prev => ({
                                            ...prev,
                                            [course.id]: nextList
                                          }));
                                        }}
                                        className={`px-1.5 py-0.5 rounded-[4px] text-[9.5px] font-extrabold border transition-all cursor-pointer ${
                                          isActive 
                                            ? 'bg-blue-600 text-white border-blue-700 shadow-3xs' 
                                            : 'bg-slate-50 text-slate-400 border-slate-100 hover:bg-slate-100'
                                        }`}
                                        title={dayNamesFull[day]}
                                      >
                                        {day}
                                      </button>
                                    );
                                  })}

                                  {hasCustom && (
                                    <button
                                      type="button"
                                      onClick={() => {
                                        const nextMap = { ...courseWorkedDaysMap };
                                        delete nextMap[course.id];
                                        setCourseWorkedDaysMap(nextMap);
                                      }}
                                      className="ml-1 text-[8.5px] font-bold text-rose-650 hover:text-rose-800 underline bg-rose-50 px-1 py-0.5 rounded cursor-pointer"
                                    >
                                      Restablecer
                                    </button>
                                  )}
                                </div>
                              </div>
                            );
                          })
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Decoupling notice highlighting modality-driven calendar dates */}
                  <div className="border-t pt-4 mt-3 bg-blue-50/50 p-4 rounded-xl border border-blue-100 space-y-2.5">
                    <h4 className="font-extrabold text-[#003480] text-xs uppercase tracking-wider flex items-center gap-1.5 font-sans">
                      <span>💡 Calendario Descentralizado por Modalidad</span>
                    </h4>
                    <p className="text-[11px] text-slate-600 leading-relaxed font-sans">
                      Para asegurar el cumplimiento de la cobertura del plan de estudios y evitar redundancias molestas en la planilla general, <strong>las fechas de clases, vacaciones y días de reposición se configuran directamente para cada Modalidad de Enseñanza</strong> en la pestaña 2 con los cursos que les correspondan.
                    </p>
                    <div className="flex items-center gap-2 pt-1 font-sans">
                      <button
                        type="button"
                        onClick={() => setCalendarConfigTab('modalidades')}
                        className="px-3 py-1.5 bg-[#003480] text-white hover:bg-slate-800 rounded-lg text-[10px] font-black uppercase transition-all shadow-3xs cursor-pointer"
                      >
                        Ir a Modalidades y Cursos →
                      </button>
                    </div>
                  </div>

                  <div className="pt-3">
                    <button
                      type="button"
                      onClick={() => {
                        if (isPeriodClosed) {
                          alert('⚠️ Operación Denegada: El período seleccionado se encuentra cerrado.');
                          return;
                        }
                        const yearStr = selectedPeriod || localStorage.getItem('selected_period') || '2026';
                        localStorage.setItem('school_academic_model', academicModel);
                        localStorage.setItem(`school_academic_model_${yearStr}`, academicModel);
                        localStorage.setItem('school_calendar_worked_days_v2', JSON.stringify(workedDays));
                        localStorage.setItem(`school_calendar_worked_days_v2_${yearStr}`, JSON.stringify(workedDays));
                        localStorage.setItem('school_modality_worked_days', JSON.stringify(modalityWorkedDaysMap));
                        localStorage.setItem(`school_modality_worked_days_${yearStr}`, JSON.stringify(modalityWorkedDaysMap));
                        localStorage.setItem('school_course_worked_days', JSON.stringify(courseWorkedDaysMap));
                        localStorage.setItem(`school_course_worked_days_${yearStr}`, JSON.stringify(courseWorkedDaysMap));

                        // Save vacation and period dates per-period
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

                        setSuccessMessage('Estructura de periodo escolar guardada de forma persistente (Año, Régimen, Días Hábiles, Modalidades y Cursos) para el periodo ' + yearStr + '.');
                        setTimeout(() => setSuccessMessage(null), 3000);
                      }}
                      className="w-full bg-[#003480] hover:bg-slate-800 text-white font-extrabold py-3 px-4 rounded-xl uppercase transition-all shadow-3xs text-xs cursor-pointer"
                    >
                      ✓ Guardar Parámetros de Estructura General
                    </button>
                  </div>

                </div>
              </div>

              {/* Right Column Help / Metrics */}
              <div className="lg:col-span-3 grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
                <div className="bg-[#FFF9EA] border border-[#FFEAB6] p-5 rounded-xl space-y-3.5 text-slate-850">
                  <h4 className="font-extrabold uppercase text-[#6B5A10] flex items-center gap-1 font-sans">
                    <Info className="w-4 h-4" />
                    Indicadores de Estructura de Jornada
                  </h4>
                  <p className="leading-relaxed text-[11px] text-slate-600 font-semibold font-sans">
                    En Chile, la cantidad oficial de días que se consideran hábiles y las semanas de clases inciden directamente en las planificaciones anuales de cobertura curricular. 
                  </p>
                  <div className="space-y-2 border-t border-[#F2DEAA] pt-2.5 font-sans">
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

                <div className="bg-slate-50 border p-5 rounded-xl text-[11px] space-y-2 text-slate-600 leading-relaxed font-semibold font-sans">
                  <h4 className="font-extrabold text-slate-800 uppercase text-xs">Instrucciones Sostenedor</h4>
                  <ul className="list-disc pl-4 space-y-1">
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
                      { id: 'parvularia', name: 'Educación Parvularia / Infantil', active: true, start: '2026-03-02', end: '2026-12-11', weeks: 38, vacationStart: '2026-07-13', vacationEnd: '2026-07-24', vacationStart2: '2026-09-07', vacationEnd2: '2026-09-11', suspendDay: '2026-09-11', recoverDay: '2026-09-26', allowSaturday: false, allowSunday: false },
                      { id: 'basica_jec', name: 'Educación Básica Regular (con Jornada Completa)', active: true, start: '2026-03-02', end: '2026-12-18', weeks: 38, vacationStart: '2026-07-13', vacationEnd: '2026-07-24', vacationStart2: '2026-09-07', vacationEnd2: '2026-09-11', suspendDay: '2026-09-11', recoverDay: '2026-09-26', allowSaturday: false, allowSunday: false },
                      { id: 'basica_sin_jec', name: 'Educación Básica Regular (sin Jornada Completa)', active: false, start: '2026-03-02', end: '2026-12-25', weeks: 40, vacationStart: '2026-07-13', vacationEnd: '2026-07-24', vacationStart2: '2026-09-07', vacationEnd2: '2026-09-11', suspendDay: '2026-09-11', recoverDay: '2026-09-26', allowSaturday: false, allowSunday: false },
                      { id: 'media_hc', name: 'Educación Media Humanístico-Científica', active: true, start: '2026-03-02', end: '2026-11-27', weeks: 38, vacationStart: '2026-07-13', vacationEnd: '2026-07-24', vacationStart2: '2026-09-07', vacationEnd2: '2026-09-11', suspendDay: '2026-09-11', recoverDay: '2026-09-26', allowSaturday: false, allowSunday: false },
                      { id: 'media_tp', name: 'Educación Media Técnico-Profesional', active: false, start: '2026-03-02', end: '2026-11-27', weeks: 38, vacationStart: '2026-07-13', vacationEnd: '2026-07-24', vacationStart2: '2026-09-07', vacationEnd2: '2026-09-11', suspendDay: '2026-09-11', recoverDay: '2026-09-26', allowSaturday: false, allowSunday: false },
                      { id: 'adultos_epja', name: 'Educación de Adultos (EPJA)', active: false, start: '2026-03-02', end: '2026-11-20', weeks: 36, vacationStart: '2026-07-13', vacationEnd: '2026-07-24', vacationStart2: '2026-09-07', vacationEnd2: '2026-09-11', suspendDay: '2026-09-11', recoverDay: '2026-09-26', allowSaturday: false, allowSunday: false }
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
                    className={`p-4 rounded-xl border relative transition-all flex flex-col justify-between ${mod.active ? 'bg-slate-50/50 border-slate-200' : 'bg-slate-100/50 border-slate-200 text-slate-400'}`}
                  >
                    <div>
                      {/* Modality Top Badge */}
                      <div className="flex justify-between items-start mb-2">
                        <span className={`font-black text-xs block ${mod.active ? 'text-slate-900' : 'text-slate-500'}`}>{mod.name}</span>
                        <button
                          type="button"
                          onClick={() => {
                            const updated = [...modalities];
                            updated[idx].active = !updated[idx].active;
                            setModalities(updated);
                          }}
                          className={`text-[9px] font-bold px-2 py-0.5 rounded border transition-colors cursor-pointer ${mod.active ? 'bg-emerald-50 border-emerald-200 text-emerald-700' : 'bg-slate-200 border-slate-300 text-slate-500'}`}
                        >
                          {mod.active ? 'Activo' : 'Inactivo'}
                        </button>
                      </div>

                      {/* Modality Date inputs */}
                      <div className="space-y-3.5 mt-3 text-[11px] font-sans">
                        
                        {/* 1. Clases Dates */}
                        <div className="bg-white p-2.5 rounded-lg border border-slate-200/60 space-y-2">
                          <span className="text-[9.5px] font-bold text-slate-900 uppercase tracking-wider block">📅 Período de Clases</span>
                          <div className="grid grid-cols-2 gap-2">
                            <div>
                              <span className="block text-[8.5px] font-bold text-slate-500">Inicio Clases:</span>
                              <input 
                                type="date" 
                                disabled={!mod.active}
                                value={mod.start} 
                                onChange={(e) => updateModality(idx, { start: e.target.value })}
                                className="w-full p-1 border rounded bg-white font-mono text-[10px] focus:outline-none focus:ring-1 focus:ring-indigo-600"
                              />
                            </div>
                            <div>
                              <span className="block text-[8.5px] font-bold text-slate-500">Fecha Término:</span>
                              <input 
                                type="date" 
                                disabled={!mod.active}
                                value={mod.end} 
                                onChange={(e) => updateModality(idx, { end: e.target.value })}
                                className="w-full p-1 border rounded bg-white font-mono text-[10px] focus:outline-none focus:ring-1 focus:ring-indigo-600"
                              />
                            </div>
                          </div>
                        </div>

                        {/* 2. Vacations Period */}
                        <div className="bg-white p-2.5 rounded-lg border border-slate-200/60 space-y-2">
                          <span className="text-[9.5px] font-bold text-slate-900 uppercase tracking-wider block">🏖️ Período de Vacaciones</span>
                          <div className="grid grid-cols-2 gap-2">
                            <div>
                              <span className="block text-[8.5px] font-bold text-slate-500">Inicio Vacaciones:</span>
                              <input 
                                type="date" 
                                disabled={!mod.active}
                                value={mod.vacationStart || ''} 
                                onChange={(e) => updateModality(idx, { vacationStart: e.target.value })}
                                className="w-full p-1 border rounded bg-white font-mono text-[10px] focus:outline-none focus:ring-1 focus:ring-indigo-600"
                              />
                            </div>
                            <div>
                              <span className="block text-[8.5px] font-bold text-slate-500">Término Vacaciones:</span>
                              <input 
                                type="date" 
                                disabled={!mod.active}
                                value={mod.vacationEnd || ''} 
                                onChange={(e) => updateModality(idx, { vacationEnd: e.target.value })}
                                className="w-full p-1 border rounded bg-white font-mono text-[10px] focus:outline-none focus:ring-1 focus:ring-indigo-600"
                              />
                            </div>
                          </div>

                          {/* Conditional second vacation period for Trimestral academic cycle */}
                          {academicModel === 'Trimestral' && (
                            <div className="border-t border-dashed border-slate-200 pt-2 space-y-1.5 mt-2 animate-slide-in">
                              <span className="text-[9px] font-black text-[#ce2c2c] uppercase tracking-wider block">🍂 2do Periodo de Vacaciones (Modalidad Trimestral)</span>
                              <div className="grid grid-cols-2 gap-2">
                                <div>
                                  <span className="block text-[8px] font-bold text-slate-500">Inicio 2da Vac.:</span>
                                  <input 
                                    type="date" 
                                    disabled={!mod.active}
                                    value={mod.vacationStart2 || ''} 
                                    onChange={(e) => updateModality(idx, { vacationStart2: e.target.value })}
                                    className="w-full p-1 border rounded bg-white font-mono text-[10px] focus:outline-none focus:ring-1 focus:ring-indigo-600"
                                  />
                                </div>
                                <div>
                                  <span className="block text-[8px] font-bold text-slate-500">Término 2da Vac.:</span>
                                  <input 
                                    type="date" 
                                    disabled={!mod.active}
                                    value={mod.vacationEnd2 || ''} 
                                    onChange={(e) => updateModality(idx, { vacationEnd2: e.target.value })}
                                    className="w-full p-1 border rounded bg-white font-mono text-[10px] focus:outline-none focus:ring-1 focus:ring-indigo-600"
                                  />
                                </div>
                              </div>
                            </div>
                          )}
                        </div>

                        {/* 3. Calculated weeks outcome */}
                        <div className="mt-2.5 p-2 bg-indigo-50 border border-indigo-100 rounded-lg flex items-center justify-between text-indigo-950">
                          <span className="text-[10px] font-extrabold font-sans">Semanas Lectivas Reales:</span>
                          <span className="text-xs font-black font-mono bg-white px-2 py-0.5 rounded shadow-3xs">{mod.weeks} Semanas</span>
                        </div>

                         {/* Weeks required indicator */}
                        <div className="pt-1.5 space-y-1">
                          <label className="block text-[8.5px] font-bold text-slate-500 uppercase">Mínimo de Semanas Lectivas:</label>
                          <div className="flex items-center gap-1.5 font-sans">
                            <input 
                              type="number" 
                              min={30} 
                              max={44}
                              disabled={!mod.active}
                              value={mod.weeks} 
                              onChange={(e) => {
                                const updated = [...modalities];
                                updated[idx].weeks = Number(e.target.value);
                                setModalities(updated);
                              }}
                              className="w-16 p-1 border rounded bg-white text-center font-black text-slate-900 font-mono text-xs focus:ring-1 focus:ring-indigo-600"
                            />
                            <span className="font-semibold text-[10px] text-slate-600">Semanas planificadas por año</span>
                          </div>
                        </div>


                      </div>
                    </div>

                    {/* Info hint decoration */}
                    {mod.active && (
                      <div className="mt-4 border-t border-slate-200/60 pt-2 space-y-3">
                        <div className="flex items-center justify-between text-[9px] text-slate-500 font-semibold uppercase font-sans">
                          <span>Planificación Completa</span>
                          <span>{mod.weeks * 5} Días Planificados</span>
                        </div>

                        <div className="space-y-1.5 border-t border-dashed border-slate-200 pt-2.5">
                          <span className="block text-[9.5px] font-black uppercase text-slate-700 tracking-wider font-sans">
                            🏫 Cursos en esta modalidad:
                          </span>
                          
                          {/* List courses assigned */}
                          <div className="flex flex-wrap gap-1">
                            {(courses || []).filter(c => getCourseModalityId(c) === mod.id).length === 0 ? (
                              <span className="text-[10px] text-slate-400 italic font-sans block py-0.5">Ningún curso asociado aún</span>
                            ) : (
                              (courses || []).filter(c => getCourseModalityId(c) === mod.id).map(course => (
                                <div key={course.id} className="inline-flex items-center gap-1.5 bg-[#003480]/5 border border-[#003480]/15 rounded-md px-1.5 py-0.5 text-[9.5px] font-bold text-[#003480] font-sans">
                                  <span>{course.name}</span>
                                  <button
                                    type="button"
                                    onClick={() => handleAssignCourseToModality(course.id, '')}
                                    className="text-red-500 hover:text-red-700 font-extrabold cursor-pointer text-[11px]"
                                    title="Quitar de esta modalidad"
                                  >
                                    ×
                                  </button>
                                </div>
                              ))
                            )}
                          </div>

                          {/* Assign existing dropdown */}
                          <div className="pt-1.5 space-y-1">
                            <span className="block text-[8.5px] font-bold text-slate-500 uppercase">Asociar curso existente:</span>
                            <select
                              onChange={(e) => {
                                if (e.target.value) {
                                  handleAssignCourseToModality(e.target.value, mod.id);
                                  e.target.value = ''; // Reset select
                                }
                              }}
                              className="w-full text-[10px] p-1 border rounded bg-slate-50 font-semibold cursor-pointer focus:ring-1 focus:ring-indigo-600 font-sans"
                            >
                              <option value="">-- Seleccionar curso para asociar --</option>
                              {(courses || [])
                                .filter(c => getCourseModalityId(c) !== mod.id)
                                .map(c => {
                                  const currentModId = getCourseModalityId(c);
                                  const currentModName = currentModId ? (modalities.find(m => m.id === currentModId)?.name || 'Otra') : '';
                                  return (
                                    <option key={c.id} value={c.id}>
                                      {c.name} {currentModId ? `(Mod actual: ${currentModName})` : ''}
                                    </option>
                                  );
                                })
                              }
                            </select>
                          </div>

                          {/* Create new course quick button */}
                          <div className="pt-1">
                            <button
                              type="button"
                              onClick={() => handleCreateTestCourse(mod.id)}
                              className="w-full py-1 px-2 border border-dashed border-slate-300 hover:border-[#003480] rounded-md text-[9.5px] font-black text-slate-600 hover:text-[#003480] uppercase transition-all flex items-center justify-center gap-1 cursor-pointer bg-white font-sans"
                            >
                              + Crear y Asociar Nuevo Curso
                            </button>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>

              <div className="border-t pt-4">
                <button
                  type="button"
                  onClick={() => {
                    if (isPeriodClosed) {
                      alert('⚠️ Operación Denegada: El período seleccionado se encuentra cerrado.');
                      return;
                    }
                    localStorage.setItem('school_calendar_modalities_v2', JSON.stringify(modalities));
                    setSuccessMessage('Configuración de modalidades y semanas lectivas mínimas guardada exitosamente.');
                    setTimeout(() => setSuccessMessage(null), 3000);
                  }}
                  className="w-full bg-[#003480] hover:bg-slate-800 text-white font-extrabold py-3 px-4 rounded-xl uppercase text-xs transition-colors cursor-pointer"
                >
                  ✓ Guardar Configuración de Modalidades Educativas Activas
                </button>
              </div>
            </div>
          )}

          {/* TAB 3: FERIADOS, SUSPENSIONES Y DÍAS A RECUPERAR */}
          {calendarConfigTab === 'feriados' && (
            <div className="space-y-6 animate-fade-in" id="cal-tab-feriados">
              {/* Course Selector */}
              <div className="bg-white p-4 rounded-xl border border-indigo-100 flex items-center justify-between shadow-sm">
                <span className="text-xs font-bold text-slate-700">Configurar calendario para:</span>
                <select 
                  value={selectedCourseId || ''} 
                  onChange={(e) => setSelectedCourseId(e.target.value)}
                  className="bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs font-bold text-indigo-700"
                >
                  <option value="todos">Todos los cursos (General)</option>
                  {courses?.map(course => (
                    <option key={course.id} value={course.id}>{course.name}</option>
                  ))}
                </select>
              </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fade-in">
            {/* COLUMN 1: CONFIGURATION TOOLS */}
            <div className="lg:col-span-1 space-y-6 text-left" id="sostenedor-feriados-tools">
              {/* CUSTOM EVENT FORM */}
              <div className="bg-white p-5 rounded-xl border border-slate-200 space-y-4 shadow-3xs text-xs text-slate-800">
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
                    <p className="text-[9px] text-slate-500 mt-1.5 font-sans leading-tight">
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
                              className="text-rose-600 hover:text-rose-800 font-extrabold text-[10px] px-1 hover:bg-rose-50 rounded cursor-pointer"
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
                            onClick={() => document.getElementById('sostenedor-custom-day-file')?.click()}
                          >
                            <Upload className="w-5 h-5 mx-auto text-slate-400 mb-1" />
                            <span className="text-[9px] font-extrabold text-slate-500 block">Arrastre o haga clic para subir REX</span>
                            <span className="text-[7.5px] text-slate-400 block font-medium mt-0.5">(PDF, JPG, PNG máx 5MB)</span>
                            <input 
                              type="file" 
                              id="sostenedor-custom-day-file" 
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
                      value={customDayScope || ''}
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
                        value={customDayCourseId || ''}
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
                        value={customDayModalityId || ''}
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

            {/* COLUMNS 2 & 3: LIST OF REGISTERED HOLIDAYS */}
            <div className="lg:col-span-2 space-y-6 text-left" id="sostenedor-feriados-list">
              <div className="bg-white p-5 rounded-xl border border-slate-200 space-y-4 shadow-3xs h-full flex flex-col justify-between">
                <div className="space-y-3">
                  <div className="border-b pb-1.5 flex justify-between items-center text-left">
                    <div>
                      <h3 className="font-extrabold text-slate-800 text-xs uppercase font-sans">
                        Días Especiales y Compensaciones Registradas
                      </h3>
                      <p className="text-[10px] text-slate-400 font-sans">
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
                        <AlertTriangle className="w-4 h-4 text-rose-600" />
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
                          className="bg-rose-600 hover:bg-rose-700 text-white font-bold text-[10px] uppercase px-3 py-1.5 rounded cursor-pointer"
                        >
                          Sí, Borrar Todo
                        </button>
                        <button
                          type="button"
                          onClick={() => setShowDeleteAllConfirm(false)}
                          className="bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold text-[10px] uppercase px-3 py-1.5 rounded cursor-pointer"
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
                                        <FileCheck className="w-3 h-3 text-indigo-650" />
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

                <div className="text-[10px] text-slate-400 font-medium pt-3 italic border-t border-dashed">
                  * Nota: Cada cambio guardado en la parrilla tiene efecto en cascada e interrumpe o reabre los folios correspondientes en la asistencia del Libro de Clases.
                </div>
              </div>
            </div>

            {/* Modal for REX Document Preview */}
            {previewingDayDoc && (
              <div className="fixed inset-0 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in">
                <div className="bg-white rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl border border-slate-100 flex flex-col">
                  
                  <div className="bg-[#003480] text-white px-5 py-3.5 flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                      <FileText className="w-5 h-5 text-indigo-200" />
                      <div>
                        <span className="text-[9px] font-black uppercase tracking-widest text-indigo-200 block">Visor de Acto Administrativo</span>
                        <span className="text-xs font-bold font-sans block leading-none">{previewingDayDoc.rexNumber || 'Documento Oficial'}</span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setPreviewingDayDoc(null)}
                      className="text-white/80 hover:text-white cursor-pointer bg-white/10 hover:bg-white/20 p-1.5 rounded-lg transition-colors text-xs font-black"
                    >
                      ✕
                    </button>
                  </div>

                  <div className="p-6 space-y-4 font-sans text-xs text-left">
                    <div className="bg-slate-50 p-4 rounded-xl border border-slate-200/60 leading-relaxed font-sans space-y-2 text-[11px] text-slate-700">
                      <div><strong className="text-slate-400 font-bold">NÚMERO RESOLUCIÓN REX:</strong> {previewingDayDoc.rexNumber}</div>
                      <div><strong className="text-slate-400 font-bold">FECHA RESOLUCIÓN:</strong> {previewingDayDoc.rexDate || 'Sin fecha registrada'}</div>
                      <div><strong className="text-slate-400 font-bold">ENTE EMISOR EMITENTE:</strong> {previewingDayDoc.rexIssuer || 'SEREMI Región Metropolitana'}</div>
                      <div><strong className="text-slate-400 font-bold">EVENTO ASOCIADO:</strong> {previewingDayDoc.title} ({previewingDayDoc.date})</div>
                      <div><strong className="text-slate-400 font-bold">ESTADO EXPEDIENTE:</strong> <span className="text-emerald-700 bg-emerald-50 border border-emerald-100 px-1.5 py-0.5 rounded font-black text-[9px] uppercase font-sans">✓ Tramitado y Aprobado</span></div>
                    </div>

                    <div className="border border-dashed border-indigo-250 p-6 rounded-xl bg-indigo-50/20 text-center space-y-2">
                      <FileText className="w-10 h-10 mx-auto text-indigo-500 animate-pulse" />
                      <strong className="block text-slate-850 text-xs font-extrabold">{previewingDayDoc.attachedDocName || 'resolucion_oficial_firmada.pdf'}</strong>
                      <span className="text-[10px] text-slate-500 block">Archivo PDF de Respaldo Cargado por el Sostenedor</span>
                      <span className="text-[9px] text-slate-400 block italic">(Sincronizado de forma segura en almacenamiento en la nube de ZenClass)</span>
                    </div>

                    <div className="flex gap-2 justify-end pt-2">
                      <a
                        href="#"
                        onClick={(e) => {
                          e.preventDefault();
                          alert('📥 Descargando copia autenticada del documento oficial REX...');
                        }}
                        className="bg-[#003480] hover:bg-slate-800 text-white font-extrabold px-4 py-2 rounded-lg text-xs transition-colors cursor-pointer text-center uppercase"
                      >
                        Descargar Original
                      </a>
                      <button
                        type="button"
                        onClick={() => setPreviewingDayDoc(null)}
                        className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold px-4 py-2 rounded-lg text-xs transition-colors cursor-pointer uppercase font-sans"
                      >
                        Cerrar Visor
                      </button>
                    </div>
                  </div>

                </div>
              </div>
            )}


              </div>
            </div>
          )}

        </div>
      ) : activeSubTab === 'infraestructura' ? (
        <ColegioInfraestructuraPanel 
          courses={courses}
          onUpdateCourses={onUpdateCourses}
          activeSchoolName={activeSchool.name}
        />
      ) : activeSubTab === 'colegio-soporte' ? (
        <ColegioSoportePanel 
          activeSchool={activeSchool}
          workers={workers || []}
        />
      ) : (
        <div className="text-slate-500 text-center py-12">
          Módulo o sección no encontrada.
        </div>
      )}

      {/* Mock PDF Invoice receipt modal overlay */}
      {selectedBillForMockPdf && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl w-full max-w-md overflow-hidden shadow-2xl border border-slate-100 flex flex-col justify-between">
            
            <div className="bg-slate-900 text-white px-5 py-3.5 flex items-center justify-between border-b border-slate-800">
              <span className="text-[10px] font-black uppercase tracking-widest text-slate-400 select-none">Factura Electrónica Digital</span>
              <button
                onClick={() => setSelectedBillForMockPdf(null)}
                className="text-slate-400 hover:text-white cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="p-6 space-y-4 font-sans text-xs">
              <div className="text-center select-none">
                <h3 className="font-black text-base text-slate-900">ZENCLASS CHILE SAAS</h3>
                <span className="text-[9px] text-slate-400 font-mono">RUT: 76.845.210-K • Providencia, Santiago</span>
              </div>

              <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/60 leading-relaxed font-mono space-y-1 text-[11px]">
                <div><span className="text-slate-400">DOCUMENTO:</span> #{selectedBillForMockPdf.id}</div>
                <div><span className="text-slate-400">CLIENTE:</span> {activeSchool.name}</div>
                <div><span className="text-slate-400">SOSTENEDOR:</span> {activeSchool.corporation}</div>
                <div><span className="text-slate-400">ESTADO DE COBRO:</span> <strong className="text-slate-800">{selectedBillForMockPdf.status.toUpperCase()}</strong></div>
                <div><span className="text-slate-400">VIGENCIA VENCIMIENTO:</span> {selectedBillForMockPdf.dueDate}</div>
                {selectedBillForMockPdf.paymentDate && (
                  <div><span className="text-slate-400">FECHA DE PAGO:</span> {selectedBillForMockPdf.paymentDate}</div>
                )}
              </div>

              <table className="w-full text-left font-sans text-[11px]">
                <thead>
                  <tr className="border-b text-slate-400 uppercase tracking-wider font-bold">
                    <th className="py-1">Conceto de Licencia</th>
                    <th className="py-1 text-right">Total Neto</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b">
                    <td className="py-2 font-semibold">
                      Arriendo de Ecosistema ERP Modular Escolar
                      <span className="block text-[9.5px] text-slate-400 font-normal">Plan: {activeSchool.subscriptionPlan} • {activeSchool.contractedModules?.length || 0} módulos activos</span>
                    </td>
                    <td className="py-2 text-right font-mono font-bold">${selectedBillForMockPdf.amount.toLocaleString('es-CL')}</td>
                  </tr>
                  <tr className="font-bold border-b border-black">
                    <td className="py-2 text-right text-slate-400">Total IVA Inc. (19%):</td>
                    <td className="py-2 text-right font-mono text-slate-950 font-black">${selectedBillForMockPdf.amount.toLocaleString('es-CL')} CLP</td>
                  </tr>
                </tbody>
              </table>

              <div className="text-[10px] text-slate-400 text-center select-none leading-relaxed">
                Este comprobante certifica la suscripción mensual SaaS al amparo de las condiciones fijadas de por vida en la campaña asignada comercial de ZenClass.
              </div>
            </div>

            <div className="bg-slate-50 px-5 py-3.5 flex justify-end">
              <button
                onClick={() => setSelectedBillForMockPdf(null)}
                className="bg-slate-900 text-white font-bold px-4 py-1.5 rounded-lg text-xs cursor-pointer"
              >
                Cerrar Vista PDF
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
