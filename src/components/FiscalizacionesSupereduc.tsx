import React, { useState, useEffect } from 'react';
import { 
  ShieldAlert, 
  Plus, 
  Trash2, 
  FolderLock, 
  FolderOpen, 
  Calendar, 
  Clock, 
  Scale, 
  CheckCircle2, 
  AlertTriangle,
  FileSpreadsheet,
  FileSignature,
  FileText,
  BadgeAlert,
  ArrowRight
} from 'lucide-react';
import { getCollection, saveDocument } from '../lib/api';

interface ActaFiscalizacion {
  id: string;
  actaFolio: string; // "ACT-9204-2026"
  visitDate: string;
  agentName: string; // Fiscalizador
  focusArea: 'Infraestructura' | 'Finanzas y Rendición' | 'Libro Digital' | 'Convivencia y Protocolos';
  severityFound: 'Sin Observaciones' | 'Leve' | 'Media' | 'Grave';
  daysLeftToReply: number; // For Countdowns
  status: 'Notificado' | 'Descargos Presentados' | 'Sobresanado' | 'Sancionado/Multa';
  notes?: string;
  filesList?: string[];
}

interface AntecedenteRequerido {
  id: string;
  category: 'Carpeta Funcionarios' | 'Carpeta Infraestructura' | 'Rendición de Cuentas' | 'Convivencia)';
  documentName: string;
  mandatory: boolean;
  fileAttached?: string; 
  status: 'Subido' | 'Pendiente' | 'No Aplica';
  updatedAt?: string;
}

interface ProcesoSancionatorio {
  id: string;
  processNumber: string; // "RES-2026-49"
  relatedActaFolio: string;
  infractionType: string;
  estimatedFineUTM: number;
  fineUF?: number;
  deadlineDate: string;
  descargosSubmittedText?: string;
  status: 'Investigación' | 'Fórmula de Cargos' | 'Apelación' | 'Multa Ejecutada' | 'Absuelto';
}

