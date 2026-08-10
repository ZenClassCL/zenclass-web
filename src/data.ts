import { saveDocument } from './lib/api';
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
  SaasSchool,
  SaaSQuote,
  SaaSSubscriptionPayment,
  PriceCampaign,
  SubjectConfig
} from './types';

export const INITIAL_STUDENTS: Student[] = [];

export const INITIAL_TEACHERS: Teacher[] = [];


export const INITIAL_BILLING: BillingRecord[] = [];

export const INITIAL_SUBJECT_CONFIGS: SubjectConfig[] = [
  { id: 'SUB-1', name: 'Matemática', totalHours: 4, color: '#3b82f6' },
  { id: 'SUB-2', name: 'Lenguaje y Comunicación', totalHours: 4, color: '#ef4444' },
  { id: 'SUB-3', name: 'Inglés', totalHours: 4, color: '#8b5cf6' },
  { id: 'SUB-4', name: 'Ciencias Naturales', totalHours: 4, color: '#10b981' },
  { id: 'SUB-5', name: 'Historia y Geografía', totalHours: 4, color: '#f59e0b' },
  { id: 'SUB-6', name: 'Inserción Social', totalHours: 2, color: '#ec4899' },
  { id: 'SUB-7', name: 'Consumo y Calidad de Vida', totalHours: 2, color: '#06b6d4' },
  { id: 'SUB-8', name: 'Consejo de Curso y Orientación', totalHours: 1, color: '#64748b' }
];

export const INITIAL_ANNOUNCEMENTS: Announcement[] = [];

// Seed Workers Data
export const INITIAL_WORKERS: Worker[] = [];

// Seed Coexistence Records (Convivencia Escolar)
export const INITIAL_COEXISTENCE: CoexistenceRecord[] = [];

// Seed Superintendencia de Educación Financial Accountability Data (Rendición de Cuentas)
export const INITIAL_ACCOUNTABILITY: SuperintendenciaAccountability[] = [];

// Seed PIE Data
export const INITIAL_PIE: PIERecord[] = [];

// Seed Student enrollment list
export const INITIAL_MINEDUC_ENROLLMENT: MineducEnrollmentEntry[] = [];

// Seed Class digital book attendance & sessions log
export const INITIAL_ATTENDANCE_SESSIONS: ClassAttendanceSession[] = [];

// Seed App Client Invoices (Facturación para los apoderados o clientes de la institución)
export const INITIAL_CLIENT_BILLING: AppClientBilling[] = [];

// Load and Save helpers using standard storage
export function loadFromStorage<T>(key: string, defaultValue: T): T {
  try {
    const item = localStorage.getItem(key);
    if (!item) return defaultValue;
    const parsed = JSON.parse(item);
    if (parsed === null || parsed === undefined) return defaultValue;
    
    // Type checking guards
    if (Array.isArray(defaultValue) && !Array.isArray(parsed)) return defaultValue;
    if (!Array.isArray(defaultValue) && Array.isArray(parsed)) return defaultValue;
    if (typeof defaultValue !== typeof parsed) return defaultValue;
    
    return parsed;
  } catch (error) {
    console.warn('LocalStorage error, using default:', error);
    return defaultValue;
  }
}

export function saveToStorage<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    
    // Background synchronization with the server state for session safety across restarts
    if (typeof window !== 'undefined') {
      saveDocument('system_state', key, { value }).catch(err => {
        console.debug('Background state synchronization failed:', err);
      });
    }
  } catch (error) {
    console.error('Failed to save to localStorage:', error);
  }
}

// SaaS Central Administration Seed Data
export const UF_VALUE_CLP = 38250; // Reference value of 1 UF in Chile

export interface ModuleDetail {
  id: string;
  name: string;
  category: string;
  description: string;
}

