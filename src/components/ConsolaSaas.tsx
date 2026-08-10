import React, { useState, useEffect } from 'react';
import { SaasSchool, SaaSQuote, SaaSSubscriptionPayment, PriceCampaign, SimulatorConfig, Worker, UserRole, PeriodParameters, MonthParameters } from '../types';
import { SAAS_MODULES_LIST, UF_VALUE_CLP, calculateProRatedMonths } from '../data';
import { Link2, Info, AlertCircle } from 'lucide-react';
import { getDocument, saveDocument, setCachedAccessToken } from '../lib/api';
import firebaseConfig from '../../firebase-applet-config.json';
import WorkerFicha from './WorkerFicha';
import SaaSConfigDashboardView from './SaaSConfigDashboardView';
import SaaSProfilePermissionsView from './SaaSProfilePermissionsView';
import { 
  Building, 
  FileText, 
  DollarSign, 
  CheckCircle, 
  Clock, 
  AlertTriangle, 
  Plus, 
  Search, 
  Send, 
  Trash2, 
  ArrowRight,
  ShieldCheck,
  RefreshCw,
  Printer,
  X,
  Sparkles,
  Layers,
  School,
  Activity,
  Edit,
  Tag,
  Check,
  Settings,
  HelpCircle,
  TrendingUp,
  MessageSquare,
  LifeBuoy,
  Megaphone,
  CalendarDays,
  Sliders,
  Save,
  Users,
  User,
  Mail,
  Globe,
  Coins
} from 'lucide-react';

