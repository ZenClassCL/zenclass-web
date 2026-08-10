import React from 'react';

interface StudentInfo {
  studentId: string;
  studentName: string;
  diagnosticCode: string;
  diagnosisType: string;
  specialistName?: string;
  specialistRut?: string;
}

interface EnrollmentInfo {
  studentId: string;
  birthDate: string;
  gender: string;
  tutorName: string;
  tutorRut: string;
}

// 1. Sidebar Fields Generator per Page Sheet
export function renderEditorFields(
  formId: string,
  editorActivePage: number,
  formFields: Record<string, string>,
  updateField: (id: string, val: string) => void,
  targetStudent?: StudentInfo,
  targetEnrollment?: EnrollmentInfo
) {
  // Inline helpers for clean checkboxes and radio buttons
  const renderCheckbox = (fieldId: string, label: string) => (
    <label key={fieldId} className="flex items-center space-x-2 p-1.5 border border-slate-100 rounded hover:bg-slate-50 cursor-pointer text-[10.5px] font-medium text-slate-700">
      <input
        type="checkbox"
        id={fieldId}
        checked={formFields[fieldId] === 'si'}
        onChange={e => updateField(fieldId, e.target.checked ? 'si' : 'no')}
        className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-400 h-3.5 w-3.5"
      />
      <span>{label}</span>
    </label>
  );

  const renderRadio = (fieldId: string, value: string, label: string) => (
    <label key={`${fieldId}_${value}`} className="flex items-center space-x-2 p-1.5 border border-slate-100 rounded hover:bg-slate-50 cursor-pointer text-[10.5px] font-medium text-slate-700">
      <input
        type="radio"
        name={fieldId}
        checked={formFields[fieldId] === value}
        onChange={() => updateField(fieldId, value)}
        className="text-indigo-600 focus:ring-indigo-400 h-3.5 w-3.5"
      />
      <span>{label}</span>
    </label>
  );

  switch (formId) {
    case 'consentimiento':
      if (editorActivePage === 1) {
        return (
          <div className="space-y-3">
            <strong className="block text-indigo-750 text-[10.5px] border-b pb-1 font-black uppercase">📄 HOJA 1 DE 2: CONTROL DE VOLUNTAD Y AUTORIZACIÓN</strong>
            <div>
              <label className="block text-[10px] font-black uppercase text-slate-500 mb-1">Nombre Completo Apoderado Titular</label>
              <input type="text" value={formFields.consentimiento_apoderado || 'Rosa Troncoso Millas'} onChange={e => updateField('consentimiento_apoderado', e.target.value)} className="w-full bg-white border border-slate-200 rounded p-1.5 font-bold text-slate-800 text-xs" />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[10px] font-black uppercase text-slate-500 mb-1">RUT Apoderado</label>
                <input type="text" value={formFields.consentimiento_rut || '13.243.876-K'} onChange={e => updateField('consentimiento_rut', e.target.value)} className="w-full bg-white border border-slate-200 rounded p-1.5 font-mono font-bold text-slate-800 text-xs" />
              </div>
              <div>
                <label className="block text-[10px] font-black uppercase text-slate-500 mb-1">Relación / Parentesco</label>
                <input type="text" value={formFields.consentimiento_vinculo || 'Madre'} onChange={e => updateField('consentimiento_vinculo', e.target.value)} className="w-full bg-white border border-slate-200 rounded p-1.5 font-bold text-slate-800 text-xs" />
              </div>
            </div>
            <div>
              <label className="block text-[10px] font-black uppercase text-slate-500 mb-1">Domicilio Particular</label>
              <input type="text" value={formFields.consentimiento_domicilio || "Av. Libertador Bernardo O'Higgins 1320"} onChange={e => updateField('consentimiento_domicilio', e.target.value)} className="w-full bg-white border border-slate-200 rounded p-1.5 text-slate-800 text-xs" />
            </div>
            <div className="space-y-1">
              <label className="block text-[10px] font-black uppercase text-slate-500 mb-0.5">Voluntad de Autorización</label>
              <div className="grid grid-cols-2 gap-1.5">
                {renderRadio('consentimiento_voluntad', 'si', 'SÍ AUTORIZO')}
                {renderRadio('consentimiento_voluntad', 'no', 'NO AUTORIZO')}
              </div>
            </div>
            <div className="space-y-1">
              <label className="block text-[10px] font-black uppercase text-slate-500 mb-0.5">Valoraciones Autorizadas por Apoderado (Fiel al Original):</label>
              <div className="grid grid-cols-1 gap-1 bg-slate-50 p-2 rounded border border-slate-150">
                {renderCheckbox('consentimiento_eval_psicopedagogica', 'Pruebas Psicopedagógicas (Lectura/Cálculo)')}
                {renderCheckbox('consentimiento_eval_medica', 'Valoración Médica-Sensorial de Salud Escolar')}
                {renderCheckbox('consentimiento_eval_cognitiva', 'Valoración de Procesamiento Cognitivo / Psicológico')}
                {renderCheckbox('consentimiento_eval_fono', 'Valoración Expresiva Fonoaudiológica (Lenguaje)')}
                {renderCheckbox('consentimiento_eval_to', 'Evaluación de Terapia Ocupacional')}
                {renderCheckbox('consentimiento_eval_kine', 'Evaluación Kinesiológica')}
                {renderCheckbox('consentimiento_eval_social', 'Evaluación de Trabajadora Social')}
              </div>
            </div>
            <div className="space-y-1">
              <label className="block text-[10px] font-black uppercase text-slate-500 mb-0.5">Tipo de NEE Sospechada:</label>
              <div className="grid grid-cols-2 gap-1.5">
                {renderRadio('consentimiento_nee_tipo', 'transitoria', 'Transitoria (TDA, TEL, DEA, FIL)')}
                {renderRadio('consentimiento_nee_tipo', 'permanente', 'Permanente (TEA, DI, Sensorial, Motora)')}
              </div>
            </div>
          </div>
        );
      } else {
        return (
          <div className="space-y-3">
            <strong className="block text-indigo-750 text-[10.5px] border-b pb-1">📄 HOJA 2 DE 2: PROFESIONAL INFORMANTE Y COMPROMISOS</strong>
            <div>
              <label className="block text-[10px] font-black uppercase text-slate-500 mb-1">Profesional Certificante que informa</label>
              <input type="text" value={formFields.consentimiento_prof_nombre || targetStudent?.specialistName || 'Sandra Patricia Muñoz'} onChange={e => updateField('consentimiento_prof_nombre', e.target.value)} className="w-full bg-white border border-slate-200 rounded p-1.5 text-slate-800 text-xs font-bold" />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[10px] font-black uppercase text-slate-500 mb-1">Cargo / Especialidad</label>
                <input type="text" value={formFields.consentimiento_prof_cargo || 'Coordinadora Equipo PIE'} onChange={e => updateField('consentimiento_prof_cargo', e.target.value)} className="w-full bg-white border border-slate-200 rounded p-1.5 text-slate-800 text-xs" />
              </div>
              <div>
                <label className="block text-[10px] font-black uppercase text-slate-500 mb-1">RUT Profesional</label>
                <input type="text" value={formFields.consentimiento_prof_rut || '11.879.654-2'} onChange={e => updateField('consentimiento_prof_rut', e.target.value)} className="w-full bg-white border border-slate-200 rounded p-1.5 font-mono text-slate-800 text-xs" />
              </div>
            </div>
            <div>
              <label className="block text-[10px] font-black uppercase text-slate-500 mb-1">Fecha de Registro Oficial</label>
              <input type="text" value={formFields.fecha_registro || new Date().toLocaleDateString('es-CL')} onChange={e => updateField('fecha_registro', e.target.value)} className="w-full bg-white border border-slate-200 rounded p-1.5 text-slate-800 text-xs" />
            </div>
            <div className="space-y-1">
              <label className="block text-[10px] font-black uppercase text-slate-500 mb-0.5">Compromisos Adicionales de la Familia:</label>
              {renderCheckbox('consentimiento_compromiso_familia', 'Apoyo diario en hábitos lectores y firma de Bitácora')}
            </div>
          </div>
        );
      }

    case 'poder_simple':
      return (
        <div className="space-y-3">
          <strong className="block text-indigo-750 text-[10.5px] border-b pb-1">📄 HOJA ÚNICA: ANTECEDENTES APODERADO SUPLENTE</strong>
          <div>
            <label className="block text-[10px] font-black uppercase text-slate-500 mb-1">Nombre Completo Apoderado Suplente</label>
            <input type="text" value={formFields.poder_suplente_nombre || 'Juan Troncoso Millas'} onChange={e => updateField('poder_suplente_nombre', e.target.value)} className="w-full bg-white border border-slate-200 rounded p-1.5 font-bold text-slate-800 text-xs" />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-[10px] font-black uppercase text-slate-500 mb-1">RUT Suplente</label>
              <input type="text" value={formFields.poder_suplente_rut || '15.654.890-5'} onChange={e => updateField('poder_suplente_rut', e.target.value)} className="w-full bg-white border border-slate-200 rounded p-1.5 font-mono text-slate-800 text-xs" />
            </div>
            <div>
              <label className="block text-[10px] font-black uppercase text-slate-500 mb-1">Parentesco del Suplente</label>
              <input type="text" value={formFields.poder_suplente_relacion || 'Hermano'} onChange={e => updateField('poder_suplente_relacion', e.target.value)} className="w-full bg-white border border-slate-200 rounded p-1.5 text-slate-800 text-xs" />
            </div>
          </div>
          <div>
            <label className="block text-[10px] font-black uppercase text-slate-500 mb-1">Domicilio Particular Suplente</label>
            <input type="text" value={formFields.poder_suplente_domicilio || 'Santiago de Chile 230'} onChange={e => updateField('poder_suplente_domicilio', e.target.value)} className="w-full bg-white border border-slate-200 rounded p-1.5 text-slate-800 text-xs" />
          </div>
          <div className="space-y-1">
            <label className="block text-[10px] font-black uppercase text-slate-500 mb-0.5">Delegación de Facultades (Elegible):</label>
            <div className="grid grid-cols-1 gap-1.5 bg-slate-50 p-2 rounded border border-slate-150">
              {renderCheckbox('poder_simple_retirar', 'Retirar al estudiante del establecimiento')}
              {renderCheckbox('poder_simple_firmar', 'Firmar autorizaciones y formularios PIE')}
              {renderCheckbox('poder_simple_entrevistas', 'Asistir a entrevistas de seguimiento')}
              {renderCheckbox('poder_simple_decisiones', 'Tomar decisiones académicas directas')}
            </div>
          </div>
        </div>
      );

    case 'informe_familia':
      if (editorActivePage === 1) {
        return (
          <div className="space-y-3">
            <strong className="block text-indigo-750 text-[10.5px] border-b pb-1 font-black uppercase">📄 HOJA 1 DE 3: SÍNTESIS PEDAGÓGICA Y LOGROS</strong>
            <div>
              <label className="block text-[10px] font-black uppercase text-slate-500 mb-1">Profesional emisor</label>
              <input type="text" value={formFields.inf_familia_profesional || targetStudent?.specialistName || 'Sandra Patricia Muñoz'} onChange={e => updateField('inf_familia_profesional', e.target.value)} className="w-full bg-white border border-slate-200 rounded p-1.5 text-slate-800 text-xs font-bold" />
            </div>
            <div>
              <label className="block text-[10px] font-black uppercase text-slate-500 mb-1">Cargo especialista emisor</label>
              <input type="text" value={formFields.inf_familia_cargo || 'Psicopedagoga Escolar'} onChange={e => updateField('inf_familia_cargo', e.target.value)} className="w-full bg-white border border-slate-200 rounded p-1.5 text-slate-800 text-xs" />
            </div>
            <div className="space-y-1">
              <label className="block text-[10px] font-black uppercase text-slate-500 mb-0.5">Tipo de Proceso Reportado:</label>
              <div className="grid grid-cols-3 gap-1">
                {renderRadio('informe_proceso_tipo', 'ingreso', 'Ingreso PIE')}
                {renderRadio('informe_proceso_tipo', 'revaluacion', 'Revaluación')}
                {renderRadio('informe_proceso_tipo', 'egreso', 'Egreso')}
              </div>
            </div>
            <div className="space-y-1">
              <label className="block text-[10px] font-black uppercase text-slate-500 mb-0.5">Diagnósticos o NEE Identificadas:</label>
              <div className="grid grid-cols-2 gap-1 bg-slate-50 p-2 rounded border border-slate-150">
                {renderCheckbox('informe_diag_dea', 'Dificultad de Aprendizaje (DEA)')}
                {renderCheckbox('informe_diag_tel', 'Trastorno de Lenguaje (TEL)')}
                {renderCheckbox('informe_diag_tda', 'Déficit Atencional (TDAH)')}
                {renderCheckbox('informe_diag_tea', 'Espectro Autista (TEA)')}
                {renderCheckbox('informe_diag_fil', 'Funcionamiento Limítrofe (FIL)')}
                {renderCheckbox('informe_diag_di', 'Discapacidad Intelectual (DI)')}
                {renderCheckbox('informe_diag_otro', 'Otro Diagnóstico')}
              </div>
            </div>
            <div>
              <label className="block text-[10px] font-black uppercase text-slate-500 mb-1">Historial Diagnóstico Clínico Completo</label>
              <textarea rows={2} value={formFields.inf_familia_diagnostico_full || 'Presenta Trastorno de Déficit de Atención por Hiperactividad de patrón transitorio.'} onChange={e => updateField('inf_familia_diagnostico_full', e.target.value)} className="w-full bg-white border border-slate-200 rounded p-1.5 text-slate-800 text-xs font-medium" />
            </div>
            <div>
              <label className="block text-[10px] font-black uppercase text-slate-500 mb-1">Fortalezas Educativas e Integración</label>
              <textarea rows={2} value={formFields.inf_familia_pedagogico_strengths || 'Logra resolver acertijo lógico matemáticos usando esquemas y andamiajes adaptados.'} onChange={e => updateField('inf_familia_pedagogico_strengths', e.target.value)} className="w-full bg-white border border-slate-200 rounded p-1.5 text-slate-800 text-xs" />
            </div>
          </div>
        );
      } else if (editorActivePage === 2) {
        return (
          <div className="space-y-3">
            <strong className="block text-indigo-750 text-[10.5px] border-b pb-1 font-black uppercase">📄 HOJA 2 DE 3: ESTRATEGIAS DUA Y APOYO</strong>
            <div className="space-y-1">
              <label className="block text-[10px] font-black uppercase text-slate-500 mb-0.5">Soportes Pedagógicos Proporcionados:</label>
              <div className="grid grid-cols-1 gap-1 bg-slate-50 p-2 rounded border border-slate-150">
                {renderCheckbox('informe_apoyo_comun', 'Apoyo en Aula Común (Co-enseñanza)')}
                {renderCheckbox('informe_apoyo_recursos', 'Apoyo en Aula de Recursos PIE')}
                {renderCheckbox('informe_apoyo_adecuacion_acceso', 'Adecuaciones de Acceso (Tiempos, Formato)')}
                {renderCheckbox('informe_apoyo_adecuacion_obj', 'Adecuaciones de Objetivos Curriculares')}
                {renderCheckbox('informe_apoyo_especialistas', 'Intervención de Docentes y Especialistas')}
              </div>
            </div>
            <div>
              <label className="block text-[10px] font-black uppercase text-slate-500 mb-1">Necesidades Prioritarias de Apoyo</label>
              <textarea rows={2} value={formFields.inf_familia_pedagogico_needs || 'Requiere la segmentación explícita de instrucciones escritas extensas a bloques cortos.'} onChange={e => updateField('inf_familia_pedagogico_needs', e.target.value)} className="w-full bg-white border border-slate-200 rounded p-1.5 text-slate-800 text-xs" />
            </div>
            <div>
              <label className="block text-[10px] font-black uppercase text-slate-500 mb-1">Estrategias DUA en Aula Regular</label>
              <textarea rows={2} value={formFields.inf_familia_trabajo_colaborativo || 'Uso de material pictográfico para orientar y monitorear el transcurso diario de clases.'} onChange={e => updateField('inf_familia_trabajo_colaborativo', e.target.value)} className="w-full bg-white border border-slate-200 rounded p-1.5 text-slate-800 text-xs" />
            </div>
            <div>
              <label className="block text-[10px] font-black uppercase text-slate-500 mb-1">Sugerencias Concretas para el Hogar</label>
              <textarea rows={2} value={formFields.inf_familia_apoyo_hogar || 'Establecer una rutina diaria con tableros visuales y celebrar sus constancias escolares.'} onChange={e => updateField('inf_familia_apoyo_hogar', e.target.value)} className="w-full bg-white border border-slate-200 rounded p-1.5 text-slate-800 text-xs" />
            </div>
          </div>
        );
      } else {
        return (
          <div className="space-y-3">
            <strong className="block text-indigo-750 text-[10.5px] border-b pb-1 font-black uppercase">📄 HOJA 3 DE 3: ACUERDOS ADICIONALES</strong>
            <div className="space-y-1">
              <label className="block text-[10px] font-black uppercase text-slate-500 mb-0.5">Sugerencias de Continuidad de Apoyos:</label>
              <div className="grid grid-cols-1 gap-1 bg-slate-50 p-2 rounded border border-slate-150">
                {renderCheckbox('informe_continuidad_pie', 'Recomienda Continuar en el Programa PIE')}
                {renderCheckbox('informe_continuidad_egreso', 'Recomienda Egreso por Superación del déficit')}
                {renderCheckbox('informe_continuidad_deriv_comun', 'Derivación a Educación regular sin apoyos')}
                {renderCheckbox('informe_continuidad_deriv_externa', 'Derivación a Institución de Salud Externa')}
              </div>
            </div>
            <div>
              <label className="block text-[10px] font-black uppercase text-slate-500 mb-1">Compromisos Familia-Establecimiento</label>
              <textarea rows={4} value={formFields.inf_familia_compromisos || 'El centro escolar proveerá 8 horas de apoyo diferencial y la familia garantiza asistencia a los talleres mensuales.'} onChange={e => updateField('inf_familia_compromisos', e.target.value)} className="w-full bg-white border border-slate-200 rounded p-1.5 text-slate-800 text-xs" />
            </div>
          </div>
        );
      }

    case 'salud':
      return (
        <div className="space-y-3">
          <strong className="block text-indigo-750 text-[10.5px] border-b pb-1 font-black uppercase">📄 HOJA ÚNICA: DIAGNÓSTICO MÉDICO DE SALUD</strong>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-[10px] font-black uppercase text-slate-500 mb-1">Nombre Médico Responsable</label>
              <input type="text" value={formFields.salud_doc_name || 'Dr. Matías Aránguiz Valdivia'} onChange={e => updateField('salud_doc_name', e.target.value)} className="w-full bg-white border border-slate-200 rounded p-1.5 font-bold text-slate-800 text-xs" />
            </div>
            <div>
              <label className="block text-[10px] font-black uppercase text-slate-500 mb-1">RUT Médico</label>
              <input type="text" value={formFields.salud_doc_rut || '9.654.321-4'} onChange={e => updateField('salud_doc_rut', e.target.value)} className="w-full bg-white border border-slate-200 rounded p-1.5 font-mono text-slate-800 text-xs" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-[10px] font-black uppercase text-slate-500 mb-1">RGS / Colegiatura SISS</label>
              <input type="text" value={formFields.salud_doc_register || 'SISS-98342 / Mineduc'} onChange={e => updateField('salud_doc_register', e.target.value)} className="w-full bg-white border border-slate-200 rounded p-1.5 text-slate-800 text-xs font-mono" />
            </div>
            <div>
              <label className="block text-[10px] font-black uppercase text-slate-500 mb-1">Especialidad Médica</label>
              <input type="text" value={formFields.salud_doc_specialty || 'Neuropediatra Infantil'} onChange={e => updateField('salud_doc_specialty', e.target.value)} className="w-full bg-white border border-slate-200 rounded p-1.5 text-slate-800 text-xs" />
            </div>
          </div>
          <div>
            <label className="block text-[10px] font-black uppercase text-slate-500 mb-1">Institución Médica de Procedencia</label>
            <input type="text" value={formFields.salud_doctor_procedencia || 'Sanatorio Clínico Metropolitano'} onChange={e => updateField('salud_doctor_procedencia', e.target.value)} className="w-full bg-white border border-slate-200 rounded p-1.5 text-slate-800 text-xs" />
          </div>
          <div className="space-y-1">
            <label className="block text-[10px] font-black uppercase text-slate-500 mb-0.5">Tipo de Proceso:</label>
            <div className="grid grid-cols-2 gap-1.5">
              {renderRadio('salud_tipo_proceso', 'ingreso', 'Ingreso de Diagnóstico')}
              {renderRadio('salud_tipo_proceso', 'revaluacion', 'Revaluación de Salud')}
            </div>
          </div>
          <div className="space-y-1">
            <label className="block text-[10px] font-black uppercase text-slate-500 mb-0.5">Diagnósticos o Sospechas Evaluadas:</label>
            <div className="grid grid-cols-2 gap-1 bg-slate-50 p-2 rounded border border-slate-150">
              {renderCheckbox('salud_diag_tda', 'TDA-H / Atencional')}
              {renderCheckbox('salud_diag_tea', 'Espectro Autista (TEA)')}
              {renderCheckbox('salud_diag_tel', 'Trastorno Lenguaje (TEL)')}
              {renderCheckbox('salud_diag_sensorial', 'Déficit Sensorial (Vis/Aud)')}
              {renderCheckbox('salud_diag_motor', 'Déficit Motor / Parálisis')}
              {renderCheckbox('salud_diag_otro', 'Otro Diagnóstico')}
            </div>
          </div>
          <div className="space-y-1">
            <label className="block text-[10px] font-black uppercase text-slate-500 mb-0.5">Estado Evaluado Órganos Sentidos:</label>
            <div className="grid grid-cols-3 gap-1 bg-slate-50 p-1.5 rounded border border-slate-150">
              {renderCheckbox('salud_visual_normal', 'Visión Normal')}
              {renderCheckbox('salud_auditivo_normal', 'Audición Normal')}
              {renderCheckbox('salud_motor_normal', 'Sistema Motor Normal')}
            </div>
          </div>
          <div className="space-y-1">
            <label className="block text-[10px] font-black uppercase text-slate-500 mb-0.5">Evaluaciones Realizadas y Descarte:</label>
            <div className="grid grid-cols-2 gap-1 bg-slate-50 p-2 rounded border border-slate-150">
              {renderCheckbox('salud_examen_visual', 'Examen Agudeza Visual')}
              {renderCheckbox('salud_examen_auditivo', 'Evaluación Audiocomunicativa')}
              {renderCheckbox('salud_examen_fisico', 'Examen Físico general escolar')}
              {renderCheckbox('salud_examen_neuro', 'Evaluación Neurológica Infantil')}
            </div>
          </div>
          <div className="space-y-1">
            <label className="block text-[10px] font-black uppercase text-slate-500 mb-0.5">Recomendaciones del Médico Certificante:</label>
            <div className="grid grid-cols-2 gap-1 bg-slate-50 p-2 rounded border border-slate-150">
              {renderCheckbox('salud_deriv_pie', 'Recomienda Apoyo en Aula PIE')}
              {renderCheckbox('salud_deriv_to', 'Derivación Terapia Ocupacional')}
              {renderCheckbox('salud_medicacion', 'Tratamiento Farmacológico Activo')}
              {renderCheckbox('salud_control_medico', 'Sugerencia Control Semestral')}
            </div>
          </div>
          <div>
            <label className="block text-[10px] font-black uppercase text-slate-500 mb-1">Hallazgos Clínicos y Sintomatología</label>
            <textarea rows={2} value={formFields.salud_findings || 'Dificultad evidente para mantener el foco atencional sostenido y destrezas de impulsividad desadaptativas.'} onChange={e => updateField('salud_findings', e.target.value)} className="w-full bg-white border border-slate-200 rounded p-1.5 text-slate-800 text-xs" />
          </div>
          <div>
            <label className="block text-[10px] font-black uppercase text-slate-500 mb-1">Indicaciones Médicas y Plan de Medicación</label>
            <textarea rows={2} value={formFields.salud_indicaciones || 'Clasifica dosis matutina fármaco de estímulo focalizado y pausas activas sistemáticas de 3 min.'} onChange={e => updateField('salud_indicaciones', e.target.value)} className="w-full bg-white border border-slate-200 rounded p-1.5 text-slate-800 text-xs font-medium" />
          </div>
        </div>
      );

    case 'anamnesis':
      return (
        <div className="space-y-3">
          <strong className="block text-indigo-750 text-[10.5px] border-b pb-1 font-black uppercase">📄 HOJA {editorActivePage} DE 6: ENTREVISTA ANAMNESIS DE FAMILIA</strong>
          {editorActivePage === 1 && (
            <>
              <div>
                <label className="block text-[10px] font-black uppercase text-slate-500 mb-1">Alertas Iniciales en el Aula</label>
                <textarea rows={3} value={formFields.anam_problem || 'Se observan períodos de inquietud motora reiterados y dificultad para consolidar tareas individuales.'} onChange={e => updateField('anam_problem', e.target.value)} className="w-full bg-white border border-slate-200 rounded p-1.5 text-slate-800 text-xs font-semibold" />
              </div>
              <div className="space-y-1">
                <label className="block text-[10px] font-black uppercase text-slate-500 mb-0.5">Antecedentes del Parto / Nacimiento (Original Mineduc):</label>
                <div className="grid grid-cols-3 gap-1 bg-slate-50 p-1.5 rounded border border-slate-150">
                  {renderCheckbox('anam_parto_normal', 'NormalEspont.')}
                  {renderCheckbox('anam_parto_cesarea', 'PartoCésarea')}
                  {renderCheckbox('anam_parto_forceps', 'UsoFórceps')}
                </div>
              </div>
              <div>
                <label className="block text-[10px] font-black uppercase text-slate-500 mb-1">Composición Familiar</label>
                <input type="text" value={formFields.anam_hogar_composicion || 'Padre, Madre y hermana mayor'} onChange={e => updateField('anam_hogar_composicion', e.target.value)} className="w-full bg-white border border-slate-200 rounded p-1.5 text-slate-800 text-xs" />
              </div>
            </>
          )}
          {editorActivePage === 2 && (
            <>
              <div>
                <label className="block text-[10px] font-black uppercase text-slate-500 mb-1">Desarrollo Psicomotor (Hitos motores, control de esfínteres)</label>
                <textarea rows={4} value={formFields.anam_motor || 'Sostén cefálico a los 3 meses, marcha libre de apoyos a los 14 meses de edad, control diurno a los 2 años.'} onChange={e => updateField('anam_motor', e.target.value)} className="w-full bg-white border border-slate-200 rounded p-1.5 text-slate-800 text-xs" />
              </div>
              <div className="space-y-1">
                <label className="block text-[10px] font-black uppercase text-slate-500 mb-0.5">Verificación Psicomotriz e Integridad:</label>
                <div className="grid grid-cols-2 gap-1.5 bg-slate-50 p-2 rounded border border-slate-150">
                  {renderCheckbox('anam_motor_cefalo_normal', 'Control Cefálico normal')}
                  {renderCheckbox('anam_motor_marcha_normal', 'Marcha libre e independiente')}
                  {renderCheckbox('anam_motor_esfinter_diurno', 'Esfínter Diurno Completo')}
                  {renderCheckbox('anam_motor_esfinter_nocturno', 'Esfínter Nocturno Completo')}
                </div>
              </div>
            </>
          )}
          {editorActivePage === 3 && (
            <>
              <div>
                <label className="block text-[10px] font-black uppercase text-slate-500 mb-1">Desarrollo del Lenguaje y Adquisición Comunicativa</label>
                <textarea rows={4} value={formFields.anam_lenguaje_hist || 'Balbuceo inicial espontáneo, primeras palabras a los 11 meses y oraciones de dos palabras al año y medio'} onChange={e => updateField('anam_lenguaje_hist', e.target.value)} className="w-full bg-white border border-slate-200 rounded p-1.5 text-slate-800 text-xs" />
              </div>
              <div className="space-y-1">
                <label className="block text-[10px] font-black uppercase text-slate-500 mb-0.5">Hitos del Lenguaje:</label>
                <div className="grid grid-cols-2 gap-1.5 bg-slate-50 p-2 rounded border border-slate-150">
                  {renderCheckbox('anam_leng_primeras_palabras_1ano', 'Primeras palabras < 1 año')}
                  {renderCheckbox('anam_leng_oraciones_2ano', 'Frases complejas a los 2 años')}
                </div>
              </div>
            </>
          )}
          {editorActivePage === 4 && (
            <>
              <div>
                <label className="block text-[10px] font-black uppercase text-slate-500 mb-1">Antecedentes de Salud Familiar Directa</label>
                <textarea rows={4} value={formFields.anam_salud_familiar || 'Tío paterno diagnosticado con TDAH escolar, vacunas al día, sin hospitalizaciones.'} onChange={e => updateField('anam_salud_familiar', e.target.value)} className="w-full bg-white border border-slate-200 rounded p-1.5 text-slate-800 text-xs" />
              </div>
              <div className="space-y-1">
                <label className="block text-[10px] font-black uppercase text-slate-500 mb-0.5">Dificultades de Aprendizaje o NEE en la Familia:</label>
                <div className="grid grid-cols-2 gap-1.5 bg-slate-50 p-2 rounded border border-slate-150">
                  {renderCheckbox('anam_familiar_dea', 'Dificultades en Lectoescritura')}
                  {renderCheckbox('anam_familiar_tel', 'Dificultades del Lenguaje')}
                  {renderCheckbox('anam_familiar_tda', 'Déficit Atencional Familiar')}
                  {renderCheckbox('anam_familiar_psiquiatrica', 'Patologías Psiquiátricas')}
                </div>
              </div>
            </>
          )}
          {editorActivePage === 5 && (
            <>
              <div>
                <label className="block text-[10px] font-black uppercase text-slate-500 mb-1">Historial Clínico del Estudiante y Primeros Años</label>
                <textarea rows={4} value={formFields.anam_primeryear || 'Lactancia exclusiva natural satisfactoria hasta los 6 meses de vida. Vacunatoria nacional oficial Mineduc al día. No registra hospitalizaciones crónicas.'} onChange={e => updateField('anam_primeryear', e.target.value)} className="w-full bg-white border border-slate-200 rounded p-1.5 text-slate-800 text-xs" />
              </div>
              <div className="space-y-1">
                <label className="block text-[10px] font-black uppercase text-slate-500 mb-0.5">Hábitos de Autonomía en el Hogar:</label>
                <div className="grid grid-cols-3 gap-1 bg-slate-50 p-1.5 rounded border border-slate-150">
                  {renderCheckbox('anam_habitos_sueno_normal', 'Sueño Normal')}
                  {renderCheckbox('anam_habitos_alimentacion_normal', 'Dieta Variada')}
                  {renderCheckbox('anam_habitos_vestuario_normal', 'Vestido Autónomo')}
                </div>
              </div>
            </>
          )}
          {editorActivePage === 6 && (
            <>
              <div>
                <label className="block text-[10px] font-black uppercase text-slate-500 mb-1">Hábitos de Socialización y Conducta del Estudiante</label>
                <textarea rows={4} value={formFields.anam_social_hist || 'Muestra alta sociabilidad con pares de su cuadra, prefiere juegos de movimiento activo.'} onChange={e => updateField('anam_social_hist', e.target.value)} className="w-full bg-white border border-slate-200 rounded p-1.5 text-slate-800 text-xs" />
              </div>
              <div className="space-y-1">
                <label className="block text-[10px] font-black uppercase text-slate-500 mb-0.5">Perfil de Comportamiento Social:</label>
                <div className="grid grid-cols-3 gap-1 bg-slate-50 p-1.5 rounded border border-slate-150">
                  {renderCheckbox('anam_social_sociable', 'Sociable')}
                  {renderCheckbox('anam_social_aislado', 'Autolesivo / Aislado')}
                  {renderCheckbox('anam_social_agresivo', 'Inquieto / Impulsivo')}
                </div>
              </div>
            </>
          )}
        </div>
      );

    case 'psicopedagogico_deteccion':
      return (
        <div className="space-y-3">
          <strong className="block text-indigo-750 text-[10.5px] border-b pb-1 font-black uppercase">📄 HOJA {editorActivePage} DE 14: PAUTA DE DETECCIÓN PIE</strong>
          {editorActivePage <= 4 && (
            <div>
              <label className="block text-[10px] font-black uppercase text-slate-500 mb-1">Trayectoria de Escolaridad General del Alumno</label>
              <textarea rows={4} value={formFields.deteccion_escolaridad || 'Escolaridad regular sistemático, sin repeticiones de nivel en educación parvularia previa.'} onChange={e => updateField('deteccion_escolaridad', e.target.value)} className="w-full bg-white border border-slate-200 rounded p-1.5 text-slate-800 text-xs" />
            </div>
          )}
          {editorActivePage > 4 && editorActivePage <= 7 && (
            <div>
              <label className="block text-[10px] font-black uppercase text-slate-500 mb-1">Pauta de Observación: Habilidades de Comunicación Social</label>
              <textarea rows={4} value={formFields.deteccion_pauta_comunicacion || 'Adecuada interlocución verbal de ideas, pero interrumpe turnos orales reiteradamente.'} onChange={e => updateField('deteccion_pauta_comunicacion', e.target.value)} className="w-full bg-white border border-slate-200 rounded p-1.5 text-slate-800 text-xs" />
            </div>
          )}
          {editorActivePage > 7 && editorActivePage <= 10 && (
            <div>
              <label className="block text-[10px] font-black uppercase text-slate-500 mb-1">Pauta de Observación: Adaptación Socioafectiva Escolar</label>
              <textarea rows={4} value={formFields.deteccion_pauta_social || 'Muestra alta motivación por actividades lúdicas grupales, requiere andamiajes de autocontrol de enojo.'} onChange={e => updateField('deteccion_pauta_social', e.target.value)} className="w-full bg-white border border-slate-200 rounded p-1.5 text-slate-800 text-xs" />
            </div>
          )}
          {editorActivePage > 10 && (
            <div>
              <label className="block text-[10px] font-black uppercase text-slate-500 mb-1">Estrategias DUA Comunes Aplicadas en Aula regular</label>
              <textarea rows={4} value={formFields.deteccion_estrategias_comunes || 'Uso de cronogramas visuales del bloque, entrega de guías estructuradas cortas.'} onChange={e => updateField('deteccion_estrategias_comunes', e.target.value)} className="w-full bg-white border border-slate-200 rounded p-1.5 text-slate-800 text-xs" />
            </div>
          )}
        </div>
      );

    case 'psicopedagogico_informe':
      return (
        <div className="space-y-3">
          <strong className="block text-indigo-750 text-[10.5px] border-b pb-1">📄 HOJA {editorActivePage} DE 6: INFORME PSICOPEDAGÓGICO DE LOGROS</strong>
          {editorActivePage === 1 && (
            <div>
              <label className="block text-[10px] font-black uppercase text-slate-500 mb-1">Baterías, Pruebas e Instrumentos de Evaluación Aplicados</label>
              <textarea rows={4} value={formFields.inf_psico_instrumentos || 'Batería Psicopedagógica Eval-5, Pruebas de Velocidad y Comprensión CLPT, Test de Coordinación.'} onChange={e => updateField('inf_psico_instrumentos', e.target.value)} className="w-full bg-white border border-slate-200 rounded p-1.5 text-slate-800 text-xs font-mono" />
            </div>
          )}
          {editorActivePage === 2 && (
            <div>
              <label className="block text-[10px] font-black uppercase text-slate-500 mb-1">Resumen del Historial de Escolaridad Escrita</label>
              <textarea rows={4} value={formFields.inf_psico_historia_escolar || 'Asiste a este establecimiento desde pre-kinder, cuenta con apoyo continuo familiar'} onChange={e => updateField('inf_psico_historia_escolar', e.target.value)} className="w-full bg-white border border-slate-200 rounded p-1.5 text-slate-800 text-xs" />
            </div>
          )}
          {editorActivePage === 3 && (
            <div>
              <label className="block text-[10px] font-black uppercase text-slate-500 mb-1">Análisis Cualitativo del Procesamiento Intelectual-Atencional</label>
              <textarea rows={4} value={formFields.inf_psico_cualitativo_cognitivo || 'Su desarrollo cognitivo es compatible con su edad cronológica, manifestando labilidad atencional'} onChange={e => updateField('inf_psico_cualitativo_cognitivo', e.target.value)} className="w-full bg-white border border-slate-200 rounded p-1.5 text-slate-800 text-xs" />
            </div>
          )}
          {editorActivePage === 4 && (
            <div>
              <label className="block text-[10px] font-black uppercase text-slate-500 mb-1">Análisis Cualitativo del Área Socioafectiva o Conductual</label>
              <textarea rows={4} value={formFields.inf_psico_cualitativo_social || 'Muestra adecuada integración grupal, colabora positivamente con sus coordinadores diferenciales.'} onChange={e => updateField('inf_psico_cualitativo_social', e.target.value)} className="w-full bg-white border border-slate-200 rounded p-1.5 text-slate-800 text-xs" />
            </div>
          )}
          {editorActivePage === 5 && (
            <div>
              <label className="block text-[10px] font-black uppercase text-slate-500 mb-1">Análisis Cualitativo del Área Psicomotora</label>
              <textarea rows={4} value={formFields.inf_psico_cualitativo_motor || 'Excelente desempeño en motricidad gruesa, requiere fortalecimiento en precisión grafomotriz fina.'} onChange={e => updateField('inf_psico_cualitativo_motor', e.target.value)} className="w-full bg-white border border-slate-200 rounded p-1.5 text-slate-800 text-xs" />
            </div>
          )}
          {editorActivePage === 6 && (
            <div>
              <label className="block text-[10px] font-black uppercase text-slate-500 mb-1">Estrategias DUA Recomendadas para Aula regular</label>
              <textarea rows={4} value={formFields.deteccion_estrategias_comunes || 'Planificar instrucciones secuenciales graduadas en dificultad, calendarización diaria visual.'} onChange={e => updateField('deteccion_estrategias_comunes', e.target.value)} className="w-full bg-white border border-slate-200 rounded p-1.5 text-slate-800 text-xs" />
            </div>
          )}
        </div>
      );

    case 'fudei_completo':
      return (
        <div className="space-y-3">
          <strong className="block text-indigo-750 text-[10.5px] border-b pb-1 font-black uppercase">📄 HOJA {editorActivePage} DE 7: CONFIGURACIÓN INTEGRAL FUDEI</strong>
          {editorActivePage <= 2 && (
            <>
              <div>
                <label className="block text-[10px] font-black uppercase text-slate-500 mb-1">Tipo de Necesidad Educativa Certificada</label>
                <select value={formFields.fudei_nee_tipo || 'Transitoria'} onChange={e => updateField('fudei_nee_tipo', e.target.value)} className="w-full bg-white border border-slate-200 rounded p-1.5 text-slate-800 font-bold text-xs">
                  <option value="Transitoria">Transitoria (Decreto 170)</option>
                  <option value="Permanente">Permanente (Decreto 170)</option>
                </select>
              </div>
              <div>
                <label className="block text-[10px] font-black uppercase text-slate-500 mb-1">Diagnóstico Diagnóstico Coincidente</label>
                <input type="text" value={formFields.fudei_diagnostico_fudei || 'Trastorno de Déficit Atencional con Hiperactividad'} onChange={e => updateField('fudei_diagnostico_fudei', e.target.value)} className="w-full bg-white border border-slate-200 rounded p-1.5 text-slate-800 font-bold text-xs" />
              </div>
            </>
          )}
          {editorActivePage > 2 && editorActivePage <= 4 && (
            <div>
              <label className="block text-[10px] font-black uppercase text-slate-500 mb-1">Especialistas e Informes Requeridos</label>
              <textarea rows={4} value={formFields.fudei_especialistas_requeridos || 'Profesor de Educación Diferencial, Psicólogo Infantil del Establecimiento, Neurólogo de apoyo.'} onChange={e => updateField('fudei_especialistas_requeridos', e.target.value)} className="w-full bg-white border border-slate-200 rounded p-1.5 text-slate-800 text-xs" />
            </div>
          )}
          {editorActivePage > 4 && (
            <div>
              <label className="block text-[10px] font-black uppercase text-slate-500 mb-1">Adecuaciones Curriculares (PACI / Decreto 83)</label>
              <textarea rows={4} value={formFields.fudei_adecuacion_requerida || 'SÍ (Decreto 83 / Adecuaciones de Acceso de Aula y de Tiempo para evaluaciones escolares)'} onChange={e => updateField('fudei_adecuacion_requerida', e.target.value)} className="w-full bg-white border border-slate-200 rounded p-1.5 text-slate-800 text-xs" />
            </div>
          )}
        </div>
      );

    case 'reval_neep':
    case 'reval_neet_fil':
      return (
        <div className="space-y-3">
          <strong className="block text-indigo-750 text-[10.5px] border-b pb-1">📄 HOJA {editorActivePage} DE {formId === 'reval_neep' ? 3 : 4}: REVALUACIÓN CAPACIDAD INTELECTUAL</strong>
          {editorActivePage === 1 && (
            <div>
              <label className="block text-[10px] font-black uppercase text-slate-500 mb-1">Grado o Diagnóstico revaluado</label>
              <input type="text" value={formFields.reval_intelectual_grado || 'Transitoria / TDAH'} onChange={e => updateField('reval_intelectual_grado', e.target.value)} className="w-full bg-white border border-slate-200 rounded p-1.5 text-slate-800 text-xs font-bold" />
            </div>
          )}
          {editorActivePage === 2 && (
            <div>
              <label className="block text-[10px] font-black uppercase text-slate-500 mb-1">Cambios del Estudiante en Nivel del Aula</label>
              <textarea rows={4} value={formFields.reval_intelectual_cambios || 'Manifiesta avances sustantivos en retención de explicaciones y mayor tolerancia a las evaluaciones.'} onChange={e => updateField('reval_intelectual_cambios', e.target.value)} className="w-full bg-white border border-slate-200 rounded p-1.5 text-slate-800 text-xs" />
            </div>
          )}
          {editorActivePage === 3 && (
            <div>
              <label className="block text-[10px] font-black uppercase text-slate-500 mb-1">Avances Pedagógicos Relevantes</label>
              <textarea rows={4} value={formFields.reval_intelectual_avances || 'Excelente adquisición de las correspondientes metas lectoescritoras básicas de la malla.'} onChange={e => updateField('reval_intelectual_avances', e.target.value)} className="w-full bg-white border border-slate-200 rounded p-1.5 text-slate-800 text-xs" />
            </div>
          )}
          {editorActivePage >= 4 && (
            <div>
              <label className="block text-[10px] font-black uppercase text-slate-500 mb-1">Progresos y Conclusiones del Seguimiento</label>
              <textarea rows={4} value={formFields.reval_intelectual_progresos || 'Equipo docente recomienda permanencia para afianzar hábitos de estudio y dinámicas de grupo.'} onChange={e => updateField('reval_intelectual_progresos', e.target.value)} className="w-full bg-white border border-slate-200 rounded p-1.5 text-slate-800 text-xs" />
            </div>
          )}
        </div>
      );

    case 'reval_tea':
      return (
        <div className="space-y-3">
          <strong className="block text-indigo-750 text-[10.5px] border-b pb-1 uppercase font-black">📄 HOJA {editorActivePage} DE 4: REVALUACIÓN ESPECTRO AUTISTA (TEA)</strong>
          {editorActivePage === 1 && (
            <div>
              <label className="block text-[10px] font-black uppercase text-slate-500 mb-1">Grado o Diagnóstico revaluado</label>
              <input type="text" value={formFields.reval_intelectual_grado || 'Grado 1 / Autismo de Alto Funcionamiento'} onChange={e => updateField('reval_intelectual_grado', e.target.value)} className="w-full bg-white border border-slate-200 rounded p-1.5 text-slate-800 text-xs font-bold" />
            </div>
          )}
          {editorActivePage === 2 && (
            <div>
              <label className="block text-[10px] font-black uppercase text-slate-500 mb-1">Interacción Social y Conducta Adaptativa</label>
              <textarea rows={4} value={formFields.reval_tea_interaccion || 'Demuestra progresos significativos en la aproximación ocular directa ante diálogos individuales y seguimiento fluido.'} onChange={e => updateField('reval_tea_interaccion', e.target.value)} className="w-full bg-white border border-slate-200 rounded p-1.5 text-slate-800 text-xs" />
            </div>
          )}
          {editorActivePage === 3 && (
            <div>
              <label className="block text-[10px] font-black uppercase text-slate-500 mb-1">Pragmática y Comunicación Lingüística</label>
              <textarea rows={4} value={formFields.reval_tea_comunicacion || 'Participa con agrado en intercambios verbales guiados, requiere apoyos visuales ante sentidos figurados.'} onChange={e => updateField('reval_tea_comunicacion', e.target.value)} className="w-full bg-white border border-slate-200 rounded p-1.5 text-slate-800 text-xs" />
            </div>
          )}
          {editorActivePage === 4 && (
            <div className="space-y-3">
              <div>
                <label className="block text-[10px] font-black uppercase text-slate-500 mb-1">Procesamiento Cognitivo Temático</label>
                <textarea rows={2} value={formFields.reval_tea_cognitivo || 'Excelente razonamiento lógico visual temático. Muestra focos marcados de excelencia intelectual.'} onChange={e => updateField('reval_tea_cognitivo', e.target.value)} className="w-full bg-white border border-slate-200 rounded p-1.5 text-slate-800 text-xs" />
              </div>
              <div>
                <label className="block text-[10px] font-black uppercase text-slate-500 mb-1">Reactividad Sensorial en el Aula</label>
                <textarea rows={2} value={formFields.reval_tea_sensorial || 'Notable disminución de la respuesta ansiosa ante sobrecargas acústicas, usando pausas de autorregulación.'} onChange={e => updateField('reval_tea_sensorial', e.target.value)} className="w-full bg-white border border-slate-200 rounded p-1.5 text-slate-800 text-xs" />
              </div>
            </div>
          )}
        </div>
      );

    case 'reval_tda':
      return (
        <div className="space-y-3">
          <strong className="block text-indigo-750 text-[10.5px] border-b pb-1 uppercase font-black">📄 HOJA {editorActivePage} DE 4: REVALUACIÓN DÉFICIT ATENCIONAL (TDA-H)</strong>
          {editorActivePage === 1 && (
            <div>
              <label className="block text-[10px] font-black uppercase text-slate-500 mb-1">Subtipo / Diagnóstico revaluado</label>
              <input type="text" value={formFields.reval_intelectual_grado || 'TDA-H de patrón mixto/impulsivo'} onChange={e => updateField('reval_intelectual_grado', e.target.value)} className="w-full bg-white border border-slate-200 rounded p-1.5 text-slate-800 text-xs font-bold" />
            </div>
          )}
          {editorActivePage === 2 && (
            <div>
              <label className="block text-[10px] font-black uppercase text-slate-500 mb-1">Atención Sostenida y Monitoreo del Enfoque</label>
              <textarea rows={4} value={formFields.reval_tda_atencion || 'Estudiante conserva la atención sostenida por períodos mayores de 25 minutos con andamiaje de organizadores gráficos.'} onChange={e => updateField('reval_tda_atencion', e.target.value)} className="w-full bg-white border border-slate-200 rounded p-1.5 text-slate-800 text-xs" />
            </div>
          )}
          {editorActivePage === 3 && (
            <div>
              <label className="block text-[10px] font-black uppercase text-slate-500 mb-1">Respuestas Impulsivas y Autorregulación</label>
              <textarea rows={4} value={formFields.reval_tda_impulsividad || 'Comportamiento en aula común muestra mayor autorregulación. Respeta turnos de palabra en debates de aula sin interrumpir.'} onChange={e => updateField('reval_tda_impulsividad', e.target.value)} className="w-full bg-white border border-slate-200 rounded p-1.5 text-slate-800 text-xs" />
            </div>
          )}
          {editorActivePage === 4 && (
            <div>
              <label className="block text-[10px] font-black uppercase text-slate-500 mb-1">Inquietud Motriz y Canalización</label>
              <textarea rows={4} value={formFields.reval_tda_hiperactividad || 'Canaliza adecuadamente la inquietud corporal a través de encargos prácticos de apoyo programados.'} onChange={e => updateField('reval_tda_hiperactividad', e.target.value)} className="w-full bg-white border border-slate-200 rounded p-1.5 text-slate-800 text-xs" />
            </div>
          )}
        </div>
      );

    case 'reval_tel':
      return (
        <div className="space-y-3">
          <strong className="block text-indigo-750 text-[10.5px] border-b pb-1 uppercase font-black">📄 HOJA {editorActivePage} DE 4: REVALUACIÓN TRASTORNO LENGUAJE (TEL)</strong>
          {editorActivePage === 1 && (
            <div>
              <label className="block text-[10px] font-black uppercase text-slate-500 mb-1">Subtipo / Diagnóstico de TEL revaluado</label>
              <input type="text" value={formFields.reval_tel_exp_diag || 'TEL Mixto'} onChange={e => updateField('reval_tel_exp_diag', e.target.value)} className="w-full bg-white border border-slate-200 rounded p-1.5 text-slate-800 text-xs font-bold" />
            </div>
          )}
          {editorActivePage === 2 && (
            <div>
              <label className="block text-[10px] font-black uppercase text-slate-500 mb-1">Nivel Expresivo, Estructura Sintáctica y Sinfones</label>
              <textarea rows={4} value={formFields.reval_tel_expresivo || 'Se aprecia mayor estructuración formal sintáctica en discursos extensos, con adecuada articulación.'} onChange={e => updateField('reval_tel_expresivo', e.target.value)} className="w-full bg-white border border-slate-200 rounded p-1.5 text-slate-800 text-xs" />
            </div>
          )}
          {editorActivePage === 3 && (
            <div>
              <label className="block text-[10px] font-black uppercase text-slate-500 mb-1">Nivel Comprensivo e Instrucciones Complejas</label>
              <textarea rows={4} value={formFields.reval_tel_comprensivo || 'Logra comprender de manera satisfactoria instrucciones secuenciales de tres pasos correlativos.'} onChange={e => updateField('reval_tel_comprensivo', e.target.value)} className="w-full bg-white border border-slate-200 rounded p-1.5 text-slate-800 text-xs" />
            </div>
          )}
          {editorActivePage === 4 && (
            <div>
              <label className="block text-[10px] font-black uppercase text-slate-500 mb-1">Uso Pragmático y Regulación Social</label>
              <textarea rows={4} value={formFields.reval_tel_pragmatico || 'Ajusta su tono de voz y volumen según el contexto del aula o patio de juegos, respetando turnos comunicativos.'} onChange={e => updateField('reval_tel_pragmatico', e.target.value)} className="w-full bg-white border border-slate-200 rounded p-1.5 text-slate-800 text-xs" />
            </div>
          )}
        </div>
      );

    case 'reval_disfasia':
      return (
        <div className="space-y-3">
          <strong className="block text-indigo-750 text-[10.5px] border-b pb-1 font-black uppercase">📄 HOJA {editorActivePage} DE 4: REVALUACIÓN DISFASIA SEVERA</strong>
          {editorActivePage === 1 && (
            <div>
              <label className="block text-[10px] font-black uppercase text-slate-500 mb-1">Grado o Nivel revaluado</label>
              <input type="text" value={formFields.reval_intelectual_grado || 'Disfasia Severa / Trastorno Central'} onChange={e => updateField('reval_intelectual_grado', e.target.value)} className="w-full bg-white border border-slate-200 rounded p-1.5 text-slate-800 text-xs font-bold" />
            </div>
          )}
          {editorActivePage === 2 && (
            <div>
              <label className="block text-[10px] font-black uppercase text-slate-500 mb-1">Plano Fonológico y Receptividad Auditiva</label>
              <textarea rows={4} value={formFields.reval_disfasia_fono || 'Plano fonológico con alta inteligibilidad. Plano receptivo acorde a exigencias curriculares obligatorias.'} onChange={e => updateField('reval_disfasia_fono', e.target.value)} className="w-full bg-white border border-slate-200 rounded p-1.5 text-slate-800 text-xs" />
            </div>
          )}
          {editorActivePage === 3 && (
            <div className="space-y-3">
              <div>
                <label className="block text-[10px] font-black uppercase text-slate-500 mb-1">Adquisición Léxica y Semántica</label>
                <textarea rows={2} value={formFields.reval_disfasia_lexico || 'Hitos léxicos incrementados con manejo adecuado de vocablo técnico básico escolar.'} onChange={e => updateField('reval_disfasia_lexico', e.target.value)} className="w-full bg-white border border-slate-200 rounded p-1.5 text-slate-800 text-xs" />
              </div>
              <div>
                <label className="block text-[10px] font-black uppercase text-slate-500 mb-1">Morfosintaxis Oracional y Nexos</label>
                <textarea rows={2} value={formFields.reval_disfasia_morfosintaxis || 'Estructuración oracional correcta con nexos y concordancia formal de género y número.'} onChange={e => updateField('reval_disfasia_morfosintaxis', e.target.value)} className="w-full bg-white border border-slate-200 rounded p-1.5 text-slate-800 text-xs" />
              </div>
            </div>
          )}
          {editorActivePage === 4 && (
            <div>
              <label className="block text-[10px] font-black uppercase text-slate-500 mb-1">Uso Pragmático y Contacto Visual</label>
              <textarea rows={4} value={formFields.reval_disfasia_pragmatico || 'Mantiene buen contacto visual y atingencia temática sostenida frente a debates en el aula.'} onChange={e => updateField('reval_disfasia_pragmatico', e.target.value)} className="w-full bg-white border border-slate-200 rounded p-1.5 text-slate-800 text-xs" />
            </div>
          )}
        </div>
      );

    case 'reval_dea':
      return (
        <div className="space-y-3">
          <strong className="block text-indigo-750 text-[10.5px] border-b pb-1 uppercase font-black">📄 HOJA {editorActivePage} DE 4: REVALUACIÓN DIFICULTAD APRENDIZAJE (DEA)</strong>
          {editorActivePage === 1 && (
            <div>
              <label className="block text-[10px] font-black uppercase text-slate-500 mb-1">Subtipo o Foco Diagnóstico de DEA</label>
              <input type="text" value={formFields.reval_intelectual_grado || 'DEA Comprensión Lectora y Cálculo'} onChange={e => updateField('reval_intelectual_grado', e.target.value)} className="w-full bg-white border border-slate-200 rounded p-1.5 text-slate-800 text-xs font-bold" />
            </div>
          )}
          {editorActivePage === 2 && (
            <div>
              <label className="block text-[10px] font-black uppercase text-slate-500 mb-1">Competencia Lectora y Velocidad Comprensiva</label>
              <textarea rows={4} value={formFields.reval_dea_lectura || 'Se registra un aumento progresivo en la velocidad lectora a nivel formal. Requiere apoyos implícitos.'} onChange={e => updateField('reval_dea_lectura', e.target.value)} className="w-full bg-white border border-slate-200 rounded p-1.5 text-slate-800 text-xs" />
            </div>
          )}
          {editorActivePage === 3 && (
            <div>
              <label className="block text-[10px] font-black uppercase text-slate-500 mb-1">Expresión Escrita, Coherencia y Grafía</label>
              <textarea rows={4} value={formFields.reval_dea_escritura || 'Trazado grafoescritor claro y legible. Manifiesta adecuada coherencia temática estructural.'} onChange={e => updateField('reval_dea_escritura', e.target.value)} className="w-full bg-white border border-slate-200 rounded p-1.5 text-slate-800 text-xs" />
            </div>
          )}
          {editorActivePage === 4 && (
            <div>
              <label className="block text-[10px] font-black uppercase text-slate-500 mb-1">Pensamiento Matemático y Resolución de Algoritmos</label>
              <textarea rows={4} value={formFields.reval_dea_mates || 'Resolución fluida de operaciones lógicas básicas de adición e iniciación de algoritmos.'} onChange={e => updateField('reval_dea_mates', e.target.value)} className="w-full bg-white border border-slate-200 rounded p-1.5 text-slate-800 text-xs" />
            </div>
          )}
        </div>
      );

    case 'reval_auditiva':
      return (
        <div className="space-y-3">
          <strong className="block text-indigo-750 text-[10.5px] border-b pb-1 font-black uppercase">📄 HOJA {editorActivePage} DE 3: REVALUACIÓN DISCAPACIDAD AUDITIVA</strong>
          {editorActivePage === 1 && (
            <div>
              <label className="block text-[10px] font-black uppercase text-slate-500 mb-1">Grado o Diagnóstico revaluado</label>
              <input type="text" value={formFields.reval_intelectual_grado || 'Hipoacusia Bilateral Severa'} onChange={e => updateField('reval_intelectual_grado', e.target.value)} className="w-full bg-white border border-slate-200 rounded p-1.5 text-slate-800 text-xs font-bold" />
            </div>
          )}
          {editorActivePage === 2 && (
            <div>
              <label className="block text-[10px] font-black uppercase text-slate-500 mb-1">Aprovechamiento de Restos Auditivos e Implantación</label>
              <textarea rows={4} value={formFields.reval_aud_restos || 'Adecuada funcionalidad auditiva asistida por implante coclear con captación de sonido.'} onChange={e => updateField('reval_aud_restos', e.target.value)} className="w-full bg-white border border-slate-200 rounded p-1.5 text-slate-800 text-xs" />
            </div>
          )}
          {editorActivePage === 3 && (
            <div>
              <label className="block text-[10px] font-black uppercase text-slate-500 mb-1">Adaptabilidad en Aula y Uso de Lengua de Señas (LCh)</label>
              <textarea rows={4} value={formFields.reval_aud_comunicacion || 'Excelente adaptabilidad a dinámicas académicas integradas por medio de lengua de señas.'} onChange={e => updateField('reval_aud_comunicacion', e.target.value)} className="w-full bg-white border border-slate-200 rounded p-1.5 text-slate-800 text-xs" />
            </div>
          )}
        </div>
      );

    case 'reval_visual':
      return (
        <div className="space-y-3">
          <strong className="block text-indigo-750 text-[10.5px] border-b pb-1 font-black uppercase">📄 HOJA {editorActivePage} DE 3: REVALUACIÓN DISCAPACIDAD VISUAL</strong>
          {editorActivePage === 1 && (
            <div>
              <label className="block text-[10px] font-black uppercase text-slate-500 mb-1">Grado o Diagnóstico revaluado</label>
              <input type="text" value={formFields.reval_intelectual_grado || 'Disminución Visual / Ceguera adaptada'} onChange={e => updateField('reval_intelectual_grado', e.target.value)} className="w-full bg-white border border-slate-200 rounded p-1.5 text-slate-800 text-xs font-bold" />
            </div>
          )}
          {editorActivePage === 2 && (
            <div>
              <label className="block text-[10px] font-black uppercase text-slate-500 mb-1">Materiales de Tiflotecnología y Macrotipos de Aula</label>
              <textarea rows={4} value={formFields.reval_vis_ayudas || 'Utiliza adecuadamente macrotipos, lupas de apoyo físico sistemático y software de audición.'} onChange={e => updateField('reval_vis_ayudas', e.target.value)} className="w-full bg-white border border-slate-200 rounded p-1.5 text-slate-800 text-xs" />
            </div>
          )}
          {editorActivePage === 3 && (
            <div>
              <label className="block text-[10px] font-black uppercase text-slate-500 mb-1">Desplazamiento Espacial y Orientación Autónoma</label>
              <textarea rows={4} value={formFields.reval_vis_desplazamiento || 'Logra desplazamiento motriz independiente y seguro por dependencias escolares usando bastones.'} onChange={e => updateField('reval_vis_desplazamiento', e.target.value)} className="w-full bg-white border border-slate-200 rounded p-1.5 text-slate-800 text-xs" />
            </div>
          )}
        </div>
      );

    case 'reval_motora':
      return (
        <div className="space-y-3">
          <strong className="block text-indigo-750 text-[10.5px] border-b pb-1 font-black uppercase">📄 HOJA {editorActivePage} DE 3: REVALUACIÓN DISCAPACIDAD MOTORA</strong>
          {editorActivePage === 1 && (
            <div>
              <label className="block text-[10px] font-black uppercase text-slate-500 mb-1">Grado o Diagnóstico de Trastorno Neuromotor</label>
              <input type="text" value={formFields.reval_intelectual_grado || 'Parálisis Cerebral Espástica'} onChange={e => updateField('reval_intelectual_grado', e.target.value)} className="w-full bg-white border border-slate-200 rounded p-1.5 text-slate-800 text-xs font-bold" />
            </div>
          )}
          {editorActivePage === 2 && (
            <div>
              <label className="block text-[10px] font-black uppercase text-slate-500 mb-1">Control Postural, Sedestación y Ayudas Ergonométricas</label>
              <textarea rows={4} value={formFields.reval_mot_postural || 'Conserva equilibrio estático y sedestación idónea con andamiaje de silla ergonómica.'} onChange={e => updateField('reval_mot_postural', e.target.value)} className="w-full bg-white border border-slate-200 rounded p-1.5 text-slate-800 text-xs" />
            </div>
          )}
          {editorActivePage === 3 && (
            <div>
              <label className="block text-[10px] font-black uppercase text-slate-500 mb-1">Presión y Autonomía Manual en Escritura</label>
              <textarea rows={4} value={formFields.reval_mot_autonomia || 'Logra manipular y trasladar cuadernos escolar de forma autónoma utilizando presas de agarre.'} onChange={e => updateField('reval_mot_autonomia', e.target.value)} className="w-full bg-white border border-slate-200 rounded p-1.5 text-slate-800 text-xs" />
            </div>
          )}
        </div>
      );

    case 'reval_multiple':
      return (
        <div className="space-y-3">
          <strong className="block text-indigo-750 text-[10.5px] border-b pb-1 font-black uppercase">📄 HOJA {editorActivePage} DE 4: REVALUACIÓN DISCAPACIDAD MÚLTIPLE</strong>
          {editorActivePage === 1 && (
            <div>
              <label className="block text-[10px] font-black uppercase text-slate-500 mb-1">Combinación Diagnóstica / Multidiscapacidad</label>
              <input type="text" value={formFields.reval_intelectual_grado || 'Discapacidad Múltiple - Motora/Cognitiva'} onChange={e => updateField('reval_intelectual_grado', e.target.value)} className="w-full bg-white border border-slate-200 rounded p-1.5 text-slate-800 text-xs font-bold" />
            </div>
          )}
          {editorActivePage === 2 && (
            <div>
              <label className="block text-[10px] font-black uppercase text-slate-500 mb-1">Respuestas a Estímulos y Canales Sensoriales Integrados</label>
              <textarea rows={4} value={formFields.reval_mul_sensorial || 'Canales auditivos y visuales corregidos conservan destreza adaptativa óptima para responder.'} onChange={e => updateField('reval_mul_sensorial', e.target.value)} className="w-full bg-white border border-slate-200 rounded p-1.5 text-slate-800 text-xs" />
            </div>
          )}
          {editorActivePage === 3 && (
            <div>
              <label className="block text-[10px] font-black uppercase text-slate-500 mb-1">Resolución Cognitiva y Empleo de Concretos</label>
              <textarea rows={4} value={formFields.reval_mul_cognitivo || 'Responde favorablemente a la resolución de problemas lógicos con material manipulativo.'} onChange={e => updateField('reval_mul_cognitivo', e.target.value)} className="w-full bg-white border border-slate-200 rounded p-1.5 text-slate-800 text-xs" />
            </div>
          )}
          {editorActivePage === 4 && (
            <div>
              <label className="block text-[10px] font-black uppercase text-slate-500 mb-1">Desempeño Social y Destrezas de Inclusión Diaria</label>
              <textarea rows={4} value={formFields.reval_intelectual_progresos || 'Equipo docente recomienda permanencia para afianzar hábitos de estudio coordinados.'} onChange={e => updateField('reval_intelectual_progresos', e.target.value)} className="w-full bg-white border border-slate-200 rounded p-1.5 text-slate-800 text-xs" />
            </div>
          )}
        </div>
      );

    default:
      // Synthesis & Categorical revaluations editor
      return (
        <div className="space-y-3">
          <strong className="block text-indigo-750 text-[10.5px] border-b pb-1">📄 HOJA {editorActivePage} DE {currentFormPages(formId)}: FORMULARIO SÍNTESIS DE REVALUACIÓN</strong>
          {editorActivePage === 1 && (
            <div>
              <label className="block text-[10px] font-black uppercase text-slate-500 mb-1">Grado o Diagnóstico revaluado</label>
              <input type="text" value={formFields.reval_intelectual_grado || 'Transitoria / TDAH'} onChange={e => updateField('reval_intelectual_grado', e.target.value)} className="w-full bg-white border border-slate-200 rounded p-1.5 text-slate-800 text-xs font-bold" />
            </div>
          )}
          {editorActivePage === 2 && (
            <div>
              <label className="block text-[10px] font-black uppercase text-slate-500 mb-1">Cambios del Estudiante en Nivel del Aula</label>
              <textarea rows={4} value={formFields.reval_intelectual_cambios || 'Manifiesta avances sustantivos en retención de explicaciones y mayor tolerancia a las evaluaciones.'} onChange={e => updateField('reval_intelectual_cambios', e.target.value)} className="w-full bg-white border border-slate-200 rounded p-1.5 text-slate-800 text-xs" />
            </div>
          )}
          {editorActivePage === 3 && (
            <div>
              <label className="block text-[10px] font-black uppercase text-slate-500 mb-1">Avances Pedagógicos Relevantes</label>
              <textarea rows={4} value={formFields.reval_intelectual_avances || 'Excelente adquisición de las correspondientes metas lectoescritoras básicas de la malla.'} onChange={e => updateField('reval_intelectual_avances', e.target.value)} className="w-full bg-white border border-slate-200 rounded p-1.5 text-slate-800 text-xs" />
            </div>
          )}
          {editorActivePage >= 4 && (
            <div>
              <label className="block text-[10px] font-black uppercase text-slate-500 mb-1">Progresos y Conclusiones del Seguimiento</label>
              <textarea rows={4} value={formFields.reval_intelectual_progresos || 'Equipo docente recomienda permanencia para afianzar hábitos de estudio y dinámicas de grupo.'} onChange={e => updateField('reval_intelectual_progresos', e.target.value)} className="w-full bg-white border border-slate-200 rounded p-1.5 text-slate-800 text-xs" />
            </div>
          )}
        </div>
      );
  }
}

