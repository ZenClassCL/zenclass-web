export type UserRole = 
  | 'Sostenedor'
  | 'Director' 
  | 'Coordinador PIE'
  | 'UTP' 
  | 'Finanzas' 
  | 'Profesor' 
  | 'EspecialistaPIE' 
  | 'Convivencia'
  | 'Estudiante'
  | 'Apoderado'
  | 'SaaSAdmin'
  | 'Personalizado'
  | 'Asistente'
  | 'Portero'
  | 'Ventas'
  | 'Soporte'
  | 'Cobranza'
  | 'Desarrollador'
  | 'Analista'
  | 'CEO'
  | 'Contratos';

export interface UserPermission {
  role: UserRole;
  allowedTabs: string[];
}

export interface Worker {
  id: string;
  rut: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  status: 'Activo' | 'Inactivo' | 'Licencia';
  salary: number;
  hireDate: string;
  department: 'Dirección' | 'Pedagogía' | 'Administración' | 'Apoyo Psicosocial';
  password?: string;
  schoolRbd?: string;
  
  // Expanded Recursos Humanos attributes
  workerType: 'Docente' | 'Asistente'; // Clasificación oficial: Docente u Asistente de la educación
  position?: string; // Cargo específico (e.g., Profesor de Historia, Inspector de Patio, Contador)
  weeklyHours?: number; // Horas semanales de contrato (e.g., 44 , 30)
  contractType?: 'Indefinido' | 'Plazo Fijo' | 'Honorarios' | 'Reemplazo';
  gender?: 'M' | 'F';
  birthDate?: string;
  address?: string;
  commune?: string;
  laborFiles?: { id: string; name: string; fileType: string; uploadedAt: string }[]; // Archivos laborales
  customPermissions?: string[];
  
  // Carrera docente and complex contract specifications
  carreraDocenteStage?: 'Inicial' | 'Temprano' | 'Avanzado' | 'Experto I' | 'Experto II' | 'No Aplica';
  dobleFuncionEnabled?: boolean;
  dobleFuncionRole?: string;
  horasPrincipal?: number;
  horasSecundaria?: number;
  isPieParticipant?: boolean;
  requiredDocumentsStatus?: { [docKey: string]: 'Pendiente' | 'Entregado' | 'No Aplica' };
  isProfesorJefe?: boolean;
  jefeCourses?: string[];
  isEncargadoConvivencia?: boolean;
  isComiteSeguridad?: boolean;
  isOrientador?: boolean;
  contractFunctions?: { functionName: string; hours: number }[];
  
  // New requested properties
  afp?: string;
  previsionSalud?: 'Fonasa' | 'Isapre' | 'No registra';
  isapreNombre?: string;
  cajaCompensacion?: string;
  descuentosJudiciales?: boolean;
  descuentosJudicialesDetalle?: string;
  cargasFamiliares?: { 
    id: string; 
    name: string; 
    rut: string; 
    relationship: string; 
    documentUrl?: string; 
    documentName?: string; 
    uploadedAt?: string;
  }[];
  payrollFiles?: { 
    id: string; 
    name: string; 
    fileType: string; 
    uploadedAt: string; 
    content?: string; 
  }[];
  currentContractStartDate?: string;
  contractHistory?: { 
    id: string; 
    startDate: string; 
    endDate?: string; 
    contractType: 'Indefinido' | 'Plazo Fijo' | 'Honorarios' | 'Reemplazo'; 
    terminationReason?: string; 
  }[];
  bankAccount?: { 
    bankName: string; 
    accountType: 'Corriente' | 'Vista' | 'Ahorro' | 'RUT'; 
    accountNumber: string; 
  };
}

export interface StudentProgress {
  id: string;
  studentId: string;
  studentName: string;
  subject: string;
  grades: number[];
  average: number;
}