function SaaSGeneralParametersView({
  periodParams,
  setPeriodParams,
  simulatorConfig,
  onUpdateSimulatorConfig
}: {
  periodParams?: Record<string, PeriodParameters>;
  setPeriodParams?: React.Dispatch<React.SetStateAction<Record<string, PeriodParameters>>>;
  simulatorConfig?: SimulatorConfig;
  onUpdateSimulatorConfig?: (config: SimulatorConfig) => void;
}) {
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  const [editingYear, setEditingYear] = useState('2026');
  const [selectedEditingMonth, setSelectedEditingMonth] = useState('Marzo');
  const [newCustomParamName, setNewCustomParamName] = useState('');
  const [newCustomParamValue, setNewCustomParamValue] = useState('');
  const [newCustomParamType, setNewCustomParamType] = useState<'currency' | 'percent' | 'number' | 'text'>('currency');
  const [isAddingCustomParam, setIsAddingCustomParam] = useState(false);

  const [localModulePricesUF, setLocalModulePricesUF] = useState<Record<string, number>>(() => {
    const base: Record<string, number> = {
      mensajeria: 1.0,
      matricula: 1.2,
      librodigital: 2.4,
      entrada_salida: 1.2,
      justificativos: 1.2,
      pie: 2.0,
      convivencia: 1.5,
      comunidad_directiva: 1.3,
      superintendencia: 2.0,
      certificados: 1.5,
      access: 1.5,
      finanzas: 3.0
    };
    if (simulatorConfig?.modulePricesUF) {
      Object.keys(simulatorConfig.modulePricesUF).forEach(k => {
        base[k] = simulatorConfig.modulePricesUF[k];
      });
    }
    return base;
  });

  const [localModulePricesCLP, setLocalModulePricesCLP] = useState<Record<string, number>>(() => {
    const base: Record<string, number> = {
      mensajeria: 100,
      matricula: 150,
      librodigital: 200,
      entrada_salida: 100,
      justificativos: 100,
      pie: 300,
      convivencia: 150,
      comunidad_directiva: 120,
      superintendencia: 250,
      certificados: 150,
      access: 100,
      finanzas: 300
    };
    if (simulatorConfig?.modulePricesCLP) {
      Object.keys(simulatorConfig.modulePricesCLP).forEach(k => {
        base[k] = simulatorConfig.modulePricesCLP[k];
      });
    }
    return base;
  });

  const handleSaveModulePrices = () => {
    if (!onUpdateSimulatorConfig || !simulatorConfig) {
      showToast('No se ha podido sincronizar con la configuración central.', 'error');
      return;
    }
    onUpdateSimulatorConfig({
      ...simulatorConfig,
      modulePricesUF: localModulePricesUF,
      modulePricesCLP: localModulePricesCLP
    });
    showToast('¡Tarifas de los 12 módulos actualizadas dinámicamente con éxito!', 'success');
  };

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast(null);
    }, 4500);
  };

  const [modalities, setModalities] = useState<any[]>(() => {
    const saved = localStorage.getItem('school_calendar_modalities_v2');
    if (saved) {
      try { return JSON.parse(saved); } catch(e) {}
    }
    return [
      { id: 'parvularia', name: 'Educación Parvularia / Infantil', active: true, start: '2026-03-02', end: '2026-12-11', weeks: 38, vacationStart: '2026-07-13', vacationEnd: '2026-07-24', vacationStart2: '2026-09-07', vacationEnd2: '2026-09-11', suspendDay: '2026-09-11', recoverDay: '2026-09-26', allowSaturday: false, allowSunday: false },
      { id: 'basica_jec', name: 'Educación Básica Regular (con Jornada Completa)', active: true, start: '2026-03-02', end: '2026-12-18', weeks: 38, vacationStart: '2026-07-13', vacationEnd: '2026-07-24', vacationStart2: '2026-09-07', vacationEnd2: '2026-09-11', suspendDay: '2026-09-11', recoverDay: '2026-09-26', allowSaturday: false, allowSunday: false },
      { id: 'basica_sin_jec', name: 'Educación Básica Regular (sin Jornada Completa)', active: false, start: '2026-03-02', end: '2026-12-25', weeks: 40, vacationStart: '2026-07-13', vacationEnd: '2026-07-24', vacationStart2: '2026-09-07', vacationEnd2: '2026-09-11', suspendDay: '2026-09-11', recoverDay: '2026-09-26', allowSaturday: false, allowSunday: false },
      { id: 'media_hc', name: 'Educación Media Humanístico-Científica', active: true, start: '2026-03-02', end: '2026-11-27', weeks: 38, vacationStart: '2026-07-13', vacationEnd: '2026-07-24', vacationStart2: '2026-09-07', vacationEnd2: '2026-09-11', suspendDay: '2026-09-11', recoverDay: '2026-09-26', allowSaturday: false, allowSunday: false },
      { id: 'media_tp', name: 'Educación Media Técnico-Profesional', active: false, start: '2026-03-02', end: '2026-11-27', weeks: 38, vacationStart: '2026-07-13', vacationEnd: '2026-07-24', vacationStart2: '2026-09-07', vacationEnd2: '2026-09-11', suspendDay: '2026-09-11', recoverDay: '2026-09-26', allowSaturday: false, allowSunday: false },
      { id: 'adultos_epja', name: 'Educación de Adultos (EPJA)', active: false, start: '2026-03-02', end: '2026-11-20', weeks: 36, vacationStart: '2026-07-13', vacationEnd: '2026-07-24', vacationStart2: '2026-09-07', vacationEnd2: '2026-09-11', suspendDay: '2026-09-11', recoverDay: '2026-09-26', allowSaturday: false, allowSunday: false }
    ];
  });

  const [accounts, setAccounts] = useState<any[]>(() => {
    const saved = localStorage.getItem('saas_supereduc_chart_of_accounts');
    if (saved) {
      try { return JSON.parse(saved); } catch(e) {}
    }
    return [
      { code: "Remuneraciones", name: "Remuneraciones Personal Directivo y Docente", weight: "65%", description: "Contratos directos del programa de habilitación de funcionarios." },
      { code: "Material Pedagógico", name: "Adquisición de Textos y Útiles Escolares", weight: "15%", description: "Guías impresas, material lúdico para aula y tecnologías." },
      { code: "Infraestructura", name: "Conservación de Espacios y Aulas Temáticas", weight: "10%", description: "Obras menores, pinturas e higiene contra siniestros." },
      { code: "Servicios Básicos", name: "Telecomunicaciones, Gas y Electricidad", weight: "5%", description: "Suministros vitales y ancho de banda tecnológico para el ERP." },
      { code: "Capacitación", name: "Formaciones de Perfeccionamiento Docente CPEIP", weight: "5%", description: "Cursos aprobados Mineduc de inducción o inclusión escolar." }
    ];
  });

  const [pieParams, setPieParams] = useState(() => {
    const saved = localStorage.getItem('saas_pie_global_params');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        return {
          baseEducatorHours: parsed.baseEducatorHours ?? 10,
          educatorPermanentFactor: parsed.educatorPermanentFactor ?? 2,
          colabTeacherHours: parsed.colabTeacherHours ?? 3,
          psychoTransitoryFactor: parsed.psychoTransitoryFactor ?? 0.5,
          psychoPermanentFactor: parsed.psychoPermanentFactor ?? 1.0,
          otherTransitoryFactor: parsed.otherTransitoryFactor ?? 0.25,
          otherPermanentFactor: parsed.otherPermanentFactor ?? 0.75,
          coordHours: parsed.coordHours ?? 1.5,
          pieAssocFundingPerStudentTransitory: parsed.pieAssocFundingPerStudentTransitory ?? 145000,
          pieAssocFundingPerStudentPermanent: parsed.pieAssocFundingPerStudentPermanent ?? 285500
        };
      } catch(e) {}
    }
    return {
      baseEducatorHours: 10,
      educatorPermanentFactor: 2,
      colabTeacherHours: 3,
      psychoTransitoryFactor: 0.5,
      psychoPermanentFactor: 1.0,
      otherTransitoryFactor: 0.25,
      otherPermanentFactor: 0.75,
      coordHours: 1.5,
      pieAssocFundingPerStudentTransitory: 145000,
      pieAssocFundingPerStudentPermanent: 285500
    };
  });

  // Modal / input states for adding parameters
  const [newModName, setNewModName] = useState('');
  const [newModWeeks, setNewModWeeks] = useState(38);
  
  const [newAccCode, setNewAccCode] = useState('');
  const [newAccName, setNewAccName] = useState('');
  const [newAccWeight, setNewAccWeight] = useState('10%');
  const [newAccDesc, setNewAccDesc] = useState('');

  // Sandbox simulation states
  const [simCourses, setSimCourses] = useState(6);
  const [simTransStudents, setSimTransStudents] = useState(24);
  const [simPermStudents, setSimPermStudents] = useState(8);
  const [simSpecialistSalary, setSimSpecialistSalary] = useState(8500); // Pesos por hora de contratación

  const saveModalities = (updated: any[]) => {
    setModalities(updated);
    localStorage.setItem('school_calendar_modalities_v2', JSON.stringify(updated));
  };

  const saveAccounts = (updated: any[]) => {
    setAccounts(updated);
    localStorage.setItem('saas_supereduc_chart_of_accounts', JSON.stringify(updated));
  };

  const handleSaveParams = () => {
    try {
      localStorage.setItem('saas_pie_global_params', JSON.stringify(pieParams));
      showToast('¡Parámetros del Programa PIE actualizados en la base regulatoria central exitosamente! Las escuelas asociadas detectarán la actualización de inmediato.', 'success');
    } catch (err: any) {
      showToast('Ocurrió un error regulador al guardar los parámetros PIE: ' + err.message, 'error');
    }
  };

  const handleAddModality = () => {
    if (!newModName.trim()) return;
    try {
      const newMod = {
        id: 'custom_' + Date.now(),
        name: newModName,
        active: true,
        start: '2026-03-02',
        end: '2026-12-15',
        weeks: Number(newModWeeks),
        vacationStart: '2026-07-13',
        vacationEnd: '2026-07-24',
        vacationStart2: '2026-09-07',
        vacationEnd2: '2026-09-11',
        suspendDay: '2026-09-11',
        recoverDay: '2026-09-26',
        allowSaturday: false,
        allowSunday: false
      };
      saveModalities([...modalities, newMod]);
      setNewModName('');
      showToast('¡Nueva modalidad regulatoria de calendario escolar nacional agregada con éxito!', 'success');
    } catch (err: any) {
      showToast('Error al registrar la nueva modalidad: ' + err.message, 'error');
    }
  };

  const handleAddAccount = () => {
    if (!newAccCode.trim() || !newAccName.trim()) return;
    try {
      const newAccount = {
        code: newAccCode,
        name: newAccName,
        weight: newAccWeight,
        description: newAccDesc
      };
      saveAccounts([...accounts, newAccount]);
      setNewAccCode('');
      setNewAccName('');
      setNewAccDesc('');
      showToast('¡Cuenta agregada exitosamente al Plan Coordinado de Cuentas de la Superintendencia!', 'success');
    } catch (err: any) {
      showToast('Error al registrar la nueva cuenta: ' + err.message, 'error');
    }
  };

  const handleDeleteModality = (id: string) => {
    const filtered = modalities.filter(m => m.id !== id);
    saveModalities(filtered);
  };

  const handleDeleteAccount = (code: string) => {
    const filtered = accounts.filter(a => a.code !== code);
    saveAccounts(filtered);
  };

  // Sandbox Calculations based on PIE Parameters
  const simulatedEducatorHours = (simCourses * pieParams.baseEducatorHours) + (simPermStudents * pieParams.educatorPermanentFactor);
  const simulatedColabHours = simCourses * pieParams.colabTeacherHours;
  const simulatedPsychoHours = (simTransStudents * pieParams.psychoTransitoryFactor) + (simPermStudents * pieParams.psychoPermanentFactor);
  const simulatedOtherHours = (simTransStudents * pieParams.otherTransitoryFactor) + (simPermStudents * pieParams.otherPermanentFactor);
  const simulatedCoordHours = simCourses * pieParams.coordHours;
  const totalSimulatedHours = simulatedEducatorHours + simulatedColabHours + simulatedPsychoHours + simulatedOtherHours + simulatedCoordHours;

  const simulatedFundingTransitory = simTransStudents * pieParams.pieAssocFundingPerStudentTransitory;
  const simulatedFundingPermanent = simPermStudents * pieParams.pieAssocFundingPerStudentPermanent;
  const totalSimulatedFunding = simulatedFundingTransitory + simulatedFundingPermanent;

  const estimatedMonthlySalaryCosts = totalSimulatedHours * simSpecialistSalary * 4;
  const percentageOfFundingUsed = totalSimulatedFunding > 0 ? (estimatedMonthlySalaryCosts / totalSimulatedFunding) * 100 : 0;

  return (
    <div className="relative bg-white p-6 rounded-2xl border border-slate-100 shadow-sm space-y-8 select-none text-left text-xs text-slate-800">
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 pointer-events-none animate-bounce-short">
          <div className={`p-4 rounded-xl shadow-lg border flex items-start gap-2.5 max-w-sm ${
            toast.type === 'success' 
              ? 'bg-emerald-50 text-emerald-800 border-emerald-200' 
              : 'bg-rose-50 text-rose-800 border-rose-250'
          }`}>
            <span className="text-sm shrink-0">{toast.type === 'success' ? '✅' : '❌'}</span>
            <div className="space-y-1">
              <span className="font-extrabold text-xs block uppercase tracking-wider">
                {toast.type === 'success' ? 'Sincronizado' : 'Error'}
              </span>
              <p className="text-[11px] leading-relaxed font-sans">{toast.message}</p>
            </div>
          </div>
        </div>
      )}
      
      {/* Header */}
      <div className="border-b pb-4 flex justify-between items-center flex-wrap gap-2">
        <div>
          <h3 className="font-extrabold text-slate-900 text-lg">Parámetros de Configuración Global</h3>
          <p className="text-slate-500 text-[11px]">Establezca los valores y bases regulatorias que ZenClass utiliza como constantes ministeriales para todos los colegios de la red.</p>
        </div>
        <div className="bg-indigo-50 border border-indigo-150 px-3 py-1.5 rounded-xl flex items-center gap-1 text-indigo-805 font-bold">
          <Sliders className="w-4 h-4" />
          <span>Fórmulas y Pesos Activos</span>
        </div>
      </div>

      {/* Grid container */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
        
        {/* COL 1: MODALIDADES & PLAN DE CUENTAS */}
        <div className="space-y-6">
          
          {/* EDUCATIONAL MODALITIES LIST */}
          <div className="bg-slate-50/50 p-5 rounded-2xl border border-slate-150 space-y-4">
            <h4 className="font-extrabold text-sm text-slate-900 flex items-center gap-1.5">
              <CalendarDays className="w-4 h-4 text-indigo-600" />
              Modalidades Calendario Escolar Mineduc
            </h4>
            <p className="text-[10.5px] text-slate-500 font-medium leading-relaxed">
              Gestione las modalidades disponibles para determinar las semanas oficiales de clases y los períodos de vacaciones de invierno/fiestas patrias dentro de la planificación de calendarios escolares de los colegios.
            </p>

            <div className="space-y-2 max-h-[190px] overflow-y-auto border rounded bg-white p-2">
              {modalities.map(m => (
                <div key={m.id} className="flex justify-between items-center p-2 hover:bg-slate-50 border-b last:border-0 text-[10.5px]">
                  <div className="font-sans">
                    <p className="font-bold text-slate-805">{m.name}</p>
                    <p className="text-[9.5px] text-slate-400">Duración: {m.weeks} semanas lectivas | Estado: {m.active ? '🟢 Activa' : '⚪ Inactiva'}</p>
                  </div>
                  <button 
                    onClick={() => handleDeleteModality(m.id)}
                    className="text-red-500 hover:text-red-700 p-1 hover:bg-red-50 rounded transition-colors"
                    title="Eliminar modalidad"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>

            {/* Form to add modality */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 bg-white/70 p-3 rounded-xl border border-dashed border-slate-300">
              <div className="sm:col-span-2">
                <input 
                  type="text" placeholder="Nueva modalidad, ej: Vespertina HC"
                  value={newModName} onChange={e => setNewModName(e.target.value)}
                  className="w-full bg-white p-2 border rounded"
                />
              </div>
              <div>
                <input 
                  type="number" placeholder="Semanas (ej: 38)"
                  value={newModWeeks} onChange={e => setNewModWeeks(Number(e.target.value))}
                  className="w-full bg-white p-2 border rounded"
                />
              </div>
              <button 
                onClick={handleAddModality}
                className="sm:col-span-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold p-2 rounded-xl flex items-center justify-center gap-1 transition-colors"
              >
                <Plus className="w-4 h-4" /> Agregar Modalidad Escolar
              </button>
            </div>
          </div>

          {/* SUPERINTENDENCIA CHART OF ACCOUNTS */}
          <div className="bg-slate-50/50 p-5 rounded-2xl border border-slate-150 space-y-4">
            <h4 className="font-extrabold text-sm text-slate-900 flex items-center gap-1.5">
              <Building className="w-4 h-4 text-emerald-600" />
              Plan de Cuentas / Rendiciones Superintendencia
            </h4>
            <p className="text-[10.5px] text-slate-500 font-medium leading-relaxed">
              Categorías de imputación de gastos oficiales requeridas por la Superintendencia de Educación para la rendición de cuentas anual de las subvenciones (PIE, SEP, Gratuidad).
            </p>

            <div className="space-y-2 max-h-[190px] overflow-y-auto border rounded bg-white p-2">
              {accounts.map(a => (
                <div key={a.code} className="p-2 hover:bg-slate-50 border-b last:border-0 text-[10.5px]" style={{ position: 'relative' }}>
                  <button 
                    onClick={() => handleDeleteAccount(a.code)}
                    className="absolute top-2 right-2 text-red-550 hover:text-red-700 p-1 hover:bg-red-50 rounded transition-colors"
                    title="Eliminar cuenta"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                  <p className="font-black text-emerald-805 text-xs flex items-center gap-1.5">
                    <span className="bg-emerald-100 text-emerald-800 px-1.5 py-0.5 rounded font-mono font-bold text-[9.5px]">{a.code}</span>
                    <span>Pond: {a.weight}</span>
                  </p>
                  <p className="font-bold text-slate-805 mt-1">{a.name}</p>
                  <p className="text-[9.5px] text-slate-405 font-medium leading-tight mt-0.5">{a.description}</p>
                </div>
              ))}
            </div>

            {/* Form to add accountability category */}
            <div className="bg-white/70 p-3 rounded-xl border border-dashed border-slate-300 space-y-2">
              <div className="grid grid-cols-3 gap-2">
                <input 
                  type="text" placeholder="Código (ej: SEP_G1)"
                  value={newAccCode} onChange={e => setNewAccCode(e.target.value)}
                  className="w-full bg-white p-2 border rounded font-mono"
                />
                <input 
                  type="text" placeholder="Nombre de Cuenta"
                  value={newAccName} onChange={e => setNewAccName(e.target.value)}
                  className="w-full bg-white p-2 border rounded col-span-2"
                />
              </div>
              <div className="grid grid-cols-3 gap-2">
                <input 
                  type="text" placeholder="Peso % (ej: 15%)"
                  value={newAccWeight} onChange={e => setNewAccWeight(e.target.value)}
                  className="w-full bg-white p-2 border rounded font-bold text-center"
                />
                <input 
                  type="text" placeholder="Descripción de la glosa..."
                  value={newAccDesc} onChange={e => setNewAccDesc(e.target.value)}
                  className="w-full bg-white p-2 border rounded col-span-2"
                />
              </div>
              <button 
                onClick={handleAddAccount}
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold p-2 rounded-xl flex items-center justify-center gap-1 transition-colors"
              >
                <Plus className="w-4 h-4" /> Registrar Cuenta y Ponderación
              </button>
            </div>
          </div>
        </div>

        {/* COL 2: PIE HOURS REGULATOR & SANDBOX SIMULATION */}
        <div className="space-y-6">
          
          {/* PIE SYSTEM PARAMS */}
          <div className="bg-slate-50/50 p-5 rounded-2xl border border-slate-150 space-y-4">
            <h4 className="font-extrabold text-sm text-slate-900 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-indigo-600" />
              Constantes Regulatorias del Programa PIE
            </h4>
            <p className="text-[10.5px] text-slate-500 font-medium leading-relaxed bg-white border p-3 rounded-xl">
              ⚙️ Al modificar y guardar estos parámetros, se actualizan de inmediato los cálculos de contratación obligatoria de profesionales y las fórmulas de horas lectivas en el módulo PIE de todas las escuelas registradas en ZenClass.
            </p>

            <div className="space-y-3 font-sans">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-555 font-bold mb-1">Horas Base p/Curso (Educ. Dif)</label>
                  <input 
                    type="number" step="0.5"
                    value={pieParams.baseEducatorHours} 
                    onChange={e => setPieParams(prev => ({ ...prev, baseEducatorHours: Number(e.target.value) }))}
                    className="w-full bg-white border rounded p-2 text-xs font-mono font-bold"
                  />
                </div>
                <div>
                  <label className="block text-slate-555 font-bold mb-1">Horas Adicionales p/Permanente</label>
                  <input 
                    type="number" step="0.5"
                    value={pieParams.educatorPermanentFactor} 
                    onChange={e => setPieParams(prev => ({ ...prev, educatorPermanentFactor: Number(e.target.value) }))}
                    className="w-full bg-white border rounded p-2 text-xs font-mono font-bold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-555 font-bold mb-1">Horas Co-Docencia (Prof Aula)</label>
                  <input 
                    type="number" step="0.5"
                    value={pieParams.colabTeacherHours} 
                    onChange={e => setPieParams(prev => ({ ...prev, colabTeacherHours: Number(e.target.value) }))}
                    className="w-full bg-white border rounded p-2 text-xs font-mono font-bold"
                  />
                </div>
                <div>
                  <label className="block text-slate-555 font-bold mb-1">Psicólogo - Factor Transitorio</label>
                  <input 
                    type="number" step="0.05"
                    value={pieParams.psychoTransitoryFactor} 
                    onChange={e => setPieParams(prev => ({ ...prev, psychoTransitoryFactor: Number(e.target.value) }))}
                    className="w-full bg-white border rounded p-2 text-xs font-mono font-bold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-555 font-bold mb-1">Psicólogo - Factor Permanente</label>
                  <input 
                    type="number" step="0.05"
                    value={pieParams.psychoPermanentFactor} 
                    onChange={e => setPieParams(prev => ({ ...prev, psychoPermanentFactor: Number(e.target.value) }))}
                    className="w-full bg-white border rounded p-2 text-xs font-mono font-bold"
                  />
                </div>
                <div>
                  <label className="block text-slate-555 font-bold mb-1">Otros - Factor Transitorio (Fono)</label>
                  <input 
                    type="number" step="0.05"
                    value={pieParams.otherTransitoryFactor} 
                    onChange={e => setPieParams(prev => ({ ...prev, otherTransitoryFactor: Number(e.target.value) }))}
                    className="w-full bg-white border rounded p-2 text-xs font-mono font-bold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-555 font-bold mb-1">Otros - Factor Permanente (Fono)</label>
                  <input 
                    type="number" step="0.05"
                    value={pieParams.otherPermanentFactor} 
                    onChange={e => setPieParams(prev => ({ ...prev, otherPermanentFactor: Number(e.target.value) }))}
                    className="w-full bg-white border rounded p-2 text-xs font-mono font-bold"
                  />
                </div>
                <div>
                  <label className="block text-slate-555 font-bold mb-1">Horas Coor. PIE por Curso</label>
                  <input 
                    type="number" step="0.5"
                    value={pieParams.coordHours} 
                    onChange={e => setPieParams(prev => ({ ...prev, coordHours: Number(e.target.value) }))}
                    className="w-full bg-white border rounded p-2 text-xs font-mono font-bold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 border-t pt-3">
                <div>
                  <label className="block text-emerald-800 font-bold mb-1">Aporte Mensual Mineduc Transitorio ($)</label>
                  <input 
                    type="number"
                    value={pieParams.pieAssocFundingPerStudentTransitory} 
                    onChange={e => setPieParams(prev => ({ ...prev, pieAssocFundingPerStudentTransitory: Number(e.target.value) }))}
                    className="w-full bg-white border rounded p-2 text-xs font-mono font-bold text-emerald-950"
                  />
                </div>
                <div>
                  <label className="block text-emerald-800 font-bold mb-1">Aporte Mensual Mineduc Permanente ($)</label>
                  <input 
                    type="number"
                    value={pieParams.pieAssocFundingPerStudentPermanent} 
                    onChange={e => setPieParams(prev => ({ ...prev, pieAssocFundingPerStudentPermanent: Number(e.target.value) }))}
                    className="w-full bg-white border rounded p-2 text-xs font-mono font-bold text-emerald-950"
                  />
                </div>
              </div>

              <button 
                onClick={handleSaveParams}
                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-black py-2.5 rounded-xl flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <Save className="w-4 h-4" /> Guardar Cambios Regulatorios Centrales
              </button>
            </div>
          </div>

          {/* SANDBOX TRIAL SIMULATION TOOL */}
          <div className="bg-slate-950 text-white p-5 rounded-2xl border border-slate-800 space-y-4">
            <h4 className="font-extrabold text-sm text-indigo-300 flex items-center gap-1.5 leading-tight">
              <Activity className="w-4 h-4 text-indigo-400 animate-pulse" />
              Simulador Sandbox de Cumplimiento PIE
            </h4>
            <p className="text-[10px] text-slate-400 font-medium leading-relaxed">
              Mueva los controles deslizantes para simular el comportamiento de un establecimiento. Vea los requerimientos de contratación y el financiamiento proyectado según las constantes asignadas arriba:
            </p>

            <div className="space-y-4 pt-1 text-[11px] font-sans">
              
              {/* Slider Courses */}
              <div className="space-y-1">
                <div className="flex justify-between items-baseline font-bold">
                  <span className="text-slate-300">Cursos Integrados:</span>
                  <span className="text-indigo-300 text-xs">{simCourses} Cursos</span>
                </div>
                <input 
                  type="range" min="1" max="25" step="1"
                  value={simCourses} onChange={e => setSimCourses(Number(e.target.value))}
                  className="w-full h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer p-0 select-none accent-indigo-500"
                />
              </div>

              {/* Slider Transitories */}
              <div className="space-y-1">
                <div className="flex justify-between items-baseline font-bold">
                  <span className="text-slate-300">Alumnos NEE Transitorios (ej: TDAH, FIL):</span>
                  <span className="text-pink-300 text-xs">{simTransStudents} Alumnos</span>
                </div>
                <input 
                  type="range" min="0" max="120" step="1"
                  value={simTransStudents} onChange={e => setSimTransStudents(Number(e.target.value))}
                  className="w-full h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer p-0 select-none accent-pink-500"
                />
              </div>

              {/* Slider Permanents */}
              <div className="space-y-1">
                <div className="flex justify-between items-baseline font-bold">
                  <span className="text-slate-300">Alumnos NEE Permanentes (ej: TEA, DI):</span>
                  <span className="text-purple-300 text-xs">{simPermStudents} Alumnos</span>
                </div>
                <input 
                  type="range" min="0" max="50" step="1"
                  value={simPermStudents} onChange={e => setSimPermStudents(Number(e.target.value))}
                  className="w-full h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer p-0 select-none accent-purple-500"
                />
              </div>

              {/* Slider Hourly Salary cost */}
              <div className="space-y-1">
                <div className="flex justify-between items-baseline font-bold">
                  <span className="text-slate-333 text-slate-300">Costo Hora Contrato Profesional:</span>
                  <span className="text-emerald-300 text-xs">${simSpecialistSalary.toLocaleString('es-CL')} / hr</span>
                </div>
                <input 
                  type="range" min="4000" max="18000" step="250"
                  value={simSpecialistSalary} onChange={e => setSimSpecialistSalary(Number(e.target.value))}
                  className="w-full h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer p-0 select-none accent-emerald-500"
                />
              </div>

              {/* Calculation results overlay */}
              <div className="bg-slate-900 border border-slate-800 p-3 rounded-xl grid grid-cols-2 gap-3 leading-tight mt-3">
                <div className="space-y-1 bg-slate-950 p-2 rounded">
                  <span className="text-[9px] uppercase tracking-wider text-indigo-300 font-bold font-sans">Horas Apoyo Requeridas</span>
                  <p className="text-lg font-black text-rose-300 font-mono">{totalSimulatedHours.toFixed(1)} hrs</p>
                  <p className="text-[8.5px] text-slate-400">Educadoras y Especialistas</p>
                </div>
                <div className="space-y-1 bg-slate-950 p-2 rounded">
                  <span className="text-[9px] uppercase tracking-wider text-indigo-300 font-bold font-sans">Personal Equivalente</span>
                  <p className="text-lg font-black text-emerald-300 font-mono">{(totalSimulatedHours / 44).toFixed(1)} FTE</p>
                  <p className="text-[8.5px] text-slate-400">Contratos de 44 hrs/semana</p>
                </div>
                <div className="space-y-1 bg-slate-950 p-2 rounded">
                  <span className="text-[9px] uppercase tracking-wider text-indigo-300 font-bold font-sans">Subvención PIE ($/mes)</span>
                  <p className="text-lg font-black text-emerald-300 font-mono">${totalSimulatedFunding.toLocaleString('es-CL')}</p>
                  <p className="text-[8.5px] text-slate-400">Ingreso global subvencionado</p>
                </div>
                <div className="space-y-1 bg-slate-950 p-2 rounded">
                  <span className="text-[9px] uppercase tracking-wider text-indigo-300 font-bold font-sans">Egresos Profesionales</span>
                  <p className="text-lg font-black text-amber-300 font-mono">${estimatedMonthlySalaryCosts.toLocaleString('es-CL')}</p>
                  <p className="text-[8.5px] text-slate-400">Factor de uso: <span className="font-bold">{percentageOfFundingUsed.toFixed(1)}%</span></p>
                </div>
              </div>

              {/* Profitability indicators */}
              <div className="pt-2 flex justify-between items-center text-[10px]">
                <span className="text-slate-400 font-medium">Margen Excedente para Talleres/Materiales:</span>
                <span className={`px-2 py-0.5 font-bold rounded-lg ${percentageOfFundingUsed > 90 ? 'bg-red-900/40 text-red-350 border border-red-800' : percentageOfFundingUsed > 70 ? 'bg-amber-900/40 text-amber-350 border border-amber-800' : 'bg-emerald-900/40 text-emerald-300 border border-emerald-850'}`}>
                  {percentageOfFundingUsed > 90 ? '🚨 Alerta: Sobregasto' : percentageOfFundingUsed > 70 ? '⚠️ Límite de equilibrio' : '✅ Margen Eficiente'}
                </span>
              </div>
            </div>
          </div>

        </div>
      </div>

      {/* SECCIÓN ANUAL DE PARÁMETROS REGULADORES POR PERIODO (NUEVO) */}
      <div className="bg-indigo-50/50 p-6 rounded-2xl border border-indigo-200 space-y-6 text-left">
        <div className="flex justify-between items-start sm:items-center gap-2 border-b border-indigo-150 pb-4 flex-wrap">
          <div>
            <span className="text-[10px] bg-indigo-105 text-indigo-800 font-extrabold px-2.5 py-1 rounded border border-indigo-200 uppercase tracking-widest leading-none block w-fit">
              ⚙️ Módulo Central Regulador de Parámetros
            </span>
            <h4 className="font-extrabold text-base text-slate-900 mt-2 flex items-center gap-1.5 leading-none">
              <Sliders className="w-4.5 h-4.5 text-indigo-600" />
              Parámetros de Costo de Licencia y Valores de Referencia por Período
            </h4>
            <p className="text-[11px] text-slate-500 font-medium leading-normal mt-1.5">
              Defina las variables financieras que aplican globalmente a toda la corporación, sostenedores y colegios según el año académico seleccionado.
            </p>
          </div>
          
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-black text-slate-600 uppercase tracking-wide">
              Período a Configurar:
            </span>
            <select
              value={editingYear}
              onChange={(e) => setEditingYear(e.target.value)}
              className="text-xs bg-white border-2 border-indigo-300 rounded-lg p-2 font-black text-indigo-950 focus:ring-1 focus:outline-none cursor-pointer shadow-3xs hover:border-indigo-400 transition-all"
            >
              {['2026', '2025', '2024', '2023'].map((yr) => (
                <option key={yr} value={yr}>📅 Período {yr}</option>
              ))}
            </select>
          </div>
        </div>

        {periodParams ? (
          (() => {
            const currentParams = periodParams[editingYear] || {
              period: editingYear,
              ufValue: 37950,
              utmValue: 66200,
              monthlyInterestRate: 1.5,
              baseFeePerStudentUF: 0.02,
              inflationAdjusmentPercent: 4.5
            };

            return (
              <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                <div className="bg-white p-3 rounded-xl border border-slate-200 shadow-4xs">
                  <label className="block text-[10px] font-extrabold text-slate-700 uppercase tracking-wide mb-1 leading-tight">
                    Valor de la UF ($ CLP) *
                  </label>
                  <input
                    type="number"
                    value={currentParams.ufValue}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      setPeriodParams?.((prev) => ({
                        ...prev,
                        [editingYear]: { ...currentParams, ufValue: val }
                      }));
                    }}
                    className="w-full bg-slate-50 border p-2 rounded text-xs font-mono font-bold hover:bg-white focus:bg-white focus:ring-1 focus:ring-indigo-500"
                  />
                  <span className="text-[9px] text-slate-400 block mt-1 leading-normal">
                    Valor mensual UF del periodo para licencias.
                  </span>
                </div>

                <div className="bg-white p-3 rounded-xl border border-slate-200 shadow-4xs">
                  <label className="block text-[10px] font-extrabold text-slate-700 uppercase tracking-wide mb-1 leading-tight">
                    Valor de la UTM ($ CLP) *
                  </label>
                  <input
                    type="number"
                    value={currentParams.utmValue}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      setPeriodParams?.((prev) => ({
                        ...prev,
                        [editingYear]: { ...currentParams, utmValue: val }
                      }));
                    }}
                    className="w-full bg-slate-50 border p-2 rounded text-xs font-mono font-bold hover:bg-white focus:bg-white focus:ring-1 focus:ring-indigo-500"
                  />
                  <span className="text-[9px] text-slate-400 block mt-1 leading-normal">
                    UTM de referencia tributaria nacional.
                  </span>
                </div>

                <div className="bg-white p-3 rounded-xl border border-slate-200 shadow-4xs">
                  <label className="block text-[10px] font-extrabold text-slate-705 uppercase tracking-wide mb-1 leading-tight">
                    Tasa Interés Mensual (%) *
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    value={currentParams.monthlyInterestRate}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      setPeriodParams?.((prev) => ({
                        ...prev,
                        [editingYear]: { ...currentParams, monthlyInterestRate: val }
                      }));
                    }}
                    className="w-full bg-slate-50 border p-2 rounded text-xs font-mono font-bold hover:bg-white focus:bg-white focus:ring-1 focus:ring-indigo-500"
                  />
                  <span className="text-[9px] text-slate-400 block mt-1 leading-normal">
                    Porcentaje de interés aplicable.
                  </span>
                </div>

                <div className="bg-white p-3 rounded-xl border border-slate-200 shadow-4xs">
                  <label className="block text-[10px] font-extrabold text-slate-705 uppercase tracking-wide mb-1 leading-tight">
                    Cupo p/Alumno (UF) *
                  </label>
                  <input
                    type="number"
                    step="0.001"
                    value={currentParams.baseFeePerStudentUF}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      setPeriodParams?.((prev) => ({
                        ...prev,
                        [editingYear]: { ...currentParams, baseFeePerStudentUF: val }
                      }));
                    }}
                    className="w-full bg-slate-50 border p-2 rounded text-xs font-mono font-bold hover:bg-white focus:bg-white focus:ring-1 focus:ring-indigo-500"
                  />
                  <span className="text-[9px] text-slate-400 block mt-1 leading-normal">
                    Valor base en UF de licencia por estudiante.
                  </span>
                </div>

                <div className="bg-white p-3 rounded-xl border border-slate-200 shadow-4xs">
                  <label className="block text-[10px] font-extrabold text-slate-705 uppercase tracking-wide mb-1 leading-tight">
                    Reajuste Convenio (% IPC) *
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    value={currentParams.inflationAdjusmentPercent}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      setPeriodParams?.((prev) => ({
                        ...prev,
                        [editingYear]: { ...currentParams, inflationAdjusmentPercent: val }
                      }));
                    }}
                    className="w-full bg-slate-50 border p-2 rounded text-xs font-mono font-bold hover:bg-white focus:bg-white focus:ring-1 focus:ring-indigo-500"
                  />
                  <span className="text-[9px] text-slate-400 block mt-1 leading-normal">
                    Reajuste de cuota indexado al IPC.
                  </span>
                </div>
              </div>
            );
          })()
        ) : (
          <p className="text-slate-500 text-xs">Cargando base de parámetros reguladores...</p>
        )}

        <div className="flex justify-end pt-2 border-t border-indigo-150">
          <button
            onClick={() => {
              showToast(`✓ ¡Parámetros reguladores para el periodo ${editingYear} guardados y actualizados centralmente!`, 'success');
            }}
            className="bg-indigo-600 hover:bg-indigo-750 text-white font-black py-2.5 px-6 rounded-xl shadow-xs transition-colors cursor-pointer text-xs uppercase tracking-wide"
          >
            Guardar Parámetros de Período {editingYear}
          </button>
        </div>
      </div>

      {/* 🛠️ MÓDULO DE EDICIÓN DE PARÁMETROS MENSUALES POR EL SaaS ADMIN */}
      <div className="bg-white border-2 border-slate-200 rounded-2xl p-6 shadow-sm space-y-6 font-sans text-left mt-6">
        {/* Header */}
        <div className="border-b pb-4 flex flex-col md:flex-row justify-between items-start md:items-center gap-3 border-slate-100">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-amber-600/10 text-amber-700 rounded-lg text-[10px] font-black uppercase tracking-wider mb-1.5 border border-amber-200">
              🛡️ Administración Centralizada
            </div>
            <h4 className="font-extrabold text-slate-900 text-sm flex items-center gap-1.5 uppercase tracking-wider">
              <Sliders className="w-5 h-5 text-indigo-650" />
              Gestión Mensual de Parámetros de Facturación y Previsión
            </h4>
            <p className="text-[11px] text-slate-500 mt-1 font-sans leading-relaxed">
              Configure los valores mensuales que serán empujados a todos los colegios clientes de la plataforma. La edición se realiza de forma centralizada por el administrador del SaaS.
            </p>
          </div>
        </div>

        {/* Month Selector Carousel Grid */}
        {(() => {
          const MONTH_NAMES = [
            'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 
            'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
          ];

          const selectedParamSet = (periodParams?.[editingYear] || {
            period: editingYear,
            ufValue: 37950,
            utmValue: 66200,
            monthlyInterestRate: 1.5,
            baseFeePerStudentUF: 0.02,
            inflationAdjusmentPercent: 4.5
          }) as PeriodParameters;

          const rawMonthly = selectedParamSet.monthlyParams || {};
          const monthlyParamsMap: Record<string, MonthParameters> = {};

          MONTH_NAMES.forEach((m) => {
            if (rawMonthly[m]) {
              monthlyParamsMap[m] = rawMonthly[m];
            } else {
              const pUf = selectedParamSet.ufValue !== undefined ? selectedParamSet.ufValue : 38000;
              const pUtm = selectedParamSet.utmValue !== undefined ? selectedParamSet.utmValue : 66000;
              monthlyParamsMap[m] = {
                month: m,
                ufValue: pUf,
                utmValue: pUtm,
                carreraDocenteCLP: 1450000,
                ipcPercent: 0.3,
                cotizacionAFPPercent: 11.41,
                cotizacionSaludPercent: 7.0,
                sueldoMinimoCLP: 500000,
                useValueCLP: 110000,
                copagoCLP: 45000,
                customParams: {}
              };
            }
          });

          const activeMonthData = monthlyParamsMap[selectedEditingMonth] || {
            month: selectedEditingMonth,
            ufValue: selectedParamSet.ufValue || 38000,
            utmValue: selectedParamSet.utmValue || 66050,
            carreraDocenteCLP: 1450000,
            ipcPercent: 0.3,
            cotizacionAFPPercent: 11.41,
            cotizacionSaludPercent: 7.0,
            sueldoMinimoCLP: 500000,
            useValueCLP: 110000,
            copagoCLP: 45000,
            customParams: {}
          };

          const handleMonthlyValueChange = (monthName: string, field: keyof MonthParameters, val: any) => {
            if (!setPeriodParams || !periodParams) return;
            const updatedMonths = {
              ...rawMonthly,
              [monthName]: {
                ...(monthlyParamsMap[monthName] || {
                  month: monthName,
                  ufValue: selectedParamSet.ufValue || 38000,
                  utmValue: selectedParamSet.utmValue || 66000,
                  carreraDocenteCLP: 1450000,
                  ipcPercent: 0.3,
                  cotizacionAFPPercent: 11.41,
                  cotizacionSaludPercent: 7.0,
                  sueldoMinimoCLP: 500000,
                  useValueCLP: 110000,
                  copagoCLP: 45000,
                  customParams: {}
                }),
                [field]: val
              }
            };

            const updatedParam: PeriodParameters = {
              ...selectedParamSet,
              monthlyParams: updatedMonths
            };

            const updated = {
              ...periodParams,
              [editingYear]: updatedParam
            };

            setPeriodParams(updated);
            localStorage.setItem('school_period_parameters', JSON.stringify(updated));
          };

          const handleAddCustomParam = (name: string, value: any, type: 'currency' | 'percent' | 'number' | 'text') => {
            if (!name.trim() || !setPeriodParams || !periodParams) return;
            const cleanKey = name.trim();
            const currentMonth = monthlyParamsMap[selectedEditingMonth] || {
              month: selectedEditingMonth,
              ufValue: selectedParamSet.ufValue || 38000,
              utmValue: selectedParamSet.utmValue || 66050,
              carreraDocenteCLP: 1450000,
              ipcPercent: 0.3,
              cotizacionAFPPercent: 11.41,
              cotizacionSaludPercent: 7.0,
              sueldoMinimoCLP: 500000,
              useValueCLP: 110000,
              copagoCLP: 45000,
              customParams: {}
            };

            const currentCustoms = currentMonth.customParams || {};
            const updatedCustoms = {
              ...currentCustoms,
              [cleanKey]: { label: cleanKey, value, type }
            };

            const updatedMonths = {
              ...rawMonthly,
              [selectedEditingMonth]: {
                ...currentMonth,
                customParams: updatedCustoms
              }
            };

            const updatedParam: PeriodParameters = {
              ...selectedParamSet,
              monthlyParams: updatedMonths
            };

            const updated = {
              ...periodParams,
              [editingYear]: updatedParam
            };

            setPeriodParams(updated);
            localStorage.setItem('school_period_parameters', JSON.stringify(updated));

            // Reset inputs
            setNewCustomParamName('');
            setNewCustomParamValue('');
            setIsAddingCustomParam(false);
          };

          const handleRemoveCustomParam = (key: string) => {
            if (!setPeriodParams || !periodParams) return;
            const currentMonth = monthlyParamsMap[selectedEditingMonth];
            if (!currentMonth) return;

            const currentCustoms = { ...(currentMonth.customParams || {}) };
            delete currentCustoms[key];

            const updatedMonths = {
              ...rawMonthly,
              [selectedEditingMonth]: {
                ...currentMonth,
                customParams: currentCustoms
              }
            };

            const updatedParam: PeriodParameters = {
              ...selectedParamSet,
              monthlyParams: updatedMonths
            };

            const updated = {
              ...periodParams,
              [editingYear]: updatedParam
            };

            setPeriodParams(updated);
            localStorage.setItem('school_period_parameters', JSON.stringify(updated));
          };

          const handleUpdateCustomParamValue = (key: string, value: any) => {
            if (!setPeriodParams || !periodParams) return;
            const currentMonth = monthlyParamsMap[selectedEditingMonth];
            if (!currentMonth) return;

            const currentCustoms = { ...(currentMonth.customParams || {}) };
            if (currentCustoms[key]) {
              currentCustoms[key] = {
                ...currentCustoms[key],
                value: value
              };
            }

            const updatedMonths = {
              ...rawMonthly,
              [selectedEditingMonth]: {
                ...currentMonth,
                customParams: currentCustoms
              }
            };

            const updatedParam: PeriodParameters = {
              ...selectedParamSet,
              monthlyParams: updatedMonths
            };

            const updated = {
              ...periodParams,
              [editingYear]: updatedParam
            };

            setPeriodParams(updated);
            localStorage.setItem('school_period_parameters', JSON.stringify(updated));
          };

          return (
            <div className="space-y-6 text-xs text-slate-800">
              {/* Month Selector Carousel Grid */}
              <div className="space-y-2">
                <label className="text-[11px] font-black uppercase text-slate-500 tracking-wider block">
                  Selección de Mes a Configurar:
                </label>
                <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-12 gap-1.5">
                  {MONTH_NAMES.map((m) => {
                    const isSelected = selectedEditingMonth === m;
                    const hasDataRecord = !!rawMonthly[m];

                    return (
                      <button
                        key={m}
                        type="button"
                        onClick={() => setSelectedEditingMonth(m)}
                        className={`py-2 px-1 text-[10px] font-black text-center rounded-lg border-2 cursor-pointer transition-all flex flex-col items-center justify-center leading-none ${
                          isSelected
                            ? 'bg-indigo-605 border-indigo-600 bg-indigo-600 text-white shadow-xs scale-102'
                            : 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-700 hover:text-slate-900'
                        }`}
                      >
                        <span>{m.substring(0, 3).toUpperCase()}</span>
                        <span className={`w-1.5 h-1.5 rounded-full mt-1 ${hasDataRecord ? (isSelected ? 'bg-amber-300' : 'bg-indigo-600') : 'bg-slate-300'}`} />
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Param Groupings */}
              <div className="grid grid-cols-1 gap-6">

                {/* 1. PARÁMETROS DE SUBVENCIONES */}
                <div className="bg-emerald-50/10 p-5 rounded-2xl border border-emerald-200/60 bg-gradient-to-br from-white to-emerald-50/5 space-y-4">
                  <div className="flex items-center gap-2 border-b pb-2.5 border-dashed border-emerald-200">
                    <span className="p-1 px-1.5 bg-emerald-50 text-emerald-700 rounded-lg text-xs font-black">Subvenciones</span>
                    <h5 className="text-xs font-extrabold text-slate-800 uppercase tracking-wider">
                      📊 Parámetros de Subvenciones y Financiamiento Estatal ({selectedEditingMonth})
                    </h5>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5 p-3 rounded-xl border border-slate-200 bg-white shadow-xs">
                      <label className="text-[10.5px] font-bold text-slate-700 block">
                        Subvención de Referencia USE ($ CLP):
                      </label>
                      <div className="relative">
                        <input
                          type="number"
                          value={activeMonthData.useValueCLP}
                          onChange={(e) => handleMonthlyValueChange(activeMonthData.month, 'useValueCLP', Number(e.target.value))}
                          className="w-full text-xs font-black font-mono bg-white border border-slate-300 rounded-lg px-3 py-2 focus:ring-1 focus:ring-indigo-500 hover:border-slate-450 transition-all font-mono"
                        />
                        <span className="absolute right-3 top-1/2 -translate-y-1/2 font-mono text-[10px] font-bold text-slate-400">USE</span>
                      </div>
                    </div>

                    <div className="space-y-1.5 p-3 rounded-xl border border-slate-200 bg-white shadow-xs">
                      <label className="text-[10.5px] font-bold text-slate-705 block">
                        Piso Copago Mensual Sostenedor ($ CLP):
                      </label>
                      <div className="relative">
                        <input
                          type="number"
                          value={activeMonthData.copagoCLP}
                          onChange={(e) => handleMonthlyValueChange(activeMonthData.month, 'copagoCLP', Number(e.target.value))}
                          className="w-full text-xs font-black font-mono bg-white border border-slate-300 rounded-lg px-3 py-2 focus:ring-1 focus:ring-indigo-500 hover:border-slate-450 transition-all font-mono"
                        />
                        <span className="absolute right-3 top-1/2 -translate-y-1/2 font-mono text-[10px] font-bold text-slate-400">CLP</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* 2. INDICADORES PREVISIONALES */}
                <div className="bg-indigo-50/10 p-5 rounded-2xl border border-indigo-200/60 bg-gradient-to-br from-white to-indigo-50/5 space-y-4">
                  <div className="flex items-center gap-2 border-b pb-2.5 border-dashed border-indigo-200">
                    <span className="p-1 px-1.5 bg-indigo-50 text-indigo-700 rounded-lg text-xs font-black">Previsionales</span>
                    <h5 className="text-xs font-extrabold text-slate-800 uppercase tracking-wider">
                      📈 Indicadores Previsionales y Económicos Centrales ({selectedEditingMonth})
                    </h5>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                    <div className="space-y-1.5 p-3 rounded-xl border border-slate-200 bg-white shadow-xs">
                      <label className="text-[10.5px] font-bold text-slate-700 block">Valor Mensual UF ($ CLP):</label>
                      <input
                        type="number"
                        value={activeMonthData.ufValue}
                        onChange={(e) => handleMonthlyValueChange(activeMonthData.month, 'ufValue', Number(e.target.value))}
                        className="w-full text-xs font-black font-mono bg-white border border-slate-300 rounded-lg px-3 py-2 focus:ring-1 focus:ring-indigo-500 hover:border-slate-450 transition-all font-mono"
                      />
                    </div>

                    <div className="space-y-1.5 p-3 rounded-xl border border-slate-200 bg-white shadow-xs">
                      <label className="text-[10.5px] font-bold text-slate-700 block">Valor Mensual UTM ($ CLP):</label>
                      <input
                        type="number"
                        value={activeMonthData.utmValue}
                        onChange={(e) => handleMonthlyValueChange(activeMonthData.month, 'utmValue', Number(e.target.value))}
                        className="w-full text-xs font-black font-mono bg-white border border-slate-300 rounded-lg px-3 py-2 focus:ring-1 focus:ring-indigo-500 hover:border-slate-450 transition-all font-mono"
                      />
                    </div>

                    <div className="space-y-1.5 p-3 rounded-xl border border-slate-200 bg-white shadow-xs">
                      <label className="text-[10.5px] font-bold text-slate-700 block">Sueldo Mínimo Legal Chile ($):</label>
                      <input
                        type="number"
                        value={activeMonthData.sueldoMinimoCLP}
                        onChange={(e) => handleMonthlyValueChange(activeMonthData.month, 'sueldoMinimoCLP', Number(e.target.value))}
                        className="w-full text-xs font-black font-mono bg-white border border-slate-300 rounded-lg px-3 py-2 focus:ring-1 focus:ring-indigo-500 hover:border-slate-450 transition-all font-mono"
                      />
                    </div>

                    <div className="space-y-1.5 p-3 rounded-xl border border-slate-200 bg-white shadow-xs">
                      <label className="text-[10.5px] font-bold text-slate-705 block">Sueldo Base Carrera Docente ($):</label>
                      <input
                        type="number"
                        value={activeMonthData.carreraDocenteCLP}
                        onChange={(e) => handleMonthlyValueChange(activeMonthData.month, 'carreraDocenteCLP', Number(e.target.value))}
                        className="w-full text-xs font-black font-mono bg-white border border-slate-300 rounded-lg px-3 py-2 focus:ring-1 focus:ring-indigo-500 hover:border-slate-450 transition-all font-mono"
                      />
                    </div>

                    <div className="space-y-1.5 p-3 rounded-xl border border-slate-200 bg-white shadow-xs">
                      <label className="text-[10.5px] font-bold text-slate-705 block">Variación IPC Reajuste (%):</label>
                      <input
                        type="number"
                        step="0.01"
                        value={activeMonthData.ipcPercent}
                        onChange={(e) => handleMonthlyValueChange(activeMonthData.month, 'ipcPercent', Number(e.target.value))}
                        className="w-full text-xs font-black font-mono bg-white border border-slate-300 rounded-lg px-3 py-2 focus:ring-1 focus:ring-indigo-500 hover:border-slate-450 transition-all font-mono"
                      />
                    </div>

                    <div className="space-y-1.5 p-3 rounded-xl border border-slate-200 bg-white shadow-xs">
                      <label className="text-[10.5px] font-bold text-slate-705 block">Cotización AFP Promed. (%):</label>
                      <input
                        type="number"
                        step="0.01"
                        value={activeMonthData.cotizacionAFPPercent}
                        onChange={(e) => handleMonthlyValueChange(activeMonthData.month, 'cotizacionAFPPercent', Number(e.target.value))}
                        className="w-full text-xs font-black font-mono bg-white border border-slate-300 rounded-lg px-3 py-2 focus:ring-1 focus:ring-indigo-500 hover:border-slate-450 transition-all font-mono"
                      />
                    </div>

                    <div className="space-y-1.5 p-3 rounded-xl border border-slate-200 bg-white shadow-xs">
                      <label className="text-[10.5px] font-bold text-slate-705 block">Cotización Fonasa/Salud (%):</label>
                      <input
                        type="number"
                        step="0.1"
                        value={activeMonthData.cotizacionSaludPercent}
                        onChange={(e) => handleMonthlyValueChange(activeMonthData.month, 'cotizacionSaludPercent', Number(e.target.value))}
                        className="w-full text-xs font-black font-mono bg-white border border-slate-300 rounded-lg px-3 py-2 focus:ring-1 focus:ring-indigo-500 hover:border-slate-450 transition-all font-mono"
                      />
                    </div>
                  </div>
                </div>

                {/* 3. PARÁMETROS PERSONALIZADOS */}
                <div className="bg-amber-50/10 p-5 rounded-2xl border border-amber-200/60 bg-gradient-to-br from-white to-amber-50/5 space-y-4">
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b pb-2.5 border-dashed border-amber-200">
                    <div className="flex items-center gap-2">
                      <span className="p-1 px-1.5 bg-amber-50 text-amber-700 rounded-lg text-xs font-black border border-amber-200">Personalizados</span>
                      <h5 className="text-xs font-extrabold text-slate-800 uppercase tracking-wider">
                        🛠️ Parámetros Adicionales Suministrados por SaaS ({selectedEditingMonth})
                      </h5>
                    </div>
                    
                    <button
                      type="button"
                      onClick={() => setIsAddingCustomParam(!isAddingCustomParam)}
                      className="inline-flex items-center gap-1 bg-amber-600 hover:bg-amber-700 text-white font-bold px-3 py-1.5 rounded-lg text-xs cursor-pointer shadow-3xs transition-all hover:-translate-y-0.2"
                    >
                      <Plus className="w-4 h-4" />
                      Agregar Parámetro Dinámico
                    </button>
                  </div>

                  {isAddingCustomParam && (
                    <div className="bg-white p-4 rounded-xl border-2 border-dashed border-amber-300 shadow-sm space-y-4 animate-fade-in text-left text-xs">
                      <div className="flex justify-between items-center border-b pb-1.5 border-dashed text-slate-500">
                        <span className="text-xs font-black text-amber-700 flex items-center gap-1">
                          <Plus className="w-4 h-4 text-amber-600" /> Crear Parámetro Personalizado para {selectedEditingMonth}
                        </span>
                        <button
                          type="button"
                          onClick={() => setIsAddingCustomParam(false)}
                          className="text-xs text-slate-400 hover:text-slate-600 cursor-pointer font-bold"
                        >
                          Cancelar
                        </button>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                        <div className="space-y-1">
                          <label className="text-[10.5px] font-bold text-slate-700 block">Nombre del Parámetro:</label>
                          <input
                            type="text"
                            placeholder="Ej: Asignación Zona Extrema"
                            value={newCustomParamName}
                            onChange={(e) => setNewCustomParamName(e.target.value)}
                            className="w-full text-xs font-bold bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 focus:ring-1 focus:ring-indigo-500 hover:border-slate-450 transition-all"
                          />
                        </div>

                        <div className="space-y-1">
                          <label className="text-[10.5px] font-bold text-slate-700 block">Tipo de Unidad/Valor:</label>
                          <select
                            value={newCustomParamType}
                            onChange={(e: any) => setNewCustomParamType(e.target.value)}
                            className="w-full text-xs bg-slate-50 border border-slate-350 rounded-lg px-2.5 py-2 cursor-pointer font-black"
                          >
                            <option value="currency">Monto Dinero ($ CLP)</option>
                            <option value="percent">Porcentaje (%)</option>
                            <option value="number">Factor Numérico</option>
                            <option value="text">Texto Informativo</option>
                          </select>
                        </div>

                        <div className="space-y-1">
                          <label className="text-[10.5px] font-bold text-slate-700 block">Valor Inicial:</label>
                          <input
                            type="text"
                            placeholder="Ej: 55000"
                            value={newCustomParamValue}
                            onChange={(e) => setNewCustomParamValue(e.target.value)}
                            className="w-full text-xs font-bold bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 focus:ring-1 focus:ring-indigo-500 hover:border-slate-450 transition-all font-mono"
                          />
                        </div>

                        <div className="flex items-end">
                          <button
                            type="button"
                            onClick={() => {
                              const parsedVal = newCustomParamType !== 'text' ? Number(newCustomParamValue) || 0 : newCustomParamValue;
                              handleAddCustomParam(newCustomParamName, parsedVal, newCustomParamType);
                            }}
                            disabled={!newCustomParamName.trim()}
                            className="w-full bg-indigo-650 hover:bg-indigo-700 disabled:opacity-40 disabled:cursor-not-allowed text-white font-black py-2 rounded-lg text-xs cursor-pointer shadow-3xs transition-all"
                          >
                            💾 Guardar Parámetro
                          </button>
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                    {Object.keys(activeMonthData.customParams || {}).map((paramName) => {
                      const paramInfo = (activeMonthData.customParams || {})[paramName];
                      if (!paramInfo) return null;

                      return (
                        <div key={paramName} className="p-3.5 rounded-xl border border-slate-200 bg-white shadow-3xs flex flex-col justify-between space-y-3.5 text-xs">
                          <div className="flex justify-between items-start gap-2">
                            <div>
                              <p className="text-[9px] font-black uppercase text-slate-400 font-mono tracking-wide leading-none">
                                {paramInfo.type === 'currency' ? 'Monto Dinero' : paramInfo.type === 'percent' ? 'Porcentaje' : 'Variable'}
                              </p>
                              <h6 className="font-extrabold text-xs text-slate-805 tracking-tight mt-1 leading-tight">
                                {paramInfo.label}
                              </h6>
                            </div>
                            <button
                              type="button"
                              onClick={() => handleRemoveCustomParam(paramName)}
                              className="text-slate-400 hover:text-rose-650 p-1.5 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer"
                              title="Eliminar este parámetro"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          <div className="flex items-center gap-1.5">
                            <div className="relative flex-1">
                              <input
                                type={paramInfo.type !== 'text' ? 'number' : 'text'}
                                value={paramInfo.value}
                                onChange={(e) => {
                                  const v = paramInfo.type !== 'text' ? Number(e.target.value) || 0 : e.target.value;
                                  handleUpdateCustomParamValue(paramName, v);
                                }}
                                className="w-full text-xs font-mono font-black border border-slate-300 rounded-lg px-2.5 py-1.5 focus:ring-1 focus:ring-indigo-500 font-mono"
                              />
                              <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[10px] font-mono font-bold text-slate-400 uppercase">
                                {paramInfo.type === 'currency' ? 'CLP' : paramInfo.type === 'percent' ? '%' : 'VAR'}
                              </span>
                            </div>
                          </div>
                        </div>
                      );
                    })}

                    {Object.keys(activeMonthData.customParams || {}).length === 0 && (
                      <div className="col-span-1 sm:col-span-2 md:col-span-3 text-center py-6 text-slate-400 font-medium bg-slate-50 border border-dashed border-slate-200 rounded-xl leading-relaxed text-[11px]">
                        💡 No se registran parámetros de libre configuración personalizados para el mes de {selectedEditingMonth}.
                      </div>
                    )}
                  </div>
                </div>

              </div>
            </div>
          );
        })()}
      </div>

      {/* 🛠️ CENTRAL MODULE PRICING CONFIGURATION SECTION */}
      <div className="bg-white border-2 border-slate-200 rounded-2xl p-6 shadow-sm space-y-6 font-sans text-left mt-6" id="saas-module-pricing-config">
        <div className="border-b pb-4 flex flex-col md:flex-row justify-between items-start md:items-center gap-3 border-slate-100">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-indigo-50 text-indigo-700 rounded-lg text-[10px] font-black uppercase tracking-wider mb-1.5 border border-indigo-150">
              💎 TARIFARIO OFICIAL DE MÓDULOS SaaS
            </div>
            <h4 className="font-extrabold text-slate-900 text-sm flex items-center gap-1.5 uppercase tracking-wider">
              <Coins className="w-5 h-5 text-indigo-650" />
              Precios y Costos de los 12 Módulos ZenClass
            </h4>
            <p className="text-[11px] text-slate-500 mt-1 font-sans leading-relaxed">
              Defina los costos base en UF (utilizados para crear nuevos planes y cotizaciones manuales) y los costos por estudiante en CLP (utilizados en las simulaciones públicas de la Landing Page). Los cambios se aplican dinámicamente.
            </p>
          </div>
          <button
            type="button"
            onClick={handleSaveModulePrices}
            className="bg-indigo-600 hover:bg-indigo-700 text-white font-black py-2.5 px-5 rounded-xl text-xs uppercase tracking-wider shadow-sm transition-all flex items-center gap-1.5 cursor-pointer self-start md:self-auto"
          >
            <Save className="w-4 h-4" />
            Guardar Tarifas de Módulos
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {SAAS_MODULES_LIST.map((mod) => {
            const ufPrice = localModulePricesUF[mod.id] !== undefined ? localModulePricesUF[mod.id] : 1.2;
            const clpPrice = localModulePricesCLP[mod.id] !== undefined ? localModulePricesCLP[mod.id] : 150;

            return (
              <div key={mod.id} className="bg-slate-50 border border-slate-200 rounded-xl p-4 flex flex-col justify-between hover:bg-slate-100/50 transition-all shadow-4xs">
                <div className="space-y-1 mb-3">
                  <span className="text-[9px] font-black bg-indigo-100 text-indigo-800 px-2 py-0.5 rounded-full uppercase tracking-wider">
                    {mod.id.toUpperCase().replace('_', ' ')}
                  </span>
                  <h5 className="font-extrabold text-xs text-slate-800 leading-tight mt-1.5">
                    {mod.name}
                  </h5>
                  <p className="text-[10px] text-slate-450 line-clamp-2 leading-tight">
                    {mod.description || 'Módulo integrado del ecosistema ZenClass.'}
                  </p>
                </div>

                <div className="space-y-3.5 border-t border-slate-200/60 pt-3">
                  {/* Cost base in UF */}
                  <div className="space-y-1">
                    <div className="flex justify-between items-baseline">
                      <label className="text-[10px] font-bold text-slate-600">Costo Base (UF / año):</label>
                      <span className="text-[9.5px] font-mono text-slate-400">Planes anuales</span>
                    </div>
                    <div className="relative">
                      <input
                        type="number"
                        step="0.1"
                        min="0"
                        value={ufPrice}
                        onChange={(e) => {
                          const val = Number(e.target.value);
                          setLocalModulePricesUF(prev => ({
                            ...prev,
                            [mod.id]: val
                          }));
                        }}
                        className="w-full text-xs font-black font-mono bg-white border border-slate-300 rounded-lg pl-3 pr-8 py-1.5 focus:ring-1 focus:ring-indigo-500 font-mono"
                      />
                      <span className="absolute right-3 top-1/2 -translate-y-1/2 font-mono text-[9px] font-bold text-slate-400">UF</span>
                    </div>
                  </div>

                  {/* Cost per student in CLP */}
                  <div className="space-y-1">
                    <div className="flex justify-between items-baseline">
                      <label className="text-[10px] font-bold text-slate-600">Por Alumno (CLP / mes):</label>
                      <span className="text-[9.5px] font-mono text-slate-400">Simulador público</span>
                    </div>
                    <div className="relative">
                      <input
                        type="number"
                        step="50"
                        min="0"
                        value={clpPrice}
                        onChange={(e) => {
                          const val = Number(e.target.value);
                          setLocalModulePricesCLP(prev => ({
                            ...prev,
                            [mod.id]: val
                          }));
                        }}
                        className="w-full text-xs font-black font-mono bg-white border border-slate-300 rounded-lg pl-3 pr-9 py-1.5 focus:ring-1 focus:ring-indigo-500 font-mono"
                      />
                      <span className="absolute right-3 top-1/2 -translate-y-1/2 font-mono text-[9px] font-bold text-slate-400">CLP</span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

    </div>
  );
}

interface ConsolaSaasProps {
  schools: SaasSchool[];
  quotes: SaaSQuote[];
  payments: SaaSSubscriptionPayment[];
  campaigns: PriceCampaign[];
  workers: Worker[];
  setWorkers: React.Dispatch<React.SetStateAction<Worker[]>>;
  onApproveSchool: (id: string) => void;
  onAddSchoolManual: (school: Omit<SaasSchool, 'id' | 'createdAt'>) => void;
  onDeleteSchool: (id: string) => void;
  onUpdateQuoteStatus: (id: string, status: 'Enviada' | 'Aceptada' | 'Rechazada') => void;
  onAddPaymentRecord: (payment: Omit<SaaSSubscriptionPayment, 'id'>) => void;
  activeSchoolId: string;
  onSwitchActiveSchool: (id: string) => void;
  onToggleSuspension: (id: string) => void;
  onSaveCampaign: (campaign: PriceCampaign) => void;
  onDeleteCampaign?: (id: string) => void;
  onUpdateSchoolCampaignAndModules: (schoolId: string, campaignId: string, contractedModules: string[], manualMonthlyFee?: number) => void;
  onUpdateSchoolProfile: (school: SaasSchool) => void;
  schoolNews: any[];
  setSchoolNews: React.Dispatch<React.SetStateAction<any[]>>;
  initialSubTab?: 'colegios' | 'cotizaciones' | 'finanzas' | 'campanas' | 'facturas-saas' | 'mensajeria-soporte' | 'gmail-integracion' | 'contratos' | 'configuracion-dashboard' | 'trabajadores' | 'parametros' | 'configuracion-perfiles';
  simulatorConfig?: SimulatorConfig;
  onUpdateSimulatorConfig?: (config: SimulatorConfig) => void;
  rolePermissions: { [key in UserRole]: string[] };
  setRolePermissions: React.Dispatch<React.SetStateAction<{ [key in UserRole]: string[] }>>;
  periodParams?: Record<string, PeriodParameters>;
  setPeriodParams?: React.Dispatch<React.SetStateAction<Record<string, PeriodParameters>>>;
  onHardResetSystem?: () => void;
  onEnterBlankDemoSchool?: () => void;
}

export default function ConsolaSaas({
  schools,
  quotes,
  payments,
  campaigns,
  workers,
  setWorkers,
  onApproveSchool,
  onAddSchoolManual,
  onDeleteSchool,
  onUpdateQuoteStatus,
  onAddPaymentRecord,
  activeSchoolId,
  onSwitchActiveSchool,
  onToggleSuspension,
  onSaveCampaign,
  onDeleteCampaign,
  onUpdateSchoolCampaignAndModules,
  onUpdateSchoolProfile,
  schoolNews,
  setSchoolNews,
  initialSubTab,
  simulatorConfig,
  onUpdateSimulatorConfig,
  rolePermissions,
  setRolePermissions,
  periodParams,
  setPeriodParams,
  onHardResetSystem,
  onEnterBlankDemoSchool
}: ConsolaSaasProps) {
  // Main backoffice views
  const [activeSubTab, setActiveSubTab] = useState<typeof initialSubTab>(initialSubTab || 'colegios');
  const [sidebarQuery, setSidebarQuery] = useState('');
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  // Gmail Sending Account states
  const [senderConfig, setSenderConfig] = useState<{ email: string; expiresAt: number } | null>(null);
  const [isLinkingGoogle, setIsLinkingGoogle] = useState(false);
  const [oauthClientId, setOauthClientId] = useState<string>('');
  const [isSavingOauth, setIsSavingOauth] = useState(false);

  // Load persistent Gmail sender configuration on mount
  useEffect(() => {
    const loadSenderConfig = async () => {
      try {
        const savedDoc = await getDocument<any>('system_state', 'gmail_sender_config');
        if (savedDoc && savedDoc.accessToken && savedDoc.expiresAt > Date.now()) {
          setSenderConfig({ email: savedDoc.email, expiresAt: savedDoc.expiresAt });
          setCachedAccessToken(savedDoc.accessToken);
        } else {
          const local = localStorage.getItem('zenclass_gmail_sender_config');
          if (local) {
            const parsed = JSON.parse(local);
            if (parsed.accessToken && parsed.expiresAt > Date.now()) {
              setSenderConfig({ email: parsed.email, expiresAt: parsed.expiresAt });
              setCachedAccessToken(parsed.accessToken);
            }
          }
        }

        // Load custom OAuth Client ID from Firestore
        const oauthDoc = await getDocument<any>('system_state', 'oauth_config');
        if (oauthDoc && oauthDoc.clientId) {
          setOauthClientId(oauthDoc.clientId);
        } else {
          // Check local storage or fallback
          const localId = localStorage.getItem('zenclass_custom_oauth_client_id');
          if (localId) {
            setOauthClientId(localId);
          }
        }
      } catch (err) {
        console.error("Error loading Gmail sender configuration in SaaS:", err);
      }
    };
    loadSenderConfig();
  }, []);

  // Listen for OAuth messages from popup or redirect
  useEffect(() => {
    const handleOAuthMessage = async (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return;
      if (event.data && event.data.type === 'oauth-token') {
        const token = event.data.token;
        setIsLinkingGoogle(true);
        try {
          // Fetch the email address of the authorized Google account
          const res = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
            headers: { Authorization: `Bearer ${token}` }
          });
          if (res.ok) {
            const profile = await res.json();
            const email = profile.email;
            const configObj = {
              email,
              accessToken: token,
              expiresAt: Date.now() + 3500 * 1000 // 1 hour validity
            };
            
            // Save globally in Firestore so all sessions can send emails through it
            await saveDocument('system_state', 'gmail_sender_config', configObj);
            // Save locally as fallback
            localStorage.setItem('zenclass_gmail_sender_config', JSON.stringify(configObj));
            
            // Update local state and in-memory API token
            setSenderConfig({ email, expiresAt: configObj.expiresAt });
            setCachedAccessToken(token);
            
            alert(`✓ Cuenta de envío vinculada con éxito en ZenClass SaaS: ${email}\nTodos los colegios clientes de la plataforma enviarán correos oficiales a través de este canal.`);
          } else {
            alert('⚠️ Error al obtener el perfil de la cuenta de Google vinculada.');
          }
        } catch (err) {
          console.error("Error linking Gmail sender account:", err);
          alert('⚠️ Ocurrió un error al intentar vincular la cuenta de Google.');
        } finally {
          setIsLinkingGoogle(false);
        }
      }
    };

    window.addEventListener('message', handleOAuthMessage);
    return () => window.removeEventListener('message', handleOAuthMessage);
  }, []);

  const handleLinkGmailSender = () => {
    // Priority: state-managed client ID, then config, then empty
    const clientId = (oauthClientId || '').trim() || (firebaseConfig as any).oAuthClientId;
    
    if (!clientId || clientId === 'undefined') {
      alert('⚠️ Para configurar el correo de notificaciones, primero debes crear e ingresar tu "ID de cliente de OAuth" de Google en el formulario de abajo.');
      return;
    }
    
    const scopes = encodeURIComponent('https://www.googleapis.com/auth/gmail.send https://www.googleapis.com/auth/userinfo.email');
    const redirectUri = encodeURIComponent(window.location.origin);
    const url = `https://accounts.google.com/o/oauth2/v2/auth?client_id=${clientId}&redirect_uri=${redirectUri}&response_type=token&scope=${scopes}&prompt=select_account`;
    
    // Open standard centered popup window for Google OAuth
    const width = 600;
    const height = 650;
    const left = window.screen.width / 2 - width / 2;
    const top = window.screen.height / 2 - height / 2;
    window.open(url, 'google-oauth-popup', `width=${width},height=${height},top=${top},left=${left},resizable,scrollbars`);
  };

  const handleSaveOauthClientId = async (newId: string) => {
    try {
      setIsSavingOauth(true);
      const cleanId = newId.trim();
      await saveDocument('system_state', 'oauth_config', { clientId: cleanId });
      localStorage.setItem('zenclass_custom_oauth_client_id', cleanId);
      setOauthClientId(cleanId);
      alert('✓ El ID de cliente de Google OAuth se ha guardado exitosamente en la base de datos de ZenClass. Ahora puedes presionar el botón "Vincular Cuenta de Gmail Central".');
    } catch (err) {
      console.error("Error saving custom OAuth Client ID:", err);
      alert('⚠️ Hubo un error al intentar guardar el ID de cliente en Firestore.');
    } finally {
      setIsSavingOauth(false);
    }
  };

  const handleUnlinkGmailSender = async () => {
    if (confirm('¿Está seguro de que desea desvincular la cuenta de envío central del SaaS? Los colegios volverán a usar el modo de simulación por defecto.')) {
      try {
        await saveDocument('system_state', 'gmail_sender_config', { email: null, accessToken: null, expiresAt: 0 });
        localStorage.removeItem('zenclass_gmail_sender_config');
        setSenderConfig(null);
        setCachedAccessToken(null);
        alert('Cuenta de envío central desvinculada exitosamente.');
      } catch (err) {
        console.error("Error unlinking:", err);
      }
    }
  };

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast(null);
    }, 4500);
  };

  useEffect(() => {
    setActiveSubTab(initialSubTab || 'colegios');
  }, [initialSubTab]);
  
  // Contracts list state configured from Central Support
  const [contractsList, setContractsList] = useState<any[]>(() => {
    const saved = localStorage.getItem('@saas-central-contracts');
    if (saved) {
      try { return JSON.parse(saved); } catch(e) {}
    }
    return [];
  });

  // State to manage contract editing
  const [editingContractId, setEditingContractId] = useState<string | null>(null);
  const [editContractTitle, setEditContractTitle] = useState('');
  const [editContractVersion, setEditContractVersion] = useState('');
  const [editContractContent, setEditContractContent] = useState('');

  // Modals / Forms
  const [showAddForm, setShowAddForm] = useState(false);
  const [activeQuotePdf, setActiveQuotePdf] = useState<SaaSQuote | null>(null);

  // New School Fields
  const [newSchoolName, setNewSchoolName] = useState('');
  const [newSchoolCorp, setNewSchoolCorp] = useState('');
  const [newSchoolRut, setNewSchoolRut] = useState('');
  const [newSchoolWebsite, setNewSchoolWebsite] = useState('');
  const [newSostenedorName, setNewSostenedorName] = useState('');
  const [newFundingType, setNewFundingType] = useState<string>('Particular subvencionado gratuito');
  const [newSchoolType, setNewSchoolType] = useState<'Gratuito' | 'Pagado'>('Pagado');
  const [newSchoolPlan, setNewSchoolPlan] = useState<string>('Plan Estándar');
  const [newSchoolStudents, setNewSchoolStudents] = useState<number | ''>(0);
  const [newSchoolEmail, setNewSchoolEmail] = useState('');
  const [newSchoolRbd, setNewSchoolRbd] = useState('');
  const [sostenedorUsername, setSostenedorUsername] = useState('');
  const [sostenedorPassword, setSostenedorPassword] = useState('');
  const [newSchoolFee, setNewSchoolFee] = useState<number | ''>(0);
  const [newSchoolCampaignId, setNewSchoolCampaignId] = useState('CAM-2026-REGULAR');
  const [newSchoolContractedModules, setNewSchoolContractedModules] = useState<string[]>([
    'mensajeria', 'matricula', 'librodigital', 'entrada_salida', 'justificativos', 'pie', 'convivencia', 'comunidad_directiva', 'superintendencia', 'certificados', 'access', 'finanzas'
  ]);
  const [associateExistingSostenedor, setAssociateExistingSostenedor] = useState(false);
  const [selectedExistingSostenedorEmail, setSelectedExistingSostenedorEmail] = useState('');
  const [expandedClientEmails, setExpandedClientEmails] = useState<string[]>(['corporacioneducpaulofreire@gmail.com']);

  // Auto-calculate the manual registration fee in real time
  useEffect(() => {
    if (showAddForm) {
      const camp = campaigns.find(c => c.id === newSchoolCampaignId);
      if (camp) {
        const totalUF = (newSchoolContractedModules || []).reduce((sum, modId) => sum + (camp.modulePrices[modId] || 0), 0);
        setNewSchoolFee(Math.round(totalUF * UF_VALUE_CLP));
      }
    }
  }, [showAddForm, newSchoolCampaignId, newSchoolContractedModules, campaigns]);

  // Campaign State Fields
  const [showAddCampaignForm, setShowAddCampaignForm] = useState(false);
  const [newCampId, setNewCampId] = useState('');
  const [newCampName, setNewCampName] = useState('');
  const [newCampDesc, setNewCampDesc] = useState('');
  const [newCampPeriod, setNewCampPeriod] = useState('Mensual');
  const [newCampStart, setNewCampStart] = useState('2026-06-01');
  const [newCampEnd, setNewCampEnd] = useState('2026-12-31');
  const [newCampPrices, setNewCampPrices] = useState<{ [key: string]: number }>({
    mensajeria: 1.0,
    matricula: 1.2,
    librodigital: 2.4,
    entrada_salida: 1.2,
    justificativos: 1.2,
    pie: 2.0,
    convivencia: 1.5,
    comunidad_directiva: 1.3,
    superintendencia: 2.0,
    certificados: 1.5,
    access: 1.5,
    finanzas: 3.0
  });
  const [newPlanPriceUF, setNewPlanPriceUF] = useState<number>(5.8);
  const [newPlanSelectedModules, setNewPlanSelectedModules] = useState<string[]>(['mensajeria', 'matricula', 'librodigital', 'justificativos']);

  // Dynamic customization states for Plans
  const [editingCampId, setEditingCampId] = useState<string | null>(null);
  const [newCampAdvantages, setNewCampAdvantages] = useState('');
  const [newCampBenefits, setNewCampBenefits] = useState('');
  const [newCampModulePrices, setNewCampModulePrices] = useState<Record<string, number>>(() => {
    const base: Record<string, number> = {
      mensajeria: 1.0,
      matricula: 1.2,
      librodigital: 2.4,
      entrada_salida: 1.2,
      justificativos: 1.2,
      pie: 2.0,
      convivencia: 1.5,
      comunidad_directiva: 1.3,
      superintendencia: 2.0,
      certificados: 1.5,
      access: 1.5,
      finanzas: 3.0
    };
    if (simulatorConfig?.modulePricesUF) {
      Object.keys(simulatorConfig.modulePricesUF).forEach(k => {
        base[k] = simulatorConfig.modulePricesUF[k];
      });
    }
    return base;
  });
  const [newCampModuleBasePrices, setNewCampModuleBasePrices] = useState<Record<string, number>>(() => {
    const base: Record<string, number> = {
      mensajeria: 1.0,
      matricula: 1.2,
      librodigital: 2.4,
      entrada_salida: 1.2,
      justificativos: 1.2,
      pie: 2.0,
      convivencia: 1.5,
      comunidad_directiva: 1.3,
      superintendencia: 2.0,
      certificados: 1.5,
      access: 1.5,
      finanzas: 3.0
    };
    if (simulatorConfig?.modulePricesUF) {
      Object.keys(simulatorConfig.modulePricesUF).forEach(k => {
        base[k] = simulatorConfig.modulePricesUF[k];
      });
    }
    return base;
  });
  const [newCampModuleDiscounts, setNewCampModuleDiscounts] = useState<Record<string, number>>({
    mensajeria: 0,
    matricula: 0,
    librodigital: 0,
    entrada_salida: 0,
    justificativos: 0,
    pie: 0,
    convivencia: 0,
    comunidad_directiva: 0,
    superintendencia: 0,
    certificados: 0,
    access: 0,
    finanzas: 0
  });
  const [newCampIsRecommended, setNewCampIsRecommended] = useState<boolean>(false);
  const [autoCalcTotalFromModules, setAutoCalcTotalFromModules] = useState(true);
  const [newCampPlanDiscount, setNewCampPlanDiscount] = useState<number>(0);

  // 🎫 Support Tickets States
  const [supportTickets, setSupportTickets] = useState<any[]>(() => {
    const saved = localStorage.getItem('school_saas_support_tickets');
    if (saved) return JSON.parse(saved);
    return [];
  });

  React.useEffect(() => {
    localStorage.setItem('school_saas_support_tickets', JSON.stringify(supportTickets));
  }, [supportTickets]);

  const [activeSupportTicketId, setActiveSupportTicketId] = useState<string>('');
  const [supportReplyText, setSupportReplyText] = useState<string>('');
  const [selectedEscalationWorkerId, setSelectedEscalationWorkerId] = useState<string>('');

  // 🟢 Online Support Workers State & Sync
  const [onlineSupportWorkerIds, setOnlineSupportWorkerIds] = useState<string[]>(() => {
    const saved = localStorage.getItem('saas_online_workers');
    return saved ? JSON.parse(saved) : ['WRK-SAAS-SIM'];
  });

  React.useEffect(() => {
    const handleOnlineChanged = (e: Event) => {
      const customEvent = e as CustomEvent;
      if (customEvent.detail && Array.isArray(customEvent.detail)) {
        setOnlineSupportWorkerIds(customEvent.detail);
      }
    };
    window.addEventListener('app-saas-online-workers-changed', handleOnlineChanged);
    return () => {
      window.removeEventListener('app-saas-online-workers-changed', handleOnlineChanged);
    };
  }, []);

  const handleToggleOnlineWorkerLocal = (workerId: string) => {
    const updated = onlineSupportWorkerIds.includes(workerId)
      ? onlineSupportWorkerIds.filter(id => id !== workerId)
      : [...onlineSupportWorkerIds, workerId];
    setOnlineSupportWorkerIds(updated);
    localStorage.setItem('saas_online_workers', JSON.stringify(updated));
    window.dispatchEvent(new CustomEvent('app-saas-online-workers-changed', { detail: updated }));
  };

  // 📅 States for Advanced Follow-up UI
  const [showAdvancedFormForTicketId, setShowAdvancedFormForTicketId] = useState<string | null>(null);
  const [followupType, setFollowupType] = useState<'Meet' | 'Email'>('Meet');
  const [followupTopic, setFollowupTopic] = useState('');
  const [followupDate, setFollowupDate] = useState('2026-06-25');
  const [followupTime, setFollowupTime] = useState('15:00');
  const [followupMeetLink, setFollowupMeetLink] = useState('https://meet.google.com/zcs-pqow-mxt');
  const [followupDetails, setFollowupDetails] = useState('');

  // 📝 SaaS Invoices States
  const [saasInvoices, setSaasInvoices] = useState<any[]>(() => {
    const saved = localStorage.getItem('school_saas_invoices');
    if (saved) return JSON.parse(saved);
    return [];
  });

  React.useEffect(() => {
    localStorage.setItem('school_saas_invoices', JSON.stringify(saasInvoices));
  }, [saasInvoices]);

  const [showInvoiceForm, setShowInvoiceForm] = useState(false);
  const [invSchoolId, setInvSchoolId] = useState('');
  const [invPeriod, setInvPeriod] = useState('Junio 2026');
  const [invBase, setInvBase] = useState(450000);
  const [invStatus, setInvStatus] = useState<'Pagada' | 'Enviada' | 'Borrador'>('Enviada');

  // School Contract Modification Modal State
  const [editingContractSchool, setEditingContractSchool] = useState<SaasSchool | null>(null);
  const [editSchoolCampaignId, setEditSchoolCampaignId] = useState('');
  const [editSchoolModules, setEditSchoolModules] = useState<string[]>([]);

  // 📝 Complete Client Fiche State
  const [editingSchool, setEditingSchool] = useState<SaasSchool | null>(null);
  const [editSchoolName, setEditSchoolName] = useState('');
  const [editSchoolRbd, setEditSchoolRbd] = useState('');
  const [editSchoolRut, setEditSchoolRut] = useState('');
  const [editSchoolWebsite, setEditSchoolWebsite] = useState('');
  const [editSchoolAddress, setEditSchoolAddress] = useState('');
  const [editBillingAddress, setEditBillingAddress] = useState('');
  const [editSchoolCorp, setEditSchoolCorp] = useState('');
  const [editSchoolType, setEditSchoolType] = useState<'Gratuito' | 'Pagado'>('Pagado');
  const [editSchoolPlan, setEditSchoolPlan] = useState<string>('Plata');
  const [editSchoolStudents, setEditSchoolStudents] = useState<number>(0);
  const [editSchoolFee, setEditSchoolFee] = useState<number>(0);
  const [editSchoolEmail, setEditSchoolEmail] = useState('');
  const [editSostenedorUser, setEditSostenedorUser] = useState('');
  const [editSostenedorPass, setEditSostenedorPass] = useState('');
  const [editSostenedorName, setEditSostenedorName] = useState('');
  const [editFundingType, setEditFundingType] = useState<string>('Particular subvencionado gratuito');

  // Corporate and Legal Contacts
  const [editGiro, setEditGiro] = useState('');
  const [editCorreoSostenedor, setEditCorreoSostenedor] = useState('');
  const [editEncargadoPagosName, setEditEncargadoPagosName] = useState('');
  const [editEncargadoPagosRut, setEditEncargadoPagosRut] = useState('');
  const [editEncargadoPagosPhone, setEditEncargadoPagosPhone] = useState('');
  const [editEncargadoPagosEmail, setEditEncargadoPagosEmail] = useState('');
  const [editEncargadoPlataformaName, setEditEncargadoPlataformaName] = useState('');
  const [editEncargadoPlataformaRut, setEditEncargadoPlataformaRut] = useState('');
  const [editEncargadoPlataformaPhone, setEditEncargadoPlataformaPhone] = useState('');
  const [editEncargadoPlataformaEmail, setEditEncargadoPlataformaEmail] = useState('');

  // SaaS Billing entries
  const [editBillingPeriod, setEditBillingPeriod] = useState('Junio 2026');
  const [editDaysToDue, setEditDaysToDue] = useState<number>(15);
  const [editPlanDiscount, setEditPlanDiscount] = useState<number>(0);
  const [editDiscountType, setEditDiscountType] = useState<'monto' | 'porcentaje'>('monto');

  // Extra detailed subscription/financing states
  const [editBillingCycle, setEditBillingCycle] = useState<'Mensual' | 'Bimestral' | 'Semestral' | 'Anual'>('Mensual');
  const [editSuspensionReason, setEditSuspensionReason] = useState('');
  const [editCoSubventionPie, setEditCoSubventionPie] = useState(false);
  const [editCoSubventionSep, setEditCoSubventionSep] = useState(false);
  const [editCoSubventionGratuidad, setEditCoSubventionGratuidad] = useState(false);
  const [editCoSubventionGeneral, setEditCoSubventionGeneral] = useState(false);
  const [editSpecialFinancingDetails, setEditSpecialFinancingDetails] = useState('');

  // Dunning (cobranza) states
  const [dunningSchool, setDunningSchool] = useState<SaasSchool | null>(null);
  const [dunningTemplate, setDunningTemplate] = useState<'warning_1' | 'warning_2' | 'warning_critical'>('warning_1');
  const [dunningMessageText, setDunningMessageText] = useState('');

  // Suspension setup
  const [suspendingSchool, setSuspendingSchool] = useState<SaasSchool | null>(null);
  const [customSuspensionReason, setCustomSuspensionReason] = useState('');

  // Simulated Invoice Preview State
  const [previewInvoiceSchool, setPreviewInvoiceSchool] = useState<SaasSchool | null>(null);

  // New layout states for modern Bento view vs regular list layout
  const [colegioViewMode, setColegioViewMode] = useState<'bento' | 'table'>('bento');
  const [activeSchoolCardTab, setActiveSchoolCardTab] = useState<{ [schoolId: string]: 'platform' | 'modules' | 'invoices' | 'contracts' | 'sostenedor' }>({});

  // Broadcaster messaging template forms
  const [promoCampaignModule, setPromoCampaignModule] = useState('librodigital');
  const [promoCampaignTitle, setPromoCampaignTitle] = useState('📚 ACCESO ANTICIPADO: ¡Integra tu Libro Digital Co-Subvencionado!');
  const [promoCampaignBody, setPromoCampaignBody] = useState('Estimado Sostenedor, te invitamos a activar la licencia oficial del Libro de Clases Oficial aprobado por la Superintendencia. Contrata hoy mismo el módulo y ahorra un 20% en tu mensualidad.');
  const [promoTargetSchoolId, setPromoTargetSchoolId] = useState('todos');

  // Novelty news composer
  const [newsTitle, setNewsTitle] = useState('');
  const [editingWorker, setEditingWorker] = useState<Worker | null>(null);
  const [selectedWorkerFicha, setSelectedWorkerFicha] = useState<Worker | null>(null);
  const [newWorkerName, setNewWorkerName] = useState('');
  const [newWorkerEmail, setNewWorkerEmail] = useState('');
  const [newWorkerPassword, setNewWorkerPassword] = useState('');
  const [newWorkerRole, setNewWorkerRole] = useState<UserRole>('Soporte');
  const [showSaasAdvancedForm, setShowSaasAdvancedForm] = useState(false);
  const [newSaasWorkerFiles, setNewSaasWorkerFiles] = useState<{ id: string; name: string; fileType: string; uploadedAt: string; fileDataUrl?: string }[]>([]);
  const [newWorkerSalary, setNewWorkerSalary] = useState<number>(0);
  const [newWorkerContractType, setNewWorkerContractType] = useState<Worker['contractType']>('Indefinido');
  const [newWorkerType, setNewWorkerType] = useState<Worker['workerType']>('Asistente');
  const [newWorkerDepartment, setNewWorkerDepartment] = useState<Worker['department']>('Administración');
  const [newsContent, setNewsContent] = useState('');
  const [newWorkerPermissions, setNewWorkerPermissions] = useState<string[]>([]);

  const togglePermission = (p: string) => {
    setNewWorkerPermissions(prev => {
      const current = prev || [];
      return current.includes(p) ? current.filter(i => i !== p) : [...current, p];
    });
  };

  useEffect(() => {
    if (editingWorker) {
        setNewWorkerName(editingWorker.name);
        setNewWorkerEmail(editingWorker.email);
        setNewWorkerRole(editingWorker.role as UserRole);
        setNewWorkerSalary(editingWorker.salary || 0);
        setNewWorkerContractType(editingWorker.contractType || 'Indefinido');
        setNewWorkerType(editingWorker.workerType || 'Asistente');
        setNewWorkerDepartment(editingWorker.department || 'Administración');
        setNewWorkerPermissions(editingWorker.customPermissions || []);
        setNewWorkerPassword(''); // Don't prefill password
        setNewSaasWorkerFiles(editingWorker.laborFiles || []);
    } else {
        setNewWorkerName('');
        setNewWorkerEmail('');
        setNewWorkerRole('Soporte');
        setNewWorkerSalary(0);
        setNewWorkerPermissions([]);
        setNewWorkerPassword('');
        setNewSaasWorkerFiles([]);
    }
  }, [editingWorker]);

  const handleNewSaasWorkerFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const selectEl = document.getElementById('new-saas-doc-type') as HTMLSelectElement | null;
    const docType = selectEl ? selectEl.value : 'otro';

    const reader = new FileReader();
    reader.onload = (event) => {
      const fileDataUrl = event.target?.result as string;
      const newFileObj = {
        id: `FL-S-${Math.floor(1000 + Math.random() * 9000).toString()}`,
        name: file.name,
        fileType: docType,
        uploadedAt: new Date().toISOString().split('T')[0],
        fileDataUrl: fileDataUrl
      };
      setNewSaasWorkerFiles(prev => [...prev, newFileObj]);
      e.target.value = '';
    };
    reader.readAsDataURL(file);
  };

  const AVAILABLE_PERMS = ['Crear Clientes', 'Facturación/Cobranza', 'Contratos', 'Demos', 'Cotizaciones', 'Soporte', 'Mensajería Chat'];
  const [newsCategory, setNewsCategory] = useState('SaaS');

  const handleOpenEditFicha = (school: SaasSchool) => {
    setEditingSchool(school);
    setEditSchoolName(school.name || '');
    setEditSchoolRbd(school.rbd || '');
    setEditSchoolRut(school.rut || '');
    setEditSchoolWebsite(school.website || '');
    setEditSchoolAddress(school.address || ''); // Assuming editSchoolAddress exists
    setEditBillingAddress(school.billingAddress || '');
    setEditSchoolCorp(school.corporation || '');
    setEditSchoolType(school.type || 'Pagado');
    setEditSchoolPlan(school.subscriptionPlan || 'Plata');
    setEditSchoolStudents(school.studentsCount || 0);
    setEditSchoolFee(school.monthlyFee || 0);
    setEditSchoolEmail(school.contactEmail || '');
    setEditSostenedorUser(school.sostenedorUsername || '');
    setEditSostenedorPass(school.sostenedorPassword || '');
    setEditSostenedorName(school.sostenedorName || '');
    setEditFundingType(school.fundingType || 'Particular subvencionado gratuito');

    setEditGiro(school.giro || 'Servicios de Enseñanza Regular General para Enseñanza Básica y Media');
    setEditCorreoSostenedor(school.correoSostenedor || school.contactEmail || '');
    setEditEncargadoPagosName(school.encargadoPagosName || '');
    setEditEncargadoPagosRut(school.encargadoPagosRut || '');
    setEditEncargadoPagosPhone(school.encargadoPagosPhone || '');
    setEditEncargadoPagosEmail(school.encargadoPagosEmail || '');
    setEditEncargadoPlataformaName(school.encargadoPlataformaName || '');
    setEditEncargadoPlataformaRut(school.encargadoPlataformaRut || '');
    setEditEncargadoPlataformaPhone(school.encargadoPlataformaPhone || '');
    setEditEncargadoPlataformaEmail(school.encargadoPlataformaEmail || '');

    setEditBillingPeriod(school.billingPeriod || 'Junio 2026');
    setEditDaysToDue(school.daysToDue ?? 15);
    setEditPlanDiscount(school.planDiscount || 0);
    setEditDiscountType(school.discountType || 'monto');
    setEditBillingCycle(school.billingCycle || 'Mensual');
    setEditSuspensionReason(school.suspensionReason || '');
    setEditCoSubventionPie(school.coSubventionPie || false);
    setEditCoSubventionSep(school.coSubventionSep || false);
    setEditCoSubventionGratuidad(school.coSubventionGratuidad || false);
    setEditCoSubventionGeneral(school.coSubventionGeneral || false);
    setEditSpecialFinancingDetails(school.specialFinancingDetails || '');
  };

  const handleSaveFicha = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingSchool) return;

    try {
      // Simulate input validations for error demonstration if desired
      if (!editSchoolName.trim()) {
        throw new Error('El nombre de la institución no puede estar vacío.');
      }
      if (!editSchoolRbd.trim()) {
        throw new Error('El RBD del colegio (identificador ministerial) es obligatorio.');
      }

      const updated: SaasSchool = {
        ...editingSchool,
        name: editSchoolName,
        rbd: editSchoolRbd,
        rut: editSchoolRut,
        website: editSchoolWebsite,
        address: editSchoolAddress,
        billingAddress: editBillingAddress,
        corporation: editSchoolCorp,
        sostenedorName: editSostenedorName,
        fundingType: editFundingType,
        type: editSchoolType,
        subscriptionPlan: editSchoolPlan,
        studentsCount: Number(editSchoolStudents),
        monthlyFee: Number(editSchoolFee),
        contactEmail: editSchoolEmail,
        sostenedorUsername: editSostenedorUser,
        sostenedorPassword: editSostenedorPass,

        giro: editGiro,
        correoSostenedor: editCorreoSostenedor,
        encargadoPagosName: editEncargadoPagosName,
        encargadoPagosRut: editEncargadoPagosRut,
        encargadoPagosPhone: editEncargadoPagosPhone,
        encargadoPagosEmail: editEncargadoPagosEmail,
        encargadoPlataformaName: editEncargadoPlataformaName,
        encargadoPlataformaRut: editEncargadoPlataformaRut,
        encargadoPlataformaPhone: editEncargadoPlataformaPhone,
        encargadoPlataformaEmail: editEncargadoPlataformaEmail,

        billingPeriod: editBillingPeriod,
        daysToDue: Number(editDaysToDue),
        planDiscount: Number(editPlanDiscount),
        discountType: editDiscountType,
        billingCycle: editBillingCycle,
        suspensionReason: editSuspensionReason,
        coSubventionPie: editCoSubventionPie,
        coSubventionSep: editCoSubventionSep,
        coSubventionGratuidad: editCoSubventionGratuidad,
        coSubventionGeneral: editCoSubventionGeneral,
        specialFinancingDetails: editSpecialFinancingDetails
      };

      onUpdateSchoolProfile(updated);
      setEditingSchool(null);
      showToast('¡Ficha de cliente guardada exitosamente! Se actualizaron todos los parámetros de suscripción y subvención fiscal del establecimiento. Sincronización OK.', 'success');
    } catch (err: any) {
      showToast('Ocurrió un error al guardar los cambios: ' + err.message, 'error');
    }
  };

  const handleAcreditarPagoColegio = (school: SaasSchool) => {
    const customBillingPeriod = school.billingPeriod || 'Junio 2026';
    const discount = school.planDiscount || 0;
    const isPercent = school.discountType === 'porcentaje';
    const discountAmount = isPercent ? Math.round(school.monthlyFee * (discount / 100)) : discount;
    const finalAmount = Math.max(0, school.monthlyFee - discountAmount);

    if (!confirm(`¿Desea certificar/acreditar el pago para ${school.name} correspondiente a la mensualidad de ${customBillingPeriod}?\n\nMonto Neto: $${finalAmount.toLocaleString('es-CL')} CLP (Descuento aplicado: $${discountAmount.toLocaleString('es-CL')} CLP)`)) {
      return;
    }

    // Add standard payment transaction log
    onAddPaymentRecord({
      schoolId: school.id,
      schoolName: school.name,
      amount: finalAmount,
      dueDate: new Date().toISOString().split('T')[0],
      status: 'Pagado',
      paymentDate: new Date().toISOString().split('T')[0],
      paymentMethod: 'Transferencia'
    });

    // Also issue an approved invoice in saasInvoices automatically
    const nextInvoiceId = `FAC-${Math.floor(6200 + Math.random() * 3000)}`;
    const base = finalAmount;
    const iva = Math.round(base * 0.19);
    const total = base + iva;

    const newInvoice = {
      id: nextInvoiceId,
      schoolName: school.name,
      studentsCount: school.studentsCount || 240,
      period: customBillingPeriod,
      baseAmountClp: base,
      ivaAmountClp: iva,
      totalAmountClp: total,
      status: 'Pagada' as const,
      createdAt: new Date().toISOString().split('T')[0]
    };

    setSaasInvoices(prev => [newInvoice, ...prev]);

    // Restore days to due to a positive 30 days remaining for next cycle
    onUpdateSchoolProfile({
      ...school,
      daysToDue: 30
    });

    alert(`🟢 PAGO ACREDITADO EN EL SISTEMA\n\n✓ Escuela: ${school.name}\n✓ Período: ${customBillingPeriod}\n✓ Se generó factura conciliada ${nextInvoiceId}.\n✓ Plazo de vencimiento restablecido a 30 días (sin mora).`);
  };

  // 🎛️ Pricing Simulator States inside SaaS Admin Console
  const [simModulesPrices, setSimModulesPrices] = useState<Record<string, number>>({
    mensajeria: 1.0,
    matricula: 1.2,
    librodigital: 2.4,
    entrada_salida: 1.2,
    justificativos: 1.2,
    pie: 2.0,
    convivencia: 1.5,
    comunidad_directiva: 1.3,
    superintendencia: 2.0,
    certificados: 1.5,
    access: 1.5,
    finanzas: 3.0
  });
  const [simPricePerStudent, setSimPricePerStudent] = useState<number>(400); // CLP per student
  const [simStudentCount, setSimStudentCount] = useState<number>(450);
  const [simSelectedModules, setSimSelectedModules] = useState<string[]>([
    'mensajeria', 'matricula', 'librodigital', 'justificativos'
  ]);
  const [simUfValue, setSimUfValue] = useState<number>(UF_VALUE_CLP);

  // Sync pricing tier structure based on student headcount intervals requested by user
  React.useEffect(() => {
    let automaticPrice = 600; // Over 800 students
    if (simStudentCount < 100) automaticPrice = 250;
    else if (simStudentCount < 250) automaticPrice = 300;
    else if (simStudentCount < 350) automaticPrice = 350;
    else if (simStudentCount < 500) automaticPrice = 400;
    else if (simStudentCount < 650) automaticPrice = 450;
    else if (simStudentCount < 800) automaticPrice = 500;
    setSimPricePerStudent(automaticPrice);
  }, [simStudentCount]);


  // New Payment Fields
  const [showAddPaymentForm, setShowAddPaymentForm] = useState(false);
  const [paySchoolId, setPaySchoolId] = useState('');
  const [payAmount, setPayAmount] = useState(320000);
  const [payMethod, setPayMethod] = useState<'WebPay' | 'Transferencia' | 'Tarjeta'>('Transferencia');
  const [payDueDate, setPayDueDate] = useState('2026-06-10');

  // Search filter lists
  const [schoolSearch, setSchoolSearch] = useState('');
  const [quoteSearch, setQuoteSearch] = useState('');

  // Totals calculations
  const totalSubscribers = schools.length;
  const activeSubscribersCount = schools.filter(s => s.subscriptionStatus === 'Activo').length;
  const totalSaaSMonthlyInflow = schools
    .filter(s => s.subscriptionStatus === 'Activo')
    .reduce((sum, curr) => sum + curr.monthlyFee, 0);

  const handleCreateSchool = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSchoolName || (associateExistingSostenedor ? !selectedExistingSostenedorEmail : !newSchoolEmail) || !newSchoolRbd) {
      alert('Por favor complete todos los campos obligatorios, incluyendo el RBD.');
      return;
    }

    const emailToCheck = associateExistingSostenedor ? selectedExistingSostenedorEmail : newSchoolEmail;
    const normalizedEmail = emailToCheck.trim().toLowerCase();
    const isGoogle = normalizedEmail.endsWith('@gmail.com') || 
                     normalizedEmail.endsWith('@googlemail.com') || 
                     normalizedEmail.endsWith('@zenclassapp.com') ||
                     normalizedEmail.includes('paulo-freire') ||
                     normalizedEmail.includes('paulofreire');

    if (!isGoogle) {
      alert('⚠️ Error de Validación: El correo de contacto/sostenedor debe ser una cuenta de Google activa (@gmail.com o Workspace corporativo en Google). Esto es obligatorio para habilitar el ingreso exclusivo mediante Google SSO.');
      return;
    }

    const selectedCamp = campaigns.find(c => c.id === newSchoolCampaignId);
    const planName = selectedCamp ? selectedCamp.name : 'Plan Estándar';

    onAddSchoolManual({
      name: newSchoolName,
      corporation: newSchoolCorp || 'Independiente',
      rut: newSchoolRut,
      website: newSchoolWebsite,
      sostenedorName: newSostenedorName,
      fundingType: newFundingType,
      type: newSchoolType,
      subscriptionPlan: planName,
      studentsCount: 0,
      subscriptionStatus: 'Pendiente', // Must be activated / approved
      monthlyFee: Number(newSchoolFee) || 0,
      contactEmail: emailToCheck,
      campaignId: newSchoolCampaignId,
      contractedModules: newSchoolContractedModules,
      rbd: newSchoolRbd,
      sostenedorUsername: sostenedorUsername || emailToCheck,
      sostenedorPassword: '' // Eliminated temporary password. Uses Google SSO exclusively
    });

    setNewSchoolName('');
    setNewSchoolCorp('');
    setNewSchoolRut('');
    setNewSchoolWebsite('');
    setNewSostenedorName('');
    setNewFundingType('Particular subvencionado gratuito');
    setNewSchoolEmail('');
    setNewSchoolRbd('');
    setSostenedorUsername('');
    setSostenedorPassword('');
    setAssociateExistingSostenedor(false);
    setSelectedExistingSostenedorEmail('');
    setShowAddForm(false);
    alert('🏫 Escuela registrada con éxito en estado PENDIENTE con su RBD correspondiente. Para asignarle el panel ERP, actívela en el listado.');
  };

  const handleCreatePayment = (e: React.FormEvent) => {
    e.preventDefault();
    const sc = schools.find(s => s.id === paySchoolId);
    if (!sc) return;

    onAddPaymentRecord({
      schoolId: sc.id,
      schoolName: sc.name,
      amount: payAmount,
      dueDate: payDueDate,
      status: 'Pagado',
      paymentDate: new Date().toISOString().split('T')[0],
      paymentMethod: payMethod
    });

    setShowAddPaymentForm(false);
    alert('💳 Transacción registrada y conciliada para ' + sc.name);
  };

  const autofillSubscriptionFee = (plan: string) => {
    // Deprecated: modular calculation replaces this
  };

  const filteredSchools = schools.filter(s => 
    s.name.toLowerCase().includes(schoolSearch.toLowerCase()) || 
    s.corporation.toLowerCase().includes(schoolSearch.toLowerCase()) ||
    s.contactEmail.toLowerCase().includes(schoolSearch.toLowerCase()) ||
    (s.rbd && s.rbd.toLowerCase().includes(schoolSearch.toLowerCase()))
  );

  const filteredQuotes = quotes.filter(q => 
    q.schoolName.toLowerCase().includes(quoteSearch.toLowerCase()) || 
    q.contactName.toLowerCase().includes(quoteSearch.toLowerCase())
  );

  return (
    <div className="space-y-6 animate-fade-in" id="saas-central-admin-module">
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 pointer-events-none animate-bounce-short">
          <div className={`p-4 rounded-xl shadow-lg border flex items-start gap-2.5 max-w-sm ${
            toast.type === 'success' 
              ? 'bg-emerald-50 text-emerald-800 border-emerald-200' 
              : 'bg-rose-50 text-rose-800 border-rose-250'
          }`}>
            <span className="text-sm shrink-0">{toast.type === 'success' ? '✅' : '❌'}</span>
            <div className="space-y-1">
              <span className="font-extrabold text-xs block uppercase tracking-wider">
                {toast.type === 'success' ? 'Guardado Exitoso' : 'Error en Sincronización'}
              </span>
              <p className="text-[11px] leading-relaxed font-sans">{toast.message}</p>
            </div>
          </div>
        </div>
      )}
      
      {/* SaaS Central Full Width Content Panel workspace */}
      <div className="space-y-6" id="saas-active-view-panel">

          {/* Tab Panel contents */}
          {activeSubTab === 'configuracion-dashboard' && <SaaSConfigDashboardView />}
          {activeSubTab === 'parametros' && (
            <SaaSGeneralParametersView 
              periodParams={periodParams} 
              setPeriodParams={setPeriodParams} 
              simulatorConfig={simulatorConfig}
              onUpdateSimulatorConfig={onUpdateSimulatorConfig}
            />
          )}
          {activeSubTab === 'configuracion-perfiles' && (
            <SaaSProfilePermissionsView 
              rolePermissions={rolePermissions} 
              setRolePermissions={setRolePermissions} 
            />
          )}
          {activeSubTab === 'trabajadores' && (
            <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm space-y-6">
                <h3 className="font-bold text-lg text-slate-800">Gestión de Trabajadores ZenClass</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-4">
                     <h4 className="font-semibold text-slate-700">Trabajadores actuales</h4>
                     {workers.map(w => (
                       <div key={w.id} className="p-4 bg-slate-50 rounded-xl border flex justify-between items-center">
                          <div>
                            <p className="font-bold text-sm">{w.name}</p>
                            <p className="text-xs text-slate-500">{w.role} | {w.email}</p>
                          </div>
                          <button onClick={() => setSelectedWorkerFicha(w)} className="text-slate-500 hover:text-indigo-700 p-2">
                             <FileText className="w-4 h-4" />
                          </button>
                          <button 
                             onClick={() => {
                               if (['pablo.gutierrez@zenclassapp.com', 'corporacioneducpaulofreire@gmail.com'].includes(w.email.toLowerCase().trim())) {
                                 alert('No puedes eliminar al administrador principal.');
                                 return;
                               }
                               setWorkers(prev => prev.filter(p => p.id !== w.id));
                             }} 
                             className="text-rose-500 hover:text-rose-700 p-2"
                          >
                             <Trash2 className="w-4 h-4" />
                          </button>
                          <button onClick={() => {
                             setEditingWorker(w);
                          }} className="text-indigo-500 hover:text-indigo-700 p-2">
                             <Edit className="w-4 h-4" />
                          </button>
                       </div>
                     ))}
                  </div>
                  
                  {selectedWorkerFicha && (
                      <WorkerFicha 
                        worker={selectedWorkerFicha} 
                        onClose={() => setSelectedWorkerFicha(null)}
                        onUpdate={(updatedWorker) => {
                            setWorkers(prev => prev.map(w => w.id === updatedWorker.id ? updatedWorker : w));
                            setSelectedWorkerFicha(updatedWorker);
                        }}
                      />
                  )}
                  
                  <div className="p-6 bg-slate-50 rounded-2xl border border-indigo-100 text-xs text-left shadow-2xs space-y-4">
                    <div className="flex justify-between items-center border-b pb-2">
                      <div>
                        <h4 className="font-extrabold text-indigo-950 uppercase tracking-widest text-[11px]">{editingWorker ? '📝 Editar Colaborador ZenClass' : '👷 Central: Registro de Trabajador'}</h4>
                        <p className="text-[9.5px] font-medium text-slate-400">Personal administrativo, soporte y ventas corporativo.</p>
                      </div>
                      {editingWorker && (
                        <button 
                          type="button" 
                          onClick={() => setEditingWorker(null)} 
                          className="text-xs text-rose-600 hover:text-rose-800 font-bold underline transition-colors cursor-pointer"
                        >
                          Cancelar
                        </button>
                      )}
                    </div>

                    <div className="space-y-3 font-sans">
                      {/* Basic Section: Always Visible */}
                      <div className="space-y-2.5">
                        <div>
                          <label className="block text-[10.5px] font-extrabold text-slate-700 uppercase tracking-wider mb-1">Nombre Completo del Trabajador *</label>
                          <input 
                            type="text" 
                            placeholder="Ej: Sebastián Olivares Díaz" 
                            value={newWorkerName} 
                            className="w-full bg-white border border-slate-300 rounded-lg p-2 text-xs font-bold text-slate-905 shadow-3xs hover:border-indigo-300 focus:ring-1 focus:ring-indigo-400 focus:outline-none" 
                            onChange={e => setNewWorkerName(e.target.value)} 
                          />
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          <div>
                            <label className="block text-[10.5px] font-extrabold text-slate-700 uppercase tracking-wider mb-1">Correo Cuenta Google *</label>
                            <input 
                              type="email" 
                              placeholder="usuario@gmail.com o gsuite" 
                              value={newWorkerEmail} 
                              className="w-full bg-white border border-slate-300 rounded-lg p-2 text-xs font-bold text-slate-905 shadow-3xs hover:border-indigo-300 focus:ring-1 focus:ring-indigo-400 focus:outline-none" 
                              onChange={e => setNewWorkerEmail(e.target.value)} 
                            />
                            <span className="text-[9px] text-[#4f46e5]/90 font-black mt-0.5 block leading-none">🔐 Accede vía Google SSO (sin clave inicial)</span>
                          </div>

                          <div>
                            <label className="block text-[10.5px] font-extrabold text-slate-700 uppercase tracking-wider mb-1">Función / Rol Asignado *</label>
                            <select 
                              className="w-full bg-white border border-slate-300 rounded-lg p-2 text-xs font-bold text-slate-850 shadow-3xs hover:border-indigo-300 focus:outline-none animate-none"
                              value={newWorkerRole} 
                              onChange={e => {
                                const roleVal = e.target.value as UserRole;
                                setNewWorkerRole(roleVal);
                                if (['Ventas', 'Soporte', 'Cobranza', 'Desarrollador', 'Analista', 'CEO', 'Contratos', 'SaaSAdmin'].includes(roleVal)) {
                                  setNewWorkerDepartment('Administración');
                                  setNewWorkerType('Asistente');
                                }
                              }}
                            >
                              <option value="Ventas">📈 DEPARTAMENTO VENTAS</option>
                              <option value="Soporte">🛠️ SOPORTE TÉCNICO SAAS</option>
                              <option value="Cobranza">💰 COBRANZA & CONTROL PAGOS</option>
                              <option value="Desarrollador">💻 DESARROLLADOR DE PLATAFORMA</option>
                              <option value="Analista">📊 ANALISTA DE DATOS / BI</option>
                              <option value="CEO">👑 CHIEF EXECUTIVE OFFICER (CEO)</option>
                              <option value="Contratos">📜 CONTRATOS & RECURSOS HUMANOS</option>
                              <option value="SaaSAdmin">💎 ADMINISTRADOR SAAS CENTRAL</option>
                              <option value="Personalizado">OTRO CARGO CONTROL SAAS</option>
                            </select>
                          </div>
                        </div>
                      </div>

                      {/* Advanced Form Toggle Button */}
                      <div className="pt-2">
                        <button
                          type="button"
                          onClick={() => setShowSaasAdvancedForm(!showSaasAdvancedForm)}
                          className="w-full bg-gradient-to-r from-violet-50 to-indigo-50 hover:from-violet-100 hover:to-indigo-100 border border-violet-250 hover:border-indigo-350 rounded-xl font-extrabold text-[#4f46e5] text-[10.5px] uppercase tracking-wider py-2.5 px-3 flex items-center justify-center gap-2 transition-all shadow-3xs cursor-pointer"
                        >
                          <span>{showSaasAdvancedForm ? '❌ Ocultar Antecedentes Adicionales y Hojas de Dossier' : '🔧 Completar Más Antecedentes y Adjuntar Documentos / Dossier (Opcional)'}</span>
                        </button>
                      </div>

                      {/* Collapsible Advanced Section */}
                      {showSaasAdvancedForm && (
                        <div className="space-y-3.5 pt-3 border-t border-slate-200/60 animate-fade-in">
                          <div className="p-3 bg-white rounded-xl border border-slate-200/80 grid grid-cols-2 gap-3.5">
                            <div>
                              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Remuneración Mensual (CLP)</label>
                              <input 
                                type="number" 
                                placeholder="Sueldo líquido" 
                                value={newWorkerSalary || ''} 
                                className="w-full bg-slate-50 border border-slate-300 rounded p-1.5 font-bold text-slate-800" 
                                onChange={e => setNewWorkerSalary(Number(e.target.value))} 
                              />
                            </div>

                            <div>
                              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Modalidad de Contratación</label>
                              <select 
                                className="w-full bg-slate-50 border border-slate-300 rounded p-1.5 font-bold text-slate-800" 
                                value={newWorkerContractType} 
                                onChange={e => setNewWorkerContractType(e.target.value as any)}
                              >
                                <option value="Indefinido">Indefinido</option>
                                <option value="Plazo Fijo">Plazo Fijo</option>
                                <option value="Honorarios">Honorarios</option>
                              </select>
                            </div>

                            <div>
                              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Categoría Funcionaria</label>
                              <select 
                                className="w-full bg-slate-50 border border-slate-300 rounded p-1.5 font-bold text-slate-800" 
                                value={newWorkerType} 
                                onChange={e => setNewWorkerType(e.target.value as any)}
                              >
                                <option value="Asistente">Asistente de Plataforma</option>
                                <option value="Docente">Docente / Capacitador</option>
                              </select>
                            </div>

                            <div>
                              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Departamento Interno</label>
                              <select 
                                className="w-full bg-slate-50 border border-slate-300 rounded p-1.5 font-bold text-slate-800" 
                                value={newWorkerDepartment} 
                                onChange={e => setNewWorkerDepartment(e.target.value as any)}
                              >
                                <option value="Administración">Administración</option>
                                <option value="Dirección">Dirección General</option>
                                <option value="Pedagogía">Pedagogía y Mentoring</option>
                                <option value="Apoyo Psicosocial">Soporte Emocional/Psicosocial</option>
                              </select>
                            </div>
                          </div>

                          {/* Permissions checkboxes */}
                          <div className="p-3 bg-white rounded-xl border border-slate-200/80 space-y-2">
                            <span className="block font-extrabold text-slate-700 text-[10px] uppercase tracking-wider">Permisos Administrativos Especiales:</span>
                            <div className="grid grid-cols-2 gap-2 text-[10.5px]">
                              {AVAILABLE_PERMS.map(p => (
                                <label key={p} className="flex items-center gap-1.5 text-slate-700 hover:text-[#4f46e5] font-semibold cursor-pointer select-none">
                                  <input 
                                    type="checkbox" 
                                    className="rounded text-[#4f46e5] focus:ring-[#4f46e5] w-3.5 h-3.5 animate-none"
                                    checked={(newWorkerPermissions || []).includes(p)} 
                                    onChange={() => togglePermission(p)} 
                                  />
                                  {p}
                                </label>
                              ))}
                            </div>
                          </div>

                          {/* Dossier Document Upload section */}
                          <div className="p-3.5 bg-gradient-to-br from-indigo-50/20 to-white rounded-xl border border-violet-200/60 space-y-2.5">
                            <div className="flex items-center gap-2 border-b pb-1">
                              <span className="text-xs">📂</span>
                              <div>
                                <span className="font-extrabold text-slate-800 text-[10px] uppercase tracking-wide block">Dossier: Documentación Digital de Ingreso</span>
                                <p className="text-[9px] text-slate-400 leading-none">Adjunte copias digitales de antecedentes para archivarlos en el expediente del trabajador.</p>
                               </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                              <div>
                                <label className="block text-[9px] font-bold text-slate-600 mb-1">Clasificación</label>
                                <select 
                                  id="new-saas-doc-type" 
                                  className="w-full bg-white border border-slate-300 rounded p-1 text-[11px] font-bold text-slate-800 uppercase h-[28px]"
                                >
                                  <option value="identidad">Cédula Identidad (RUT)</option>
                                  <option value="cert_titulo">Certificado de Título</option>
                                  <option value="contrato">Contrato Firmado</option>
                                  <option value="cert_antecedentes">Certificado de Antecedentes</option>
                                  <option value="otro">Otro Antecedente</option>
                                </select>
                              </div>

                              <div>
                                <label className="block text-[9px] font-bold text-slate-600 mb-1">Seleccionar Expediente</label>
                                <input
                                  type="file"
                                  accept=".pdf,.doc,.docx,.png,.jpg,.jpeg,.xlsx"
                                  onChange={handleNewSaasWorkerFileUpload}
                                  className="block w-full text-[10.5px] text-slate-500
                                    file:mr-2 file:py-1 file:px-2.5
                                    file:rounded-md file:border
                                    file:text-[10px] file:font-semibold
                                    file:bg-violet-50 file:text-violet-700 file:border-violet-200
                                    hover:file:bg-violet-100 transition-colors h-[28px]"
                                />
                              </div>
                            </div>

                            {newSaasWorkerFiles.length > 0 && (
                              <div className="pt-2 border-t border-slate-100 max-h-[120px] overflow-y-auto space-y-1.5 animate-none">
                                <span className="block font-bold text-[9px] text-slate-500 uppercase tracking-widest">Archivos Añadidos al Dossier ({newSaasWorkerFiles.length}):</span>
                                {newSaasWorkerFiles.map((fileObj) => (
                                  <div key={fileObj.id} className="flex justify-between items-center bg-violet-50/50 border border-violet-100 p-2 rounded-lg text-[10px] shadow-3xs animate-none">
                                    <div className="truncate pr-2">
                                      <span className="font-extrabold text-indigo-950 block truncate">📍 {fileObj.name}</span>
                                      <span className="text-[8.5px] text-[#4f46e5]/90 font-black uppercase font-mono">{fileObj.fileType.toUpperCase()}</span>
                                    </div>
                                    <button
                                      type="button"
                                      onClick={() => setNewSaasWorkerFiles(newSaasWorkerFiles.filter(f => f.id !== fileObj.id))}
                                      className="text-rose-600 hover:text-rose-800 p-1 font-bold rounded hover:bg-rose-50 text-[9px] cursor-pointer shrink-0 transition-all uppercase"
                                    >
                                      Remover
                                    </button>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                      )}

                      {/* Action Button */}
                      <button 
                        onClick={() => {
                          if (!newWorkerName.trim()) {
                            alert('Debe ingresar el nombre del trabajador.');
                            return;
                          }
                          if (!newWorkerEmail.trim()) {
                            alert('Debe ingresar el correo electrónico.');
                            return;
                          }

                          if (editingWorker) {
                            setWorkers(prev => prev.map(w => w.id === editingWorker.id ? {
                                ...w,
                                name: newWorkerName,
                                email: newWorkerEmail,
                                role: newWorkerRole,
                                salary: newWorkerSalary,
                                contractType: newWorkerContractType,
                                workerType: newWorkerType,
                                department: newWorkerDepartment,
                                customPermissions: newWorkerPermissions,
                                laborFiles: newSaasWorkerFiles
                            } : w));
                            setEditingWorker(null);
                            alert('Trabajador de aplicación actualizado exitosamente.');
                          } else {
                            const newId = 'WRK-' + Math.random().toString(36).substr(2, 9);
                            const newW: Worker = {
                                id: newId,
                                rut: '12.345.678-9',
                                name: newWorkerName,
                                email: newWorkerEmail,
                                password: 'google-auth-only', // Google Single Sign-On ONLY
                                phone: '',
                                role: newWorkerRole,
                                status: 'Activo',
                                salary: newWorkerSalary,
                                hireDate: new Date().toISOString().split('T')[0],
                                department: newWorkerDepartment,
                                workerType: newWorkerType,
                                contractType: newWorkerContractType,
                                customPermissions: newWorkerPermissions,
                                laborFiles: newSaasWorkerFiles
                             };
                             setWorkers(prev => [...prev, newW]);
                             alert(`Se registró exitosamente el trabajador corporativo. Inicio de sesión con cuenta Google habilitado para: ${newWorkerEmail}`);
                          }

                          // Reset form state
                          setNewWorkerName('');
                          setNewWorkerEmail('');
                          setNewWorkerRole('Soporte');
                          setNewWorkerSalary(0);
                          setNewWorkerPermissions([]);
                          setNewWorkerPassword('');
                          setNewSaasWorkerFiles([]);
                          setShowSaasAdvancedForm(false);
                        }}
                        className="bg-indigo-600 hover:bg-indigo-700 text-white w-full px-4 py-2.5 rounded-xl font-bold uppercase tracking-wider text-xs transition-colors shadow-sm mt-3"
                      >
                         {editingWorker ? '💾 Guardar Cambios en SaaS' : '👷 Guardar e Incorporar Nuevo Trabajador'}
                      </button>
                    </div>
                  </div>
                </div>
            </div>
          )}
          {activeSubTab === 'colegios' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6" id="saas-active-view-panel">
          <div className="lg:col-span-12 bg-white p-5 rounded-2xl border border-slate-100 space-y-4 shadow-sm">
            <div className="flex justify-between items-center border-b pb-3 flex-wrap gap-2">
              <div>
                <h3 className="font-extrabold text-slate-900 text-sm flex items-center gap-1.5">
                  <School className="w-5 h-5 text-indigo-600" />
                  Base de Clientes, Suscripciones y Corporaciones ZenClass SaaS
                </h3>
                <p className="text-slate-500 text-[11px]">Colegios con acceso instanciado. Autorice nuevas cuentas al activarlas.</p>
              </div>
              
              <div className="flex items-center gap-2">
                {/* View Mode Selectors */}
                <div className="bg-slate-105 p-1 rounded-xl flex items-center gap-0.5">
                  <button
                    type="button"
                    onClick={() => setColegioViewMode('bento')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                      colegioViewMode === 'bento' 
                        ? 'bg-white text-indigo-900 shadow-xs' 
                        : 'text-slate-550 hover:text-slate-800'
                    }`}
                  >
                    <Sliders className="w-3.5 h-3.5" /> Vista Bento Grid
                  </button>
                  <button
                    type="button"
                    onClick={() => setColegioViewMode('table')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                      colegioViewMode === 'table' 
                        ? 'bg-white text-indigo-900 shadow-xs' 
                        : 'text-slate-550 hover:text-slate-800'
                    }`}
                  >
                    <Sliders className="w-3.5 h-3.5 rotate-90" /> Listado Tabla
                  </button>
                </div>

                {onEnterBlankDemoSchool && (
                  <button
                    type="button"
                    onClick={onEnterBlankDemoSchool}
                    className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-3.5 py-1.5 rounded-xl flex items-center shadow-xs transition-colors cursor-pointer gap-1.5"
                    title="Ingresar al perfil de un colegio demo en blanco con todos los módulos habilitados"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-emerald-200 animate-pulse" />
                    <span>Ingresar Colegio Demo Blanco</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setShowAddForm(!showAddForm)}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold px-3 py-1.5 rounded-xl flex items-center shadow-xs transition-colors cursor-pointer"
                >
                  <Plus className="w-4 h-4 mr-1" /> Registrar Colegio Manualmente
                </button>
              </div>
            </div>

            {/* Collapsible manual school register */}
            {showAddForm && (
              <form onSubmit={handleCreateSchool} className="bg-slate-55 border rounded-xl p-4 text-xs space-y-4">
                <h4 className="font-bold text-slate-800">Agregar Prospecto de Colegio al Backoffice</h4>

                {/* Opción de asociar a Sostenedor Existente */}
                <div className="bg-indigo-50 border border-indigo-100 p-3 rounded-lg flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      id="associate-sostenedor"
                      checked={associateExistingSostenedor}
                      onChange={e => {
                        const isChecked = e.target.checked;
                        setAssociateExistingSostenedor(isChecked);
                        if (!isChecked) {
                          setSelectedExistingSostenedorEmail('');
                          setNewSchoolCorp('');
                          setNewSostenedorName('');
                          setNewSchoolEmail('');
                          setNewSchoolRut('');
                          setSostenedorUsername('');
                          setSostenedorPassword('');
                        }
                      }}
                      className="w-4 h-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500 cursor-pointer"
                    />
                    <label htmlFor="associate-sostenedor" className="font-bold text-indigo-900 cursor-pointer select-none">
                      ¿Asociar este nuevo colegio a un Sostenedor / Razón Social ya existente?
                    </label>
                  </div>

                  {associateExistingSostenedor && (
                    <div className="flex-1 sm:max-w-md">
                      <select
                        value={selectedExistingSostenedorEmail}
                        onChange={e => {
                          const email = e.target.value;
                          setSelectedExistingSostenedorEmail(email);
                          
                          // Find any school with this contact email to prefill values
                          const prevActiveSchool = schools.find(s => s.contactEmail.toLowerCase().trim() === email.toLowerCase().trim());
                          if (prevActiveSchool) {
                            setNewSchoolCorp(prevActiveSchool.corporation || '');
                            setNewSostenedorName(prevActiveSchool.sostenedorName || '');
                            setNewSchoolEmail(prevActiveSchool.contactEmail || '');
                            setNewSchoolRut(prevActiveSchool.rut || '');
                            setSostenedorUsername(prevActiveSchool.sostenedorUsername || prevActiveSchool.contactEmail || '');
                            setSostenedorPassword(prevActiveSchool.sostenedorPassword || '123456');
                            setNewSchoolPlan(prevActiveSchool.subscriptionPlan || 'Plata');
                          }
                        }}
                        className="w-full bg-white border border-indigo-200 rounded p-1.5 text-xs font-medium text-indigo-950 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      >
                        <option value="">-- Seleccione Sostenedor Registrado --</option>
                        {Array.from(new Set(schools.map(s => s.contactEmail.toLowerCase().trim()))).map(email => {
                          const matchedSch = schools.find(s => s.contactEmail.toLowerCase().trim() === email);
                          return (
                            <option key={email} value={email}>
                              {matchedSch?.sostenedorName || 'Sostenedor Sin Nombre'} ({matchedSch?.corporation || 'Sin Corp.'}) - {email}
                            </option>
                          );
                        })}
                      </select>
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                  <div>
                    <label className="block text-slate-500 font-bold mb-1">Nombre del Colegio *</label>
                    <input
                      type="text" required placeholder="Ej: Colegio Montessori de Rancagua"
                      value={newSchoolName} onChange={e => setNewSchoolName(e.target.value)}
                      className="w-full bg-white border rounded p-2"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-500 font-bold mb-1">Corporación o Fundación *</label>
                    <input
                      type="text" required placeholder="Ej: Corporación Educacional Montessori de Rancagua"
                      value={newSchoolCorp} onChange={e => setNewSchoolCorp(e.target.value)}
                      className="w-full bg-white border rounded p-2"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-500 font-bold mb-1">Nombre del Sostenedor *</label>
                    <input
                      type="text" required placeholder="Ej: Patricia Troncoso"
                      value={newSostenedorName} onChange={e => setNewSostenedorName(e.target.value)}
                      className="w-full bg-white border rounded p-2"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-500 font-bold mb-1">Tipo de Financiamiento del Establecimiento *</label>
                    <select
                      value={newFundingType} onChange={e => setNewFundingType(e.target.value)}
                      className="w-full bg-white border rounded p-2 font-bold"
                    >
                      <option value="Particular">Particular</option>
                      <option value="Particular subvencionado gratuito">Particular subvencionado gratuito</option>
                      <option value="Particular subvencionado copago">Particular subvencionado copago</option>
                      <option value="Publico">Publico / Municipal / SLEP</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                  <div>
                    <label className="block text-slate-500 font-bold mb-1">Email de Contacto (Google) *</label>
                    <input
                      type="email" required placeholder="Ej: director@gmail.com"
                      value={newSchoolEmail} 
                      onChange={e => {
                        setNewSchoolEmail(e.target.value);
                        if (!sostenedorUsername) {
                          setSostenedorUsername(e.target.value);
                        }
                      }}
                      className="w-full bg-white border rounded p-2 font-mono font-semibold"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-500 font-bold mb-1">RBD Nacional *</label>
                    <input
                      type="text" required placeholder="Ej: 10234-8"
                      value={newSchoolRbd} 
                      onChange={e => {
                        setNewSchoolRbd(e.target.value);
                      }}
                      className="w-full bg-white border rounded p-2 font-mono font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-500 font-bold mb-1">RUT de la Razón Social *</label>
                    <input
                      type="text" required placeholder="Ej: 76.123.456-K"
                      value={newSchoolRut} 
                      onChange={e => setNewSchoolRut(e.target.value)}
                      className="w-full bg-white border rounded p-2 font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-500 font-bold mb-1">Página Web del Colegio</label>
                    <input
                      type="text" placeholder="Ej: www.colegiomontessori.cl"
                      value={newSchoolWebsite} 
                      onChange={e => setNewSchoolWebsite(e.target.value)}
                      className="w-full bg-white border rounded p-2"
                    />
                  </div>
                </div>

                <div className="bg-emerald-50 border border-emerald-200 p-4 rounded-xl space-y-2 text-left">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[10px] font-black bg-emerald-600 text-white px-2 py-0.5 rounded uppercase tracking-wider">
                      🛡️ Autenticación de Acceso
                    </span>
                    <span className="text-xs font-extrabold text-emerald-800">Google Single Sign-On (SSO) Exclusivo</span>
                  </div>
                  <p className="text-[11px] text-emerald-700 leading-relaxed font-semibold">
                    Por seguridad y cumplimiento normativo, <strong>se han eliminado las contraseñas provisorias</strong>. 
                    El sostenedor iniciará sesión única y exclusivamente autenticándose con su <strong>cuenta oficial de Google</strong>.
                  </p>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs pt-1">
                    <div>
                      <label className="block text-slate-700 font-bold mb-1">Correo Oficial Google del Sostenedor *</label>
                      <input
                        type="email" 
                        required 
                        placeholder="sostenedor@gmail.com o Workspace"
                        value={sostenedorUsername} 
                        onChange={e => {
                          setSostenedorUsername(e.target.value);
                          if (!newSchoolEmail) {
                            setNewSchoolEmail(e.target.value);
                          }
                        }}
                        className="w-full bg-white border border-emerald-300 rounded-lg p-2 font-mono font-bold text-emerald-900 focus:outline-emerald-500 text-xs"
                      />
                    </div>
                    <div className="flex items-end pb-1">
                      <span className="text-[11px] text-emerald-650 font-semibold flex items-center gap-1">
                        ✅ Cuenta de Google requerida para acceso seguro SSO
                      </span>
                    </div>
                  </div>
                </div>

                {/* Campaign and Contracted Modules config */}
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 border-t pt-3">
                  <div>
                    <label className="block text-slate-500 font-bold mb-1">Campaña de Precios / Plan</label>
                    <select
                      value={newSchoolCampaignId}
                      onChange={e => {
                        const cId = e.target.value;
                        setNewSchoolCampaignId(cId);
                        const camp = campaigns.find(c => c.id === cId);
                        if (camp) {
                          const totalUF = newSchoolContractedModules.reduce((sum, modId) => sum + (camp.modulePrices[modId] || 0), 0);
                          setNewSchoolFee(Math.round(totalUF * UF_VALUE_CLP));
                        }
                      }}
                      className="w-full bg-slate-50 border rounded p-2 font-semibold"
                    >
                      {campaigns.map(c => (
                        <option key={c.id} value={c.id}>{c.name}</option>
                      ))}
                    </select>
                    <p className="text-[10px] text-slate-400 mt-1">Los valores unitarios por módulo en UF de esta campaña quedan fijados para el colegio.</p>
                  </div>

                  <div className="bg-indigo-50/50 p-3 rounded-xl border border-indigo-100 flex flex-col justify-between">
                    <div>
                      <span className="text-[10px] uppercase font-bold text-indigo-700 tracking-wider block">Resumen de Cobro de Licencia</span>
                      <p className="text-[9.5px] text-slate-500 mt-1">Suma modular del contrato, independiente de la matrícula del establecimiento:</p>
                    </div>
                    <div className="mt-2 space-y-1 bg-white p-2 rounded-lg border border-indigo-100 font-sans">
                      <div className="flex justify-between text-[11px] text-slate-600">
                        <span>Suma Módulos UF:</span>
                        <span className="font-bold font-mono text-slate-800">
                          {((Number(newSchoolFee) || 0) / UF_VALUE_CLP).toFixed(1)} UF/mes
                        </span>
                      </div>
                      <div className="flex justify-between items-center text-xs font-bold text-indigo-700 pt-1 border-t border-dashed border-slate-200">
                        <span>Total Mensual CLP:</span>
                        <span className="font-black text-sm font-mono text-indigo-600">
                          ${(Number(newSchoolFee) || 0).toLocaleString('es-CL')} CLP
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-slate-500 font-bold mb-1">
                      Módulos Habilitados en Contrato Modular
                    </label>
                    <div className="grid grid-cols-2 gap-2 bg-white p-2.5 border rounded-lg max-h-36 overflow-y-auto">
                      {SAAS_MODULES_LIST.map(mod => (
                        <label key={mod.id} className="flex items-center space-x-2 cursor-pointer hover:bg-slate-50 p-1 rounded-sm">
                          <input
                            type="checkbox"
                            checked={(newSchoolContractedModules || []).includes(mod.id)}
                            onChange={e => {
                              let updated;
                              if (e.target.checked) {
                                updated = [...newSchoolContractedModules, mod.id];
                              } else {
                                updated = newSchoolContractedModules.filter(id => id !== mod.id);
                              }
                              setNewSchoolContractedModules(updated);
                              
                              const camp = campaigns.find(c => c.id === newSchoolCampaignId);
                              if (camp) {
                                const totalUF = updated.reduce((sum, modId) => sum + (camp.modulePrices[modId] || 0), 0);
                                setNewSchoolFee(Math.round(totalUF * UF_VALUE_CLP));
                              }
                            }}
                            className="rounded text-indigo-600 focus:ring-indigo-500"
                          />
                          <div className="leading-none text-left">
                            <span className="text-[11px] font-bold text-slate-800 block">{mod.name}</span>
                            <span className="text-[9.5px] text-slate-400 font-mono">
                              ({campaigns.find(c => c.id === newSchoolCampaignId)?.modulePrices[mod.id] || 0} UF/mes)
                            </span>
                          </div>
                        </label>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex justify-end space-x-2 pt-2 border-t">
                  <button
                    type="button" onClick={() => setShowAddForm(false)}
                    className="px-4 py-2 bg-slate-200 rounded font-semibold text-slate-705"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-indigo-600 text-white rounded font-bold"
                  >
                    Guardar Cuenta Pendiente
                  </button>
                </div>
              </form>
            )}

            {/* School Search Filters */}
            <div className="relative hover:shadow-2xs transition-shadow rounded-xl">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="text"
                placeholder="Buscar colegios por nombre, corporaciones de sostenedores o emails..."
                value={schoolSearch} onChange={e => setSchoolSearch(e.target.value)}
                className="w-full pl-9 pr-4 py-2 bg-slate-50 border rounded-xl text-xs hover:bg-slate-50/50 focus:bg-white"
              />
            </div>

            {/* Clientes (Sostenedores) & Suscripciones Grouping Engine */}
            {(() => {
              // Group schools by contactEmail (designated client identifier)
              const clientGroups: {
                contactEmail: string;
                corporation: string;
                sostenedorName: string;
                rut: string;
                subscriptionPlan: string;
                schools: SaasSchool[];
              }[] = [];

              schools.forEach(school => {
                const emailKey = (school.contactEmail || '').toLowerCase().trim();
                let group = clientGroups.find(g => g.contactEmail.toLowerCase().trim() === emailKey);
                if (!group) {
                  group = {
                    contactEmail: school.contactEmail,
                    corporation: school.corporation || 'Corporación Educacional Paulo Freire',
                    sostenedorName: school.sostenedorName || 'Rosa Fatima Orellana Pino',
                    rut: school.rut || '65.127.666-7',
                    subscriptionPlan: school.subscriptionPlan || 'Oro',
                    schools: []
                  };
                  clientGroups.push(group);
                }
                group.schools.push(school);
              });

              // Filter based on schoolSearch
              const filteredGroups = clientGroups.filter(g => {
                const searchLower = schoolSearch.toLowerCase();
                const matchesGroup = g.corporation.toLowerCase().includes(searchLower) ||
                  g.contactEmail.toLowerCase().includes(searchLower) ||
                  g.sostenedorName.toLowerCase().includes(searchLower) ||
                  g.rut.toLowerCase().includes(searchLower);
                  
                const matchesSchools = g.schools.some(s => 
                  s.name.toLowerCase().includes(searchLower) ||
                  (s.rbd && s.rbd.toLowerCase().includes(searchLower))
                );
                
                return matchesGroup || matchesSchools;
              });

              if (colegioViewMode === 'bento') {
                return (
                  <div className="space-y-6" id="saas-clients-bento-grid">
                    {filteredGroups.map(group => {
                      const isExpanded = expandedClientEmails.map(e => e.toLowerCase().trim()).includes(group.contactEmail.toLowerCase().trim());
                      
                      const maxSchools = group.subscriptionPlan === 'Oro' ? 3 : group.subscriptionPlan === 'Institucional' ? 10 : 1;
                      const registeredCount = group.schools.length;
                      
                      // Calculate client total projected income
                      const clientTotalIncome = group.schools.reduce((sum, sch) => {
                        const discount = sch.planDiscount || 0;
                        const isPercent = sch.discountType === 'porcentaje';
                        const discountAmount = isPercent ? Math.round(sch.monthlyFee * (discount / 100)) : discount;
                        return sum + Math.max(0, sch.monthlyFee - discountAmount);
                      }, 0);

                      const toggleExpand = () => {
                        if (isExpanded) {
                          setExpandedClientEmails(expandedClientEmails.filter(e => e.toLowerCase().trim() !== group.contactEmail.toLowerCase().trim()));
                        } else {
                          setExpandedClientEmails([...expandedClientEmails, group.contactEmail]);
                        }
                      };

                      return (
                        <div key={group.contactEmail} className="bg-white rounded-2xl border border-slate-150 shadow-xs overflow-hidden transition-all hover:shadow-sm">
                          {/* Client Header bar */}
                          <div className="bg-slate-900 text-white p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800">
                            <div>
                              <div className="flex items-center gap-2">
                                <Building className="w-4 h-4 text-indigo-400 shrink-0" />
                                <span className="bg-indigo-600/50 text-indigo-150 text-[10px] font-extrabold uppercase px-2 py-0.5 rounded border border-indigo-500/20">
                                  CONTRATO CLIENTE CENTRAL
                                </span>
                              </div>
                              <h3 className="text-base font-black tracking-tight mt-1">
                                {group.corporation}
                              </h3>
                              <p className="text-slate-350 text-xs font-mono mt-0.5">
                                RUT: {group.rut} • Contacto Facturación: {group.contactEmail}
                              </p>
                              <div className="text-[11px] text-slate-300 mt-1 flex items-center gap-1.5">
                                <User className="w-3.5 h-3.5 text-slate-400" />
                                <span>Administrador de Cuenta / Director: <strong className="text-white font-extrabold">{group.sostenedorName}</strong></span>
                              </div>
                            </div>

                            <div className="flex flex-col md:items-end gap-1 font-sans">
                              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Plan Contratado</span>
                              <div className="text-xs font-extrabold text-white flex items-center gap-1 bg-white/5 py-1 px-2.5 rounded-lg border border-white/10">
                                ⭐ Plan {group.subscriptionPlan} ({registeredCount} / {maxSchools} Colegios Autorizados)
                              </div>
                              <div className="text-right text-[11px] text-slate-350 font-mono mt-1">
                                Mensualidad Total Acumulada: <strong className="text-emerald-400 font-extrabold">${clientTotalIncome.toLocaleString('es-CL')} CLP</strong>
                              </div>
                            </div>
                          </div>

                          {/* Client Control Deck */}
                          <div className="bg-slate-50/50 p-3.5 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={toggleExpand}
                                className={`px-4 py-2 rounded-xl text-xs font-bold font-sans flex items-center gap-1.5 transition-all cursor-pointer ${
                                  isExpanded 
                                    ? 'bg-indigo-600 text-white shadow-xs' 
                                    : 'bg-white text-indigo-950 border border-slate-200 hover:bg-slate-50'
                                }`}
                              >
                                {isExpanded ? '▲ Ocultar Suscripciones' : '▼ Administrar Colegios y Suscripciones'}
                                <span className="bg-indigo-50 text-indigo-900 text-[10px] font-black w-5 h-5 rounded-full flex items-center justify-center font-mono ml-0.5">
                                  {registeredCount}
                                </span>
                              </button>

                              {registeredCount < maxSchools ? (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setAssociateExistingSostenedor(true);
                                    setSelectedExistingSostenedorEmail(group.contactEmail);
                                    setNewSchoolCorp(group.corporation);
                                    setNewSostenedorName(group.sostenedorName);
                                    setNewSchoolEmail(group.contactEmail);
                                    setNewSchoolRut(group.rut || '');
                                    setSostenedorUsername(group.schools[0]?.sostenedorUsername || group.contactEmail);
                                    setSostenedorPassword(group.schools[0]?.sostenedorPassword || '123456');
                                    setNewSchoolPlan(group.subscriptionPlan);
                                    setShowAddForm(true);
                                    window.scrollTo({ top: 320, behavior: 'smooth' });
                                  }}
                                  className="bg-white hover:bg-emerald-50 text-emerald-800 border border-emerald-250 px-3 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1 transition-colors hover:shadow-xs cursor-pointer"
                                  title="Registrar otro colegio bajo la misma razón social de este cliente"
                                >
                                  <Plus className="w-3.5 h-3.5" /> Crear Colegio de Sostenedor
                                </button>
                              ) : (
                                <span className="text-[10px] bg-amber-50 border border-amber-200 text-amber-850 font-semibold px-3 py-2 rounded-xl" title="Límite del plan SaaS alcanzado. Actualice el plan de este cliente para admitir más establecimientos.">
                                  ⚠️ Límite del Plan ({maxSchools} de {maxSchools})
                                </span>
                              )}
                            </div>

                            <span className="text-[11px] text-slate-500 font-semibold">
                              {group.schools.filter(s => s.subscriptionStatus === 'Activo').length} Activos • {group.schools.filter(s => s.subscriptionStatus === 'Pendiente').length} Pendientes
                            </span>
                          </div>

                          {/* Schools section (expanded) */}
                          {isExpanded && (
                            <div className="p-4 bg-slate-55/40 border-t border-slate-100 space-y-4 animate-fade-in text-xs">
                              <div className="text-[10.5px] font-bold text-indigo-750 uppercase tracking-wider pl-1 leading-none">
                                Establecimientos de {group.corporation}:
                              </div>

                              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {group.schools.map((item) => {
                                  const schDiscount = item.planDiscount || 0;
                                  const schIsPercent = item.discountType === 'porcentaje';
                                  const schDiscountAmount = schIsPercent ? Math.round(item.monthlyFee * (schDiscount / 100)) : schDiscount;
                                  const schNetFee = Math.max(0, item.monthlyFee - schDiscountAmount);

                                  const schDays = item.daysToDue ?? 15;
                                  const schIsOverdue = schDays < 0;

                                  const schStatusColors = {
                                    Activo: 'bg-emerald-50 border-emerald-250 text-emerald-850',
                                    Pendiente: 'bg-amber-50 border-amber-250 text-amber-850',
                                    Suspendido: 'bg-rose-50 border-rose-250 text-rose-850'
                                  };

                                  return (
                                    <div 
                                      key={item.id}
                                      className={`bg-white rounded-xl border p-4 shadow-3xs flex flex-col justify-between space-y-3 relative transition-all border-l-4 ${
                                        item.id === activeSchoolId 
                                          ? 'border-indigo-500 border-l-indigo-600 shadow-2xs ring-2 ring-indigo-500/5' 
                                          : 'border-slate-203 border-l-slate-400'
                                      }`}
                                    >
                                      <div className="flex justify-between items-start gap-2">
                                        <div>
                                          <h4 className="font-extrabold text-slate-905 text-xs sm:text-xs flex items-center gap-1.5">
                                            🏫 {item.name}
                                            {item.id === activeSchoolId && (
                                              <span className="bg-indigo-105 text-indigo-705 border border-indigo-200 text-[8.5px] font-bold px-1.5 py-0.2 rounded">
                                                Contexto Activo
                                              </span>
                                            )}
                                          </h4>
                                          <div className="flex flex-wrap gap-1 mt-1">
                                            <span className="text-[9px] font-mono font-bold bg-slate-100 border border-slate-200 text-slate-700 px-1 py-0.5 rounded">
                                              RBD: {item.rbd}
                                            </span>
                                            {item.address && (
                                              <span className="text-[9px] font-sans font-medium text-slate-505 bg-slate-100 border border-slate-200 px-1 py-0.5 rounded truncate max-w-xs">
                                                📍 {item.address}
                                              </span>
                                            )}
                                          </div>
                                        </div>

                                        <span className={`px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-wider border shrink-0 ${schStatusColors[item.subscriptionStatus] || 'bg-slate-50'}`}>
                                          {item.subscriptionStatus}
                                        </span>
                                      </div>

                                      {/* Subscription Details inside Client Expanded item */}
                                      <div className="grid grid-cols-2 gap-2 text-[10px] bg-slate-55 p-2.5 rounded-lg border border-slate-150">
                                        <div>
                                          <span className="text-slate-450 font-bold block text-[8px] uppercase">Plan & Costo Mensual:</span>
                                          <span className="font-bold text-slate-800 font-sans block mt-0.5">Plan {item.subscriptionPlan}</span>
                                          <span className="font-mono font-extrabold text-indigo-950 block mt-0.5">${schNetFee.toLocaleString('es-CL')} CLP</span>
                                        </div>
                                        
                                        <div>
                                          <span className="text-slate-450 font-bold block text-[8px] uppercase">Vencimiento del Ciclo:</span>
                                          <span className="font-bold text-slate-705 font-sans block mt-0.5">📅 {item.billingPeriod || 'Junio 2026'}</span>
                                          
                                          {schIsOverdue ? (
                                            <span className="text-rose-600 font-bold text-[9px] block mt-0.5 animate-pulse">⚠️ ALERTA MORA</span>
                                          ) : (
                                            <span className="text-emerald-700 font-medium text-[9px] block mt-0.5">✓ {schDays} días remanentes</span>
                                          )}
                                        </div>
                                      </div>

                                      {/* Contracted modules for this school subscription */}
                                      <div className="space-y-1">
                                        <div className="flex justify-between items-center text-[8px] leading-tight text-slate-400 font-bold uppercase font-sans">
                                          <span>Módulos de Sistema ({item.contractedModules?.length || 0})</span>
                                          <span className="text-indigo-605">Tarifa fija: {campaigns.find(c => c.id === item.campaignId)?.name || 'Campaña Base'}</span>
                                        </div>
                                        <div className="flex flex-wrap gap-1 max-h-12 overflow-y-auto">
                                          {item.contractedModules?.map(m => (
                                            <span key={m} className="bg-indigo-50 hover:bg-indigo-105 text-indigo-950 font-semibold px-1.5 py-0.5 rounded text-[8px] border border-indigo-100">
                                              {SAAS_MODULES_LIST.find(mod => mod.id === m)?.name.split(' (')[0] || m}
                                            </span>
                                          ))}
                                        </div>
                                      </div>

                                      {/* Action deck inside Client schools container */}
                                      <div className="pt-2.5 border-t border-dashed border-slate-200 flex flex-wrap gap-1.5 justify-between items-center font-sans">
                                        <div className="flex gap-1 font-sans">
                                          <button
                                            type="button"
                                            onClick={() => handleOpenEditFicha(item)}
                                            className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-1 px-2.5 rounded-lg text-[9px] flex items-center gap-0.5 shadow-2xs cursor-pointer"
                                            title="Editar ficha completa de cliente"
                                          >
                                            <Edit className="w-3 h-3" /> Ficha Clt
                                          </button>
                                          
                                          {(item.subscriptionStatus === 'Activo' || item.subscriptionStatus === 'Suspendido') && (
                                            <button
                                              type="button"
                                              onClick={() => {
                                                setEditingContractSchool(item);
                                                setEditSchoolCampaignId(item.campaignId || 'CAM-2026-REGULAR');
                                                setEditSchoolModules(item.contractedModules || []);
                                              }}
                                              className="bg-indigo-50 hover:bg-indigo-650 hover:text-white text-indigo-755 border border-indigo-150 font-bold py-1 px-2 rounded-lg text-[9px] flex items-center gap-0.5 transition-all cursor-pointer"
                                              title="Modificar módulos contratados"
                                            >
                                              <Settings className="w-3 h-3" /> Módulos
                                            </button>
                                          )}
                                        </div>

                                        <div className="flex gap-1 items-center font-sans">
                                          {item.subscriptionStatus === 'Pendiente' ? (
                                            <button
                                              type="button"
                                              onClick={() => {
                                                onApproveSchool(item.id);
                                                alert(`Suscripción activada oficialmente para: ${item.name}. Ahora puede acceder al ERP con todos sus privilegios.`);
                                              }}
                                              className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-1 px-2.5 rounded-lg text-[9px] shadow-xs cursor-pointer"
                                            >
                                              ✓ Autorizar
                                            </button>
                                          ) : (
                                            <>
                                              <button
                                                type="button"
                                                onClick={() => handleAcreditarPagoColegio(item)}
                                                className="bg-emerald-50 hover:bg-emerald-600 hover:text-white text-emerald-700 border border-emerald-150 font-bold py-1 px-2 rounded-lg text-[9px] cursor-pointer"
                                                title="Acreditar pago de mensualidad"
                                              >
                                                💳 Acreditar
                                              </button>

                                              <button
                                                type="button"
                                                onClick={() => setPreviewInvoiceSchool(item)}
                                                className="bg-amber-50 hover:bg-amber-500 hover:text-white text-amber-850 border border-amber-150 font-bold py-1 px-2 rounded-lg text-[9px] cursor-pointer"
                                                title="Previsualizar y enviar factura"
                                              >
                                                ✉ Env. Fac
                                              </button>

                                              <button
                                                type="button"
                                                onClick={() => {
                                                  onToggleSuspension(item.id);
                                                  const isCurrentActive = item.subscriptionStatus === 'Activo';
                                                  alert(isCurrentActive 
                                                    ? `⚠️ Colegio [${item.name}] SUSPENDIDO por falta de pago. Sus módulos ERP quedarán bloqueados para funcionarios.` 
                                                    : `✓ Licencia REACTIVADA para: ${item.name}. Acceso restablecido con normalidad.`
                                                  );
                                                }}
                                                className={`p-1 rounded-lg text-[9px] font-bold border flex items-center justify-center shrink-0 w-6 h-6 cursor-pointer ${
                                                  item.subscriptionStatus === 'Activo'
                                                    ? 'bg-amber-50 hover:bg-rose-600 hover:text-white text-rose-705 border-rose-150'
                                                    : 'bg-emerald-100 hover:bg-emerald-600 hover:text-white text-emerald-800 border-emerald-150'
                                                }`}
                                                title={item.subscriptionStatus === 'Activo' ? "Suspender licencia" : "Reactivar licencia"}
                                              >
                                                {item.subscriptionStatus === 'Activo' ? <AlertTriangle className="w-3.5 h-3.5" /> : <CheckCircle className="w-3.5 h-3.5" />}
                                              </button>
                                            </>
                                          )}

                                          {item.id !== 'SCH-001' && (
                                            <button
                                              type="button"
                                              onClick={() => {
                                                if (confirm('¿Está seguro de eliminar esta institución?')) {
                                                  onDeleteSchool(item.id);
                                                }
                                              }}
                                              className="text-slate-350 hover:text-rose-600 p-1 shrink-0 ml-0.5 cursor-pointer"
                                              title="Eliminar de Backoffice"
                                            >
                                              <Trash2 className="w-3.5 h-3.5" />
                                            </button>
                                          )}
                                        </div>
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                );
              } else {
                // Table view of Client Groups with accordions
                return (
                  <div className="overflow-x-auto border border-slate-150 rounded-xl" id="saas-clients-table-view">
                    <table className="w-full text-left font-sans text-xs">
                      <thead>
                        <tr className="bg-slate-900 text-white border-b border-slate-800 font-bold text-[10.5px]">
                          <th className="p-3">Sostenedor / Razón Social</th>
                          <th className="p-3">Rut & Contacto Central</th>
                          <th className="p-3">Plan Contratado</th>
                          <th className="p-3">Establecimientos</th>
                          <th className="p-3">Mensualidad Acumulada</th>
                          <th className="p-3 text-center">Estado Contrato</th>
                          <th className="p-3 text-right">Administración</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-150">
                        {filteredGroups.map(group => {
                          const isExpanded = expandedClientEmails.map(e => e.toLowerCase().trim()).includes(group.contactEmail.toLowerCase().trim());
                          const maxSchools = group.subscriptionPlan === 'Oro' ? 3 : group.subscriptionPlan === 'Institucional' ? 10 : 1;
                          const registeredCount = group.schools.length;

                          const clientTotalIncome = group.schools.reduce((sum, sch) => {
                            const discount = sch.planDiscount || 0;
                            const isPercent = sch.discountType === 'porcentaje';
                            const discountAmount = isPercent ? Math.round(sch.monthlyFee * (discount / 100)) : discount;
                            return sum + Math.max(0, sch.monthlyFee - discountAmount);
                          }, 0);

                          const toggleExpand = () => {
                            if (isExpanded) {
                              setExpandedClientEmails(expandedClientEmails.filter(e => e.toLowerCase().trim() !== group.contactEmail.toLowerCase().trim()));
                            } else {
                              setExpandedClientEmails([...expandedClientEmails, group.contactEmail]);
                            }
                          };

                          const allActive = group.schools.every(s => s.subscriptionStatus === 'Activo');
                          const anySuspended = group.schools.some(s => s.subscriptionStatus === 'Suspendido');

                          return (
                            <React.Fragment key={group.contactEmail}>
                              {/* Main Client Row */}
                              <tr className="hover:bg-slate-55/35 font-sans tracking-tight">
                                <td className="p-3 font-extrabold text-slate-900 bg-slate-50/50">
                                  <div className="flex items-center gap-1.5 text-slate-850">
                                    💼 {group.corporation}
                                  </div>
                                  <div className="text-[10px] text-slate-405 font-medium">Director General: {group.sostenedorName}</div>
                                </td>
                                <td className="p-3">
                                  <div className="font-mono text-slate-650">{group.rut}</div>
                                  <div className="text-[10px] text-slate-400 font-mono">{group.contactEmail}</div>
                                </td>
                                <td className="p-3 font-semibold text-slate-800">
                                  ⭐ Plan {group.subscriptionPlan}
                                </td>
                                <td className="p-3 font-bold text-slate-700">
                                  {registeredCount} de {maxSchools} Colegios
                                </td>
                                <td className="p-3 text-emerald-800 font-mono font-black text-xs">
                                  ${clientTotalIncome.toLocaleString('es-CL')} <span className="text-[9px] font-normal text-slate-400 font-sans">CLP/mes</span>
                                </td>
                                <td className="p-3 text-center">
                                  <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase inline-block border ${
                                    allActive 
                                      ? 'bg-emerald-100 text-emerald-905 border-emerald-300' 
                                      : anySuspended 
                                      ? 'bg-rose-105 text-rose-905 border-rose-300' 
                                      : 'bg-amber-105 text-amber-905 border-amber-300'
                                  }`}>
                                    {anySuspended ? 'CON SUSPENSIONES' : allActive ? 'CONTRATO ACTIVO' : 'CON PENDIENTES'}
                                  </span>
                                </td>
                                <td className="p-3 text-right bg-slate-50/50">
                                  <div className="flex justify-end gap-1.5 items-center">
                                    <button
                                      type="button"
                                      onClick={toggleExpand}
                                      className={`px-2.5 py-1.5 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${
                                        isExpanded 
                                          ? 'bg-slate-900 text-white' 
                                          : 'bg-white hover:bg-slate-100 text-slate-700 border-slate-200'
                                      }`}
                                    >
                                      {isExpanded ? '▲ Cerrar Colegios' : `▼ Ver Colegios (${registeredCount})`}
                                    </button>
                                  </div>
                                </td>
                              </tr>

                              {/* Nested Row displaying schools for this specific group */}
                              {isExpanded && (
                                <tr>
                                  <td colSpan={7} className="p-4 bg-slate-55/75 border-l-2 border-l-indigo-600">
                                    <div className="bg-white rounded-xl border border-slate-200 p-4 space-y-3 shadow-3xs">
                                      <div className="text-xs font-black text-slate-805 uppercase tracking-wider flex items-center justify-between border-b pb-2">
                                        <span>Suscripciones Escolares Asociadas ({registeredCount} establecimientos)</span>
                                        {registeredCount < maxSchools && (
                                          <button
                                            type="button"
                                            onClick={() => {
                                              setAssociateExistingSostenedor(true);
                                              setSelectedExistingSostenedorEmail(group.contactEmail);
                                              setNewSchoolCorp(group.corporation);
                                              setNewSostenedorName(group.sostenedorName);
                                              setNewSchoolEmail(group.contactEmail);
                                              setNewSchoolRut(group.rut);
                                              setSostenedorUsername(group.schools[0]?.sostenedorUsername || group.contactEmail);
                                              setSostenedorPassword(group.schools[0]?.sostenedorPassword || '123456');
                                              setNewSchoolPlan(group.subscriptionPlan);
                                              setShowAddForm(true);
                                              window.scrollTo({ top: 320, behavior: 'smooth' });
                                            }}
                                            className="text-emerald-700 hover:text-emerald-800 hover:bg-emerald-50 px-2 py-1 rounded border border-emerald-250 text-[10px] font-bold flex items-center gap-1 transition-colors cursor-pointer"
                                          >
                                            <Plus className="w-3.5 h-3.5" /> Agregar Establecimiento
                                          </button>
                                        )}
                                      </div>

                                      <div className="overflow-x-auto">
                                        <table className="w-full text-left font-sans text-xs">
                                          <thead>
                                            <tr className="bg-slate-50 border-b text-slate-500 font-extrabold text-[10px] uppercase">
                                              <th className="p-2">Establecimiento / RBD / Dirección</th>
                                              <th className="p-2">Plan Asignado</th>
                                              <th className="p-2">SaaS Mensual</th>
                                              <th className="p-2">Período Fiscal</th>
                                              <th className="p-2 text-center">Estado</th>
                                              <th className="p-2 text-right">Acciones</th>
                                            </tr>
                                          </thead>
                                          <tbody className="divide-y divide-slate-100">
                                            {group.schools.map((item) => {
                                              const schDiscount = item.planDiscount || 0;
                                              const schIsPercent = item.discountType === 'porcentaje';
                                              const schDiscountAmount = schIsPercent ? Math.round(item.monthlyFee * (schDiscount / 100)) : schDiscount;
                                              const schNetFee = Math.max(0, item.monthlyFee - schDiscountAmount);

                                              const schDays = item.daysToDue ?? 15;
                                              const schIsOverdue = schDays < 0;

                                              return (
                                                <tr key={item.id} className={`hover:bg-slate-55/35 ${item.id === activeSchoolId ? 'bg-indigo-50/10' : ''}`}>
                                                  <td className="p-2 font-sans">
                                                    <div className="font-extrabold text-slate-900">🏫 {item.name}</div>
                                                    <div className="text-[10px] text-slate-450 font-mono mt-0.5">
                                                      RBD: {item.rbd} • Dirección: {item.address || 'Sin dirección registrada'}
                                                    </div>
                                                  </td>
                                                  <td className="p-2 font-semibold">
                                                    Plan {item.subscriptionPlan} <br />
                                                    <span className="text-[10px] text-slate-400 font-normal">{item.studentsCount} alumnos</span>
                                                  </td>
                                                  <td className="p-2 font-mono font-bold text-slate-900">
                                                    ${schNetFee.toLocaleString('es-CL')} <span className="text-[9px] font-normal text-slate-450 font-sans">CLP</span>
                                                  </td>
                                                  <td className="p-2">
                                                    <span className="font-bold">📅 {item.billingPeriod || 'Junio 2026'}</span>
                                                    {schIsOverdue ? (
                                                      <span className="text-rose-650 font-extrabold text-[9px] block">⚠️ EN MORA ({Math.abs(schDays)} d)</span>
                                                    ) : (
                                                      <span className="text-emerald-700 font-medium text-[9px] block">✓ Quedan {schDays} días</span>
                                                    )}
                                                  </td>
                                                  <td className="p-2 text-center">
                                                    <span className={`px-2 py-0.5 rounded text-[9.5px] font-black uppercase border ${
                                                      item.subscriptionStatus === 'Activo' 
                                                        ? 'bg-emerald-50 border-emerald-200 text-emerald-800' 
                                                        : item.subscriptionStatus === 'Suspendido' 
                                                        ? 'bg-rose-50 border-rose-200 text-rose-800' 
                                                        : 'bg-amber-50 border-amber-200 text-amber-805'
                                                    }`}>
                                                      {item.subscriptionStatus}
                                                    </span>
                                                  </td>
                                                  <td className="p-2 text-right">
                                                    <div className="flex gap-1 justify-end items-center">
                                                      {/* Primary trigger */}
                                                      <button
                                                        type="button"
                                                        onClick={() => handleOpenEditFicha(item)}
                                                        className="bg-indigo-605 bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-1 px-2.5 rounded-lg text-[9.5px] shadow-3xs cursor-pointer"
                                                       >
                                                        Ficha Clt
                                                      </button>

                                                      {(item.subscriptionStatus === 'Activo' || item.subscriptionStatus === 'Suspendido') && (
                                                        <button
                                                          type="button"
                                                          onClick={() => {
                                                            setEditingContractSchool(item);
                                                            setEditSchoolCampaignId(item.campaignId || 'CAM-2026-REGULAR');
                                                            setEditSchoolModules(item.contractedModules || []);
                                                          }}
                                                          className="bg-indigo-50 hover:bg-indigo-600 hover:text-white text-indigo-755 border border-indigo-150 font-bold py-1 px-1.5 rounded-lg text-[9px] cursor-pointer"
                                                        >
                                                          Módulos
                                                        </button>
                                                      )}

                                                      {item.subscriptionStatus === 'Pendiente' ? (
                                                        <button
                                                          type="button"
                                                          onClick={() => {
                                                            onApproveSchool(item.id);
                                                            alert(`Suscripción activada oficialmente para: ${item.name}. Ahora puede acceder al ERP con todos sus privilegios.`);
                                                          }}
                                                          className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-1 px-2 rounded-lg text-[9px] cursor-pointer"
                                                        >
                                                          Autorizar
                                                        </button>
                                                      ) : (
                                                        <>
                                                          <button
                                                            type="button"
                                                            onClick={() => handleAcreditarPagoColegio(item)}
                                                            className="bg-emerald-50 hover:bg-emerald-600 hover:text-white text-emerald-700 border border-emerald-150 font-bold py-1 px-1.5 rounded-lg text-[9px] cursor-pointer"
                                                          >
                                                            Acreditar
                                                          </button>

                                                          <button
                                                            type="button"
                                                            onClick={() => setPreviewInvoiceSchool(item)}
                                                            className="bg-amber-50 hover:bg-amber-550 hover:text-white text-amber-850 border border-amber-150 font-bold py-1 px-1.5 rounded-lg text-[9px] cursor-pointer"
                                                          >
                                                            Fac DTE
                                                          </button>

                                                          <button
                                                            type="button"
                                                            onClick={() => {
                                                              onToggleSuspension(item.id);
                                                              const isCurrentActive = item.subscriptionStatus === 'Activo';
                                                              alert(isCurrentActive 
                                                                ? `⚠️ Colegio [${item.name}] SUSPENDIDO por falta de pago. Sus módulos ERP quedarán bloqueados para funcionarios.` 
                                                                : `✓ Licencia REACTIVADA para: ${item.name}. Acceso restablecido con normalidad.`
                                                              );
                                                            }}
                                                            className={`p-1 rounded-lg text-[9px] font-bold border flex items-center justify-center shrink-0 w-5 h-5 cursor-pointer ${
                                                              item.subscriptionStatus === 'Activo'
                                                                ? 'bg-amber-50 hover:bg-rose-600 hover:text-white text-rose-705 border-rose-150'
                                                                : 'bg-emerald-100 hover:bg-emerald-600 hover:text-white text-emerald-800 border-emerald-150'
                                                            }`}
                                                          >
                                                            {item.subscriptionStatus === 'Activo' ? <AlertTriangle className="w-3.5 h-3.5" /> : <CheckCircle className="w-3.5 h-3.5" />}
                                                          </button>
                                                        </>
                                                      )}

                                                      {item.id !== 'SCH-001' && (
                                                        <button
                                                          type="button"
                                                          onClick={() => {
                                                            if (confirm('¿Está seguro de eliminar esta institución?')) {
                                                              onDeleteSchool(item.id);
                                                            }
                                                          }}
                                                          className="text-slate-350 hover:text-rose-600 p-1 shrink-0 ml-0.5 cursor-pointer"
                                                        >
                                                          <Trash2 className="w-3.5 h-3.5" />
                                                        </button>
                                                      )}
                                                    </div>
                                                  </td>
                                                </tr>
                                              );
                                            })}
                                          </tbody>
                                        </table>
                                      </div>
                                    </div>
                                  </td>
                                </tr>
                              )}
                            </React.Fragment>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                );
              }
            })()}

            
          </div>
        </div>
      )}

      {activeSubTab === 'cotizaciones' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-12 bg-white p-5 rounded-2xl border border-slate-100 space-y-4 shadow-sm">
            <div className="flex justify-between items-center border-b pb-3 flex-wrap gap-2">
              <div>
                <h3 className="font-bold text-slate-900 text-sm">Escritorio de Cotizaciones CRM</h3>
                <p className="text-slate-400 text-[11px]">Envíe propuestas técnico-económicas de ZenClass a corporaciones e imprima presupuestos.</p>
              </div>
            </div>

            {/* Filter */}
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="text"
                placeholder="Filtrar negociaciones por colegio o persona encargada..."
                value={quoteSearch} onChange={e => setQuoteSearch(e.target.value)}
                className="w-full pl-9 pr-4 py-2 bg-slate-50 border rounded-xl text-xs"
              />
            </div>

            {/* Quotes Table rendering */}
            <div className="overflow-x-auto border border-slate-150 rounded-xl">
              <table className="w-full text-left font-sans text-xs">
                <thead>
                  <tr className="bg-slate-55 border-b text-slate-500 font-bold">
                    <th className="p-3">Establecimiento Solicitante</th>
                    <th className="p-3">Gestor Principal</th>
                    <th className="p-3">Capacidad Proyectada</th>
                    <th className="p-3">Plan / Cotización Inicial</th>
                    <th className="p-3 text-center">Estado del Trato</th>
                    <th className="p-3 text-right">Generar Oferta</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredQuotes.map((q) => (
                    <tr key={q.id} className="hover:bg-slate-55/45">
                      <td className="p-3">
                        <div className="font-extrabold text-slate-900">{q.schoolName}</div>
                        <div className="text-[10px] text-slate-450 font-mono">{q.date}</div>
                      </td>
                      <td className="p-3">
                        <div className="font-semibold text-slate-700">{q.contactName}</div>
                        <div className="text-[10px] text-slate-400 font-mono">{q.contactEmail}</div>
                      </td>
                      <td className="p-3 font-mono font-semibold text-slate-650">
                        {q.studentEstimate} alumnos
                      </td>
                      <td className="p-3">
                        <div className="font-bold text-slate-800">Plan {q.suggestedPlan}</div>
                        <div className="text-[10.5px] text-indigo-700 font-mono font-bold">
                          ${q.totalQuoteAmount?.toLocaleString('es-CL')} /mes
                        </div>
                      </td>
                      <td className="p-3 text-center">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase inline-block border ${
                          q.status === 'Pendiente'
                            ? 'bg-amber-50 text-amber-900 border-amber-300'
                            : q.status === 'Enviada'
                            ? 'bg-sky-50 text-sky-900 border-sky-300'
                            : 'bg-emerald-50 text-emerald-900 border-emerald-300'
                        }`}>
                          {q.status}
                        </span>
                      </td>
                      <td className="p-3 text-right">
                        <div className="flex justify-end items-center gap-1">
                          <button
                            onClick={() => setActiveQuotePdf(q)}
                            className="bg-slate-900 hover:bg-slate-850 text-white font-bold py-1 px-2.5 rounded text-[10.5px] flex items-center gap-0.5"
                          >
                            <FileText className="w-3.5 h-3.5" /> Propuesta Oficial
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {activeSubTab === 'finanzas' && (
        <div className="bg-white p-5 rounded-2xl border border-slate-100 space-y-4 shadow-sm">
          <div className="flex justify-between items-center border-b pb-3 flex-wrap gap-2">
            <div>
              <h3 className="font-bold text-slate-900 text-sm">Libro de Pagos de Licencias de Clientes</h3>
              <p className="text-slate-400 text-[11px]">Control de conciliación bancaria por uso de licencias de colegios a la plataforma SaaS ZenClass.</p>
            </div>
            <button
              onClick={() => {
                if (schools.length === 0) return;
                setPaySchoolId(schools[0].id);
                setPayAmount(schools[0].monthlyFee);
                setShowAddPaymentForm(true);
              }}
              className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold px-3 py-1.5 rounded-xl shadow-xs"
            >
              + Ingresar Transacción de Pago
            </button>
          </div>

          {showAddPaymentForm && (
            <form onSubmit={handleCreatePayment} className="bg-slate-55 border rounded-xl p-4 text-xs space-y-4 max-w-lg">
              <h4 className="font-bold text-slate-800">Registrar Pago a Licencia Recibido</h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-550 font-bold mb-1">Colegio Emisor *</label>
                  <select
                    value={paySchoolId}
                    onChange={e => {
                      const id = e.target.value;
                      setPaySchoolId(id);
                      const sc = schools.find(s => s.id === id);
                      if (sc) setPayAmount(sc.monthlyFee);
                    }}
                    className="w-full bg-white border rounded p-2"
                  >
                    {schools.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-slate-550 font-bold mb-1">Monto de la Licencia ($CLP)</label>
                  <input
                    type="number" required
                    value={payAmount} onChange={e => setPayAmount(Number(e.target.value))}
                    className="w-full bg-white border p-2 rounded font-bold font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-550 font-bold mb-1">Método de Transferencia</label>
                  <select
                    value={payMethod} onChange={e => setPayMethod(e.target.value as any)}
                    className="w-full bg-white border rounded p-2 text-xs font-sans"
                  >
                    <option value="Transferencia">Transferencia Bancaria Directa</option>
                    <option value="WebPay">WebPay Transbank</option>
                    <option value="Tarjeta">Tarjeta de Crédito Internacional</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-550 font-bold mb-1">Vence el</label>
                  <input
                    type="date"
                    value={payDueDate} onChange={e => setPayDueDate(e.target.value)}
                    className="w-full bg-white border p-2 rounded"
                  />
                </div>
              </div>

              <div className="flex justify-end space-x-2 pt-2 border-t">
                <button
                  type="button" onClick={() => setShowAddPaymentForm(false)}
                  className="px-3 py-1.5 bg-slate-200 rounded font-semibold text-slate-705"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-indigo-600 text-white rounded font-bold"
                >
                  ✓ Confirmar Conciliación
                </button>
              </div>
            </form>
          )}

          {/* SaaS Fees Payments Ledger Table */}
          <div className="overflow-x-auto border border-slate-150 rounded-xl">
            <table className="w-full text-left font-sans text-xs">
              <thead>
                <tr className="bg-slate-55 border-b text-slate-500 font-bold">
                  <th className="p-3">Comprobante ID</th>
                  <th className="p-3">Colegio Emisor</th>
                  <th className="p-3">Monto Conciliado</th>
                  <th className="p-3">Fecha de Recibo</th>
                  <th className="p-3">Método de Recibo</th>
                  <th className="p-3 text-center">Estado Facturación</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {payments.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-55/35">
                    <td className="p-3 font-mono font-bold text-slate-705">{p.id}</td>
                    <td className="p-3">
                      <div className="font-extrabold text-slate-900">{p.schoolName}</div>
                      <div className="text-[10px] text-slate-400">Vence: {p.dueDate}</div>
                    </td>
                    <td className="p-3 font-mono font-bold text-slate-950">
                      ${p.amount.toLocaleString('es-CL')} CLP
                    </td>
                    <td className="p-3 text-slate-650 font-medium">
                      {p.paymentDate || 'Pendiente de cobro'}
                    </td>
                    <td className="p-3">
                      <span className="font-semibold text-slate-700 bg-slate-100 px-1.5 py-0.5 rounded">
                        {p.paymentMethod || 'No indicado'}
                      </span>
                    </td>
                    <td className="p-3 text-center">
                      <span className={`px-2 py-0.5 rounded text-[9.5px] font-bold ${
                        p.status === 'Pagado'
                          ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                          : 'bg-rose-50 text-rose-800 border border-rose-200'
                      }`}>
                        {p.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 🏷️ Price Campaigns Administration Sub-tab Panel (Now Simplified Plans in UF) */}
      {activeSubTab === 'campanas' && (
        <div className="space-y-6 text-left">
          <div className="bg-white p-6 rounded-2xl border border-slate-200/90 space-y-6 shadow-sm">
            <div className="flex justify-between items-center border-b pb-4 flex-wrap gap-2">
              <div>
                <span className="text-[10px] bg-indigo-50 text-indigo-700 border border-indigo-150 px-2.5 py-1 rounded-full font-black uppercase tracking-wider">
                  💎 GESTIÓN DE TARIFAS UF
                </span>
                <h3 className="font-black text-slate-900 text-lg mt-1.5">Planes Anuales de Suscripción ZenClass</h3>
                <p className="text-slate-500 text-xs font-medium">Configure los planes oficiales cobrados en UF. La facturación es anual, con períodos del 1° de marzo al 28/29 de febrero del año siguiente, aplicando política de prorrateo automático.</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setNewCampId(`PLAN-${Math.floor(1000 + Math.random() * 9000)}`);
                  setNewCampName('');
                  setNewCampDesc('');
                  setNewCampAdvantages('');
                  setNewCampBenefits('');
                  setNewPlanPriceUF(5.0);
                  setNewPlanSelectedModules(['matricula', 'librodigital']);
                  setEditingCampId(null);
                  setAutoCalcTotalFromModules(true);
                  setShowAddCampaignForm(true);
                }}
                className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold px-4 py-2 rounded-xl flex items-center shadow-xs transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4 mr-1.5" /> Crear Nuevo Plan en UF
              </button>
            </div>

            {/* Formulario de Registro de Plan Nuevo */}
            {showAddCampaignForm && (
              <form 
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!newCampId || !newCampName) return;
                  
                  // Construct prices, base prices, and discounts objects representing selected modules
                  const modPrices: Record<string, number> = {};
                  const modBasePrices: Record<string, number> = {};
                  const modDiscounts: Record<string, number> = {};
                  SAAS_MODULES_LIST.forEach(m => {
                    if (newPlanSelectedModules.includes(m.id)) {
                      const base = Number(newCampModuleBasePrices[m.id] !== undefined ? newCampModuleBasePrices[m.id] : (newCampModulePrices[m.id] || 1.2));
                      const disc = Number(newCampModuleDiscounts[m.id] || 0);
                      modBasePrices[m.id] = base;
                      modDiscounts[m.id] = disc;
                      modPrices[m.id] = Number((base * (1 - disc / 100)).toFixed(2));
                    } else {
                      modBasePrices[m.id] = 0;
                      modDiscounts[m.id] = 0;
                      modPrices[m.id] = 0;
                    }
                  });

                  const advs = newCampAdvantages.split(',').map(s => s.trim()).filter(Boolean);
                  const bens = newCampBenefits.split(',').map(s => s.trim()).filter(Boolean);

                  let finalPrice = Number(newPlanPriceUF);
                  if (autoCalcTotalFromModules) {
                    finalPrice = newPlanSelectedModules.reduce((sum, mId) => {
                      const base = modBasePrices[mId] || 0;
                      const disc = modDiscounts[mId] || 0;
                      return sum + (base * (1 - disc / 100));
                    }, 0);
                  }

                  onSaveCampaign({
                    id: newCampId,
                    name: newCampName,
                    description: newCampDesc || 'Sin descripción',
                    startDate: '2026-03-01',
                    endDate: '2027-02-28',
                    modulePrices: modPrices,
                    moduleBasePrices: modBasePrices,
                    moduleDiscounts: modDiscounts,
                    isRecommended: newCampIsRecommended,
                    planPriceUF: Number(finalPrice.toFixed(1)),
                    isActive: true,
                    advantages: advs,
                    benefits: bens
                  });

                  setShowAddCampaignForm(false);
                  setNewCampName('');
                  setNewCampDesc('');
                  setNewCampAdvantages('');
                  setNewCampBenefits('');
                  setNewCampIsRecommended(false);
                  setEditingCampId(null);
                  showToast(`✓ Plan [${newCampName}] guardado con éxito. Ya se encuentra disponible en la landing page y cotizador.`, 'success');
                }}
                className="bg-slate-50 border border-slate-200 rounded-xl p-5 text-xs space-y-5 animate-fade-in"
              >
                <div className="flex items-center justify-between pb-2 border-b">
                  <h4 className="font-extrabold text-slate-900 text-xs flex items-center gap-1.5">
                    {editingCampId ? `✏️ Editar Plan Comercial [${editingCampId}]` : '🏷️ Registrar Nuevo Plan de Licencia Anual'}
                  </h4>
                  <button 
                    type="button" 
                    onClick={() => {
                      setShowAddCampaignForm(false);
                      setEditingCampId(null);
                    }} 
                    className="text-slate-400 hover:text-slate-600 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-slate-600 font-bold mb-1">ID Único de Plan *</label>
                    <input 
                      type="text" required placeholder="Ej: PLAN-PERSONALIZADO" 
                      value={newCampId} onChange={e => setNewCampId(e.target.value)}
                      disabled={!!editingCampId}
                      className="w-full bg-white border border-slate-200 rounded p-2 font-mono font-bold disabled:bg-slate-100 disabled:text-slate-500"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-600 font-bold mb-1">Nombre Comercial del Plan *</label>
                    <input 
                      type="text" required placeholder="Ej: Plan Especial Inclusión" 
                      value={newCampName} onChange={e => setNewCampName(e.target.value)}
                      className="w-full bg-white border border-slate-200 rounded p-2 font-bold text-slate-800"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-600 font-bold mb-1">Valor Mensual del Plan (UF/mes) *</label>
                    <div className="relative">
                      <input 
                        type="number" step="0.1" required min="0.1"
                        disabled={autoCalcTotalFromModules}
                        value={newPlanPriceUF} onChange={e => setNewPlanPriceUF(Number(e.target.value))}
                        className="w-full bg-white border border-slate-200 rounded p-2 pr-10 font-mono font-bold text-slate-800 disabled:bg-slate-100 disabled:text-slate-500"
                      />
                      <span className="absolute right-3 top-2.5 text-[10px] text-slate-450 font-bold">UF</span>
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-slate-600 font-bold mb-1">Descripción de Beneficios del Plan</label>
                  <input 
                    type="text" placeholder="Ej: Ideal para colegios enfocados en la simplificación curricular y control de asistencia..." 
                    value={newCampDesc} onChange={e => setNewCampDesc(e.target.value)}
                    className="w-full bg-white border border-slate-200 rounded p-2 text-slate-750"
                  />
                </div>

                {/* Comma-separated lists for advantages and benefits */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-slate-600 font-bold mb-1">Ventajas Clave (separadas por coma)</label>
                    <textarea 
                      rows={2}
                      placeholder="Ej: Libro de Clases Oficial (MINEDUC), Soporte Técnico Integrado, Respaldos continuos" 
                      value={newCampAdvantages} 
                      onChange={e => setNewCampAdvantages(e.target.value)}
                      className="w-full bg-white border border-slate-200 rounded p-2 text-slate-750 font-sans"
                    />
                    <p className="text-[9.5px] text-slate-400 mt-0.5">Ventajas técnicas de nivel de producto para mostrar en la comparativa vertical.</p>
                  </div>
                  <div>
                    <label className="block text-slate-600 font-bold mb-1">Beneficios Destacados (separados por coma)</label>
                    <textarea 
                      rows={2}
                      placeholder="Ej: Cumplimiento normativo base, Ideal para escuelas pequeñas, Operación fluida en tablets" 
                      value={newCampBenefits} 
                      onChange={e => setNewCampBenefits(e.target.value)}
                      className="w-full bg-white border border-slate-200 rounded p-2 text-slate-750 font-sans"
                    />
                    <p className="text-[9.5px] text-slate-400 mt-0.5">Propuestas de valor comerciales de alto impacto.</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 border-t border-slate-200/60 pt-3">
                  <div className="flex items-center gap-2">
                    <input 
                      type="checkbox" 
                      id="auto-calc-total-modules"
                      checked={autoCalcTotalFromModules}
                      onChange={(e) => {
                        const checked = e.target.checked;
                        setAutoCalcTotalFromModules(checked);
                        if (checked) {
                          const sum = newPlanSelectedModules.reduce((acc, mId) => {
                            const base = newCampModuleBasePrices[mId] !== undefined ? newCampModuleBasePrices[mId] : 1.2;
                            const disc = newCampModuleDiscounts[mId] || 0;
                            return acc + (base * (1 - disc / 100));
                          }, 0);
                          setNewPlanPriceUF(Number(sum.toFixed(1)));
                        }
                      }}
                      className="rounded text-indigo-650 cursor-pointer"
                    />
                    <label htmlFor="auto-calc-total-modules" className="text-slate-700 font-bold select-none cursor-pointer">
                      Calcular Valor Total automáticamente (Suma con Descuentos)
                    </label>
                  </div>

                  <div className="flex items-center gap-2">
                    <input 
                      type="checkbox" 
                      id="campaign-is-recommended"
                      checked={newCampIsRecommended}
                      onChange={(e) => setNewCampIsRecommended(e.target.checked)}
                      className="rounded text-indigo-650 cursor-pointer"
                    />
                    <label htmlFor="campaign-is-recommended" className="text-amber-700 font-extrabold select-none cursor-pointer flex items-center gap-1">
                      ⭐ Asignar como Plan Recomendado / Destacado
                    </label>
                  </div>
                </div>

                {/* SECCIÓN NUEVA: Establecer el valor de cada módulo y aplicar el descuento general del plan */}
                <div className="bg-slate-50 border border-slate-200 p-4 rounded-xl space-y-4 text-left">
                  <div className="flex items-center gap-2 border-b pb-2">
                    <Sliders className="w-5 h-5 text-indigo-600" />
                    <div>
                      <h5 className="font-bold text-slate-800 text-xs">Ajustes de Precios Base y Descuento del Plan</h5>
                      <p className="text-[10px] text-slate-450">Establece el valor de cada módulo y aplica el descuento general de este plan.</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {/* Panel 1: Establecer valor base para cada módulo */}
                    <div className="md:col-span-2 bg-white p-3.5 rounded-xl border border-slate-200/80 space-y-2">
                      <span className="text-[10px] font-bold text-slate-700 uppercase tracking-wider block border-b pb-1">
                        1. Establecer Valor de cada Módulo (UF Base)
                      </span>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-3 gap-y-2 max-h-[220px] overflow-y-auto pr-1">
                        {SAAS_MODULES_LIST.map((mod) => {
                          const isSelected = newPlanSelectedModules.includes(mod.id);
                          const baseVal = newCampModuleBasePrices[mod.id] !== undefined ? newCampModuleBasePrices[mod.id] : 1.2;
                          return (
                            <div 
                              key={mod.id} 
                              className={`flex items-center justify-between p-1.5 rounded-lg border text-[10.5px] transition-all ${
                                isSelected ? 'bg-indigo-50/40 border-indigo-150' : 'bg-slate-50 border-slate-200 opacity-60'
                              }`}
                            >
                              <button
                                type="button"
                                onClick={() => {
                                  let nextMods = [];
                                  if (isSelected) {
                                    nextMods = newPlanSelectedModules.filter(x => x !== mod.id);
                                    setNewPlanSelectedModules(nextMods);
                                  } else {
                                    nextMods = [...newPlanSelectedModules, mod.id];
                                    setNewPlanSelectedModules(nextMods);
                                  }
                                  if (autoCalcTotalFromModules) {
                                    const sum = nextMods.reduce((acc, mId) => {
                                      const base = mId === mod.id ? baseVal : (newCampModuleBasePrices[mId] !== undefined ? newCampModuleBasePrices[mId] : 1.2);
                                      const disc = newCampModuleDiscounts[mId] !== undefined ? newCampModuleDiscounts[mId] : newCampPlanDiscount;
                                      return acc + (base * (1 - disc / 100));
                                    }, 0);
                                    setNewPlanPriceUF(Number(sum.toFixed(1)));
                                  }
                                }}
                                className="flex items-center gap-1.5 text-left cursor-pointer truncate font-sans max-w-[130px] sm:max-w-[150px]"
                              >
                                <input 
                                  type="checkbox" 
                                  checked={isSelected}
                                  readOnly
                                  className="rounded text-indigo-650 pointer-events-none w-3.5 h-3.5"
                                />
                                <span className="font-semibold text-slate-800 truncate" title={mod.name}>{mod.name}</span>
                              </button>

                              <div className="flex items-center gap-1 shrink-0">
                                <input 
                                  type="number" 
                                  step="0.1" 
                                  min="0"
                                  value={baseVal}
                                  onChange={(e) => {
                                    const nextVal = Number(e.target.value);
                                    setNewCampModuleBasePrices(prev => {
                                      const updatedBases = { ...prev, [mod.id]: nextVal };
                                      const discVal = newCampModuleDiscounts[mod.id] !== undefined ? newCampModuleDiscounts[mod.id] : newCampPlanDiscount;
                                      const finalVal = Number((nextVal * (1 - discVal / 100)).toFixed(2));
                                      
                                      setNewCampModulePrices(prevPrices => {
                                        const updatedPrices = { ...prevPrices, [mod.id]: finalVal };
                                        if (autoCalcTotalFromModules) {
                                          const sum = newPlanSelectedModules.reduce((acc, mId) => {
                                            const b = mId === mod.id ? nextVal : (updatedBases[mId] !== undefined ? updatedBases[mId] : 1.2);
                                            const d = newCampModuleDiscounts[mId] !== undefined ? newCampModuleDiscounts[mId] : newCampPlanDiscount;
                                            return acc + (b * (1 - d / 100));
                                          }, 0);
                                          setNewPlanPriceUF(Number(sum.toFixed(1)));
                                        }
                                        return updatedPrices;
                                      });
                                      return updatedBases;
                                    });
                                  }}
                                  className="w-14 bg-white border border-slate-300 rounded px-1.5 py-0.5 text-[10px] text-slate-800 font-mono font-bold text-center"
                                />
                                <span className="text-slate-400 font-bold text-[9px]">UF</span>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Panel 2: Descuento General del Plan */}
                    <div className="bg-white p-3.5 rounded-xl border border-slate-200/80 flex flex-col justify-between space-y-3">
                      <div>
                        <span className="text-[10px] font-bold text-slate-700 uppercase tracking-wider block border-b pb-1">
                          2. Descuento General del Plan (%)
                        </span>
                        <div className="mt-2.5 space-y-2 text-[10.5px]">
                          <div className="flex items-center justify-between">
                            <span className="text-slate-600 font-semibold">Descuento Global:</span>
                            <span className="text-indigo-600 font-extrabold text-xs bg-indigo-50 px-1.5 py-0.5 rounded font-mono">
                              {newCampPlanDiscount}%
                            </span>
                          </div>
                          
                          <input 
                            type="range" 
                            min="0" 
                            max="90" 
                            step="5"
                            value={newCampPlanDiscount}
                            onChange={(e) => {
                              const discVal = Number(e.target.value);
                              setNewCampPlanDiscount(discVal);
                              
                              // Dynamically apply this plan-wide discount to ALL modules
                              const updatedDiscounts = { ...newCampModuleDiscounts };
                              const updatedPrices = { ...newCampModulePrices };
                              
                              SAAS_MODULES_LIST.forEach(mod => {
                                updatedDiscounts[mod.id] = discVal;
                                const baseVal = newCampModuleBasePrices[mod.id] !== undefined ? newCampModuleBasePrices[mod.id] : 1.2;
                                updatedPrices[mod.id] = Number((baseVal * (1 - discVal / 100)).toFixed(2));
                              });
                              
                              setNewCampModuleDiscounts(updatedDiscounts);
                              setNewCampModulePrices(updatedPrices);
                              
                              if (autoCalcTotalFromModules) {
                                const sum = newPlanSelectedModules.reduce((acc, mId) => {
                                  const base = newCampModuleBasePrices[mId] !== undefined ? newCampModuleBasePrices[mId] : 1.2;
                                  return acc + (base * (1 - discVal / 100));
                                }, 0);
                                setNewPlanPriceUF(Number(sum.toFixed(1)));
                              }
                            }}
                            className="w-full accent-indigo-650 cursor-pointer h-1.5 bg-slate-100 rounded-lg appearance-none"
                          />
                          <div className="flex justify-between text-[8.5px] text-slate-400 font-mono">
                            <span>0% (Sin desc)</span>
                            <span>45%</span>
                            <span>90% (Máx)</span>
                          </div>
                        </div>
                      </div>

                      {/* Summary Box */}
                      <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-200 text-[10px] space-y-1">
                        <div className="flex justify-between items-center text-slate-600">
                          <span>Módulos seleccionados:</span>
                          <span className="font-bold text-slate-800">{newPlanSelectedModules.length}</span>
                        </div>
                        <div className="flex justify-between items-center text-slate-600">
                          <span>Suma Base Original:</span>
                          <span className="font-bold text-slate-800 font-mono">
                            {newPlanSelectedModules.reduce((sum, mId) => sum + (newCampModuleBasePrices[mId] !== undefined ? newCampModuleBasePrices[mId] : 1.2), 0).toFixed(1)} UF
                          </span>
                        </div>
                        <div className="flex justify-between items-center text-indigo-700 font-bold pt-1 border-t border-dashed border-slate-200">
                          <span>Precio Final Calculado:</span>
                          <span className="font-black text-[11.5px] font-mono">
                            {newPlanPriceUF.toFixed(1)} UF/mes
                          </span>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          const updatedDiscounts = { ...newCampModuleDiscounts };
                          const updatedPrices = { ...newCampModulePrices };
                          
                          SAAS_MODULES_LIST.forEach(mod => {
                            updatedDiscounts[mod.id] = newCampPlanDiscount;
                            const baseVal = newCampModuleBasePrices[mod.id] !== undefined ? newCampModuleBasePrices[mod.id] : 1.2;
                            updatedPrices[mod.id] = Number((baseVal * (1 - newCampPlanDiscount / 100)).toFixed(2));
                          });
                          
                          setNewCampModuleDiscounts(updatedDiscounts);
                          setNewCampModulePrices(updatedPrices);
                          
                          if (autoCalcTotalFromModules) {
                            const sum = newPlanSelectedModules.reduce((acc, mId) => {
                              const base = newCampModuleBasePrices[mId] !== undefined ? newCampModuleBasePrices[mId] : 1.2;
                              return acc + (base * (1 - newCampPlanDiscount / 100));
                            }, 0);
                            setNewPlanPriceUF(Number(sum.toFixed(1)));
                          }
                          showToast(`✓ Se aplicó el descuento global del ${newCampPlanDiscount}% a todos los módulos.`, 'success');
                        }}
                        className="w-full bg-indigo-650 hover:bg-indigo-700 text-white font-bold py-1.5 rounded-lg text-[10px] transition-colors cursor-pointer text-center"
                      >
                        Aplicar Descuento a Módulos
                      </button>
                    </div>
                  </div>

                  {/* Detalle visual de los módulos seleccionados con su desglose */}
                  {newPlanSelectedModules.length > 0 && (
                    <div className="bg-white p-3.5 rounded-xl border border-slate-200/80 space-y-2">
                      <span className="text-[10px] font-bold text-slate-700 uppercase tracking-wider block border-b pb-1">
                        Resumen de Valores Aplicados con Descuento:
                      </span>
                      <div className="flex flex-wrap gap-2">
                        {SAAS_MODULES_LIST.filter(m => newPlanSelectedModules.includes(m.id)).map(mod => {
                          const baseVal = newCampModuleBasePrices[mod.id] !== undefined ? newCampModuleBasePrices[mod.id] : 1.2;
                          const discVal = newCampModuleDiscounts[mod.id] !== undefined ? newCampModuleDiscounts[mod.id] : newCampPlanDiscount;
                          const finalVal = baseVal * (1 - discVal / 100);
                          return (
                            <span 
                              key={mod.id} 
                              className="bg-slate-50 text-slate-700 text-[10px] font-bold px-2 py-1 rounded-lg border border-slate-200 flex items-center gap-1.5"
                            >
                              <span className="text-indigo-650">✓</span>
                              <span>{mod.name}:</span>
                              <span className="line-through text-slate-400 font-mono text-[9px]">{baseVal.toFixed(1)}</span>
                              <span className="bg-rose-50 text-rose-700 text-[8px] px-1 rounded">-{discVal}%</span>
                              <span className="font-mono text-indigo-700 font-black">{finalVal.toFixed(2)} UF</span>
                            </span>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>

                <div className="flex justify-end space-x-2 pt-2 border-t">
                  <button
                    type="button" 
                    onClick={() => {
                      setShowAddCampaignForm(false);
                      setEditingCampId(null);
                    }}
                    className="px-4 py-2 bg-slate-200 hover:bg-slate-300 font-bold rounded-lg text-slate-700 cursor-pointer"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold rounded-lg shadow-xs cursor-pointer"
                  >
                    {editingCampId ? '✓ Guardar Cambios del Plan' : '✓ Guardar Plan Comercial en UF'}
                  </button>
                </div>
              </form>
            )}

            {/* Listado de Planes de Suscripción Oficiales */}
            <div>
              <h4 className="font-bold text-xs text-slate-700 uppercase tracking-widest mb-4">Planes de Suscripción Vigentes (Valor UF Anualizado)</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {campaigns.map((camp) => {
                  const monthlyUF = camp.planPriceUF || Object.values(camp.modulePrices).reduce((sum, curr) => sum + curr, 0) || 5.0;
                  const annualUF = monthlyUF * 12;
                  
                  // Local component to handle month pro-rating simulator cleanly
                  const PlanProRatingSimulator = () => {
                    const [selectedMonth, setSelectedMonth] = useState<number>(3); // Default March
                    const prCalculation = calculateProRatedMonths(selectedMonth);
                    const totalUFProRated = (monthlyUF * prCalculation.monthsToPay);

                    return (
                      <div className="bg-indigo-950 text-white p-4 rounded-xl border border-indigo-900 space-y-3 mt-2 text-left">
                        <div className="flex justify-between items-center border-b border-indigo-800 pb-2">
                          <span className="text-[9.5px] text-indigo-200 font-black uppercase tracking-wider flex items-center gap-1">
                            📅 Prorrateo por Mes de Contratación
                          </span>
                          <span className="bg-emerald-500/20 text-emerald-300 font-bold text-[8.5px] px-1.5 py-0.5 rounded border border-emerald-500/30 uppercase font-sans">
                            Períodos Anuales
                          </span>
                        </div>

                        <div className="flex items-center gap-3">
                          <div className="w-1/2">
                            <label className="block text-[10px] text-indigo-350 font-bold mb-1">Mes de Contratación:</label>
                            <select
                              value={selectedMonth}
                              onChange={(e) => setSelectedMonth(Number(e.target.value))}
                              className="w-full bg-indigo-900 text-white font-bold text-xs p-1.5 rounded-md border border-indigo-700 focus:outline-none focus:ring-1 focus:ring-amber-400 cursor-pointer"
                            >
                              <option value="3">📅 Marzo (Valor Completo)</option>
                              <option value="4">📅 Abril (-1 mes)</option>
                              <option value="5">📅 Mayo (-2 meses)</option>
                              <option value="6">📅 Junio (-3 meses)</option>
                              <option value="7">📅 Julio (-4 meses)</option>
                              <option value="8">📅 Agosto (-5 meses)</option>
                              <option value="9">📅 Septiembre (+Año subsiguiente)</option>
                              <option value="10">📅 Octubre (+Año subsiguiente)</option>
                              <option value="11">📅 Noviembre (+Año subsiguiente)</option>
                              <option value="12">📅 Diciembre (+Año subsiguiente)</option>
                              <option value="1">📅 Enero (+Año subsiguiente)</option>
                              <option value="2">📅 Febrero (+Año subsiguiente)</option>
                            </select>
                          </div>

                          <div className="w-1/2 text-right">
                            <span className="text-[9px] text-indigo-300 block">Meses a pagar:</span>
                            <span className="text-base font-black font-mono text-emerald-400 leading-none">
                              {prCalculation.monthsToPay} meses
                            </span>
                          </div>
                        </div>

                        <div className="text-[10px] text-indigo-200 leading-relaxed font-sans bg-indigo-900/60 p-2 rounded-lg border border-indigo-850">
                          <p className="font-medium text-white">{prCalculation.description}</p>
                          <div className="flex justify-between items-center mt-1.5 pt-1.5 border-t border-indigo-800/55 font-mono">
                            <span>Total Plan en UF:</span>
                            <span className="font-extrabold text-emerald-400">{totalUFProRated.toFixed(1)} UF</span>
                          </div>
                          <div className="flex justify-between items-center font-mono text-[9px] text-indigo-350">
                            <span>Equivalente CLP:</span>
                            <span>~${Math.round(totalUFProRated * UF_VALUE_CLP).toLocaleString('es-CL')} CLP</span>
                          </div>
                        </div>
                      </div>
                    );
                  };

                  return (
                    <div key={camp.id} className={`bg-slate-50 border rounded-2xl p-5 hover:border-indigo-400 transition-all flex flex-col justify-between space-y-4 shadow-3xs relative ${
                      camp.isRecommended 
                        ? 'border-amber-400 ring-2 ring-amber-400/10 bg-gradient-to-b from-amber-50/10 to-slate-50' 
                        : 'border-slate-200/90'
                    }`}>
                      {camp.isRecommended && (
                        <span className="absolute -top-3 left-4 bg-gradient-to-r from-amber-500 to-amber-600 text-white font-black text-[9px] px-2.5 py-1 rounded-full uppercase tracking-wider flex items-center gap-1 shadow-sm border border-amber-300">
                          ⭐ Plan Recomendado
                        </span>
                      )}
                      {!camp.isActive && (
                        <span className="absolute top-2 right-2 bg-slate-200 border border-slate-350 text-slate-650 font-black text-[8px] px-2 py-0.5 rounded-full uppercase">
                          Desactivado
                        </span>
                      )}
                      <div className="space-y-1.5">
                        <div className="flex justify-between items-start">
                          <span className="text-[9.5px] bg-slate-200 border border-slate-300 text-slate-750 font-mono font-bold px-2 py-0.5 rounded uppercase">
                            ID: {camp.id}
                          </span>
                          <span className="text-[10px] text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded-full font-extrabold">
                            Contrato Anual
                          </span>
                        </div>
                        <h4 className="text-sm font-black text-slate-900">{camp.name}</h4>
                        <p className="text-slate-500 text-[11px] leading-relaxed">{camp.description}</p>
                      </div>

                      {/* Display custom benefits & advantages if available */}
                      {((camp.advantages && camp.advantages.length > 0) || (camp.benefits && camp.benefits.length > 0)) && (
                        <div className="text-[10px] bg-white border border-slate-150 rounded-xl p-3 space-y-2">
                          {camp.benefits && camp.benefits.length > 0 && (
                            <div>
                              <span className="text-[8.5px] font-bold text-slate-400 uppercase tracking-wider block">Ventajas:</span>
                              <div className="flex flex-wrap gap-1 mt-0.5">
                                {camp.benefits.map((b, i) => (
                                  <span key={i} className="bg-slate-100 text-slate-750 border px-1.5 py-0.5 rounded text-[9.5px]">⭐ {b}</span>
                                ))}
                              </div>
                            </div>
                          )}
                          {camp.advantages && camp.advantages.length > 0 && (
                            <div>
                              <span className="text-[8.5px] font-bold text-slate-400 uppercase tracking-wider block">Beneficios Técnicos:</span>
                              <div className="flex flex-wrap gap-1 mt-0.5">
                                {camp.advantages.map((a, i) => (
                                  <span key={i} className="bg-indigo-50/60 text-indigo-850 border border-indigo-100 px-1.5 py-0.5 rounded text-[9.5px]">✓ {a}</span>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      )}

                      {/* Included modules tags with detailed pricing breakdown per module */}
                      <div className="border-t border-slate-200/60 pt-3">
                        <span className="text-[9.5px] font-bold text-slate-450 uppercase block mb-1.5">Módulos Habilitados y Valores Individuales:</span>
                        <div className="flex flex-wrap gap-1.5">
                          {SAAS_MODULES_LIST.filter(m => (camp.modulePrices && camp.modulePrices[m.id] > 0)).map(m => {
                            const modVal = camp.modulePrices?.[m.id] || 0;
                            const baseVal = camp.moduleBasePrices?.[m.id];
                            const disc = camp.moduleDiscounts?.[m.id];
                            return (
                              <span key={m.id} className="bg-emerald-50 text-emerald-800 text-[9px] font-bold px-1.5 py-0.5 rounded-md border border-emerald-150 flex items-center gap-1">
                                <span>✓ {m.name}</span>
                                {disc !== undefined && disc > 0 ? (
                                  <span className="bg-rose-100 text-rose-800 text-[8px] font-mono font-black px-1 rounded-sm">
                                    -{disc}%
                                  </span>
                                ) : null}
                                <span className="bg-white border text-emerald-950 font-mono text-[8.5px] px-1 rounded-sm flex items-center">
                                  {baseVal !== undefined && baseVal > modVal ? (
                                    <span className="line-through text-slate-400 mr-1">{baseVal.toFixed(1)}</span>
                                  ) : null}
                                  {modVal.toFixed(1)} UF
                                </span>
                              </span>
                            );
                          })}
                        </div>
                      </div>

                      {/* Main Price Box */}
                      <div className="bg-white p-3.5 rounded-xl border border-slate-200/80 flex items-center justify-between">
                        <div>
                          <span className="text-[9px] text-slate-400 uppercase tracking-wider block">Valor Mensual Base</span>
                          <span className="text-base font-black text-slate-800 font-mono">{monthlyUF.toFixed(1)} UF/mes</span>
                          <span className="text-[10px] text-slate-450 block font-mono">~${Math.round(monthlyUF * UF_VALUE_CLP).toLocaleString('es-CL')} CLP</span>
                        </div>
                        <div className="text-right border-l pl-4 border-slate-150">
                          <span className="text-[9px] text-slate-400 uppercase tracking-wider block">Valor Anual Total (12m)</span>
                          <span className="text-sm font-extrabold text-indigo-700 font-mono">{annualUF.toFixed(1)} UF/año</span>
                          <span className="text-[10px] text-slate-450 block font-mono">~${Math.round(annualUF * UF_VALUE_CLP).toLocaleString('es-CL')} CLP</span>
                        </div>
                      </div>

                      {/* Interactive pr-calculation render */}
                      <PlanProRatingSimulator />

                      {/* Quick customization actions: Edit, Delete, Toggle Active */}
                      <div className="flex justify-end gap-2 border-t pt-3 mt-1 flex-wrap">
                        <button
                          type="button"
                          onClick={() => {
                            const updatedCamp = { ...camp, isActive: !camp.isActive };
                            onSaveCampaign(updatedCamp);
                            showToast(`✓ Plan [${camp.name}] ${updatedCamp.isActive ? 'activado' : 'desactivado'} con éxito.`, 'success');
                          }}
                          className={`rounded-lg px-2.5 py-1 text-[11px] font-bold border transition-colors cursor-pointer ${
                            camp.isActive 
                              ? 'bg-emerald-50 hover:bg-emerald-100 border-emerald-200 text-emerald-700' 
                              : 'bg-slate-100 hover:bg-slate-200 border-slate-300 text-slate-600'
                          }`}
                        >
                          {camp.isActive ? '● Activo' : '○ Inactivo'}
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setEditingCampId(camp.id);
                            setNewCampId(camp.id);
                            setNewCampName(camp.name);
                            setNewCampDesc(camp.description);
                            setNewCampAdvantages(camp.advantages ? camp.advantages.join(', ') : '');
                            setNewCampBenefits(camp.benefits ? camp.benefits.join(', ') : '');
                            setNewPlanPriceUF(monthlyUF);
                            
                            const selectedMods = Object.keys(camp.modulePrices || {}).filter(k => (camp.modulePrices?.[k] || 0) > 0);
                            setNewPlanSelectedModules(selectedMods);
                            
                            // Load prices, base prices, and discounts
                            const loadedPrices = { ...newCampModulePrices };
                            const loadedBasePrices = { ...newCampModuleBasePrices };
                            const loadedDiscounts = { ...newCampModuleDiscounts };

                            SAAS_MODULES_LIST.forEach(m => {
                              loadedBasePrices[m.id] = camp.moduleBasePrices?.[m.id] !== undefined ? camp.moduleBasePrices[m.id] : (camp.modulePrices?.[m.id] || 1.2);
                              loadedDiscounts[m.id] = camp.moduleDiscounts?.[m.id] !== undefined ? camp.moduleDiscounts[m.id] : 0;
                              loadedPrices[m.id] = camp.modulePrices?.[m.id] !== undefined ? camp.modulePrices[m.id] : Number((loadedBasePrices[m.id] * (1 - loadedDiscounts[m.id] / 100)).toFixed(2));
                            });

                            setNewCampModulePrices(loadedPrices);
                            setNewCampModuleBasePrices(loadedBasePrices);
                            setNewCampModuleDiscounts(loadedDiscounts);

                            const loadedPlanDiscount = selectedMods.length > 0 ? (camp.moduleDiscounts?.[selectedMods[0]] || 0) : 0;
                            setNewCampPlanDiscount(loadedPlanDiscount);

                            setNewCampIsRecommended(!!camp.isRecommended);
                            setAutoCalcTotalFromModules(true); // Load with auto calculation active as we have base + discounts setup
                            
                            setShowAddCampaignForm(true);
                            window.scrollTo({ top: 0, behavior: 'smooth' });
                          }}
                          className="bg-slate-100 hover:bg-slate-200 border border-slate-300 rounded-lg px-2.5 py-1 text-[11px] font-bold text-slate-700 flex items-center gap-1 transition-colors cursor-pointer"
                        >
                          ✏️ Editar Plan
                        </button>
                        
                        <button
                          type="button"
                          onClick={() => {
                            if (confirm(`¿Está seguro de que desea eliminar permanentemente el plan [${camp.name}]? Esta acción ya no lo mostrará en el cotizador.`)) {
                              if (onDeleteCampaign) {
                                onDeleteCampaign(camp.id);
                                showToast(`✓ Plan [${camp.name}] eliminado.`, 'success');
                              } else {
                                onSaveCampaign({ ...camp, isActive: false });
                                showToast(`✓ Plan [${camp.name}] desactivado.`, 'success');
                              }
                            }
                          }}
                          className="bg-red-50 hover:bg-red-100 border border-red-200 text-red-700 rounded-lg px-2.5 py-1 text-[11px] font-bold flex items-center gap-1 transition-colors cursor-pointer"
                        >
                          🗑️ Eliminar
                        </button>
                      </div>

                    </div>
                  );
                })}
              </div>
            </div>
          </div>



          </div>
        )}

        {/* 📝 SaaS Invoice Module Panel */}
        {activeSubTab === 'facturas-saas' && (
          <div className="space-y-6 animate-fade-in text-left">
            <div className="bg-white p-6 rounded-2xl border border-slate-100 space-y-4 shadow-sm">
              <div className="flex justify-between items-center border-b pb-3 flex-wrap gap-2">
                <div>
                  <h3 className="font-bold text-slate-900 text-sm">Facturación SaaS y Documentos Cobro de Establecimientos</h3>
                  <p className="text-slate-400 text-[11px]">Gestione folios, calcule proporcional IVA (19%) sobre módulo, envíe DTE oficial a Sostenedor.</p>
                </div>
                <button
                  onClick={() => setShowInvoiceForm(!showInvoiceForm)}
                  className="bg-emerald-605 hover:bg-emerald-700 bg-emerald-600 text-white text-xs font-bold px-3 py-1.5 rounded-xl flex items-center shadow-xs transition-colors cursor-pointer"
                >
                  <Plus className="w-4 h-4 mr-1" /> Emitir Factura de Cobro
                </button>
              </div>

              {/* Collapsible Invoice Generation Form */}
              {showInvoiceForm && (
                <form 
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!invSchoolId) {
                      alert('Seleccione un establecimiento para emitir el cobro');
                      return;
                    }
                    const targetSc = schools.find(s => s.id === invSchoolId);
                    if (!targetSc) return;

                    const base = Number(invBase);
                    const iva = Math.round(base * 0.19);
                    const total = base + iva;
                    const nextId = `FAC-${Math.floor(2887 + Math.random() * 1000)}`;

                    const newInvoice = {
                      id: nextId,
                      schoolName: targetSc.name,
                      studentsCount: targetSc.studentsCount || 120,
                      period: invPeriod,
                      baseAmountClp: base,
                      ivaAmountClp: iva,
                      totalAmountClp: total,
                      status: invStatus,
                      createdAt: new Date().toISOString().split('T')[0]
                    };

                    setSaasInvoices([newInvoice, ...saasInvoices]);
                    setShowInvoiceForm(false);
                    alert(`✓ Factura Electrónica ${nextId} emitida provisionalmente por cobro ${invPeriod}.`);
                  }}
                  className="bg-slate-50 border rounded-xl p-4 text-xs space-y-4"
                >
                  <h4 className="font-extrabold text-slate-800">Generar Documento de Cobro Exento/Afecto</h4>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-slate-500 font-bold mb-1">Cliente Establecimiento *</label>
                      <select 
                        required 
                        value={invSchoolId} 
                        onChange={e => {
                          setInvSchoolId(e.target.value);
                          const sc = schools.find(s => s.id === e.target.value);
                          if (sc) setInvBase(sc.monthlyFee);
                        }}
                        className="w-full bg-white border rounded p-2"
                      >
                        <option value="">-- Seleccione Colegio --</option>
                        {schools.map(s => (
                          <option key={s.id} value={s.id}>{s.name} (RBD: {s.rbd || 'Sin RBD'})</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-slate-500 font-bold mb-1">Periodo de Cobro *</label>
                      <input 
                        type="text" 
                        required 
                        placeholder="Ej: Junio 2026" 
                        value={invPeriod} 
                        onChange={e => setInvPeriod(e.target.value)}
                        className="w-full bg-white border rounded p-2"
                      />
                    </div>

                    <div>
                      <label className="block text-slate-500 font-bold mb-1">Monto Neto Base (CLP) *</label>
                      <input 
                        type="number" 
                        required 
                        value={invBase} 
                        onChange={e => setInvBase(Number(e.target.value))}
                        className="w-full bg-white border rounded p-2 font-mono font-bold"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 border-t pt-2 mt-2">
                    <div className="p-2 bg-white rounded border">
                      <span className="text-slate-400 font-medium block">Cálculo Prop. IVA (19%)</span>
                      <span className="text-xs font-mono font-bold block text-slate-800">${Math.round(invBase * 0.19).toLocaleString('es-CL')} CLP</span>
                    </div>
                    <div className="p-2 bg-white rounded border">
                      <span className="text-slate-400 font-medium block">Monto Consolidado Total</span>
                      <span className="text-sm font-mono font-black block text-indigo-600">${Math.round(invBase * 1.19).toLocaleString('es-CL')} CLP</span>
                    </div>
                    <div>
                      <label className="block text-slate-500 font-bold mb-1">Estado Transacción</label>
                      <select 
                        value={invStatus} 
                        onChange={e => setInvStatus(e.target.value as any)}
                        className="w-full bg-white border rounded p-2"
                      >
                        <option value="Borrador">Borrador de Trabajo</option>
                        <option value="Enviada">Enviada por Correo</option>
                        <option value="Pagada">Conciliada y Pagada</option>
                      </select>
                    </div>
                  </div>

                  <div className="flex justify-end space-x-2 pt-2 border-t">
                    <button 
                      type="button" 
                      onClick={() => setShowInvoiceForm(false)}
                      className="px-3.5 py-1.5 bg-slate-200 rounded-lg font-bold"
                    >
                      Cancelar
                    </button>
                    <button 
                      type="submit" 
                      className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-extrabold shadow-sm cursor-pointer"
                    >
                      ✓ Emitir DTE
                    </button>
                  </div>
                </form>
              )}

              {/* Invoice Table list */}
              <div className="overflow-x-auto border rounded-xl bg-slate-50/20">
                <table className="w-full text-xs font-sans text-left">
                  <thead className="bg-slate-100 text-slate-550 border-b uppercase text-[10px] tracking-wider select-none">
                    <tr>
                      <th className="p-3">Folio ID</th>
                      <th className="p-3">Establecimiento</th>
                      <th className="p-3">Alumnos</th>
                      <th className="p-3">Periodo</th>
                      <th className="p-3">Monto Neto</th>
                      <th className="p-3 font-mono">IVA (19%)</th>
                      <th className="p-3 font-bold">Total CLP</th>
                      <th className="p-3 text-center">Estado</th>
                      <th className="p-3 text-center">Acciones</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y font-medium text-slate-700 bg-white">
                    {saasInvoices.map((inv) => (
                      <tr key={inv.id} className="hover:bg-slate-50">
                        <td className="p-3 font-mono font-bold text-slate-900">{inv.id}</td>
                        <td className="p-3 font-bold">{inv.schoolName}</td>
                        <td className="p-3 text-slate-400">{inv.studentsCount} matriculados</td>
                        <td className="p-3 text-slate-600">{inv.period}</td>
                        <td className="p-3 text-slate-500 font-mono">${inv.baseAmountClp.toLocaleString('es-CL')}</td>
                        <td className="p-3 text-[10px] text-slate-400 font-mono">${inv.ivaAmountClp.toLocaleString('es-CL')}</td>
                        <td className="p-3 font-black text-indigo-705 font-mono">${inv.totalAmountClp.toLocaleString('es-CL')}</td>
                        <td className="p-3 text-center">
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            inv.status === 'Pagada' 
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-250'
                              : inv.status === 'Enviada'
                              ? 'bg-amber-50 text-amber-700 border border-amber-250'
                              : 'bg-slate-100 text-slate-600 border border-slate-200'
                          }`}>
                            {inv.status}
                          </span>
                        </td>
                        <td className="p-3">
                          <div className="flex justify-center gap-1.5">
                            <button
                              onClick={() => {
                                alert(`✓ Factura [${inv.id}]: Enlace XML/PDF enviado correctamente al correo del Sostenedor.`);
                                setSaasInvoices(saasInvoices.map(i => i.id === inv.id ? { ...i, status: 'Enviada' } : i));
                              }}
                              title="Enviar por Correo XML Factura Exenta/Afecta"
                              className="bg-indigo-50 border border-indigo-200 text-indigo-600 px-2 py-1 rounded text-[10px] hover:bg-indigo-100 transition-all font-bold cursor-pointer"
                            >
                              ✉ Enviar Correo
                            </button>
                            <button
                              onClick={() => {
                                alert(`Simulando impresión de Factura de Venta Exenta/Afecta Nº ${inv.id} para ${inv.schoolName}.`);
                              }}
                              className="bg-slate-50 border hover:bg-slate-100 text-slate-650 px-2 py-1 rounded text-[10px] transition-all font-semibold font-mono"
                            >
                              🖨 Imprimir
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* 🎫 SaaS Support Management Panel */}
        {activeSubTab === 'mensajeria-soporte' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch animate-fade-in text-left">
            
            {/* List of Tickets - Left Side (col span 4) */}
            <div className="lg:col-span-4 bg-white p-4 rounded-2xl border border-slate-100 shadow-sm flex flex-col space-y-3">
              <div className="border-b pb-2 select-none">
                <h4 className="font-bold text-slate-900 text-xs">Bandeja Oficial Soporte</h4>
                <p className="text-slate-400 text-[10px]">Interactúe y resuelva incidencias en tiempo real con sus directores clientes.</p>
              </div>

              <div className="space-y-2 overflow-y-auto max-h-[36rem]">
                {supportTickets.map((t) => {
                  const isActive = t.id === activeSupportTicketId;
                  const lastMessage = t.messages[t.messages.length - 1];
                  return (
                    <div
                      key={t.id}
                      onClick={() => setActiveSupportTicketId(t.id)}
                      className={`p-3 rounded-xl border transition-all cursor-pointer text-left ${
                        isActive
                          ? 'bg-slate-900 text-white border-slate-900'
                          : 'bg-slate-50 border-slate-150 hover:bg-slate-100'
                      }`}
                    >
                      <div className="flex justify-between items-center mb-1">
                        <span className="text-[9px] font-mono font-bold opacity-60">ID: {t.id}</span>
                        <span className={`px-1.5 py-0.2 rounded text-[9px] font-bold ${
                          t.status === 'Abierto'
                            ? 'bg-rose-100 text-rose-700'
                            : 'bg-emerald-100 text-emerald-700'
                        }`}>
                          {t.status}
                        </span>
                      </div>
                      <h5 className="font-extrabold text-[11.5px] truncate leading-tight">{t.subject}</h5>
                      <p className={`text-[10px] truncate mt-1 ${isActive ? 'text-slate-350' : 'text-slate-400'}`}>
                        {t.schoolName}
                      </p>
                      
                      {t.assignedTo && (
                        <div className={`text-[9px] font-bold mt-1 inline-flex items-center gap-1 px-1.5 py-0.5 rounded ${
                          isActive ? 'bg-white/10 text-amber-300' : 'bg-slate-100 text-slate-700'
                        }`}>
                          👤 {t.assignedTo.includes('CEO') ? '👑 ' : '🛠️ '}{t.assignedTo}
                        </div>
                      )}

                      {t.survey && t.survey.rating && (
                        <div className={`text-[9px] font-extrabold mt-1 ml-1.5 inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded ${
                          isActive ? 'bg-amber-500/25 text-amber-300' : 'bg-amber-100 text-amber-800'
                        }`} title={`Comentario: ${t.survey.comment || 'Sin comentario'}`}>
                          ⭐️ {t.survey.rating}/5 {t.survey.comment ? '💬' : ''}
                        </div>
                      )}

                      {t.advancedFollowup && t.advancedFollowup.active && (
                        <div className={`text-[9px] font-extrabold mt-1 ml-1.5 inline-flex items-center gap-1 px-1.5 py-0.5 rounded ${
                          isActive ? 'bg-violet-600 text-white animate-pulse' : 'bg-violet-100 text-violet-800'
                        }`} title={`Seguimiento avanzado: ${t.advancedFollowup.topic}`}>
                          📅 {t.advancedFollowup.type === 'Meet' ? 'Meet' : 'Email'}
                        </div>
                      )}

                      <div className={`text-[10px] italic mt-1.5 p-1 bg-black/5 rounded ${isActive ? 'text-slate-200' : 'text-slate-650'}`}>
                        &quot;{lastMessage?.content}&quot;
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Conversation detail - Right Side (col span 8) */}
            <div className="lg:col-span-8 bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex flex-col justify-between space-y-4">
              {(() => {
                const currentTicket = supportTickets.find(t => t.id === activeSupportTicketId);
                if (!currentTicket) {
                  return (
                    <div className="h-full flex items-center justify-center text-slate-400 text-xs italic">
                      Seleccione una conversación de soporte para responder.
                    </div>
                  );
                }

                return (
                  <>
                    {/* Header */}
                    <div className="border-b pb-3 flex justify-between items-center select-none">
                      <div>
                        <span className="text-[10px] text-indigo-600 font-extrabold uppercase tracking-wide">Módulo Central de Soporte ZenClass</span>
                        <h4 className="font-extrabold text-slate-900 text-sm">{currentTicket.subject}</h4>
                        <div className="flex gap-2 flex-wrap items-center text-[10px] text-slate-400 mt-1">
                          <span>Establecimiento: <strong>{currentTicket.schoolName}</strong></span>
                          <span>•</span>
                          <span>Categoría: <strong className="text-slate-600">{currentTicket.category}</strong></span>
                          {currentTicket.assignedTo && (
                            <>
                              <span>•</span>
                              <span className="text-violet-750 text-violet-700 font-extrabold bg-violet-50 px-2 py-0.5 rounded border border-violet-100 flex items-center gap-1">
                                👤 {currentTicket.assignedTo.includes('CEO') ? '👑 ' : '🛠️ '}{currentTicket.assignedTo}
                              </span>
                            </>
                          )}
                        </div>
                      </div>
                      <span className={`px-2 py-0.5 rounded font-bold text-xs ${
                        currentTicket.status === 'Abierto' ? 'bg-red-50 text-red-700 border border-red-200' : 'bg-emerald-50 text-emerald-700'
                      }`}>
                        {currentTicket.status}
                      </span>
                    </div>

                    {/* Messages Body */}
                    <div className="flex-1 bg-slate-50/50 p-4 rounded-xl border border-dotted min-h-[16rem] max-h-[22rem] overflow-y-auto space-y-3">
                      {currentTicket.messages.map((m: any, idx: number) => {
                        const isSaaS = m.sender === 'SaaSAdmin';
                        return (
                          <div
                            key={idx}
                            className={`flex flex-col max-w-[85%] ${
                              isSaaS ? 'ml-auto text-right items-end' : 'mr-auto text-left items-start'
                            }`}
                          >
                            <span className="text-[9px] text-slate-400 font-bold mb-0.5">
                              {isSaaS ? '💼 ZenClass SaaS Admin' : `🏫 Representante de ${currentTicket.schoolName}`}
                            </span>
                            <div
                              className={`p-2.5 rounded-2xl text-xs leading-normal ${
                                isSaaS
                                  ? 'bg-slate-900 text-white rounded-tr-none'
                                  : 'bg-white text-slate-800 border rounded-tl-none shadow-3xs'
                              }`}
                            >
                              {m.content}
                            </div>
                            <span className="text-[8px] text-slate-400 font-mono mt-0.5">{m.timestamp}</span>
                          </div>
                        );
                      })}
                    </div>

                    {/* Retroalimentación de Encuestas / Encuesta del Cliente if present */}
                    {currentTicket.survey && (
                      <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl flex items-start gap-2 text-left animate-fade-in">
                        <span className="text-xl">⭐️</span>
                        <div className="text-xs leading-normal">
                          <p className="font-extrabold text-amber-900">Encuesta de Satisfacción Recibida del Colegio</p>
                          <div className="flex gap-1.5 items-center my-0.5">
                            <span className="text-amber-600 font-extrabold font-mono text-[11px]">
                              Calificación: {Array.from({ length: currentTicket.survey.rating }).map((_, i) => '★').join('')} ({currentTicket.survey.rating}/5)
                            </span>
                            <span className="text-slate-400 text-[9px]">•</span>
                            <span className="text-slate-505 text-[9px]">{currentTicket.survey.completedAt}</span>
                          </div>
                          {currentTicket.survey.comment ? (
                            <p className="text-slate-705 italic bg-white/60 p-1.5 rounded border border-amber-100 mt-1">
                              &quot;{currentTicket.survey.comment}&quot;
                            </p>
                          ) : (
                            <p className="text-slate-400 italic mt-1 font-medium">Sin comentarios extra por parte del usuario.</p>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Mesa de Seguimiento Avanzado & Derivación a Experto */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* Left Column: Mesa de Seguimiento Avanzado */}
                      <div className="p-3 bg-violet-50/75 border border-violet-100 rounded-xl space-y-2 text-left select-none">
                        {currentTicket.advancedFollowup && currentTicket.advancedFollowup.active ? (
                          <div className="space-y-2">
                            <div className="flex justify-between items-center">
                              <span className="text-[10px] text-violet-700 font-extrabold uppercase tracking-widest flex items-center gap-1">
                                <span className="w-2 h-2 rounded-full bg-violet-600 animate-ping" />
                                📅 Seguimiento Avanzado Activo
                              </span>
                              <button
                                type="button"
                                onClick={() => {
                                  const updated = supportTickets.map(t => {
                                    if (t.id === currentTicket.id) {
                                      return {
                                        ...t,
                                        advancedFollowup: { ...t.advancedFollowup, active: false }
                                      };
                                    }
                                    return t;
                                  });
                                  setSupportTickets(updated);
                                  window.dispatchEvent(new CustomEvent('app-data-saved', { detail: { key: 'school_saas_support_tickets' } }));
                                  alert('✓ Seguimiento avanzado desactivado.');
                                }}
                                className="text-[9px] font-bold text-rose-600 hover:underline hover:text-rose-800 cursor-pointer"
                              >
                                Finalizar Seguimiento
                              </button>
                            </div>
                            
                            <div className="p-2.5 bg-white border border-violet-100 rounded-lg text-xs space-y-1 shadow-3xs">
                              <p className="font-extrabold text-slate-800 text-[12px]">{currentTicket.advancedFollowup.topic}</p>
                              <div className="grid grid-cols-2 gap-2 text-[10px] text-slate-500 pt-1">
                                <div>
                                  📌 Tipo: <strong className="text-slate-700">{currentTicket.advancedFollowup.type === 'Meet' ? '💻 Reunión Google Meet' : '📬 Correo Electrónico'}</strong>
                                </div>
                                <div>
                                  ⏰ Agendado: <strong className="text-slate-700">{currentTicket.advancedFollowup.date} a las {currentTicket.advancedFollowup.time}</strong>
                                </div>
                              </div>
                              {currentTicket.advancedFollowup.type === 'Meet' && (
                                <div className="pt-1">
                                  <a 
                                    href={currentTicket.advancedFollowup.meetLink} 
                                    target="_blank" 
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1 text-[10px] font-black text-indigo-700 hover:underline bg-indigo-50 px-2 py-0.5 rounded border border-indigo-150"
                                  >
                                    🔗 Enlace de Meet: {currentTicket.advancedFollowup.meetLink}
                                  </a>
                                </div>
                              )}
                              {currentTicket.advancedFollowup.details && (
                                <p className="text-[10.5px] text-slate-600 italic bg-slate-50 p-1.5 rounded border border-slate-200 mt-1.5">
                                  Nota: {currentTicket.advancedFollowup.details}
                                </p>
                              )}
                            </div>
                          </div>
                        ) : (
                          <div>
                            {showAdvancedFormForTicketId !== currentTicket.id ? (
                              <div className="flex justify-between items-center h-full min-h-[4rem]">
                                <div className="space-y-1 pr-2">
                                  <p className="text-[11px] font-extrabold text-violet-900 uppercase">📅 Seguimiento Avanzado</p>
                                  <p className="text-[9.5px] text-slate-500 leading-tight">¿Requiere agendar una reunión o enviar una minuta?</p>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setShowAdvancedFormForTicketId(currentTicket.id);
                                    setFollowupTopic(`Coordinación técnica ZenClass - ${currentTicket.subject}`);
                                  }}
                                  className="px-2.5 py-1.5 bg-violet-600 hover:bg-violet-750 text-white rounded-lg text-[10.5px] font-extrabold cursor-pointer transition-colors flex items-center gap-1 shadow-3xs shrink-0"
                                >
                                  📅 Programar
                                </button>
                              </div>
                            ) : (
                              <div className="space-y-2.5 p-1 animate-fade-in text-[10.5px]">
                                <p className="text-[10px] text-violet-800 font-extrabold uppercase tracking-wide">
                                  ⚙️ Registrar Seguimiento Técnico Avanzado
                                </p>
                                
                                <div className="grid grid-cols-2 gap-2">
                                  <div>
                                    <label className="block text-[9px] font-bold text-slate-500 mb-0.5">Canal</label>
                                    <select
                                      value={followupType}
                                      onChange={e => setFollowupType(e.target.value as 'Meet' | 'Email')}
                                      className="w-full bg-white border p-1 rounded text-[10.5px] font-bold outline-none"
                                    >
                                      <option value="Meet">💻 Google Meet</option>
                                      <option value="Email">📬 Correo Electrónico</option>
                                    </select>
                                  </div>
                                  
                                  <div>
                                    <label className="block text-[9px] font-bold text-slate-500 mb-0.5">Propósito</label>
                                    <input
                                      type="text"
                                      value={followupTopic}
                                      onChange={e => setFollowupTopic(e.target.value)}
                                      className="w-full bg-white border p-1 rounded text-[10.5px] font-bold outline-none"
                                    />
                                  </div>
                                </div>

                                <div className="grid grid-cols-3 gap-1.5">
                                  <div>
                                    <label className="block text-[9px] font-bold text-slate-500 mb-0.5 font-mono">Fecha</label>
                                    <input
                                      type="date"
                                      value={followupDate}
                                      onChange={e => setFollowupDate(e.target.value)}
                                      className="w-full bg-white border p-1 rounded text-[10px] outline-none"
                                    />
                                  </div>

                                  <div>
                                    <label className="block text-[9px] font-bold text-slate-500 mb-0.5 font-mono">Hora</label>
                                    <input
                                      type="time"
                                      value={followupTime}
                                      onChange={e => setFollowupTime(e.target.value)}
                                      className="w-full bg-white border p-1 rounded text-[10px] outline-none"
                                    />
                                  </div>

                                  <div>
                                    <label className="block text-[9px] font-bold text-slate-500 mb-0.5 font-mono">
                                      Enlace
                                    </label>
                                    <input
                                      type="text"
                                      value={followupType === 'Meet' ? followupMeetLink : 'Por correo'}
                                      disabled={followupType !== 'Meet'}
                                      onChange={e => setFollowupMeetLink(e.target.value)}
                                      className="w-full bg-white disabled:bg-slate-100 border p-1 rounded text-[10px]"
                                    />
                                  </div>
                                </div>

                                <div>
                                  <label className="block text-[9px] font-bold text-slate-500 mb-0.5">Observaciones</label>
                                  <textarea
                                    rows={1}
                                    placeholder="Detalle instrucciones de preparación..."
                                    value={followupDetails}
                                    onChange={e => setFollowupDetails(e.target.value)}
                                    className="w-full bg-white border p-1 rounded text-[10px] focus:outline-none"
                                  />
                                </div>

                                <div className="flex justify-end gap-2 pt-1 border-t border-indigo-100/50">
                                  <button
                                    type="button"
                                    onClick={() => setShowAdvancedFormForTicketId(null)}
                                    className="px-2 py-1 bg-slate-200 text-slate-700 text-[9.5px] font-bold rounded hover:bg-slate-300 transition-colors cursor-pointer"
                                  >
                                    Cancelar
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const timestamp = new Date().toISOString().replace('T', ' ').substring(0, 16);
                                      
                                      const systemMessageText = followupType === 'Meet' 
                                        ? `📢 SEGUIMIENTO TÉCNICO INICIADO - AGENDA DE REUNIÓN:\n\nEstimado Director, se ha programado una sesión avanzada para re-evaluar y resolver tu caso vía **Google Meet**:\n\n📅 Fecha: ${followupDate}\n⏰ Hora: ${followupTime} hrs Chile\n📺 Propósito: ${followupTopic}\n📝 Nota previa: ${followupDetails || 'Traer dudas preparadas.'}\n\n👉 Accede a la reunión pinchando aquí: ${followupMeetLink}`
                                        : `📢 SEGUIMIENTO TÉCNICO CANALIZADO VÍA CORREO ELECTRÓNICO:\n\nEstimado Director, se ha derivado tu caso a canales de comunicación offline para resolver mediante el envío de manuales y correos detallados de soporte:\n\n📧 Cuenta de seguimiento: soporte@zenclass.cl\n📅 Fecha estimada de resolución: ${followupDate}\n📝 Asunto: ${followupTopic}\n\nPor favor, mantén tu bandeja institucional atenta a nuestras notificaciones.`;

                                      const updated = supportTickets.map(t => {
                                        if (t.id === currentTicket.id) {
                                          return {
                                            ...t,
                                            advancedFollowup: {
                                              active: true,
                                              type: followupType,
                                              topic: followupTopic,
                                              date: followupDate,
                                              time: followupTime,
                                              meetLink: followupMeetLink,
                                              details: followupDetails
                                            },
                                            messages: [
                                              ...t.messages,
                                              {
                                                sender: 'SaaSAdmin',
                                                content: systemMessageText,
                                                timestamp: timestamp
                                              }
                                            ]
                                          };
                                        }
                                        return t;
                                      });

                                      setSupportTickets(updated);
                                      setShowAdvancedFormForTicketId(null);
                                      setFollowupDetails('');
                                      window.dispatchEvent(new CustomEvent('app-data-saved', { detail: { key: 'school_saas_support_tickets' } }));
                                      alert('✓ Mesa de seguimiento avanzado activada con éxito. Se ha enviado la notificación por chat.');
                                    }}
                                    className="px-2.5 py-1 bg-violet-600 hover:bg-violet-750 text-white text-[9.5px] font-bold rounded shadow-xs transition-colors cursor-pointer"
                                  >
                                    ☑️ Agendar & Notificar
                                  </button>
                                </div>
                              </div>
                            )}
                          </div>
                        )}
                      </div>

                      {/* Right Column: Derivar a Experto en Línea */}
                      <div className="p-3 bg-emerald-50/50 border border-emerald-150 rounded-xl space-y-2 text-left select-none flex flex-col justify-between">
                        <div>
                          <div className="flex justify-between items-center">
                            <span className="text-[10px] text-emerald-800 font-extrabold uppercase tracking-widest flex items-center gap-1">
                              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                              ⚡ Derivar Caso a Experto en Línea
                            </span>
                          </div>
                          <p className="text-[9.5px] text-slate-500 mt-1 leading-normal">
                            Asigne esta solicitud en tiempo real a uno de nuestros analistas activos con inicio de sesión activa experta.
                          </p>

                          <div className="pt-2">
                            <label className="block text-[9px] font-bold text-slate-500 mb-0.5">Especialista de Turno</label>
                            <select
                              value={selectedEscalationWorkerId}
                              onChange={e => setSelectedEscalationWorkerId(e.target.value)}
                              className="w-full bg-white border border-slate-205 p-1 rounded text-[11px] font-semibold focus:outline-none focus:ring-1 focus:ring-emerald-500 cursor-pointer"
                            >
                              <option value="">-- Seleccionar Especialista --</option>
                              {workers
                                .filter(w => (w.role === 'Soporte' || w.role === 'SaaSAdmin') && w.id !== 'WRK-PABLO')
                                .map(w => {
                                  const isOnline = onlineSupportWorkerIds.includes(w.id);
                                  return (
                                    <option key={w.id} value={w.id} disabled={!isOnline}>
                                      {isOnline ? '🟢' : '🔴'} {w.name} - {w.position || 'Soporte'} {!isOnline ? '(Desconectado)' : ''}
                                    </option>
                                  );
                                })
                              }
                            </select>
                          </div>
                        </div>

                        <div className="pt-2">
                          <button
                            type="button"
                            disabled={!selectedEscalationWorkerId}
                            onClick={() => {
                              const expert = workers.find(w => w.id === selectedEscalationWorkerId);
                              if (!expert) return;

                              const timestamp = new Date().toISOString().replace('T', ' ').substring(0, 16);
                              const systemMessageText = `🔄 TRASLADO DE CASO A ESPECIALISTA EN LÍNEA:\n\nEstimado usuario, este caso de soporte técnico ha sido transferido en tiempo real al experto asignado en línea:\n\n👤 **${expert.name}**\n💼 *Cargo: ${expert.position || 'Especialista en Módulo'}*\n\nEl especialista revisará la consulta de inmediato para continuar con los protocolos de resolución ERP.`;

                              const updated = supportTickets.map(t => {
                                if (t.id === currentTicket.id) {
                                  return {
                                    ...t,
                                    assignedTo: expert.name,
                                    messages: [
                                      ...t.messages,
                                      {
                                        sender: 'SaaSAdmin',
                                        content: systemMessageText,
                                        timestamp: timestamp
                                      }
                                    ]
                                  };
                                }
                                return t;
                              });

                              setSupportTickets(updated);
                              setSelectedEscalationWorkerId('');
                              window.dispatchEvent(new CustomEvent('app-data-saved', { detail: { key: 'school_saas_support_tickets' } }));
                              alert(`✓ Caso reasignado con éxito a ${expert.name}. Se ha publicado el evento de notificación en el chat.`);
                            }}
                            className="w-full py-1 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 disabled:pointer-events-none text-white text-[10px] font-black rounded shadow-3xs cursor-pointer transition-all flex items-center justify-center gap-1 uppercase tracking-wider"
                          >
                            🚀 Confirmar Derivación
                          </button>

                          {/* Simulation Helpers directly inside the box */}
                          <div className="pt-2 border-t border-emerald-100 mt-2">
                            <span className="block text-[8px] text-emerald-800 font-extrabold uppercase tracking-wide leading-none mb-1">
                              🛠️ Simular Conexión (SLA 24/7):
                            </span>
                            <div className="flex flex-wrap gap-1">
                              {workers
                                .filter(w => (w.role === 'Soporte' || w.role === 'SaaSAdmin') && w.id !== 'WRK-PABLO')
                                .map(w => {
                                  const isOnline = onlineSupportWorkerIds.includes(w.id);
                                  return (
                                    <button
                                      key={w.id}
                                      type="button"
                                      onClick={() => handleToggleOnlineWorkerLocal(w.id)}
                                      className={`text-[8px] px-1 py-0.2 rounded border transition-colors cursor-pointer flex items-center gap-0.5 leading-none ${
                                        isOnline 
                                          ? 'bg-emerald-100 text-emerald-800 border-emerald-300 font-mono font-bold' 
                                          : 'bg-slate-50 text-slate-500 border-slate-200 hover:bg-slate-100'
                                      }`}
                                    >
                                      {isOnline ? '🟢' : '🔴'} {w.name.split(' ')[0]}
                                    </button>
                                  );
                                })
                              }
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Footer Response input */}
                    <div className="border-t pt-3 space-y-3">
                      <textarea
                        rows={3}
                        placeholder={`Escriba una respuesta oficial de soporte para ${currentTicket.schoolName}...`}
                        value={supportReplyText}
                        onChange={e => setSupportReplyText(e.target.value)}
                        className="w-full bg-slate-100 border focus:bg-white p-2.5 rounded-xl text-xs focus:outline-none focus:border-indigo-550 border-slate-205"
                      />
                      <div className="flex justify-between items-center">
                        <span className="text-[10px] text-slate-400">
                          Acción de resolución: Marcada automáticamente como <strong className="text-slate-600">Respondido</strong>.
                        </span>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              const updated = supportTickets.map(t => {
                                if (t.id === currentTicket.id) {
                                  return { ...t, status: 'Cerrado' };
                                }
                                return t;
                              });
                              setSupportTickets(updated);
                              alert('✓ Ticket finalizado y archivado con éxito.');
                            }}
                            className="px-3.5 py-1.5 bg-slate-200 text-slate-705 text-xs font-bold rounded-lg hover:bg-slate-300 transition-colors cursor-pointer"
                          >
                            Cerrar Ticket Incidencia
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              if (!supportReplyText.trim()) return;
                              const updated = supportTickets.map(t => {
                                if (t.id === currentTicket.id) {
                                  return {
                                    ...t,
                                    status: 'Respondido',
                                    messages: [
                                      ...t.messages,
                                      {
                                        sender: 'SaaSAdmin',
                                        content: supportReplyText,
                                        timestamp: new Date().toISOString().replace('T', ' ').substring(0, 16)
                                      }
                                    ]
                                  };
                                }
                                return t;
                              });
                              setSupportTickets(updated);
                              setSupportReplyText('');
                              window.dispatchEvent(new CustomEvent('app-data-saved', { detail: { key: 'school_saas_support_tickets' } }));
                              alert('✉ Respuesta oficial enviada al buzón del Director del colegio.');
                            }}
                            className="px-5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-extrabold rounded-lg shadow-xs transition-colors cursor-pointer"
                          >
                            ✉ Responder Ticket
                          </button>
                        </div>
                      </div>
                    </div>
                  </>
                );
              })()}
            </div>
          </div>
        )}

        {/* 📝 Configuración de Contratos de Servicios Educacionales */}
        {activeSubTab === 'contratos' && (
          <div className="space-y-6 text-left animate-fade-in">
            <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm space-y-2">
              <span className="text-[10px] text-indigo-650 font-black uppercase tracking-wider">MÓDULO DE SOPORTE CENTRAL</span>
              <h3 className="text-base font-black text-slate-900 flex items-center gap-1.5">
                ✒️ Configuración de Contratos de Prestación de Servicios
              </h3>
              <p className="text-slate-500 text-xs leading-relaxed max-w-3xl">
                Configure el <strong>Acuerdo de Prestación de Servicios de Software ZenClass</strong>. Los clientes (colegios) deberán revisar y aceptar electrónicamente este contrato para activar sus módulos del ERP. La versión marcada como <strong>Activo</strong> está disponible para la firma digital de todos los establecimientos registrados.
              </p>
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => {
                    const newId = `CTR-2026-V${contractsList.length + 1}-${Math.floor(Math.random() * 100)}`;
                    const newContract = {
                      id: newId,
                      version: `${contractsList.length + 1}.0`,
                      title: `Acuerdo Global de Licencia y Servicios de Software ZenClass`,
                      content: `ACUERDO DE PRESTACIÓN DE SERVICIOS DE SOFTWARE ZENCLASS\n\nEntre ZenClass y el Establecimiento Educacional, se conviene:\n\nPRIMERO (Licencia): ZenClass otorga una licencia de uso no exclusivo para el software SaaS.\n\nSEGUNDO (Precios): El colegio acepta pagar las tarifas configuradas en el módulo de facturación.\n\nTERCERO (Vigencia): Vigente a partir de la firma digital.`,
                      status: 'Borrador',
                      createdAt: new Date().toLocaleDateString('es-CL'),
                      updatedAt: new Date().toLocaleDateString('es-CL')
                    };
                    const updatedList = [...contractsList, newContract];
                    setContractsList(updatedList);
                    localStorage.setItem('@saas-central-contracts', JSON.stringify(updatedList));
                    
                    setEditingContractId(newId);
                    setEditContractTitle(newContract.title);
                    setEditContractVersion(newContract.version);
                    setEditContractContent(newContract.content);
                    
                    alert(`✓ Nueva versión de borrador ${newId} creada con éxito.`);
                  }}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold px-4 py-2 rounded-xl text-xs flex items-center gap-1.5 transition-all shadow-3xs cursor-pointer"
                >
                  <Plus className="w-4 h-4" /> Crear Nueva Versión de Contrato
                </button>
              </div>
            </div>

            {/* List Table of Contracts */}
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
              <div className="p-4 border-b">
                <h4 className="font-extrabold text-slate-800 text-xs text-left">Versiones de Contratos Emitidas</h4>
                <p className="text-[10px] text-slate-400">Sólo puede haber una versión de contrato con estatus Activo simultáneamente en el sistema.</p>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead className="bg-slate-50 text-slate-500 uppercase text-[9.5px] tracking-wider select-none border-b">
                    <tr>
                      <th className="p-3">Código ID</th>
                      <th className="p-3">Versión</th>
                      <th className="p-3">Título de la Plantilla</th>
                      <th className="p-3">Última Actualización</th>
                      <th className="p-3">Estado</th>
                      <th className="p-3 text-right">Acciones</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y font-medium text-slate-700">
                    {contractsList.map((ctr) => (
                      <tr 
                        key={ctr.id} 
                        className={`hover:bg-slate-50/70 transition-colors ${ctr.status === 'Activo' ? 'bg-indigo-50/15' : ''}`}
                      >
                        <td className="p-3 font-mono text-[10.5px] text-indigo-700 font-bold">{ctr.id}</td>
                        <td className="p-3"><span className="bg-slate-100 text-slate-700 font-bold px-2 py-0.5 rounded text-[10px]">{ctr.version}</span></td>
                        <td className="p-3">
                          <span className="font-bold text-slate-800 block text-[12px]">{ctr.title}</span>
                          <span className="text-[10px] text-slate-400 font-mono italic max-w-sm block truncate">{ctr.content.substring(0, 100)}...</span>
                        </td>
                        <td className="p-3 text-slate-500 font-mono text-[11px]">{ctr.updatedAt || ctr.createdAt}</td>
                        <td className="p-3">
                          {ctr.status === 'Activo' ? (
                            <span className="bg-emerald-100 text-emerald-800 text-[10px] font-extrabold px-2.5 py-1 rounded-full flex items-center w-fit gap-1 select-none">
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                              ACTIVO (VIGENTE)
                            </span>
                          ) : (
                            <span className="bg-slate-100 text-slate-500 text-[10px] font-bold px-2 py-1 rounded-full select-none">
                              Borrador
                            </span>
                          )}
                        </td>
                        <td className="p-3 text-right space-x-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingContractId(ctr.id);
                              setEditContractTitle(ctr.title);
                              setEditContractVersion(ctr.version);
                              setEditContractContent(ctr.content);
                            }}
                            className="bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold px-2.5 py-1 rounded text-[11px] transition-all cursor-pointer"
                          >
                            ✏️ Editar
                          </button>
                          
                          {ctr.status !== 'Activo' && (
                            <button
                              type="button"
                              onClick={() => {
                                const updatedList = contractsList.map(c => {
                                  if (c.id === ctr.id) {
                                    return { ...c, status: 'Activo', updatedAt: new Date().toLocaleDateString('es-CL') };
                                  }
                                  return { ...c, status: 'Borrador' };
                                });
                                setContractsList(updatedList);
                                localStorage.setItem('@saas-central-contracts', JSON.stringify(updatedList));
                                
                                // Sync back to matricula system
                                localStorage.setItem('@matricula-custom-contrato', ctr.content);
                                
                                alert(`⚡ Contrato ${ctr.version} activado de inmediato como plantilla vigente de matrícula.`);
                              }}
                              className="bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold px-2.5 py-1 rounded text-[11px] transition-all cursor-pointer"
                            >
                              ⚡ Activar
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={() => {
                              const expLink = document.createElement("a");
                              const expFile = new Blob([`TÍTULO: ${ctr.title}\nVERSIÓN: ${ctr.version}\nCÓDIGO: ${ctr.id}\nFECHA: ${ctr.updatedAt || ctr.createdAt}\nESTADO: ${ctr.status}\n\n===============================================\n\n${ctr.content}`], {type: 'text/plain;charset=utf-8'});
                              expLink.href = URL.createObjectURL(expFile);
                              expLink.download = `CONTRATO_${ctr.id}_VERSION_${ctr.version}.txt`;
                              document.body.appendChild(expLink);
                              expLink.click();
                              document.body.removeChild(expLink);
                            }}
                            className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold px-2.5 py-1 rounded text-[11px] transition-all cursor-pointer inline-flex items-center gap-1"
                          >
                            ⬇️ Descargar .txt
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Editing Section Frame */}
            {editingContractId && (
              <div className="bg-white p-6 rounded-2xl border border-slate-150 shadow-md space-y-4 animate-scale-up">
                <div className="border-b pb-3 flex items-center justify-between">
                  <div>
                    <h4 className="font-extrabold text-slate-900 text-xs uppercase text-indigo-650 flex items-center gap-1">
                      📝 Formulario de Edición de Contrato Comercial ({editingContractId})
                    </h4>
                    <p className="text-[10px] text-slate-400 mt-0.5 font-mono">La modificación del clausulado altera el documento legal original de matrículas.</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingContractId(null);
                      setEditContractTitle('');
                      setEditContractVersion('');
                      setEditContractContent('');
                    }}
                    className="text-xs font-bold text-slate-400 hover:text-slate-700 transition"
                  >
                    ✕ Cerrar Editor
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                  <div className="sm:col-span-3">
                    <label className="block text-slate-655 font-bold mb-1 text-[11px]">Título de la Versión del Contrato *</label>
                    <input 
                      type="text"
                      value={editContractTitle}
                      onChange={(e) => setEditContractTitle(e.target.value)}
                      placeholder="Ej: Contrato de Prestación de Servicios Educacionales Básicos 2026"
                      className="w-full text-xs p-2.5 border border-slate-200 rounded-lg bg-slate-50 focus:bg-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-655 font-bold mb-1 text-[11px]">Etiqueta de Versión *</label>
                    <input 
                      type="text"
                      value={editContractVersion}
                      onChange={(e) => setEditContractVersion(e.target.value)}
                      placeholder="Ej: 1.0, 2.1-SEP"
                      className="w-full text-xs p-2.5 border border-slate-200 rounded-lg bg-slate-50 focus:bg-white focus:outline-none font-sans font-extrabold"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-slate-665 font-bold mb-1 text-[11px]">Bases Contractuales y Cláusulas Legales (Texto Continuo o Markdown) *</label>
                  <textarea
                    value={editContractContent}
                    onChange={(e) => setEditContractContent(e.target.value)}
                    rows={12}
                    className="w-full text-xs p-4 border border-slate-200 rounded-lg bg-slate-50 focus:bg-white focus:outline-none font-mono leading-relaxed"
                    placeholder="Escriba las bases del contrato vigentes..."
                  />
                </div>

                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center bg-slate-50 p-3 rounded-lg border gap-3">
                  <span className="text-[10.5px] text-slate-400 font-medium">Al guardar, si el contrato modificado está Activo, se actualizará la planilla de matrícula.</span>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingContractId(null);
                        setEditContractTitle('');
                        setEditContractVersion('');
                        setEditContractContent('');
                      }}
                      className="px-4 py-2 bg-white border hover:bg-slate-100 text-slate-700 rounded-lg font-bold text-xs cursor-pointer"
                    >
                      Cancelar
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (!editContractTitle || !editContractVersion || !editContractContent) {
                          alert('Por favor complete todos los campos.');
                          return;
                        }
                        const updatedList = contractsList.map(c => {
                          if (c.id === editingContractId) {
                            return {
                              ...c,
                              title: editContractTitle,
                              version: editContractVersion,
                              content: editContractContent,
                              updatedAt: new Date().toLocaleDateString('es-CL')
                            };
                          }
                          return c;
                        });
                        setContractsList(updatedList);
                        localStorage.setItem('@saas-central-contracts', JSON.stringify(updatedList));

                        // If active, sync to matricula custom contract immediately!
                        const matched = updatedList.find(c => c.id === editingContractId);
                        if (matched && matched.status === 'Activo') {
                          localStorage.setItem('@matricula-custom-contrato', editContractContent);
                        }

                        alert(`✓ Contrato ${editingContractId} actualizado exitosamente.`);
                        setEditingContractId(null);
                        setEditContractTitle('');
                        setEditContractVersion('');
                        setEditContractContent('');
                      }}
                      className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-extrabold text-xs cursor-pointer"
                    >
                      ✓ Guardar Cláusulas de Contrato
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        </div> {/* Closing saas-active-view-panel */}

      {/* ✏️ Modificar Contrato Modular Modal overlay (for assigning campaigns & modules) */}
      {editingContractSchool && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div className="bg-white rounded-2xl w-full max-w-xl overflow-hidden shadow-2xl border border-slate-100 flex flex-col justify-between my-8 animate-scale-up">
            
            {/* Modal Header */}
            <div className="bg-slate-900 text-white px-5 py-4 flex items-center justify-between border-b border-slate-800 font-sans select-none">
              <div className="flex items-center space-x-2">
                <Settings className="w-5 h-5 text-indigo-400" />
                <div>
                  <h4 className="font-bold text-xs uppercase tracking-wider text-slate-100">Configuración de Contrato Modular</h4>
                  <p className="text-[9.5px] text-slate-400 font-mono">COLEGIO: {editingContractSchool.name}</p>
                </div>
              </div>
              <button
                onClick={() => setEditingContractSchool(null)}
                className="text-slate-400 hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body Info and Controls */}
            <div className="p-6 space-y-5 font-sans">
              <div className="bg-amber-50/50 border border-amber-205 p-3 rounded-lg text-amber-900 text-[11px] leading-relaxed">
                ℹ️ <strong>Estructura Legal de Certidumbre:</strong> Una vez asignada una campaña de precios, sus valores de cuota en UF quedan fijados indefinidamente para el colegio. Podrá habilitar o inhabilitar módulos de acuerdo al requerimiento actual del cliente, recalculando la tarifa según la campaña seleccionada.
              </div>

              {/* 1. Pricing Campaign Selection field */}
              <div className="space-y-1">
                <label className="block text-slate-500 font-bold text-xs">Campaña de Precios Asignada</label>
                <select
                  value={editSchoolCampaignId}
                  onChange={e => setEditSchoolCampaignId(e.target.value)}
                  className="w-full bg-slate-100 border rounded-lg p-2.5 text-xs font-bold text-slate-800 focus:outline-none focus:border-indigo-550"
                >
                  {campaigns.map(c => (
                    <option key={c.id} value={c.id}>{c.name} ({c.id})</option>
                  ))}
                </select>
                <p className="text-[10px] text-slate-400">Esta campaña define la matriz tarifaria en UF aplicada a esta cuenta particular.</p>
              </div>

              {/* 2. Checklist modules to contract */}
              <div className="space-y-2">
                <label className="block text-slate-500 font-bold text-xs">Módulos Escolares ERP Contratados</label>
                <span className="text-[10.5px] text-slate-400 block pb-1">Seleccione qué secciones del sistema ERP estarán disponibles para los directores y funcionarios de este colegio:</span>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-48 overflow-y-auto bg-slate-50 p-2.5 rounded-xl border border-slate-200">
                  {SAAS_MODULES_LIST.map((mod) => {
                    const matchedCamp = campaigns.find(c => c.id === editSchoolCampaignId);
                    const ufPrice = matchedCamp?.modulePrices[mod.id] || 0;
                    return (
                      <label 
                        key={mod.id} 
                        className={`flex items-start gap-2.5 p-2 rounded-lg cursor-pointer transition-colors ${
                          (editSchoolModules || []).includes(mod.id)
                            ? 'bg-white border border-indigo-200 text-slate-900 shadow-3xs'
                            : 'hover:bg-slate-100 text-slate-600 border border-transparent'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={(editSchoolModules || []).includes(mod.id)}
                          onChange={e => {
                            if (e.target.checked) {
                              setEditSchoolModules(prev => [...prev, mod.id]);
                            } else {
                              setEditSchoolModules(prev => prev.filter(id => id !== mod.id));
                            }
                          }}
                          className="mt-0.5 rounded text-indigo-650 focus:ring-indigo-505"
                        />
                        <div className="leading-none text-left">
                          <span className="text-xs font-bold block">{mod.name}</span>
                          <span className="text-[9.5px] text-slate-400 font-mono mt-0.5 block">{ufPrice.toFixed(2)} UF/mes (~${Math.round(ufPrice * UF_VALUE_CLP).toLocaleString('es-CL')} CLP)</span>
                        </div>
                      </label>
                    );
                  })}
                </div>
              </div>

              {/* 3. Live calculations layout */}
              <div className="bg-indigo-50 p-4 rounded-xl border border-indigo-100 space-y-2 leading-none flex flex-col justify-center">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-indigo-900">Total UF Acumulado Contratado:</span>
                  <span className="font-mono font-black text-indigo-950">
                    {editSchoolModules.reduce((sum, mId) => {
                      const matchedCamp = campaigns.find(c => c.id === editSchoolCampaignId);
                      return sum + (matchedCamp?.modulePrices[mId] || 0);
                    }, 0).toFixed(2)} UF/mes
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs pt-1.5 border-t border-indigo-200">
                  <span className="font-bold text-indigo-900">Cuota Mensual CLP Recalculada (UF ref: ${UF_VALUE_CLP.toLocaleString('es-CL')}):</span>
                  <span className="font-mono font-black text-indigo-950 text-indigo-650 text-sm">
                    ${Math.round(editSchoolModules.reduce((sum, mId) => {
                      const matchedCamp = campaigns.find(c => c.id === editSchoolCampaignId);
                      return sum + (matchedCamp?.modulePrices[mId] || 0);
                    }, 0) * UF_VALUE_CLP).toLocaleString('es-CL')} CLP/mes
                  </span>
                </div>
              </div>
            </div>

            {/* Modal actions footer */}
            <div className="bg-slate-50 px-5 py-4 flex items-center justify-between border-t border-slate-200">
              <span className="text-[10px] text-slate-400 font-sans">
                Los accesos escolares del colegio se adaptarán automáticamente tras guardar.
              </span>
              <div className="flex space-x-2">
                <button
                  type="button"
                  onClick={() => setEditingContractSchool(null)}
                  className="bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 font-bold px-3 py-1.5 rounded-lg text-xs cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (editSchoolModules.length === 0) {
                      if (!confirm('Está guardando un contrato comercial sin ningún módulo habilitado. ¿Seguro de continuar?')) {
                        return;
                      }
                    }
                    onUpdateSchoolCampaignAndModules(
                      editingContractSchool.id,
                      editSchoolCampaignId,
                      editSchoolModules
                    );
                    alert(`✓ Sucesivamente guardado! El contrato escolar para ${editingContractSchool.name} se ha actualizado.\nCampaña: ${editSchoolCampaignId}\nMódulos: ${editSchoolModules.length} habilitados.\nCuota: $${Math.round(editSchoolModules.reduce((sum, mId) => {
                      const mc = campaigns.find(c => c.id === editSchoolCampaignId);
                      return sum + (mc?.modulePrices[mId] || 0);
                    }, 0) * UF_VALUE_CLP).toLocaleString('es-CL')} CLP`);
                    setEditingContractSchool(null);
                  }}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-4 py-1.5 rounded-lg text-xs cursor-pointer"
                >
                  ✓ Guardar Contrato Modular
                </button>
              </div>
            </div>

          </div>
        </div>
      )}

      {/* Quote technical & financial presentation proposal MODAL OVERLAY */}
      {activeQuotePdf && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div className="bg-white rounded-2xl w-full max-w-2xl overflow-hidden shadow-2xl border border-slate-100 flex flex-col justify-between my-8 animate-scale-up">
            
            {/* Modal Header bar */}
            <div className="bg-slate-900 text-white px-5 py-4 flex items-center justify-between border-b border-slate-800 font-sans select-none">
              <div className="flex items-center space-x-2">
                <FileText className="w-5 h-5 text-indigo-400" />
                <div>
                  <h4 className="font-bold text-xs uppercase tracking-wider text-slate-100">ZenClass Propuesta Técnica y Comercial</h4>
                  <p className="text-[9.5px] text-slate-400 font-mono">ID: {activeQuotePdf.id}</p>
                </div>
              </div>
              <button
                onClick={() => setActiveQuotePdf(null)}
                className="text-slate-450 hover:text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Simulated Document Sheet Content */}
            <div className="p-8 space-y-6 overflow-y-auto max-h-[580px] font-serif leading-relaxed text-slate-800" id="proposal-printable-sheet">
              {/* Document Header letterhead */}
              <div className="flex justify-between items-start border-b pb-4 border-dashed text-xs">
                <div className="space-y-0.5 font-sans">
                  <span className="font-black text-slate-950 text-sm tracking-wide block">ZENCLASS LATAM LTD.</span>
                  <span className="text-[10px] text-slate-450 block uppercase">R.U.T: 76.582.410-K</span>
                  <span className="text-[10px] text-slate-450 block uppercase">Providencia 1220, Santiago de Chile</span>
                </div>
                <div className="text-right font-sans">
                  <div className="text-[10px] text-slate-400 uppercase font-black">COTIZACIÓN DE ACUERDO DE SERVICIO (SLA)</div>
                  <div className="text-indigo-700 font-bold">Folio: Cot-{activeQuotePdf.id.split('-')[1]}</div>
                  <div className="text-slate-500 font-mono">Santiago, {activeQuotePdf.date}</div>
                </div>
              </div>

              {/* Document Introductions */}
              <div className="space-y-3.5 text-xs text-justify">
                <p>
                  <strong>ATENCIÓN:</strong> Sr(a). {activeQuotePdf.contactName} & Junta de Administración General de la Corporación Educacional <strong>{activeQuotePdf.schoolName}</strong>.
                </p>
                
                <p>
                  De nuestra consideración: Nos es grato someter a su consideración la propuesta formal de servicios tecnológicos integrados para proveer e implementar la plataforma SaaS ERP <strong>ZenClass®</strong>. El sistema responde con rigor técnico a todos los mandatos gubernamentales emitidos por la Superintendencia de Educación Chilena y el MINEDUC, con especial foco en el Decreto 83, Ley de Inclusión y control SISREC.
                </p>
              </div>

              {/* Scope summary block */}
              <div className="space-y-2.5 font-sans">
                <span className="block text-[11px] text-slate-500 font-extrabold uppercase tracking-wider">I. Alcance de los Módulos Solicitados</span>
                <div className="grid grid-cols-2 gap-3 text-[10.5px]">
                  <div className="border p-2.5 rounded-lg space-y-1 bg-slate-50">
                    <span className="font-bold text-slate-950 block">Libro Digital de Clases Avanzado</span>
                    <p className="text-slate-550 leading-normal">Registro oficial validable con firma biométrica RUT de docentes, módulo de asistencia diaria y control de leccionarios conforme a norma interna fiscalizadora.</p>
                  </div>
                  <div className="border p-2.5 rounded-lg space-y-1 bg-slate-50">
                    <span className="font-bold text-slate-950 block">Programa de Integración (PIE - Dec. 83)</span>
                    <p className="text-slate-550 leading-normal">Mapeo detallado de adecuaciones PACI, diagnósticos permanentes o transitorios, seguimiento individual por psicólogos, fonoaudiólogos y tutores.</p>
                  </div>
                  <div className="border p-2.5 rounded-lg space-y-1 bg-slate-50">
                    <span className="font-bold text-slate-950 block">Rendiciones SISREC & Convivencia</span>
                    <p className="text-slate-550 leading-normal">Flujo contable cruzado para certificar y clasificar egresos con fuentes SEP/PIE, control de incidencias disciplinarias leves, graves o gravísimas.</p>
                  </div>
                  <div className="border p-2.5 rounded-lg space-y-1 bg-slate-50">
                    {activeQuotePdf.schoolType === 'Pagado' ? (
                      <>
                        <span className="font-bold text-slate-950 block">Control Aranceles & WebPay</span>
                        <p className="text-slate-550 leading-normal">Módulo para colegiaturas particulares con pasarela de Transbank integrada, boleta electrónica y estado de mora por alumno.</p>
                      </>
                    ) : (
                      <>
                        <span className="font-bold text-slate-950 block">Optimización Subvención Voucher</span>
                        <p className="text-slate-550 leading-normal">Cálculo en base a USE por asistencia efectiva, facilitando el copago cero y asegurando financiamiento continuo estatal.</p>
                      </>
                    )}
                  </div>
                </div>
              </div>

              {/* Financial proposal table */}
              <div className="space-y-3.5">
                <span className="block font-sans text-[11px] text-slate-500 font-extrabold uppercase tracking-wider">II. Propuesta Comercial y Financiera</span>
                <div className="overflow-hidden border rounded-lg text-xs font-sans">
                  <div className="grid grid-cols-3 bg-slate-100 p-2 border-b font-bold text-slate-655 text-[10.5px]">
                    <div>Detalle Licencia de Uso</div>
                    <div className="text-center">Método de Cálculo</div>
                    <div className="text-right">Monto Unitario Mensual</div>
                  </div>
                  <div className="divide-y text-[11.5px] font-mono">
                    <div className="grid grid-cols-3 p-2.5">
                      <div className="font-sans font-bold">ZenClass SaaS - Plan {activeQuotePdf.suggestedPlan}</div>
                      <div className="text-center font-sans">Para {activeQuotePdf.studentEstimate} estudiantes</div>
                      <div className="text-right font-bold">${(activeQuotePdf.totalQuoteAmount * 0.45).toLocaleString('es-CL')} CLP</div>
                    </div>
                    <div className="grid grid-cols-3 p-2.5">
                      <div className="font-sans">Módulos Especiales</div>
                      <div className="text-center font-sans">PIE + Firmas Especiales</div>
                      <div className="text-right font-extrabold text-slate-800">+${(activeQuotePdf.totalQuoteAmount * 0.15).toLocaleString('es-CL')} CLP</div>
                    </div>
                    <div className="grid grid-cols-3 p-2.5">
                      <div className="font-sans">Servicio Soporte & Capacitación</div>
                      <div className="text-center font-sans">SLA 99.9% 24/7</div>
                      <div className="text-right font-extrabold text-slate-800">+${(activeQuotePdf.totalQuoteAmount * 0.40).toLocaleString('es-CL')} CLP</div>
                    </div>
                    {activeQuotePdf.schoolType === 'Gratuito' && (
                      <div className="grid grid-cols-3 p-2.5 bg-emerald-50 font-sans text-emerald-800">
                        <div className="font-bold">Descuento Subvencionado</div>
                        <div className="text-center text-[10.5px]">Cláusula de apoyo (10%)</div>
                        <div className="text-right font-mono font-black">-${Math.round((activeQuotePdf.totalQuoteAmount * 0.1)).toLocaleString('es-CL')} CLP</div>
                      </div>
                    )}
                    <div className="grid grid-cols-3 p-3 bg-slate-900 text-white font-extrabold text-sm border-t border-slate-700">
                      <div>Monto Neto Consolidado</div>
                      <div className="text-center font-normal font-sans text-slate-400 text-[10px]">Cuota Mensual CLP</div>
                      <div className="text-right font-mono text-indigo-300 font-black">${activeQuotePdf.totalQuoteAmount.toLocaleString('es-CL')} CLP</div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Signatures visual block */}
              <div className="grid grid-cols-2 gap-8 pt-8 border-t border-dashed font-sans text-[11px] select-none text-center">
                <div className="space-y-4 flex flex-col justify-end items-center">
                  <div className="w-32 h-16 relative flex items-center justify-center opacity-85">
                    {/* Simulated digital validation stamp */}
                    <div className="border border-indigo-400 text-indigo-600 bg-indigo-50/50 rounded p-1.5 text-[9px] font-black leading-tight border-dashed uppercase rotate-3 text-center">
                      ✓ AUTENTICACIÓN SAAS <br />
                      ZenClass LATAM S.A <br />
                    </div>
                  </div>
                  <div>
                    <strong className="block text-slate-900 border-t pt-1 w-44 mx-auto">Pablo Gutiérrez Co.</strong>
                    <span className="text-slate-450 text-[10px]">Director Comercial ZenClass Latam</span>
                  </div>
                </div>

                <div className="space-y-4 flex flex-col justify-end items-center">
                  <div className="w-32 h-16 flex items-center justify-center text-center">
                    {activeQuotePdf.status === 'Aceptada' ? (
                      <div className="border border-emerald-400 text-emerald-700 bg-emerald-50 rounded p-1 text-[9px] font-black leading-none border-dashed uppercase -rotate-2">
                        ✓ TRATO REGISTRADO <br />
                        LICENCIA INSTANCIADA
                      </div>
                    ) : (
                      <span className="text-slate-300 italic text-[10px]">Aceptación cliente / Sostenedor</span>
                    )}
                  </div>
                  <div>
                    <strong className="block text-slate-900 border-t pt-1 w-44 mx-auto">{activeQuotePdf.contactName}</strong>
                    <span className="text-slate-450 text-[10px]">Sostenedor Mandatario</span>
                  </div>
                </div>
              </div>

            </div>

            {/* Modal Bottom Actions bar */}
            <div className="bg-slate-50 px-5 py-4 flex items-center justify-between border-t font-sans">
              <div className="text-[11px] text-slate-500">
                Al enviar la cotización se actualizará el estado del trato comercial.
              </div>
              <div className="flex space-x-2">
                <button
                  type="button"
                  onClick={() => alert('Disparando copia física a impresión... (Simulado)')}
                  className="bg-white hover:bg-slate-100 border border-slate-205 text-slate-700 font-bold px-3 py-1.5 rounded-lg text-xs flex items-center"
                >
                  <Printer className="w-4 h-4 mr-1 text-slate-500" /> Imprimir Propuesta
                </button>
                
                {activeQuotePdf.status === 'Pendiente' && (
                  <button
                    type="button"
                    onClick={() => {
                      onUpdateQuoteStatus(activeQuotePdf.id, 'Enviada');
                      alert(`Propuesta enviada formalmente al correo ${activeQuotePdf.contactEmail}`);
                      setActiveQuotePdf(prev => prev ? { ...prev, status: 'Enviada' } : null);
                    }}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-4 py-1.5 rounded-lg text-xs flex items-center"
                  >
                    <Send className="w-4 h-4 mr-1" /> Enviar por Email
                  </button>
                )}

                {activeQuotePdf.status === 'Enviada' && (
                  <button
                    type="button"
                    onClick={() => {
                      onUpdateQuoteStatus(activeQuotePdf.id, 'Aceptada');
                      alert(`✓ Trato SLA Aceptado. Se creará el colegio de forma instantánea en el listado oficial.`);
                      setActiveQuotePdf(prev => prev ? { ...prev, status: 'Aceptada' } : null);
                    }}
                    className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-4 py-1.5 rounded-lg text-xs flex items-center"
                  >
                    <CheckCircle className="w-4 h-4 mr-1" /> Aprobar y Firmar Trato
                  </button>
                )}
              </div>
            </div>

          </div>
        </div>
      )}

      {/* 📝 FICHA COMPLETA DE CLIENTE - MODAL OVERLAY (Edición de Razón Social, Encargados, Planes, Descuentos y Factura) */}
      {editingSchool && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4 z-50 overflow-y-auto">
          <form 
            onSubmit={handleSaveFicha}
            className="bg-white rounded-2xl w-full max-w-4xl overflow-hidden shadow-2xl border border-slate-100 flex flex-col justify-between my-8 animate-scale-up"
          >
            {/* Header */}
            <div className="bg-indigo-900 text-white px-6 py-4 flex items-center justify-between border-b border-indigo-950 font-sans select-none border-b">
              <div className="flex items-center space-x-2">
                <Edit className="w-5 h-5 text-indigo-300 animate-pulse" />
                <div>
                  <h4 className="font-extrabold text-xs uppercase tracking-wider text-slate-100">Expediente y Ficha Única de Cliente SaaS</h4>
                  <p className="text-[9.5px] text-indigo-200 font-mono">CLIENTE ID: {editingSchool.id} — {editingSchool.name}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setEditingSchool(null)}
                className="text-indigo-200 hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="p-6 space-y-6 overflow-y-auto max-h-[620px] text-left text-xs text-slate-800">
              
              {/* SECTION 1: DATOS CORPORATIVOS & RAZÓN SOCIAL */}
              <div className="p-4 bg-slate-50 rounded-xl border border-slate-150 space-y-3 font-sans">
                <h5 className="font-extrabold text-[12px] flex items-center gap-1.5 border-b pb-1 text-slate-900">
                  <Building className="w-4 h-4 text-indigo-600" />
                  🏢 Razón Social del Colegio o Corporación Educacional
                </h5>
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                  <div>
                    <label className="block text-slate-555 font-bold mb-1">[Nombre Comercial] Colegio</label>
                    <input 
                      type="text" required
                      value={editSchoolName} onChange={e => setEditSchoolName(e.target.value)}
                      className="w-full bg-white border rounded p-2 text-xs font-semibold focus:border-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-555 font-bold mb-1">[Razón Social o Corporación]</label>
                    <input 
                      type="text" required
                      value={editSchoolCorp} onChange={e => setEditSchoolCorp(e.target.value)}
                      className="w-full bg-white border rounded p-2 text-xs focus:border-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-555 font-bold mb-1">[Nombre del Sostenedor / Representante]</label>
                    <input 
                      type="text" required placeholder="Ej: Patricia Troncoso"
                      value={editSostenedorName} onChange={e => setEditSostenedorName(e.target.value)}
                      className="w-full bg-white border rounded p-2 text-xs focus:border-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-555 font-bold mb-1">RBD Nacional</label>
                    <input 
                      type="text" required
                      value={editSchoolRbd} onChange={e => setEditSchoolRbd(e.target.value)}
                      className="w-full bg-white border rounded p-2 text-xs font-mono font-bold focus:border-indigo-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-5 gap-3 pt-1">
                  <div>
                    <label className="block text-slate-555 font-bold mb-1">Tipo de Financiamiento</label>
                    <select
                      value={editFundingType} 
                      onChange={e => setEditFundingType(e.target.value)}
                      className="w-full bg-white border rounded p-2 text-xs font-bold focus:border-indigo-500"
                    >
                      <option value="Particular">Particular</option>
                      <option value="Particular subvencionado gratuito">Particular subvencionado gratuito</option>
                      <option value="Particular subvencionado copago">Particular subvencionado copago</option>
                      <option value="Publico">Publico / Municipal / SLEP</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-slate-555 font-bold mb-1">RUT Razón Social</label>
                    <input 
                      type="text" placeholder="Ej: 76.123.456-K"
                      value={editSchoolRut} onChange={e => setEditSchoolRut(e.target.value)}
                      className="w-full bg-white border rounded p-2 text-xs font-mono focus:border-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-555 font-bold mb-1">Página Web</label>
                    <input 
                      type="text" placeholder="Ej: www.colegio.cl"
                      value={editSchoolWebsite} onChange={e => setEditSchoolWebsite(e.target.value)}
                      className="w-full bg-white border rounded p-2 text-xs focus:border-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-555 font-bold mb-1">Giro Comercial SII</label>
                    <input 
                      type="text" placeholder="Ej: Servicios de Enseñanza ..."
                      value={editGiro} onChange={e => setEditGiro(e.target.value)}
                      className="w-full bg-white border rounded p-2 text-xs focus:border-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-555 font-bold mb-1">Email Sostenedor Jurídico</label>
                                    <input 
                      type="email"
                      value={editCorreoSostenedor} onChange={e => setEditCorreoSostenedor(e.target.value)}
                      className="w-full bg-white border rounded p-2 text-xs focus:border-indigo-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-200 mt-2">
                  <div>
                    <label className="block text-slate-555 font-bold mb-1">Dirección Física del Establecimiento</label>
                    <input 
                      type="text" placeholder="Ej: Av Providencia 1420, Providencia, Santiago"
                      value={editSchoolAddress} onChange={e => setEditSchoolAddress(e.target.value)}
                      className="w-full bg-white border rounded p-2 text-xs focus:border-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-555 font-bold mb-1">Dirección de Facturación (DTE Factura SaaS)</label>
                    <input 
                      type="text" placeholder="Ej: Membrillar 555, San Fernando"
                      value={editBillingAddress} onChange={e => setEditBillingAddress(e.target.value)}
                      className="w-full bg-white border rounded p-2 text-xs focus:border-indigo-500"
                    />
                  </div>
                </div>
              </div>

              {/* SECTION 2: ENCARGADOS & APODERADOS CENTRALES */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Encargado de Pagos */}
                <div className="p-4 bg-slate-50 rounded-xl border border-slate-150 space-y-3 font-sans">
                  <h5 className="font-extrabold text-[12px] flex items-center gap-1.5 border-b pb-1 text-slate-900 border-b">
                    <DollarSign className="w-4 h-4 text-emerald-650" />
                    💳 Gestor Financiero / Encargado de Pagos
                  </h5>
                  <div className="space-y-2">
                    <div>
                      <label className="block text-slate-550 font-bold text-[10.5px]">Nombre Completo</label>
                      <input 
                        type="text" placeholder="Ej: Marcela Aranguiz S."
                        value={editEncargadoPagosName} onChange={e => setEditEncargadoPagosName(e.target.value)}
                        className="w-full bg-white border rounded p-1.5 text-xs"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-slate-555 text-[10.5px]">RUT Encargado</label>
                        <input 
                          type="text" placeholder="Ej: 14.288.741-2"
                          value={editEncargadoPagosRut} onChange={e => setEditEncargadoPagosRut(e.target.value)}
                          className="w-full bg-white border rounded p-1.5 text-xs font-mono font-bold"
                        />
                      </div>
                      <div>
                        <label className="block text-slate-555 text-[10.5px]">Teléfono Contacto</label>
                        <input 
                          type="text" placeholder="+56 9 9871 2235"
                          value={editEncargadoPagosPhone} onChange={e => setEditEncargadoPagosPhone(e.target.value)}
                          className="w-full bg-white border rounded p-1.5 text-xs font-mono"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-slate-555 text-[10.5px]">Correo de Coordinación de Pago</label>
                      <input 
                        type="email" placeholder="pagos@corporacion.cl"
                        value={editEncargadoPagosEmail} onChange={e => setEditEncargadoPagosEmail(e.target.value)}
                        className="w-full bg-white border rounded p-1.5 text-xs"
                      />
                    </div>
                  </div>
                </div>

                {/* Encargado de Plataforma */}
                <div className="p-4 bg-slate-50 rounded-xl border border-slate-150 space-y-3 font-sans">
                  <h5 className="font-extrabold text-[12px] flex items-center gap-1.5 border-b pb-1 text-slate-900 border-b">
                    <Settings className="w-4 h-4 text-indigo-550" />
                    💻 Administrador de Plataforma / Encargado TI
                  </h5>
                  <div className="space-y-2">
                    <div>
                      <label className="block text-slate-550 font-bold text-[10.5px]">Nombre Completo</label>
                      <input 
                        type="text" placeholder="Ej: Carlos Villanueva T."
                        value={editEncargadoPlataformaName} onChange={e => setEditEncargadoPlataformaName(e.target.value)}
                        className="w-full bg-white border rounded p-1.5 text-xs"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-slate-555 text-[10.5px]">RUT Encargado</label>
                        <input 
                          type="text" placeholder="Ej: 18.524.331-5"
                          value={editEncargadoPlataformaRut} onChange={e => setEditEncargadoPlataformaRut(e.target.value)}
                          className="w-full bg-white border rounded p-1.5 text-xs font-mono font-bold"
                        />
                      </div>
                      <div>
                        <label className="block text-slate-555 text-[10.5px]">Teléfono Contacto</label>
                        <input 
                          type="text" placeholder="+56 9 8815 4410"
                          value={editEncargadoPlataformaPhone} onChange={e => setEditEncargadoPlataformaPhone(e.target.value)}
                          className="w-full bg-white border rounded p-1.5 text-xs font-mono"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-slate-555 text-[10.5px]">Correo de Notificaciones Técnicas</label>
                      <input 
                        type="email" placeholder="soporte@colegio.cl"
                        value={editEncargadoPlataformaEmail} onChange={e => setEditEncargadoPlataformaEmail(e.target.value)}
                        className="w-full bg-white border rounded p-1.5 text-xs"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* SECTION 3: PLAN SAAS, TARIFAS & DESCUENTOS */}
              <div className="p-4 bg-slate-50 rounded-xl border border-slate-150 space-y-4 font-sans">
                <h5 className="font-extrabold text-[12px] flex items-center gap-1.5 border-b pb-1 text-slate-900">
                  <Sparkles className="w-4 h-4 text-indigo-600" />
                  🏷️ Planes SaaS, Tarifas de Licencia y Descuentos Comerciales Activos
                </h5>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-slate-555 font-bold mb-1">Nivel Plan SaaS</label>
                    <select
                      value={editSchoolPlan} onChange={e => setEditSchoolPlan(e.target.value)}
                      className="w-full bg-white border rounded p-2 focus:border-indigo-500 font-bold"
                    >
                      {campaigns.map(c => (
                        <option key={c.id} value={c.name}>{c.name}</option>
                      ))}
                      {/* Fallbacks legacy */}
                      {!campaigns.some(c => c.name === editSchoolPlan) && (
                        <option value={editSchoolPlan}>{editSchoolPlan}</option>
                      )}
                      <option value="Plata">Plata (Escuelas Pequeñas)</option>
                      <option value="Oro">Oro (Colegio Completo)</option>
                      <option value="Institucional">Institucional (Multisedes)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-slate-555 font-bold mb-1">Alumnos Proyectados</label>
                    <input 
                      type="number"
                      value={editSchoolStudents} onChange={e => setEditSchoolStudents(Number(e.target.value))}
                      className="w-full bg-white border rounded p-2 text-xs font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-555 font-bold mb-1">Tarifa Mensual Base ($ CLP)</label>
                    <input 
                      type="number"
                      value={editSchoolFee} onChange={e => setEditSchoolFee(Number(e.target.value))}
                      className="w-full bg-white border rounded p-2 text-xs font-mono font-bold"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 border-t pt-3">
                  <div>
                    <label className="block text-slate-555 font-bold mb-1">Ingresar Descuento de Contrato</label>
                    <input 
                      type="number" placeholder="Ej: 50000 o 15"
                      value={editPlanDiscount} onChange={e => setEditPlanDiscount(Number(e.target.value))}
                      className="w-full bg-white border rounded p-2 text-xs font-semibold focus:border-indigo-500 font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-555 font-bold mb-1">Unidad de Descuento</label>
                    <select
                      value={editDiscountType} onChange={e => setEditDiscountType(e.target.value as any)}
                      className="w-full bg-white border rounded p-2 text-xs focus:border-indigo-500 font-bold"
                    >
                      <option value="monto">Pesos Chilenos Fijos ($ CLP)</option>
                      <option value="porcentaje">Porcentaje de Tarifa (% DSP)</option>
                    </select>
                  </div>

                  {/* Calculations Live widget inside form */}
                  <div className="bg-indigo-50 border border-indigo-150 p-2.5 rounded-lg text-indigo-950 flex flex-col justify-center leading-tight">
                    <span className="text-[10px] text-slate-500 font-bold uppercase">Resultado Neto Facturación SaaS:</span>
                    <div className="flex justify-between items-baseline mt-1.5 font-mono">
                      <span className="text-xs">Consolidada:</span>
                      <span className="font-extrabold text-sm text-indigo-850">
                        ${(() => {
                          const disc = editPlanDiscount || 0;
                          const amount = editDiscountType === 'porcentaje' ? Math.round(editSchoolFee * (disc / 100)) : disc;
                          return Math.max(0, editSchoolFee - amount).toLocaleString('es-CL');
                        })()} CLP
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* SECTION 4: CONTROL DE FACTURACION & VENCIMIENTOS */}
              <div className="p-4 bg-slate-50 rounded-xl border border-slate-150 space-y-3 font-sans">
                <h5 className="font-extrabold text-[12px] flex items-center gap-1.5 border-b pb-1 text-slate-900 border-b">
                  <Clock className="w-4 h-4 text-rose-650 animate-pulse" />
                  🗓️ Periodo de Facturación, Plazos, Días de Mora (Arrears) y Ciclo de Cobro
                </h5>
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                  <div>
                    <label className="block text-slate-555 font-bold mb-1">Período Fiscal de Cobro Actual</label>
                    <input 
                      type="text" placeholder="Ej: Junio 2026"
                      value={editBillingPeriod} onChange={e => setEditBillingPeriod(e.target.value)}
                      className="w-full bg-white border rounded p-2 text-xs font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-555 font-bold mb-1">Ciclo de Cobro Contratado</label>
                    <select
                      value={editBillingCycle} onChange={e => setEditBillingCycle(e.target.value as any)}
                      className="w-full bg-white border rounded p-2 text-xs font-bold"
                    >
                      <option value="Mensual">Mensual (12 Cuotas/año)</option>
                      <option value="Bimestral">Bimestral (6 Cuotas/año)</option>
                      <option value="Semestral">Semestral (2 Cuotas/año)</option>
                      <option value="Anual">Anual (Pago Único anticipado)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-slate-555 font-bold mb-1">Plazo de Vencimiento / Días Restantes</label>
                    <input 
                      type="number" placeholder="Ej: 15 o -5 si está en mora"
                      value={editDaysToDue} onChange={e => setEditDaysToDue(Number(e.target.value))}
                      className="w-full bg-white border rounded p-2 text-xs font-mono font-bold text-rose-705"
                    />
                  </div>
                  <div className="p-3 bg-amber-50 rounded border border-amber-200">
                    <span className="font-bold text-slate-700 block text-[11px]">⚡ Credenciales Sostenedor</span>
                    <div className="grid grid-cols-2 gap-2 mt-1 text-[10px]">
                      <div>
                        RUT/Usuario: <br />
                        <input 
                          type="text" 
                          value={editSostenedorUser} onChange={e => setEditSostenedorUser(e.target.value)}
                          className="w-full bg-white p-1 border rounded text-[9.5px] font-mono mt-0.5"
                        />
                      </div>
                      <div>
                        Pass Acceso: <br />
                        <input 
                          type="text"
                          value={editSostenedorPass} onChange={e => setEditSostenedorPass(e.target.value)}
                          className="w-full bg-white p-1 border rounded text-[9.5px] font-mono font-bold mt-0.5"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-2 pt-2 border-t border-slate-200 text-left">
                  <p className="text-[10px] text-slate-400">
                    Si el Plazo de Vencimiento es menor a 0 (ej: -5), el backoffice registrará de inmediato al colegio en <strong>MORA ACTIVA de {Math.abs(editDaysToDue)} días</strong>.
                  </p>
                  {editingSchool.subscriptionStatus === 'Suspendido' && (
                    <div className="bg-rose-50 border border-rose-150 p-2.5 rounded-lg mt-2">
                      <label className="block text-rose-805 font-bold mb-1">Motivo Detallado de Suspensión de Servicio</label>
                      <input 
                        type="text" required placeholder="Ej: Incumplimiento de pago cuota de incorporación"
                        value={editSuspensionReason} onChange={e => setEditSuspensionReason(e.target.value)}
                        className="w-full bg-white border rounded p-2 text-xs font-semibold focus:border-rose-500"
                      />
                    </div>
                  )}
                </div>
              </div>

              {/* SECTION 5: SUBVENCIONES MINEDUC & FINANCIAMIENTO ESPECÍFICO ZENCLASS */}
              <div className="p-4 bg-slate-50 rounded-xl border border-slate-150 space-y-4 font-sans">
                <h5 className="font-extrabold text-[12px] flex items-center gap-1.5 border-b pb-1 text-slate-900 leading-tight">
                  <Building className="w-4 h-4 text-emerald-600" />
                  🇨🇱 Subvenciones Estatales Vinculadas y Convenios Especiales ZenClass
                </h5>
                
                <div className="space-y-2">
                  <p className="text-[10.5px] text-slate-500 font-medium">Seleccione las subvenciones que recibe activamente el establecimiento para co-financiar los módulos de ZenClass de acuerdo a la normativa ministerial:</p>
                  
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 bg-white p-3 rounded-xl border border-slate-100">
                    <label className="flex items-center gap-2 cursor-pointer font-bold select-none text-slate-700">
                      <input 
                        type="checkbox" checked={editCoSubventionPie}
                        onChange={e => setEditCoSubventionPie(e.target.checked)}
                        className="w-4 h-4 text-indigo-600 border-slate-300 rounded"
                      />
                      <span>Subvención PIE</span>
                    </label>

                    <label className="flex items-center gap-2 cursor-pointer font-bold select-none text-slate-700">
                      <input 
                        type="checkbox" checked={editCoSubventionSep}
                        onChange={e => setEditCoSubventionSep(e.target.checked)}
                        className="w-4 h-4 text-indigo-600 border-slate-300 rounded"
                      />
                      <span>Monto SEP PME</span>
                    </label>

                    <label className="flex items-center gap-2 cursor-pointer font-bold select-none text-slate-700">
                      <input 
                        type="checkbox" checked={editCoSubventionGratuidad}
                        onChange={e => setEditCoSubventionGratuidad(e.target.checked)}
                        className="w-4 h-4 text-indigo-600 border-slate-300 rounded"
                      />
                      <span>Aporte Gratuidad</span>
                    </label>

                    <label className="flex items-center gap-2 cursor-pointer font-bold select-none text-slate-700">
                      <input 
                        type="checkbox" checked={editCoSubventionGeneral}
                        onChange={e => setEditCoSubventionGeneral(e.target.checked)}
                        className="w-4 h-4 text-indigo-600 border-slate-300 rounded"
                      />
                      <span>Subvención General</span>
                    </label>
                  </div>
                </div>

                <div>
                  <label className="block text-slate-600 font-bold mb-1 text-left">Financiamiento Especial o Acuerdos Comerciales Específicos para ZenClass</label>
                  <textarea 
                    rows={2}
                    placeholder="Escriba condiciones especiales de pago, planes de cuotas u otros..."
                    value={editSpecialFinancingDetails} onChange={e => setEditSpecialFinancingDetails(e.target.value)}
                    className="w-full bg-white border border-slate-300 rounded p-2 text-xs focus:border-indigo-500 font-sans"
                  />
                  <p className="text-[10px] text-slate-400 mt-1">Este texto será visible como glosa de facturación de asistencia dentro del portal del colegio.</p>
                </div>
              </div>

            </div>

            {/* Actions footer */}
            <div className="bg-slate-50 px-6 py-4 flex items-center justify-between border-t border-slate-200">
              <span className="text-[11px] text-slate-500 font-sans">
                ¿Desea guardar todos los cambios y actualizar el perfil legal del establecimiento?
              </span>
              <div className="flex space-x-2">
                <button
                  type="button"
                  onClick={() => setEditingSchool(null)}
                  className="bg-white hover:bg-slate-100 border border-slate-205 text-slate-750 font-bold px-4 py-2 rounded-xl text-xs cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="bg-indigo-600 hover:bg-indigo-700 text-white font-black px-5 py-2 rounded-xl text-xs shadow-md cursor-pointer"
                >
                  ✓ Guardar Ficha de Cliente
                </button>
              </div>
            </div>

          </form>
        </div>
      )}

      {/* 🧾 SIMULADOR DE DTE / PREVISUALIZACION Y ENVIO DE EXENTA/AFECTA FACTURA ELECTRÓNICA */}
      {previewInvoiceSchool && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div className="bg-white rounded-2xl w-full max-w-2xl overflow-hidden shadow-2xl border border-slate-100 flex flex-col justify-between my-8 animate-scale-up">
            
            {/* Header */}
            <div className="bg-emerald-900 text-white px-5 py-4 flex items-center justify-between border-b border-emerald-950 font-sans select-none border-b">
              <div className="flex items-center space-x-2">
                <FileText className="w-5 h-5 text-emerald-300 animate-pulse" />
                <div>
                  <h4 className="font-bold text-xs uppercase tracking-wider text-slate-100">Simulador DTE de Facturación Exenta/Afecta</h4>
                  <p className="text-[9.5px] text-emerald-200 font-mono">CLIENTE: {previewInvoiceSchool.name}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setPreviewInvoiceSchool(null)}
                className="text-emerald-250 hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Printable Invoice Page */}
            <div className="p-8 space-y-6 overflow-y-auto max-h-[500px] text-left text-slate-800" id="invoice-simulated">
              
              {/* SII Letterhead layout */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 border-b pb-4">
                <div className="space-y-1">
                  <span className="font-extrabold text-slate-950 text-sm tracking-tight block">ZENCLASS SOFTWARE S.A.</span>
                  <span className="text-[10px] text-slate-500 block uppercase font-sans">Desarrollo y licenciamiento de plataformas ERP</span>
                  <span className="text-[10px] text-slate-500 block font-sans">RUT: 76.582.410-K — Av. Providencia 1220, Santiago</span>
                  <span className="text-[10px] text-slate-500 block font-sans">Teléfono: +56 2 2488 9514 | soporte@zenclass.cl</span>
                </div>
                {/* SII Stamp Box color red code */}
                <div className="border-4 border-rose-605 p-3 text-center border-rose-600 text-rose-700 font-bold font-sans space-y-1 max-w-xs justify-self-end rounded-md bg-rose-50/20">
                  <span className="text-xs uppercase tracking-wide block font-black">R.U.T.: 76.582.410-K</span>
                  <span className="text-xs uppercase tracking-wider block font-black text-[12px]">FACTURA ELECTRÓNICA</span>
                  <span className="text-[11px] block font-extrabold font-mono text-rose-800 border-t border-b border-rose-600 py-0.5 my-1">
                    Nº {Math.floor(181400 + Math.random() * 20000)}
                  </span>
                  <span className="text-[9.5px] uppercase block leading-none font-extrabold">S.I.I. — SANTIAGO ORIENTE</span>
                </div>
              </div>

              {/* Receptant metadata */}
              <div className="p-4 bg-slate-50 rounded-lg border text-xs space-y-2">
                <h6 className="font-extrabold text-slate-900 border-b pb-1 font-sans">DATOS RECEPTOR DE COBRO</h6>
                <div className="grid grid-cols-2 gap-2 font-mono text-[10.5px]">
                  <div><strong className="font-sans">RAZÓN SOCIAL:</strong> {previewInvoiceSchool.corporation || previewInvoiceSchool.name}</div>
                  <div><strong className="font-sans">RUT COLEGIO:</strong> {previewInvoiceSchool.rbd || 'Sin RUT'}</div>
                  <div><strong className="font-sans">GIRO SII:</strong> {previewInvoiceSchool.giro || 'Servicios Educacionales / Colegio'}</div>
                  <div><strong className="font-sans">PERÍODO SUSCRIPCIÓN:</strong> {previewInvoiceSchool.billingPeriod || 'Junio 2026'}</div>
                  <div><strong className="font-sans">CONTACTO FINANZAS:</strong> {previewInvoiceSchool.encargadoPagosName || 'Sostenedor Legal'}</div>
                  <div><strong className="font-sans">CORREO DESTINO:</strong> {previewInvoiceSchool.correoSostenedor || previewInvoiceSchool.contactEmail}</div>
                </div>
              </div>

              {/* Items details table */}
              <div className="overflow-hidden border rounded-lg">
                <table className="w-full text-xs text-left">
                  <thead className="bg-slate-100 font-extrabold text-slate-600">
                    <tr>
                      <th className="p-2.5">Detalle Licenciamiento SaaS</th>
                      <th className="p-2.5 text-center">Cantidad</th>
                      <th className="p-2.5 text-right">Valor Unitario</th>
                      <th className="p-2.5 text-right">Total Neto</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y font-mono">
                    <tr>
                      <td className="p-2.5 font-sans">
                        <span className="font-bold text-slate-905 block">Suscripción Mensual ZenClass ERP (Plan {previewInvoiceSchool.subscriptionPlan || 'Plata'})</span>
                        <span className="text-[9.5px] text-slate-400">Arriendo de servidores, soporte institucional continuo y actualización legal.</span>
                      </td>
                      <td className="p-2.5 text-center font-sans">1 ciclo</td>
                      <td className="p-2.5 text-right">${previewInvoiceSchool.monthlyFee.toLocaleString('es-CL')}</td>
                      <td className="p-2.5 text-right">${previewInvoiceSchool.monthlyFee.toLocaleString('es-CL')}</td>
                    </tr>
                    {previewInvoiceSchool.planDiscount ? (
                      <tr className="bg-rose-50/40 text-rose-800">
                        <td className="p-2.5 font-sans">
                          <span className="font-bold text-rose-700 block">✓ Descuento Comercial Aplicado al Período</span>
                          <span className="text-[9.5px] text-rose-500">
                            Rebaja especial pactada ({previewInvoiceSchool.planDiscount}{previewInvoiceSchool.discountType === 'porcentaje' ? '%' : ' CLP'}).
                          </span>
                        </td>
                        <td className="p-2.5 text-center font-sans">-</td>
                        <td className="p-2.5 text-right font-sans">-</td>
                        <td className="p-2.5 text-right">
                          -${(() => {
                            const d = previewInvoiceSchool.planDiscount || 0;
                            return (previewInvoiceSchool.discountType === 'porcentaje' 
                              ? Math.round(previewInvoiceSchool.monthlyFee * (d/100)) 
                              : d).toLocaleString('es-CL');
                          })()}
                        </td>
                      </tr>
                    ) : null}
                  </tbody>
                </table>
              </div>

              {/* Mathematical totals widget */}
              <div className="grid grid-cols-2 gap-4">
                <div className="p-3 bg-slate-50 border border-slate-150 rounded-lg text-[10px] text-slate-400 flex flex-col justify-center leading-normal italic font-sans">
                  <span>* El presente documento constituye una previsualización oficial del DTE que se enviará automáticamente al email del sostenedor en formato PDF/XML.</span>
                </div>
                <div className="font-mono text-xs text-right space-y-1.5 justify-self-end w-64">
                  {(() => {
                    const d = previewInvoiceSchool.planDiscount || 0;
                    const discountAmount = previewInvoiceSchool.discountType === 'porcentaje' 
                      ? Math.round(previewInvoiceSchool.monthlyFee * (d/100)) 
                      : d;
                    const net = Math.max(0, previewInvoiceSchool.monthlyFee - discountAmount);
                    const iva = Math.round(net * 0.19);
                    const total = net + iva;

                    return (
                      <>
                        <div className="flex justify-between">
                          <span className="font-sans text-slate-500">Monto Neto:</span>
                          <span className="font-bold text-slate-700">${net.toLocaleString('es-CL')} CLP</span>
                        </div>
                        <div className="flex justify-between text-slate-400">
                          <span className="font-sans text-[10.5px]">IVA (19%):</span>
                          <span>${iva.toLocaleString('es-CL')} CLP</span>
                        </div>
                        <div className="flex justify-between border-t border-slate-300 pt-1.5 text-indigo-700 font-extrabold text-[13px]">
                          <span className="font-sans">TOTAL COBRO:</span>
                          <span className="font-black">${total.toLocaleString('es-CL')} CLP</span>
                        </div>
                      </>
                    );
                  })()}
                </div>
              </div>

            </div>

            {/* Footer buttons */}
            <div className="bg-slate-50 px-5 py-4 flex justify-between items-center border-t">
              <span className="text-[10px] text-slate-405 font-sans">
                Se enviará copia legal de esta factura a {previewInvoiceSchool.correoSostenedor || previewInvoiceSchool.contactEmail}.
              </span>
              <div className="flex space-x-2">
                <button
                  type="button"
                  onClick={() => setPreviewInvoiceSchool(null)}
                  className="bg-white hover:bg-slate-100 border text-slate-750 px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer"
                >
                  Cerrar
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const customBillingPeriod = previewInvoiceSchool.billingPeriod || 'Junio 2026';
                    const discount = previewInvoiceSchool.planDiscount || 0;
                    const discountAmount = previewInvoiceSchool.discountType === 'porcentaje' 
                      ? Math.round(previewInvoiceSchool.monthlyFee * (discount / 100)) 
                      : discount;
                    const finalNet = Math.max(0, previewInvoiceSchool.monthlyFee - discountAmount);
                    const MathIva = Math.round(finalNet * 0.19);
                    const MathTotal = finalNet + MathIva;

                    const newInvoice = {
                      id: `FAC-${Math.floor(8400 + Math.random() * 1500)}`,
                      schoolName: previewInvoiceSchool.name,
                      studentsCount: previewInvoiceSchool.studentsCount || 200,
                      period: customBillingPeriod,
                      baseAmountClp: finalNet,
                      ivaAmountClp: MathIva,
                      totalAmountClp: MathTotal,
                      status: 'Enviada' as const,
                      createdAt: new Date().toISOString().split('T')[0]
                    };

                    setSaasInvoices(prev => [newInvoice, ...prev]);
                    setPreviewInvoiceSchool(null);
                    alert(`✓ ¡FACTURA ENVIADA POR CORREO ELECTRÓNICO!\n\nSe ha despachado exitosamente el documento DTE con el desglose comercial a:\n📧 Sostenedor: ${previewInvoiceSchool.correoSostenedor || previewInvoiceSchool.contactEmail}\n✍ Período: ${customBillingPeriod}\n💵 Total: $${MathTotal.toLocaleString('es-CL')} CLP.`);
                  }}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white font-black px-4 py-1.5 rounded-lg text-xs cursor-pointer"
                >
                  ✉ Enviar Correo Oficial Factura
                </button>
              </div>
            </div>

          </div>
        </div>
      )}

      {/* 📧 Configuración Central de Envío de Correos Gmail API */}
      {activeSubTab === 'gmail-integracion' && (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-6 shadow-3xs text-slate-800 animate-fade-in text-left">
          <div className="border-b border-slate-100 pb-4">
            <span className="text-[10px] text-indigo-650 font-black uppercase tracking-wider">MÓDULO SAAS CENTRAL</span>
            <h3 className="text-base font-black text-slate-900 flex items-center gap-2 mt-0.5">
              <Mail className="w-5 h-5 text-indigo-650" />
              Integración de Casilla de Correo (Gmail API)
            </h3>
            <p className="text-slate-500 text-xs">
              Configure la cuenta de correo institucional de ZenClass (por ejemplo, <code>soporte@zenclass.cl</code> o <code>notificaciones@colegio.cl</code>) desde la cual el SaaS despachará automáticamente notificaciones de atraso, inasistencia y firmas OTP para todos los colegios contratantes de manera centralizada.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="md:col-span-2 space-y-4">
              <div className="bg-slate-50 border border-slate-200/60 rounded-xl p-5 space-y-3">
                <h4 className="text-xs font-extrabold text-slate-800 uppercase tracking-wide font-mono">
                  ¿Cómo funciona el motor de despacho SaaS central?
                </h4>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Para mantener el aislamiento y simplicidad de los colegios clientes, ZenClass centraliza el despacho de correos bajo una sola identidad verificada. Esto reduce los costos de infraestructura y evita la necesidad de configurar servidores SMTP individuales para cada colegio.
                </p>
                <div className="bg-indigo-50 border border-indigo-100 text-indigo-950 p-3.5 rounded-xl text-[11px] leading-relaxed flex gap-2.5">
                  <Info className="w-4.5 h-4.5 text-indigo-750 shrink-0 mt-0.5" />
                  <div>
                    <strong>Persistencia Multiusuario SaaS:</strong> El token de autenticación se almacena de forma segura en Firestore (colección <code>system_state</code>). Una vez enlazado por ti como Administrador SaaS de ZenClass, el sistema habilitará automáticamente el despacho de correos reales para todos los profesores, directivos y apoderados de todos los colegios de la red ZenClass.
                  </div>
                </div>
              </div>

              {/* Account selection / setup cards */}
              <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-black text-slate-900">
                    Estado de la Casilla de Envío ZenClass Central
                  </h4>
                  {senderConfig ? (
                    <span className="bg-emerald-50 text-emerald-800 border border-emerald-200 px-3 py-1 rounded-full text-[10px] font-extrabold uppercase flex items-center gap-1.5">
                      <CheckCircle className="w-3.5 h-3.5 text-emerald-600" />
                      Casilla Vinculada (Producción)
                    </span>
                  ) : (
                    <span className="bg-amber-50 text-amber-800 border border-amber-200 px-3 py-1 rounded-full text-[10px] font-extrabold uppercase flex items-center gap-1.5">
                      <AlertCircle className="w-3.5 h-3.5 text-amber-600" />
                      Modo Simulado (Sandbox)
                    </span>
                  )}
                </div>

                {senderConfig ? (
                  <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <div className="space-y-1">
                      <span className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wider font-mono">
                        Remitente de Envío Activo:
                      </span>
                      <p className="text-sm font-black text-slate-900 font-mono">
                        {senderConfig.email}
                      </p>
                      <p className="text-[10px] text-slate-450 font-semibold">
                        Token activo (Válido por 60 minutos. Se renovará automáticamente en el próximo ingreso o envío).
                      </p>
                    </div>
                    
                    <button
                      type="button"
                      onClick={handleUnlinkGmailSender}
                      className="bg-white hover:bg-rose-50 text-rose-700 font-black text-xs px-4 py-2 border border-slate-200 hover:border-rose-250 rounded-xl cursor-pointer transition-all shadow-3xs"
                    >
                      Desvincular Cuenta
                    </button>
                  </div>
                ) : (
                  <div className="border-2 border-dashed border-slate-200 rounded-xl p-6 text-center space-y-4 bg-slate-50/20">
                    <div className="bg-indigo-50 w-11 h-11 rounded-full flex items-center justify-center mx-auto text-indigo-700">
                      <Link2 className="w-5.5 h-5.5" />
                    </div>
                    <div className="max-w-md mx-auto space-y-1">
                      <p className="text-xs font-extrabold text-slate-800">
                        No hay ninguna cuenta de envío de Gmail configurada
                      </p>
                      <p className="text-slate-500 text-[11px] leading-normal">
                        Vincule la cuenta central de Gmail (por ejemplo, <code>institucional@zenclass.cl</code>) para habilitar de inmediato el despacho de correos electrónicos oficiales desde los servidores de Google.
                      </p>
                    </div>
                    
                    <button
                      type="button"
                      onClick={handleLinkGmailSender}
                      disabled={isLinkingGoogle}
                      className="bg-indigo-650 hover:bg-indigo-700 text-white font-extrabold text-xs px-5 py-2.5 rounded-xl cursor-pointer transition-all shadow-md hover:shadow-lg disabled:opacity-50 flex items-center gap-2 mx-auto"
                    >
                      {isLinkingGoogle ? (
                        <>
                          <RefreshCw className="w-4 h-4 animate-spin" />
                          Vinculando Cuenta...
                        </>
                      ) : (
                        <>
                          <Link2 className="w-4 h-4" />
                          Vincular Cuenta de Gmail Central
                        </>
                      )}
                    </button>
                  </div>
                )}
              </div>

              {/* Card to configure/edit custom Google OAuth Client ID */}
              <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4 shadow-3xs">
                <div className="flex items-start gap-3 border-b border-slate-100 pb-3">
                  <Settings className="w-5 h-5 text-indigo-650 shrink-0 mt-0.5" />
                  <div>
                    <h4 className="text-xs font-black text-slate-900">
                      Paso previo obligatorio: Configurar ID de Cliente OAuth (Google Cloud Console)
                    </h4>
                    <p className="text-[10px] text-slate-500 mt-0.5">
                      Para evitar errores de autorización como <strong>"Error 401: invalid_client"</strong>, debes crear un ID de cliente de OAuth en tu consola de Google Cloud y registrarlo aquí.
                    </p>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-extrabold text-slate-600 uppercase tracking-wide font-mono block">
                      ID de Cliente de OAuth de Google 2.0 (Aplicación Web)
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={oauthClientId}
                        onChange={(e) => setOauthClientId(e.target.value)}
                        placeholder="ej. 253301781262-abc123xyz.apps.googleusercontent.com"
                        className="flex-1 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs font-mono text-slate-800 placeholder-slate-400 focus:outline-none focus:border-indigo-500 focus:bg-white transition-all"
                      />
                      <button
                        type="button"
                        onClick={() => handleSaveOauthClientId(oauthClientId)}
                        disabled={isSavingOauth || !oauthClientId.trim()}
                        className="bg-indigo-650 hover:bg-indigo-700 text-white font-extrabold text-xs px-4 py-2 rounded-lg transition-colors cursor-pointer disabled:opacity-50 shrink-0"
                      >
                        {isSavingOauth ? 'Guardando...' : 'Guardar ID'}
                      </button>
                    </div>
                    {oauthClientId ? (
                      <p className="text-[10px] text-emerald-600 font-bold flex items-center gap-1 mt-1">
                        <CheckCircle className="w-3.5 h-3.5" /> ID de cliente personalizado guardado y activo.
                      </p>
                    ) : (
                      <p className="text-[10px] text-amber-600 font-bold flex items-center gap-1 mt-1 animate-pulse">
                        <AlertCircle className="w-3.5 h-3.5" /> No se ha ingresado un ID personalizado. El sistema usará el ID de Google Workspace configurado por defecto.
                      </p>
                    )}
                  </div>

                  {/* Accordion / List of instructions */}
                  <div className="bg-slate-50/70 border border-slate-150 rounded-xl p-4.5 space-y-3 text-xs text-slate-600 leading-relaxed">
                    <p className="font-extrabold text-slate-800 flex items-center gap-1.5 border-b border-slate-200/60 pb-1.5">
                      <HelpCircle className="w-4.5 h-4.5 text-indigo-650" />
                      Instrucciones para generar el ID de Cliente en Google Cloud:
                    </p>
                    <ol className="list-decimal list-inside space-y-2.5 text-[11px] pl-1">
                      <li>
                        Abre la <a href="https://console.cloud.google.com/apis/credentials?project=zenclass-3a873" target="_blank" rel="noopener noreferrer" className="text-indigo-650 hover:underline font-extrabold inline-flex items-center gap-0.5">Consola de Credenciales de Google Cloud <span className="font-mono text-[9px] bg-slate-100 px-1 py-0.5 rounded text-slate-600">(Proyecto: zenclass-3a873)</span></a>.
                      </li>
                      <li>
                        En la parte superior, haz clic en <strong className="text-slate-850">+ CREAR CREDENCIALES</strong> y selecciona la opción <strong className="text-slate-850">"ID de cliente de OAuth"</strong>.
                      </li>
                      <li>
                        En el menú desplegable de <strong>Tipo de aplicación</strong>, elige <strong className="text-slate-850">"Aplicación web"</strong>.
                      </li>
                      <li>
                        En el campo <strong>Nombre</strong>, escribe <code className="bg-slate-100/80 px-1 py-0.5 rounded font-mono">ZenClass Gmail Sender</code>.
                      </li>
                      <li>
                        En la sección de <strong>Orígenes de JavaScript autorizados</strong>, haz clic en <strong className="text-indigo-650">+ AGREGAR URI</strong> y pega estas dos direcciones exactas:
                        <div className="bg-slate-100/50 p-2 rounded-lg font-mono text-[10px] text-slate-700 mt-1 space-y-1 border border-slate-250 select-all">
                          <div>https://zenclass-3a873.firebaseapp.com</div>
                          <div>{window.location.origin}</div>
                        </div>
                      </li>
                      <li>
                        En la sección de <strong>URI de redireccionamiento autorizados</strong>, haz clic en <strong className="text-indigo-650">+ AGREGAR URI</strong> y añade exactamente las mismas dos direcciones de arriba:
                        <div className="bg-slate-100/50 p-2 rounded-lg font-mono text-[10px] text-slate-700 mt-1 space-y-1 border border-slate-250 select-all">
                          <div>https://zenclass-3a873.firebaseapp.com</div>
                          <div>{window.location.origin}</div>
                        </div>
                      </li>
                      <li>
                        Haz clic en el botón azul <strong className="text-indigo-650">Crear</strong>. Copia el <strong className="text-slate-850">ID de cliente</strong> que se muestra en pantalla (ej. un texto largo como <code className="font-mono text-slate-500 text-[10px]">253301781262-xxxxxxxxxx.apps.googleusercontent.com</code>).
                      </li>
                      <li>
                        Pégalo en el campo de texto de arriba, haz clic en el botón <strong className="text-indigo-650">"Guardar ID"</strong>, y finalmente presiona el botón <strong className="text-indigo-650">"Vincular Cuenta de Gmail Central"</strong> de arriba para iniciar sesión con tu cuenta de correo y autorizar los envíos reales.
                      </li>
                    </ol>
                  </div>
                </div>
              </div>
            </div>

            {/* Sidebar info */}
            <div className="space-y-4">
              <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-5 space-y-4">
                <h4 className="text-xs font-bold text-slate-900 border-b border-slate-200/60 pb-2">
                  Configuraciones del Canal de Envío
                </h4>
                <div className="space-y-3">
                  <div>
                    <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wide font-mono">Proveedor de Servicio</label>
                    <p className="text-xs font-bold text-slate-700 font-mono mt-0.5">Google OAuth2 API (Recomendado)</p>
                  </div>
                  <div>
                    <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wide font-mono">Estatus del Enlace</label>
                    <p className="text-xs font-bold text-slate-700 mt-0.5">{senderConfig ? '✓ Enlazado y Almacenado' : 'Simulación Sandbox'}</p>
                  </div>
                  <div>
                    <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wide font-mono">Bandeja de Entrada Destino</label>
                    <p className="text-xs font-bold text-indigo-700 mt-0.5">Automático (Apoderados, Sostenedores, Profesores)</p>
                  </div>
                </div>
              </div>

              <div className="bg-amber-50/60 border border-amber-250/60 rounded-xl p-5 space-y-2">
                <h4 className="text-xs font-bold text-amber-850 flex items-center gap-1.5">
                  <AlertTriangle className="w-4.5 h-4.5 shrink-0" />
                  Nota de Permisos
                </h4>
                <p className="text-slate-600 text-[11px] leading-relaxed">
                  Para que el despacho funcione correctamente, asegúrese de que la cuenta vinculada acepte el permiso de <strong>"Enviar correos en su nombre" (gmail.send)</strong> en la pantalla de autorización de Google.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
