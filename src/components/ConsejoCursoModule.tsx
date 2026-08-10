import React, { useState, useEffect } from 'react';
import { Course, Student, Worker, MineducEnrollmentEntry } from '../types';
import { 
  Users, 
  UserCheck, 
  DollarSign, 
  TrendingDown, 
  FileText, 
  Plus, 
  Check, 
  Trash2, 
  Calendar, 
  Award, 
  Clock, 
  AlertCircle, 
  RefreshCw, 
  BarChart2, 
  Shield, 
  HeartHandshake, 
  CheckCircle, 
  XCircle, 
  Lock, 
  Printer, 
  Vote, 
  ListTodo, 
  Layers
} from 'lucide-react';

interface ConsejoCursoProps {
  courses: Course[];
  students: Student[];
  enrollmentList: MineducEnrollmentEntry[];
  workers: Worker[];
  activeRole: string;
  activeStudentId?: string;
  currentWorkerId: string;
}

interface DirectivaConsejo {
  presidentId: string;
  vicePresidentId: string;
  secretaryId: string;
  treasurerId: string;
  voceroId: string;
}

interface CuotaConfig {
  id: string;
  name: string;
  amount: number;
  dueDate: string;
}

interface PagoCuota {
  id: string;
  studentId: string;
  cuotaId: string;
  amountPaid: number;
  paidAt: string;
  paymentMethod: string;
}

interface Ingreso {
  id: string;
  name: string;
  amount: number;
  date: string;
  type: 'Cuotas' | 'Proyecto' | 'Donación' | 'Otro';
}

interface Gasto {
  id: string;
  name: string;
  amount: number;
  date: string;
  category: 'Materiales' | 'Convivencia' | 'Premios' | 'Infraestructura' | 'Otro';
  approvedByTeacher: boolean;
  notes: string;
}

interface CommissionTask {
  id: string;
  name: string;
  assigneeId: string;
  status: 'Pendiente' | 'En Proceso' | 'Terminado';
}

interface Proyecto {
  id: string;
  name: string;
  type: 'Bingo' | 'Viaje' | 'Cine' | 'Convivencia' | 'Completada' | 'Rifa' | 'Otro';
  description: string;
  budget: number;
  goalAmount: number;
  raisedAmount: number;
  status: 'Planificado' | 'En Progreso' | 'Completado' | 'Cancelado';
  date: string;
  tasks?: CommissionTask[];
}

interface ActaMeeting {
  id: string;
  date: string;
  title: string;
  attendeeCount: number;
  notes: string;
  agreements: string[];
}

interface ProposalPoll {
  id: string;
  question: string;
  options: { id: string; text: string; votes: number }[];
  status: 'Activa' | 'Cerrada';
  votedBy: string[];
}

interface CourseCouncilData {
  courseId: string;
  closed: boolean;
  closedAt?: string;
  closingBalanceDistribution?: 'proporcional' | 'fondos-futuros' | 'donacion';
  closingDetails?: string;
  directiva: DirectivaConsejo;
  authorizedStudents: string[];
  cuotas: CuotaConfig[];
  pagos: PagoCuota[];
  ingresos: Ingreso[];
  gastos: Gasto[];
  projects: Proyecto[];
  actas?: ActaMeeting[];
  votaciones?: ProposalPoll[];
}

