import React, { useState, useEffect } from 'react';
import { UserRole } from '../types';
import { 
  ShieldCheck, 
  Settings, 
  Users, 
  UserCheck, 
  Award, 
  FileText, 
  Building, 
  Clock, 
  Lock, 
  Unlock, 
  Save, 
  Info, 
  Sparkles, 
  School, 
  Activity, 
  ChevronRight,
  ShieldAlert,
  GraduationCap,
  MessageSquare,
  ShieldQuestion,
  ToggleLeft,
  ToggleRight
} from 'lucide-react';

interface SaaSProfilePermissionsViewProps {
  rolePermissions: { [key in UserRole]: string[] };
  setRolePermissions: React.Dispatch<React.SetStateAction<{ [key in UserRole]: string[] }>>;
}

type ProfileCategory = 'colegio' | 'alumnos' | 'apoderados' | 'porteria' | 'saas';

interface DetailedConfig {
  role: UserRole;
  configKey: string;
  label: string;
  description: string;
  enabled: boolean;
  category: 'academico' | 'administrativo' | 'seguridad' | 'comunicacion';
}

const DEFAULT_DETAILED_CONFIGS: DetailedConfig[] = [
  // COLEGIO - DIRECTOR & SOSTENEDOR & STAFF
  { role: 'Director', configKey: 'canEditGrades', label: 'Modificar Notas e Historial Académico', description: 'Permite editar calificaciones directas y promedios finales en el libro digital.', enabled: true, category: 'academico' },
  { role: 'Director', configKey: 'canCloseSchoolYear', label: 'Ejecutar Cierre de Año Escolar', description: 'Habilita la acción de cierre lectivo oficial y egreso ministerial.', enabled: true, category: 'administrativo' },
  { role: 'Director', configKey: 'canManageSaaSContract', label: 'Ver y Editar Contrato de Suscripción Central', description: 'Acceso a la visualización y renegociación del plan contratado con ZenClass.', enabled: true, category: 'administrativo' },
  { role: 'Director', configKey: 'canApproveJustificaciones', label: 'Aprobar o Rechazar Justificativos Médicos', description: 'Habilita la validación formal de justificativos adjuntos por apoderados.', enabled: true, category: 'administrativo' },
  { role: 'Director', configKey: 'canViewInterviews', label: 'Acceder a Bitácoras de Entrevistas de Convivencia', description: 'Acceso total a bitácoras confidenciales, actas y antecedentes civiles en Convivencia.', enabled: true, category: 'academico' },
  { role: 'Director', configKey: 'canApplySanctions', label: 'Aplicar Medidas Disciplinarias o Sanciones', description: 'Autorización para decretar suspensiones y medidas remediales reguladas.', enabled: true, category: 'seguridad' },
  { role: 'Director', configKey: 'canAuditLogs', label: 'Revisar Bitácora de Auditoría del Sistema', description: 'Permite inspeccionar logs de cambios de todos los usuarios y acciones del RBD.', enabled: true, category: 'seguridad' },
  { role: 'Director', configKey: 'canManageStaff', label: 'Asignar Roles y Cargar Contratos de Funcionarios', description: 'Permite dar de alta personal escolar, asignar remuneraciones brutos y contratos.', enabled: true, category: 'administrativo' },
  { role: 'Director', configKey: 'canConfigureCalendar', label: 'Definir Modalidades de Calendario y Feriados', description: 'Habilita la edición de semanas lectivas, vacaciones de invierno y feriados locales.', enabled: true, category: 'administrativo' },
  { role: 'Director', configKey: 'canEditHorarios', label: 'Diseñar y Publicar Bloques de Horarios de Clases', description: 'Acceso a la asignación de docentes por asignatura e inspectores en recreos.', enabled: true, category: 'academico' },

  { role: 'Sostenedor', configKey: 'canEditGrades', label: 'Modificar Notas e Historial Académico', description: 'Permite editar calificaciones directas y promedios finales en el libro digital.', enabled: true, category: 'academico' },
  { role: 'Sostenedor', configKey: 'canCloseSchoolYear', label: 'Ejecutar Cierre de Año Escolar', description: 'Habilita la acción de cierre lectivo oficial y egreso ministerial.', enabled: true, category: 'administrativo' },
  { role: 'Sostenedor', configKey: 'canManageSaaSContract', label: 'Ver y Editar Contrato de Suscripción Central', description: 'Acceso a la visualización y renegociación del plan contratado con ZenClass.', enabled: true, category: 'administrativo' },
  { role: 'Sostenedor', configKey: 'canApproveJustificaciones', label: 'Aprobar o Rechazar Justificativos Médicos', description: 'Habilita la validación formal de justificativos adjuntos por apoderados.', enabled: true, category: 'administrativo' },
  { role: 'Sostenedor', configKey: 'canViewInterviews', label: 'Acceder a Bitácoras de Entrevistas de Convivencia', description: 'Acceso total a bitácoras confidenciales, actas y antecedentes civiles en Convivencia.', enabled: true, category: 'academico' },
  { role: 'Sostenedor', configKey: 'canApplySanctions', label: 'Aplicar Medidas Disciplinarias o Sanciones', description: 'Autorización para decretar suspensiones y medidas remediales reguladas.', enabled: true, category: 'seguridad' },
  { role: 'Sostenedor', configKey: 'canAuditLogs', label: 'Revisar Bitácora de Auditoría del Sistema', description: 'Permite inspeccionar logs de cambios de todos los usuarios y acciones del RBD.', enabled: true, category: 'seguridad' },
  { role: 'Sostenedor', configKey: 'canManageStaff', label: 'Asignar Roles y Cargar Contratos de Funcionarios', description: 'Permite dar de alta personal escolar, asignar remuneraciones brutos y contratos.', enabled: true, category: 'administrativo' },

  { role: 'UTP', configKey: 'canEditGrades', label: 'Modificar Notas e Historial Académico', description: 'Permite editar calificaciones directas y promedios en el libro.', enabled: true, category: 'academico' },
  { role: 'UTP', configKey: 'canEditHorarios', label: 'Diseñar y Publicar Bloques de Horarios de Clases', description: 'Habilita el generador y optimizador inteligente de horas pedagógicas.', enabled: true, category: 'academico' },
  { role: 'UTP', configKey: 'canApproveJustificaciones', label: 'Aprobar o Rechazar Justificativos', description: 'Permite validar licencias por inasistencias en evaluaciones.', enabled: false, category: 'administrativo' },

  { role: 'Profesor', configKey: 'canEditGrades', label: 'Ingresar Notas de sus Asignaturas', description: 'Habilita la carga de notas al libro digital en módulos asignados.', enabled: true, category: 'academico' },
  { role: 'Profesor', configKey: 'canApproveJustificaciones', label: 'Aprobar o Justificar Médicos', description: 'Permite archivar justificantes locales directamente en su sala virtual.', enabled: false, category: 'administrativo' },
  { role: 'Profesor', configKey: 'canViewInterviews', label: 'Ver Hoja de Vida de sus Alumnos', description: 'Acceso a anotaciones previas y bitácora escolar no reservada.', enabled: true, category: 'academico' },

  { role: 'Convivencia', configKey: 'canViewInterviews', label: 'Acceder a Bitácoras de Entrevistas de Convivencia', description: 'Permite redactar actas e iniciar mediaciones oficiales de convivencia.', enabled: true, category: 'academico' },
  { role: 'Convivencia', configKey: 'canApplySanctions', label: 'Aplicar Medidas Disciplinarias o Sanciones', description: 'Habilita la aplicación de protocolos de Aula Segura regulados por SIES.', enabled: true, category: 'seguridad' },

  // ASISTENTE DE LA EDUCACIÓN
  { role: 'Asistente', configKey: 'canEditGrades', label: 'Modificar Notas e Historial Académico', description: 'Permite editar calificaciones directas en casos de fuerza mayor con firma digital.', enabled: false, category: 'academico' },
  { role: 'Asistente', configKey: 'canApproveJustificaciones', label: 'Aceptar Justificaciones con Licencias Médicas', description: 'Permite aprobar inasistencias en el módulo de justificaciones para descargar presión administrativa.', enabled: true, category: 'administrativo' },
  { role: 'Asistente', configKey: 'canViewInterviews', label: 'Ver Hoja de Vida Escolar de los Alumnos', description: 'Acceso a anotaciones leves de convivencia y registros de inspectoría.', enabled: true, category: 'academico' },
  { role: 'Asistente', configKey: 'canRegisterVisitor', label: 'Registrar Visitas y Accesos Locales', description: 'Habilita la creación de fichas de visitas en la portería del establecimiento.', enabled: true, category: 'seguridad' },

  // ALUMNOS
  { role: 'Estudiante', configKey: 'canViewPeerGrades', label: 'Ver Promedios Generales del Curso', description: 'Habilita acceso a la visualización estadística comparativa del aula.', enabled: false, category: 'academico' },
  { role: 'Estudiante', configKey: 'canRequestCertificates', label: 'Auto-solicitar Certificados de Alumno Regular', description: 'Habilita generación de certificado en PDF con firma digital qr inmediata.', enabled: true, category: 'administrativo' },
  { role: 'Estudiante', configKey: 'canViewSelfAccessLogs', label: 'Revisar su Historial de Accesos y Entradas', description: 'Gráfico interactivo de marcas de entrada/salida peatonal generados por portería.', enabled: true, category: 'seguridad' },
  { role: 'Estudiante', configKey: 'canSubmitJustification', label: 'Presentar Justificación Médica Local', description: 'Permite subir archivos en formato imagen o pdf detallando licencias directas.', enabled: false, category: 'administrativo' },
  { role: 'Estudiante', configKey: 'canPostDiarioMural', label: 'Publicar Anuncios en Diario Mural Estudiantil', description: 'Habilita la publicación de boletines estudiantiles sujetos a aprobación de UTP.', enabled: false, category: 'comunicacion' },

  // APODERADOS
  { role: 'Apoderado', configKey: 'canViewPaymentPortal', label: 'Ingresar a Pasarela de Pago de Mensualidades', description: 'Habilita pagos en línea con WebPay y descarga comprobantes fiscales.', enabled: true, category: 'administrativo' },
  { role: 'Apoderado', configKey: 'canRequestCertificates', label: 'Descargar Certificados Digitales Oficiales', description: 'Permite descargar certificados académicos de sus pupilos.', enabled: true, category: 'administrativo' },
  { role: 'Apoderado', configKey: 'canEditStudentCoexistence', label: 'Ver Firma de Compromisos de Convivencia', description: 'Permite aceptar digitalmente los planes de seguimiento y compromisos.', enabled: true, category: 'comunicacion' },
  { role: 'Apoderado', configKey: 'canSubmitTutorJustification', label: 'Registrar Licencias Médicas para su Pupilo', description: 'Habilita cargar licencias y avisar anticipadamente inasistencias.', enabled: true, category: 'administrativo' },
  { role: 'Apoderado', configKey: 'canViewAttendanceLogs', label: 'Seguimiento de Portería en Tiempo Real', description: 'Envía alertas y notifica la hora exacta del ingreso fáctico del pupilo.', enabled: true, category: 'seguridad' },

  // PORTERIA
  { role: 'Portero', configKey: 'canOverwriteScan', label: 'Sobre-escribir Registro Manual / Sin QR', description: 'Autoriza el ingreso manual digitando el RUT en el terminal si extraviaron el carnet.', enabled: true, category: 'seguridad' },
  { role: 'Portero', configKey: 'canRegisterVisitor', label: 'Matricular Visitas Externas y Contratistas', description: 'Formulario rápido para registrar cédulas y motivos de visitas corporativas.', enabled: true, category: 'seguridad' },
  { role: 'Portero', configKey: 'canGenerateBlockList', label: 'Alertas de Convivencia y Restricciones de Retiro', description: 'Emite una pantalla roja instantánea si el tutor tiene restricciones judiciales de retiro.', enabled: true, category: 'seguridad' },
  { role: 'Portero', configKey: 'canApproveLeaving', label: 'Aprobar Salidas por Retiro Anticipado Autorizado', description: 'Visualiza la notificación del apoderado y confirma la salida del alumno del establecimiento.', enabled: true, category: 'seguridad' },
  { role: 'Portero', configKey: 'canViewStatsDash', label: 'Ver Métricas del Flujo Peatonal por Horas', description: 'Habilita gráficos de congestión matinal para programar refuerzo de inspectores y pórticos.', enabled: true, category: 'academico' },

  // SAAS ADMIN (CONSOLA CENTRAL)
  { role: 'SaaSAdmin', configKey: 'canConfigureGlobalPricing', label: 'Modificar Lista de Precios Base y Tarifas UF', description: 'Autorización para alterar los costos UF unitarios por alumno y módulo.', enabled: true, category: 'administrativo' },
  { role: 'SaaSAdmin', configKey: 'canApproveNewSchools', label: 'Aprobar e Incorporar Colegios al Ecosistema', description: 'Habilita la activación formal de solicitudes de demo o contratos en espera.', enabled: true, category: 'administrativo' },
  { role: 'SaaSAdmin', configKey: 'canToggleSchoolSuspension', label: 'Suspender o Reactivar Cuentas de Colegios (Bloqueo de RBD)', description: 'Botón de parada de emergencia que incomunica los accesos de un colegio deudor.', enabled: true, category: 'seguridad' },
  { role: 'SaaSAdmin', configKey: 'canRespondSaaSTickets', label: 'Responder Tickets y Mensajes de Soporte Técnico', description: 'Habilita la interacción directa en el buzón central ZenSupport.', enabled: true, category: 'comunicacion' },
  { role: 'SaaSAdmin', configKey: 'canEditSaaSWorkers', label: 'Administrar Analistas y Trabajadores ZenClass', description: 'Permite invitar nuevos administradores técnicos al backoffice del SaaS.', enabled: true, category: 'seguridad' }
];