function currentFormPages(formId: string): number {
  if (['reval_neep', 'reval_auditiva', 'reval_visual', 'reval_motora'].includes(formId)) return 3;
  return 4;
}

// 2. High-fidelity Specific Page Body HTML Content
export function renderFormPageBody(
  formId: string,
  pageNum: number,
  formFields: Record<string, string>,
  targetStudent?: StudentInfo,
  targetEnrollment?: EnrollmentInfo,
  renderSignatures?: () => React.ReactNode
) {
  switch (formId) {
    case 'consentimiento':
      if (pageNum === 1) {
        return (
          <div style={{ marginTop: '8px' }}>
            <div className="autoriza-section-title" style={{ fontSize: '7.5px', padding: '3px 6px', backgroundColor: '#FCE4D6', border: '1px solid #000', fontWeight: 'bold' }}>II. MANIFESTACIÓN DE VOLUNTAD Y AUTORIZACIÓN INFORMADA</div>
            <p className="mineduc-text-justify" style={{ fontSize: '7.5px', marginTop: '6px', textAlign: 'justify', lineHeight: '1.3' }}>
              Yo, don(ña) <strong style={{ textTransform: 'uppercase' }}>{formFields.consentimiento_apoderado || 'Rosa Troncoso Millas'}</strong>, RUN N° <strong style={{ fontFamily: 'monospace' }}>{formFields.consentimiento_rut || '13.243.876-K'}</strong>, en mi calidad de <strong style={{ textTransform: 'uppercase' }}>{formFields.consentimiento_vinculo || 'Madre'}</strong> y apoderado(a) de apoyo directo del estudiante mencionado, con domicilio particular registrado en <span>{formFields.consentimiento_domicilio || 'Av. Libertador Bernardo O\'Higgins 1320'}</span>, declaro formalmente:
            </p>
            <p className="mineduc-text-justify" style={{ fontSize: '7.5px', textAlign: 'justify', lineHeight: '1.3' }}>
              He sido debidamente informado(a) por la jefatura y especialistas correspondientes acerca de los objetivos, beneficios y alcances que contempla el proceso diagnóstico integral de Necesidades Educativas Especiales. Comprendo de forma íntegra los fines de la evaluación de mi pupilo(a) para el correspondiente ingreso o permanencia en el programa escolar PIE regulado por el Decreto 170.
            </p>
            
            <table style={{ width: '100%', borderCollapse: 'collapse', border: '1px solid #000', marginTop: '8px' }}>
              <tbody>
                <tr style={{ backgroundColor: '#FAF9F6' }}>
                  <td style={{ padding: '6px', border: '1px solid #000' }}>
                    <p style={{ fontWeight: 'bold', margin: '0 0 4px 0', fontSize: '7.5px' }}>DECLARACIÓN EXPRESA:</p>
                    <div className="mineduc-checkbox-row" style={{ display: 'flex', gap: '15px', marginTop: '2px' }}>
                      <div style={{ display: 'inline-flex', alignItems: 'center', fontSize: '7.5px', fontWeight: 'bold' }}>
                        <span style={{ border: '1px solid #000', width: '10px', height: '10px', display: 'inline-block', textAlign: 'center', lineHeight: '9px', marginRight: '4px', fontWeight: '900' }}>
                          {formFields.consentimiento_voluntad === 'si' ? 'X' : ' '}
                        </span>
                        SÍ AUTORIZO los procesos de evaluación diagnóstica diferencial
                      </div>
                      <div style={{ display: 'inline-flex', alignItems: 'center', fontSize: '7.5px', fontWeight: 'bold' }}>
                        <span style={{ border: '1px solid #000', width: '10px', height: '10px', display: 'inline-block', textAlign: 'center', lineHeight: '9px', marginRight: '4px', fontWeight: '900' }}>
                          {formFields.consentimiento_voluntad === 'no' ? 'X' : ' '}
                        </span>
                        NO AUTORIZO la incorporación al Programa PIE
                      </div>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>

            <div style={{ marginTop: '10px' }}>
              <p style={{ fontWeight: 'bold', fontSize: '7.5px', marginBottom: '3px' }}>VALORACIONES Y EVALUACIONES DE APOYO AUTORIZADAS GENERALES:</p>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '4px', fontSize: '7px' }}>
                <div style={{ display: 'flex', alignItems: 'center' }}>
                  <span style={{ border: '1px solid #000', width: '8px', height: '8px', display: 'inline-block', textAlign: 'center', lineHeight: '7px', marginRight: '3px', fontWeight: 'bold' }}>
                    {formFields.consentimiento_eval_psicopedagogica === 'si' ? 'X' : ' '}
                  </span>
                  Val. Psicopedagógica de Aprendizajes de Aula
                </div>
                <div style={{ display: 'flex', alignItems: 'center' }}>
                  <span style={{ border: '1px solid #000', width: '8px', height: '8px', display: 'inline-block', textAlign: 'center', lineHeight: '7px', marginRight: '3px', fontWeight: 'bold' }}>
                    {formFields.consentimiento_eval_medica === 'si' ? 'X' : ' '}
                  </span>
                  Val. Médica-Sensorial de Salud Escolar
                </div>
                <div style={{ display: 'flex', alignItems: 'center' }}>
                  <span style={{ border: '1px solid #000', width: '8px', height: '8px', display: 'inline-block', textAlign: 'center', lineHeight: '7px', marginRight: '3px', fontWeight: 'bold' }}>
                    {formFields.consentimiento_eval_cognitiva === 'si' ? 'X' : ' '}
                  </span>
                  Val. de Procesamiento Cognitivo / Psicológico
                </div>
                <div style={{ display: 'flex', alignItems: 'center' }}>
                  <span style={{ border: '1px solid #000', width: '8px', height: '8px', display: 'inline-block', textAlign: 'center', lineHeight: '7px', marginRight: '3px', fontWeight: 'bold' }}>
                    {formFields.consentimiento_eval_fono === 'si' ? 'X' : ' '}
                  </span>
                  Val. Expresiva Fonoaudiológica (Lenguaje)
                </div>
                <div style={{ display: 'flex', alignItems: 'center' }}>
                  <span style={{ border: '1px solid #000', width: '8px', height: '8px', display: 'inline-block', textAlign: 'center', lineHeight: '7px', marginRight: '3px', fontWeight: 'bold' }}>
                    {formFields.consentimiento_eval_to === 'si' ? 'X' : ' '}
                  </span>
                  Val. Terapia Ocupacional
                </div>
                <div style={{ display: 'flex', alignItems: 'center' }}>
                  <span style={{ border: '1px solid #000', width: '8px', height: '8px', display: 'inline-block', textAlign: 'center', lineHeight: '7px', marginRight: '3px', fontWeight: 'bold' }}>
                    {formFields.consentimiento_eval_kine === 'si' ? 'X' : ' '}
                  </span>
                  Evaluación Kinesiológica
                </div>
                <div style={{ display: 'flex', alignItems: 'center' }}>
                  <span style={{ border: '1px solid #000', width: '8px', height: '8px', display: 'inline-block', textAlign: 'center', lineHeight: '7px', marginRight: '3px', fontWeight: 'bold' }}>
                    {formFields.consentimiento_eval_social === 'si' ? 'X' : ' '}
                  </span>
                  Evaluación Trabajador(a) Social
                </div>
              </div>
            </div>

            <div style={{ marginTop: '10px', padding: '4px', border: '1px solid #000', backgroundColor: '#fafafa' }}>
              <p style={{ fontWeight: 'bold', fontSize: '7.5px', margin: '0 0 2px 0' }}>TIPO DE NEE EXAMINADA:</p>
              <div style={{ display: 'flex', gap: '20px', fontSize: '7px' }}>
                <div style={{ display: 'flex', alignItems: 'center' }}>
                  <span style={{ border: '1px solid #000', width: '8px', height: '8px', display: 'inline-block', textAlign: 'center', lineHeight: '7px', marginRight: '3px', fontWeight: 'bold' }}>
                    {formFields.consentimiento_nee_tipo === 'transit_o_reval' || formFields.consentimiento_nee_tipo === 'transitoria' ? 'X' : ' '}
                  </span>
                  Transitoria (DEA, TEL, TDA-H, FIL)
                </div>
                <div style={{ display: 'flex', alignItems: 'center' }}>
                  <span style={{ border: '1px solid #000', width: '8px', height: '8px', display: 'inline-block', textAlign: 'center', lineHeight: '7px', marginRight: '3px', fontWeight: 'bold' }}>
                    {formFields.consentimiento_nee_tipo === 'perm_o_reval' || formFields.consentimiento_nee_tipo === 'permanente' ? 'X' : ' '}
                  </span>
                  Permanente (TEA, DI, Ceguera, Sordera)
                </div>
              </div>
            </div>
          </div>
        );
      } else {
        return (
          <div style={{ marginTop: '8px' }}>
            <div className="autoriza-section-title" style={{ fontSize: '7.5px', padding: '3px 6px', backgroundColor: '#FCE4D6', border: '1px solid #000', fontWeight: 'bold' }}>III. ANTECEDENTES DEL PROFESIONAL COMPETENTE QUE INFORMA</div>
            <table style={{ width: '100%', borderCollapse: 'collapse', border: '1px solid #000', marginTop: '4px', marginBottom: '8px' }}>
              <tbody>
                <tr>
                  <td className="mineduc-label-col" style={{ backgroundColor: '#F2F2F2', fontWeight: 'bold', fontSize: '7px', width: '25%', padding: '3px' }}>NOMBRE COMPLETO:</td>
                  <td style={{ fontSize: '7px', padding: '3px', fontWeight: 'bold' }}>{formFields.consentimiento_prof_nombre || targetStudent?.specialistName || 'Sandra Patricia Muñoz'}</td>
                </tr>
                <tr>
                  <td className="mineduc-label-col" style={{ backgroundColor: '#F2F2F2', fontWeight: 'bold', fontSize: '7px', padding: '3px' }}>CARGO / ESPECIALIDAD:</td>
                  <td style={{ fontSize: '7px', padding: '3px' }}>{formFields.consentimiento_prof_cargo || 'Coordinadora de Equipo Especialista PIE'}</td>
                </tr>
                <tr>
                  <td className="mineduc-label-col" style={{ backgroundColor: '#F2F2F2', fontWeight: 'bold', fontSize: '7px', padding: '3px' }}>RUT PROFESIONAL:</td>
                  <td style={{ fontSize: '7px', padding: '3px', fontFamily: 'monospace' }}>{formFields.consentimiento_prof_rut || '11.879.654-2'}</td>
                </tr>
              </tbody>
            </table>

            <div className="autoriza-section-title" style={{ fontSize: '7.5px', padding: '3px 6px', backgroundColor: '#FCE4D6', border: '1px solid #000', fontWeight: 'bold', marginTop: '8px' }}>IV. COMPROMISOS ADQUIRIDOS FAMILIA-ESTABLECIMIENTO</div>
            <p className="mineduc-text-justify" style={{ fontSize: '7px', textAlign: 'justify', lineHeight: '1.2', marginTop: '2px' }}>
              1. El establecimiento educacional se compromete formalmente a proveer de forma oportuna todos los apoyos pedagógicos, adecuaciones y co-enseñanzas en sala coordinados por Decreto 170.
            </p>
            <p className="mineduc-text-justify" style={{ fontSize: '7px', textAlign: 'justify', lineHeight: '1.2' }}>
              2. El apoderado asume el compromiso ético de incentivar la constancia de estudios en el hogar y garantizar la asistencia puntual del menor a sus clases y terapias diferenciales.
            </p>
            {renderSignatures && renderSignatures()}
          </div>
        );
      }

    case 'poder_simple':
      return (
        <div style={{ marginTop: '8px' }}>
          <div className="autoriza-section-title" style={{ fontSize: '7.5px', padding: '3px 6px', backgroundColor: '#FCE4D6', border: '1px solid #000', fontWeight: 'bold' }}>II. ANTECEDENTES DEL APODERADO SUPLENTE DELEGADO INTERINO</div>
          <table style={{ width: '100%', borderCollapse: 'collapse', border: '1px solid #000', marginTop: '4px', marginBottom: '8px' }}>
            <tbody>
              <tr>
                <td className="mineduc-label-col" style={{ backgroundColor: '#F2F2F2', fontWeight: 'bold', fontSize: '7px', width: '25%', padding: '3px' }}>APODERADO SUPLENTE:</td>
                <td style={{ fontSize: '7px', padding: '3px', fontWeight: 'bold' }}>{formFields.poder_suplente_nombre || 'Juan Troncoso Millas'}</td>
                <td className="mineduc-label-col" style={{ backgroundColor: '#F2F2F2', fontWeight: 'bold', fontSize: '7px', width: '15%', padding: '3px' }}>RUT:</td>
                <td style={{ fontSize: '7px', padding: '3px', fontFamily: 'monospace', fontWeight: 'bold' }}>{formFields.poder_suplente_rut || '15.654.890-5'}</td>
              </tr>
              <tr>
                <td className="mineduc-label-col" style={{ backgroundColor: '#F2F2F2', fontWeight: 'bold', fontSize: '7px', padding: '3px' }}>VÍNCULO / ATADURA:</td>
                <td style={{ fontSize: '7px', padding: '3px' }}>{formFields.poder_suplente_relacion || 'Hermano'}</td>
                <td className="mineduc-label-col" style={{ backgroundColor: '#F2F2F2', fontWeight: 'bold', fontSize: '7px', padding: '3px' }}>DOMICILIO:</td>
                <td style={{ fontSize: '7px', padding: '3px' }}>{formFields.poder_suplente_domicilio || 'Santiago de Chile 230'}</td>
              </tr>
            </tbody>
          </table>

          <div className="autoriza-section-title" style={{ fontSize: '7.5px', padding: '3px 6px', backgroundColor: '#FCE4D6', border: '1px solid #000', fontWeight: 'bold', marginTop: '8px' }}>III. CLÁUSULA DE PODER Y ALCANCE COMPROMETIDO Y FIRMA</div>
          <p className="mineduc-text-justify" style={{ fontSize: '7.5px', textAlign: 'justify', lineHeight: '1.3', marginTop: '4px' }}>
            Mediante la firma del presente documento oficial, delego las facultades y representaciones ordinarias correspondientes ante el Programa de Integración Escolar (PIE) al suplente mencionado, autorizándole de forma legal a recibir informes de evolución, firmar actas, y representarme ante reuniones de co-enseñanza escolar.
          </p>
          <div style={{ marginTop: '8px', marginBottom: '8px' }}>
            <p style={{ fontWeight: 'bold', fontSize: '7.5px', marginBottom: '3px' }}>FACULTADES DELEGADAS EXPLICITAMENTE:</p>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '4px', fontSize: '7px' }}>
              <div style={{ display: 'flex', alignItems: 'center' }}>
                <span style={{ border: '1px solid #000', width: '8px', height: '8px', display: 'inline-block', textAlign: 'center', lineHeight: '7px', marginRight: '3px', fontWeight: 'bold' }}>
                  {formFields.poder_simple_retirar === 'si' ? 'X' : ' '}
                </span>
                Retirar al estudiante del establecimiento
              </div>
              <div style={{ display: 'flex', alignItems: 'center' }}>
                <span style={{ border: '1px solid #000', width: '8px', height: '8px', display: 'inline-block', textAlign: 'center', lineHeight: '7px', marginRight: '3px', fontWeight: 'bold' }}>
                  {formFields.poder_simple_firmar === 'si' ? 'X' : ' '}
                </span>
                Firmar autorizaciones y formularios PIE
              </div>
              <div style={{ display: 'flex', alignItems: 'center' }}>
                <span style={{ border: '1px solid #000', width: '8px', height: '8px', display: 'inline-block', textAlign: 'center', lineHeight: '7px', marginRight: '3px', fontWeight: 'bold' }}>
                  {formFields.poder_simple_entrevistas === 'si' ? 'X' : ' '}
                </span>
                Asistir a entrevistas de seguimiento
              </div>
              <div style={{ display: 'flex', alignItems: 'center' }}>
                <span style={{ border: '1px solid #000', width: '8px', height: '8px', display: 'inline-block', textAlign: 'center', lineHeight: '7px', marginRight: '3px', fontWeight: 'bold' }}>
                  {formFields.poder_simple_decisiones === 'si' ? 'X' : ' '}
                </span>
                Tomar decisiones académicas directas
              </div>
            </div>
          </div>
          {renderSignatures && renderSignatures()}
        </div>
      );

    case 'informe_familia':
      if (pageNum === 1) {
        return (
          <div style={{ marginTop: '8px' }}>
            <div className="eval-section-title" style={{ fontSize: '7.5px', padding: '3px 6px', backgroundColor: '#FFF2CC', border: '1px solid #000', fontWeight: 'bold' }}>II. INFORME TÉCNICO PEDAGÓGICO DE LOGROS Y CO-DOCENCIA</div>
            <table style={{ width: '100%', borderCollapse: 'collapse', border: '1px solid #000', marginTop: '4px', marginBottom: '4px' }}>
              <tbody>
                <tr>
                  <td className="mineduc-label-col" style={{ backgroundColor: '#F2F2F2', fontWeight: 'bold', fontSize: '7px', width: '25%', padding: '3px' }}>ESPECIALISTA EMISOR:</td>
                  <td style={{ fontSize: '7px', padding: '3px', fontWeight: 'bold' }}>{formFields.inf_familia_profesional || targetStudent?.specialistName || 'Sandra Patricia Muñoz'}</td>
                  <td className="mineduc-label-col" style={{ backgroundColor: '#F2F2F2', fontWeight: 'bold', fontSize: '7px', width: '15%', padding: '3px' }}>CARGO:</td>
                  <td style={{ fontSize: '7px', padding: '3px' }}>{formFields.inf_familia_cargo || 'Psicopedagoga'}</td>
                </tr>
                <tr>
                  <td className="mineduc-label-col" style={{ backgroundColor: '#F2F2F2', fontWeight: 'bold', fontSize: '7px', padding: '3px' }}>DIAGNÓSTICO PIE:</td>
                  <td style={{ fontSize: '7px', padding: '3px', fontWeight: 'bold' }} colSpan={3}>{formFields.inf_familia_diagnostico_full || 'Presenta Trastorno de Déficit de Atención por Hiperactividad de patrón transitorio.'}</td>
                </tr>
              </tbody>
            </table>

            <div style={{ marginTop: '5px', marginBottom: '8px', padding: '4px', border: '1px solid #000', backgroundColor: '#fafafa' }}>
              <div style={{ display: 'flex', gap: '20px', fontSize: '7px', marginBottom: '4px' }}>
                <span style={{ fontWeight: 'bold' }}>TIPO DE PROCESO REPORTADO:</span>
                <div style={{ display: 'flex', alignItems: 'center' }}>
                  <span style={{ border: '1px solid #000', width: '8px', height: '8px', display: 'inline-block', textAlign: 'center', lineHeight: '7px', marginRight: '3px', fontWeight: 'bold' }}>
                    {formFields.informe_proceso_tipo === 'ingreso' ? 'X' : ' '}
                  </span>
                  Ingreso PIE
                </div>
                <div style={{ display: 'flex', alignItems: 'center' }}>
                  <span style={{ border: '1px solid #000', width: '8px', height: '8px', display: 'inline-block', textAlign: 'center', lineHeight: '7px', marginRight: '3px', fontWeight: 'bold' }}>
                    {formFields.informe_proceso_tipo === 'revaluacion' ? 'X' : ' '}
                  </span>
                  Revaluación
                </div>
                <div style={{ display: 'flex', alignItems: 'center' }}>
                  <span style={{ border: '1px solid #000', width: '8px', height: '8px', display: 'inline-block', textAlign: 'center', lineHeight: '7px', marginRight: '3px', fontWeight: 'bold' }}>
                    {formFields.informe_proceso_tipo === 'egreso' ? 'X' : ' '}
                  </span>
                  Egreso
                </div>
              </div>
              
              <div style={{ fontSize: '7px' }}>
                <span style={{ fontWeight: 'bold' }}>NEEDS / DIAGNÓSTICOS IDENTIFICADOS EN EL ESTUDIANTE:</span>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '3px', marginTop: '2px' }}>
                  <div style={{ display: 'flex', alignItems: 'center' }}>
                    <span style={{ border: '1px solid #000', width: '8px', height: '8px', display: 'inline-block', textAlign: 'center', lineHeight: '7px', marginRight: '3px', fontWeight: 'bold' }}>
                      {formFields.informe_diag_dea === 'si' ? 'X' : ' '}
                    </span>
                    DEA
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center' }}>
                    <span style={{ border: '1px solid #000', width: '8px', height: '8px', display: 'inline-block', textAlign: 'center', lineHeight: '7px', marginRight: '3px', fontWeight: 'bold' }}>
                      {formFields.informe_diag_tel === 'si' ? 'X' : ' '}
                    </span>
                    TEL
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center' }}>
                    <span style={{ border: '1px solid #000', width: '8px', height: '8px', display: 'inline-block', textAlign: 'center', lineHeight: '7px', marginRight: '3px', fontWeight: 'bold' }}>
                      {formFields.informe_diag_tda === 'si' ? 'X' : ' '}
                    </span>
                    TDAH
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center' }}>
                    <span style={{ border: '1px solid #000', width: '8px', height: '8px', display: 'inline-block', textAlign: 'center', lineHeight: '7px', marginRight: '3px', fontWeight: 'bold' }}>
                      {formFields.informe_diag_tea === 'si' ? 'X' : ' '}
                    </span>
                    TEA
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center' }}>
                    <span style={{ border: '1px solid #000', width: '8px', height: '8px', display: 'inline-block', textAlign: 'center', lineHeight: '7px', marginRight: '3px', fontWeight: 'bold' }}>
                      {formFields.informe_diag_fil === 'si' ? 'X' : ' '}
                    </span>
                    FIL
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center' }}>
                    <span style={{ border: '1px solid #000', width: '8px', height: '8px', display: 'inline-block', textAlign: 'center', lineHeight: '7px', marginRight: '3px', fontWeight: 'bold' }}>
                      {formFields.informe_diag_di === 'si' ? 'X' : ' '}
                    </span>
                    DI
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center' }}>
                    <span style={{ border: '1px solid #000', width: '8px', height: '8px', display: 'inline-block', textAlign: 'center', lineHeight: '7px', marginRight: '3px', fontWeight: 'bold' }}>
                      {formFields.informe_diag_otro === 'si' ? 'X' : ' '}
                    </span>
                    Otro
                  </div>
                </div>
              </div>
            </div>

            <div className="eval-section-title" style={{ fontSize: '7.5px', padding: '3px 6px', backgroundColor: '#FFF2CC', border: '1px solid #000', fontWeight: 'bold', marginTop: '8px' }}>III. FORTALEZAS ACADÉMICAS Y CAPACIDADES RESALTANTES</div>
            <p className="mineduc-text-justify" style={{ fontSize: '7.5px', padding: '4px', border: '1.5px dashed #aaa', backgroundColor: '#fafafa', marginTop: '4px' }}>
              {formFields.inf_familia_pedagogico_strengths || 'Logra resolver acertijo lógico matemáticos usando esquemas y andamiajes adaptados.'}
            </p>
          </div>
        );
      } else if (pageNum === 2) {
        return (
          <div style={{ marginTop: '8px' }}>
            <div className="eval-section-title" style={{ fontSize: '7.5px', padding: '3px 6px', backgroundColor: '#FFF2CC', border: '1px solid #000', fontWeight: 'bold' }}>IV. ÁREAS ESCOLARES PRIORITARIAS PARA APOYO ESCOLAR</div>
            <p className="mineduc-text-justify" style={{ fontSize: '7.5px', padding: '4px', border: '1px solid #000', backgroundColor: '#fdfdfd', marginTop: '4px' }}>
              {formFields.inf_familia_pedagogico_needs || 'Requiere la segmentación explícita de instrucciones escritas extensas a bloques cortos.'}
            </p>

            <div className="eval-section-title" style={{ fontSize: '7.5px', padding: '3px 6px', backgroundColor: '#FFF2CC', border: '1px solid #000', fontWeight: 'bold', marginTop: '8px' }}>V. PLAN DE APOYO Y ADAPTACIÓN EN EL AULA (DUA)</div>
            <p className="mineduc-text-justify" style={{ fontSize: '7.5px', padding: '4px', border: '1.5px dashed #aaa', backgroundColor: '#fafafa', marginTop: '4px' }}>
              {formFields.inf_familia_trabajo_colaborativo || 'Uso de material pictográfico para orientar y monitorear el transcurso diario de clases.'}
            </p>

            <div style={{ marginTop: '5px', marginBottom: '5px', padding: '4px', border: '1px solid #000', backgroundColor: '#fafafa' }}>
              <span style={{ fontWeight: 'bold', fontSize: '7px', display: 'block' }}>APOYOS RECIBIDOS EN EL ESTABLECIMIENTO:</span>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '3px', marginTop: '2px', fontSize: '7px' }}>
                <div style={{ display: 'flex', alignItems: 'center' }}>
                  <span style={{ border: '1px solid #000', width: '8px', height: '8px', display: 'inline-block', textAlign: 'center', lineHeight: '7px', marginRight: '3px', fontWeight: 'bold' }}>
                    {formFields.informe_apoyo_comun === 'si' ? 'X' : ' '}
                  </span>
                  Apoyo en Aula Común
                </div>
                <div style={{ display: 'flex', alignItems: 'center' }}>
                  <span style={{ border: '1px solid #000', width: '8px', height: '8px', display: 'inline-block', textAlign: 'center', lineHeight: '7px', marginRight: '3px', fontWeight: 'bold' }}>
                    {formFields.informe_apoyo_recursos === 'si' ? 'X' : ' '}
                  </span>
                  Apoyo de Recursos
                </div>
                <div style={{ display: 'flex', alignItems: 'center' }}>
                  <span style={{ border: '1px solid #000', width: '8px', height: '8px', display: 'inline-block', textAlign: 'center', lineHeight: '7px', marginRight: '3px', fontWeight: 'bold' }}>
                    {formFields.informe_apoyo_adecuacion_acceso === 'si' ? 'X' : ' '}
                  </span>
                  Adecuación Acceso DUA
                </div>
                <div style={{ display: 'flex', alignItems: 'center' }}>
                  <span style={{ border: '1px solid #000', width: '8px', height: '8px', display: 'inline-block', textAlign: 'center', lineHeight: '7px', marginRight: '3px', fontWeight: 'bold' }}>
                    {formFields.informe_apoyo_adecuacion_obj === 'si' ? 'X' : ' '}
                  </span>
                  Adecuación de Metas (PACI)
                </div>
                <div style={{ display: 'flex', alignItems: 'center' }}>
                  <span style={{ border: '1px solid #000', width: '8px', height: '8px', display: 'inline-block', textAlign: 'center', lineHeight: '7px', marginRight: '3px', fontWeight: 'bold' }}>
                    {formFields.informe_apoyo_especialistas === 'si' ? 'X' : ' '}
                  </span>
                  Apoyos Especialistas directos
                </div>
              </div>
              
              <span style={{ fontWeight: 'bold', fontSize: '7px', display: 'block', marginTop: '4px', borderTop: '1px solid #ccc', paddingTop: '4px' }}>RECOMENDACIÓN FINAL DE CONTINUIDAD INTEGRACIÓN PIE:</span>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '3px', marginTop: '2px', fontSize: '7px' }}>
                <div style={{ display: 'flex', alignItems: 'center' }}>
                  <span style={{ border: '1px solid #000', width: '8px', height: '8px', display: 'inline-block', textAlign: 'center', lineHeight: '7px', marginRight: '3px', fontWeight: 'bold' }}>
                    {formFields.informe_continuidad_pie === 'si' ? 'X' : ' '}
                  </span>
                  Continuar incorporado(a) en Programa PIE
                </div>
                <div style={{ display: 'flex', alignItems: 'center' }}>
                  <span style={{ border: '1px solid #000', width: '8px', height: '8px', display: 'inline-block', textAlign: 'center', lineHeight: '7px', marginRight: '3px', fontWeight: 'bold' }}>
                    {formFields.informe_continuidad_egreso === 'si' ? 'X' : ' '}
                  </span>
                  Sugerir Egreso del Programa PIE
                </div>
                <div style={{ display: 'flex', alignItems: 'center' }}>
                  <span style={{ border: '1px solid #000', width: '8px', height: '8px', display: 'inline-block', textAlign: 'center', lineHeight: '7px', marginRight: '3px', fontWeight: 'bold' }}>
                    {formFields.informe_continuidad_deriv_comun === 'si' ? 'X' : ' '}
                  </span>
                  Derivación directa a Aula de Clases Común
                </div>
                <div style={{ display: 'flex', alignItems: 'center' }}>
                  <span style={{ border: '1px solid #000', width: '8px', height: '8px', display: 'inline-block', textAlign: 'center', lineHeight: '7px', marginRight: '3px', fontWeight: 'bold' }}>
                    {formFields.informe_continuidad_deriv_externa === 'si' ? 'X' : ' '}
                  </span>
                  Sugerir Derivación a Profesionales Clínicos Externos
                </div>
              </div>
            </div>

            <div className="eval-section-title" style={{ fontSize: '7.5px', padding: '3px 6px', backgroundColor: '#FFF2CC', border: '1px solid #000', fontWeight: 'bold', marginTop: '8px' }}>VI. SUGERENCIAS PARA EL ACOMPAÑAMIENTO EN EL HOGAR</div>
            <p className="mineduc-text-justify" style={{ fontSize: '7.5px', padding: '4px', border: '1px solid #000', backgroundColor: '#fdfdfd', marginTop: '4px' }}>
              {formFields.inf_familia_apoyo_hogar || 'Establecer una rutina diaria con tableros visuales y celebrar sus constancias escolares.'}
            </p>
          </div>
        );
      } else {
        return (
          <div style={{ marginTop: '8px' }}>
            <div className="eval-section-title" style={{ fontSize: '7.5px', padding: '3px 6px', backgroundColor: '#FFF2CC', border: '1px solid #000', fontWeight: 'bold' }}>VII. ACUERDOS Y COMPROMISOS ESTABLECIDOS DE CO-ENSEÑANZA</div>
            <p className="mineduc-text-justify" style={{ fontSize: '7.5px', padding: '5px', border: '1.5px solid #000', backgroundColor: '#fff', marginTop: '4px' }}>
              {formFields.inf_familia_compromisos || 'El centro escolar proveerá 8 horas de apoyo diferencial y la familia garantiza asistencia a los talleres mensuales.'}
            </p>
            {renderSignatures && renderSignatures()}
          </div>
        );
      }

    case 'salud':
      return (
        <div style={{ marginTop: '8px' }}>
          <div className="eval-section-title" style={{ fontSize: '7.5px', padding: '3px 6px', backgroundColor: '#FFF2CC', border: '1px solid #000', fontWeight: 'bold' }}>II. ANTECEDENTES Y MÉDICO CLÍNICO CERTIFICANTE</div>
          <table style={{ width: '100%', borderCollapse: 'collapse', border: '1px solid #000', marginTop: '3px', marginBottom: '6px' }}>
            <tbody>
              <tr>
                <td className="mineduc-label-col" style={{ backgroundColor: '#F2F2F2', fontWeight: 'bold', fontSize: '7px', width: '25%', padding: '3px' }}>MÉDICO RESPONSIBLE:</td>
                <td style={{ fontSize: '7px', padding: '3px', fontWeight: 'bold' }}>{formFields.salud_doc_name || 'Dr. Matías Aránguiz Valdivia'}</td>
                <td className="mineduc-label-col" style={{ backgroundColor: '#F2F2F2', fontWeight: 'bold', fontSize: '7px', width: '15%', padding: '3px' }}>RUT:</td>
                <td style={{ fontSize: '7px', padding: '3px', fontFamily: 'monospace' }}>{formFields.salud_doc_rut || '9.654.321-4'}</td>
              </tr>
              <tr>
                <td className="mineduc-label-col" style={{ backgroundColor: '#F2F2F2', fontWeight: 'bold', fontSize: '7px', padding: '3px' }}>REGISTRO SISS:</td>
                <td style={{ fontSize: '7px', padding: '3px', fontFamily: 'monospace' }}>{formFields.salud_doc_register || 'SISS-98342 / Mineduc'}</td>
                <td className="mineduc-label-col" style={{ backgroundColor: '#F2F2F2', fontWeight: 'bold', fontSize: '7px', padding: '3px' }}>ESPECIALIDAD:</td>
                <td style={{ fontSize: '7px', padding: '3px', fontWeight: 'bold' }}>{formFields.salud_doc_specialty || 'Neuropediatra Infantil'}</td>
              </tr>
              <tr>
                <td className="mineduc-label-col" style={{ backgroundColor: '#F2F2F2', fontWeight: 'bold', fontSize: '7px', padding: '3px' }}>PROCEDENCIA INST:</td>
                <td style={{ fontSize: '7px', padding: '3px' }} colSpan={3}>{formFields.salud_doctor_procedencia || 'Sanatorio Clínico Metropolitano'}</td>
              </tr>
            </tbody>
          </table>

          <div style={{ marginTop: '5px', marginBottom: '5px', padding: '4px', border: '1px solid #000', backgroundColor: '#fafafa', fontSize: '7px' }}>
            <div style={{ display: 'flex', gap: '20px', marginBottom: '4px' }}>
              <span style={{ fontWeight: 'bold' }}>TIPO DE PROCESO DE EVALUACIÓN DIAGNÓSTICA:</span>
              <div style={{ display: 'flex', alignItems: 'center' }}>
                <span style={{ border: '1px solid #000', width: '8px', height: '8px', display: 'inline-block', textAlign: 'center', lineHeight: '7px', marginRight: '3px', fontWeight: 'bold' }}>
                  {formFields.salud_tipo_proceso === 'ingreso' ? 'X' : ' '}
                </span>
                Ingreso de Diagnóstico
              </div>
              <div style={{ display: 'flex', alignItems: 'center' }}>
                <span style={{ border: '1px solid #000', width: '8px', height: '8px', display: 'inline-block', textAlign: 'center', lineHeight: '7px', marginRight: '3px', fontWeight: 'bold' }}>
                  {formFields.salud_tipo_proceso === 'revaluacion' ? 'X' : ' '}
                </span>
                Revaluación de Salud
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginTop: '4px', borderTop: '1px solid #ccc', paddingTop: '4px' }}>
              <div>
                <span style={{ fontWeight: 'bold' }}>DIAGNÓSTICOS / SOSPECHAS EVALUADAS CLÍNICAMENTE:</span>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '3px', marginTop: '2px' }}>
                  <div style={{ display: 'flex', alignItems: 'center' }}>
                    <span style={{ border: '1px solid #000', width: '8px', height: '8px', display: 'inline-block', textAlign: 'center', lineHeight: '7px', marginRight: '3px', fontWeight: 'bold' }}>
                      {formFields.salud_diag_tda === 'si' ? 'X' : ' '}
                    </span>
                    TDA-H
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center' }}>
                    <span style={{ border: '1px solid #000', width: '8px', height: '8px', display: 'inline-block', textAlign: 'center', lineHeight: '7px', marginRight: '3px', fontWeight: 'bold' }}>
                      {formFields.salud_diag_tea === 'si' ? 'X' : ' '}
                    </span>
                    TEA
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center' }}>
                    <span style={{ border: '1px solid #000', width: '8px', height: '8px', display: 'inline-block', textAlign: 'center', lineHeight: '7px', marginRight: '3px', fontWeight: 'bold' }}>
                      {formFields.salud_diag_tel === 'si' ? 'X' : ' '}
                    </span>
                    TEL
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center' }}>
                    <span style={{ border: '1px solid #000', width: '8px', height: '8px', display: 'inline-block', textAlign: 'center', lineHeight: '7px', marginRight: '3px', fontWeight: 'bold' }}>
                      {formFields.salud_diag_sensorial === 'si' ? 'X' : ' '}
                    </span>
                    Sensorial
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center' }}>
                    <span style={{ border: '1px solid #000', width: '8px', height: '8px', display: 'inline-block', textAlign: 'center', lineHeight: '7px', marginRight: '3px', fontWeight: 'bold' }}>
                      {formFields.salud_diag_motor === 'si' ? 'X' : ' '}
                    </span>
                    Motor
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center' }}>
                    <span style={{ border: '1px solid #000', width: '8px', height: '8px', display: 'inline-block', textAlign: 'center', lineHeight: '7px', marginRight: '3px', fontWeight: 'bold' }}>
                      {formFields.salud_diag_otro === 'si' ? 'X' : ' '}
                    </span>
                    Otro
                  </div>
                </div>
              </div>

              <div>
                <span style={{ fontWeight: 'bold' }}>VALORACIÓN ÓRGANOS SENSORIALES Y SENTIDOS:</span>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '2px', marginTop: '2px' }}>
                  <div style={{ display: 'flex', alignItems: 'center' }}>
                    <span style={{ border: '1px solid #000', width: '8px', height: '8px', display: 'inline-block', textAlign: 'center', lineHeight: '7px', marginRight: '3px', fontWeight: 'bold' }}>
                      {formFields.salud_visual_normal === 'si' ? 'X' : ' '}
                    </span>
                    Visión Normal o Normalizada
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center' }}>
                    <span style={{ border: '1px solid #000', width: '8px', height: '8px', display: 'inline-block', textAlign: 'center', lineHeight: '7px', marginRight: '3px', fontWeight: 'bold' }}>
                      {formFields.salud_auditivo_normal === 'si' ? 'X' : ' '}
                    </span>
                    Audición Normal o Normalizada
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center' }}>
                    <span style={{ border: '1px solid #000', width: '8px', height: '8px', display: 'inline-block', textAlign: 'center', lineHeight: '7px', marginRight: '3px', fontWeight: 'bold' }}>
                      {formFields.salud_motor_normal === 'si' ? 'X' : ' '}
                    </span>
                    Sistema Psicomotor Indemne
                  </div>
                </div>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginTop: '4px', borderTop: '1px solid #ccc', paddingTop: '4px' }}>
              <div>
                <span style={{ fontWeight: 'bold' }}>EXÁMENES Y SCREENING DE DESCARTE REALIZADOS:</span>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '2px', marginTop: '2px' }}>
                  <div style={{ display: 'flex', alignItems: 'center' }}>
                    <span style={{ border: '1px solid #000', width: '8px', height: '8px', display: 'inline-block', textAlign: 'center', lineHeight: '7px', marginRight: '3px', fontWeight: 'bold' }}>
                      {formFields.salud_examen_visual === 'si' ? 'X' : ' '}
                    </span>
                    Examen Clínico de Agudeza Visual
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center' }}>
                    <span style={{ border: '1px solid #000', width: '8px', height: '8px', display: 'inline-block', textAlign: 'center', lineHeight: '7px', marginRight: '3px', fontWeight: 'bold' }}>
                      {formFields.salud_examen_auditivo === 'si' ? 'X' : ' '}
                    </span>
                    Evaluación de Canales Auditivos locales
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center' }}>
                    <span style={{ border: '1px solid #000', width: '8px', height: '8px', display: 'inline-block', textAlign: 'center', lineHeight: '7px', marginRight: '3px', fontWeight: 'bold' }}>
                      {formFields.salud_examen_fisico === 'si' ? 'X' : ' '}
                    </span>
                    Examen Físico Funcional en Consulta
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center' }}>
                    <span style={{ border: '1px solid #000', width: '8px', height: '8px', display: 'inline-block', textAlign: 'center', lineHeight: '7px', marginRight: '3px', fontWeight: 'bold' }}>
                      {formFields.salud_examen_neuro === 'si' ? 'X' : ' '}
                    </span>
                    Valoración Neurofisiológica Infantil
                  </div>
                </div>
              </div>

              <div>
                <span style={{ fontWeight: 'bold' }}>RESTRICCIONES Y RECOMENDACIONES CLÍNICAS:</span>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '2px', marginTop: '2px' }}>
                  <div style={{ display: 'flex', alignItems: 'center' }}>
                    <span style={{ border: '1px solid #000', width: '8px', height: '8px', display: 'inline-block', textAlign: 'center', lineHeight: '7px', marginRight: '3px', fontWeight: 'bold' }}>
                      {formFields.salud_deriv_pie === 'si' ? 'X' : ' '}
                    </span>
                    Sugerencia de Apoyo Diferencial (PIE)
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center' }}>
                    <span style={{ border: '1px solid #000', width: '8px', height: '8px', display: 'inline-block', textAlign: 'center', lineHeight: '7px', marginRight: '3px', fontWeight: 'bold' }}>
                      {formFields.salud_deriv_to === 'si' ? 'X' : ' '}
                    </span>
                    Derivación Terapia Ocupacional
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center' }}>
                    <span style={{ border: '1px solid #000', width: '8px', height: '8px', display: 'inline-block', textAlign: 'center', lineHeight: '7px', marginRight: '3px', fontWeight: 'bold' }}>
                      {formFields.salud_medicacion === 'si' ? 'X' : ' '}
                    </span>
                    Tratamiento Farmacológico Activo
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center' }}>
                    <span style={{ border: '1px solid #000', width: '8px', height: '8px', display: 'inline-block', textAlign: 'center', lineHeight: '7px', marginRight: '3px', fontWeight: 'bold' }}>
                      {formFields.salud_control_medico === 'si' ? 'X' : ' '}
                    </span>
                    Acompañamiento SISS / Control Semestral
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="eval-section-title" style={{ fontSize: '7.5px', padding: '3px 6px', backgroundColor: '#FFF2CC', border: '1px solid #000', fontWeight: 'bold', marginTop: '6px' }}>III. SÍNTESIS DE EXAMEN CLÍNICO-MÉDICO Y HALLAZGOS SENSORIALES</div>
          <p className="mineduc-text-justify" style={{ fontSize: '7.5px', padding: '4px', border: '1px solid #aaa', backgroundColor: '#fafafa', marginTop: '3px' }}>
            <strong>Hallazgos Sensoriales:</strong> {formFields.salud_findings || 'Dificultad evidente para mantener el foco atencional sostenido y destrezas de impulsividad desadaptativas.'}
          </p>

          <div className="eval-section-title" style={{ fontSize: '7.5px', padding: '3px 6px', backgroundColor: '#FFF2CC', border: '1px solid #000', fontWeight: 'bold', marginTop: '6px' }}>IV. INDICACIONES CLÍNICAS Y PLAN DE MEDICACIÓN ESCOLAR</div>
          <p className="mineduc-text-justify" style={{ fontSize: '7.5px', padding: '4px', border: '1px solid #000', backgroundColor: '#fff', marginTop: '3px' }}>
            <strong>Indicaciones Mineduc:</strong> {formFields.salud_indicaciones || 'Clasifica dosis matutina fármaco de estímulo focalizado y pausas activas sistemáticas de 3 min.'}
          </p>
          {renderSignatures && renderSignatures()}
        </div>
      );

    case 'anamnesis': {
      // Local helper for Page Header matching the official Chile/Mineduc layout
      const renderAnamnesisHeader = (pNum: number) => (
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '2px solid #000000', paddingBottom: '4px', marginBottom: '8px', fontFamily: 'Arial, sans-serif' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <div style={{ width: '22px', height: '28px', display: 'flex', flexDirection: 'column', border: '1px solid #999', flexShrink: 0 }}>
              <div style={{ backgroundColor: '#0033a0', height: '50%', width: '100%', position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <span style={{ color: '#ffffff', fontSize: '8px', lineHeight: '1' }}>★</span>
              </div>
              <div style={{ backgroundColor: '#d52b1e', height: '50%', width: '100%' }}></div>
            </div>
            <div style={{ lineHeight: '1', fontFamily: 'sans-serif' }}>
              <p style={{ margin: 0, fontWeight: 'bold', fontSize: '7px', color: '#000000' }}>Ministerio de</p>
              <p style={{ margin: 0, fontWeight: 'bold', fontSize: '7px', color: '#000000' }}>Educación</p>
              <div style={{ height: '1.2px', backgroundColor: '#d52b1e', width: '30px', margin: '1px 0' }}></div>
              <p style={{ margin: 0, fontSize: '5.5px', color: '#0033a0', fontWeight: 'bold' }}>Gobierno de Chile</p>
            </div>
          </div>
          <div style={{ textAlign: 'center', flexGrow: 1, paddingLeft: '10px', paddingRight: '10px' }}>
            <p style={{ margin: 0, fontSize: '6px', fontWeight: 'bold', color: '#555555' }}>Decreto 170 / 2009 - Ley N° 20.201</p>
            <p style={{ margin: 0, fontSize: '7px', color: '#333333', fontWeight: 'bold' }}>EVALUACIÓN DIAGNÓSTICA INTEGRAL DE NEE</p>
            <p style={{ margin: '1px 0', fontSize: '10px', fontWeight: 'bold', color: '#000000', letterSpacing: '0.5px' }}>ENTREVISTA A LA FAMILIA / ANAMNESIS DE INGRESO</p>
            <p style={{ margin: 0, fontSize: '7px', fontStyle: 'italic', color: '#444444' }}>Síntesis de los antecedentes de salud, escolares y sociales del estudiante</p>
          </div>
          <div style={{ textAlign: 'right', minWidth: '40px', fontSize: '7px', color: '#000', fontWeight: 'bold' }}>
            Página {pNum} de 6
          </div>
        </div>
      );

      // Local helper for Footer
      const renderAnamnesisFooter = (pNum: number) => (
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid #000', marginTop: '10px', paddingTop: '4px', fontSize: '6.5px', fontFamily: 'Arial, sans-serif' }}>
          <div style={{ fontWeight: 'bold', color: '#000', textAlign: 'center', width: '100%', letterSpacing: '0.1px' }}>
            CONFIDENCIALIDAD: LOS ANTECEDENTES CONTENIDOS EN ESTE DOCUMENTO SON DE CARÁCTER RESERVADO DECRETO 170
          </div>
        </div>
      );

      return (
        <div style={{ marginTop: '2px', fontFamily: 'Arial, sans-serif', color: '#000000', fontSize: '7.5px' }}>
          {renderAnamnesisHeader(pageNum)}

          {pageNum === 1 && (
            <div>
              <p style={{ fontSize: '7px', fontStyle: 'italic', color: '#333333', margin: '4px 0 8px 0', lineHeight: '1.2', textAlign: 'justify', border: '1px solid #ccc', padding: '5px', borderRadius: '3px', backgroundColor: '#fafafa' }}>
                <strong>Nota Explicativa Oficial:</strong> Esta pauta –de uso optativo– ha sido diseñada para facilitar a los profesionales de educación especial, en el marco de la modalidad PIE Decreto 170, la recogida ordenada de antecedentes del embarazo, desarrollo motor, pautas escolares y del entorno familiar del estudiante. Debe ser completada por profesional acreditado garantizando la reserva de datos establecida por ley.
              </p>

              {/* SECTION 1: IDENTIFICACIÓN DEL ESTUDIANTE */}
              <div style={{ backgroundColor: '#FCE4D6', border: '1px solid #000', padding: '3px 6px', fontWeight: 'bold', fontSize: '7.5px', marginTop: '4px' }}>
                1. IDENTIFICACIÓN DEL ESTUDIANTE
              </div>
              <table style={{ width: '100%', borderCollapse: 'collapse', border: '1px solid #000', fontSize: '7.5px', marginTop: '2px' }}>
                <tbody>
                  <tr>
                    <td style={{ border: '1px solid #000', padding: '3px', backgroundColor: '#FCE4D6', width: '15%', fontWeight: 'bold' }}>Nombre Completo</td>
                    <td style={{ border: '1px solid #000', padding: '3px', width: '55%', fontWeight: 'extrabold', textTransform: 'uppercase' }}>{targetStudent?.studentName || 'Pedro Ignacio Gómez Aravena'}</td>
                    <td style={{ border: '1px solid #000', padding: '3px', backgroundColor: '#FCE4D6', width: '10%', fontWeight: 'bold' }}>Sexo / Género</td>
                    <td style={{ border: '1px solid #000', padding: '3px', width: '20%', textAlign: 'center', fontWeight: 'bold' }}>
                      M [ {targetEnrollment?.gender === 'F' ? 'X' : ' '} ] &nbsp;&nbsp; H [ {targetEnrollment?.gender === 'M' ? 'X' : ' '} ]
                    </td>
                  </tr>
                  <tr>
                    <td style={{ border: '1px solid #000', padding: '3px', backgroundColor: '#FCE4D6', fontWeight: 'bold' }}>Fecha Nacimiento</td>
                    <td style={{ border: '1px solid #000', padding: '3px' }}>{targetEnrollment?.birthDate || '2014-06-15'}</td>
                    <td style={{ border: '1px solid #000', padding: '3px', backgroundColor: '#FCE4D6', fontWeight: 'bold' }} colSpan={2}>
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <span>Edad Actual: <strong>{formFields.anam_edad_anos || '11'}</strong> años, <strong>{formFields.anam_id_meses || '0'}</strong> meses</span>
                        <span>RUT: <strong>{targetStudent?.studentId || '23.456.789-2'}</strong></span>
                      </div>
                    </td>
                  </tr>
                  <tr>
                    <td style={{ border: '1px solid #000', padding: '3px', backgroundColor: '#FCE4D6', fontWeight: 'bold' }}>Domicilio Actual</td>
                    <td style={{ border: '1px solid #000', padding: '3px' }}>{(targetEnrollment as any)?.address || 'Av. Libertador Bernardo O\'Higgins 1320'}</td>
                    <td style={{ border: '1px solid #000', padding: '3px', backgroundColor: '#FCE4D6', fontWeight: 'bold' }}>Teléfono</td>
                    <td style={{ border: '1px solid #000', padding: '3px' }}>{(targetEnrollment as any)?.phone || '+56 9 8765 4321'}</td>
                  </tr>
                  <tr>
                    <td style={{ border: '1px solid #000', padding: '3px', backgroundColor: '#FCE4D6', fontWeight: 'bold' }}>Lengua Materna</td>
                    <td style={{ border: '1px solid #000', padding: '3px' }}>{formFields.anam_lengua_materna || 'Español'}</td>
                    <td style={{ border: '1px solid #000', padding: '3px', backgroundColor: '#FCE4D6', fontWeight: 'bold' }} colSpan={2}>
                      Domina: &nbsp;
                      comprende [ {formFields.anam_dominio_comprende !== 'no' ? 'X' : ' '} ] &nbsp;
                      habla [ {formFields.anam_dominio_habla !== 'no' ? 'X' : ' '} ] &nbsp;
                      lee [ {formFields.anam_dominio_lee === 'si' ? 'X' : ' '} ] &nbsp;
                      escribe [ {formFields.anam_dominio_escribe === 'si' ? 'X' : ' '} ]
                    </td>
                  </tr>
                  <tr>
                    <td style={{ border: '1px solid #000', padding: '3px', backgroundColor: '#FCE4D6', fontWeight: 'bold' }}>Establecimiento</td>
                    <td style={{ border: '1px solid #000', padding: '3px' }}>{formFields.establecimiento || 'Liceo Bicentenario Técnico Nacional'}</td>
                    <td style={{ border: '1px solid #000', padding: '3px', backgroundColor: '#FCE4D6', fontWeight: 'bold' }}>RBD / Comuna</td>
                    <td style={{ border: '1px solid #000', padding: '3px' }}>{formFields.rbd || '12453-9'} &bull; {formFields.comuna || 'Santiago'}</td>
                  </tr>
                </tbody>
              </table>

              {/* SECTION 2: IDENTIFICACIÓN DEL O LOS INFORMANTES */}
              <div style={{ backgroundColor: '#FCE4D6', border: '1px solid #000', padding: '3px 6px', fontWeight: 'bold', fontSize: '7.5px', marginTop: '6px' }}>
                2. IDENTIFICACIÓN DEL O LOS INFORMANTES
              </div>
              <table style={{ width: '100%', borderCollapse: 'collapse', border: '1px solid #000', fontSize: '7px', marginTop: '2px' }}>
                <tbody>
                  <tr>
                    <td style={{ border: '1px solid #000', padding: '3px', width: '50%', verticalAlign: 'top' }}>
                      <div style={{ backgroundColor: '#F2F2F2', padding: '2px', fontWeight: 'bold' }}>ENTREVISTA N° 1 &bull; Fecha: {formFields.anam_inf1_fecha || formFields.fecha_registro || '12/03/2026'}</div>
                      <p style={{ margin: '3px 0 1px 0' }}><strong>Nombre:</strong> {formFields.anam_inf1_nombre || targetEnrollment?.tutorName || 'Rosa Troncoso Millas'}</p>
                      <p style={{ margin: '1px 0' }}><strong>Relación familiar:</strong> {formFields.anam_inf1_relacion || (targetEnrollment as any)?.tutorRelationship || 'Madre'}</p>
                      <p style={{ margin: '1px 0' }}><strong>Presencia de:</strong> {formFields.anam_inf1_presencia || 'Asiste en Oficina Profesional'}</p>
                    </td>
                    <td style={{ border: '1px solid #000', padding: '3px', width: '50%', verticalAlign: 'top' }}>
                       <div style={{ backgroundColor: '#F2F2F2', padding: '2px', fontWeight: 'bold' }}>ENTREVISTA N° 2 &bull; Fecha: {formFields.anam_inf2_fecha || ' '}</div>
                       <p style={{ margin: '3px 0 1px 0' }}><strong>Nombre:</strong> {formFields.anam_inf2_nombre || ' '}</p>
                       <p style={{ margin: '1px 0' }}><strong>Relación familiar:</strong> {formFields.anam_inf2_relacion || ' '}</p>
                       <p style={{ margin: '1px 0' }}><strong>Presencia de:</strong> {formFields.anam_inf2_presencia || ' '}</p>
                    </td>
                  </tr>
                </tbody>
              </table>

              {/* SECTION 3: IDENTIFICACIÓN DEL ENTREVISTADOR */}
              <div style={{ backgroundColor: '#FCE4D6', border: '1px solid #000', padding: '3px 6px', fontWeight: 'bold', fontSize: '7.5px', marginTop: '6px' }}>
                3. IDENTIFICACIÓN DEL O LOS ENTREVISTADORES
              </div>
              <table style={{ width: '100%', borderCollapse: 'collapse', border: '1px solid #000', fontSize: '7px', marginTop: '2px' }}>
                <tbody>
                  <tr>
                    <td style={{ border: '1px solid #000', padding: '3px', width: '50%', verticalAlign: 'top' }}>
                      <div style={{ backgroundColor: '#F2F2F2', padding: '2px', fontWeight: 'bold' }}>EVALUADOR PIE &bull; Registro Especialista</div>
                      <p style={{ margin: '3px 0 1px 0' }}><strong>Nombre:</strong> {formFields.anam_ent1_nombre || targetStudent?.specialistName || 'Sandra Patricia Muñoz'}</p>
                      <p style={{ margin: '1px 0' }}><strong>Rol o Especialidad:</strong> {formFields.anam_ent1_rol || 'Psicopedagoga Evaluadora Secreduc'}</p>
                    </td>
                    <td style={{ border: '1px solid #000', padding: '3px', width: '50%', verticalAlign: 'top' }}>
                       <div style={{ backgroundColor: '#F2F2F2', padding: '2px', fontWeight: 'bold' }}>CO-EVALUADOR (APOYO)</div>
                       <p style={{ margin: '3px 0 1px 0' }}><strong>Nombre:</strong> {formFields.anam_ent2_nombre || ' '}</p>
                       <p style={{ margin: '1px 0' }}><strong>Rol o Especialidad:</strong> {formFields.anam_ent2_rol || ' '}</p>
                    </td>
                  </tr>
                </tbody>
              </table>

              {/* SECTION 4: DEFINICIÓN DEL PROBLEMA QUE MOTIVA LA ENTREVISTA */}
              <div style={{ backgroundColor: '#FCE4D6', border: '1px solid #000', padding: '3px 6px', fontWeight: 'bold', fontSize: '7.5px', marginTop: '6px' }}>
                4. DEFINICIÓN DEL PROBLEMA O SITUACIÓN QUE MOTIVA LA ENTREVISTA (ALERTA DIAGNÓSTICA)
              </div>
              <div style={{ border: '1px solid #000', padding: '6px', minHeight: '85px', fontSize: '7.5px', lineHeight: '1.4', marginTop: '2px', textAlign: 'justify' }}>
                {formFields.anam_problem || 'Se observan períodos de inquietud motora reiterados y dificultad para consolidar tareas individuales. Dificultades leves en la autorregulación física dentro del aula.'}
              </div>

              {/* SECTION 5: ANTECEDENTES PREVIOS DE SALUD Y COGNICIÓN */}
              <div style={{ backgroundColor: '#FCE4D6', border: '1px solid #000', padding: '3px 6px', fontWeight: 'bold', fontSize: '7.5px', marginTop: '6px' }}>
                5. ANTECEDENTES DE DIAGNÓSTICOS PREVIOS Y TRATAMIENTOS MÉDICOS
              </div>
              <table style={{ width: '100%', borderCollapse: 'collapse', border: '1px solid #000', fontSize: '7px', marginTop: '2px' }}>
                <tbody>
                  <tr style={{ backgroundColor: '#fafafa', fontWeight: 'bold' }}>
                    <td colSpan={2} style={{ border: '1px solid #000', padding: '4px' }}>
                      ¿El o la estudiante cuenta con diagnósticos o informes clínicos previos? &nbsp;&nbsp;&nbsp;&nbsp;
                      [ {formFields.anam_diag_previo === 'no' ? 'X' : ' '} ] No registra &nbsp;&nbsp;
                      [ {formFields.anam_diag_previo !== 'no' ? 'X' : ' '} ] Sí presenta (Detalles a continuación):
                    </td>
                  </tr>
                  <tr>
                    <td style={{ border: '1px solid #000', padding: '3.5px', width: '50%' }}><strong>Pediatría:</strong> {formFields.anam_diag_previo_pediatra || 'Desarrollo normal'}</td>
                    <td style={{ border: '1px solid #000', padding: '3.5px', width: '50%' }}><strong>Psicología:</strong> {formFields.anam_diag_previo_psicologia || 'Sin evaluación clínica formal'}</td>
                  </tr>
                  <tr>
                    <td style={{ border: '1px solid #000', padding: '3.5px' }}><strong>Fonoaudiología:</strong> {formFields.anam_diag_previo_fonoaudio || 'Tratamiento superado hace 2 años'}</td>
                    <td style={{ border: '1px solid #000', padding: '3.5px' }}><strong>Neurología:</strong> {formFields.anam_diag_previo_neuro || 'Evaluación médica sugerida por déficit atencional'}</td>
                  </tr>
                  <tr>
                    <td style={{ border: '1px solid #000', padding: '3.5px' }}><strong>Kinesiología / TO:</strong> {formFields.anam_diag_previo_to || 'Sin consultas previas'}</td>
                    <td style={{ border: '1px solid #000', padding: '3.5px' }}><strong>Psiquiatría/Otros:</strong> {formFields.anam_diag_previo_otro || 'Ninguno'}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          )}

          {pageNum === 2 && (
            <div>
              {/* SECTION 5.1: GESTACIÓN, PARTO, PRIMER AÑO */}
              <div style={{ backgroundColor: '#FCE4D6', border: '1px solid #000', padding: '3px 6px', fontWeight: 'bold', fontSize: '7.5px', marginTop: '4px' }}>
                5.1. ANTECEDENTES DE GESTACIÓN Y SÍNTOMAS DEL PRIMER AÑO DE VIDA
              </div>
              <table style={{ width: '100%', borderCollapse: 'collapse', border: '1px solid #000', fontSize: '7px', marginTop: '2px' }}>
                <tbody>
                  <tr>
                    <td style={{ border: '1px solid #000', padding: '4px', lineHeight: '1.3' }}>
                      <strong>Tipo de parto asistido:</strong> &nbsp;&nbsp;&nbsp;&nbsp;
                      [ {formFields.anam_parto_normal !== 'no' ? 'X' : ' '} ] Parto Normal &nbsp;&nbsp;&nbsp;&nbsp;
                      [ {formFields.anam_parto_cesarea === 'si' ? 'X' : ' '} ] Cesárea sugerida &nbsp;&nbsp;&nbsp;&nbsp;
                      [ {formFields.anam_parto_forceps === 'si' ? 'X' : ' '} ] Fórceps/Inducido &nbsp;&nbsp;&nbsp;&nbsp;
                      Señalar motivos o complicaciones: <strong>{formFields.anam_parto_motivo || 'Ninguno.'}</strong>
                    </td>
                  </tr>
                  <tr>
                    <td style={{ border: '1px solid #000', padding: '4px' }}>
                      <div style={{ display: 'flex', gap: '30px' }}>
                        <span>Asistencia Profesional de Salud: &nbsp; [ {formFields.anam_parto_asistencia !== 'no' ? 'X' : ' '} ] Sí &nbsp;&nbsp; [ {formFields.anam_parto_asistencia === 'no' ? 'X' : ' '} ] No</span>
                        <span>Peso al Nacer: <strong>{formFields.anam_parto_peso || '3.250'}</strong> g</span>
                        <span>Talla: <strong>{formFields.anam_parto_talla || '50'}</strong> cm</span>
                      </div>
                    </td>
                  </tr>
                  <tr>
                    <td style={{ border: '1px solid #000', padding: '4px', verticalAlign: 'top' }}>
                      <strong>Síntesis del Embarazo y Proceso de Gestación Familiar:</strong>
                      <div style={{ minHeight: '35px', marginTop: '2px', fontWeight: 'normal', textAlign: 'justify' }}>
                        {formFields.anam_embarazo || 'Embarazo normoevolutivo controlado desde el primer trimestre. Ninguna complicación médica o farmacológica relevante.'}
                      </div>
                    </td>
                  </tr>
                  <tr style={{ backgroundColor: '#FCE4D6', fontWeight: 'bold' }}>
                    <td style={{ border: '1px solid #000', padding: '3px' }}>Señale si durante sus primeros doce meses de vida el niño(a) presentó síntomas de:</td>
                  </tr>
                  <tr>
                    <td style={{ border: '1px solid #000', padding: '0' }}>
                      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '6.5px' }}>
                        <tbody>
                          <tr>
                            <td style={{ borderRight: '1px solid #000', borderBottom: '1px solid #000', padding: '2px', width: '13%' }}>Desnutrición</td>
                            <td style={{ borderRight: '1px solid #000', borderBottom: '1px solid #000', padding: '2px', width: '12%', textAlign: 'center' }}>Sí [ {formFields.anam_presento_desnutricion === 'si' ? 'X' : ' '} ] No [ {formFields.anam_presento_desnutricion !== 'si' ? 'X' : ' '} ]</td>
                            <td style={{ borderRight: '1px solid #000', borderBottom: '1px solid #000', padding: '2px', width: '13%' }}>Traumatismos</td>
                            <td style={{ borderRight: '1px solid #000', borderBottom: '1px solid #000', padding: '2px', width: '12%', textAlign: 'center' }}>Sí [ {formFields.anam_presento_trauma === 'si' ? 'X' : ' '} ] No [ {formFields.anam_presento_trauma !== 'si' ? 'X' : ' '} ]</td>
                            <td style={{ borderRight: '1px solid #000', borderBottom: '1px solid #000', padding: '2px', width: '13%' }}>Encefalitis</td>
                            <td style={{ borderBottom: '1px solid #000', padding: '2px', width: '12%', textAlign: 'center' }}>Sí [ {formFields.anam_presento_encefalitis === 'si' ? 'X' : ' '} ] No [ {formFields.anam_presento_encefalitis !== 'si' ? 'X' : ' '} ]</td>
                          </tr>
                          <tr>
                            <td style={{ borderRight: '1px solid #000', borderBottom: '1px solid #000', padding: '2px' }}>Obesidad Severa</td>
                            <td style={{ borderRight: '1px solid #000', borderBottom: '1px solid #000', padding: '2px', textAlign: 'center' }}>Sí [ {formFields.anam_presento_obesidad === 'si' ? 'X' : ' '} ] No [ {formFields.anam_presento_obesidad !== 'si' ? 'X' : ' '} ]</td>
                            <td style={{ borderRight: '1px solid #000', borderBottom: '1px solid #000', padding: '2px' }}>Fiebre de más de 40°</td>
                            <td style={{ borderRight: '1px solid #000', borderBottom: '1px solid #000', padding: '2px', textAlign: 'center' }}>Sí [ {formFields.anam_presento_fiebre === 'si' ? 'X' : ' '} ] No [ {formFields.anam_presento_fiebre !== 'si' ? 'X' : ' '} ]</td>
                            <td style={{ borderRight: '1px solid #000', borderBottom: '1px solid #000', padding: '2px' }}>Meningitis</td>
                            <td style={{ borderBottom: '1px solid #000', padding: '2px', textAlign: 'center' }}>Sí [ {formFields.anam_presento_meningitis === 'si' ? 'X' : ' '} ] No [ {formFields.anam_presento_meningitis !== 'si' ? 'X' : ' '} ]</td>
                          </tr>
                          <tr>
                            <td style={{ borderRight: '1px solid #000', padding: '2px' }}>Convulsiones</td>
                            <td style={{ borderRight: '1px solid #000', padding: '2px', textAlign: 'center' }}>Sí [ {formFields.anam_presento_convulsiones === 'si' ? 'X' : ' '} ] No [ {formFields.anam_presento_convulsiones !== 'si' ? 'X' : ' '} ]</td>
                            <td style={{ borderRight: '1px solid #000', padding: '2px' }}>Asma u Obstrucción</td>
                            <td style={{ borderRight: '1px solid #000', padding: '2px', textAlign: 'center' }}>Sí [ {formFields.anam_presento_asma === 'si' ? 'X' : ' '} ] No [ {formFields.anam_presento_asma !== 'si' ? 'X' : ' '} ]</td>
                            <td style={{ borderRight: '1px solid #000', padding: '2px' }}>Hospitalizaciones</td>
                            <td style={{ padding: '2px', textAlign: 'center' }}>Sí [ {formFields.anam_presento_hospitalizacion === 'si' ? 'X' : ' '} ] No [ {formFields.anam_presento_hospitalizacion !== 'si' ? 'X' : ' '} ]</td>
                          </tr>
                        </tbody>
                      </table>
                    </td>
                  </tr>
                  <tr>
                    <td style={{ border: '1px solid #000', padding: '4px' }}>
                      <strong>Especifique motivos de hospitalización / vacunas oficiales al día:</strong>
                      <p style={{ margin: '2px 0 0 0', fontWeight: 'normal' }}>{formFields.anam_primeryear_motivo || 'Controles sistemáticos de salud al día en Registro Oficial. Sin internamiento hospitalario secundario.'}</p>
                    </td>
                  </tr>
                </tbody>
              </table>

              {/* SECTION 5.2: DESARROLLO MOTOR Y HALE */}
              <div style={{ backgroundColor: '#FCE4D6', border: '1px solid #000', padding: '3px 6px', fontWeight: 'bold', fontSize: '7.5px', marginTop: '6px' }}>
                5.2. HITOS RELEVANTES DEL DESARROLLO MOTOR Y SENSORIOMOTOR
              </div>
              <table style={{ width: '100%', borderCollapse: 'collapse', border: '1px solid #000', fontSize: '7px', marginTop: '2px' }}>
                <tbody>
                  <tr style={{ fontWeight: 'bold', backgroundColor: '#fafafa' }}>
                    <td style={{ border: '1px solid #000', padding: '3px', width: '33.3%' }}>Hito Posicional: Sostén Cefálico</td>
                    <td style={{ border: '1px solid #000', padding: '3px', width: '33.3%' }}>Hito Posicional: Sedestación Sola</td>
                    <td style={{ border: '1px solid #000', padding: '3px', width: '33.3%' }}>Hito de Marcha: Camina de pie solo/a</td>
                  </tr>
                  <tr>
                    <td style={{ border: '1px solid #000', padding: '3px' }}>Logrado a los: <strong>{formFields.anam_age_fija_cabeza || '3 meses'}</strong> de edad</td>
                    <td style={{ border: '1px solid #000', padding: '3px' }}>Logrado a los: <strong>{formFields.anam_age_sienta || '6 meses'}</strong> de edad</td>
                    <td style={{ border: '1px solid #000', padding: '3px' }}>Logrado a los: <strong>{formFields.anam_age_camina || '14 meses'}</strong> de edad</td>
                  </tr>
                  <tr>
                    <td style={{ border: '1px solid #000', padding: '4px' }} colSpan={3}>
                      <div style={{ display: 'flex', gap: '40px' }}>
                        <span>Control de esfínter vesical diurno: <strong>{formFields.anam_esfinter_vesical_diurno || '2 años'}</strong></span>
                        <span>Control de esfínter vesical nocturno: <strong>{formFields.anam_esfinter_vesical_nocturno || '2 años y medio'}</strong></span>
                      </div>
                    </td>
                  </tr>
                  <tr>
                    <td style={{ border: '1px solid #000', padding: '4px' }} colSpan={3}>
                      <div style={{ display: 'flex', gap: '40px' }}>
                        <span>Control anal diurno: <strong>{formFields.anam_esfinter_anal_diurno || '2 años'}</strong></span>
                        <span>Control anal nocturno: <strong>{formFields.anam_esfinter_anal_nocturno || '2.5 años'}</strong></span>
                      </div>
                    </td>
                  </tr>
                  <tr>
                    <td style={{ border: '1px solid #000', padding: '4px' }} colSpan={3}>
                      <div style={{ display: 'flex', gap: '15px', alignItems: 'center' }}>
                        <strong>Actividad motora general apreciada:</strong>
                        <span>[ {formFields.anam_motor_general === 'normal' || !formFields.anam_motor_general ? 'X' : ' '} ] Adecuada</span>
                        <span>[ {formFields.anam_motor_general === 'activo' ? 'X' : ' '} ] Muy activo</span>
                        <span>[ {formFields.anam_motor_general === 'hiperactivo' ? 'X' : ' '} ] Inquieto/Hiperactivo</span>
                        <span>[ {formFields.anam_motor_general === 'hipoactivo' ? 'X' : ' '} ] Lento/Hipoactivo</span>
                      </div>
                    </td>
                  </tr>
                  <tr>
                    <td style={{ border: '1px solid #000', padding: '4px' }} colSpan={3}>
                      <div style={{ display: 'flex', gap: '30px', alignItems: 'center' }}>
                        <strong>Tono muscular general observado:</strong>
                        <span>[ {formFields.anam_tono_muscular === 'normal' || !formFields.anam_tono_muscular ? 'X' : ' '} ] Normal</span>
                        <span>[ {formFields.anam_tono_muscular === 'hipertonico' ? 'X' : ' '} ] Hipertónico / Rígido</span>
                        <span>[ {formFields.anam_tono_muscular === 'hipotonico' ? 'X' : ' '} ] Hipotónico / Flácido</span>
                      </div>
                    </td>
                  </tr>
                  <tr style={{ backgroundColor: '#FCE4D6', fontWeight: 'bold' }}>
                    <td style={{ border: '1px solid #000', padding: '3.5px' }} colSpan={3}>En Motricidad Fina, el niño o niña logra espontáneamente:</td>
                  </tr>
                  <tr>
                    <td style={{ border: '1px solid #000', padding: '4px' }} colSpan={3}>
                      <div style={{ display: 'flex', gap: '25px', justifyContent: 'space-between' }}>
                        <span>Prensión de objetos: Sí [ {formFields.anam_fina_prension !== 'no' ? 'X' : ' '} ] No [ {formFields.anam_fina_prension === 'no' ? 'X' : ' '} ]</span>
                        <span>Pinza coordinada: Sí [ {formFields.anam_fina_pinza !== 'no' ? 'X' : ' '} ] No [ {formFields.anam_fina_pinza === 'no' ? 'X' : ' '} ]</span>
                        <span>Dibuja trazos: Sí [ {formFields.anam_fina_dibuja !== 'no' ? 'X' : ' '} ] No [ {formFields.anam_fina_dibuja === 'no' ? 'X' : ' '} ]</span>
                        <span>Escribe o copia: Sí [ {formFields.anam_fina_escribe !== 'no' ? 'X' : ' '} ] No [ {formFields.anam_fina_escribe === 'no' ? 'X' : ' '} ]</span>
                      </div>
                    </td>
                  </tr>
                </tbody>
              </table>
              <div style={{ border: '1px solid #000', borderTop: 'none', padding: '5px', minHeight: '35px', textAlign: 'justify' }}>
                <strong>Observaciones de los Hitos Motores:</strong> {formFields.anam_motor_obs || 'Adecuado nivel de coordinación y estabilidad. Equilibrio funcional estático y dinámico.'}
              </div>
            </div>
          )}

          {pageNum === 3 && (
            <div>
              {/* SECTION 5.3: VISIÓN Y AUDICIÓN */}
              <div style={{ backgroundColor: '#FCE4D6', border: '1px solid #000', padding: '3px 6px', fontWeight: 'bold', fontSize: '7.5px', marginTop: '4px' }}>
                5.3. PAUTAS DE ALERTA SENSORIAL: VISIÓN Y AUDICIÓN DE SALUD
              </div>
              <table style={{ width: '100%', borderCollapse: 'collapse', border: '1px solid #000', fontSize: '6.5px', marginTop: '2px' }}>
                <tbody>
                  <tr>
                    <td style={{ border: '1px solid #000', padding: '2px', width: '40%' }}>Se interesa por estímulos visuales (colores, formas, movimientos)</td>
                    <td style={{ border: '1px solid #000', padding: '2px', width: '10%', textAlign: 'center' }}>Sí [ {formFields.anam_vis_interes !== 'no' ? 'X' : ' '} ] No [ {formFields.anam_vis_interes === 'no' ? 'X' : ' '} ]</td>
                    <td style={{ border: '1px solid #000', padding: '2px', width: '40%' }}>Se interesa por estímulos auditivos (ruidos, voces, música)</td>
                    <td style={{ border: '1px solid #000', padding: '2px', width: '10%', textAlign: 'center' }}>Sí [ {formFields.anam_aud_interes !== 'no' ? 'X' : ' '} ] No [ {formFields.anam_aud_interes === 'no' ? 'X' : ' '} ]</td>
                  </tr>
                  <tr>
                    <td style={{ border: '1px solid #000', padding: '2px' }}>Frecuenta tener los ojos irritados o llorosos en clase</td>
                    <td style={{ border: '1px solid #000', padding: '2px', textAlign: 'center' }}>Sí [ {formFields.anam_vis_irritan === 'si' ? 'X' : ' '} ] No [ {formFields.anam_vis_irritan !== 'si' ? 'X' : ' '} ]</td>
                    <td style={{ border: '1px solid #000', padding: '2px' }}>Reacciona de manera acorde ante voces o ruidos familiares</td>
                    <td style={{ border: '1px solid #000', padding: '2px', textAlign: 'center' }}>Sí [ {formFields.anam_aud_reacciona !== 'no' ? 'X' : ' '} ] No [ {formFields.anam_aud_reacciona === 'no' ? 'X' : ' '} ]</td>
                  </tr>
                  <tr>
                    <td style={{ border: '1px solid #000', padding: '2px' }}>Describe dolores reiterados de cabeza en días de estudio</td>
                    <td style={{ border: '1px solid #000', padding: '2px', textAlign: 'center' }}>Sí [ {formFields.anam_vis_dolor_cabeza === 'si' ? 'X' : ' '} ] No [ {formFields.anam_vis_dolor_cabeza !== 'si' ? 'X' : ' '} ]</td>
                    <td style={{ border: '1px solid #000', padding: '2px' }}>Gira de inmediato la cabeza al llamarse por su nombre o ante ruidos</td>
                    <td style={{ border: '1px solid #000', padding: '2px', textAlign: 'center' }}>Sí [ {formFields.anam_aud_gira_cabeza !== 'no' ? 'X' : ' '} ] No [ {formFields.anam_aud_gira_cabeza === 'no' ? 'X' : ' '} ]</td>
                  </tr>
                  <tr>
                    <td style={{ border: '1px solid #000', padding: '2px' }}>Manifiesta tropiezos o evidente descoordinación espacial</td>
                    <td style={{ border: '1px solid #000', padding: '2px', textAlign: 'center' }}>Sí [ {formFields.anam_vis_tropieza === 'si' ? 'X' : ' '} ] No [ {formFields.anam_vis_tropieza !== 'si' ? 'X' : ' '} ]</td>
                    <td style={{ border: '1px solid #000', padding: '2px' }}>Acerca la radio, televisor o grita con frecuencia en el hogar</td>
                    <td style={{ border: '1px solid #000', padding: '2px', textAlign: 'center' }}>Sí [ {formFields.anam_aud_acerca_oido === 'si' ? 'X' : ' '} ] No [ {formFields.anam_aud_acerca_oido !== 'si' ? 'X' : ' '} ]</td>
                  </tr>
                  <tr>
                    <td style={{ border: '1px solid #000', padding: '2px' }}>Cuenta con diagnóstico formal de astigmatismo, miopía u otros</td>
                    <td style={{ border: '1px solid #000', padding: '2px', textAlign: 'center' }}>Sí [ {formFields.anam_vis_diag_medico === 'si' ? 'X' : ' '} ] No [ {formFields.anam_vis_diag_medico !== 'si' ? 'X' : ' '} ]</td>
                    <td style={{ border: '1px solid #000', padding: '2px' }}>Presenta diagnóstico de otitis crónica, hipoacusia o similar</td>
                    <td style={{ border: '1px solid #000', padding: '2px', textAlign: 'center' }}>Sí [ {formFields.anam_aud_diag_medico === 'si' ? 'X' : ' '} ] No [ {formFields.anam_aud_diag_medico !== 'si' ? 'X' : ' '} ]</td>
                  </tr>
                </tbody>
              </table>
              <div style={{ border: '1px solid #000', borderTop: 'none', padding: '5px', minHeight: '30px', textAlign: 'justify' }}>
                <strong>Observaciones Sensoriales:</strong> {formFields.anam_vis_aud_obs || 'Sin signos de alerta visual ni auditiva persistentes. En aula se ubica cerca del pizarrón de manera precautoria.'}
              </div>

              {/* SECTION 5.4: DESARROLLO DEL LENGUAJE */}
              <div style={{ backgroundColor: '#FCE4D6', border: '1px solid #000', padding: '3px 6px', fontWeight: 'bold', fontSize: '7.5px', marginTop: '6px' }}>
                5.4. DESARROLLO INTEGRAL DEL LENGUAJE COMUNICATIVO
              </div>
              <table style={{ width: '100%', borderCollapse: 'collapse', border: '1px solid #000', fontSize: '7px', marginTop: '2px' }}>
                <tbody>
                  <tr>
                    <td style={{ border: '1px solid #000', padding: '4px' }} colSpan={4}>
                      <strong>Modo de comunicación preferencial del estudiante:</strong> &nbsp;&nbsp;&nbsp;&nbsp;
                      [ {formFields.anam_leng_comunicacion === 'oral' || !formFields.anam_leng_comunicacion ? 'X' : ' '} ] Oral &nbsp;&nbsp;&nbsp;&nbsp;
                      [ {formFields.anam_leng_comunicacion === 'gestual' ? 'X' : ' '} ] Gestual/Señas &nbsp;&nbsp;&nbsp;&nbsp;
                      [ {formFields.anam_leng_comunicacion === 'mixto' ? 'X' : ' '} ] Mixto &nbsp;&nbsp;&nbsp;&nbsp;
                      Otro (especificar): <strong>{formFields.anam_leng_com_otro || ' '}</strong>
                    </td>
                  </tr>
                  <tr style={{ backgroundColor: '#fafafa', fontWeight: 'bold' }}>
                    <td style={{ border: '1px solid #000', padding: '3px' }} colSpan={4}>Hitos Expresivos:</td>
                  </tr>
                  <tr>
                    <td style={{ border: '1px solid #000', padding: '2px', width: '40%' }}>Balbucea o emite sonidos espontáneos de vocalización</td>
                    <td style={{ border: '1px solid #000', padding: '2px', width: '10%', textAlign: 'center' }}>Sí [ {formFields.anam_exp_balbucea !== 'no' ? 'X' : ' '} ] No [ {formFields.anam_exp_balbucea === 'no' ? 'X' : ' '} ]</td>
                    <td style={{ border: '1px solid #000', padding: '2px', width: '40%' }}>Emite oraciones y produce frases claras</td>
                    <td style={{ border: '1px solid #000', padding: '2px', width: '10%', textAlign: 'center' }}>Sí [ {formFields.anam_exp_frases !== 'no' ? 'X' : ' '} ] No [ {formFields.anam_exp_frases === 'no' ? 'X' : ' '} ]</td>
                  </tr>
                  <tr>
                    <td style={{ border: '1px solid #000', padding: '2px' }}>Logra emitir palabras completas en sus juegos</td>
                    <td style={{ border: '1px solid #000', padding: '2px', textAlign: 'center' }}>Sí [ {formFields.anam_exp_palabras !== 'no' ? 'X' : ' '} ] No [ {formFields.anam_exp_palabras === 'no' ? 'X' : ' '} ]</td>
                    <td style={{ border: '1px solid #000', padding: '2px' }}>La articulación fonológica y respiración son de fácil comprensión</td>
                    <td style={{ border: '1px solid #000', padding: '2px', textAlign: 'center' }}>Sí [ {formFields.anam_exp_clara !== 'no' ? 'X' : ' '} ] No [ {formFields.anam_exp_clara === 'no' ? 'X' : ' '} ]</td>
                  </tr>
                  <tr style={{ backgroundColor: '#fafafa', fontWeight: 'bold' }}>
                    <td style={{ border: '1px solid #000', padding: '3px' }} colSpan={4}>Hitos Comprensivos:</td>
                  </tr>
                  <tr>
                    <td style={{ border: '1px solid #000', padding: '2px' }}>Identifica objetos habituales de su entorno inmediato</td>
                    <td style={{ border: '1px solid #000', padding: '2px', textAlign: 'center' }}>Sí [ {formFields.anam_comp_objetos !== 'no' ? 'X' : ' '} ] No [ {formFields.anam_comp_objetos === 'no' ? 'X' : ' '} ]</td>
                    <td style={{ border: '1px solid #000', padding: '2px' }}>Logra seguir y ejecutar instrucciones instruidas de forma directa</td>
                    <td style={{ border: '1px solid #000', padding: '2px', textAlign: 'center' }}>Sí [ {formFields.anam_comp_inst_simples !== 'no' ? 'X' : ' '} ] No [ {formFields.anam_comp_inst_simples === 'no' ? 'X' : ' '} ]</td>
                  </tr>
                  <tr>
                    <td style={{ border: '1px solid #000', padding: '2px' }}>Comprende conceptos abstractos de su nivel de edad</td>
                    <td style={{ border: '1px solid #000', padding: '2px', textAlign: 'center' }}>Sí [ {formFields.anam_comp_abstracto !== 'no' ? 'X' : ' '} ] No [ {formFields.anam_comp_abstracto === 'no' ? 'X' : ' '} ]</td>
                    <td style={{ border: '1px solid #000', padding: '2px' }}>Sigue instrucciones cuando éstas se imparten de modo grupal</td>
                    <td style={{ border: '1px solid #000', padding: '2px', textAlign: 'center' }}>Sí [ {formFields.anam_comp_inst_grupales !== 'no' ? 'X' : ' '} ] No [ {formFields.anam_comp_inst_grupales === 'no' ? 'X' : ' '} ]</td>
                  </tr>
                </tbody>
              </table>
              <div style={{ border: '1px solid #000', borderTop: 'none', padding: '5px', minHeight: '30px' }}>
                <strong>Observaciones de Comunicación:</strong> {formFields.anam_leng_obs || 'Adecuada compresión oracional y léxica en aula. Leve dificultad fonológica en sonido /rr/ que se encuentra bajo seguimiento.'}
              </div>
            </div>
          )}

          {pageNum === 4 && (
            <div>
              {/* SECTION 5.5: DESARROLLO SOCIAL / COMPORTAMIENTO */}
              <div style={{ backgroundColor: '#FCE4D6', border: '1px solid #000', padding: '3px 6px', fontWeight: 'bold', fontSize: '7.5px', marginTop: '4px' }}>
                5.5. DESARROLLO EMOCIONAL, ADAPTATIVO Y SOCIALIZACIÓN EN HOGAR
              </div>
              <table style={{ width: '100%', borderCollapse: 'collapse', border: '1px solid #000', fontSize: '6.5px', marginTop: '2px' }}>
                <tbody>
                  <tr>
                    <td style={{ border: '1px solid #000', padding: '2px', width: '40%' }}>Se relaciona espontáneamente con personas del núcleo familiar</td>
                    <td style={{ border: '1px solid #000', padding: '2px', width: '10%', textAlign: 'center' }}>Sí [ {formFields.anam_soc_relaciona !== 'no' ? 'X' : ' '} ] No [ {formFields.anam_soc_relaciona === 'no' ? 'X' : ' '} ]</td>
                    <td style={{ border: '1px solid #000', padding: '2px', width: '40%' }}>Se relaciona en forma colaborativa y asertiva con pares</td>
                    <td style={{ border: '1px solid #000', padding: '2px', width: '10%', textAlign: 'center' }}>Sí [ {formFields.anam_soc_colaborativo !== 'no' ? 'X' : ' '} ] No [ {formFields.anam_soc_colaborativo === 'no' ? 'X' : ' '} ]</td>
                  </tr>
                  <tr>
                    <td style={{ border: '1px solid #000', padding: '2px' }}>Opta preferentemente por el juego solitario o aislado</td>
                    <td style={{ border: '1px solid #000', padding: '2px', textAlign: 'center' }}>Sí [ {formFields.anam_soc_individual === 'si' ? 'X' : ' '} ] No [ {formFields.anam_soc_individual !== 'si' ? 'X' : ' '} ]</td>
                    <td style={{ border: '1px solid #000', padding: '2px' }}>Respeta normas explícitas de convivencia del hogar</td>
                    <td style={{ border: '1px solid #000', padding: '2px', textAlign: 'center' }}>Sí [ {formFields.anam_soc_normas_soc !== 'no' ? 'X' : ' '} ] No [ {formFields.anam_soc_normas_soc === 'no' ? 'X' : ' '} ]</td>
                  </tr>
                  <tr>
                    <td style={{ border: '1px solid #000', padding: '2px' }}>Exhibe lenguaje repetitivo o ecolálico involuntario</td>
                    <td style={{ border: '1px solid #000', padding: '2px', textAlign: 'center' }}>Sí [ {formFields.anam_soc_ecolalico === 'si' ? 'X' : ' '} ] No [ {formFields.anam_soc_ecolalico !== 'si' ? 'X' : ' '} ]</td>
                    <td style={{ border: '1px solid #000', padding: '2px' }}>Muestra estereotipias mímicas o motoras ante frustración</td>
                    <td style={{ border: '1px solid #000', padding: '2px', textAlign: 'center' }}>Sí [ {formFields.anam_soc_estereotipos === 'si' ? 'X' : ' '} ] No [ {formFields.anam_soc_estereotipos !== 'si' ? 'X' : ' '} ]</td>
                  </tr>
                  <tr>
                    <td style={{ border: '1px solid #000', padding: '2px' }}>Presenta evidentes pataletas o desregulaciones ante límites</td>
                    <td style={{ border: '1px solid #000', padding: '2px', textAlign: 'center' }}>Sí [ {formFields.anam_soc_pataletas === 'si' ? 'X' : ' '} ] No [ {formFields.anam_soc_pataletas !== 'si' ? 'X' : ' '} ]</td>
                    <td style={{ border: '1px solid #000', padding: '2px' }}>Muestra dificultad para flexibilizar ante cambios imprevistos</td>
                    <td style={{ border: '1px solid #000', padding: '2px', textAlign: 'center' }}>Sí [ {formFields.anam_soc_adaptacion === 'si' ? 'X' : ' '} ] No [ {formFields.anam_soc_adaptacion !== 'si' ? 'X' : ' '} ]</td>
                  </tr>
                </tbody>
              </table>
              <div style={{ border: '1px solid #000', borderTop: 'none', padding: '5px', minHeight: '30px' }}>
                <strong>Observaciones Adaptativas:</strong> {formFields.anam_soc_obs || 'Su relación es muy afable, le agrada cooperar con el adulto y es altamente sociable con sus pares.'}
              </div>

              {/* SECTION 5.6: HIGIENES Y ALIMENTACIÓN */}
              <div style={{ backgroundColor: '#FCE4D6', border: '1px solid #000', padding: '3px 6px', fontWeight: 'bold', fontSize: '7.5px', marginTop: '6px' }}>
                5.6. ESTADO DE SALUD GENERAL, SUEÑO Y ALIMENTACIÓN
              </div>
              <table style={{ width: '100%', borderCollapse: 'collapse', border: '1px solid #000', fontSize: '7px', marginTop: '2px' }}>
                <tbody>
                  <tr>
                    <td style={{ border: '1px solid #000', padding: '4px' }} colSpan={2}>
                      <strong>Alimentación habitual:</strong> &nbsp;&nbsp;&nbsp;&nbsp;
                      [ {formFields.anam_alim_tipo === 'malo' ? 'X' : ' '} ] Poca selectividad / Inapetencia &nbsp;&nbsp;&nbsp;&nbsp;
                      [ {formFields.anam_alim_tipo === 'bueno' || !formFields.anam_alim_tipo ? 'X' : ' '} ] Ingesta Normalizada &nbsp;&nbsp;&nbsp;&nbsp;
                      [ {formFields.anam_alim_tipo === 'excesivo' ? 'X' : ' '} ] Ansiedad alimenticia
                    </td>
                  </tr>
                  <tr>
                    <td style={{ border: '1px solid #000', padding: '4px' }} colSpan={2}>
                      <div style={{ display: 'flex', gap: '30px' }}>
                        <span><strong>Higiene del Sueño:</strong></span>
                        <span>[ {formFields.anam_sueno_calidad !== 'tranquilo' && formFields.anam_sueno_calidad !== 'inquieto' ? 'X' : ' '} ] Normal</span>
                        <span>[ {formFields.anam_sueno_calidad === 'tranquilo' ? 'X' : ' '} ] Muy Tranquilo</span>
                        <span>[ {formFields.anam_sueno_calidad === 'inquieto' ? 'X' : ' '} ] Despertares / Inquieto</span>
                        <span>Horas Promedio: <strong>{formFields.anam_sueno_horas || '9 horas'}</strong> diarias</span>
                      </div>
                    </td>
                  </tr>
                  <tr>
                    <td style={{ border: '1px solid #000', padding: '4px' }} colSpan={2}>
                      <div style={{ display: 'flex', gap: '20px' }}>
                        <span>[ {formFields.anam_sueno_insomnio === 'si' ? 'X' : ' '} ] Insomnio</span>
                        <span>[ {formFields.anam_sueno_pesadillas === 'si' ? 'X' : ' '} ] Pesadillas recurrentes</span>
                        <span>[ {formFields.anam_sueno_sonambulismo === 'si' ? 'X' : ' '} ] Sonambulismo</span>
                        <span>Duerme Solo: Sí [ {formFields.anam_sueno_acompanado !== 'si' ? 'X' : ' '} ] No [ {formFields.anam_sueno_acompanado === 'si' ? 'X' : ' '} ]</span>
                      </div>
                    </td>
                  </tr>
                  <tr style={{ backgroundColor: '#fafafa', fontWeight: 'bold' }}>
                    <td style={{ border: '1px solid #000', padding: '3.5px' }} colSpan={2}>Humor y Comportamiento Habitual apreciado por informantes:</td>
                  </tr>
                  <tr>
                    <td style={{ border: '1px solid #000', padding: '4px' }} colSpan={2}>
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '4px' }}>
                        <span>[ {formFields.anam_humor_alegre !== 'no' ? 'X' : ' '} ] Alegre / Sociable</span>
                        <span>[ {formFields.anam_humor_triste === 'si' ? 'X' : ' '} ] Triste u Apático</span>
                        <span>[ {formFields.anam_humor_violent === 'si' ? 'X' : ' '} ] Irritable / Agresivo</span>
                        <span>[ {formFields.anam_humor_timido === 'si' ? 'X' : ' '} ] Tímido / Sumiso</span>
                      </div>
                    </td>
                  </tr>
                </tbody>
              </table>
              <div style={{ border: '1px solid #000', borderTop: 'none', padding: '5px', minHeight: '30px' }}>
                <strong>Observaciones de Salud y Comportamiento:</strong> {formFields.anam_salud_obs || 'Frecuenta despertar de buen humor. Sin trastornos conductuales severos observados.'}
              </div>
            </div>
          )}

          {pageNum === 5 && (
            <div>
              {/* SECTION 6: CONTEXTO FAMILIAR */}
              <div style={{ backgroundColor: '#FCE4D6', border: '1px solid #000', padding: '3px 6px', fontWeight: 'bold', fontSize: '7.5px', marginTop: '4px' }}>
                6. ANTECEDENTES SOCIOFAMILIARES: COMPOSICIÓN DEL HOGAR
              </div>
              <p style={{ fontSize: '6.5px', color: '#555', margin: '2px 0' }}>Miembros de la familia que residen juntamente con el estudiante y son responsables del cuidado primario:</p>
              <table style={{ width: '100%', borderCollapse: 'collapse', border: '1px solid #000', fontSize: '6.5px', marginTop: '2px' }}>
                <thead>
                  <tr style={{ backgroundColor: '#F2F2F2', fontWeight: 'bold', textAlign: 'left' }}>
                    <th style={{ border: '1px solid #000', padding: '2.5px', width: '35%' }}>Nombre de Integrante</th>
                    <th style={{ border: '1px solid #000', padding: '2.5px', width: '15%' }}>Parentesco</th>
                    <th style={{ border: '1px solid #000', padding: '2.5px', width: '8%' }}>Edad</th>
                    <th style={{ border: '1px solid #000', padding: '2.5px', width: '22%' }}>Escolaridad Alcanzada</th>
                    <th style={{ border: '1px solid #000', padding: '2.5px', width: '20%' }}>Ocupación Habitual</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td style={{ border: '1px solid #000', padding: '2.5px' }}>{formFields.anam_fam1_name || 'Rosa Troncoso Millas'}</td>
                    <td style={{ border: '1px solid #000', padding: '2.5px' }}>{formFields.anam_fam1_rel || 'Madre'}</td>
                    <td style={{ border: '1px solid #000', padding: '2.5px' }}>{formFields.anam_fam1_age || '42'}</td>
                    <td style={{ border: '1px solid #000', padding: '2.5px' }}>{formFields.anam_fam1_esc || 'Educación Media Completa'}</td>
                    <td style={{ border: '1px solid #000', padding: '2.5px' }}>{formFields.anam_fam1_ocu || 'Trabajadora Independiente'}</td>
                  </tr>
                  <tr>
                    <td style={{ border: '1px solid #000', padding: '2.5px' }}>{formFields.anam_fam2_name || 'Pedro Gómez Martínez'}</td>
                    <td style={{ border: '1px solid #000', padding: '2.5px' }}>{formFields.anam_fam2_rel || 'Padre'}</td>
                    <td style={{ border: '1px solid #000', padding: '2.5px' }}>{formFields.anam_fam2_age || '45'}</td>
                    <td style={{ border: '1px solid #000', padding: '2.5px' }}>{formFields.anam_fam2_esc || 'Técnico Completa'}</td>
                    <td style={{ border: '1px solid #000', padding: '2.5px' }}>{formFields.anam_fam2_ocu || 'Electricista'}</td>
                  </tr>
                  <tr>
                    <td style={{ border: '1px solid #000', padding: '2.5px' }}>{formFields.anam_fam3_name || 'Camila Gómez Troncoso'}</td>
                    <td style={{ border: '1px solid #000', padding: '2.5px' }}>{formFields.anam_fam3_rel || 'Hermana'}</td>
                    <td style={{ border: '1px solid #000', padding: '2.5px' }}>{formFields.anam_fam3_age || '16'}</td>
                    <td style={{ border: '1px solid #000', padding: '2.5px' }}>{formFields.anam_fam3_esc || 'Escuela Media en Curso'}</td>
                    <td style={{ border: '1px solid #000', padding: '2.5px' }}>{formFields.anam_fam3_ocu || 'Estudiante'}</td>
                  </tr>
                  {Array.from({ length: 4 }).map((_, inX) => (
                    <tr key={inX}>
                      <td style={{ border: '1px solid #000', padding: '2.5px' }}>&nbsp;</td>
                      <td style={{ border: '1px solid #000', padding: '2.5px' }}>&nbsp;</td>
                      <td style={{ border: '1px solid #000', padding: '2.5px' }}>&nbsp;</td>
                      <td style={{ border: '1px solid #000', padding: '2.5px' }}>&nbsp;</td>
                      <td style={{ border: '1px solid #000', padding: '2.5px' }}>&nbsp;</td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {/* SECTION 7: HISTORIAL ESCOLAR */}
              <div style={{ backgroundColor: '#FCE4D6', border: '1px solid #000', padding: '3px 6px', fontWeight: 'bold', fontSize: '7.5px', marginTop: '6px' }}>
                7. ANTECEDENTES Y TRAYECTORIA ESCOLAR DEL ALUMNO
              </div>
              <table style={{ width: '100%', borderCollapse: 'collapse', border: '1px solid #000', fontSize: '7px', marginTop: '2px' }}>
                <tbody>
                  <tr>
                    <td style={{ border: '1px solid #000', padding: '3.5px', width: '33.3%' }}>Edad de Ingreso al Sistema: <strong>{formFields.anam_tray_ingreso_edad || '4 años'}</strong></td>
                    <td style={{ border: '1px solid #000', padding: '3.5px', width: '33.3%' }}>¿Jardín Infantil?: Sí [ {formFields.anam_tray_jardin !== 'no' ? 'X' : ' '} ] No [ {formFields.anam_tray_jardin === 'no' ? 'X' : ' '} ]</td>
                    <td style={{ border: '1px solid #000', padding: '3.5px', width: '33.3%' }}>Colegios Anteriores (n°): <strong>{formFields.anam_tray_num_colegios || '1'}</strong></td>
                  </tr>
                  <tr>
                    <td style={{ border: '1px solid #000', padding: '3.5px' }} colSpan={3}>
                      Movilidad y motivo de cambios escolares: <strong>{formFields.anam_tray_motivo_cambios || 'No registra movilidad escolar, permanencia en establecimiento.'}</strong>
                    </td>
                  </tr>
                  <tr>
                    <td style={{ border: '1px solid #000', padding: '3.5px' }} colSpan={3}>
                      ¿Registra reprobaciones de curso?: Sí [ {formFields.anam_tray_repitencia === 'si' ? 'X' : ' '} ] &nbsp;&nbsp; No [ {formFields.anam_tray_repitencia !== 'si' ? 'X' : ' '} ] &nbsp;&nbsp;&nbsp;&nbsp;
                      Cursos reiterados: <strong>{formFields.anam_tray_repitencia_cursos || 'Ninguno'}</strong>
                    </td>
                  </tr>
                </tbody>
              </table>

              {/* COGNITIVE COMMENTS */}
              <div style={{ backgroundColor: '#FCE4D6', border: '1px solid #000', padding: '3px 6px', fontWeight: 'bold', fontSize: '7.5px', marginTop: '6px' }}>
                8. EXPECTATIVAS DE LA FAMILIA RESPECTO AL PROCESO PIE DE APOYOS
              </div>
              <table style={{ width: '100%', borderCollapse: 'collapse', border: '1px solid #000', fontSize: '7px', marginTop: '2px' }}>
                <tbody>
                  <tr>
                    <td style={{ border: '1px solid #000', padding: '4px' }}>
                      ¿Quiénes apoyan cotidianamente al estudiante en el cumplimiento escolar? <br />
                      <div style={{ display: 'flex', gap: '20px', marginTop: '2px' }}>
                        <span>[ {formFields.anam_apoyo_madre !== 'no' ? 'X' : ' '} ] Madre</span>
                        <span>[ {formFields.anam_apoyo_padre !== 'no' ? 'X' : ' '} ] Padre</span>
                        <span>[ {formFields.anam_apoyo_hermanos === 'si' ? 'X' : ' '} ] Hermanos</span>
                        <span>[ {formFields.anam_apoyo_familiares === 'si' ? 'X' : ' '} ] Tutores directos</span>
                      </div>
                    </td>
                  </tr>
                  <tr>
                    <td style={{ border: '1px solid #000', padding: '4px' }}>
                      Expectativa familiar del futuro académico: &nbsp;&nbsp;&nbsp;&nbsp;
                      [ {formFields.anam_expectativas === 'alta' || !formFields.anam_expectativas ? 'X' : ' '} ] Alta (Inserción global) &nbsp;&nbsp;
                      [ {formFields.anam_expectativas === 'mediana' ? 'X' : ' '} ] Mediana &nbsp;&nbsp;
                      [ {formFields.anam_expectativas === 'limitada' ? 'X' : ' '} ] Baja
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          )}

          {pageNum === 6 && (
            <div>
              {/* SECTION 9: ADDITIONAL RECORD & SIGNATURES */}
              <div style={{ border: '1px solid #1e3a8a', padding: '25px', backgroundColor: '#f0f5ff', borderLeftWidth: '5px', borderRadius: '4px', marginTop: '10px' }}>
                <h4 style={{ margin: '0 0 8px 0', fontSize: '11px', fontWeight: 'bold', color: '#1e3a8a' }}>COMENTARIOS FINALES, COMPROMISOS Y REGISTRO COMPLEMENTARIO</h4>
                <p style={{ margin: '0 0 10px 0', fontSize: '7.5px', lineHeight: '1.4', textAlign: 'justify' }}>
                  {formFields.anam_comments || formFields.anam_comments_complementarios || 'El apoderado y el equipo técnico PIE asumen la co-responsabilidad del proceso. Se asume el compromiso de asistir a revaluaciones médicas anuales y se intencionará un control de interconsulta neurológica con entrega de informe correspondiente durante el segundo semestre escolar.'}
                </p>
                <p style={{ margin: 0, fontSize: '7px', fontWeight: 'bold', color: '#002855', fontStyle: 'italic' }}>
                  Importante: La información recopilada será almacenada en la ficha confidencial del estudiante con acceso único para especialistas autorizados (Decreto 170 / Secreduc).
                </p>
              </div>

              {renderSignatures && (
                <div style={{ marginTop: '90px' }}>
                  {renderSignatures()}
                </div>
              )}
            </div>
          )}

          <div style={{ marginTop: pageNum === 1 || pageNum === 5 ? '35px' : pageNum === 6 ? '120px' : '45px' }}>
            {renderAnamnesisFooter(pageNum)}
          </div>
        </div>
      );
    }

    case 'psicopedagogico_deteccion':
      return (
        <div style={{ marginTop: '8px' }}>
          <div className="eval-section-title" style={{ fontSize: '7.5px', padding: '3px 6px', backgroundColor: '#FFF2CC', border: '1px solid #000', fontWeight: 'bold' }}>
            {pageNum <= 4 && `II. REGISTRO TRAYECTORIA ESCOLAR - HOJA ${pageNum} DE 14`}
            {pageNum > 4 && pageNum <= 7 && `III. PAUTA DE DETECCIÓN: OBSERVACIONES COMUNICATIVAS - HOJA ${pageNum} DE 14`}
            {pageNum > 7 && pageNum <= 10 && `IV. PAUTA DE DETECCIÓN: ADAPTACIÓN ESCOLAR BIOLÓGICA - HOJA ${pageNum} DE 14`}
            {pageNum > 10 && `V. PROPUESTAS DE ADECUACIÓN CURRICULAR DUA MÓDULO - HOJA ${pageNum} DE 14`}
          </div>
          <div className="mineduc-text-justify" style={{ fontSize: '7.5px', padding: '6px', border: '1px solid #000', backgroundColor: '#fafafa', marginTop: '6px', minHeight: '80px', lineHeight: '1.4' }}>
            {pageNum <= 4 && (
              <>
                <strong>TRAYECTORIA DE ESCOLARIDAD GENERAL:</strong>
                <p style={{ marginTop: '4px' }}>{formFields.deteccion_escolaridad || 'Escolaridad regular sistemático, sin repeticiones de nivel en educación parvularia previa.'}</p>
              </>
            )}
            {pageNum > 4 && pageNum <= 7 && (
              <>
                <strong>PAUTA DE OBSERVACIÓN: HABILIDADES DE COMUNICACIÓN SOCIAL:</strong>
                <p style={{ marginTop: '4px' }}>{formFields.deteccion_pauta_comunicacion || 'Adecuada interlocución verbal de ideas, pero interrumpe turnos orales reiteradamente.'}</p>
              </>
            )}
            {pageNum > 7 && pageNum <= 10 && (
              <>
                <strong>PAUTA DE OBSERVACIÓN: ADAPTACIÓN SOCIOAFECTIVA ESCOLAR:</strong>
                <p style={{ marginTop: '4px' }}>{formFields.deteccion_pauta_social || 'Muestra alta motivación por actividades lúdicas grupales, requiere andamiajes de autocontrol de enojo.'}</p>
              </>
            )}
            {pageNum > 10 && (
              <>
                <strong>ESTRATEGIAS DUA COMUNES APLICADAS EN AULA REGULAR:</strong>
                <p style={{ marginTop: '4px' }}>{formFields.deteccion_estrategias_comunes || 'Planificar instrucciones secuenciales graduadas en dificultad, calendarización diaria visual.'}</p>
              </>
            )}
          </div>

          {pageNum > 4 && pageNum <= 10 && (
            <div style={{ marginTop: '10px', padding: '4px', border: '1px solid #000', backgroundColor: '#fafafa', fontSize: '7px' }}>
              <span style={{ fontWeight: 'bold' }}>INDICADORES DE ALERTA ASOCIADOS (PRESENCIA CLÍNICA/SALA):</span>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', marginTop: '4px' }}>
                {pageNum === 5 && (
                  <>
                    <div style={{ display: 'flex', alignItems: 'center' }}>
                      <span style={{ border: '1px solid #000', width: '8px', height: '8px', display: 'inline-block', textAlign: 'center', lineHeight: '7px', marginRight: '4px', fontWeight: 'bold' }}>
                        {formFields.deteccion_p1 === 'si' ? 'X' : ' '}
                      </span>
                      [P1] Muestra dificultad evidente para centrar la atención sostenida en explicaciones teóricas largas de aula.
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center' }}>
                      <span style={{ border: '1px solid #000', width: '8px', height: '8px', display: 'inline-block', textAlign: 'center', lineHeight: '7px', marginRight: '4px', fontWeight: 'bold' }}>
                        {formFields.deteccion_p2 === 'si' ? 'X' : ' '}
                      </span>
                      [P2] Suele perder de vista materiales esenciales de trabajo para el desarrollo normal de la tarea diaria.
                    </div>
                  </>
                )}
                {pageNum === 6 && (
                  <>
                    <div style={{ display: 'flex', alignItems: 'center' }}>
                      <span style={{ border: '1px solid #000', width: '8px', height: '8px', display: 'inline-block', textAlign: 'center', lineHeight: '7px', marginRight: '4px', fontWeight: 'bold' }}>
                        {formFields.deteccion_p3 === 'si' ? 'X' : ' '}
                      </span>
                      [P3] Interrumpe constantemente turnos de habla y manifiesta una notoria inquietud motora en su pupitre.
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center' }}>
                      <span style={{ border: '1px solid #000', width: '8px', height: '8px', display: 'inline-block', textAlign: 'center', lineHeight: '7px', marginRight: '4px', fontWeight: 'bold' }}>
                        {formFields.deteccion_p4 === 'si' ? 'X' : ' '}
                      </span>
                      [P4] Se confunde con facilidad ante secuencias de instrucciones de aula complejas con más de tres fases.
                    </div>
                  </>
                )}
                {pageNum === 7 && (
                  <>
                    <div style={{ display: 'flex', alignItems: 'center' }}>
                      <span style={{ border: '1px solid #000', width: '8px', height: '8px', display: 'inline-block', textAlign: 'center', lineHeight: '7px', marginRight: '4px', fontWeight: 'bold' }}>
                        {formFields.deteccion_p5 === 'si' ? 'X' : ' '}
                      </span>
                      [P5] Manifiesta dificultad evidente para articular fonemas de forma natural en discursos hablados extensos.
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center' }}>
                      <span style={{ border: '1px solid #000', width: '8px', height: '8px', display: 'inline-block', textAlign: 'center', lineHeight: '7px', marginRight: '4px', fontWeight: 'bold' }}>
                        {formFields.deteccion_p6 === 'si' ? 'X' : ' '}
                      </span>
                      [P6] Presenta inhibición tímida extrema o rechazo al intentar iniciar debates interactivos de aula común.
                    </div>
                  </>
                )}
                {pageNum === 8 && (
                  <>
                    <div style={{ display: 'flex', alignItems: 'center' }}>
                      <span style={{ border: '1px solid #000', width: '8px', height: '8px', display: 'inline-block', textAlign: 'center', lineHeight: '7px', marginRight: '4px', fontWeight: 'bold' }}>
                        {formFields.deteccion_p7 === 'si' ? 'X' : ' '}
                      </span>
                      [P7] Utiliza un marco de vocabulario restringido con respecto a la exigencia oficial de su nivel escolar.
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center' }}>
                      <span style={{ border: '1px solid #000', width: '8px', height: '8px', display: 'inline-block', textAlign: 'center', lineHeight: '7px', marginRight: '4px', fontWeight: 'bold' }}>
                        {formFields.deteccion_p8 === 'si' ? 'X' : ' '}
                      </span>
                      [P8] Tiende a aislarse de forma reiterada de sus pares escolares durante los recreos y dinámicas grupales.
                    </div>
                  </>
                )}
                {pageNum === 9 && (
                  <>
                    <div style={{ display: 'flex', alignItems: 'center' }}>
                      <span style={{ border: '1px solid #000', width: '8px', height: '8px', display: 'inline-block', textAlign: 'center', lineHeight: '7px', marginRight: '4px', fontWeight: 'bold' }}>
                        {formFields.deteccion_p9 === 'si' ? 'X' : ' '}
                      </span>
                      [P9] Evidencia conductas desadaptativas intensas o baja tolerancia a la frustración ante el fracaso académico.
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center' }}>
                      <span style={{ border: '1px solid #000', width: '8px', height: '8px', display: 'inline-block', textAlign: 'center', lineHeight: '7px', marginRight: '4px', fontWeight: 'bold' }}>
                        {formFields.deteccion_p10 === 'si' ? 'X' : ' '}
                      </span>
                      [P10] Requiere andamiajes permanentes y guiados para lograr la correcta retención estructural de contenidos cortos.
                    </div>
                  </>
                )}
                {pageNum === 10 && (
                  <>
                    <div style={{ display: 'flex', alignItems: 'center' }}>
                      <span style={{ border: '1px solid #000', width: '8px', height: '8px', display: 'inline-block', textAlign: 'center', lineHeight: '7px', marginRight: '4px', fontWeight: 'bold' }}>
                        {formFields.deteccion_p11 === 'si' ? 'X' : ' '}
                      </span>
                      [P11] Reacciona con irritabilidad o sobrecarga sensorial detectable ante timbres u otros ruidos intensos del aula.
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center' }}>
                      <span style={{ border: '1px solid #000', width: '8px', height: '8px', display: 'inline-block', textAlign: 'center', lineHeight: '7px', marginRight: '4px', fontWeight: 'bold' }}>
                        {formFields.deteccion_p12 === 'si' ? 'X' : ' '}
                      </span>
                      [P12] Posee un trazado grafoescritor inestable, manifestando dificultades de legibilidad y estructuración escrita.
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center' }}>
                      <span style={{ border: '1px solid #000', width: '8px', height: '8px', display: 'inline-block', textAlign: 'center', lineHeight: '7px', marginRight: '4px', fontWeight: 'bold' }}>
                        {formFields.deteccion_p13 === 'si' ? 'X' : ' '}
                      </span>
                      [P13] Muestra dificultades significativas en el cálculo mental elemental y las destrezas lógicas secuenciales.
                    </div>
                  </>
                )}
              </div>
            </div>
          )}

          {pageNum > 10 && (
            <div style={{ marginTop: '10px', padding: '4px', border: '1px solid #000', backgroundColor: '#fafafa', fontSize: '7px' }}>
              <span style={{ fontWeight: 'bold' }}>ORIENTACIÓN DE ESTRATEGIAS DUA IMPLEMENTADAS:</span>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '4px', marginTop: '4px' }}>
                <div style={{ display: 'flex', alignItems: 'center' }}>
                  <span style={{ border: '1px solid #000', width: '8px', height: '8px', display: 'inline-block', textAlign: 'center', lineHeight: '7px', marginRight: '4px', fontWeight: 'bold' }}>
                    {formFields.deteccion_dua_paso === 'si' ? 'X' : ' '}
                  </span>
                  Instrucciones paso a paso altamente estructuradas
                </div>
                <div style={{ display: 'flex', alignItems: 'center' }}>
                  <span style={{ border: '1px solid #000', width: '8px', height: '8px', display: 'inline-block', textAlign: 'center', lineHeight: '7px', marginRight: '4px', fontWeight: 'bold' }}>
                    {formFields.deteccion_dua_visual === 'si' ? 'X' : ' '}
                  </span>
                  Refuerzo sensorial mediante pictogramas o claves visuales
                </div>
                <div style={{ display: 'flex', alignItems: 'center' }}>
                  <span style={{ border: '1px solid #000', width: '8px', height: '8px', display: 'inline-block', textAlign: 'center', lineHeight: '7px', marginRight: '4px', fontWeight: 'bold' }}>
                    {formFields.deteccion_dua_oral === 'si' ? 'X' : ' '}
                  </span>
                  Clasificación / simplificación oral de objetivos
                </div>
                <div style={{ display: 'flex', alignItems: 'center' }}>
                  <span style={{ border: '1px solid #000', width: '8px', height: '8px', display: 'inline-block', textAlign: 'center', lineHeight: '7px', marginRight: '4px', fontWeight: 'bold' }}>
                    {formFields.deteccion_dua_tiempo === 'si' ? 'X' : ' '}
                  </span>
                  Adecuación y flexibilidad en tiempos de evaluación
                </div>
              </div>
            </div>
          )}
          {pageNum === 14 && renderSignatures && renderSignatures()}
        </div>
      );

    case 'psicopedagogico_informe':
      return (
        <div style={{ marginTop: '8px' }}>
          <div className="eval-section-title" style={{ fontSize: '7.5px', padding: '3px 6px', backgroundColor: '#FFF2CC', border: '1px solid #000', fontWeight: 'bold' }}>
            {pageNum === 1 && 'II. BATERÍAS E INSTRUMENTOS CUALITATIVOS APLICADOS'}
            {pageNum === 2 && 'III. HISTORIA Y DESARROLLO GENERAL DE LA ESCOLARIDAD'}
            {pageNum === 3 && 'IV. ANÁLISIS CUALITATIVO DEL PROCESAMIENTO ATENCIONAL/INTELECTUAL'}
            {pageNum === 4 && 'V. COMPORTAMIENTO SOCIOEMOCIONAL Y CONDUCTUAL'}
            {pageNum === 5 && 'VI. EVALUACIÓN Y ANÁLISIS FISIOLÓGICO/MOTOR'}
            {pageNum === 6 && 'VII. RECOMENDACIONES PACI Y CON EL EQUIPO DE TRABAJO'}
          </div>
          <div className="mineduc-text-justify" style={{ fontSize: '7.5px', padding: '6px', border: '1px solid #000', backgroundColor: '#f9f9f9', marginTop: '6px', minHeight: '100px', lineHeight: '1.4' }}>
            {pageNum === 1 && (
              <>
                <strong>BATERÍAS E INSTRUMENTOS APLICADOS:</strong>
                <p style={{ marginTop: '4px' }}>{formFields.inf_psico_instrumentos || 'Batería Psicopedagógica Eval-5, Pruebas de Velocidad y Comprensión CLPT, Test de Coordinación.'}</p>
              </>
            )}
            {pageNum === 2 && (
              <>
                <strong>RECOPILACIÓN SÍNTESIS ESCOLAR:</strong>
                <p style={{ marginTop: '4px' }}>{formFields.inf_psico_historia_escolar || 'Asiste a este establecimiento desde pre-kinder, cuenta con apoyo continuo familiar'}</p>
              </>
            )}
            {pageNum === 3 && (
              <>
                <strong>ANÁLISIS DE ATENCIÓN Y PROCESAMIENTO COGNITIVO:</strong>
                <p style={{ marginTop: '4px' }}>{formFields.inf_psico_cualitativo_cognitivo || 'Su desarrollo cognitivo es compatible con su edad cronológica, manifestando labilidad atencional.'}</p>
              </>
            )}
            {pageNum === 4 && (
              <>
                <strong>CONDUCTAS SOCIOAFECTIVAS REGISTRADAS EN ENTORNO ESCOLAR:</strong>
                <p style={{ marginTop: '4px' }}>{formFields.inf_psico_cualitativo_social || 'Muestra adecuada integración grupal, colabora positivamente con sus coordinadores de clase.'}</p>
              </>
            )}
            {pageNum === 5 && (
              <>
                <strong>SÍNTESIS PSICOMOTRIZ Y ORGANOS DE SENTIDO:</strong>
                <p style={{ marginTop: '4px' }}>{formFields.inf_psico_cualitativo_motor || 'Excelente desempeño en motricidad gruesa, requiere fortalecimiento en precisión grafomotriz fina.'}</p>
              </>
            )}
            {pageNum === 6 && (
              <>
                <strong>PROPUESTA DE DERIVACIÓN Y ORIENTACIONES PACI:</strong>
                <p style={{ marginTop: '4px' }}>{formFields.deteccion_estrategias_comunes || 'Planificar instrucciones secuenciales graduadas en dificultad, calendarización diaria visual.'}</p>
              </>
            )}
          </div>

          {pageNum === 1 && (
            <div style={{ marginTop: '10px', padding: '4px', border: '1px solid #000', backgroundColor: '#fafafa', fontSize: '7px' }}>
              <span style={{ fontWeight: 'bold' }}>SOSPECHAS / DIAGNÓSTICOS PSICOPEDAGÓGICOS ASOCIADOS A LA BATERÍA:</span>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '4px', marginTop: '4px' }}>
                <div style={{ display: 'flex', alignItems: 'center' }}>
                  <span style={{ border: '1px solid #000', width: '8px', height: '8px', display: 'inline-block', textAlign: 'center', lineHeight: '7px', marginRight: '4px', fontWeight: 'bold' }}>
                    {formFields.inf_psico_diag_dea === 'si' ? 'X' : ' '}
                  </span>
                  Dificultad de Aprendizaje (DEA)
                </div>
                <div style={{ display: 'flex', alignItems: 'center' }}>
                  <span style={{ border: '1px solid #000', width: '8px', height: '8px', display: 'inline-block', textAlign: 'center', lineHeight: '7px', marginRight: '4px', fontWeight: 'bold' }}>
                    {formFields.inf_psico_diag_tel === 'si' ? 'X' : ' '}
                  </span>
                  Trastorno de Lenguaje (TEL)
                </div>
                <div style={{ display: 'flex', alignItems: 'center' }}>
                  <span style={{ border: '1px solid #000', width: '8px', height: '8px', display: 'inline-block', textAlign: 'center', lineHeight: '7px', marginRight: '4px', fontWeight: 'bold' }}>
                    {formFields.inf_psico_diag_tda === 'si' ? 'X' : ' '}
                  </span>
                  Déficit Atencional (TDAH)
                </div>
                <div style={{ display: 'flex', alignItems: 'center' }}>
                  <span style={{ border: '1px solid #000', width: '8px', height: '8px', display: 'inline-block', textAlign: 'center', lineHeight: '7px', marginRight: '4px', fontWeight: 'bold' }}>
                    {formFields.inf_psico_diag_fil === 'si' ? 'X' : ' '}
                  </span>
                  Funcionamiento Intelectual Leve (FIL)
                </div>
                <div style={{ display: 'flex', alignItems: 'center' }}>
                  <span style={{ border: '1px solid #000', width: '8px', height: '8px', display: 'inline-block', textAlign: 'center', lineHeight: '7px', marginRight: '4px', fontWeight: 'bold' }}>
                    {formFields.inf_psico_diag_otro === 'si' ? 'X' : ' '}
                  </span>
                  Otro diagnóstico diferencial
                </div>
              </div>
            </div>
          )}
          {pageNum === 6 && renderSignatures && renderSignatures()}
        </div>
      );

    case 'fudei_completo':
      return (
        <div style={{ marginTop: '8px' }}>
          <div className="fudei-section-title" style={{ fontSize: '7.5px', padding: '3px 6px', backgroundColor: '#BDD7EE', border: '1px solid #000', fontWeight: 'bold' }}>
            {pageNum <= 2 && 'II. SÍNTESIS DE PATOLOGÍA Y DIAGNÓSTICO COINCIDENTE'}
            {pageNum > 2 && pageNum <= 4 && 'III. CO-DOCENCIA EXIGIDA Y PROFESIONALES PARTICIPANTES'}
            {pageNum > 4 && 'IV. PLAN DE ADECUACIONES CURRICULARES COOPERATIVO'}
          </div>
          <div className="mineduc-text-justify" style={{ fontSize: '7.5px', padding: '6px', border: '1px solid #000', backgroundColor: '#f2f7fc', marginTop: '6px', minHeight: '80px', lineHeight: '1.4' }}>
            {pageNum <= 2 && (
              <>
                <strong>SÍNTESIS DIAGNÓSTICO FUDEI INTEGRADO:</strong>
                <p style={{ marginTop: '4px' }}>
                  TIPO DE NEE: <strong style={{ textTransform: 'uppercase' }}>{formFields.fudei_nee_tipo || 'Transitoria'}</strong> - DIAGNÓSTICO ESTABLECIDO EN FORMULARIO: <strong>{formFields.fudei_diagnostico_fudei || 'Trastorno de Déficit Atencional con Hiperactividad'}</strong>
                </p>
                <p style={{ marginTop: '4px', fontSize: '7px', color: '#555' }}>
                  Se valida formalmente la necesidad de proveer co-docencia diferencial y adecuaciones de acceso para el año escolar presente.
                </p>
              </>
            )}
            {pageNum > 2 && pageNum <= 4 && (
              <>
                <strong>PROFESIONALES DE EDUCACIÓN Y APOYOS REQUERIDOS:</strong>
                <p style={{ marginTop: '4px' }}>{formFields.fudei_especialistas_requeridos || 'Profesor de Educación Diferencial, Psicólogo Infantil del Establecimiento, Neurólogo de apoyo.'}</p>
              </>
            )}
            {pageNum > 4 && (
              <>
                <strong>PLAN DE ADECUACIONES DE ACCESO Y FORMA (DECRETO 83):</strong>
                <p style={{ marginTop: '4px' }}>{formFields.fudei_adecuacion_requerida || 'SÍ (Decreto 83 / Adecuaciones de Acceso de Aula y de Tiempo para evaluaciones escolares)'}</p>
              </>
            )}
          </div>

          {pageNum <= 2 && (
            <div style={{ marginTop: '10px', display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '7px' }}>
              <div style={{ padding: '4px', border: '1px solid #000', backgroundColor: '#fafafa' }}>
                <div style={{ display: 'flex', gap: '25px' }}>
                  <span style={{ fontWeight: 'bold' }}>TIPO DE PROCESO PIE:</span>
                  <div style={{ display: 'flex', alignItems: 'center' }}>
                    <span style={{ border: '1px solid #000', width: '8px', height: '8px', display: 'inline-block', textAlign: 'center', lineHeight: '7px', marginRight: '3px', fontWeight: 'bold' }}>
                      {formFields.fudei_proceso_ingreso === 'si' ? 'X' : ' '}
                    </span>
                    Ingreso PIE
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center' }}>
                    <span style={{ border: '1px solid #000', width: '8px', height: '8px', display: 'inline-block', textAlign: 'center', lineHeight: '7px', marginRight: '3px', fontWeight: 'bold' }}>
                      {formFields.fudei_proceso_ingreso !== 'si' ? 'X' : ' '}
                    </span>
                    Revaluación de Proceso
                  </div>
                </div>
              </div>

              <div style={{ padding: '4px', border: '1px solid #000', backgroundColor: '#fafafa' }}>
                <div style={{ display: 'flex', gap: '25px' }}>
                  <span style={{ fontWeight: 'bold' }}>CLASIFICACIÓN DE LA NEE:</span>
                  <div style={{ display: 'flex', alignItems: 'center' }}>
                    <span style={{ border: '1px solid #000', width: '8px', height: '8px', display: 'inline-block', textAlign: 'center', lineHeight: '7px', marginRight: '3px', fontWeight: 'bold' }}>
                      {formFields.fudei_nee_transitoria === 'si' || formFields.fudei_nee_tipo === 'NEET' ? 'X' : ' '}
                    </span>
                    NEE Transitoria (NEET)
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center' }}>
                    <span style={{ border: '1px solid #000', width: '8px', height: '8px', display: 'inline-block', textAlign: 'center', lineHeight: '7px', marginRight: '3px', fontWeight: 'bold' }}>
                      {formFields.fudei_nee_transitoria === 'no' || formFields.fudei_nee_tipo === 'NEEP' ? 'X' : ' '}
                    </span>
                    NEE Permanente (NEEP)
                  </div>
                </div>
              </div>

              <div style={{ padding: '4px', border: '1px solid #000', backgroundColor: '#fafafa' }}>
                <span style={{ fontWeight: 'bold' }}>DIAGNÓSTICO SÍNTESIS VALIDADOS EN PLATAFORMA:</span>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '4px', marginTop: '4px' }}>
                  <div style={{ display: 'flex', alignItems: 'center' }}>
                    <span style={{ border: '1px solid #000', width: '8px', height: '8px', display: 'inline-block', textAlign: 'center', lineHeight: '7px', marginRight: '3px', fontWeight: 'bold' }}>
                      {formFields.fudei_diag_tda === 'si' ? 'X' : ' '}
                    </span>
                    TDA-H
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center' }}>
                    <span style={{ border: '1px solid #000', width: '8px', height: '8px', display: 'inline-block', textAlign: 'center', lineHeight: '7px', marginRight: '3px', fontWeight: 'bold' }}>
                      {formFields.fudei_diag_tel === 'si' ? 'X' : ' '}
                    </span>
                    TEL
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center' }}>
                    <span style={{ border: '1px solid #000', width: '8px', height: '8px', display: 'inline-block', textAlign: 'center', lineHeight: '7px', marginRight: '3px', fontWeight: 'bold' }}>
                      {formFields.fudei_diag_dea === 'si' ? 'X' : ' '}
                    </span>
                    DEA
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center' }}>
                    <span style={{ border: '1px solid #000', width: '8px', height: '8px', display: 'inline-block', textAlign: 'center', lineHeight: '7px', marginRight: '3px', fontWeight: 'bold' }}>
                      {formFields.fudei_diag_fil === 'si' ? 'X' : ' '}
                    </span>
                    FIL
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center' }}>
                    <span style={{ border: '1px solid #000', width: '8px', height: '8px', display: 'inline-block', textAlign: 'center', lineHeight: '7px', marginRight: '3px', fontWeight: 'bold' }}>
                      {formFields.fudei_diag_tea === 'si' ? 'X' : ' '}
                    </span>
                    TEA
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center' }}>
                    <span style={{ border: '1px solid #000', width: '8px', height: '8px', display: 'inline-block', textAlign: 'center', lineHeight: '7px', marginRight: '3px', fontWeight: 'bold' }}>
                      {formFields.fudei_diag_di === 'si' ? 'X' : ' '}
                    </span>
                    DI / Discapacidad
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center' }}>
                    <span style={{ border: '1px solid #000', width: '8px', height: '8px', display: 'inline-block', textAlign: 'center', lineHeight: '7px', marginRight: '3px', fontWeight: 'bold' }}>
                      {formFields.fudei_diag_otro === 'si' ? 'X' : ' '}
                    </span>
                    Otro diagnóstico
                  </div>
                </div>
              </div>
            </div>
          )}

          {pageNum > 2 && pageNum <= 4 && (
            <div style={{ marginTop: '10px', padding: '4px', border: '1px solid #000', backgroundColor: '#fafafa', fontSize: '7px' }}>
              <span style={{ fontWeight: 'bold' }}>EQUIPO DE ESPECIALISTAS Y PROFESIONALES DE APOYO REQUERIDOS:</span>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '4px', marginTop: '4px' }}>
                <div style={{ display: 'flex', alignItems: 'center' }}>
                  <span style={{ border: '1px solid #000', width: '8px', height: '8px', display: 'inline-block', textAlign: 'center', lineHeight: '7px', marginRight: '3px', fontWeight: 'bold' }}>
                    {formFields.fudei_prof_diferencial === 'si' ? 'X' : ' '}
                  </span>
                  Profesor(a) de Educación Diferencial
                </div>
                <div style={{ display: 'flex', alignItems: 'center' }}>
                  <span style={{ border: '1px solid #000', width: '8px', height: '8px', display: 'inline-block', textAlign: 'center', lineHeight: '7px', marginRight: '3px', fontWeight: 'bold' }}>
                    {formFields.fudei_prof_psicologo === 'si' ? 'X' : ' '}
                  </span>
                  Psicólogo(a) Infanto-Juvenil
                </div>
                <div style={{ display: 'flex', alignItems: 'center' }}>
                  <span style={{ border: '1px solid #000', width: '8px', height: '8px', display: 'inline-block', textAlign: 'center', lineHeight: '7px', marginRight: '3px', fontWeight: 'bold' }}>
                    {formFields.fudei_prof_fono === 'si' ? 'X' : ' '}
                  </span>
                  Fonoaudiólogo(a) Clínico
                </div>
                <div style={{ display: 'flex', alignItems: 'center' }}>
                  <span style={{ border: '1px solid #000', width: '8px', height: '8px', display: 'inline-block', textAlign: 'center', lineHeight: '7px', marginRight: '3px', fontWeight: 'bold' }}>
                    {formFields.fudei_prof_to === 'si' ? 'X' : ' '}
                  </span>
                  Terapeuta Ocupacional (TO)
                </div>
                <div style={{ display: 'flex', alignItems: 'center' }}>
                  <span style={{ border: '1px solid #000', width: '8px', height: '8px', display: 'inline-block', textAlign: 'center', lineHeight: '7px', marginRight: '3px', fontWeight: 'bold' }}>
                    {formFields.fudei_prof_medico === 'si' ? 'X' : ' '}
                  </span>
                  Médico Cirujano / Pediatra / Neurólogo
                </div>
              </div>
            </div>
          )}

          {pageNum > 4 && (
            <div style={{ marginTop: '10px', display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '7px' }}>
              <div style={{ padding: '4px', border: '1px solid #000', backgroundColor: '#fafafa' }}>
                <div style={{ display: 'flex', gap: '25px' }}>
                  <span style={{ fontWeight: 'bold' }}>VALIDACIÓN DE RECURSOS ESPECÍFICOS O HORAS:</span>
                  <div style={{ display: 'flex', alignItems: 'center' }}>
                    <span style={{ border: '1px solid #000', width: '8px', height: '8px', display: 'inline-block', textAlign: 'center', lineHeight: '7px', marginRight: '3px', fontWeight: 'bold' }}>
                      {formFields.fudei_recursos_si === 'si' ? 'X' : ' '}
                    </span>
                    Requiere asignación completa de co-docencia de recursos adicionales
                  </div>
                </div>
              </div>

              <div style={{ padding: '4px', border: '1px solid #000', backgroundColor: '#fafafa' }}>
                <span style={{ fontWeight: 'bold' }}>MEDIDAS DE ACCESIBILIDAD AL APRENDIZAJE DE ACCESO:</span>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '4px', marginTop: '4px' }}>
                  <div style={{ display: 'flex', alignItems: 'center' }}>
                    <span style={{ border: '1px solid #000', width: '8px', height: '8px', display: 'inline-block', textAlign: 'center', lineHeight: '7px', marginRight: '3px', fontWeight: 'bold' }}>
                      {formFields.fudei_acc_formato === 'si' ? 'X' : ' '}
                    </span>
                    Adecuaciones del formato (tamaño de letra, contrastes, visuales)
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center' }}>
                    <span style={{ border: '1px solid #000', width: '8px', height: '8px', display: 'inline-block', textAlign: 'center', lineHeight: '7px', marginRight: '3px', fontWeight: 'bold' }}>
                      {formFields.fudei_acc_tiempo === 'si' ? 'X' : ' '}
                    </span>
                    Adecuación en los tiempos y turnos de respuesta de clase
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center' }}>
                    <span style={{ border: '1px solid #000', width: '8px', height: '8px', display: 'inline-block', textAlign: 'center', lineHeight: '7px', marginRight: '3px', fontWeight: 'bold' }}>
                      {formFields.fudei_acc_concreto === 'si' ? 'X' : ' '}
                    </span>
                    Andamiajes concretos y material táctil/manipulativo
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center' }}>
                    <span style={{ border: '1px solid #000', width: '8px', height: '8px', display: 'inline-block', textAlign: 'center', lineHeight: '7px', marginRight: '3px', fontWeight: 'bold' }}>
                      {formFields.fudei_acc_eval_corta === 'si' ? 'X' : ' '}
                    </span>
                    Evaluaciones segmentadas o secuenciales cortas
                  </div>
                </div>
              </div>

              <div style={{ padding: '4px', border: '1px solid #000', backgroundColor: '#fafafa' }}>
                <div style={{ display: 'flex', gap: '25px' }}>
                  <span style={{ fontWeight: 'bold' }}>ADECUACIÓN DE LOS OBJETIVOS CURRICULARES (PACI):</span>
                  <div style={{ display: 'flex', alignItems: 'center' }}>
                    <span style={{ border: '1px solid #000', width: '8px', height: '8px', display: 'inline-block', textAlign: 'center', lineHeight: '7px', marginRight: '3px', fontWeight: 'bold' }}>
                      {formFields.fudei_obj_si === 'si' ? 'X' : ' '}
                    </span>
                    Requiere adecuación en los objetivos y metas de aprendizaje directos
                  </div>
                </div>
              </div>
            </div>
          )}

          {pageNum === 7 && renderSignatures && renderSignatures()}
        </div>
      );

    case 'reval_neep':
    case 'reval_neet_fil':
      return (
        <div style={{ marginTop: '8px' }}>
          <div className="mineduc-section-title" style={{ fontSize: '7.5px', padding: '3px 6px', backgroundColor: '#E2EFDA', border: '1px solid #000', fontWeight: 'bold' }}>
            {pageNum === 1 && 'II. INFORMACIÓN GENERAL DE LA CONDICIÓN DE REVALUACIÓN INTELECTUAL'}
            {pageNum === 2 && 'III. CAMBIOS RELEVANTES EN PROCESAMIENTO ACADÉMICO / AULA'}
            {pageNum === 3 && 'IV. METODOLOGÍAS Y AVANCES DE INTEGRACIÓN DE SALA'}
            {pageNum >= 4 && 'V. PROGRESOS GENERALES Y CONCLUSIONES DE SEGUIMIENTO'}
          </div>
          <div className="mineduc-text-justify" style={{ fontSize: '7.5px', padding: '6px', border: '1px solid #000', backgroundColor: '#f4fbf0', marginTop: '6px', minHeight: '140px', lineHeight: '1.4' }}>
            {pageNum === 1 && (
              <>
                <strong>CONDICIÓN O GRADO INTELECTUAL REVALUADO:</strong>
                <p style={{ marginTop: '4px', fontStyle: 'italic', fontWeight: 'bold' }}>{formFields.reval_intelectual_grado || 'Dificultad de Aprendizaje / Intelectual Leve'}</p>
              </>
            )}
            {pageNum === 2 && (
              <>
                <strong>CAMBIOS ADAPTATIVOS Y FUNCIONALES REGISTRADOS EN EL ESTUDIANTE:</strong>
                <p style={{ marginTop: '4px' }}>{formFields.reval_intelectual_cambios || 'Manifiesta avances sustantivos en retención de explicaciones y mayor tolerancia a las evaluaciones.'}</p>
              </>
            )}
            {pageNum === 3 && (
              <>
                <strong>AVANCES COGNITIVOS EN APRENDIZAJES ESPECÍFICOS:</strong>
                <p style={{ marginTop: '4px' }}>{formFields.reval_intelectual_avances || 'Excelente adquisición de las correspondientes metas lectoescritoras básicas de la malla.'}</p>
              </>
            )}
            {pageNum >= 4 && (
              <>
                <strong>CONCLUSIONES SÍNTESIS DE LA REVALUACIÓN Y SUGERENCIA HORAS PIE:</strong>
                <p style={{ marginTop: '4px' }}>{formFields.reval_intelectual_progresos || 'Equipo docente diferencial recomienda continuidad de horas PIE para el ciclo escolar consecuente.'}</p>
              </>
            )}
          </div>
          {pageNum === (formId === 'reval_neep' ? 3 : 4) && renderSignatures && renderSignatures()}
        </div>
      );

    case 'reval_tea':
      return (
        <div style={{ marginTop: '8px' }}>
          <div className="mineduc-section-title" style={{ fontSize: '7.5px', padding: '3px 6px', backgroundColor: '#E2EFDA', border: '1px solid #000', fontWeight: 'bold' }}>
            {pageNum === 1 && 'II. INFORMACIÓN GENERAL DE LA CONDICIÓN DE REVALUACIÓN (TEA)'}
            {pageNum === 2 && 'III. INTERACCIÓN SOCIAL Y COMPORTAMIENTO ADAPTATIVO'}
            {pageNum === 3 && 'IV. COMUNICACIÓN Y PLANO PRAGMÁTICO DEL LENGUAJE'}
            {pageNum === 4 && 'V. PROCESAMIENTO COGNITIVO SENSORIAL Y CONCLUSIONES'}
          </div>
          <div className="mineduc-text-justify" style={{ fontSize: '7.5px', padding: '6px', border: '1px solid #000', backgroundColor: '#f4fbf0', marginTop: '6px', minHeight: '140px', lineHeight: '1.4' }}>
            {pageNum === 1 && (
              <>
                <strong>ESPECTRO / NIVELES CLASIFICATORIO REVALUADO:</strong>
                <p style={{ marginTop: '4px', fontStyle: 'italic', fontWeight: 'bold' }}>{formFields.reval_intelectual_grado || 'TEA Grado 1 / Alto Funcionamiento'}</p>
              </>
            )}
            {pageNum === 2 && (
              <>
                <strong>AVANCES EN INTERACCIÓN SOCIAL Y REGULACIÓN CONDUCTUAL:</strong>
                <p style={{ marginTop: '4px' }}>{formFields.reval_tea_interaccion || 'Demuestra progresos significativos en la aproximación ocular directa ante diálogos individuales y seguimiento fluido de dinámicas colaborativas de curso.'}</p>
              </>
            )}
            {pageNum === 3 && (
              <>
                <strong>DESEMPEÑO EN EL PLANO COMUNICATIVO Y PRAGMÁTICO DEL AULA:</strong>
                <p style={{ marginTop: '4px' }}>{formFields.reval_tea_comunicacion || 'Participa con agrado en intercambios verbales guiados en el aula de recursos, aunque puede requerir claves visuales claras ante metáforas.'}</p>
              </>
            )}
            {pageNum === 4 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <div>
                  <strong>ANÁLISIS DE FLEXIBILIDAD COGNITIVA Y ÁREAS DE INTERÉS:</strong>
                  <p style={{ marginTop: '2px' }}>{formFields.reval_tea_cognitivo || 'Excelente razonamiento lógico visual temático. Muestra focos marcados de excelencia intelectual.'}</p>
                </div>
                <div>
                  <strong>PROCESAMIENTO SENSORIAL Y AUTORREGULACIÓN EN AULA:</strong>
                  <p style={{ marginTop: '2px' }}>{formFields.reval_tea_sensorial || 'Notable disminución de la respuesta ansiosa ante sobrecargas acústicas, usando pausas de autorregulación.'}</p>
                </div>
              </div>
            )}
          </div>
          {pageNum === 4 && renderSignatures && renderSignatures()}
        </div>
      );

    case 'reval_tda':
      return (
        <div style={{ marginTop: '8px' }}>
          <div className="mineduc-section-title" style={{ fontSize: '7.5px', padding: '3px 6px', backgroundColor: '#E2EFDA', border: '1px solid #000', fontWeight: 'bold' }}>
            {pageNum === 1 && 'II. SÍNTESIS DE LA CONDICIÓN DE ATENCIÓN Y CONCENTRACIÓN'}
            {pageNum === 2 && 'III. ÁMMINO DE ENFOQUE Y ATENCIÓN COGNITIVA'}
            {pageNum === 3 && 'IV. CONTROL DE IMPULSIVIDAD Y RELACIÓN SOCIAL CON PARES'}
            {pageNum === 4 && 'V. PERFIL DE INQUIETUD MOTORA Y RECOMENDACIÓN PEDAGÓGICA'}
          </div>
          <div className="mineduc-text-justify" style={{ fontSize: '7.5px', padding: '6px', border: '1px solid #000', backgroundColor: '#f4fbf0', marginTop: '6px', minHeight: '100px', lineHeight: '1.4' }}>
            {pageNum === 1 && (
              <>
                <strong>DIAGNÓSTICO E INDISPENSABILIDAD DE APOYOS EN SALA:</strong>
                <p style={{ marginTop: '4px', fontStyle: 'italic', fontWeight: 'bold' }}>{formFields.reval_intelectual_grado || 'Trastorno de Déficit Atencional con Hiperactividad TDA-H'}</p>

                <div style={{ marginTop: '10px', padding: '4px', border: '1px solid #000', backgroundColor: '#fafafa', fontSize: '7px' }}>
                  <span style={{ fontWeight: 'bold' }}>SÍNTESIS DE LAS ÁREAS REVALUADAS DE MANERA CLÍNICA / PSICOPEDAGÓGICA:</span>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', marginTop: '4px' }}>
                    <div style={{ display: 'flex', alignItems: 'center' }}>
                      <span style={{ border: '1px solid #000', width: '8px', height: '8px', display: 'inline-block', textAlign: 'center', lineHeight: '7px', marginRight: '3px', fontWeight: 'bold' }}>
                        {formFields.reval_tda_atencion_eval === 'si' ? 'X' : ' '}
                      </span>
                      Foco Atencional, Concentración Sostenida y selectiva en tareas escolares
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center' }}>
                      <span style={{ border: '1px solid #000', width: '8px', height: '8px', display: 'inline-block', textAlign: 'center', lineHeight: '7px', marginRight: '3px', fontWeight: 'bold' }}>
                        {formFields.reval_tda_hiperactividad_eval === 'si' ? 'X' : ' '}
                      </span>
                      Nivel de Inquietud Motora / Hiperquinesia corporal en entornos de aula
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center' }}>
                      <span style={{ border: '1px solid #000', width: '8px', height: '8px', display: 'inline-block', textAlign: 'center', lineHeight: '7px', marginRight: '3px', fontWeight: 'bold' }}>
                        {formFields.reval_tda_impulsividad_eval === 'si' ? 'X' : ' '}
                      </span>
                      Control de Impulsos, Turnos de Habla y respuestas emocionales adaptativas
                    </div>
                  </div>
                </div>
              </>
            )}
            {pageNum === 2 && (
              <>
                <strong>CURVA DE TRABAJO, ATENCIÓN SELECTIVA Y ENFOQUE MINEDUC:</strong>
                <p style={{ marginTop: '4px' }}>{formFields.reval_tda_atencion || 'Estudiante conserva la atención sostenida por períodos mayores de 25 minutos con andamiaje de organizadores gráficos.'}</p>
              </>
            )}
            {pageNum === 3 && (
              <>
                <strong>IMPULSIVIDAD, AUTORREGULACIÓN EMOCIONAL Y MODULACIÓN DE RESPUESTA:</strong>
                <p style={{ marginTop: '4px' }}>{formFields.reval_tda_impulsividad || 'Comportamiento en aula común muestra mayor autorregulación. Respeta turnos de palabra en debates de aula sin interrumpir.'}</p>
              </>
            )}
            {pageNum === 4 && (
              <>
                <strong>NIVEL DE HIPERQUINESIA / INQUIETUD CORPORAL REGISTRADO:</strong>
                <p style={{ marginTop: '4px' }}>{formFields.reval_tda_hiperactividad || 'Canaliza adecuadamente la inquietud corporal a través de encargos prácticos de apoyo guiados por el docente jefe de curso.'}</p>
              </>
            )}
          </div>
          {pageNum === 4 && renderSignatures && renderSignatures()}
        </div>
      );
    case 'reval_tel':
      return (
        <div style={{ marginTop: '8px' }}>
          <div className="mineduc-section-title" style={{ fontSize: '7.5px', padding: '3px 6px', backgroundColor: '#E2EFDA', border: '1px solid #000', fontWeight: 'bold' }}>
            {pageNum === 1 && 'II. INFORMACIÓN GENERAL DEL TRASTORNO DEL LENGUAJE (TEL)'}
            {pageNum === 2 && 'III. ÁREA EXPRESIVA, DISCURSO FORMAL Y DESARROLLLO FONOLÓGICO'}
            {pageNum === 3 && 'IV. ÁREA COMPRENSIVA, ABSTRACCIÓN DE TEXTOS E INSTRUCCIONES'}
            {pageNum === 4 && 'V. ÁREA PRAGMÁTICA, INTELECTUAL SOCIAL DE COMUNICACIÓN'}
          </div>
          <div className="mineduc-text-justify" style={{ fontSize: '7.5px', padding: '6px', border: '1px solid #000', backgroundColor: '#f4fbf0', marginTop: '6px', minHeight: '140px', lineHeight: '1.4' }}>
            {pageNum === 1 && (
              <>
                <strong>SUBTIPO DE RESPUESTA DIAGNÓSTICA (EXPRESIVO / MIXTO):</strong>
                <p style={{ marginTop: '4px', fontStyle: 'italic', fontWeight: 'bold' }}>{formFields.reval_tel_exp_diag || 'TEL Mixt'}</p>
              </>
            )}
            {pageNum === 2 && (
              <>
                <strong>EVALUACIÓN CUALITATIVA DE LA EXPRESIÓN Y SINFONES ADQUIRIDOS:</strong>
                <p style={{ marginTop: '4px' }}>{formFields.reval_tel_expresivo || 'Se aprecia mayor estructuración formal sintáctica en discursos extensos, con adecuada articulación de sinfones.'}</p>
              </>
            )}
            {pageNum === 3 && (
              <>
                <strong>SÍNTESIS DE LOGROS EN COMPRENSIÓN VERBAL DE IDEAS PRINCIPALES:</strong>
                <p style={{ marginTop: '4px' }}>{formFields.reval_tel_comprensivo || 'Logra comprender de manera satisfactoria instrucciones secuenciales de tres pasos correlativos e inferir ideas principales de fábulas.'}</p>
              </>
            )}
            {pageNum === 4 && (
              <>
                <strong>DESEMPEÑO PRAGMÁTICO Y ADAPTACIÓN COMUNICATIVA SOCIAL:</strong>
                <p style={{ marginTop: '4px' }}>{formFields.reval_tel_pragmatico || 'Ajusta su tono de voz y volumen según el contexto del aula o patio de juegos, respetando turnos comunicacionales.'}</p>
              </>
            )}
          </div>
          {pageNum === 4 && renderSignatures && renderSignatures()}
        </div>
      );

    case 'reval_disfasia':
      return (
        <div style={{ marginTop: '8px' }}>
          <div className="mineduc-section-title" style={{ fontSize: '7.5px', padding: '3px 6px', backgroundColor: '#E2EFDA', border: '1px solid #000', fontWeight: 'bold' }}>
            {pageNum === 1 && 'II. INFORMACIÓN GENERAL SÍNTESIS DE DISFASIA SEVERA'}
            {pageNum === 2 && 'III. EVALUACIÓN FONOLÓGICA Y ADECUACIÓN RECEPTIVA'}
            {pageNum === 3 && 'IV. LOGROS LÉXICOS, SEMÁNTICOS Y MORFOSINTAXIS FORMAL'}
            {pageNum === 4 && 'V. INTELECTO COMUNICATIVO PRAGMÁTICO E INTERACCIÓN SOCIAL'}
          </div>
          <div className="mineduc-text-justify" style={{ fontSize: '7.5px', padding: '6px', border: '1px solid #000', backgroundColor: '#f4fbf0', marginTop: '6px', minHeight: '140px', lineHeight: '1.4' }}>
            {pageNum === 1 && (
              <>
                <strong>GRADO / DIAGNÓSTICO INTEGRAL OFICIAL REGISTRADO:</strong>
                <p style={{ marginTop: '4px', fontStyle: 'italic', fontWeight: 'bold' }}>{formFields.reval_intelectual_grado || 'Disfasia Severa / Central de Desarrollo'}</p>
              </>
            )}
            {pageNum === 2 && (
              <>
                <strong>NIVEL DE COMPRESIÓN FONOLÓGICA Y CAPTACIÓN ACÚSTICA AULA:</strong>
                <p style={{ marginTop: '4px' }}>{formFields.reval_disfasia_fono || 'Plano fonológico con alta inteligibilidad. Plano receptivo acorde a exigencias curriculares.'}</p>
              </>
            )}
            {pageNum === 3 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <div>
                  <strong>ANTECEDENTES SEMÁNTICOS Y VOCABULARIO TÉCNICO:</strong>
                  <p style={{ marginTop: '2px' }}>{formFields.reval_disfasia_lexico || 'Hitos léxicos incrementados con manejo adecuado de vocablo técnico básico escolar.'}</p>
                </div>
                <div>
                  <strong>MORFOSINTAXIS Y ACUERDO DE GÉNERO Y NÚMERO EN DISCURSOS:</strong>
                  <p style={{ marginTop: '2px' }}>{formFields.reval_disfasia_morfosintaxis || 'Estructuración oracional correcta con nexos y concordancia formal de género y número.'}</p>
                </div>
              </div>
            )}
            {pageNum === 4 && (
              <>
                <strong>PRAGMÁTICA COMUNICATIVA Y CONTINUIDAD DE INTERACCIÓN:</strong>
                <p style={{ marginTop: '4px' }}>{formFields.reval_disfasia_pragmatico || 'Mantiene buen contacto visual y atingencia temática sostenida.'}</p>
              </>
            )}
          </div>
          {pageNum === 4 && renderSignatures && renderSignatures()}
        </div>
      );

    case 'reval_dea':
      return (
        <div style={{ marginTop: '8px' }}>
          <div className="mineduc-section-title" style={{ fontSize: '7.5px', padding: '3px 6px', backgroundColor: '#E2EFDA', border: '1px solid #000', fontWeight: 'bold' }}>
            {pageNum === 1 && 'II. INFORMACIÓN DEL FOCO DE DIFICULTAD DE APRENDIZAJE (DEA)'}
            {pageNum === 2 && 'III. AVANCES CONCRETOS EN COMPRENSION Y HABILIDADES DE LECTURA'}
            {pageNum === 3 && 'IV. AVANCES EN EXPRESIÓN ESCRITA, ORTOGRAFÍA Y COHERENCIA'}
            {pageNum === 4 && 'V. AVANCES EN PENSAMIENTO LÓGICO-MATEMÁTICO Y ÁREA DE CÁLCULO'}
          </div>
          <div className="mineduc-text-justify" style={{ fontSize: '7.5px', padding: '6px', border: '1px solid #000', backgroundColor: '#f4fbf0', marginTop: '6px', minHeight: '140px', lineHeight: '1.4' }}>
            {pageNum === 1 && (
              <>
                <strong>CLASIFICACIÓN O ÁREAS COMPROMETIDAS EVALUADAS:</strong>
                <p style={{ marginTop: '4px', fontStyle: 'italic', fontWeight: 'bold' }}>{formFields.reval_intelectual_grado || 'DEA Comprensión Lectora y Cálculo'}</p>
              </>
            )}
            {pageNum === 2 && (
              <>
                <strong>NIVEL ADQUIRIDO EN COMPRENSIÓN LECTORA Y VELOCIDAD DE LECTURA:</strong>
                <p style={{ marginTop: '4px' }}>{formFields.reval_dea_lectura || 'Se registra un aumento progresivo en la velocidad lectora a nivel formal. Requiere apoyo permanente para inferencias implícitas complejas.'}</p>
              </>
            )}
            {pageNum === 3 && (
              <>
                <strong>TÉCNICA DE REDACCIÓN, GRAFÍA Y COHESIÓN DE IDEAS:</strong>
                <p style={{ marginTop: '4px' }}>{formFields.reval_dea_escritura || 'Trazado grafoescritor claro y legible. Manifiesta adecuada coherencia temática estructural en resúmenes narrados espontáneos.'}</p>
              </>
            )}
            {pageNum === 4 && (
              <>
                <strong>ALGORITMOS BÁSICOS MATEMÁTICOS Y ANÁLISIS DE PROBLEMAS LÓGICOS:</strong>
                <p style={{ marginTop: '4px' }}>{formFields.reval_dea_mates || 'Resolución fluida de operaciones lógicas básicas de adición e iniciación adecuada de algoritmos multiplicativos.'}</p>
              </>
            )}
          </div>
          {pageNum === 4 && renderSignatures && renderSignatures()}
        </div>
      );

    case 'reval_auditiva':
      return (
        <div style={{ marginTop: '8px' }}>
          <div className="mineduc-section-title" style={{ fontSize: '7.5px', padding: '3px 6px', backgroundColor: '#E2EFDA', border: '1px solid #000', fontWeight: 'bold' }}>
            {pageNum === 1 && 'II. INFORMACIÓN GENERAL SÍNTESIS DE LA DISCAPACIDAD AUDITIVA'}
            {pageNum === 2 && 'III. FUNCIONALIDAD AUDITIVA ASISTIDA Y USO DE DISPOSITIVOS'}
            {pageNum === 3 && 'IV. ADAPTACIÓN AULA E INTEGRACIÓN POR LENGUA DE SEÑAS (LCh)'}
          </div>
          <div className="mineduc-text-justify" style={{ fontSize: '7.5px', padding: '6px', border: '1px solid #000', backgroundColor: '#f4fbf0', marginTop: '6px', minHeight: '140px', lineHeight: '1.4' }}>
            {pageNum === 1 && (
              <>
                <strong>GRADO OFICIAL DE PÉRDIDA AUDITIVA EVALUADO:</strong>
                <p style={{ marginTop: '4px', fontStyle: 'italic', fontWeight: 'bold' }}>{formFields.reval_intelectual_grado || 'Hipoacusia Bilateral Severa'}</p>
              </>
            )}
            {pageNum === 2 && (
              <>
                <strong>APROVECHAMIENTO DE RESTOS AUDITIVOS, IMPLANTE O AUDÍFONOS:</strong>
                <p style={{ marginTop: '4px' }}>{formFields.reval_aud_restos || 'Adecuada funcionalidad auditiva asistida por implante coclear bilateral con un 85% de captación en aula silenciada.'}</p>
              </>
            )}
            {pageNum === 3 && (
              <>
                <strong>MEDIOS COMUNICATIVOS OFICIALES Y CUMPLIMIENTO PROTOCOLO LCh:</strong>
                <p style={{ marginTop: '4px' }}>{formFields.reval_aud_comunicacion || 'Excelente adaptabilidad a dinámicas académicas integradas por medio del apoyo de lengua de señas coordinado.'}</p>
              </>
            )}
          </div>
          {pageNum === 3 && renderSignatures && renderSignatures()}
        </div>
      );

    case 'reval_visual':
      return (
        <div style={{ marginTop: '8px' }}>
          <div className="mineduc-section-title" style={{ fontSize: '7.5px', padding: '3px 6px', backgroundColor: '#E2EFDA', border: '1px solid #000', fontWeight: 'bold' }}>
            {pageNum === 1 && 'II. INFORMACIÓN GENERAL DE DISMINUCIÓN VISUAL / CEGUERA'}
            {pageNum === 2 && 'III. USO DE MACROTIPOS, BRAILLE Y SOFTWARE TIFLOTÉCNICOS'}
            {pageNum === 3 && 'IV. ORIENTACIÓN ESPACIAL Y MOVILIDAD EN EL ESTABLECIMIENTO'}
          </div>
          <div className="mineduc-text-justify" style={{ fontSize: '7.5px', padding: '6px', border: '1px solid #000', backgroundColor: '#f4fbf0', marginTop: '6px', minHeight: '140px', lineHeight: '1.4' }}>
            {pageNum === 1 && (
              <>
                <strong>CONDICIÓN O NIVEL DE VISIÓN CLÍNICA REGISTRADA:</strong>
                <p style={{ marginTop: '4px', fontStyle: 'italic', fontWeight: 'bold' }}>{formFields.reval_intelectual_grado || 'Disminución Visual Grave corregida'}</p>
              </>
            )}
            {pageNum === 2 && (
              <>
                <strong>EVALUACIÓN DE AYUDAS ÓPTICAS, SOFTWARE INTEGRADOR Y SOPORTES:</strong>
                <p style={{ marginTop: '4px' }}>{formFields.reval_vis_ayudas || 'El estudiante utiliza adecuadamente macrotipos, lupas de apoyo físico sistemático y software de lectura auditiva para textos narrativos extensos.'}</p>
              </>
            )}
            {pageNum === 3 && (
              <>
                <strong>AUTONOMÍA EN EL DESPLAZAMIENTO REQUERIDO Y PREVENCIÓN DE FACTORES RIESGOS:</strong>
                <p style={{ marginTop: '4px' }}>{formFields.reval_vis_desplazamiento || 'Logra desplazamiento motriz independiente y seguro por dependencias escolares (biblioteca, laboratorios, patios de recreo).'}</p>
              </>
            )}
          </div>
          {pageNum === 3 && renderSignatures && renderSignatures()}
        </div>
      );

    case 'reval_motora':
      return (
        <div style={{ marginTop: '8px' }}>
          <div className="mineduc-section-title" style={{ fontSize: '7.5px', padding: '3px 6px', backgroundColor: '#E2EFDA', border: '1px solid #000', fontWeight: 'bold' }}>
            {pageNum === 1 && 'II. SÍNTESIS DE LA CONDICIÓN NEUROMOTRA Y CONTROL'}
            {pageNum === 2 && 'III. CONTROL POSTURAL, ACOMODACIÓN ERGONOMÉTRICA Y SEDA'}
            {pageNum === 3 && 'IV. AUTONOMÍA CONDUCTUAL EN PRESIÓN Y AGARRE GRAFOESCRITOR'}
          </div>
          <div className="mineduc-text-justify" style={{ fontSize: '7.5px', padding: '6px', border: '1px solid #000', backgroundColor: '#f4fbf0', marginTop: '6px', minHeight: '140px', lineHeight: '1.4' }}>
            {pageNum === 1 && (
              <>
                <strong>GRADO O TIPO DIAGNÓSTICO CURRICULAR INTEGRAL PIE:</strong>
                <p style={{ marginTop: '4px', fontStyle: 'italic', fontWeight: 'bold' }}>{formFields.reval_intelectual_grado || 'Parálisis Cerebral Espástica diplejía'}</p>
              </>
            )}
            {pageNum === 2 && (
              <>
                <strong>NIVEL DE SOPORTE POSTURAL EN SILLA ERGONÓMICA Y ENTORNO:</strong>
                <p style={{ marginTop: '4px' }}>{formFields.reval_mot_postural || 'Conserva equilibrio estático y sedestación idónea con andamiaje de silla ergonómica adaptada y mesa con inclinación en aula formal.'}</p>
              </>
            )}
            {pageNum === 3 && (
              <>
                <strong>TÉCNICA DE AGARRE ERGONÓMICO DE LÁPICES Y MANEJO DE ARCHIVOS ADAPTADO:</strong>
                <p style={{ marginTop: '4px' }}>{formFields.reval_mot_autonomia || 'Logra manipular y trasladar cuadernos de estudio de forma autónoma utilizando estuches con presas de agarre ergonómico adaptados.'}</p>
              </>
            )}
          </div>
          {pageNum === 3 && renderSignatures && renderSignatures()}
        </div>
      );

    case 'reval_multiple':
      return (
        <div style={{ marginTop: '8px' }}>
          <div className="mineduc-section-title" style={{ fontSize: '7.5px', padding: '3px 6px', backgroundColor: '#E2EFDA', border: '1px solid #000', fontWeight: 'bold' }}>
            {pageNum === 1 && 'II. INFORMACIÓN GENERAL SÍNTESIS DE DISCAPACIDAD MÚLTIPLE COMPLETA'}
            {pageNum === 2 && 'III. INTEGRACIÓN SENSORIAL Y AUDIAL INTEGRAL DE AULA'}
            {pageNum === 3 && 'IV. RAZONAMIENTO Y EMPLEO COGNITIVO DE MATERIAL CONCRETO'}
            {pageNum === 4 && 'V. PROGRESOS GENERALES RECOMENDACIÓN DE CONCURRENCIA PIE'}
          </div>
          <div className="mineduc-text-justify" style={{ fontSize: '7.5px', padding: '6px', border: '1px solid #000', backgroundColor: '#f4fbf0', marginTop: '6px', minHeight: '140px', lineHeight: '1.4' }}>
            {pageNum === 1 && (
              <>
                <strong>CONJUNTO O COMBINACIÓN DE DIAGNÓSTICOS REVALUADOS:</strong>
                <p style={{ marginTop: '4px', fontStyle: 'italic', fontWeight: 'bold' }}>{formFields.reval_intelectual_grado || 'Discapacidad Múltiple - Motora/Cognitiva'}</p>
              </>
            )}
            {pageNum === 2 && (
              <>
                <strong>SOPORTES SENSORIALES INTEGRADOS Y CAPTACIÓN MULTIALERTA:</strong>
                <p style={{ marginTop: '4px' }}>{formFields.reval_mul_sensorial || 'Canales auditivos y visuales corregidos conservan destreza adaptativa óptiva para responder a dinámicas orales guiadas.'}</p>
              </>
            )}
            {pageNum === 3 && (
              <>
                <strong>DESEMPEÑO COGNITIVO-CONCRETO Y ADQUISICIÓN DE APRENDIZAJES PIE:</strong>
                <p style={{ marginTop: '4px' }}>{formFields.reval_mul_cognitivo || 'Responde favorablemente a la resolución de problemas lógicos-concretos con apoyos de material manipulativo concreto.'}</p>
              </>
            )}
            {pageNum === 4 && (
              <>
                <strong>PROGRESOS GENERALES Y SUGERENCIAS DEL EQUIPO PIE CONSECUENTE:</strong>
                <p style={{ marginTop: '4px' }}>{formFields.reval_intelectual_progresos || 'Equipo docente diferencial recomienda continuidad de horas PIE para el ciclo escolar consecuente.'}</p>
              </>
            )}
          </div>
          {pageNum === 4 && renderSignatures && renderSignatures()}
        </div>
      );

    default:
      // Synthesis Revaluations of Decreto 170
      const totalP = ['reval_neep', 'reval_auditiva', 'reval_visual', 'reval_motora'].includes(formId) ? 3 : 4;
      return (
        <div style={{ marginTop: '8px' }}>
          <div className="mineduc-section-title" style={{ fontSize: '7.5px', padding: '3px 6px', backgroundColor: '#E2EFDA', border: '1px solid #000', fontWeight: 'bold' }}>
            {pageNum === 1 && 'II. INFORMACIÓN GENERAL DE LA CONDICIÓN DE REVALUACIÓN'}
            {pageNum === 2 && 'III. CAMBIOS RELEVANTES EN PROCESAMIENTO ACADÉMICO'}
            {pageNum === 3 && 'IV. METODOLOGÍAS Y AVANCES DE INTEGRACIÓN DE SALA'}
            {pageNum >= 4 && 'V. PROGRESOS SENSORIOMOTRICES O SENSORIALES CATEGÓRICOS'}
          </div>
          <p className="mineduc-text-justify" style={{ fontSize: '7.5px', padding: '6px', border: '1px solid #000', backgroundColor: '#f4fbf0', marginTop: '6px', minHeight: '140px' }}>
            {pageNum === 1 && `CONDICIÓN O GRADO REVALUADO: ${formFields.reval_intelectual_grado || 'Transitoria / TDAH'}`}
            {pageNum === 2 && (formFields.reval_intelectual_cambios || 'Manifiesta avances sustantivos en retención de explicaciones y mayor tolerancia a las evaluaciones.')}
            {pageNum === 3 && (formFields.reval_intelectual_avances || 'Excelente adquisición de las correspondientes metas lectoescritoras básicas de la malla.')}
            {pageNum >= 4 && (formFields.reval_intelectual_progresos || 'Equipo docente diferencial recomienda continuidad de horas PIE para el ciclo escolar consecuente.')}
          </p>
          {pageNum === totalP && renderSignatures && renderSignatures()}
        </div>
      );
  }
}
