import React, { useState, useEffect } from 'react';
import { 
  DollarSign, 
  Plus, 
  TrendingUp, 
  Building2, 
  CreditCard, 
  CheckCircle2, 
  HelpCircle, 
  Coins, 
  PiggyBank, 
  FileText,
  Trash2,
  PieChart,
  ArrowDownLeft,
  Calendar
} from 'lucide-react';

interface SubvencionMineduc {
  id: string;
  month: string;
  subvencionGeneral: number;
  sepPreferencial: number;
  pieIntegracion: number;
  proRetencion: number;
  desempenoDocente: number;
  totalRecibido: number;
  status: 'Depositado' | 'En Tránsito';
}

interface CopagoColegio {
  id: string;
  studentId: string;
  studentName: string;
  grade: string;
  concept: string; // "Mensualidad Copago", "Matrícula Directa"
  amount: number;
  date: string;
  paymentMethod: 'Transferencia' | 'Efectivo' | 'Redcompra' | 'Cheque';
  comprobanteFolio: string;
}

interface IngresoPropio {
  id: string;
  concept: string;
  amount: number;
  category: 'Arriendo de Infraestructura' | 'Donaciones Terceros' | 'Venta de Uniformes o Kiosco' | 'Intereses de Cuentas' | 'Otro';
  date: string;
  notes?: string;
}