export interface CoexistenceRecord {
  id: string;
  studentId: string;
  studentName: string;
  grade: string;
  incidentType: 'Leve' | 'Grave' | 'Gravísima';
  description: string;
  measuresTaken: string;
  reporterName: string;
  date: string;
  status: 'Abierto' | 'En Mediación' | 'Cerrado';
  interviewWithTutor: boolean;
  // Advanced fields for full-featured coexistence system
  involvedStudents?: { id: string; name: string; grade: string }[];
  involvedWorkers?: { id: string; name: string; role: string }[];
  involvedGuardians?: { name: string; phone?: string; relation?: string }[];
  involvedThirdParties?: { name: string; relationToSchool?: string }[];
  protocolApplied?: string;
  regulationArticles?: string[];
  resolutionDeadline?: string; // YYYY-MM-DD
  witnesses?: string[];
  interviews?: { id: string; intervieweeName: string; role: 'Alumno' | 'Apoderado' | 'Trabajador' | 'Tercero'; date: string; summary: string }[];
  evidences?: { id: string; name: string; description: string; dateAdded: string; fileData?: string; fileName?: string; fileType?: string; fileSize?: string; }[];
  policeReport?: { reported: boolean; caseNumber?: string; reportDate?: string; institution?: 'Carabineros' | 'PDI' };
  courtReport?: { reported: boolean; fileNumber?: string; courtName?: string; referralDate?: string };
  supportNarrative?: string; // reports / sustentos
  sanctionsApplied?: string[];
  derivations?: string[]; // referrals / derivaciones
  resolutionSummary?: string;
  closingDate?: string;
  assignedPieTeamId?: string;
  assignedPieTeamName?: string;
}

export interface SuperintendenciaAccountability {
  id: string;
  documentNumber: string; // Factura, Boleta, etc.
  rutProvider: string;
  providerName: string;
  concept: string;
  amount: number;
  fundingSource: 'Subvención General' | 'SEP (Preferencial)' | 'PIE (Integración)' | 'Proyectos Especiales';
  expenseCategory: 'Remuneraciones' | 'Material Pedagógico' | 'Infraestructura' | 'Servicios Básicos' | 'Capacitación';
  date: string;
  approved: boolean;
  notes?: string;
}

export interface PIERecord {
  id: string;
  studentId: string;
  studentName: string;
  grade: string;
  diagnosisType: 'Permanente' | 'Transitoria';
  diagnosticCode: 'DEA' | 'TDAH' | 'FIL' | 'TEL' | 'TEA' | 'Discapacidad Intelectual' | 'Otra';
  specialistName: string; // Psicopedagogo, Fonoaudiólogo, etc.
  weeklyHours: number;
  individualPlanStatus: 'En Evaluación' | 'Aprobado con Adecuación' | 'Finalizado';
  paciProgressNote: string; // Plan de Adecuación Curricular Individual
  lastEvaluationDate: string;
}

export interface MineducEnrollmentEntry {
  id: string;
  enrollmentNumber: number; // Official sequential number
  studentId: string;
  studentName: string;
  rut: string; // Chilean RUN
  birthDate: string;
  gender: 'M' | 'F';
  isPie?: boolean; // Programa de Integración Escolar (PIE)
  proRetencion?: boolean; // Subvención Pro-Retención para estudiantes vulnerables de 7° a 4° medio
  indigenousOrigin: boolean;
  originSchoolName: string;
  tutorName: string;
  tutorRut: string;
  tutorRelationship: 'Madre' | 'Padre' | 'Abuelo/a' | 'Tutor Legal';
  tutorPhone: string;
  status: 'Vigente' | 'Retirado' | 'Trasladado';
  withdrawalDate?: string;
  withdrawalReason?: string;
  grade?: string;
  email?: string;
  prioritario?: boolean;
  healthAlerts?: string;
  isDeleted?: boolean;
  promovidoAñoAnterior?: boolean;
  password?: string; // Clave para ingresar al portal particular del estudiante
  schoolRbd?: string; // RBD del colegio al que pertenece en el portal de accesos
  photoUrl?: string; // Fotografía del alumno
  tutorSuplenteName?: string; // Apoderado Suplente
  tutorSuplenteRut?: string;
  tutorSuplenteRelationship?: string;
  tutorSuplentePhone?: string;
  unauthorizedWithdrawalAlert?: string; // Advertencias de no autorizados para retirar
  lunchPermissionOutside?: string; // Permiso de almuerzo fuera del establecimiento
  exitMethod?: 'solo' | 'apoderado' | 'transportista'; // Modo de salida: solo, apoderado, o transportista
  transportistType?: 'particular' | 'colegio'; // Tipo de transportista: particular o del colegio
  transportistId?: string; // ID del transportista asignado
  transportistName?: string; // Nombre de furgón o transportista
  transportistRoute?: string; // Recorrido / ruta del furgón del colegio
  departureSchedule?: string; // Horario de salida específico (ej: 13:00, 14:15, 15:30)
  socioeconomicInfo?: string; // Información socioeconómica
  medicalFicha?: string; // Ficha médica
  importantBackground?: string; // Antecedentes importantes e informativos
  observaciones?: string; // Observaciones del Libro de Matrícula
  localEscolar?: string; // Local escolar / Sede
  changeCourseDate?: string; // Fecha de cambio de curso
  enrollmentDate?: string; // Fecha oficial de matrícula/incorporación
  