export default function SaaSProfilePermissionsView({ rolePermissions, setRolePermissions }: SaaSProfilePermissionsViewProps) {
  const [activeCategory, setActiveCategory] = useState<ProfileCategory>('colegio');
  const [selectedRole, setSelectedRole] = useState<UserRole>('Director');
  const [searchQuery, setSearchQuery] = useState('');
  const [detailedConfigs, setDetailedConfigs] = useState<DetailedConfig[]>(() => {
    const saved = localStorage.getItem('school_role_detailed_configs_v1');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error("Error reading school_role_detailed_configs_v1, fallback", e);
      }
    }
    return DEFAULT_DETAILED_CONFIGS;
  });

  const [toast, setToast] = useState<string | null>(null);

  const showSuccessToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  // Categories details
  const categoriesList: { id: ProfileCategory; label: string; icon: any; count: number }[] = [
    { id: 'colegio', label: 'Perfiles Colegio (Personal)', icon: School, count: 8 },
    { id: 'alumnos', label: 'Alumnos (Estudiantes)', icon: Users, count: 1 },
    { id: 'apoderados', label: 'Apoderados (Tutores)', icon: Award, count: 1 },
    { id: 'porteria', label: 'Portería & Auxiliares', icon: UserCheck, count: 1 },
    { id: 'saas', label: 'Administración SaaS', icon: Building, count: 1 }
  ];

  // Role selections grouped by category
  const getRolesByCategory = (cat: ProfileCategory): UserRole[] => {
    switch (cat) {
      case 'colegio':
        return ['Sostenedor', 'Director', 'UTP', 'Finanzas', 'Profesor', 'EspecialistaPIE', 'Convivencia', 'Asistente'];
      case 'alumnos':
        return ['Estudiante'];
      case 'apoderados':
        return ['Apoderado'];
      case 'porteria':
        return ['Portero'];
      case 'saas':
        return ['SaaSAdmin'];
      default:
        return [];
    }
  };

  // Keep selected role synced when category changes
  useEffect(() => {
    const roles = getRolesByCategory(activeCategory);
    if (roles.length > 0 && !roles.includes(selectedRole)) {
      setSelectedRole(roles[0]);
    }
  }, [activeCategory]);

  // Modules catalog grouped for clean toggle matrix
  const modulesCatalog = [
    {
      group: 'Módulos Core y Académicos',
      description: 'Acceso a las vistas lectivas principales y control de matrícula',
      items: [
        { id: 'dashboard', label: '📊 Dashboard Ejecutivo', desc: 'Resumen gerencial de asistencias y cobros.' },
        { id: 'matricula-lista', label: '📄 Directorio de Alumnos', desc: 'Búsqueda de matrículas de alumnos por curso.' },
        { id: 'matricula-estadisticas', label: '📈 Estadísticas de Matrícula', desc: 'Métricas comparativas del alumnado.' },
        { id: 'matricula-importar', label: '📤 Importación y Exportación', desc: 'Carga masiva de estudiantes mediante CSV mINEDLaB.' },
        { id: 'matricula-nueva', label: '➕ Inscripción Matrícula Nueva', desc: 'Formulario de registro inicial de estudiantes.' },
        { id: 'librodigital', label: '📚 Libro de Clases Respaldo', desc: 'Notas parciales, asistencia oficial y hoja de vida.' },
        { id: 'pie', label: '🧩 Programa de Integración PIE', desc: 'Fichas psicoeducativas Decreto 83 y especialistas.' }
      ]
    },
    {
      group: 'Servicios de Apoyo Escolar',
      description: 'Herramientas de soporte operativo diarios',
      items: [
        { id: 'school-certificates', label: '🖨️ Certificados Escolares', desc: 'Módulo para emitir certificados oficiales con firma QR.' },
        { id: 'attendance-calendar', label: '📅 Asistencia & Calendario', desc: 'Visualización calendarizada de feriados y firmas diarias.' },
        { id: 'justificativos', label: '📝 Justificativos Médicos', desc: 'Gestión y carga de inasistencias justificadas.' },
        { id: 'convivencia', label: '⚖️ Convivencia Escolar', desc: 'Formulario de incidencias, mediaciones y actas oficiales.' },
        { id: 'superintendencia', label: '🏛️ SISREC Rendición Cuentas', desc: 'Cruce de facturas SEP/PIE/General Mineduc.' },
        { id: 'facturacion', label: '💵 Subvenciones e Ingresos', desc: 'Finanzas, cobros recurrentes y conciliación bancaria.' },
        { id: 'consejo-curso', label: '👥 Consejo de Curso', desc: 'Gestión de actas, directivas estudiantiles y actividades de consejo.' },
        { id: 'directiva-apoderados', label: '🤝 Directiva de Apoderados', desc: 'Gestión de reuniones, directivas de padres y actas del centro de padres.' }
      ]
    },
    {
      group: 'Comunicaciones y Portería',
      description: 'Canales de información con la comunidad y control de accesos',
      items: [
        { id: 'comunicaciones', label: '✉️ Centro de Comunicaciones', desc: 'Mensajes, notificaciones push, avisos y diario mural.' },
        { id: 'access-control-qr', label: '🔒 Registro Peatonal QR', desc: 'Terminal para escanear accesos de alumnos y personal.' },
        { id: 'reportes', label: '📋 Reportes de Flujo', desc: 'Reportes de inasistencia matinal automatizados.' },
        { id: 'credentials', label: '💳 Credenciales de PVC', desc: 'Generador y exportación PDF imprimible para tarjetas con chip/QR.' },
        { id: 'access', label: '👥 Funcionarios y Trabajadores', desc: 'Ficha de RRHH, permisos especiales y liquidaciones.' }
      ]
    },
    {
      group: 'Configuraciones de Establecimiento',
      description: 'Parámetros técnicos de operación local',
      items: [
        { id: 'colegio-parametros', label: '📋 Ficha del Establecimiento', desc: 'Configuración de RBD, dirección, logo y modalidad.' },
        { id: 'colegio-config-cursos', label: '🏫 Configuración de Cursos', desc: 'Planificación anual de niveles, asignación de profesores jefes y vacantes.' },
        { id: 'colegio-dashboard-config', label: '⚙️ Configuración Dashboard', desc: 'Habilitación de KPIs en pestaña inicial.' },
        { id: 'colegio-calendario-escolar', label: '📅 Calendario Escolar', desc: 'Bases de feriados y suspensión de clases local.' },
        { id: 'horarios-config', label: '⏰ Horarios de Clases', desc: 'Fijación de jornada para cursos y profesores.' },
        { id: 'colegio-suscripcion', label: '💳 Suscripción ZenClass', desc: 'Estado del contrato ZenClass de la escuela.' },
        { id: 'colegio-mensajeria', label: '✉️ Config. Mensajería', desc: 'Parámetros del motor SMS y correos por inasistencia.' },
        { id: 'colegio-control-acceso', label: '🔒 Config. Control de Acceso', desc: 'Definición de horas pico, alarmas y bloqueos de egreso.' },
        { id: 'colegio-config-rrhh', label: '👥 Config. Recursos Humanos', desc: 'Cargos de funcionarios y asignaciones provisionales.' },
        { id: 'colegio-convivencia', label: '🤝 Config. Convivencia Escolar', desc: 'Articulados del reglamento de convivencia local, Ley 20.536.' },
        { id: 'colegio-cierre', label: '🎓 Cierre de Año Escolar', desc: 'Archivado e histórico de datos para nuevo año académico.' },
        { id: 'colegio-auditoria', label: '🕒 Historial y Auditoría', desc: 'Trazabilidad y logs del establecimiento.' }
      ]
    }
  ];

  const saasModulesCatalog = [
    {
      group: 'Consola Operativa SaaS',
      description: 'Herramientas de gestión y cotizaciones de establecimientos',
      items: [
        { id: 'saas-admin-colegios', label: '🏫 Gestión de Colegios', desc: 'Registro y estado de colegios interconectados.' },
        { id: 'saas-admin-cotizaciones', label: '📝 Cotizaciones y Prospectos', desc: 'Control de leads y propuestas comerciales emitidas.' },
        { id: 'saas-admin-cobros', label: '💵 Conciliación de Pagos', desc: 'Monitoreo de transferencias y WebPay de membresías.' },
        { id: 'saas-admin-facturacion', label: '🧾 Facturación del Servicio', desc: 'Historial de facturas recurrentes y cobros del SaaS.' }
      ]
    },
    {
      group: 'Planes, Campañas y Canales',
      description: 'Parámetros comerciales y de soporte técnico centralizado',
      items: [
        { id: 'saas-admin-campanas', label: '🏷️ Campañas de Precios', desc: 'Gestor de promociones temporales y descuentos en UF.' },
        { id: 'saas-admin-mensajeria', label: '🔔 Boletines y Mensajes', desc: 'Notificaciones push y comunicados masivos a sostenedores.' },
        { id: 'saas-admin-contratos', label: '🤝 Auditoría de Contratos', desc: 'Revisión y firmas de contratos de licenciamiento.' }
      ]
    },
    {
      group: 'Administración Interna ZenClass',
      description: 'Recursos Humanos y parámetros globales del SaaS',
      items: [
        { id: 'saas-admin-trabajadores', label: '👥 Personal y Analistas', desc: 'Ficha de trabajadores del corporativo ZenClass.' },
        { id: 'saas-admin-dashboard-config', label: '⚙️ Configuración de Widgets', desc: 'Administración de gráficos y KPI del backoffice.' },
        { id: 'saas-admin-parametros', label: '🌐 Parámetros Centrales', desc: 'Definición de valores de la UF y constantes técnicas.' },
        { id: 'saas-admin-perfiles', label: '💎 Perfiles y Permisos', desc: 'Control de accesos para la consola central de ZenClass.' }
      ]
    }
  ];

  const activeModulesCatalog = selectedRole === 'SaaSAdmin' ? saasModulesCatalog : modulesCatalog;

  // Helper inside loop - checks if module is currently enabled for selected role
  const isModuleEnabled = (modId: string): boolean => {
    return (rolePermissions[selectedRole] || []).includes(modId);
  };

  // Toggle module on/off in App-level state
  const handleToggleModule = (modId: string) => {
    const currentEnabled = rolePermissions[selectedRole] || [];
    let updated: string[];

    if (currentEnabled.includes(modId)) {
      // Sostener acceso mínimo al switch central para evitar bloqueos drásticos inadvertidos
      if (modId === 'dashboard' && selectedRole === 'Director') {
        alert('⚠️ El Dashboard Principal es requerido para mantener el loop administrativo básico.');
        return;
      }
      updated = currentEnabled.filter(id => id !== modId);
    } else {
      updated = [...currentEnabled, modId];
    }

    setRolePermissions(prev => {
      const copy = { ...prev };
      copy[selectedRole] = updated;
      return copy;
    });

    showSuccessToast(`Módulo "${modId}" actualizado para perfil ${selectedRole}`);
  };

  // Toggle sub-configuration on/off inside state and localStorage
  const handleToggleDetailedConfig = (configKey: string) => {
    const updated = detailedConfigs.map(c => {
      if (c.role === selectedRole && c.configKey === configKey) {
        return { ...c, enabled: !c.enabled };
      }
      return c;
    });

    setDetailedConfigs(updated);
    localStorage.setItem('school_role_detailed_configs_v1', JSON.stringify(updated));
    showSuccessToast(`Configuración detallada actualizada para perfil ${selectedRole}`);
  };

  // Restores all defaults to values
  const handleResetToDefaults = () => {
    if (confirm('🚨 ¿Está seguro de restablecer todas las configuraciones detalladas y módulos a los valores oficiales de fábrica de ZenClass? Se perderán las modificaciones personalizadas.')) {
      setDetailedConfigs(DEFAULT_DETAILED_CONFIGS);
      localStorage.removeItem('school_role_detailed_configs_v1');
      
      // Reset main role permissions back to default hardcoded configurations
      localStorage.removeItem('school_role_permissions');
      // Trigger page sync or let state self-initialize
      showSuccessToast('¡Ajustes de fábrica restablecidos con éxito!');
      setTimeout(() => {
        window.location.reload();
      }, 500);
    }
  };

  // Enable all visible modules in a specific category for speed
  const handleEnableAllGroupModules = (moduleIds: string[]) => {
    const currentEnabled = rolePermissions[selectedRole] || [];
    const combined = Array.from(new Set([...currentEnabled, ...moduleIds]));
    
    setRolePermissions(prev => {
      const copy = { ...prev };
      copy[selectedRole] = combined;
      return copy;
    });
    
    showSuccessToast('Todos los módulos de la categoría habilitados');
  };

  // Disable all modules in a group for speed
  const handleDisableAllGroupModules = (moduleIds: string[]) => {
    const currentEnabled = rolePermissions[selectedRole] || [];
    // Protect certain critical elements
    const filteredModuleIds = selectedRole === 'Director' ? moduleIds.filter(id => id !== 'dashboard') : moduleIds;
    const updated = currentEnabled.filter(id => !filteredModuleIds.includes(id));
    
    setRolePermissions(prev => {
      const copy = { ...prev };
      copy[selectedRole] = updated;
      return copy;
    });
    
    showSuccessToast('Módulos de la categoría deshabilitados');
  };

  // Filter detailed sub-configs for active role
  const currentRoleDetailedConfigs = detailedConfigs.filter(c => c.role === selectedRole);

  return (
    <div className="relative bg-white p-6 rounded-2xl border border-slate-100 shadow-sm space-y-6 text-left select-none text-slate-800">
      
      {/* SUCCESS TOAST FLOATING */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-[1000] animate-bounce-short">
          <div className="bg-slate-900 border border-slate-800 text-white font-bold p-3 px-5 rounded-xl shadow-2xl flex items-center gap-2">
            <span className="text-emerald-400">✨</span>
            <p className="text-[11px] leading-relaxed font-sans">{toast}</p>
          </div>
        </div>
      )}

      {/* HEADER SECTION */}
      <div className="border-b pb-4 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h3 className="font-extrabold text-slate-900 text-lg flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-indigo-600" />
            <span>Matriz Avanzada de Perfiles, Módulos y Accesos</span>
          </h3>
          <p className="text-slate-500 text-[11px] md:max-w-2xl">
            Configure con exactitud a qué pestañas (módulos) y a qué funciones operacionales críticas de los módulos (configuraciones detalladas) tienen acceso los distintos roles de los establecimientos.
          </p>
        </div>
        <button 
          onClick={handleResetToDefaults}
          className="text-[10px] bg-red-50 hover:bg-red-100 text-red-700 font-extrabold border border-red-150 p-2 rounded-xl transition-all flex items-center gap-1 shrink-0 cursor-pointer uppercase tracking-wider"
        >
          <ShieldAlert className="w-3.5 h-3.5" />
          <span>Restablecer de Fábrica</span>
        </button>
      </div>

      {/* CATEGORY TABS SELECTOR */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2 bg-slate-50 p-1.5 rounded-2xl border border-slate-150">
        {categoriesList.map((cat) => {
          const Icon = cat.icon;
          const isActive = activeCategory === cat.id;
          return (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl font-bold text-xs transition-all cursor-pointer ${
                isActive 
                  ? 'bg-white text-indigo-700 shadow-sm border border-slate-200' 
                  : 'text-slate-500 hover:text-slate-900 hover:bg-white/50'
              }`}
            >
              <Icon className={`w-4 h-4 ${isActive ? 'text-indigo-600' : 'text-slate-400'}`} />
              <div className="text-center min-w-0">
                <p className="font-extrabold truncate leading-none">{cat.label.split(' ')[0]}</p>
                <span className="text-[8px] text-slate-400 font-normal">{cat.label.substring(cat.label.indexOf(' ') + 1)}</span>
              </div>
            </button>
          );
        })}
      </div>

      {/* DETAILED LAYOUT GRID WITH ROLES SIDEBAR & CENTER PERMISSIONS ACCESSED */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* LEFT COLUMN: ACTIVE ROLES MENU */}
        <div className="lg:col-span-3 space-y-3.5">
          <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200">
            <span className="text-[10px] text-slate-400 font-bold block uppercase tracking-wider mb-2">Seleccione Perfil / Rol</span>
            
            <div className="space-y-1.5 max-h-[350px] overflow-y-auto pr-1">
              {getRolesByCategory(activeCategory).map((r) => {
                const isActive = selectedRole === r;
                return (
                  <button
                    key={r}
                    onClick={() => setSelectedRole(r)}
                    className={`w-full text-left p-3 rounded-xl transition-all flex items-center justify-between border group cursor-pointer ${
                      isActive 
                        ? 'bg-indigo-600 border-indigo-500 text-white shadow-md font-black shadow-indigo-100' 
                        : 'bg-white border-slate-200 hover:bg-slate-50 hover:border-slate-300 text-slate-700 font-bold'
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="text-xs truncate">{r}</p>
                      <p className={`text-[9px] font-medium leading-none mt-0.5 ${isActive ? 'text-indigo-200' : 'text-slate-400'}`}>
                        {rolePermissions[r]?.length || 0} módulos habilitados
                      </p>
                    </div>
                    <ChevronRight className={`w-3.5 h-3.5 shrink-0 transition-transform ${isActive ? 'text-white translate-x-1' : 'text-slate-400 group-hover:translate-x-0.5'}`} />
                  </button>
                );
              })}
            </div>
          </div>

          {/* ACTIVE RULE CARD CONTEXT */}
          <div className="bg-indigo-50/50 p-4 rounded-xl border border-indigo-150 space-y-2">
            <h5 className="font-extrabold text-indigo-900 text-xs flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
              <span>Resumen Perfil {selectedRole}</span>
            </h5>
            <p className="text-[10px] text-indigo-850 leading-relaxed font-sans">
              Los cambios guardados aplicarán de inmediato para todo funcionario, alumno o apoderado cargado bajo el rol <strong>"{selectedRole}"</strong> en todos los colegios interconectados de la plataforma.
            </p>
          </div>
        </div>

        {/* RIGHT AREA: THE TWO MODULES & DETAILED SUB-CONFIGS TABS MATRIX */}
        <div className="lg:col-span-9 space-y-6">
          
          <div className="bg-slate-50 p-1 rounded-xl border border-slate-200 inline-flex flex-wrap text-[10px] uppercase font-extrabold tracking-wider mb-2">
            <span className="bg-indigo-600 text-white px-3 py-1.5 rounded-lg">Ficha de Configuración de {selectedRole}</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
            
            {/* PANELS 1: TABS / MODULES VISIBILITY MATRIX */}
            <div className="space-y-4">
              <div className="border border-slate-200 rounded-2xl bg-white p-4 shadow-xs space-y-4">
                <div className="border-b pb-2 flex justify-between items-center">
                  <div>
                    <h4 className="font-extrabold text-slate-900 text-xs uppercase tracking-wider">Acceso a Módulos (Vistas)</h4>
                    <p className="text-[10px] text-slate-400 font-medium">Determina la visibilidad directa en la barra de navegación lateral.</p>
                  </div>
                </div>

                <div className="relative">
                  <input
                    type="text"
                    placeholder="🔍 Buscar módulo o vista autorizada..."
                    className="w-full text-[10.5px] p-2 bg-slate-50 border border-slate-200 rounded-xl outline-hidden focus:border-indigo-500 font-medium transition-all"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                  {searchQuery && (
                    <button
                      onClick={() => setSearchQuery('')}
                      className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-600 text-[10px] font-bold"
                    >
                      Limpiar
                    </button>
                  )}
                </div>

                <div className="space-y-4 max-h-[500px] overflow-y-auto pr-2 custom-scrollbar">
                  {activeModulesCatalog.map((group, gIdx) => {
                    const filteredItems = group.items.filter(item => 
                      item.label.toLowerCase().includes(searchQuery.toLowerCase()) || 
                      item.desc.toLowerCase().includes(searchQuery.toLowerCase()) ||
                      item.id.toLowerCase().includes(searchQuery.toLowerCase())
                    );
                    
                    if (filteredItems.length === 0) return null;
                    const groupModuleIds = filteredItems.map(i => i.id);
                    const allEnabled = groupModuleIds.every(id => isModuleEnabled(id));
                    
                    return (
                      <div key={gIdx} className="space-y-2.5 border-b pb-3.5 last:border-0 last:pb-0">
                        <div className="flex justify-between items-start">
                          <div>
                            <span className="text-[9.5px] font-black text-slate-900 block uppercase">{group.group}</span>
                            <span className="text-[9px] text-slate-400 font-sans block">{group.description}</span>
                          </div>
                          
                          {/* Bulk Actions inside Modules Catalog */}
                          <div className="flex items-center gap-1.5 shrink-0 text-[8.5px]">
                            {allEnabled ? (
                              <button 
                                onClick={() => handleDisableAllGroupModules(groupModuleIds)}
                                className="text-zinc-500 hover:text-red-600 font-bold border rounded px-1.5 py-0.5 bg-slate-50 hover:bg-red-50"
                              >
                                Desactivar
                              </button>
                            ) : (
                              <button 
                                onClick={() => handleEnableAllGroupModules(groupModuleIds)}
                                className="text-indigo-600 hover:text-indigo-800 font-bold border rounded px-1.5 py-0.5 bg-slate-50 hover:bg-indigo-50"
                              >
                                Activar Todo
                              </button>
                            )}
                          </div>
                        </div>

                        <div className="grid grid-cols-1 gap-1.5">
                          {filteredItems.map((m) => {
                            const isChecked = isModuleEnabled(m.id);
                            return (
                              <label
                                key={m.id}
                                className={`flex items-start gap-2.5 p-2 rounded-xl border transition-all cursor-pointer ${
                                  isChecked 
                                    ? 'bg-slate-50/70 border-slate-200' 
                                    : 'border-slate-100 hover:bg-slate-50/40'
                                }`}
                              >
                                <input
                                  type="checkbox"
                                  checked={isChecked}
                                  onChange={() => handleToggleModule(m.id)}
                                  className="mt-1 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 w-4 h-4 cursor-pointer align-top"
                                />
                                <div className="space-y-0.5 min-w-0">
                                  <span className={`text-[11px] block font-bold leading-none ${isChecked ? 'text-indigo-700' : 'text-slate-600'}`}>
                                    {m.label}
                                  </span>
                                  <span className="text-[9.5px] font-sans text-slate-400 block leading-tight">{m.desc}</span>
                                </div>
                              </label>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* PANELS 2: DETAILED ACTION CONF SWITCHES */}
            <div className="space-y-4">
              <div className="border border-slate-200 rounded-2xl bg-white p-4 shadow-xs space-y-4">
                <div className="border-b pb-2">
                  <h4 className="font-extrabold text-slate-900 text-xs uppercase tracking-wider flex items-center gap-1">
                    <Activity className="w-4 h-4 text-violet-500 shrink-0" />
                    <span>Acciones &amp; Configuraciones Detalladas</span>
                  </h4>
                  <p className="text-[10px] text-slate-400 font-medium">Permisos específicos para regular accesos de seguridad a configuraciones y botones dentro de los módulos.</p>
                </div>

                <div className="space-y-3.5 max-h-[500px] overflow-y-auto pr-2">
                  {currentRoleDetailedConfigs.length === 0 ? (
                    <div className="py-12 text-center text-slate-400 space-y-3">
                      <ShieldQuestion className="w-12 h-12 text-slate-300 mx-auto stroke-1" />
                      <div className="space-y-1">
                        <p className="font-bold text-xs text-slate-600">Este perfil utiliza control estándar</p>
                        <p className="text-[9.5px] max-w-[200px] font-sans mx-auto leading-relaxed">
                          No existen restricciones avanzadas de comportamiento para el rol <strong>"{selectedRole}"</strong>. Su interacción está gobernada exclusivamente por los switches básicos de visibilidad de módulos en la columna izquierda.
                        </p>
                      </div>
                    </div>
                  ) : (
                    currentRoleDetailedConfigs.map((c) => {
                      return (
                        <div 
                          key={c.configKey} 
                          className={`p-3 rounded-2xl border transition-all flex items-start justify-between gap-3 ${
                            c.enabled 
                              ? 'bg-emerald-50/40 border-emerald-150' 
                              : 'bg-white border-slate-200 hover:border-slate-300'
                          }`}
                        >
                          <div className="space-y-1 min-w-0">
                            {/* Accent badge for specific detailed types */}
                            <span className={`inline-block text-[7.5px] font-semibold px-1 rounded-md uppercase tracking-wider mb-0.5 ${
                              c.category === 'academico' ? 'bg-blue-100 text-blue-700' :
                              c.category === 'seguridad' ? 'bg-red-100 text-red-700' :
                              c.category === 'comunicacion' ? 'bg-violet-100 text-violet-700' :
                              'bg-amber-100 text-amber-700'
                            }`}>
                              {c.category}
                            </span>
                            <p className="text-[11px] font-bold text-slate-800 leading-tight">{c.label}</p>
                            <p className="text-[9.5px] font-sans text-slate-400 leading-relaxed block">{c.description}</p>
                          </div>

                          {/* Beautiful toggle selector switch */}
                          <button
                            type="button"
                            onClick={() => handleToggleDetailedConfig(c.configKey)}
                            className="bg-transparent border-0 p-0 cursor-pointer text-slate-600 shrink-0 self-center focus:outline-none"
                            title={c.enabled ? "Restringir acción" : "Habilitar acción"}
                          >
                            {c.enabled ? (
                              <ToggleRight className="w-10 h-10 text-emerald-600" />
                            ) : (
                              <ToggleLeft className="w-10 h-10 text-slate-300" />
                            )}
                          </button>
                        </div>
                      );
                    })
                  )}
                </div>

                {/* Bottom info note */}
                <div className="bg-slate-50 p-3 rounded-xl border flex items-start gap-2 text-[10px] text-slate-500 font-sans leading-relaxed">
                  <Info className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                  <span>
                    <strong>Doble Validación:</strong> Para que este rol posea la facultad detallada en esta columna, el módulo padre correspondiente regulado en la lista izquierda debe estar habilitado de forma concurrente.
                  </span>
                </div>

              </div>
            </div>

          </div>

        </div>

      </div>

    </div>
  );
}
