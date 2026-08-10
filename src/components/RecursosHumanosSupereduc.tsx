import React, { useState, useEffect } from 'react';
import { 
  Users, 
  FileSignature, 
  Clock, 
  Calendar, 
  BadgeAlert, 
  TrendingUp, 
  Search, 
  Plus, 
  UserCheck, 
  FileText, 
  DollarSign, 
  CheckCircle2, 
  AlertTriangle,
  FolderOpen,
  ArrowRightLeft,
  ChevronRight
} from 'lucide-react';
import { Worker } from '../types';

interface Contract {
  id: string;
  workerId: string;
  workerName: string;
  workerRut: string;
  contractType: 'Indefinido' | 'Plazo Fijo' | 'Honorarios' | 'Reemplazo';
  weeklyHours: number;
  baseSalary: number;
  carreraDocenteStage: 'Inicial' | 'Temprano' | 'Avanzado' | 'Experto I' | 'Experto II' | 'No Aplica';
  startDate: string;
  endDate?: string;
  status: 'Activo' | 'Finalizado';
}

interface Remuneracion {
  id: string;
  workerId: string;
  workerName: string;
  month: string;
  baseSalary: number;
  carreraDocenteAsig: number;
  movilizacion: number;
  colacion: number;
  haberesImponibles: number;
  haberesNoImponibles: number;
  descuentoAFP: number;
  descuentoSalud: number;
  descuentosVarios: number;
  sueldoLiquido: number;
  status: 'Borrador' | 'Pagado' | 'Declarado Previred';
  cuentaSupereduc: string;
}

interface AsistenciaMensual {
  id: string;
  workerId: string;
  workerName: string;
  month: string;
  daysWorked: number;
  absenceDays: number;
  tardinessMinutes: number;
  justifiedAbsences: number;
}

interface LicenciaPermiso {
  id: string;
  workerId: string;
  workerName: string;
  type: 'Licencia Médica' | 'Permiso con Goce' | 'Permiso sin Goce';
  startDate: string;
  endDate: string;
  days: number;
  status: 'Aprobado' | 'Pendiente' | 'Rechazado';
  notes?: string;
}

interface PlanCuentaSupereduc {
  codigo: string;
  nombre: string;
  subgrupo: string;
  descripcion: string;
}

const CUENTAS_RRHH_SUPEREDUC: PlanCuentaSupereduc[] = [
  { codigo: '1.1.1.01', nombre: 'Remuneraciones Personal Docente Directivo', subgrupo: 'Personal Docente', descripcion: 'Sueldos, asignaciones específicas y complementos para personal directivo de la institución.' },
  { codigo: '1.1.1.02', nombre: 'Remuneraciones Personal Docente Aula', subgrupo: 'Personal Docente', descripcion: 'Sueldo base de profesores, carrera docente y horas de aula regular.' },
  { codigo: '1.1.2.01', nombre: 'Remuneraciones Especialistas PIE', subgrupo: 'Personal Integración Escolar (PIE)', descripcion: 'Sueldos fonoaudiólogos, psicólogos, educadores diferenciales con cargo a subvención PIE.' },
  { codigo: '1.1.3.01', nombre: 'Remuneraciones Asistentes de la Educación', subgrupo: 'Asistentes de la Educación', descripcion: 'Sueldo del personal administrativo, auxiliares y paradocentes.' },
  { codigo: '1.1.4.01', nombre: 'Honorarios Profesionales Asociados a PME/SEP', subgrupo: 'SEP', descripcion: 'Pagos por servicios profesionales temporales de apoyo en el Plan de Mejoramiento Educativo.' },
  { codigo: '1.1.5.01', nombre: 'Cotizaciones Previsionales Obligatorias', subgrupo: 'Leyes Previsionales', descripcion: 'Fondo de pensiones AFP, Mutual, SIS y Seguro de Desempleo de cargo del empleador.' },
  { codigo: '1.1.5.02', nombre: 'Aportes de Salud', subgrupo: 'Leyes Previsionales', descripcion: 'Cotizaciones obligatorias de salud de los funcionarios en FONASA o Isapre.' }
];

