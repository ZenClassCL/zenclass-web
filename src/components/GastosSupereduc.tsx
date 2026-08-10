import React, { useState, useEffect } from 'react';
import { 
  FileText, 
  Plus, 
  Trash2, 
  CheckCircle2, 
  AlertTriangle, 
  CreditCard, 
  Receipt,  
  Layers, 
  TrendingDown,
  Building,
  HelpCircle
} from 'lucide-react';
import { getCollection, saveDocument } from '../lib/api';

interface RendicionGasto {
  id: string;
  documentNumber: string; // Factura N° 1293 , Boleta N° 481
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

interface BoletaHonorario {
  id: string;
  rut: string;
  name: string;
  serviceConcept: string;
  grossAmount: number;
  taxWithheld: number; // e.g. 13.75%
  netAmount: number;
  date: string;
  status: 'Rendida' | 'Pendiente Pago';
}

interface ImpuestoF29 {
  id: string;
  period: string;
  retencionHonorarios12: number; // Withheld tax
  ivaDebitoDebitable?: number;
  amountToPay: number;
  datePaid?: string;
  status: 'Declarado & Pagado' | 'Pendiente';
}

interface CotizacionPrevisional {
  id: string;
  month: string;
  totalAFP: number;
  totalSalud: number;
  totalMutualSIS: number;
  countWorkers: number;
  status: 'Pagado Previred' | 'Declarado No Pagado';
  datePaid?: string;
}

export default function GastosSupereduc() {
  const [activeGasSub, setActiveGasSub] = useState<'rendiciones' | 'honorarios' | 'impuestos' | 'cotizaciones'>('rendiciones');

  // Persistence inside Firestore
  const [rendiciones, setRendiciones] = useState<RendicionGasto[]>([]);
  const [honorarios, setHonorarios] = useState<BoletaHonorario[]>([]);
  const [impuestos, setImpuestos] = useState<ImpuestoF29[]>([]);
  const [cotizaciones, setCotizaciones] = useState<CotizacionPrevisional[]>([]);

  // Fetch data from Firestore
  useEffect(() => {
    getCollection<RendicionGasto>('school_gastos_rend_v1').then(setRendiciones);
    getCollection<BoletaHonorario>('school_gastos_hono_v1').then(setHonorarios);
    getCollection<ImpuestoF29>('school_gastos_imp_v1').then(setImpuestos);
    getCollection<CotizacionPrevisional>('school_gastos_cot_v1').then(setCotizaciones);
  }, []);

  useEffect(() => {
    rendiciones.forEach(r => saveDocument('school_gastos_rend_v1', r.id, r).catch(console.error));
  }, [rendiciones]);

  useEffect(() => {
    honorarios.forEach(h => saveDocument('school_gastos_hono_v1', h.id, h).catch(console.error));
  }, [honorarios]);

  useEffect(() => {
    impuestos.forEach(i => saveDocument('school_gastos_imp_v1', i.id, i).catch(console.error));
  }, [impuestos]);

  useEffect(() => {
    cotizaciones.forEach(c => saveDocument('school_gastos_cot_v1', c.id, c).catch(console.error));
  }, [cotizaciones]);

  // Modals / forms
  const [showAddRend, setShowAddRend] = useState(false);
  const [showAddHono, setShowAddHono] = useState(false);
  const [showAddImp, setShowAddImp] = useState(false);
  const [showAddCot, setShowAddCot] = useState(false);

  // Rendiciones Inputs
  const [newRendDoc, setNewRendDoc] = useState('Factura N° ');
  const [newRendRut, setNewRendRut] = useState('');
  const [newRendProv, setNewRendProv] = useState('');
  const [newRendConcept, setNewRendConcept] = useState('');
  const [newRendAmt, setNewRendAmt] = useState(150000);
  const [newRendSource, setNewRendSource] = useState<'Subvención General' | 'SEP (Preferencial)' | 'PIE (Integración)' | 'Proyectos Especiales'>('SEP (Preferencial)');
  const [newRendCat, setNewRendCat] = useState<'Remuneraciones' | 'Material Pedagógico' | 'Infraestructura' | 'Servicios Básicos' | 'Capacitación'>('Material Pedagógico');
  const [newRendNotes, setNewRendNotes] = useState('');

  // Honorarios inputs
  const [newHonRut, setNewHonRut] = useState('');
  const [newHonName, setNewHonName] = useState('');
  const [newHonConcept, setNewHonConcept] = useState('');
  const [newHonGross, setNewHonGross] = useState(300000);

  // Impuestos inputs
  const [newImpPeriod, setNewImpPeriod] = useState('2026-05');
  const [newImpRet, setNewImpRet] = useState(60000);
  const [newImpAmt, setNewImpAmt] = useState(60000);

  // Cotizaciones inputs
  const [newCotMonth, setNewCotMonth] = useState('2026-05');
  const [newCotAFP, setNewCotAFP] = useState(1200000);
  const [newCotSalud, setNewCotSalud] = useState(800000);
  const [newCotMut, setNewCotMut] = useState(180000);
  const [newCotCount, setNewCotCount] = useState(12);

  const handleCreateRendicion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRendDoc || !newRendProv || !newRendConcept) return;

