import React, { useState, useEffect } from 'react';
import { PIERecord, MineducEnrollmentEntry, Worker } from '../types';
import { renderEditorFields, renderFormPageBody } from './MineducDocsHelpers';
import { 
  FileText, 
  Download, 
  Printer, 
  CheckSquare, 
  RefreshCw, 
  User, 
  FileCheck, 
  BookOpen, 
  ClipboardList, 
  Heart, 
  Brain, 
  ShieldCheck, 
  Sparkles, 
  Calendar,
  AlertCircle,
  Plus,
  Trash2,
  FolderOpen,
  ChevronRight,
  ClipboardCheck,
  CheckCircle,
  Lock,
  Stamp,
  Activity,
  Upload,
  UploadCloud
} from 'lucide-react';

interface MineducDocsBuilderProps {
  pieRecords: PIERecord[];
  enrollmentList?: MineducEnrollmentEntry[];
  workers?: Worker[];
  savedDocs: any[];
  setSavedDocs: React.Dispatch<React.SetStateAction<any[]>>;
  loadedDocId: string | null;
  setLoadedDocId: React.Dispatch<React.SetStateAction<string | null>>;
  activeStudentId: string;
  setActiveStudentId: React.Dispatch<React.SetStateAction<string>>;
  schoolName?: string;
  schoolRbd?: string;
}

export interface MineducFormDefinition {
  id: string;
  category: 'autorizaciones' | 'evaluaciones' | 'fudei' | 'revaluaciones';
  name: string;
  description: string;
  decreto: string;
  pages: number;
}

// 19 Complete Authorized Forms matching the user's PDF uploads
export const MINEDUC_FORMS: MineducFormDefinition[] = [
  // Category 1: Autorizaciones
  { id: 'consentimiento', category: 'autorizaciones', name: 'Autorización para la Evaluación (Consentimiento Informado)', description: 'Consentimiento voluntario e informado del apoderado titular o tutor legal.', decreto: 'Ley 20.201 – Decreto 170/2009', pages: 2 },
  { id: 'poder_simple', category: 'autorizaciones', name: 'Poder Simple para Apoderado/a Suplente', description: 'Autorización de representación firmada ante el Coordinador del establecimiento.', decreto: 'Ley 20.201 – Decreto 170/2010', pages: 1 },
  { id: 'informe_familia', category: 'autorizaciones', name: 'Informe para la Familia (Formato Ministerial)', description: 'Formato ministerial obligatorio con entrega de resultados curriculares y acuerdos.', decreto: 'Decreto N° 170/2010', pages: 3 },
  
  // Category 2: Evaluaciones
  { id: 'salud', category: 'evaluaciones', name: 'Formulario Único de Evaluación de Salud', description: 'Ficha médica escolar con antecedentes de salud general, diagnóstico ordinario e indicaciones.', decreto: 'Decreto 170/2010', pages: 1 },
  { id: 'anamnesis', category: 'evaluaciones', name: 'Entrevista a la Familia / Anamnesis de Ingreso', description: 'Ficha de síntesis de antecedentes de embarazo/parto, desarrollo sensorio-motor, lenguaje e historial familiar.', decreto: 'Ley 20.201 – Decreto 170/2009', pages: 6 },
  { id: 'psicopedagogico_deteccion', category: 'evaluaciones', name: 'Evaluación Psicopedagógica y Curricular (Detección)', description: 'Pauta de detección de NEE de 14 páginas, escalas de logro y 14 adaptaciones DUA.', decreto: 'Ley 20.201 – Decreto 170/2009', pages: 14 },
  { id: 'psicopedagogico_informe', category: 'evaluaciones', name: 'Informe de Evaluación Psicopedagógica', description: 'Diagnóstico de NEE, análisis de instrumentos, habilidades cognitivas, motoras y sugerencias.', decreto: 'Decreto 170/2010', pages: 6 },
  
  // Category 3: FUDEI
  { id: 'fudei_completo', category: 'fudei', name: 'Formulario Único de Evaluación Integral (FUDEI)', description: 'Expediente técnico completo de identificación, diagnóstico, apoyos y requerimientos de adecuación.', decreto: 'Formato Digital Nacional FUDEI', pages: 7 },

  // Category 4: Revaluaciones
  { id: 'reval_neep', category: 'revaluaciones', name: 'Síntesis Revaluación – Capacidad Intelectual (NEEP)', description: 'Evaluación de déficit intelectual y conducta adaptativa (Grados Leve, Moderado, Grave o Profundo).', decreto: 'Decreto Supremo 170/09', pages: 3 },
  { id: 'reval_neet_fil', category: 'revaluaciones', name: 'Síntesis Revaluación – Intelectual Limítrofe (FIL - NEET)', description: 'Evaluación para alumnos con funcionamiento intelectual limítrofe y apoyos especializados.', decreto: 'Decreto Supremo 170/09', pages: 4 },
  { id: 'reval_tea', category: 'revaluaciones', name: 'Síntesis Revaluación – Trastorno del Espectro Autista', description: 'Evaluación específica de interacción social, lenguaje pragmático, motricidad y sensorial.', decreto: 'Decreto Supremo Nº 170/2009', pages: 4 },
  { id: 'reval_tda', category: 'revaluaciones', name: 'Síntesis Revaluación – Déficit Atencional (TDA / TDA-H)', description: 'Diagnóstico de seguimiento de impulsividad, desatención, hiperactividad y apoyos curriculares.', decreto: 'Decreto Supremo 170/09', pages: 4 },
  { id: 'reval_tel', category: 'revaluaciones', name: 'Síntesis Revaluación – Trastorno Específico de Lenguaje', description: 'Evaluación de TEL expresivo o mixto, niveles del lenguaje e informes fonoaudiológicos.', decreto: 'Decreto Supremo 170/09', pages: 4 },
  { id: 'reval_disfasia', category: 'revaluaciones', name: 'Síntesis Revaluación – Disfasia Severa / Central', description: 'Revaluación profunda de niveles sintáctico, fonológico, léxico-semántico y plano pragmático.', decreto: 'Decreto Supremo Nº 170/2009', pages: 4 },
  { id: 'reval_dea', category: 'revaluaciones', name: 'Síntesis Revaluación – Dificultad Aprendizaje (DEA)', description: 'Análisis curricular específico de lectura comprensiva, escritura y cálculo de curso.', decreto: 'Decreto Supremo 170/09', pages: 4 },
  { id: 'reval_auditiva', category: 'revaluaciones', name: 'Síntesis Revaluación – Discapacidad Auditiva', description: 'Seguimiento de restos auditivos, decibelios en ambos oídos, uso de lengua de señas y DUA.', decreto: 'Decreto Supremo Nº 170/2009', pages: 3 },
  { id: 'reval_visual', category: 'revaluaciones', name: 'Síntesis Revaluación – Discapacidad Visual', description: 'Nivel lector braille, ayudas ópticas, macrotipos, movilidad y autonomía en vida diaria.', decreto: 'Decreto Supremo Nº 170/2009', pages: 3 },
  { id: 'reval_motora', category: 'revaluaciones', name: 'Síntesis Revaluación – Discapacidad Motora', description: 'Factores de control motor, bipedestación, ayudas técnicas en dependencias y adaptaciones.', decreto: 'Decreto Supremo Nº 170/2009', pages: 3 },
  { id: 'reval_multiple', category: 'revaluaciones', name: 'Síntesis Revaluación – Discapacidad Múltiple', description: 'Canales sensoriales básicos para comunicación, interacción física y apoyos globales.', decreto: 'Decreto Supremo Nº 170/2009', pages: 4 }
];