export const SAAS_MODULES_LIST: ModuleDetail[] = [
  { id: 'mensajeria', name: 'Mensajería (Comunidad y comunicación)', category: 'Comunicación', description: 'Canales de comunicación institucional directos entre directivos, docentes, apoderados y estudiantes.' },
  { id: 'matricula', name: 'Matrículas (Matrículas Mineduc)', category: 'Administración', description: 'Registro foliado integrado con validación de RUN, vacantes y datos de apoderados.' },
  { id: 'librodigital', name: 'Libro de clases (respaldo)', category: 'Curricular', description: 'Respaldo electrónico del docente, asistencia diaria y actas de clases conforme a normativa.' },
  { id: 'entrada_salida', name: 'Libro de entrada/salida (Registro de firma, furgones, visitas/salidas)', category: 'Inspectoría', description: 'Control de ingresos y salidas del establecimiento para visitas, furgones escolares y firmas del personal.' },
  { id: 'justificativos', name: 'Justificativos médicos', category: 'Inspectoría', description: 'Gestión de justificaciones de asistencia, inasistencias y licencias médicas de alumnos.' },
  { id: 'pie', name: 'Integración PIE (Programa de Integración Escolar)', category: 'Apoyo', description: 'Trazabilidad de adecuaciones PACI, diagnósticos permanentes, transitorios e informes periódicos.' },
  { id: 'convivencia', name: 'Convivencia Escolar (Bitácoras de Convivencia)', category: 'Apoyo', description: 'Registro de bitácora de incidentes (Leve/Grave/Gravísimo), actas de mediación y protocolos RICE.' },
  { id: 'comunidad_directiva', name: 'Comunidad y directiva (Directiva de Apoderados)', category: 'Comunicación', description: 'Portal de coordinación para el Centro General de Padres, directiva de apoderados y asambleas.' },
  { id: 'superintendencia', name: 'Fiscalizaciones (Superintendencia / Rendición de Cuentas)', category: 'Finanzas', description: 'Módulo de fiscalización preventiva de la Superintendencia de Educación y rendición contable.' },
  { id: 'certificados', name: 'Certificados escolares (Certificados y documentos)', category: 'Administración', description: 'Generación digital y automatizada de certificados de alumno regular, notas y conducta.' },
  { id: 'access', name: 'Funcionarios (Docentes y personal)', category: 'Seguridad', description: 'Directorio y matriz granular de permisos y control de accesos para directivos, docentes y asistentes.' },
  { id: 'finanzas', name: 'Finanzas y rendición de cuentas (Recursos humanos, ingresos y subvenciones y Gabinete de gastos)', category: 'Finanzas', description: 'Control financiero integrado del establecimiento: recursos humanos, subvenciones del estado y control de gastos.' }
];

export const INITIAL_PRICE_CAMPAIGNS: PriceCampaign[] = [
  {
    id: "PLAN-ESTANDAR",
    name: "Plan Estándar",
    description: "La suite pedagógica esencial aprobada para la gestión curricular escolar regular.",
    isActive: true,
    startDate: "2026-03-01",
    endDate: "2027-02-28",
    planPriceUF: 5.8,
    modulePrices: {
      mensajeria: 1.0,
      matricula: 1.2,
      librodigital: 2.4,
      justificativos: 1.2
    },
    advantages: [
      "Mensajería y Comunicaciones Oficiales",
      "Libro de Clases Digital Oficial (MINEDUC)",
      "Gestión de Justificativos Médicos",
      "Soporte Técnico de Lunes a Viernes",
      "Respaldo de Datos en la Nube"
    ],
    benefits: [
      "Cumplimiento normativo base garantizado",
      "Ideal para escuelas de matrícula reducida",
      "Operación fluida en tablets y computadores"
    ]
  },
  {
    id: "PLAN-PRO",
    name: "Plan Pro",
    description: "Optimizado para establecimientos con foco en el clima de convivencia y programa PIE.",
    isActive: true,
    isRecommended: true,
    startDate: "2026-03-01",
    endDate: "2027-02-28",
    planPriceUF: 10.8,
    modulePrices: {
      mensajeria: 1.0,
      matricula: 1.5,
      librodigital: 2.5,
      justificativos: 1.0,
      pie: 2.0,
      convivencia: 1.5,
      comunidad_directiva: 1.3
    },
    advantages: [
      "Todo lo del Plan Estándar",
      "Bitácora RICE de Convivencia Escolar",
      "Módulo PIE PACI Decreto 83",
      "Coordinación de Comunidad y Apoderados",
      "Soporte Prioritario de Alta Velocidad",
      "Firma Digital Avanzada de Acta"
    ],
    benefits: [
      "Clima de convivencia escolar digitalizado",
      "Especialistas PIE y UTP coordinados",
      "Mayor agilidad en fiscalizaciones de aula"
    ]
  },
  {
    id: "PLAN-ULTRA",
    name: "Plan Ultra",
    description: "El ecosistema integral definitivo para grandes establecimientos con finanzas y control total.",
    isActive: true,
    startDate: "2026-03-01",
    endDate: "2027-02-28",
    planPriceUF: 20.0,
    modulePrices: {
      mensajeria: 1.0,
      matricula: 1.5,
      librodigital: 2.5,
      justificativos: 1.0,
      pie: 2.0,
      convivencia: 1.5,
      comunidad_directiva: 1.3,
      entrada_salida: 1.2,
      superintendencia: 2.0,
      certificados: 1.5,
      access: 1.5,
      finanzas: 3.0
    },
    advantages: [
      "Todo lo del Plan Pro",
      "Libro de Entrada/Salida de Vehículos/Visitas",
      "Módulo de Fiscalizaciones (Superintendencia)",
      "Finanzas y Rendición de Cuentas Completa",
      "Emisión de Certificados Digitales",
      "Gestión Completa de Funcionarios",
      "Soporte 24/7 y Ejecutivo Dedicado"
    ],
    benefits: [
      "Control financiero escolar de extremo a extremo",
      "Rendición de cuentas simplificada para sostenedores",
      "Gestión unificada de personal, accesos y comunidad"
    ]
  }
];