  // Expanded school fields
  address?: string; // Dirección
  commune?: string; // Comuna Residencia
  communeCode?: string; // Código Comuna Residencia
  phone?: string; // Teléfono fijo
  celular?: string; // Celular
  attendanceRate?: number; // % Asistencia
  finalAverage?: number; // Promedio Final de notas
  año?: number; // Año escolar
  rbd?: string; // RBD colegio
  codTipoEnsenanza?: string; // Código tipo enseñanza
  codGrado?: string; // Código de grado
  descGrado?: string; // Descripción de grado
  letraCurso?: string; // Letra curso
  codigoEtnia?: string; // Código etnia (CONADI)
  
  // Fields for academic/school certificates
  asistenciaPorcentaje?: number;
  inasistenciasDias?: number;
  promotionStatus?: 'Aprobado' | 'Reprobado' | 'Pendiente';
  nextYearCourseId?: string;
  promotionNotes?: string;
  grades?: { subject: string; score: number }[];
  enrollmentFiles?: {
    id: string;
    type: 'Nacimiento' | 'Estudio' | 'Traslado' | 'RSH' | 'Adicional';
    customName: string;
    period: string;
    fileName: string;
    uploadedAt: string;
  }[];

  // Extra detailed clinical/parent/socioeconomic properties for enrollment dossier
  studentLastNamePaterno?: string;
  studentLastNameMaterno?: string;
  studentNacionalidad?: string;
  studentPasaporte?: string;
  studentSepStatus?: 'Prioritario' | 'Preferente' | 'No aplica';
  studentPaseLazo?: boolean;
  studentPaseValdivia?: boolean;

  // Madre details
  madreNombre?: string;
  madreRut?: string;
  madreDomicilio?: string;
  madreComuna?: string;
  madreCiudad?: string;
  madreNivel?: string;
  madreActividad?: string;
  madreFono?: string;
  madreCasa?: string;
  madreCelular?: string;
  madreUrgencia?: string;
  madreEmail?: string;

  // Padre details
  padreNombre?: string;
  padreRut?: string;
  padreDomicilio?: string;
  padreComuna?: string;
  padreCiudad?: string;
  padreNivel?: string;
  padreActividad?: string;
  padreFono?: string;
  padreCasa?: string;
  padreCelular?: string;
  padreUrgencia?: string;
  padreEmail?: string;

  // Additional Tutor details
  tutorDomicilio?: string;
  tutorComuna?: string;
  tutorCiudad?: string;
  tutorNivel?: string;
  tutorActividad?: string;
  tutorCasa?: string;
  tutorUrgencia?: string;
  tutorEmail?: string;

  // Suplente details
  tutorSuplenteDomicilio?: string;
  tutorSuplenteComuna?: string;
  tutorSuplenteCiudad?: string;
  tutorSuplenteNivel?: string;
  tutorSuplenteActividad?: string;
  tutorSuplenteCasa?: string;
  tutorSuplenteUrgencia?: string;
  tutorSuplenteEmail?: string;

  // Situacion Familiar
  famPersonsCount?: number;
  famHijosCount?: number;
  famHombresCount?: number;
  famMujeresCount?: number;
  famLugarHermanos?: number;
  famSuPupiloViveCon?: 'Ambos' | 'Papa' | 'Mama' | 'Tios' | 'Abuelos' | 'Otros';
  famSuPupiloViveConOtros?: string;