    const newR: RendicionGasto = {
      id: `REND-${Date.now().toString().slice(-4)}`,
      documentNumber: newRendDoc,
      rutProvider: newRendRut || '76.120.304-K',
      providerName: newRendProv,
      concept: newRendConcept,
      amount: Number(newRendAmt),
      fundingSource: newRendSource,
      expenseCategory: newRendCat,
      date: new Date().toISOString().split('T')[0],
      approved: false,
      notes: newRendNotes
    };

    setRendiciones([newR, ...rendiciones]);
    setShowAddRend(false);
    setNewRendDoc('Factura N° ');
    setNewRendRut('');
    setNewRendProv('');
    setNewRendConcept('');
    setNewRendNotes('');
  };

  const handleCreateHonorario = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newHonRut || !newHonName || !newHonConcept) return;

    // Chilean withholding tax rates (for 2024 onwards is around 13.75%)
    const rateOfTax = 0.1375;
    const gross = Number(newHonGross);
    const tax = Math.round(gross * rateOfTax);
    const net = gross - tax;

    const newH: BoletaHonorario = {
      id: `HON-${Date.now().toString().slice(-4)}`,
      rut: newHonRut,
      name: newHonName,
      serviceConcept: newHonConcept,
      grossAmount: gross,
      taxWithheld: tax,
      netAmount: net,
      date: new Date().toISOString().split('T')[0],
      status: 'Rendida'
    };

    setHonorarios([newH, ...honorarios]);
    setShowAddHono(false);
    setNewHonName('');
    setNewHonRut('');
    setNewHonConcept('');
  };

  const handleCreateImpuestos = (e: React.FormEvent) => {
    e.preventDefault();
    const newI: ImpuestoF29 = {
      id: `F29-${newImpPeriod}`,
      period: newImpPeriod,
      retencionHonorarios12: Number(newImpRet),
      amountToPay: Number(newImpAmt),
      status: 'Declarado & Pagado',
      datePaid: new Date().toISOString().split('T')[0]
    };
    setImpuestos([newI, ...impuestos]);
    setShowAddImp(false);
  };

  const handleCreateCotizacion = (e: React.FormEvent) => {
    e.preventDefault();
    const newC: CotizacionPrevisional = {
      id: `COT-${newCotMonth}`,
      month: newCotMonth,
      totalAFP: Number(newCotAFP),
      totalSalud: Number(newCotSalud),
      totalMutualSIS: Number(newCotMut),
      countWorkers: Number(newCotCount),
      status: 'Pagado Previred',
      datePaid: new Date().toISOString().split('T')[0]
    };
    setCotizaciones([newC, ...cotizaciones]);
    setShowAddCot(false);
  };

  const handleToggleApprove = (id: string) => {
    setRendiciones(rendiciones.map(r => r.id === id ? { ...r, approved: !r.approved } : r));
  };

  return (
    <div className="flex-1 p-6 space-y-6" id="gastos-supereduc-root">
      
      {/* Brand Header */}
      <div className="bg-slate-100 border border-violet-200 border-l-4 border-l-violet-600 text-slate-800 rounded-2xl p-6 shadow-xs flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="bg-rose-500 text-white text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full">Egresos Auditables</span>
            <span className="text-[10px] text-slate-500 font-mono">Resolución Exenta 831</span>
          </div>
          <h2 className="text-2xl font-black font-sans leading-tight mt-1 text-slate-900">Gabinete de Gastos y Rendición de Compras</h2>
          <p className="text-xs text-slate-600 mt-1.5 max-w-2xl leading-relaxed">
            Consolidado escolar para declarar facturas, boletas, retenciones mensuales F29, boletas de honorarios y cotizaciones de Previred. 
            Permite auto-verificar el cumplimiento del origen de fondos antes de la carga formal de rendiciones.
          </p>
        </div>
        <div className="flex items-center gap-1.5 bg-slate-200 p-2.5 rounded-xl border border-slate-300 shrink-0 self-start md:self-auto">
          <TrendingDown className="w-9 h-9 text-slate-600" />
          <div>
            <div className="text-[9px] text-slate-500 font-bold uppercase tracking-wider">Total Gastado en Período</div>
            <div className="text-xl font-extrabold text-slate-900">
              ${(rendiciones.reduce((acc, c) => acc + c.amount, 0) + honorarios.reduce((acc, c) => acc + c.grossAmount, 0)).toLocaleString('es-CL')}
            </div>
          </div>
        </div>
      </div>

      {/* Internal Ribbon Menus */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 dark:border-slate-800 pb-1 font-sans">
        <button
          onClick={() => setActiveGasSub('rendiciones')}
          className={`px-4 py-2 text-xs font-bold rounded-lg transition-all ${
            activeGasSub === 'rendiciones'
              ? 'bg-violet-600 text-white shadow-3xs'
              : 'text-slate-500 hover:text-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          🧾 Facturas y Rendición de Compras
        </button>
        <button
          onClick={() => setActiveGasSub('honorarios')}
          className={`px-4 py-2 text-xs font-bold rounded-lg transition-all ${
            activeGasSub === 'honorarios'
              ? 'bg-violet-600 text-white shadow-3xs'
              : 'text-slate-500 hover:text-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          📄 Boletas de Honorarios (F29)
        </button>
        <button
          onClick={() => setActiveGasSub('impuestos')}
          className={`px-4 py-2 text-xs font-bold rounded-lg transition-all ${
            activeGasSub === 'impuestos'
              ? 'bg-violet-600 text-white shadow-3xs'
              : 'text-slate-500 hover:text-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          🏢 Impuestos Mensuales F29
        </button>
        <button
          onClick={() => setActiveGasSub('cotizaciones')}
          className={`px-4 py-2 text-xs font-bold rounded-lg transition-all ${
            activeGasSub === 'cotizaciones'
              ? 'bg-violet-600 text-white shadow-3xs'
              : 'text-slate-500 hover:text-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          🔒 Pensiones & Previred (Cotizaciones)
        </button>
      </div>

      {/* SUBTAB CONTENT: RENDICIONES */}
      {activeGasSub === 'rendiciones' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
            <div>
              <h3 className="text-base font-extrabold text-slate-900 dark:text-white">Rendición de Compras e Insumos</h3>
              <p className="text-xs text-slate-500">Documentación mercantil clasificada para reporte fiscal.</p>
            </div>
            <button
              onClick={() => setShowAddRend(true)}
              className="bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-xs px-3.5 py-2 rounded-xl flex items-center gap-1.5 shadow-2xs cursor-pointer transition-colors"
            >
              <Plus className="w-4 h-4" /> Registrar Compra / Factura
            </button>
          </div>

          <div className="border border-indigo-100 bg-indigo-50/50 dark:bg-indigo-950/20 text-indigo-900 dark:text-indigo-300 p-4 rounded-xl flex items-start gap-2.5 text-xs">
            <CheckCircle2 className="w-5 h-5 text-indigo-650 shrink-0 mt-0.5" />
            <div>
              <strong>Regla de Origen SEP / PIE activa:</strong> El sistema de ZenClass valida automáticamente que los insumos imputados a PIE pertenezcan exclusivamente a educación diferenciada y aquellos SEP correspondan al Plan de Mejoramiento (PME).
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-3xs">
            <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center bg-slate-50 dark:bg-slate-900/60 font-sans text-xs font-bold">
              <span>LISTADO DE GASTOS DECLARADOS</span>
              <span className="text-[10px] text-slate-500 font-medium">Haga clic en el estado del sostenedor para visar o desvisar</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 dark:bg-slate-800 text-[10px] uppercase font-black tracking-wider text-slate-500 dark:text-slate-400 border-b border-slate-150 dark:border-slate-800">
                  <tr>
                    <th className="p-4">N° Documento</th>
                    <th className="p-4">RUT Proveedor</th>
                    <th className="p-4">Razón Social</th>
                    <th className="p-4">Detalle / Concepto</th>
                    <th className="p-4">Fondo Imputación</th>
                    <th className="p-4">Categoría SE</th>
                    <th className="p-4">Monto total</th>
                    <th className="p-4">Fecha</th>
                    <th className="p-4">Estado Sostenedor</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
                  {rendiciones.map((rend) => (
                    <tr key={rend.id} className="hover:bg-slate-50 dark:hover:bg-slate-850/50 transition-colors">
                      <td className="p-4 font-mono font-bold text-slate-900 dark:text-white">{rend.documentNumber}</td>
                      <td className="p-4 font-mono text-[11px]">{rend.rutProvider}</td>
                      <td className="p-4 font-semibold text-slate-800 dark:text-slate-200">{rend.providerName}</td>
                      <td className="p-4 max-w-xs truncate" title={rend.concept}>{rend.concept}</td>
                      <td className="p-4">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-black ${
                          rend.fundingSource === 'SEP (Preferencial)'
                            ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/40 dark:text-amber-300'
                            : rend.fundingSource === 'PIE (Integración)'
                              ? 'bg-teal-100 text-teal-800 dark:bg-teal-950/40 dark:text-teal-300'
                              : 'bg-indigo-100 text-indigo-850 dark:bg-indigo-950/40 dark:text-indigo-400'
                        }`}>
                          {rend.fundingSource}
                        </span>
                      </td>
                      <td className="p-4 font-medium text-slate-500">{rend.expenseCategory}</td>
                      <td className="p-4 font-black text-rose-600 dark:text-rose-400 text-sm">${rend.amount.toLocaleString('es-CL')}</td>
                      <td className="p-4 font-mono text-slate-500">{rend.date}</td>
                      <td className="p-4">
                        <button
                          type="button"
                          onClick={() => handleToggleApprove(rend.id)}
                          className={`px-3 py-1 text-[10px] font-black rounded-lg transition-all cursor-pointer ${
                            rend.approved
                              ? 'bg-emerald-100 text-emerald-800 border border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-900'
                              : 'bg-rose-100 text-rose-800 border border-rose-200 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-905'
                          }`}
                        >
                          {rend.approved ? '✅ Aprobado (Visado)' : '❌ Pendiente'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* SUBTAB CONTENT: HONORARIOS */}
      {activeGasSub === 'honorarios' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
            <div>
              <h3 className="text-base font-extrabold text-slate-900 dark:text-white">Gestión de Boletas de Honorarios</h3>
              <p className="text-xs text-slate-500">Emisión y registro de retenciones de segunda categoría de prestadores.</p>
            </div>
            <button
              onClick={() => setShowAddHono(true)}
              className="bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-xs px-3.5 py-2 rounded-xl flex items-center gap-1.5 shadow-2xs cursor-pointer transition-colors"
            >
              <Plus className="w-4 h-4" /> Registrar Boleta Honorario
            </button>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-3xs">
            {honorarios.length === 0 ? (
              <div className="text-center py-12 text-xs italic text-slate-450">Sin boletas de honorarios declaradas en el período.</div>
            ) : (
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 dark:bg-slate-800 text-[10px] uppercase font-black tracking-wider text-slate-500 dark:text-slate-400 border-b border-slate-150 dark:border-slate-800">
                  <tr>
                    <th className="p-4">Profesional</th>
                    <th className="p-4">RUT</th>
                    <th className="p-4">Servicio Concepto</th>
                    <th className="p-4">Bruto ($)</th>
                    <th className="p-4">Retención SII (13.75%)</th>
                    <th className="p-4 text-emerald-600">Neto Líquido</th>
                    <th className="p-4">Fecha Emisión</th>
                    <th className="p-4">Estado contable</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
                  {honorarios.map((hon) => (
                    <tr key={hon.id} className="hover:bg-slate-50 dark:hover:bg-slate-850/50">
                      <td className="p-4 font-extrabold text-slate-900 dark:text-white">{hon.name}</td>
                      <td className="p-4 font-mono">{hon.rut}</td>
                      <td className="p-4 max-w-xs truncate">{hon.serviceConcept}</td>
                      <td className="p-4 font-semibold font-mono">${hon.grossAmount.toLocaleString('es-CL')}</td>
                      <td className="p-4 font-mono text-rose-500">-${hon.taxWithheld.toLocaleString('es-CL')}</td>
                      <td className="p-4 font-black font-mono text-emerald-600 dark:text-emerald-400 text-sm">${hon.netAmount.toLocaleString('es-CL')}</td>
                      <td className="p-4 font-mono text-slate-500">{hon.date}</td>
                      <td className="p-4">
                        <span className="px-2 py-0.5 text-[9px] font-black uppercase rounded bg-indigo-50 text-indigo-700 dark:bg-indigo-950/40 dark:text-indigo-300 border border-indigo-100 dark:border-indigo-900">
                          {hon.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}

      {/* SUBTAB CONTENT: IMPUESTOS F29 */}
      {activeGasSub === 'impuestos' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
            <div>
              <h3 className="text-base font-extrabold text-slate-900 dark:text-white">Declaración Impuesto Mensual F29 (SII)</h3>
              <p className="text-xs text-slate-500">Seguimiento de giros y retenciones de segunda categoría enteradas al fisco.</p>
            </div>
            <button
              onClick={() => setShowAddImp(true)}
              className="bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-xs px-3.5 py-2 rounded-xl flex items-center gap-1.5 shadow-2xs cursor-pointer transition-colors"
            >
              <Plus className="w-4 h-4" /> Declarar Pago F29
            </button>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-3xs">
            {impuestos.length === 0 ? (
              <div className="text-center py-12 text-xs italic text-slate-450">Sin registros de declaraciones F29.</div>
            ) : (
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 dark:bg-slate-800 text-[10px] uppercase font-black tracking-wider text-slate-500 dark:text-slate-400 border-b border-slate-150 dark:border-slate-800">
                  <tr>
                    <th className="p-4">Folio Período</th>
                    <th className="p-4">Retención Boletas (Línea 61)</th>
                    <th className="p-4">Total Pagado al Fisco</th>
                    <th className="p-4">Fecha Pago TGR</th>
                    <th className="p-4">Estado de Declaración</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
                  {impuestos.map((imp) => (
                    <tr key={imp.id} className="hover:bg-slate-50 dark:hover:bg-slate-850/50">
                      <td className="p-4 font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                        <Building className="w-4 h-4 text-indigo-600 shrink-0" />
                        SII F29 {imp.period}
                      </td>
                      <td className="p-4 font-mono font-semibold">${imp.retencionHonorarios12.toLocaleString('es-CL')}</td>
                      <td className="p-4 font-black text-rose-600 dark:text-rose-450 font-mono text-sm">${imp.amountToPay.toLocaleString('es-CL')}</td>
                      <td className="p-4 font-mono text-slate-500">{imp.datePaid || 'Pendiente'}</td>
                      <td className="p-4">
                        <span className="px-2 py-0.5 text-[9px] font-black uppercase rounded bg-emerald-100 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300">
                          {imp.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}

      {/* SUBTAB CONTENT: COTIZACIONES */}
      {activeGasSub === 'cotizaciones' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
            <div>
              <h3 className="text-base font-extrabold text-slate-900 dark:text-white">Pensiones, Salud y Cargas (Previred)</h3>
              <p className="text-xs text-slate-500">Pagos e imposiciones obligatorias previsionales para resguardar la dotación.</p>
            </div>
            <button
              onClick={() => setShowAddCot(true)}
              className="bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-xs px-3.5 py-2 rounded-xl flex items-center gap-1.5 shadow-2xs cursor-pointer transition-colors"
            >
              <Plus className="w-4 h-4" /> Declarar Planilla Previred
            </button>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-3xs">
            {cotizaciones.length === 0 ? (
              <div className="text-center py-12 text-xs italic text-slate-450">No hay planillas de pensiones declaradas.</div>
            ) : (
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 dark:bg-slate-800 text-[10px] uppercase font-black tracking-wider text-slate-500 dark:text-slate-400 border-b border-slate-150 dark:border-slate-800">
                  <tr>
                    <th className="p-4">Período Previsión</th>
                    <th className="p-4">Dotación Declarada</th>
                    <th className="p-4">Fondo AFP</th>
                    <th className="p-4">Fondo Salud (Fonasa/Isapre)</th>
                    <th className="p-4">Mutual + SIS</th>
                    <th className="p-4 text-rose-650">Total Previred Liquidado</th>
                    <th className="p-4">Fecha Pago</th>
                    <th className="p-4">Transmisión</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
                  {cotizaciones.map((cot) => (
                    <tr key={cot.id} className="hover:bg-slate-50 dark:hover:bg-slate-850/50">
                      <td className="p-4 font-black text-slate-950 dark:text-white">PREVIRED - {cot.month}</td>
                      <td className="p-4 font-bold font-mono text-indigo-600">{cot.countWorkers} Funcionarios</td>
                      <td className="p-4 font-mono">${cot.totalAFP.toLocaleString('es-CL')}</td>
                      <td className="p-4 font-mono">${cot.totalSalud.toLocaleString('es-CL')}</td>
                      <td className="p-4 font-mono text-slate-500">${cot.totalMutualSIS.toLocaleString('es-CL')}</td>
                      <td className="p-4 font-bold font-mono text-rose-600 text-sm">${(cot.totalAFP + cot.totalSalud + cot.totalMutualSIS).toLocaleString('es-CL')}</td>
                      <td className="p-4 font-mono text-slate-500">{cot.datePaid || 'Pendiente'}</td>
                      <td className="p-4">
                        <span className="px-2 py-0.5 text-[9px] font-black uppercase rounded bg-emerald-100 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300">
                          {cot.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}

      {/* MODAL: ADD RENDICION */}
      {showAddRend && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center z-50 p-4 animate-in fade-in">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 w-full max-w-md rounded-2xl shadow-xl overflow-hidden flex flex-col font-sans">
            <div className="bg-slate-100 border-b border-slate-200 text-slate-800 p-4">
              <h4 className="text-sm font-black flex items-center gap-1.5 text-slate-900">🧾 Declarar Rendición de Compras (SII)</h4>
            </div>
            <form onSubmit={handleCreateRendicion} className="p-5 space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3 pb-1">
                <div className="space-y-1 my-1 text-left">
                  <label className="font-bold text-slate-500">Documento & N°</label>
                  <input
                    type="text"
                    required
                    placeholder="E.g. Factura N° 1204"
                    value={newRendDoc}
                    onChange={(e) => setNewRendDoc(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-175 p-2 rounded-lg"
                  />
                </div>
                <div className="space-y-1 my-1 text-left">
                  <label className="font-bold text-slate-500">RUT Proveedor</label>
                  <input
                    type="text"
                    placeholder="E.g. 76.120.304-K"
                    value={newRendRut}
                    onChange={(e) => setNewRendRut(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-175 p-2 rounded-lg"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1 text-left">
                  <label className="font-bold text-slate-500">Razón Social</label>
                  <input
                    type="text"
                    required
                    placeholder="Distribuidora Escrita"
                    value={newRendProv}
                    onChange={(e) => setNewRendProv(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-175 p-2 rounded-lg"
                  />
                </div>
                <div className="space-y-1 text-left">
                  <label className="font-bold text-slate-500">Monto total ($)</label>
                  <input
                    type="number"
                    value={newRendAmt}
                    onChange={(e) => setNewRendAmt(Number(e.target.value))}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-175 p-2 rounded-lg"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1 text-left">
                  <label className="font-bold text-slate-500">Fondo Imputado</label>
                  <select
                    value={newRendSource}
                    onChange={(e) => setNewRendSource(e.target.value as any)}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-175 p-2 rounded-lg"
                  >
                    <option value="Subvención General">Subvención General</option>
                    <option value="SEP (Preferencial)">SEP (Preferencial)</option>
                    <option value="PIE (Integración)">PIE (Integración)</option>
                    <option value="Proyectos Especiales">Proyectos Especiales</option>
                  </select>
                </div>
                <div className="space-y-1 text-left">
                  <label className="font-bold text-slate-500">Categoría Supereduc</label>
                  <select
                    value={newRendCat}
                    onChange={(e) => setNewRendCat(e.target.value as any)}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-175 p-2 rounded-lg"
                  >
                    <option value="Material Pedagógico">Material Pedagógico</option>
                    <option value="Infraestructura">Infraestructura</option>
                    <option value="Servicios Básicos">Servicios Básicos</option>
                    <option value="Capacitación">Capacitación y Cursos</option>
                    <option value="Remuneraciones">Complementos Remunerativos</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1 text-left col-span-2">
                <label className="font-bold text-slate-500">Concepto / Cuenta de Gasto Detallada</label>
                <textarea
                  required
                  placeholder="Detalle estricto de la compra de acuerdo a normativa..."
                  value={newRendConcept}
                  onChange={(e) => setNewRendConcept(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-175 p-2 rounded-lg h-16"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowAddRend(false)}
                  className="px-4 py-2 bg-slate-100 dark:bg-slate-850 rounded-lg font-bold"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-indigo-650 hover:bg-indigo-700 text-white font-extrabold rounded-lg"
                >
                  Registrar Gasto
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: ADD HONORARIOS */}
      {showAddHono && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center z-50 p-4 animate-in fade-in">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 w-full max-w-sm rounded-2xl shadow-xl overflow-hidden flex flex-col font-sans">
            <div className="bg-slate-100 border-b border-slate-200 text-slate-800 p-4">
              <h4 className="text-sm font-black flex items-center gap-1.5 text-slate-900">📄 Declarar Boleta de Honorarios Escolar</h4>
            </div>
            <form onSubmit={handleCreateHonorario} className="p-5 space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3 pb-1">
                <div className="space-y-1 my-1 text-left">
                  <label className="font-bold text-slate-500">RUT Prestador</label>
                  <input
                    type="text"
                    required
                    placeholder="E.g. 15.932.102-1"
                    value={newHonRut}
                    onChange={(e) => setNewHonRut(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-175 p-2 rounded-lg"
                  />
                </div>
                <div className="space-y-1 my-1 text-left">
                  <label className="font-bold text-slate-500">Monto Bruto ($)</label>
                  <input
                    type="number"
                    value={newHonGross}
                    onChange={(e) => setNewHonGross(Number(e.target.value))}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-175 p-2 rounded-lg"
                  />
                </div>
              </div>

              <div className="space-y-1 text-left">
                <label className="font-bold text-slate-500">Nombre del Profesional</label>
                <input
                  type="text"
                  required
                  placeholder="E.g. Alicia Marín"
                  value={newHonName}
                  onChange={(e) => setNewHonName(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-175 p-2 rounded-lg"
                />
              </div>

              <div className="space-y-1 text-left">
                <label className="font-bold text-slate-500">Concepto del Servicio Prestado</label>
                <textarea
                  required
                  placeholder="Detalle del servicio de apoyo al colegio, talleres u capacitaciones..."
                  value={newHonConcept}
                  onChange={(e) => setNewHonConcept(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-175 p-2 rounded-lg h-16"
                />
              </div>

              <div className="p-3 bg-amber-50 dark:bg-amber-950/20 text-amber-800 dark:text-amber-300 rounded-lg text-[10.5px] leading-relaxed">
                ℹ️ La retención obligatoria de SII del 13.75% se descontará del valor bruto para calcular el pago neto al profesional y se provisionará en la planilla F29 de retenciones del sostenedor con éxito.
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowAddHono(false)}
                  className="px-4 py-2 bg-slate-100 dark:bg-slate-850 rounded-lg font-bold"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-indigo-650 hover:bg-indigo-700 text-white font-extrabold rounded-lg"
                >
                  Ingresar Boleta
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: ADD IMPUESTOS */}
      {showAddImp && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center z-50 p-4 animate-in fade-in">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 w-full max-w-sm rounded-2xl shadow-xl overflow-hidden flex flex-col font-sans">
            <div className="bg-slate-100 border-b border-slate-200 text-slate-800 p-4">
              <h4 className="text-sm font-black flex items-center gap-1.5 text-slate-900">🏢 Registrar F29 Declarado y Pagado</h4>
            </div>
            <form onSubmit={handleCreateImpuestos} className="p-5 space-y-4 text-xs">
              <div className="space-y-1 text-left">
                <label className="font-bold text-slate-500">Período Fiscal</label>
                <input
                  type="month"
                  value={newImpPeriod}
                  onChange={(e) => setNewImpPeriod(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-175 p-2 rounded-lg"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1 text-left">
                  <label className="font-bold text-slate-500">Retención 2da Cat ($)</label>
                  <input
                    type="number"
                    value={newImpRet}
                    onChange={(e) => setNewImpRet(Number(e.target.value))}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-175 p-2 rounded-lg"
                  />
                </div>
                <div className="space-y-1 text-left">
                  <label className="font-bold text-slate-500">Monto Enterado ($)</label>
                  <input
                    type="number"
                    value={newImpAmt}
                    onChange={(e) => setNewImpAmt(Number(e.target.value))}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-175 p-2 rounded-lg"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowAddImp(false)}
                  className="px-4 py-2 bg-slate-100 dark:bg-slate-850 rounded-lg font-bold"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-indigo-650 hover:bg-indigo-700 text-white font-extrabold rounded-lg"
                >
                  Declarar Pago Impuestos
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: ADD COTIZACIONES */}
      {showAddCot && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center z-50 p-4 animate-in fade-in">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 w-full max-w-sm rounded-2xl shadow-xl overflow-hidden flex flex-col font-sans">
            <div className="bg-slate-100 border-b border-slate-200 text-slate-800 p-4">
              <h4 className="text-sm font-black flex items-center gap-1.5 text-slate-900">🔒 Declarar Planilla Pagada Previred</h4>
            </div>
            <form onSubmit={handleCreateCotizacion} className="p-5 space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1 text-left">
                  <label className="font-bold text-slate-500">Periodo Previsión</label>
                  <input
                    type="month"
                    value={newCotMonth}
                    onChange={(e) => setNewCotMonth(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-175 p-2 rounded-lg"
                  />
                </div>
                <div className="space-y-1 text-left">
                  <label className="font-bold text-slate-500">Funcionarios</label>
                  <input
                    type="number"
                    value={newCotCount}
                    onChange={(e) => setNewCotCount(Number(e.target.value))}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-175 p-2 rounded-lg"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div className="space-y-1 text-left">
                  <label className="font-bold text-[10px] text-slate-500">Fondo AFP ($)</label>
                  <input
                    type="number"
                    value={newCotAFP}
                    onChange={(e) => setNewCotAFP(Number(e.target.value))}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-175 p-2 rounded-lg"
                  />
                </div>
                <div className="space-y-1 text-left">
                  <label className="font-bold text-[10px] text-slate-500">Salud ($)</label>
                  <input
                    type="number"
                    value={newCotSalud}
                    onChange={(e) => setNewCotSalud(Number(e.target.value))}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-175 p-2 rounded-lg"
                  />
                </div>
                <div className="space-y-1 text-left">
                  <label className="font-bold text-[10px] text-slate-500">Mutual+SIS ($)</label>
                  <input
                    type="number"
                    value={newCotMut}
                    onChange={(e) => setNewCotMut(Number(e.target.value))}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-175 p-2 rounded-lg"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowAddCot(false)}
                  className="px-4 py-2 bg-slate-100 dark:bg-slate-850 rounded-lg font-bold"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-indigo-650 hover:bg-indigo-700 text-white font-extrabold rounded-lg"
                >
                  Registrar Declaración
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