export default function MineducDocsBuilder({
  pieRecords,
  enrollmentList = [],
  workers = [],
  savedDocs = [],
  setSavedDocs,
  loadedDocId,
  setLoadedDocId,
  activeStudentId,
  setActiveStudentId,
  schoolName = 'Establecimiento Educacional de Ejemplo',
  schoolRbd = 'Ej: 12345-6'
}: MineducDocsBuilderProps) {
  // Selection States
  const [selectedStudentId, setSelectedStudentId] = useState<string>(activeStudentId || pieRecords[0]?.studentId || '');
  const [activeCategory, setActiveCategory] = useState<'autorizaciones' | 'evaluaciones' | 'fudei' | 'revaluaciones'>('autorizaciones');
  const [activeDocId, setActiveDocId] = useState<string>('consentimiento');
  const [editorActivePage, setEditorActivePage] = useState<number>(1);

  // Reset active page on document change
  useEffect(() => {
    setEditorActivePage(1);
  }, [activeDocId]);

  // Unified dynamic state for all form fields of the 19 documents
  const [formFields, setFormFields] = useState<Record<string, string>>({});

  const targetStudent = pieRecords.find(p => p.studentId === selectedStudentId);
  const targetEnrollment = enrollmentList.find(e => 
    e.studentId === selectedStudentId || e.rut?.replace(/\./g, '') === selectedStudentId?.replace(/\./g, '')
  );

  // Synchronize student ID with parent module
  useEffect(() => {
    if (selectedStudentId) {
      setActiveStudentId(selectedStudentId);
    }
  }, [selectedStudentId, setActiveStudentId]);

  useEffect(() => {
    if (activeStudentId && activeStudentId !== selectedStudentId) {
      setSelectedStudentId(activeStudentId);
    }
  }, [activeStudentId]);

  // Load official filled examples depending on selected form & student to ensure accurate previews
  useEffect(() => {
    if (loadedDocId) {
      const doc = savedDocs.find(d => d.id === loadedDocId);
      if (doc) {
        setSelectedStudentId(doc.studentId);
        setActiveDocId(doc.docType);
        const savedForm = MINEDUC_FORMS.find(f => f.id === doc.docType);
        if (savedForm) {
          setActiveCategory(savedForm.category);
        }
        setFormFields(doc.formData || {});
        return;
      }
    }

    // Prefill beautiful Chile-adapted Ministry values
    const today = new Date().toISOString().split('T')[0];
    const tutor = targetEnrollment?.tutorName || 'Rosa Troncoso Millas';
    const tutorRut = targetEnrollment?.tutorRut || '13.243.876-K';
    const tutorRelation = targetEnrollment?.tutorRelationship || 'Madre';
    const studentName = targetStudent?.studentName || 'Pedro Ignacio Gómez';
    const stRut = targetStudent?.studentId || '23.456.789-2';
    const grade = targetStudent?.grade || '7° Básico A';
    const coordinator = targetStudent?.specialistName || 'Sandra Patricia Muñoz';

    const defaultFields: Record<string, string> = {
      // General Identity
      fecha_registro: today,
      ciudad: 'Santiago',
      rbd: schoolRbd,
      establecimiento: schoolName,
      comuna: 'Santiago Centro',
      via_comunicacion: 'Oral',
      curso_nivel: grade,

      // 1. Consentimiento
      consentimiento_apoderado: tutor,
      consentimiento_rut: tutorRut,
      consentimiento_vinculo: tutorRelation,
      consentimiento_domicilio: targetEnrollment?.address || 'Av. Libertador Bernardo O\'Higgins 1320',
      consentimiento_autoriza: 'si', // si o no

      // 2. Poder Simple
      poder_suplente_nombre: targetEnrollment?.tutorSuplenteName || 'Carlos Gómez Jara',
      poder_suplente_rut: targetEnrollment?.tutorSuplenteRut || '12.876.543-9',
      poder_suplente_domicilio: targetEnrollment?.tutorSuplenteDomicilio || 'Calle San Diego 458, Depto 402',
      poder_suplente_relacion: targetEnrollment?.tutorSuplenteRelationship || 'Tío Paterno',

      // 3. Informe de avances familia y acuerdos
      inf_familia_profesional: coordinator,
      inf_familia_cargo: 'Psicopedagoga / Coordinadora PIE',
      inf_familia_evaluado: 'Evaluación de Ingreso',
      inf_familia_diagnostico_full: `Trastorno de Déficit Atencional con Hyperquinesia (TDA-H)`,
      inf_familia_pedagogico_strengths: 'Destaca por sus altas destrezas en expresión artística, manualidades, plástica y participación activa en Educación Física. Muestra iniciativa en resolver tareas lúdicas grupales.',
      inf_familia_pedagogico_needs: 'Requiere andamiaje y apoyos visuales sistemáticos en comprensión lectora compleja de textos narrativos, ordenamiento de cuadernos y manejo del tiempo en clases comunes.',
      inf_familia_social_strengths: 'Demuestra muy buenas destrezas de empatía con el grupo de pares, asume roles colaborativos de ayuda en sala de clases y es afectuoso con sus docentes.',
      inf_familia_social_needs: 'Frecuentemente evidencia baja tolerancia a la frustración ante equivocaciones menores, tendiendo al aislamiento temporal.',
      inf_familia_trabajo_colaborativo: 'Co-enseñanza en aula regular 8 horas semanales por educadora diferencial de apoyo, adecuaciones curriculares bajo el criterio DUA y evaluaciones adaptadas.',
      inf_familia_apoyo_hogar: 'Fomentar la autoestima académica en el hogar con felicitaciones por esfuerzo, lecturas compartidas de 10 minutos y uso de calendario visual en habitación.',
      inf_familia_compromisos: 'El apoderado se compromete a asistir a entrevistas programadas por el equipo PIE y revisar diariamente la agenda de tareas escolares de su pupilo.',

      // 4. Valoracion medica Salud
      salud_doc_name: 'Dr. Alejandro Cárcamo Martínez',
      salud_doc_rut: '11.453.876-2',
      salud_doc_register: 'Reg. Colegio Médico N° 45672-S',
      salud_doc_specialty: 'Pediatra / Neurólogo Infantil',
      salud_doctor_procedencia: 'Particular',
      salud_findings: 'Estudiante normoyente, agudeza visual conservada con lentes ópticos de corrección. Patrón somático normal. Diagnóstico clínico coincidente con déficit atencional impulsivo ligero.',
      salud_indicaciones: 'Se sugiere monitoreo semestral, pausas dinámicas de 3 minutos tras bloques densos de estudio y participación en actividades extracurriculares deportivas de integración.',

      // 5. Anamnesis
      anam_problem: 'Madre relata desatención notoria en el aula formal del colegio, dificultades persistentes en adquirir velocidad comprensiva lectora y cierta impulsividad moderada.',
      anam_embarazo: 'Parto normal, espontáneo a término de 39 semanas en clínica asistencial. Sin complicaciones metabólicas o de hipoxia perinatal de cuidado.',
      anam_motor: 'Hitos psicomotores esperables: sostén cefálico a los 3 meses, sedestación propia a los 6 meses, gateo a los 8 meses y deambulación independiente a los 12 meses. Control esfínteres vesical completado a los 2 años.',
      anam_primeryear: 'Lactancia exclusiva natural satisfactoria hasta los 6 meses de vida. Vacunatoria nacional oficial Mineduc al día. No registra hospitalizaciones crónicas.',
      anam_lenguaje_hist: 'Inició balbuceo silábico regular a los 6 meses, primeras palabras ("mamá", "agua") a los 10 meses e hilado de frases de dos términos a los 15 meses.',
      anam_social_hist: 'Comparte juegos activos interactuando sanamente con hermanos y pares en vecindario. Responde bien a instrucciones cariñosas de adultos cuidadores.',
      anam_salud_familiar: 'Abuela materna con antecedentes de hipertensión arterial leve. Sin antecedentes psiquiátricos, retrasos madurativos notorios o dificultades visuales severas familiares directa.',

      // 6. Evaluacion psicopedagogica deteccion - checklists score and strategies
      deteccion_escolaridad: 'Asistió a jardín infantil desde los 3 años. Rendimiento escolar promedio. Ha cursado toda su enseñanza básica de manera regular.',
      deteccion_pauta_comunicacion: 'Generalmente',
      deteccion_pauta_social: 'Ocasionalmente',
      deteccion_pauta_motora: 'Siempre',
      deteccion_fortaleza_det: 'Altas destrezas en comunicación verbal directa, excelente memoria visual analítica y de detalles contextuales en la sala de clases.',
      deteccion_debilidad_det: 'Atención focalizada lábil ante distractores acústicos ambientales, impaciencia por finalizar antes del tiempo pautado y omisión ocasional de conectores.',
      deteccion_estrategias_comunes: 'Adecuación de tiempos de entrega, tutoría guiada de co-enseñanza los miércoles, asignación de tareas parceladas estructuradas con refuerzo.',

      // 7. Informe psicopedagogico cualitativo
      inf_psico_instrumentos: 'Prueba de Compresión Lectora y Producción de Textos (CLPT), Cuestionario de Adaptación Escolar, Registro observacional en el aula formal y entrevistas directivas.',
      inf_psico_historia_escolar: 'Ingreso al establecimiento en primer grado. Apoyo del hogar presente y colaborativo. Asistencia regular superior al 95%.',
      inf_psico_cualitativo_cognitivo: 'Atención selectiva con fluctuaciones moderadas ante tareas repetitivas de cálculo formal. Excelente capacidad de memoria a largo plazo fotográfica y razonamiento lógico-concreto habilitante.',
      inf_psico_cualitativo_social: 'Presenta buena disposición e integración grupal. Manifiesta alta motivación intrínseca por asignaturas de Ciencia, Tecnología y Arte.',
      inf_psico_cualitativo_motor: 'Motricidad fina conservada con control grafoescritor adecuado para su rango cronológico, fluidez manual y coordinación óculo-motriz sin desvíos.',

      // 8 & 9. Revaluación Capacidad Intelectual (NEEP & NEET FIL)
      reval_intelectual_grado: 'Leve',
      reval_intelectual_cambios: 'No presenta cambios sustantivos. Se ratifica el diagnóstico del déficit asociado para sostener apoyos.',
      reval_intelectual_avances: 'Se aprecia consolidación favorable de conductas adaptativas en el marco escolar. Logra autonomía en trabajos prácticos.',
      reval_intelectual_progresos: 'Madurez incrementada en habilidades sociales prácticas y manejo del dinero de consumo diario.',

      // 10. Revaluación Trastorno del Espectro Autista (TEA)
      reval_tea_interaccion: 'Demuestra progresos significativos en la aproximación ocular directa ante diálogos individuales y seguimiento fluido de dinámicas colaborativas de curso.',
      reval_tea_comunicacion: 'Participa con agrado en intercambios verbales guiados en el aula de recursos, aunque puede requerir claves visuales claras ante metáforas.',
      reval_tea_cognitivo: 'Excelente razonamiento lógico visual temático. Muestra focos marcados de excelencia conceptual en áreas de tecnología y ciencias naturales.',
      reval_tea_sensorial: 'Notable disminución de la respuesta ansiosa o agresión ante sobrecargas acústicas leves del aula, utilizando pausas de autorregulación activas.',

      // 11. Revaluación Déficit Atencional (TDAH)
      reval_tda_atencion: 'Estudiante conserva la atención sostenida por períodos mayores de 25 minutos con andamiaje de organizadores gráficos.',
      reval_tda_impulsividad: 'Comportamiento en aula común muestra mayor autorregulación. Respeta turnos de palabra en debates de aula sin interrumpir.',
      reval_tda_hiperactividad: 'Canaliza adecuadamente la inquietud corporal a través de encargos prácticos de apoyo guiados por el docente jefe de curso.',

      // 12. Revaluación Trastorno Específico del Lenguaje (TEL)
      reval_tel_exp_diag: 'TEL Mixto',
      reval_tel_expresivo: 'Se aprecia mayor estructuración formal sintáctica en discursos extensos, con adecuada articulación de sinfones.',
      reval_tel_comprensivo: 'Logra comprender de manera satisfactoria instrucciones secuenciales de tres pasos correlativos e inferir ideas principales de fábulas.',
      reval_tel_pragmatico: 'Ajusta su tono de voz y volumen según el contexto del aula o patio de juegos, respetando turnos comunicacionales.',

      // 13. Revaluación Disfasia Severa o Trastorno Central del Lenguaje
      reval_disfasia_fono: 'Plano fonológico con alta inteligibilidad. Plano receptivo acorde a exigencias curriculares.',
      reval_disfasia_lexico: 'Hitos léxicos incrementados con manejo adecuado de vocablo técnico básico escolar.',
      reval_disfasia_morfosintaxis: 'Estructuración oracional correcta con nexos y concordancia formal de género y número.',
      reval_disfasia_pragmatico: 'Mantiene buen contacto visual y atingencia temática sostenida.',

      // 14. Revaluación Dificultad Aprendizaje (DEA)
      reval_dea_lectura: 'Se registra un aumento progresivo en la velocidad lectora a nivel formal. Requiere apoyo permanente para inferencias implícitas complejas.',
      reval_dea_escritura: 'Trazado grafoescritor claro y legible. Manifiesta adecuada coherencia temática estructural en resúmenes narrados espontáneos.',
      reval_dea_mates: 'Resolución fluida de operaciones lógicas básicas de adición e iniciación adecuada de algoritmos multiplicativos.',

      // 15. Revaluación Discapacidad Auditiva
      reval_aud_restos: 'Adecuada funcionalidad auditiva asistida por implante coclear bilateral con un 85% de captación en aula silenciada.',
      reval_aud_comunicacion: 'Excelente adaptabilidad a dinámicas académicas integradas por medio del apoyo de lengua de señas coordinado.',

      // 16. Revaluación Discapacidad Visual
      reval_vis_ayudas: 'El estudiante utiliza adecuadamente macrotipos, lupas de apoyo físico sistemático y software de lectura auditiva para textos narrativos extensos.',
      reval_vis_desplazamiento: 'Logra desplazamiento motriz independiente y seguro por dependencias escolares (biblioteca, laboratorios, patios de recreo).',

      // 17. Revaluación Discapacidad Motora
      reval_mot_postural: 'Conserva equilibrio estático y sedestación idónea con andamiaje de silla ergonómica adaptada y mesa con inclinación en aula formal.',
      reval_mot_autonomia: 'Logra manipular y trasladar cuadernos de estudio de forma autónoma utilizando estuches con presas de agarre ergonómico adaptados.',

      // 18. Revaluación Discapacidad Múltiple
      reval_mul_sensorial: 'Canales auditivos y visuales corregidos conservan destreza adaptativa óptima para responder a dinámicas orales guiadas.',
      reval_mul_cognitivo: 'Responde favorablemente a la resolución de problemas lógicos-concretos con apoyos de material manipulativo concreto.',

      // 19. FUDEI Formulario Completo
      fudei_nee_tipo: 'NEET',
      fudei_diagnostico_fudei: 'Trastorno de Déficit Atencional (TDAH)',
      fudei_consentimiento_fecha: today,
      fudei_anamnesis_check: 'SI',
      fudei_examen_medico_fecha: today,
      fudei_especialistas_requeridos: 'Profesor de Educación Diferencial, Psicólogo Infantil, Neurólogo de apoyo',
      fudei_adecuacion_requerida: 'SI (Decreto 83 / Adecuaciones de Acceso de Aula y de Tiempo para evaluaciones escolares)',

      // --- Interactive Options & Checkboxes default markings ---
      consentimiento_voluntad: 'si',
      consentimiento_eval_psicopedagogica: 'si',
      consentimiento_eval_medica: 'si',
      consentimiento_eval_cognitiva: 'si',
      consentimiento_eval_fono: 'si',
      consentimiento_eval_to: 'no',
      consentimiento_eval_kine: 'no',
      consentimiento_eval_social: 'no',
      consentimiento_nee_tipo: 'transitoria',
      consentimiento_compromiso_familia: 'si',

      poder_simple_retirar: 'si',
      poder_simple_firmar: 'si',
      poder_simple_entrevistas: 'si',
      poder_simple_decisiones: 'no',

      informe_proceso_tipo: 'revaluacion',
      informe_diag_dea: 'no',
      informe_diag_tel: 'no',
      informe_diag_tda: 'si',
      informe_diag_tea: 'no',
      informe_diag_fil: 'no',
      informe_diag_di: 'no',
      informe_diag_otro: 'no',
      informe_apoyo_comun: 'si',
      informe_apoyo_recursos: 'si',
      informe_apoyo_adecuacion_acceso: 'si',
      informe_apoyo_adecuacion_obj: 'no',
      informe_apoyo_especialistas: 'si',
      informe_continuidad_pie: 'si',
      informe_continuidad_egreso: 'no',
      informe_continuidad_deriv_comun: 'no',
      informe_continuidad_deriv_externa: 'no',

      salud_tipo_proceso: 'revaluacion',
      salud_diag_tda: 'si',
      salud_diag_tea: 'no',
      salud_diag_tel: 'no',
      salud_diag_sensorial: 'no',
      salud_diag_motor: 'no',
      salud_diag_otro: 'no',
      salud_examen_visual: 'si',
      salud_examen_auditivo: 'si',
      salud_examen_fisico: 'si',
      salud_examen_neuro: 'si',
      salud_deriv_pie: 'si',
      salud_deriv_to: 'no',
      salud_medicacion: 'no',
      salud_control_medico: 'si',
      salud_visual_normal: 'si',
      salud_auditivo_normal: 'si',
      salud_motor_normal: 'si',

      anam_parto_normal: 'si',
      anam_parto_cesarea: 'no',
      anam_parto_forceps: 'no',
      anam_motor_cefalo_normal: 'si',
      anam_motor_marcha_normal: 'si',
      anam_motor_esfinter_diurno: 'si',
      anam_motor_esfinter_nocturno: 'si',
      anam_leng_primeras_palabras_1ano: 'si',
      anam_leng_oraciones_2ano: 'si',
      anam_familiar_dea: 'no',
      anam_familiar_tel: 'no',
      anam_familiar_tda: 'si',
      anam_familiar_psiquiatrica: 'no',
      anam_habitos_sueno_normal: 'si',
      anam_habitos_alimentacion_normal: 'si',
      anam_habitos_vestuario_normal: 'si',
      anam_social_sociable: 'si',
      anam_social_aislado: 'no',
      anam_social_agresivo: 'no',

      deteccion_p1: 'si',
      deteccion_p2: 'si',
      deteccion_p3: 'si',
      deteccion_p4: 'si',
      deteccion_p5: 'si',
      deteccion_p6: 'no',
      deteccion_p7: 'si',
      deteccion_p8: 'si',
      deteccion_p9: 'no',
      deteccion_p10: 'si',
      deteccion_p11: 'no',
      deteccion_p12: 'si',
      deteccion_p13: 'si',
      deteccion_dua_paso: 'si',
      deteccion_dua_visual: 'si',
      deteccion_dua_oral: 'si',
      deteccion_dua_tiempo: 'si',

      inf_psico_diag_dea: 'no',
      inf_psico_diag_tel: 'no',
      inf_psico_diag_tda: 'si',
      inf_psico_diag_fil: 'no',
      inf_psico_diag_otro: 'no',

      fudei_proceso_ingreso: 'no', // (defaults to Revaluación)
      fudei_nee_transitoria: 'si',
      fudei_diag_tda: 'si',
      fudei_diag_tel: 'no',
      fudei_diag_dea: 'no',
      fudei_diag_fil: 'no',
      fudei_diag_tea: 'no',
      fudei_diag_di: 'no',
      fudei_diag_otro: 'no',
      fudei_prof_diferencial: 'si',
      fudei_prof_psicologo: 'si',
      fudei_prof_fono: 'no',
      fudei_prof_to: 'no',
      fudei_prof_medico: 'si',
      fudei_recursos_si: 'si',
      fudei_acc_formato: 'si',
      fudei_acc_tiempo: 'si',
      fudei_acc_concreto: 'si',
      fudei_acc_eval_corta: 'si',
      fudei_obj_si: 'no',

      reval_tel_subtipo_exp: 'si',
      reval_tel_eval_fon: 'si',
      reval_tel_eval_lex: 'si',
      reval_tel_eval_sin: 'si',
      reval_tel_eval_pra: 'si',

      reval_tda_atencion_eval: 'si',
      reval_tda_hiperactividad_eval: 'si',
      reval_tda_impulsividad_eval: 'si'
    };
    
    setFormFields(defaultFields);
  }, [selectedStudentId, targetStudent, targetEnrollment, activeDocId, loadedDocId]);

  const handleStudentSelectChange = (id: string) => {
    setLoadedDocId(null);
    setSelectedStudentId(id);
  };

  const currentForm = MINEDUC_FORMS.find(f => f.id === activeDocId) || MINEDUC_FORMS[0];

  const updateField = (fieldId: string, val: string) => {
    setFormFields(prev => ({
      ...prev,
      [fieldId]: val
    }));
  };

  // 1. High-Fidelity Printing mimicking Chilean MINEDUC papers (Strict margins, borders, Chilean logo layout)
  const handlePrintDoc = () => {
    const printContent = document.getElementById('printable-area-mineduc')?.innerHTML;
    if (printContent) {
      const printWindow = window.open('', '_blank');
      if (printWindow) {
        printWindow.document.write(`
          <html>
            <head>
              <title>Documento Oficial Ministerio de Educación de Chile - PIE</title>
              <style>
                @page {
                  size: letter;
                  margin: 14mm 12mm 14mm 12mm;
                }
                
                html, body {
                  background-color: #ffffff !important;
                  color: #000000 !important;
                  margin: 0 !important;
                  padding: 0 !important;
                  font-family: 'Arial', 'Helvetica', sans-serif !important;
                  -webkit-print-color-adjust: exact !important;
                  print-color-adjust: exact !important;
                  color-adjust: exact !important;
                }

                * {
                  -webkit-print-color-adjust: exact !important;
                  print-color-adjust: exact !important;
                  color-adjust: exact !important;
                  box-sizing: border-box !important;
                }

                /* High Fidelity Page Replications */
                .mineduc-page-sheet {
                  background-color: #ffffff !important;
                  color: #000000 !important;
                  padding: 0 !important;
                  margin-bottom: 0 !important;
                  border: none !important;
                  box-shadow: none !important;
                  font-size: 8px !important;
                  page-break-after: always !important;
                  box-sizing: border-box !important;
                  width: 100% !important;
                  display: block !important;
                }

                .mineduc-page-sheet:last-child {
                  page-break-after: avoid !important;
                  margin-bottom: 0 !important;
                }

                /* Typography and structure helpers */
                .mineduc-header-container {
                  display: flex !important;
                  justify-content: space-between !important;
                  align-items: flex-start !important;
                  border-bottom: 2px solid #000000 !important;
                  padding-bottom: 6px !important;
                  margin-bottom: 10px !important;
                }

                .mineduc-table {
                  width: 100% !important;
                  border-collapse: collapse !important;
                  margin-top: 5px !important;
                  margin-bottom: 8px !important;
                  border: 1.5px solid #000000 !important;
                }

                .mineduc-table td, .mineduc-table th {
                  border: 1px solid #000000 !important;
                  padding: 3.5px 5px !important;
                  font-size: 7.5px !important;
                  vertical-align: top !important;
                  text-align: left !important;
                  color: #000000 !important;
                }

                /* Colored headers matching official documents */
                .mineduc-label-col {
                  background-color: #F2F2F2 !important;
                  font-weight: bold !important;
                  width: 25% !important;
                }

                .mineduc-section-title {
                  background-color: #E2EFDA !important; /* Pastel Green */
                  color: #000000 !important;
                  font-weight: bold !important;
                  font-size: 8px !important;
                  border: 1.5px solid #000000 !important;
                  padding: 4px 6px !important;
                  margin-top: 12px !important;
                  margin-bottom: 4px !important;
                  text-transform: uppercase !important;
                  letter-spacing: 0.3px !important;
                }

                .fudei-section-title {
                  background-color: #BDD7EE !important; /* Soft steel blue */
                  color: #000000 !important;
                  font-weight: bold !important;
                  font-size: 8px !important;
                  border: 1.5px solid #000000 !important;
                  padding: 4px 6px !important;
                  margin-top: 12px !important;
                  margin-bottom: 4px !important;
                  text-transform: uppercase !important;
                }

                .eval-section-title {
                  background-color: #FFF2CC !important; /* Soft yellow */
                  color: #000000 !important;
                  font-weight: bold !important;
                  font-size: 8px !important;
                  border: 1.5px solid #000000 !important;
                  padding: 4px 6px !important;
                  margin-top: 12px !important;
                  margin-bottom: 4px !important;
                  text-transform: uppercase !important;
                }

                .autoriza-section-title {
                  background-color: #FCE4D6 !important; /* Soft orange/salmon */
                  color: #000000 !important;
                  font-weight: bold !important;
                  font-size: 8px !important;
                  border: 1.5px solid #000000 !important;
                  padding: 4px 6px !important;
                  margin-top: 12px !important;
                  margin-bottom: 4px !important;
                  text-transform: uppercase !important;
                }

                .mineduc-title-banner {
                  border: 1.5px solid #000000 !important;
                  background-color: #F2F2F2 !important;
                  text-align: center !important;
                  padding: 6px 4px !important;
                  margin-bottom: 10px !important;
                  font-weight: bold !important;
                  text-transform: uppercase !important;
                  line-height: 1.2 !important;
                }

                .mineduc-title-banner h1 {
                  font-size: 9.5px !important;
                  font-weight: 900 !important;
                  margin: 2px 0 2px 0 !important;
                  color: #000000 !important;
                }

                .mineduc-title-banner p {
                  font-size: 7px !important;
                  margin: 0 !important;
                  font-weight: normal !important;
                }

                /* Checkbox components */
                .mineduc-checkbox-row {
                  display: flex !important;
                  gap: 12px !important;
                  margin-top: 3px !important;
                  margin-bottom: 3px !important;
                }

                .mineduc-checkbox-item {
                  display: inline-flex !important;
                  align-items: center !important;
                  font-weight: bold !important;
                  font-size: 7.5px !important;
                }

                .mineduc-checkbox-box {
                  border: 1px solid #000000 !important;
                  width: 10px !important;
                  height: 10px !important;
                  margin-right: 4px !important;
                  text-align: center !important;
                  line-height: 9px !important;
                  font-weight: bold !important;
                  font-size: 8px !important;
                  display: inline-block !important;
                }

                .mineduc-text-justify {
                  text-align: justify !important;
                  font-size: 8px !important;
                  line-height: 1.35 !important;
                  margin-bottom: 6px !important;
                }

                /* Signature Grid and stamp boxes */
                .mineduc-signatures-grid {
                  margin-top: 25px !important;
                  display: flex !important;
                  justify-content: space-between !important;
                  text-align: center !important;
                  page-break-inside: avoid !important;
                }

                .mineduc-signature-col {
                  width: 32% !important;
                  display: flex !important;
                  flex-direction: column !important;
                  align-items: center !important;
                  font-size: 7px !important;
                  line-height: 1.2 !important;
                }

                .mineduc-signature-line {
                  width: 100% !important;
                  border-top: 1px solid #000000 !important;
                  margin-bottom: 4px !important;
                  padding-top: 2px !important;
                }

                .mineduc-stamp-box {
                  border: 1px dashed #000055 !important;
                  padding: 8px 4px !important;
                  text-align: center !important;
                  width: 110px !important;
                  height: 60px !important;
                  font-size: 6.5px !important;
                  line-height: 1.1 !important;
                  color: #000055 !important;
                  background-color: #fafaff !important;
                }
              </style>
            </head>
            <body>
              ${printContent}
              <script>
                window.onload = function() {
                  // Small timeout to allow styles compilation in print mode
                  setTimeout(function() {
                    window.print();
                    setTimeout(function() { window.close(); }, 500);
                  }, 150);
                };
              </script>
            </body>
          </html>
        `);
        printWindow.document.close();
      } else {
        window.print();
      }
    }
  };

  // 2. Clear fields to start a new ministerial document draft
  const handleNewDoc = () => {
    setLoadedDocId(null);
    alert('Borrador de plantilla reiniciado. Los campos se completaron con los valores iniciales del alumno asignado para agilizar el diligenciamiento.');
  };

  // 3. Save completed data state inside active student profile
  const handleSaveDocToFicha = () => {
    const matchedRecord = pieRecords.find(p => p.studentId === selectedStudentId);
    const formTitle = `${currentForm.name} - ${new Date().toLocaleDateString('es-CL')}`;

    const titleInput = prompt(
      loadedDocId ? 'Actualizar título del documento en la Ficha del alumno:' : 'Ingrese un título descriptivo para guardar en la Ficha de Registro del Estudiante:',
      loadedDocId ? (savedDocs.find(d => d.id === loadedDocId)?.title || formTitle) : formTitle
    );

    if (titleInput === null) return;
    const finalTitle = titleInput.trim() || formTitle;

    if (loadedDocId) {
      // Update
      setSavedDocs(prev => prev.map(d => {
        if (d.id === loadedDocId) {
          return {
            ...d,
            title: finalTitle,
            savedAt: new Date().toISOString(),
            formData: formFields
          };
        }
        return d;
      }));
      alert('¡Documento ministerial actualizado con éxito en el expediente del alumno!');
    } else {
      // Create new
      const newDoc = {
        id: `MIN-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        studentId: selectedStudentId,
        studentName: matchedRecord?.studentName || 'Estudiante',
        docType: currentForm.id,
        savedAt: new Date().toISOString(),
        title: finalTitle,
        formData: formFields
      };
      setSavedDocs(prev => [...prev, newDoc]);
      setLoadedDocId(newDoc.id);
      alert('¡Documento oficial guardado con éxito! Se archivó correctamente en el historial de revaluaciones de la ficha.');
    }
  };

  // 4. Download document as txt file
  const handleDownloadDoc = () => {
    let outputDoc = `=============================================================================
GOBIERNO DE CHILE - MINISTERIO DE EDUCACIÓN (MINEDUC)
DECRETO COMPLEMENTARIO N° 170/2009 - LEY DE SUBVENCIONES 20.201
=============================================================================
DOCUMENTO: ${currentForm.name}
DECRETO ASOCIADO: ${currentForm.decreto}
RESPONSABLE: ${formFields.inf_familia_profesional || 'Coordinador PIE'}
ESTABLECIMIENTO: ${formFields.establecimiento} (RBD: ${formFields.rbd})
=============================================================================
ANTECEDENTES GENERALES DEL ESTUDIANTE:
-----------------------------------------------------------------------------
- Estudiante: ${targetStudent?.studentName || 'N/A'}
- RUN Alumno: ${targetStudent?.studentId || 'N/A'}
- Curso Académico: ${targetStudent?.grade || 'N/A'}
- Fecha de Emisión: ${new Date().toLocaleDateString('es-CL')}
- Comuna: ${formFields.comuna}
-----------------------------------------------------------------------------
SÍNTESIS DE REGISTROS COMPLETADOS:\n`;

    Object.entries(formFields).forEach(([k, v]) => {
      outputDoc += `- ${k.toUpperCase().replace(/_/g, ' ')}: ${v}\n`;
    });

    outputDoc += `\n=============================================================================
LOS DATOS CONTENIDOS EN ESTE DOCUMENTO SON CONFIDENCIALES Y RESERVADOS.
SANCIONADO POR LEY EN CASO DE COMUNICACIÓN O USO INDEBIDO.
=============================================================================`;

    const blob = new Blob([outputDoc], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Certificado_Official_${currentForm.id}_${selectedStudentId}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // 5. Handle draft file parsing and live data import
  const handleFileImport = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const content = e.target?.result as string;
      if (!content) return;

      try {
        // Attempt 1: JSON format
        if (file.name.endsWith('.json') || content.trim().startsWith('{')) {
          const parsed = JSON.parse(content);
          if (parsed.formData) {
            setFormFields(prev => ({ ...prev, ...parsed.formData }));
            if (parsed.docType) {
              const matchedForm = MINEDUC_FORMS.find(f => f.id === parsed.docType);
              if (matchedForm) {
                setActiveDocId(parsed.docType);
                setActiveCategory(matchedForm.category);
              }
            }
            alert('✔ ¡Éxito! El archivo JSON de respaldo fue cargado correctamente y se autocompletaron todos los campos oficiales en el previsualizador.');
            return;
          }
        }

        // Attempt 2: Plain text lines parsing (- KEY: VALUE)
        const lines = content.split('\n');
        const importedFields: Record<string, string> = {};
        let docTypeId = '';

        lines.forEach(line => {
          if (line.includes('DOCUMENTO: ')) {
            const formName = line.split('DOCUMENTO: ')[1]?.trim();
            const found = MINEDUC_FORMS.find(f => f.name.toLowerCase() === formName.toLowerCase() || f.name.toLowerCase().includes(formName.toLowerCase()));
            if (found) docTypeId = found.id;
          }

          if (line.trim().startsWith('- ')) {
            const cleanLine = line.trim().substring(2);
            const firstColonIdx = cleanLine.indexOf(':');
            if (firstColonIdx !== -1) {
              const rawKey = cleanLine.substring(0, firstColonIdx).trim();
              const rawValue = cleanLine.substring(firstColonIdx + 1).trim();
              const matchedKey = rawKey.toLowerCase().replace(/ /g, '_');
              if (matchedKey && rawValue) {
                importedFields[matchedKey] = rawValue;
              }
            }
          }
        });

        if (Object.keys(importedFields).length > 0) {
          if (docTypeId) {
            const matchedForm = MINEDUC_FORMS.find(f => f.id === docTypeId);
            if (matchedForm) {
              setActiveDocId(docTypeId);
              setActiveCategory(matchedForm.category);
            }
          }
          setFormFields(prev => ({ ...prev, ...importedFields }));
          alert(`✔ ¡Éxito! Se analizaron y cargaron ${Object.keys(importedFields).length} registros y campos de texto oficiales desde el borrador de texto (.txt) del MINEDUC.`);
        } else {
          alert('No se encontraron registros de datos compatibles en el archivo de texto. Asegúrese de que sea un archivo descargado o con formato "- CAMPO: VALOR".');
        }
      } catch (err) {
        console.error('Error importing file:', err);
        alert('Disculpe, ocurrió un problema al analizar el archivo. Por favor verifique que sea un documento .txt o .json válido.');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="space-y-6 text-left">
      
      {/* Banner */}
      <div className="bg-slate-100 border border-violet-200 border-l-4 border-l-violet-600 text-slate-800 rounded-2xl p-6 shadow-xs flex justify-between items-center flex-wrap gap-4 select-none">
        <div className="space-y-1">
          <h2 className="font-extrabold text-sm tracking-tight uppercase flex items-center gap-1.5 text-indigo-700">
            <Sparkles className="w-5 h-5 text-indigo-600 animate-pulse" />
            Compilador y Generador de Documentos Oficiales MINEDUC (Mineduc Digital)
          </h2>
          <p className="text-[11px] text-slate-600 max-w-4xl leading-relaxed">
            Diligencie, complete en vivo y firme digitalmente todos los formularios y autorizaciones oficiales dictadas por el Ministerio de Educación de Chile para procesos PIE y Decreto Supremos N° 170. No use software externos; imprima de manera inmediata bajo estándares estomatológicos ministeriales.
          </p>
        </div>
        <div className="flex gap-2">
          <span className="bg-white border border-slate-300 text-slate-700 font-extrabold px-3 py-1 rounded-full text-[9px] uppercase font-mono tracking-wider shadow-3xs">
            19 Formularios Autorizados
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* SIDEBAR: Student Select & 19 Forms categories grouped */}
        <div className="lg:col-span-4 space-y-4 font-sans">
          
          {/* Active Pupilo Selection */}
          <div className="bg-white border p-4 rounded-xl space-y-3 shadow-xs text-left">
            <h3 className="font-extrabold text-xs text-indigo-950 uppercase tracking-wider flex items-center gap-1.5 border-b pb-1.5">
              <User className="w-4 h-4 text-slate-500" />
              1. Seleccionar Estudiante PIE
            </h3>

            <div>
              <label className="block text-[10px] uppercase font-bold text-slate-500 mb-1">Nombre Alumno Activo</label>
              <select
                value={selectedStudentId}
                onChange={e => handleStudentSelectChange(e.target.value)}
                className="w-full bg-slate-50 border border-slate-305 border-slate-200 rounded-lg p-2 font-bold text-slate-800 text-xs cursor-pointer focus:outline-indigo-500"
              >
                {pieRecords.map(student => (
                  <option key={student.studentId} value={student.studentId}>
                    👤 {student.studentName} ({student.grade} - {student.diagnosticCode})
                  </option>
                ))}
              </select>
            </div>

            {targetStudent && (
              <div className="p-3 bg-indigo-50/50 rounded-lg text-[10.5px] border border-indigo-100 space-y-1 font-semibold text-slate-700">
                <p>📌 <strong className="text-slate-900">Tipo de NEE:</strong> {targetStudent.diagnosisType} ({targetStudent.diagnosticCode})</p>
                <p>📑 <strong className="text-slate-900">Especialista Coordinador:</strong> {targetStudent.specialistName}</p>
                <p>🕒 <strong className="text-slate-900">Carga Horas PIE:</strong> {targetStudent.weeklyHours} semanales</p>
                {targetEnrollment && (
                  <p>👥 <strong className="text-slate-900">Tutor de Registro:</strong> {targetEnrollment.tutorName} ({targetEnrollment.tutorRelationship})</p>
                )}
              </div>
            )}
          </div>

          {/* Grouped Category Categories for 19 Mineduc forms */}
          <div className="bg-white border rounded-xl shadow-xs overflow-hidden">
            <div className="p-3 bg-slate-50 border-b flex justify-between items-center select-none">
              <h3 className="font-extrabold text-xs text-indigo-950 uppercase tracking-wider">
                2. Plantillas Oficiales Mineduc
              </h3>
            </div>

            {/* Main Categories Navigation Tabs */}
            <div className="grid grid-cols-4 border-b text-center text-[10px] bg-slate-100 select-none">
              <button
                onClick={() => {
                  setActiveCategory('autorizaciones');
                  const first = MINEDUC_FORMS.find(f => f.category === 'autorizaciones');
                  if (first) { setActiveDocId(first.id); setLoadedDocId(null); }
                }}
                className={`py-2 px-1 font-extrabold uppercase border-r tracking-tight cursor-pointer ${activeCategory === 'autorizaciones' ? 'bg-white text-indigo-700 border-b-2 border-b-indigo-650' : 'text-slate-500'}`}
              >
                AUTORIZ.
              </button>
              <button
                onClick={() => {
                  setActiveCategory('evaluaciones');
                  const first = MINEDUC_FORMS.find(f => f.category === 'evaluaciones');
                  if (first) { setActiveDocId(first.id); setLoadedDocId(null); }
                }}
                className={`py-2 px-1 font-extrabold uppercase border-r tracking-tight cursor-pointer ${activeCategory === 'evaluaciones' ? 'bg-white text-indigo-700 border-b-2 border-b-indigo-650' : 'text-slate-500'}`}
              >
                EVAL.
              </button>
              <button
                onClick={() => {
                  setActiveCategory('fudei');
                  const first = MINEDUC_FORMS.find(f => f.category === 'fudei');
                  if (first) { setActiveDocId(first.id); setLoadedDocId(null); }
                }}
                className={`py-2 px-1 font-extrabold uppercase border-r tracking-tight cursor-pointer ${activeCategory === 'fudei' ? 'bg-white text-indigo-700 border-b-2 border-b-indigo-650' : 'text-slate-500'}`}
              >
                FUDEI
              </button>
              <button
                onClick={() => {
                  setActiveCategory('revaluaciones');
                  const first = MINEDUC_FORMS.find(f => f.category === 'revaluaciones');
                  if (first) { setActiveDocId(first.id); setLoadedDocId(null); }
                }}
                className={`py-2 px-1 font-extrabold uppercase tracking-tight cursor-pointer ${activeCategory === 'revaluaciones' ? 'bg-white text-indigo-700 border-b-2 border-b-indigo-650' : 'text-slate-500'}`}
              >
                SÍNTESIS N°170
              </button>
            </div>

            {/* List of 19 forms belonging to active selection */}
            <div className="divide-y text-xs max-h-[300px] overflow-y-auto">
              {MINEDUC_FORMS
                .filter(form => form.category === activeCategory)
                .map(form => (
                  <button
                    key={form.id}
                    onClick={() => { setActiveDocId(form.id); setLoadedDocId(null); }}
                    className={`w-full text-left p-2.5 hover:bg-slate-50 transition-colors flex items-start gap-2.5 cursor-pointer ${
                      activeDocId === form.id && !loadedDocId ? 'bg-indigo-50 border-l-4 border-indigo-600 font-extrabold text-indigo-900' : 'text-slate-700'
                    }`}
                  >
                    <div className="mt-0.5 shrink-0">
                      {form.category === 'autorizaciones' && <FileCheck className="w-3.5 h-3.5 text-indigo-600 font-bold" />}
                      {form.category === 'evaluaciones' && <ClipboardList className="w-3.5 h-3.5 text-orange-500" />}
                      {form.category === 'fudei' && <Stamp className="w-3.5 h-3.5 text-emerald-600 animate-spin-slow" />}
                      {form.category === 'revaluaciones' && <Brain className="w-3.5 h-3.5 text-purple-500" />}
                    </div>
                    <div className="space-y-0.5 leading-tight">
                      <p className="font-bold text-[10.5px]/tight">{form.name}</p>
                      <p className="text-[9px] text-slate-450 text-slate-400 font-normal truncate max-w-[210px]">{form.description}</p>
                      <p className="text-[8px] font-mono text-indigo-500 font-semibold">{form.decreto} &bull; {form.pages} pág.</p>
                    </div>
                  </button>
                ))}
            </div>
          </div>

          {/* Ficha Document History for currently selected student */}
          <div className="bg-white border rounded-xl shadow-xs overflow-hidden">
            <div className="p-3 bg-slate-50 border-b flex justify-between items-center select-none">
              <h3 className="font-extrabold text-xs text-indigo-950 uppercase tracking-wider flex items-center gap-10">
                <span className="flex items-center gap-1"><FolderOpen className="w-3.5 h-3.5 text-slate-550" /> 3. Documentos Archivados</span>
              </h3>
              <span className="bg-slate-200 text-slate-700 px-2 py-0.5 rounded-full font-mono text-[9px] font-bold">
                {savedDocs.filter(d => d.studentId === selectedStudentId).length}
              </span>
            </div>

            <div className="divide-y text-xs max-h-[180px] overflow-y-auto">
              {savedDocs
                .filter(d => d.studentId === selectedStudentId)
                .map(doc => {
                  const correlatedForm = MINEDUC_FORMS.find(f => f.id === doc.docType);
                  return (
                    <div key={doc.id} className="p-2.5 hover:bg-slate-50 flex justify-between items-center gap-2">
                      <button
                        onClick={() => setLoadedDocId(doc.id)}
                        className={`text-left flex-grow focus:outline-none cursor-pointer ${
                          loadedDocId === doc.id ? 'font-black text-indigo-600' : 'text-slate-700 font-medium'
                        }`}
                      >
                        <p className="truncate block max-w-[190px] font-semibold text-[10.5px]">📄 {doc.title}</p>
                        <p className="text-[8.5px] text-slate-400 font-normal">
                          {correlatedForm?.name || 'Mineduc Doc'} &bull; {new Date(doc.savedAt).toLocaleDateString('es-CL')}
                        </p>
                      </button>
                      <button
                        onClick={() => {
                          if (confirm('¿Está seguro de que desea eliminar este documento ministerial del expediente del alumno?')) {
                            setSavedDocs(prev => prev.filter(d => d.id !== doc.id));
                            if (loadedDocId === doc.id) setLoadedDocId(null);
                          }
                        }}
                        className="text-rose-500 hover:text-rose-700 cursor-pointer p-1"
                        title="Eliminar Documento"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  );
                })}

              {savedDocs.filter(d => d.studentId === selectedStudentId).length === 0 && (
                <div className="text-center py-5 text-slate-400 text-[10px] italic">
                   No hay copias guardadas en caliente para este alumno. Rellene y haga clic en "Guardar en Ficha" para archivar.
                </div>
              )}
            </div>
          </div>

          {/* 4. Importar Borrador / TXT / JSON */}
          <div className="bg-gradient-to-br from-indigo-50/50 to-slate-50 border border-indigo-100 rounded-xl p-4 space-y-2.5 shadow-sm text-left">
            <h3 className="font-extrabold text-xs text-indigo-950 uppercase tracking-wider flex items-center gap-1.5 border-b pb-1.5 border-indigo-100 select-none">
              <UploadCloud className="w-4 h-4 text-indigo-600" />
              4. Importar Ficha desde Archivo (TXT/JSON)
            </h3>
            
            <p className="text-[9.5px]/normal text-slate-600 leading-normal font-semibold">
              ¿Tiene un respaldo descargado o borrador anterior (.txt o .json)? Suba el archivo aquí y la plataforma completará automáticamente todos los campos del formulario oficial de forma inmediata.
            </p>

            <div 
              className="border-2 border-dashed border-indigo-200 hover:border-indigo-500 rounded-lg p-4 text-center cursor-pointer transition-all bg-white hover:bg-indigo-50/10 group relative"
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                const file = e.dataTransfer.files[0];
                if (file) handleFileImport(file);
              }}
              onClick={() => {
                const input = document.createElement('input');
                input.type = 'file';
                input.accept = '.txt,.json';
                input.onchange = (e) => {
                  const file = (e.target as HTMLInputElement).files?.[0];
                  if (file) handleFileImport(file);
                };
                input.click();
              }}
            >
              <Upload className="w-5 h-5 text-indigo-400 group-hover:text-indigo-600 mx-auto mb-1.5 transition-colors" />
              <span className="block text-[10px] uppercase font-black text-slate-600 group-hover:text-indigo-950 select-none tracking-tight">Arrastre o Seleccione Archivo</span>
              <span className="block text-[8px] text-slate-400 mt-0.5 select-none font-mono">Formatos: .txt / .json</span>
            </div>
          </div>

        </div>

        {/* DETAILS EDITOR & REAL-TIME PREVIEW */}
        <div className="lg:col-span-8 bg-white border rounded-xl shadow-xs overflow-hidden flex flex-col md:grid md:grid-cols-2">
          
          {/* EDIT COLUM */}
          <div className="p-4 border-b md:border-b-0 md:border-r space-y-4 max-h-[660px] overflow-y-auto text-left bg-slate-50/50">
            <div className="flex justify-between items-center border-b pb-1.5 select-none">
              <span className="font-extrabold text-[10px] text-slate-500 uppercase tracking-widest block">📝 Diligenciar Plantilla</span>
              <div className="flex gap-1">
                {loadedDocId && (
                  <span className="bg-amber-100 text-amber-800 font-mono text-[8px] px-1.5 py-0.5 rounded font-bold uppercase animate-pulse">
                     MODIFICANDO EXPEDIENTE
                  </span>
                )}
                <span className="bg-indigo-100 text-indigo-850 font-mono text-[8px] px-1.5 py-0.5 rounded font-bold uppercase">
                   Campos en Vivo
                </span>
              </div>
            </div>

            <div className="space-y-4 text-xs font-sans">
              
              {/* PAGE SELECTOR TABS HEADER */}
              <div className="bg-slate-100 p-2 rounded-lg border border-slate-200">
                <div className="flex justify-between items-center mb-1.5 font-sans">
                  <span className="font-extrabold text-slate-600 text-[9px] uppercase tracking-wider">Navegación de Páginas del Formulario</span>
                  <span className="bg-indigo-650 bg-indigo-600 text-white font-mono text-[9px] font-black px-1.5 py-0.5 rounded">
                    Hoja {editorActivePage} de {currentForm.pages || 1}
                  </span>
                </div>
                <div className="flex gap-1 overflow-x-auto pb-1 scrollbar-none">
                  {Array.from({ length: currentForm.pages || 1 }, (_, i) => i + 1).map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setEditorActivePage(p)}
                      className={`px-3 py-1 text-[10px] font-extrabold rounded cursor-pointer transition-all ${
                        editorActivePage === p
                          ? 'bg-indigo-600 text-white shadow-sm'
                          : 'bg-white text-slate-700 hover:bg-slate-50 border border-slate-200'
                      }`}
                    >
                      Pág {p}
                    </button>
                  ))}
                </div>
              </div>

              <div className="p-2.5 bg-indigo-50/50 border border-indigo-100/80 text-indigo-950 text-[10px]/normal rounded-lg flex gap-1.5">
                <AlertCircle className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
                <div>
                  <p className="font-black uppercase tracking-wider text-[9px] mb-0.5 text-indigo-900">Formatos Oficiales Decreto 170</p>
                  <p className="font-semibold text-slate-700">Edite los campos de la página activa a continuación. Su previsualización de la derecha refleja este contenido de forma oficial e instantánea.</p>
                </div>
              </div>

              {/* Page-aware fields rendering using decoupled helper */}
              <div className="bg-white p-3 rounded-lg border border-slate-200 shadow-sm" key={`${currentForm.id}-${editorActivePage}`}>
                {renderEditorFields(currentForm.id, editorActivePage, formFields, updateField, targetStudent, targetEnrollment)}
              </div>
            </div>
          </div>

          {/* DYNAMIC HIGH-FIDELITY PREVIEW SHEET COLUMN */}
          <div className="p-4 bg-slate-900 flex flex-col justify-between max-h-[660px] overflow-hidden text-left relative">
            <div className="flex justify-between items-center border-b border-slate-700 pb-2 mb-3 select-none">
              <span className="font-extrabold text-[9px] text-slate-400 uppercase tracking-widest block font-sans">📄 Hoja Oficial Ministerial Replicada</span>
              <div className="bg-emerald-950 text-emerald-450 border border-emerald-800 font-mono text-[8px] px-1.5 py-0.5 rounded uppercase font-black">DOCUMENTO VÁLIDO</div>
            </div>

            <div className="bg-slate-950 text-slate-900 p-3 rounded-lg shadow-inner overflow-y-auto max-h-[500px] flex-grow select-none" id="printable-area-mineduc">
              
              {/* Embbeded print styles to ensure absolute consistency between on-screen preview and PDF printout */}
              <style dangerouslySetInnerHTML={{__html: `
                #printable-area-mineduc {
                  font-family: 'Calibri', 'Arial', sans-serif !important;
                  color: #000000 !important;
                  background-color: #0b1329 !important;
                  line-height: 1.35 !important;
                }
                .mineduc-page-sheet {
                  background-color: #ffffff !important;
                  color: #000000 !important;
                  padding: 24px !important;
                  margin-bottom: 24px !important;
                  border: 1.5px solid #000000 !important;
                  box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.5) !important;
                  border-radius: 4px !important;
                  font-size: 8.5px !important;
                  page-break-after: always !important;
                  box-sizing: border-box !important;
                }
                .mineduc-page-sheet:last-child {
                  margin-bottom: 0 !important;
                  page-break-after: avoid !important;
                }
                .mineduc-header-container {
                  display: flex !important;
                  justify-content: space-between !important;
                  align-items: flex-start !important;
                  border-bottom: 2px solid #000000 !important;
                  padding-bottom: 6px !important;
                  margin-bottom: 12px !important;
                }
                .mineduc-table {
                  width: 100% !important;
                  border-collapse: collapse !important;
                  margin-bottom: 10px !important;
                  margin-top: 5px !important;
                  border: 1.5px solid #000000 !important;
                }
                .mineduc-table td, .mineduc-table th {
                  border: 1px solid #000000 !important;
                  padding: 4px 6px !important;
                  font-size: 8px !important;
                  vertical-align: top !important;
                  text-align: left !important;
                  color: #000000 !important;
                }
                .mineduc-label-col {
                  background-color: #F2F2F2 !important;
                  font-weight: bold !important;
                  width: 25% !important;
                }
                .mineduc-section-title {
                  background-color: #E2EFDA !important; /* Authentic green layout for synthetic revaluations */
                  color: #000000 !important;
                  font-weight: bold !important;
                  font-size: 8.5px !important;
                  border: 1.5px solid #000000 !important;
                  padding: 5px 8px !important;
                  margin-top: 14px !important;
                  margin-bottom: 6px !important;
                  text-transform: uppercase !important;
                  letter-spacing: 0.5px !important;
                }
                .fudei-section-title {
                  background-color: #BDD7EE !important; /* Soft steel blue for FUDEI elements */
                  color: #000000 !important;
                  font-weight: bold !important;
                  font-size: 8.5px !important;
                  border: 1.5px solid #000000 !important;
                  padding: 5px 8px !important;
                  margin-top: 14px !important;
                  margin-bottom: 6px !important;
                  text-transform: uppercase !important;
                }
                .eval-section-title {
                  background-color: #FFF2CC !important; /* soft yellow/orange for evaluations & salud */
                  color: #000000 !important;
                  font-weight: bold !important;
                  font-size: 8.5px !important;
                  border: 1.5px solid #000000 !important;
                  padding: 5px 8px !important;
                  margin-top: 14px !important;
                  margin-bottom: 6px !important;
                  text-transform: uppercase !important;
                }
                .autoriza-section-title {
                  background-color: #FCE4D6 !important; /* soft salmon peach for parent authorization forms */
                  color: #000000 !important;
                  font-weight: bold !important;
                  font-size: 8.5px !important;
                  border: 1.5px solid #000000 !important;
                  padding: 5px 8px !important;
                  margin-top: 14px !important;
                  margin-bottom: 6px !important;
                  text-transform: uppercase !important;
                }
                .mineduc-title-banner {
                  border: 1.5px solid #000000 !important;
                  background-color: #F2F2F2 !important;
                  text-align: center !important;
                  padding: 8px 5px !important;
                  margin-bottom: 12px !important;
                  font-weight: bold !important;
                  text-transform: uppercase !important;
                  line-height: 1.2 !important;
                }
                .mineduc-title-banner h1 {
                  font-size: 10px !important;
                  font-weight: 900 !important;
                  margin: 2px 0 0 0 !important;
                  color: #000000 !important;
                }
                .mineduc-title-banner p {
                  font-size: 7.5px !important;
                  margin: 0 !important;
                  font-weight: normal !important;
                }
                .mineduc-checkbox-row {
                  display: flex !important;
                  gap: 15px !important;
                  margin-top: 4px !important;
                  margin-bottom: 4px !important;
                }
                .mineduc-checkbox-item {
                  display: inline-flex !important;
                  align-items: center !important;
                  font-weight: bold !important;
                  font-size: 8px !important;
                }
                .mineduc-checkbox-box {
                  border: 1px solid #000000 !important;
                  width: 11px !important;
                  height: 11px !important;
                  margin-right: 5px !important;
                  text-align: center !important;
                  line-height: 10px !important;
                  font-weight: bold !important;
                  font-size: 9px !important;
                  display: inline-block !important;
                }
                .mineduc-text-justify {
                  text-align: justify !important;
                  font-size: 8.5px !important;
                  line-height: 1.4 !important;
                  margin-bottom: 8px !important;
                }
                .mineduc-signatures-grid {
                  margin-top: 30px !important;
                  display: flex !important;
                  justify-content: space-between !important;
                  text-align: center !important;
                  page-break-inside: avoid !important;
                }
                .mineduc-signature-col {
                  width: 32% !important;
                  display: flex !important;
                  flex-direction: column !important;
                  align-items: center !important;
                  font-size: 7.5px !important;
                  line-height: 1.2 !important;
                }
                .mineduc-signature-line {
                  width: 100% !important;
                  border-top: 1px solid #000000 !important;
                  margin-bottom: 4px !important;
                  padding-top: 2px !important;
                }
                .mineduc-stamp-box {
                  border: 1px dashed #000000 !important;
                  padding: 10px 5px !important;
                  text-align: center !important;
                  width: 110px !important;
                  height: 60px !important;
                  font-size: 7px !important;
                  line-height: 1.1 !important;
                }
                
                @media print {
                  #printable-area-mineduc {
                    background-color: #ffffff !important;
                    padding: 0 !important;
                    margin: 0 !important;
                  }
                  .mineduc-page-sheet {
                    margin-bottom: 0 !important;
                    border: none !important;
                    box-shadow: none !important;
                    padding: 0px !important;
                    page-break-after: always !important;
                  }
                }
              `}} />

              {Array.from({ length: currentForm.pages }).map((_, index) => {
                const pageNum = index + 1;
                return (
                  <div key={pageNum} className="mineduc-page-sheet select-none">
                    
                    {/* Page Header (Chilean Government Seal Header) */}
                    <div className="mineduc-header-container">
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <div style={{ width: '24px', height: '32px', display: 'flex', flexDirection: 'column', border: '1px solid #999', flexShrink: 0 }}>
                          <div style={{ backgroundColor: '#0033a0', height: '50%', width: '100%', position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <span style={{ color: '#ffffff', fontSize: '10px', lineHeight: '1' }}>★</span>
                          </div>
                          <div style={{ backgroundColor: '#d52b1e', height: '50%', width: '100%' }}></div>
                        </div>
                        <div style={{ lineHeight: '1', fontFamily: 'Arial, sans-serif' }}>
                          <p style={{ margin: 0, fontWeight: 'bold', fontSize: '8px', color: '#000000' }}>Ministerio de</p>
                          <p style={{ margin: 0, fontWeight: 'bold', fontSize: '8px', color: '#000000' }}>Educación</p>
                          <div style={{ height: '1.5px', backgroundColor: '#d52b1e', width: '38px', margin: '2px 0' }}></div>
                          <p style={{ margin: 0, fontSize: '6.5px', color: '#0033a0', fontWeight: 'bold' }}>Gobierno de Chile</p>
                        </div>
                      </div>
                      
                      <div style={{ textAlign: 'right', lineHeight: '1.2' }}>
                        <p style={{ margin: 0, fontWeight: 'extrabold', fontSize: '8.5px', color: '#000000' }}>REGISTRO OFICIAL DECRETO DE SUBVENCIONES N° 170</p>
                        <p style={{ margin: 0, fontSize: '7.5px', color: '#555555' }}>{schoolName} &bull; RBD: {formFields.rbd || schoolRbd}</p>
                      </div>
                    </div>

                    {/* Title Banner */}
                    <div className="mineduc-title-banner">
                      <p>PROGRAMA DE INTEGRACIÓN ESCOLAR (PIE) &bull; LEY N° 20.201</p>
                      <h1>{currentForm.name}</h1>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '2px', fontSize: '7px' }}>
                        <span>VÍA DE CO-ENSEÑANZA Y REGISTRO CLÍNICO-PEDAGÓGICO DE CONSTACIA DE REVALUACIONES</span>
                        <span style={{ fontWeight: 'bold', color: '#000000' }}>Página {pageNum} de {currentForm.pages}</span>
                      </div>
                    </div>

                    {/* Section I: GENERAL IDENTIFICATION TABLE (Always on Page 1) */}
                    {pageNum === 1 && (
                      <div>
                        <div className={currentForm.category === 'fudei' ? 'fudei-section-title' : currentForm.category === 'revaluaciones' ? 'mineduc-section-title' : currentForm.category === 'evaluaciones' ? 'eval-section-title' : 'autoriza-section-title'}>
                          I. IDENTIFICACIÓN GENERAL DEL ESTABLECIMIENTO Y ESTUDIANTE
                        </div>
                        
                        <table className="mineduc-table">
                          <tbody>
                            <tr>
                              <td className="mineduc-label-col">ESTABLECIMIENTO:</td>
                              <td style={{ fontWeight: 'bold', width: '40%' }}>{formFields.establecimiento || schoolName}</td>
                              <td className="mineduc-label-col">RBD:</td>
                              <td style={{ fontWeight: 'bold', fontFamily: 'monospace' }}>{formFields.rbd || schoolRbd}</td>
                            </tr>
                            <tr>
                              <td className="mineduc-label-col">COMUNA:</td>
                              <td>{formFields.comuna || 'Santiago Centro'}</td>
                              <td className="mineduc-label-col">FECHA REGISTRO:</td>
                              <td style={{ fontWeight: 'bold' }}>{formFields.fecha_registro || new Date().toLocaleDateString('es-CL')}</td>
                            </tr>
                            <tr>
                              <td className="mineduc-label-col">NOMBRE ESTUDIANTE:</td>
                              <td style={{ fontWeight: 'extrabold', textTransform: 'uppercase' }} colSpan={3}>{targetStudent?.studentName || 'Pedro Ignacio Gómez Aravena'}</td>
                            </tr>
                            <tr>
                              <td className="mineduc-label-col">RUN ALUMNO(A):</td>
                              <td style={{ fontWeight: 'bold', fontFamily: 'monospace' }}>{targetStudent?.studentId || '23.456.789-2'}</td>
                              <td className="mineduc-label-col">FECHA NACIMIENTO:</td>
                              <td>{targetEnrollment?.birthDate || '2014-06-15'} ({targetEnrollment?.gender === 'M' ? 'HOMBRE' : 'MUJER'})</td>
                            </tr>
                            <tr>
                              <td className="mineduc-label-col">CURSO / NIVEL:</td>
                              <td style={{ fontWeight: 'bold' }}>{formFields.curso_nivel || '7° Básico A'}</td>
                              <td className="mineduc-label-col">DIAGNÓSTICO PIE:</td>
                              <td style={{ fontWeight: 'extrabold', color: '#1a365d' }}>{targetStudent?.diagnosticCode || 'TDA-H'} - NEE {targetStudent?.diagnosisType || 'Transitoria'}</td>
                            </tr>
                          </tbody>
                        </table>
                      </div>
                    )}

                    {/* Page Content from MineducDocsHelpers */}
                    {renderFormPageBody(
                      currentForm.id,
                      pageNum,
                      formFields,
                      targetStudent,
                      targetEnrollment,
                      () => (
                        <div key="signatures">
                          <div className="mineduc-section-title" style={{ backgroundColor: '#F2F2F2', marginTop: '18px' }}>
                            III. FIRMAS DE COMPROMISO, CONTROL TÉCNICO Y TIMBRES INSTITUCIONALES
                          </div>

                          <div className="mineduc-signatures-grid">
                            <div className="mineduc-signature-col">
                              <div className="mineduc-signature-line"></div>
                              <strong style={{ textTransform: 'uppercase' }}>{targetEnrollment?.tutorName || 'Rosa Troncoso Millas'}</strong>
                              <span>RUN: {targetEnrollment?.tutorRut || '13.243.876-K'}</span>
                              <span>Firma Madre / Apoderado Legal</span>
                              <span style={{ fontSize: '6px', color: '#666', fontStyle: 'italic' }}>Firma de Aceptación Conforme</span>
                            </div>

                            <div className="mineduc-signature-col">
                              <div className="mineduc-stamp-box">
                                <span style={{ color: '#991b1b', fontWeight: 'bold', fontSize: '6.5px' }}>UTP COORDINACIÓN PIE</span>
                                <p style={{ margin: '3px 0 0 0', fontSize: '6px', color: '#333', textTransform: 'uppercase' }}>{schoolName}</p>
                                <p style={{ margin: 0, fontSize: '5.5px', color: '#333' }}>Revisión Conforme Decreto 170</p>
                                <p style={{ margin: '2px 0 0 0', fontWeight: 'bold', fontSize: '6px', color: '#166534' }}>APROBADO SINE</p>
                              </div>
                            </div>

                            <div className="mineduc-signature-col">
                              <div className="mineduc-signature-line"></div>
                              <strong style={{ textTransform: 'uppercase' }}>{targetStudent?.specialistName || 'Sandra Patricia Muñoz'}</strong>
                              <span>Coordinador PIE &bull; {schoolName}</span>
                              <span>Registro Secreduc N° 87693 / Mineduc</span>
                              <span style={{ fontSize: '6.5px', fontWeight: 'bold', color: '#10b981' }}>✔ Firma Digital Certificada</span>
                            </div>
                          </div>
                        </div>
                      )
                    )}

                  </div>
                );
              })}

            </div>

            {/* Print and Save Actions */}
            <div className="mt-4 pt-3 border-t border-slate-800 flex flex-col gap-2 font-sans select-none">
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={handleSaveDocToFicha}
                  className="w-full flex items-center justify-center gap-1.5 bg-indigo-650 bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-[10.5px] py-2 px-2.5 rounded-lg border border-indigo-505 border-indigo-500 cursor-pointer transition-all active:scale-95 shadow-md"
                >
                  <RefreshCw className="w-3.5 h-3.5 text-indigo-100" />
                  {loadedDocId ? 'Actualizar en Ficha' : 'Guardar en Ficha Alumno'}
                </button>

                <button
                  type="button"
                  onClick={handleNewDoc}
                  className="w-full flex items-center justify-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-slate-100 font-extrabold text-[10.5px] py-2 px-2.5 rounded-lg border border-slate-705 cursor-pointer transition-all active:scale-95 shadow-sm"
                >
                  <Plus className="w-3.5 h-3.5 text-indigo-400" />
                  Reiniciar de Cero
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={handlePrintDoc}
                  className="w-full flex items-center justify-center gap-1.5 bg-slate-900 hover:bg-slate-850 text-white font-extrabold text-[10.5px] py-2 px-2.5 rounded-lg border border-slate-800 cursor-pointer transition-all active:scale-95 shadow-sm"
                >
                  <Printer className="w-3.5 h-3.5 text-indigo-400" />
                  Imprimir Papel Oficial
                </button>

                <button
                  type="button"
                  onClick={handleDownloadDoc}
                  className="w-full flex items-center justify-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-[10.5px] py-2 px-2.5 rounded-lg cursor-pointer transition-all active:scale-95 shadow-sm"
                >
                  <Download className="w-3.5 h-3.5 text-emerald-100" />
                  Descargar TXT
                </button>
              </div>
            </div>

          </div>
        </div>

      </div>
    </div>
  );
}