  // Salud
  saludAlergia?: 'SI' | 'NO';
  saludAlergiaDetalle?: string;
  saludContraindicacion?: 'SI' | 'NO';
  saludContraindicacionDetalle?: string;
  saludEspecialista?: string;
  saludDiagnostico?: string;
  saludTratamiento?: 'SI' | 'NO';

  // Dynamic custom values
  customFieldsValues?: { [fieldId: string]: any };
  history?: {
    id: string;
    action: string; // e.g. 'Matriculado' | 'Retirado' | 'Cambio de Curso' | 'Reincorporado' | 'Eliminado' | 'Modificado'
    date: string;
    user: string;
    details: string;
  }[];
}

export interface Course {
  id: string;
  name: string;
  teacherId?: string; // ID of the worker acting as Profesor Jefe
  jornada: 'Mañana' | 'Tarde' | 'Noche' | 'Jornada Completa';
  shiftId?: string; // Reference to ShiftConfig.id
  minAge?: number; // Minimum required age as of June 30th
  cutoffDate?: string; // Fecha de corte para cálculo de edad (e.g., '2026-06-30')
  assignedRoom?: string; // Sala de clases asignada
  assignedRoomCapacity?: number; // Capacidad autorizada de la sala asignada
  courseEnrollmentLimit?: number; // Límite de matrícula para no sobrepasar la capacidad autorizada por jornada
  cuposExcedentes?: number; // Cupos excedentes autorizados por el Mineduc
  modalidad?: string; // Educational Modality
  localEscolar?: string; // Main Campus or Annex (Local Principal o Anexo)
}

export interface ModalityConfig {
  id: string;
  name: string; // e.g., 'Jornada Completa'
  academicYearStart: string; // 'YYYY-MM-DD'
  academicYearEnd: string;
  vacationPeriods: { id: string; start: string; end: string }[];
  recoveryDays: { id: string; targetDay: string; recoveryDay: string }[]; // 'targetDay' is date in week, 'recoveryDay' is the actual day (e.g. Saturday)
}

export interface CalendarDay {
  date: string; // "YYYY-MM-DD"
  type: 'Lectivo' | 'Feriado' | 'Vacaciones' | 'Jornada Docente' | 'No trabajado' | 'A recuperar';
  title: string;
  isBlocked: boolean; // True IF not a working/school day
  modalityId?: string; // Ties day to specific modality, if any
}

export interface AccessLogEntry {
  id: string;
  name: string;
  rut?: string;
  type: 'Estudiante' | 'Profesor/Funcionario';
  gradeOrDept: string;
  action: 'Entrada' | 'Salida' | 'Salida Especial';
  timestamp: string;
  status: 'A Tiempo' | 'Atraso Justificado' | 'Atrasado' | 'Salida Autorizada';
  specialExitReason?: string;
  reasonType?: string; // e.g. 'Regular', 'Atraso', 'Retiro Médico', 'Retiro Familiar', 'Salida Pedagógica', etc.
  gate?: string; // e.g. 'Portón Principal', 'Portón Norte Básica', 'Entrada Pavón Básica'
  responsibleInspector?: string; // e.g. 'Carlos Nelson Valdivia'
  authorizedBy?: string; // 'Apoderado Titular' | 'Apoderado Suplente' | 'Otro Autorizado' | 'Director' | 'N/A'
  authorizerName?: string; // Name of parent or authorized person
  authorizerDetails?: string; // RUT/details
}

export interface ClassAttendanceSession {
  id: string;
  date: string;
  grade: string;
  timeBlock: string; // e.g. "08:00 - 09:30"
  subject: string;
  teacherId: string;
  teacherName: string;
  lessonContent: string; // Required: what was taught
  digitalSignatureRUT: string; // Security logs
  timestamp: string;
  presents: string[]; // List of studentIds present
  absents: string[]; // List of studentIds absent
  latecomers: string[]; // List of studentIds late
}

export interface AppClientBilling {
  id: string;
  invoiceNumber: string;
  clientRut: string; // RUT de apoderado o sostenedor
  clientName: string;
  concept: 'Colegiatura Mensual' | 'Matrícula Oficial' | 'Taller Extraprogramático' | 'Servicio ERP Adicional';
  amount: number;
  issueDate: string;
  dueDate: string;
  paymentDate?: string;
  status: 'Emitido' | 'Pagado' | 'Vencido' | 'Anulado';
  payMethod?: 'WebPay' | 'Transferencia' | 'Efectivo';
}

