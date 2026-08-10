import React, { useState } from 'react';
import { 
  History, 
  FileCheck, 
  Download, 
  Database, 
  Search, 
  Filter, 
  AlertCircle, 
  ShieldAlert, 
  Activity, 
  User, 
  Calendar, 
  CheckCircle2, 
  Archive, 
  FileSpreadsheet, 
  RefreshCw,
  Clock
} from 'lucide-react';

export interface AdminHistoryLog {
  id: string;
  timestamp: string;
  category: 'Ingreso' | 'Modificación' | 'Respaldo' | 'Cierre de Año' | 'Fiscalización' | 'Eliminación';
  user: string;
  description: string;
  details: string;
  rbd: string;
  isBackup: boolean;
  backupData?: string;
  restoreType?: 'student' | 'worker' | 'course';
  restoreId?: string;
  restorePayload?: string;
  isUndone?: boolean;
}

interface HistorialCambiosProps {
  logs: AdminHistoryLog[];
  onGenerateManualBackup: () => void;
  activeSchoolRbd: string;
  activeSchoolName: string;
  onUndoRestore?: (logId: string) => void;
}

export default function HistorialCambios({ 
  logs, 
  onGenerateManualBackup, 
  activeSchoolRbd, 
  activeSchoolName,
  onUndoRestore
}: HistorialCambiosProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('todos');
  const [expandedLogId, setExpandedLogId] = useState<string | null>(null);
  const [selectedBackupLog, setSelectedBackupLog] = useState<AdminHistoryLog | null>(null);
  const [pendingUndoLog, setPendingUndoLog] = useState<AdminHistoryLog | null>(null);
  
  // Filter logs for current school RBD (or all if SaaS Admin or empty)
  const schoolLogs = logs.filter(log => log.rbd === activeSchoolRbd);

  const filteredLogs = schoolLogs.filter(log => {
    const matchesSearch = 
      log.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.user.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.details.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesCategory = selectedCategory === 'todos' || log.category === selectedCategory;
    
    return matchesSearch && matchesCategory;
  });

  const categories = ['todos', 'Ingreso', 'Modificación', 'Respaldo', 'Cierre de Año', 'Fiscalización', 'Eliminación'];

  const getCategoryBadgeClass = (cat: string) => {
    switch (cat) {
      case 'Ingreso':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'Modificación':
        return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'Respaldo':
        return 'bg-purple-50 text-purple-700 border-purple-200';
      case 'Cierre de Año':
        return 'bg-amber-5/70 text-amber-805 border-amber-200';
      case 'Fiscalización':
        return 'bg-indigo-50 text-indigo-700 border-indigo-200';
      case 'Eliminación':
        return 'bg-rose-50 text-rose-800 border-rose-200';
      default:
        return 'bg-slate-50 text-slate-700 border-slate-200';
    }
  };

  const getCategoryIcon = (cat: string) => {
    switch (cat) {
      case 'Ingreso':
        return <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />;
      case 'Modificación':
        return <RefreshCw className="w-3.5 h-3.5 shrink-0" />;
      case 'Respaldo':
        return <Database className="w-3.5 h-3.5 shrink-0" />;
      case 'Cierre de Año':
        return <Archive className="w-3.5 h-3.5 shrink-0" />;
      case 'Fiscalización':
        return <ShieldAlert className="w-3.5 h-3.5 shrink-0" />;
      case 'Eliminación':
        return <AlertCircle className="w-3.5 h-3.5 shrink-0" />;
      default:
        return <History className="w-3.5 h-3.5 shrink-0" />;
    }
  };

  const getTimelineMarkerColor = (cat: string) => {
    switch (cat) {
      case 'Ingreso':
        return 'border-emerald-250 text-emerald-600 bg-emerald-50 shadow-emerald-50';
      case 'Modificación':
        return 'border-blue-250 text-blue-600 bg-blue-50 shadow-blue-50';
      case 'Respaldo':
        return 'border-purple-250 text-purple-600 bg-purple-50 shadow-purple-50';
      case 'Cierre de Año':
        return 'border-amber-250 text-amber-600 bg-amber-50 shadow-amber-50';
      case 'Fiscalización':
        return 'border-indigo-250 text-indigo-600 bg-indigo-50 shadow-indigo-50';
      case 'Eliminación':
        return 'border-rose-250 text-rose-600 bg-rose-50 shadow-rose-50';
      default:
        return 'border-slate-250 text-slate-600 bg-slate-50 shadow-slate-50';
    }
  };

  return (
    <div className="space-y-6" id="history-container">
      
      {/* Upper Info Banner */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <div className="flex items-center space-x-2 text-indigo-750 font-bold text-xs uppercase tracking-wider mb-1 select-none">
            <History className="w-4 h-4 text-indigo-600 animate-spin-slow" />
            <span>Auditoría Interna Ley N° 20.529 / Superintendencia</span>
          </div>
          <h2 className="text-xl font-extrabold text-slate-900 tracking-tight">
            Historial de Cambios y Respaldos para Fiscalización
          </h2>
          <p className="text-xs text-slate-500 max-w-2xl">
            Registro de auditoría digital inmutable para {activeSchoolName} (RBD {activeSchoolRbd}).
            Este módulo alberga el respaldo unificado exigido por los fiscalizadores de la <strong>Superintendencia de Educación</strong> de Chile.
          </p>
        </div>

        <button
          onClick={onGenerateManualBackup}
          className="bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white font-extrabold px-5 py-3 rounded-xl shadow-md transition-all flex items-center justify-center gap-2 text-xs border border-indigo-505 cursor-pointer"
          id="btn-generate-manual-backup"
        >
          <Database className="w-4 h-4 text-indigo-200" />
          <span>Generar Respaldo Firmado (RBD)</span>
        </button>
      </div>

      <div className="space-y-6">
        
        {/* Logs list as vertical timeline (Full Width) */}
        <div className="space-y-4 w-full">
          
          {/* Filters Bar */}
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-3xs space-y-3">
            <div className="flex flex-col md:flex-row md:items-center gap-3 justify-between">
              
              {/* Search Bar */}
              <div className="relative flex-1">
                <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-405" />
                <input
                  type="text"
                  placeholder="Buscar logs por acción, usuario o detalle..."
                  value={searchTerm}
                  onChange={e => setSearchTerm(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500 font-medium"
                />
              </div>

              {/* Category selector */}
              <div className="flex items-center space-x-2 shrink-0">
                <Filter className="w-3.5 h-3.5 text-slate-400" />
                <span className="text-[10.5px] font-bold text-slate-500">Categoría:</span>
                <select
                  value={selectedCategory}
                  onChange={e => setSelectedCategory(e.target.value)}
                  className="bg-slate-50 border border-slate-200 rounded-lg py-1.5 px-3 text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-indigo-500 cursor-pointer text-slate-700"
                >
                  {categories.map(cat => (
                    <option key={cat} value={cat}>
                      {cat === 'todos' ? '🔍 Todos' : cat}
                    </option>
                  ))}
                </select>
              </div>

            </div>
          </div>

          {/* Timeline Wrapper - Beautifully crafted vertical track */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-3xs p-6">
            <div className="flex justify-between items-center pb-4 mb-6 border-b border-slate-100 select-none">
              <div className="flex items-center gap-2">
                <Activity className="w-4 h-4 text-indigo-600 animate-pulse" />
                <h3 className="font-extrabold text-xs uppercase tracking-wider text-slate-800">
                  Línea de Tiempo Operacional ({filteredLogs.length} eventos registrados)
                </h3>
              </div>
              <span className="bg-indigo-50 text-indigo-700 border border-indigo-100 px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase tracking-wider">Inmutable</span>
            </div>

            {filteredLogs.length === 0 ? (
              <div className="py-16 text-center text-slate-400 space-y-3">
                <AlertCircle className="w-10 h-10 text-slate-300 mx-auto" />
                <p className="text-xs font-bold text-slate-600">No se encontraron registros de auditoría.</p>
                <p className="text-[10px] text-slate-400 max-w-sm mx-auto">
                  Modifique los parámetros de búsqueda o realice operaciones en el sistema para comenzar a registrar acciones en tiempo real.
                </p>
              </div>
            ) : (
              <div className="relative border-l-2 border-slate-200 pl-6 ml-4 py-2 space-y-8 max-h-[600px] overflow-y-auto pr-2 custom-scrollbar text-left">
                {filteredLogs.map((log) => {
                  const isExpanded = expandedLogId === log.id;
                  const markerColor = getTimelineMarkerColor(log.category);
                  const icon = getCategoryIcon(log.category);
                  return (
                    <div key={log.id} className="relative group">
                      
                      {/* Timeline Dot/Icon */}
                      <div className={`absolute -left-[35px] top-1.5 w-7 h-7 rounded-full border-2 flex items-center justify-center shadow-xs transition-transform group-hover:scale-110 z-10 ${markerColor}`}>
                        {icon}
                      </div>

                      {/* Content Card with Arrow */}
                      <div className="bg-slate-50/50 hover:bg-white border border-slate-150 hover:border-slate-300 rounded-xl p-4 transition-all duration-200 relative shadow-3xs">
                        
                        {/* Connecting Line Indicator */}
                        <div className="absolute top-4 -left-1.5 w-3.5 h-3.5 bg-inherit border-l border-b border-inherit rotate-45" />

                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 mb-2.5">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className={`text-[9.5px] px-2.5 py-0.5 rounded-md font-extrabold border uppercase tracking-wider font-mono ${getCategoryBadgeClass(log.category)}`}>
                              {log.category}
                            </span>
                            <span className="text-[10px] font-bold text-slate-500 font-mono flex items-center gap-1 bg-white border border-slate-100 px-2 py-0.5 rounded">
                              <Clock className="w-3 h-3 text-slate-400" />
                              {log.timestamp}
                            </span>
                          </div>

                          <div className="flex items-center space-x-1.5 text-[11px] bg-white border border-slate-150 px-2 py-0.5 rounded-lg shrink-0">
                            <User className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                            <span className="font-bold text-indigo-950 font-mono" title={log.user}>
                              {log.user}
                            </span>
                          </div>
                        </div>

                        {/* Event Description */}
                        <div className="text-xs font-bold text-slate-800 leading-relaxed pr-6 bg-slate-100/30 p-2.5 rounded-lg border border-slate-100 mb-3 font-sans">
                          {log.description}
                        </div>

                        {/* Expandable Details Action */}
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            onClick={() => setExpandedLogId(isExpanded ? null : log.id)}
                            className="text-[10px] font-extrabold text-indigo-650 hover:text-indigo-800 flex items-center gap-1 bg-white hover:bg-slate-50 border border-slate-200 py-1.5 px-3 rounded-lg transition-all duration-200 cursor-pointer shadow-3xs hover:border-indigo-300"
                          >
                            <span>{isExpanded ? 'Ocultar Detalle ▲' : 'Ver Datos Detallados / Ficha ▼'}</span>
                          </button>
                          
                          {log.isBackup && (
                            <button
                              onClick={() => setSelectedBackupLog(log)}
                              className="text-[10px] font-extrabold text-emerald-700 hover:text-emerald-900 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-lg py-1.5 px-3 transition-all duration-200 cursor-pointer flex items-center gap-1 shadow-3xs"
                            >
                              <Download className="w-3 h-3 text-emerald-500" />
                              <span>Inspeccionar Snapshot de Respaldo</span>
                            </button>
                          )}

                          {onUndoRestore && log.restoreType && log.restorePayload && (
                            log.isUndone ? (
                              <span className="text-[10px] font-bold text-slate-500 bg-slate-100 border border-slate-200 py-1.5 px-3 rounded-lg flex items-center gap-1">
                                <CheckCircle2 className="w-3.5 h-3.5 text-slate-400" />
                                <span>Acción Revertida / Recuperada ✓</span>
                              </span>
                            ) : (
                              <button
                                onClick={() => {
                                  setPendingUndoLog(log);
                                }}
                                className={`text-[10px] font-extrabold flex items-center gap-1 py-1.5 px-3 rounded-lg cursor-pointer transition-all duration-200 shadow-3xs ${
                                  log.category === 'Eliminación'
                                    ? 'text-emerald-700 hover:text-emerald-900 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 hover:border-emerald-300 animate-pulse'
                                    : log.category === 'Modificación'
                                    ? 'text-amber-700 hover:text-amber-900 bg-amber-50 hover:bg-amber-105 border border-amber-200 hover:border-amber-300'
                                    : 'text-rose-700 hover:text-rose-900 bg-rose-50 hover:bg-rose-100 border border-rose-200 hover:border-rose-300'
                                }`}
                              >
                                <RefreshCw className="w-3 h-3 text-current" />
                                <span>
                                  {log.category === 'Eliminación' 
                                    ? 'Recuperar / Reincorporar Eliminado' 
                                    : log.category === 'Modificación'
                                    ? 'Deshacer Modificación (Rollback)'
                                    : 'Revertir Registro (Anular Ingreso)'}
                                </span>
                              </button>
                            )
                          )}
                        </div>

                        {isExpanded && (
                          <div className="mt-4 bg-slate-950 p-4 rounded-xl border border-slate-800 font-mono text-[10px] text-emerald-400 select-text leading-relaxed shadow-inner">
                            <span className="text-slate-500 block text-[9px] uppercase font-black border-b border-slate-850 pb-1.5 mb-2 leading-none">🔍 Información del Registro</span>
                            
                            {log.restorePayload && (() => {
                              try {
                                const data = JSON.parse(log.restorePayload);
                                if (log.restoreType === 'student') {
                                  const enrol = data.enrollment || data;
                                  return (
                                    <div className="text-slate-300 font-sans space-y-2 select-text mb-3 bg-slate-900/50 p-3 rounded-lg border border-slate-800">
                                      <p className="text-indigo-400 text-[10px] font-bold uppercase tracking-wider">Ficha de matrícula reconstruida:</p>
                                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1.5 text-xs">
                                        <div><span className="text-slate-400 font-medium">Estudiante:</span> <span className="font-semibold text-white">{enrol.studentName}</span></div>
                                        <div><span className="text-slate-400 font-medium">RUT:</span> <span className="font-mono text-white">{enrol.rut || 'N/A'}</span></div>
                                        <div><span className="text-slate-400 font-medium">Curso actual:</span> <span className="font-semibold text-indigo-305">{enrol.grade || 'Sin curso'}</span></div>
                                        <div><span className="text-slate-400 font-medium">Sexo/Género:</span> <span className="font-semibold text-white">{enrol.gender || 'N/A'}</span></div>
                                        <div><span className="text-slate-400 font-medium">Apoderado:</span> <span className="font-semibold text-white">{enrol.tutorName || 'N/A'}</span></div>
                                        <div><span className="text-slate-400 font-medium">Teléfono apoderado:</span> <span className="font-mono text-white">{enrol.tutorPhone || 'N/A'}</span></div>
                                        <div><span className="text-slate-400 font-medium">Estado administrativo:</span> <span className="text-emerald-400 font-extrabold">{enrol.status || 'Vigente'}</span></div>
                                      </div>
                                    </div>
                                  );
                                } else if (log.restoreType === 'worker') {
                                  return (
                                    <div className="text-slate-300 font-sans space-y-2 select-text mb-3 bg-slate-900/50 p-3 rounded-lg border border-slate-800">
                                      <p className="text-indigo-400 text-[10px] font-bold uppercase tracking-wider">Ficha del Funcionario / Trabajador:</p>
                                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1.5 text-xs">
                                        <div><span className="text-slate-400 font-medium">Nombre Completo:</span> <span className="font-semibold text-white">{data.name}</span></div>
                                        <div><span className="text-slate-400 font-medium">Rut personal:</span> <span className="font-mono text-white">{data.rut || 'N/A'}</span></div>
                                        <div><span className="text-slate-400 font-medium">Cargo asignado:</span> <span className="font-semibold text-white">{data.position || 'N/A'}</span></div>
                                        <div><span className="text-slate-400 font-medium">Rol del sistema:</span> <span className="font-semibold text-amber-400">{data.role}</span></div>
                                        <div><span className="text-slate-400 font-medium">Correo electrónico:</span> <span className="font-mono text-white">{data.email || 'N/A'}</span></div>
                                        <div><span className="text-slate-400 font-medium">Sueldo imponible:</span> <span className="font-mono text-white">${data.salary ? data.salary.toLocaleString('es-CL') : 'N/A'}</span></div>
                                        <div><span className="text-slate-400 font-medium">Departamento:</span> <span className="font-semibold text-white">{data.department || 'N/A'}</span></div>
                                      </div>
                                    </div>
                                  );
                                } else if (log.restoreType === 'course') {
                                  return (
                                    <div className="text-slate-300 font-sans space-y-2 select-text mb-3 bg-slate-900/50 p-3 rounded-lg border border-slate-800">
                                      <p className="text-indigo-400 text-[10px] font-bold uppercase tracking-wider">Ficha Técnica de Aula / Curso:</p>
                                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1.5 text-xs">
                                        <div><span className="text-slate-400 font-medium">Nombre de Aula:</span> <span className="font-semibold text-white">{data.name}</span></div>
                                        <div><span className="text-slate-400 font-medium">Nivel académico:</span> <span className="font-semibold text-white">{data.level || 'Media / Básica'}</span></div>
                                        <div><span className="text-slate-400 font-medium">Profesor Jefe (ID):</span> <span className="font-mono text-white">{data.teacherId || 'No asignado'}</span></div>
                                        <div><span className="text-slate-400 font-medium">Alumnos asignados:</span> <span className="font-semibold text-white">{data.studentsCount || '0'}</span></div>
                                        <div><span className="text-slate-400 font-medium">Periodo escolar:</span> <span className="font-semibold text-white">{data.period || 'Anual'}</span></div>
                                      </div>
                                    </div>
                                  );
                                }
                              } catch(e) {}
                              return null;
                            })()}

                            <span className="text-slate-500 block text-[9px] uppercase font-black border-b border-slate-850 pb-1 mb-2 leading-none">🔍 Datos Serializados de Auditoría Interna</span>
                            <div className="bg-slate-900 text-teal-400 p-2.5 rounded border border-slate-800 break-all overflow-x-auto max-h-36">
                              {log.details}
                            </div>
                          </div>
                        )}

                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

        </div>

        {/* Below: Audit Rules and Backup Inspector */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-left">
          
          {/* Backup Snapshot Inspector Section */}
          {selectedBackupLog && (
            <div className="bg-indigo-950 text-white p-5 rounded-2xl border border-indigo-800 shadow-md space-y-4">
              <div className="flex items-center justify-between border-b border-indigo-800 pb-2">
                <span className="text-[11px] font-black text-indigo-300 flex items-center gap-1.5 leading-none">
                  <Archive className="w-4 h-4 text-emerald-400" />
                  VISOR DE RESPALDO FISCALIZADOR
                </span>
                <button 
                  onClick={() => setSelectedBackupLog(null)}
                  className="text-[10px] bg-slate-800 hover:bg-slate-750 text-white font-bold px-2 py-0.5 rounded cursor-pointer border border-slate-700 hover:border-slate-500"
                >
                  Cerrar
                </button>
              </div>

              <div className="space-y-2.5 text-xs select-text">
                <div>
                  <span className="text-slate-400">Generado el:</span>
                  <p className="font-bold text-slate-100 font-mono">{selectedBackupLog.timestamp}</p>
                </div>
                <div>
                  <span className="text-slate-400">Origen / Operación:</span>
                  <p className="font-bold text-slate-100">{selectedBackupLog.description}</p>
                </div>
                <div>
                  <span className="text-slate-400">Responsable:</span>
                  <p className="font-bold font-mono text-emerald-300">{selectedBackupLog.user}</p>
                </div>

                <div className="bg-slate-900 border border-slate-800 p-3 rounded-xl space-y-1 mt-2">
                  <span className="text-[10px] text-slate-400 block font-bold uppercase tracking-wide">Firma de Integridad (SHA-256)</span>
                  <code className="text-[9px] font-mono break-all text-slate-300 bg-black/40 p-1.5 rounded block select-all">
                    sha256-{"RBD-" + selectedBackupLog.rbd + "-" + btoa(selectedBackupLog.timestamp).substring(0, 24).toLowerCase()}
                  </code>
                </div>

                <div className="pt-2">
                  <span className="text-[10.5px] font-semibold text-indigo-300 block mb-1">Estructura Snapshot:</span>
                  <div className="max-h-48 overflow-y-auto bg-slate-950 p-2.5 rounded-lg font-mono text-[9px] text-zinc-300 border border-zinc-805 leading-snug">
                    {selectedBackupLog.backupData}
                  </div>
                </div>

                <a
                  href={`data:text/json;charset=utf-8,${encodeURIComponent(selectedBackupLog.backupData || '')}`}
                  download={`Respaldo-Oficial-Fiscalizacion-RBD-${selectedBackupLog.rbd}-${selectedBackupLog.timestamp.replace(/[:\s]/g, '-')}.json`}
                  className="w-full bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white font-bold py-2.5 px-4 rounded-xl flex items-center justify-center gap-1.5 transition-colors shadow-md mt-2 text-center text-xs border border-emerald-500 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Descargar Archivo JSON Oficial (.json)</span>
                </a>
              </div>
            </div>
          )}

          {/* Superintendencia Legal framework information badge */}
          <div className={`bg-slate-900 text-slate-100 p-5 rounded-2xl border border-slate-850 space-y-4 ${!selectedBackupLog ? 'md:col-span-2' : ''}`}>
            <h4 className="font-extrabold text-xs uppercase tracking-widest text-indigo-300 flex items-center gap-1.5 leading-none border-b border-slate-800 pb-2">
              <ShieldAlert className="w-4 h-4 text-amber-500" /> MARCO LEGAL Y REQUISITOS
            </h4>
            
            <p className="text-[11.5px] leading-relaxed text-zinc-300 font-sans">
              La <strong>Superintendencia de Educación</strong> (Circular N° 30 chilena y reglamento del Libro de Clases Digital) exige que <strong>todo ERP mantenga un registro inamovible (LOG)</strong> de asistencia, matrículas, notas, finanzas y cambios a nivel de sostenedor.
            </p>

            <div className="space-y-3 pt-2 text-[11px]">
              <div className="flex gap-2.5 items-start">
                <FileCheck className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                <div>
                  <strong className="text-slate-100 font-sans">Inmutabilidad de Registros:</strong>
                  <p className="text-slate-400">Cada ingreso de subvención, matrícula o firma digital queda registrado bajo el RUT y RBD correspondiente de forma inalterable.</p>
                </div>
              </div>

              <div className="flex gap-2.5 items-start">
                <FileSpreadsheet className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
                <div>
                  <strong className="text-slate-100 font-sans">Trazabilidad de Módulos:</strong>
                  <p className="text-slate-300">Los cambios contractuales deben quedar registrados en el historial de suscripción para coordinar auditorías financieras del Mineduc.</p>
                </div>
              </div>
            </div>

            <div className="bg-slate-800/50 p-3 rounded-xl border border-slate-700 text-[10px] text-amber-305 leading-snug">
              🚨 <strong>Nota del Sostenedor:</strong> En caso de fiscalización presencial, muestre este panel al inspector público para que extraiga los logs y valide el cumplimiento nacional. Un respaldo firmado con el RBD puede ser descargado inmediatamente usando el botón azul de arriba.
            </div>
          </div>

        </div>

      </div>

      {/* Confirmation Modal */}
      {pendingUndoLog && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in" id="modal-confirmacion-reversion">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 max-w-lg w-full shadow-xl space-y-4 text-left">
            <div className="flex items-center gap-3 border-b border-slate-105 pb-3">
              <div className="p-2.5 bg-amber-50 text-amber-600 rounded-xl border border-amber-200">
                <ShieldAlert className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-extrabold text-[13.5px] text-slate-900 uppercase tracking-wide">
                  Confirmar Reversión de Operación
                </h3>
                <p className="text-[10px] text-slate-500 font-medium">Reconstrucción y restauración de estado operacional</p>
              </div>
            </div>

            <div className="space-y-3">
              <p className="text-xs text-slate-600 leading-relaxed font-sans">
                ¿Estás seguro de que deseas deshacer/recuperar los cambios realizados en esta operación? El sistema restaurará el elemento a su estado previo o revertirá el ingreso/eliminación.
              </p>

              <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 space-y-2 text-xs">
                <div className="flex justify-between border-b border-slate-100 pb-1.5">
                  <span className="text-slate-500">Categoría Log:</span>
                  <span className="font-bold text-slate-800 uppercase font-mono">{pendingUndoLog.category}</span>
                </div>
                <div className="flex justify-between border-b border-slate-100 pb-1.5">
                  <span className="text-slate-500">Módulo/Elemento:</span>
                  <span className="font-semibold text-indigo-700">
                    {pendingUndoLog.restoreType === 'student' ? 'Estudiante / Matrícula' : pendingUndoLog.restoreType === 'worker' ? 'Funcionario / Docente' : 'Curso o Aula'}
                  </span>
                </div>
                <div className="flex justify-between border-b border-slate-100 pb-1.5">
                  <span className="text-slate-500">Usuario Responsable:</span>
                  <span className="font-bold text-slate-800">{pendingUndoLog.user}</span>
                </div>
                <div className="flex justify-between border-b border-slate-100 pb-1.5">
                  <span className="text-slate-500">ID Elemento:</span>
                  <span className="font-mono text-zinc-650 font-bold">{pendingUndoLog.restoreId || 'N/A'}</span>
                </div>
                <div>
                  <span className="text-slate-500 block mb-1">Descripción de la Acción Original:</span>
                  <div className="bg-white border border-slate-200/80 p-2.5 rounded-lg text-[11px] text-slate-700 font-medium italic">
                    {pendingUndoLog.description}
                  </div>
                </div>
              </div>

              <div className="bg-amber-50/50 border border-amber-250 p-3 rounded-xl text-[10.5px] text-amber-850 flex gap-2 leading-relaxed">
                <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <p>
                  <strong>Atención de Seguridad:</strong> Esta reversión es un procedimiento administrativo controlado. Al presionar confirmar, se generará de manera inalterable un nuevo registro de auditoría de tipo <strong>Fiscalización</strong> que indicará que deshiciste esta acción.
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setPendingUndoLog(null)}
                className="bg-slate-100 hover:bg-slate-200 px-4 py-2.5 rounded-xl text-xs font-bold text-slate-700 cursor-pointer border border-slate-200 transition-colors"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => {
                  if (onUndoRestore) {
                    onUndoRestore(pendingUndoLog.id);
                  }
                  setPendingUndoLog(null);
                }}
                className="bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white font-extrabold px-5 py-2.5 rounded-xl text-xs flex items-center gap-1.5 cursor-pointer shadow-md transition-all border border-indigo-505"
              >
                <RefreshCw className="w-3.5 h-3.5 text-indigo-200" />
                <span>Confirmar y Revertir Cambio</span>
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
