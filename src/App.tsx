import React, { useState, useEffect, useRef } from 'react';
import { parseMineducCsvData } from './csvData';
import { getCollection, saveDocument } from './lib/api';
import { 
  loadFromStorage, 
  saveToStorage, 
  INITIAL_STUDENTS, 
  INITIAL_TEACHERS, 
  INITIAL_BILLING, 
  INITIAL_ANNOUNCEMENTS,
  INITIAL_WORKERS,
  INITIAL_COEXISTENCE,
  INITIAL_ACCOUNTABILITY,
  INITIAL_PIE,
  INITIAL_MINEDUC_ENROLLMENT,
  INITIAL_ATTENDANCE_SESSIONS,
  INITIAL_CLIENT_BILLING,
  INITIAL_SAAS_SCHOOLS,
  INITIAL_SAAS_QUOTES,
  INITIAL_SAAS_PAYMENTS,
  INITIAL_PRICE_CAMPAIGNS,
  INITIAL_SUBJECT_CONFIGS,
  UF_VALUE_CLP,
  INITIAL_ADMIN_HISTORY_LOGS
} from './data';

import { 
  Student, 
  Teacher, 
  BillingRecord, 
  Announcement,
  Worker,
  CoexistenceRecord,
  SuperintendenciaAccountability,
  PIERecord,
  MineducEnrollmentEntry,
  ClassAttendanceSession,
  AppClientBilling,
  UserRole,
  AICounselorMessage,
  SaasSchool,
  SaaSQuote,
  SaaSSubscriptionPayment,
  PriceCampaign,
  SimulatorConfig,
  SubjectConfig,
  Course,
  CalendarDay,
  AccessLogEntry,
  DiarioMuralPost,
  InternalNotification,
  SchedulePeriod,
  ScheduleVersion,
  ScheduleConfig,
  PeriodParameters,
  MonthParameters
} from './types';

// Component Imports
import Dashboard from './components/Dashboard';
import AccessControl from './components/AccessControl';
import { MisRemuneraciones } from './components/MisRemuneraciones';
import Convivencia from './components/Convivencia';
import RecursosHumanosSupereduc from './components/RecursosHumanosSupereduc';
import IngresosSupereduc from './components/IngresosSupereduc';
import GastosSupereduc from './components/GastosSupereduc';
import FinanzasRendicionModule from './components/FinanzasRendicionModule';
import FiscalizacionesSupereduc from './components/FiscalizacionesSupereduc';
import PieModule from './components/PieModule';
import MatriculaMineduc from './components/MatriculaMineduc';
import LibroDigital from './components/LibroDigital';
import ZenClassLanding from './components/ZenClassLanding';
import ZenClassSaaSAdmin from './components/ConsolaSaas';
import SostenedorPanel from './components/SostenedorPanel';
import ColegioSoportePanel from './components/ColegioSoportePanel';
import HistorialCambios, { AdminHistoryLog } from './components/HistorialCambios';
import LoginScreen from './components/LoginScreen';
import AccessControlQR from './components/AccessControlQR';
import AsistenciaCalendario from './components/AsistenciaCalendario';
import Justificativos from './components/Justificativos';
import StudentCredentials from './components/StudentCredentials';
import DiarioMural from './components/DiarioMural';
import NotificacionesInternas from './components/NotificacionesInternas';
import CertificadosEscolares from './components/CertificadosEscolares';
import MensajeriaModulo from './components/MensajeriaModulo';
import HorariosConfig from './components/HorariosConfig';
import SeguridadAcceso from './components/SeguridadAcceso';
import ReportesAccesos from './components/ReportesAccesos';
import NotificacionesAsistencia from './components/NotificacionesAsistencia';
import SupportChatBubble from './components/SupportChatBubble';
import ConsejoCursoModule from './components/ConsejoCursoModule';
import DirectivaApoderadosModule from './components/DirectivaApoderadosModule';
import ProfileEditModal from './components/ProfileEditModal';
import { PrivacyPolicyContent, TermsOfServiceContent } from './components/LegalDocuments';

// Icons
import { 
  Mail,
  GraduationCap, 
  Users, 
  Calendar, 
  DollarSign, 
  BookOpen, 
  Scale, 
  Award, 
  Shield, 
  Lock, 
  Sparkles, 
  FileText, 
  Activity,
  LogOut,
  Bell,
  Clock,
  Briefcase,
  Layers,
  School,
  ChevronDown,
  Building,
  AlertTriangle,
  Settings,
  UserCheck,
  Phone,
  Scan,
  CreditCard,
  Pin,
  X,
  Archive,
  Sliders,
  Upload,
  Plus,
  History,
  ShieldCheck,
  ShieldAlert,
  Eye,
  EyeOff,
  Menu,
  Tag,
  MessageSquare,
  CalendarDays,
  TrendingUp,
  TrendingDown,
  HeartHandshake,
  LifeBuoy,
  HelpCircle,
  Sun,
  Moon,
  Trash2,
  Search,
  Newspaper
} from 'lucide-react';

declare global {
  interface Window {
    recordAuditLog?: (category: string, description: string, details: string) => void;
  }
}

export const getHealedRolePermissions = (stored: any): any => {
  const defaults = {
    Sostenedor: [
      'dashboard', 'matricula-lista', 'matricula-estadisticas', 'matricula-importar', 'matricula-nueva', 'school-certificates', 
      'access-control-qr', 'seguridad-acceso', 'reportes', 'notificaciones-asistencia', 'credentials', 'justificativos', 
      'librodigital', 'pie', 'convivencia', 'finanzas-supereduc', 'fiscalizaciones-supereduc', 
      'access', 'colegio-periodos', 'colegio-parametros', 'colegio-config-cursos', 'colegio-soporte', 'colegio-suscripcion', 
      'colegio-mensajeria', 'colegio-control-acceso', 'colegio-infraestructura', 'colegio-auditoria', 'comunicaciones', 'consejo-curso', 'directiva-apoderados'
    ],
    Director: [
      'dashboard', 'matricula-lista', 'matricula-estadisticas', 'matricula-importar', 'matricula-nueva', 'school-certificates', 
      'access-control-qr', 'seguridad-acceso', 'reportes', 'notificaciones-asistencia', 'credentials', 'justificativos', 
      'librodigital', 'pie', 'convivencia', 'finanzas-supereduc', 'fiscalizaciones-supereduc', 
      'access', 'colegio-periodos', 'colegio-parametros', 'colegio-config-cursos', 'colegio-soporte', 'colegio-suscripcion', 
      'colegio-mensajeria', 'colegio-control-acceso', 'colegio-infraestructura', 'colegio-auditoria', 'comunicaciones', 'consejo-curso', 'directiva-apoderados'
    ],
    UTP: ['dashboard', 'matricula-lista', 'matricula-estadisticas', 'matricula-importar', 'matricula-nueva', 'school-certificates', 'access-control-qr', 'seguridad-acceso', 'reportes', 'notificaciones-asistencia', 'credentials', 'justificativos', 'librodigital', 'pie', 'comunicaciones', 'colegio-soporte', 'colegio-config-cursos', 'colegio-infraestructura', 'consejo-curso', 'directiva-apoderados'],
    Finanzas: ['dashboard', 'finanzas-supereduc', 'fiscalizaciones-supereduc', 'colegio-soporte', 'consejo-curso', 'directiva-apoderados'],
    Profesor: ['dashboard', 'school-certificates', 'librodigital', 'convivencia', 'credentials', 'justificativos', 'comunicaciones', 'colegio-soporte', 'consejo-curso', 'directiva-apoderados'],
    EspecialistaPIE: ['dashboard', 'pie', 'convivencia', 'colegio-soporte'],
    Convivencia: ['dashboard', 'convivencia', 'colegio-soporte'],
    Estudiante: ['dashboard', 'justificativos', 'access-control-qr', 'librodigital', 'convivencia', 'comunicaciones', 'consejo-curso'],
    Apoderado: ['dashboard', 'justificativos', 'librodigital', 'convivencia', 'comunicaciones', 'school-certificates', 'facturacion', 'directiva-apoderados'],
    Portero: ['dashboard', 'access-control-qr', 'seguridad-acceso', 'reportes', 'notificaciones-asistencia', 'comunicaciones', 'colegio-soporte'],
    Personalizado: [
      'dashboard', 'colegio-periodos', 'colegio-parametros', 'colegio-config-cursos', 'colegio-soporte', 'colegio-suscripcion', 'colegio-mensajeria', 'colegio-control-acceso', 'colegio-infraestructura', 'colegio-auditoria'
    ],
    Asistente: ['dashboard', 'librodigital', 'access-control-qr', 'justificativos', 'comunicaciones', 'colegio-soporte'],
    SaaSAdmin: [
      'saas-admin',
      'saas-admin-colegios',
      'saas-admin-cotizaciones',
      'saas-admin-cobros',
      'saas-admin-facturacion',
      'saas-admin-campanas',
      'saas-admin-mensajeria',
      'saas-admin-gmail',
      'saas-admin-contratos',
      'saas-admin-trabajadores',
      'saas-admin-dashboard-config',
      'saas-admin-parametros',
      'saas-admin-perfiles'
    ]
  };
  if (!stored || typeof stored !== 'object' || Object.keys(stored).length === 0) return defaults;

  const upgraded = { ...defaults };
  Object.keys(stored).forEach((k) => {
    const key = k as UserRole;
    const storedList = stored[key];
    if (storedList && Array.isArray(storedList)) {
      const defaultList = defaults[key] || [];
      const combined = new Set<string>(storedList);
      if (storedList.includes('diario-mural') || storedList.includes('notificaciones') || storedList.includes('internal-news') || storedList.includes('comunicaciones')) {
        combined.add('comunicaciones');
        combined.add('diario-mural');
      }
      if (storedList.includes('superintendencia')) {
        combined.add('finanzas-supereduc');
        combined.add('fiscalizaciones-supereduc');
      }
      if (storedList.includes('facturacion')) {
        combined.add('finanzas-supereduc');
      }
      const keysToForceSync = [
        'comunicaciones', 
        'diario-mural',
        'school-certificates', 
        'colegio-periodos',
        'colegio-parametros',
        'colegio-soporte',
        'colegio-suscripcion',
        'colegio-mensajeria',
        'colegio-control-acceso',
        'colegio-auditoria',
        'colegio-infraestructura',
        'colegio-config-rrhh',
        'colegio-convivencia',
        'matricula-lista',
        'matricula-estadisticas',
        'colegio-config-cursos',
        'matricula-importar',
        'matricula-nueva',
        'reportes',
        'finanzas-supereduc',
        'fiscalizaciones-supereduc',
        'consejo-curso',
        'directiva-apoderados',
        'convivencia',
        'pie',
        'librodigital'
      ];
      keysToForceSync.forEach(mod => {
        if (defaultList.includes(mod)) {
          combined.add(mod);
        }
      });
      upgraded[key] = Array.from(combined);
    }
  });
  return upgraded;
};

export function ensureNewsArray(val: any): any[] {
  if (Array.isArray(val)) return val;
  if (typeof val === 'string' && val.trim().length > 0) {
    try {
      const parsed = JSON.parse(val);
      if (Array.isArray(parsed)) return parsed;
    } catch (e) {}
    return [{
      id: 'welcome-news',
      title: 'Aviso Importante',
      content: val,
      category: 'Informativo',
      target: 'Ambos',
      date: '2026-03-02',
      author: 'Dirección'
    }];
  }
  return [];
}