export interface Student {
  id: string;
  name: string;
  email: string;
  parentName: string;
  parentPhone: string;
  grade: string;
  group: string;
  avatarColor: string;
  attendanceRate: number; // 0 to 100
  tuitionStatus: 'Paid' | 'Pending' | 'Overdue';
  tuitionAmount: number;
  grades: {
    [subject: string]: number;
  };
  overallAverage: number;
  conductScore: string; // e.g., "Excelente", "Aceptable", "Por mejorar"
  conductNote: string;
  enrollmentDate: string;
  gender: 'M' | 'F' | 'Otro';
}

export interface Teacher {
  id: string;
  name: string;
  email: string;
  phone: string;
  subjects: string[];
  assignedGrades: string[];
  avatarColor: string;
  status: 'Active' | 'OnLeave';
  salary: number;
  specialization: string;
}

export interface SubjectConfig {
  id: string;
  name: string;
  totalHours: number;
  color: string;
  defaultTeacherId?: string;
}

export interface SchedulePeriod {
  id: string;
  name: string; // e.g., '1° Bloque'
  timeStart: string; // 'HH:mm'
  timeEnd: string;
  type: 'clase' | 'recreo';
  durationMinutes: number; // Configurable duration
  // Subjects assigned by day
  monday?: ScheduleCell;
  tuesday?: ScheduleCell;
  wednesday?: ScheduleCell;
  thursday?: ScheduleCell;
  friday?: ScheduleCell;
}

export interface ScheduleCell {
  subject: string;
  teacherId: string;
  teacherName: string;
  room?: string;
  color?: string; // Color coding per subject
  replacementTeacherId?: string; // For teacher replacements
  isNonWorkingDay?: boolean; // Informar días no trabajados
  recoveryDay?: string; // Informar días a recuperar
}

export interface ScheduleVersion {
  id: string;
  courseId: string;
  name: string;
  startDate: string;
  endDate: string;
  isActive: boolean;
  periods: SchedulePeriod[];
  teacherId: string; // Of Prof Jefe at time of version creation
  createdAt: string;
}

export interface RecessConfig {
  id: string;
  name: string;
  durationMinutes: number;
}

export interface ShiftConfig {
  id: string;
  name: string;
  startTime: string;
}

export interface ScheduleConfig {
  shifts: {
    id: string;
    name: string;
    startTime: string; // Hora inicio jornada
  }[];
  // Configuración de tiempos para cada tipo de actividad
  periodDurationDefault: number;
  recesses: RecessConfig[]; 
  lunchBreak: {
    enabled: boolean;
    periodId: string;
    durationMinutes: number;
  };
}

export interface BillingRecord {
  id: string;
  studentId: string;
  studentName: string;
  grade: string;
  concept: string; // e.g., "Matrícula 2026", "Mensualidad Junio"
  amount: number;
  dueDate: string;
  paidDate?: string;
  status: 'Paid' | 'Pending' | 'Overdue';
  paymentMethod?: 'Efectivo' | 'Transferencia' | 'Tarjeta';
}

export interface Announcement {
  id: string;
  title: string;
  content: string;
  date: string;
  category: 'Urgente' | 'Académico' | 'Finanzas' | 'Evento';
  author: string;
}

export interface AICounselorMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: string;
}

export interface SaasSchool {
  id: string;
  name: string;
  corporation: string;
  type: 'Gratuito' | 'Pagado';
  studentsCount: number;
  subscriptionPlan: string;
  subscriptionStatus: 'Activo' | 'Pendiente' | 'Suspendido';
  monthlyFee: number;
  contactEmail: string;
  createdAt: string;
  campaignId: string;
  contractedModules: string[];
  rbd: string;
  rut?: string;
  website?: string;
  sostenedorUsername?: string;
  sostenedorPassword?: string;
  sostenedorName?: string;
  // Optional configuration parameters for school administration
  directorName?: string;
  address?: string;
  billingAddress?: string;
  phone?: string;
  fundingType?: 'Particular' | 'Particular subvencionado gratuito' | 'Particular subvencionado copago' | 'Publico' | 'Particular Subvencionado' | 'Municipal (SLEP)' | 'Particular Pagado' | string;
  signatureEnabled?: boolean;
  
