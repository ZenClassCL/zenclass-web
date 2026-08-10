import React, { useState, useEffect } from 'react';
import { MineducEnrollmentEntry, Course } from '../types';
import { 
  FileText, 
  Plus, 
  CheckCircle, 
  Clock, 
  AlertTriangle, 
  Search, 
  Upload, 
  Calendar, 
  Send, 
  Trash2, 
  X, 
  Edit, 
  UserCheck 
} from 'lucide-react';

interface Justificativo {
  id: string;
  studentId: string;
  studentName: string;
  rut: string;
  absenceDate: string;
  endDate?: string;
  reason: string;
  details: string;
  doctorName?: string;
  doctorRut?: string;
  medicalLicenceNumber?: string;
  tutorSignatureChecked?: boolean;
  contactEmailPhone?: string;
  documentAttached: string | null;
  status: 'Pendiente' | 'Aprobado' | 'Rechazado';
  createdAt: string;
}

interface JustificativosProps {
  enrollmentList: MineducEnrollmentEntry[];
  activeRole: string;
  currentWorkerId: string;
  courses: Course[];
  activeStudentId?: string;
  schoolName?: string;
  schoolLogo?: string;
}

export default function Justificativos({ 
  enrollmentList,
  activeRole,
  currentWorkerId,
  courses,
  activeStudentId,
  schoolName,
  schoolLogo
}: JustificativosProps) {
  
  // Storage helpers
  const loadFromStorage = <T,>(key: string, defaultValue: T): T => {
    try {
      const stored = localStorage.getItem(key);
      return stored ? JSON.parse(stored) : defaultValue;
    } catch {
      return defaultValue;
    }
  };

  const saveToStorage = <T,>(key: string, value: T): void => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {}
  };

  const [justificaciones, setJustificaciones] = useState<Justificativo[]>(() => {
    return loadFromStorage<Justificativo[]>('school_justificativos_records', []);
  });

  useEffect(() => {
    saveToStorage('school_justificativos_records', justificaciones);
  }, [justificaciones]);

  // Form toggles
  const [showAddForm, setShowAddForm] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);

  // Form Fields
  const [selectedStudentId, setSelectedStudentId] = useState('');
  const [absenceDate, setAbsenceDate] = useState(new Date().toISOString().split('T')[0]);

  useEffect(() => {
    if (activeRole === 'Estudiante' && activeStudentId) {
      setSelectedStudentId(activeStudentId);
    }
  }, [activeRole, activeStudentId]);
  const [endDate, setEndDate] = useState(new Date().toISOString().split('T')[0]);
  const [reason, setReason] = useState('Médica (Licencia Médica)');
  const [details, setDetails] = useState('');
  const [doctorName, setDoctorName] = useState('');
  const [doctorRut, setDoctorRut] = useState('');
  const [medicalLicenceNumber, setMedicalLicenceNumber] = useState('');
  const [tutorSignatureChecked, setTutorSignatureChecked] = useState(true);
  const [contactEmailPhone, setContactEmailPhone] = useState('');

  // Drag Drop attachments simulation
  const [dragActive, setDragActive] = useState(false);
  const [fileName, setFileName] = useState<string | null>(null);
  
  // Searching
  const [searchTerm, setSearchTerm] = useState('');

  // Course Restrictions for Profesor Jefe
  const isProfesor = activeRole === 'Profesor';
  const assignedCourseObj = courses.find(c => c.teacherId === currentWorkerId);

  // Filter students dropdown list to match assigned course if Professor, or else general list
  const activeFilteringGrade = isProfesor && assignedCourseObj ? assignedCourseObj.name : null;
  const filteredStudentsForSelection = enrollmentList.filter(s => {
    if (activeRole === 'Estudiante' && activeStudentId) {
      return s.id === activeStudentId;
    }
    if (activeFilteringGrade) {
      return s.grade === activeFilteringGrade && s.status === 'Vigente' && !s.isDeleted;
    }
    return s.status === 'Vigente' && !s.isDeleted;
  });

  // Handle Drag / Drops
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      setFileName(e.dataTransfer.files[0].name);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFileName(e.target.files[0].name);
    }
  };

  // Submit adding or editing save
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStudentId || !absenceDate) {
      alert('Por favor seleccione un estudiante y la fecha principal de inasistencia.');
      return;
    }

    const student = enrollmentList.find(s => s.id === selectedStudentId);
    if (!student) {
      alert('Estudiante seleccionado no registrado o pasivo.');
      return;
    }

    if (editId) {
      // Edit
      setJustificaciones(prev => prev.map(item => item.id === editId ? {
        ...item,
        studentId: student.id,
        studentName: student.studentName,
        rut: student.rut,
        absenceDate,
        endDate,
        reason,
        details,
        doctorName,
        doctorRut,
        medicalLicenceNumber,
        tutorSignatureChecked,
        contactEmailPhone,
        documentAttached: fileName || item.documentAttached
      } : item));
      alert('✅ Justificativo modificado correctamente en la base del establecimiento.');
    } else {
      // Add
      const newJust: Justificativo = {
        id: `JUST-${Math.floor(1000 + Math.random() * 9000)}`,
        studentId: student.id,
        studentName: student.studentName,
        rut: student.rut,
        absenceDate,
        endDate,
        reason,
        details,
        doctorName,
        doctorRut,
        medicalLicenceNumber,
        tutorSignatureChecked,
        contactEmailPhone,
        documentAttached: fileName || 'licencia_medica_respaldo.pdf',
        status: 'Pendiente',
        createdAt: new Date().toISOString()
      };

      setJustificaciones([newJust, ...justificaciones]);
      alert('✅ Justificativo ingresado con éxito. Clasificado como Pendiente de revisión del Director/UTP.');
    }

    // Reset fields
    setSelectedStudentId('');
    setDetails('');
    setDoctorName('');
    setDoctorRut('');
    setMedicalLicenceNumber('');
    setContactEmailPhone('');
    setTutorSignatureChecked(true);
    setFileName(null);
    setShowAddForm(false);
    setEditId(null);
  };

  // Edit Trigger prefill
  const handleEditClick = (item: Justificativo) => {
    setEditId(item.id);
    setSelectedStudentId(item.studentId);
    setAbsenceDate(item.absenceDate);
    setEndDate(item.endDate || item.absenceDate);
    setReason(item.reason);
    setDetails(item.details);
    setDoctorName(item.doctorName || '');
    setDoctorRut(item.doctorRut || '');
    setMedicalLicenceNumber(item.medicalLicenceNumber || '');
    setTutorSignatureChecked(item.tutorSignatureChecked ?? true);
    setContactEmailPhone(item.contactEmailPhone || '');
    setFileName(item.documentAttached);
    setShowAddForm(true);
  };

  const handleUpdateStatus = (id: string, newStatus: 'Pendiente' | 'Aprobado' | 'Rechazado') => {
    setJustificaciones(prev => prev.map(j => j.id === id ? { ...j, status: newStatus } : j));
    alert(`💡 Estado del justificativo actualizado a: ${newStatus}`);
  };

  const handleDelete = (id: string) => {
    if (window.confirm('¿Está absolutamente seguro de eliminar permanentemente este registro de justificación?')) {
      setJustificaciones(prev => prev.filter(j => j.id !== id));
    }
  };

  const handlePrintJustificativosReport = () => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      alert('Por favor, permite ventanas emergentes para poder generar la orden de impresión.');
      return;
    }

    const logoUrl = schoolLogo || localStorage.getItem('school_brand_logo') || '';
    const printedLogoHTML = (logoUrl && logoUrl !== '🛡️') 
      ? `<img src="${logoUrl}" style="max-height: 52px; display: block; margin-bottom: 12px;" alt="Logo Colegio" />` 
      : `<span style="font-size: 32px; display: block; margin-bottom: 12px;">🏫</span>`;

    const htmlContent = `
      <html>
        <head>
          <title>REPORTE DE JUSTIFICATIVOS DE INASISTENCIA</title>
          <style>
            body { font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; padding: 40px; color: #222; }
            .header { text-align: left; margin-bottom: 30px; border-bottom: 2px solid #b45309; padding-bottom: 12px; }
            .header h1 { font-size: 18px; font-weight: 900; margin: 0; text-transform: uppercase; color: #b45309; }
            .header p { font-size: 10px; color: #555; margin: 5px 0 0 0; font-family: monospace; }
            table { width: 100%; border-collapse: collapse; margin-top: 20px; }
            th, td { border: 1px solid #ddd; padding: 10px; text-align: left; font-size: 11px; }
            th { background-color: #fffbeb; font-weight: bold; color: #78350f; }
            .footer { margin-top: 60px; text-align: center; font-size: 10px; color: #64748b; border-top: 1px solid #e2e8f0; padding-top: 12px; }
            .stamp-box { margin-top: 50px; display: flex; justify-content: center; }
            .stamp { text-align: center; font-size: 10px; font-weight: bold; border-top: 1.5px solid #000; padding-top: 10px; width: 220px; margin-top: 40px; }
            
            @media print {
              .no-print { display: none !important; }
            }
            .no-print {
              background: #f8fafc;
              padding: 10px 15px;
              border-radius: 8px;
              margin-bottom: 20px;
              border: 1px solid #e2e8f0;
              display: flex;
              justify-content: space-between;
              align-items: center;
              font-size: 11px;
            }
            .no-print span {
              font-weight: bold;
              color: #475569;
            }
            .no-print button {
              padding: 6px 14px;
              font-size: 11px;
              font-weight: bold;
              border-radius: 6px;
              border: 1px solid #cbd5e1;
              background: #ffffff;
              cursor: pointer;
              transition: all 0.1s ease;
            }
            .no-print button:hover {
              background: #f1f5f9;
            }
            .no-print button.primary {
              background: #b45309;
              color: white;
              border-color: #b45309;
              margin-right: 8px;
            }
            .no-print button.primary:hover {
              background: #9a3412;
            }
          </style>
        </head>
        <body>
          <div class="no-print">
            <span>💻 VISTA DE IMPRESIÓN EXTERNA / PDF</span>
            <div>
              <button onclick="window.print()" class="primary">🖨️ Imprimir / Guardar PDF</button>
              <button onclick="window.close()">❌ Cerrar Ventana</button>
            </div>
          </div>

          <div class="header" style="display: flex; justify-content: space-between; align-items: center;">
            <div>
              <h1>REPORTE OFICIAL DE JUSTIFICATIVOS Y EXIMENTES</h1>
              <p>ZENCLASS ERP DE GESTIÓN ESCOLAR &nbsp;|&nbsp; REPOSITORIO DE REGISTRO DE ASISTENCIA INTERNA</p>
              <p>Establecimiento: ${schoolName || 'Establecimiento Educacional'} &nbsp;|&nbsp; Fecha de Generación: ${new Date().toLocaleString('es-CL')}</p>
            </div>
            <div>
              ${printedLogoHTML}
            </div>
          </div>
          
          <table>
            <thead>
              <tr>
                <th>Ficha Alumno</th>
                <th>RUT</th>
                <th>Periodo de Inasistencia</th>
                <th>Causa / Motivo</th>
                <th>Médico / Nº Licencia</th>
                <th>Estado</th>
              </tr>
            </thead>
            <tbody>
              ${filteredJusts.length === 0 ? '<tr><td colspan="6" style="text-align:center; padding: 25px; color: #666;">No hay justificaciones registradas de acuerdo a los criterios de búsqueda filtrados.</td></tr>' : 
                filteredJusts.map(j => `
                  <tr>
                    <td><strong>${j.studentName}</strong></td>
                    <td>${j.rut}</td>
                    <td>${j.absenceDate} al ${j.endDate || j.absenceDate}</td>
                    <td><strong>${j.reason}</strong><br/><small style="color: #666;">${j.details}</small></td>
                    <td>${j.doctorName ? `${j.doctorName} (Lic. ${j.medicalLicenceNumber || 'N/A'})` : 'No aplica'}</td>
                    <td><span style="font-weight: bold; color:${j.status === 'Aprobado' ? '#15803d' : j.status === 'Rechazado' ? '#b91c1c' : '#b45309'}">${j.status}</span></td>
                  </tr>
                `).join('')
              }
            </tbody>
          </table>

          <div class="stamp-box">
            <div class="stamp">
              Firma Inspector General
            </div>
          </div>

          <div class="footer">
            Documento de validación oficial ante la Inspección General y el Ministerio de Educación. ZenClass ERP.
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

  // Filter listings by search terms AND course assigned if Profesor Jefe
  const filteredJusts = justificaciones.filter(j => {
    // If Estudiante, only see justifications of themselves (matching ID or name)
    if (activeRole === 'Estudiante' && activeStudentId) {
      const activeStudentObj = enrollmentList.find(s => s.id === activeStudentId);
      const isMyId = j.studentId === activeStudentId;
      const isMyName = activeStudentObj && j.studentName.toLowerCase() === activeStudentObj.studentName.toLowerCase();
      if (!isMyId && !isMyName) {
        return false;
      }
    }

    // If Profesor, we can only see justifications of students in their assigned grade
    if (activeFilteringGrade) {
      const studentMatch = enrollmentList.find(s => s.id === j.studentId);
      if (!studentMatch || studentMatch.grade !== activeFilteringGrade) {
        return false;
      }
    }

    if (!searchTerm) return true;
    const q = searchTerm.toLowerCase();
    return j.studentName.toLowerCase().includes(q) ||
           j.rut.toLowerCase().includes(q) ||
           j.reason.toLowerCase().includes(q) ||
           (j.doctorName || '').toLowerCase().includes(q);
  });

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-5 text-slate-800 text-xs" id="module-justificativos">
      <div className="flex justify-between items-center border-b pb-3.5 border-slate-100 flex-wrap gap-2 text-slate-800 select-none">
        <div>
          <h3 className="font-black text-slate-900 text-base flex items-center gap-1.5">
            <FileText className="w-5 h-5 text-indigo-650" />
            Registro de Justificativos de Inasistencia
          </h3>
          <p className="text-slate-500 text-xs">
            Gestión de licencias médicas, razones familiares y justificativos de alumnos del establecimiento.
          </p>
          {isProfesor && assignedCourseObj && (
            <p className="inline-block mt-2 bg-indigo-50 text-indigo-800 border border-indigo-200 rounded px-2.5 py-0.5 text-[10px] font-extrabold uppercase font-mono">
              Viendo Curso Jefe: {assignedCourseObj.name}
            </p>
          )}
        </div>
        <div className="flex items-center gap-2">
          {filteredJusts.length > 0 && (
            <button
              type="button"
              onClick={handlePrintJustificativosReport}
              className="px-4 py-2 bg-amber-50 hover:bg-amber-100 text-amber-850 border border-amber-200 font-bold rounded-xl flex items-center gap-1.5 transition-all text-xs cursor-pointer"
            >
              🖨️ Imprimir Reporte de Justificativos
            </button>
          )}
          <button
            onClick={() => {
              setEditId(null);
              setSelectedStudentId('');
              setDetails('');
              setDoctorName('');
              setDoctorRut('');
              setMedicalLicenceNumber('');
              setContactEmailPhone('');
              setShowAddForm(!showAddForm);
            }}
            className="px-4 py-2 bg-indigo-650 hover:bg-indigo-700 text-white font-bold rounded-xl shadow-3xs cursor-pointer flex items-center gap-1.5 transition-all text-xs"
          >
            <Plus className="w-4 h-4 text-white" /> {showAddForm ? 'Cerrar Formulario' : 'Ingresar Justificativo'}
          </button>
        </div>
      </div>

      {showAddForm && (
        <form onSubmit={handleSubmit} className="bg-slate-50/50 p-5 rounded-2xl border border-slate-205 space-y-4 animate-fade-in text-xs text-slate-800">
          <div className="flex justify-between items-center border-b pb-2">
            <span className="font-extrabold text-slate-900 text-xs uppercase tracking-wider">
              {editId ? `📝 Modificar Justificativo para ${justificaciones.find(j => j.id === editId)?.studentName}` : '📋 Redactar Ficha de Justificación Médica'}
            </span>
            <button 
              type="button" 
              onClick={() => {
                setShowAddForm(false);
                setEditId(null);
              }} 
              className="text-slate-400 font-bold hover:text-slate-600"
            >
              ×
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-slate-700 font-bold mb-1">Seleccionar Estudiante *</label>
              <select
                required
                value={selectedStudentId}
                onChange={e => setSelectedStudentId(e.target.value)}
                className="w-full bg-white border border-slate-300 rounded p-2 text-xs font-semibold"
                disabled={!!editId}
              >
                <option value="">-- Elige Estudiante del Listado --</option>
                {filteredStudentsForSelection.map(s => (
                  <option key={s.id} value={s.id}>{s.studentName} ({s.rut}) - {s.grade}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-slate-705 font-bold mb-1">Ausencia Desde *</label>
              <input
                type="date"
                required
                value={absenceDate}
                onChange={e => setAbsenceDate(e.target.value)}
                className="w-full bg-white border rounded p-2 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-slate-705 font-bold mb-1">Ausencia Hasta (Rango de Días)</label>
              <input
                type="date"
                value={endDate}
                onChange={e => setEndDate(e.target.value)}
                className="w-full bg-white border rounded p-2 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-slate-707 font-bold mb-1">Motivo / Categoría *</label>
              <select
                value={reason}
                onChange={e => setReason(e.target.value)}
                className="w-full bg-white border rounded p-2"
              >
                <option value="Médica (Licencia Médica)">Médica (Licencia Médica)</option>
                <option value="Fuerza Mayor / Emergencia Familiar">Fuerza Mayor / Emergencia Familiar</option>
                <option value="Inclemencia Climática">Inclemencia Climática</option>
                <option value="Problema de Traslado / Transporte">Problema de Traslado / Transporte</option>
                <option value="Control de Salud Preventivo">Control de Salud Preventivo</option>
                <option value="Otros Motivos Particulares">Otros Motivos Particulares</option>
              </select>
            </div>
            <div>
              <label className="block text-slate-700 font-bold mb-1">Contacto del Apoderado</label>
              <input
                type="text"
                placeholder="Ej: Correo, Teléfono o Celular"
                value={contactEmailPhone}
                onChange={e => setContactEmailPhone(e.target.value)}
                className="w-full bg-white border rounded p-2"
              />
            </div>
            <div className="flex items-center pt-5">
              <label className="flex items-center space-x-2 font-bold text-slate-705 cursor-pointer">
                <input
                  type="checkbox"
                  checked={tutorSignatureChecked}
                  onChange={e => setTutorSignatureChecked(e.target.checked)}
                  className="w-4 h-4 text-indigo-650"
                />
                <span>✓ Firma o Consentimiento del Apoderado Recibida</span>
              </label>
            </div>
          </div>

          <div className="border-t pt-3.5 space-y-2">
            <span className="font-extrabold text-slate-700 text-[10.5px] uppercase block tracking-wider">Detalles Clínicos / Licencia de Salud (Opcional)</span>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-slate-650 font-bold mb-1">Nombre Médico Tratante</label>
                <input
                  type="text"
                  placeholder="Dr/Dra."
                  value={doctorName}
                  onChange={e => setDoctorName(e.target.value)}
                  className="w-full bg-white border rounded p-2"
                />
              </div>
              <div>
                <label className="block text-slate-650 font-bold mb-1">RUT del Médico</label>
                <input
                  type="text"
                  placeholder="E.g. 15.654.894-K"
                  value={doctorRut}
                  onChange={e => setDoctorRut(e.target.value)}
                  className="w-full bg-white border rounded p-2"
                />
              </div>
              <div>
                <label className="block text-slate-650 font-bold mb-1">Lote / Folio Licencia</label>
                <input
                  type="text"
                  placeholder="Ej: FOL-2026"
                  value={medicalLicenceNumber}
                  onChange={e => setMedicalLicenceNumber(e.target.value)}
                  className="w-full bg-white border rounded p-2"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
            <div className="sm:col-span-8">
              <label className="block text-slate-700 font-bold mb-1">Explicación o Comentarios Complementarios *</label>
              <textarea
                required
                rows={3}
                placeholder="Por favor, consigne el detalle médico o legal de la inasistencia regulatorio..."
                value={details}
                onChange={e => setDetails(e.target.value)}
                className="w-full bg-white border rounded p-2 text-xs leading-relaxed"
              />
            </div>
            
            {/* Drag drop area */}
            <div className="sm:col-span-4">
              <label className="block text-slate-700 font-bold mb-1">Anexo Escaneado (PDF/PNG)</label>
              <div
                onDragEnter={handleDrag}
                onDragOver={handleDrag}
                onDragLeave={handleDrag}
                onDrop={handleDrop}
                className={`border-2 border-dashed rounded-xl p-4 text-center cursor-pointer flex flex-col items-center justify-center h-24 text-[10px] leading-tight ${
                  dragActive ? 'border-indigo-550 bg-indigo-50' : 'border-slate-300 bg-white hover:bg-slate-50'
                }`}
              >
                <Upload className="w-5 h-5 text-slate-400 mb-1" />
                {fileName ? (
                  <span className="text-emerald-700 font-bold line-clamp-1 truncate px-1">{fileName}</span>
                ) : (
                  <span>Suelte el certificado aquí, o <strong className="text-indigo-600">busque localmente</strong></span>
                )}
                <input
                  type="file"
                  onChange={handleFileChange}
                  className="hidden"
                  id="excuse-file-raw"
                />
                <label htmlFor="excuse-file-raw" className="absolute inset-0 cursor-pointer" />
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-2 border-t pt-3">
            <button
              type="button"
              onClick={() => {
                setShowAddForm(false);
                setEditId(null);
              }}
              className="px-4 py-2 bg-slate-100 hover:bg-slate-205 font-bold rounded-lg cursor-pointer transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-indigo-700 hover:bg-indigo-850 text-white font-bold rounded-lg cursor-pointer transition-colors"
            >
              {editId ? 'Guardar Cambios' : 'Registrar Justificativo'}
            </button>
          </div>
        </form>
      )}

      {/* List controls */}
      <div className="relative">
        <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
        <input
          type="text"
          placeholder="Buscar justificativos por RUT o nombre..."
          value={searchTerm}
          onChange={e => setSearchTerm(e.target.value)}
          className="bg-slate-50 border border-slate-200 rounded-lg pl-9 pr-4 py-2 focus:outline-none focus:ring-1 focus:ring-indigo-500 text-xs w-full"
        />
      </div>

      <div className="overflow-x-auto border rounded-xl shadow-3xs">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 text-slate-550 border-b font-extrabold text-[10px] tracking-wide font-mono uppercase">
              <th className="p-3">Estudiante</th>
              <th className="p-3">Ausencia (Fechas)</th>
              <th className="p-3">Motivo / Clínica</th>
              <th className="p-3">Soporte Adjunto</th>
              <th className="p-3 text-center">Estado Auditoría</th>
              <th className="p-3 text-right">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y text-xs text-slate-700 font-medium">
            {filteredJusts.map((item) => (
              <tr key={item.id} className="hover:bg-slate-50/50">
                <td className="p-3">
                  <span className="font-extrabold text-slate-900 block">{item.studentName}</span>
                  <span className="text-[10px] text-slate-450 font-mono">{item.rut}</span>
                </td>
                <td className="p-3 font-mono font-bold text-slate-650">
                  {item.absenceDate}
                  {item.endDate && item.endDate !== item.absenceDate && (
                    <span className="block text-[10px] text-indigo-650 font-sans">al {item.endDate}</span>
                  )}
                </td>
                <td className="p-3 space-y-1 max-w-sm">
                  <span className="font-bold text-indigo-700 block text-[11px]">{item.reason}</span>
                  <p className="text-slate-600 line-clamp-2 leading-tight italic">"{item.details}"</p>
                  {item.doctorName && (
                    <span className="block text-[10px] text-slate-450 font-semibold uppercase">
                      Médico: {item.doctorName} {item.medicalLicenceNumber ? `[LIC: ${item.medicalLicenceNumber}]` : ''}
                    </span>
                  )}
                </td>
                <td className="p-3">
                  {item.documentAttached ? (
                    <span className="text-emerald-700 font-bold flex items-center gap-1.5 underline cursor-pointer hover:text-emerald-800">
                      📎 {item.documentAttached}
                    </span>
                  ) : (
                    <span className="text-slate-400">Sin archivo adjunto</span>
                  )}
                </td>
                <td className="p-3 text-center">
                  <span className={`inline-block px-2.5 py-0.5 rounded text-[10px] font-black uppercase ${
                    item.status === 'Aprobado' 
                      ? 'bg-emerald-50 text-emerald-805 border border-emerald-150' 
                      : item.status === 'Rechazado'
                      ? 'bg-rose-50 text-rose-805 border border-rose-150'
                      : 'bg-amber-50 text-amber-805 border border-amber-150'
                  }`}>
                    {item.status}
                  </span>
                </td>
                <td className="p-3 text-right">
                  <div className="flex justify-end gap-1.5 items-center">
                    {/* Approve / Reject buttons (only for Sostenedor, Director, or UTP) */}
                    {['Sostenedor', 'Director', 'UTP'].includes(activeRole) && item.status === 'Pendiente' && (
                      <>
                        <button
                          onClick={() => handleUpdateStatus(item.id, 'Aprobado')}
                          className="px-2 py-1 bg-emerald-50 text-emerald-705 border border-emerald-150 rounded text-[10px] font-black hover:bg-emerald-100 cursor-pointer"
                        >
                          Aprobar
                        </button>
                        <button
                          onClick={() => handleUpdateStatus(item.id, 'Rechazado')}
                          className="px-2 py-1 bg-rose-50 text-rose-705 border border-rose-150 rounded text-[10px] font-black hover:bg-rose-100 cursor-pointer"
                        >
                          Rechazar
                        </button>
                      </>
                    )}

                    {/* Reopen button (if mistakenly approved or rejected) */}
                    {['Sostenedor', 'Director', 'UTP', 'Inspector', 'Profesor'].includes(activeRole) && item.status !== 'Pendiente' && (
                      <button
                        onClick={() => handleUpdateStatus(item.id, 'Pendiente')}
                        className="px-2 py-1 bg-amber-50 text-amber-705 border border-amber-150 rounded text-[10px] font-black hover:bg-amber-100 cursor-pointer flex items-center gap-1"
                        title="Reabrir trámite (Cambiar a Pendiente)"
                      >
                        <Clock className="w-3 h-3 text-amber-650" />
                        Reabrir
                      </button>
                    )}

                    {/* Edit Option */}
                    {activeRole !== 'Estudiante' && (
                      <button
                        onClick={() => handleEditClick(item)}
                        className="p-1 px-1.5 border hover:bg-slate-100 rounded text-slate-500 flex items-center gap-1 cursor-pointer font-bold text-[10.5px]"
                        title="Editar ficha justificativo"
                      >
                        <Edit className="w-3.5 h-3.5" /> Editar
                      </button>
                    )}

                    {activeRole !== 'Estudiante' && (
                      <button
                        onClick={() => handleDelete(item.id)}
                        className="p-1 text-slate-405 hover:text-rose-650 rounded cursor-pointer"
                        title="Eliminar justificativo"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
            {filteredJusts.length === 0 && (
              <tr>
                <td colSpan={6} className="text-center py-10 text-slate-400">
                  No hay justificativos registrados de alumnos que correspondan al filtro de búsqueda actual.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
