import React, { useState } from 'react';
import { MineducEnrollmentEntry, Worker, AccessLogEntry } from '../types';
import { 
  CreditCard, 
  Scan, 
  CheckCircle, 
  Search, 
  Play, 
  ArrowRight, 
  ShieldAlert, 
  Wifi, 
  Users, 
  Clock, 
  UserCheck, 
  FileText, 
  Bookmark, 
  AlertTriangle 
} from 'lucide-react';

interface AccessControlQRProps {
  enrollmentList: MineducEnrollmentEntry[];
  workers: Worker[];
  accessLogs: AccessLogEntry[];
  onAddAccessLog: (log: Omit<AccessLogEntry, 'id' | 'timestamp'>) => void;
  schoolName?: string;
  activeRole?: string;
  activeStudentId?: string;
  schoolLogo?: string;
}

export default function AccessControlQR({
  enrollmentList,
  workers,
  accessLogs,
  onAddAccessLog,
  schoolName,
  activeRole,
  activeStudentId,
  schoolLogo
}: AccessControlQRProps) {
  const [activeTab, setActiveTab] = useState<'scan' | 'logs'>(() => {
    return activeRole === 'Estudiante' ? 'logs' : 'scan';
  });
  
  // Access state
  const [activeScanType, setActiveScanType] = useState<'Entrada' | 'Salida' | 'Salida Especial'>('Entrada');
  const [scannerMode, setScannerMode] = useState<'Estudiante' | 'Profesor/Funcionario'>('Estudiante');
  const [selectedEntityId, setSelectedEntityId] = useState('');
  const [teachersEnabled, setTeachersEnabled] = useState(true);
  const [scanAnimation, setScanAnimation] = useState(false);
  const [scanResult, setScanResult] = useState<{ status: 'success' | 'error'; message: string } | null>(null);

  // Manual entry states
  const [manualRut, setManualRut] = useState('');
  const [searchNameQuery, setSearchNameQuery] = useState('');
  const [specialExitReason, setSpecialExitReason] = useState('');

  // Logs search term
  const [logSearchQuery, setLogSearchQuery] = useState('');

  // Extended Clinical Access Log Fields
  const isBlankMode = localStorage.getItem('zenclass_official_blank_production_v15');
  
  const availableInspectors = isBlankMode 
    ? workers.filter(w => 
        (w.position || '').toLowerCase().includes('inspect') || 
        (w.position || '').toLowerCase().includes('porter') || 
        (w.position || '').toLowerCase().includes('vigilant') || 
        (w.position || '').toLowerCase().includes('guard') ||
        (w.position || '').toLowerCase().includes('secur')
      ).map(w => `${w.name} (${w.position || 'Funcionario'})`)
    : [
        'Marta Tapia Carrasco (Inspector General)',
        'Carlos Nelson Valdivia (Inspector Patio)',
        'Sebastián Muñoz Reyes (Portero Acceso Norte)',
        'Margarita Salinas (Vigilante General)'
      ];

  const savedAccessPoints = isBlankMode 
    ? (() => {
        try {
          const stored = localStorage.getItem('school_access_points');
          const parsed = stored ? JSON.parse(stored) : [];
          return Array.isArray(parsed) && parsed.length > 0 ? parsed.map((ap: any) => ap.name || ap.description) : [];
        } catch { return []; }
      })()
    : [
        'Portón Principal (Calle Prat)',
        'Portón Norte (Básica)',
        'Acceso Lateral (Gimnasio)',
        'Entrada Auxiliar (Parvulario)'
      ];

  const [selectedInspector, setSelectedInspector] = useState(() => {
    const isBlank = localStorage.getItem('zenclass_official_blank_production_v15');
    if (isBlank) {
      const filtered = workers.filter(w => 
        (w.position || '').toLowerCase().includes('inspect') || 
        (w.position || '').toLowerCase().includes('porter') || 
        (w.position || '').toLowerCase().includes('vigilant') || 
        (w.position || '').toLowerCase().includes('guard') ||
        (w.position || '').toLowerCase().includes('secur')
      );
      if (filtered.length > 0) return `${filtered[0].name} (${filtered[0].position || 'Funcionario'})`;
      return 'Por Sistema (Tótem Biométrico QR)';
    }
    return 'Marta Tapia Carrasco (Inspector General)';
  });

  const [selectedGate, setSelectedGate] = useState(() => {
    const isBlank = localStorage.getItem('zenclass_official_blank_production_v15');
    if (isBlank) {
      try {
        const stored = localStorage.getItem('school_access_points');
        const parsed = stored ? JSON.parse(stored) : [];
        if (Array.isArray(parsed) && parsed.length > 0) return parsed[0].name || parsed[0].description;
      } catch {}
      return 'Sin Portón Configurado';
    }
    return 'Portón Principal (Calle Prat)';
  });

  const [reasonType, setReasonType] = useState('Regular (Jornada General)');
  const [authorizedBy, setAuthorizedBy] = useState('Apoderado Titular');
  const [authorizerName, setAuthorizerName] = useState('');
  const [authorizerDetails, setAuthorizerDetails] = useState('');
  const [selectedGradeFilter, setSelectedGradeFilter] = useState('');

  const handlePrintAccessLogReport = (
    reportType: 'completo' | 'atrasos' | 'salidas' | 'salidas-especiales' | 'curso',
    gradeFilter?: string
  ) => {
    const filtered = accessLogs.filter(log => {
      if (reportType === 'completo') {
        return true;
      } else if (reportType === 'atrasos') {
        return log.status === 'Atrasado' || log.status === 'Atraso Justificado';
      } else if (reportType === 'salidas') {
        return log.action === 'Salida';
      } else if (reportType === 'salidas-especiales') {
        return log.action === 'Salida Especial';
      } else if (reportType === 'curso') {
        return gradeFilter ? log.gradeOrDept === gradeFilter : true;
      }
      return true;
    });

    const reportTitle = reportType === 'completo'
      ? 'REPORTE GENERAL DE ACCESO (INGRESOS Y EGRESOS)'
      : reportType === 'atrasos' 
      ? 'REPORTE OFICIAL DE INGRESO CON ATRASOS' 
      : reportType === 'salidas' 
      ? 'REPORTE OFICIAL DE SALIDAS DEL ESTABLECIMIENTO'
      : reportType === 'salidas-especiales'
      ? 'REPORTE OFICIAL DE SALIDAS ESPECIALES INDIVIDUALES'
      : `REPORTE OFICIAL DE TRÁNSITO POR CURSO: ${gradeFilter || 'General'}`;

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
          <title>${reportTitle}</title>
          <style>
            body { font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; padding: 40px; color: #222; }
            .header { text-align: left; margin-bottom: 30px; border-bottom: 2px solid #1a365d; padding-bottom: 12px; }
            .header h1 { font-size: 16px; font-weight: 900; margin: 0; text-transform: uppercase; color: #1a365d; }
            .header p { font-size: 10px; color: #555; margin: 5px 0 0 0; font-family: monospace; }
            table { width: 100%; border-collapse: collapse; margin-top: 20px; }
            th, td { border: 1px solid #ddd; padding: 8px 10px; text-align: left; font-size: 10.5px; }
            th { background-color: #f8fafc; font-weight: bold; color: #334155; text-transform: uppercase; font-size: 9.5px; }
            .footer { margin-top: 60px; text-align: center; font-size: 9px; color: #64748b; border-top: 1px solid #e2e8f0; padding-top: 12px; }
            .stamp-box { margin-top: 50px; display: flex; justify-content: space-between; }
            .stamp { text-align: center; font-size: 9px; font-weight: bold; border-top: 1.5px solid #000; padding-top: 10px; width: 220px; margin-top: 40px; }
            .badge { display: inline-block; padding: 2px 5px; border-radius: 3px; font-size: 9px; font-weight: bold; text-transform: uppercase; }
            .badge-in { background-color: #e6f4ea; color: #137333; }
            .badge-out { background-color: #f1f3f4; color: #3c4043; }
            .badge-spec { background-color: #fef7e0; color: #b06000; }
          </style>
        </head>
        <body>
          <div class="header" style="display: flex; justify-content: space-between; align-items: center;">
            <div>
              <h1>${reportTitle}</h1>
              <p>ZENCLASS ERP ESCOLAR CENTRALIZADO &nbsp;|&nbsp; CONTROL DE ACCESO FORENSE CHILE</p>
              <p>Establecimiento: ${schoolName || 'Establecimiento Educacional'} &nbsp;|&nbsp; Fecha de Generación: ${new Date().toLocaleString('es-CL')}</p>
            </div>
            <div>
              ${printedLogoHTML}
            </div>
          </div>
          
          <table>
            <thead>
              <tr>
                <th>Miembro</th>
                <th>RUT</th>
                <th>Curso / Depto</th>
                <th>Acción / Motivo</th>
                <th>Fecha y Hora</th>
                <th>Portón/Acceso</th>
                <th>Inspector/Portero</th>
                <th>Autorizado por / Acompañante</th>
              </tr>
            </thead>
            <tbody>
              ${filtered.length === 0 ? '<tr><td colspan="8" style="text-align:center; padding: 25px; color: #666;">No se registran operaciones en esta categoría para el periodo seleccionado.</td></tr>' : 
                filtered.map(log => {
                  let badgeClass = 'badge-out';
                  if (log.action === 'Entrada') badgeClass = 'badge-in';
                  if (log.action === 'Salida Especial') badgeClass = 'badge-spec';

                  const authStr = log.authorizedBy && log.authorizedBy !== 'N/A'
                    ? `${log.authorizedBy} ${log.authorizerName ? `(${log.authorizerName})` : ''} ${log.authorizerDetails ? `- ${log.authorizerDetails}` : ''}`
                    : 'N/A';

                  return `
                    <tr>
                      <td><strong>${log.name}</strong></td>
                      <td>${log.rut || 'N/A'}</td>
                      <td>${log.gradeOrDept}</td>
                      <td>
                        <span class="badge ${badgeClass}">${log.action}</span>
                        <div style="font-size: 9px; color: #555; margin-top: 2px;">
                          ${log.reasonType || 'N/A'} ${log.specialExitReason ? ` - "${log.specialExitReason}"` : ''}
                        </div>
                      </td>
                      <td style="font-family: monospace;">${new Date(log.timestamp).toLocaleString('es-CL')}</td>
                      <td>${log.gate || 'Portón Principal'}</td>
                      <td>${log.responsibleInspector || 'Por Sistema/Tótem'}</td>
                      <td>${authStr}</td>
                    </tr>
                  `;
                }).join('')
              }
            </tbody>
          </table>

          <div class="stamp-box">
            <div class="stamp">
              Firma Encargado Control Acceso
            </div>
            <div class="stamp">
              Timbre Dirección Académica
            </div>
          </div>

          <div class="footer">
            Documento emitido y validado digitalmente por el ERP Escolar de ZenClass. El presente log cumple con las circulares instructivas de la Superintendencia de Educación sobre asistencia diaria.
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

  // Trigger registration helper
  const registerMark = (entity: { id: string; name: string; rut: string; extra: string }) => {
    let status: 'A Tiempo' | 'Atraso Justificado' | 'Atrasado' | 'Salida Autorizada' = 'A Tiempo';
    const currentHour = new Date().getHours();
    
    if (activeScanType === 'Entrada') {
      status = currentHour < 8 ? 'A Tiempo' : 'Atrasado';
    } else if (activeScanType === 'Salida Especial') {
      status = 'Salida Autorizada';
    }

    onAddAccessLog({
      name: entity.name,
      rut: entity.rut,
      type: scannerMode,
      gradeOrDept: entity.extra,
      action: activeScanType,
      status,
      specialExitReason: activeScanType === 'Salida Especial' ? (specialExitReason || 'Retiro autorizado personal' ) : undefined,
      reasonType: reasonType,
      gate: selectedGate,
      responsibleInspector: selectedInspector,
      authorizedBy: activeScanType === 'Entrada' ? 'N/A' : authorizedBy,
      authorizerName: activeScanType === 'Entrada' ? undefined : (authorizerName || undefined),
      authorizerDetails: activeScanType === 'Entrada' ? undefined : (authorizerDetails || undefined)
    });

    setScanResult({
      status: 'success',
      message: `¡Registro Exitoso! ${entity.name} (${entity.rut}) - ${activeScanType} (${status})`
    });

    // Reset student-specific release fields but keep inspector/gate/reason
    setManualRut('');
    setSelectedEntityId('');
    setSearchNameQuery('');
    setSpecialExitReason('');
    setAuthorizerName('');
    setAuthorizerDetails('');
    
    setTimeout(() => {
      setScanResult(null);
    }, 5000);
  };

  // Simulate scanning via dropdown selection
  const handleSimulateScan = () => {
    if (!selectedEntityId) {
      alert('Por favor elija un miembro para probar la lectura del código QR.');
      return;
    }

    setScanAnimation(true);
    setScanResult(null);

    setTimeout(() => {
      setScanAnimation(false);
      let entity: { id: string; name: string; rut: string; extra: string } | null = null;

      if (scannerMode === 'Estudiante') {
        const student = enrollmentList.find(s => s.id === selectedEntityId);
        if (student) {
          entity = {
            id: student.id,
            name: student.studentName,
            rut: student.rut,
            extra: student.grade || 'Grado no registrado'
          };
        }
      } else {
        const worker = workers.find(w => w.id === selectedEntityId);
        if (worker) {
          entity = {
            id: worker.id,
            name: worker.name,
            rut: worker.rut,
            extra: worker.department || 'Pedagogía'
          };
        }
      }

      if (entity) {
        registerMark(entity);
      } else {
        setScanResult({
          status: 'error',
          message: 'Error de coincidencia en base de datos. Credencial no válida.'
        });
      }
    }, 1000);
  };

  // Manual Ingestion by RUT
  const handleRutSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualRut.trim()) return;

    setScanAnimation(true);
    setTimeout(() => {
      setScanAnimation(false);
      let foundEntity: { id: string; name: string; rut: string; extra: string } | null = null;
      const normalizedRut = manualRut.replace(/\./g, '').replace(/-/g, '').trim().toLowerCase();

      if (scannerMode === 'Estudiante') {
        const student = enrollmentList.find(s => {
          const sRut = s.rut.replace(/\./g, '').replace(/-/g, '').trim().toLowerCase();
          return sRut === normalizedRut;
        });
        if (student) {
          foundEntity = {
            id: student.id,
            name: student.studentName,
            rut: student.rut,
            extra: student.grade || '1° Básico'
          };
        }
      } else {
        const worker = workers.find(w => {
          const wRut = w.rut.replace(/\./g, '').replace(/-/g, '').trim().toLowerCase();
          return wRut === normalizedRut;
        });
        if (worker) {
          foundEntity = {
            id: worker.id,
            name: worker.name,
            rut: worker.rut,
            extra: worker.department || 'Servicio'
          };
        }
      }

      if (foundEntity) {
        registerMark(foundEntity);
      } else {
        setScanResult({
          status: 'error',
          message: `RUT "${manualRut}" no encontrado para el rol de ${scannerMode}. Re-intente o registre su matrícula.`
        });
      }
    }, 800);
  };

  // Filter students/workers for search-by-name selection
  const filteredEntitiesByName = (scannerMode === 'Estudiante' ? enrollmentList : workers).filter(item => {
    const name = scannerMode === 'Estudiante' ? (item as MineducEnrollmentEntry).studentName : (item as Worker).name;
    return name.toLowerCase().includes(searchNameQuery.toLowerCase());
  });

  return (
    <div className="space-y-6" id="module-access-control-parent">
      
      {/* Submodule Header Tabs */}
      <div className="bg-white text-slate-900 rounded-xl p-2.5 flex flex-wrap gap-2 items-center justify-between border border-violet-100 shadow-sm">
        <div className="flex items-center space-x-2 px-3">
          <Scan className="w-5 h-5 text-violet-600" />
          <span className="font-extrabold text-sm tracking-tight text-slate-900 uppercase">Módulo de Control de Accesos y Credenciales</span>
        </div>
        <div className="flex space-x-1.5">
          {activeRole !== 'Estudiante' && (
            <button
              onClick={() => setActiveTab('scan')}
              className={`px-3 py-1.5 text-xs font-bold rounded-lg cursor-pointer transition-all ${
                activeTab === 'scan' ? 'bg-violet-600 text-white shadow-sm' : 'hover:bg-slate-100 text-slate-600'
              }`}
            >
              🔌 Terminal de Marcaje
            </button>
          )}
          <button
            onClick={() => setActiveTab('logs')}
            className={`px-3 py-1.5 text-xs font-bold rounded-lg cursor-pointer transition-all ${
              activeTab === 'logs' ? 'bg-violet-600 text-white shadow-sm' : 'hover:bg-slate-100 text-slate-600'
            }`}
          >
            📋 Log Clínico de Entradas/Salidas
          </button>
        </div>
      </div>

      {activeTab === 'scan' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-fade-in">
          
          {/* Laser Scanning Device Simulator */}
          <div className="lg:col-span-5 bg-white rounded-xl border border-violet-100 p-5 shadow-sm space-y-4">
            <div className="flex justify-between items-center pb-2 border-b border-slate-100">
              <h3 className="font-extrabold text-slate-900 text-xs uppercase tracking-wider">
                Terminal Óptico de Lectura
              </h3>
              <span className="flex items-center text-[10px] text-emerald-700 bg-emerald-50 border border-emerald-100 rounded px-1.5 py-0.5 font-bold animate-pulse gap-1">
                <Wifi className="w-3.5 h-3.5 animate-pulse text-emerald-600" /> TERMINAL ONLINE
              </span>
            </div>

            {/* Simulated Live Reader Box */}
            <div className="relative w-full h-64 bg-slate-950 rounded-2xl flex flex-col items-center justify-center overflow-hidden border border-slate-800">
              {/* Grid overlay */}
              <div className="absolute inset-0 opacity-10" 
                   style={{ 
                     backgroundImage: 'linear-gradient(rgba(18, 140, 126, 0.4) 1px, transparent 1px), linear-gradient(90deg, rgba(18, 140, 126, 0.4) 1px, transparent 1px)',
                     backgroundSize: '18px 18px'
                   }} 
              />

              {/* Laser Line */}
              <div className={`absolute left-0 w-full h-[4px] bg-indigo-500 shadow-md shadow-indigo-500/50 z-20 ${
                scanAnimation ? 'animate-[bounce_0.8s_infinite]' : 'top-1/2'
              }`} />

              <div className="absolute top-6 left-6 w-6 h-6 border-t-4 border-l-4 border-sky-400 rounded-tl-sm" />
              <div className="absolute top-6 right-6 w-6 h-6 border-t-4 border-r-4 border-sky-400 rounded-tr-sm" />
              <div className="absolute bottom-6 left-6 w-6 h-6 border-b-4 border-l-4 border-sky-400 rounded-bl-sm" />
              <div className="absolute bottom-6 right-6 w-6 h-6 border-b-4 border-r-4 border-sky-400 rounded-br-sm" />

              <div className="text-center space-y-2 z-10 p-4">
                {scanAnimation ? (
                  <div className="space-y-1 animate-pulse">
                    <Scan className="w-10 h-10 text-sky-400 animate-spin mx-auto" />
                    <span className="text-[10px] font-mono tracking-widest text-sky-305 font-bold block uppercase">
                      Procesando ID...
                    </span>
                  </div>
                ) : scanResult ? (
                  <div className={`p-3 rounded-lg space-y-1 max-w-[280px] border ${
                    scanResult.status === 'success' 
                      ? 'bg-emerald-950/90 text-emerald-300 border-emerald-800' 
                      : 'bg-rose-950/90 text-rose-300 border-rose-800'
                  }`}>
                    <CheckCircle className={`w-8 h-8 mx-auto ${scanResult.status === 'success' ? 'text-emerald-400' : 'text-rose-400'}`} />
                    <p className="text-[11px] font-semibold leading-relaxed">{scanResult.message}</p>
                  </div>
                ) : (
                  <div className="space-y-1 text-slate-400">
                    <Scan className="w-10 h-10 text-slate-600 mx-auto" />
                    <p className="text-[10px] font-mono tracking-wide uppercase font-bold text-slate-500">
                      Enfoque Código QR / Barra
                    </p>
                    <p className="text-[9px] text-slate-600 leading-tight">
                      La cámara detecta ingresos y alimenta el Libro de Asistencia mensual.
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Mode selection panel */}
            <div className="bg-slate-50 border border-slate-100 p-3.5 rounded-xl space-y-3 text-xs text-slate-800 font-sans">
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-700">Acceso Docentes / Personal</span>
                <button
                  type="button"
                  onClick={() => {
                    setTeachersEnabled(!teachersEnabled);
                    if (teachersEnabled) setScannerMode('Estudiante');
                  }}
                  className={`px-3 py-1 text-[11px] font-bold rounded-lg transition-colors cursor-pointer ${
                    teachersEnabled 
                      ? 'bg-violet-50 text-violet-700 border border-violet-100' 
                      : 'bg-slate-100 text-slate-600 border'
                  }`}
                >
                  {teachersEnabled ? 'Habilitado ✓' : 'Inactivo'}
                </button>
              </div>

              <div className="border-t border-slate-200 pt-3 space-y-2">
                <label className="block font-bold text-slate-600 text-[11px] uppercase tracking-wider">Tipo de Marcaje ERP</label>
                <div className="grid grid-cols-3 gap-1.5">
                  {(['Entrada', 'Salida', 'Salida Especial'] as const).map(action => (
                    <button
                      key={action}
                      type="button"
                      onClick={() => {
                        setActiveScanType(action);
                        // Sensible default reasons
                        if (action === 'Entrada') {
                          setReasonType('Regular (Jornada General)');
                        } else {
                          setReasonType('Fin de Jornada Oficial');
                        }
                      }}
                      className={`py-2 px-1 text-[10px] font-black rounded-lg border text-center transition-all cursor-pointer ${
                        activeScanType === action
                          ? 'bg-violet-600 text-white border-violet-600 shadow-sm'
                          : 'bg-white hover:bg-slate-50 text-slate-600 border-slate-200'
                      }`}
                    >
                      {action}
                    </button>
                  ))}
                </div>
              </div>

              {activeScanType === 'Salida Especial' && (
                <div className="border-t border-slate-200 pt-3.5 space-y-1.5 animate-fade-in">
                  <label className="block font-bold text-slate-700 text-[10.5px]">Descripción Breve Motivo *</label>
                  <input
                    type="text"
                    required
                    placeholder="Ej: Odontológica, Citatorio, Certamen..."
                    value={specialExitReason}
                    onChange={e => setSpecialExitReason(e.target.value)}
                    className="w-full bg-white border border-slate-200 rounded p-2 focus:outline-none focus:ring-1 focus:ring-violet-500 text-xs"
                  />
                </div>
              )}
            </div>

            {/* Parámetros del Tránsito */}
            <div className="bg-slate-50 border border-slate-100 p-3.5 rounded-xl space-y-3 text-xs text-slate-800 font-sans shadow-sm">
              <span className="text-[10px] uppercase font-black text-slate-500 font-mono tracking-wider block border-b border-slate-100 pb-1">
                🛡️ Trazabilidad y Seguridad de Acceso
              </span>

              {/* Inspector/Portero */}
              <div className="space-y-1">
                <label className="block font-bold text-slate-700 text-[10.5px]">Inspector o Portero Responsable</label>
                <select
                  value={selectedInspector}
                  onChange={e => setSelectedInspector(e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded p-1.5 text-xs text-slate-800 focus:ring-1 focus:ring-violet-500 outline-none cursor-pointer"
                >
                  {availableInspectors.map(name => (
                    <option key={name} value={name}>{name}</option>
                  ))}
                  <option value="Por Sistema (Tótem Biométrico QR)">Por Sistema (Tótem Biométrico / Tótem QR)</option>
                  {availableInspectors.length === 0 && (
                    <option value="" disabled>⚠️ No hay inspectores creados en el ERP</option>
                  )}
                </select>
              </div>

              {/* Puerta/Portón */}
              <div className="space-y-1">
                <label className="block font-bold text-slate-700 text-[10.5px]">Acceso / Portón Utilizado</label>
                <select
                  value={selectedGate}
                  onChange={e => setSelectedGate(e.target.value)}
                  className="w-full bg-white border border-slate-300 rounded p-1.5 text-xs text-slate-800 focus:ring-1 focus:ring-indigo-500 outline-none cursor-pointer"
                >
                  {savedAccessPoints.map(name => (
                    <option key={name} value={name}>{name}</option>
                  ))}
                  {savedAccessPoints.length === 0 && (
                    <option value="Sin Portón Configurado" disabled>⚠️ No hay portones configurados en el ERP</option>
                  )}
                </select>
              </div>

              {/* Motivo de Movimiento */}
              <div className="space-y-1">
                <label className="block font-bold text-slate-700 text-[10.5px]">Causa / Sub-Categoría de Tránsito</label>
                <select
                  value={reasonType}
                  onChange={e => setReasonType(e.target.value)}
                  className="w-full bg-white border border-slate-300 rounded p-1.5 text-xs text-slate-800 focus:ring-1 focus:ring-indigo-500 outline-none cursor-pointer"
                >
                  {activeScanType === 'Entrada' ? (
                    <>
                      <option value="Regular (Jornada General)">Regular (Jornada General)</option>
                      <option value="Estándar Tardío (Atraso Regular)">Estándar Tardío (Atraso Regular)</option>
                      <option value="Atraso Climático / Transporte">Atraso Climático / Transporte</option>
                      <option value="Ingreso Escollera / Media Jornada">Ingreso Escollera / Media Jornada</option>
                      <option value="Atraso Justificado por Apoderado">Atraso Justificado por Apoderado</option>
                    </>
                  ) : (
                    <>
                      <option value="Fin de Jornada Oficial">Fin de Jornada Oficial</option>
                      <option value="Retiro de Almuerzo autorizado">Retiro de Almuerzo autorizado</option>
                      <option value="Salida Pedagógica / Extraescolar">Salida Pedagógica / Extraescolar</option>
                      <option value="Cita / Tratamiento Médico">Cita / Tratamiento Médico</option>
                      <option value="Urgencia Familiar Extraordinaria">Urgencia Familiar Extraordinaria</option>
                      <option value="Retiro por Malestar Físico (Enfermería)">Retiro por Malestar Físico (Enfermería)</option>
                      <option value="Suspensión Conductual Convivencia">Suspensión Conductual Convivencia</option>
                      <option value="Salida No Autorizada / Fuga">Salida No Autorizada / Fuga</option>
                    </>
                  )}
                </select>
              </div>

              {/* release/apoderado authorization details - only write for outputs */}
              {activeScanType !== 'Entrada' && (
                <div className="border-t border-slate-200 pt-3.5 space-y-3 text-left">
                  <span className="text-[10px] uppercase font-extrabold text-indigo-700 font-mono tracking-wider block">
                    👤 Registro de Firma / Apoderado
                  </span>

                  <div className="space-y-1">
                    <label className="block text-slate-700 text-[10px] font-bold uppercase">Persona autorizante</label>
                    <div className="grid grid-cols-4 gap-1">
                      {(['Apoderado Titular', 'Apoderado Suplente', 'Otro Autorizado', 'N/A'] as const).map(role => (
                        <button
                          key={role}
                          type="button"
                          onClick={() => setAuthorizedBy(role)}
                          className={`py-1 px-0.5 text-[9px] font-black rounded border text-center transition-all cursor-pointer ${
                            authorizedBy === role
                              ? 'bg-indigo-600 text-white border-indigo-650'
                              : 'bg-white hover:bg-slate-100 text-slate-600 border-slate-200'
                          }`}
                        >
                          {role === 'Apoderado Titular' ? 'Titular' : role === 'Apoderado Suplente' ? 'Suplente' : role === 'Otro Autorizado' ? 'Otro' : 'S/A'}
                        </button>
                      ))}
                    </div>
                  </div>

                  {authorizedBy !== 'N/A' && (
                    <div className="space-y-2.5 animate-fade-in">
                      <div className="space-y-1">
                        <label className="block text-slate-650 font-bold text-[10px]">Nombre Adulto Responsable</label>
                        <input
                          type="text"
                          placeholder="Ej: María José Carrasco"
                          value={authorizerName}
                          onChange={e => setAuthorizerName(e.target.value)}
                          className="w-full bg-white border border-slate-300 rounded p-1.5 text-xs text-slate-800 outline-none focus:border-indigo-500"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="block text-slate-650 font-bold text-[10px]">Detalle (RUT / Fono / Parentesco)</label>
                        <input
                          type="text"
                          placeholder="Ej: RUT 12.345.678-9 (Madre / +569...)"
                          value={authorizerDetails}
                          onChange={e => setAuthorizerDetails(e.target.value)}
                          className="w-full bg-white border border-slate-300 rounded p-1.5 text-xs text-slate-800 outline-none focus:border-indigo-500"
                        />
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Form manual entries & search-by-name / Testing */}
          <div className="lg:col-span-7 bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-5">
            <div>
              <h3 className="font-extrabold text-slate-800 text-base mb-1">
                Ingreso Manual y Registro de Acceso
              </h3>
              <p className="text-slate-550 text-xs leading-relaxed">
                Permita registrar de forma directa utilizando RUT de matrícula, buscando por listado de nombres, o realizando lecturas del carné QR.
              </p>
            </div>

            {/* Scanner selector */}
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  setScannerMode('Estudiante');
                  setSelectedEntityId('');
                }}
                className={`py-2 px-3 rounded-lg text-xs font-bold border transition-all cursor-pointer ${
                  scannerMode === 'Estudiante'
                    ? 'bg-slate-900 text-white border-slate-900 shadow-sm'
                    : 'bg-white hover:bg-slate-50 text-slate-600 border-slate-200'
                }`}
              >
                👥 Estudiante (Colegiatura)
              </button>
              <button
                type="button"
                disabled={!teachersEnabled}
                onClick={() => {
                  setScannerMode('Profesor/Funcionario');
                  setSelectedEntityId('');
                }}
                className={`py-2 px-3 rounded-lg text-xs font-bold border transition-all cursor-pointer ${
                  !teachersEnabled ? 'opacity-50 cursor-not-allowed' : ''
                } ${
                  scannerMode === 'Profesor/Funcionario'
                    ? 'bg-slate-900 text-white border-slate-900 shadow-sm'
                    : 'bg-white hover:bg-slate-50 text-slate-600 border-slate-200'
                }`}
              >
                💼 Funcionario / Profesor
              </button>
            </div>

            {/* Ingestion 1: By RUT */}
            <form onSubmit={handleRutSubmit} className="bg-slate-50 p-4 rounded-xl border border-slate-100 space-y-2">
              <span className="text-[10px] uppercase font-bold text-slate-500 font-mono tracking-wider block">Método A: Ingresar por RUN / RUT chileno</span>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Ej: 21.325.412-K"
                  value={manualRut}
                  onChange={e => setManualRut(e.target.value)}
                  className="bg-white border border-slate-200 rounded p-2 text-xs flex-grow focus:outline-none focus:ring-1 focus:ring-violet-500 font-mono"
                />
                <button
                  type="submit"
                  className="bg-violet-600 hover:bg-violet-700 text-white font-bold text-xs px-4 py-2 rounded-lg transition-colors cursor-pointer"
                >
                  Confirmar Marcaje
                </button>
              </div>
            </form>

            {/* Ingestion 2: By Name */}
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 space-y-2">
              <span className="text-[10px] uppercase font-bold text-slate-500 font-mono tracking-wider block">Método B: Marcaje rápido buscando por Nombre</span>
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  placeholder={`Buscar ${scannerMode === 'Estudiante' ? 'estudiante' : 'funcionario'}...`}
                  value={searchNameQuery}
                  onChange={e => setSearchNameQuery(e.target.value)}
                  className="bg-white border border-slate-200 rounded-lg pl-9 pr-4 py-1.5 focus:outline-none focus:ring-1 focus:ring-violet-500 text-xs w-full"
                />
              </div>

              {searchNameQuery.trim() && (
                <div className="bg-white border border-slate-100 rounded-lg max-h-36 overflow-y-auto text-xs divide-y">
                  {filteredEntitiesByName.length === 0 ? (
                    <div className="p-3 text-slate-400 text-center">No se encontraron coincidencias.</div>
                  ) : (
                    filteredEntitiesByName.map((item: any) => {
                      const rut = item.rut;
                      const name = scannerMode === 'Estudiante' ? item.studentName : item.name;
                      const subtitle = scannerMode === 'Estudiante' ? (item.grade || '1° Básico') : (item.department || 'Pedagogía');
                      return (
                        <div
                          key={item.id}
                          onClick={() => {
                            registerMark({ id: item.id, name, rut, extra: subtitle });
                          }}
                          className="p-2 hover:bg-violet-50 text-slate-800 cursor-pointer flex justify-between items-center"
                        >
                          <div>
                            <span className="font-bold">{name}</span>
                            <span className="text-[10px] text-slate-500 ml-2 font-mono">({rut})</span>
                          </div>
                          <span className="text-[9px] font-semibold bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded uppercase">
                            {subtitle}
                          </span>
                        </div>
                      );
                    })
                  )}
                </div>
              )}
            </div>

            {/* Ingestion 3: QR card reader test choice */}
            <div className="bg-violet-50 p-4 rounded-xl border border-violet-100 space-y-3">
              <span className="text-[10px] uppercase font-bold text-violet-700 font-mono tracking-wider block">Método C: Probar aproximación/test del código QR</span>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <div className="sm:col-span-2">
                  <select
                    value={selectedEntityId}
                    onChange={e => setSelectedEntityId(e.target.value)}
                    className="w-full bg-white border border-slate-200 rounded p-2 text-xs"
                  >
                    <option value="">-- Seleccionar de base activa --</option>
                    {scannerMode === 'Estudiante' ? (
                      enrollmentList.filter(s => s.status === 'Vigente').map(s => (
                        <option key={s.id} value={s.id}>{s.studentName} ({s.rut}) - {s.grade || 'Sin curso'}</option>
                      ))
                    ) : (
                      workers.filter(w => w.status === 'Activo').map(w => (
                        <option key={w.id} value={w.id}>{w.name} ({w.rut}) - {w.role}</option>
                      ))
                    )}
                  </select>
                </div>
                <button
                  type="button"
                  onClick={handleSimulateScan}
                  className="bg-violet-600 hover:bg-violet-700 text-white font-bold text-xs p-2 rounded-lg flex items-center justify-center gap-1 cursor-pointer transition-colors shadow-sm"
                >
                  <Play className="w-4 h-4" /> Escanear de Prueba
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'logs' && (
        <div className="bg-white rounded-xl border border-slate-205 p-5 shadow-xs text-xs animate-fade-in space-y-4">
          <div className="flex flex-col lg:flex-row justify-between lg:items-center gap-3 border-b pb-3.5">
            <div>
              <h3 className="font-extrabold text-slate-800 text-base">📊 Log Clínico de Entradas/Salidas</h3>
              <p className="text-slate-500 text-xs">Historial forense diario con firma de apoderados, puertas de tránsito y validación de inspectores.</p>
              
              {/* Acciones de reporte mejorados */}
              <div className="mt-3.5 flex flex-wrap gap-2 select-none items-center">
                <button
                  type="button"
                  onClick={() => handlePrintAccessLogReport('completo')}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white font-black px-3 py-1.5 rounded-lg transition-colors cursor-pointer text-[10px] uppercase tracking-wider flex items-center gap-1 shadow-2xs"
                >
                  🖨️ Acceso General
                </button>
                <button
                  type="button"
                  onClick={() => handlePrintAccessLogReport('atrasos')}
                  className="bg-rose-50 hover:bg-rose-100 text-rose-800 font-bold px-3 py-1.5 rounded-lg border border-rose-200 transition-colors cursor-pointer text-[10px] uppercase tracking-wider flex items-center gap-1"
                >
                  🖨️ Reporte Atrasos
                </button>
                <button
                  type="button"
                  onClick={() => handlePrintAccessLogReport('salidas')}
                  className="bg-slate-105 hover:bg-slate-200 text-slate-800 font-bold px-3 py-1.5 rounded-lg border border-slate-300 transition-colors cursor-pointer text-[10px] uppercase tracking-wider flex items-center gap-1"
                >
                  🖨️ Reporte Salidas
                </button>
                <button
                  type="button"
                  onClick={() => handlePrintAccessLogReport('salidas-especiales')}
                  className="bg-amber-50 hover:bg-amber-100 text-amber-805 font-bold px-3 py-1.5 rounded-lg border border-amber-200 transition-colors cursor-pointer text-[10px] uppercase tracking-wider flex items-center gap-1"
                >
                  🖨️ Reporte Salidas Esp.
                </button>

                <div className="flex items-center gap-1.5 bg-slate-50 border rounded-lg px-2 py-1.5">
                  <span className="text-[9.5px] text-slate-500 font-black uppercase">Filtrar Curso:</span>
                  <select
                    value={selectedGradeFilter}
                    onChange={e => setSelectedGradeFilter(e.target.value)}
                    className="bg-white border border-slate-300 rounded text-[10px] px-1 py-0.5 outline-none font-bold text-slate-700"
                  >
                    <option value="">-- Escoger --</option>
                    {(() => {
                      const period = localStorage.getItem('selected_period') || '2026';
                      const rawCourses = localStorage.getItem(`school_courses_${period}`) || localStorage.getItem('school_courses');
                      const parsedCourses = rawCourses ? JSON.parse(rawCourses) : [];
                      const configuredGrades = Array.isArray(parsedCourses) ? parsedCourses.map((c: any) => c.name).filter(Boolean) : [];
                      return configuredGrades.sort().map(grade => (
                        <option key={grade} value={grade}>{grade}</option>
                      ));
                    })()}
                  </select>
                  <button
                    type="button"
                    disabled={!selectedGradeFilter}
                    onClick={() => handlePrintAccessLogReport('curso', selectedGradeFilter)}
                    className={`font-black px-2 py-0.5 rounded text-[10px] uppercase transition-all ${
                      selectedGradeFilter
                        ? 'bg-blue-600 hover:bg-blue-700 text-white cursor-pointer shadow-3xs'
                        : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                    }`}
                  >
                    🖨️ Imprimir Curso
                  </button>
                </div>
              </div>
            </div>
            <div className="relative max-w-xs self-end">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Filtrar por RUT, nombre, inspector..."
                value={logSearchQuery}
                onChange={e => setLogSearchQuery(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 rounded-lg pl-9 pr-3 py-1.5 focus:outline-none text-xs"
              />
            </div>
          </div>
 
          <div className="overflow-x-auto border border-violet-100 rounded-xl shadow-sm">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-violet-50 text-slate-600 border-b border-violet-100 font-bold font-mono text-[10.5px] uppercase">
                  <th className="p-3">Miembro</th>
                  <th className="p-3">Datos Org / Nivel</th>
                  <th className="p-3">Operación / Causa</th>
                  <th className="p-3">Ubicación / Portero</th>
                  <th className="p-3">Autorización Retiro</th>
                  <th className="p-3">Fecha y Estado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-violet-50 text-slate-700 font-medium text-xs">
                {accessLogs
                  .filter(log => {
                    if (activeRole === 'Estudiante' && activeStudentId) {
                      const studentObj = enrollmentList.find(s => s.id === activeStudentId);
                      if (studentObj) {
                        const sName = studentObj.studentName.toLowerCase();
                        if (!log.name.toLowerCase().includes(sName) && !sName.includes(log.name.toLowerCase())) {
                          return false;
                        }
                      } else {
                        return false;
                      }
                    }
                    if (!logSearchQuery) return true;
                    const q = logSearchQuery.toLowerCase();
                    return log.name.toLowerCase().includes(q) || 
                           (log.rut || '').toLowerCase().includes(q) || 
                           log.gradeOrDept.toLowerCase().includes(q) ||
                           log.action.toLowerCase().includes(q) ||
                           (log.responsibleInspector || '').toLowerCase().includes(q) ||
                           (log.gate || '').toLowerCase().includes(q);
                  })
                  .map((log) => (
                    <tr key={log.id} className="hover:bg-violet-50/50 transition-colors">
                      <td className="p-3">
                        <span className="font-extrabold text-slate-950 block">{log.name}</span>
                        <span className="text-[10px] text-slate-500 font-mono block mt-0.5">{log.rut || 'RUT No Registrado'}</span>
                      </td>
                      <td className="p-3">
                        <span className="font-semibold text-slate-700 block">{log.gradeOrDept}</span>
                        <span className="text-[9.5px] uppercase font-bold text-slate-500 block mt-0.5">{log.type}</span>
                      </td>
                      <td className="p-3">
                        <span className={`px-2 py-0.5 rounded-full font-black text-[9.5px] border uppercase ${
                          log.action === 'Entrada' 
                            ? 'bg-emerald-50 text-emerald-800 border-emerald-100'
                            : log.action === 'Salida'
                            ? 'bg-slate-100 text-slate-700 border-slate-200'
                            : 'bg-amber-50 text-amber-800 border-amber-100'
                        }`}>
                          {log.action}
                        </span>
                        <div className="text-[10px] text-slate-600 mt-1.5 font-sans font-medium">
                          {log.reasonType || 'Regular (Normal)'}
                        </div>
                      </td>
                      <td className="p-3 leading-relaxed">
                        <span className="text-slate-900 font-bold block">{log.gate || 'Portón Principal'}</span>
                        <span className="text-[10px] text-slate-500 block">Por: {log.responsibleInspector || 'Tótem Automático'}</span>
                      </td>
                      <td className="p-3 max-w-[200px] leading-relaxed">
                        {log.authorizedBy && log.authorizedBy !== 'N/A' ? (
                          <div>
                            <span className="font-bold text-violet-800 block text-[10.5px]">
                              {log.authorizedBy}
                            </span>
                            {log.authorizerName && (
                              <span className="text-slate-900 font-semibold block text-[10px]">
                                {log.authorizerName}
                              </span>
                            )}
                            {log.authorizerDetails && (
                              <span className="text-[9.5px] text-slate-500 block font-sans">
                                {log.authorizerDetails}
                              </span>
                            )}
                          </div>
                        ) : (
                          <span className="text-slate-400 text-[10px]">No aplica (Solo Salidas)</span>
                        )}
                      </td>
                      <td className="p-3">
                        <div className="space-y-1.5">
                          <div className="font-mono text-[11px] text-slate-600">
                            {new Date(log.timestamp).toLocaleString('es-CL')}
                          </div>
                          <div>
                            <span className={`px-1.5 py-0.5 rounded text-[9.5px] font-black border ${
                              log.status === 'A Tiempo' 
                                ? 'bg-emerald-50 text-emerald-800 border-emerald-100' 
                                : log.status === 'Atrasado'
                                ? 'bg-rose-50 text-rose-800 border-rose-100'
                                : 'bg-violet-50 text-violet-800 border-violet-100'
                            }`}>
                              {log.status}
                            </span>
                            {log.specialExitReason && (
                              <p className="text-[10px] text-amber-800 italic mt-1 bg-amber-50 p-1 rounded font-sans leading-tight">
                                Obs: "{log.specialExitReason}"
                              </p>
                            )}
                          </div>
                        </div>
                      </td>
                    </tr>
                  ))}
                {accessLogs.length === 0 && (
                  <tr>
                    <td colSpan={6} className="text-center py-8 text-slate-400">
                      No hay registros en el log clínico de asistencia diaria de hoy.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

    </div>
  );
}