export const INITIAL_SAAS_SCHOOLS: SaasSchool[] = [];

export const INITIAL_SAAS_QUOTES: SaaSQuote[] = [];

export const INITIAL_SAAS_PAYMENTS: SaaSSubscriptionPayment[] = [];

export const INITIAL_ADMIN_HISTORY_LOGS = [];

export function calculateProRatedMonths(month: number): { monthsToPay: number; description: string; discountMonths: number; nextYearIncluded: boolean } {
  // month: 1 = Jan, 2 = Feb, 3 = Mar, 4 = Apr, 5 = May, 6 = Jun, 7 = Jul, 8 = Aug, 9 = Sep, 10 = Oct, 11 = Nov, 12 = Dic
  if (month === 3) {
    return { monthsToPay: 12, discountMonths: 0, nextYearIncluded: false, description: "Período Marzo a Febrero completo (12 meses de servicio, valor anual total)" };
  } else if (month === 4) {
    return { monthsToPay: 11, discountMonths: 1, nextYearIncluded: false, description: "Contratación en Abril. Descuento de 1 mes (Paga 11 de 12 meses)" };
  } else if (month === 5) {
    return { monthsToPay: 10, discountMonths: 2, nextYearIncluded: false, description: "Contratación en Mayo. Descuento de 2 meses (Paga 10 de 12 meses)" };
  } else if (month === 6) {
    return { monthsToPay: 9, discountMonths: 3, nextYearIncluded: false, description: "Contratación en Junio. Descuento de 3 meses (Paga 9 de 12 meses)" };
  } else if (month === 7) {
    return { monthsToPay: 8, discountMonths: 4, nextYearIncluded: false, description: "Contratación en Julio. Descuento de 4 meses (Paga 8 de 12 meses)" };
  } else if (month === 8) {
    return { monthsToPay: 7, discountMonths: 5, nextYearIncluded: false, description: "Contratación en Agosto. Descuento de 5 meses (Paga 7 de 12 meses)" };
  } else if (month === 9) {
    return { monthsToPay: 18, discountMonths: 0, nextYearIncluded: true, description: "Contratación tardía (Septiembre). Incluye 6 meses restantes del año actual + 12 meses del año siguiente completo (Total: 18 meses)" };
  } else if (month === 10) {
    return { monthsToPay: 17, discountMonths: 0, nextYearIncluded: true, description: "Contratación tardía (Octubre). Incluye 5 meses restantes del año actual + 12 meses del año siguiente completo (Total: 17 meses)" };
  } else if (month === 11) {
    return { monthsToPay: 16, discountMonths: 0, nextYearIncluded: true, description: "Contratación tardía (Noviembre). Incluye 4 meses restantes del año actual + 12 meses del año siguiente completo (Total: 16 meses)" };
  } else if (month === 12) {
    return { monthsToPay: 15, discountMonths: 0, nextYearIncluded: true, description: "Contratación tardía (Diciembre). Incluye 3 meses restantes del año actual + 12 meses del año siguiente completo (Total: 15 meses)" };
  } else if (month === 1) {
    return { monthsToPay: 14, discountMonths: 0, nextYearIncluded: true, description: "Contratación tardía (Enero). Incluye 2 meses restantes del año actual + 12 meses del año siguiente completo (Total: 14 meses)" };
  } else { // February (2)
    return { monthsToPay: 13, discountMonths: 0, nextYearIncluded: true, description: "Contratación tardía (Febrero). Incluye 1 mes restante del año actual + 12 meses del año siguiente completo (Total: 13 meses)" };
  }
}