export default function FiscalizacionesSupereduc({ activeSchoolRbd, activeSchoolName }: { activeSchoolRbd: string; activeSchoolName: string }) {
  const [activeFisSub, setActiveFisSub] = useState<'actas' | 'custodia' | 'plazos' | 'sanciones'>('actas');

  // Persistence inside Firestore
  const [actas, setActas] = useState<ActaFiscalizacion[]>([]);
  const [antecedentes, setAntecedentes] = useState<AntecedenteRequerido[]>([]);
  const [procesos, setProcesos] = useState<ProcesoSancionatorio[]>([]);

  // Fetch data from Firestore
  useEffect(() => {
    getCollection<ActaFiscalizacion>('school_fisc_actas_v1').then(setActas);
    getCollection<AntecedenteRequerido>('school_fisc_antec_v1').then(setAntecedentes);
    getCollection<ProcesoSancionatorio>('school_fisc_proc_v1').then(setProcesos);
  }, []);

  useEffect(() => {
    actas.forEach(a => saveDocument('school_fisc_actas_v1', a.id, a).catch(console.error));
  }, [actas]);

  useEffect(() => {
    antecedentes.forEach(a => saveDocument('school_fisc_antec_v1', a.id, a).catch(console.error));
  }, [antecedentes]);

  useEffect(() => {
    procesos.forEach(p => saveDocument('school_fisc_proc_v1', p.id, p).catch(console.error));
  }, [procesos]);

  // Form states
  const [showAddActa, setShowAddActa] = useState(false);
  const [showAddDescargo, setShowAddDescargo] = useState(false);
  const [showAttachAntecedente, setShowAttachAntecedente] = useState(false);

  // New Acta input
  const [newActaFolio, setNewActaFolio] = useState('');
  const [newActaAgent, setNewActaAgent] = useState('');
  const [newActaArea, setNewActaArea] = useState<'Infraestructura' | 'Finanzas y Rendición' | 'Libro Digital' | 'Convivencia y Protocols'>('Finanzas y Rendición');
  const [newActaSev, setNewActaSev] = useState<'Sin Observaciones' | 'Leve' | 'Media' | 'Grave'>('Leve');
  const [newActaDays, setNewActaDays] = useState(15);
  const [newActaNotes, setNewActaNotes] = useState('');

  // Descargo input
  const [selectedProcessId, setSelectedProcessId] = useState('');
  const [descargosText, setDescargosText] = useState('');

  // Antecedente Input
  const [selectedAntecedenteId, setSelectedAntecedenteId] = useState('');
  const [newAntecedenteFileName, setNewAntecedenteFileName] = useState('');

  const handleCreateActa = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newActaFolio || !newActaAgent) return;

    const newA: ActaFiscalizacion = {
      id: `FIS-${Date.now().toString().slice(-4)}`,
      actaFolio: newActaFolio,
      visitDate: new Date().toISOString().split('T')[0],
      agentName: newActaAgent,
      focusArea: newActaArea as any,
      severityFound: newActaSev,
      daysLeftToReply: newActaSev === 'Sin Observaciones' ? 0 : Number(newActaDays),
      status: newActaSev === 'Sin Observaciones' ? 'Sobresanado' : 'Notificado',
      notes: newActaNotes,
      filesList: ['Acta_Carga_Manual.pdf']
    };

    setActas([newA, ...actas]);
    setShowAddActa(false);
    setNewActaFolio('');
    setNewActaAgent('');
    setNewActaNotes('');
  };

  const handleApplyDescargos = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProcessId || !descargosText) return;

    setProcesos(procesos.map(p => {
      if (p.id === selectedProcessId) {
        return {
          ...p,
          descargosSubmittedText: descargosText,
          status: 'Apelación'
        };
      }
      return p;
    }));

    // Set matching acta status to Descargos Presentados
    const targetProc = procesos.find(p => p.id === selectedProcessId);
    if (targetProc) {
      setActas(actas.map(a => a.actaFolio === targetProc.relatedActaFolio ? { ...a, status: 'Descargos Presentados', daysLeftToReply: 0 } : a));
    }

    setShowAddDescargo(false);
    setDescargosText('');
  };

  const handleAttachAntecedent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAntecedenteId || !newAntecedenteFileName) return;

    setAntecedentes(antecedentes.map(ant => {
      if (ant.id === selectedAntecedenteId) {
        return {
          ...ant,
          status: 'Subido',
          fileAttached: newAntecedenteFileName,
          updatedAt: new Date().toISOString().split('T')[0]
        };
      }
      return ant;
    }));

    setShowAttachAntecedente(false);
    setNewAntecedenteFileName('');
  };

  return (
    <div className="flex-1 p-6 space-y-6" id="fiscalizacion-supereduc-root">
      
      {/* Brand Header */}
      <div className="bg-slate-100 border border-violet-200 border-l-4 border-l-violet-600 text-slate-800 rounded-2xl p-6 shadow-xs flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="bg-amber-400 text-slate-900 text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full">Fiscalía Escolar</span>
            <span className="text-[10px] text-slate-500 font-mono">RBD: {activeSchoolRbd}</span>
          </div>
          <h2 className="text-2xl font-black font-sans leading-tight mt-1 text-slate-900">Inspección, Descargos & Fiscalizaciones</h2>
          <p className="text-xs text-slate-600 mt-1.5 max-w-2xl leading-relaxed">
            Módulo chile-específico para custodiar la documentation obligatoria requerida por fiscalizadores de la Superintendencia. 
            Permite emular visitas inspectivas de fiscalizadores de educación, calcular multas tipificadas y responder descargos administrativos formales en plazos vigentes.
          </p>
        </div>
        <div className="flex items-center gap-1.5 bg-slate-200 p-2.5 rounded-xl border border-slate-300 shrink-0 self-start md:self-auto">
          <Scale className="w-9 h-9 text-slate-600" />
          <div>
            <div className="text-[9px] text-slate-500 font-bold uppercase tracking-wider">Establecimiento actual</div>
            <div className="text-sm font-extrabold text-slate-900 truncate max-w-[150px]">{activeSchoolName}</div>
          </div>
        </div>
      </div>

      {/* Internal Menu Ribbon */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 dark:border-slate-800 pb-1 font-sans">
        <button
          onClick={() => setActiveFisSub('actas')}
          className={`px-4 py-2 text-xs font-bold rounded-lg transition-all ${
            activeFisSub === 'actas'
              ? 'bg-violet-600 text-white shadow-3xs'
              : 'text-slate-500 hover:text-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          👁️ Actas de Fiscalización Recibidas
        </button>
        <button
          onClick={() => setActiveFisSub('custodia')}
          className={`px-4 py-2 text-xs font-bold rounded-lg transition-all ${
            activeFisSub === 'custodia'
              ? 'bg-violet-600 text-white shadow-3xs'
              : 'text-slate-500 hover:text-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          🔒 Custodia Digital (Carpeta Sostenedor)
        </button>
        <button
          onClick={() => setActiveFisSub('plazos')}
          className={`px-4 py-2 text-xs font-bold rounded-lg transition-all ${
            activeFisSub === 'plazos'
              ? 'bg-violet-600 text-white shadow-3xs'
              : 'text-slate-500 hover:text-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          ⏱️ Plazos & Semáforo de Alertas
        </button>
        <button
          onClick={() => setActiveFisSub('sanciones')}
          className={`px-4 py-2 text-xs font-bold rounded-lg transition-all ${
            activeFisSub === 'sanciones'
              ? 'bg-violet-600 text-white shadow-3xs'
              : 'text-slate-500 hover:text-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          ⚖️ Procesos y Descargos de Multas (UTM)
        </button>
      </div>

      {/* SUBTAB CONTENT: ACTAS */}
      {activeFisSub === 'actas' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
            <div>
              <h3 className="text-base font-extrabold text-slate-900 dark:text-white">Actas de Auditoría Inspección</h3>
              <p className="text-xs text-slate-500 font-sans">Historial de visitas presenciales de agentes del Estado.</p>
            </div>
            <button
              onClick={() => setShowAddActa(true)}
              className="bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-xs px-3.5 py-2 rounded-xl flex items-center gap-1.5 shadow-2xs cursor-pointer transition-colors"
            >
              <Plus className="w-4 h-4" /> Registrar Visita / Acta Pública
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {actas.map((acta) => (
              <div key={acta.id} className="border border-slate-150 dark:border-slate-850 bg-white dark:bg-slate-900 rounded-2xl p-4 shadow-3xs relative flex flex-col justify-between">
                <div>
                  <div className="flex justify-between items-start gap-2">
                    <div>
                      <span className="text-[10px] bg-indigo-50 text-indigo-750 dark:bg-indigo-950/40 dark:text-indigo-400 font-black font-mono uppercase px-2 py-0.5 rounded">
                        FOLIO: {acta.actaFolio}
                      </span>
                      <h4 className="text-sm font-black text-slate-950 dark:text-white mt-1.5">Área Fokus: {acta.focusArea}</h4>
                    </div>
                    <span className={`px-2 py-0.5 text-[9.5px] font-black uppercase rounded-lg ${
                      acta.severityFound === 'Sin Observaciones'
                        ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300'
                        : acta.severityFound === 'Grave'
                          ? 'bg-rose-100 text-rose-800 dark:bg-rose-950/40 dark:text-rose-300'
                          : 'bg-amber-100 text-amber-800 dark:bg-amber-950/40 dark:text-amber-300'
                    }`}>
                      Gravedad: {acta.severityFound}
                    </span>
                  </div>

                  <p className="text-xs text-slate-500 mt-2 font-sans line-clamp-2">{acta.notes}</p>

                  <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 grid grid-cols-2 gap-2 text-[11px] text-slate-450 font-sans">
                    <div>
                      <span className="block font-bold text-slate-400 text-[10px] uppercase">Agente Ministerial</span>
                      <span className="text-slate-800 dark:text-slate-200 mt-0.5 block">{acta.agentName}</span>
                    </div>
                    <div>
                      <span className="block font-bold text-slate-400 text-[10px] uppercase">Fecha de Visita</span>
                      <span className="text-slate-800 dark:text-slate-200 mt-0.5 block font-mono">{acta.visitDate}</span>
                    </div>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between">
                  <div className="flex gap-2">
                    {acta.filesList?.map(f => (
                      <span key={f} className="text-[10.5px] text-indigo-650 bg-indigo-50 dark:bg-indigo-950/40 dark:text-indigo-400 font-bold px-2 py-1 rounded">
                        📄 {f}
                      </span>
                    ))}
                  </div>
                  <span className={`text-[10px] font-extrabold px-2 py-1 rounded-lg ${
                    acta.status === 'Sobresanado'
                      ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/20 dark:text-emerald-400'
                      : acta.status === 'Descargos Presentados'
                        ? 'bg-blue-50 text-blue-700 dark:bg-blue-950/20'
                        : 'bg-rose-50 text-rose-700 dark:bg-rose-950/20'
                  }`}>
                    {acta.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SUBTAB CONTENT: CUSTODIA DIGITAL */}
      {activeFisSub === 'custodia' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
            <div>
              <h3 className="text-base font-extrabold text-slate-900 dark:text-white">Custodia de Antecedentes Legales</h3>
              <p className="text-xs text-slate-500 font-sans">Caja fuerte digital con carpetas de cumplimiento exigidas por instructores en terreno.</p>
            </div>
            <button
              onClick={() => setShowAttachAntecedente(true)}
              className="bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-xs px-3.5 py-2 rounded-xl flex items-center gap-1.5 shadow-2xs cursor-pointer transition-colors"
            >
              <Plus className="w-4 h-4" /> Adjuntar Antecedente Custodia
            </button>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-3xs">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-800 text-[10px] uppercase font-black tracking-wider text-slate-500 dark:text-slate-400 border-b border-slate-150 dark:border-slate-800">
                <tr>
                  <th className="p-4">Sección / Carpeta OBLIGATORIA</th>
                  <th className="p-4">Documento Exigido</th>
                  <th className="p-4">Requerimiento</th>
                  <th className="p-4">Archivo Cargado</th>
                  <th className="p-4">Última Actualización</th>
                  <th className="p-4">Estado Auditoría</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
                {antecedentes.map((ant) => (
                  <tr key={ant.id} className="hover:bg-slate-50 dark:hover:bg-slate-850/50 transition-colors">
                    <td className="p-4 flex items-center gap-2 font-extrabold text-slate-950 dark:text-white">
                      <FolderLock className="w-4.5 h-4.5 text-slate-450 shrink-0" />
                      {ant.category}
                    </td>
                    <td className="p-4 font-bold text-slate-800 dark:text-slate-200">{ant.documentName}</td>
                    <td className="p-4 text-rose-500 font-bold">{ant.mandatory ? 'LEGAL MANDATORIO' : 'Opcional'}</td>
                    <td className="p-4 font-mono font-medium text-indigo-600 dark:text-indigo-400">
                      {ant.fileAttached ? `📂 ${ant.fileAttached}` : <span className="text-slate-450 italic">Sin cargar</span>}
                    </td>
                    <td className="p-4 font-mono text-slate-450">{ant.updatedAt || '-'}</td>
                    <td className="p-4">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase ${
                        ant.status === 'Subido'
                          ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300'
                          : 'bg-rose-100 text-rose-800 dark:bg-rose-950/40 dark:text-rose-300'
                      }`}>
                        {ant.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* SUBTAB CONTENT: PLAZOS Y ALERTAS */}
      {activeFisSub === 'plazos' && (
        <div className="space-y-6">
          <div className="border border-slate-150 dark:border-slate-850 bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-3xs flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div className="space-y-1">
              <h3 className="text-base font-extrabold text-slate-950 dark:text-white flex items-center gap-1.5 leading-tight text-rose-650">
                <BadgeAlert className="w-5 h-5 text-rose-600" /> Semáforo Administrativo de Plazos de Descargos
              </h3>
              <p className="text-xs text-slate-500 max-w-2xl font-sans">
                La ley otorga un plazo estricto de **10 o 15 días hábiles** desde la notificación de cargos para adjuntar descargos formales de fiscalización. Transcurrido este plazo, la sanción pecuniaria en UTM quedará ejecutoriada sin derecho a apelación administrativa.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {actas.filter(a => a.daysLeftToReply > 0).map(acta => (
              <div key={acta.id} className="border-l-4 border-l-rose-500 border border-slate-150 p-4 rounded-xl bg-rose-50/20 flex justify-between items-center gap-3">
                <div className="space-y-1">
                  <div className="text-[10px] font-black text-rose-600 font-mono tracking-wider">⚠️ PLAZO DE DESCARGOS VIGENTE</div>
                  <h4 className="text-[12.5px] font-extrabold dark:text-white">Folio Acta: {acta.actaFolio} ({acta.focusArea})</h4>
                  <div className="text-[11px] text-slate-500">
                    Notificado el {acta.visitDate}. Agente fiscalizador: {acta.agentName}
                  </div>
                </div>
                <div className="text-center shrink-0 bg-rose-100 p-2.5 rounded-xl border border-rose-200">
                  <div className="text-[11px] font-black text-rose-800">{acta.daysLeftToReply} Días</div>
                  <div className="text-[8.5px] text-rose-600 font-bold uppercase tracking-wider">Hábiles Restantes</div>
                </div>
              </div>
            ))}
            {actas.filter(a => a.daysLeftToReply === 0).map(acta => (
              <div key={acta.id} className="border-l-4 border-l-slate-300 border border-slate-150 p-4 rounded-xl bg-slate-50/20 flex justify-between items-center gap-3">
                <div className="space-y-1">
                  <div className="text-[10px] font-bold text-slate-500 font-mono tracking-wider">✓ PROCESO RESUELTO O SOBRESANADO</div>
                  <h4 className="text-[12.5px] font-extrabold text-slate-450 dark:text-slate-400">Folio Acta: {acta.actaFolio}</h4>
                  <div className="text-[11px] text-slate-450">{acta.notes}</div>
                </div>
                <div className="text-center bg-slate-100 text-slate-500 p-2.5 rounded-xl px-4 border border-slate-200">
                  <span className="text-[10.5px] font-black uppercase">Ok</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SUBTAB CONTENT: SANCIONES Y DESCARGOS */}
      {activeFisSub === 'sanciones' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
            <div>
              <h3 className="text-base font-extrabold text-slate-900 dark:text-white">Procesos Sancionatorios y Multas</h3>
              <p className="text-xs text-slate-500 font-sans">Simulador de alegaciones y multas estimadas en UTM / UF según la ley.</p>
            </div>
            <button
              onClick={() => {
                if (procesos.length === 0) return;
                setSelectedProcessId(procesos[0].id);
                setShowAddDescargo(true);
              }}
              className="bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-xs px-3.5 py-2 rounded-xl flex items-center gap-1.5 shadow-2xs cursor-pointer transition-all disabled:opacity-40"
              disabled={procesos.length === 0}
            >
              <FileSignature className="w-4 h-4" /> Presentar Escrito de Descargos
            </button>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-3xs">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-800 text-[10px] uppercase font-black tracking-wider text-slate-500 dark:text-slate-400 border-b border-slate-150 dark:border-slate-800">
                <tr>
                  <th className="p-4">Folio Resolución</th>
                  <th className="p-4">Acta de Origen</th>
                  <th className="p-4">Cargos Tipificados</th>
                  <th className="p-4 text-rose-650">Multa Estimada UTM</th>
                  <th className="p-4">Fecha Límite Alegar</th>
                  <th className="p-4">Alegato Escrito Adjunto</th>
                  <th className="p-4">Estado Administrativo</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
                {procesos.map((proc) => (
                  <tr key={proc.id} className="hover:bg-slate-50 dark:hover:bg-slate-850/50">
                    <td className="p-4 font-black flex items-center gap-2">
                      <Scale className="w-4 h-4 text-rose-500" />
                      {proc.processNumber}
                    </td>
                    <td className="p-4 font-mono text-slate-550">{proc.relatedActaFolio}</td>
                    <td className="p-4 font-medium max-w-xs truncate" title={proc.infractionType}>{proc.infractionType}</td>
                    <td className="p-4 font-black text-rose-600 font-mono text-sm">
                      {proc.estimatedFineUTM} UTM (~${(proc.estimatedFineUTM * 66500).toLocaleString('es-CL')})
                    </td>
                    <td className="p-4 font-mono font-medium">{proc.deadlineDate}</td>
                    <td className="p-4 max-w-xs truncate italic text-slate-450">
                      {proc.descargosSubmittedText ? `✓ "${proc.descargosSubmittedText.slice(0, 30)}..."` : 'Pendiente'}
                    </td>
                    <td className="p-4">
                      <span className={`px-2 py-0.5 text-[9px] font-black uppercase rounded ${
                        proc.status === 'Apelación'
                          ? 'bg-blue-105 text-blue-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}>
                        {proc.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* MODAL: ADD ACTA DETAILED */}
      {showAddActa && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center z-50 p-4 animate-in fade-in">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 w-full max-w-md rounded-2xl shadow-xl overflow-hidden flex flex-col font-sans">
            <div className="bg-slate-100 border-b border-slate-200 text-slate-800 p-4">
              <h4 className="text-sm font-black flex items-center gap-1.5 text-slate-900">⚖️ Registrar Acta de Visita Ministerial (Supereduc)</h4>
            </div>
            <form onSubmit={handleCreateActa} className="p-5 space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3 pb-1">
                <div className="space-y-1.5 my-1 text-left">
                  <label className="font-bold text-slate-500">Folio Acta</label>
                  <input
                    type="text"
                    required
                    placeholder="E.g. ACT-1293-2026"
                    value={newActaFolio}
                    onChange={(e) => setNewActaFolio(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-175 p-2 rounded-lg"
                  />
                </div>
                <div className="space-y-1.5 my-1 text-left">
                  <label className="font-bold text-slate-500">Nombre del Inspector</label>
                  <input
                    type="text"
                    required
                    placeholder="E.g. Claudio Silva"
                    value={newActaAgent}
                    onChange={(e) => setNewActaAgent(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-175 p-2 rounded-lg"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5 text-left">
                  <label className="font-bold text-slate-500">Área Inspeccionada</label>
                  <select
                    value={newActaArea}
                    onChange={(e) => setNewActaArea(e.target.value as any)}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-175 p-2 rounded-lg"
                  >
                    <option value="Finanzas y Rendición">Finanzas y Rendición</option>
                    <option value="Infraestructura">Infraestructura</option>
                    <option value="Libro Digital">Libro Digital</option>
                    <option value="Convivencia y Protocolos">Convivencia y Protocolos</option>
                  </select>
                </div>
                <div className="space-y-1.5 text-left">
                  <label className="font-bold text-slate-500">Severidad de Observación</label>
                  <select
                    value={newActaSev}
                    onChange={(e) => setNewActaSev(e.target.value as any)}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-175 p-2 rounded-lg"
                  >
                    <option value="Sin Observaciones">Sin Observaciones / Conforme</option>
                    <option value="Leve">Imperfecto Leve / Desestimable</option>
                    <option value="Media">Auditoría con Plazo</option>
                    <option value="Grave">Infracción Grave (con posible multa)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5 text-left">
                  <label className="font-bold text-slate-500">Plazo para Responder (Días)</label>
                  <input
                    type="number"
                    value={newActaDays}
                    onChange={(e) => setNewActaDays(Number(e.target.value))}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-175 p-2 rounded-lg"
                  />
                </div>
              </div>

              <div className="space-y-1.5 text-left">
                <label className="font-bold text-slate-500">Glosario de Observaciones / Antecedentes Requeridos</label>
                <textarea
                  required
                  placeholder="Escriba los reparos consignados en el acta de terreno por el inspector..."
                  value={newActaNotes}
                  onChange={(e) => setNewActaNotes(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-175 p-2 rounded-lg h-16"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowAddActa(false)}
                  className="px-4 py-2 bg-slate-100 dark:bg-slate-850 rounded-lg font-bold"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-indigo-650 hover:bg-indigo-700 text-white font-extrabold rounded-lg"
                >
                  Registrar Acta
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: PRESENTAR DESCARGOS */}
      {showAddDescargo && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center z-50 p-4 animate-in fade-in">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 w-full max-w-sm rounded-2xl shadow-xl overflow-hidden flex flex-col font-sans">
            <div className="bg-slate-100 border-b border-slate-200 text-slate-800 p-4">
              <h4 className="text-sm font-black flex items-center gap-1.5 text-slate-900">⚖️ Confección y Envío de Descargos</h4>
            </div>
            <form onSubmit={handleApplyDescargos} className="p-5 space-y-4 text-xs">
              <div className="space-y-1 my-1 text-left">
                <label className="font-bold text-slate-500">Seleccionar Resolución</label>
                <select
                  value={selectedProcessId}
                  onChange={(e) => setSelectedProcessId(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-175 p-2 rounded-lg"
                >
                  {procesos.map(p => (
                    <option key={p.id} value={p.id}>{p.processNumber} - {p.relatedActaFolio}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1 text-left">
                <label className="font-bold text-slate-500">Cuerpo del Alegato Administrativo</label>
                <textarea
                  required
                  placeholder="Por el presente escrito, en mi calidad de sostenedor legal del establecimiento, presento descargos para subsanar los cargos tipificados en relación a..."
                  value={descargosText}
                  onChange={(e) => setDescargosText(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-175 p-2 rounded-lg h-28"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowAddDescargo(false)}
                  className="px-4 py-2 bg-slate-100 dark:bg-slate-850 rounded-lg font-bold"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-indigo-650 hover:bg-indigo-700 text-white font-extrabold rounded-lg"
                >
                  Firmar & Presentar SII
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: ATTACH ANTECEDENTE */}
      {showAttachAntecedente && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center z-50 p-4 animate-in fade-in">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 w-full max-w-sm rounded-2xl shadow-xl overflow-hidden flex flex-col font-sans">
            <div className="bg-slate-100 border-b border-slate-200 text-slate-800 p-4">
              <h4 className="text-sm font-black flex items-center gap-1.5 text-slate-900">📂 Carga de Insumo Digital o Acta</h4>
            </div>
            <form onSubmit={handleAttachAntecedent} className="p-5 space-y-4 text-xs">
              <div className="space-y-1 text-left">
                <label className="font-bold text-slate-500">Casillero de Destino</label>
                <select
                  value={selectedAntecedenteId}
                  onChange={(e) => setSelectedAntecedenteId(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-175 p-2 rounded-lg"
                >
                  <option value="">Seleccione casillero...</option>
                  {antecedentes.map(ant => (
                    <option key={ant.id} value={ant.id}>{ant.category} - {ant.documentName}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1 text-left">
                <label className="font-bold text-slate-500">Nombre de Archivo PDF Auténtico</label>
                <input
                  type="text"
                  required
                  placeholder="E.g. CARTOLA_BANCARIA_MAYO.pdf"
                  value={newAntecedenteFileName}
                  onChange={(e) => setNewAntecedenteFileName(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-175 p-2 rounded-lg"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowAttachAntecedente(false)}
                  className="px-4 py-2 bg-slate-100 dark:bg-slate-850 rounded-lg font-bold"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-indigo-650 hover:bg-indigo-700 text-white font-extrabold rounded-lg hover:cursor-pointer"
                  disabled={!selectedAntecedenteId}
                >
                  Guardar en Custodia
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