export default function RecursosHumanosSupereduc({ workers }: { workers: Worker[] }) {
  const [activeRHSub, setActiveRHSub] = useState<'remuneraciones' | 'contratos' | 'asistencia' | 'haberes' | 'plan_cuentas'>('remuneraciones');
  
  // Local states with persistence fallback to prevent mock indicators
  const [contracts, setContracts] = useState<Contract[]>(() => {
    try {
      const saved = localStorage.getItem('zenclass_rrhh_contracts_v1');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && Array.isArray(parsed)) return parsed;
      }
    } catch (e) {
      console.error("Error parsing contracts from localStorage:", e);
    }
    if (localStorage.getItem('zenclass_official_blank_production_v17')) {
      return [];
    }
    // Initial seeding from workers data
    return workers.map((w, idx) => ({
      id: `CONTR-${100 + idx}`,
      workerId: w.id,
      workerName: w.name,
      workerRut: w.rut || '15.234.567-8',
      contractType: w.contractType || 'Indefinido',
      weeklyHours: w.weeklyHours || 44,
      baseSalary: w.salary || 950000,
      carreraDocenteStage: w.carreraDocenteStage || 'No Aplica',
      startDate: w.hireDate || '2023-03-01',
      status: w.status === 'Inactivo' ? 'Finalizado' : 'Activo'
    }));
  });

  const [remuneraciones, setRemuneraciones] = useState<Remuneracion[]>(() => {
    try {
      const saved = localStorage.getItem('zenclass_rrhh_remun_v1');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && Array.isArray(parsed)) return parsed;
      }
    } catch (e) {
      console.error("Error parsing remuneraciones from localStorage:", e);
    }
    return [];
  });

  const [asistencias, setAsistencias] = useState<AsistenciaMensual[]>(() => {
    try {
      const saved = localStorage.getItem('zenclass_rrhh_asistencia_v1');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && Array.isArray(parsed)) return parsed;
      }
    } catch (e) {
      console.error("Error parsing asistencias from localStorage:", e);
    }
    if (localStorage.getItem('zenclass_official_blank_production_v17')) {
      return [];
    }
    return workers.map((w, idx) => ({
      id: `ASIS-${200 + idx}`,
      workerId: w.id,
      workerName: w.name,
      month: '2026-05',
      daysWorked: 22,
      absenceDays: 0,
      tardinessMinutes: idx === 1 ? 45 : 0,
      focusedMineducOk: true,
      justifiedAbsences: 0
    }));
  });

  const [licencias, setLicencias] = useState<LicenciaPermiso[]>(() => {
    try {
      const saved = localStorage.getItem('zenclass_rrhh_licencias_v1');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && Array.isArray(parsed)) return parsed;
      }
    } catch (e) {
      console.error("Error parsing licencias from localStorage:", e);
    }
    return [];
  });

  // Local savings
  useEffect(() => {
    localStorage.setItem('zenclass_rrhh_contracts_v1', JSON.stringify(contracts));
  }, [contracts]);

  useEffect(() => {
    localStorage.setItem('zenclass_rrhh_remun_v1', JSON.stringify(remuneraciones));
  }, [remuneraciones]);

  useEffect(() => {
    localStorage.setItem('zenclass_rrhh_asistencia_v1', JSON.stringify(asistencias));
  }, [asistencias]);

  useEffect(() => {
    localStorage.setItem('zenclass_rrhh_licencias_v1', JSON.stringify(licencias));
  }, [licencias]);

  // Modals / Form states
  const [showAddContract, setShowAddContract] = useState(false);
  const [showAddRemun, setShowAddRemun] = useState(false);
  const [showAddLicencia, setShowAddLicencia] = useState(false);

  // New Contract form
  const [newConWorker, setNewConWorker] = useState(workers[0]?.id || '');
  const [newConType, setNewConType] = useState<'Indefinido' | 'Plazo Fijo' | 'Honorarios' | 'Reemplazo'>('Indefinido');
  const [newConHours, setNewConHours] = useState(44);
  const [newConSalary, setNewConSalary] = useState(950000);
  const [newConDocStage, setNewConDocStage] = useState<'Inicial' | 'Temprano' | 'Avanzado' | 'Experto I' | 'Experto II' | 'No Aplica'>('No Aplica');
  const [newConStart, setNewConStart] = useState('2026-03-01');

  // New Remun form
  const [newRemWorker, setNewRemWorker] = useState(workers[0]?.id || '');
  const [newRemBase, setNewRemBase] = useState(900000);
  const [newRemDocAsig, setNewRemDocAsig] = useState(0);
  const [newRemMovi, setNewRemMovi] = useState(70000);
  const [newRemCola, setNewRemCola] = useState(50000);
  const [newRemAFP, setNewRemAFP] = useState(10); // rate
  const [newRemSalud, setNewRemSalud] = useState(7); // rate
  const [newRemDesc, setNewRemDesc] = useState(0);
  const [newRemCuenta, setNewRemCuenta] = useState('1.1.1.02');

  // New Licencia / Permiso form
  const [newLicWorker, setNewLicWorker] = useState(workers[0]?.id || '');
  const [newLicType, setNewLicType] = useState<'Licencia Médica' | 'Permiso con Goce' | 'Permiso sin Goce'>('Licencia Médica');
  const [newLicStart, setNewLicStart] = useState('2026-06-01');
  const [newLicEnd, setNewLicEnd] = useState('2026-06-05');
  const [newLicDays, setNewLicDays] = useState(5);
  const [newLicNotes, setNewLicNotes] = useState('');

  // Computations
  const handleCreateContract = (e: React.FormEvent) => {
    e.preventDefault();
    const targeted = workers.find(w => w.id === newConWorker);
    if (!targeted) return;

    const newC: Contract = {
      id: `CONTR-${Date.now().toString().slice(-4)}`,
      workerId: newConWorker,
      workerName: targeted.name,
      workerRut: targeted.rut || '15.111.222-3',
      contractType: newConType,
      weeklyHours: Number(newConHours),
      baseSalary: Number(newConSalary),
      carreraDocenteStage: newConDocStage,
      startDate: newConStart,
      status: 'Activo'
    };

    setContracts([newC, ...contracts]);
    setShowAddContract(false);
  };

  const handleCreateRemun = (e: React.FormEvent) => {
    e.preventDefault();
    const targeted = workers.find(w => w.id === newRemWorker);
    if (!targeted) return;

    const imp = Number(newRemBase) + Number(newRemDocAsig);
    const noImp = Number(newRemMovi) + Number(newRemCola);
    const dafp = Math.round(imp * (Number(newRemAFP) / 100));
    const dsalud = Math.round(imp * (Number(newRemSalud) / 100));
    const dVarios = Number(newRemDesc);
    const net = (imp + noImp) - (dafp + dsalud + dVarios);

    const newR: Remuneracion = {
      id: `REM-${Date.now().toString().slice(-4)}`,
      workerId: newRemWorker,
      workerName: targeted.name,
      month: '2026-06',
      baseSalary: Number(newRemBase),
      carreraDocenteAsig: Number(newRemDocAsig),
      movilizacion: Number(newRemMovi),
      colacion: Number(newRemCola),
      haberesImponibles: imp,
      haberesNoImponibles: noImp,
      descuentoAFP: dafp,
      descuentoSalud: dsalud,
      descuentosVarios: dVarios,
      sueldoLiquido: net,
      status: 'Borrador',
      cuentaSupereduc: newRemCuenta
    };

    setRemuneraciones([newR, ...remuneraciones]);
    setShowAddRemun(false);
  };

  const handleCreateLicencia = (e: React.FormEvent) => {
    e.preventDefault();
    const targeted = workers.find(w => w.id === newLicWorker);
    if (!targeted) return;

    const newL: LicenciaPermiso = {
      id: `LC-${Date.now().toString().slice(-4)}`,
      workerId: newLicWorker,
      workerName: targeted.name,
      type: newLicType,
      startDate: newLicStart,
      endDate: newLicEnd,
      days: Number(newLicDays),
      status: 'Pendiente',
      notes: newLicNotes
    };

    setLicencias([newL, ...licencias]);
    setShowAddLicencia(false);
  };

  return (
    <div className="flex-1 p-6 space-y-6" id="rrhh-supereduc-root">
      
      {/* Header section with legal reference */}
      <div className="bg-slate-100 border border-violet-200 border-l-4 border-l-violet-600 text-slate-800 rounded-2xl p-6 shadow-xs flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="bg-amber-400 text-slate-900 text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full">Normativa Supereduc</span>
            <span className="text-[10px] text-slate-500 font-mono">DFC-DF N°15</span>
          </div>
          <h2 className="text-2xl font-black font-sans leading-tight mt-1 text-slate-900">Recursos Humanos & Remuneraciones</h2>
          <p className="text-xs text-slate-600 mt-1.5 max-w-2xl leading-relaxed">
            Consola oficial de contratos laborales, control de asistencia, licencias médicas e imputación de haberes. 
            Todas las partidas salariales se asocian de forma íntegra a las cuentas estándar de personal de la Superintendencia de Educación de Chile.
          </p>
        </div>
        <div className="flex items-center gap-1.5 bg-slate-200 p-2.5 rounded-xl border border-slate-300 shrink-0 self-start md:self-auto">
          <Users className="w-9 h-9 text-slate-600" />
          <div>
            <div className="text-[9px] text-slate-500 font-bold uppercase tracking-wider">Dotación Escolar</div>
            <div className="text-xl font-extrabold text-slate-900">{workers.length} Colaboradores</div>
          </div>
        </div>
      </div>

      {/* Internal Ribbon Selectors */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 dark:border-slate-800 pb-1 font-sans">
        <button
          onClick={() => setActiveRHSub('remuneraciones')}
          className={`px-4 py-2 text-xs font-bold rounded-lg transition-all ${
            activeRHSub === 'remuneraciones'
              ? 'bg-violet-600 text-white shadow-3xs'
              : 'text-slate-500 hover:text-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          📰 Liquidación & Haberes
        </button>
        <button
          onClick={() => setActiveRHSub('contratos')}
          className={`px-4 py-2 text-xs font-bold rounded-lg transition-all ${
            activeRHSub === 'contratos'
              ? 'bg-violet-600 text-white shadow-3xs'
              : 'text-slate-500 hover:text-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          📂 Contratos de Trabajo
        </button>
        <button
          onClick={() => setActiveRHSub('asistencia')}
          className={`px-4 py-2 text-xs font-bold rounded-lg transition-all ${
            activeRHSub === 'asistencia'
              ? 'bg-violet-600 text-white shadow-3xs'
              : 'text-slate-500 hover:text-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          ⏱️ Asistencias y Licencias
        </button>
        <button
          onClick={() => setActiveRHSub('plan_cuentas')}
          className={`px-4 py-2 text-xs font-bold rounded-lg transition-all ${
            activeRHSub === 'plan_cuentas'
              ? 'bg-violet-600 text-white shadow-3xs'
              : 'text-slate-500 hover:text-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          📋 Clasificador de Cuentas SE
        </button>
      </div>

      {/* SUBTAB CONTENT: REMUNERACIONES */}
      {activeRHSub === 'remuneraciones' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
            <div>
              <h3 className="text-base font-extrabold text-slate-900 dark:text-white">Imputación Salarial Mensual</h3>
              <p className="text-xs text-slate-500">Cálculo e imputación contable de sueldos imponibles y no imponibles.</p>
            </div>
            <button
              onClick={() => {
                setNewRemWorker(workers[0]?.id || '');
                setNewRemBase(workers[0]?.salary || 950000);
                setShowAddRemun(true);
              }}
              className="bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-xs px-3.5 py-2 rounded-xl flex items-center gap-1.5 shadow-2xs cursor-pointer transition-colors"
            >
              <Plus className="w-4 h-4" /> Registrar Liquidación
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="border border-slate-150 dark:border-slate-800 p-4 rounded-2xl bg-white dark:bg-slate-900 flex items-center gap-3 shadow-3xs">
              <div className="p-3 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 rounded-xl">
                <DollarSign className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[10px] text-slate-400 font-bold block uppercase tracking-wider">Pago Neto Estimado</span>
                <span className="text-lg font-black dark:text-white">
                  ${remuneraciones.reduce((acc, curr) => acc + curr.sueldoLiquido, 0).toLocaleString('es-CL')}
                </span>
              </div>
            </div>
            <div className="border border-slate-150 dark:border-slate-800 p-4 rounded-2xl bg-white dark:bg-slate-900 flex items-center gap-3 shadow-3xs">
              <div className="p-3 bg-violet-50 dark:bg-violet-950/40 text-violet-600 dark:text-violet-400 rounded-xl">
                <FileText className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[10px] text-slate-400 font-bold block uppercase tracking-wider">Imponibles Totales</span>
                <span className="text-lg font-black dark:text-white">
                  ${remuneraciones.reduce((acc, curr) => acc + curr.haberesImponibles, 0).toLocaleString('es-CL')}
                </span>
              </div>
            </div>
            <div className="border border-slate-150 dark:border-slate-800 p-4 rounded-2xl bg-white dark:bg-slate-900 flex items-center gap-3 shadow-3xs">
              <div className="p-3 bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 rounded-xl">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[10px] text-slate-400 font-bold block uppercase tracking-wider">Cotizaciones Declaradas</span>
                <span className="text-lg font-black dark:text-white">
                  ${remuneraciones.filter(r => r.status === 'Declarado Previred').length} Registros
                </span>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-3xs">
            <div className="p-4 border-b border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
              <div className="text-xs font-black uppercase text-slate-500 tracking-wider">Historial Salarios Emitidos (Año en Curso)</div>
              <div className="flex items-center gap-1.5 text-[10px] text-indigo-600 bg-indigo-50 dark:bg-indigo-950/40 dark:text-indigo-400 px-2.5 py-1 rounded-full font-bold">
                🔒 Previred Integrado con Plan de Cuentas Mineduc (Supereduc)
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-700 dark:text-slate-300">
                <thead className="bg-slate-50 dark:bg-slate-800 text-[10px] uppercase font-black tracking-wider text-slate-500 dark:text-slate-400 border-b border-slate-150 dark:border-slate-800">
                  <tr>
                    <th className="p-4">Colaborador</th>
                    <th className="p-4">Mes</th>
                    <th className="p-4">Base Contrato</th>
                    <th className="p-4">Carrera Docente</th>
                    <th className="p-4">Haberes No Imp.</th>
                    <th className="p-4">Descuento Prev.</th>
                    <th className="p-4 text-emerald-600 font-black">Sueldo Líquido</th>
                    <th className="p-4">Gasto Imputable</th>
                    <th className="p-4">Estado</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {remuneraciones.map((rem) => (
                    <tr key={rem.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                      <td className="p-4">
                        <div className="font-extrabold text-slate-900 dark:text-white">{rem.workerName}</div>
                        <div className="text-[10px] font-mono text-slate-400">ID: {rem.workerId}</div>
                      </td>
                      <td className="p-4 font-mono text-slate-600 dark:text-slate-400">{rem.month}</td>
                      <td className="p-4 font-semibold">${rem.baseSalary.toLocaleString('es-CL')}</td>
                      <td className="p-4 text-indigo-600 dark:text-indigo-400 font-semibold">+${rem.carreraDocenteAsig.toLocaleString('es-CL')}</td>
                      <td className="p-4 font-mono text-slate-500">${rem.haberesNoImponibles.toLocaleString('es-CL')}</td>
                      <td className="p-4 font-mono text-rose-500">-${(rem.descuentoAFP + rem.descuentoSalud).toLocaleString('es-CL')}</td>
                      <td className="p-4 font-black text-emerald-600 dark:text-emerald-400 text-sm">${rem.sueldoLiquido.toLocaleString('es-CL')}</td>
                      <td className="p-4">
                        <span className="text-[10.5px] bg-indigo-50 text-indigo-700 dark:bg-indigo-950/40 dark:text-indigo-300 font-black px-2 py-0.5 rounded border border-indigo-100 dark:border-indigo-900">
                          Cuenta {rem.cuentaSupereduc}
                        </span>
                      </td>
                      <td className="p-4">
                        <span className={`px-2 py-0.5 text-[9px] font-black uppercase rounded-full ${
                          rem.status === 'Declarado Previred' 
                            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300'
                            : rem.status === 'Pagado'
                              ? 'bg-blue-100 text-blue-800 dark:bg-blue-950/40 dark:text-blue-300'
                              : 'bg-amber-100 text-amber-800 dark:bg-amber-950/40 dark:text-amber-300'
                        }`}>
                          {rem.status}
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

      {/* SUBTAB CONTENT: CONTRATOS */}
      {activeRHSub === 'contratos' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
            <div>
              <h3 className="text-base font-extrabold text-slate-900 dark:text-white font-sans">Registro de Contratos Laborales</h3>
              <p className="text-xs text-slate-500">Filtros oficiales de vigencia contractual según estatuto docente u asistente.</p>
            </div>
            <button
              onClick={() => setShowAddContract(true)}
              className="bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-xs px-3.5 py-2 rounded-xl flex items-center gap-1.5 shadow-2xs cursor-pointer transition-colors"
            >
              <Plus className="w-4 h-4" /> Crear Nuevo Contrato
            </button>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-3xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 dark:bg-slate-800 text-[10px] uppercase font-black tracking-wider text-slate-500 dark:text-slate-400 border-b border-slate-150 dark:border-slate-800">
                  <tr>
                    <th className="p-4">Funcionario</th>
                    <th className="p-4">RUT</th>
                    <th className="p-4">Tipo Vacante / Régimen</th>
                    <th className="p-4">Carga Horaria</th>
                    <th className="p-4">Etapa Carrera Docente</th>
                    <th className="p-4">Sueldo Base</th>
                    <th className="p-4">Fecha Inicio</th>
                    <th className="p-4">Estado</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
                  {contracts.map((con) => (
                    <tr key={con.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                      <td className="p-4">
                        <div className="font-extrabold text-slate-900 dark:text-white flex items-center gap-1">
                          {con.workerName}
                        </div>
                        <div className="text-[10px] text-slate-400 font-mono">Contrato: {con.id}</div>
                      </td>
                      <td className="p-4 font-mono">{con.workerRut}</td>
                      <td className="p-4">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          con.contractType === 'Indefinido'
                            ? 'bg-slate-100 text-slate-800 dark:bg-slate-850 dark:text-slate-300'
                            : 'bg-amber-50 text-amber-800 dark:bg-amber-950/40 dark:text-amber-400'
                        }`}>
                          {con.contractType}
                        </span>
                      </td>
                      <td className="p-4 font-mono font-bold text-slate-900 dark:text-white">{con.weeklyHours} Hrs Semanales</td>
                      <td className="p-4 font-bold text-indigo-600 dark:text-indigo-400">{con.carreraDocenteStage}</td>
                      <td className="p-4 font-semibold">${con.baseSalary.toLocaleString('es-CL')}</td>
                      <td className="p-4 font-mono">{con.startDate}</td>
                      <td className="p-4">
                        <span className="px-2 py-0.5 text-[9px] font-black rounded-lg bg-emerald-100 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300">
                          {con.status}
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

      {/* SUBTAB CONTENT: ASISTENCIA, LICENCIAS Y PERMISOS */}
      {activeRHSub === 'asistencia' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <div>
                  <h3 className="text-base font-extrabold text-slate-900 dark:text-white">Asistencia de Funcionarios</h3>
                  <p className="text-xs text-slate-500">Días laborables oficiales e imputaciones de inasistencia.</p>
                </div>
              </div>

              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-3xs">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 dark:bg-slate-800 text-[10px] uppercase font-black tracking-wider text-slate-500 dark:text-slate-400 border-b border-slate-150 dark:border-slate-800">
                      <tr>
                        <th className="p-4">Nombre</th>
                        <th className="p-4">Días Trabajados</th>
                        <th className="p-4">Inasistencias</th>
                        <th className="p-4">Atrasos (Mins)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
                      {asistencias.map((asis) => (
                        <tr key={asis.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                          <td className="p-4 font-extrabold text-slate-900 dark:text-white">{asis.workerName}</td>
                          <td className="p-4 font-mono">{asis.daysWorked} / 22 d</td>
                          <td className="p-4">
                            {asis.absenceDays > 0 ? (
                              <span className="text-rose-600 font-bold bg-rose-50 dark:bg-rose-950/40 px-2 py-0.5 rounded">{asis.absenceDays} Días</span>
                            ) : (
                              <span className="text-slate-400">Sin fallas</span>
                            )}
                          </td>
                          <td className="p-4 font-mono text-slate-500">{asis.tardinessMinutes} mins</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <div>
                  <h3 className="text-base font-extrabold text-slate-900 dark:text-white">Licencias Médicas y Permisos</h3>
                  <p className="text-xs text-slate-500">Registros obligatorios de subsidios por incapacidad laboral (LUME).</p>
                </div>
                <button
                  onClick={() => {
                    setNewLicWorker(workers[0]?.id || '');
                    setShowAddLicencia(true);
                  }}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-xs px-3 py-1.5 rounded-xl flex items-center gap-1 shadow-2xs cursor-pointer transition-colors"
                >
                  <Plus className="w-4.5 h-4.5" /> Registrar Licencia/Permiso
                </button>
              </div>

              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-3xs space-y-3">
                {licencias.length === 0 ? (
                  <div className="text-center py-8 text-xs text-slate-450 italic">No hay licencias ni permisos registrados para este período.</div>
                ) : (
                  licencias.map((lic) => (
                    <div key={lic.id} className="p-3 border border-slate-100 dark:border-slate-800 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-850/50 transition-all flex justify-between items-start">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-black text-slate-900 dark:text-white">{lic.workerName}</span>
                          <span className={`text-[9px] font-black px-1.5 py-0.5 rounded uppercase ${
                            lic.type === 'Licencia Médica' 
                              ? 'bg-rose-50 text-rose-700 border border-rose-100 dark:bg-rose-950/40 dark:text-rose-400' 
                              : 'bg-blue-50 text-blue-700 border border-blue-100 dark:bg-blue-950/40 dark:text-blue-400'
                          }`}>
                            {lic.type}
                          </span>
                        </div>
                        <p className="text-[11.5px] text-slate-500">{lic.notes}</p>
                        <div className="flex items-center gap-2 font-mono text-[10px] text-slate-400">
                          <span>Desde: {lic.startDate}</span>
                          <span>•</span>
                          <span>Hasta: {lic.endDate}</span>
                          <span>•</span>
                          <span className="font-extrabold text-indigo-600 dark:text-indigo-400">Duración: {lic.days} días</span>
                        </div>
                      </div>
                      <span className="text-[9.5px] bg-emerald-50 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300 font-bold px-2 py-0.5 rounded-full border border-emerald-100 dark:border-emerald-900">
                        {lic.status}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SUBTAB CONTENT: CLASIFICADOR DE CUENTAS */}
      {activeRHSub === 'plan_cuentas' && (
        <div className="space-y-4">
          <div className="border border-slate-150 dark:border-slate-800 p-4 rounded-2xl bg-amber-50/50 dark:bg-amber-950/20 text-amber-850 dark:text-amber-300 flex gap-3 text-xs leading-relaxed">
            <AlertTriangle className="w-5 h-5 shrink-0 text-amber-600 mt-0.5" />
            <div>
              <strong>Supervisión de Declaraciones ante Supereduc:</strong> De acuerdo al Manual de Rendición de Cuentas, todo gasto realizado con subvenciones del Estado (SEP, PIE, Subvención General) imputable a personas naturales o jurídicas debe registrarse bajo las cuentas pre-aprobadas detalladas en esta sección. Comprobantes sin firma o con cuentas erróneas incurrirán en observaciones gravísimas.
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-3xs">
            <div className="p-4 border-b border-slate-100 dark:border-slate-800 font-extrabold text-slate-900 dark:text-white">PLAN DE CUENTAS ESTÁNDAR - SECCIÓN PERSONAL (SUPEREDUC)</div>
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {CUENTAS_RRHH_SUPEREDUC.map((c) => (
                <div key={c.codigo} className="p-4 hover:bg-slate-50 dark:hover:bg-slate-850/50 transition-all flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-black text-indigo-700 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/40 px-2 py-1 rounded border border-indigo-150 dark:border-indigo-900">
                        {c.codigo}
                      </span>
                      <strong className="text-slate-800 dark:text-slate-100 font-bold">{c.nombre}</strong>
                    </div>
                    <p className="text-slate-500 font-sans">{c.descripcion}</p>
                  </div>
                  <span className="text-[10px] text-slate-450 bg-slate-100 dark:bg-slate-800 font-bold px-2 py-1 rounded-md self-start sm:self-auto sm:shrink-0">
                    📂 Subgrupo: {c.subgrupo}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* MODAL: ADD CONTRACT */}
      {showAddContract && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center z-50 p-4 animate-in fade-in">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 w-full max-w-lg rounded-2xl shadow-xl overflow-hidden flex flex-col font-sans">
            <div className="bg-slate-100 border-b border-slate-200 text-slate-800 p-4">
              <h4 className="text-sm font-black flex items-center gap-1.5 text-slate-900">📂 Crear Nuevo Contrato de Trabajo (Chile)</h4>
            </div>
            <form onSubmit={handleCreateContract} className="p-5 space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5 text-left">
                  <label className="font-bold text-slate-500">Seleccionar Trabajador</label>
                  <select
                    value={newConWorker}
                    onChange={(e) => setNewConWorker(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-2 rounded-lg"
                  >
                    {workers.map(w => (
                      <option key={w.id} value={w.id}>{w.name} ({w.role})</option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1.5 text-left">
                  <label className="font-bold text-slate-500">Tipo de Contrato</label>
                  <select
                    value={newConType}
                    onChange={(e) => setNewConType(e.target.value as any)}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-2 rounded-lg"
                  >
                    <option value="Indefinido">Indefinido</option>
                    <option value="Plazo Fijo">Plazo Fijo</option>
                    <option value="Honorarios">Honorarios</option>
                    <option value="Reemplazo">Reemplazo</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5 text-left">
                  <label className="font-bold text-slate-500">Horas Semanales</label>
                  <input
                    type="number"
                    value={newConHours}
                    onChange={(e) => setNewConHours(Number(e.target.value))}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-2 rounded-lg"
                  />
                </div>
                <div className="space-y-1.5 text-left">
                  <label className="font-bold text-slate-500">Sueldo Base ($)</label>
                  <input
                    type="number"
                    value={newConSalary}
                    onChange={(e) => setNewConSalary(Number(e.target.value))}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-2 rounded-lg"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5 text-left">
                  <label className="font-bold text-slate-500">Tramo Carrera Docente</label>
                  <select
                    value={newConDocStage}
                    onChange={(e) => setNewConDocStage(e.target.value as any)}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-2 rounded-lg"
                  >
                    <option value="No Aplica">No Aplica / Directivos / No Docente</option>
                    <option value="Inicial">Inicial</option>
                    <option value="Temprano">Temprano</option>
                    <option value="Avanzado">Avanzado</option>
                    <option value="Experto I">Experto I</option>
                    <option value="Experto II">Experto II</option>
                  </select>
                </div>
                <div className="space-y-1.5 text-left">
                  <label className="font-bold text-slate-500">Fecha de Inicio</label>
                  <input
                    type="date"
                    value={newConStart}
                    onChange={(e) => setNewConStart(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-2 rounded-lg"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowAddContract(false)}
                  className="px-4 py-2 bg-slate-100 dark:bg-slate-850 rounded-lg font-bold"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-indigo-650 hover:bg-indigo-700 text-white font-extrabold rounded-lg"
                >
                  Crear Contrato
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: ADD REMUNERACION */}
      {showAddRemun && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center z-50 p-4 animate-in fade-in">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 w-full max-w-xl rounded-2xl shadow-xl overflow-hidden flex flex-col font-sans">
            <div className="bg-slate-100 border-b border-slate-200 text-slate-800 p-4">
              <h4 className="text-sm font-black flex items-center gap-1.5 text-slate-900">📰 Simular e Imputar Liquidación de Sueldo</h4>
            </div>
            <form onSubmit={handleCreateRemun} className="p-5 space-y-4 text-xs overflow-y-auto max-h-[85vh]">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5 text-left">
                  <label className="font-bold text-slate-500">Seleccionar Trabajador</label>
                  <select
                    value={newRemWorker}
                    onChange={(e) => setNewRemWorker(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-2 rounded-lg"
                  >
                    {workers.map(w => (
                      <option key={w.id} value={w.id}>{w.name}</option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1.5 text-left">
                  <label className="font-bold text-slate-500">Imputación Cuenta SE</label>
                  <select
                    value={newRemCuenta}
                    onChange={(e) => setNewRemCuenta(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-2 rounded-lg"
                  >
                    {CUENTAS_RRHH_SUPEREDUC.map(c => (
                      <option key={c.codigo} value={c.codigo}>{c.codigo} - {c.nombre}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5 text-left">
                  <label className="font-bold text-slate-500">Sueldo Base ($)</label>
                  <input
                    type="number"
                    value={newRemBase}
                    onChange={(e) => setNewRemBase(Number(e.target.value))}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-2 rounded-lg"
                  />
                </div>
                <div className="space-y-1.5 text-left">
                  <label className="font-bold text-slate-500">Tramo / Asignación Adicional ($)</label>
                  <input
                    type="number"
                    value={newRemDocAsig}
                    onChange={(e) => setNewRemDocAsig(Number(e.target.value))}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-2 rounded-lg relative"
                    placeholder="E.g. Carrera Docente"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5 text-left">
                  <label className="font-bold text-slate-500">Asignación Movilización ($)</label>
                  <input
                    type="number"
                    value={newRemMovi}
                    onChange={(e) => setNewRemMovi(Number(e.target.value))}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-2 rounded-lg"
                  />
                </div>
                <div className="space-y-1.5 text-left">
                  <label className="font-bold text-slate-500">Asignación Colación ($)</label>
                  <input
                    type="number"
                    value={newRemCola}
                    onChange={(e) => setNewRemCola(Number(e.target.value))}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-2 rounded-lg"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="space-y-1.5 text-left">
                  <label className="font-bold text-slate-500">AFP Tasa %</label>
                  <input
                    type="number"
                    step="0.1"
                    value={newRemAFP}
                    onChange={(e) => setNewRemAFP(Number(e.target.value))}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-2 rounded-lg"
                  />
                </div>
                <div className="space-y-1.5 text-left">
                  <label className="font-bold text-slate-500">Salud Tasa %</label>
                  <input
                    type="number"
                    step="0.1"
                    value={newRemSalud}
                    onChange={(e) => setNewRemSalud(Number(e.target.value))}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-2 rounded-lg"
                  />
                </div>
                <div className="space-y-1.5 text-left">
                  <label className="font-bold text-slate-500">Retención/Varios ($)</label>
                  <input
                    type="number"
                    value={newRemDesc}
                    onChange={(e) => setNewRemDesc(Number(e.target.value))}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-2 rounded-lg"
                  />
                </div>
              </div>

              <div className="p-3 bg-indigo-50/50 dark:bg-indigo-950/20 border border-indigo-100 rounded-xl leading-relaxed text-[11px] text-indigo-800 dark:text-indigo-300">
                ✍️ El sueldo neto líquido se calculará automáticamente restando los impuestos previsionales de AFP ({newRemAFP}%) y salud ({newRemSalud}%) sobre los haberes imponibles sumando asignaciones libres de cotización.
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowAddRemun(false)}
                  className="px-4 py-2 bg-slate-100 dark:bg-slate-850 rounded-lg font-bold"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-indigo-650 hover:bg-indigo-700 text-white font-extrabold rounded-lg"
                >
                  Registrar & Emitir Liquidación
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: ADD LICENCIA */}
      {showAddLicencia && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center z-50 p-4 animate-in fade-in">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 w-full max-w-sm rounded-2xl shadow-xl overflow-hidden flex flex-col font-sans">
            <div className="bg-slate-100 border-b border-slate-200 text-slate-800 p-4">
              <h4 className="text-sm font-black flex items-center gap-1.5 text-slate-900">⏱️ Ingresar Licencia o Permiso Especial</h4>
            </div>
            <form onSubmit={handleCreateLicencia} className="p-5 space-y-4 text-xs">
              <div className="space-y-1.5 text-left">
                <label className="font-bold text-slate-500">Seleccionar Trabajador</label>
                <select
                  value={newLicWorker}
                  onChange={(e) => setNewLicWorker(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-2 rounded-lg"
                >
                  {workers.map(w => (
                    <option key={w.id} value={w.id}>{w.name}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5 text-left">
                <label className="font-bold text-slate-500">Tipo de Solicitud</label>
                <select
                  value={newLicType}
                  onChange={(e) => setNewLicType(e.target.value as any)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-2 rounded-lg"
                >
                  <option value="Licencia Médica">Licencia Médica</option>
                  <option value="Permiso con Goce">Permiso con Goce de Sueldo</option>
                  <option value="Permiso sin Goce">Permiso sin Goce de Sueldo</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5 text-left">
                  <label className="font-bold text-slate-500">Desde</label>
                  <input
                    type="date"
                    value={newLicStart}
                    onChange={(e) => setNewLicStart(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-2 rounded-lg"
                  />
                </div>
                <div className="space-y-1.5 text-left">
                  <label className="font-bold text-slate-500">Hasta</label>
                  <input
                    type="date"
                    value={newLicEnd}
                    onChange={(e) => setNewLicEnd(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-2 rounded-lg"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5 text-left">
                  <label className="font-bold text-slate-500">Días Solicitados</label>
                  <input
                    type="number"
                    value={newLicDays}
                    onChange={(e) => setNewLicDays(Number(e.target.value))}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-2 rounded-lg"
                  />
                </div>
              </div>

              <div className="space-y-1.5 text-left">
                <label className="font-bold text-slate-500">Detalles / Folio de Licencia</label>
                <textarea
                  value={newLicNotes}
                  onChange={(e) => setNewLicNotes(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-2 rounded-lg h-16"
                  placeholder="Número de folio de licencia e institución emisora (Fonasa/Isapre/Mutual)"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowAddLicencia(false)}
                  className="px-4 py-2 bg-slate-100 dark:bg-slate-850 rounded-lg font-bold"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-indigo-650 hover:bg-indigo-700 text-white font-extrabold rounded-lg"
                >
                  Registrar Permiso
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