export default function IngresosSupereduc() {
  const [activeIngSub, setActiveIngSub] = useState<'subvenciones' | 'copago' | 'propios'>('subvenciones');

  // Persistence with localStorage 
  const [subvenciones, setSubvenciones] = useState<SubvencionMineduc[]>(() => {
    try {
      const saved = localStorage.getItem('zenclass_ingresos_subv_v1');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && Array.isArray(parsed)) return parsed;
      }
    } catch (e) {
      console.error("Error parsing subvenciones:", e);
    }
    return [];
  });

  const [copagos, setCopagos] = useState<CopagoColegio[]>(() => {
    try {
      const saved = localStorage.getItem('zenclass_ingresos_copago_v1');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && Array.isArray(parsed)) return parsed;
      }
    } catch (e) {
      console.error("Error parsing copagos:", e);
    }
    return [];
  });

  const [ingresosPropios, setIngresosPropios] = useState<IngresoPropio[]>(() => {
    try {
      const saved = localStorage.getItem('zenclass_ingresos_propios_v1');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && Array.isArray(parsed)) return parsed;
      }
    } catch (e) {
      console.error("Error parsing ingresosPropios:", e);
    }
    return [];
  });

  useEffect(() => {
    localStorage.setItem('zenclass_ingresos_subv_v1', JSON.stringify(subvenciones));
  }, [subvenciones]);

  useEffect(() => {
    localStorage.setItem('zenclass_ingresos_copago_v1', JSON.stringify(copagos));
  }, [copagos]);

  useEffect(() => {
    localStorage.setItem('zenclass_ingresos_propios_v1', JSON.stringify(ingresosPropios));
  }, [ingresosPropios]);

  // Form states and modals
  const [showAddSub, setShowAddSub] = useState(false);
  const [showAddCopago, setShowAddCopago] = useState(false);
  const [showAddPropio, setShowAddPropio] = useState(false);

  // Form selections
  const [newSubMonth, setNewSubMonth] = useState('2026-06');
  const [newSubGen, setNewSubGen] = useState(12000000);
  const [newSubSep, setNewSubSep] = useState(6000000);
  const [newSubPie, setNewSubPie] = useState(4000000);
  const [newSubPro, setNewSubPro] = useState(1000000);
  const [newSubDoc, setNewSubDoc] = useState(2300000);

  const [newCopName, setNewCopName] = useState('');
  const [newCopGrade, setNewCopGrade] = useState('1° Medio');
  const [newCopAmt, setNewCopAmt] = useState(35000);
  const [newCopMethod, setNewCopMethod] = useState<'Transferencia' | 'Efectivo' | 'Redcompra' | 'Cheque'>('Transferencia');
  const [newCopFolio, setNewCopFolio] = useState('');

  const [newPropConcept, setNewPropConcept] = useState('');
  const [newPropAmt, setNewPropAmt] = useState(100000);
  const [newPropCat, setNewPropCat] = useState<'Arriendo de Infraestructura' | 'Donaciones Terceros' | 'Venta de Uniformes o Kiosco' | 'Intereses de Cuentas' | 'Otro'>('Arriendo de Infraestructura');
  const [newPropNotes, setNewPropNotes] = useState('');

  const handleCreateSub = (e: React.FormEvent) => {
    e.preventDefault();
    const tot = Number(newSubGen) + Number(newSubSep) + Number(newSubPie) + Number(newSubPro) + Number(newSubDoc);
    const item: SubvencionMineduc = {
      id: `SUB-${newSubMonth}`,
      month: newSubMonth,
      subvencionGeneral: Number(newSubGen),
      sepPreferencial: Number(newSubSep),
      pieIntegracion: Number(newSubPie),
      proRetencion: Number(newSubPro),
      desempenoDocente: Number(newSubDoc),
      totalRecibido: tot,
      status: 'Depositado'
    };
    setSubvenciones([item, ...subvenciones]);
    setShowAddSub(false);
  };

  const handleCreateCopago = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCopName) return;
    const item: CopagoColegio = {
      id: `COP-${Date.now().toString().slice(-4)}`,
      studentId: `EST-COP-${Date.now().toString().slice(-3)}`,
      studentName: newCopName,
      grade: newCopGrade,
      concept: 'Mensualidad Regular',
      amount: Number(newCopAmt),
      date: new Date().toISOString().split('T')[0],
      paymentMethod: newCopMethod,
      comprobanteFolio: newCopFolio || `F-${Math.floor(Math.random() * 900000 + 100000)}`
    };
    setCopagos([item, ...copagos]);
    setShowAddCopago(false);
    setNewCopName('');
    setNewCopFolio('');
  };

  const handleCreatePropio = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPropConcept) return;
    const item: IngresoPropio = {
      id: `IP-${Date.now().toString().slice(-4)}`,
      concept: newPropConcept,
      amount: Number(newPropAmt),
      category: newPropCat,
      date: new Date().toISOString().split('T')[0],
      notes: newPropNotes
    };
    setIngresosPropios([item, ...ingresosPropios]);
    setShowAddPropio(false);
    setNewPropConcept('');
    setNewPropNotes('');
  };

  const totalSub = subvenciones.reduce((acc, c) => acc + c.totalRecibido, 0);
  const totalCop = copagos.reduce((acc, c) => acc + c.amount, 0);
  const totalProp = ingresosPropios.reduce((acc, c) => acc + c.amount, 0);

  return (
    <div className="flex-1 p-6 space-y-6" id="ingresos-supereduc-root">
      
      {/* Brand Title */}
      <div className="bg-slate-100 border border-violet-200 border-l-4 border-l-violet-600 text-slate-800 rounded-2xl p-6 shadow-xs flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="bg-amber-400 text-slate-900 text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full">Normativa de Rendición</span>
            <span className="text-[10px] text-slate-500 font-mono">Caja Única de Fondos</span>
          </div>
          <h2 className="text-2xl font-black font-sans leading-tight mt-1 text-slate-900">Gestión Integrada de Ingresos y Subvenciones</h2>
          <p className="text-xs text-slate-600 mt-1.5 max-w-2xl leading-relaxed font-sans">
            Módulo chile-específico para controlar la recepción de subvenciones estatales liquidas por Mineduc/MInisterio y auditar las recaudaciones por copago (FIC) e ingresos propios, asegurando cuentas separadas según exige el dictamen de Superintendencia de Educación de la República de Chile.
          </p>
        </div>
        <div className="flex items-center gap-1.5 bg-slate-200 p-2.5 rounded-xl border border-slate-300 shrink-0 self-start md:self-auto">
          <TrendingUp className="w-9 h-9 text-slate-600" />
          <div>
            <div className="text-[9px] text-slate-500 font-bold uppercase tracking-wider">Historial Total Liquidado</div>
            <div className="text-xl font-extrabold text-slate-900">${(totalSub + totalCop + totalProp).toLocaleString('es-CL')}</div>
          </div>
        </div>
      </div>

      {/* Internal Menu Bar */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 dark:border-slate-800 pb-1 font-sans">
        <button
          onClick={() => setActiveIngSub('subvenciones')}
          className={`px-4 py-2 text-xs font-bold rounded-lg transition-all ${
            activeIngSub === 'subvenciones'
              ? 'bg-violet-600 text-white shadow-3xs'
              : 'text-slate-500 hover:text-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          🏦 Subvenciones Estatales Mineduc
        </button>
        <button
          onClick={() => setActiveIngSub('copago')}
          className={`px-4 py-2 text-xs font-bold rounded-lg transition-all ${
            activeIngSub === 'copago'
              ? 'bg-violet-600 text-white shadow-3xs'
              : 'text-slate-500 hover:text-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          🤝 Financiamiento Compartido (Copago)
        </button>
        <button
          onClick={() => setActiveIngSub('propios')}
          className={`px-4 py-2 text-xs font-bold rounded-lg transition-all ${
            activeIngSub === 'propios'
              ? 'bg-violet-600 text-white shadow-3xs'
              : 'text-slate-500 hover:text-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          💼 Ingresos Propios Recaudados
        </button>
      </div>

      {/* SUBTAB CONTENT: SUBVENCIONES */}
      {activeIngSub === 'subvenciones' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
            <div>
              <h3 className="text-base font-extrabold text-slate-900 dark:text-white">Liquidación de Subvenciones Mensuales</h3>
              <p className="text-xs text-slate-500">Montos depositados por la Tesorería General de la República (TGR) para cada fondo.</p>
            </div>
            <button
              onClick={() => setShowAddSub(true)}
              className="bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-xs px-3.5 py-2 rounded-xl flex items-center gap-1.5 shadow-2xs cursor-pointer transition-colors"
            >
              <Plus className="w-4 h-4" /> Declarar Depósito Mineduc
            </button>
          </div>

          {/* Quick Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="border border-slate-150 p-4 rounded-2xl bg-white dark:bg-slate-900 flex items-center gap-3">
              <span className="p-3 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 rounded-xl font-bold font-sans">General</span>
              <div>
                <span className="text-[9px] text-slate-400 font-bold block uppercase tracking-wider">Subvención Regular</span>
                <span className="text-sm font-black dark:text-white">
                  ${subvenciones.reduce((acc, curr) => acc + curr.subvencionGeneral, 0).toLocaleString('es-CL')}
                </span>
              </div>
            </div>
            <div className="border border-slate-150 p-4 rounded-2xl bg-white dark:bg-slate-900 flex items-center gap-3">
              <span className="p-3 bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 rounded-xl font-bold font-sans">SEP</span>
              <div>
                <span className="text-[9px] text-slate-400 font-bold block uppercase tracking-wider">Fondo SEP (Preferencial)</span>
                <span className="text-sm font-black dark:text-white">
                  ${subvenciones.reduce((acc, curr) => acc + curr.sepPreferencial, 0).toLocaleString('es-CL')}
                </span>
              </div>
            </div>
            <div className="border border-slate-150 p-4 rounded-2xl bg-white dark:bg-slate-900 flex items-center gap-3">
              <span className="p-3 bg-teal-50 dark:bg-teal-950/40 text-teal-600 dark:text-teal-400 rounded-xl font-bold font-sans">PIE</span>
              <div>
                <span className="text-[9px] text-slate-400 font-bold block uppercase tracking-wider">Fondo PIE (Integración)</span>
                <span className="text-sm font-black dark:text-white">
                  ${subvenciones.reduce((acc, curr) => acc + curr.pieIntegracion, 0).toLocaleString('es-CL')}
                </span>
              </div>
            </div>
            <div className="border border-slate-150 p-4 rounded-2xl bg-white dark:bg-slate-900 flex items-center gap-3">
              <span className="p-3 bg-violet-50 dark:bg-violet-950/40 text-violet-600 dark:text-violet-400 rounded-xl font-bold font-sans">Otros</span>
              <div>
                <span className="text-[9px] text-slate-400 font-bold block uppercase tracking-wider">Desempeño / Pro-Ret.</span>
                <span className="text-sm font-black dark:text-white">
                  ${subvenciones.reduce((acc, curr) => acc + curr.desempenoDocente + curr.proRetencion, 0).toLocaleString('es-CL')}
                </span>
              </div>
            </div>
          </div>

          {/* Subventions list */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-3xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 dark:bg-slate-800 text-[10px] uppercase font-black tracking-wider text-slate-500 dark:text-slate-400 border-b border-slate-150 dark:border-slate-800">
                  <tr>
                    <th className="p-4">Período / Mes</th>
                    <th className="p-4">Subs. General</th>
                    <th className="p-4">Fondo SEP</th>
                    <th className="p-4">Programa PIE</th>
                    <th className="p-4">Pro-Retención</th>
                    <th className="p-4">Desempeño Profesional</th>
                    <th className="p-4 text-indigo-750 font-black">Monto Total Liquidado</th>
                    <th className="p-4">Estado</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
                  {subvenciones.map((sub) => (
                    <tr key={sub.id} className="hover:bg-slate-50 dark:hover:bg-slate-850/50">
                      <td className="p-4 font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-indigo-500 shrink-0" />
                        {sub.month}
                      </td>
                      <td className="p-4 font-mono font-medium">${sub.subvencionGeneral.toLocaleString('es-CL')}</td>
                      <td className="p-4 font-mono text-amber-600 dark:text-amber-400 font-semibold">${sub.sepPreferencial.toLocaleString('es-CL')}</td>
                      <td className="p-4 font-mono text-teal-600 dark:text-teal-400 font-semibold">${sub.pieIntegracion.toLocaleString('es-CL')}</td>
                      <td className="p-4 font-mono text-slate-500">${sub.proRetencion.toLocaleString('es-CL')}</td>
                      <td className="p-4 font-mono text-indigo-600 dark:text-indigo-400">${sub.desempenoDocente.toLocaleString('es-CL')}</td>
                      <td className="p-4 text-sm font-black text-indigo-700 dark:text-indigo-300">${sub.totalRecibido.toLocaleString('es-CL')}</td>
                      <td className="p-4">
                        <span className="px-2 py-0.5 text-[9px] font-black uppercase rounded-lg bg-emerald-100 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300">
                          {sub.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* SUBTAB CONTENT: COPAGO */}
      {activeIngSub === 'copago' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
            <div>
              <h3 className="text-base font-extrabold text-slate-900 dark:text-white">Financiamiento Compartido</h3>
              <p className="text-xs text-slate-500">Recaudaciones cobradas a padres y apoderados vigentes.</p>
            </div>
            <button
              onClick={() => setShowAddCopago(true)}
              className="bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-xs px-3.5 py-2 rounded-xl flex items-center gap-1.5 shadow-2xs cursor-pointer transition-colors"
            >
              <Plus className="w-4 h-4" /> Registrar Recibo Copago
            </button>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-3xs">
            {copagos.length === 0 ? (
              <div className="text-center py-12 text-xs italic text-slate-450">No hay registros de copago agregados.</div>
            ) : (
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 dark:bg-slate-800 text-[10px] uppercase font-black tracking-wider text-slate-500 dark:text-slate-400 border-b border-slate-150 dark:border-slate-800">
                  <tr>
                    <th className="p-4">Estudiante / Curso</th>
                    <th className="p-4">Concepto</th>
                    <th className="p-4">Monto Cobrado</th>
                    <th className="p-4">Fecha Recibo</th>
                    <th className="p-4">Medio de Pago</th>
                    <th className="p-4">Folio Comprobante</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
                  {copagos.map((cop) => (
                    <tr key={cop.id} className="hover:bg-slate-50 dark:hover:bg-slate-850/50">
                      <td className="p-4">
                        <div className="font-extrabold text-slate-900 dark:text-white">{cop.studentName}</div>
                        <div className="text-[10px] font-medium text-slate-500">{cop.grade}</div>
                      </td>
                      <td className="p-4 font-medium">{cop.concept}</td>
                      <td className="p-4 font-black text-emerald-600">${cop.amount.toLocaleString('es-CL')}</td>
                      <td className="p-4 font-mono text-slate-500">{cop.date}</td>
                      <td className="p-4">
                        <span className="bg-blue-50 text-blue-700 dark:bg-blue-950/40 dark:text-blue-300 px-2 py-0.5 rounded text-[10px] font-bold">
                          {cop.paymentMethod}
                        </span>
                      </td>
                      <td className="p-4 font-mono font-bold text-indigo-650 dark:text-indigo-400">{cop.comprobanteFolio}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}

      {/* SUBTAB CONTENT: INGRESOS PROPIOS */}
      {activeIngSub === 'propios' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
            <div>
              <h3 className="text-base font-extrabold text-slate-900 dark:text-white">Ingresos Propios o No Estatales</h3>
              <p className="text-xs text-slate-500">Recursos generados de forma independiente por el establecimiento.</p>
            </div>
            <button
              onClick={() => setShowAddPropio(true)}
              className="bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-xs px-3.5 py-2 rounded-xl flex items-center gap-1.5 shadow-2xs cursor-pointer transition-colors"
            >
              <Plus className="w-4 h-4" /> Ingresar Recurso Propio
            </button>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-3xs">
            {ingresosPropios.length === 0 ? (
              <div className="text-center py-12 text-xs italic text-slate-450">Sin registros de ingresos independientes.</div>
            ) : (
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 dark:bg-slate-800 text-[10px] uppercase font-black tracking-wider text-slate-500 dark:text-slate-400 border-b border-slate-150 dark:border-slate-800">
                  <tr>
                    <th className="p-4">Concepto</th>
                    <th className="p-4">Clasificación / Categoría</th>
                    <th className="p-4">Monto ($)</th>
                    <th className="p-4">Fecha Pago</th>
                    <th className="p-4">Notas Adjuntas</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
                  {ingresosPropios.map((ip) => (
                    <tr key={ip.id} className="hover:bg-slate-50 dark:hover:bg-slate-850/50">
                      <td className="p-4 font-black text-slate-950 dark:text-white">{ip.concept}</td>
                      <td className="p-4">
                        <span className="text-[10px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 px-2 py-1 rounded">
                          {ip.category}
                        </span>
                      </td>
                      <td className="p-4 font-extrabold text-emerald-600">${ip.amount.toLocaleString('es-CL')}</td>
                      <td className="p-4 font-mono text-slate-500">{ip.date}</td>
                      <td className="p-4 italic text-slate-450">{ip.notes || '-'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}

      {/* MODAL: ADD EXTRA DEPOSIT */}
      {showAddSub && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center z-50 p-4 animate-in fade-in">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 w-full max-w-md rounded-2xl shadow-xl overflow-hidden flex flex-col font-sans">
            <div className="bg-slate-100 border-b border-slate-200 text-slate-800 p-4">
              <h4 className="text-sm font-black flex items-center gap-1.5 text-slate-900">🏦 Declarar Cobro Liquidado Mineduc</h4>
            </div>
            <form onSubmit={handleCreateSub} className="p-5 space-y-3.5 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1 my-1 text-left">
                  <label className="font-bold text-slate-500">Período de Pago</label>
                  <input
                    type="month"
                    value={newSubMonth}
                    onChange={(e) => setNewSubMonth(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-175 p-2 rounded-lg"
                  />
                </div>
                <div className="space-y-1 my-1 text-left">
                  <label className="font-bold text-slate-500">Subvención General ($)</label>
                  <input
                    type="number"
                    value={newSubGen}
                    onChange={(e) => setNewSubGen(Number(e.target.value))}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-175 p-2 rounded-lg"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1 text-left">
                  <label className="font-bold text-slate-500">Fondo SEP ($)</label>
                  <input
                    type="number"
                    value={newSubSep}
                    onChange={(e) => setNewSubSep(Number(e.target.value))}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-175 p-2 rounded-lg"
                  />
                </div>
                <div className="space-y-1 text-left">
                  <label className="font-bold text-slate-500">Programa PIE ($)</label>
                  <input
                    type="number"
                    value={newSubPie}
                    onChange={(e) => setNewSubPie(Number(e.target.value))}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-175 p-2 rounded-lg"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1 text-left">
                  <label className="font-bold text-slate-500">Subvención Pro-Retención ($)</label>
                  <input
                    type="number"
                    value={newSubPro}
                    onChange={(e) => setNewSubPro(Number(e.target.value))}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-175 p-2 rounded-lg"
                  />
                </div>
                <div className="space-y-1 text-left">
                  <label className="font-bold text-slate-500">Desempeño Docente ($)</label>
                  <input
                    type="number"
                    value={newSubDoc}
                    onChange={(e) => setNewSubDoc(Number(e.target.value))}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-175 p-2 rounded-lg"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowAddSub(false)}
                  className="px-4 py-2 bg-slate-100 dark:bg-slate-850 rounded-lg font-bold"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-indigo-650 hover:bg-indigo-700 text-white font-extrabold rounded-lg"
                >
                  Registrar Ficha
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: ADD COPAGO */}
      {showAddCopago && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center z-50 p-4 animate-in fade-in">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 w-full max-w-sm rounded-2xl shadow-xl overflow-hidden flex flex-col font-sans">
            <div className="bg-slate-100 border-b border-slate-200 text-slate-800 p-4">
              <h4 className="text-sm font-black flex items-center gap-1.5 text-slate-900">🤝 Registrar Recibo de Financiamiento</h4>
            </div>
            <form onSubmit={handleCreateCopago} className="p-5 space-y-4 text-xs">
              <div className="space-y-1 text-left">
                <label className="font-bold text-slate-500">Nombre Completo del Alumno</label>
                <input
                  type="text"
                  required
                  placeholder="E.g. Felipe Aranda"
                  value={newCopName}
                  onChange={(e) => setNewCopName(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-175 p-2 rounded-lg"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1 text-left">
                  <label className="font-bold text-slate-500">Curso</label>
                  <input
                    type="text"
                    value={newCopGrade}
                    onChange={(e) => setNewCopGrade(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-175 p-2 rounded-lg"
                  />
                </div>
                <div className="space-y-1 text-left">
                  <label className="font-bold text-slate-500">Monto Mensual ($)</label>
                  <input
                    type="number"
                    value={newCopAmt}
                    onChange={(e) => setNewCopAmt(Number(e.target.value))}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-175 p-2 rounded-lg"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1 text-left">
                  <label className="font-bold text-slate-500">Medio de Pago</label>
                  <select
                    value={newCopMethod}
                    onChange={(e) => setNewCopMethod(e.target.value as any)}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-175 p-2 rounded-lg"
                  >
                    <option value="Transferencia">Transferencia Bancaria</option>
                    <option value="Redcompra">Tarjetas de Débito/Crédito</option>
                    <option value="Efectivo">Efectivo Directo</option>
                    <option value="Cheque">Cheque</option>
                  </select>
                </div>
                <div className="space-y-1 text-left">
                  <label className="font-bold text-slate-500">Folio Comprobante</label>
                  <input
                    type="text"
                    placeholder="E.g. TR-29104"
                    value={newCopFolio}
                    onChange={(e) => setNewCopFolio(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-175 p-2 rounded-lg"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowAddCopago(false)}
                  className="px-4 py-2 bg-slate-100 dark:bg-slate-850 rounded-lg font-bold"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-indigo-650 hover:bg-indigo-700 text-white font-extrabold rounded-lg"
                >
                  Registrar Recibo
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: ADD PROPIO */}
      {showAddPropio && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center z-50 p-4 animate-in fade-in">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 w-full max-w-sm rounded-2xl shadow-xl overflow-hidden flex flex-col font-sans">
            <div className="bg-gradient-to-r from-violet-850 to-indigo-900 text-white p-4">
              <h4 className="text-sm font-black flex items-center gap-1.5">💼 Declarar Ingreso Propio o Directo</h4>
            </div>
            <form onSubmit={handleCreatePropio} className="p-5 space-y-4 text-xs">
              <div className="space-y-1 text-left">
                <label className="font-bold text-slate-500">Concepto de Recepción</label>
                <input
                  type="text"
                  required
                  placeholder="E.g. Venta de uniformes remanentes"
                  value={newPropConcept}
                  onChange={(e) => setNewPropConcept(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-175 p-2 rounded-lg"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1 text-left">
                  <label className="font-bold text-slate-500">Monto total ($)</label>
                  <input
                    type="number"
                    value={newPropAmt}
                    onChange={(e) => setNewPropAmt(Number(e.target.value))}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-175 p-2 rounded-lg"
                  />
                </div>
                <div className="space-y-1 text-left">
                  <label className="font-bold text-slate-500">Categoría</label>
                  <select
                    value={newPropCat}
                    onChange={(e) => setNewPropCat(e.target.value as any)}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-175 p-2 rounded-lg"
                  >
                    <option value="Arriendo de Infraestructura">Arriendo de Infraestructura</option>
                    <option value="Donaciones Terceros">Donaciones Terceros</option>
                    <option value="Venta de Uniformes o Kiosco">Venta de Uniformes o Kiosco</option>
                    <option value="Intereses de Cuentas">Intereses de Cuentas</option>
                    <option value="Otro">Otro independiente</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1 text-left">
                <label className="font-bold text-slate-500">Observaciones</label>
                <textarea
                  value={newPropNotes}
                  onChange={(e) => setNewPropNotes(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-175 p-2 rounded-lg h-16"
                  placeholder="Detalles adicionales del origen del ingreso..."
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowAddPropio(false)}
                  className="px-4 py-2 bg-slate-100 dark:bg-slate-850 rounded-lg font-bold"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-indigo-650 hover:bg-indigo-700 text-white font-extrabold rounded-lg"
                >
                  Ingresar Registro
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
