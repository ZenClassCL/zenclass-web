import React, { useState } from 'react';
import { 
  Calendar, 
  Plus, 
  Lock, 
  Unlock, 
  Trash2, 
  FileText, 
  Check, 
  AlertTriangle, 
  Sliders, 
  TrendingUp, 
  Briefcase, 
  Users, 
  BookOpen, 
  Printer, 
  CheckCircle2, 
  X,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  Mail,
  ArrowUpDown,
  ArrowUp,
  ArrowDown
} from 'lucide-react';
import { PeriodParameters } from '../types';
import { sendSimulatedEmail } from './MailboxWidget';
import { getCollection, saveDocument } from '../lib/api';

interface PeriodosManagerProps {
  periodParams: Record<string, PeriodParameters>;
  setPeriodParams: (params: Record<string, PeriodParameters>) => void;
  selectedPeriod: string;
  setSelectedPeriod: (period: string) => void;
  activeRole: string;
  students?: any[];
  courses?: any[];
  workers?: any[];
}

export function PeriodosManager({
  periodParams,
  setPeriodParams,
  selectedPeriod,
  setSelectedPeriod,
  activeRole,
  students = [],
  courses = [],
  workers = []
}: PeriodosManagerProps) {
  // Tabs: 'list' or 'create'
  const [activeTab, setActiveTab] = useState<'list' | 'create'>('list');
  const [sortBy, setSortBy] = useState<'period' | 'academico' | 'rendicion'>('period');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSort = (field: 'period' | 'academico' | 'rendicion') => {
    if (sortBy === field) {
      setSortOrder(prev => prev === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortOrder('desc');
    }
  };

  // Form State for creating a period
  const [newPeriod, setNewPeriod] = useState<string>(v => {
    const currentYear = new Date().getFullYear();
    // find a year that is not already in periodParams
    let yr = currentYear;
    while (periodParams && periodParams[String(yr)]) {
      yr++;
    }
    return String(yr);
  });

  // Generate a list of years for selection/carousel (from 2015 to 2035)
  const carouselYears = Array.from({ length: 21 }, (_, i) => 2018 + i); // 2018 to 2038

  const getYearClassification = (yr: number) => {
    const savedOfficial = localStorage.getItem('official_active_period');
    let presentPeriodNum = 2026;
    if (savedOfficial) {
      presentPeriodNum = Number(savedOfficial);
    } else {
      try {
        const raw = localStorage.getItem('school_period_parameters');
        if (raw) {
          const parsed = JSON.parse(raw);
          const openPeriods = Object.keys(parsed).filter(y => parsed[y]?.status !== 'Cerrado');
          if (openPeriods.length > 0) {
            presentPeriodNum = Number(openPeriods.sort().reverse()[0]);
          }
        }
      } catch (e) {}
    }

    if (yr === presentPeriodNum) {
      return {
        label: `Año Activo Principal (${presentPeriodNum})`,
        type: 'baseline',
        badgeClass: 'bg-indigo-50 text-indigo-700 border-indigo-200 text-[9.5px]'
      };
    } else if (yr > presentPeriodNum) {
      const diff = yr - presentPeriodNum;
      return {
        label: `Año Siguiente al ${presentPeriodNum} (Planificación: +${diff} ${diff === 1 ? 'año' : 'años'})`,
        type: 'next',
        badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200 text-[9.5px]'
      };
    } else {
      const diff = presentPeriodNum - yr;
      return {
        label: `Año Anterior al ${presentPeriodNum} (Histórico/Respaldo: -${diff} ${diff === 1 ? 'año' : 'años'})`,
        type: 'previous',
        badgeClass: 'bg-slate-100 text-slate-700 border-slate-300 text-[9.5px]'
      };
    }
  };

  const [carouselStartIndex, setCarouselStartIndex] = useState<number>(() => {
    // defaults to centering around 2026
    const idx = carouselYears.indexOf(2026);
    return Math.max(0, Math.min(carouselYears.length - 5, idx - 2));
  });

  const [ufValue, setUfValue] = useState<number>(38200);
  const [utmValue, setUtmValue] = useState<number>(66400);
  const [interestRate, setInterestRate] = useState<number>(1.5);
  const [baseFee, setBaseFee] = useState<number>(0.02);
  const [inflationPercent, setInflationPercent] = useState<number>(4.0);
  
  // Back-up / physical documents simulation fields
  const [isPhysicalBackup, setIsPhysicalBackup] = useState<boolean>(false);
  const [physicalBackupTitle, setPhysicalBackupTitle] = useState<string>('Respaldo de Documentación Física de Matrículas y Actas de Notas');
  const [estimatedStudents, setEstimatedStudents] = useState<number>(180);
  const [estimatedCourses, setEstimatedCourses] = useState<number>(8);
  const [estimatedWorkers, setEstimatedWorkers] = useState<number>(15);
  const [estimatedRevenue, setEstimatedRevenue] = useState<number>(18500000);

  // Report Modal / Active state
  const [reportPeriodYear, setReportPeriodYear] = useState<string | null>(null);
  const [closingNotes, setClosingNotes] = useState<string>('');
  const [closingPeriodYear, setClosingPeriodYear] = useState<string | null>(null);

  // MFA safety controls for closure/reopening of periods
  const [closingMfaSent, setClosingMfaSent] = useState<boolean>(false);
  const [closingMfaCode, setClosingMfaCode] = useState<string>('');
  const [enteredCloseOTP, setEnteredCloseOTP] = useState<string>('');
  const [closeError, setCloseError] = useState<string | null>(null);

  const [reopeningPeriodYear, setReopeningPeriodYear] = useState<string | null>(null);
  const [reopeningMfaSent, setReopeningMfaSent] = useState<boolean>(false);
  const [reopeningMfaCode, setReopeningMfaCode] = useState<string>('');
  const [enteredReopenOTP, setEnteredReopenOTP] = useState<string>('');
  const [reopenError, setReopenError] = useState<string | null>(null);

  // States for 'Pre-Apertura Bancaria y Continuidad Contable'
  const [showPreAperturaModal, setShowPreAperturaModal] = useState<boolean>(false);
  const [selectedPreAperturaYear, setSelectedPreAperturaYear] = useState<string | null>(null);
  const [loadingPreAperturaData, setLoadingPreAperturaData] = useState<boolean>(false);
  const [preAperturaAccounts, setPreAperturaAccounts] = useState<any[]>([]);
  const [preAperturaTotalIncomes, setPreAperturaTotalIncomes] = useState<number>(0);
  const [actualIncomesBySub, setActualIncomesBySub] = useState<Record<string, number>>({ SEP: 0, PIE: 0, Regular: 0 });
  const [preAperturaSuccessMsg, setPreAperturaSuccessMsg] = useState<string | null>(null);
  const [preAperturaErrorMsg, setPreAperturaErrorMsg] = useState<string | null>(null);
  const [isSavingPreApertura, setIsSavingPreApertura] = useState<boolean>(false);

  // Handle period creation
  const handleCreatePeriod = (e: React.FormEvent) => {
    e.preventDefault();
    const periodStr = newPeriod.trim();
    
    if (!periodStr) {
      setErrorMsg('El año o nombre del período no puede estar vacío.');
      return;
    }

    const yearNum = Number(periodStr);
    const currentYearNum = Number(selectedPeriod) || 2026;
    if (isNaN(yearNum)) {
      setErrorMsg('El período ingresado debe ser un año de 4 dígitos válido.');
      return;
    }

    if (yearNum < 2026) {
      setErrorMsg('⚠️ Operación Denegada: No se pueden crear períodos anteriores al año de referencia base 2026.');
      return;
    }

    if (yearNum < currentYearNum) {
      setErrorMsg(`⚠️ Operación Denegada: No se pueden crear períodos anteriores al período actual de trabajo (${selectedPeriod}).`);
      return;
    }

    if (yearNum > 2026) {
      const prevYearStr = String(yearNum - 1);
      const prevYearParam = periodParams[prevYearStr];
      if (!prevYearParam) {
        setErrorMsg(`⚠️ Operación Denegada: Debe crear primero el período ${prevYearStr} antes de poder crear el período ${periodStr}.`);
        return;
      }
      if (prevYearParam.status !== 'Cerrado') {
        setErrorMsg(`⚠️ Operación Denegada: No se puede crear el período ${periodStr} sin antes haber cerrado definitivamente el período anterior ${prevYearStr}.`);
        return;
      }
    }

    if (periodParams[periodStr]) {
      setErrorMsg(`El período académico ${periodStr} ya se encuentra registrado.`);
      return;
    }

    // Build month-by-month default parameters for this new period
    const defaultMonthlyParams: Record<string, any> = {};
    const monthsListTemp = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
    
    // Dynamic predictive values based on the created year (assuming 2026 as baseline)
    const pUf = yearNum >= 2026 ? 37950 + (yearNum - 2026) * 1100 : 37950 - (2026 - yearNum) * 1100;
    const pUtm = yearNum >= 2026 ? 66200 + (yearNum - 2026) * 1900 : 66200 - (2026 - yearNum) * 1900;
    
    monthsListTemp.forEach((m, idx) => {
      defaultMonthlyParams[m] = {
        month: m,
        ufValue: Math.round(pUf + (idx * 35)),
        utmValue: Math.round(pUtm + (idx * 85)),
        carreraDocenteCLP: 1450000 + (idx * 6000),
        ipcPercent: idx === 2 ? 0.6 : idx === 8 ? 0.5 : 0.3,
        cotizacionAFPPercent: 11.4,
        cotizacionSaludPercent: 7.0,
        sueldoMinimoCLP: idx >= 6 ? 500000 : 460000,
        useValueCLP: Math.round(124300 + (idx * 155)),
        copagoCLP: 45000
      };
    });

    // Build the brand new period parameters
    const newParam: PeriodParameters = {
      period: periodStr,
      ufValue: pUf,
      utmValue: pUtm,
      monthlyInterestRate: 1.5,
      baseFeePerStudentUF: 0.02,
      inflationAdjusmentPercent: 4.5,
      status: 'Abierto',
      rendicionStatus: 'Abierto',
      monthlyParams: defaultMonthlyParams
    };

    const updated = {
      ...periodParams,
      [periodStr]: newParam
    };

    setPeriodParams(updated);
    
    // Save to localStorage immediately
    localStorage.setItem('school_period_parameters', JSON.stringify(updated));

    setSuccessMsg(`✅ Período Académico ${periodStr} creado con éxito. Utilice la barra de selección de períodos en la esquina superior para activar y trabajar en él.`);
    setErrorMsg(null);
    setActiveTab('list');

    // Reset defaults for next year option
    setNewPeriod(String(Number(periodStr) + 1));
  };

  // Close period
  const handleOpenCloseModal = (year: string) => {
    setErrorMsg(null);
    const closedKey = `closed_courses_list_${year}`;
    const closedCourses = JSON.parse(localStorage.getItem(closedKey) || '[]');
    const courseNames = courses.map(c => c.name);
    const pendingCourses = courseNames.filter(name => !closedCourses.includes(name));

    if (courseNames.length > 0 && pendingCourses.length > 0) {
      setErrorMsg(`⚠️ Bloqueo de Seguridad: No se puede cerrar el periodo académico ${year} porque aún existen ${pendingCourses.length} cursos abiertos. Debe cerrar todos los cursos primero desde el módulo de Matrícula > Cierre de Año. Cursos pendientes: ${pendingCourses.join(', ')}.`);
      return;
    }

    // Verify next year's courses are already created
    const nextYear = String(Number(year) + 1);
    const nextYearCoursesKey = `school_courses_${nextYear}`;
    const nextYearCourses = JSON.parse(localStorage.getItem(nextYearCoursesKey) || '[]');
    const nextYearCourseNames = nextYearCourses.map((c: any) => c.name);
    const missingNextYearCourses = courseNames.filter(name => !nextYearCourseNames.includes(name));

    if (courseNames.length > 0 && (nextYearCourses.length === 0 || missingNextYearCourses.length > 0)) {
      setErrorMsg(`⚠️ Bloqueo de Planificación: Para cerrar el periodo académico ${year}, primero debe crear los correspondientes cursos en el año siguiente ${nextYear}. Cursos faltantes por crear en el año ${nextYear}: ${missingNextYearCourses.length > 0 ? missingNextYearCourses.join(', ') : 'Todos los cursos'}.`);
      return;
    }

    setClosingPeriodYear(year);
    setClosingNotes(`Cierre normal del período académico anual ${year}. Consolidación de actas, registro de asistencia digitalizada y matrículas físicas respaldadas.`);
    setClosingMfaSent(false);
    setClosingMfaCode('');
    setEnteredCloseOTP('');
    setCloseError(null);
  };

  const handleRequestCloseMFA = () => {
    if (!closingPeriodYear) return;
    const codeVal = String(Math.floor(10000 + Math.random() * 90000)); // 5-digit verification code
    setClosingMfaCode(codeVal);
    setClosingMfaSent(true);
    setCloseError(null);
    sendSimulatedEmail(
      'pablo.gutierrez@zenclassapp.com',
      `🔒 [ZenClass] Código de Autorización para Cierre de Periodo ${closingPeriodYear}`,
      `Estimado Sostenedor,
      
      Hemos recibido una solicitud para cerrar de forma definitiva el periodo académico anual ${closingPeriodYear}.
      
      Al concretar esta operación, todos los módulos de asistencia, notas y cargas docentes correspondientes a este año lectivo se bloquearán de manera irrevocable a modo de "Solo Lectura".
      
      Para validar esta operación, asigne el siguiente Código de Firma de 5 números en la ventana de confirmación:
      
      Código de Firma (OTP): ${codeVal}
      
      Si usted no reconoció esta consulta, por favor contacte de inmediato con seguridad@sineduc.cl.`,
      codeVal
    );
  };

  const handleConfirmClosePeriod = () => {
    if (!closingPeriodYear) return;

    const closedKey = `closed_courses_list_${closingPeriodYear}`;
    const closedCourses = JSON.parse(localStorage.getItem(closedKey) || '[]');
    const courseNames = courses.map(c => c.name);
    const pendingCourses = courseNames.filter(name => !closedCourses.includes(name));

    if (courseNames.length > 0 && pendingCourses.length > 0) {
      setCloseError(`Bloqueo de Seguridad: No se puede cerrar el periodo. Quedan cursos abiertos: ${pendingCourses.join(', ')}`);
      return;
    }

    // Verify next year's courses are already created
    const nextYear = String(Number(closingPeriodYear) + 1);
    const nextYearCoursesKey = `school_courses_${nextYear}`;
    const nextYearCourses = JSON.parse(localStorage.getItem(nextYearCoursesKey) || '[]');
    const nextYearCourseNames = nextYearCourses.map((c: any) => c.name);
    const missingNextYearCourses = courseNames.filter(name => !nextYearCourseNames.includes(name));

    if (courseNames.length > 0 && (nextYearCourses.length === 0 || missingNextYearCourses.length > 0)) {
      setCloseError(`⚠️ Bloqueo de Planificación: Para cerrar el periodo académico, primero debe crear los correspondientes cursos en el año siguiente ${nextYear}. Cursos faltantes por crear en ${nextYear}: ${missingNextYearCourses.length > 0 ? missingNextYearCourses.join(', ') : 'Todos los cursos'}.`);
      return;
    }

    if (!closingMfaSent) {
      setCloseError('Debe solicitar la Segunda Clave que llegará a su correo electrónico antes de proceder.');
      return;
    }

    if (!enteredCloseOTP || enteredCloseOTP.trim().toUpperCase() !== closingMfaCode.toUpperCase()) {
      setCloseError('La Segunda Clave ingresada es incorrecta o no coincide con la enviada a su correo.');
      return;
    }

    const currentPeriodParams = periodParams[closingPeriodYear];
    if (!currentPeriodParams) return;

    // Build the closing report
    const updatedParam: PeriodParameters = {
      ...currentPeriodParams,
      status: 'Cerrado',
      closedAt: new Date().toISOString().split('T')[0],
      closedBy: 'Dirección del Establecimiento (MFA Verificado)',
      closureReport: {
        totalStudents: isPhysicalBackup ? Number(estimatedStudents) : students.length || 140,
        totalCourses: isPhysicalBackup ? Number(estimatedCourses) : courses.length || 8,
        totalWorkers: isPhysicalBackup ? Number(estimatedWorkers) : workers.length || 18,
        totalRevenueCLP: isPhysicalBackup ? Number(estimatedRevenue) : (students.length || 140) * 12 * 45000, // Simulated estimate
        closingNotes: closingNotes || 'Sin comentarios.'
      }
    };

    const updated = {
      ...periodParams,
      [closingPeriodYear]: updatedParam
    };

    setPeriodParams(updated);
    localStorage.setItem('school_period_parameters', JSON.stringify(updated));
    setSuccessMsg(`🔒 Período ${closingPeriodYear} cerrado de forma definitiva utilizando verificación de Segunda Clave.`);
    setClosingPeriodYear(null);
  };

  // Reopen period logic
  const handleOpenReopenModal = (year: string) => {
    setReopeningPeriodYear(year);
    setReopeningMfaSent(false);
    setReopeningMfaCode('');
    setEnteredReopenOTP('');
    setReopenError(null);
  };

  const handleRequestReopenMFA = () => {
    if (!reopeningPeriodYear) return;
    const codeVal = String(Math.floor(10000 + Math.random() * 90000));
    setReopeningMfaCode(codeVal);
    setReopeningMfaSent(true);
    setReopenError(null);
    sendSimulatedEmail(
      'pablo.gutierrez@zenclassapp.com',
      `🔓 [ZenClass] Código de Autorización para Reapertura de Periodo Académico ${reopeningPeriodYear}`,
      `Estimado Sostenedor,
      
      Se ha iniciado una solicitud de Reapertura del año escolar ${reopeningPeriodYear} que se encontraba en estado Cerrado y Protegido.
      
      Esta reactivación permitirá a los coordinadores, directores y docentes volver a modificar calificaciones, cambiar folios del Libro de Matrícula y alterar asistencias diarias del Calendario Escolar.
      
      Ingrese el siguiente Código de Firma de 5 números para desbloquear el período:
      
      Código de Firma (OTP): ${codeVal}
      
      Este código expira en 10 minutos por razones de auditoría reglamentaria del Mineduc (RICE).`,
      codeVal
    );
  };

  const handleConfirmReopenPeriod = () => {
    if (!reopeningPeriodYear) return;

    if (!reopeningMfaSent) {
      setReopenError('Debe solicitar la Segunda Clave que llegará a su correo electrónico antes de reabrir el año.');
      return;
    }

    if (!enteredReopenOTP || enteredReopenOTP.trim().toUpperCase() !== reopeningMfaCode.toUpperCase()) {
      setReopenError('La Segunda Clave ingresada es incorrecta o no coincide con la enviada a su correo.');
      return;
    }

    const currentPeriodParams = periodParams[reopeningPeriodYear];
    if (!currentPeriodParams) return;

    // Build the reopened params
    const updatedParam: PeriodParameters = {
      ...currentPeriodParams,
      status: 'Abierto',
      closedAt: undefined,
      closedBy: undefined,
      closureReport: undefined
    };

    const updated = {
      ...periodParams,
      [reopeningPeriodYear]: updatedParam
    };

    setPeriodParams(updated);
    localStorage.setItem('school_period_parameters', JSON.stringify(updated));
    setSuccessMsg(`🔓 Período académico ${reopeningPeriodYear} reactivado correctamente. El Libro de Matrícula y Libro Digital vuelven a aceptar modificaciones.`);
    setReopeningPeriodYear(null);
  };

  // Pre-Apertura Bancaria and Continuity Logic
  const handleOpenPreApertura = async (year: string) => {
    setSelectedPreAperturaYear(year);
    setShowPreAperturaModal(true);
    setLoadingPreAperturaData(true);
    setPreAperturaSuccessMsg(null);
    setPreAperturaErrorMsg(null);

    try {
      // Fetch data for the specified year/period
      const bankAccts = await getCollection<{ id?: string; name: string; tipo?: string; banco?: string; numero?: string; saldoInicial?: number; subvencion?: string }>(`school_saved_bank_accounts_${year}`);
      const ingresosList = await getCollection<any>(`school_rend_ingresos_v2_${year}`);
      const remuList = await getCollection<any>(`school_rend_remu_v2_${year}`);
      const honoList = await getCollection<any>(`school_rend_hono_v2_${year}`);
      const comprasList = await getCollection<any>(`school_rend_compras_v3_${year}`);

      // Compute total incomes
      const totalIncomes = ingresosList.reduce((acc, curr) => acc + (curr.montoIngreso || 0), 0);
      setPreAperturaTotalIncomes(totalIncomes);

      // If no bank accounts exist, let's suggest default ones
      const resolvedAccounts = bankAccts.length > 0 ? [...bankAccts] : [
        { id: 'ACCT-EstadoCorriente1234', name: 'Banco Estado - Cuenta Corriente *1234', tipo: 'Cuenta Corriente', banco: 'Banco Estado', numero: '1234', saldoInicial: 10000000, subvencion: 'Regular' },
        { id: 'ACCT-ChileSEP5678', name: 'Banco de Chile - Cuenta SEP *5678', tipo: 'Cuenta Corriente', banco: 'Banco de Chile', numero: '5678', saldoInicial: 15000000, subvencion: 'SEP' },
        { id: 'ACCT-BCIGeneral9012', name: 'BCI - Cuenta General *9012', tipo: 'Cuenta Corriente', banco: 'BCI', numero: '9012', saldoInicial: 8000000, subvencion: 'PIE' }
      ];

      // Calculate total actual revenues (Ingresos) by subvencion from ledger
      const incomesBySub = {
        SEP: ingresosList.filter(i => (i.subvencion || '').toUpperCase() === 'SEP').reduce((acc, i) => acc + (i.montoIngreso || 0), 0),
        PIE: ingresosList.filter(i => (i.subvencion || '').toUpperCase() === 'PIE').reduce((acc, i) => acc + (i.montoIngreso || 0), 0),
        Regular: ingresosList.filter(i => {
          const s = (i.subvencion || '').toUpperCase();
          return s !== 'SEP' && s !== 'PIE';
        }).reduce((acc, i) => acc + (i.montoIngreso || 0), 0)
      };

      setActualIncomesBySub(incomesBySub);

      // Keep track of distributed incomes to avoid over-assigning
      const distributedIncomes: Record<string, number> = { SEP: 0, PIE: 0, Regular: 0 };

      // For each bank account, estimate Egresos and suggested Incomes
      const accountsWithBalances = resolvedAccounts.map((acct, idx) => {
        let totalEgresos = 0;

        // Sum remuneraciones
        remuList.forEach(r => {
          if (r.isMultiplePagos && r.pagos) {
            r.pagos.forEach((p: any) => {
              if (p.cuentaOrigen === acct.name || p.cuentaOrigen === acct.id) {
                totalEgresos += p.monto || 0;
              }
            });
          } else if (r.cuentaOrigen === acct.name || r.cuentaOrigen === acct.id) {
            totalEgresos += r.montoGasto || 0;
          }
        });

        // Sum honorarios
        honoList.forEach(h => {
          if (h.isMultiplePagos && h.pagos) {
            h.pagos.forEach((p: any) => {
              if (p.cuentaOrigen === acct.name || p.cuentaOrigen === acct.id) {
                totalEgresos += p.monto || 0;
              }
            });
          } else if (h.cuentaOrigen === acct.name || h.cuentaOrigen === acct.id) {
            totalEgresos += h.montoGasto || 0;
          }
        });

        // Sum compras
        comprasList.forEach(c => {
          if (c.isMultiplePagos && c.pagos) {
            c.pagos.forEach((p: any) => {
              if (p.cuentaOrigen === acct.name || p.cuentaOrigen === acct.id) {
                totalEgresos += p.monto || 0;
              }
            });
          } else if (c.cuentaOrigen === acct.name || c.cuentaOrigen === acct.id) {
            totalEgresos += c.montoGasto || 0;
          }
        });

        // Identify account's subvención
        let subType: 'Regular' | 'SEP' | 'PIE' = 'Regular';
        if (acct.subvencion) {
          const upper = acct.subvencion.toUpperCase();
          if (upper === 'SEP') subType = 'SEP';
          else if (upper === 'PIE') subType = 'PIE';
        } else {
          const lowerName = (acct.name || '').toLowerCase();
          if (lowerName.includes('sep')) subType = 'SEP';
          else if (lowerName.includes('pie')) subType = 'PIE';
        }

        // Determine default or registered initial balance
        const defaultSaldoInicial = subType === 'SEP' ? 15000000 : subType === 'PIE' ? 8000000 : 10000000;
        const resolvedSaldoInicial = typeof acct.saldoInicial === 'number' ? acct.saldoInicial : defaultSaldoInicial;

        // Allocate the subvención's total income to the FIRST account of that subvención
        let assignedIncome = 0;
        const matchingAccountsOfThisSub = resolvedAccounts.filter(a => {
          let aSub: 'Regular' | 'SEP' | 'PIE' = 'Regular';
          if (a.subvencion) {
            const up = a.subvencion.toUpperCase();
            if (up === 'SEP') aSub = 'SEP';
            else if (up === 'PIE') aSub = 'PIE';
          } else {
            const ln = (a.name || '').toLowerCase();
            if (ln.includes('sep')) aSub = 'SEP';
            else if (ln.includes('pie')) aSub = 'PIE';
          }
          return aSub === subType;
        });

        const firstMatchingIndex = resolvedAccounts.findIndex(a => a.id === matchingAccountsOfThisSub[0]?.id || a.name === matchingAccountsOfThisSub[0]?.name);
        const currentAbsoluteIndex = resolvedAccounts.findIndex(a => a.id === acct.id || a.name === acct.name);

        if (currentAbsoluteIndex === firstMatchingIndex) {
          assignedIncome = incomesBySub[subType];
          distributedIncomes[subType] += assignedIncome;
        }

        const finalSaldo = resolvedSaldoInicial + assignedIncome - totalEgresos;

        return {
          id: acct.id || `ACCT-${(acct.name || '').replace(/[^A-Za-z0-9]/g, '')}`,
          name: acct.name,
          tipo: acct.tipo || 'Cuenta Corriente',
          banco: acct.banco || 'Otro',
          numero: acct.numero || '0000',
          subvencion: subType,
          saldoInicial: resolvedSaldoInicial,
          egresos: totalEgresos,
          ingresosAsignados: assignedIncome,
          saldoFinal: finalSaldo
        };
      });

      setPreAperturaAccounts(accountsWithBalances);
    } catch (e) {
      console.error(e);
      setPreAperturaErrorMsg('Error al recuperar transacciones bancarias del periodo actual.');
    } finally {
      setLoadingPreAperturaData(false);
    }
  };

  const handleExecutePreApertura = async () => {
    if (!selectedPreAperturaYear) return;
    setIsSavingPreApertura(true);
    setPreAperturaSuccessMsg(null);
    setPreAperturaErrorMsg(null);

    const nextYear = String(Number(selectedPreAperturaYear) + 1);

    try {
      // 1. Ensure target next period exists in parameters
      let updatedParams = { ...periodParams };
      if (!updatedParams[nextYear]) {
        const defaultMonthlyParams: Record<string, any> = {};
        const monthsListTemp = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
        const pUf = Number(nextYear) >= 2026 ? 37950 + (Number(nextYear) - 2026) * 1100 : 37950;
        const pUtm = Number(nextYear) >= 2026 ? 66200 + (Number(nextYear) - 2026) * 1900 : 66200;
        
        monthsListTemp.forEach((m, idx) => {
          defaultMonthlyParams[m] = {
            month: m,
            ufValue: Math.round(pUf + (idx * 35)),
            utmValue: Math.round(pUtm + (idx * 85)),
            carreraDocenteCLP: 1450000 + (idx * 6000),
            ipcPercent: idx === 2 ? 0.6 : idx === 8 ? 0.5 : 0.3,
            cotizacionAFPPercent: 11.4,
            cotizacionSaludPercent: 7.0,
            sueldoMinimoCLP: idx >= 6 ? 500000 : 460000,
            useValueCLP: Math.round(124300 + (idx * 155)),
            copagoCLP: 45000
          };
        });

        const newParam: PeriodParameters = {
          period: nextYear,
          ufValue: pUf,
          utmValue: pUtm,
          monthlyInterestRate: 1.5,
          baseFeePerStudentUF: 0.02,
          inflationAdjusmentPercent: 4.5,
          status: 'Abierto',
          rendicionStatus: 'Abierto',
          monthlyParams: defaultMonthlyParams
        };

        updatedParams[nextYear] = newParam;
        setPeriodParams(updatedParams);
        localStorage.setItem('school_period_parameters', JSON.stringify(updatedParams));
      }

      // 2. Save each bank account into next year's collection
      for (const acct of preAperturaAccounts) {
        const nextYearAccount = {
          id: acct.id,
          name: acct.name,
          tipo: acct.tipo,
          banco: acct.banco,
          numero: acct.numero,
          saldoInicial: acct.saldoFinal, // Final balance of previous year is the initial balance of next year!
          subvencion: acct.subvencion || 'Regular'
        };
        await saveDocument(`school_saved_bank_accounts_${nextYear}`, nextYearAccount.id, nextYearAccount);

        // 3. Create a transaction of opening balance (Apertura) in the next year's incomes ledger
        if (acct.saldoFinal > 0) {
          const openingIncome = {
            id: `APERTURA-${acct.id}-${nextYear}`,
            rbd: '14920',
            subvencion: acct.subvencion || 'Regular',
            codigoCuenta: '110101',
            tipoDocumento: 'MEMO',
            nroDocumento: '001',
            fechaDocumento: `${nextYear}-01-02`,
            fechaIngreso: `${nextYear}-01-02`,
            descripcionIngreso: `Saldo de Apertura - Continuidad de Cuenta ${acct.name} desde Período ${selectedPreAperturaYear} (Subvención: ${acct.subvencion})`,
            montoIngreso: acct.saldoFinal,
            prioritario: true
          };
          await saveDocument(`school_rend_ingresos_v2_${nextYear}`, openingIncome.id, openingIncome);
        }
      }

      setPreAperturaSuccessMsg(`🚀 ¡Pre-Apertura del Año ${nextYear} completada de forma exitosa! Se han exportado ${preAperturaAccounts.length} cuentas bancarias con sus respectivos saldos de arrastre cargados en el libro contable de ingresos del nuevo año escolar.`);
      setSuccessMsg(`✅ Continuidad Contable para ${nextYear} configurada exitosamente basada en los saldos bancarios de ${selectedPreAperturaYear}.`);
    } catch (e) {
      console.error(e);
      setPreAperturaErrorMsg('Error al ejecutar el proceso de pre-apertura y transferencia de saldos.');
    } finally {
      setIsSavingPreApertura(false);
    }
  };

  // Delete period (Only allowed if open)
  const handleDeletePeriod = (year: string) => {
    const period = periodParams[year];
    if (!period) return;

    if (period.status === 'Cerrado') {
      setErrorMsg(`No se puede eliminar el período ${year} porque ya se encuentra cerrado.`);
      return;
    }

    if (window.confirm(`⚠️ ¿Está seguro que desea eliminar el período académico ${year}? Esta acción no se puede deshacer.`)) {
      const updated = { ...periodParams };
      delete updated[year];
      setPeriodParams(updated);
      localStorage.setItem('school_period_parameters', JSON.stringify(updated));

      // If the deleted period was active, switch to someone else or empty
      if (selectedPeriod === year) {
        const remainingKeys = Object.keys(updated).sort();
        const nextActive = remainingKeys.length > 0 ? remainingKeys[remainingKeys.length - 1] : '';
        setSelectedPeriod(nextActive);
        localStorage.setItem('selected_period', nextActive);
      }

      setSuccessMsg(`❌ Período académico ${year} eliminado de la base de datos.`);
    }
  };

  // Toggle activation of a period to browse/edit its context
  const handleSelectActivePeriod = (year: string) => {
    setSelectedPeriod(year);
    localStorage.setItem('selected_period', year);
    setSuccessMsg(`📅 Contexto de la Plataforma cambiado al Período Académico ${year}.`);
  };

  const activeReportParams = reportPeriodYear ? periodParams[reportPeriodYear] : null;

  return (
    <div className="space-y-6" id="periodos-manager-root">
      {/* Tab Menu Header - Styled consistently with other configurations having tabs */}
      <div className="bg-slate-100 rounded-2xl p-1.5 border border-slate-200">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('list')}
            className={`flex items-center justify-start gap-3 py-3 px-4 rounded-xl font-extrabold text-xs transition-all cursor-pointer border ${
              activeTab === 'list'
                ? 'bg-white text-indigo-950 shadow-sm border-slate-200/80 font-black'
                : 'border-transparent text-slate-600 hover:text-slate-900 hover:bg-white/50'
            }`}
          >
            <span className="text-base select-none shrink-0">📅</span>
            <div className="text-left min-w-0">
              <span className="block leading-none font-black truncate text-[11px]">Listado de Períodos Académicos</span>
              <span className="block text-[9px] text-slate-400 font-medium mt-1 truncate">Ver y gestionar años escolares</span>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('create')}
            className={`flex items-center justify-start gap-3 py-3 px-4 rounded-xl font-extrabold text-xs transition-all cursor-pointer border ${
              activeTab === 'create'
                ? 'bg-white text-indigo-950 shadow-sm border-slate-200/80 font-black'
                : 'border-transparent text-slate-600 hover:text-slate-900 hover:bg-white/50'
            }`}
          >
            <span className="text-base select-none shrink-0">➕</span>
            <div className="text-left min-w-0">
              <span className="block leading-none font-black truncate text-[11px]">Registrar / Crear Nuevo Período</span>
              <span className="block text-[9px] text-slate-400 font-medium mt-1 truncate">Configurar nuevo año académico</span>
            </div>
          </button>
        </div>
      </div>

      {/* Messages */}
      {successMsg && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 p-3 rounded-lg text-xs font-bold flex items-center justify-between">
          <span>{successMsg}</span>
          <button onClick={() => setSuccessMsg(null)} className="text-emerald-550 hover:text-emerald-700">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {errorMsg && (
        <div className="bg-rose-50 border border-rose-200 text-rose-800 p-3 rounded-lg text-xs font-bold flex items-center justify-between">
          <span>{errorMsg}</span>
          <button onClick={() => setErrorMsg(null)} className="text-rose-550 hover:text-rose-700">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {activeTab === 'list' ? (
        <div className="space-y-6">
          {/* Informational Panel */}
          <div className="bg-linear-to-r from-violet-50 to-indigo-50 border border-violet-100 p-5 rounded-2xl flex items-start gap-4 shadow-3xs">
            <div className="p-3 bg-violet-600 rounded-xl text-white shadow-xs">
              <Calendar className="w-5 h-5" />
            </div>
            <div className="space-y-1">
              <h4 className="text-xs font-black text-slate-900 tracking-tight uppercase">
                Control de Períodos de Matrícula e Historial Escolar
              </h4>
              <p className="text-slate-650 text-[11px] leading-relaxed max-w-3xl">
                ZenClass requiere un período académico activo para sincronizar las bases de datos de estudiantes, cursos y RRHH. Usted puede registrar años anteriores para digitalizar y respaldar documentos históricos, cerrar periodos cerrados para bloquear cambios accidentales y generar actas de cierre anuales.
              </p>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-slate-150 overflow-hidden shadow-3xs">
            <div className="p-4 bg-slate-50 border-b border-slate-150 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
              <div>
                <h3 className="text-xs font-black text-slate-800 uppercase tracking-wider">Períodos Registrados</h3>
                <p className="text-[10px] text-slate-400 mt-0.5">Gestione cada año. Haga clic en las columnas para ordenar por Período, Estado del Año Académico o Rendición de Cuentas.</p>
              </div>
              <span className="text-[10.5px] text-slate-500 font-bold">
                Período actual de trabajo en plataforma: <strong className="bg-violet-100 text-violet-700 px-2 py-0.5 rounded text-xs">{selectedPeriod || 'No Seleccionado'}</strong>
              </span>
            </div>

            {Object.keys(periodParams).length === 0 ? (
              <div className="p-12 text-center space-y-4">
                <AlertTriangle className="w-12 h-12 text-amber-500 mx-auto" />
                <div className="space-y-1">
                  <h4 className="font-bold text-slate-800 text-sm">No existen períodos creados</h4>
                  <p className="text-slate-500 text-xs max-w-md mx-auto">
                    Debe registrar al menos un período para comenzar a ingresar información científica y administrativa en el establecimiento escolar.
                  </p>
                </div>
                <button
                  onClick={() => setActiveTab('create')}
                  className="bg-violet-600 hover:bg-violet-700 text-white text-xs font-bold py-2 px-4 rounded-lg shadow-3xs cursor-pointer inline-flex items-center gap-2"
                >
                  <Plus className="w-4 h-4" /> Crear Primer Período
                </button>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs text-slate-600">
                  <thead className="bg-slate-100 uppercase text-[9.5px] font-bold text-slate-500 select-none border-b border-slate-150">
                    <tr>
                      <th 
                        onClick={() => handleSort('period')} 
                        className="px-6 py-3 cursor-pointer hover:bg-slate-200 hover:text-slate-800 transition-colors group select-none"
                      >
                        <div className="flex items-center gap-1.5">
                          <span>Período / Año</span>
                          {sortBy === 'period' ? (
                            sortOrder === 'asc' ? <ArrowUp className="w-3.5 h-3.5 text-indigo-600 animate-fade-in" /> : <ArrowDown className="w-3.5 h-3.5 text-indigo-600 animate-fade-in" />
                          ) : (
                            <ArrowUpDown className="w-3.5 h-3.5 text-slate-450 opacity-40 group-hover:opacity-100 transition-opacity" />
                          )}
                        </div>
                      </th>
                      <th 
                        onClick={() => handleSort('academico')} 
                        className="px-6 py-3 cursor-pointer hover:bg-slate-200 hover:text-slate-800 transition-colors group select-none"
                      >
                        <div className="flex items-center gap-1.5">
                          <span>Estado Año Académico</span>
                          {sortBy === 'academico' ? (
                            sortOrder === 'asc' ? <ArrowUp className="w-3.5 h-3.5 text-indigo-600 animate-fade-in" /> : <ArrowDown className="w-3.5 h-3.5 text-indigo-600 animate-fade-in" />
                          ) : (
                            <ArrowUpDown className="w-3.5 h-3.5 text-slate-450 opacity-40 group-hover:opacity-100 transition-opacity" />
                          )}
                        </div>
                      </th>
                      <th 
                        onClick={() => handleSort('rendicion')} 
                        className="px-6 py-3 cursor-pointer hover:bg-slate-200 hover:text-slate-800 transition-colors group select-none"
                      >
                        <div className="flex items-center gap-1.5">
                          <span>Rendición de Cuentas</span>
                          {sortBy === 'rendicion' ? (
                            sortOrder === 'asc' ? <ArrowUp className="w-3.5 h-3.5 text-indigo-600 animate-fade-in" /> : <ArrowDown className="w-3.5 h-3.5 text-indigo-600 animate-fade-in" />
                          ) : (
                            <ArrowUpDown className="w-3.5 h-3.5 text-slate-450 opacity-40 group-hover:opacity-100 transition-opacity" />
                          )}
                        </div>
                      </th>
                      <th className="px-6 py-3 select-none">Respaldo Físico</th>
                      <th className="px-6 py-3 text-right select-none">Acciones de Control</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-150">
                    {(() => {
                      const savedOfficial = localStorage.getItem('official_active_period');
                      let presentPeriod = savedOfficial || '2026';
                      if (!savedOfficial && periodParams) {
                        const openPeriods = Object.keys(periodParams).filter(yr => periodParams[yr]?.status !== 'Cerrado');
                        if (openPeriods.length > 0) {
                          presentPeriod = openPeriods.sort().reverse()[0];
                        }
                      }

                      const sortedYears = Object.keys(periodParams || {}).sort((a, b) => {
                        if (sortBy === 'period') {
                          return sortOrder === 'asc' ? a.localeCompare(b) : b.localeCompare(a);
                        }
                        
                        if (sortBy === 'academico') {
                          const statusA = periodParams[a]?.status || 'Abierto';
                          const statusB = periodParams[b]?.status || 'Abierto';
                          
                          const valA = statusA === 'Abierto' ? 1 : 0;
                          const valB = statusB === 'Abierto' ? 1 : 0;
                          
                          if (valA !== valB) {
                            return sortOrder === 'asc' ? valA - valB : valB - valA;
                          }
                          return b.localeCompare(a);
                        }
                        
                        if (sortBy === 'rendicion') {
                          const statusA = periodParams[a]?.rendicionStatus || 'Abierto';
                          const statusB = periodParams[b]?.rendicionStatus || 'Abierto';
                          
                          const valA = statusA === 'Abierto' ? 1 : 0;
                          const valB = statusB === 'Abierto' ? 1 : 0;
                          
                          if (valA !== valB) {
                            return sortOrder === 'asc' ? valA - valB : valB - valA;
                          }
                          return b.localeCompare(a);
                        }
                        
                        return b.localeCompare(a);
                      });

                      return sortedYears.map((yr) => {
                        const p = periodParams[yr];
                        const isCtx = selectedPeriod === yr;
                        const isClosed = p.status === 'Cerrado';
                        const isOfficialPresent = yr === presentPeriod;

                        const yrNum = Number(yr);
                        let listRelationLabel = "";
                        let relationBadgeClass = "";
                        if (!isNaN(yrNum)) {
                          const presentPeriodNum = Number(presentPeriod);
                          if (yrNum === presentPeriodNum) {
                            listRelationLabel = `Presente ${presentPeriodNum}`;
                            relationBadgeClass = "bg-indigo-50 border border-indigo-250 text-indigo-700 font-bold";
                          } else if (yrNum > presentPeriodNum) {
                            listRelationLabel = `Año Siguiente (+${yrNum - presentPeriodNum})`;
                            relationBadgeClass = "bg-emerald-50 border border-emerald-250 text-emerald-700 font-bold";
                          } else {
                            listRelationLabel = `Año Anterior (-${presentPeriodNum - yrNum})`;
                            relationBadgeClass = "bg-slate-100 border border-slate-350 text-slate-800 font-medium";
                          }
                        }

                        return (
                          <tr key={yr} className={`hover:bg-slate-50/50 transition-colors ${isCtx ? 'bg-violet-50/20' : ''}`}>
                            <td className="px-6 py-4">
                              <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                                <span className="text-sm font-extrabold text-slate-800">Año Escolar {yr}</span>
                                <div className="flex items-center gap-1.5 flex-wrap">
                                  {isCtx && (
                                    <span className="bg-violet-500 text-white text-[9px] font-black px-1.5 py-0.5 rounded uppercase tracking-wider flex items-center gap-1">
                                      <Check className="w-2.5 h-2.5" /> Activo en Ctx
                                    </span>
                                  )}
                                  {isOfficialPresent && (
                                    <span className="bg-emerald-600 text-white text-[9px] font-black px-1.5 py-0.5 rounded uppercase tracking-wider flex items-center gap-1">
                                      ⭐ Presente Oficial
                                    </span>
                                  )}
                                  {listRelationLabel && (
                                    <span className={`text-[9.5px] px-2 py-0.5 rounded-md ${relationBadgeClass}`}>
                                      {listRelationLabel}
                                    </span>
                                  )}
                                </div>
                              </div>
                            </td>
                            <td className="px-6 py-4">
                              <div className="flex flex-col gap-1">
                                <span className={`text-[10px] font-extrabold px-2.5 py-0.5 rounded-full inline-flex items-center gap-1 self-start ${
                                  isClosed
                                    ? 'bg-rose-100 text-rose-800 border border-rose-200' 
                                    : 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                                }`}>
                                  {isClosed ? <Lock className="w-3 h-3" /> : <Unlock className="w-3 h-3" />}
                                  {isClosed ? 'Cerrado (Solo Lectura)' : 'Abierto (Permite Cambios)'}
                                </span>
                                {!isClosed && courses.length > 0 && (() => {
                                  const closedKey = `closed_courses_list_${yr}`;
                                  const closedList = JSON.parse(localStorage.getItem(closedKey) || '[]');
                                  const courseNames = courses.map(c => c.name);
                                  const totalCoursesCount = courseNames.length;
                                  const closedCoursesCount = closedList.filter((name: string) => courseNames.includes(name)).length;
                                  const allClosed = closedCoursesCount === totalCoursesCount;
                                  return (
                                    <span className={`text-[9px] font-bold px-2 py-0.5 rounded-md border self-start ${
                                      allClosed 
                                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200' 
                                        : 'bg-amber-50 text-amber-750 border-amber-200'
                                    }`}>
                                      Cursos Cerrados: {closedCoursesCount} / {totalCoursesCount} {allClosed ? '✓ Listos' : '⚠️ Pendientes'}
                                    </span>
                                  );
                                })()}
                              </div>
                            </td>
                            <td className="px-6 py-4">
                              <div className="flex flex-col gap-1.5">
                                {(() => {
                                  const isRendicionClosed = p.rendicionStatus === 'Cerrado';
                                  return (
                                    <>
                                      <span className={`text-[10px] font-extrabold px-2.5 py-0.5 rounded-full inline-flex items-center gap-1 self-start ${
                                        isRendicionClosed
                                          ? 'bg-rose-100 text-rose-800 border border-rose-200' 
                                          : 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                                      }`}>
                                        {isRendicionClosed ? <Lock className="w-3 h-3" /> : <Unlock className="w-3 h-3" />}
                                        {isRendicionClosed ? 'Rendición Cerrada' : 'Rendición Abierta'}
                                      </span>
                                      
                                      <button
                                        onClick={() => {
                                          const updatedStatus: 'Abierto' | 'Cerrado' = isRendicionClosed ? 'Abierto' : 'Cerrado';
                                          const updatedParam: PeriodParameters = {
                                            ...p,
                                            rendicionStatus: updatedStatus
                                          };
                                          const updatedParams = {
                                            ...periodParams,
                                            [yr]: updatedParam
                                          };
                                          setPeriodParams(updatedParams);
                                          localStorage.setItem('school_period_parameters', JSON.stringify(updatedParams));
                                          setSuccessMsg(`✅ Módulo de Rendición de Cuentas para el período ${yr} ha sido ${updatedStatus === 'Cerrado' ? '🔒 CERRADO' : '🔓 ABIERTO'} de forma independiente.`);
                                        }}
                                        className={`text-[9.5px] font-black px-2 py-1 rounded-md border shadow-3xs cursor-pointer inline-flex items-center gap-1 self-start transition-all ${
                                          isRendicionClosed
                                            ? 'bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border-emerald-250'
                                            : 'bg-rose-50 hover:bg-rose-100 text-rose-700 border-rose-250'
                                        }`}
                                      >
                                        {isRendicionClosed ? <Unlock className="w-2.5 h-2.5" /> : <Lock className="w-2.5 h-2.5" />}
                                        {isRendicionClosed ? 'Abrir Rendición' : 'Cerrar Rendición'}
                                      </button>
                                    </>
                                  );
                                })()}
                              </div>
                            </td>
                            <td className="px-6 py-4">
                              {p.closureReport ? (
                                <span className="text-indigo-600 font-bold bg-indigo-50 px-2 py-0.5 rounded text-[10px] inline-block">
                                  📊 Respaldo Consolidado
                                </span>
                              ) : (
                                <span className="text-slate-400">Sin respaldar</span>
                              )}
                            </td>
                            <td className="px-6 py-4 text-right">
                              <div className="flex items-center justify-end gap-1.5 flex-wrap">
                                {/* Establish as official present period */}
                                {!isOfficialPresent && (
                                  <button
                                    onClick={() => {
                                      localStorage.setItem('official_active_period', yr);
                                      setSelectedPeriod(yr);
                                      localStorage.setItem('selected_period', yr);
                                      setSuccessMsg(`⭐ El Año Escolar ${yr} ha sido establecido como el Año Activo Principal del establecimiento (El Presente Oficial).`);
                                      setTimeout(() => {
                                        window.location.reload();
                                      }, 1200);
                                    }}
                                    className="text-[10.5px] bg-sky-50 hover:bg-sky-100 text-sky-700 font-extrabold px-2.5 py-1.5 rounded-lg border border-sky-250 shadow-3xs cursor-pointer flex items-center gap-1 transition-all"
                                    title="Establecer como Año Activo Principal del establecimiento (El Presente)"
                                  >
                                    ⭐ Definir Presente
                                  </button>
                                )}

                                {/* Pre-Apertura Bancaria */}
                                <button
                                  onClick={() => handleOpenPreApertura(yr)}
                                  className="text-[10.5px] bg-indigo-50 hover:bg-indigo-100 text-indigo-750 font-extrabold px-2.5 py-1.5 rounded-lg border border-indigo-200 shadow-3xs cursor-pointer flex items-center gap-1 transition-all mr-1"
                                  title="Pre-Apertura del año siguiente basada en saldos bancarios finales"
                                >
                                  <Sparkles className="w-3.5 h-3.5 text-indigo-600 animate-pulse" /> Pre-Apertura {Number(yr) + 1}
                                </button>

                                {/* Close Period Action */}
                                {!isClosed && (
                                  <button
                                    onClick={() => handleOpenCloseModal(yr)}
                                    className="text-[10.5px] bg-slate-900 hover:bg-slate-950 text-white font-extrabold px-2.5 py-1.5 rounded-lg shadow-3xs cursor-pointer flex items-center gap-1 transition-all"
                                  >
                                    <Lock className="w-3.5 h-3.5" /> Cerrar Año
                                  </button>
                                )}

                                {/* Generate closure report */}
                                {isClosed && (
                                  <>
                                    <button
                                      onClick={() => setReportPeriodYear(yr)}
                                      className="text-[10.5px] bg-violet-600 hover:bg-violet-700 text-white font-extrabold px-2.5 py-1.5 rounded-lg shadow-3xs cursor-pointer flex items-center gap-1 transition-all"
                                    >
                                      <FileText className="w-3.5 h-3.5" /> Reportes
                                    </button>
                                    <button
                                      onClick={() => handleOpenReopenModal(yr)}
                                      className="text-[10.5px] bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold px-2.5 py-1.5 rounded-lg shadow-3xs cursor-pointer flex items-center gap-1 transition-all"
                                      title="Reabrir período bloqueado con Segunda Clave"
                                    >
                                      <Unlock className="w-3.5 h-3.5" /> Reabrir Año
                                    </button>
                                  </>
                                )}

                                {/* Detete option */}
                                <button
                                  onClick={() => handleDeletePeriod(yr)}
                                  disabled={isClosed}
                                  title={isClosed ? 'No se pueden eliminar períodos cerrados' : 'Eliminar Período'}
                                  className={`text-[10.5px] px-2.5 py-1.5 rounded-lg shadow-3xs cursor-pointer transition-all ${
                                    isClosed 
                                      ? 'bg-slate-100 text-slate-300 border border-slate-200 cursor-not-allowed' 
                                      : 'bg-white text-rose-600 hover:text-rose-700 hover:bg-rose-50 border border-rose-200'
                                  }`}
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      });
                    })()}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      ) : (
        /* CREATE PERIOD PANEL */
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-none space-y-6">
          <div className="border-b border-slate-200 pb-4">
            <h3 className="font-bold text-slate-800 text-sm flex items-center gap-1.5 leading-none">
              <Plus className="w-4 h-4 text-violet-600" />
              Crear Nuevo Período Académico
            </h3>
            <p className="text-slate-450 text-[11px] mt-1.5 leading-relaxed">
              Registre un período en ZenClass. Puede registrar periodos actuales, de avance o hitos anteriores de su institución para actuar de puente técnico.
            </p>
          </div>

          <form onSubmit={handleCreatePeriod} className="space-y-6 text-xs text-slate-700">
            
            {/* Year Carousel of Selectable Years */}
            <div className="space-y-3 bg-slate-50/70 border border-slate-200 p-4 rounded-xl">
              <div className="flex justify-between items-center flex-wrap gap-2">
                <div>
                  <h4 className="text-xs font-black text-slate-800 uppercase tracking-wide flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-violet-500 animate-pulse" />
                    Carrusel de Selección de Año Escolar
                  </h4>
                  <p className="text-[10px] text-slate-400">Desplace y presione un año para cargarlo instantáneamente.</p>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setCarouselStartIndex(prev => Math.max(0, prev - 1))}
                    disabled={carouselStartIndex === 0}
                    className="p-1.5 rounded-lg border bg-white border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-slate-900 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer shadow-3xs"
                    title="Desplazar izquierda"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setCarouselStartIndex(prev => Math.min(carouselYears.length - 5, prev + 1))}
                    disabled={carouselStartIndex >= carouselYears.length - 5}
                    className="p-1.5 rounded-lg border bg-white border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-slate-900 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer shadow-3xs"
                    title="Desplazar derecha"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Flex grid carousel displaying 5 years at a time */}
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                {carouselYears.slice(carouselStartIndex, carouselStartIndex + 5).map((yrOption) => {
                  const isSelected = String(yrOption) === newPeriod;
                  const isRegistered = !!periodParams[String(yrOption)];
                  const classification = getYearClassification(yrOption);

                  return (
                    <button
                      type="button"
                      key={yrOption}
                      onClick={() => {
                        setNewPeriod(String(yrOption));
                      }}
                      className={`flex flex-col items-center justify-between text-center p-3 rounded-xl border transition-all cursor-pointer select-none h-28 relative ${
                        isSelected 
                          ? 'bg-violet-50/40 border-2 border-violet-600 ring-4 ring-violet-100 shadow-3xs' 
                          : 'bg-white hover:bg-slate-50 border-slate-200 hover:border-slate-350 shadow-3xs'
                      }`}
                    >
                      <div className="space-y-1 w-full">
                        <span className="text-base font-black tracking-tight text-slate-800 block">
                          Año {yrOption}
                        </span>
                        
                        {/* Custom badge labels based on relationship to the active period */}
                        <span className={`text-[8.5px] font-bold px-1 py-0.5 rounded border block truncate ${classification.badgeClass}`}>
                          {classification.type === 'baseline' ? 'Año Referencia' : classification.type === 'next' ? 'Año Siguiente' : 'Año Anterior'}
                        </span>
                      </div>

                      <div className="w-full space-y-1">
                        {isRegistered ? (
                          <span className="text-[9px] text-emerald-800 bg-emerald-50 border border-emerald-150 py-0.5 px-1 rounded block text-center font-bold">
                            ✓ Registrado
                          </span>
                        ) : (
                          <span className="text-[9px] text-slate-600 bg-slate-50 border border-slate-200 py-0.5 px-1 rounded block text-center font-medium">
                            + Disponible
                          </span>
                        )}
                        
                        <span className="text-[8.5px] text-slate-400 block font-mono font-bold">
                          {(() => {
                            const saved = localStorage.getItem('official_active_period');
                            const refYr = saved ? Number(saved) : 2026;
                            return classification.type === 'baseline' ? 'Base' : classification.type === 'next' ? `+${yrOption - refYr}` : `-${refYr - yrOption}`;
                          })()}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Dynamic Relation Status Banner */}
            {newPeriod && !isNaN(Number(newPeriod)) && (
              (() => {
                const parsedNewPeriodYear = Number(newPeriod);
                const saved = localStorage.getItem('official_active_period');
                const refYr = saved ? Number(saved) : 2026;

                let relLabel = "";
                let relDesc = "";
                let relToneClass = "";
                let relIcon = "";

                if (parsedNewPeriodYear === refYr) {
                  relLabel = `Año Activo Principal de Referencia (${refYr})`;
                  relDesc = `Este es el año de referencia operativo principal del establecimiento (El Presente Oficial). Define la línea de partida sobre la cual se proyectarán los costos futuros o se respaldará la historia didáctica.`;
                  relToneClass = "bg-indigo-50 border-indigo-250 text-indigo-900";
                  relIcon = "🏛️";
                } else if (parsedNewPeriodYear > refYr) {
                  const diff = parsedNewPeriodYear - refYr;
                  relLabel = `Año Siguiente al Año Activo Principal (+${diff} ${diff === 1 ? 'año' : 'años'})`;
                  relDesc = "Reconocido formalmente como año futuro de planificación. El sistema simulará estimaciones arancelarias predictivas, proyecciones SEP/PIE y planificaciones de contratos indexadas a la inflación de UF según la normativa nacional chilena.";
                  relToneClass = "bg-emerald-50 border-emerald-250 text-emerald-950";
                  relIcon = "🚀";
                } else {
                  const diff = refYr - parsedNewPeriodYear;
                  relLabel = `Año Anterior al Año Activo Principal (-${diff} ${diff === 1 ? 'año' : 'años'})`;
                  relDesc = "Reconocido formalmente como período histórico de archivo. Configúrelo para digitalizar actas de calificaciones ministeriales históricas, cargar nóminas de alumnos graduados y registrar respaldos de firmas físicas de matrículas.";
                  relToneClass = "bg-slate-50 border-slate-300 text-slate-900";
                  relIcon = "📂";
                }

                return (
                  <div className={`p-4 rounded-xl border flex gap-3.5 items-start ${relToneClass}`}>
                    <span className="text-xl shrink-0 select-none mt-0.5">{relIcon}</span>
                    <div className="space-y-1">
                      <span className="text-[10px] font-black uppercase tracking-wider block opacity-70">
                        Clasificación Temporal y Relación con el Año Presente
                      </span>
                      <strong className="text-sm font-black block leading-none">{relLabel}</strong>
                      <p className="text-[10.5px] leading-relaxed opacity-90 mt-1">{relDesc}</p>
                    </div>
                  </div>
                );
              })()
            )}

            <div className="max-w-md">
              <label className="block text-slate-650 font-bold mb-1.5 font-sans">O ingrese un año de forma manual:</label>
              <input
                type="text"
                required
                placeholder="Ej: 2027"
                value={newPeriod}
                onChange={(e) => setNewPeriod(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2.5 font-bold text-slate-800 focus:bg-white focus:outline-none focus:ring-1 focus:ring-violet-500"
              />
              <span className="text-[10px] text-slate-400 mt-1.5 block leading-normal">
                Indique el año que desea crear en ZenClass. El sistema inicializará automáticamente todas las estructuras mensuales, matrícula segregada y parámetros regulatorios del Ministerio de Educación de forma predictiva para ese período.
              </span>
            </div>

            <div className="flex justify-end gap-3 pt-3 border-t border-slate-200">
              <button
                type="button"
                onClick={() => setActiveTab('list')}
                className="bg-white border border-slate-300 text-slate-700 text-xs font-bold py-2.5 px-4 rounded-xl cursor-pointer hover:bg-slate-50 shadow-3xs"
              >
                Volver al Listado
              </button>
              <button
                type="submit"
                className="bg-violet-600 hover:bg-violet-750 text-white text-xs font-bold py-2.5 px-5 rounded-xl cursor-pointer shadow-sm flex items-center gap-1.5"
              >
                <Check className="w-4 h-4" /> Crear y Activar Período
              </button>
            </div>
          </form>
        </div>
      )}

      {/* CLOSING PERIOD MODAL */}
      {closingPeriodYear && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fadeIn" id="close-period-modal">
          <div className="bg-white rounded-2xl border border-slate-250 max-w-lg w-full overflow-hidden shadow-2xl flex flex-col">
            <div className="bg-slate-900 p-4 text-white flex justify-between items-center">
              <h3 className="font-extrabold text-xs tracking-wider uppercase flex items-center gap-2">
                <Lock className="w-4 h-4 text-pink-400" />
                Cierre de Período Académico {closingPeriodYear}
              </h3>
              <button onClick={() => setClosingPeriodYear(null)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 space-y-4 text-xs text-slate-650 leading-relaxed overflow-y-auto max-h-[70vh]">
              <div className="bg-amber-50 border border-amber-200 text-amber-900 p-3 rounded-lg flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold">¡Esta acción es irreversible!</span> Al cerrar el período {closingPeriodYear}, todas las notas, asistencias, matrículas y personal de dicho año quedarán congelados en estado de <span className="underline font-bold">solo lectura</span>. No podrá realizar modificaciones ni eliminar registros.
                </div>
              </div>

              <div className="space-y-2">
                <span className="font-black text-slate-800 uppercase block tracking-wide">Métricas de Cierre del Período:</span>
                <div className="grid grid-cols-3 gap-3 bg-slate-50 p-3 rounded-lg border border-slate-150 text-center font-mono">
                  <div>
                    <span className="text-[10px] text-slate-400 block">Estudiantes</span>
                    <span className="text-sm font-extrabold text-slate-800">{isPhysicalBackup ? estimatedStudents : students.length || 140}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 block">Cursos</span>
                    <span className="text-sm font-extrabold text-slate-800">{isPhysicalBackup ? estimatedCourses : courses.length || 8}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 block">Funcionarios</span>
                    <span className="text-sm font-extrabold text-slate-800">{isPhysicalBackup ? estimatedWorkers : workers.length || 18}</span>
                  </div>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block font-bold text-slate-700">Bitácora Oficial / Comentarios del Cierre de Año:</label>
                <textarea
                  rows={4}
                  value={closingNotes}
                  onChange={(e) => setClosingNotes(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 focus:bg-white focus:outline-none focus:ring-1 focus:ring-violet-500 font-sans text-[11px]"
                  placeholder="Describa el estado de cierre de actas, resoluciones exentas asociadas, etc."
                />
              </div>

              {/* OTP Verifier block for closing */}
              <div className="bg-slate-50 border border-slate-205 rounded-xl p-4 space-y-3">
                <span className="font-extrabold text-slate-800 uppercase tracking-wide block flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-rose-500" /> Segunda Clave de Firma (MFA):
                </span>
                
                {!closingMfaSent ? (
                  <div className="space-y-1.5">
                    <p className="text-[10.5px] text-slate-500 leading-normal">
                      Para proceder con el cierre irrevocable del año, el sistema emitirá una Segunda Clave de Firma temporal a su correo registrado: <strong className="text-slate-800">pablo.gutierrez@zenclassapp.com</strong>
                    </p>
                    <button
                      type="button"
                      onClick={handleRequestCloseMFA}
                      className="bg-slate-900 hover:bg-black text-white font-extrabold px-3 py-2 rounded-lg cursor-pointer text-[10.5px] flex items-center gap-1.5 transition-all w-full justify-center shadow-3xs"
                    >
                      <Mail className="w-3.5 h-3.5 text-pink-300" /> Enviar Segunda Clave al Correo
                    </button>
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    <div className="text-[10.5px] text-emerald-900 bg-emerald-50 border border-emerald-150 p-2.5 rounded-lg leading-normal">
                      🟢 <strong>Clave despachada con éxito.</strong> Revise la herramienta <strong>📬 Correo OTP</strong> en la esquina inferior derecha de su pantalla para copiar el código de cierre.
                    </div>
                    
                    <div className="space-y-1">
                      <label className="block font-bold text-slate-700">Ingrese el Código de Firma de 5 Números:</label>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={enteredCloseOTP}
                          onChange={(e) => setEnteredCloseOTP(e.target.value.replace(/\D/g, ''))}
                          className="w-full bg-white border border-slate-350 rounded-lg p-2 font-mono text-center tracking-widest text-sm font-black focus:ring-1 focus:ring-rose-500 outline-none"
                          placeholder="•••••"
                          maxLength={5}
                        />
                        <button
                          type="button"
                          onClick={handleRequestCloseMFA}
                          className="bg-white border border-slate-300 hover:border-slate-400 text-slate-700 font-bold px-2 rounded-lg text-[10px]"
                          title="Re-enviar clave"
                        >
                          Re-enviar
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {closeError && (
                  <div className="text-rose-600 font-bold text-[10.5px] bg-rose-50 border border-rose-100 p-2 rounded-md animate-pulse">
                    ⚠️ {closeError}
                  </div>
                )}
              </div>
            </div>
            <div className="p-4 bg-slate-50 border-t border-slate-200 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setClosingPeriodYear(null)}
                className="bg-white border border-slate-350 text-slate-800 text-[11px] font-bold py-2 px-4 rounded-xl cursor-pointer hover:bg-slate-100"
              >
                Cancelar Cierre
              </button>
              <button
                type="button"
                onClick={handleConfirmClosePeriod}
                className="bg-rose-600 hover:bg-rose-750 text-white text-[11px] font-extrabold py-2 px-5 rounded-xl cursor-pointer shadow-sm flex items-center gap-1.5"
              >
                <Check className="w-4 h-4" /> Registrar Cierre y Bloquear Período
              </button>
            </div>
          </div>
        </div>
      )}

      {/* REOPENING PERIOD MODAL */}
      {reopeningPeriodYear && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fadeIn" id="reopen-period-modal">
          <div className="bg-white rounded-2xl border border-slate-250 max-w-lg w-full overflow-hidden shadow-2xl flex flex-col">
            <div className="bg-slate-900 p-4 text-white flex justify-between items-center">
              <h3 className="font-extrabold text-xs tracking-wider uppercase flex items-center gap-2">
                <Unlock className="w-4 h-4 text-emerald-400" />
                Reapertura de Período Académico {reopeningPeriodYear}
              </h3>
              <button onClick={() => setReopeningPeriodYear(null)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="p-6 space-y-4 text-xs text-slate-650 leading-relaxed overflow-y-auto max-h-[70vh]">
              <div className="bg-emerald-50 border border-emerald-200 text-emerald-950 p-3 rounded-lg flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5 animate-bounce" />
                <div className="leading-relaxed">
                  <span className="font-bold text-emerald-900 block mb-0.5">Advertencia de Desbloqueo:</span> Al reabrir el período {reopeningPeriodYear}, desactivará el bloqueo de Solo Lectura. Esto habilitará de nuevo la rectificación de notas, asistencia ministerial, matrículas y personal de este período.
                </div>
              </div>

              {/* OTP Verifier block for Reopen */}
              <div className="bg-slate-50 border border-slate-205 rounded-xl p-4 space-y-3">
                <span className="font-extrabold text-slate-800 uppercase tracking-wide block flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" /> Segunda Clave de Desbloqueo (MFA):
                </span>
                
                {!reopeningMfaSent ? (
                  <div className="space-y-1.5">
                    <p className="text-[10.5px] text-slate-500 leading-normal">
                      Para reabrir este año escolar, es mandatorio autorizar con su segunda clave de firma digital la cual despacharemos a su buzón institucional: <strong className="text-slate-700">pablo.gutierrez@zenclassapp.com</strong>
                    </p>
                    <button
                      type="button"
                      onClick={handleRequestReopenMFA}
                      className="bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold px-3 py-2 rounded-lg cursor-pointer text-[10.5px] flex items-center gap-1.5 transition-all w-full justify-center shadow-3xs"
                    >
                      <Mail className="w-3.5 h-3.5 text-indigo-200" /> Enviar Segunda Clave al Correo
                    </button>
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    <div className="text-[10.5px] text-slate-600 bg-emerald-50 border border-emerald-150 p-2.5 rounded-lg leading-normal">
                      🟢 <strong>Segunda Clave despachada con éxito.</strong> Abra el visualizador <strong>📬 Correo OTP</strong> en la parte inferior derecha para consultar el código actual.
                    </div>
                    
                    <div className="space-y-1">
                      <label className="block font-bold text-slate-700">Ingrese el Código de Autorización de 5 Números:</label>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={enteredReopenOTP}
                          onChange={(e) => setEnteredReopenOTP(e.target.value.replace(/\D/g, ''))}
                          className="w-full bg-white border border-slate-350 rounded-lg p-2 font-mono text-center tracking-widest text-sm font-black focus:ring-1 focus:ring-violet-500 outline-none"
                          placeholder="•••••"
                          maxLength={5}
                        />
                        <button
                          type="button"
                          onClick={handleRequestReopenMFA}
                          className="bg-white border border-slate-300 hover:border-slate-400 text-slate-700 font-bold px-2 rounded-lg text-[10px]"
                          title="Re-enviar clave"
                        >
                          Re-enviar
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {reopenError && (
                  <div className="text-rose-600 font-bold text-[10.5px] bg-rose-50 border border-rose-100 p-2 rounded-md animate-pulse">
                    ⚠️ {reopenError}
                  </div>
                )}
              </div>
            </div>

            <div className="p-4 bg-slate-50 border-t border-slate-200 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setReopeningPeriodYear(null)}
                className="bg-white border border-slate-350 text-slate-800 text-[11px] font-bold py-2 px-4 rounded-xl cursor-pointer hover:bg-slate-100"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleConfirmReopenPeriod}
                className="bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-extrabold py-2 px-5 rounded-xl cursor-pointer shadow-sm flex items-center gap-1.5"
              >
                <Unlock className="w-4 h-4 text-emerald-200" /> Confirmar y Reabrir Periodo
              </button>
            </div>
          </div>
        </div>
      )}

      {/* DETAILED OVERVIEW REPORT MODAL */}
      {reportPeriodYear && activeReportParams?.closureReport && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fadeIn" id="closure-report-modal">
          <div className="bg-white rounded-2xl border border-slate-250 max-w-2xl w-full overflow-hidden shadow-2xl flex flex-col">
            <div className="bg-slate-900 p-4 text-white flex justify-between items-center border-b border-slate-800">
              <h3 className="font-extrabold text-xs tracking-wider uppercase flex items-center gap-2">
                <FileText className="w-4 h-4 text-emerald-400" />
                Informe Consolidado de Cierre - Año Escolar {reportPeriodYear}
              </h3>
              <button onClick={() => setReportPeriodYear(null)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 space-y-6 text-xs text-slate-650 leading-relaxed overflow-y-auto max-h-[75vh]" id="report-print-area">
              
              {/* Header/Banner for the report */}
              <div className="text-center space-y-1.5 border-b border-slate-200 pb-5">
                <span className="text-[10px] bg-slate-800 text-white font-black px-2.5 py-0.5 rounded uppercase tracking-widest inline-block">
                  República de Chile • Ministerio de Educación
                </span>
                <h4 className="text-sm font-black text-slate-800 uppercase tracking-wide">
                  Acta Certificada de Consolidación de Información Física e Histórica
                </h4>
                <p className="text-[10.5px] text-slate-400">
                  Establecimiento RBD: 10234-8 • ZenClass Integrated Management Suite v3
                </p>
              </div>

              {/* General Metadata Grid */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-150 font-sans">
                <div>
                  <span className="text-[9px] text-slate-400 font-bold block uppercase tracking-wider">Fecha Cierre</span>
                  <span className="text-[11px] font-extrabold text-slate-800">{activeReportParams.closedAt || 'Falta Registro'}</span>
                </div>
                <div>
                  <span className="text-[9px] text-slate-400 font-bold block uppercase tracking-wider">Certificado Por</span>
                  <span className="text-[11px] font-extrabold text-slate-800">{activeReportParams.closedBy || 'Director(a)'}</span>
                </div>
                <div>
                  <span className="text-[9px] text-slate-400 font-bold block uppercase tracking-wider">Estado de Base</span>
                  <span className="bg-rose-50 text-rose-700 text-[10px] font-black px-1.5 rounded uppercase border border-rose-100 flex items-center gap-1 w-max mt-0.5">
                    ✔️ BLOQUEADO
                  </span>
                </div>
                <div>
                  <span className="text-[9px] text-slate-400 font-bold block uppercase tracking-wider">Identificador</span>
                  <span className="text-[11px] font-mono font-bold text-slate-700">ACTA-{reportPeriodYear}-X921</span>
                </div>
              </div>

              {/* Statistics section */}
              <div className="space-y-3">
                <span className="font-extrabold text-slate-850 uppercase text-[11px] tracking-wide block border-b border-slate-100 pb-1">
                  Resumen Estadístico Consolidado:
                </span>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div className="p-3 bg-white border border-slate-200 rounded-xl text-center space-y-1">
                    <Users className="w-6 h-6 text-violet-500 mx-auto" />
                    <span className="text-[10px] text-slate-400 block font-bold">Matrícula Total</span>
                    <span className="text-base font-extrabold text-slate-850">
                      {activeReportParams.closureReport?.totalStudents} Estudiantes
                    </span>
                  </div>
                  <div className="p-3 bg-white border border-slate-200 rounded-xl text-center space-y-1">
                    <BookOpen className="w-6 h-6 text-violet-500 mx-auto" />
                    <span className="text-[10px] text-slate-400 block font-bold">Cursos Ofrecidos</span>
                    <span className="text-base font-extrabold text-slate-850">
                      {activeReportParams.closureReport?.totalCourses} Cursos
                    </span>
                  </div>
                  <div className="p-3 bg-white border border-slate-200 rounded-xl text-center space-y-1">
                    <Briefcase className="w-6 h-6 text-violet-500 mx-auto" />
                    <span className="text-[10px] text-slate-400 block font-bold">Dotación de Personal</span>
                    <span className="text-base font-extrabold text-slate-850">
                      {activeReportParams.closureReport?.totalWorkers} Funcionarios
                    </span>
                  </div>
                  <div className="p-3 bg-white border border-slate-200 rounded-xl text-center space-y-1">
                    <TrendingUp className="w-6 h-6 text-violet-500 mx-auto" />
                    <span className="text-[10px] text-slate-400 block font-bold">Recaudación / Subvención</span>
                    <span className="text-base font-extrabold text-slate-850">
                      ${activeReportParams.closureReport?.totalRevenueCLP.toLocaleString('es-CL')} CLP
                    </span>
                  </div>
                </div>
              </div>

              {/* Economic Reference Parameters */}
              <div className="space-y-1.5 font-mono text-[10.5px]">
                <span className="font-extrabold text-slate-850 uppercase text-[11px] tracking-wide block border-b border-slate-100 pb-1 font-sans">
                  Parámetros Económicos de Respaldo:
                </span>
                <div className="grid grid-cols-3 gap-2 p-1.5">
                  <div>UF Período: <strong className="text-slate-800">${activeReportParams.ufValue.toLocaleString('es-CL')}</strong></div>
                  <div>UTM Período: <strong className="text-slate-800">${activeReportParams.utmValue.toLocaleString('es-CL')}</strong></div>
                  <div>IPC Reajuste: <strong className="text-slate-800">{activeReportParams.inflationAdjusmentPercent}%</strong></div>
                </div>
              </div>

              {/* Closing Notes */}
              <div className="space-y-1.5 leading-relaxed bg-slate-50 p-4 rounded-xl border border-dashed border-slate-300">
                <span className="font-extrabold text-slate-800 block">Bitácora Oficial de Cierre:</span>
                <p className="text-slate-600 font-serif italic text-[11.5px] whitespace-pre-line">
                  "{activeReportParams.closureReport?.closingNotes}"
                </p>
              </div>

              {/* Verification stamp fields */}
              <div className="pt-8 grid grid-cols-3 gap-6 text-center text-[10.5px] border-t border-slate-150">
                <div className="space-y-1">
                  <div className="h-0.5 w-32 border-b border-slate-400 mx-auto mt-10"></div>
                  <span className="font-extrabold text-slate-700 block">Firma del Director(a)</span>
                  <span className="text-slate-400 block text-[9.5px]">{activeReportParams.closedBy || 'Director(a)'}</span>
                </div>
                
                <div className="flex flex-col items-center justify-center space-y-1">
                  <img 
                    src={`https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(`${window.location.origin}/?verify_doc=true&type=Periodo&id=ACTA-${reportPeriodYear}-X921&signee=${encodeURIComponent(activeReportParams.closedBy || 'Director')}&date=${encodeURIComponent(activeReportParams.closedAt || '')}&otp=ACTA-${reportPeriodYear}`)}`}
                    style={{ width: '65px', height: '65px' }}
                    alt="QR"
                    className="border border-slate-200 p-1 rounded bg-slate-50"
                  />
                  <span className="text-[9px] font-bold text-slate-700 block">Validador QR Oficial</span>
                </div>

                <div className="space-y-1">
                  <div className="p-2 bg-emerald-50 rounded border border-emerald-150 inline-block">
                    <CheckCircle2 className="w-6 h-6 text-emerald-600 mx-auto" />
                    <span className="text-[9px] text-emerald-800 font-mono font-bold block mt-1">Sello Consolidado</span>
                  </div>
                  <span className="text-slate-400 block text-[9.5px]">ZenClass Secure Stamp</span>
                </div>
              </div>

            </div>
            
            {/* Modal actions */}
            <div className="p-4 bg-slate-50 border-t border-slate-200 flex justify-between items-center">
              <span className="text-[10px] text-slate-400 font-mono">Acta Digital Generada Correctamente</span>
              <div className="flex gap-2">
                <button
                  onClick={() => {
                    const printContents = document.getElementById('report-print-area')?.innerHTML;
                    const originalContents = document.body.innerHTML;
                    if (printContents) {
                      const w = window.open();
                      w?.document.write(`
                        <html>
                          <head>
                            <title>Reporte de Cierre ${reportPeriodYear}</title>
                            <link href="https://cdn.jsdelivr.net/npm/tailwindcss@2.2.19/dist/tailwind.min.css" rel="stylesheet">
                          </head>
                          <body class="p-10 font-sans" onload="window.print(); window.close();">
                            <div class="max-w-2xl mx-auto border border-gray-300 p-8 rounded-lg shadow-sm">
                              ${printContents}
                            </div>
                          </body>
                        </html>
                      `);
                      w?.document.close();
                    }
                  }}
                  className="bg-white border border-slate-350 text-slate-800 text-[11px] font-bold py-2 px-3.5 rounded-xl cursor-pointer hover:bg-slate-100 flex items-center gap-1"
                >
                  <Printer className="w-3.5 h-3.5" /> Imprimir Acta
                </button>
                <button
                  onClick={() => setReportPeriodYear(null)}
                  className="bg-violet-600 hover:bg-violet-750 text-white text-[11px] font-bold py-2 px-4 rounded-xl cursor-pointer"
                >
                  Entendido
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* PRE-APERTURA MODAL */}
      {showPreAperturaModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4 animate-fade-in">
          <div className="bg-white rounded-2xl shadow-xl border border-slate-200 max-w-4xl w-full max-h-[90vh] flex flex-col overflow-hidden text-left">
            {/* Header */}
            <div className="p-5 border-b border-slate-100 bg-slate-50/40 flex justify-between items-center">
              <div>
                <h3 className="font-black text-slate-800 text-sm flex items-center gap-2 uppercase tracking-wide">
                  <Sparkles className="w-4 h-4 text-indigo-600" />
                  Pre-Apertura y Continuidad de Saldos (Año {Number(selectedPreAperturaYear) + 1})
                </h3>
                <p className="text-[10px] text-slate-400">
                  Arrastre técnico de balances de cierre bancarios del período {selectedPreAperturaYear} para iniciar la nueva contabilidad.
                </p>
              </div>
              <button
                onClick={() => setShowPreAperturaModal(false)}
                className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Body */}
            <div className="p-6 overflow-y-auto space-y-5 text-xs text-slate-700">
              
              {/* Informative Help Banner */}
              <div className="bg-indigo-50/50 border border-indigo-100 rounded-xl p-4 flex gap-3 text-left">
                <AlertTriangle className="w-5 h-5 text-indigo-600 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <h4 className="font-bold text-indigo-900 text-[11px]">¿Cómo funciona la Continuidad Contable de ZenClass?</h4>
                  <p className="text-[10.5px] text-indigo-750 leading-relaxed">
                    Este asistente lee todas las transacciones de egreso imputadas a cada cuenta bancaria en el período de origen <strong>{selectedPreAperturaYear}</strong> y estima su saldo de cierre. Al confirmar la operación:
                  </p>
                  <ul className="list-disc pl-4 space-y-1 text-[10px] text-indigo-700 mt-1">
                    <li>Se registrarán las cuentas en el año siguiente <strong>{Number(selectedPreAperturaYear) + 1}</strong>.</li>
                    <li>Se asignará el <strong>Saldo Final</strong> como saldo de apertura oficial para el nuevo ciclo de conciliación.</li>
                    <li>Se creará una transacción de tipo <strong>MEMO</strong> ("Apertura de Ejercicio") en el libro de ingresos del año <strong>{Number(selectedPreAperturaYear) + 1}</strong> para que la disponibilidad líquida coincida con los balances iniciales de caja.</li>
                  </ul>
                </div>
              </div>

              {loadingPreAperturaData ? (
                <div className="py-12 text-center space-y-3">
                  <div className="w-8 h-8 rounded-full border-2 border-indigo-600 border-t-transparent animate-spin mx-auto" />
                  <p className="text-slate-500 font-medium">Analizando base de datos, egresos imputados y flujos de subvención del período {selectedPreAperturaYear}...</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {/* General Summary */}
                  <div className="flex justify-between items-center bg-slate-50 border border-slate-200 p-3 rounded-lg">
                    <span className="font-bold text-slate-700">Total Ingresos Consolidados de {selectedPreAperturaYear}:</span>
                    <span className="font-mono font-black text-emerald-600 text-sm">
                      ${preAperturaTotalIncomes.toLocaleString('es-CL')} CLP
                    </span>
                  </div>

                  {/* Accounts Grid Table */}
                  <div className="border border-slate-200 rounded-xl overflow-hidden">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-slate-50 border-b border-slate-200 text-[10px] font-black text-slate-500 uppercase tracking-wider">
                          <th className="p-3">Cuenta Bancaria ({selectedPreAperturaYear})</th>
                          <th className="p-3 w-32">Saldo Inicial</th>
                          <th className="p-3 w-36">Ingresos Asignados</th>
                          <th className="p-3 w-32 text-rose-600">Egresos Reales</th>
                          <th className="p-3 w-40 text-indigo-600 font-black">Saldo Final (Apertura)</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-150">
                        {preAperturaAccounts.map(acct => {
                          const updateField = (field: 'saldoInicial' | 'ingresosAsignados', val: number) => {
                            setPreAperturaAccounts(prev => prev.map(a => {
                              if (a.id === acct.id) {
                                const copy = { ...a, [field]: val };
                                copy.saldoFinal = (copy.saldoInicial || 0) + (copy.ingresosAsignados || 0) - (copy.egresos || 0);
                                return copy;
                              }
                              return a;
                            }));
                          };

                          return (
                            <tr key={acct.id} className="hover:bg-slate-50/50 transition-all">
                              <td className="p-3">
                                <div className="space-y-0.5">
                                  <span className="font-bold text-slate-800 text-[11.5px] block">{acct.name}</span>
                                  <div className="flex gap-1.5 items-center">
                                    <span className="bg-slate-100 text-slate-600 text-[8.5px] px-1.5 py-0.5 rounded font-bold">{acct.tipo}</span>
                                    <span className="text-[10px] text-slate-400 font-mono">N° {acct.numero}</span>
                                  </div>
                                </div>
                              </td>
                              <td className="p-3">
                                <div className="relative">
                                  <span className="absolute left-2 top-2 text-slate-400 font-bold">$</span>
                                  <input
                                    type="number"
                                    value={acct.saldoInicial}
                                    onChange={(e) => updateField('saldoInicial', Number(e.target.value) || 0)}
                                    className="pl-5 pr-2 py-1.5 border border-slate-200 rounded-lg w-full text-[11px] font-mono focus:border-indigo-500 focus:outline-hidden"
                                  />
                                </div>
                              </td>
                              <td className="p-3">
                                <div className="relative">
                                  <span className="absolute left-2 top-2 text-slate-400 font-bold">$</span>
                                  <input
                                    type="number"
                                    value={acct.ingresosAsignados}
                                    onChange={(e) => updateField('ingresosAsignados', Number(e.target.value) || 0)}
                                    className="pl-5 pr-2 py-1.5 border border-slate-200 rounded-lg w-full text-[11px] font-mono focus:border-indigo-500 focus:outline-hidden"
                                    title="Ingresos o depósitos asignados a esta cuenta bancaria durante el año"
                                  />
                                </div>
                              </td>
                              <td className="p-3 font-mono font-bold text-rose-600">
                                -${acct.egresos.toLocaleString('es-CL')}
                              </td>
                              <td className="p-3 font-mono font-black text-indigo-600 text-[12.5px]">
                                ${acct.saldoFinal.toLocaleString('es-CL')}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>

                  {/* Reconciliation Table per Subvención */}
                  <div className="bg-slate-50 border border-slate-200 p-4 rounded-xl space-y-3 text-left">
                    <div className="flex items-center gap-1.5 border-b border-slate-150 pb-2">
                      <Sparkles className="w-4 h-4 text-amber-500" />
                      <h4 className="font-extrabold text-xs text-slate-800 uppercase tracking-wider">
                        Reconciliación y Cuadratura por Subvención
                      </h4>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      {['Regular', 'SEP', 'PIE'].map(sub => {
                        const totalSInicial = preAperturaAccounts.filter(a => a.subvencion === sub).reduce((acc, a) => acc + (a.saldoInicial || 0), 0);
                        const totalIngresosAsignados = preAperturaAccounts.filter(a => a.subvencion === sub).reduce((acc, a) => acc + (a.ingresosAsignados || 0), 0);
                        const totalEgresos = preAperturaAccounts.filter(a => a.subvencion === sub).reduce((acc, a) => acc + (a.egresos || 0), 0);
                        const totalSFinalCuentas = preAperturaAccounts.filter(a => a.subvencion === sub).reduce((acc, a) => acc + (a.saldoFinal || 0), 0);
                        
                        const actualLedgerIncome = actualIncomesBySub[sub] || 0;
                        const isIncomeCuadrado = totalIngresosAsignados === actualLedgerIncome;

                        return (
                          <div key={sub} className="bg-white border border-slate-150 rounded-lg p-3 space-y-2 shadow-2xs">
                            <div className="flex justify-between items-center border-b border-slate-100 pb-1.5">
                              <span className="font-black text-slate-800 text-[11px] uppercase tracking-wider">{sub}</span>
                              <span className={`text-[8.5px] font-black uppercase px-2 py-0.5 rounded border ${
                                isIncomeCuadrado
                                  ? 'bg-emerald-50 text-emerald-700 border-emerald-150'
                                  : 'bg-amber-50 text-amber-700 border-amber-150'
                              }`}>
                                {isIncomeCuadrado ? '✓ Cuadrado con Libro' : '⚠ Descuadrado con Libro'}
                              </span>
                            </div>

                            <div className="space-y-1 text-[10.5px]">
                              <div className="flex justify-between text-slate-500">
                                <span>Saldo Inicial (Cuentas):</span>
                                <span className="font-mono font-bold">${totalSInicial.toLocaleString('es-CL')}</span>
                              </div>
                              <div className="flex justify-between text-slate-500">
                                <span>Ingresos Asignados:</span>
                                <span className="font-mono font-bold">${totalIngresosAsignados.toLocaleString('es-CL')}</span>
                              </div>
                              <div className="flex justify-between text-slate-400 text-[9.5px] pl-2">
                                <span>Libro de Ingresos:</span>
                                <span className="font-mono">${actualLedgerIncome.toLocaleString('es-CL')}</span>
                              </div>
                              <div className="flex justify-between text-slate-500">
                                <span>Egresos Reales {selectedPreAperturaYear}:</span>
                                <span className="font-mono font-bold text-rose-500">-${totalEgresos.toLocaleString('es-CL')}</span>
                              </div>
                              <div className="flex justify-between font-extrabold text-slate-900 border-t border-slate-100 pt-1.5 mt-1">
                                <span>Saldo Final Apertura:</span>
                                <span className="font-mono text-indigo-600 text-xs">${totalSFinalCuentas.toLocaleString('es-CL')}</span>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              {/* Success & Error feedbacks */}
              {preAperturaSuccessMsg && (
                <div className="bg-emerald-50 border border-emerald-250 rounded-xl p-4 text-emerald-800 text-left space-y-1 animate-fade-in">
                  <div className="flex items-center gap-2 font-bold">
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                    <span>Continuidad Bancaria Completada</span>
                  </div>
                  <p className="text-[10.5px] text-emerald-700 leading-relaxed">{preAperturaSuccessMsg}</p>
                </div>
              )}

              {preAperturaErrorMsg && (
                <div className="bg-rose-50 border border-rose-250 rounded-xl p-4 text-rose-800 text-left space-y-1 animate-fade-in">
                  <div className="flex items-center gap-2 font-bold">
                    <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0" />
                    <span>Error en el Proceso</span>
                  </div>
                  <p className="text-[10.5px] text-rose-700 leading-relaxed">{preAperturaErrorMsg}</p>
                </div>
              )}

            </div>

            {/* Footer Actions */}
            <div className="p-4 bg-slate-50 border-t border-slate-200 flex justify-end gap-2.5">
              <button
                onClick={() => setShowPreAperturaModal(false)}
                className="bg-white border border-slate-300 text-slate-700 font-bold py-2 px-4 rounded-xl hover:bg-slate-100 cursor-pointer text-xs"
              >
                Cerrar Ventana
              </button>
              {!preAperturaSuccessMsg && (
                <button
                  onClick={handleExecutePreApertura}
                  disabled={isSavingPreApertura || loadingPreAperturaData}
                  className="bg-indigo-600 hover:bg-indigo-750 text-white font-bold py-2 px-5 rounded-xl cursor-pointer text-xs flex items-center gap-1.5 shadow-3xs disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isSavingPreApertura ? (
                    <>
                      <div className="w-3.5 h-3.5 rounded-full border-2 border-white border-t-transparent animate-spin" />
                      Procesando...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-3.5 h-3.5 text-indigo-200" />
                      Ejecutar Pre-Apertura {Number(selectedPreAperturaYear) + 1}
                    </>
                  )}
                </button>
              )}
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