export default function App() {
  // Error boundary for unexpected render crashes
  const [hasError, setHasError] = useState(false);

  // Global premium save notification toasts
  const [globalToasts, setGlobalToasts] = useState<Array<{ id: string; title: string; message: string; type: 'success' | 'info' }>>([]);
  const [isAppBooted, setIsAppBooted] = useState(false);

  useEffect(() => {
    // Delay activation of notifications slightly so initial loads/reads are completely silent
    const timer = setTimeout(() => {
      setIsAppBooted(true);
    }, 2000);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!isAppBooted) return;

    const handleDataSaved = (e: Event) => {
      const customEvent = e as CustomEvent<{ key: string; value: any }>;
      const key = customEvent.detail?.key;
      if (!key) return;

      // Filter out pure UI status config and layout selectors to avoid unneeded noise
      const silentKeys = [
        'school_active_role',
        'school_active_student_id',
        'school_current_worker_id',
        'school_is_logged_in',
        'school_current_email',
        'school_current_name',
        'app_header_visible',
        'app_sidebar_visible',
        'school_chat',
        'saas_active_school_id',
        'school_terminal_inspector',
        'school_terminal_gate',
        'zenclass_official_blank_production_v3'
      ];

      if (silentKeys.includes(key)) {
        return;
      }

      // High-polish key to modules/items mapping
      const KEY_TO_MODULE_MAP: Record<string, { title: string; desc: string }> = {
        'school_workers': { title: 'Personal y RRHH', desc: 'Sincronizado: Base de funcionarios y fichas de personal actualizados en la nube.' },
        'school_access_logs': { title: 'Control de Tránsito', desc: 'Registrado: Nuevo registro de entrada/salida de alumno en control de accesos.' },
        'school_access_points': { title: 'Terminales de Acceso', desc: 'Configurado: Equipos y puntos terminales de paso guardados en la central.' },
        'school_students': { title: 'Libro de Clases - Estudiantes', desc: 'Actualizado: Datos demográficos de estudiantes del establecimiento.' },
        'school_teachers': { title: 'Libro de Clases - Equipo Docente', desc: 'Actualizado: Nómina de profesores jefes y especiales modificada.' },
        'school_billing': { title: 'Configuración Financiera', desc: 'Modificado: Tarifas generales, aranceles y parámetros pecuniarios.' },
        'school_announcements': { title: 'Comunicados y Avisos', desc: 'Publicado: Nuevo comunicado oficial o notificación institucional.' },
        'school_coexistence': { title: 'Comité Convivencia Escolar', desc: 'Guardado: Acta o derivación disciplinaria registrada en la bitácora.' },
        'school_accountability': { title: 'Finanzas Superintendencia', desc: 'Actualizado: Caja de ingresos, egresos y comprobantes de rendición.' },
        'school_pie': { title: 'Plataforma PIE (Minist.)', desc: 'Asegurado: Expediente de diagnóstico y adecuaciones especiales de alumno.' },
        'school_enrollment': { title: 'Matrículas Generales', desc: 'Guardado: Ficha de matrícula ministerial y datos de apoderados.' },
        'school_attendance': { title: 'LibroDigital - Asistencia', desc: 'Actualizado: Certificación de asistencia diaria firmada por el docente.' },
        'school_client_billing': { title: 'Facturación Colegios', desc: 'Guardado: Detalles de cobro o cuotas de financiamiento.' },
        'saas_schools': { title: 'Ficha Central de Escuelas', desc: 'Sincronizado: Configuración institucional y cuentas administradoras.' },
        'saas_quotes': { title: 'Bandeja Cotizaciones SaaS', desc: 'Guardado: Propuesta económica y módulos adjudicados.' },
        'saas_payments': { title: 'Recaudación de Membresías', desc: 'Acreditado: Pago de mensualidad y liquidación de cuotas SaaS.' },
        'saas_price_campaigns': { title: 'Gestor Tarifario central', desc: 'Guardado: Lista de campañas de marketing y precios especiales.' },
        'school_brand_color': { title: 'Identidad Visual', desc: 'Visual: Nuevo esquema tonal aplicado al entorno interactivo.' },
        'school_brand_text_size': { title: 'Preferencia de Interfaz', desc: 'Visual: Escalamiento tipográfico ajustado dinámicamente.' },
        'school_brand_slogan': { title: 'Lema del Colegio', desc: 'Visual: Eslogan institucional del establecimiento modificado.' },
        'school_brand_logo': { title: 'Escudo del Colegio', desc: 'Visual: Logotipo oficial de la institución cargado.' },
        'school_news_ticker': { title: 'Cinta Informativa', desc: 'Actualizado: Avisos continuos en la parte superior.' },
        'school_calendar_days': { title: 'Calendario Escolar', desc: 'Calendarizado: Días hábiles y suspensiones académicas aprobados.' },
        'school_course_schedules_v2': { title: 'Distribución Horaria', desc: 'Horario: Plantilla académica semanal del curso guardada.' },
        'school_subject_configs': { title: 'Registro de Asignaturas', desc: 'Materias: Plan curricular y asignaturas oficiales actualizados.' },
        'school_global_schedule_config': { title: 'Bloques de Recreo', desc: 'Horas: Estructura horaria oficial reconfigurada.' },
        'school_courses': { title: 'Registro de Cursos', desc: 'Sincronizado: Cursos, letras y vacantes en Libro de Clases.' },
        'school_diario_mural': { title: 'Diario Mural Central', desc: 'Publicado: Anuncio colocado en pizarrón general.' },
        'school_internal_notifications': { title: 'Central de Notificaciones', desc: 'Actualizado: Bandeja de alertas y mensajes de sistema.' },
        'school_calendar_modalities_v2': { title: 'Regulación de Jornadas', desc: 'Calendario: Modalidades académicas y semanas lectivas.' },
        'saas_pie_global_params': { title: 'Base Regulatoria Central', desc: 'Sincronizado: Coeficientes globales PIE de la central de control.' }
      };

      let title = 'Datos Asegurados';
      let desc = 'Cambios guardados con éxito en la base de datos local y sincronizados en la nube de ZenClass ERP.';

      if (key.startsWith('@librodigital-')) {
        title = 'Módulo Libro Digital';
        desc = 'Guardado: Registro curricular, evaluaciones, firmas de asistencia o libro de clases actualizado.';
      } else if (key.startsWith('zenclass_pie_')) {
        title = 'Especialista PIE';
        desc = 'Guardado: Trazabilidad clínica, citas, adecuaciones curriculares o bitácora PIE.';
      } else if (KEY_TO_MODULE_MAP[key]) {
        title = KEY_TO_MODULE_MAP[key].title;
        desc = KEY_TO_MODULE_MAP[key].desc;
      } else if (key.includes('config')) {
        title = 'Configuración del Entorno';
        desc = `Guardado: Parámetro de sistema adaptado correctamente en tiempo real.`;
      }

      // Generate a clean list id
      const toastId = `toast-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
      setGlobalToasts(prev => {
        // Keep only last 3 toasts to avoid screen cluttering
        const filtered = prev.slice(-2);
        return [...filtered, { id: toastId, title, message: desc, type: 'success' }];
      });

      // Auto dismiss after 3800ms
      setTimeout(() => {
        setGlobalToasts(prev => prev.filter(t => t.id !== toastId));
      }, 3800);
    };

    window.addEventListener('app-data-saved', handleDataSaved);
    return () => {
      window.removeEventListener('app-data-saved', handleDataSaved);
    };
  }, [isAppBooted]);

  useEffect(() => {
    const errorHandler = (event: ErrorEvent) => {
      console.error("Caught global error:", event.error);
      setHasError(true);
    };
    window.addEventListener('error', errorHandler);
    return () => window.removeEventListener('error', errorHandler);
  }, []);

  // Clear any existing demo data from localStorage once for a clean official start
  if (!localStorage.getItem('zenclass_official_blank_production_v17')) {
    const keysToClear = [
      'school_students',
      'school_teachers',
      'school_billing',
      'school_announcements',
      'school_workers',
      'school_coexistence',
      'school_accountability',
      'school_pie',
      'school_enrollment',
      'school_attendance',
      'school_courses',
      'school_client_billing',
      'saas_schools',
      'saas_quotes',
      'saas_payments',
      'saas_active_school_id',
      'school_current_worker_id',
      '@saas-central-contracts',
      'school_saas_support_tickets',
      'school_saas_invoices',
      'saas_admin_history_logs',
      'school_news_ticker',
      'school_diario_mural',
      'school_internal_notifications',
      'school_brand_slogan',
      'school_brand_logo',
      'school_brand_color',
      'school_brand_text_size',
      'zenclass_pie_records',
      'zenclass_pie_professionals',
      'zenclass_pie_medical_docs',
      'zenclass_pie_evaluations',
      'zenclass_pie_atenciones',
      'zenclass_pie_pai_plans',
      'zenclass_pie_doctors',
      'zenclass_pie_appointments',
      'zenclass_pie_audit_logs',
      'zenclass_sim_courses',
      'zenclass_fisc_actas_v1',
      'zenclass_fisc_antec_v1',
      'zenclass_fisc_proc_v1',
      'zenclass_gastos_rend_v1',
      'zenclass_gastos_hono_v1',
      'zenclass_gastos_imp_v1',
      'zenclass_gastos_cot_v1',
      'zenclass_gastos_cotiz_v1',
      'zenclass_ingresos_subv_v1',
      'zenclass_ingresos_copago_v1',
      'zenclass_ingresos_propios_v1',
      'school_class_parent_associations',
      'school_calendar_days',
      'school_calendar_worked_days_v2',
      'school_calendar_modalities_v2',
      'school_role_permissions',
      'infra_premises',
      'infra_classrooms',
      'infra_docs',
      'infra_general_info',
      'school_access_logs',
      'zenclass_rrhh_contracts_v1',
      'zenclass_rrhh_remun_v1',
      'zenclass_rrhh_asistencia_v1',
      'zenclass_rrhh_licencias_v1',
      'school_gastos_rend_v1',
      'school_gastos_hono_v1',
      'school_gastos_imp_v1',
      'school_gastos_cot_v1'
    ];
    const periods = ['2024', '2025', '2026', '2027'];
    periods.forEach(p => {
      keysToClear.push(
        `school_students_${p}`,
        `school_enrollment_${p}`,
        `school_sige_upload_logs_${p}`,
        `school_coexistence_${p}`,
        `school_calendar_days_${p}`,
        `school_course_schedules_v2_${p}`,
        `school_course_schedules_${p}`
      );
    });
    keysToClear.forEach(k => {
      localStorage.removeItem(k);
      saveDocument('system_state', k, { value: [] }).catch(err => console.debug('Failed to clear server-side key:', k, err));
    });
    localStorage.setItem('zenclass_official_blank_production_v17', 'activated');
  }

  if (!localStorage.getItem('zenclass_official_periods_v4')) {
    localStorage.removeItem('school_period_parameters');
    localStorage.setItem('zenclass_official_periods_v4', 'activated');
  }

  // Period / academic year configuration & selection
  const [selectedPeriod, setSelectedPeriod] = useState<string>(() => loadFromStorage('selected_period', '2026'));
  const [periodParams, setPeriodParams] = useState<Record<string, PeriodParameters>>(() => {
    const default2026Params: Record<string, MonthParameters> = {};
    const monthsListTemp = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
    monthsListTemp.forEach((m, idx) => {
      default2026Params[m] = {
        month: m,
        ufValue: Math.round(37950 + (idx * 35)),
        utmValue: Math.round(66200 + (idx * 85)),
        carreraDocenteCLP: 1450000 + (idx * 6000),
        ipcPercent: idx === 2 ? 0.6 : idx === 8 ? 0.5 : 0.3,
        cotizacionAFPPercent: 11.4,
        cotizacionSaludPercent: 7.0,
        sueldoMinimoCLP: idx >= 6 ? 500000 : 460000,
        useValueCLP: Math.round(124300 + (idx * 155)),
        copagoCLP: 45000
      };
    });

    const defaults: Record<string, PeriodParameters> = {
      '2026': {
        period: '2026',
        ufValue: 37950,
        utmValue: 66200,
        monthlyInterestRate: 1.5,
        baseFeePerStudentUF: 0.02,
        inflationAdjusmentPercent: 4.5,
        monthlyParams: default2026Params
      }
    };
    
    const loaded = loadFromStorage('school_period_parameters', defaults);
    
    let modified = false;

    // Auto-create 2027 and 2028 as inactive (Cerrado) if missing
    if (!loaded['2027']) {
      loaded['2027'] = {
        period: '2027',
        ufValue: 38500,
        utmValue: 67000,
        monthlyInterestRate: 1.5,
        baseFeePerStudentUF: 0.02,
        inflationAdjusmentPercent: 4.5,
        status: 'Cerrado'
      };
      modified = true;
    }
    if (!loaded['2028']) {
      loaded['2028'] = {
        period: '2028',
        ufValue: 39100,
        utmValue: 68000,
        monthlyInterestRate: 1.5,
        baseFeePerStudentUF: 0.02,
        inflationAdjusmentPercent: 4.5,
        status: 'Cerrado'
      };
      modified = true;
    }
    
    // Auto-fill missing monthlyParams for any loaded years
    Object.keys(loaded).forEach(year => {
      if (!loaded[year].monthlyParams || Object.keys(loaded[year].monthlyParams || {}).length === 0) {
        const yearBaseUf = loaded[year].ufValue || 38000;
        const yearBaseUtm = loaded[year].utmValue || 66050;
        const generated: Record<string, MonthParameters> = {};
        monthsListTemp.forEach((m, idx) => {
          generated[m] = {
            month: m,
            ufValue: Math.round(yearBaseUf + (idx * 35)),
            utmValue: Math.round(yearBaseUtm + (idx * 85)),
            carreraDocenteCLP: 1450000 + (idx * 6000),
            ipcPercent: idx === 2 ? 0.6 : idx === 8 ? 0.5 : 0.3,
            cotizacionAFPPercent: 11.4,
            cotizacionSaludPercent: 7.0,
            sueldoMinimoCLP: idx >= 6 ? 500000 : 460000,
            useValueCLP: Math.round(124300 + (idx * 155)),
            copagoCLP: 45000
          };
        });
        loaded[year].monthlyParams = generated;
        modified = true;
      }
    });

    if (modified) {
      try {
        localStorage.setItem('school_period_parameters', JSON.stringify(loaded));
      } catch (e) {}
    }

    return loaded;
  });

  const currentLoadedPeriodRef = useRef(selectedPeriod);

  // Helper generator & loader for year/period specific databases
  const getGeneratedSeedDataForPeriod = <T,>(baseKey: string, defaultValue: T, period: string): T => {
    return defaultValue;
  };

  const loadPeriodData = <T,>(baseKey: string, defaultValue: T, period: string): T => {
    const periodKey = `${baseKey}_${period}`;
    const explicitVal = localStorage.getItem(periodKey);
    if (explicitVal !== null) {
      try {
        const parsed = JSON.parse(explicitVal);
        if (parsed !== null && parsed !== undefined) {
          if (!Array.isArray(defaultValue) || Array.isArray(parsed)) {
            return parsed;
          }
        }
      } catch (_) {}
    }
    if (period === '2026') {
      const legacyVal = localStorage.getItem(baseKey);
      if (legacyVal !== null) {
        try {
          const parsed = JSON.parse(legacyVal);
          if (parsed !== null && parsed !== undefined) {
            if (!Array.isArray(defaultValue) || Array.isArray(parsed)) {
              return parsed;
            }
          }
        } catch (_) {}
      }
    }
    return getGeneratedSeedDataForPeriod(baseKey, defaultValue, period);
  };

  // Sync core state with Firestore
  const [students, setStudents] = useState<Student[]>([]);
  
  useEffect(() => {
    getCollection<Student>('school_students').then(data => {
      setStudents(data);
    });
  }, []);

  const [teachers, setTeachers] = useState<Teacher[]>([]);
  
  useEffect(() => {
    getCollection<Teacher>('school_teachers').then(data => {
      setTeachers(data);
    });
  }, []);

  const [billing, setBilling] = useState<BillingRecord[]>([]);

  useEffect(() => {
    getCollection<BillingRecord>('school_billing').then(data => {
      setBilling(data);
    });
  }, []);
  
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);

  useEffect(() => {
    getCollection<Announcement>('school_announcements').then(data => {
      setAnnouncements(data);
    });
  }, []);
  
  // New modules state
  const [workers, setWorkers] = useState<Worker[]>(() => {
    const loaded = loadFromStorage<Worker[]>('school_workers', INITIAL_WORKERS);
    const demoEmails = [
      'pablo.gutierrez@zenclassapp.com',
      'pablo.gutierrez.colegio@gmail.com',
      'andres.saas@gmail.com',
      'camila.finanzas@zenclass.cl',
      'ignacio.libro@zenclass.cl',
      'corporacioneducpaulofreire@gmail.com',
      'carpio.docente@gmail.com',
      'rosa.orellana@parroquial.cl',
      'profesor.batarce@gmail.com',
      'yasnasilva296@gmail.com',
      'natalybecerraseguel@gmail.com'
    ];
    const finalWorkers = (loaded || []).filter(w => 
      !demoEmails.includes(w.email?.toLowerCase().trim())
    );
    return finalWorkers.map(w => {
      return {
        ...w,
        password: w.password || 'contrasenia-inicial-sistema',
        schoolRbd: w.schoolRbd || '40115-3'
      };
    });
  });
  const [coexistenceLog, setCoexistenceLog] = useState<CoexistenceRecord[]>(() => loadPeriodData('school_coexistence', INITIAL_COEXISTENCE, selectedPeriod));
  const [accountabilityLog, setAccountabilityLog] = useState<SuperintendenciaAccountability[]>(() => loadPeriodData('school_accountability', INITIAL_ACCOUNTABILITY, selectedPeriod));
  const [pieLog, setPieLog] = useState<PIERecord[]>(() => loadPeriodData('school_pie', INITIAL_PIE, selectedPeriod));
  const [enrollmentList, setEnrollmentList] = useState<MineducEnrollmentEntry[]>(() => loadPeriodData('school_enrollment', INITIAL_MINEDUC_ENROLLMENT, selectedPeriod));
  const [sigeUploadLogs, setSigeUploadLogs] = useState<{
    id: string;
    fileName: string;
    timestamp: string;
    studentCount: number;
    csvText?: string;
  }[]>(() => loadPeriodData('school_sige_upload_logs', [], selectedPeriod));
  const [attendanceSessions, setAttendanceSessions] = useState<ClassAttendanceSession[]>(() => loadPeriodData('school_attendance', INITIAL_ATTENDANCE_SESSIONS, selectedPeriod));
  const [subjectConfigs, setSubjectConfigs] = useState<SubjectConfig[]>(() => loadPeriodData('school_subject_configs', INITIAL_SUBJECT_CONFIGS, selectedPeriod));
  const [globalScheduleConfig, setGlobalScheduleConfig] = useState<ScheduleConfig>(() => loadFromStorage('school_global_schedule_config', {
    shifts: [
      { id: 'morning', name: 'Mañana', startTime: '08:00' },
      { id: 'afternoon', name: 'Tarde', startTime: '13:30' },
      { id: 'night', name: 'Noche', startTime: '18:30' },
      { id: 'full', name: 'Jornada Completa', startTime: '08:00' }
    ],
    periodDurationDefault: 45,
    recesses: [
      { id: 'R1', name: 'Recreo Corto 1', durationMinutes: 15 },
      { id: 'R2', name: 'Recreo Corto 2', durationMinutes: 15 }
    ],
    lunchBreak: { enabled: true, periodId: 'L1', durationMinutes: 60 }
  }));
  
  // SCHEDULE STATE (Upgraded to v2 with support for auto-migration and active syncing)
  const [courseSchedules, setCourseSchedules] = useState<{ [courseId: string]: ScheduleVersion[] }>(() => {
    return loadPeriodData('school_course_schedules_v2', {}, selectedPeriod);
  });

  useEffect(() => {
    if (currentLoadedPeriodRef.current === selectedPeriod) {
      saveToStorage(`school_course_schedules_v2_${selectedPeriod}`, courseSchedules);
      
      // Also export a flattened backwards-compatible active periods dictionary to the legacy key
      // so widgets and attendance blocks don't break!
      try {
        const flatSchedules: { [courseId: string]: SchedulePeriod[] } = {};
        Object.entries(courseSchedules).forEach(([courseId, versions]) => {
          if (Array.isArray(versions)) {
            const active = versions.find(v => v && v.isActive) || versions.find(v => v) || null;
            if (active && Array.isArray(active.periods)) {
              flatSchedules[courseId] = active.periods;
            }
          }
        });
        saveToStorage(`school_course_schedules_${selectedPeriod}`, flatSchedules);
      } catch (e) {
        console.error("Error al exportar compatibilidad de horarios:", e);
      }
    }
  }, [courseSchedules, selectedPeriod]);

  useEffect(() => {
    if (currentLoadedPeriodRef.current === selectedPeriod) {
      saveToStorage(`school_subject_configs_${selectedPeriod}`, subjectConfigs);
    }
  }, [subjectConfigs, selectedPeriod]);

  useEffect(() => {
    saveToStorage('school_global_schedule_config', globalScheduleConfig);
  }, [globalScheduleConfig]);
  
  // Course records and emulated worker details
  const [currentWorkerId, setCurrentWorkerId] = useState<string>(() => loadFromStorage('school_current_worker_id', 'WRK-001'));
  
  const INITIAL_COURSES: Course[] = [];
  const [courses, setCourses] = useState<Course[]>(() => {
    return loadPeriodData<Course[]>('school_courses', INITIAL_COURSES, selectedPeriod);
  });

  useEffect(() => {
    if (currentLoadedPeriodRef.current === selectedPeriod) {
      saveToStorage(`school_courses_${selectedPeriod}`, courses);
    }
  }, [courses, selectedPeriod]);

  const handleAddCourse = (newCourse: Omit<Course, 'id'>) => {
    const fresh: Course = {
      ...newCourse,
      id: `CUR-${Math.floor(100 + Math.random() * 900)}`
    };
    setCourses(prev => [...prev, fresh]);

    handleAddAdminHistoryLog(
      'Ingreso',
      `${currentUserName || 'Falta Registro'} (${activeRole})`,
      `Curso registrado: ${newCourse.name}`,
      `Jornada: ${newCourse.jornada || 'Jornada Completa'}, Tutor/Profesor Jefe ID: ${newCourse.teacherId || 'No asignado'}.`,
      activeSchool.rbd,
      false,
      undefined,
      'course',
      fresh.id,
      JSON.stringify(fresh)
    );
  };

  const handleUpdateCourse = (updatedCourse: Course) => {
    const originalCourse = courses.find(c => c.id === updatedCourse.id);
    if (!originalCourse) return;

    const oldName = originalCourse.name;
    const newName = updatedCourse.name;

    // Bidirectional sync: If course tutor/teacherId changed, synchronize worker positions
    const oldTeacherId = originalCourse.teacherId;
    const newTeacherId = updatedCourse.teacherId;
    if (oldTeacherId !== newTeacherId) {
      setWorkers(prev => prev.map(w => {
        if (oldTeacherId && w.id === oldTeacherId) {
          // Reset old teacher's specific jefatura position to general docente
          return { ...w, position: w.position?.includes('Profesor Jefe') ? 'Docente / Profesor de Asignatura' : w.position };
        }
        if (newTeacherId && w.id === newTeacherId) {
          // Grant new teacher the specific jefatura position and ensure role is "Profesor"
          return { ...w, position: `Profesor Jefe - ${updatedCourse.name}`, role: 'Profesor' };
        }
        return w;
      }));
    } else if (oldName !== newName && newTeacherId) {
      // If course was renamed, update the position title for the current Profesor Jefe
      setWorkers(prev => prev.map(w => {
        if (w.id === newTeacherId) {
          return { ...w, position: `Profesor Jefe - ${newName}` };
        }
        return w;
      }));
    }

    // Update course array
    setCourses(prev => prev.map(c => c.id === updatedCourse.id ? updatedCourse : c));

    // If course was renamed, propagate to all students in enrollment and classic list
    if (oldName !== newName) {
      setEnrollmentList(prev => prev.map(student => {
        if (student.grade === oldName) {
          return { ...student, grade: newName };
        }
        return student;
      }));
      setStudents(prev => prev.map(student => {
        if (student.grade === oldName) {
          return { ...student, grade: newName };
        }
        return student;
      }));
    }

    handleAddAdminHistoryLog(
      'Modificación',
      `${currentUserName || 'Falta Registro'} (${activeRole})`,
      `Curso modificado: ${originalCourse.name}`,
      `Jornada: ${updatedCourse.jornada || 'Jornada Completa'}, Tutor/Profesor Jefe ID: ${updatedCourse.teacherId || 'Ninguno'}.`,
      activeSchool.rbd,
      false,
      undefined,
      'course',
      updatedCourse.id,
      JSON.stringify(originalCourse)
    );
  };

  const handleDeleteCourse = (id: string) => {
    const courseToDelete = courses.find(c => c.id === id);
    setCourses(prev => prev.filter(c => c.id !== id));
    
    // Clear grade references for students in the deleted course
    if (courseToDelete) {
      setEnrollmentList(prev => prev.map(student => {
        if (student.grade === courseToDelete.name) {
          return { ...student, grade: '' };
        }
        return student;
      }));
      setStudents(prev => prev.map(student => {
        if (student.grade === courseToDelete.name) {
          return { ...student, grade: '' };
        }
        return student;
      }));
    }

    handleAddAdminHistoryLog(
      'Eliminación',
      `${currentUserName || 'Falta Registro'} (${activeRole})`,
      `Curso de baja: ${courseToDelete?.name || ''}`,
      `ID del curso eliminado: ${id}. Alumnos desasignados.`,
      activeSchool.rbd,
      false,
      undefined,
      'course',
      id,
      JSON.stringify(courseToDelete || null)
    );
  };

  const [accessLogs, setAccessLogs] = useState<AccessLogEntry[]>(() => loadFromStorage('school_access_logs', []));
  
  const [calendarDays, setCalendarDays] = useState<CalendarDay[]>(() => loadPeriodData('school_calendar_days', [], selectedPeriod));

  useEffect(() => {
    saveToStorage('school_access_logs', accessLogs);
  }, [accessLogs]);

  useEffect(() => {
    if (currentLoadedPeriodRef.current === selectedPeriod) {
      saveToStorage(`school_calendar_days_${selectedPeriod}`, calendarDays);
    }
  }, [calendarDays, selectedPeriod]);

  const handleAddAccessLog = (log: Omit<AccessLogEntry, 'id' | 'timestamp'>) => {
    const nextLog: AccessLogEntry = {
      ...log,
      id: `LOG-${Math.floor(1000 + Math.random() * 9000).toString()}`,
      timestamp: new Date().toISOString()
    };
    setAccessLogs(prev => [nextLog, ...prev]);
  };
  const [clientBillings, setClientBillings] = useState<AppClientBilling[]>(() => loadPeriodData('school_client_billing', INITIAL_CLIENT_BILLING, selectedPeriod));
  
  // Change history and audit trail states (Supereducational inspection ready)
  const [adminHistoryLogs, setAdminHistoryLogs] = useState<AdminHistoryLog[]>(() => loadFromStorage('saas_admin_history_logs', INITIAL_ADMIN_HISTORY_LOGS));
  
  useEffect(() => {
    saveToStorage('saas_admin_history_logs', adminHistoryLogs);
  }, [adminHistoryLogs]);

  // Log builder tool
  const handleAddAdminHistoryLog = (
    category: string, 
    user: string, 
    description: string, 
    details: string, 
    rbd: string, 
    isBackup: boolean = false, 
    backupData?: string,
    restoreType?: 'student' | 'worker' | 'course',
    restoreId?: string,
    restorePayload?: string
  ) => {
    const newLog: AdminHistoryLog = {
      id: `LOG-${Math.floor(1000 + Math.random() * 9000).toString()}`,
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
      category: category as any,
      user,
      description,
      details,
      rbd,
      isBackup,
      backupData,
      restoreType,
      restoreId,
      restorePayload,
      isUndone: false
    };
    setAdminHistoryLogs(prev => [newLog, ...prev]);
  };

  const handleUndoRestoreLog = (logId: string) => {
    const log = adminHistoryLogs.find(l => l.id === logId);
    if (!log) {
      alert("Registro de auditoría no encontrado.");
      return;
    }
    if (log.isUndone) {
      alert("Este cambio ya ha sido deshecho o revertido anteriormente.");
      return;
    }

    if (!log.restoreType || !log.restorePayload) {
      alert("Este evento de auditoría no contiene un snapshot de datos para revertir o recuperar automáticamente.");
      return;
    }

    try {
      const payloadObj = JSON.parse(log.restorePayload);
      const { category, restoreType, restoreId } = log;

      const isWrapped = payloadObj && (typeof payloadObj === 'object') && ('enrollment' in payloadObj || 'student' in payloadObj);
      const backupEnrollment = isWrapped ? payloadObj.enrollment : payloadObj;
      const backupStudent = isWrapped ? payloadObj.student : null;

      if (category === 'Ingreso') {
        // We added something, undo means REMOVE it!
        if (restoreType === 'student') {
          setEnrollmentList(prev => prev.filter(s => s.id !== restoreId));
          if (backupStudent) {
            setStudents(prev => prev.filter(s => s.id !== backupStudent.id));
          }
        } else if (restoreType === 'worker') {
          setWorkers(prev => prev.filter(w => w.id !== restoreId));
        } else if (restoreType === 'course') {
          setCourses(prev => prev.filter(c => c.id !== restoreId));
        }
      } 
      else if (category === 'Eliminación') {
        // We deleted/disabled something, undo means RESTORE it!
        if (restoreType === 'student') {
          setEnrollmentList(prev => {
            const exists = prev.some(s => s.id === restoreId);
            if (exists) {
              return prev.map(s => s.id === restoreId ? { ...s, isDeleted: false, status: 'Vigente' } : s);
            } else if (backupEnrollment) {
              return [...prev, { ...backupEnrollment, isDeleted: false, status: 'Vigente' }];
            }
            return prev;
          });
          if (backupStudent) {
            setStudents(prev => {
              if (prev.some(s => s.id === backupStudent.id)) return prev;
              return [...prev, backupStudent];
            });
          }
        } else if (restoreType === 'worker') {
          if (payloadObj) {
            setWorkers(prev => {
              if (prev.some(w => w.id === payloadObj.id)) return prev;
              return [...prev, payloadObj];
            });
          }
        } else if (restoreType === 'course') {
          if (payloadObj) {
            setCourses(prev => {
              if (prev.some(c => c.id === payloadObj.id)) return prev;
              return [...prev, payloadObj];
            });
          }
        }
      } 
      else if (category === 'Modificación') {
        // We updated something, undo means restore previous state!
        if (restoreType === 'student') {
          const isCourseChange = backupEnrollment && 
                                 enrollmentList.some(item => item.id === restoreId && item.status === 'Trasladado' && item.withdrawalReason === 'Traslado de Curso');
          
          if (backupEnrollment) {
            setEnrollmentList(prev => {
              let updated = prev.map(s => s.id === restoreId ? backupEnrollment : s);
              if (isCourseChange) {
                // Remove the new course record that was created during the course change
                const oldRec = backupEnrollment;
                const normalizeName = (n: string) => (n || '').toLowerCase().replace(/\s+/g, ' ').trim();
                const normalizeRut = (r: string) => (r || '').replace(/[\.\-\s]/g, '').toLowerCase().trim();
                const oldNameNormalized = normalizeName(oldRec.studentName);
                const oldRutNormalized = normalizeRut(oldRec.rut);

                updated = updated.filter(item => {
                  const itemNameNormalized = normalizeName(item.studentName);
                  const itemRutNormalized = normalizeRut(item.rut);
                  const isSameRut = oldRutNormalized !== '' && itemRutNormalized === oldRutNormalized;
                  const isSameName = itemNameNormalized === oldNameNormalized;
                  // Keep it if it is the old record itself, otherwise discard if it's the active/new course record
                  const isNewCourseRecord = (isSameRut || isSameName) && item.id !== restoreId && item.status === 'Vigente';
                  return !isNewCourseRecord;
                });
              }
              return updated;
            });
          }
          if (backupStudent) {
            setStudents(prev => prev.map(s => s.id === backupStudent.id ? backupStudent : s));
          }
        } else if (restoreType === 'worker') {
          if (payloadObj) {
            setWorkers(prev => prev.map(w => w.id === restoreId ? payloadObj : w));
          }
        } else if (restoreType === 'course') {
          if (payloadObj) {
            setCourses(prev => prev.map(c => c.id === restoreId ? payloadObj : c));
          }
        }
      }

      // Mark log as undone in state
      setAdminHistoryLogs(prev => prev.map(l => l.id === logId ? { ...l, isUndone: true } : l));

      // Append verification audit trail
      handleAddAdminHistoryLog(
        'Fiscalización',
        `${currentUserName || 'Falta Registro'} (${activeRole})`,
        `✓ Reversión completada: Operación Deshecha`,
        `Operación de categoría '${category}' para el elemento '${restoreType}' con ID '${restoreId}' revertida exitosamente.`,
        activeSchool.rbd
      );

      // Simple, professional alerts as specified or fallback
      alert(`Éxito: Se ha deshecho/recuperado el registro (${restoreType === 'student' ? 'Estudiante' : restoreType === 'worker' ? 'Funcionario' : 'Curso'}) en base al historial de cambios.`);

    } catch (err) {
      console.error("Error al deshacer operación de auditoría:", err);
      alert("Hubo un error al intentar deshacer esta acción. La información serializada puede estar corrupta.");
    }
  };
  
  // ZenClass SaaS platform states
  const [saasSchools, setSaasSchools] = useState<SaasSchool[]>(() => {
    const loaded = loadFromStorage<SaasSchool[]>('saas_schools', INITIAL_SAAS_SCHOOLS);
    const finalSchools = (loaded || []).filter(s => 
      s.id !== 'SCH-001' && 
      s.rbd !== '40115-3' && 
      s.contactEmail?.toLowerCase().trim() !== 'corporacioneducpaulofreire@gmail.com' &&
      s.contactEmail?.toLowerCase().trim() !== 'pablo.gutierrez.colegio@gmail.com' &&
      s.sostenedorUsername?.toLowerCase().trim() !== 'pablo.gutierrez.colegio@gmail.com'
    );
    return finalSchools.map(s => {
      const defaultValue = INITIAL_SAAS_SCHOOLS.find(ds => ds.id === s.id);
      return {
        ...defaultValue,
        ...s,
        rbd: s.rbd || defaultValue?.rbd || '',
        sostenedorUsername: s.sostenedorUsername || defaultValue?.sostenedorUsername || s.contactEmail,
        sostenedorPassword: s.sostenedorPassword || defaultValue?.sostenedorPassword || '164418Pf',
        billingCycle: s.billingCycle || defaultValue?.billingCycle || 'Mensual',
        suspensionReason: s.suspensionReason || defaultValue?.suspensionReason || '',
        coSubventionPie: s.coSubventionPie ?? defaultValue?.coSubventionPie ?? true,
        coSubventionSep: s.coSubventionSep ?? defaultValue?.coSubventionSep ?? true,
        coSubventionGratuidad: s.coSubventionGratuidad ?? defaultValue?.coSubventionGratuidad ?? false,
        coSubventionGeneral: s.coSubventionGeneral ?? defaultValue?.coSubventionGeneral ?? true,
        specialFinancingDetails: s.specialFinancingDetails || defaultValue?.specialFinancingDetails || '',
        contractedModules: (() => {
          const baseMods = s.contractedModules || defaultValue?.contractedModules || [];
          const withNewOnes = new Set(baseMods);
          withNewOnes.add('convivencia');
          if (baseMods.includes('superintendencia')) {
            withNewOnes.add('finanzas-supereduc');
            withNewOnes.add('fiscalizaciones-supereduc');
          }
          if (baseMods.includes('facturacion')) {
            withNewOnes.add('finanzas-supereduc');
          }
          return Array.from(withNewOnes);
        })()
      };
    });
  });
  const [saasQuotes, setSaasQuotes] = useState<SaaSQuote[]>(() => loadFromStorage('saas_quotes', INITIAL_SAAS_QUOTES));
  const [saasPayments, setSaasPayments] = useState<SaaSSubscriptionPayment[]>(() => loadFromStorage('saas_payments', INITIAL_SAAS_PAYMENTS));
  const [priceCampaigns, setPriceCampaigns] = useState<PriceCampaign[]>(() => loadFromStorage('saas_price_campaigns', INITIAL_PRICE_CAMPAIGNS));
  const [activeSchoolId, setActiveSchoolId] = useState<string>(() => loadFromStorage('saas_active_school_id', 'SCH-001'));

  const [simulatorConfig, setSimulatorConfig] = useState<SimulatorConfig>(() => {
    return loadFromStorage('saas_simulator_config', {
      pricePagado: 950,
      priceSubvencionado: 700,
      priceGratuito: 550,
      thresholdPlata: 350,
      thresholdOro: 850,
      selectedCampaignId: '',
      campaignDiscountPercent: 0,
      modulePricesCLP: {
        mensajeria: 38000,
        matricula: 45000,
        librodigital: 95000,
        entrada_salida: 45000,
        justificativos: 45000,
        pie: 76000,
        convivencia: 57000,
        comunidad_directiva: 49000,
        superintendencia: 76000,
        certificados: 57000,
        access: 57000,
        finanzas: 114000
      },
      modulePricesUF: {
        mensajeria: 1.0,
        matricula: 1.2,
        librodigital: 2.4,
        entrada_salida: 1.2,
        justificativos: 1.2,
        pie: 2.0,
        convivencia: 1.5,
        comunidad_directiva: 1.3,
        superintendencia: 2.0,
        certificados: 1.5,
        access: 1.5,
        finanzas: 3.0
      }
    });
  });

  useEffect(() => {
    saveToStorage('saas_simulator_config', simulatorConfig);
  }, [simulatorConfig]);

  // Period / academic year configuration & selection saved automatically

  useEffect(() => {
    saveToStorage('selected_period', selectedPeriod);
  }, [selectedPeriod]);

  useEffect(() => {
    saveToStorage('school_period_parameters', periodParams);
  }, [periodParams]);

  // Resolve currently active simulated school context
  const activeSchool = saasSchools.find(s => s.id === activeSchoolId) || {
    id: '',
    name: 'Nuevo Establecimiento',
    corporation: 'Sostenedor Educacional',
    type: 'Particular Subvencionado' as const,
    studentsCount: 0,
    subscriptionPlan: 'Bronce' as const,
    subscriptionStatus: 'Activo' as const,
    monthlyFee: 0,
    contactEmail: '',
    createdAt: new Date().toISOString().split('T')[0],
    campaignId: '',
    contractedModules: ['mensajeria', 'matricula', 'librodigital', 'entrada_salida', 'justificativos', 'pie', 'convivencia', 'comunidad_directiva', 'superintendencia', 'certificados', 'access', 'finanzas'],
    rbd: '00000-0',
    sostenedorUsername: '',
    sostenedorPassword: ''
  };

  // School personalization and branding states (propagated globally)
  const [schoolColor, setSchoolColor] = useState<string>(() => loadFromStorage('school_brand_color', 'indigo'));
  const [schoolTextSize, setSchoolTextSize] = useState<string>(() => loadFromStorage('school_brand_text_size', 'base'));
  const [schoolSlogan, setSchoolSlogan] = useState<string>(() => loadFromStorage('school_brand_slogan', 'Compromiso, Excelencia y Espíritu de Servicio Escolar'));
  const [schoolLogo, setSchoolLogo] = useState<string>(() => {
    const stored = loadFromStorage<string>('school_brand_logo', '/logo.png');
    return stored === '🛡️' ? '/logo.png' : stored;
  });
  const [schoolNews, setSchoolNews] = useState<any[]>(() => ensureNewsArray(loadFromStorage('school_news_ticker', [])));

  const [diarioMuralPosts, setDiarioMuralPosts] = useState<DiarioMuralPost[]>(() => loadPeriodData<DiarioMuralPost[]>('school_diario_mural', [], selectedPeriod));

  useEffect(() => {
    saveToStorage(`school_diario_mural_${selectedPeriod}`, diarioMuralPosts);
  }, [diarioMuralPosts, selectedPeriod]);

  const [internalNotifications, setInternalNotifications] = useState<InternalNotification[]>(() => {
    return loadPeriodData<InternalNotification[]>('school_internal_notifications', [], selectedPeriod);
  });

  const [commsSubTab, setCommsSubTab] = useState<'mural' | 'interna' | 'circulares'>('mural');

  useEffect(() => {
    saveToStorage('school_internal_notifications', internalNotifications);
  }, [internalNotifications]);

  // Authentication session states
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(() => loadFromStorage('school_is_logged_in', false));
  const [currentUserEmail, setCurrentUserEmail] = useState<string>(() => loadFromStorage('school_current_email', ''));
  const [currentUserName, setCurrentUserName] = useState<string>(() => loadFromStorage('school_current_name', ''));
  const [isProfileModalOpen, setIsProfileModalOpen] = useState<boolean>(false);
  
  // Independent landing/login pages navigation
  const [landingView, setLandingView] = useState<'landing' | 'login'>('landing');

  // ERP active session emulated user & permissions state
  const [activeRole, setActiveRole] = useState<UserRole>(() => loadFromStorage<UserRole>('school_active_role', 'Director'));
  const [activeStudentId, setActiveStudentId] = useState<string>(() => loadFromStorage('school_active_student_id', 'EST-001'));

  // Default Permissions matrix
  const [rolePermissions, setRolePermissions] = useState<any>(() => {
    const stored = loadFromStorage<{ [key in UserRole]?: string[] }>('school_role_permissions', null);
    return getHealedRolePermissions(stored);
  });

  const getRolePermissionsList = (role: UserRole): string[] => {
    const defaults = {
      Sostenedor: [
        'dashboard', 'matricula-lista', 'matricula-estadisticas', 'matricula-importar', 'matricula-nueva', 'school-certificates', 
        'access-control-qr', 'seguridad-acceso', 'reportes', 'notificaciones-asistencia', 'credentials', 'justificativos', 
        'librodigital', 'pie', 'convivencia', 'recursos-humanos-supereduc', 'ingresos-supereduc', 'gastos-supereduc', 'fiscalizaciones-supereduc', 
        'access', 'colegio-periodos', 'colegio-parametros', 'colegio-config-cursos', 'colegio-soporte', 'colegio-calendario-escolar', 'horarios-config', 'colegio-suscripcion', 
        'colegio-mensajeria', 'colegio-control-acceso', 'colegio-config-rrhh', 'colegio-convivencia', 'colegio-infraestructura', 'colegio-auditoria', 'comunicaciones', 'colegio-dashboard-config', 'consejo-curso', 'directiva-apoderados'
      ],
      Director: [
        'dashboard', 'matricula-lista', 'matricula-estadisticas', 'matricula-importar', 'matricula-nueva', 'school-certificates', 
        'access-control-qr', 'seguridad-acceso', 'reportes', 'notificaciones-asistencia', 'credentials', 'justificativos', 
        'librodigital', 'pie', 'convivencia', 'recursos-humanos-supereduc', 'ingresos-supereduc', 'gastos-supereduc', 'fiscalizaciones-supereduc', 
        'access', 'colegio-periodos', 'colegio-parametros', 'colegio-config-cursos', 'colegio-soporte', 'colegio-calendario-escolar', 'horarios-config', 'colegio-suscripcion', 
        'colegio-mensajeria', 'colegio-control-acceso', 'colegio-config-rrhh', 'colegio-convivencia', 'colegio-infraestructura', 'colegio-auditoria', 'comunicaciones', 'colegio-dashboard-config', 'consejo-curso', 'directiva-apoderados'
      ],
      UTP: ['dashboard', 'matricula-lista', 'matricula-estadisticas', 'matricula-importar', 'matricula-nueva', 'school-certificates', 'access-control-qr', 'seguridad-acceso', 'reportes', 'notificaciones-asistencia', 'credentials', 'justificativos', 'librodigital', 'pie', 'colegio-calendario-escolar', 'horarios-config', 'comunicaciones', 'colegio-soporte', 'colegio-config-cursos', 'colegio-infraestructura', 'consejo-curso', 'directiva-apoderados'],
      Finanzas: ['dashboard', 'recursos-humanos-supereduc', 'ingresos-supereduc', 'gastos-supereduc', 'fiscalizaciones-supereduc', 'colegio-soporte', 'consejo-curso', 'directiva-apoderados'],
      Profesor: ['dashboard', 'school-certificates', 'librodigital', 'convivencia', 'credentials', 'justificativos', 'comunicaciones', 'colegio-soporte', 'consejo-curso', 'directiva-apoderados'],
      EspecialistaPIE: ['dashboard', 'pie', 'convivencia', 'colegio-soporte'],
      Convivencia: ['dashboard', 'convivencia', 'colegio-soporte'],
      Estudiante: ['dashboard', 'justificativos', 'access-control-qr', 'librodigital', 'convivencia', 'comunicaciones', 'school-certificates', 'consejo-curso'],
      Apoderado: ['dashboard', 'justificativos', 'librodigital', 'convivencia', 'comunicaciones', 'school-certificates', 'facturacion', 'directiva-apoderados'],
      Portero: ['dashboard', 'access-control-qr', 'seguridad-acceso', 'reportes', 'notificaciones-asistencia', 'comunicaciones', 'colegio-soporte'],
      Personalizado: [
        'dashboard', 'colegio-periodos', 'colegio-parametros', 'colegio-config-cursos', 'colegio-soporte', 'colegio-calendario-escolar', 'horarios-config', 'colegio-suscripcion', 'colegio-mensajeria', 'colegio-control-acceso', 'colegio-config-rrhh', 'colegio-convivencia', 'colegio-infraestructura', 'colegio-auditoria'
      ],
      Asistente: ['dashboard', 'librodigital', 'access-control-qr', 'justificativos', 'comunicaciones', 'colegio-soporte'],
      SaaSAdmin: [
        'saas-admin',
        'saas-admin-colegios',
        'saas-admin-cotizaciones',
        'saas-admin-cobros',
        'saas-admin-facturacion',
        'saas-admin-campanas',
        'saas-admin-mensajeria',
        'saas-admin-gmail',
        'saas-admin-contratos',
        'saas-admin-trabajadores',
        'saas-admin-dashboard-config',
        'saas-admin-parametros',
        'saas-admin-perfiles'
      ]
    };
    if (role === 'SaaSAdmin') {
      return defaults.SaaSAdmin;
    }
    const permissions = role === 'Sostenedor'
      ? (rolePermissions.Sostenedor || defaults.Sostenedor)
      : (rolePermissions[role] || defaults[role] || defaults.Director);
    
    // Ensure "colegio-calendario-escolar" AND "horarios-config" are included for allowed roles, 
    // even if overridden in localStorage roles
    const permittedRoles = ['Sostenedor', 'Director', 'UTP', 'Personalizado'];
    let basePermissions = [...permissions];
    if (permittedRoles.includes(role) && !basePermissions.includes('colegio-periodos')) {
        basePermissions = [...basePermissions, 'colegio-periodos'];
    }
    if (permittedRoles.includes(role) && !basePermissions.includes('colegio-config-cursos')) {
        basePermissions = [...basePermissions, 'colegio-config-cursos'];
    }
    if ((role as string) !== 'SaaSAdmin' && !basePermissions.includes('mis-remuneraciones')) {
        basePermissions = [...basePermissions, 'mis-remuneraciones'];
    }
    if ((role as string) !== 'SaaSAdmin' && (role as string) !== 'Estudiante' && (role as string) !== 'Apoderado' && !basePermissions.includes('colegio-soporte')) {
        basePermissions = [...basePermissions, 'colegio-soporte'];
    }
    if (permittedRoles.includes(role) && !basePermissions.includes('colegio-calendario-escolar')) {
        basePermissions = [...basePermissions, 'colegio-calendario-escolar'];
    }
    if (permittedRoles.includes(role) && !basePermissions.includes('horarios-config')) {
        basePermissions = [...basePermissions, 'horarios-config'];
    }
    if (permittedRoles.includes(role) && !basePermissions.includes('colegio-infraestructura')) {
        basePermissions = [...basePermissions, 'colegio-infraestructura'];
    }
    if (permittedRoles.includes(role) && !basePermissions.includes('colegio-config-rrhh')) {
        basePermissions = [...basePermissions, 'colegio-config-rrhh'];
    }
    if (permittedRoles.includes(role) && !basePermissions.includes('colegio-convivencia')) {
        basePermissions = [...basePermissions, 'colegio-convivencia'];
    }
    
    // Ensure 'convivencia' permission is recovered for all authorized roles
    const rolesWithConvivencia = ['Sostenedor', 'Director', 'Profesor', 'EspecialistaPIE', 'Convivencia', 'Estudiante', 'Apoderado'];
    if (rolesWithConvivencia.includes(role as string) && !basePermissions.includes('convivencia')) {
        basePermissions = [...basePermissions, 'convivencia'];
    }

    // Ensure split communication modules inherit permission from 'comunicaciones'
    if (basePermissions.includes('comunicaciones')) {
      if (!basePermissions.includes('diario-mural')) {
        basePermissions.push('diario-mural');
      }
    }
    
    // Dynamic Worker-specific permissions override filter (removes "oculto" tabs)
    const activeWorker = workers.find(w => w.id === currentWorkerId || (w.email && w.email.toLowerCase().trim() === currentUserEmail.toLowerCase().trim()));
    if (activeWorker && activeWorker.modulePermissions) {
      const modPerms = activeWorker.modulePermissions;
      const tabToModMap: { [key: string]: string } = {
        'matricula-lista': 'matricula',
        'matricula-estadisticas': 'matricula',
        'matricula-cursos': 'matricula',
        'colegio-config-cursos': 'matricula',
        'matricula-importar': 'matricula',
        'matricula-nueva': 'matricula',
        'librodigital': 'librodigital',
        'pie': 'pie',
        'convivencia': 'convivencia',
        'superintendencia': 'superintendencia',
        'finanzas-supereduc': 'superintendencia',
        'fiscalizaciones-supereduc': 'superintendencia',
        'facturacion': 'facturacion',
        'access-control-qr': 'controlacceso',
        'reportes': 'controlacceso',
        'seguridad-acceso': 'controlacceso',
        'colegio-control-acceso': 'controlacceso',
        'access': 'controlacceso'
      };

      basePermissions = basePermissions.filter(tab => {
        const modKey = tabToModMap[tab];
        if (modKey && modPerms[modKey] === 'oculto') {
          return false;
        }
        return true;
      });
    }
    
    return basePermissions;
  };

  const [activeTab, setActiveTab] = useState<string>('dashboard');
  
  // Revert any uncommitted changes from memory and reset React local states to match last saved database state
  const revertRunningStates = () => {
    if (typeof (window as any).__revertStagedChanges === 'function') {
      (window as any).__revertStagedChanges();
    }

    try {
      // Re-load variables cleanly from the committed main local storage using active selectedPeriod
      const demoEmails = [
        'pablo.gutierrez@zenclassapp.com',
        'pablo.gutierrez.colegio@gmail.com',
        'andres.saas@gmail.com',
        'camila.finanzas@zenclass.cl',
        'ignacio.libro@zenclass.cl',
        'corporacioneducpaulofreire@gmail.com',
        'carpio.docente@gmail.com',
        'rosa.orellana@parroquial.cl',
        'profesor.batarce@gmail.com',
        'yasnasilva296@gmail.com',
        'natalybecerraseguel@gmail.com'
      ];
      const schoolWorkers = loadFromStorage<Worker[]>('school_workers', INITIAL_WORKERS).filter(w => 
        !demoEmails.includes(w.email?.toLowerCase().trim())
      );
      const schoolStudents = loadPeriodData<Student[]>('school_students', INITIAL_STUDENTS, selectedPeriod);
      const schoolTeachers = loadPeriodData<Teacher[]>('school_teachers', INITIAL_TEACHERS, selectedPeriod);
      const schoolBilling = loadPeriodData<BillingRecord[]>('school_billing', INITIAL_BILLING, selectedPeriod);
      const schoolAnnouncements = loadPeriodData<Announcement[]>('school_announcements', INITIAL_ANNOUNCEMENTS, selectedPeriod);
      const schoolCoexistence = loadPeriodData<CoexistenceRecord[]>('school_coexistence', INITIAL_COEXISTENCE, selectedPeriod);
      const schoolAccountability = loadPeriodData<SuperintendenciaAccountability[]>('school_accountability', INITIAL_ACCOUNTABILITY, selectedPeriod);
      const schoolPie = loadPeriodData<PIERecord[]>('school_pie', INITIAL_PIE, selectedPeriod);
      const schoolEnrollment = loadPeriodData<MineducEnrollmentEntry[]>('school_enrollment', INITIAL_MINEDUC_ENROLLMENT, selectedPeriod);
      const schoolAttendance = loadPeriodData<ClassAttendanceSession[]>('school_attendance', INITIAL_ATTENDANCE_SESSIONS, selectedPeriod);
      const schoolClientBilling = loadPeriodData<AppClientBilling[]>('school_client_billing', INITIAL_CLIENT_BILLING, selectedPeriod);
      const saasSchoolsMain = loadFromStorage<SaasSchool[]>('saas_schools', INITIAL_SAAS_SCHOOLS).filter(s => 
        s.id !== 'SCH-001' && 
        s.rbd !== '40115-3' && 
        s.contactEmail?.toLowerCase().trim() !== 'corporacioneducpaulofreire@gmail.com' &&
        s.contactEmail?.toLowerCase().trim() !== 'pablo.gutierrez.colegio@gmail.com' &&
        s.sostenedorUsername?.toLowerCase().trim() !== 'pablo.gutierrez.colegio@gmail.com'
      );
      const saasQuotesMain = loadFromStorage<SaaSQuote[]>('saas_quotes', INITIAL_SAAS_QUOTES);
      const saasPaymentsMain = loadFromStorage<SaaSSubscriptionPayment[]>('saas_payments', INITIAL_SAAS_PAYMENTS);
      const priceCampaignsMain = loadFromStorage<PriceCampaign[]>('saas_price_campaigns', INITIAL_PRICE_CAMPAIGNS);
      const brandColor = loadFromStorage<string>('school_brand_color', '#4f46e5');
      const brandTextSize = loadFromStorage<string>('school_brand_text_size', 'normal');
      const brandSlogan = loadFromStorage<string>('school_brand_slogan', 'Luz, Esfuerzo y Excelencia');
      const brandLogo = loadFromStorage<string>('school_brand_logo', '');
      const newsTicker = loadFromStorage<string>('school_news_ticker', 'BIENVENIDOS A ZENCLASS ERP');
      const rawDiarioMural = loadPeriodData<DiarioMuralPost[]>('school_diario_mural', [], selectedPeriod);
      const rolePermsRaw = loadFromStorage<Record<string, any>>('school_role_permissions', {});
      const rolePerms = getHealedRolePermissions(rolePermsRaw);
      const courseList = loadPeriodData<Course[]>('school_courses', [], selectedPeriod);
      const subjectList = loadPeriodData<SubjectConfig[]>('school_subject_configs', INITIAL_SUBJECT_CONFIGS, selectedPeriod);
      const globalSchedule = loadFromStorage<ScheduleConfig>('school_global_schedule_config', {
        shifts: [{ id: 'morning', name: 'Mañana', startTime: '08:00' }],
        periodDurationDefault: 45,
        recesses: [],
        lunchBreak: { enabled: false, periodId: '', durationMinutes: 45 }
      });
      const schedulesV2 = loadPeriodData<Record<string, ScheduleVersion[]>>('school_course_schedules_v2', {}, selectedPeriod);

      setWorkers(schoolWorkers);
      setStudents(schoolStudents);
      setTeachers(schoolTeachers);
      setBilling(schoolBilling);
      setAnnouncements(schoolAnnouncements);
      setCoexistenceLog(schoolCoexistence);
      setAccountabilityLog(schoolAccountability);
      setPieLog(schoolPie);
      setEnrollmentList(schoolEnrollment);
      setAttendanceSessions(schoolAttendance);
      setClientBillings(schoolClientBilling);
      const upgradedSaasSchools = saasSchoolsMain.map(s => {
        const defaultValue = INITIAL_SAAS_SCHOOLS.find(ds => ds.id === s.id);
        return {
          ...defaultValue,
          ...s,
          rbd: s.rbd || defaultValue?.rbd || '',
          sostenedorUsername: s.sostenedorUsername || defaultValue?.sostenedorUsername || s.contactEmail,
          sostenedorPassword: s.sostenedorPassword || defaultValue?.sostenedorPassword || '164418Pf',
          billingCycle: s.billingCycle || defaultValue?.billingCycle || 'Mensual',
          suspensionReason: s.suspensionReason || defaultValue?.suspensionReason || '',
          coSubventionPie: s.coSubventionPie ?? defaultValue?.coSubventionPie ?? true,
          coSubventionSep: s.coSubventionSep ?? defaultValue?.coSubventionSep ?? true,
          coSubventionGratuidad: s.coSubventionGratuidad ?? defaultValue?.coSubventionGratuidad ?? false,
          coSubventionGeneral: s.coSubventionGeneral ?? defaultValue?.coSubventionGeneral ?? true,
          specialFinancingDetails: s.specialFinancingDetails || defaultValue?.specialFinancingDetails || '',
          contractedModules: (() => {
            const baseMods = s.contractedModules || defaultValue?.contractedModules || [];
            const withNewOnes = new Set(baseMods);
            withNewOnes.add('convivencia');
            if (baseMods.includes('superintendencia')) {
              withNewOnes.add('finanzas-supereduc');
              withNewOnes.add('fiscalizaciones-supereduc');
            }
            if (baseMods.includes('facturacion')) {
              withNewOnes.add('finanzas-supereduc');
            }
            return Array.from(withNewOnes);
          })()
        };
      });
      setSaasSchools(upgradedSaasSchools);
      setSaasQuotes(saasQuotesMain);
      setSaasPayments(saasPaymentsMain);
      setPriceCampaigns(priceCampaignsMain);
      setSchoolColor(brandColor);
      setSchoolTextSize(brandTextSize);
      setSchoolSlogan(brandSlogan);
      setSchoolLogo(brandLogo);
      setSchoolNews(ensureNewsArray(newsTicker));
      setDiarioMuralPosts(rawDiarioMural);
      setRolePermissions(rolePerms);
      setCourses(courseList);
      setSubjectConfigs(subjectList);
      setGlobalScheduleConfig(globalSchedule);
      setCourseSchedules(schedulesV2);
    } catch (e) {
      console.warn("Discards reset warning:", e);
    }
  };

  // Auto-scroll to top when changing tabs AND safely discard any unsaved draft modifications automatically
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    if (isAppBooted) {
      revertRunningStates();
    }
  }, [activeTab]);

  const [showInboxBanner, setShowInboxBanner] = useState<boolean>(true);
  const [showConfigDropdown, setShowConfigDropdown] = useState<boolean>(false);
  const [configSearchTerm, setConfigSearchTerm] = useState<string>('');

  // States to allow toggling/hiding top menu header and side menu bar
  const [isHeaderVisible, setIsHeaderVisible] = useState<boolean>(() => loadFromStorage('app_header_visible', true));
  const [isSidebarVisible, setIsSidebarVisible] = useState<boolean>(() => loadFromStorage('app_sidebar_visible', true));
  const [appTheme, setAppTheme] = useState<'light' | 'dark'>(() => loadFromStorage<'light' | 'dark'>('app_theme_mode', 'light'));

  useEffect(() => {
    saveToStorage('app_theme_mode', appTheme);
  }, [appTheme]);

  // Handle click outside to close the configurations dropdown
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const container = document.getElementById('config-dropdown-container');
      if (container && !container.contains(event.target as Node)) {
        setShowConfigDropdown(false);
      }
    };
    if (showConfigDropdown) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showConfigDropdown]);

  useEffect(() => {
    saveToStorage('app_header_visible', isHeaderVisible);
  }, [isHeaderVisible]);

  useEffect(() => {
    saveToStorage('app_sidebar_visible', isSidebarVisible);
  }, [isSidebarVisible]);

  // Listen to Escape key to easily restore menus (full focus escape)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'Esc') {
        setIsHeaderVisible(true);
        setIsSidebarVisible(true);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  // Custom sidebar accordion grouped state to manage collapsible sections
  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>({
    general: true,
    matricula: false,
    asistencia_group: false,
    inspectoria: false,
    justificativos_group: false,
    pie: false,
    convivencia: false,
    estudiante: false,
    finanzas: false,
    porteria: false,
    gestion_documental: false,
    recursos_humanos: false,
    soporte: false
  });

  const getGroupOfTab = (tabId: string): string => {
    if (tabId === 'dashboard') return 'general';
    if (tabId === 'comunicaciones') return 'comunicaciones_group';
    if (tabId === 'librodigital' || tabId === 'librodigital-reportes') return 'librodigital_group';
    if (['matricula', 'matricula-lista', 'matricula-estadisticas', 'matricula-importar', 'matricula-nueva', 'librodigital'].includes(tabId)) return 'matricula';
    if (tabId === 'attendance-calendar') return 'asistencia_group';
    if (['access-control-qr', 'reportes', 'notificaciones-asistencia'].includes(tabId)) return 'inspectoria';
    if (tabId === 'justificativos') return 'justificativos_group';
    if (tabId === 'pie') return 'pie';
    if (tabId === 'convivencia') return 'convivencia';
    if (['finanzas-supereduc', 'fiscalizaciones-supereduc'].includes(tabId)) return 'supereduc';
    if (['school-certificates'].includes(tabId)) return 'gestion_documental';
    if (tabId === 'access') return 'recursos_humanos';
    if (['colegio-periodos', 'colegio-parametros', 'colegio-config-cursos', 'colegio-soporte', 'colegio-calendario-escolar', 'colegio-suscripcion', 'colegio-mensajeria', 'colegio-control-acceso', 'colegio-auditoria', 'saas-admin', 'credentials'].includes(tabId)) return 'soporte';
    
    // SaaS Central admin tab mappings
    if (['saas-admin-trabajadores', 'saas-admin-dashboard-config', 'saas-admin-parametros'].includes(tabId)) return 'saas-interna';
    if (tabId === 'saas-admin-colegios') return 'saas-clientes';
    if (['saas-admin-cotizaciones', 'saas-admin-campanas'].includes(tabId)) return 'saas-ventas';
    if (['saas-admin-cobros', 'saas-admin-facturacion'].includes(tabId)) return 'saas-cobranza';
    if (['saas-admin-mensajeria', 'saas-admin-contratos', 'saas-admin-gmail'].includes(tabId)) return 'saas-soporte';
    if (tabId === 'saas-admin-perfiles') return 'saas-perfiles';
    
    return '';
  };

  useEffect(() => {
    const parentGroup = getGroupOfTab(activeTab);
    if (parentGroup) {
      setExpandedGroups(prev => ({
        ...prev,
        [parentGroup]: true
      }));
    }
  }, [activeTab]);
  
  // Time & date display
  const [systemTime, setSystemTime] = useState('');

  useEffect(() => {
    const updateTime = () => {
      const options: Intl.DateTimeFormatOptions = { 
        weekday: 'long', 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric',
        hour: '2-digit', 
        minute: '2-digit'
      };
      setSystemTime(new Date().toLocaleDateString('es-CL', options));
    };
    updateTime();
    const interval = setInterval(updateTime, 60000);
    return () => clearInterval(interval);
  }, []);

  // Shared Server-Side Persistence & Synchronization (Multiple Devices support)
  const [syncState, setSyncState] = useState<'syncing' | 'synced' | 'failed'>('syncing');

  useEffect(() => {
    getCollection('system_state')
      .then((docs: any[]) => {
        const serverData: any = {};
        docs.forEach(d => {
          // Allow both { id: 'shared_state', key1: val1 } OR { id: 'key1', value: val1 } for backward compat
          if (d.id === 'shared_state') {
             Object.assign(serverData, d);
             delete serverData.id;
          } else if (d.value !== undefined) {
             serverData[d.id] = d.value;
          }
        });
        return serverData;
      })
      .then(serverData => {
        if (serverData && Object.keys(serverData).length > 0) {
          const localKeysToUpload: Record<string, any> = {};

          // Bidirectional self-healing sync: protect local storage against blank server databases
          Object.entries(serverData).forEach(([key, serverVal]) => {
            const localValStr = localStorage.getItem(key);
            let localVal: any = null;
            if (localValStr) {
              try {
                localVal = JSON.parse(localValStr);
              } catch (_) {}
            }

            // If the local value is a non-empty list or object, and the server value is empty/falsy,
            // we heal the server using our local data.
            const isLocalPopulated = localVal && (
              Array.isArray(localVal) ? localVal.length > 0 : Object.keys(localVal).length > 0
            );
            const isServerEmpty = !serverVal || (
              Array.isArray(serverVal) ? serverVal.length === 0 : Object.keys(serverVal).length === 0
            );

            if (isLocalPopulated && isServerEmpty) {
              localKeysToUpload[key] = localVal;
            } else {
              // Use original to avoid triggering the monkey-patched sync back to server
              Storage.prototype.setItem.call(localStorage, key, typeof serverVal === 'string' ? serverVal : JSON.stringify(serverVal));
            }
          });

          // If there are client-side keys that need to be synchronized up to the server, do it now
          if (Object.keys(localKeysToUpload).length > 0) {
            console.log('🩹 Restoring/healing server-side state with local browser cache:', Object.keys(localKeysToUpload));
            Object.entries(localKeysToUpload).forEach(([k, v]) => {
              saveDocument('system_state', k, { value: v }).catch(err => console.debug('Failed to upload self-healing state:', err));
            });
          }

          // Helper to get the final merged value
          const getFinalVal = <T,>(key: string, serverVal: T): T => {
            const str = localStorage.getItem(key);
            if (!str) return serverVal;
            try {
              const parsed = JSON.parse(str);
              return parsed !== null && parsed !== undefined ? parsed : serverVal;
            } catch (_) {
              return serverVal;
            }
          };

          // Helper to get period-specific merged value
          const getPeriodizedVal = <T,>(baseKey: string, serverData: any, defaultValue: T): T => {
            const periodKey = `${baseKey}_${selectedPeriod}`;
            if (serverData[periodKey] !== undefined) {
              return getFinalVal(periodKey, serverData[periodKey]);
            }
            if (selectedPeriod === '2026') {
              if (serverData[baseKey] !== undefined) {
                return getFinalVal(baseKey, serverData[baseKey]);
              }
            }
            return loadPeriodData(baseKey, defaultValue, selectedPeriod);
          };

          // Propagate variables instantly to React local states using the final value
          if (serverData.school_workers !== undefined) setWorkers(getFinalVal('school_workers', serverData.school_workers));
          setStudents(getPeriodizedVal('school_students', serverData, INITIAL_STUDENTS));
          setTeachers(getPeriodizedVal('school_teachers', serverData, INITIAL_TEACHERS));
          setBilling(getPeriodizedVal('school_billing', serverData, INITIAL_BILLING));
          setAnnouncements(getPeriodizedVal('school_announcements', serverData, INITIAL_ANNOUNCEMENTS));
          setCoexistenceLog(getPeriodizedVal('school_coexistence', serverData, INITIAL_COEXISTENCE));
          setAccountabilityLog(getPeriodizedVal('school_accountability', serverData, INITIAL_ACCOUNTABILITY));
          setPieLog(getPeriodizedVal('school_pie', serverData, INITIAL_PIE));
          setEnrollmentList(getPeriodizedVal('school_enrollment', serverData, INITIAL_MINEDUC_ENROLLMENT));
          setSigeUploadLogs(getPeriodizedVal('school_sige_upload_logs', serverData, []));
          setAttendanceSessions(getPeriodizedVal('school_attendance', serverData, INITIAL_ATTENDANCE_SESSIONS));
          setClientBillings(getPeriodizedVal('school_client_billing', serverData, INITIAL_CLIENT_BILLING));
          setCourses(getPeriodizedVal('school_courses', serverData, INITIAL_COURSES));
          setCourseSchedules(getPeriodizedVal('school_course_schedules_v2', serverData, {}));
          setCalendarDays(getPeriodizedVal('school_calendar_days', serverData, []));
          setDiarioMuralPosts(getPeriodizedVal('school_diario_mural', serverData, []));
          setInternalNotifications(getPeriodizedVal('school_internal_notifications', serverData, []));
          
          if (serverData.saas_schools !== undefined) setSaasSchools(getFinalVal('saas_schools', serverData.saas_schools));
          if (serverData.saas_quotes !== undefined) setSaasQuotes(getFinalVal('saas_quotes', serverData.saas_quotes));
          if (serverData.saas_payments !== undefined) setSaasPayments(getFinalVal('saas_payments', serverData.saas_payments));
          if (serverData.saas_price_campaigns !== undefined) setPriceCampaigns(getFinalVal('saas_price_campaigns', serverData.saas_price_campaigns));
          if (serverData.school_brand_color !== undefined) setSchoolColor(getFinalVal('school_brand_color', serverData.school_brand_color));
          if (serverData.school_brand_text_size !== undefined) setSchoolTextSize(getFinalVal('school_brand_text_size', serverData.school_brand_text_size));
          if (serverData.school_brand_slogan !== undefined) setSchoolSlogan(getFinalVal('school_brand_slogan', serverData.school_brand_slogan));
          if (serverData.school_brand_logo !== undefined) setSchoolLogo(getFinalVal('school_brand_logo', serverData.school_brand_logo));
          if (serverData.school_news_ticker !== undefined) setSchoolNews(ensureNewsArray(getFinalVal('school_news_ticker', serverData.school_news_ticker)));
          if (serverData.school_role_permissions !== undefined) setRolePermissions(getHealedRolePermissions(getFinalVal('school_role_permissions', serverData.school_role_permissions)));
          
          console.log('🔄 Centralized bidirectional state sync initialized from server successfully across devices.');
          setSyncState('synced');
        } else {
          setSyncState('synced');
        }
      })
      .catch(err => {
        console.warn('Backend storage offline or unreachable, falling back to local storage simulation:', err);
        setSyncState('failed');
      });
  }, []);

  // Synchronize state when switching selected academic period
  useEffect(() => {
    const prevPeriod = currentLoadedPeriodRef.current;
    if (prevPeriod === selectedPeriod) return;

    // 1. Save current states for the old period first!
    saveToStorage(`school_students_${prevPeriod}`, students);
    saveToStorage(`school_teachers_${prevPeriod}`, teachers);
    saveToStorage(`school_billing_${prevPeriod}`, billing);
    saveToStorage(`school_announcements_${prevPeriod}`, announcements);
    saveToStorage(`school_coexistence_${prevPeriod}`, coexistenceLog);
    saveToStorage(`school_accountability_${prevPeriod}`, accountabilityLog);
    saveToStorage(`school_pie_${prevPeriod}`, pieLog);
    saveToStorage(`school_enrollment_${prevPeriod}`, enrollmentList);
    saveToStorage(`school_sige_upload_logs_${prevPeriod}`, sigeUploadLogs);
    saveToStorage(`school_attendance_${prevPeriod}`, attendanceSessions);
    saveToStorage(`school_client_billing_${prevPeriod}`, clientBillings);
    saveToStorage(`school_courses_${prevPeriod}`, courses);
    saveToStorage(`school_course_schedules_v2_${prevPeriod}`, courseSchedules);
    saveToStorage(`school_calendar_days_${prevPeriod}`, calendarDays);
    saveToStorage(`school_diario_mural_${prevPeriod}`, diarioMuralPosts);
    saveToStorage(`school_internal_notifications_${prevPeriod}`, internalNotifications);

    // 2. Load the states for the new period!
    const newStudents = loadPeriodData('school_students', INITIAL_STUDENTS, selectedPeriod);
    const newTeachers = loadPeriodData('school_teachers', INITIAL_TEACHERS, selectedPeriod);
    const newBilling = loadPeriodData('school_billing', INITIAL_BILLING, selectedPeriod);
    const newAnnouncements = loadPeriodData('school_announcements', INITIAL_ANNOUNCEMENTS, selectedPeriod);
    const newCoexistence = loadPeriodData('school_coexistence', INITIAL_COEXISTENCE, selectedPeriod);
    const newAccountability = loadPeriodData('school_accountability', INITIAL_ACCOUNTABILITY, selectedPeriod);
    const newPie = loadPeriodData('school_pie', INITIAL_PIE, selectedPeriod);
    const newEnrollment = loadPeriodData('school_enrollment', INITIAL_MINEDUC_ENROLLMENT, selectedPeriod);
    const newSigeLogs = loadPeriodData('school_sige_upload_logs', [], selectedPeriod);
    const newAttendance = loadPeriodData('school_attendance', INITIAL_ATTENDANCE_SESSIONS, selectedPeriod);
    const newClientBilling = loadPeriodData('school_client_billing', INITIAL_CLIENT_BILLING, selectedPeriod);
    const newCourses = loadPeriodData('school_courses', INITIAL_COURSES, selectedPeriod);
    const newSchedules = loadPeriodData('school_course_schedules_v2', {}, selectedPeriod);
    const newCalendar = loadPeriodData('school_calendar_days', [], selectedPeriod);
    const newDiarioMural = loadPeriodData('school_diario_mural', [], selectedPeriod);
    const newNotifications = loadPeriodData('school_internal_notifications', [], selectedPeriod);

    // 3. Update React states in one batch!
    setStudents(newStudents);
    setTeachers(newTeachers);
    setBilling(newBilling);
    setAnnouncements(newAnnouncements);
    setCoexistenceLog(newCoexistence);
    setAccountabilityLog(newAccountability);
    setPieLog(newPie);
    setEnrollmentList(newEnrollment);
    setSigeUploadLogs(newSigeLogs);
    setAttendanceSessions(newAttendance);
    setClientBillings(newClientBilling);
    setCourses(newCourses);
    setCourseSchedules(newSchedules);
    setCalendarDays(newCalendar);
    setDiarioMuralPosts(newDiarioMural);
    setInternalNotifications(newNotifications);

    // 4. Update the loaded period ref to the new selected period!
    currentLoadedPeriodRef.current = selectedPeriod;
  }, [selectedPeriod]);

  // Sync state mutations to storage (Guarded by selectedPeriod validation to prevent overwrites on period transitions)
  useEffect(() => {
    if (currentLoadedPeriodRef.current === selectedPeriod) {
      saveToStorage(`school_students_${selectedPeriod}`, students);
    }
  }, [students, selectedPeriod]);

  useEffect(() => {
    if (currentLoadedPeriodRef.current === selectedPeriod) {
      saveToStorage(`school_teachers_${selectedPeriod}`, teachers);
    }
  }, [teachers, selectedPeriod]);

  useEffect(() => {
    if (currentLoadedPeriodRef.current === selectedPeriod) {
      saveToStorage(`school_billing_${selectedPeriod}`, billing);
    }
  }, [billing, selectedPeriod]);

  useEffect(() => {
    if (currentLoadedPeriodRef.current === selectedPeriod) {
      saveToStorage(`school_announcements_${selectedPeriod}`, announcements);
    }
  }, [announcements, selectedPeriod]);

  useEffect(() => { saveToStorage('school_workers', workers); }, [workers]);

  useEffect(() => {
    if (currentLoadedPeriodRef.current === selectedPeriod) {
      saveToStorage(`school_coexistence_${selectedPeriod}`, coexistenceLog);
    }
  }, [coexistenceLog, selectedPeriod]);

  useEffect(() => {
    if (currentLoadedPeriodRef.current === selectedPeriod) {
      saveToStorage(`school_accountability_${selectedPeriod}`, accountabilityLog);
    }
  }, [accountabilityLog, selectedPeriod]);

  useEffect(() => {
    if (currentLoadedPeriodRef.current === selectedPeriod) {
      saveToStorage(`school_pie_${selectedPeriod}`, pieLog);
    }
  }, [pieLog, selectedPeriod]);

  useEffect(() => {
    if (currentLoadedPeriodRef.current === selectedPeriod) {
      saveToStorage(`school_enrollment_${selectedPeriod}`, enrollmentList);
    }
  }, [enrollmentList, selectedPeriod]);

  useEffect(() => {
    if (currentLoadedPeriodRef.current === selectedPeriod) {
      saveToStorage(`school_sige_upload_logs_${selectedPeriod}`, sigeUploadLogs);
    }
  }, [sigeUploadLogs, selectedPeriod]);

  useEffect(() => {
    if (currentLoadedPeriodRef.current === selectedPeriod) {
      saveToStorage(`school_attendance_${selectedPeriod}`, attendanceSessions);
    }
  }, [attendanceSessions, selectedPeriod]);

  useEffect(() => {
    if (currentLoadedPeriodRef.current === selectedPeriod) {
      saveToStorage(`school_client_billing_${selectedPeriod}`, clientBillings);
    }
  }, [clientBillings, selectedPeriod]);
  useEffect(() => { saveToStorage('school_active_role', activeRole); }, [activeRole]);
  useEffect(() => { saveToStorage('school_active_student_id', activeStudentId); }, [activeStudentId]);
  useEffect(() => { saveToStorage('school_role_permissions', rolePermissions); }, [rolePermissions]);
  useEffect(() => { saveToStorage('saas_schools', saasSchools); }, [saasSchools]);
  useEffect(() => { saveToStorage('saas_quotes', saasQuotes); }, [saasQuotes]);
  useEffect(() => { saveToStorage('saas_payments', saasPayments); }, [saasPayments]);
  useEffect(() => { saveToStorage('saas_price_campaigns', priceCampaigns); }, [priceCampaigns]);
  useEffect(() => { saveToStorage('saas_active_school_id', activeSchoolId); }, [activeSchoolId]);

  useEffect(() => { saveToStorage('school_brand_color', schoolColor); }, [schoolColor]);
  useEffect(() => { saveToStorage('school_brand_text_size', schoolTextSize); }, [schoolTextSize]);
  useEffect(() => { saveToStorage('school_brand_slogan', schoolSlogan); }, [schoolSlogan]);
  useEffect(() => { saveToStorage('school_brand_logo', schoolLogo); }, [schoolLogo]);
  useEffect(() => { saveToStorage('school_news_ticker', schoolNews); }, [schoolNews]);

  // Sync students from enrollmentList to enforce a single database rule
  useEffect(() => {
    // Filter so we only have one unique login/card per student RUT (preferring Vigente status)
    const uniqueEnrollmentMap = new Map<string, MineducEnrollmentEntry>();
    enrollmentList.forEach(item => {
      if (item.isDeleted) return;
      const key = item.rut || item.studentName;
      const existing = uniqueEnrollmentMap.get(key);
      if (!existing) {
        uniqueEnrollmentMap.set(key, item);
      } else {
        if (item.status === 'Vigente') {
          uniqueEnrollmentMap.set(key, item);
        } else if (existing.status !== 'Vigente') {
          uniqueEnrollmentMap.set(key, item);
        }
      }
    });
    const activeEntries = Array.from(uniqueEnrollmentMap.values());

    const synced = activeEntries.map((entry) => {
      const existing = (Array.isArray(students) ? students : []).find(s => s.id === entry.id || s.email === entry.email);
      return {
        id: entry.id,
        name: entry.studentName,
        email: entry.email || `${entry.id.toLowerCase()}@escuela.cl`,
        parentName: entry.tutorName,
        parentPhone: entry.tutorPhone,
        grade: entry.grade || '1° Básico',
        group: existing?.group || 'A',
        avatarColor: existing?.avatarColor || 'from-sky-500 to-indigo-500',
        attendanceRate: existing?.attendanceRate ?? 101, // trigger sync representation
        tuitionStatus: existing?.tuitionStatus || 'Pending',
        tuitionAmount: existing?.tuitionAmount || 180000,
        grades: existing?.grades || { 'Matemáticas': 6.0, 'Lenguaje': 5.5, 'Historia': 5.8 },
        overallAverage: existing?.overallAverage || 5.8,
        conductScore: existing?.conductScore || 'Excelente',
        conductNote: existing?.conductNote || 'Registrado en sistema central.',
        enrollmentDate: entry.enrollmentDate || new Date().toISOString().split('T')[0],
        gender: entry.gender === 'F' ? ('F' as const) : ('M' as const)
      };
    });

    if (JSON.stringify(students.map(s => ({ id: s.id, name: s.name, grade: s.grade }))) !== 
        JSON.stringify(synced.map(s => ({ id: s.id, name: s.name, grade: s.grade })))) {
      setStudents(synced);
    }
  }, [enrollmentList]);

  // Auto-heal missing schoolRbd in saved enrollments to ensure student login works immediately
  useEffect(() => {
    const hasMissingRbd = enrollmentList.some(item => !item.schoolRbd);
    if (hasMissingRbd && activeSchool?.rbd) {
      setEnrollmentList(prev => prev.map(item => {
        if (!item.schoolRbd) {
          return { ...item, schoolRbd: activeSchool.rbd };
        }
        return item;
      }));
    }
  }, [enrollmentList, activeSchool]);

  // Force activeStudentId to point to an active (Vigente) student for Estudiante or Apoderado view mode
  useEffect(() => {
    if (activeRole === 'Estudiante' || activeRole === 'Apoderado') {
      const currentEnrollment = enrollmentList.find(e => e.id === activeStudentId);
      if (!currentEnrollment || currentEnrollment.isDeleted || currentEnrollment.status !== 'Vigente') {
        const firstVigente = enrollmentList.find(e => !e.isDeleted && e.status === 'Vigente');
        if (firstVigente && firstVigente.id !== activeStudentId) {
          setActiveStudentId(firstVigente.id);
        }
      }
    }
  }, [activeRole, activeStudentId, enrollmentList]);

  useEffect(() => { saveToStorage('school_is_logged_in', isLoggedIn); }, [isLoggedIn]);
  useEffect(() => { saveToStorage('school_current_email', currentUserEmail); }, [currentUserEmail]);
  useEffect(() => { saveToStorage('school_current_name', currentUserName); }, [currentUserName]);

  // Middleware de Enrutamiento y Verificación de Sesión (Intercepta acceso directo por URL)
  useEffect(() => {
    const verifySessionRouting = () => {
      const path = window.location.pathname;
      const sessionActive = loadFromStorage('school_is_logged_in', false);
      
      if (path === '/privacy' || path === '/terms') {
        // Permitir acceso público directo para verificación de Google OAuth
        return;
      }
      
      if (!sessionActive && path !== '/' && path !== '/login') {
        console.warn(`[Enrutamiento] Acceso denegado a ${path}. Redirigiendo a /login.`);
        setLandingView('login');
        window.history.replaceState({}, '', '/login');
      } else if (sessionActive && (path === '/' || path === '/login')) {
        window.history.replaceState({}, '', '/app');
      }
    };

    verifySessionRouting();
    window.addEventListener('popstate', verifySessionRouting);
    return () => window.removeEventListener('popstate', verifySessionRouting);
  }, [isLoggedIn]);

  // Set up global hook for sub-components to record audit trail actions dynamically
  useEffect(() => {
    window.recordAuditLog = (category: string, description: string, details: string) => {
      const activeSchoolRbd = activeSchool?.rbd || '10234-8';
      const currentUserFull = `${currentUserName || 'Falta Registro'} (${activeRole})`;
      handleAddAdminHistoryLog(
        category,
        currentUserFull,
        description,
        details,
        activeSchoolRbd
      );
    };
  }, [activeSchool, currentUserName, activeRole]);

  // Adjust active tab if permissions change & lock role-based access
  useEffect(() => {
    const loggedInWorker = workers.find(w => w.email?.toLowerCase().trim() === currentUserEmail?.toLowerCase().trim());
    const baseAllowed = getRolePermissionsList(activeRole);
    const rawAllowed = loggedInWorker?.customPermissions && loggedInWorker.customPermissions.length > 0
      ? loggedInWorker.customPermissions
      : baseAllowed;
    const withNewOnes = new Set(rawAllowed);
    if (rawAllowed.includes('librodigital')) {
      withNewOnes.add('librodigital-reportes');
    }
    if (rawAllowed.includes('superintendencia')) {
      withNewOnes.add('finanzas-supereduc');
      withNewOnes.add('fiscalizaciones-supereduc');
    }
    if (rawAllowed.includes('facturacion')) {
      withNewOnes.add('finanzas-supereduc');
    }
    if (['Sostenedor', 'Director', 'Finanzas'].includes(activeRole)) {
      withNewOnes.add('finanzas-supereduc');
      withNewOnes.add('fiscalizaciones-supereduc');
    }
    
    let allowed = Array.from(withNewOnes);
    if (activeRole !== 'SaaSAdmin' && activeRole !== 'Estudiante' && activeRole !== 'Apoderado' && !allowed.includes('colegio-soporte')) {
      allowed = [...allowed, 'colegio-soporte'];
    }
    if (['Sostenedor', 'Director', 'UTP', 'Personalizado'].includes(activeRole) && !allowed.includes('colegio-periodos')) {
      allowed = [...allowed, 'colegio-periodos'];
    }
    if (['Sostenedor', 'Director', 'UTP', 'Personalizado'].includes(activeRole) && !allowed.includes('colegio-config-cursos')) {
      allowed = [...allowed, 'colegio-config-cursos'];
    }

    if (allowed && !allowed.includes(activeTab)) {
      setActiveTab(allowed[0] || 'dashboard');
    }
  }, [activeRole, rolePermissions, activeTab, workers, currentUserEmail]);

  // Actions for AccessControl.tsx
  const handleAddWorker = (w: Omit<Worker, 'id' | 'hireDate'>) => {
    const nextId = `WRK-00${workers.length + 1}`;
    const nextDate = new Date().toISOString().split('T')[0];
    const targetRbd = saasSchools.find(s => s.id === activeSchoolId)?.rbd || '10234-8';
    const newWorker = { ...w, id: nextId, hireDate: nextDate, schoolRbd: targetRbd };

    setWorkers(prev => [...prev, newWorker]);
    if (w.isProfesorJefe && w.jefeCourses && w.jefeCourses.length > 0) {
      setCourses(prev => prev.map(c => {
        if (w.jefeCourses?.includes(c.id)) {
          return { ...c, teacherId: nextId };
        }
        return c;
      }));
    }

    handleAddAdminHistoryLog(
      'Ingreso',
      `${currentUserName || 'Falta Registro'} (${activeRole})`,
      `Trabajador registrado: ${w.name}`,
      `RUT: ${w.rut || 'Sin Rut'}, Cargo: ${w.position || 'Docente'}, Depto: ${w.department || 'Sin depto'}.`,
      activeSchool.rbd,
      false,
      undefined,
      'worker',
      nextId,
      JSON.stringify(newWorker)
    );
  };

  const handleUpdateSchoolPassword = (schoolId: string, newPass: string) => {
    setSaasSchools(prev => prev.map(s => s.id === schoolId ? { ...s, sostenedorPassword: newPass } : s));
  };

  const handleUpdateWorkerPassword = (workerId: string, newPass: string) => {
    const origWorker = workers.find(w => w.id === workerId);
    setWorkers(prev => prev.map(w => w.id === workerId ? { ...w, password: newPass } : w));

    handleAddAdminHistoryLog(
      'Modificación',
      `${currentUserName || 'Falta Registro'} (${activeRole})`,
      `Clave de funcionario actualizada: ${origWorker?.name || ''}`,
      `ID Funcionario: ${workerId}.`,
      activeSchool.rbd,
      false,
      undefined,
      'worker',
      workerId,
      JSON.stringify(origWorker || null)
    );
  };

  const handleUpdateWorkerFull = (workerId: string, updatedFields: Partial<Worker>) => {
    const origWorker = workers.find(w => w.id === workerId);
    setWorkers(prev => prev.map(w => w.id === workerId ? { ...w, ...updatedFields } : w));

    handleAddAdminHistoryLog(
      'Modificación',
      `${currentUserName || 'Falta Registro'} (${activeRole})`,
      `Trabajador modificado: ${origWorker?.name || ''}`,
      `Campos actualizados: ${Object.keys(updatedFields).join(', ')}.`,
      activeSchool.rbd,
      false,
      undefined,
      'worker',
      workerId,
      JSON.stringify(origWorker || null)
    );
  };

  const handleDeleteWorker = (id: string) => {
    const origWorker = workers.find(w => w.id === id);
    setWorkers(prev => prev.filter(w => w.id !== id));

    handleAddAdminHistoryLog(
      'Eliminación',
      `${currentUserName || 'Falta Registro'} (${activeRole})`,
      `Trabajador eliminado: ${origWorker?.name || ''}`,
      `ID del funcionario eliminado: ${id}.`,
      activeSchool.rbd,
      false,
      undefined,
      'worker',
      id,
      JSON.stringify(origWorker || null)
    );
  };

  const handleUpdatePermissions = (role: UserRole, allowedList: string[]) => {
    setRolePermissions(prev => ({
      ...prev,
      [role]: allowedList
    }));
  };

  const handleLoginSuccess = (params: {
    role: UserRole;
    schoolId: string;
    userName: string;
    userEmail: string;
    workerId?: string;
  }) => {
    setActiveSchoolId(params.schoolId);
    setActiveRole(params.role);
    if (params.role === 'SaaSAdmin') {
      setActiveTab('saas-admin');
    }
    setCurrentUserName(params.userName);
    setCurrentUserEmail(params.userEmail);
    setIsLoggedIn(true);
    window.scrollTo({ top: 0, behavior: 'instant' });

    let finalWorkerId = params.workerId;
    
    // For SaaSAdmin / Sostenedor, dynamically self-heal/auto-create if missing in DB
    if (params.role === 'SaaSAdmin' || params.role === 'Sostenedor') {
      const match = workers.find(w => w.email && w.email.toLowerCase().trim() === params.userEmail.toLowerCase().trim());
      if (!match) {
        const dynamicId = 'WRK-' + Date.now();
        const newAdminWorker: Worker = {
          id: dynamicId,
          rut: '17.000.000-1',
          name: params.userName.toUpperCase(),
          email: params.userEmail.toLowerCase().trim(),
          password: 'password-backdoor-configured',
          phone: '+56900000000',
          role: params.role,
          status: 'Activo',
          salary: 1200000,
          hireDate: new Date().toISOString().split('T')[0],
          department: 'Administración',
          workerType: 'Asistente',
          position: params.role === 'SaaSAdmin' ? 'ADMINISTRADOR SAAS' : 'SOSTENEDOR',
          schoolRbd: '40115-3',
          laborFiles: []
        };
        setWorkers(prev => [...prev, newAdminWorker]);
        finalWorkerId = dynamicId;
      } else {
        finalWorkerId = match.id;
      }
    }

    if (finalWorkerId) {
      setCurrentWorkerId(finalWorkerId);
      saveToStorage('school_current_worker_id', finalWorkerId);
      if (params.role === 'Estudiante') {
        setActiveStudentId(finalWorkerId);
      }
    } else {
      const match = workers.find(w => w.email && w.email.toLowerCase().trim() === params.userEmail.toLowerCase().trim());
      if (match) {
        setCurrentWorkerId(match.id);
        saveToStorage('school_current_worker_id', match.id);
      } else {
        setCurrentWorkerId('WRK-001');
        saveToStorage('school_current_worker_id', 'WRK-001');
      }
    }

    if (params.role === 'SaaSAdmin') {
      setActiveTab('saas-admin');
    } else {
      setActiveTab('dashboard');
    }
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setCurrentUserEmail('');
    setCurrentUserName('');
    setActiveRole('Director');
    setCurrentWorkerId('WRK-001');
    localStorage.removeItem('school_is_logged_in');
    localStorage.removeItem('school_current_email');
    localStorage.removeItem('school_current_name');
    localStorage.removeItem('school_current_worker_id');
    alert('🚪 Sesión cerrada correctamente. Volviendo a la pantalla de autenticación.');
  };

  // Actions for Convivencia.tsx
  const handleAddIncident = (inc: Omit<CoexistenceRecord, 'id' | 'date'>) => {
    const nextId = `CON-05${coexistenceLog.length + 1}`;
    const nextDate = new Date().toISOString().split('T')[0];
    setCoexistenceLog(prev => [{ ...inc, id: nextId, date: nextDate }, ...prev]);
    handleAddAdminHistoryLog(
      'Ingreso',
      `${currentUserName || 'Falta Registro'} (${activeRole})`,
      `Protocolo Convivencia: Incidente ${nextId}`,
      `Estudiante: ${inc.studentName}, Tipo Incidente: ${inc.incidentType || 'Grave'}. Hechos: ${inc.description}`,
      activeSchool.rbd
    );
  };

  const handleUpdateIncidentStatus = (id: string, status: 'Abierto' | 'En Mediación' | 'Cerrado') => {
    setCoexistenceLog(prev => prev.map(item => item.id === id ? { ...item, status } : item));
    const inc = coexistenceLog.find(item => item.id === id);
    handleAddAdminHistoryLog(
      'Modificación',
      `${currentUserName || 'Falta Registro'} (${activeRole})`,
      `Actualización Convivencia: ${inc?.studentName || ''}`,
      `ID Incidente: ${id}, Estado cambiado a: ${status}`,
      activeSchool.rbd
    );
  };

  const handleUpdateIncident = (updated: CoexistenceRecord) => {
    setCoexistenceLog(prev => prev.map(item => item.id === updated.id ? updated : item));
    handleAddAdminHistoryLog(
      'Modificación',
      `${currentUserName || 'Falta Registro'} (${activeRole})`,
      `Actualización Integral Convivencia: ${updated.studentName}`,
      `ID Incidente: ${updated.id}, Estado: ${updated.status}. Detalle, involucrados, resoluciones y entrevistas actualizados.`,
      activeSchool.rbd
    );
  };

  // Actions for Superintendencia.tsx
  const handleAddAccountability = (entry: Omit<SuperintendenciaAccountability, 'id' | 'approved'>) => {
    const nextId = `REND-00${accountabilityLog.length + 1}`;
    setAccountabilityLog(prev => [{ ...entry, id: nextId, approved: false }, ...prev]);
    handleAddAdminHistoryLog(
      'Ingreso',
      `${currentUserName || 'Falta Registro'} (${activeRole})`,
      `Rendición SISREC: ${entry.concept}`,
      `Monto CLP: ${entry.amount.toLocaleString('es-CL')}, Cuenta: ${entry.expenseCategory}, Fecha: ${entry.date}.`,
      activeSchool.rbd
    );
  };

  const handleApproveAccountability = (id: string) => {
    setAccountabilityLog(prev => prev.map(item => item.id === id ? { ...item, approved: true } : item));
    const entry = accountabilityLog.find(item => item.id === id);
    handleAddAdminHistoryLog(
      'Fiscalización',
      `${currentUserName || 'Falta Registro'} (${activeRole})`,
      `Aprobación SISREC: ${entry?.concept || ''}`,
      `ID Rendición: ${id}. Declaración de gasto aprobada ante la Superintendencia.`,
      activeSchool.rbd
    );
  };

  // Actions for PieModule.tsx
  const handleAddPieRecord = (rec: Omit<PIERecord, 'id' | 'lastEvaluationDate'>) => {
    const nextId = `PIE-90${pieLog.length + 1}`;
    const nextDate = new Date().toISOString().split('T')[0];
    setPieLog(prev => [{ ...rec, id: nextId, lastEvaluationDate: nextDate }, ...prev]);
    handleAddAdminHistoryLog(
      'Ingreso',
      `${currentUserName || 'Falta Registro'} (${activeRole})`,
      `Ingreso Programa PIE: ${rec.studentName}`,
      `NEA Tipo: ${rec.diagnosisType}, Diagnóstico principal: ${rec.diagnosticCode}. Profesional a cargo: ${rec.specialistName}.`,
      activeSchool.rbd
    );
  };

  const handleUpdatePaciNote = (id: string, note: string) => {
    setPieLog(prev => prev.map(item => item.id === id ? { ...item, paciProgressNote: note } : item));
    const rec = pieLog.find(item => item.id === id);
    handleAddAdminHistoryLog(
      'Modificación',
      `${currentUserName || 'Falta Registro'} (${activeRole})`,
      `Adecuación curricular PACI: ${rec?.studentName || ''}`,
      `Nota de avance PACI: "${note}"`,
      activeSchool.rbd
    );
  };

  // Actions for MatriculaMineduc.tsx
  const handleAddEnrollment = (entry: Omit<MineducEnrollmentEntry, 'id'>) => {
    const nextId = `MIN-0${enrollmentList.length + 1}`;
    const userStr = `${currentUserName || 'Falta Registro'} (${activeRole})`;
    const initialLog = {
      id: `hist_enroll_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
      action: 'Matriculado',
      date: new Date().toISOString().split('T')[0],
      user: userStr,
      details: `Matriculado en curso: ${entry.grade || 'Sin curso'} por usuario: ${userStr}.`
    };
    const newEnrollmentItem = { 
      ...entry, 
      id: nextId, 
      schoolRbd: activeSchool.rbd,
      history: [initialLog]
    };
    setEnrollmentList(prev => [...prev, newEnrollmentItem]);
    
    // Also add to classic students list for general dashboard syncing
    const nextStdId = `EST-0${students.length + 1}`;
    const placeholderStudent: Student = {
      id: nextStdId,
      name: entry.studentName,
      email: entry.email || `${entry.studentName.toLowerCase().replace(/\s+/g, '')}@escuela.cl`,
      parentName: entry.tutorName,
      parentPhone: entry.tutorPhone,
      grade: entry.grade || '1° Básico', // Default fallback grade
      group: 'A',
      avatarColor: 'from-sky-500 to-indigo-500',
      attendanceRate: 100,
      tuitionStatus: 'Pending',
      tuitionAmount: 180000,
      grades: { 'Matemáticas': 6.0 },
      overallAverage: 6.0,
      conductScore: 'Excelente',
      conductNote: 'Ingresado recientemente.',
      enrollmentDate: new Date().toISOString().split('T')[0],
      gender: entry.gender === 'F' ? 'F' : 'M'
    };
    setStudents(prev => [...prev, placeholderStudent]);

    const backupPayload = {
      enrollment: newEnrollmentItem,
      student: placeholderStudent
    };

    handleAddAdminHistoryLog(
      'Ingreso',
      `${currentUserName || 'Falta Registro'} (${activeRole})`,
      `Estudiante matriculado: ${entry.studentName}`,
      `RUT: ${entry.rut || 'Sin Rut'}, Curso: ${entry.grade || 'Sin curso'}, Apoderado: ${entry.tutorName || 'Sin apoderado'}.`,
      activeSchool.rbd,
      false,
      undefined,
      'student',
      nextId,
      JSON.stringify(backupPayload)
    );
  };

  const handleUpdateEnrollmentStatus = (id: string, status: 'Vigente' | 'Retirado' | 'Trasladado', reason?: string, date?: string) => {
    const origEnrollment = enrollmentList.find(item => item.id === id);
    if (!origEnrollment) return;
    const origStudent = (Array.isArray(students) ? students : []).find(s => s.name === origEnrollment.studentName);

    const userStr = `${currentUserName || 'Falta Registro'} (${activeRole})`;
    const statusLog = {
      id: `hist_status_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
      action: status === 'Retirado' ? 'Retirado' : status === 'Trasladado' ? 'Trasladado' : 'Reincorporado',
      date: date || new Date().toISOString().split('T')[0],
      user: userStr,
      details: `Estado cambiado a "${status}". Motivo: ${reason || 'N/A'}. Fecha: ${date || new Date().toISOString().split('T')[0]}.`
    };

    setEnrollmentList(prev => prev.map(item => item.id === id ? { 
      ...item, 
      status, 
      withdrawalReason: reason || item.withdrawalReason, 
      withdrawalDate: date || item.withdrawalDate,
      history: [...(item.history || []), statusLog]
    } : item));
    const std = enrollmentList.find(item => item.id === id);

    const backupPayload = {
      enrollment: origEnrollment || null,
      student: origStudent || null
    };

    handleAddAdminHistoryLog(
      'Modificación',
      userStr,
      `Estado matrícula cambiado: ${std?.studentName || ''}`,
      `Nuevo estado: ${status}. Motivo: ${reason || 'N/A'}. Fecha: ${date || 'N/A'}.`,
      activeSchool.rbd,
      false,
      undefined,
      'student',
      id,
      JSON.stringify(backupPayload)
    );
  };

  const handleDeleteEnrollment = (id: string, reason: string) => {
    const std = enrollmentList.find(item => item.id === id);
    const relatedStudent = (Array.isArray(students) ? students : []).find(s => s.name === std?.studentName);

    const userStr = `${currentUserName || 'Falta Registro'} (${activeRole})`;
    const deletionLog = {
      id: `hist_del_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
      action: 'Eliminado',
      date: new Date().toISOString().split('T')[0],
      user: userStr,
      details: `Eliminado de la matrícula activa. Motivo: ${reason || 'Falta especificar'}. Usuario ejecutor: ${userStr}.`
    };

    setEnrollmentList(prev => prev.map(item => item.id === id ? { 
      ...item, 
      isDeleted: true,
      history: [...(item.history || []), deletionLog]
    } : item));

    const backupPayload = {
      enrollment: std ? { ...std, isDeleted: true } : null,
      student: relatedStudent || null
    };

    handleAddAdminHistoryLog(
      'Eliminación',
      userStr,
      `Ficha matrícula eliminada: ${std?.studentName || ''}`,
      `ID Matrícula: ${id}. Marcar como eliminado definitivo. Motivo de baja: ${reason || 'N/A'}`,
      activeSchool.rbd,
      false,
      undefined,
      'student',
      id,
      JSON.stringify(backupPayload)
    );
  };

  const handleReincorporateEnrollment = (id: string) => {
    const origEnrollment = enrollmentList.find(item => item.id === id);
    const origStudent = (Array.isArray(students) ? students : []).find(s => s.name === origEnrollment?.studentName);

    const userStr = `${currentUserName || 'Falta Registro'} (${activeRole})`;
    const reincorporationLog = {
      id: `hist_reinc_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
      action: 'Reincorporado',
      date: new Date().toISOString().split('T')[0],
      user: userStr,
      details: `Estudiante reincorporado a matrícula activa por usuario: ${userStr}.`
    };

    setEnrollmentList(prev => prev.map(item => item.id === id ? { 
      ...item, 
      isDeleted: false, 
      status: 'Vigente', 
      withdrawalReason: undefined, 
      withdrawalDate: undefined,
      history: [...(item.history || []), reincorporationLog]
    } : item));
    const std = enrollmentList.find(item => item.id === id);

    const backupPayload = {
      enrollment: origEnrollment || null,
      student: origStudent || null
    };

    handleAddAdminHistoryLog(
      'Modificación',
      userStr,
      `Reincorporación de Estudiante: ${std?.studentName || ''}`,
      `Se reincorporara a la matrícula activa al alumno ID ${id} con estado Vigente.`,
      activeSchool.rbd,
      false,
      undefined,
      'student',
      id,
      JSON.stringify(backupPayload)
    );
  };

  const handleRevertCourseChange = (id: string) => {
    const record = enrollmentList.find(item => item.id === id);
    if (!record) return;

    const normalizeRutForMatch = (r: string) => (r || '').replace(/[\.\-\s]/g, '').toLowerCase().trim();
    const normalizeNameForMatch = (n: string) => (n || '').toLowerCase().replace(/\s+/g, ' ').trim();

    const recordRut = normalizeRutForMatch(record.rut);
    const recordName = normalizeNameForMatch(record.studentName);

    let oldRecord: MineducEnrollmentEntry | undefined;
    let newRecord: MineducEnrollmentEntry | undefined;

    if (record.status === 'Trasladado') {
      oldRecord = record;
      newRecord = enrollmentList.find(item => {
        const itemRut = normalizeRutForMatch(item.rut);
        const itemName = normalizeNameForMatch(item.studentName);
        const isSameRut = recordRut !== '' && itemRut === recordRut;
        const isSameName = itemName === recordName;
        return (
          (isSameRut || isSameName) &&
          item.status === 'Vigente' && 
          !item.isDeleted &&
          item.id !== record.id
        );
      });
    } else if (record.status === 'Vigente') {
      newRecord = record;
      oldRecord = enrollmentList.find(item => {
        const itemRut = normalizeRutForMatch(item.rut);
        const itemName = normalizeNameForMatch(item.studentName);
        const isSameRut = recordRut !== '' && itemRut === recordRut;
        const isSameName = itemName === recordName;
        return (
          (isSameRut || isSameName) &&
          item.status === 'Trasladado' && 
          !item.isDeleted &&
          item.id !== record.id
        );
      });
    }

    if (!oldRecord) {
      alert('⚠️ No se encontró el registro original del traslado para poder revertir el cambio.');
      return;
    }

    const userStr = `${currentUserName || 'Falta Registro'} (${activeRole})`;

    const revertLog = {
      id: `hist_revert_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
      action: 'Cambio de Curso Revertido',
      date: new Date().toISOString().split('T')[0],
      user: userStr,
      details: `Cambio de curso revertido. Regresa al curso original: "${oldRecord.grade || 'Sin curso'}".`
    };

    const restoredHistory = [...(oldRecord.history || []), revertLog];

    const restoredOldRecord: MineducEnrollmentEntry = {
      ...oldRecord,
      status: 'Vigente',
      withdrawalReason: undefined,
      withdrawalDate: undefined,
      history: restoredHistory
    };

    setEnrollmentList(prev => {
      let filtered = prev;
      if (newRecord) {
        filtered = prev.filter(item => item.id !== newRecord!.id);
      }
      return filtered.map(item => item.id === oldRecord!.id ? restoredOldRecord : item);
    });

    setStudents(prev => prev.map(s => s.name === oldRecord!.studentName ? { ...s, grade: oldRecord!.grade || s.grade } : s));

    handleAddAdminHistoryLog(
      'Modificación',
      userStr,
      `Cambio de curso revertido para: ${oldRecord.studentName}`,
      `Se revirtió el cambio de curso. El estudiante regresa al curso ${oldRecord.grade || 'N/A'}.`,
      activeSchool.rbd,
      false,
      undefined,
      'student',
      oldRecord.id,
      undefined
    );

    alert(`✅ Se ha revertido el cambio de curso con éxito. ${oldRecord.studentName} ha regresado al curso: ${oldRecord.grade || 'N/A'}.`);
  };

  const handleChangeStudentCourse = (id: string, newCourse: string, withdrawalDate?: string, enrollmentDate?: string) => {
    const origEnrollment = enrollmentList.find(item => item.id === id);
    if (!origEnrollment) return;

    const origStudent = (Array.isArray(students) ? students : []).find(s => s.name === origEnrollment.studentName);

    const userStr = `${currentUserName || 'Falta Registro'} (${activeRole})`;
    const changeLog = {
      id: `hist_course_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
      action: 'Cambio de Curso',
      date: enrollmentDate || new Date().toISOString().split('T')[0],
      user: userStr,
      details: `Cambio de curso desde "${origEnrollment.grade || 'N/A'}" a "${newCourse}" por usuario: ${userStr}.`
    };

    const currentHistory = origEnrollment.history || [];

    // Create a new record for the new course
    const newId = `${origEnrollment.id}_next_${Date.now()}`;
    const newRecord: MineducEnrollmentEntry = {
      ...origEnrollment,
      id: newId,
      grade: newCourse,
      status: 'Vigente',
      enrollmentDate: enrollmentDate || new Date().toISOString().split('T')[0],
      withdrawalDate: undefined,
      withdrawalReason: undefined,
      history: [...currentHistory, changeLog]
    };

    // Update the old record to represent the transfer/withdrawal from that course
    const updatedOldRecord: MineducEnrollmentEntry = {
      ...origEnrollment,
      status: 'Trasladado',
      withdrawalDate: withdrawalDate || new Date().toISOString().split('T')[0],
      withdrawalReason: 'Traslado de Curso',
      history: [...currentHistory, {
        id: `hist_course_old_${Date.now()}`,
        action: 'Trasladado',
        date: withdrawalDate || new Date().toISOString().split('T')[0],
        user: userStr,
        details: `Trasladado del curso "${origEnrollment.grade || 'N/A'}" por cambio de curso a "${newCourse}".`
      }]
    };

    // Update enrollment list with both records
    setEnrollmentList(prev => prev.map(item => item.id === id ? updatedOldRecord : item).concat(newRecord));

    // Propagate course update to students list as well
    setStudents(prev => prev.map(s => s.name === origEnrollment.studentName ? { ...s, grade: newCourse } : s));

    const backupPayload = {
      enrollment: origEnrollment,
      student: origStudent || null
    };

    handleAddAdminHistoryLog(
      'Modificación',
      userStr,
      `Traslado de curso de Estudiante: ${origEnrollment.studentName}`,
      `Se traslado al estudiante de ${origEnrollment.grade || 'N/A'} al nuevo curso ${newCourse}. Fecha Retiro Antiguo: ${withdrawalDate || 'N/A'}, Fecha Ingreso Nuevo: ${enrollmentDate || 'N/A'}.`,
      activeSchool.rbd,
      false,
      undefined,
      'student',
      id,
      JSON.stringify(backupPayload)
    );
  };

  const handleUpdateEnrollmentFull = (id: string, updatedFields: Partial<MineducEnrollmentEntry>) => {
    const origEnrollment = enrollmentList.find(item => item.id === id);
    const origStudent = (Array.isArray(students) ? students : []).find(s => s.name === origEnrollment?.studentName);

    setEnrollmentList(prev => prev.map(item => item.id === id ? { ...item, ...updatedFields } : item));
    
    // update matching student name / grade if they changed
    if (updatedFields.studentName || updatedFields.grade) {
      setStudents(prev => prev.map(s => {
        if (origEnrollment && s.name === origEnrollment.studentName) {
          return {
            ...s,
            name: updatedFields.studentName || s.name,
            grade: updatedFields.grade || s.grade
          };
        }
        return s;
      }));
    }

    const backupPayload = {
      enrollment: origEnrollment || null,
      student: origStudent || null
    };

    const std = enrollmentList.find(item => item.id === id) || origEnrollment;
    handleAddAdminHistoryLog(
      'Modificación',
      `${currentUserName || 'Falta Registro'} (${activeRole})`,
      `Expediente editado de Estudiante: ${std?.studentName || ''}`,
      `Campos modificados en expediente digital del alumno: ${Object.keys(updatedFields).join(', ')}.`,
      activeSchool.rbd,
      false,
      undefined,
      'student',
      id,
      JSON.stringify(backupPayload)
    );
  };

  const handleImportEnrollments = (newStudents: MineducEnrollmentEntry[]) => {
    const userStr = `${currentUserName || 'Falta Registro'} (${activeRole})`;
    const mapped = newStudents.map(student => {
      const history = student.history || [
        {
          id: `hist_enroll_imp_${Date.now()}_${Math.floor(Math.random() * 10000)}`,
          action: 'Matriculado',
          date: new Date().toISOString().split('T')[0],
          user: userStr,
          details: `Matriculado por importación masiva por usuario: ${userStr}.`
        }
      ];
      return {
        ...student,
        schoolRbd: student.schoolRbd || activeSchool.rbd,
        history
      };
    });

    // 1. Synchronize the enrollmentList
    setEnrollmentList(mapped);

    // 2. Synchronize the main students list (which is used in directories and libro digital)
    const newStudentIds = new Set<string>(newStudents.map(s => s.id));
    const existingEnrollmentIds = new Set<string>(enrollmentList.map(s => s.id));

    // Remove any students who were in the enrollmentList before but are NOT in newStudents now (reverted)
    const idsToRemove = [...existingEnrollmentIds].filter(id => !newStudentIds.has(id));
    const idsToRemoveSet = new Set<string>(idsToRemove);

    // Add any students who are in newStudents but were NOT in enrollmentList before (newly imported)
    const newAddedEntries = newStudents.filter(s => !existingEnrollmentIds.has(s.id));

    setStudents(prev => {
      // Filter out deleted/reverted ones
      let updated = prev.filter(s => !idsToRemoveSet.has(s.id));
      
      // Append newly added ones as complete Student entries
      if (newAddedEntries.length > 0) {
        const newStds: Student[] = newAddedEntries.map((entry, index) => {
          return {
            id: entry.id, // Using the same ID links them directly
            name: entry.studentName,
            email: entry.email || `${entry.studentName.toLowerCase().replace(/\s+/g, '')}@escuela.cl`,
            parentName: entry.tutorName,
            parentPhone: entry.tutorPhone,
            grade: entry.grade || '1° Básico',
            group: 'A',
            avatarColor: 'from-indigo-500 to-purple-500',
            attendanceRate: 100,
            tuitionStatus: 'Pending',
            tuitionAmount: 180000,
            grades: { 'Matemáticas': 6.0 },
            overallAverage: 6.0,
            conductScore: 'Excelente',
            conductNote: 'Ingresado recientemente.',
            enrollmentDate: new Date().toISOString().split('T')[0],
            gender: entry.gender === 'F' ? 'F' : 'M'
          };
        });
        updated = [...updated, ...newStds];
      }
      return updated;
    });

    handleAddAdminHistoryLog(
      'Ingreso',
      userStr,
      `Importación masiva de Matrícula General`,
      `Se cargaron un total de ${newStudents.length} registros del establecimiento.`,
      activeSchool.rbd
    );
  };

  // Actions for LibroDigital.tsx
  const handleAddAttendanceSession = (sess: Omit<ClassAttendanceSession, 'id' | 'timestamp'>) => {
    const nextId = `SESS-0${attendanceSessions.length + 1}`;
    const timestamp = new Date().toISOString();
    setAttendanceSessions(prev => [{ ...sess, id: nextId, timestamp }, ...prev]);

    // Recalculate attendance rates for participating students on live roll call
    const absentIds = new Set(sess.absents);
    setStudents(prev => prev.map(std => {
      if (std.grade === sess.grade) {
        const wasAbsent = absentIds.has(std.id);
        const adjustment = wasAbsent ? -2 : 0.5; // Absences cost attendance rate ratio
        const updatedRate = Math.min(100, Math.max(0, std.attendanceRate + adjustment));
        return {
          ...std,
          attendanceRate: Number(updatedRate.toFixed(1))
        };
      }
      return std;
    }));
  };

  // Actions for FacturacionClientes.tsx
  const handleAddBillInvoice = (invoice: Omit<AppClientBilling, 'id' | 'issueDate' | 'status'>) => {
    const nextId = `FACT-0${clientBillings.length + 1}`;
    const issueDate = new Date().toISOString().split('T')[0];
    setClientBillings(prev => [{ ...invoice, id: nextId, issueDate, status: 'Emitido' }, ...prev]);
  };

  const handlePayBillInvoice = (id: string, payMethod: 'WebPay' | 'Transferencia' | 'Efectivo') => {
    const payDate = new Date().toISOString().split('T')[0];
    setClientBillings(prev => prev.map(item => 
      item.id === id ? { ...item, status: 'Pagado', paymentDate: payDate, payMethod } : item
    ));
    
    // Also update general financial status on billing records sync
    setBilling(prev => prev.map(rec => {
      const clientRecord = clientBillings.find(c => c.id === id);
      if (clientRecord && rec.studentName === clientRecord.clientName) {
        return {
          ...rec,
          status: 'Paid',
          paidDate: payDate,
          paymentMethod: payMethod === 'WebPay' ? 'Tarjeta' : 'Transferencia'
        };
      }
      return rec;
    }));
  };

  // Action for Hermes Chat (Gemini Advisor)
  
  // Classic dashboard custom actions
  const handleAddAnnouncement = (ann: Omit<Announcement, 'id' | 'date'>) => {
    const nextId = `ANN-0${announcements.length + 1}`;
    const nextDate = new Date().toISOString().split('T')[0];
    setAnnouncements(prev => [{ ...ann, id: nextId, date: nextDate }, ...prev]);
  };


  // Action methods for ZenClassSaaSAdmin and Landing
  const handleHardResetSystem = async () => {
    if (!window.confirm('⚠️ ¿ESTÁ COMPLETAMENTE SEGURO DE REINICIAR EL SISTEMA A SU ESTADO EN BLANCO?\n\nEsta acción borrará de manera irreversible:\n- Todos los colegios creados o simulados.\n- Todos los cursos, asignaturas y horarios.\n- Todos los estudiantes y docentes matriculados.\n- Todos los justificativos, registros de convivencia, cuentas y bitácoras.\n\nEl sistema quedará completamente vacío para que pueda ingresar datos reales.')) {
      return;
    }

    try {
      const cleanState = {
        school_workers: [],
        school_students: [],
        school_teachers: [],
        school_courses: [],
        school_billing: [],
        school_announcements: [],
        school_coexistence: [],
        school_accountability: [],
        school_pie: [],
        school_enrollment: [],
        school_attendance: [],
        school_client_billing: [],
        saas_schools: [],
        saas_quotes: [],
        saas_payments: [],
        saas_price_campaigns: [],
        school_news_ticker: [],
        school_diario_mural: [],
        school_internal_notifications: [],
        saas_admin_history_logs: [],
        zenclass_rrhh_contracts_v1: [],
        zenclass_rrhh_remun_v1: [],
        zenclass_rrhh_asistencia_v1: [],
        zenclass_rrhh_licencias_v1: [],
        zenclass_ingresos_subv_v1: [],
        zenclass_ingresos_copago_v1: [],
        zenclass_ingresos_propios_v1: [],
        school_gastos_rend_v1: [],
        school_gastos_hono_v1: [],
        school_gastos_imp_v1: [],
        school_gastos_cot_v1: []
      };

      // Wipe server-side state
      for (const [k, v] of Object.entries(cleanState)) {
         await saveDocument('system_state', k, { value: v });
      }

      // Clear all local storage keys completely to avoid self-healing contamination
      localStorage.clear();
      sessionStorage.clear();

      alert('✅ El sistema se ha reiniciado de manera exitosa y ahora se encuentra completamente en blanco.\n\nLa aplicación se recargará ahora.');
      window.location.reload();
    } catch (err) {
      console.error('Error hard resetting system:', err);
      alert('Hubo un error al reiniciar el sistema. Por favor, intente nuevamente.');
    }
  };

  const handleEnterBlankSchool = () => {
    const exists = saasSchools.some(s => s.id === 'SCH-BLANK');
    if (!exists) {
      const blankSchool: SaasSchool = {
        id: 'SCH-BLANK',
        name: 'Colegio Demo (Blanco)',
        corporation: 'Corporación Demo',
        type: 'Gratuito',
        studentsCount: 0,
        subscriptionPlan: 'Institucional',
        subscriptionStatus: 'Activo',
        monthlyFee: 0,
        contactEmail: 'demo@zenclass.cl',
        createdAt: new Date().toISOString().split('T')[0],
        campaignId: 'PLAN-COMPLETO',
        contractedModules: [
          'mensajeria', 'matricula', 'librodigital', 'entrada_salida', 'justificativos', 'pie', 'convivencia', 'comunidad_directiva', 'superintendencia', 'certificados', 'access', 'finanzas'
        ],
        rbd: '99999-9',
        sostenedorUsername: 'demo@zenclass.cl',
        sostenedorPassword: 'demo'
      };
      setSaasSchools(prev => [...prev, blankSchool]);
    }

    setStudents([]);
    setTeachers([]);
    setCourses([]);
    setBilling([]);
    setCoexistenceLog([]);
    setAccountabilityLog([]);
    setPieLog([]);
    setEnrollmentList([]);
    setAttendanceSessions([]);
    setSubjectConfigs([]);
    setCalendarDays([]);

    setActiveSchoolId('SCH-BLANK');
    setActiveRole('Sostenedor');
    setActiveTab('dashboard');
    setIsLoggedIn(true);

    alert('🚀 Perfil de Colegio Demo en Blanco cargado con éxito en MODO SOSTENEDOR. Todos los módulos del ERP han sido habilitados.');
  };

  const handleExitBlankSchool = () => {
    revertRunningStates();
    setActiveSchoolId('SCH-001');
    setActiveRole('SaaSAdmin');
    setActiveTab('saas-admin-colegios');
  };

  const handleApproveSchool = (schoolId: string) => {
    setSaasSchools(prev => prev.map(s => s.id === schoolId ? { ...s, subscriptionStatus: 'Activo' } : s));
  };

  const handleToggleSuspension = (schoolId: string) => {
    setSaasSchools(prev => prev.map(s => s.id === schoolId ? {
      ...s,
      subscriptionStatus: s.subscriptionStatus === 'Suspendido' ? 'Activo' : 'Suspendido'
    } : s));
  };

  const handleAddSchoolManual = (school: Omit<SaasSchool, 'id' | 'createdAt'>) => {
    const nextId = `SCH-0${saasSchools.length + 1}`;
    setSaasSchools(prev => [...prev, {
      ...school,
      id: nextId,
      createdAt: new Date().toISOString().split('T')[0],
      campaignId: school.campaignId || 'CAM-2026-REGULAR',
      contractedModules: school.contractedModules || ['mensajeria', 'matricula', 'librodigital', 'entrada_salida', 'justificativos', 'pie', 'convivencia', 'comunidad_directiva', 'superintendencia', 'certificados', 'access', 'finanzas']
    }]);
  };

  const handleSaveCampaign = (campaign: PriceCampaign) => {
    setPriceCampaigns(prev => {
      const exists = prev.some(c => c.id === campaign.id);
      if (exists) {
        return prev.map(c => c.id === campaign.id ? campaign : c);
      } else {
        return [...prev, campaign];
      }
    });
  };

  const handleDeleteCampaign = (id: string) => {
    setPriceCampaigns(prev => prev.filter(c => c.id !== id));
  };

  const handleUpdateSchoolCampaignAndModules = (schoolId: string, campaignId: string, contractedModules: string[], manualMonthlyFee?: number) => {
    // Audit log tracing
    const activeSc = saasSchools.find(sc => sc.id === schoolId);
    if (activeSc) {
      const prevMods = activeSc.contractedModules || [];
      const newlyAdded = contractedModules.filter(m => !prevMods.includes(m));
      if (newlyAdded.length > 0) {
        handleAddAdminHistoryLog(
          'Modificación',
          `Sostenedor (Pablo Gutiérrez)`,
          `Contratación de nuevos módulos: ${newlyAdded.join(', ')}`,
          `Se incorporaron nuevos módulos al ERP con aprobación inmediata: ${newlyAdded.join(', ')}. Cuota ajustada proporcionalmente.`,
          activeSc.rbd
        );
      }
    }

    setSaasSchools(prev => prev.map(s => {
      if (s.id === schoolId) {
        let fee = s.monthlyFee;
        if (manualMonthlyFee !== undefined) {
          fee = manualMonthlyFee;
        } else {
          const camp = priceCampaigns.find(c => c.id === campaignId);
          if (camp) {
            const totalUF = contractedModules.reduce((sum, modId) => sum + (camp.modulePrices[modId] || 0), 0);
            fee = Math.round(totalUF * UF_VALUE_CLP);
          }
        }

        // Auto-append the new sub-modules if their parents are contracted
        const updatedContractedModules = (() => {
          const withNewOnes = new Set(contractedModules);
          if (contractedModules.includes('superintendencia')) {
            withNewOnes.add('finanzas-supereduc');
            withNewOnes.add('fiscalizaciones-supereduc');
          }
          if (contractedModules.includes('facturacion')) {
            withNewOnes.add('finanzas-supereduc');
          }
          return Array.from(withNewOnes);
        })();

        return {
          ...s,
          campaignId,
          contractedModules: updatedContractedModules,
          monthlyFee: fee
        };
      }
      return s;
    }));
  };

  const handleGenerateManualBackup = () => {
    const snapshotObj = {
      timestamp: new Date().toISOString(),
      schoolId: activeSchool.id,
      schoolRbd: activeSchool.rbd,
      schoolName: activeSchool.name,
      summary: {
        studentsCount: students.length,
        teachersCount: teachers.length,
        totalSISREC: accountabilityLog.reduce((s, e) => s + e.amount, 0),
        attendanceCount: attendanceSessions.length
      },
      students: students,
      teachers: teachers,
      billing: billing,
      accountability: accountabilityLog,
      attendance: attendanceSessions,
      contractedModules: activeSchool.contractedModules
    };
    const snapshotJSON = JSON.stringify(snapshotObj, null, 2);
    
    handleAddAdminHistoryLog(
      'Respaldo',
      currentUserEmail ? `Usuario (${currentUserEmail})` : `Director (${currentUserName || 'Pablo Gutiérrez'})`,
      `Respaldo de auditoría manual (RBD ${activeSchool.rbd})`,
      `Se extrajo snapshot manual preventivo para fiscalización de la Superintendencia. Estudiantes en sistema: ${students.length}.`,
      activeSchool.rbd,
      true,
      snapshotJSON
    );
    alert('✅ Respaldo Generado Exitosamente\n\nEl snapshot inmutable ha sido registrado y se encuentra listo para descargar e inspeccionar en la sección de Historial de la Superintendencia.');
  };

  const handleCloseAcademicYear = (schoolId: string, remainingModules: string[], year: number) => {
    // Update active school modules in state
    setSaasSchools(prev => prev.map(s => {
      if (s.id === schoolId) {
        return {
          ...s,
          contractedModules: remainingModules
        };
      }
      return s;
    }));

    // Create database snapshot
    const snapshotObj = {
      timestamp: new Date().toISOString(),
      schoolId,
      schoolRbd: activeSchool.rbd,
      schoolName: activeSchool.name,
      academicYear: year,
      summary: {
        studentsCount: students.length,
        teachersCount: teachers.length,
        totalSISREC: accountabilityLog.reduce((s, e) => s + e.amount, 0),
        attendanceCount: attendanceSessions.length
      },
      students: students.map(s => ({ id: s.id, name: s.name, grade: s.grade, status: s.status })),
      teachers: teachers.map(t => ({ id: t.id, name: t.name, role: t.role })),
      contractedModules: remainingModules
    };
    const snapshotJSON = JSON.stringify(snapshotObj, null, 2);

    // Add close events to history
    handleAddAdminHistoryLog(
      'Cierre de Año',
      `Sostenedor/Director de ${activeSchool.name}`,
      `Cierre oficial del año escolar ${year}`,
      `Se ha ejecutado el cierre electrónico del año escolar ${year}. De baja de módulos aplicada. Módulos actuales: ${remainingModules.join(', ')}`,
      activeSchool.rbd,
      true,
      snapshotJSON
    );
    alert(`🎉 ¡CIERRE ESCOLAR COMPLETADO EXCELENTEMENTE!\n\nSe ha generado el cierre oficial del año escolar ${year} con el respaldo firmado ante la Superintendencia con éxito. Se removieron los módulos dados de baja.`);
  };

  const handleDeleteSchool = (schoolId: string) => {
    setSaasSchools(prev => prev.filter(s => s.id !== schoolId));
    if (activeSchoolId === schoolId) {
      setActiveSchoolId('SCH-001');
    }
  };

  const handleUpdateQuoteStatus = (quoteId: string, status: 'Enviada' | 'Aceptada' | 'Rechazada') => {
    setSaasQuotes(prev => prev.map(q => q.id === quoteId ? { ...q, status } : q));
    if (status === 'Aceptada') {
      const q = saasQuotes.find(item => item.id === quoteId);
      if (q) {
        const generatedRbd = `1024${Math.floor(1 + Math.random() * 8)}-${Math.floor(Math.random() * 10)}`;
        handleAddSchoolManual({
          name: q.schoolName,
          corporation: q.schoolName + ' Sostenedor',
          type: q.schoolType,
          studentsCount: q.studentEstimate,
          subscriptionPlan: q.suggestedPlan,
          subscriptionStatus: 'Activo',
          monthlyFee: q.totalQuoteAmount,
          contactEmail: q.contactEmail,
          campaignId: 'CAM-2026-REGULAR',
          contractedModules: ['mensajeria', 'matricula', 'librodigital', 'entrada_salida', 'justificativos', 'pie', 'convivencia', 'comunidad_directiva', 'superintendencia', 'certificados', 'access', 'finanzas'],
          rbd: generatedRbd,
          sostenedorUsername: q.contactEmail,
          sostenedorPassword: ''
        });
      }
    }
  };

  const handleAddSaaSPayment = (p: Omit<SaaSSubscriptionPayment, 'id'>) => {
    const nextId = `SUB-PAY-70${saasPayments.length + 1}`;
    setSaasPayments(prev => [...prev, { ...p, id: nextId }]);
  };

  const handlePaySaaSPayment = (paymentId: string) => {
    setSaasPayments(prev => prev.map(p => p.id === paymentId ? {
      ...p,
      status: 'Pagado',
      paymentDate: new Date().toISOString().split('T')[0],
      paymentMethod: 'WebPay'
    } : p));
  };

  const handleUpdateSchoolProfile = (updatedSchool: SaasSchool) => {
    setSaasSchools(prev => prev.map(s => s.id === updatedSchool.id ? updatedSchool : s));
  };

  const handleAddQuoteFromLanding = (newQuote: {
    schoolName: string;
    contactName: string;
    contactEmail: string;
    studentEstimate: number;
    schoolType: 'Gratuito' | 'Pagado';
    suggestedPlan: 'Plata' | 'Oro' | 'Institucional';
    totalQuoteAmount: number;
    notes: string;
  }) => {
    const nextId = `COT-${Math.floor(5100 + Math.random() * 900)}`;
    const q: SaaSQuote = {
      ...newQuote,
      id: nextId,
      status: 'Pendiente',
      date: new Date().toISOString().split('T')[0]
    };
    setSaasQuotes(prev => [q, ...prev]);

    // Automatically provision pending school
    const landingRbd = `1025${Math.floor(1 + Math.random() * 8)}-${Math.floor(Math.random() * 10)}`;
    handleAddSchoolManual({
      name: newQuote.schoolName,
      corporation: newQuote.schoolName + ' Corp.',
      type: newQuote.schoolType,
      studentsCount: newQuote.studentEstimate,
      subscriptionPlan: newQuote.suggestedPlan,
      subscriptionStatus: 'Pendiente',
      monthlyFee: newQuote.totalQuoteAmount,
      contactEmail: newQuote.contactEmail,
      campaignId: 'CAM-2026-REGULAR',
      contractedModules: ['mensajeria', 'matricula', 'librodigital', 'entrada_salida', 'justificativos', 'pie', 'convivencia', 'comunidad_directiva', 'superintendencia', 'certificados', 'access', 'finanzas'],
      rbd: landingRbd,
      sostenedorUsername: newQuote.contactEmail,
      sostenedorPassword: ''
    });
  };

  // Helper to resolve which module key is active based on tab
  const getActiveModuleKey = (tab: string): string => {
    const tabToModMap: { [key: string]: string } = {
      'matricula-lista': 'matricula',
      'matricula-estadisticas': 'matricula',
      'matricula-cursos': 'matricula',
      'matricula-importar': 'matricula',
      'matricula-nueva': 'matricula',
      'librodigital': 'librodigital',
      'pie': 'pie',
      'convivencia': 'convivencia',
      'finanzas-supereduc': 'finanzas-supereduc',
      'fiscalizaciones-supereduc': 'fiscalizaciones-supereduc',
      'access-control-qr': 'controlacceso',
      'reportes': 'controlacceso',
      'seguridad-acceso': 'controlacceso',
      'colegio-control-acceso': 'controlacceso',
      'justificativos': 'justificativos',
      'access': 'controlacceso'
    };
    return tabToModMap[tab] || '';
  };

  // Helper to check if current module has been set to readonly for current worker
  const isCurrentModuleReadOnly = (): boolean => {
    const isClosed = selectedPeriod ? (periodParams[selectedPeriod]?.status === 'Cerrado') : false;
    if (isClosed) {
      // If it's a SaaS admin tab or the landing tab, don't force read-only
      const isSaaSTab = activeTab.startsWith('saas-admin') || activeTab === 'zenclass-landing';
      if (!isSaaSTab) return true;
    }

    if (activeRole === 'Sostenedor' || activeRole === 'SaaSAdmin') return false;
    const activeWorker = workers.find(w => w.id === currentWorkerId || (w.email && w.email.toLowerCase().trim() === currentUserEmail.toLowerCase().trim()));
    if (activeWorker && activeWorker.modulePermissions) {
      const modKey = getActiveModuleKey(activeTab);
      if (modKey && activeWorker.modulePermissions[modKey] === 'lectura') {
        return true;
      }
    }
    return false;
  };

  // Render correct panel based on active tab
  const renderTabContent = () => {
    // If the active school is suspended and the tab is school-level, block access
    const isSchoolTab = !['saas-admin', 'zenclass-landing', 'colegio-soporte'].includes(activeTab);
    if (activeSchool.subscriptionStatus === 'Suspendido' && isSchoolTab) {
      return (
        <div className="bg-white rounded-2xl border border-rose-100 p-8 text-center max-w-2xl mx-auto my-12 shadow-sm space-y-6 animate-fade-in" id="suspended-school-block">
          <div className="w-16 h-16 bg-rose-50 text-rose-600 rounded-full flex items-center justify-center mx-auto border border-rose-100">
            <AlertTriangle className="w-8 h-8" />
          </div>
          <div className="space-y-2">
            <span className="text-[10px] font-black tracking-widest uppercase bg-rose-50 text-rose-800 px-2.5 py-1 rounded-full border border-rose-150">
              ACCESO TEMPORALMENTE SUSPENDIDO
            </span>
            <h3 className="text-xl font-extrabold text-slate-900 font-sans tracking-tight">
              Licencia SaaS ZenClass Expirada o Suspendida
            </h3>
            <p className="text-xs text-slate-500 max-w-lg mx-auto leading-relaxed">
              El acceso a los recursos digitales, asistencia oficial, libro de matrícula, y control PIE para el establecimiento <strong className="text-slate-850">{activeSchool.name}</strong> ha sido suspendido por concepto de facturas e importes de licencia SaaS pendientes de pago (Sostenedor: {activeSchool.corporation || 'Fundación'}).
            </p>
          </div>

          <div className="bg-slate-50 border border-slate-100 p-4 rounded-xl text-left text-xs max-w-md mx-auto space-y-2 font-mono">
            <div className="flex justify-between border-b pb-1">
              <span className="text-slate-450">Colegio Impago:</span>
              <span className="text-slate-800 font-bold">{activeSchool.name}</span>
            </div>
            <div className="flex justify-between border-b pb-1">
              <span className="text-slate-450">Licencia SaaS:</span>
              <span className="text-slate-800 font-bold">Plan {activeSchool.subscriptionPlan}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-450 font-bold text-rose-600">Estado Licencia:</span>
              <span className="text-rose-700 font-extrabold">SUSPENDIDO POR NO PAGO</span>
            </div>
          </div>

          <div className="pt-2 flex justify-center gap-3">
            <button
              onClick={() => setActiveTab('zenclass-landing')}
              className="bg-slate-950 hover:bg-slate-850 text-white font-bold py-2.5 px-4 rounded-xl text-xs transition-colors flex items-center gap-1.5 shadow-xs cursor-pointer"
            >
              <School className="w-4 h-4" /> Ver Propuesta Comercial
            </button>
          </div>
        </div>
      );
    }

    const isBlockedTab = ['matricula-lista', 'matricula-estadisticas', 'colegio-config-cursos', 'matricula-importar', 'matricula-nueva', 'access', 'librodigital', 'librodigital-reportes', 'horarios-config', 'attendance-calendar'].includes(activeTab);
    const hasPeriodsAvailable = Object.keys(periodParams || {}).length > 0;

    if (isBlockedTab && !hasPeriodsAvailable) {
      return (
        <div className="bg-slate-50 min-h-[calc(100vh-120px)] flex items-center justify-center p-6" id="period-required-guard">
          <div className="max-w-xl w-full bg-white border border-slate-200 rounded-3xl p-8 text-center space-y-6 shadow-xl animate-fadeIn">
            <div className="relative mx-auto w-20 h-20 bg-amber-50 rounded-full flex items-center justify-center border border-amber-100 text-amber-500 animate-pulse">
              <CalendarDays className="w-10 h-10" />
              <AlertTriangle className="w-5 h-5 text-amber-600 absolute bottom-1 right-1 bg-white rounded-full p-0.5" />
            </div>

            <div className="space-y-2">
              <h2 className="text-base font-black text-slate-800 tracking-tight uppercase">
                Configuración Base Obligatoria Requerida
              </h2>
              <p className="text-xs text-slate-500 font-sans leading-relaxed">
                Para registrar Alumnos (Matrículas), planificar Horarios de Clases, administrar Cursos o ingresar Fichas de Trabajadores (recursos humanos), <strong>primero debe inicializar un Período Académico oficial</strong>.
              </p>
              <p className="text-xs text-slate-500 font-sans leading-relaxed">
                Esto garantiza la validez, seguridad y trazabilidad de las actas de notas, historiales físicos y subvenciones ante el Ministerio de Educación (MINEDUC).
              </p>
            </div>

            <div className="bg-slate-50 p-4 rounded-xl border border-dashed border-slate-300 text-left text-[11px] text-slate-650 space-y-2 font-sans">
              <strong className="text-slate-800 block">📝 Primer Paso Recomendado:</strong>
              <ul className="list-disc pl-4 space-y-1">
                <li>Vaya al módulo de periodos presionando el botón de abajo.</li>
                <li>Cree el período actual de trabajo (por ejemplo, {(new Date().getFullYear() === 2025 || new Date().getFullYear() === 2026) ? 2026 : new Date().getFullYear()}).</li>
                <li>Opcional: Si lo prefiere, cree años escolares pasados para cargar un respaldo digitalizado de toda su documentación física histórica.</li>
              </ul>
            </div>

            <div className="pt-2 flex justify-center">
              <button
                onClick={() => setActiveTab('colegio-periodos')}
                className="bg-violet-600 hover:bg-violet-700 text-white text-xs font-bold py-3 px-6 rounded-2xl shadow-md cursor-pointer flex items-center gap-2 tracking-wide uppercase transition-all"
              >
                <CalendarDays className="w-4 h-4" /> Configurar Período Académico Ahora
              </button>
            </div>
          </div>
        </div>
      );
    }

    switch (activeTab) {
      case 'dashboard':
        return (
          <Dashboard 
            schoolName={activeSchool.name}
            activeRole={activeRole}
            activeStudentId={activeStudentId}
            students={students}
            teachers={teachers}
            billing={billing}
            announcements={[
              ...announcements,
              ...schoolNews.map(item => ({
                id: item.id || `news-${Math.floor(Math.random() * 9000)}`,
                title: item.title,
                content: item.content,
                category: item.category || 'Académico',
                date: item.date,
                author: item.author || 'Equipo Editorial'
              }))
            ]}
            onAddAnnouncement={handleAddAnnouncement}
            onNavigateToTab={(tab) => {
              if (tab === 'finances') setActiveTab('facturacion');
              else if (tab === 'students') setActiveTab('matricula-lista');
              else if (tab === 'teachers') setActiveTab('access');
              else setActiveTab('dashboard');
            }}
          />
        );
      case 'access':
        return (
          <AccessControl 
            workers={workers}
            onAddWorker={handleAddWorker}
            onDeleteWorker={handleDeleteWorker}
            onUpdateWorkerFull={handleUpdateWorkerFull}
            activeRole={activeRole}
            onChangeActiveRole={setActiveRole}
            rolePermissions={rolePermissions}
            onUpdatePermissions={handleUpdatePermissions}
            activeSchoolRbd={activeSchool.rbd}
            courses={courses}
            onUpdateCourses={setCourses}
          />
        );
      case 'mis-remuneraciones':
        return (
          <MisRemuneraciones 
            workers={workers.filter(w => w.role !== 'SaaSAdmin')}
            currentUserEmail={currentUserEmail}
          />
        );
      case 'convivencia':
        return (
          <Convivencia 
            coexistenceLog={coexistenceLog}
            students={students}
            onAddIncident={handleAddIncident}
            onUpdateIncidentStatus={handleUpdateIncidentStatus}
            onUpdateIncident={handleUpdateIncident}
            activeRole={activeRole}
            selectedPeriod={selectedPeriod}
          />
        );
      case 'finanzas-supereduc':
        return (
          <FinanzasRendicionModule 
            workers={workers.filter(w => w.role !== 'SaaSAdmin')} 
            selectedPeriod={selectedPeriod}
            periodParams={periodParams}
          />
        );
      case 'fiscalizaciones-supereduc':
        return (
          <FiscalizacionesSupereduc 
            activeSchoolRbd={activeSchool.rbd}
            activeSchoolName={activeSchool.name}
          />
        );
      case 'pie':
        return (
          <PieModule 
            pieLog={pieLog}
            students={students}
            onAddPieRecord={handleAddPieRecord}
            onUpdatePaciNote={handleUpdatePaciNote}
            enrollmentList={enrollmentList || []}
            workers={workers?.filter(w => w.role !== 'SaaSAdmin') || []}
            activeRole={activeRole}
            currentUserEmail={currentUserEmail || ''}
            currentUserName={currentUserName || ''}
            schoolLogo={schoolLogo}
            courses={courses}
            selectedPeriod={selectedPeriod}
            schoolName={activeSchool.name}
            schoolRbd={activeSchool.rbd}
            schoolAddress={activeSchool.address || 'Santiago, Chile'}
          />
        );
      case 'matricula-estadisticas':
        return (
          <MatriculaMineduc 
            schoolName={activeSchool.name}
            enrollmentList={enrollmentList}
            workers={workers.filter(w => w.role !== 'SaaSAdmin')}
            courses={courses}
            onAddEnrollment={handleAddEnrollment}
            onUpdateStatus={handleUpdateEnrollmentStatus}
            onDeleteEnrollment={handleDeleteEnrollment}
            onReincorporateEnrollment={handleReincorporateEnrollment}
            onChangeCourse={handleChangeStudentCourse}
            onRevertCourseChange={handleRevertCourseChange}
            onUpdateEnrollmentFull={handleUpdateEnrollmentFull}
            onImportEnrollments={handleImportEnrollments}
            onAddCourse={handleAddCourse}
            onDeleteCourse={handleDeleteCourse}
            onUpdateCourse={handleUpdateCourse}
            activeRole={activeRole}
            forcedTab="estadisticas"
            schoolLogo={schoolLogo}
            selectedPeriod={selectedPeriod}
            sigeUploadLogs={sigeUploadLogs}
            onUpdateSigeUploadLogs={setSigeUploadLogs}
          />
        );
      case 'matricula-lista':
        return (
          <MatriculaMineduc 
            schoolName={activeSchool.name}
            enrollmentList={enrollmentList}
            workers={workers.filter(w => w.role !== 'SaaSAdmin')}
            courses={courses}
            onAddEnrollment={handleAddEnrollment}
            onUpdateStatus={handleUpdateEnrollmentStatus}
            onDeleteEnrollment={handleDeleteEnrollment}
            onReincorporateEnrollment={handleReincorporateEnrollment}
            onChangeCourse={handleChangeStudentCourse}
            onRevertCourseChange={handleRevertCourseChange}
            onUpdateEnrollmentFull={handleUpdateEnrollmentFull}
            onImportEnrollments={handleImportEnrollments}
            onAddCourse={handleAddCourse}
            onDeleteCourse={handleDeleteCourse}
            onUpdateCourse={handleUpdateCourse}
            activeRole={activeRole}
            forcedTab="lista"
            schoolLogo={schoolLogo}
            selectedPeriod={selectedPeriod}
            sigeUploadLogs={sigeUploadLogs}
            onUpdateSigeUploadLogs={setSigeUploadLogs}
          />
        );
      case 'colegio-config-cursos':
        return (
          <MatriculaMineduc 
            schoolName={activeSchool.name}
            enrollmentList={enrollmentList}
            workers={workers.filter(w => w.role !== 'SaaSAdmin')}
            courses={courses}
            onAddEnrollment={handleAddEnrollment}
            onUpdateStatus={handleUpdateEnrollmentStatus}
            onDeleteEnrollment={handleDeleteEnrollment}
            onReincorporateEnrollment={handleReincorporateEnrollment}
            onChangeCourse={handleChangeStudentCourse}
            onRevertCourseChange={handleRevertCourseChange}
            onUpdateEnrollmentFull={handleUpdateEnrollmentFull}
            onImportEnrollments={handleImportEnrollments}
            onAddCourse={handleAddCourse}
            onDeleteCourse={handleDeleteCourse}
            onUpdateCourse={handleUpdateCourse}
            activeRole={activeRole}
            forcedTab="cursos"
            schoolLogo={schoolLogo}
            selectedPeriod={selectedPeriod}
            sigeUploadLogs={sigeUploadLogs}
            onUpdateSigeUploadLogs={setSigeUploadLogs}
          />
        );
      case 'matricula-importar':
        return (
          <MatriculaMineduc 
            schoolName={activeSchool.name}
            enrollmentList={enrollmentList}
            workers={workers.filter(w => w.role !== 'SaaSAdmin')}
            courses={courses}
            onAddEnrollment={handleAddEnrollment}
            onUpdateStatus={handleUpdateEnrollmentStatus}
            onDeleteEnrollment={handleDeleteEnrollment}
            onReincorporateEnrollment={handleReincorporateEnrollment}
            onChangeCourse={handleChangeStudentCourse}
            onRevertCourseChange={handleRevertCourseChange}
            onUpdateEnrollmentFull={handleUpdateEnrollmentFull}
            onImportEnrollments={handleImportEnrollments}
            onAddCourse={handleAddCourse}
            onDeleteCourse={handleDeleteCourse}
            onUpdateCourse={handleUpdateCourse}
            activeRole={activeRole}
            forcedTab="importar"
            schoolLogo={schoolLogo}
            selectedPeriod={selectedPeriod}
            sigeUploadLogs={sigeUploadLogs}
            onUpdateSigeUploadLogs={setSigeUploadLogs}
          />
        );
      case 'matricula-nueva':
        return (
          <MatriculaMineduc 
            schoolName={activeSchool.name}
            enrollmentList={enrollmentList}
            workers={workers.filter(w => w.role !== 'SaaSAdmin')}
            courses={courses}
            onAddEnrollment={handleAddEnrollment}
            onUpdateStatus={handleUpdateEnrollmentStatus}
            onDeleteEnrollment={handleDeleteEnrollment}
            onReincorporateEnrollment={handleReincorporateEnrollment}
            onChangeCourse={handleChangeStudentCourse}
            onRevertCourseChange={handleRevertCourseChange}
            onUpdateEnrollmentFull={handleUpdateEnrollmentFull}
            onImportEnrollments={handleImportEnrollments}
            onAddCourse={handleAddCourse}
            onDeleteCourse={handleDeleteCourse}
            onUpdateCourse={handleUpdateCourse}
            activeRole={activeRole}
            forcedTab="nueva"
            schoolLogo={schoolLogo}
            selectedPeriod={selectedPeriod}
            sigeUploadLogs={sigeUploadLogs}
            onUpdateSigeUploadLogs={setSigeUploadLogs}
          />
        );
      case 'school-certificates':
        return (
          <CertificadosEscolares 
            enrollmentList={enrollmentList}
            activeSchool={activeSchool as SaasSchool}
            onUpdateEnrollmentFull={handleUpdateEnrollmentFull}
            courses={courses}
            activeRole={activeRole}
            activeStudentId={activeStudentId}
            schoolLogo={schoolLogo}
            selectedPeriod={selectedPeriod}
          />
        );
      case 'attendance-calendar':
        return (
          <AsistenciaCalendario 
            enrollmentList={enrollmentList}
            accessLogs={accessLogs}
            calendarDays={calendarDays}
            setCalendarDays={setCalendarDays}
            courses={courses}
            activeRole={activeRole}
            currentWorkerId={currentWorkerId}
            activeStudentId={activeStudentId}
            attendanceSessions={attendanceSessions}
            selectedPeriod={selectedPeriod}
          />
        );
      case 'access-control-qr':
        return (
          <SeguridadAcceso
            schoolName={activeSchool.name}
            enrollmentList={enrollmentList}
            workers={workers.filter(w => w.role !== 'SaaSAdmin')}
            accessLogs={accessLogs}
            onAddAccessLog={handleAddAccessLog}
            onUpdateEnrollmentFull={handleUpdateEnrollmentFull}
            activeRole={activeRole}
            activeStudentId={activeStudentId}
            courses={courses}
          />
        );
      case 'horarios-config':
        return (
          <HorariosConfig
            courses={courses}
            workers={workers.filter(w => w.role !== 'SaaSAdmin')}
            calendarDays={calendarDays}
            courseSchedules={courseSchedules}
            setCourseSchedules={setCourseSchedules}
            subjectConfigs={subjectConfigs}
            setSubjectConfigs={setSubjectConfigs}
            globalScheduleConfig={globalScheduleConfig}
            setGlobalScheduleConfig={setGlobalScheduleConfig}
          />
        );
      case 'reportes':
        return (
          <ReportesAccesos
            schoolName={activeSchool.name}
            enrollmentList={enrollmentList}
            workers={workers.filter(w => w.role !== 'SaaSAdmin')}
            accessLogs={accessLogs}
            schoolLogo={schoolLogo}
          />
        );
      case 'notificaciones-asistencia':
        return (
          <NotificacionesAsistencia
            enrollmentList={enrollmentList}
            accessLogs={accessLogs}
            schoolName={activeSchool.name}
          />
        );
      case 'credentials':
        return (
          <StudentCredentials
            schoolName={activeSchool.name}
            enrollmentList={enrollmentList}
            schoolColor={schoolColor}
            setSchoolColor={setSchoolColor}
            schoolTextSize={schoolTextSize}
            setSchoolTextSize={setSchoolTextSize}
            schoolSlogan={schoolSlogan}
            setSchoolSlogan={setSchoolSlogan}
            schoolLogo={schoolLogo}
            setSchoolLogo={setSchoolLogo}
            activeRole={activeRole}
            activeStudentId={activeStudentId}
          />
        );
      case 'justificativos':
        return (
          <Justificativos 
            schoolName={activeSchool.name}
            enrollmentList={enrollmentList}
            activeRole={activeRole}
            currentWorkerId={currentWorkerId}
            courses={courses}
            activeStudentId={activeStudentId}
            schoolLogo={schoolLogo}
          />
        );
      case 'consejo-curso':
        return (
          <ConsejoCursoModule
            courses={courses}
            students={students}
            enrollmentList={enrollmentList}
            workers={workers}
            activeRole={activeRole}
            activeStudentId={activeStudentId}
            currentWorkerId={currentWorkerId}
          />
        );
      case 'directiva-apoderados':
        return (
          <DirectivaApoderadosModule
            courses={courses}
            students={students}
            enrollmentList={enrollmentList}
            workers={workers}
            activeRole={activeRole}
            activeStudentId={activeStudentId}
            currentWorkerId={currentWorkerId}
          />
        );
      case 'comunicaciones':
        return (
          <div className="space-y-6" id="comunicaciones-mensajeria-wrapper">
            <div className="bg-slate-100 border border-violet-200 border-l-4 border-l-violet-600 text-slate-800 rounded-2xl p-6 shadow-xs flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold px-2.5 py-0.5 bg-slate-200 text-slate-705 border border-slate-300 rounded-full inline-block">
                    Centro de Comunicación Unificada
                  </span>
                </div>
                <h1 className="text-2xl font-bold tracking-tight text-slate-900 flex items-center gap-2">
                  💬 Mensajería Interna
                </h1>
                <p className="text-slate-600 text-xs">
                  Envíe alertas institucionales, citaciones y mensajes a funcionarios, estudiantes o apoderados.
                </p>
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-2 shadow-xs min-h-[500px]">
              <div id="comms-mensajeria-interna-wrapper" className="p-3">
                <NotificacionesInternas
                  notifications={internalNotifications}
                  setNotifications={setInternalNotifications}
                  workers={workers.filter(w => w.role !== 'SaaSAdmin')}
                  courses={courses}
                  students={enrollmentList}
                  activeRole={activeRole}
                  currentUserId={currentUserEmail || 'USR-001'}
                  currentUserName={currentUserName || 'Usuario'}
                />
              </div>
            </div>
          </div>
        );
      case 'diario-mural':
        return (
          <div className="space-y-6" id="diario-mural-wrapper">
            <div className="bg-slate-100 border border-violet-200 border-l-4 border-l-violet-600 text-slate-800 rounded-2xl p-6 shadow-xs flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold px-2.5 py-0.5 bg-slate-200 text-slate-705 border border-slate-300 rounded-full inline-block">
                    Centro de Comunicación Unificada
                  </span>
                </div>
                <h1 className="text-2xl font-bold tracking-tight text-slate-900 flex items-center gap-2">
                  📌 Diario Mural Comunitario
                </h1>
                <p className="text-slate-600 text-xs">
                  Eventos, logros, talleres extraescolares y novedades generales del establecimiento.
                </p>
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-2 shadow-xs min-h-[500px]">
              <div id="comms-diario-mural-wrapper" className="p-3">
                <div className="mb-4 bg-indigo-50 border border-indigo-150 p-4 rounded-xl text-xs text-indigo-900 leading-relaxed text-left">
                  <strong>💡 Diario Mural Comunitario:</strong> Esta sección está destinada a la publicación libre de eventos, talleres, talleres extraescolares, logros deportivos y novedades generales del establecimiento. Los profesores, directivos y el sostenedor poseen atribuciones de escritura e indexación de fotografías ilustrativas.
                </div>
                <DiarioMural
                  posts={diarioMuralPosts}
                  setPosts={setDiarioMuralPosts}
                  activeRole={activeRole}
                  currentUserId={currentUserEmail || 'USR-001'}
                  currentUserName={currentUserName || 'Usuario'}
                />
              </div>
            </div>
          </div>
        );
      case 'librodigital':
        return (
          <LibroDigital 
            key="librodigital-full"
            attendanceSessions={attendanceSessions}
            students={students}
            workers={workers.filter(w => w.role !== 'SaaSAdmin')}
            courses={courses}
            onAddAttendanceSession={handleAddAttendanceSession}
            enrollmentList={enrollmentList}
            coexistenceLog={coexistenceLog}
            onAddIncident={handleAddIncident}
            onUpdateIncidentStatus={handleUpdateIncidentStatus}
            accessLogs={accessLogs}
            activeSchool={activeSchool}
            activeRole={activeRole}
            currentUserName={currentUserName}
            currentUserEmail={currentUserEmail}
            selectedPeriod={selectedPeriod}
            calendarDays={calendarDays}
            setCalendarDays={setCalendarDays}
            currentWorkerId={currentWorkerId}
            pieLog={pieLog}
          />
        );

      case 'librodigital-reportes':
        return (
          <LibroDigital 
            key="librodigital-reportes"
            attendanceSessions={attendanceSessions}
            students={students}
            workers={workers.filter(w => w.role !== 'SaaSAdmin')}
            courses={courses}
            onAddAttendanceSession={handleAddAttendanceSession}
            enrollmentList={enrollmentList}
            coexistenceLog={coexistenceLog}
            onAddIncident={handleAddIncident}
            onUpdateIncidentStatus={handleUpdateIncidentStatus}
            accessLogs={accessLogs}
            activeSchool={activeSchool}
            activeRole={activeRole}
            currentUserName={currentUserName}
            currentUserEmail={currentUserEmail}
            selectedPeriod={selectedPeriod}
            calendarDays={calendarDays}
            setCalendarDays={setCalendarDays}
            currentWorkerId={currentWorkerId}
            onlyReportMode={true}
            pieLog={pieLog}
          />
        );

      case 'zenclass-landing':
        return (
          <ZenClassLanding 
            schools={saasSchools}
            workers={workers}
            onLoginSuccess={handleLoginSuccess}
            onAddQuote={handleAddQuoteFromLanding}
            onNavigateToTab={(tab) => setActiveTab(tab)}
            isSaaSAdminAvailable={allowedTabs.includes('saas-admin')}
            students={enrollmentList}
            simulatorConfig={simulatorConfig}
            campaigns={priceCampaigns}
          />
        );
      case 'saas-admin':
      case 'saas-admin-colegios':
      case 'saas-admin-cotizaciones':
      case 'saas-admin-cobros':
      case 'saas-admin-facturacion':
      case 'saas-admin-campanas':
      case 'saas-admin-mensajeria':
      case 'saas-admin-gmail':
      case 'saas-admin-contratos':
      case 'saas-admin-trabajadores':
      case 'saas-admin-dashboard-config':
      case 'saas-admin-parametros':
      case 'saas-admin-perfiles':
        return (
          <ZenClassSaaSAdmin 
            schools={saasSchools}
            quotes={saasQuotes}
            payments={saasPayments}
            campaigns={priceCampaigns}
            workers={workers}
            setWorkers={setWorkers}
            onApproveSchool={handleApproveSchool}
            onAddSchoolManual={handleAddSchoolManual}
            onDeleteSchool={handleDeleteSchool}
            onUpdateQuoteStatus={handleUpdateQuoteStatus}
            onAddPaymentRecord={handleAddSaaSPayment}
            activeSchoolId={activeSchoolId}
            onSwitchActiveSchool={setActiveSchoolId}
            onToggleSuspension={handleToggleSuspension}
            onSaveCampaign={handleSaveCampaign}
            onDeleteCampaign={handleDeleteCampaign}
            onUpdateSchoolCampaignAndModules={handleUpdateSchoolCampaignAndModules}
            onUpdateSchoolProfile={handleUpdateSchoolProfile}
            schoolNews={schoolNews}
            setSchoolNews={setSchoolNews}
            simulatorConfig={simulatorConfig}
            onUpdateSimulatorConfig={setSimulatorConfig}
            rolePermissions={rolePermissions}
            setRolePermissions={setRolePermissions}
            periodParams={periodParams}
            setPeriodParams={setPeriodParams}
            onHardResetSystem={handleHardResetSystem}
            onEnterBlankDemoSchool={handleEnterBlankSchool}
            initialSubTab={
              activeTab === 'saas-admin-colegios' ? 'colegios' :
              activeTab === 'saas-admin-cotizaciones' ? 'cotizaciones' :
              activeTab === 'saas-admin-cobros' ? 'finanzas' :
              activeTab === 'saas-admin-facturacion' ? 'facturas-saas' :
              activeTab === 'saas-admin-campanas' ? 'campanas' :
              activeTab === 'saas-admin-mensajeria' ? 'mensajeria-soporte' :
              activeTab === 'saas-admin-gmail' ? 'gmail-integracion' :
              activeTab === 'saas-admin-contratos' ? 'contratos' :
              activeTab === 'saas-admin-trabajadores' ? 'trabajadores' :
              activeTab === 'saas-admin-dashboard-config' ? 'configuracion-dashboard' :
              activeTab === 'saas-admin-parametros' ? 'parametros' :
              activeTab === 'saas-admin-perfiles' ? 'configuracion-perfiles' : 'colegios'
            }
          />
        );
      case 'colegio-soporte':
        return (
          <SostenedorPanel 
            activeSchool={activeSchool as SaasSchool}
            priceCampaigns={priceCampaigns}
            saasPayments={saasPayments}
            onUpdateSchoolProfile={handleUpdateSchoolProfile}
            onUpdateSchoolCampaignAndModules={handleUpdateSchoolCampaignAndModules}
            onPaySaaSPayment={handlePaySaaSPayment}
            onCloseAcademicYear={handleCloseAcademicYear}
            initialSubTab="colegio-soporte"
            calendarDays={calendarDays}
            setCalendarDays={setCalendarDays}
            courses={courses}
            onUpdateCourses={setCourses}
            workers={workers}
            onUpdateWorkers={setWorkers}
            schoolNews={schoolNews}
            setSchoolNews={setSchoolNews}
            activeRole={activeRole}
            currentUserName={currentUserName || ''}
            schoolLogo={schoolLogo}
            setSchoolLogo={setSchoolLogo}
            selectedPeriod={selectedPeriod}
            setSelectedPeriod={setSelectedPeriod}
            periodParams={periodParams}
            setPeriodParams={setPeriodParams}
            students={students}
          />
        );
      case 'colegio-periodos':
        return (
          <SostenedorPanel 
            activeSchool={activeSchool as SaasSchool}
            priceCampaigns={priceCampaigns}
            saasPayments={saasPayments}
            onUpdateSchoolProfile={handleUpdateSchoolProfile}
            onUpdateSchoolCampaignAndModules={handleUpdateSchoolCampaignAndModules}
            onPaySaaSPayment={handlePaySaaSPayment}
            onCloseAcademicYear={handleCloseAcademicYear}
            initialSubTab="periodos"
            calendarDays={calendarDays}
            setCalendarDays={setCalendarDays}
            courses={courses}
            onUpdateCourses={setCourses}
            workers={workers}
            onUpdateWorkers={setWorkers}
            schoolNews={schoolNews}
            setSchoolNews={setSchoolNews}
            activeRole={activeRole}
            currentUserName={currentUserName || ''}
            schoolLogo={schoolLogo}
            setSchoolLogo={setSchoolLogo}
            periodParams={periodParams}
            setPeriodParams={setPeriodParams}
            selectedPeriod={selectedPeriod}
            setSelectedPeriod={setSelectedPeriod}
            students={students}
          />
        );
      case 'colegio-parametros':
        return (
          <SostenedorPanel 
            activeSchool={activeSchool as SaasSchool}
            priceCampaigns={priceCampaigns}
            saasPayments={saasPayments}
            onUpdateSchoolProfile={handleUpdateSchoolProfile}
            onUpdateSchoolCampaignAndModules={handleUpdateSchoolCampaignAndModules}
            onPaySaaSPayment={handlePaySaaSPayment}
            onCloseAcademicYear={handleCloseAcademicYear}
            initialSubTab="parametros"
            calendarDays={calendarDays}
            setCalendarDays={setCalendarDays}
            courses={courses}
            onUpdateCourses={setCourses}
            workers={workers}
            onUpdateWorkers={setWorkers}
            schoolNews={schoolNews}
            setSchoolNews={setSchoolNews}
            activeRole={activeRole}
            currentUserName={currentUserName || ''}
            schoolLogo={schoolLogo}
            setSchoolLogo={setSchoolLogo}
            periodParams={periodParams}
            setPeriodParams={setPeriodParams}
            selectedPeriod={selectedPeriod}
            setSelectedPeriod={setSelectedPeriod}
            students={students}
          />
        );
      case 'colegio-dashboard-config':
        return (
          <SostenedorPanel 
            activeSchool={activeSchool as SaasSchool}
            priceCampaigns={priceCampaigns}
            saasPayments={saasPayments}
            onUpdateSchoolProfile={handleUpdateSchoolProfile}
            onUpdateSchoolCampaignAndModules={handleUpdateSchoolCampaignAndModules}
            onPaySaaSPayment={handlePaySaaSPayment}
            onCloseAcademicYear={handleCloseAcademicYear}
            initialSubTab="configuracion-dashboard"
            calendarDays={calendarDays}
            setCalendarDays={setCalendarDays}
            courses={courses}
            onUpdateCourses={setCourses}
            workers={workers}
            onUpdateWorkers={setWorkers}
            schoolNews={schoolNews}
            setSchoolNews={setSchoolNews}
            activeRole={activeRole}
            currentUserName={currentUserName || ''}
            schoolLogo={schoolLogo}
            setSchoolLogo={setSchoolLogo}
            periodParams={periodParams}
            setPeriodParams={setPeriodParams}
            selectedPeriod={selectedPeriod}
            setSelectedPeriod={setSelectedPeriod}
            students={students}
          />
        );
      case 'colegio-suscripcion':
        return (
          <SostenedorPanel 
            activeSchool={activeSchool as SaasSchool}
            priceCampaigns={priceCampaigns}
            saasPayments={saasPayments}
            onUpdateSchoolProfile={handleUpdateSchoolProfile}
            onUpdateSchoolCampaignAndModules={handleUpdateSchoolCampaignAndModules}
            onPaySaaSPayment={handlePaySaaSPayment}
            onCloseAcademicYear={handleCloseAcademicYear}
            initialSubTab="suscripcion"
            calendarDays={calendarDays}
            setCalendarDays={setCalendarDays}
            courses={courses}
            onUpdateCourses={setCourses}
            workers={workers}
            onUpdateWorkers={setWorkers}
            schoolNews={schoolNews}
            setSchoolNews={setSchoolNews}
            activeRole={activeRole}
            currentUserName={currentUserName || ''}
            schoolLogo={schoolLogo}
            setSchoolLogo={setSchoolLogo}
            allSchools={saasSchools}
            currentUserEmail={currentUserEmail}
            onSwitchActiveSchool={setActiveSchoolId}
            periodParams={periodParams}
            setPeriodParams={setPeriodParams}
            selectedPeriod={selectedPeriod}
            setSelectedPeriod={setSelectedPeriod}
            students={students}
          />
        );
      case 'colegio-mensajeria':
        return (
          <SostenedorPanel 
            activeSchool={activeSchool as SaasSchool}
            priceCampaigns={priceCampaigns}
            saasPayments={saasPayments}
            onUpdateSchoolProfile={handleUpdateSchoolProfile}
            onUpdateSchoolCampaignAndModules={handleUpdateSchoolCampaignAndModules}
            onPaySaaSPayment={handlePaySaaSPayment}
            onCloseAcademicYear={handleCloseAcademicYear}
            initialSubTab="configuracion-global"
            calendarDays={calendarDays}
            setCalendarDays={setCalendarDays}
            courses={courses}
            onUpdateCourses={setCourses}
            workers={workers}
            onUpdateWorkers={setWorkers}
            schoolNews={schoolNews}
            setSchoolNews={setSchoolNews}
            activeRole={activeRole}
            currentUserName={currentUserName || ''}
            schoolLogo={schoolLogo}
            setSchoolLogo={setSchoolLogo}
            periodParams={periodParams}
            setPeriodParams={setPeriodParams}
            selectedPeriod={selectedPeriod}
            setSelectedPeriod={setSelectedPeriod}
            students={students}
          />
        );
      case 'colegio-control-acceso':
        return (
          <SostenedorPanel 
            activeSchool={activeSchool as SaasSchool}
            priceCampaigns={priceCampaigns}
            saasPayments={saasPayments}
            onUpdateSchoolProfile={handleUpdateSchoolProfile}
            onUpdateSchoolCampaignAndModules={handleUpdateSchoolCampaignAndModules}
            onPaySaaSPayment={handlePaySaaSPayment}
            onCloseAcademicYear={handleCloseAcademicYear}
            initialSubTab="control-acceso"
            calendarDays={calendarDays}
            setCalendarDays={setCalendarDays}
            courses={courses}
            onUpdateCourses={setCourses}
            workers={workers}
            onUpdateWorkers={setWorkers}
            schoolNews={schoolNews}
            setSchoolNews={setSchoolNews}
            activeRole={activeRole}
            currentUserName={currentUserName || ''}
            schoolLogo={schoolLogo}
            setSchoolLogo={setSchoolLogo}
            periodParams={periodParams}
            setPeriodParams={setPeriodParams}
            selectedPeriod={selectedPeriod}
            setSelectedPeriod={setSelectedPeriod}
            students={students}
          />
        );
      case 'colegio-config-rrhh':
        return (
          <SostenedorPanel 
            activeSchool={activeSchool as SaasSchool}
            priceCampaigns={priceCampaigns}
            saasPayments={saasPayments}
            onUpdateSchoolProfile={handleUpdateSchoolProfile}
            onUpdateSchoolCampaignAndModules={handleUpdateSchoolCampaignAndModules}
            onPaySaaSPayment={handlePaySaaSPayment}
            onCloseAcademicYear={handleCloseAcademicYear}
            initialSubTab="configuracion-rrhh"
            calendarDays={calendarDays}
            setCalendarDays={setCalendarDays}
            courses={courses}
            onUpdateCourses={setCourses}
            workers={workers}
            onUpdateWorkers={setWorkers}
            schoolNews={schoolNews}
            setSchoolNews={setSchoolNews}
            activeRole={activeRole}
            currentUserName={currentUserName || ''}
            schoolLogo={schoolLogo}
            setSchoolLogo={setSchoolLogo}
            periodParams={periodParams}
            setPeriodParams={setPeriodParams}
            selectedPeriod={selectedPeriod}
            setSelectedPeriod={setSelectedPeriod}
            students={students}
          />
        );
      case 'colegio-convivencia':
        return (
          <SostenedorPanel 
            activeSchool={activeSchool as SaasSchool}
            priceCampaigns={priceCampaigns}
            saasPayments={saasPayments}
            onUpdateSchoolProfile={handleUpdateSchoolProfile}
            onUpdateSchoolCampaignAndModules={handleUpdateSchoolCampaignAndModules}
            onPaySaaSPayment={handlePaySaaSPayment}
            onCloseAcademicYear={handleCloseAcademicYear}
            initialSubTab="configuracion-convivencia"
            calendarDays={calendarDays}
            setCalendarDays={setCalendarDays}
            courses={courses}
            onUpdateCourses={setCourses}
            workers={workers}
            onUpdateWorkers={setWorkers}
            schoolNews={schoolNews}
            setSchoolNews={setSchoolNews}
            activeRole={activeRole}
            currentUserName={currentUserName || ''}
            schoolLogo={schoolLogo}
            setSchoolLogo={setSchoolLogo}
            periodParams={periodParams}
            setPeriodParams={setPeriodParams}
            selectedPeriod={selectedPeriod}
            setSelectedPeriod={setSelectedPeriod}
            students={students}
          />
        );
      case 'colegio-infraestructura':
        return (
          <SostenedorPanel 
            activeSchool={activeSchool as SaasSchool}
            priceCampaigns={priceCampaigns}
            saasPayments={saasPayments}
            onUpdateSchoolProfile={handleUpdateSchoolProfile}
            onUpdateSchoolCampaignAndModules={handleUpdateSchoolCampaignAndModules}
            onPaySaaSPayment={handlePaySaaSPayment}
            onCloseAcademicYear={handleCloseAcademicYear}
            initialSubTab="infraestructura"
            calendarDays={calendarDays}
            setCalendarDays={setCalendarDays}
            courses={courses}
            onUpdateCourses={setCourses}
            workers={workers}
            onUpdateWorkers={setWorkers}
            schoolNews={schoolNews}
            setSchoolNews={setSchoolNews}
            activeRole={activeRole}
            currentUserName={currentUserName || ''}
            schoolLogo={schoolLogo}
            setSchoolLogo={setSchoolLogo}
            periodParams={periodParams}
            setPeriodParams={setPeriodParams}
            selectedPeriod={selectedPeriod}
            setSelectedPeriod={setSelectedPeriod}
            students={students}
          />
        );
      case 'colegio-calendario-escolar':
        return (
          <SostenedorPanel 
            activeSchool={activeSchool as SaasSchool}
            priceCampaigns={priceCampaigns}
            saasPayments={saasPayments}
            onUpdateSchoolProfile={handleUpdateSchoolProfile}
            onUpdateSchoolCampaignAndModules={handleUpdateSchoolCampaignAndModules}
            onPaySaaSPayment={handlePaySaaSPayment}
            onCloseAcademicYear={handleCloseAcademicYear}
            initialSubTab="calendario-escolar"
            calendarDays={calendarDays}
            setCalendarDays={setCalendarDays}
            courses={courses}
            onUpdateCourses={setCourses}
            workers={workers}
            onUpdateWorkers={setWorkers}
            schoolNews={schoolNews}
            setSchoolNews={setSchoolNews}
            activeRole={activeRole}
            currentUserName={currentUserName || ''}
            schoolLogo={schoolLogo}
            setSchoolLogo={setSchoolLogo}
            periodParams={periodParams}
            setPeriodParams={setPeriodParams}
            selectedPeriod={selectedPeriod}
            setSelectedPeriod={setSelectedPeriod}
            students={students}
          />
        );

      case 'colegio-auditoria':
        return (
          <HistorialCambios 
            logs={adminHistoryLogs}
            onGenerateManualBackup={handleGenerateManualBackup}
            activeSchoolRbd={activeSchool.rbd}
            activeSchoolName={activeSchool.name}
            onUndoRestore={handleUndoRestoreLog}
          />
        );
      default:
        return <div className="text-sm p-4">Bloque de contenido en construcción.</div>;
    }
  };

  // Left sidebar menu schema filtered by role permissions
  const menuItems = [
    { id: 'dashboard', label: 'DASHBOARD', icon: Activity },
    { id: 'matricula-lista', label: 'Directorio Estudiantes', icon: Users },
    { id: 'matricula-estadisticas', label: 'Estadísticas Estudiantiles', icon: TrendingUp },
    { id: 'colegio-config-cursos', label: 'Configuración de Cursos', icon: Sliders },
    { id: 'matricula-importar', label: 'Importar o Exportar', icon: Upload },
    { id: 'matricula-nueva', label: 'Nueva Matrícula', icon: Plus },
    { id: 'school-certificates', label: 'Certificados Escolares', icon: Award },
    { id: 'access-control-qr', label: 'Control de Accesos', icon: UserCheck },
    { id: 'reportes', label: 'Reportes de Accesos', icon: FileText },
    { id: 'notificaciones-asistencia', label: 'Notificación Atrasos/Ausencias', icon: Mail },
    { id: 'credentials', label: 'Credenciales Escolares PVC', icon: CreditCard },
    { id: 'justificativos', label: 'Justificativos Médicos', icon: FileText },
    { id: 'comunicaciones', label: 'Mensajería Interna', icon: Bell },
    { id: 'diario-mural', label: 'Diario Mural', icon: Pin },
    { id: 'librodigital', label: 'Libro de Clases (Respaldo)', icon: GraduationCap },
    { id: 'librodigital-reportes', label: 'Reportes de Asistencia', icon: TrendingUp },
    { id: 'pie', label: 'Integración PIE (Dec. 83)', icon: Award },
    { id: 'convivencia', label: 'Convivencia Escolar', icon: Shield },
    { id: 'consejo-curso', label: 'Consejo de Curso', icon: Users },
    { id: 'directiva-apoderados', label: 'Directiva de Curso APF', icon: HeartHandshake },
    { id: 'finanzas-supereduc', label: 'Rendición de Cuentas', icon: DollarSign },
    { id: 'fiscalizaciones-supereduc', label: 'Fiscalización y Multas', icon: Scale },
    { id: 'access', label: 'Funcionarios y Accesos', icon: Briefcase },
    { id: 'colegio-periodos', label: 'Administración de Períodos', icon: CalendarDays },
    { id: 'colegio-parametros', label: 'Ficha del Establecimiento', icon: Settings },
    { id: 'colegio-soporte', label: 'Mesa de Soporte y Casos', icon: LifeBuoy },
    { id: 'colegio-dashboard-config', label: 'Configuración Dashboard', icon: Settings },
    { id: 'colegio-calendario-escolar', label: 'Calendario Escolar', icon: CalendarDays },
    { id: 'horarios-config', label: 'Horarios de Clases', icon: Clock },
    { id: 'colegio-suscripcion', label: 'Suscripción ZenClass', icon: CreditCard },
    { id: 'colegio-mensajeria', label: 'Config. Mensajería', icon: Bell },
    { id: 'colegio-control-acceso', label: 'Config. Control de Acceso', icon: ShieldCheck },
    { id: 'colegio-config-rrhh', label: 'Config. Recursos Humanos', icon: Users },
    { id: 'colegio-convivencia', label: 'Config. Convivencia Escolar', icon: HeartHandshake },
    { id: 'colegio-infraestructura', label: 'Infraestructura y Locales', icon: Building },

    { id: 'colegio-auditoria', label: 'Historial y Auditoría', icon: History },
    { id: 'saas-admin', label: 'Consola SaaS Central', icon: Layers },
    { id: 'saas-admin-colegios', label: 'Colegios y Suscripciones', icon: Building },
    { id: 'saas-admin-cotizaciones', label: 'Módulo de Cotizaciones', icon: FileText },
    { id: 'saas-admin-cobros', label: 'Cobros de Plataforma', icon: DollarSign },
    { id: 'saas-admin-facturacion', label: 'Facturación SaaS', icon: FileText },
    { id: 'saas-admin-campanas', label: 'Campañas y Precios', icon: Tag },
    { id: 'saas-admin-mensajeria', label: 'Mensajería y Soporte', icon: MessageSquare },
    { id: 'saas-admin-gmail', label: 'Integración Gmail (API)', icon: Mail },
    { id: 'saas-admin-contratos', label: 'Contratos ZenClass-Colegio', icon: FileText },
    { id: 'saas-admin-trabajadores', label: 'Gestión de Trabajadores', icon: Users },
    { id: 'saas-admin-dashboard-config', label: 'Configuración Dashboard', icon: Settings },
    { id: 'saas-admin-parametros', label: 'Parámetros Reguladores', icon: Sliders },
    { id: 'saas-admin-perfiles', label: 'Perfiles y Permisos de Acceso', icon: ShieldCheck },
    { id: 'mis-remuneraciones', label: 'Mis Remuneraciones', icon: FileText }
  ];

  const loggedInWorker = workers.find(w => w.email?.toLowerCase().trim() === currentUserEmail?.toLowerCase().trim());
  const baseAllowed = getRolePermissionsList(activeRole);
  let allowedTabs = (() => {
    const rawAllowed = loggedInWorker?.customPermissions && loggedInWorker.customPermissions.length > 0
      ? loggedInWorker.customPermissions
      : baseAllowed;
    const withNewOnes = new Set(rawAllowed);
    if (rawAllowed.includes('librodigital')) {
      withNewOnes.add('librodigital-reportes');
    }
    if (rawAllowed.includes('superintendencia')) {
      withNewOnes.add('finanzas-supereduc');
      withNewOnes.add('fiscalizaciones-supereduc');
    }
    if (rawAllowed.includes('facturacion')) {
      withNewOnes.add('finanzas-supereduc');
    }
    // Force allow Supereduc modules for Sostenedor, Director, and Finanzas
    if (['Sostenedor', 'Director', 'Finanzas'].includes(activeRole)) {
      withNewOnes.add('finanzas-supereduc');
      withNewOnes.add('fiscalizaciones-supereduc');
    }
    return Array.from(withNewOnes);
  })();

  if (activeRole !== 'SaaSAdmin' && activeRole !== 'Estudiante' && activeRole !== 'Apoderado' && !allowedTabs.includes('colegio-soporte')) {
    allowedTabs = [...allowedTabs, 'colegio-soporte'];
  }
  if (['Sostenedor', 'Director', 'UTP', 'Personalizado'].includes(activeRole) && !allowedTabs.includes('colegio-periodos')) {
    allowedTabs = [...allowedTabs, 'colegio-periodos'];
  }

  const visibleMenuItems = menuItems.filter(item => {
    // Isolated cross-portal restriction: SaaS Admin sees only saas-admin. Non-SaaS Admin never sees saas-admin.
    if (item.id.startsWith('saas-admin')) {
      return allowedTabs.includes('saas-admin') && activeRole !== 'Sostenedor';
    } else {
      if (item.id.includes('saas-admin')) return false;
    }

    // Standard permission check:
    if (!allowedTabs.includes(item.id)) {
      return false;
    }

    // Dynamic module subscription check:
    // Some tabs require the school to have contracted their corresponding module.
    // If there is an active school, check its contractedModules list.
    const getRequiredModuleForTab = (tabId: string): string | null => {
      if (tabId.startsWith('matricula-')) return 'matricula';
      if (tabId === 'matricula') return 'matricula';
      if (tabId === 'librodigital' || tabId === 'librodigital-reportes' || tabId === 'attendance-calendar' || tabId === 'horarios-config') return 'librodigital';
      if (tabId === 'pie') return 'pie';
      if (tabId === 'convivencia' || tabId === 'colegio-convivencia') return 'convivencia';
      if (tabId === 'justificativos') return 'justificativos';
      if (tabId === 'comunicaciones' || tabId === 'diario-mural' || tabId === 'colegio-mensajeria') return 'mensajeria';
      if (tabId === 'access-control-qr' || tabId === 'reportes' || tabId === 'colegio-control-acceso') return 'entrada_salida';
      if (tabId === 'consejo-curso' || tabId === 'directiva-apoderados') return 'comunidad_directiva';
      if (tabId === 'fiscalizaciones-supereduc') return 'superintendencia';
      if (tabId === 'school-certificates') return 'certificados';
      if (tabId === 'access' || tabId === 'colegio-config-rrhh') return 'access';
      if (tabId === 'finanzas-supereduc') return 'finanzas';
      return null;
    };

    const reqMod = getRequiredModuleForTab(item.id);
    if (reqMod && activeSchool) {
      const contracted = activeSchool.contractedModules || [];
      return contracted.includes(reqMod);
    }

    return true;
  });

  // Renderización pública de Políticas de Privacidad y Términos de Servicio para validación de Google Cloud
  const currentPath = typeof window !== 'undefined' ? window.location.pathname : '';
  if (currentPath === '/privacy') {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col font-sans text-slate-850 p-6 md:p-12 select-text selection:bg-indigo-100 selection:text-indigo-900">
        <div className="max-w-4xl mx-auto bg-white rounded-2xl shadow-xl border border-slate-200 p-6 md:p-10">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-6">
            <span className="font-extrabold text-indigo-650 tracking-tight text-lg">ZenClass ERP Chile</span>
            <a href="/" className="text-xs bg-indigo-50 text-indigo-650 hover:bg-indigo-100 font-extrabold px-3 py-1.5 rounded-lg transition-colors cursor-pointer">
              Ir al Inicio
            </a>
          </div>
          <PrivacyPolicyContent />
        </div>
      </div>
    );
  }

  if (currentPath === '/terms') {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col font-sans text-slate-850 p-6 md:p-12 select-text selection:bg-indigo-100 selection:text-indigo-900">
        <div className="max-w-4xl mx-auto bg-white rounded-2xl shadow-xl border border-slate-200 p-6 md:p-10">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-6">
            <span className="font-extrabold text-indigo-650 tracking-tight text-lg">ZenClass ERP Chile</span>
            <a href="/" className="text-xs bg-indigo-50 text-indigo-650 hover:bg-indigo-100 font-extrabold px-3 py-1.5 rounded-lg transition-colors cursor-pointer">
              Ir al Inicio
            </a>
          </div>
          <TermsOfServiceContent />
        </div>
      </div>
    );
  }

  if (hasError) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-slate-50 text-slate-800 p-6 text-center">
        <h2 className="text-xl font-bold mb-2">Ha ocurrido un error inesperado</h2>
        <p className="mb-4">Por favor, recargaremos la página automáticamente en unos segundos.</p>
        <button
          onClick={() => window.location.reload()}
          className="px-4 py-2 bg-indigo-600 text-white rounded-lg font-bold"
        >
          Recargar Aplicación
        </button>
      </div>
    );
  }

  if (!isLoggedIn) {
    if (landingView === 'login') {
      return (
        <div className="min-h-screen bg-slate-900">
           <button 
             onClick={() => setLandingView('landing')}
             className="absolute top-4 left-4 text-white hover:text-indigo-300 font-bold text-xs flex items-center gap-1 z-[9999]"
           >
             « Volver al Inicio
           </button>
           <LoginScreen 
            schools={saasSchools}
            workers={workers}
            onLoginSuccess={handleLoginSuccess}
            onUpdateSchoolPassword={handleUpdateSchoolPassword}
            onUpdateWorkerPassword={handleUpdateWorkerPassword}
           />
        </div>
      );
    }

    return (
        <ZenClassLanding 
          schools={saasSchools}
          workers={workers}
          onLoginSuccess={handleLoginSuccess}
          students={enrollmentList}
          onAddQuote={(quote) => {
            const newQuote = {
              ...quote,
              id: `QT-${Math.floor(100 + Math.random() * 900)}`,
              date: new Date().toISOString().split('T')[0],
              status: 'Pendiente' as const
            };
            setSaasQuotes(prev => [newQuote, ...prev]);
            alert('🎉 Tu cotización para ZenClass ha sido enviada con éxito. Un ejecutivo lo contactará para la firma digital del RBD.');
          }}
          isSaaSAdminAvailable={true}
          onNavigateToTab={(tab) => {
             // In the new flow, we just force to login view if they try to navigate
             setLandingView('login');
          }}
          simulatorConfig={simulatorConfig}
          campaigns={priceCampaigns}
        />
    );
  }

  return (
    <div className={`min-h-screen flex flex-col font-sans transition-colors duration-300 bg-gradient-to-br from-slate-50 to-slate-200 text-slate-850 ${activeRole !== 'SaaSAdmin' ? 'colegios-profile' : ''}`} id="applet-root">
      
      {activeSchoolId === 'SCH-BLANK' && (
        <div className="bg-gradient-to-r from-slate-700 via-indigo-600 to-slate-800 text-white text-xs py-2.5 px-4 font-sans flex flex-col sm:flex-row items-center justify-between gap-2 shadow-sm border-b border-indigo-500 z-[9999] select-none shrink-0">
          <div className="flex items-center gap-2">
            <span className="bg-emerald-800 text-emerald-100 text-[10px] uppercase font-black tracking-widest px-2 py-0.5 rounded-md border border-emerald-600 font-mono">
              Demo Blanco Activo
            </span>
            <span className="font-extrabold tracking-tight">
              🚀 Está de visita en el Perfil de Colegio en Blanco con todos los módulos de sistema habilitados.
            </span>
          </div>
          <button
            onClick={handleExitBlankSchool}
            className="bg-white hover:bg-slate-50 text-emerald-950 px-3.5 py-1.5 rounded-lg text-xs font-black uppercase tracking-wide transition shadow-3xs cursor-pointer hover:scale-102 active:scale-98 flex items-center gap-1.5"
          >
            🔌 Salir y Volver a Consola SaaS
          </button>
        </div>
      )}

      {/* Floating menu controllers if any is hidden */}
      {!isHeaderVisible && (
        <div className="fixed top-4 right-4 z-[9990] flex items-center gap-2 bg-slate-900/95 text-white p-1.5 rounded-xl border border-slate-750 shadow-2xl backdrop-blur-md animate-fade-in select-none">
          <div className="px-2 py-1 text-[9px] uppercase font-black tracking-widest text-slate-400 font-mono border-r border-slate-800">
            Vista Compacta
          </div>
          
          <button
            onClick={() => {
              setIsHeaderVisible(true);
              setIsSidebarVisible(true);
            }}
            className="px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-[10px] font-extrabold flex items-center gap-1 transition-colors cursor-pointer"
            title="Mostrar todo (Cabecera y Menú)"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>Mostrar Todo (F11 / ESC)</span>
          </button>

          {isSidebarVisible && (
            <button
              onClick={() => setIsHeaderVisible(true)}
              className="px-2.5 py-1.5 rounded-lg bg-slate-850 hover:bg-slate-750 text-slate-300 text-[10px] font-extrabold flex items-center gap-1 transition-colors cursor-pointer border border-slate-700"
              title="Mostrar cabecera superior"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Mostrar Cabecera</span>
            </button>
          )}

          {!isSidebarVisible && (
            <button
              onClick={() => setIsSidebarVisible(true)}
              className="px-2.5 py-1.5 rounded-lg bg-slate-850 hover:bg-slate-750 text-slate-300 text-[10px] font-extrabold flex items-center gap-1 transition-colors cursor-pointer border border-slate-700"
              title="Mostrar menú lateral"
            >
              <Menu className="w-3.5 h-3.5" />
              <span>Mostrar Menú</span>
            </button>
          )}
        </div>
      )}

      {/* Top Main Navigation Header Bar */}
      {isHeaderVisible && (
        <header className={`shrink-0 select-none px-6 py-4 flex flex-col xl:flex-row items-center justify-between gap-4 transition-all duration-300 border-b ${
          appTheme === 'dark'
            ? 'bg-gradient-to-r from-slate-800 to-slate-900 border-slate-700 text-slate-100 shadow-md'
            : 'bg-gradient-to-r from-purple-700 via-indigo-600 to-blue-600 border-indigo-250/50 text-white shadow-sm'
        }`}>
          
          {/* Branding Logo & Integrated Multi-School / Period Selectors (Top Left) */}
          <div className="flex flex-col lg:flex-row lg:items-center gap-4">
            <div className="flex items-center space-x-3">
              <div className="leading-tight">
                <h1 className={`text-sm font-black tracking-wider flex items-center flex-wrap gap-1.5 leading-none ${
                  appTheme === 'dark' ? 'text-slate-100' : 'text-white'
                }`}>
                  ZenClass App
                </h1>
              </div>
            </div>

            {/* Selector de Colegio & Selección de Periodo - Habilitado para todos los perfiles */}
            {isLoggedIn ? (
              <div className="flex flex-wrap items-center gap-3">
                {/* Selector de Colegio */}
                {activeRole !== 'SaaSAdmin' && (
                  <div className={`flex flex-wrap items-center gap-2 p-1 px-2.5 rounded-xl border shadow-3xs transition-all duration-300 ${
                    appTheme === 'dark'
                      ? 'bg-slate-950/80 border-slate-800'
                      : 'bg-indigo-950/20 border-indigo-200/50'
                  }`} id="top-left-selectors-box">
                    {(() => {
                      const hasMultipleSchools = saasSchools.length > 1;

                      if (!hasMultipleSchools) {
                        return (
                          <div className="flex items-center gap-1">
                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded border transition-colors ${
                              appTheme === 'dark' ? 'bg-slate-800 text-slate-200 border-slate-700' : 'bg-indigo-950/30 text-indigo-100 border-indigo-200/30'
                            }`}>
                              🏫 {activeSchool.name}
                            </span>
                          </div>
                        );
                      }

                      return (
                        <div className="flex items-center gap-1.5">
                          <span className={`text-[9px] font-black uppercase tracking-wider font-sans select-none hidden sm:inline ${
                            appTheme === 'dark' ? 'text-slate-400' : 'text-indigo-200'
                          }`}>
                            Colegio:
                          </span>
                          <div className="relative flex items-center">
                            <select
                              value={activeSchoolId}
                              onChange={(e) => {
                                const nextSchoolId = e.target.value;
                                setActiveSchoolId(nextSchoolId);
                                saveToStorage('saas_active_school_id', nextSchoolId);
                                saveToStorage('school_active_school_id', nextSchoolId);
                              }}
                              className={`text-[10px] font-black cursor-pointer px-2 py-0.5 rounded-md border focus:outline-none focus:ring-1 focus:ring-indigo-500 transition-all font-sans ${
                                appTheme === 'dark' ? 'bg-slate-900 border-slate-700 text-slate-100 hover:bg-slate-800' : 'bg-indigo-950 text-white border-indigo-800 hover:bg-indigo-900'
                              }`}
                              title="Seleccione el colegio activo para ver y gestionar su información comercial y académica"
                            >
                              {saasSchools.map(sch => (
                                <option key={sch.id} value={sch.id} className={`font-bold ${appTheme === 'dark' ? 'bg-slate-900 text-slate-100' : 'text-slate-900 bg-white'}`}>
                                  🏫 {sch.name} {sch.rbd ? `(RBD ${sch.rbd})` : ''}
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>
                      );
                    })()}
                  </div>
                )}

                {/* Selector de Período Académico (Anual) */}
                {activeRole !== 'SaaSAdmin' && (
                  <div className={`flex items-center gap-1.5 p-1 px-2.5 rounded-xl border shadow-3xs transition-all duration-300 font-sans ${
                    appTheme === 'dark'
                      ? 'bg-slate-950/80 border-slate-800'
                      : 'bg-indigo-950/20 border-indigo-200/50'
                  }`} id="top-left-period-selectors-box">
                    <span className={`text-[9px] font-black uppercase tracking-wider select-none ${
                      appTheme === 'dark' ? 'text-slate-400' : 'text-indigo-200'
                    }`}>
                      AÑO:
                    </span>
                    <select
                      value={selectedPeriod}
                      onChange={(e) => {
                        setSelectedPeriod(e.target.value);
                      }}
                      className={`text-[10px] font-black px-1.5 py-0.5 rounded-md border focus:outline-none focus:ring-1 focus:ring-indigo-500 cursor-pointer ${
                        appTheme === 'dark' ? 'bg-slate-900 border-slate-700 text-slate-100 hover:bg-slate-800' : 'bg-indigo-950 text-white border-indigo-800 hover:bg-indigo-900'
                      }`}
                      title="Cambie el Período Anual"
                    >
                      {(() => {
                        const allCreatedKeys = Object.keys(periodParams || {}).sort().reverse();
                        const previousCreatedKeys = allCreatedKeys.filter(yr => yr !== '2026');

                        if (allCreatedKeys.length === 0) {
                          return <option value="">⚠️ Sin períodos vigentes</option>;
                        }

                        return (
                          <>
                            {allCreatedKeys.map((yr) => {
                              const statusLabel = periodParams[yr]?.status === 'Cerrado' 
                                ? ' (Cerrado)' 
                                : '';
                              return (
                                <option key={yr} value={yr} className={`font-bold ${appTheme === 'dark' ? 'bg-slate-900 text-slate-100' : 'text-slate-900 bg-white'}`}>
                                  {yr}{statusLabel}
                                </option>
                              );
                            })}
                            {previousCreatedKeys.length === 0 && (
                              <option disabled value="" className={`font-bold ${appTheme === 'dark' ? 'bg-slate-900 text-slate-400' : 'text-slate-500 bg-white'}`}>
                                🔒 Sin períodos anteriores vigentes
                              </option>
                            )}
                          </>
                        );
                      })()}
                    </select>
                  </div>
                )}

                {/* Selector de Rol (Simulación) */}
                {activeRole !== 'SaaSAdmin' && (
                  <div className={`flex items-center gap-1.5 p-1.5 px-3 rounded-2xl border shadow-3xs transition-all duration-300 font-sans ${
                    appTheme === 'dark'
                      ? 'bg-slate-950/80 border-slate-800'
                      : 'bg-indigo-950/20 border-indigo-200/50'
                  }`} id="top-left-role-selectors-box">
                    <span className={`text-[9px] font-black uppercase tracking-wider select-none ${
                      appTheme === 'dark' ? 'text-slate-400' : 'text-indigo-200'
                    }`}>
                      ROL:
                    </span>
                    <select
                      value={activeRole}
                      onChange={(e) => {
                        const nextRole = e.target.value as UserRole;
                        setActiveRole(nextRole);
                        saveToStorage('school_active_role', nextRole);
                      }}
                      className={`text-[10px] font-black px-2.5 py-1 rounded-lg border-2 focus:outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer ${
                        appTheme === 'dark' ? 'bg-slate-900 border-slate-700 text-slate-100 hover:bg-slate-800' : 'bg-indigo-950 text-white border-indigo-800 hover:bg-indigo-900'
                      }`}
                      title="Cambie el rol simulado para ver vistas restringidas"
                    >
                      <option value="Sostenedor" className={appTheme === 'dark' ? 'bg-slate-900 text-slate-100' : 'text-slate-900 bg-white'}>💼 Sostenedor</option>
                      <option value="Director" className={appTheme === 'dark' ? 'bg-slate-900 text-slate-100' : 'text-slate-900 bg-white'}>⚙️ Director</option>
                      <option value="UTP" className={appTheme === 'dark' ? 'bg-slate-900 text-slate-100' : 'text-slate-900 bg-white'}>📚 UTP</option>
                      <option value="Coordinador PIE" className={appTheme === 'dark' ? 'bg-slate-900 text-slate-100' : 'text-slate-900 bg-white'}>🧬 Coord. PIE</option>
                      <option value="Finanzas" className={appTheme === 'dark' ? 'bg-slate-900 text-slate-100' : 'text-slate-900 bg-white'}>💰 Finanzas</option>
                      <option value="Profesor" className={appTheme === 'dark' ? 'bg-slate-900 text-slate-100' : 'text-slate-900 bg-white'}>👨‍🏫 Profesor</option>
                      <option value="Convivencia" className={appTheme === 'dark' ? 'bg-slate-900 text-slate-100' : 'text-slate-900 bg-white'}>🤝 Convivencia</option>
                    </select>
                  </div>
                )}
              </div>
            ) : null}

            {/* Syncing status removed */}
          </div>

          {/* Right Controls Container */}
          <div className="flex items-center space-x-4 shrink-0">
            {/* Acceso Directo a Bandeja de Mensajería */}
            {isLoggedIn && (
              <button
                type="button"
                onClick={() => {
                  setActiveTab('comunicaciones');
                }}
                className={`p-2.5 rounded-xl border transition-all flex items-center justify-center shrink-0 cursor-pointer relative w-[38px] h-[38px] ${
                  activeTab === 'comunicaciones'
                    ? 'bg-indigo-600 text-white border-indigo-500 shadow-sm ring-1 ring-indigo-400 font-extrabold'
                    : 'bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border-slate-700 hover:border-slate-600 font-bold'
                }`}
                title="Bandeja de Entrada de Mensajería (Notificaciones)"
                id="header-messaging-inbox-shortcut-btn"
              >
                <MessageSquare className="w-5 h-5" />
                {internalNotifications.length > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 bg-rose-600 text-white font-extrabold text-[9px] min-w-[18px] h-[18px] flex items-center justify-center px-1 rounded-full border-2 border-slate-900 animate-pulse">
                    {internalNotifications.length}
                  </span>
                )}
              </button>
            )}
            


            {/* User Active Role Badge */}
            <button
              type="button"
              onClick={() => setIsProfileModalOpen(true)}
              title="Editar mi perfil y sincronizar ficha oficial"
              className={`flex items-center space-x-3 px-3 py-1.5 rounded-xl border select-none transition-all duration-300 cursor-pointer text-left hover:scale-102 active:scale-98 ${
                appTheme === 'dark'
                  ? 'bg-slate-950/80 border-slate-800 hover:border-purple-500 hover:bg-slate-900'
                  : 'bg-indigo-950/20 border-indigo-200/50 hover:border-purple-500 hover:bg-indigo-900/10'
              }`}
            >
              <div className="text-left leading-none">
                <span className={`text-[9px] block font-bold uppercase tracking-widest font-mono ${
                  appTheme === 'dark' ? 'text-slate-400' : 'text-indigo-200'
                }`}>Usuario Conectado (Editar)</span>
                <span className={`text-xs font-extrabold block mt-1 ${
                  appTheme === 'dark' ? 'text-indigo-400' : 'text-white font-black'
                }`}>
                  {currentUserEmail || 'pablo.gutierrez.colegio@gmail.com'}
                </span>
              </div>
            </button>


            {/* Toggle Sidebar Menu Button */}
            {isLoggedIn && (
              <button
                type="button"
                onClick={() => setIsSidebarVisible(!isSidebarVisible)}
                className={`p-2.5 rounded-xl border transition-all flex items-center justify-center shrink-0 cursor-pointer w-[38px] h-[38px] ${
                  !isSidebarVisible
                    ? 'bg-indigo-600 hover:bg-indigo-650 text-white border-indigo-500 shadow-sm ring-1 ring-indigo-400 font-extrabold'
                    : 'bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border-slate-700 hover:border-slate-600 font-bold'
                }`}
                id="header-toggle-sidebar-btn"
                title={isSidebarVisible ? "Ocultar Menú Lateral" : "Mostrar Menú Lateral"}
              >
                {isSidebarVisible ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            )}

            {/* Toggle Light / Dark Mode Button - Enabled for all users */}
            {isLoggedIn && (
              <button
                type="button"
                onClick={() => setAppTheme(appTheme === 'dark' ? 'light' : 'dark')}
                className="p-2.5 rounded-xl border transition-all flex items-center justify-center shrink-0 cursor-pointer w-[38px] h-[38px] bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border-slate-700 hover:border-slate-600 font-bold"
                id="header-toggle-theme-btn"
                title={appTheme === 'dark' ? "Cambiar a Modo Claro" : "Cambiar a Modo Oscuro"}
              >
                {appTheme === 'dark' ? <Sun className="w-5 h-5 text-amber-400" /> : <Moon className="w-5 h-5 text-indigo-300" />}
              </button>
            )}

            {/* Direct Support Button Shortcut inside Header - Positioned to the left of logout */}
            {isLoggedIn && activeRole !== 'Estudiante' && activeRole !== 'Apoderado' && activeRole !== 'SaaSAdmin' && (
              <button
                type="button"
                onClick={() => {
                  setActiveTab('colegio-soporte');
                  const supportGroup = 'soporte';
                  setExpandedGroups(prev => ({ ...prev, [supportGroup]: true }));
                }}
                className={`p-2.5 rounded-xl border transition-all flex items-center justify-center shrink-0 cursor-pointer w-[38px] h-[38px] ${
                  activeTab === 'colegio-soporte'
                    ? 'bg-indigo-600 text-white border-indigo-500 shadow-sm ring-1 ring-indigo-400 font-extrabold'
                    : 'bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border-slate-700 hover:border-slate-600 font-bold'
                }`}
                id="header-direct-support-btn"
                title="Mesa de Soporte y Casos (Ayuda técnica)"
              >
                <HelpCircle className="w-5 h-5" />
              </button>
            )}

            {/* Logout action */}
            <button
              onClick={handleLogout}
              className="bg-slate-800 hover:bg-rose-700 text-slate-300 hover:text-white p-2.5 rounded-xl border border-slate-700 hover:border-rose-600 transition-all flex items-center gap-1.5 text-xs font-bold shrink-0 cursor-pointer"
              title="Cerrar sesión actual de ZenClass"
              id="logout-button"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden md:inline">Cerrar Sesión</span>
            </button>

            {/* Configuraciones Dropdown next to logout (to the right) */}
            {isLoggedIn && (() => {
              const groups = [
                {
                  id: 'academia',
                  title: 'Planificación y Establecimiento',
                  colorClass: 'indigo',
                  items: [
                    'colegio-periodos',
                    'colegio-parametros',
                    'colegio-config-cursos',
                    'colegio-calendario-escolar',
                    'horarios-config',
                    'colegio-infraestructura'
                  ]
                },
                {
                  id: 'operaciones',
                  title: 'Operaciones y Convivencia',
                  colorClass: 'emerald',
                  items: [
                    'colegio-config-rrhh',
                    'colegio-control-acceso',
                    'colegio-mensajeria',
                    'colegio-convivencia'
                  ]
                },
                {
                  id: 'sistema',
                  title: 'Soporte, Seguridad y Sistema',
                  colorClass: 'amber',
                  items: [
                    'colegio-dashboard-config',
                    'colegio-soporte',
                    'colegio-suscripcion',
                    'colegio-auditoria',
                    'credentials'
                  ]
                }
              ];

              // Resolve visible items
              const groupedWithItems = groups.map(group => {
                const resolvedItems = group.items
                  .map(id => visibleMenuItems.find(v => v.id === id))
                  .filter(Boolean) as typeof visibleMenuItems;

                // Apply search filter if present
                const filteredItems = resolvedItems.filter(item => 
                  !configSearchTerm.trim() || 
                  item.label.toLowerCase().includes(configSearchTerm.toLowerCase())
                );

                return {
                  ...group,
                  items: filteredItems
                };
              }).filter(group => group.items.length > 0);

              const hasAnyVisible = groupedWithItems.some(g => g.items.length > 0);
              const totalAvailableItems = groups.reduce((acc, g) => {
                const resolved = g.items.map(id => visibleMenuItems.find(v => v.id === id)).filter(Boolean);
                return acc + resolved.length;
              }, 0);

              if (totalAvailableItems === 0) return null;

              return (
                <div 
                  className="relative shrink-0" 
                  id="config-dropdown-container"
                >
                  <button
                    type="button"
                    onClick={() => {
                      setShowConfigDropdown(!showConfigDropdown);
                      if (!showConfigDropdown) {
                        setConfigSearchTerm('');
                      }
                    }}
                    className={`p-2.5 rounded-xl border transition-all flex items-center gap-1.5 text-xs font-bold shrink-0 cursor-pointer ${
                      showConfigDropdown 
                        ? 'bg-indigo-600 text-white border-indigo-500 shadow-sm ring-1 ring-indigo-400' 
                        : 'bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border-slate-700 hover:border-slate-600'
                    }`}
                    title="Configuraciones generales del sistema"
                    id="header-config-btn"
                  >
                    <Settings className="w-4 h-4" />
                    <span className="hidden md:inline">Configuraciones</span>
                    <ChevronDown className={`w-3 h-3 text-slate-400 ${showConfigDropdown ? 'rotate-180' : ''} transition-transform`} />
                  </button>

                  {showConfigDropdown && (
                    <div className={`absolute right-0 mt-2 w-[21rem] md:w-[23rem] max-h-[38rem] flex flex-col border rounded-xl shadow-xl z-50 animate-in fade-in slide-in-from-top-2 duration-200 transition-colors ${
                      appTheme === 'dark' ? 'bg-slate-900 border-slate-850 text-slate-100' : 'bg-white border-slate-200 text-slate-800'
                    }`}>
                      {/* Dropdown Header */}
                      <div className={`px-3.5 py-2.5 border-b flex items-center justify-between shrink-0 ${
                        appTheme === 'dark' ? 'border-slate-800' : 'border-slate-100'
                      }`}>
                        <div className="flex flex-col text-left">
                          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Ajustes del Colegio</span>
                          <span className="text-[9px] text-slate-500 font-medium">Parámetros, seguridad y soporte</span>
                        </div>
                        <span className="text-[9px] bg-indigo-50 text-indigo-700 px-1.5 py-0.5 rounded-sm font-black">ZenClass</span>
                      </div>

                      {/* Dropdown Search Bar */}
                      <div className={`px-2 py-2 border-b shrink-0 ${
                        appTheme === 'dark' ? 'border-slate-800 bg-slate-950/30' : 'border-slate-100 bg-slate-50/50'
                      }`}>
                        <div className="relative">
                          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
                          <input
                            type="text"
                            value={configSearchTerm}
                            onChange={(e) => setConfigSearchTerm(e.target.value)}
                            placeholder="Buscar configuración..."
                            className={`w-full pl-8 pr-7 py-1.5 text-xs rounded-lg border outline-none transition-all ${
                              appTheme === 'dark' 
                                ? 'bg-slate-850 border-slate-750 text-slate-150 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500' 
                                : 'bg-white border-slate-200 text-slate-800 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500'
                            }`}
                          />
                          {configSearchTerm && (
                            <button
                              type="button"
                              onClick={() => setConfigSearchTerm('')}
                              className="absolute right-2 top-1/2 -translate-y-1/2 p-0.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          )}
                        </div>
                      </div>

                      {/* Dropdown Body */}
                      <div className="overflow-y-auto p-1.5 max-h-[28rem] space-y-3">
                        {hasAnyVisible ? (
                          groupedWithItems.map((group) => {
                            // Define color theme classes based on category
                            let badgeColor = '';
                            if (group.colorClass === 'indigo') {
                              badgeColor = appTheme === 'dark' ? 'bg-indigo-950/50 text-indigo-400' : 'bg-indigo-50 text-indigo-600';
                            } else if (group.colorClass === 'emerald') {
                              badgeColor = appTheme === 'dark' ? 'bg-emerald-950/50 text-emerald-400' : 'bg-emerald-50 text-emerald-600';
                            } else if (group.colorClass === 'amber') {
                              badgeColor = appTheme === 'dark' ? 'bg-amber-950/50 text-amber-400' : 'bg-amber-50 text-amber-600';
                            }

                            return (
                              <div key={group.id} className="space-y-1">
                                <div className="px-2.5 py-1 flex items-center justify-between">
                                  <span className={`text-[9px] font-extrabold uppercase tracking-widest ${
                                    appTheme === 'dark' ? 'text-slate-500' : 'text-slate-400'
                                  }`}>
                                    {group.title}
                                  </span>
                                  <span className={`text-[8px] font-bold px-1.5 py-0.2 rounded-full ${badgeColor}`}>
                                    {group.items.length}
                                  </span>
                                </div>

                                <div className="space-y-0.5">
                                  {group.items.map((subItem) => {
                                    const SubIcon = subItem.icon;
                                    const isSubActive = activeTab === subItem.id;
                                    return (
                                      <button
                                        key={subItem.id}
                                        type="button"
                                        onClick={() => {
                                          setActiveTab(subItem.id);
                                          setShowConfigDropdown(false);
                                          setConfigSearchTerm('');
                                        }}
                                        className={`w-full text-left py-1.5 px-2.5 rounded-lg text-xs font-semibold transition-all flex items-center space-x-2.5 cursor-pointer ${
                                          isSubActive 
                                            ? 'bg-indigo-600 text-white shadow-sm font-extrabold' 
                                            : appTheme === 'dark'
                                              ? 'text-slate-300 hover:bg-slate-800 hover:text-white'
                                              : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                                        }`}
                                      >
                                        <div className={`p-1 rounded shrink-0 transition-all ${
                                          isSubActive 
                                            ? 'bg-indigo-500 text-white' 
                                            : badgeColor
                                        }`}>
                                          <SubIcon className="w-3.5 h-3.5" />
                                        </div>
                                        <span className="truncate">{subItem.label}</span>
                                      </button>
                                    );
                                  })}
                                </div>
                              </div>
                            );
                          })
                        ) : (
                          <div className="py-8 px-4 text-center">
                            <Sliders className="w-8 h-8 text-slate-400 mx-auto mb-2 opacity-50" />
                            <p className={`text-xs font-medium ${
                              appTheme === 'dark' ? 'text-slate-400' : 'text-slate-500'
                            }`}>
                              No se encontraron configuraciones para "{configSearchTerm}"
                            </p>
                            <button
                              type="button"
                              onClick={() => setConfigSearchTerm('')}
                              className="mt-2.5 text-xs text-indigo-600 hover:text-indigo-800 dark:text-indigo-400 font-bold transition-colors cursor-pointer"
                            >
                              Limpiar búsqueda
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              );
            })()}
          </div>
        </header>
      )}



      {/* Main split workarea */}
      <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
        
        {/* Dynamic Sidebar menu */}
        {isSidebarVisible && (
          <aside className={`w-full md:w-64 shrink-0 overflow-y-auto p-3 space-y-3 text-left border-b md:border-b-0 md:border-r transition-all duration-300 ${
            appTheme === 'dark' ? 'bg-slate-900 text-slate-100 border-slate-800' : 'bg-white border-indigo-100 text-slate-850'
          }`}>
            <div className={`flex justify-between items-center px-2 py-1 rounded-lg transition-colors ${
              appTheme === 'dark' ? 'bg-slate-800 text-slate-300' : 'bg-indigo-50 text-indigo-600'
            }`}>
               <span className="text-[10px] font-extrabold uppercase tracking-widest block">
                 Módulos Escolares
               </span>
               <button 
                 onClick={() => setIsSidebarVisible(false)} 
                 title="Ocultar Menú" 
                 className={`p-1 cursor-pointer transition-colors ${
                   appTheme === 'dark' ? 'text-slate-400 hover:text-white' : 'text-slate-500 hover:text-slate-900'
                 }`}
               >
                 <EyeOff className="w-3.5 h-3.5" />
               </button>
            </div>

          <nav className="space-y-1">
            {(() => {
              const CATEGORY_GROUPS = [
                { id: 'general', label: 'Inicio', icon: Activity, items: ['dashboard'] },
                { id: 'comunicaciones_group', label: 'Mensajería Interna', icon: Bell, items: ['comunicaciones'] },
                { id: 'diario_mural_group', label: 'Diario Mural', icon: Pin, items: ['diario-mural'] },
                { id: 'matricula', label: 'Matrícula', icon: BookOpen, items: ['matricula-lista', 'matricula-estadisticas', 'matricula-importar', 'matricula-nueva'] },
                { id: 'librodigital_group', label: 'Libro de Clases (Respaldo)', icon: GraduationCap, items: ['librodigital', 'librodigital-reportes'] },
                { id: 'inspectoria', label: 'Libro Entrada/Salida', icon: UserCheck, items: ['access-control-qr', 'reportes', 'notificaciones-asistencia'] },
                { id: 'justificativos_group', label: 'Justificativos Médicos', icon: FileText, items: ['justificativos'] },
                { id: 'pie', label: 'Prog. Integración PIE', icon: Award, items: ['pie'] },
                { id: 'convivencia', label: 'Convivencia', icon: Shield, items: ['convivencia'] },
                { id: 'consejo_directiva_group', label: 'Comunidad y Directiva', icon: Users, items: ['consejo-curso', 'directiva-apoderados'] },
                { id: 'finanzas-supereduc-group', label: 'Rendición de Cuentas', icon: DollarSign, items: ['finanzas-supereduc'] },
                { id: 'fiscalizaciones-supereduc-group', label: '⚖️ Fiscalización y Multas', icon: Scale, items: ['fiscalizaciones-supereduc'] },
                { id: 'gestion_documental', label: 'Gestión Documental', icon: FileText, items: ['school-certificates'] },
                { id: 'recursos_humanos', label: 'Recursos Humanos', icon: Briefcase, items: ['access'] },

                // Categorized SaaS Central Command Desks in primary sidebar menu
                { id: 'saas-interna', label: '💼 SaaS: Gestión Interna', icon: Shield, items: ['saas-admin-trabajadores', 'saas-admin-dashboard-config', 'saas-admin-parametros'] },
                { id: 'saas-clientes', label: '🏫 SaaS: Clientes', icon: Building, items: ['saas-admin-colegios'] },
                { id: 'saas-soporte', label: '🛠️ SaaS: Soporte y Contratos', icon: MessageSquare, items: ['saas-admin-mensajeria', 'saas-admin-gmail', 'saas-admin-contratos'] },
                { id: 'saas-ventas', label: '📈 SaaS: Ventas y CRM', icon: Tag, items: ['saas-admin-cotizaciones', 'saas-admin-campanas'] },
                { id: 'saas-cobranza', label: '💰 SaaS: Cobranza y Finanzas', icon: DollarSign, items: ['saas-admin-cobros', 'saas-admin-facturacion'] },
                { id: 'saas-perfiles', label: '🔒 SaaS: Perfiles y Accesos', icon: ShieldCheck, items: ['saas-admin-perfiles'] }
              ];

              let renderedCount = 0;
              return CATEGORY_GROUPS.map((group) => {
                // Filter inside items based on current active user auth and entitlements
                const groupVisibleItems = group.items
                  .map(id => visibleMenuItems.find(v => v.id === id))
                  .filter(Boolean) as typeof visibleMenuItems;

                // Do not draw group if it has no authorized items
                if (groupVisibleItems.length === 0) return null;

                const isFirst = renderedCount === 0;
                renderedCount++;

                const divider = !isFirst ? (
                  <div key={`div-${group.id}`} className={`my-1 border-t ${appTheme === 'dark' ? 'border-slate-800/60' : 'border-indigo-50/50'}`} />
                ) : null;

                if (groupVisibleItems.length === 1) {
                  const subItem = groupVisibleItems[0];
                  if (!subItem) return null;
                  const isSubActive = activeTab === subItem.id;
                  const SubIcon = subItem.icon;
                  const labelToDisplay = group.id === 'general' ? group.label : (subItem.label || group.label);
                  return (
                    <React.Fragment key={group.id}>
                      {divider}
                      <div className="space-y-0.5" id={`sidebar-group-${group.id}`}>
                        <button
                          type="button"
                          onClick={() => setActiveTab(subItem.id)}
                          className={`w-full text-left py-1.5 px-2.5 rounded-lg text-xs font-bold flex items-center space-x-2 transition-all cursor-pointer ${
                            isSubActive 
                              ? 'bg-indigo-600 text-white font-extrabold shadow-sm' 
                              : appTheme === 'dark' 
                                ? 'text-slate-300 hover:bg-slate-800 hover:text-white' 
                                : 'text-slate-700 hover:bg-indigo-50 hover:text-slate-900'
                          }`}
                        >
                          <SubIcon className={`w-3.5 h-3.5 shrink-0 ${isSubActive ? 'text-white' : 'text-slate-400'}`} />
                          <span className="truncate">{labelToDisplay}</span>
                        </button>
                      </div>
                    </React.Fragment>
                  );
                }

                const GroupIcon = group.icon;
                const isExpanded = !!expandedGroups[group.id];
                const containsActiveTab = group.items.includes(activeTab);

                return (
                  <React.Fragment key={group.id}>
                    {divider}
                    <div className="space-y-0.5" id={`sidebar-group-${group.id}`}>
                      <button
                        type="button"
                        onClick={() => {
                          setExpandedGroups(prev => ({ ...prev, [group.id]: !prev[group.id] }));
                          const firstChild = groupVisibleItems[0];
                          if (firstChild) {
                            setActiveTab(firstChild.id);
                          }
                        }}
                        className={`w-full text-left py-1.5 px-2.5 rounded-lg text-xs font-bold flex items-center justify-between transition-all cursor-pointer ${
                          containsActiveTab 
                            ? appTheme === 'dark'
                              ? 'bg-slate-800 text-indigo-400 border-l-2 border-indigo-500 font-extrabold'
                              : 'bg-indigo-50 text-indigo-600 border-l-2 border-indigo-500 font-extrabold' 
                            : appTheme === 'dark'
                              ? 'text-slate-300 hover:bg-slate-800 hover:text-white'
                              : 'text-slate-700 hover:bg-indigo-50 hover:text-slate-900'
                        }`}
                      >
                        <div className="flex items-center space-x-2">
                          <GroupIcon className={`w-3.5 h-3.5 shrink-0 ${containsActiveTab ? 'text-indigo-400 font-extrabold' : 'text-slate-500'}`} />
                          <span className="truncate">{group.label}</span>
                        </div>
                        <ChevronDown className={`w-3 h-3 text-slate-500 transition-transform duration-200 ${isExpanded ? 'rotate-180' : 'rotate-0'}`} />
                      </button>

                      {isExpanded && (
                        <div className={`pl-2 mt-0.5 border-l space-y-0.5 ml-2.5 ${
                          appTheme === 'dark' ? 'border-slate-800' : 'border-slate-100'
                        }`}>
                          {groupVisibleItems.map((subItem) => {
                            const SubIcon = subItem.icon;
                            const isSubActive = activeTab === subItem.id;
                            return (
                              <button
                                key={subItem.id}
                                onClick={() => setActiveTab(subItem.id)}
                                className={`w-full text-left py-1 px-2 rounded text-[11px] font-semibold transition-all flex items-center space-x-1.5 cursor-pointer ${
                                  isSubActive 
                                    ? 'bg-indigo-600 text-white shadow-sm font-extrabold' 
                                    : appTheme === 'dark'
                                      ? 'text-slate-400 hover:bg-slate-800 hover:text-white'
                                      : 'text-slate-600 hover:bg-indigo-50 hover:text-slate-900'
                                }`}
                              >
                                <SubIcon className={`w-3 h-3 shrink-0 ${isSubActive ? 'text-white' : 'text-slate-500'}`} />
                                <span className="truncate">{subItem.label}</span>
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </React.Fragment>
                );
              });
            })()}
          </nav>

          <div className={`pt-4 border-t space-y-2 text-[10px] leading-tight px-2 rounded-xl p-2 select-none transition-colors ${
            appTheme === 'dark' ? 'border-slate-800 bg-slate-950 text-slate-300' : 'border-indigo-100 bg-indigo-50 text-slate-600'
          }`}>
            <div>
              <strong className={appTheme === 'dark' ? 'text-slate-100' : 'text-slate-900'}>{activeSchool.name}</strong> <br />
              <span className={`text-[9px] ${appTheme === 'dark' ? 'text-slate-400' : 'text-slate-600'}`}>Sostenedor: {activeSchool.corporation}</span> <br />
              <span className={`text-[9px] ${appTheme === 'dark' ? 'text-slate-400' : 'text-slate-600'}`}>Suscripción: Plan {activeSchool.subscriptionPlan}</span>
            </div>
          </div>
        </aside>
        )}

        {/* Action main content dashboard */}
        <main className="flex-1 overflow-y-auto p-6 md:p-8 space-y-6">
          
          
          {activeRole === 'Estudiante' && (
            <div className="bg-slate-100 border border-violet-200 border-l-4 border-l-violet-600 text-slate-800 p-4 rounded-2xl shadow-xs flex flex-col sm:flex-row justify-between items-center gap-4 animate-fade-in">
              <div className="flex items-center gap-3">
                <span className="text-2xl animate-pulse">🎓</span>
                <div>
                  <h4 className="font-extrabold text-sm mb-0.5 font-sans tracking-tight text-slate-900">Portal de Estudiante Simulado (Vista Alumno)</h4>
                  <p className="text-slate-600 text-[11px]">
                    Visualizando el ERP desde la perspectiva de <strong>{(Array.isArray(students) ? students : []).find(s => s.id === activeStudentId)?.name || 'Estudiante'}</strong>, nivel {(Array.isArray(students) ? students : []).find(s => s.id === activeStudentId)?.grade || 'N/A'}.
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[11px] text-slate-500 font-bold">Cambiar Alumno Emulado:</span>
                <select
                  value={activeStudentId}
                  onChange={(e) => setActiveStudentId(e.target.value)}
                  className="bg-white hover:bg-slate-50 text-slate-700 text-xs border border-slate-300 rounded-lg px-2.5 py-1.5 focus:outline-none focus:ring-2 focus:ring-indigo-400 font-bold cursor-pointer shadow-3xs"
                >
                  {students.filter(s => {
                    const matchEnroll = enrollmentList.find(e => e.id === s.id);
                    return matchEnroll && !matchEnroll.isDeleted && matchEnroll.status === 'Vigente';
                  }).map(s => (
                    <option key={s.id} value={s.id} className="bg-white text-slate-800">
                      {s.name} ({s.grade})
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}
          {activeRole === 'Apoderado' && (
            <div className="bg-slate-100 border border-violet-200 border-l-4 border-l-violet-600 text-slate-800 p-4 rounded-2xl shadow-xs flex flex-col sm:flex-row justify-between items-center gap-4 animate-fade-in">
              <div className="flex items-center gap-3">
                <span className="text-2xl animate-pulse">👪</span>
                <div>
                  <h4 className="font-extrabold text-sm mb-0.5 font-sans tracking-tight text-slate-900">Portal de Apoderado Simulado (Vista Tutor Legal)</h4>
                  <p className="text-slate-600 text-[11px]">
                    Visualizando el ERP desde la perspectiva del Tutor <strong>{(Array.isArray(students) ? students : []).find(s => s.id === activeStudentId)?.tutorName || 'Apoderado'}</strong>, asociado a <strong>{(Array.isArray(students) ? students : []).find(s => s.id === activeStudentId)?.name || 'Estudiante'}</strong> ({(Array.isArray(students) ? students : []).find(s => s.id === activeStudentId)?.grade || 'N/A'}).
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[11px] text-slate-500 font-bold">Cambiar Tutor Emulado:</span>
                <select
                  value={activeStudentId}
                  onChange={(e) => setActiveStudentId(e.target.value)}
                  className="bg-white hover:bg-slate-50 text-slate-700 text-xs border border-slate-300 rounded-lg px-2.5 py-1.5 focus:outline-none focus:ring-2 focus:ring-indigo-400 font-bold cursor-pointer shadow-3xs"
                >
                  {students.filter(s => {
                    const matchEnroll = enrollmentList.find(e => e.id === s.id);
                    return matchEnroll && !matchEnroll.isDeleted && matchEnroll.status === 'Vigente';
                  }).map(s => (
                    <option key={s.id} value={s.id} className="bg-white text-slate-800">
                      Tutor de: {s.name} ({s.tutorName})
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}
          {isCurrentModuleReadOnly() && (
            <div className="mb-4 bg-amber-50 border-l-4 border-amber-500 p-4 rounded-xl shadow-3xs text-left animate-slide-in">
              <div className="flex items-center gap-2">
                <span className="text-amber-600 text-lg">⚠️</span>
                <div>
                  <h5 className="text-[11.5px] font-extrabold text-amber-850 uppercase tracking-wide leading-none">Modo de Solo Lectura Activo</h5>
                  <p className="text-[10.5px] text-amber-700 mt-1 leading-normal">
                    Este módulo ha sido configurado en modo <strong>Solo Lectura</strong> por la Sostenedora del establecimiento. Usted puede visualizar y buscar registros, pero no tiene privilegios para guardar, eliminar o modificar los datos.
                  </p>
                </div>
              </div>
            </div>
          )}
          {renderTabContent()}
        </main>

      </div>

      {/* Premium Save Notification Toasts Pile */}
      {globalToasts.length > 0 && (
        <div 
          className="fixed bottom-6 right-6 z-[99999] flex flex-col gap-3 max-w-sm w-full pointer-events-none"
          id="global-feedback-toasts-tray"
        >
          {globalToasts.map((toast) => (
            <div
              key={toast.id}
              className="bg-slate-900 text-white p-4 rounded-2xl shadow-2xl border border-slate-700/80 flex items-start gap-2.5 pointer-events-auto animate-slide-in relative overflow-hidden backdrop-blur-md"
              style={{ contentVisibility: 'auto' }}
            >
              {/* Left Color strip indicators */}
              <div className="absolute top-0 left-0 bottom-0 w-1.5 bg-emerald-500" />
              
              <div className="bg-emerald-500/10 p-1.5 rounded-lg text-emerald-400 shrink-0 select-none">
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
              </div>

              <div className="space-y-0.5 text-left flex-1">
                <span className="font-extrabold text-[10.5px] text-slate-100 uppercase tracking-widest block font-sans">
                  {toast.title}
                </span>
                <p className="text-[10px] text-slate-350 leading-tight font-sans font-medium">
                  {toast.message}
                </p>
                <div className="text-[8px] text-slate-550 font-mono flex items-center gap-1 mt-0.5 select-none">
                  <span>Sincronizado con Éxito</span>
                  <span className="inline-block w-1 h-1 rounded-full bg-emerald-400 animate-pulse" />
                </div>
              </div>

              <button
                type="button"
                onClick={() => setGlobalToasts(prev => prev.filter(t => t.id !== toast.id))}
                className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition-colors cursor-pointer shrink-0"
                title="Cerrar"
                id={`btn-close-toast-${toast.id}`}
              >
                <X className="w-3.5 h-3.5" />
              </button>
              
              {/* Simple subtle running timer bar */}
              <div className="absolute bottom-0 left-1.5 right-0 h-0.5 bg-slate-800">
                <div className="bg-emerald-500 h-full animate-toast-progress" />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Support Chat Bubble for School Staff (No Estudiante / No Apoderado / No SaaSAdmin) */}
      {isLoggedIn && activeRole !== 'Estudiante' && activeRole !== 'Apoderado' && activeRole !== 'SaaSAdmin' && (
        <SupportChatBubble 
          workers={workers}
          currentUserName={currentUserName}
          activeSchool={activeSchool}
          currentWorkerId={currentWorkerId}
        />
      )}

      {/* Profile Editor Modal */}
      <ProfileEditModal
        isOpen={isProfileModalOpen}
        onClose={() => setIsProfileModalOpen(false)}
        currentUserEmail={currentUserEmail}
        currentUserName={currentUserName}
        activeRole={activeRole}
        workers={workers}
        setWorkers={setWorkers}
        enrollmentList={enrollmentList}
        setEnrollmentList={setEnrollmentList}
        students={students}
        setStudents={setStudents}
        setCurrentUserEmail={setCurrentUserEmail}
        setCurrentUserName={setCurrentUserName}
        appTheme={appTheme}
      />

    </div>
  );
}