  // Corporation, Payment, and Platform officers fields requested by user
  giro?: string;
  correoSostenedor?: string;
  encargadoPagosName?: string;
  encargadoPagosRut?: string;
  encargadoPagosPhone?: string;
  encargadoPagosEmail?: string;
  encargadoPlataformaName?: string;
  encargadoPlataformaRut?: string;
  encargadoPlataformaPhone?: string;
  encargadoPlataformaEmail?: string;

  // SaaS Billing and tracking fields
  billingPeriod?: string;
  daysToDue?: number; // positive: days left, negative: overdue
  planDiscount?: number; // discount applied
  discountType?: 'monto' | 'porcentaje';
  billingCycle?: 'Mensual' | 'Bimestral' | 'Semestral' | 'Anual';
  suspensionReason?: string;
  modulesOutsideContract?: string[];
  coSubventionPie?: boolean;
  coSubventionSep?: boolean;
  coSubventionGratuidad?: boolean;
  coSubventionGeneral?: boolean;
  specialFinancingDetails?: string;
}

export interface PriceCampaign {
  id: string;
  name: string;
  description: string;
  isActive: boolean;
  startDate: string;
  endDate: string;
  modulePrices: {
    [moduleId: string]: number; // Price in UF per month after discount
  };
  moduleBasePrices?: {
    [moduleId: string]: number; // Base price in UF per month before discount
  };
  moduleDiscounts?: {
    [moduleId: string]: number; // Discount percentage (0-100)
  };
  isRecommended?: boolean; // Indicates if this is a recommended/highlighted plan
  planPriceUF?: number; // General flat monthly price in UF for this plan
  advantages?: string[]; // Custom advantages listed as key benefits in comparative view
  benefits?: string[]; // Custom extra benefits/taglines
}

export interface SaaSQuote {
  id: string;
  schoolName: string;
  contactName: string;
  contactEmail: string;
  studentEstimate: number;
  schoolType: 'Gratuito' | 'Pagado';
  suggestedPlan: string; // The selected plan name
  totalQuoteAmount: number; // Amount in UF
  totalQuoteAmountCLP?: number; // Amount in CLP (reference)
  status: 'Pendiente' | 'Enviada' | 'Aceptada' | 'Rechazada';
  notes: string;
  date: string;
  contractingMonth?: number; // 1 to 12
  monthsToPay?: number;
}

export interface SaaSSubscriptionPayment {
  id: string;
  schoolId: string;
  schoolName: string;
  amount: number;
  paymentDate?: string;
  paymentMethod?: 'WebPay' | 'Transferencia' | 'Tarjeta';
  status: 'Pagado' | 'Pendiente' | 'Vencido';
  dueDate: string;
}

export interface DiarioMuralPost {
  id: string;
  title: string;
  content: string;
  category: 'Anuncio' | 'Evento' | 'Deportes' | 'Taller' | 'Urgente';
  authorName: string;
  authorRole: string;
  date: string;
  imageUrl?: string;
  likes: number;
  likedBy?: string[]; // list of active student or worker ids who liked it
}

export interface InternalNotification {
  id: string;
  senderId: string;
  senderName: string;
  senderRole: string;
  receiverId: string; // 'todos', Course Name (e.g. '1er nivel (1° y 2° medio) A'), or specific ID (e.g. 'MIN-001', worker ID)
  receiverName: string; // Course Name, 'Todos', or recipient Name
  title: string;
  content: string;
  date: string;
  isReadBy?: string[]; // IDs of users who marked it as read

  // Optional extensions for detailed messaging system
  msgType?: 'normal' | 'citacion' | 'atraso' | 'inasistencia' | 'personalizado';
  citacionDate?: string;
  citacionTime?: string;
  citacionPlace?: string;
  citacionStatus?: 'pendiente' | 'confirmado' | 'rechazado';
  citacionFeedback?: string; // Feedback text from the recipient if they decline or have comments
  atrasoMinutes?: number;
  atrasoDate?: string;
  inasistenciaDate?: string;
}

