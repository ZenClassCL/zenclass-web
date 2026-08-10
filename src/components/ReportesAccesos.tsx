import React, { useState, useMemo } from 'react';
import { AccessLogEntry, MineducEnrollmentEntry, Worker } from '../types';
import { 
  FileText, 
  Search, 
  Filter, 
  Download, 
  Printer, 
  Clock, 
  UserCheck, 
  Calendar, 
  ArrowUpRight, 
  ArrowDownLeft, 
  ShieldAlert, 
  CheckCircle,
  AlertTriangle,
  X,
  ChevronRight,
  Sparkles,
  Users
} from 'lucide-react';

interface ReportesAccesosProps {
  accessLogs: AccessLogEntry[];
  enrollmentList: MineducEnrollmentEntry[];
  workers: Worker[];
  schoolName?: string;
  schoolLogo?: string;
}

export default function ReportesAccesos({
  accessLogs,
  enrollmentList,
  workers,
  schoolName = 'Establecimiento Educacional',
  schoolLogo
}: ReportesAccesosProps) {
  // Filters state
  const [searchQuery, setSearchQuery] = useState('');
  const [filterAction, setFilterAction] = useState<string>('TODO');
  const [filterCourse, setFilterCourse] = useState<string>('TODO');
  const [filterStatus, setFilterStatus] = useState<string>('TODO');
  const [filterGate, setFilterGate] = useState<string>('TODO');
  const [filterDatePreset, setFilterDatePreset] = useState<string>('TODO'); // 'TODO', 'HOY', 'SIETE_DIAS', 'MES'
  const [customDate, setCustomDate] = useState<string>('');
  
  // Selected log details modal
  const [selectedLogDetail, setSelectedLogDetail] = useState<AccessLogEntry | null>(null);

  // Dynamic values for select options
  const uniqueCourses = useMemo(() => {
    const list = new Set<string>();
    accessLogs.forEach(log => {
      if (log.gradeOrDept) list.add(log.gradeOrDept);
    });
    return Array.from(list).sort();
  }, [accessLogs]);

  const uniqueGates = useMemo(() => {
    const list = new Set<string>();
    accessLogs.forEach(log => {
      if (log.gate) list.add(log.gate);
    });
    return Array.from(list).sort();
  }, [accessLogs]);

  // Date Parsing helper
  const parseLogDate = (dateStr: string): Date => {
    return new Date(dateStr);
  };

  // Main filter and processing
  const filteredLogs = useMemo(() => {
    return accessLogs.filter(log => {
      // 1. Live text search (Name, RUT, custom reasons)
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        const matchesName = log.name.toLowerCase().includes(query);
        const matchesRut = log.rut ? log.rut.toLowerCase().includes(query) : false;
        const matchesInspector = log.responsibleInspector ? log.responsibleInspector.toLowerCase().includes(query) : false;
        const matchesAuthorizer = log.authorizerName ? log.authorizerName.toLowerCase().includes(query) : false;
        const matchesDept = log.gradeOrDept ? log.gradeOrDept.toLowerCase().includes(query) : false;
        
        if (!matchesName && !matchesRut && !matchesInspector && !matchesAuthorizer && !matchesDept) {
          return false;
        }
      }

      // 2. Action Filter
      if (filterAction !== 'TODO' && log.action !== filterAction) {
        return false;
      }

      // 3. Course Filter
      if (filterCourse !== 'TODO' && log.gradeOrDept !== filterCourse) {
        return false;
      }

      // 4. Status Filter
      if (filterStatus !== 'TODO' && log.status !== filterStatus) {
        return false;
      }

      // 5. Gate Filter
      if (filterGate !== 'TODO' && log.gate !== filterGate) {
        return false;
      }

      // 6. Date Presets & Custom Date
      if (customDate) {
        const logDateYMD = log.timestamp.split('T')[0];
        if (logDateYMD !== customDate) {
          return false;
        }
      } else if (filterDatePreset !== 'TODO') {
        const logDate = parseLogDate(log.timestamp);
        const now = new Date();
        now.setHours(0, 0, 0, 0);

        if (filterDatePreset === 'HOY') {
          const logDay = new Date(logDate);
          logDay.setHours(0,0,0,0);
          if (logDay.getTime() !== now.getTime()) return false;
        } else if (filterDatePreset === 'SIETE_DIAS') {
          const sevenDaysAgo = new Date(now);
          sevenDaysAgo.setDate(now.getDate() - 7);
          if (logDate < sevenDaysAgo) return false;
        } else if (filterDatePreset === 'MES') {
          const currentMonth = now.getMonth();
          const currentYear = now.getFullYear();
          if (logDate.getMonth() !== currentMonth || logDate.getFullYear() !== currentYear) return false;
        }
      }

      return true;
    });
  }, [accessLogs, searchQuery, filterAction, filterCourse, filterStatus, filterGate, filterDatePreset, customDate]);

  // Statistics calculation
  const stats = useMemo(() => {
    let entries = 0;
    let normalEntries = 0;
    let lateEntries = 0;
    let lateJustified = 0;
    let exits = 0;
    let specialExits = 0;

    filteredLogs.forEach(log => {
      if (log.action === 'Entrada') {
        entries++;
        if (log.status === 'Atrasado') lateEntries++;
        else if (log.status === 'Atraso Justificado') lateJustified++;
        else normalEntries++;
      } else if (log.action === 'Salida') {
        exits++;
      } else if (log.action === 'Salida Especial') {
        specialExits++;
      }
    });

    return {
      total: filteredLogs.length,
      entries,
      normalEntries,
      lateEntries,
      lateJustified,
      exits,
      specialExits
    };
  }, [filteredLogs]);

  // CSV Exporter
  const handleDownloadCSV = () => {
    // CSV Header row
    const headers = [
      'ID Registro',
      'Nombre Integrante',
      'RUT',
      'Tipo Persona',
      'Curso / Departamento',
      'Accion Movimiento',
      'Fecha y Hora',
      'Estado Transito',
      'Causa de Transito',
      'Acceso Puerta',
      'Inspector Responsable',
      'Firma Autorizado Por',
      'Nombre Adulto Autorizante',
      'Detalles Adulto'
    ];

    // Build data cells
    const rows = filteredLogs.map(log => [
      log.id || '',
      `"${log.name.replace(/"/g, '""')}"`,
      `"${(log.rut || '').trim()}"`,
      `"${log.type}"`,
      `"${log.gradeOrDept || ''}"`,
      `"${log.action}"`,
      `"${new Date(log.timestamp).toLocaleString('es-CL')}"`,
      `"${log.status || ''}"`,
      `"${(log.specialExitReason || log.reasonType || 'Regular').replace(/"/g, '""')}"`,
      `"${(log.gate || 'Portón Principal').replace(/"/g, '""')}"`,
      `"${(log.responsibleInspector || 'Inspector General').replace(/"/g, '""')}"`,
      `"${(log.authorizedBy || 'N/A').replace(/"/g, '""')}"`,
      `"${(log.authorizerName || '').replace(/"/g, '""')}"`,
      `"${(log.authorizerDetails || '').replace(/"/g, '""')}"`
    ]);

    // Combine headers and rows
    const csvContent = "\uFEFF" + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `ZenClass_Reporte_Accesos_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Print PDF Generator
  const handlePrintReport = (reportType: 'completo' | 'atrasos' | 'salidas' | 'salidas-especiales') => {
    let logsToPrint = [...filteredLogs];
    
    if (reportType === 'atrasos') {
      logsToPrint = logsToPrint.filter(log => log.action === 'Entrada' && (log.status === 'Atrasado' || log.status === 'Atraso Justificado'));
    } else if (reportType === 'salidas') {
      logsToPrint = logsToPrint.filter(log => log.action === 'Salida');
    } else if (reportType === 'salidas-especiales') {
      logsToPrint = logsToPrint.filter(log => log.action === 'Salida Especial');
    }

    const reportTitle = reportType === 'completo'
      ? 'REPORTE GENERAL DE ACCIGRESO Y SALIDAS'
      : reportType === 'atrasos' 
      ? 'REPORTE OFICIAL DE ALUMNOS CON INGRESO TARDÍO (ATRASOS)' 
      : reportType === 'salidas' 
      ? 'REPORTE OFICIAL DE SALIDAS DEL ESTABLECIMIENTO'
      : 'REPORTE OFICIAL DE SALIDAS ESPECIALES INDIVIDUALES (RETIROS)';

    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      alert('Por favor, permite ventanas emergentes para poder generar el reporte de impresión.');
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
            .header { text-align: left; margin-bottom: 30px; border-bottom: 2px solid #1e1b4b; padding-bottom: 12px; }
            .header h1 { font-size: 15px; font-weight: 900; margin: 0; text-transform: uppercase; color: #1e1b4b; }
            .header p { font-size: 10px; color: #555; margin: 5px 0 0 0; font-family: monospace; }
            table { width: 100%; border-collapse: collapse; margin-top: 20px; }
            th, td { border: 1px solid #ddd; padding: 8px 10px; text-align: left; font-size: 10.5px; }
            th { background-color: #f8fafc; font-weight: bold; color: #334155; text-transform: uppercase; font-size: 9px; }
            .badge { display: inline-block; padding: 2px 5px; border-radius: 3px; font-size: 8.5px; font-weight: bold; text-transform: uppercase; }
            .badge-in { background-color: #d1fae5; color: #065f46; }
            .badge-out { background-color: #f3f4f6; color: #374151; }
            .badge-spec { background-color: #fef3c7; color: #92400e; }
            .badge-late { background-color: #fee2e2; color: #991b1b; }
            .stamp-box { margin-top: 60px; display: flex; justify-content: space-between; }
            .stamp { text-align: center; font-size: 9px; font-weight: bold; border-top: 1.5px solid #000; padding-top: 10px; width: 220px; margin-top: 40px; }
            .footer { margin-top: 50px; text-align: center; font-size: 9px; color: #64748b; border-top: 1px solid #e2e8f0; padding-top: 12px; }
          </style>
        </head>
        <body>
          <div class="header" style="display: flex; justify-content: space-between; align-items: center;">
            <div>
              <h1>${reportTitle}</h1>
              <p>SISTEMA DE ASISTENCIA Y CONTROL DE ACCESO CENTRALIZADO &nbsp;|&nbsp; ZENCLASS ERP CHILE</p>
              <p>Colegio: ${schoolName} &nbsp;|&nbsp; Fecha Emisión: ${new Date().toLocaleString('es-CL')}</p>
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
                <th>Tránsito / Causa</th>
                <th>Fecha y Hora</th>
                <th>Puerta/Dispositivo</th>
                <th>Inspector Cargo</th>
                <th>Firma Autorizante</th>
              </tr>
            </thead>
            <tbody>
              ${logsToPrint.length === 0 ? '<tr><td colspan="8" style="text-align:center; padding: 25px; color: #666;">No se registran operaciones para esta categoría con los filtros seleccionados.</td></tr>' : 
                logsToPrint.map(log => {
                  let badgeClass = 'badge-out';
                  if (log.action === 'Entrada') {
                    badgeClass = log.status === 'Atrasado' ? 'badge-late' : 'badge-in';
                  } else if (log.action === 'Salida Especial') {
                    badgeClass = 'badge-spec';
                  }

                  const detailsText = log.action === 'Salida Especial' 
                    ? `Autorizado por: ${log.authorizerName || ''} (${log.authorizedBy || ''})` 
                    : log.status === 'Atrasado' ? 'Atraso Crítico' : log.status === 'Atraso Justificado' ? 'Atraso Justificado' : 'Regular';

                  return `
                    <tr>
                      <td><strong>${log.name}</strong><br/><span style="font-size: 8.5px; color:#666;">${log.type}</span></td>
                      <td><span style="font-family: monospace;">${log.rut || 'N/A'}</span></td>
                      <td>${log.gradeOrDept || 'N/A'}</td>
                      <td>
                        <span class="badge ${badgeClass}">${log.action}</span>
                        <div style="font-size: 8.5px; color: #475569; margin-top: 3px;">${detailsText}</div>
                      </td>
                      <td><span style="font-family: monospace;">${new Date(log.timestamp).toLocaleString('es-CL')}</span></td>
                      <td>${log.gate || 'Portón Principal'}</td>
                      <td>${log.responsibleInspector || 'Por Sistema'}</td>
                      <td>${log.authorizerName ? `${log.authorizerName} (${log.authorizedBy})` : 'Firma en Registro'}</td>
                    </tr>
                  `;
                }).join('')
              }
            </tbody>
          </table>

          <div class="stamp-box">
            <div class="stamp">
              FIRMA INSPECTOR GENERAL / PORTERO<br/>
              POLICÍA DE ACCESO DE TURNO
            </div>
            <div class="stamp">
              Firma y Timbre Dirección<br/>
              ZenClass ERP Chile Verified
            </div>
          </div>

          <div class="footer">
            Reporte generado de forma segura para fines de fiscalización del Ministerio de Educación (MINEDUC) y Superintendencia de Educación Escolar. Chile 2026.
          </div>

          <script>
            window.onload = function() { window.print(); }
          </script>
        </body>
      </html>
    `;

    printWindow.document.write(htmlContent);
    printWindow.document.close();
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setFilterAction('TODO');
    setFilterCourse('TODO');
    setFilterStatus('TODO');
    setFilterGate('TODO');
    setFilterDatePreset('TODO');
    setCustomDate('');
  };

  return (
    <div className="space-y-6 text-slate-800" id="reportes-accesos-panel">
      {/* HEADER SECTION */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-6 rounded-2xl border border-violet-100 shadow-sm">
        <div>
          <div className="flex items-center gap-2">
            <div className="p-2 bg-violet-100 rounded-lg text-violet-700 border border-violet-200">
              <FileText className="w-5 h-5 text-violet-600" />
            </div>
            <div>
              <span className="text-[10px] uppercase font-black font-mono tracking-wider text-violet-500">
                Modulo Inspectoría General
              </span>
              <h1 className="text-xl font-black text-slate-900">Reportes de Control de Acceso</h1>
            </div>
          </div>
          <p className="text-slate-600 text-xs mt-1.5 leading-relaxed max-w-3xl">
            Herramienta forense de fiscalización para auditar, filtrar y exportar transacciones de ingresos, egresos y retiros de alumnos y funcionarios de {schoolName}.
          </p>
        </div>

        {/* Action triggers */}
        <div className="flex flex-wrap gap-2 shrink-0">
          <button
            type="button"
            onClick={handleDownloadCSV}
            className="bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs px-3.5 py-2 rounded-xl transition-all flex items-center gap-1.5 cursor-pointer shadow-sm uppercase tracking-wider"
          >
            <Download className="w-3.5 h-3.5" /> Descargar Excel (CSV)
          </button>
          
          <button
            type="button"
            onClick={() => handlePrintReport('completo')}
            className="bg-violet-600 hover:bg-violet-700 text-white font-extrabold text-xs px-3.5 py-2 rounded-xl transition-all flex items-center gap-1.5 cursor-pointer shadow-sm uppercase tracking-wider"
          >
            <Printer className="w-3.5 h-3.5" /> Imprimir General
          </button>
        </div>
      </div>

      {/* STATISTIC KPI CHIPS */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* KPI 1 */}
        <div className="bg-white p-4 rounded-xl border border-violet-100 shadow-sm flex items-center gap-4.5">
          <div className="w-11 h-11 rounded-lg bg-violet-50 border border-violet-100 text-violet-600 flex items-center justify-center shrink-0">
            <Clock className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <span className="block text-slate-500 text-[10px] uppercase font-bold font-mono">Total Tránsitos</span>
            <strong className="block text-2xl font-black text-slate-900">{stats.total}</strong>
            <span className="text-[9px] text-slate-400 font-bold block leading-tight truncate">Registros encontrados</span>
          </div>
        </div>

        {/* KPI 2 */}
        <div className="bg-white p-4 rounded-xl border border-emerald-100 shadow-sm flex items-center gap-4.5">
          <div className="w-11 h-11 rounded-lg bg-emerald-50 border border-emerald-100 text-emerald-600 flex items-center justify-center shrink-0">
            <ArrowDownLeft className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <span className="block text-slate-500 text-[10px] uppercase font-bold font-mono">Entradas Logueadas</span>
            <strong className="block text-2xl font-black text-slate-900">{stats.entries}</strong>
            <span className="text-[9px] text-slate-400 font-bold block leading-tight truncate">
              {stats.lateEntries} atrasos • {stats.lateJustified} justif.
            </span>
          </div>
        </div>

        {/* KPI 3 */}
        <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm flex items-center gap-4.5">
          <div className="w-11 h-11 rounded-lg bg-slate-50 border border-slate-100 text-slate-600 flex items-center justify-center shrink-0">
            <ArrowUpRight className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <span className="block text-slate-500 text-[10px] uppercase font-bold font-mono">Salidas Regulares</span>
            <strong className="block text-2xl font-black text-slate-900">{stats.exits}</strong>
            <span className="text-[9px] text-slate-400 font-bold block leading-tight truncate">Término de jornada</span>
          </div>
        </div>

        {/* KPI 4 */}
        <div className="bg-white p-4 rounded-xl border border-amber-100 shadow-sm flex items-center gap-4.5">
          <div className="w-11 h-11 rounded-lg bg-amber-50 border border-amber-100 text-amber-600 flex items-center justify-center shrink-0">
            <ShieldAlert className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <span className="block text-slate-500 text-[10px] uppercase font-bold font-mono">Salidas Especiales</span>
            <strong className="block text-2xl font-black text-slate-900">{stats.specialExits}</strong>
            <span className="text-[9px] text-slate-400 font-bold block leading-tight truncate">Con firma apoderados</span>
          </div>
        </div>
      </div>

      {/* FILTER CONTROL CARD */}
      <div className="bg-white p-5 rounded-2xl border border-violet-100 shadow-sm space-y-4">
        <div className="flex justify-between items-center border-b border-violet-50 pb-2.5">
          <span className="text-xs font-black text-violet-800 flex items-center gap-1.5 uppercase tracking-wide">
            <Filter className="w-4 h-4 text-violet-500" />
            Panel de Filtros y Búsqueda Clínica
          </span>

          <button
            type="button"
            onClick={handleResetFilters}
            className="text-[10px] font-black text-violet-600 hover:text-violet-800 uppercase tracking-widest cursor-pointer"
          >
            Limpiar Filtros &times;
          </button>
        </div>

        {/* Search Input bar */}
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
          <input
            type="text"
            placeholder="Buscar por nombre, RUN / RUT chileno, inspector de turno, apoderado, o curso..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-2.5 text-xs text-slate-900 focus:outline-none focus:ring-1 focus:ring-violet-500 placeholder-slate-400"
          />
        </div>

        {/* Dropdowns matrix */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-3.5 text-xs text-slate-700">
          
          {/* Action Type Select */}
          <div className="space-y-1">
            <label className="block text-[10px] uppercase font-bold text-slate-500 font-mono">Tipo de Movimiento</label>
            <select
              value={filterAction}
              onChange={(e) => setFilterAction(e.target.value)}
              className="w-full bg-white border border-slate-200 hover:border-violet-300 rounded-lg p-2 text-xs truncate cursor-pointer outline-none font-bold text-slate-950"
            >
              <option value="TODO">-- Todos --</option>
              <option value="Entrada">📥 Entrada</option>
              <option value="Salida">📤 Salida</option>
              <option value="Salida Especial">⚠️ Salida Especial</option>
            </select>
          </div>

          {/* Course Select */}
          <div className="space-y-1">
            <label className="block text-[10px] uppercase font-bold text-slate-500 font-mono">Curso / Departamento</label>
            <select
              value={filterCourse}
              onChange={(e) => setFilterCourse(e.target.value)}
              className="w-full bg-white border border-slate-200 hover:border-violet-300 rounded-lg p-2 text-xs truncate cursor-pointer outline-none font-bold text-slate-950"
            >
              <option value="TODO">-- Todos --</option>
              {uniqueCourses.map(course => (
                <option key={course} value={course}>{course}</option>
              ))}
            </select>
          </div>

          {/* Condition / Status Select */}
          <div className="space-y-1">
            <label className="block text-[10px] uppercase font-bold text-slate-500 font-mono">Estado / Registro</label>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="w-full bg-white border border-slate-200 hover:border-violet-300 rounded-lg p-2 text-xs truncate cursor-pointer outline-none font-bold text-slate-950"
            >
              <option value="TODO">-- Todos --</option>
              <option value="A Tiempo">🟢 A Tiempo</option>
              <option value="Atrasado">🔴 Atrasado (Tardío)</option>
              <option value="Atraso Justificado">🟠 Atraso Justificado</option>
              <option value="Salida Autorizada">🔵 Salida Autorizada</option>
            </select>
          </div>

          {/* Access Gate Select */}
          <div className="space-y-1">
            <label className="block text-[10px] uppercase font-bold text-slate-500 font-mono">Ubicación de Acceso</label>
            <select
              value={filterGate}
              onChange={(e) => setFilterGate(e.target.value)}
              className="w-full bg-white border border-slate-200 hover:border-violet-300 rounded-lg p-2 text-xs truncate cursor-pointer outline-none font-bold text-slate-950"
            >
              <option value="TODO">-- Todos --</option>
              {uniqueGates.map(gate => (
                <option key={gate} value={gate}>{gate}</option>
              ))}
            </select>
          </div>

          {/* Time range preset */}
          <div className="space-y-1">
            <label className="block text-[10px] uppercase font-bold text-slate-500 font-mono">Período de Tiempo</label>
            <select
              value={filterDatePreset}
              onChange={(e) => {
                setFilterDatePreset(e.target.value);
                setCustomDate(''); // Reset custom date
              }}
              className="w-full bg-white border border-slate-200 hover:border-violet-300 rounded-lg p-2 text-xs truncate cursor-pointer outline-none font-bold text-violet-800"
            >
              <option value="TODO">Todos los Registros</option>
              <option value="HOY">Hoy</option>
              <option value="SIETE_DIAS">Últimos 7 Días</option>
              <option value="MES">Mes Actual</option>
            </select>
          </div>
        </div>

        {/* Custom date override option */}
        <div className="flex flex-wrap gap-4 items-center pt-2.5 border-t border-slate-100 text-2xs uppercase font-mono font-black text-indigo-600">
          <span>O Filtrar por un día exacto:</span>
          <input
            type="date"
            value={customDate}
            onChange={(e) => {
              setCustomDate(e.target.value);
              setFilterDatePreset('TODO'); // Reset preset
            }}
            className="bg-slate-50 border border-slate-200 rounded px-3 py-1 font-sans text-xs text-slate-800 outline-none cursor-pointer"
          />
          {customDate && (
            <button
              onClick={() => setCustomDate('')}
              className="bg-slate-100 hover:bg-slate-200 text-slate-700 px-2 py-0.5 rounded text-[10px] cursor-pointer"
            >
              Quitar fecha &times;
            </button>
          )}
        </div>
      </div>

      {/* FILTER RESULTS SUMMARY */}
      <div className="flex justify-between items-center text-2xs uppercase font-mono text-slate-600 bg-slate-50 px-4 py-2 rounded-lg border border-slate-200">
        <span>Filtros activos: {filteredLogs.length} de {accessLogs.length} transacciones</span>
        {(searchQuery || filterAction !== 'TODO' || filterCourse !== 'TODO' || filterStatus !== 'TODO' || filterGate !== 'TODO' || filterDatePreset !== 'TODO' || customDate) && (
          <span className="text-rose-600 font-black animate-pulse">✓ Datos Filtrados</span>
        )}
      </div>

      {/* PRINT SUB-REPORT BATCH CHIPS */}
      <div className="flex flex-wrap gap-2.5 items-center bg-slate-50 p-4 rounded-xl border border-slate-200">
        <span className="text-[10px] uppercase font-black text-rose-600 font-mono tracking-wider mr-2">
          🖨️ Imprimir Secciones:
        </span>
        <button
          type="button"
          onClick={() => handlePrintReport('atrasos')}
          className="bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold px-3 py-1.5 rounded-lg border border-rose-200 transition-all text-[10px] uppercase tracking-wider cursor-pointer"
        >
          🚨 Listado Atrasos ({stats.lateEntries + stats.lateJustified})
        </button>
        <button
          type="button"
          onClick={() => handlePrintReport('salidas-especiales')}
          className="bg-amber-50 hover:bg-amber-100 text-amber-700 font-bold px-3 py-1.5 rounded-lg border border-amber-200 transition-all text-[10px] uppercase tracking-wider cursor-pointer"
        >
          📂 Listado Retiros Autorizados ({stats.specialExits})
        </button>
        <button
          type="button"
          onClick={() => handlePrintReport('salidas')}
          className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold px-3 py-1.5 rounded-lg border border-slate-300 transition-all text-[10px] uppercase tracking-wider cursor-pointer"
        >
          🚪 Salidas Fin de Jornada ({stats.exits})
        </button>
      </div>

      {/* LOG DATA TABLE */}
      <div className="bg-white rounded-2xl border border-violet-100 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-violet-50 border-b border-violet-100 text-slate-600 text-[10.5px] uppercase font-black tracking-wider">
                <th className="p-4">Miembro / Tipo</th>
                <th className="p-4 font-mono">RUN / RUT</th>
                <th className="p-4">Curso / Depto</th>
                <th className="p-4">Movimiento / Causa</th>
                <th className="p-4 font-mono">Fecha y Hora</th>
                <th className="p-4">Ubicación / Inspector</th>
                <th className="p-4 text-center">Firma Apoderado</th>
                <th className="p-4"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {filteredLogs.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-10 text-center text-slate-500">
                    <div className="flex flex-col items-center justify-center gap-2">
                      <Sparkles className="w-8 h-8 text-slate-600" />
                      <div>No se han encontrado registros con los filtros indicados.</div>
                      <div className="text-[10px] uppercase font-mono text-slate-600">Por favor, pruebe alterando la ventana de fechas o limpiando los filtros</div>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredLogs.map(log => {
                  const logDate = new Date(log.timestamp);
                  
                  // Transit Badge styles
                  let actionBadgeStyle = 'bg-slate-100 border-slate-250 text-slate-700';
                  if (log.action === 'Entrada') {
                    actionBadgeStyle = log.status === 'Atrasado'
                      ? 'bg-rose-50 border-rose-200 text-rose-700'
                      : 'bg-emerald-50 border-emerald-200 text-emerald-800';
                  } else if (log.action === 'Salida Especial') {
                    actionBadgeStyle = 'bg-amber-50 border-amber-200 text-amber-700';
                  }

                  return (
                    <tr 
                      key={log.id}
                      className="hover:bg-violet-50 transition-colors group cursor-pointer"
                      onClick={() => setSelectedLogDetail(log)}
                    >
                      {/* Member Info */}
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center font-bold text-slate-700 uppercase shrink-0">
                            {log.name.charAt(0)}
                          </div>
                          <div>
                            <span className="font-bold text-slate-800 group-hover:text-violet-700 transition-colors block">
                              {log.name}
                            </span>
                            <span className="text-[9.5px] uppercase font-mono font-bold text-slate-500 block leading-tight">
                              {log.type === 'Estudiante' ? '🎓 Alumno Regular' : '💼 Funcionario'}
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* RUT */}
                      <td className="p-4 font-mono text-slate-700 font-medium">
                        {log.rut || 'N/A'}
                      </td>

                      {/* Grade Or Dept */}
                      <td className="p-4 font-semibold text-slate-800">
                        {log.gradeOrDept || 'N/A'}
                      </td>

                      {/* Tránsito + Status details */}
                      <td className="p-4">
                        <div className="flex items-center gap-1.5">
                          <span className={`inline-flex px-2 py-0.5 text-[9px] font-black uppercase tracking-wider rounded border ${actionBadgeStyle}`}>
                            {log.action}
                          </span>
                          
                          {log.status === 'Atrasado' && (
                            <span className="inline-flex items-center gap-0.5 bg-rose-50 text-rose-750 text-[8px] font-black border border-rose-250 px-1 py-0.2 rounded uppercase">
                              Atraso
                            </span>
                          )}
                          {log.status === 'Atraso Justificado' && (
                            <span className="inline-flex items-center gap-0.5 bg-amber-50 text-amber-800 text-[8px] font-black border border-amber-200 px-1 py-0.2 rounded uppercase">
                              Justif.
                            </span>
                          )}
                        </div>

                        <span className="block text-[10px] text-slate-500 mt-1 truncate max-w-[190px]">
                          Causa: <strong>{log.specialExitReason || log.reasonType || 'Regular'}</strong>
                        </span>
                      </td>

                      {/* Date & Time */}
                      <td className="p-4 font-mono text-slate-600 leading-tight">
                        <span className="block font-bold text-slate-800">{logDate.toLocaleDateString('es-CL')}</span>
                        <span className="text-[10px] text-slate-500">{logDate.toLocaleTimeString('es-CL', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}</span>
                      </td>

                      {/* Location or Gate + Inspector */}
                      <td className="p-4 leading-tight">
                        <span className="block font-semibold text-slate-800 text-[11px] truncate max-w-[160px]">{log.gate || 'Portón Principal'}</span>
                        <span className="text-[10px] text-slate-500 block truncate max-w-[160px] font-mono">Resp: {log.responsibleInspector || 'Por Sistema'}</span>
                      </td>

                      {/* Family/Guardian Authorization */}
                      <td className="p-4 text-center">
                        {log.action === 'Salida Especial' ? (
                          log.authorizerName ? (
                            <div className="inline-flex flex-col items-center leading-normal text-left max-w-[180px] bg-indigo-50 border border-indigo-150 p-1.5 rounded-lg">
                              <span className="text-[10px] font-extrabold text-indigo-800 truncate block max-w-[130px]">{log.authorizerName}</span>
                              <span className="text-[9px] text-slate-500 font-mono italic block leading-relaxed truncate max-w-[130px]">{log.authorizedBy}</span>
                            </div>
                          ) : (
                            <span className="text-rose-700 font-black text-3xs border border-rose-200 px-1.5 py-0.5 rounded bg-rose-50 uppercase font-mono">Falta firma</span>
                          )
                        ) : (
                          <span className="text-slate-550 font-bold font-mono text-2xs">&mdash;</span>
                        )}
                      </td>

                      {/* Actions */}
                      <td className="p-4 text-right">
                        <button
                          type="button"
                          className="bg-slate-50 hover:bg-slate-100 p-1.5 rounded text-indigo-700 border border-slate-200 font-bold text-[10px] transition-all flex items-center gap-0.5 cursor-pointer uppercase font-mono tracking-widest leading-none"
                        >
                          Ver <ChevronRight className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* DETAILS LIGHTBOX WINDOW / MODAL */}
      {selectedLogDetail && (
        <div 
          className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-90 animate-fade-in"
          onClick={() => setSelectedLogDetail(null)}
        >
          <div 
            className="bg-white border border-slate-200 rounded-2xl p-6 max-w-lg w-full text-left shadow-2xl relative space-y-6 text-slate-800"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close Button */}
            <button
              type="button"
              onClick={() => setSelectedLogDetail(null)}
              className="absolute right-4.5 top-4.5 p-1 bg-slate-50 hover:bg-slate-100 text-slate-500 hover:text-slate-750 rounded-xl transition-colors cursor-pointer border border-slate-200"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Header / Profile Card */}
            <div className="flex items-center gap-3.5 border-b border-slate-200 pb-4">
              <div className="w-12 h-12 rounded-xl bg-indigo-50 border border-indigo-150 flex items-center justify-center font-bold text-indigo-700 uppercase text-lg">
                {selectedLogDetail.name.charAt(0)}
              </div>
              <div>
                <span className="text-3xs uppercase font-bold tracking-widest text-rose-600 font-mono block">Auditoría Individual de Acceso</span>
                <h3 className="text-base font-black text-slate-900">{selectedLogDetail.name}</h3>
                <span className="text-2xs font-bold text-slate-500 block uppercase tracking-wider mt-0.5">
                  Establecimiento: {selectedLogDetail.type === 'Estudiante' ? `Alumno regular | Curso: ${selectedLogDetail.gradeOrDept}` : `Docente de Planta | Depto: ${selectedLogDetail.gradeOrDept}`}
                </span>
              </div>
            </div>

            {/* Details Table */}
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 font-mono text-2xs text-slate-700 space-y-3 divide-y divide-slate-200">
              
              {/* ID */}
              <div className="flex justify-between items-center py-2">
                <span className="text-slate-500 font-bold uppercase">ID Operación</span>
                <span className="text-slate-900 text-right select-all font-bold">{selectedLogDetail.id}</span>
              </div>

              {/* RUN */}
              <div className="flex justify-between items-center py-2">
                <span className="text-slate-500 font-bold uppercase">RUN / RUT Nacional</span>
                <span className="text-slate-900 text-right select-all font-bold">{selectedLogDetail.rut || 'No Registrado'}</span>
              </div>

              {/* Transit Code Action */}
              <div className="flex justify-between items-center py-2">
                <span className="text-slate-500 font-bold uppercase">Acción y Tipo</span>
                <div className="flex items-center gap-1.5">
                  <span className="bg-indigo-50 border border-indigo-150 px-2 py-0.5 rounded text-[10px] text-indigo-700 font-black uppercase">
                    {selectedLogDetail.action}
                  </span>
                  <span className="bg-rose-50 border border-rose-150 px-2 py-0.5 rounded text-[10px] text-rose-700 font-black uppercase">
                    {selectedLogDetail.status}
                  </span>
                </div>
              </div>

              {/* Specific Reason */}
              <div className="flex justify-between items-center py-2">
                <span className="text-slate-500 font-bold uppercase">Causa / Justificación</span>
                <span className="text-slate-900 font-sans font-medium text-right text-xs max-w-xs uppercase">
                  {selectedLogDetail.specialExitReason || selectedLogDetail.reasonType || 'Regular (Término/Inicio de jornada)'}
                </span>
              </div>

              {/* Date & Hour Timestamp */}
              <div className="flex justify-between items-center py-2">
                <span className="text-slate-500 font-bold uppercase">Fecha y Hora de Lectura</span>
                <span className="text-slate-900 text-right font-bold">
                  {new Date(selectedLogDetail.timestamp).toLocaleString('es-CL')}
                </span>
              </div>

              {/* Gate door */}
              <div className="flex justify-between items-center py-2">
                <span className="text-slate-500 font-bold uppercase">Portón Utilizado</span>
                <span className="text-indigo-700 text-right font-sans font-semibold">
                  🚪 {selectedLogDetail.gate || 'Portón Principal (Calle Prat)'}
                </span>
              </div>

              {/* Inspector */}
              <div className="flex justify-between items-center py-2">
                <span className="text-slate-500 font-bold uppercase">Portero / Inspector Regulador</span>
                <span className="text-slate-800 text-right font-sans font-semibold">
                  👮 {selectedLogDetail.responsibleInspector || 'Por Sistema (Tótem Central QR)'}
                </span>
              </div>

              {/* Release auth signature */}
              <div className="py-2 space-y-1">
                <span className="text-slate-500 font-bold uppercase block">Firma y Trazabilidad del Retiro</span>
                {selectedLogDetail.action === 'Salida Especial' ? (
                  <div className="p-2.5 rounded bg-white font-sans text-xs space-y-1 text-left border border-slate-200">
                    <div>
                      <span className="text-slate-500 text-[10px] uppercase font-bold font-mono">Autorizante:</span>
                      <strong className="text-indigo-700 font-extrabold ml-1.5">{selectedLogDetail.authorizerName || '(Sin Registrar)'}</strong>
                    </div>
                    <div>
                      <span className="text-slate-500 text-[10px] uppercase font-bold font-mono">Vínculo:</span>
                      <span className="text-slate-700 ml-1.5 font-bold uppercase font-mono text-2xs">{selectedLogDetail.authorizedBy}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 text-[10px] uppercase font-bold font-mono">RUN / Fono / Glosa:</span>
                      <span className="text-slate-600 font-mono ml-1.5 text-2xs block">{selectedLogDetail.authorizerDetails || '(Sin Registro)'}</span>
                    </div>
                  </div>
                ) : (
                  <span className="text-slate-550 italic text-[10px] block">No requiere firma en salidas regulares o ingresos</span>
                )}
              </div>
            </div>

            {/* Quick action tools on Lightbox footer */}
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  setSelectedLogDetail(null);
                  window.print();
                }}
                className="flex-grow bg-indigo-600 hover:bg-indigo-700 text-white font-black text-xs py-2.5 rounded-xl transition-all text-center cursor-pointer uppercase tracking-wider"
              >
                🖨️ Imprimir Ticket Evidencia
              </button>
              
              <button
                type="button"
                onClick={() => setSelectedLogDetail(null)}
                className="bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 font-black text-xs py-2.5 px-4 rounded-xl transition-all cursor-pointer"
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