export default function ConsejoCursoModule({
  courses,
  students,
  activeRole,
  activeStudentId,
  workers
}: ConsejoCursoProps) {

  const loadFromStorage = <T,>(key: string, defaultValue: T): T => {
    try {
      const stored = localStorage.getItem(key);
      return stored ? JSON.parse(stored) : defaultValue;
    } catch { return defaultValue; }
  };

  const saveToStorage = <T,>(key: string, value: T): void => {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch {}
  };

  const [councils, setCouncils] = useState<Record<string, CourseCouncilData>>(() => {
    return loadFromStorage<Record<string, CourseCouncilData>>('school_class_student_councils', {});
  });

  const [selectedCourseId, setSelectedCourseId] = useState<string>(() => {
    return loadFromStorage('test_consejo_selected_course_id', courses[0]?.id || '');
  });

  const [simulatedScope, setSimulatedScope] = useState<'teacher' | 'authorized_student' | 'regular_student'>(() => {
    return loadFromStorage('test_consejo_simulated_scope', 'teacher');
  });

  const [activeSubTab, setActiveSubTab] = useState<'democracia' | 'cuotas' | 'rendicion' | 'proyectos' | 'cierre'>('democracia');
  const [selectedReceiptPago, setSelectedReceiptPago] = useState<PagoCuota | null>(null);
  const [selectedProjectForTasks, setSelectedProjectForTasks] = useState<string>('');

  useEffect(() => {
    saveToStorage('school_class_student_councils', councils);
  }, [councils]);

  useEffect(() => {
    saveToStorage('test_consejo_selected_course_id', selectedCourseId);
  }, [selectedCourseId]);

  useEffect(() => {
    saveToStorage('test_consejo_simulated_scope', simulatedScope);
  }, [simulatedScope]);

  const selectedCourse = courses.find(c => c.id === selectedCourseId) || courses[0];
  const activeCourseId = selectedCourse ? selectedCourse.id : '';

  // Retrieve or initialize
  const rawCouncil = councils[activeCourseId];
  const isBlankMode = localStorage.getItem('zenclass_official_blank_production_v15');
  const currentCouncil: CourseCouncilData = {
    courseId: activeCourseId,
    closed: rawCouncil?.closed ?? false,
    closedAt: rawCouncil?.closedAt,
    closingBalanceDistribution: rawCouncil?.closingBalanceDistribution,
    closingDetails: rawCouncil?.closingDetails,
    directiva: rawCouncil?.directiva ?? { presidentId: '', vicePresidentId: '', secretaryId: '', treasurerId: '', voceroId: '' },
    authorizedStudents: rawCouncil?.authorizedStudents ?? [],
    cuotas: rawCouncil?.cuotas ?? (isBlankMode ? [] : [
      { id: 'q1', name: 'Cuota Incorporación Anual', amount: 5000, dueDate: '2026-04-15' },
      { id: 'q2', name: 'Fondo Convivencia Fiestas Patrias', amount: 3000, dueDate: '2026-09-10' }
    ]),
    pagos: rawCouncil?.pagos ?? [],
    ingresos: rawCouncil?.ingresos ?? (isBlankMode ? [] : [
      { id: 'i1', name: 'Aporte Inicial de Caja Chica', amount: 15000, date: '2026-03-10', type: 'Otro' }
    ]),
    gastos: rawCouncil?.gastos ?? [],
    projects: rawCouncil?.projects ?? (isBlankMode ? [] : [
      { 
        id: 'p1', 
        name: 'Rifa Pro-Fondos Paseo de Curso', 
        type: 'Rifa', 
        description: 'Venta de números para financiar paseo de fin de año.', 
        budget: 8000, 
        goalAmount: 120000, 
        raisedAmount: 85000, 
        status: 'En Progreso', 
        date: '2026-11-20',
        tasks: [
          { id: 't1', name: 'Imprimir talonarios de rifa', assigneeId: '', status: 'Terminado' },
          { id: 't2', name: 'Colectar dinero de números vendidos', assigneeId: '', status: 'En Proceso' },
          { id: 't3', name: 'Comprar premio de canasta familiar', assigneeId: '', status: 'Pendiente' }
        ]
      }
    ]),
    actas: rawCouncil?.actas ?? (isBlankMode ? [] : [
      { id: 'act1', date: '2026-03-15', title: 'Constitución de Directiva', attendeeCount: 32, notes: 'Se realiza votación abierta y se eligen los cargos representativos.', agreements: ['Aprobar cuota anual de $5.000', 'Planificar rifa pro-fondos para noviembre'] }
    ]),
    votaciones: rawCouncil?.votaciones ?? (isBlankMode ? [] : [
      { 
        id: 'v1', 
        question: '¿Qué temática elegimos para el stand de Fiestas Patrias?', 
        options: [
          { id: 'o1', text: 'Empanadas de pino tradicionales', votes: 18 },
          { id: 'o2', text: 'Choripanes y anticuchos chilenos', votes: 12 },
          { id: 'o3', text: 'Juegos típicos y dulces criollos', votes: 5 }
        ],
        status: 'Activa',
        votedBy: []
      }
    ])
  };

  const updateCouncil = (updated: CourseCouncilData) => {
    setCouncils(prev => ({ ...prev, [activeCourseId]: updated }));
  };

  const courseStudents = students.filter(s => s.grade === (selectedCourse?.name || ''));
  const currentTeacher = workers.find(w => w.id === selectedCourse?.teacherId);

  useEffect(() => {
    if (activeRole === 'Estudiante') {
      const isAuthorized = currentCouncil.authorizedStudents.includes(activeStudentId || '');
      setSimulatedScope(isAuthorized ? 'authorized_student' : 'regular_student');
    } else if (['Profesor', 'Sostenedor', 'Director', 'UTP', 'Finanzas'].includes(activeRole)) {
      setSimulatedScope('teacher');
    }
  }, [activeRole, activeStudentId, activeCourseId, currentCouncil.authorizedStudents]);

  const hasEditRights = (simulatedScope === 'teacher' || simulatedScope === 'authorized_student') && !currentCouncil.closed;

  // Form states
  const [newCuota, setNewCuota] = useState({ name: '', amount: 0, dueDate: '' });
  const [newPago, setNewPago] = useState({ studentId: '', cuotaId: '', amountPaid: 0, paymentMethod: 'Efectivo' });
  const [newIngreso, setNewIngreso] = useState({ name: '', amount: 0, type: 'Otro' as any });
  const [newGasto, setNewGasto] = useState({ name: '', amount: 0, category: 'Materiales' as any, notes: '', approvedByTeacher: false });
  const [newProject, setNewProject] = useState({ name: '', type: 'Convivencia' as any, description: '', budget: 0, goalAmount: 0, date: '' });
  const [newActa, setNewActa] = useState({ title: '', notes: '', agreementsText: '', attendeeCount: 0 });
  const [newPoll, setNewPoll] = useState({ question: '', option1: '', option2: '', option3: '' });
  const [newTaskText, setNewTaskText] = useState('');
  const [newTaskAssignee, setNewTaskAssignee] = useState('');

  // Closure Form states
  const [closeDistribution, setCloseDistribution] = useState<'proporcional' | 'fondos-futuros' | 'donacion'>('proporcional');
  const [closeDocs, setCloseDocs] = useState('');

  // Financial Calculations
  const totalCuotasRecaudadas = currentCouncil.pagos.reduce((acc, p) => acc + Number(p.amountPaid), 0);
  const totalProyectoIngresos = currentCouncil.projects.reduce((acc, p) => acc + Number(p.raisedAmount), 0);
  const totalIngresosOtros = currentCouncil.ingresos.reduce((acc, i) => acc + Number(i.amount), 0);
  const totalIncomes = totalCuotasRecaudadas + totalProyectoIngresos + totalIngresosOtros;
  const totalExpenses = currentCouncil.gastos.reduce((acc, g) => acc + (g.approvedByTeacher ? Number(g.amount) : 0), 0);
  const remainingCash = totalIncomes - totalExpenses;

  // Handlers for Directiva
  const handleSaveDirectiva = (field: keyof DirectivaConsejo, val: string) => {
    updateCouncil({
      ...currentCouncil,
      directiva: { ...currentCouncil.directiva, [field]: val }
    });
  };

  const handleToggleAuthorizeStudent = (studentId: string) => {
    let auths = [...currentCouncil.authorizedStudents];
    if (auths.includes(studentId)) {
      auths = auths.filter(id => id !== studentId);
    } else {
      auths.push(studentId);
    }
    updateCouncil({ ...currentCouncil, authorizedStudents: auths });
  };

  // Handlers for Cuotas & Pagos
  const handleAddCuota = () => {
    if (!newCuota.name || newCuota.amount <= 0 || !newCuota.dueDate) return;
    const item: CuotaConfig = {
      id: `CUO-${Math.floor(100 + Math.random() * 900)}`,
      name: newCuota.name,
      amount: Number(newCuota.amount),
      dueDate: newCuota.dueDate
    };
    updateCouncil({ ...currentCouncil, cuotas: [...currentCouncil.cuotas, item] });
    setNewCuota({ name: '', amount: 0, dueDate: '' });
  };

  const handleDeleteCuota = (id: string) => {
    updateCouncil({
      ...currentCouncil,
      cuotas: currentCouncil.cuotas.filter(c => c.id !== id),
      pagos: currentCouncil.pagos.filter(p => p.cuotaId !== id)
    });
  };

  const handleAddPago = () => {
    if (!newPago.studentId || !newPago.cuotaId || newPago.amountPaid <= 0) return;
    const item: PagoCuota = {
      id: `PAG-${Math.floor(1000 + Math.random() * 9000)}`,
      studentId: newPago.studentId,
      cuotaId: newPago.cuotaId,
      amountPaid: Number(newPago.amountPaid),
      paidAt: new Date().toISOString().split('T')[0],
      paymentMethod: newPago.paymentMethod
    };
    updateCouncil({ ...currentCouncil, pagos: [...currentCouncil.pagos, item] });
    setNewPago({ studentId: '', cuotaId: '', amountPaid: 0, paymentMethod: 'Efectivo' });
  };

  const handleDeletePago = (id: string) => {
    updateCouncil({ ...currentCouncil, pagos: currentCouncil.pagos.filter(p => p.id !== id) });
  };

  // Handlers for ledger entries
  const handleAddIngreso = () => {
    if (!newIngreso.name || newIngreso.amount <= 0) return;
    const item: Ingreso = {
      id: `ING-${Math.floor(100 + Math.random() * 900)}`,
      name: newIngreso.name,
      amount: Number(newIngreso.amount),
      date: new Date().toISOString().split('T')[0],
      type: newIngreso.type
    };
    updateCouncil({ ...currentCouncil, ingresos: [...currentCouncil.ingresos, item] });
    setNewIngreso({ name: '', amount: 0, type: 'Otro' });
  };

  const handleAddGasto = () => {
    if (!newGasto.name || newGasto.amount <= 0) return;
    const item: Gasto = {
      id: `GAS-${Math.floor(100 + Math.random() * 900)}`,
      name: newGasto.name,
      amount: Number(newGasto.amount),
      date: new Date().toISOString().split('T')[0],
      category: newGasto.category,
      approvedByTeacher: simulatedScope === 'teacher',
      notes: newGasto.notes
    };
    updateCouncil({ ...currentCouncil, gastos: [...currentCouncil.gastos, item] });
    setNewGasto({ name: '', amount: 0, category: 'Materiales', notes: '', approvedByTeacher: false });
  };

  const toggleApproveGasto = (id: string) => {
    updateCouncil({
      ...currentCouncil,
      gastos: currentCouncil.gastos.map(g => g.id === id ? { ...g, approvedByTeacher: !g.approvedByTeacher } : g)
    });
  };

  const handleRemoveGasto = (id: string) => {
    updateCouncil({ ...currentCouncil, gastos: currentCouncil.gastos.filter(g => g.id !== id) });
  };

  const handleRemoveIngreso = (id: string) => {
    updateCouncil({ ...currentCouncil, ingresos: currentCouncil.ingresos.filter(i => i.id !== id) });
  };

  // Handlers for Project & Tasks (Comisiones)
  const handleAddProject = () => {
    if (!newProject.name || newProject.goalAmount <= 0) return;
    const item: Proyecto = {
      id: `PRY-${Math.floor(100 + Math.random() * 900)}`,
      name: newProject.name,
      type: newProject.type,
      description: newProject.description,
      budget: Number(newProject.budget),
      goalAmount: Number(newProject.goalAmount),
      raisedAmount: 0,
      status: 'Planificado',
      date: newProject.date || new Date().toISOString().split('T')[0],
      tasks: []
    };
    updateCouncil({ ...currentCouncil, projects: [...currentCouncil.projects, item] });
    setNewProject({ name: '', type: 'Convivencia', description: '', budget: 0, goalAmount: 0, date: '' });
  };

  const handleUpdateProjectStatus = (id: string, s: any) => {
    updateCouncil({
      ...currentCouncil,
      projects: currentCouncil.projects.map(p => p.id === id ? { ...p, status: s } : p)
    });
  };

  const handleUpdateProjectIncome = (id: string, newRaised: number) => {
    updateCouncil({
      ...currentCouncil,
      projects: currentCouncil.projects.map(p => p.id === id ? { ...p, raisedAmount: Number(newRaised) } : p)
    });
  };

  const handleRemoveProject = (id: string) => {
    updateCouncil({ ...currentCouncil, projects: currentCouncil.projects.filter(p => p.id !== id) });
  };

  const handleAddTaskToProject = (projId: string) => {
    if (!newTaskText) return;
    const taskItem: CommissionTask = {
      id: `TSK-${Math.floor(100 + Math.random() * 900)}`,
      name: newTaskText,
      assigneeId: newTaskAssignee,
      status: 'Pendiente'
    };
    updateCouncil({
      ...currentCouncil,
      projects: currentCouncil.projects.map(p => {
        if (p.id === projId) {
          return { ...p, tasks: [...(p.tasks || []), taskItem] };
        }
        return p;
      })
    });
    setNewTaskText('');
    setNewTaskAssignee('');
  };

  const handleUpdateTaskStatus = (projId: string, taskId: string, newStatus: any) => {
    updateCouncil({
      ...currentCouncil,
      projects: currentCouncil.projects.map(p => {
        if (p.id === projId) {
          return {
            ...p,
            tasks: (p.tasks || []).map(t => t.id === taskId ? { ...t, status: newStatus } : t)
          };
        }
        return p;
      })
    });
  };

  const handleRemoveTask = (projId: string, taskId: string) => {
    updateCouncil({
      ...currentCouncil,
      projects: currentCouncil.projects.map(p => {
        if (p.id === projId) {
          return {
            ...p,
            tasks: (p.tasks || []).filter(t => t.id !== taskId)
          };
        }
        return p;
      })
    });
  };

  // Handlers for Actas & Votaciones (Democracia)
  const handleAddActa = () => {
    if (!newActa.title || !newActa.notes) return;
    const listAgreements = newActa.agreementsText.split('\n').filter(line => line.trim() !== '');
    const item: ActaMeeting = {
      id: `ACT-${Math.floor(100 + Math.random() * 900)}`,
      date: new Date().toISOString().split('T')[0],
      title: newActa.title,
      attendeeCount: Number(newActa.attendeeCount) || courseStudents.length,
      notes: newActa.notes,
      agreements: listAgreements
    };
    updateCouncil({
      ...currentCouncil,
      actas: [...(currentCouncil.actas || []), item]
    });
    setNewActa({ title: '', notes: '', agreementsText: '', attendeeCount: 0 });
  };

  const handleRemoveActa = (id: string) => {
    updateCouncil({
      ...currentCouncil,
      actas: (currentCouncil.actas || []).filter(a => a.id !== id)
    });
  };

  const handleAddPoll = () => {
    if (!newPoll.question || !newPoll.option1 || !newPoll.option2) return;
    const opts = [
      { id: 'opt-1', text: newPoll.option1, votes: 0 },
      { id: 'opt-2', text: newPoll.option2, votes: 0 }
    ];
    if (newPoll.option3) {
      opts.push({ id: 'opt-3', text: newPoll.option3, votes: 0 });
    }
    const item: ProposalPoll = {
      id: `POL-${Math.floor(100 + Math.random() * 900)}`,
      question: newPoll.question,
      options: opts,
      status: 'Activa',
      votedBy: []
    };
    updateCouncil({
      ...currentCouncil,
      votaciones: [...(currentCouncil.votaciones || []), item]
    });
    setNewPoll({ question: '', option1: '', option2: '', option3: '' });
  };

  const handleCastVote = (pollId: string, optionId: string) => {
    const userId = activeStudentId || 'simulated-student-id';
    const poll = (currentCouncil.votaciones || []).find(v => v.id === pollId);
    if (!poll || poll.status === 'Cerrada' || poll.votedBy.includes(userId)) {
      alert('Ya registraste tu voto en esta consulta o el plebiscito se encuentra cerrado.');
      return;
    }
    updateCouncil({
      ...currentCouncil,
      votaciones: (currentCouncil.votaciones || []).map(v => {
        if (v.id === pollId) {
          return {
            ...v,
            votedBy: [...v.votedBy, userId],
            options: v.options.map(o => o.id === optionId ? { ...o, votes: o.votes + 1 } : o)
          };
        }
        return v;
      })
    });
  };

  const handleTogglePollStatus = (pollId: string) => {
    updateCouncil({
      ...currentCouncil,
      votaciones: (currentCouncil.votaciones || []).map(v => {
        if (v.id === pollId) {
          return { ...v, status: v.status === 'Activa' ? 'Cerrada' : 'Activa' };
        }
        return v;
      })
    });
  };

  const handleRemovePoll = (pollId: string) => {
    updateCouncil({
      ...currentCouncil,
      votaciones: (currentCouncil.votaciones || []).filter(v => v.id !== pollId)
    });
  };

  // Closure Execution
  const handleExecuteClosure = () => {
    const detailText = closeDocs || `Cierre de gestión anual formalizado. Distribución remanente: ${
      closeDistribution === 'proporcional' ? 'Devolución equitativa proporcional de fondos.' :
      closeDistribution === 'fondos-futuros' ? 'Traspasado como capital acumulado al año siguiente.' :
      'Donación aprobada al Centro de Alumnos del establecimiento.'
    }`;
    updateCouncil({
      ...currentCouncil,
      closed: true,
      closedAt: new Date().toISOString().split('T')[0],
      closingBalanceDistribution: closeDistribution,
      closingDetails: detailText
    });
  };

  const handleReopenCouncil = () => {
    updateCouncil({
      ...currentCouncil,
      closed: false,
      closedAt: undefined,
      closingBalanceDistribution: undefined,
      closingDetails: undefined
    });
  };

  // Classify spending categories
  const categorySummary = currentCouncil.gastos
    .filter(g => g.approvedByTeacher)
    .reduce((acc, g) => {
      acc[g.category] = (acc[g.category] || 0) + g.amount;
      return acc;
    }, {} as Record<string, number>);

  return (
    <div id="consejo-curso-root" className="space-y-6">
      
      {/* HEADER SECTION */}
      <div className="bg-slate-100 border border-violet-200 border-l-4 border-l-violet-600 rounded-2xl p-6 shadow-xs flex flex-col md:flex-row justify-between items-start md:items-center gap-4 text-left">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="px-2.5 py-0.5 bg-indigo-50 text-indigo-700 border border-indigo-200 rounded-full text-xs font-black uppercase tracking-wider">
              Módulo de Estudiantes
            </span>
            {currentCouncil.closed && (
              <span className="px-2.5 py-0.5 bg-red-50 text-red-700 border border-red-200 rounded-full text-xs font-bold flex items-center gap-1">
                <Lock className="h-3 w-3" /> CERRADO ANUALMENTE
              </span>
            )}
          </div>
          <div className="flex flex-col sm:flex-row sm:items-center gap-3">
            <h1 className="text-2xl font-black text-slate-900 flex items-center gap-2">
              📢 Consejo de Curso — 
            </h1>
            <select
              id="test-consejo-course-dropdown"
              value={selectedCourseId}
              onChange={(e) => {
                setSelectedCourseId(e.target.value);
                setSelectedProjectForTasks('');
              }}
              className="bg-slate-50 text-base border border-slate-300 text-slate-800 rounded-lg px-3 py-1 focus:ring-1 focus:ring-indigo-500 font-black cursor-pointer shadow-2xs hover:bg-slate-100 transition-colors"
            >
              {courses.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <p className="text-sm text-slate-500 mt-1">
            Democracia estudiantil activa, libro de actas, votaciones electrónicas, recaudación transparente y tablero de comisiones.
          </p>
        </div>

        <div className="flex items-center gap-4 bg-slate-50 px-4 py-3 rounded-lg border border-slate-100">
          <div className="text-right">
            <span className="text-[10px] text-slate-400 font-bold block uppercase tracking-wider">Caja Alumnos (CLP)</span>
            <span className={`text-xl font-black ${remainingCash >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
              {new Intl.NumberFormat('es-CL', { style: 'currency', currency: 'CLP' }).format(remainingCash)}
            </span>
          </div>
          <div className="h-8 w-[1px] bg-slate-200"></div>
          <div>
            <span className="text-[10px] text-slate-400 font-bold block uppercase tracking-wider">Tutor / Prof. Jefe</span>
            <span className="text-xs font-bold text-slate-700">{currentTeacher ? currentTeacher.name : 'No Asignado'}</span>
          </div>
        </div>
      </div>

      {simulatedScope === 'regular_student' ? (
        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-8 max-w-2xl mx-auto text-center space-y-4 shadow-xs my-10 text-left">
          <div className="mx-auto w-16 h-16 bg-amber-50 border border-amber-200 rounded-full flex items-center justify-center text-3xl">
            🔒
          </div>
          <div className="space-y-2 text-center">
            <h2 className="text-lg font-black text-slate-800">Acceso Restringido por Jefatura</h2>
            <p className="text-xs font-bold text-amber-700 bg-amber-50 border border-amber-200 px-3 py-1.5 rounded-lg inline-block">
              ⚠️ Este módulo requiere autorización de tu Profesor Jefe
            </p>
          </div>
          <p className="text-xs text-slate-500 max-w-md mx-auto leading-relaxed text-center">
            El módulo de <strong>Comunidad y Directiva (Consejo de Curso)</strong> de <strong>{selectedCourse?.name || 'tu curso'}</strong> es administrado en forma segura por tu Profesor Jefe. 
            Actualmente, no cuentas con el acceso habilitado en tu perfil de Estudiante para ver el libro de actas, proyectos, votaciones o finanzas del curso.
          </p>
          <div className="border-t border-slate-200 pt-4 max-w-sm mx-auto text-left text-xs space-y-1.5 font-semibold text-slate-600">
            <div className="flex justify-between">
              <span>Profesor Jefe:</span>
              <span className="font-bold text-slate-800">{currentTeacher ? currentTeacher.name : 'No Asignado'}</span>
            </div>
            <div className="flex justify-between">
              <span>Estado de cuenta:</span>
              <span className="text-red-600 font-extrabold flex items-center gap-1">● Sin Autorización Activa</span>
            </div>
          </div>
          <p className="text-[10px] text-slate-400 text-center">
            * Tu Profesor Jefe puede otorgarte acceso marcando tu nombre en la sección de "Autorización de Acceso Directivo" de su perfil.
          </p>
        </div>
      ) : (
        <>
          {/* CENTRAL BAR TABS */}
          <div className="border-b border-slate-200 flex flex-wrap gap-1">
            <button
              onClick={() => setActiveSubTab('democracia')}
              className={`pb-2.5 px-4 text-sm font-black border-b-2 transition-all flex items-center gap-2 ${activeSubTab === 'democracia' ? 'border-indigo-600 text-indigo-700' : 'border-transparent text-slate-500 hover:text-slate-800'}`}
            >
              <Vote className="h-4 w-4" /> 1. Democracia y Actas
            </button>
            <button
              onClick={() => setActiveSubTab('cuotas')}
              className={`pb-2.5 px-4 text-sm font-black border-b-2 transition-all flex items-center gap-2 ${activeSubTab === 'cuotas' ? 'border-indigo-600 text-indigo-700' : 'border-transparent text-slate-500 hover:text-slate-800'}`}
            >
              <DollarSign className="h-4 w-4" /> 2. Cobros y Comprobantes
            </button>
            <button
              onClick={() => setActiveSubTab('rendicion')}
              className={`pb-2.5 px-4 text-sm font-black border-b-2 transition-all flex items-center gap-2 ${activeSubTab === 'rendicion' ? 'border-indigo-600 text-indigo-700' : 'border-transparent text-slate-500 hover:text-slate-800'}`}
            >
              <BarChart2 className="h-4 w-4" /> 3. Caja y Rendición
            </button>
            <button
              onClick={() => setActiveSubTab('proyectos')}
              className={`pb-2.5 px-4 text-sm font-black border-b-2 transition-all flex items-center gap-2 ${activeSubTab === 'proyectos' ? 'border-indigo-600 text-indigo-700' : 'border-transparent text-slate-500 hover:text-slate-800'}`}
            >
              <ListTodo className="h-4 w-4" /> 4. Proyectos y Comisiones
            </button>
            <button
              onClick={() => setActiveSubTab('cierre')}
              className={`pb-2.5 px-4 text-sm font-black border-b-2 transition-all flex items-center gap-2 ${activeSubTab === 'cierre' ? 'border-indigo-600 text-indigo-700' : 'border-transparent text-slate-500 hover:text-slate-800'}`}
            >
              <Lock className="h-4 w-4" /> 5. Cierre Anual
            </button>
          </div>

          {/* CORE WRAPPERS */}
          <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-6">
        
        {/* SUBTAB 1: DEMOCRACY, ACTAS & DIRECTIVA */}
        {activeSubTab === 'democracia' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              {/* Directiva y Habilitación */}
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 space-y-4">
                <h3 className="font-black text-slate-800 text-sm flex items-center gap-2 border-b border-slate-200 pb-2">
                  <Users className="h-4 w-4 text-indigo-600" /> Directiva Electa del Curso
                </h3>
                <div className="space-y-3">
                  <div>
                    <label className="text-xs font-bold text-slate-500">Presidente(a)</label>
                    <select
                      disabled={!hasEditRights}
                      value={currentCouncil.directiva.presidentId}
                      onChange={(e) => handleSaveDirectiva('presidentId', e.target.value)}
                      className="bg-white border border-slate-300 text-xs rounded-lg p-2 mt-1 w-full font-medium"
                    >
                      <option value="">Selección...</option>
                      {courseStudents.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-500">Tesorero(a)</label>
                    <select
                      disabled={!hasEditRights}
                      value={currentCouncil.directiva.treasurerId}
                      onChange={(e) => handleSaveDirectiva('treasurerId', e.target.value)}
                      className="bg-white border border-slate-300 text-xs rounded-lg p-2 mt-1 w-full font-medium"
                    >
                      <option value="">Selección...</option>
                      {courseStudents.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-500">Secretario(a)</label>
                    <select
                      disabled={!hasEditRights}
                      value={currentCouncil.directiva.secretaryId}
                      onChange={(e) => handleSaveDirectiva('secretaryId', e.target.value)}
                      className="bg-white border border-slate-300 text-xs rounded-lg p-2 mt-1 w-full font-medium"
                    >
                      <option value="">Selección...</option>
                      {courseStudents.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                    </select>
                  </div>
                </div>

                <div className="border-t border-slate-200 pt-4 space-y-2">
                  <span className="text-xs font-bold text-slate-600 block">Autorización de Acceso al Módulo (Estudiantes)</span>
                  <p className="text-[10px] text-slate-400">Marque los alumnos de su directiva para autorizar su acceso a ver y operar este módulo desde su perfil de Alumno.</p>
                  <div className="max-h-[140px] overflow-y-auto space-y-1.5 pr-1 mt-2">
                    {courseStudents.map(student => {
                      const isAuth = currentCouncil.authorizedStudents.includes(student.id);
                      return (
                        <label key={student.id} className="flex items-center gap-2 bg-white border border-slate-200 rounded p-1.5 cursor-pointer hover:bg-slate-100 text-xs font-semibold">
                          <input
                            type="checkbox"
                            disabled={simulatedScope !== 'teacher'}
                            checked={isAuth}
                            onChange={() => handleToggleAuthorizeStudent(student.id)}
                            className="rounded text-indigo-600 focus:ring-indigo-500"
                          />
                          <span>{student.name}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Plebiscitos y Consultas Estudiantiles */}
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 space-y-4 lg:col-span-2">
                <h3 className="font-black text-slate-800 text-sm flex items-center gap-2 border-b border-slate-200 pb-2">
                  <Vote className="h-4 w-4 text-emerald-600" /> Plebiscitos y Consultas Estudiantiles
                </h3>

                {hasEditRights && (
                  <div className="bg-white border border-slate-200 rounded-xl p-3 grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div className="space-y-2">
                      <label className="text-[11px] font-bold text-slate-500">Pregunta de Consulta</label>
                      <input
                        type="text"
                        placeholder="Ej: ¿Dónde ir en nuestro paseo de fin de año?"
                        value={newPoll.question}
                        onChange={(e) => setNewPoll({ ...newPoll, question: e.target.value })}
                        className="bg-slate-50 border border-slate-300 text-xs rounded p-2 w-full font-medium"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[11px] font-bold text-slate-500">Opciones (Mínimo 2)</label>
                      <input
                        type="text"
                        placeholder="Opción A"
                        value={newPoll.option1}
                        onChange={(e) => setNewPoll({ ...newPoll, option1: e.target.value })}
                        className="bg-slate-50 border border-slate-300 text-[11px] rounded p-1.5 w-full font-medium"
                      />
                      <input
                        type="text"
                        placeholder="Opción B"
                        value={newPoll.option2}
                        onChange={(e) => setNewPoll({ ...newPoll, option2: e.target.value })}
                        className="bg-slate-50 border border-slate-300 text-[11px] rounded p-1.5 w-full font-medium"
                      />
                      <input
                        type="text"
                        placeholder="Opción C (Opcional)"
                        value={newPoll.option3}
                        onChange={(e) => setNewPoll({ ...newPoll, option3: e.target.value })}
                        className="bg-slate-50 border border-slate-300 text-[11px] rounded p-1.5 w-full font-medium"
                      />
                    </div>
                    <div className="md:col-span-2 text-right">
                      <button
                        onClick={handleAddPoll}
                        className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs px-4 py-2 rounded-lg transition-colors flex items-center gap-1 ml-auto"
                      >
                        <Plus className="h-3.5 w-3.5" /> Publicar Plebiscito
                      </button>
                    </div>
                  </div>
                )}

                <div className="space-y-4">
                  {(currentCouncil.votaciones || []).length === 0 ? (
                    <p className="text-xs text-slate-400 italic text-center py-6">No hay votaciones activas.</p>
                  ) : (
                    (currentCouncil.votaciones || []).map(poll => {
                      const totalVotes = poll.options.reduce((sum, o) => sum + o.votes, 0);
                      const userId = activeStudentId || 'simulated-student-id';
                      const hasVoted = poll.votedBy.includes(userId);

                      return (
                        <div key={poll.id} className="bg-white border border-slate-200 rounded-xl p-4 space-y-3 shadow-xs">
                          <div className="flex justify-between items-start gap-2">
                            <div>
                              <span className={`text-[9px] font-black px-2 py-0.5 rounded-full ${poll.status === 'Activa' ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'}`}>
                                {poll.status === 'Activa' ? 'VOTACIÓN ACTIVA' : 'CERRADA'}
                              </span>
                              <h4 className="font-extrabold text-sm text-slate-800 mt-1">{poll.question}</h4>
                            </div>
                            <div className="flex items-center gap-1">
                              {simulatedScope === 'teacher' && (
                                <button
                                  onClick={() => handleTogglePollStatus(poll.id)}
                                  className="text-[10px] bg-slate-100 hover:bg-slate-200 border border-slate-300 font-bold px-2 py-1 rounded"
                                >
                                  {poll.status === 'Activa' ? 'Cerrar' : 'Abrir'}
                                </button>
                              )}
                              {hasEditRights && (
                                <button onClick={() => handleRemovePoll(poll.id)} className="text-slate-400 hover:text-red-650 p-1">
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              )}
                            </div>
                          </div>

                          <div className="space-y-2">
                            {poll.options.map(opt => {
                              const pct = totalVotes > 0 ? Math.round((opt.votes / totalVotes) * 100) : 0;
                              return (
                                <div key={opt.id} className="space-y-1">
                                  <div className="flex justify-between items-center text-xs">
                                    <span className="font-semibold text-slate-700">{opt.text}</span>
                                    <div className="flex items-center gap-2">
                                      <span className="text-[10px] text-slate-400 font-bold">{opt.votes} votos ({pct}%)</span>
                                      {poll.status === 'Activa' && !hasVoted && (
                                        <button
                                          onClick={() => handleCastVote(poll.id, opt.id)}
                                          className="bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 text-indigo-700 font-black text-[10px] px-2 py-0.5 rounded transition"
                                        >
                                          Votar
                                        </button>
                                      )}
                                    </div>
                                  </div>
                                  <div className="w-full bg-slate-100 rounded-full h-2">
                                    <div className="bg-indigo-600 h-2 rounded-full transition-all duration-500" style={{ width: `${pct}%` }}></div>
                                  </div>
                                </div>
                              );
                            })}
                          </div>

                          <div className="flex justify-between items-center text-[10px] text-slate-400 pt-1 border-t border-slate-100">
                            <span>Votos totales: {totalVotes}</span>
                            {hasVoted && <span className="text-emerald-600 font-bold">✓ Tu voto ha sido registrado</span>}
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>

              {/* Libro de Actas de Consejo de Curso */}
              <div className="lg:col-span-3 bg-slate-50 border border-slate-200 rounded-xl p-5 space-y-4">
                <h3 className="font-black text-slate-800 text-sm flex items-center gap-2 border-b border-slate-200 pb-2">
                  <FileText className="h-4 w-4 text-indigo-600" /> Libro de Actas de Consejo de Curso
                </h3>

                {hasEditRights && (
                  <div className="bg-white border border-slate-200 rounded-xl p-4 grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="space-y-3">
                      <div>
                        <label className="text-xs font-bold text-slate-500">Título / Reunión</label>
                        <input
                          type="text"
                          placeholder="Ej: Acta N° 4 - Discusión Paseo Fin de Año"
                          value={newActa.title}
                          onChange={(e) => setNewActa({ ...newActa, title: e.target.value })}
                          className="bg-slate-50 border border-slate-300 text-xs rounded p-2.5 mt-1 w-full font-medium"
                        />
                      </div>
                      <div>
                        <label className="text-xs font-bold text-slate-500">Asistencia (Alumnos presentes)</label>
                        <input
                          type="number"
                          placeholder="Ej: 30"
                          value={newActa.attendeeCount || ''}
                          onChange={(e) => setNewActa({ ...newActa, attendeeCount: Number(e.target.value) })}
                          className="bg-slate-50 border border-slate-300 text-xs rounded p-2.5 mt-1 w-full"
                        />
                      </div>
                    </div>

                    <div className="space-y-3 md:col-span-2">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <div>
                          <label className="text-xs font-bold text-slate-500">Notas / Resumen de Discusión</label>
                          <textarea
                            rows={3}
                            placeholder="Temas tratados, solicitudes de apoderados, ideas de proyectos..."
                            value={newActa.notes}
                            onChange={(e) => setNewActa({ ...newActa, notes: e.target.value })}
                            className="bg-slate-50 border border-slate-300 text-xs rounded p-2.5 mt-1 w-full font-medium resize-none"
                          />
                        </div>
                        <div>
                          <label className="text-xs font-bold text-slate-500">Acuerdos Adoptados (Uno por línea)</label>
                          <textarea
                            rows={3}
                            placeholder="Ej: Aprobar compra de materiales de aseo&#10;Fijar rifa para el día 15 de Noviembre"
                            value={newActa.agreementsText}
                            onChange={(e) => setNewActa({ ...newActa, agreementsText: e.target.value })}
                            className="bg-slate-50 border border-slate-300 text-xs rounded p-2.5 mt-1 w-full font-medium resize-none"
                          />
                        </div>
                      </div>
                      <div className="text-right">
                        <button
                          onClick={handleAddActa}
                          className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs px-4 py-2 rounded-lg transition-colors inline-flex items-center gap-1"
                        >
                          <Plus className="h-3.5 w-3.5" /> Registrar Acta de Sesión
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {(currentCouncil.actas || []).map(acta => (
                    <div key={acta.id} className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs space-y-3 text-left relative">
                      {hasEditRights && (
                        <button
                          onClick={() => handleRemoveActa(acta.id)}
                          className="absolute right-4 top-4 text-slate-400 hover:text-red-650"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                      <div>
                        <span className="text-[10px] text-slate-400 font-bold block">{acta.date} · {acta.attendeeCount} alumnos presentes</span>
                        <h4 className="font-black text-slate-800 text-sm mt-0.5">{acta.title}</h4>
                      </div>
                      <p className="text-xs text-slate-500 leading-relaxed italic">"{acta.notes}"</p>
                      {acta.agreements && acta.agreements.length > 0 && (
                        <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                          <span className="text-[10px] font-bold text-indigo-700 block uppercase">Acuerdos Oficiales:</span>
                          <ul className="list-disc pl-4 text-xs font-semibold text-slate-700 mt-1 space-y-0.5">
                            {acta.agreements.map((agr, idx) => <li key={idx}>{agr}</li>)}
                          </ul>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>

            </div>
          </div>
        )}

        {/* SUBTAB 2: COBROS, CUOTAS & COMPROBANTES */}
        {activeSubTab === 'cuotas' && (
          <div className="space-y-6 text-left">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              {/* Definición de cuotas */}
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 space-y-4">
                <h3 className="font-black text-slate-800 text-sm flex items-center gap-2">
                  <Plus className="h-4 w-4 text-indigo-600" /> Configurar Nueva Cuota
                </h3>
                <div className="space-y-3">
                  <div>
                    <label className="text-xs font-bold text-slate-500">Concepto / Nombre</label>
                    <input
                      type="text"
                      placeholder="Ej: Cuota Convivencia de Fin de Año"
                      disabled={!hasEditRights}
                      value={newCuota.name}
                      onChange={(e) => setNewCuota({ ...newCuota, name: e.target.value })}
                      className="bg-white border border-slate-300 text-xs rounded-lg p-2.5 mt-1 w-full font-medium"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-500">Monto Unitario ($ CL)</label>
                    <input
                      type="number"
                      placeholder="Ej: 5000"
                      disabled={!hasEditRights}
                      value={newCuota.amount || ''}
                      onChange={(e) => setNewCuota({ ...newCuota, amount: Number(e.target.value) })}
                      className="bg-white border border-slate-300 text-xs rounded-lg p-2.5 mt-1 w-full font-medium"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-500">Fecha Vencimiento</label>
                    <input
                      type="date"
                      disabled={!hasEditRights}
                      value={newCuota.dueDate}
                      onChange={(e) => setNewCuota({ ...newCuota, dueDate: e.target.value })}
                      className="bg-white border border-slate-300 text-xs rounded-lg p-2.5 mt-1 w-full font-medium"
                    />
                  </div>
                  <button
                    onClick={handleAddCuota}
                    disabled={!hasEditRights}
                    className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 text-white font-bold text-xs p-2.5 rounded-lg w-full mt-1 transition"
                  >
                    Crear Cobro Colectivo
                  </button>
                </div>

                <div className="border-t border-slate-200 pt-4 space-y-2.5">
                  <span className="text-xs font-bold text-slate-600 block uppercase">Listado de Cobros</span>
                  {currentCouncil.cuotas.length === 0 ? (
                    <p className="text-xs text-slate-400 italic">No hay cuotas configuradas.</p>
                  ) : (
                    currentCouncil.cuotas.map(c => (
                      <div key={c.id} className="bg-white border border-slate-200 rounded-lg p-2.5 flex justify-between items-center text-xs">
                        <div>
                          <p className="font-bold text-slate-800">{c.name}</p>
                          <span className="text-[10px] text-slate-400">Vence: {c.dueDate}</span>
                        </div>
                        <div className="flex items-center gap-1.5 font-bold">
                          <span className="text-indigo-700">${c.amount}</span>
                          {hasEditRights && (
                            <button onClick={() => handleDeleteCuota(c.id)} className="text-slate-400 hover:text-red-650">
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Registro de Pagos e Historial */}
              <div className="lg:col-span-2 space-y-6">
                
                {/* Registro */}
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 space-y-3">
                  <h3 className="font-black text-slate-800 text-sm flex items-center gap-2">
                    <UserCheck className="h-4 w-4 text-emerald-600" /> Registrar Pago Estudiante
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                    <div>
                      <label className="text-[10px] font-bold text-slate-500 uppercase">Estudiante</label>
                      <select
                        disabled={!hasEditRights}
                        value={newPago.studentId}
                        onChange={(e) => setNewPago({ ...newPago, studentId: e.target.value })}
                        className="bg-white border border-slate-300 text-xs rounded-lg p-2 mt-1 w-full text-slate-700"
                      >
                        <option value="">Selección...</option>
                        {courseStudents.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="text-[10px] font-bold text-slate-500 uppercase">Cuota a Abonar</label>
                      <select
                        disabled={!hasEditRights}
                        value={newPago.cuotaId}
                        onChange={(e) => {
                          const c = currentCouncil.cuotas.find(item => item.id === e.target.value);
                          setNewPago({ ...newPago, cuotaId: e.target.value, amountPaid: c ? c.amount : 0 });
                        }}
                        className="bg-white border border-slate-300 text-xs rounded-lg p-2 mt-1 w-full text-slate-700"
                      >
                        <option value="">Selección...</option>
                        {currentCouncil.cuotas.map(c => <option key={c.id} value={c.id}>{c.name} (${c.amount})</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="text-[10px] font-bold text-slate-500 uppercase">Monto Percibido ($)</label>
                      <input
                        type="number"
                        disabled={!hasEditRights}
                        value={newPago.amountPaid || ''}
                        onChange={(e) => setNewPago({ ...newPago, amountPaid: Number(e.target.value) })}
                        className="bg-white border border-slate-300 text-xs rounded-lg p-2 mt-1 w-full"
                      />
                    </div>
                    <div className="flex items-end">
                      <button
                        onClick={handleAddPago}
                        disabled={!hasEditRights}
                        className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs p-2 rounded-lg w-full h-[36px] transition flex items-center justify-center gap-1"
                      >
                        <Check className="h-4 w-4" /> Guardar Pago
                      </button>
                    </div>
                  </div>
                </div>

                {/* Planilla de Recaudación y Comprobantes */}
                <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
                  <h4 className="font-extrabold text-xs text-slate-400 uppercase tracking-widest">Historial de Transacciones de Cuotas</h4>
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs">
                      <thead>
                        <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase text-[9px] font-black text-left">
                          <th className="p-3">Estudiante</th>
                          <th className="p-3">Concepto</th>
                          <th className="p-3">Fecha</th>
                          <th className="p-3 text-right">Monto</th>
                          <th className="p-3 text-center">Comprobante</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 font-medium">
                        {currentCouncil.pagos.length === 0 ? (
                          <tr>
                            <td colSpan={5} className="p-4 text-center text-slate-400 italic">No hay pagos registrados aún.</td>
                          </tr>
                        ) : (
                          currentCouncil.pagos.map(p => {
                            const stud = courseStudents.find(s => s.id === p.studentId);
                            const cuot = currentCouncil.cuotas.find(c => c.id === p.cuotaId);
                            return (
                              <tr key={p.id} className="hover:bg-slate-50/60">
                                <td className="p-3 font-bold text-slate-800">{stud ? stud.name : 'Desconocido'}</td>
                                <td className="p-3 text-slate-600">{cuot ? cuot.name : 'Cuota Eliminada'}</td>
                                <td className="p-3 text-slate-400">{p.paidAt}</td>
                                <td className="p-3 text-right font-bold text-emerald-600">${p.amountPaid}</td>
                                <td className="p-3 text-center">
                                  <div className="flex items-center justify-center gap-1.5">
                                    <button
                                      onClick={() => setSelectedReceiptPago(p)}
                                      className="text-xs bg-indigo-50 text-indigo-700 border border-indigo-200 px-2.5 py-1 rounded hover:bg-indigo-100 transition flex items-center gap-1 font-bold"
                                    >
                                      <Printer className="h-3 w-3" /> Ver Boleta
                                    </button>
                                    {hasEditRights && (
                                      <button onClick={() => handleDeletePago(p.id)} className="text-red-500 hover:text-red-700 text-[10px] font-bold">
                                        Anular
                                      </button>
                                    )}
                                  </div>
                                </td>
                              </tr>
                            );
                          })
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>

              </div>

            </div>
          </div>
        )}

        {/* SUBTAB 3: CAJA & RENDICIÓN / TRANSPARENCIA */}
        {activeSubTab === 'rendicion' && (
          <div className="space-y-6 text-left">
            
            {/* Resumen Ledger */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="border border-slate-200 bg-white p-4 rounded-xl shadow-xs flex items-center justify-between">
                <div>
                  <span className="text-slate-400 text-[10px] uppercase font-bold tracking-wider">Recaudación Total Bruta</span>
                  <h4 className="text-2xl font-black text-slate-800 mt-1">
                    {new Intl.NumberFormat('es-CL', { style: 'currency', currency: 'CLP' }).format(totalIncomes)}
                  </h4>
                </div>
                <div className="bg-emerald-50 text-emerald-600 p-2.5 rounded-lg border border-emerald-100">
                  <CheckCircle className="h-5 w-5" />
                </div>
              </div>
              <div className="border border-slate-200 bg-white p-4 rounded-xl shadow-xs flex items-center justify-between">
                <div>
                  <span className="text-slate-400 text-[10px] uppercase font-bold tracking-wider">Gastos Ejecutados</span>
                  <h4 className="text-2xl font-black text-red-650 mt-1">
                    {new Intl.NumberFormat('es-CL', { style: 'currency', currency: 'CLP' }).format(totalExpenses)}
                  </h4>
                </div>
                <div className="bg-red-50 text-red-600 p-2.5 rounded-lg border border-red-100">
                  <TrendingDown className="h-5 w-5" />
                </div>
              </div>
              <div className="border-2 border-indigo-500 bg-slate-900 text-white p-4 rounded-xl shadow-md flex items-center justify-between">
                <div>
                  <span className="text-indigo-300 text-[10px] uppercase font-bold tracking-wider block">Saldo Disponible</span>
                  <h4 className="text-2xl font-black mt-1 text-emerald-400">
                    {new Intl.NumberFormat('es-CL', { style: 'currency', currency: 'CLP' }).format(remainingCash)}
                  </h4>
                </div>
                <div className="bg-indigo-600 p-2.5 rounded-lg">
                  <DollarSign className="h-5 w-5" />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              {/* Registrar ingresos */}
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 space-y-4">
                <h3 className="font-black text-slate-800 text-sm flex items-center gap-2 border-b border-slate-200 pb-2">
                  <Plus className="h-4 w-4 text-emerald-600" /> Registrar Ingreso Eventual
                </h3>
                <div className="space-y-3">
                  <div>
                    <label className="text-xs font-bold text-slate-500">Origen / Concepto</label>
                    <input
                      type="text"
                      placeholder="Ej: Aporte Convivencia, Donaciones"
                      disabled={!hasEditRights}
                      value={newIngreso.name}
                      onChange={(e) => setNewIngreso({ ...newIngreso, name: e.target.value })}
                      className="bg-white border border-slate-300 text-xs rounded-lg p-2.5 mt-1 w-full font-medium"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="text-xs font-bold text-slate-500">Monto ($)</label>
                      <input
                        type="number"
                        placeholder="Monto"
                        disabled={!hasEditRights}
                        value={newIngreso.amount || ''}
                        onChange={(e) => setNewIngreso({ ...newIngreso, amount: Number(e.target.value) })}
                        className="bg-white border border-slate-300 text-xs rounded-lg p-2 mt-1 w-full"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-bold text-slate-500">Categoría</label>
                      <select
                        disabled={!hasEditRights}
                        value={newIngreso.type}
                        onChange={(e) => setNewIngreso({ ...newIngreso, type: e.target.value as any })}
                        className="bg-white border border-slate-300 text-xs rounded-lg p-2 mt-1 w-full"
                      >
                        <option value="Donación">Donación</option>
                        <option value="Proyecto">Proyecto</option>
                        <option value="Otro">Otro Origen</option>
                      </select>
                    </div>
                  </div>
                  <button
                    onClick={handleAddIngreso}
                    disabled={!hasEditRights}
                    className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs p-2.5 rounded-lg w-full mt-1 transition"
                  >
                    Guardar Ingreso
                  </button>
                </div>
              </div>

              {/* Registrar egresos */}
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 space-y-4">
                <h3 className="font-black text-slate-800 text-sm flex items-center gap-2 border-b border-slate-200 pb-2">
                  <TrendingDown className="h-4 w-4 text-red-600" /> Registrar Gasto de Caja Chica
                </h3>
                <div className="space-y-3">
                  <div>
                    <label className="text-xs font-bold text-slate-500">Descripción / Glosa</label>
                    <input
                      type="text"
                      placeholder="Ej: Compra de bebidas y vasos"
                      disabled={!hasEditRights}
                      value={newGasto.name}
                      onChange={(e) => setNewGasto({ ...newGasto, name: e.target.value })}
                      className="bg-white border border-slate-300 text-xs rounded-lg p-2.5 mt-1 w-full font-medium"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="text-xs font-bold text-slate-500">Monto ($)</label>
                      <input
                        type="number"
                        placeholder="Ej: 12000"
                        disabled={!hasEditRights}
                        value={newGasto.amount || ''}
                        onChange={(e) => setNewGasto({ ...newGasto, amount: Number(e.target.value) })}
                        className="bg-white border border-slate-300 text-xs rounded-lg p-2 mt-1 w-full"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-bold text-slate-500">Categoría Gasto</label>
                      <select
                        disabled={!hasEditRights}
                        value={newGasto.category}
                        onChange={(e) => setNewGasto({ ...newGasto, category: e.target.value as any })}
                        className="bg-white border border-slate-300 text-xs rounded-lg p-2 mt-1 w-full text-slate-700"
                      >
                        <option value="Materiales">Materiales</option>
                        <option value="Convivencia">Convivencia</option>
                        <option value="Premios">Premios</option>
                        <option value="Infraestructura">Infraestructura</option>
                        <option value="Otro">Otro</option>
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-500">Notas / Respaldo (N° Boleta)</label>
                    <input
                      type="text"
                      placeholder="Boleta N° 4562 librerías"
                      disabled={!hasEditRights}
                      value={newGasto.notes}
                      onChange={(e) => setNewGasto({ ...newGasto, notes: e.target.value })}
                      className="bg-white border border-slate-300 text-xs rounded-lg p-2.5 mt-1 w-full font-medium"
                    />
                  </div>
                  <button
                    onClick={handleAddGasto}
                    disabled={!hasEditRights}
                    className="bg-red-600 hover:bg-red-700 text-white font-bold text-xs p-2.5 rounded-lg w-full transition"
                  >
                    Guardar Gasto
                  </button>
                </div>
              </div>

              {/* Libro Auxiliar */}
              <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
                <h3 className="font-black text-slate-800 text-sm border-b border-slate-100 pb-2 uppercase text-[11px] tracking-wider text-slate-400">
                  Libro Auxiliar Diario de Movimientos
                </h3>

                {/* Spending Category Breakdown visualization */}
                <div className="bg-slate-50 p-3 rounded-lg border border-slate-200 space-y-2">
                  <span className="text-[10px] font-black text-slate-500 block uppercase">Distribución de Gastos Visados:</span>
                  {Object.keys(categorySummary).length === 0 ? (
                    <p className="text-[10px] text-slate-400 italic">No hay gastos visados.</p>
                  ) : (
                    Object.entries(categorySummary).map(([cat, amt]) => {
                      const pct = totalExpenses > 0 ? Math.round((amt / totalExpenses) * 100) : 0;
                      return (
                        <div key={cat} className="space-y-0.5">
                          <div className="flex justify-between text-[10px] font-bold text-slate-600">
                            <span>{cat}</span>
                            <span>${amt} ({pct}%)</span>
                          </div>
                          <div className="w-full bg-slate-200 h-1 rounded-full">
                            <div className="bg-red-500 h-1 rounded-full" style={{ width: `${pct}%` }}></div>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>

                <div className="space-y-2.5 max-h-[190px] overflow-y-auto pr-1">
                  {currentCouncil.ingresos.length === 0 && currentCouncil.gastos.length === 0 && (
                    <p className="text-xs text-slate-400 italic text-center py-6">Sin movimientos adicionales.</p>
                  )}

                  {currentCouncil.ingresos.map(i => (
                    <div key={i.id} className="bg-emerald-50 border border-emerald-100 rounded-lg p-2 flex justify-between items-start text-xs">
                      <div>
                        <span className="text-[8px] bg-emerald-200 text-emerald-800 font-bold px-1.5 py-0.5 rounded uppercase">Ingreso</span>
                        <p className="font-bold text-slate-800 mt-1">{i.name}</p>
                        <span className="text-[9px] text-slate-400 block">{i.date} · {i.type}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className="font-black text-emerald-700">+${i.amount}</span>
                        {hasEditRights && (
                          <button onClick={() => handleRemoveIngreso(i.id)} className="text-slate-400 hover:text-red-650">
                            <XCircle className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}

                  {currentCouncil.gastos.map(g => (
                    <div key={g.id} className={`border rounded-lg p-2 flex justify-between items-start text-xs ${g.approvedByTeacher ? 'bg-red-50 border-red-100' : 'bg-amber-50 border-amber-200'}`}>
                      <div>
                        <div className="flex items-center gap-1">
                          <span className={`text-[8px] font-bold px-1.5 py-0.5 rounded uppercase ${g.approvedByTeacher ? 'bg-red-200 text-red-850' : 'bg-amber-200 text-amber-800'}`}>
                            {g.approvedByTeacher ? 'Gasto Aprobado' : 'Gasto Pendiente'}
                          </span>
                          {!g.approvedByTeacher && simulatedScope === 'teacher' && (
                            <button
                              onClick={() => toggleApproveGasto(g.id)}
                              className="bg-indigo-600 text-white text-[9px] font-bold px-1.5 py-0.5 rounded hover:bg-indigo-700"
                            >
                              Aprobar
                            </button>
                          )}
                        </div>
                        <p className="font-bold text-slate-800 mt-1">{g.name}</p>
                        <span className="text-[9px] text-slate-400 block mt-0.5">{g.date} · {g.category} · Respaldo: {g.notes || 'N/A'}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className="font-black text-red-650">-${g.amount}</span>
                        {hasEditRights && (
                          <button onClick={() => handleRemoveGasto(g.id)} className="text-slate-400 hover:text-red-650">
                            <XCircle className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          </div>
        )}

        {/* SUBTAB 4: MICRO-PROYECTOS Y COMISIONES (KANBAN) */}
        {activeSubTab === 'proyectos' && (
          <div className="space-y-6 text-left">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              {/* Form de proyectos */}
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 space-y-4">
                <h3 className="font-black text-slate-800 text-sm flex items-center gap-2">
                  <HeartHandshake className="h-4 w-4 text-indigo-600" /> Lanzar Propuesta de Proyecto
                </h3>
                <div className="space-y-3">
                  <div>
                    <label className="text-xs font-bold text-slate-500">Nombre del Proyecto</label>
                    <input
                      type="text"
                      placeholder="Ej: Completada pro-fondos paseo"
                      disabled={!hasEditRights}
                      value={newProject.name}
                      onChange={(e) => setNewProject({ ...newProject, name: e.target.value })}
                      className="bg-white border border-slate-300 text-xs rounded-lg p-2.5 mt-1 w-full font-medium"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="text-xs font-bold text-slate-500">Campaña / Tipo</label>
                      <select
                        disabled={!hasEditRights}
                        value={newProject.type}
                        onChange={(e) => setNewProject({ ...newProject, type: e.target.value as any })}
                        className="bg-white border border-slate-300 text-xs rounded-lg p-2 mt-1 w-full text-slate-700"
                      >
                        <option value="Bingo">Bingo</option>
                        <option value="Rifa">Rifa</option>
                        <option value="Completada">Completada</option>
                        <option value="Convivencia">Convivencia</option>
                        <option value="Viaje">Viaje de Curso</option>
                        <option value="Otro">Otro</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-xs font-bold text-slate-500">Fecha Límite</label>
                      <input
                        type="date"
                        disabled={!hasEditRights}
                        value={newProject.date}
                        onChange={(e) => setNewProject({ ...newProject, date: e.target.value })}
                        className="bg-white border border-slate-300 text-xs rounded-lg p-2 mt-1 w-full font-medium"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="text-xs font-bold text-slate-500">Inversión ($)</label>
                      <input
                        type="number"
                        placeholder="Inversión"
                        disabled={!hasEditRights}
                        value={newProject.budget || ''}
                        onChange={(e) => setNewProject({ ...newProject, budget: Number(e.target.value) })}
                        className="bg-white border border-slate-300 text-xs rounded-lg p-2 mt-1 w-full"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-bold text-slate-500">Meta Caja ($)</label>
                      <input
                        type="number"
                        placeholder="Meta"
                        disabled={!hasEditRights}
                        value={newProject.goalAmount || ''}
                        onChange={(e) => setNewProject({ ...newProject, goalAmount: Number(e.target.value) })}
                        className="bg-white border border-slate-300 text-xs rounded-lg p-2 mt-1 w-full"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-500">Descripción General</label>
                    <textarea
                      rows={2}
                      placeholder="Especificaciones del stand, venta de boletos, comisiones de compras..."
                      disabled={!hasEditRights}
                      value={newProject.description}
                      onChange={(e) => setNewProject({ ...newProject, description: e.target.value })}
                      className="bg-white border border-slate-300 text-xs rounded-lg p-2 mt-1 w-full font-medium resize-none text-slate-700"
                    />
                  </div>
                  <button
                    onClick={handleAddProject}
                    disabled={!hasEditRights}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs p-2.5 rounded-lg w-full transition"
                  >
                    Publicar Proyecto
                  </button>
                </div>
              </div>

              {/* Lista de proyectos */}
              <div className="lg:col-span-2 space-y-4">
                <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
                  <div className="flex justify-between items-center border-b border-slate-100 pb-3 flex-wrap gap-2">
                    <h4 className="font-extrabold text-xs text-slate-400 uppercase tracking-widest">Iniciativas y Campañas de Alumnos</h4>
                    
                    {currentCouncil.projects.length > 0 && (
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold text-slate-500">Ver Tareas:</span>
                        <select
                          value={selectedProjectForTasks}
                          onChange={(e) => setSelectedProjectForTasks(e.target.value)}
                          className="bg-slate-100 border border-slate-300 rounded text-xs p-1 font-semibold"
                        >
                          <option value="">Selección de Proyecto...</option>
                          {currentCouncil.projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                        </select>
                      </div>
                    )}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {currentCouncil.projects.map(p => {
                      const pct = Math.min(100, Math.round((p.raisedAmount / p.goalAmount) * 100));
                      return (
                        <div key={p.id} className={`border rounded-xl p-4 space-y-3 shadow-xs bg-slate-50/50 hover:bg-white transition ${selectedProjectForTasks === p.id ? 'border-indigo-500 ring-2 ring-indigo-50' : 'border-slate-200'}`}>
                          <div className="flex justify-between items-start gap-2">
                            <div>
                              <span className="px-2 py-0.5 bg-indigo-100 text-indigo-800 text-[9px] font-black rounded-full uppercase">{p.type}</span>
                              <h4 className="font-black text-slate-800 text-sm mt-1 leading-tight">{p.name}</h4>
                            </div>
                            <div className="flex items-center gap-1.5">
                              <select
                                disabled={!hasEditRights}
                                value={p.status}
                                onChange={(e) => handleUpdateProjectStatus(p.id, e.target.value as any)}
                                className="text-[10px] bg-white border border-slate-300 rounded p-1 font-bold text-slate-700 focus:ring-1 focus:ring-indigo-500"
                              >
                                <option value="Planificado">Planificado</option>
                                <option value="En Progreso">En Progreso</option>
                                <option value="Completado">Completado</option>
                                <option value="Cancelado">Cancelado</option>
                              </select>
                              {hasEditRights && (
                                <button onClick={() => handleRemoveProject(p.id)} className="text-slate-400 hover:text-red-650 p-1">
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              )}
                            </div>
                          </div>

                          <p className="text-[11px] text-slate-500 font-medium leading-relaxed leading-snug">{p.description}</p>
                          
                          <div className="space-y-1 pt-1.5">
                            <div className="flex justify-between text-[10px] text-slate-400 font-bold uppercase">
                              <span>Recaudado: ${p.raisedAmount}</span>
                              <span>Meta: ${p.goalAmount}</span>
                            </div>
                            <div className="w-full bg-slate-200 rounded-full h-1.5">
                              <div className="bg-indigo-600 h-1.5 rounded-full" style={{ width: `${pct}%` }}></div>
                            </div>
                            <span className="text-[10px] font-bold text-indigo-700 block text-right">{pct}% de la meta alcanzada</span>
                          </div>

                          {hasEditRights && (
                            <div className="pt-2.5 border-t border-slate-200/60 flex items-center gap-2">
                              <span className="text-[9px] font-black text-slate-400 uppercase shrink-0">Establecer Caja Recaudada ($):</span>
                              <input
                                type="number"
                                value={p.raisedAmount || ''}
                                onChange={(e) => handleUpdateProjectIncome(p.id, Number(e.target.value))}
                                className="w-full text-[10px] font-bold p-1 bg-white border border-slate-300 rounded focus:outline-none"
                              />
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {/* KANBAN / COMISIONES DE TRABAJO PANEL */}
                  {selectedProjectForTasks && (() => {
                    const project = currentCouncil.projects.find(p => p.id === selectedProjectForTasks);
                    if (!project) return null;
                    const tasksList = project.tasks || [];

                    return (
                      <div className="bg-slate-50 border border-indigo-200 rounded-xl p-4 mt-6 space-y-4">
                        <div className="flex justify-between items-center border-b border-indigo-100 pb-2 flex-wrap gap-2">
                          <div>
                            <span className="text-[9px] bg-indigo-100 text-indigo-700 font-black px-1.5 py-0.5 rounded-full uppercase">Comisiones de Trabajo</span>
                            <h4 className="font-extrabold text-sm text-slate-800 mt-1">Tablero de Comisiones para: {project.name}</h4>
                          </div>
                          <span className="text-[10px] text-indigo-600 font-bold flex items-center gap-1">
                            <ListTodo className="h-3.5 w-3.5" /> {tasksList.filter(t => t.status === 'Terminado').length}/{tasksList.length} completadas
                          </span>
                        </div>

                        {/* Agregar Tarea */}
                        {hasEditRights && (
                          <div className="bg-white border border-slate-200 rounded-xl p-3 grid grid-cols-1 md:grid-cols-3 gap-3">
                            <div className="md:col-span-2">
                              <label className="text-[10px] font-bold text-slate-500 uppercase">¿Qué se debe hacer? (Tarea / Comisión)</label>
                              <input
                                type="text"
                                placeholder="Ej: Comprar el carbón y la carne para el asado de curso"
                                value={newTaskText}
                                onChange={(e) => setNewTaskText(e.target.value)}
                                className="bg-slate-50 border border-slate-300 text-xs rounded p-2 mt-1 w-full font-medium"
                              />
                            </div>
                            <div>
                              <label className="text-[10px] font-bold text-slate-500 uppercase">Alumno Responsable</label>
                              <div className="flex gap-2 mt-1">
                                <select
                                  value={newTaskAssignee}
                                  onChange={(e) => setNewTaskAssignee(e.target.value)}
                                  className="bg-slate-50 border border-slate-300 text-xs rounded p-2 flex-1 font-semibold text-slate-700"
                                >
                                  <option value="">Selección...</option>
                                  {courseStudents.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                                </select>
                                <button
                                  onClick={() => handleAddTaskToProject(project.id)}
                                  className="bg-indigo-600 hover:bg-indigo-700 text-white font-black text-xs px-3 py-2 rounded transition"
                                >
                                  Añadir
                                </button>
                              </div>
                            </div>
                          </div>
                        )}

                        {/* Columnas Kanban */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                          {/* Pendientes */}
                          <div className="bg-white border border-slate-200 rounded-xl p-3 space-y-2">
                            <span className="text-[10px] font-black text-slate-400 block uppercase tracking-wider">Pendiente ({tasksList.filter(t => t.status === 'Pendiente').length})</span>
                            <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1">
                              {tasksList.filter(t => t.status === 'Pendiente').length === 0 ? (
                                <p className="text-[10px] text-slate-400 italic text-center py-4">Sin tareas pendientes.</p>
                              ) : (
                                tasksList.filter(t => t.status === 'Pendiente').map(t => {
                                  const stud = courseStudents.find(s => s.id === t.assigneeId);
                                  return (
                                    <div key={t.id} className="bg-slate-50 border border-slate-200 rounded-lg p-2.5 space-y-2 text-xs">
                                      <p className="font-semibold text-slate-700 leading-snug">{t.name}</p>
                                      <div className="flex justify-between items-center pt-1 border-t border-slate-200 text-[10px]">
                                        <span className="font-bold text-slate-500">Resp: {stud ? stud.name.split(' ')[0] : 'S/R'}</span>
                                        <div className="flex gap-1">
                                          {hasEditRights && (
                                            <>
                                              <button onClick={() => handleUpdateTaskStatus(project.id, t.id, 'En Proceso')} className="text-[9px] font-bold bg-indigo-50 border border-indigo-200 text-indigo-700 rounded px-1.5 py-0.5">Visar</button>
                                              <button onClick={() => handleRemoveTask(project.id, t.id)} className="text-red-500 hover:text-red-700 font-bold text-[9px]">Eliminar</button>
                                            </>
                                          )}
                                        </div>
                                      </div>
                                    </div>
                                  );
                                })
                              )}
                            </div>
                          </div>

                          {/* En Proceso */}
                          <div className="bg-white border border-slate-200 rounded-xl p-3 space-y-2">
                            <span className="text-[10px] font-black text-slate-400 block uppercase tracking-wider text-amber-600">En Ejecución ({tasksList.filter(t => t.status === 'En Proceso').length})</span>
                            <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1">
                              {tasksList.filter(t => t.status === 'En Proceso').length === 0 ? (
                                <p className="text-[10px] text-slate-400 italic text-center py-4">Ninguna en ejecución.</p>
                              ) : (
                                tasksList.filter(t => t.status === 'En Proceso').map(t => {
                                  const stud = courseStudents.find(s => s.id === t.assigneeId);
                                  return (
                                    <div key={t.id} className="bg-slate-50 border border-slate-200 rounded-lg p-2.5 space-y-2 text-xs">
                                      <p className="font-semibold text-slate-700 leading-snug">{t.name}</p>
                                      <div className="flex justify-between items-center pt-1 border-t border-slate-200 text-[10px]">
                                        <span className="font-bold text-slate-500">Resp: {stud ? stud.name.split(' ')[0] : 'S/R'}</span>
                                        <div className="flex gap-1">
                                          {hasEditRights && (
                                            <>
                                              <button onClick={() => handleUpdateTaskStatus(project.id, t.id, 'Terminado')} className="text-[9px] font-bold bg-emerald-50 border border-emerald-200 text-emerald-700 rounded px-1.5 py-0.5">Listo</button>
                                              <button onClick={() => handleUpdateTaskStatus(project.id, t.id, 'Pendiente')} className="text-slate-500 text-[9px] font-bold">Volver</button>
                                            </>
                                          )}
                                        </div>
                                      </div>
                                    </div>
                                  );
                                })
                              )}
                            </div>
                          </div>

                          {/* Terminados */}
                          <div className="bg-white border border-slate-200 rounded-xl p-3 space-y-2">
                            <span className="text-[10px] font-black text-slate-400 block uppercase tracking-wider text-emerald-600">Terminado ({tasksList.filter(t => t.status === 'Terminado').length})</span>
                            <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1">
                              {tasksList.filter(t => t.status === 'Terminado').length === 0 ? (
                                <p className="text-[10px] text-slate-400 italic text-center py-4">Ninguna completada aún.</p>
                              ) : (
                                tasksList.filter(t => t.status === 'Terminado').map(t => {
                                  const stud = courseStudents.find(s => s.id === t.assigneeId);
                                  return (
                                    <div key={t.id} className="bg-emerald-50/40 border border-emerald-100 rounded-lg p-2.5 space-y-2 text-xs">
                                      <p className="font-semibold text-slate-600 line-through leading-snug">{t.name}</p>
                                      <div className="flex justify-between items-center pt-1 border-t border-emerald-100 text-[10px]">
                                        <span className="font-bold text-slate-500">Resp: {stud ? stud.name.split(' ')[0] : 'S/R'}</span>
                                        {hasEditRights && (
                                          <button onClick={() => handleUpdateTaskStatus(project.id, t.id, 'En Proceso')} className="text-slate-400 hover:text-slate-600 font-bold text-[9px]">Reabrir</button>
                                        )}
                                      </div>
                                    </div>
                                  );
                                })
                              )}
                            </div>
                          </div>
                        </div>

                      </div>
                    );
                  })()}

                </div>
              </div>

            </div>
          </div>
        )}

        {/* SUBTAB 5: CIERRE DE CURSO */}
        {activeSubTab === 'cierre' && (
          <div className="space-y-6">
            {!currentCouncil.closed ? (
              <div className="max-w-2xl mx-auto border-2 border-dashed border-red-200 rounded-xl p-6 text-center space-y-6 bg-red-50/20">
                <div className="inline-flex p-3.5 bg-red-50 border border-red-200 text-red-600 rounded-full">
                  <Lock className="h-8 w-8" />
                </div>
                
                <div className="space-y-2">
                  <h2 className="text-xl font-black text-slate-800">Cierre de Cuenta Anual y Distribución de Fondos</h2>
                  <p className="text-xs text-slate-500 max-w-md mx-auto leading-relaxed">
                    Esta acción congelará definitivamente la directiva escolar, las cuotas y los registros contables estudiantiles de este año. El Profesor Jefe debe visar la rendición.
                  </p>
                </div>

                <div className="bg-white border border-slate-200 rounded-xl max-w-sm mx-auto p-4 shadow-sm text-left grid grid-cols-2 gap-y-3 gap-x-2 text-xs">
                  <span className="text-slate-400 font-bold block uppercase tracking-wide text-[9px] col-span-2">Rendición Financiera Final</span>
                  <span className="font-medium text-slate-800">Caja Bruta Recaudada:</span>
                  <span className="font-extrabold text-slate-900 text-right">${totalIncomes}</span>
                  <span className="font-medium text-slate-800">Gastos Aprobados:</span>
                  <span className="font-extrabold text-red-600 text-right">${totalExpenses}</span>
                  <div className="h-[1px] bg-slate-100 col-span-2 my-1"></div>
                  <span className="font-bold text-indigo-700">Remanente Líquido:</span>
                  <span className="font-black text-indigo-950 text-right text-sm">${remainingCash}</span>
                </div>

                {simulatedScope === 'teacher' ? (
                  <div className="max-w-md mx-auto bg-white p-4 rounded-xl border border-slate-200 space-y-4 text-left">
                    <div>
                      <label className="text-xs font-black text-slate-705 block">1. Modalidad de Distribución de Saldos</label>
                      <select
                        value={closeDistribution}
                        onChange={(e) => setCloseDistribution(e.target.value as any)}
                        className="bg-slate-50 border border-slate-300 text-xs rounded-lg p-2.5 mt-1 w-full font-medium"
                      >
                        <option value="proporcional">A: Devolución equitativa proporcional por alumno (${remainingCash > 0 && courseStudents.length > 0 ? Math.floor(remainingCash / courseStudents.length) : 0} p/p)</option>
                        <option value="fondos-futuros">B: Transferir fondo pro-fondos año siguiente</option>
                        <option value="donacion">C: Donación voluntaria aprobada al Centro de Alumnos</option>
                      </select>
                    </div>

                    <div>
                      <label className="text-xs font-black text-slate-705 block">2. Glosa de Liquidación / Rendición de Cuentas</label>
                      <textarea
                        rows={2}
                        placeholder="Ej: Acta firmada N° 12. Se finiquitan los gastos y se aprueba la liquidación del consejo..."
                        value={closeDocs}
                        onChange={(e) => setCloseDocs(e.target.value)}
                        className="bg-slate-50 border border-slate-300 text-xs rounded-lg p-2.5 mt-1 w-full font-medium resize-none"
                      />
                    </div>

                    <button
                      onClick={handleExecuteClosure}
                      className="bg-red-600 hover:bg-red-700 text-white font-black text-xs p-3 rounded-lg w-full transition flex items-center justify-center gap-1.5 shadow-sm"
                    >
                      <Check className="h-4 w-4" /> Certificar y Cerrar Año del Consejo
                    </button>
                  </div>
                ) : (
                  <div className="bg-amber-50 rounded-xl border border-amber-200 p-4 max-w-sm mx-auto text-amber-900 text-xs font-medium">
                    🔴 Solo ejecutable por el <strong>Profesor Jefe / Tutor</strong> del curso.
                  </div>
                )}
              </div>
            ) : (
              // CERTIFICATE
              <div className="max-w-2xl mx-auto space-y-6">
                <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-5 text-emerald-950 shadow-sm flex flex-col md:flex-row items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <CheckCircle className="h-8 w-8 text-emerald-600 shrink-0" />
                    <div>
                      <h4 className="font-extrabold text-sm">Finiquito de Consejo de Curso Formalizado</h4>
                      <p className="text-xs text-slate-500 mt-0.5 font-medium">La directiva y el libro auxiliar de este año han sido archivados.</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => window.print()}
                      className="bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 font-extrabold text-xs px-3.5 py-2 rounded-lg flex items-center gap-1.5 transition shadow-xs"
                    >
                      <Printer className="h-3.5 w-3.5" /> Imprimir Acta Oficial
                    </button>
                    {simulatedScope === 'teacher' && (
                      <button
                        onClick={handleReopenCouncil}
                        className="bg-red-100 hover:bg-red-200 text-red-700 font-bold text-xs px-3.5 py-2 rounded-lg transition-colors"
                      >
                        Reabrir Consejo
                      </button>
                    )}
                  </div>
                </div>

                <div className="border border-slate-300 bg-amber-50/15 p-8 rounded-2xl relative shadow-md space-y-6 text-left">
                  <div className="text-center space-y-2 border-b-2 border-double border-slate-300 pb-5">
                    <span className="text-[10px] font-black tracking-widest text-slate-450 block uppercase">MINISTERIO DE EDUCACIÓN · REPÚBLICA DE CHILE</span>
                    <h2 className="text-2xl font-serif font-bold text-slate-800 italic uppercase">Libro de Cierre de Caja Estudiantil</h2>
                    <h3 className="text-sm font-sans font-bold text-slate-600 uppercase">Término de Actividad y Liquidación del Consejo</h3>
                  </div>

                  <p className="text-xs text-slate-600 leading-relaxed font-serif text-justify">
                    Se certifica solemnemente que el curso académico <strong>"{selectedCourse?.name}"</strong> tutorado por el docente <strong>"{currentTeacher ? currentTeacher.name : 'No Especificado'}"</strong> ha culminado las actividades correspondientes al período ordinario. Por consiguiente se oficializa el examen contable y la liquidación de saldos del consejo estudiantil.
                  </p>

                  <div className="grid grid-cols-2 gap-4 text-xs">
                    <div className="space-y-1.5 p-3 rounded-lg bg-white border border-slate-200">
                      <span className="text-[9px] font-black text-slate-400 uppercase block">Balance de Ingresos</span>
                      <p className="font-medium text-slate-600 flex justify-between">Recaudación Cuotas: <span>${totalCuotasRecaudadas}</span></p>
                      <p className="font-medium text-slate-600 flex justify-between">Proyectos Internos: <span>${totalProyectoIngresos}</span></p>
                      <p className="font-medium text-slate-600 flex justify-between">Otros Donativos: <span>${totalIngresosOtros}</span></p>
                      <div className="h-[1px] bg-slate-100 my-1"></div>
                      <p className="font-black text-slate-800 flex justify-between">Total Ingresos: <span>${totalIncomes}</span></p>
                    </div>

                    <div className="space-y-1.5 p-3 rounded-lg bg-white border border-slate-200">
                      <span className="text-[9px] font-black text-slate-400 uppercase block">Balance de Egresos</span>
                      <p className="font-medium text-slate-600 flex justify-between">Gastos Homologados: <span>${totalExpenses}</span></p>
                      <div className="h-[1px] bg-slate-100 my-1"></div>
                      <p className="font-black text-red-700 flex justify-between">Total Egresado: <span>${totalExpenses}</span></p>
                    </div>
                  </div>

                  <div className="bg-slate-50 border border-slate-200 p-4 rounded-xl text-xs space-y-2">
                    <div className="flex justify-between font-black text-slate-800 text-sm">
                      <span>Saldo Remanente Final Liquidado:</span>
                      <span className="text-emerald-700">${remainingCash}</span>
                    </div>
                    <div className="h-[1px] bg-slate-200 my-1.5"></div>
                    <div>
                      <p className="font-bold text-[10px] uppercase text-slate-500">Dictamen Oficial de Distribución y Conciliación</p>
                      <p className="mt-1 font-serif text-slate-600 italic">"{currentCouncil.closingDetails}"</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-8 pt-10 text-center text-xs">
                    <div className="space-y-1">
                      <div className="border-b border-slate-400 mx-auto max-w-[200px] h-8 flex items-end justify-center">
                        <span className="font-serif italic text-indigo-700 font-bold">{currentTeacher?.name || 'Firma'}</span>
                      </div>
                      <span className="font-bold text-slate-500 text-[10px] uppercase">Profesor Jefe (Visto Bueno)</span>
                    </div>
                    <div className="space-y-1">
                      <div className="border-b border-slate-400 mx-auto max-w-[200px] h-8 flex items-end justify-center">
                        <span className="font-serif italic text-emerald-800 font-bold">Autorización Digital ZenClass</span>
                      </div>
                      <span className="font-bold text-slate-500 text-[10px] uppercase">Sello de Sostenedor ERP</span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

      </div>
      </>
      )}

      {/* COMPROBANTE DE PAGO MODAL */}
      {selectedReceiptPago && (() => {
        const stud = courseStudents.find(s => s.id === selectedReceiptPago.studentId);
        const cuot = currentCouncil.cuotas.find(c => c.id === selectedReceiptPago.cuotaId);
        return (
          <div className="fixed inset-0 bg-slate-900/60 flex items-center justify-center p-4 z-50 animate-fade-in">
            <div className="bg-white border border-slate-350 rounded-2xl max-w-md w-full shadow-2xl overflow-hidden p-6 relative space-y-4">
              <button
                onClick={() => setSelectedReceiptPago(null)}
                className="absolute right-4 top-4 text-slate-400 hover:text-slate-600 font-bold text-sm"
              >
                ✕
              </button>

              {/* Printable receipt structure */}
              <div id="printable-invoice" className="border border-slate-300 p-5 rounded-xl bg-amber-50/5 relative text-left space-y-4">
                <div className="absolute right-4 top-4 text-center border-2 border-indigo-400 text-indigo-700 font-black px-2 py-1 text-[10px] rounded uppercase select-none pointer-events-none transform rotate-12 opacity-80">
                  PAGADO
                </div>
                
                <div className="border-b border-slate-200 pb-3">
                  <span className="text-[8px] font-black text-slate-400 block uppercase tracking-widest">Establecimiento Educacional</span>
                  <h4 className="font-extrabold text-xs text-slate-800">CONSEJO DE CURSO ZENCLASS</h4>
                  <p className="text-[9px] text-slate-400 mt-0.5">Comprobante Auxiliar de Tesorería · Folio N° {selectedReceiptPago.id}</p>
                </div>

                <div className="space-y-2 text-xs">
                  <div className="grid grid-cols-2">
                    <span className="text-slate-400 font-semibold">Fecha de Pago:</span>
                    <span className="font-bold text-slate-700 text-right">{selectedReceiptPago.paidAt}</span>
                  </div>
                  <div className="grid grid-cols-2">
                    <span className="text-slate-400 font-semibold">Estudiante Beneficiario:</span>
                    <span className="font-bold text-slate-700 text-right">{stud ? stud.name : 'Desconocido'}</span>
                  </div>
                  <div className="grid grid-cols-2">
                    <span className="text-slate-400 font-semibold">RUT Alumno:</span>
                    <span className="font-mono text-slate-700 text-right">{stud ? stud.id : 'N/A'}</span>
                  </div>
                  <div className="grid grid-cols-2">
                    <span className="text-slate-400 font-semibold">Curso Asociado:</span>
                    <span className="font-bold text-slate-700 text-right">{selectedCourse?.name}</span>
                  </div>
                  <div className="grid grid-cols-2">
                    <span className="text-slate-400 font-semibold">Medio de Pago:</span>
                    <span className="font-bold text-indigo-700 text-right uppercase">{selectedReceiptPago.paymentMethod}</span>
                  </div>
                </div>

                <div className="border-t border-slate-200 pt-3 bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">Ítem Abonado</span>
                  <div className="flex justify-between text-xs font-bold text-slate-800 mt-1">
                    <span>{cuot ? cuot.name : 'Cobro Colectivo Estudiantil'}</span>
                    <span className="text-emerald-700 font-black">${selectedReceiptPago.amountPaid} CLP</span>
                  </div>
                </div>

                <div className="pt-6 grid grid-cols-2 gap-4 text-center text-[9px] font-bold text-slate-400">
                  <div className="space-y-1">
                    <div className="border-b border-slate-300 mx-auto max-w-[120px] h-6 flex items-end justify-center font-serif text-[10px] text-slate-700 italic">
                      {currentCouncil.directiva.treasurerId ? (students.find(s => s.id === currentCouncil.directiva.treasurerId)?.name.split(' ')[0] || 'Tesorero') : 'Tesorero'}
                    </div>
                    <span>Tesorero de Curso</span>
                  </div>
                  <div className="space-y-1">
                    <div className="border-b border-slate-300 mx-auto max-w-[120px] h-6 flex items-end justify-center font-serif text-[10px] text-slate-700 italic">
                      {currentTeacher ? currentTeacher.name.split(' ')[0] : 'Prof. Jefe'}
                    </div>
                    <span>Profesor Jefe</span>
                  </div>
                </div>
              </div>

              <div className="flex gap-2 justify-end pt-2">
                <button
                  onClick={() => window.print()}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold px-4 py-2 rounded-lg transition flex items-center gap-1.5"
                >
                  <Printer className="h-4 w-4" /> Imprimir Comprobante
                </button>
                <button
                  onClick={() => setSelectedReceiptPago(null)}
                  className="bg-slate-100 hover:bg-slate-200 border border-slate-300 text-slate-700 text-xs font-bold px-4 py-2 rounded-lg transition"
                >
                  Cerrar Vista
                </button>
              </div>
            </div>
          </div>
        );
      })()}

    </div>
  );
}