export interface RoleMessagingPolicy {
  role: UserRole;
  canSend: boolean;
  scope: 'global' | 'jefatura' | 'custom';
  allowedTargets: {
    todos: boolean;
    cursos: boolean;
    estudiantes: boolean;
    apoderados: boolean;
    colegio_roles: boolean;
    trabajadores: boolean;
  };
}

export interface DashboardModuleConfig {
  id: string; // e.g., 'dashboard-id'
  role: 'Alumno' | 'Apoderado' | 'Colegio' | 'TrabajadorSaaS' | 'Trabajador';
  enabledModules: string[]; // List of module IDs enabled for this role
}

export interface SimulatorConfig {
  pricePagado: number;
  priceSubvencionado: number;
  priceGratuito: number;
  thresholdPlata: number;
  thresholdOro: number;
  selectedCampaignId: string;
  campaignDiscountPercent: number;
  modulePricesCLP: {
    [moduleId: string]: number;
  };
  modulePricesUF?: {
    [moduleId: string]: number;
  };
}

export interface MonthParameters {
  month: string; // e.g. "Enero", "Febrero", "Marzo", etc.
  ufValue: number;
  utmValue: number;
  carreraDocenteCLP: number; // valores carrera docente, e.g. 1450000
  ipcPercent: number; // IPC reajuste mensual
  cotizacionAFPPercent: number; // tasa cotizacion AFP%
  cotizacionSaludPercent: number; // tasa cotizacion salud%
  sueldoMinimoCLP: number; // sueldo minimo, e.g. 500000
  useValueCLP: number; // valor USE subvenciones
  copagoCLP: number; // mensualidad copago personalizado por el sostenedor
  customParams?: Record<string, { label: string; value: any; type?: 'currency' | 'percent' | 'number' | 'text' }>;
}

export interface PeriodParameters {
  period: string; // e.g. "2026", "2025", "2024", etc.
  ufValue: number; // Value of UF in Chilean Pesos, eg. 37950
  utmValue: number; // Value of UTM in Chilean Pesos, eg. 66200
  monthlyInterestRate: number; // Interest for delay in payment, eg. 1.5%
  baseFeePerStudentUF: number; // Base fee per student in UF, eg. 0.02
  inflationAdjusmentPercent: number; // IPC reajuste, eg. 4.5%
  status?: 'Abierto' | 'Cerrado';
  rendicionStatus?: 'Abierto' | 'Cerrado';
  closedAt?: string;
  closedBy?: string;
  closureReport?: {
    totalStudents: number;
    totalCourses: number;
    totalWorkers: number;
    totalRevenueCLP: number;
    closingNotes: string;
  };
  monthlyParams?: Record<string, MonthParameters>; // month-by-month parameters (Enero to Diciembre)
}

export interface Transportist {
  id: string;
  name: string; // Nombre del transportista o furgón
  rut?: string; // RUN/RUT del chofer
  phone?: string; // Teléfono
  type: 'particular' | 'colegio'; // Particular o Colegio
  routeNumber?: string; // Número de recorrido (solo para colegio)
  plateNumber?: string; // Patente del furgón
  capacity?: number; // Capacidad máxima
  photoUrl?: string; // URL de la foto para credencial (opcional)
  withdrawalSchedules?: string[]; // Horarios de retiro configurados desde la ficha
  
  // Datos adicionales exigidos legalmente
  driverLicenseClass?: string; // e.g. Clase A1, A3
  driverLicenseExpiry?: string; // Expiración licencia
  vehicleBrand?: string; // Marca
  vehicleModel?: string; // Modelo
  vehicleYear?: number; // Año
  revisionTecnicaExpiry?: string; // Vencimiento de revisión técnica
  padronFile?: string; // Estado o nombre de padrón subido
  assistantName?: string; // Datos del acompañante
  assistantRut?: string;
  assistantPhone?: string;
  permitsInfo?: string; // Registro Nacional de Servicios de Transporte (TE) u otros permisos
  emergencyContactName?: string; // Contacto de emergencia
  emergencyContactPhone?: string;
  emergencyInsurance?: string; // Mutualidad o seguro
  documents?: {
    id: string;
    name: string;
    status: 'Pendiente' | 'Entregado' | 'No Aplica';
    uploadedAt?: string;
    fileName?: string;
  }[];
}


