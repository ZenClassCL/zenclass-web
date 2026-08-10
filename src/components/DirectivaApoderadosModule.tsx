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

interface DirectivaApoderadosProps {
  courses: Course[];
  students: Student[];
  enrollmentList: MineducEnrollmentEntry[];
  workers: Worker[];
  activeRole: string;
  activeStudentId?: string;
  currentWorkerId: string;
}

interface DirectivaApoderadosData {
  presidentName: string;
  vicePresidentName: string;
  secretaryName: string;
  treasurerName: string;
  assemblyDelegate: string;
}

interface CuotaApoderado {
  id: string;
  name: string;
  amount: number;
  dueDate: string;
}

interface PagoApoderado {
  id: string;
  studentId: string; // Associated student
  guardianName: string; // Parent name who paid
  cuotaId: string;
  amountPaid: number;
  paidAt: string;
  paymentMethod: string;
}

interface LedgerAPF {
  id: string;
  type: 'Ingreso' | 'Egreso';
  name: string;
  amount: number;
  date: string;
  category: 'Materiales' | 'Mejoras Establecimiento' | 'Convivencias y Eventos' | 'Regalos y Premios' | 'Ayuda Social' | 'Otro';
  receiptNumber?: string;
  approvedByTeacher: boolean;
}

interface ParentCommissionTask {
  id: string;
  name: string;
  assigneeName: string;
  status: 'Pendiente' | 'En Proceso' | 'Terminado';
}

interface ProyectoAPF {
  id: string;
  name: string;
  type: 'Bingo Familiar' | 'Feria de Pulgas' | 'Completada APF' | 'Gala Fin de Año' | 'Paseo Recreativo' | 'Otro';
  description: string;
  budget: number;
  goalAmount: number;
  raisedAmount: number;
  status: 'Planificado' | 'En Actividad' | 'Finalizado' | 'Cancelado';
  date: string;
  tasks?: ParentCommissionTask[];
}

interface ActaAssemblyAPF {
  id: string;
  date: string;
  title: string;
  quorumPercentage: number;
  summary: string;
  agreements: string[];
}

interface ParentPollAPF {
  id: string;
  question: string;
  options: { id: string; text: string; votes: number }[];
  status: 'Activa' | 'Cerrada';
  votedBy: string[]; // List of student/parent IDs
}

interface CourseParentAssociationData {
  courseId: string;
  closed: boolean;
  closedAt?: string;
  closingBalanceDistribution?: 'proporcional' | 'traspaso-apf' | 'donacion-colegio';
  closingDetails?: string;
  directiva: DirectivaApoderadosData;
  authorizedGuardians: string[]; // List of parent IDs/RUTs authorized
  cuotas: CuotaApoderado[];
  pagos: PagoApoderado[];
  ledger: LedgerAPF[];
  projects: ProyectoAPF[];
  actas?: ActaAssemblyAPF[];
  votaciones?: ParentPollAPF[];
}

export default function DirectivaApoderadosModule({
  courses,
  students,
  enrollmentList,
  workers,
  activeRole,
  activeStudentId,
  currentWorkerId
}: DirectivaApoderadosProps) {

  const loadFromStorage = <T,>(key: string, defaultValue: T): T => {
    try {
      const stored = localStorage.getItem(key);
      return stored ? JSON.parse(stored) : defaultValue;
    } catch { return defaultValue; }
  };

  const saveToStorage = <T,>(key: string, value: T): void => {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch {}
  };

  // State
  const [associations, setAssociations] = useState<Record<string, CourseParentAssociationData>>(() => {
    return loadFromStorage<Record<string, CourseParentAssociationData>>('school_class_parent_associations', {});
  });

  const [selectedCourseId, setSelectedCourseId] = useState<string>(() => {
    return loadFromStorage('test_apoderados_selected_course_id', courses[0]?.id || '');
  });

  const [simulatedScope, setSimulatedScope] = useState<'teacher' | 'authorized_parent' | 'regular_parent'>(() => {
    return loadFromStorage('test_apoderados_simulated_scope', 'teacher');
  });

  const [activeSubTab, setActiveSubTab] = useState<'democracia' | 'cuotas' | 'rendicion' | 'proyectos' | 'cierre'>('democracia');
  const [selectedReceiptPago, setSelectedReceiptPago] = useState<PagoApoderado | null>(null);
  const [selectedProjectForTasks, setSelectedProjectForTasks] = useState<string>('');

  useEffect(() => {
    saveToStorage('school_class_parent_associations', associations);
  }, [associations]);

  useEffect(() => {
    saveToStorage('test_apoderados_selected_course_id', selectedCourseId);
  }, [selectedCourseId]);

  useEffect(() => {
    saveToStorage('test_apoderados_simulated_scope', simulatedScope);
  }, [simulatedScope]);

  const selectedCourse = courses.find(c => c.id === selectedCourseId) || courses[0];
  const activeCourseId = selectedCourse ? selectedCourse.id : '';

  const rawAssoc = associations[activeCourseId];
  const currentAssoc: CourseParentAssociationData = {
    courseId: activeCourseId,
    closed: rawAssoc?.closed ?? false,
    closedAt: rawAssoc?.closedAt,
    closingBalanceDistribution: rawAssoc?.closingBalanceDistribution,
    closingDetails: rawAssoc?.closingDetails,
    directiva: rawAssoc?.directiva ?? { presidentName: '', vicePresidentName: '', secretaryName: '', treasurerName: '', assemblyDelegate: '' },
    authorizedGuardians: rawAssoc?.authorizedGuardians ?? [],
    cuotas: rawAssoc?.cuotas ?? [],
    pagos: rawAssoc?.pagos ?? [],
    ledger: rawAssoc?.ledger ?? [],
    projects: rawAssoc?.projects ?? [],
    actas: rawAssoc?.actas ?? [],
    votaciones: rawAssoc?.votaciones ?? []
  };

  const updateAssociation = (updated: CourseParentAssociationData) => {
    setAssociations(prev => ({ ...prev, [activeCourseId]: updated }));
  };

  const courseStudents = students.filter(s => s.grade === (selectedCourse?.name || ''));
  const currentTeacher = workers.find(w => w.id === selectedCourse?.teacherId);

  useEffect(() => {
    if (activeRole === 'Apoderado') {
      const isAuthorized = currentAssoc.authorizedGuardians.includes(activeStudentId || '');
      setSimulatedScope(isAuthorized ? 'authorized_parent' : 'regular_parent');
    } else if (['Profesor', 'Sostenedor', 'Director', 'UTP', 'Finanzas'].includes(activeRole)) {
      setSimulatedScope('teacher');
    }
  }, [activeRole, activeStudentId, activeCourseId, currentAssoc.authorizedGuardians]);

  const hasEditRights = (simulatedScope === 'teacher' || simulatedScope === 'authorized_parent') && !currentAssoc.closed;

  // Form states
  const [newCuota, setNewCuota] = useState({ name: '', amount: 0, dueDate: '' });
  const [newPago, setNewPago] = useState({ studentId: '', guardianName: '', cuotaId: '', amountPaid: 0, paymentMethod: 'Transferencia' });
  const [newLedger, setNewLedger] = useState({ name: '', amount: 0, type: 'Ingreso' as any, category: 'Materiales' as any, receiptNumber: '', approvedByTeacher: false });
  const [newProject, setNewProject] = useState({ name: '', type: 'Bingo Familiar' as any, description: '', budget: 0, goalAmount: 0, date: '' });
  const [newActa, setNewActa] = useState({ title: '', summary: '', agreementsText: '', quorumPercentage: 0 });
  const [newPoll, setNewPoll] = useState({ question: '', option1: '', option2: '', option3: '' });
  const [newTaskText, setNewTaskText] = useState('');
  const [newTaskAssignee, setNewTaskAssignee] = useState('');

  // Closure Form states
  const [closeDistribution, setCloseDistribution] = useState<'proporcional' | 'traspaso-apf' | 'donacion-colegio'>('traspaso-apf');
  const [closeDocs, setCloseDocs] = useState('');

  // Financial Calculations
  const totalCuotasRecaudadas = currentAssoc.pagos.reduce((acc, p) => acc + Number(p.amountPaid), 0);
  const totalProyectoIngresos = currentAssoc.projects.reduce((acc, p) => acc + Number(p.raisedAmount), 0);
  const totalLedgerIngresos = currentAssoc.ledger.filter(l => l.type === 'Ingreso' && l.approvedByTeacher).reduce((acc, l) => acc + Number(l.amount), 0);
  const totalIncomes = totalCuotasRecaudadas + totalProyectoIngresos + totalLedgerIngresos;
  
  const totalLedgerEgresos = currentAssoc.ledger.filter(l => l.type === 'Egreso' && l.approvedByTeacher).reduce((acc, l) => acc + Number(l.amount), 0);
  const totalExpenses = totalLedgerEgresos;
  const remainingCash = totalIncomes - totalExpenses;

  // Handlers for Directiva
  const handleSaveDirectiva = (field: keyof DirectivaApoderadosData, val: string) => {
    updateAssociation({
      ...currentAssoc,
      directiva: { ...currentAssoc.directiva, [field]: val }
    });
  };

  const handleToggleAuthorizeGuardian = (studentId: string) => {
    let auths = [...currentAssoc.authorizedGuardians];
    if (auths.includes(studentId)) {
      auths = auths.filter(id => id !== studentId);
    } else {
      auths.push(studentId);
    }
    updateAssociation({ ...currentAssoc, authorizedGuardians: auths });
  };

  // Handlers for Cuotas & Pagos
  const handleAddCuota = () => {
    if (!newCuota.name || newCuota.amount <= 0 || !newCuota.dueDate) return;
    const item: CuotaApoderado = {
      id: `CAP-${Math.floor(100 + Math.random() * 900)}`,
      name: newCuota.name,
      amount: Number(newCuota.amount),
      dueDate: newCuota.dueDate
    };
    updateAssociation({ ...currentAssoc, cuotas: [...currentAssoc.cuotas, item] });
    setNewCuota({ name: '', amount: 0, dueDate: '' });
  };

  const handleDeleteCuota = (id: string) => {
    updateAssociation({
      ...currentAssoc,
      cuotas: currentAssoc.cuotas.filter(c => c.id !== id),
      pagos: currentAssoc.pagos.filter(p => p.cuotaId !== id)
    });
  };

  const handleAddPago = () => {
    if (!newPago.studentId || !newPago.guardianName || !newPago.cuotaId || newPago.amountPaid <= 0) return;
    const item: PagoApoderado = {
      id: `PAG-APF-${Math.floor(1000 + Math.random() * 9000)}`,
      studentId: newPago.studentId,
      guardianName: newPago.guardianName,
      cuotaId: newPago.cuotaId,
      amountPaid: Number(newPago.amountPaid),
      paidAt: new Date().toISOString().split('T')[0],
      paymentMethod: newPago.paymentMethod
    };
    updateAssociation({ ...currentAssoc, pagos: [...currentAssoc.pagos, item] });
    setNewPago({ studentId: '', guardianName: '', cuotaId: '', amountPaid: 0, paymentMethod: 'Transferencia' });
  };

  const handleDeletePago = (id: string) => {
    updateAssociation({ ...currentAssoc, pagos: currentAssoc.pagos.filter(p => p.id !== id) });
  };

  // Handlers for ledger entries
  const handleAddLedger = () => {
    if (!newLedger.name || newLedger.amount <= 0) return;
    const item: LedgerAPF = {
      id: `LED-${Math.floor(100 + Math.random() * 900)}`,
      type: newLedger.type,
      name: newLedger.name,
      amount: Number(newLedger.amount),
      date: new Date().toISOString().split('T')[0],
      category: newLedger.category,
      receiptNumber: newLedger.receiptNumber,
      approvedByTeacher: simulatedScope === 'teacher'
    };
    updateAssociation({ ...currentAssoc, ledger: [...currentAssoc.ledger, item] });
    setNewLedger({ name: '', amount: 0, type: 'Egreso', category: 'Materiales', receiptNumber: '', approvedByTeacher: false });
  };

  const toggleApproveLedger = (id: string) => {
    updateAssociation({
      ...currentAssoc,
      ledger: currentAssoc.ledger.map(l => l.id === id ? { ...l, approvedByTeacher: !l.approvedByTeacher } : l)
    });
  };

  const handleRemoveLedger = (id: string) => {
    updateAssociation({ ...currentAssoc, ledger: currentAssoc.ledger.filter(l => l.id !== id) });
  };

  // Handlers for Project & Tasks (Comisiones)
  const handleAddProject = () => {
    if (!newProject.name || newProject.goalAmount <= 0) return;
    const item: ProyectoAPF = {
      id: `PRY-APF-${Math.floor(100 + Math.random() * 900)}`,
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
    updateAssociation({ ...currentAssoc, projects: [...currentAssoc.projects, item] });
    setNewProject({ name: '', type: 'Bingo Familiar', description: '', budget: 0, goalAmount: 0, date: '' });
  };

  const handleUpdateProjectStatus = (id: string, s: any) => {
    updateAssociation({
      ...currentAssoc,
      projects: currentAssoc.projects.map(p => p.id === id ? { ...p, status: s } : p)
    });
  };

  const handleUpdateProjectIncome = (id: string, newRaised: number) => {
    updateAssociation({
      ...currentAssoc,
      projects: currentAssoc.projects.map(p => p.id === id ? { ...p, raisedAmount: Number(newRaised) } : p)
    });
  };

  const handleRemoveProject = (id: string) => {
    updateAssociation({ ...currentAssoc, projects: currentAssoc.projects.filter(p => p.id !== id) });
  };

  const handleAddTaskToProject = (projId: string) => {
    if (!newTaskText) return;
    const taskItem: ParentCommissionTask = {
      id: `TSK-${Math.floor(100 + Math.random() * 900)}`,
      name: newTaskText,
      assigneeName: newTaskAssignee,
      status: 'Pendiente'
    };
    updateAssociation({
      ...currentAssoc,
      projects: currentAssoc.projects.map(p => {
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
    updateAssociation({
      ...currentAssoc,
      projects: currentAssoc.projects.map(p => {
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
    updateAssociation({
      ...currentAssoc,
      projects: currentAssoc.projects.map(p => {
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
    if (!newActa.title || !newActa.summary) return;
    const listAgreements = newActa.agreementsText.split('\n').filter(line => line.trim() !== '');
    const item: ActaAssemblyAPF = {
      id: `ACT-${Math.floor(100 + Math.random() * 900)}`,
      date: new Date().toISOString().split('T')[0],
      title: newActa.title,
      quorumPercentage: Number(newActa.quorumPercentage) || 70,
      summary: newActa.summary,
      agreements: listAgreements
    };
    updateAssociation({
      ...currentAssoc,
      actas: [...(currentAssoc.actas || []), item]
    });
    setNewActa({ title: '', summary: '', agreementsText: '', quorumPercentage: 0 });
  };

  const handleRemoveActa = (id: string) => {
    updateAssociation({
      ...currentAssoc,
      actas: (currentAssoc.actas || []).filter(a => a.id !== id)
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
    const item: ParentPollAPF = {
      id: `POL-${Math.floor(100 + Math.random() * 900)}`,
      question: newPoll.question,
      options: opts,
      status: 'Activa',
      votedBy: []
    };
    updateAssociation({
      ...currentAssoc,
      votaciones: [...(currentAssoc.votaciones || []), item]
    });
    setNewPoll({ question: '', option1: '', option2: '', option3: '' });
  };

  const handleCastVote = (pollId: string, optionId: string) => {
    const userId = activeStudentId || 'simulated-parent-id';
    const poll = (currentAssoc.votaciones || []).find(v => v.id === pollId);
    if (!poll || poll.status === 'Cerrada' || poll.votedBy.includes(userId)) {
      alert('Ya registró su voto o el plebiscito APF se encuentra cerrado.');
      return;
    }
    updateAssociation({
      ...currentAssoc,
      votaciones: (currentAssoc.votaciones || []).map(v => {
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
    updateAssociation({
      ...currentAssoc,
      votaciones: (currentAssoc.votaciones || []).map(v => {
        if (v.id === pollId) {
          return { ...v, status: v.status === 'Activa' ? 'Cerrada' : 'Activa' };
        }
        return v;
      })
    });
  };

  const handleRemovePoll = (pollId: string) => {
    updateAssociation({
      ...currentAssoc,
      votaciones: (currentAssoc.votaciones || []).filter(v => v.id !== pollId)
    });
  };

  // Closure Execution
  const handleExecuteClosure = () => {
    const detailText = closeDocs || `Cierre de gestión anual APF formalizado. Distribución remanente: ${
      closeDistribution === 'proporcional' ? 'Devolución equitativa proporcional de fondos.' :
      closeDistribution === 'traspaso-apf' ? 'Traspasado como capital acumulado al directorio entrante APF.' :
      'Donación aprobada a mejoras de infraestructura del establecimiento.'
    }`;
    updateAssociation({
      ...currentAssoc,
      closed: true,
      closedAt: new Date().toISOString().split('T')[0],
      closingBalanceDistribution: closeDistribution,
      closingDetails: detailText
    });
  };

  const handleReopenCouncil = () => {
    updateAssociation({
      ...currentAssoc,
      closed: false,
      closedAt: undefined,
      closingBalanceDistribution: undefined,
      closingDetails: undefined
    });
  };

  // Classify spending categories
  const categorySummary = currentAssoc.ledger
    .filter(l => l.type === 'Egreso' && l.approvedByTeacher)
    .reduce((acc, l) => {
      acc[l.category] = (acc[l.category] || 0) + l.amount;
      return acc;
    }, {} as Record<string, number>);

  return (
    <div id="directiva-apoderados-root" className="space-y-6">
      
      {/* HEADER SECTION */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 bg-emerald-50 text-emerald-700 border border-emerald-100 rounded-full text-xs font-black uppercase tracking-wider">
              Asociación de Padres (APF)
            </span>
            {currentAssoc.closed && (
              <span className="px-2.5 py-0.5 bg-red-50 text-red-700 border border-red-100 rounded-full text-xs font-bold flex items-center gap-1">
                <Lock className="h-3 w-3" /> ARCHIVADO ANUAL
              </span>
            )}
          </div>
          <div className="flex flex-col sm:flex-row sm:items-center gap-3">
            <h1 className="text-2xl font-black text-slate-800 flex items-center gap-2">
              👥 Centro de Padres y Apoderados — 
            </h1>
            <select
              id="test-apoderados-course-dropdown"
              value={selectedCourseId}
              onChange={(e) => {
                setSelectedCourseId(e.target.value);
                setSelectedProjectForTasks('');
              }}
              className="bg-slate-50 text-base border border-slate-300 text-slate-800 rounded-lg px-3 py-1 focus:ring-1 focus:ring-emerald-500 font-black cursor-pointer shadow-2xs hover:bg-slate-100 transition-colors"
            >
              {courses.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <p className="text-sm text-slate-500 mt-1">
            Libro contable de aportes extraordinarios, asambleas generales, plebiscitos de apoderados y rendición de cuentas oficiales.
          </p>
        </div>

        <div className="flex items-center gap-4 bg-slate-50 px-4 py-3 rounded-lg border border-slate-100">
          <div className="text-right">
            <span className="text-[10px] text-slate-400 font-bold block uppercase tracking-wider">Caja APF (CLP)</span>
            <span className={`text-xl font-black ${remainingCash >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
              {new Intl.NumberFormat('es-CL', { style: 'currency', currency: 'CLP' }).format(remainingCash)}
            </span>
          </div>
          <div className="h-8 w-[1px] bg-slate-200"></div>
          <div>
            <span className="text-[10px] text-slate-400 font-bold block uppercase tracking-wider">Tutor / Supervisor</span>
            <span className="text-xs font-bold text-slate-700">{currentTeacher ? currentTeacher.name : 'No Asignado'}</span>
          </div>
        </div>
      </div>

      {simulatedScope === 'regular_parent' ? (
        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-8 max-w-2xl mx-auto text-center space-y-4 shadow-xs my-10 text-left">
          <div className="mx-auto w-16 h-16 bg-amber-50 border border-amber-200 rounded-full flex items-center justify-center text-3xl">
            🔒
          </div>
          <div className="space-y-2 text-center">
            <h2 className="text-lg font-black text-slate-800">Acceso Restringido por Jefatura</h2>
            <p className="text-xs font-bold text-amber-700 bg-amber-50 border border-amber-200 px-3 py-1.5 rounded-lg inline-block">
              ⚠️ Este módulo requiere autorización del Profesor Jefe del Curso
            </p>
          </div>
          <p className="text-xs text-slate-500 max-w-md mx-auto leading-relaxed text-center">
            El módulo de <strong>Centro de Padres y Apoderados (APF)</strong> de <strong>{selectedCourse?.name || 'tu curso'}</strong> es administrado en forma segura por el Profesor Jefe del establecimiento. 
            Actualmente, no cuentas con el acceso habilitado en tu perfil de Apoderado para ver las asambleas, consultas, aportes extraordinarios o rendición de cuentas del curso.
          </p>
          <div className="border-t border-slate-200 pt-4 max-w-sm mx-auto text-left text-xs space-y-1.5 font-semibold text-slate-600">
            <div className="flex justify-between">
              <span>Profesor Jefe / Tutor:</span>
              <span className="font-bold text-slate-800">{currentTeacher ? currentTeacher.name : 'No Asignado'}</span>
            </div>
            <div className="flex justify-between">
              <span>Estado de cuenta:</span>
              <span className="text-red-600 font-extrabold flex items-center gap-1">● Sin Autorización Activa</span>
            </div>
          </div>
          <p className="text-[10px] text-slate-400 text-center">
            * El Profesor Jefe del curso puede otorgarte acceso marcando el nombre del alumno asociado en la sección de "Autorización de Acceso al Módulo" de su perfil.
          </p>
        </div>
      ) : (
        <>
          {/* CENTRAL BAR TABS */}
          <div className="border-b border-slate-200 flex flex-wrap gap-1">
            <button
              onClick={() => setActiveSubTab('democracia')}
              className={`pb-2.5 px-4 text-sm font-black border-b-2 transition-all flex items-center gap-2 ${activeSubTab === 'democracia' ? 'border-emerald-600 text-emerald-700' : 'border-transparent text-slate-500 hover:text-slate-800'}`}
            >
              <Vote className="h-4 w-4" /> 1. Asambleas y Consultas
            </button>
            <button
              onClick={() => setActiveSubTab('cuotas')}
              className={`pb-2.5 px-4 text-sm font-black border-b-2 transition-all flex items-center gap-2 ${activeSubTab === 'cuotas' ? 'border-emerald-600 text-emerald-700' : 'border-transparent text-slate-500 hover:text-slate-800'}`}
            >
              <DollarSign className="h-4 w-4" /> 2. Aportes y Boletas
            </button>
            <button
              onClick={() => setActiveSubTab('rendicion')}
              className={`pb-2.5 px-4 text-sm font-black border-b-2 transition-all flex items-center gap-2 ${activeSubTab === 'rendicion' ? 'border-emerald-600 text-emerald-700' : 'border-transparent text-slate-500 hover:text-slate-800'}`}
            >
              <BarChart2 className="h-4 w-4" /> 3. Libro de Gastos
            </button>
            <button
              onClick={() => setActiveSubTab('proyectos')}
              className={`pb-2.5 px-4 text-sm font-black border-b-2 transition-all flex items-center gap-2 ${activeSubTab === 'proyectos' ? 'border-emerald-600 text-emerald-700' : 'border-transparent text-slate-500 hover:text-slate-800'}`}
            >
              <ListTodo className="h-4 w-4" /> 4. Comisiones y Eventos APF
            </button>
            <button
              onClick={() => setActiveSubTab('cierre')}
              className={`pb-2.5 px-4 text-sm font-black border-b-2 transition-all flex items-center gap-2 ${activeSubTab === 'cierre' ? 'border-emerald-600 text-emerald-700' : 'border-transparent text-slate-500 hover:text-slate-800'}`}
            >
              <Lock className="h-4 w-4" /> 5. Cierre Anual
            </button>
          </div>

          {/* CORE WRAPPERS */}
          <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-6">
        
        {/* SUBTAB 1: ASAMBLEAS, PLIBISCITOS & DIRECTIVA */}
        {activeSubTab === 'democracia' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              {/* Directiva y Habilitación */}
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 space-y-4 text-left">
                <h3 className="font-black text-slate-800 text-sm flex items-center gap-2 border-b border-slate-200 pb-2">
                  <Users className="h-4 w-4 text-emerald-600" /> Directorio de Apoderados
                </h3>
                <div className="space-y-3">
                  <div>
                    <label className="text-xs font-bold text-slate-500">Presidente(a) APF</label>
                    <input
                      type="text"
                      disabled={!hasEditRights}
                      value={currentAssoc.directiva.presidentName}
                      onChange={(e) => handleSaveDirectiva('presidentName', e.target.value)}
                      placeholder="Nombre del apoderado electo"
                      className="bg-white border border-slate-300 text-xs rounded-lg p-2.5 mt-1 w-full font-medium"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-500">Tesorero(a) APF</label>
                    <input
                      type="text"
                      disabled={!hasEditRights}
                      value={currentAssoc.directiva.treasurerName}
                      onChange={(e) => handleSaveDirectiva('treasurerName', e.target.value)}
                      placeholder="Nombre del tesorero"
                      className="bg-white border border-slate-300 text-xs rounded-lg p-2.5 mt-1 w-full font-medium"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-500">Secretario(a) APF</label>
                    <input
                      type="text"
                      disabled={!hasEditRights}
                      value={currentAssoc.directiva.secretaryName}
                      onChange={(e) => handleSaveDirectiva('secretaryName', e.target.value)}
                      placeholder="Nombre del secretario"
                      className="bg-white border border-slate-300 text-xs rounded-lg p-2.5 mt-1 w-full font-medium"
                    />
                  </div>
                </div>

                <div className="border-t border-slate-200 pt-4 space-y-2">
                  <span className="text-xs font-bold text-slate-600 block">Autorización de Acceso al Módulo (Apoderados)</span>
                  <p className="text-[10px] text-slate-450">Habilite a los apoderados de la directiva para que puedan visualizar y operar este módulo en su perfil de Apoderado.</p>
                  <div className="max-h-[140px] overflow-y-auto space-y-1.5 pr-1 mt-2">
                    {courseStudents.map(student => {
                      const isAuth = currentAssoc.authorizedGuardians.includes(student.id);
                      return (
                        <label key={student.id} className="flex items-center gap-2 bg-white border border-slate-200 rounded p-1.5 cursor-pointer hover:bg-slate-100 text-xs font-semibold">
                          <input
                            type="checkbox"
                            disabled={simulatedScope !== 'teacher'}
                            checked={isAuth}
                            onChange={() => handleToggleAuthorizeGuardian(student.id)}
                            className="rounded text-emerald-600 focus:ring-emerald-500"
                          />
                          <span>Fam. {student.name.split(' ')[0]} (Apoderado)</span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Plebiscitos y Consultas Estudiantiles */}
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 space-y-4 lg:col-span-2 text-left">
                <h3 className="font-black text-slate-800 text-sm flex items-center gap-2 border-b border-slate-200 pb-2">
                  <Vote className="h-4 w-4 text-emerald-600" /> Consultas y Plebiscitos de Apoderados
                </h3>

                {hasEditRights && (
                  <div className="bg-white border border-slate-200 rounded-xl p-3 grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div className="space-y-2">
                      <label className="text-[11px] font-bold text-slate-500">Pregunta de la Consulta</label>
                      <input
                        type="text"
                        placeholder="Ej: ¿Aprobamos el presupuesto de $250.000 para el paseo?"
                        value={newPoll.question}
                        onChange={(e) => setNewPoll({ ...newPoll, question: e.target.value })}
                        className="bg-slate-50 border border-slate-300 text-xs rounded p-2.5 w-full font-medium"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[11px] font-bold text-slate-500">Alternativas</label>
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
                        className="bg-emerald-650 hover:bg-emerald-700 text-white font-bold text-xs px-4 py-2 rounded-lg transition-colors flex items-center gap-1 ml-auto"
                      >
                        <Plus className="h-3.5 w-3.5" /> Lanzar Plebiscito APF
                      </button>
                    </div>
                  </div>
                )}

                <div className="space-y-4">
                  {(currentAssoc.votaciones || []).length === 0 ? (
                    <p className="text-xs text-slate-400 italic text-center py-6">No hay consultas de apoderados activas.</p>
                  ) : (
                    (currentAssoc.votaciones || []).map(poll => {
                      const totalVotes = poll.options.reduce((sum, o) => sum + o.votes, 0);
                      const userId = activeStudentId || 'simulated-parent-id';
                      const hasVoted = poll.votedBy.includes(userId);

                      return (
                        <div key={poll.id} className="bg-white border border-slate-200 rounded-xl p-4 space-y-3 shadow-xs">
                          <div className="flex justify-between items-start gap-2">
                            <div>
                              <span className={`text-[9px] font-black px-2 py-0.5 rounded-full ${poll.status === 'Activa' ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'}`}>
                                {poll.status === 'Activa' ? 'ACTIVA APF' : 'CERRADA'}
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
                                          className="bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-700 font-black text-[10px] px-2 py-0.5 rounded transition"
                                        >
                                          Votar
                                        </button>
                                      )}
                                    </div>
                                  </div>
                                  <div className="w-full bg-slate-100 rounded-full h-2">
                                    <div className="bg-emerald-650 h-2 rounded-full transition-all duration-500" style={{ width: `${pct}%` }}></div>
                                  </div>
                                </div>
                              );
                            })}
                          </div>

                          <div className="flex justify-between items-center text-[10px] text-slate-400 pt-1 border-t border-slate-100">
                            <span>Apoderados votantes: {totalVotes}</span>
                            {hasVoted && <span className="text-emerald-600 font-bold">✓ Voto de familia registrado</span>}
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>

              {/* Libro de Actas de Asambleas de Padres */}
              <div className="lg:col-span-3 bg-slate-50 border border-slate-200 rounded-xl p-5 space-y-4 text-left">
                <h3 className="font-black text-slate-800 text-sm flex items-center gap-2 border-b border-slate-200 pb-2">
                  <FileText className="h-4 w-4 text-emerald-600" /> Libro de Actas de Asamblea APF
                </h3>

                {hasEditRights && (
                  <div className="bg-white border border-slate-200 rounded-xl p-4 grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="space-y-3">
                      <div>
                        <label className="text-xs font-bold text-slate-500">Título / Reunión Extraordinaria</label>
                        <input
                          type="text"
                          placeholder="Ej: Acta N° 3 - Rendición Semestral"
                          value={newActa.title}
                          onChange={(e) => setNewActa({ ...newActa, title: e.target.value })}
                          className="bg-slate-50 border border-slate-300 text-xs rounded p-2.5 mt-1 w-full font-medium"
                        />
                      </div>
                      <div>
                        <label className="text-xs font-bold text-slate-500">Quorum / Asistencia (%)</label>
                        <input
                          type="number"
                          placeholder="Ej: 85"
                          value={newActa.quorumPercentage || ''}
                          onChange={(e) => setNewActa({ ...newActa, quorumPercentage: Number(e.target.value) })}
                          className="bg-slate-50 border border-slate-300 text-xs rounded p-2.5 mt-1 w-full font-medium"
                        />
                      </div>
                    </div>

                    <div className="space-y-3 md:col-span-2">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <div>
                          <label className="text-xs font-bold text-slate-500">Resumen de la Sesión</label>
                          <textarea
                            rows={3}
                            placeholder="Temas tratados, solicitudes de apoderados, ideas de proyectos..."
                            value={newActa.summary}
                            onChange={(e) => setNewActa({ ...newActa, summary: e.target.value })}
                            className="bg-slate-50 border border-slate-300 text-xs rounded p-2.5 mt-1 w-full font-medium resize-none"
                          />
                        </div>
                        <div>
                          <label className="text-xs font-bold text-slate-500">Acuerdos del Directorio (Uno por línea)</label>
                          <textarea
                            rows={3}
                            placeholder="Ej: Aprobar cuota extraordinaria de $5.000&#10;Fijar asado para el 12 de Diciembre"
                            value={newActa.agreementsText}
                            onChange={(e) => setNewActa({ ...newActa, agreementsText: e.target.value })}
                            className="bg-slate-50 border border-slate-300 text-xs rounded p-2.5 mt-1 w-full font-medium resize-none"
                          />
                        </div>
                      </div>
                      <div className="text-right">
                        <button
                          onClick={handleAddActa}
                          className="bg-emerald-650 hover:bg-emerald-700 text-white font-bold text-xs px-4 py-2 rounded-lg transition-colors inline-flex items-center gap-1"
                        >
                          <Plus className="h-3.5 w-3.5" /> Registrar Acta de Asamblea
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {(currentAssoc.actas || []).map(acta => (
                    <div key={acta.id} className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs space-y-3 relative">
                      {hasEditRights && (
                        <button
                          onClick={() => handleRemoveActa(acta.id)}
                          className="absolute right-4 top-4 text-slate-400 hover:text-red-650"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                      <div>
                        <span className="text-[10px] text-slate-400 font-bold block">{acta.date} · {acta.quorumPercentage}% quorum apoderados</span>
                        <h4 className="font-black text-slate-800 text-sm mt-0.5">{acta.title}</h4>
                      </div>
                      <p className="text-xs text-slate-500 leading-relaxed italic">"{acta.summary}"</p>
                      {acta.agreements && acta.agreements.length > 0 && (
                        <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                          <span className="text-[10px] font-bold text-emerald-700 block uppercase">Resoluciones Aprobadas:</span>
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

        {/* SUBTAB 2: APORTES, BOLETAS & PAGOS APF */}
        {activeSubTab === 'cuotas' && (
          <div className="space-y-6 text-left">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              {/* Configuración de cuotas */}
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 space-y-4">
                <h3 className="font-black text-slate-800 text-sm flex items-center gap-2">
                  <Plus className="h-4 w-4 text-emerald-600" /> Configurar Nuevo Aporte
                </h3>
                <div className="space-y-3">
                  <div>
                    <label className="text-xs font-bold text-slate-500">Motivo / Cuota APF</label>
                    <input
                      type="text"
                      placeholder="Ej: Cuota de Paseo Familiar Anual"
                      disabled={!hasEditRights}
                      value={newCuota.name}
                      onChange={(e) => setNewCuota({ ...newCuota, name: e.target.value })}
                      className="bg-white border border-slate-300 text-xs rounded-lg p-2.5 mt-1 w-full font-medium"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-500">Monto Unitario ($)</label>
                    <input
                      type="number"
                      placeholder="Ej: 15000"
                      disabled={!hasEditRights}
                      value={newCuota.amount || ''}
                      onChange={(e) => setNewCuota({ ...newCuota, amount: Number(e.target.value) })}
                      className="bg-white border border-slate-300 text-xs rounded-lg p-2.5 mt-1 w-full font-medium"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-500">Plazo Máximo</label>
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
                    className="bg-emerald-650 hover:bg-emerald-700 disabled:opacity-40 text-white font-bold text-xs p-2.5 rounded-lg w-full mt-1 transition"
                  >
                    Crear Cobro Colectivo APF
                  </button>
                </div>

                <div className="border-t border-slate-200 pt-4 space-y-2.5">
                  <span className="text-xs font-bold text-slate-600 block uppercase">Cobros Colectivos APF</span>
                  {currentAssoc.cuotas.length === 0 ? (
                    <p className="text-xs text-slate-400 italic">No hay aportes configurados.</p>
                  ) : (
                    currentAssoc.cuotas.map(c => (
                      <div key={c.id} className="bg-white border border-slate-200 rounded-lg p-2.5 flex justify-between items-center text-xs">
                        <div>
                          <p className="font-bold text-slate-800">{c.name}</p>
                          <span className="text-[10px] text-slate-400">Plazo: {c.dueDate}</span>
                        </div>
                        <div className="flex items-center gap-1.5 font-bold">
                          <span className="text-emerald-700">${c.amount}</span>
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

              {/* Registro de Pagos e Historial APF */}
              <div className="lg:col-span-2 space-y-6">
                
                {/* Registro */}
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 space-y-3">
                  <h3 className="font-black text-slate-800 text-sm flex items-center gap-2">
                    <UserCheck className="h-4 w-4 text-emerald-600" /> Registrar Aporte de Familia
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
                      <label className="text-[10px] font-bold text-slate-500 uppercase">Nombre Apoderado</label>
                      <input
                        type="text"
                        placeholder="Ej: Juan Pérez"
                        disabled={!hasEditRights}
                        value={newPago.guardianName}
                        onChange={(e) => setNewPago({ ...newPago, guardianName: e.target.value })}
                        className="bg-white border border-slate-300 text-xs rounded-lg p-2 mt-1 w-full"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-bold text-slate-500 uppercase">Aporte / Cuota</label>
                      <select
                        disabled={!hasEditRights}
                        value={newPago.cuotaId}
                        onChange={(e) => {
                          const c = currentAssoc.cuotas.find(item => item.id === e.target.value);
                          setNewPago({ ...newPago, cuotaId: e.target.value, amountPaid: c ? c.amount : 0 });
                        }}
                        className="bg-white border border-slate-300 text-xs rounded-lg p-2 mt-1 w-full text-slate-700"
                      >
                        <option value="">Selección...</option>
                        {currentAssoc.cuotas.map(c => <option key={c.id} value={c.id}>{c.name} (${c.amount})</option>)}
                      </select>
                    </div>
                    <div className="flex items-end">
                      <button
                        onClick={handleAddPago}
                        disabled={!hasEditRights}
                        className="bg-emerald-650 hover:bg-emerald-700 text-white font-bold text-xs p-2 rounded-lg w-full h-[36px] transition flex items-center justify-center gap-1"
                      >
                        <Check className="h-4 w-4" /> Registrar Aporte
                      </button>
                    </div>
                  </div>
                </div>

                {/* Planilla de Recaudación y Comprobantes */}
                <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
                  <h4 className="font-extrabold text-xs text-slate-400 uppercase tracking-widest text-left">Planilla de Conciliación de Cuentas APF</h4>
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs text-left">
                      <thead>
                        <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase text-[9px] font-black">
                          <th className="p-3">Familia / Estudiante</th>
                          <th className="p-3">Apoderado</th>
                          <th className="p-3">Concepto</th>
                          <th className="p-3 text-right">Monto</th>
                          <th className="p-3 text-center">Boleta APF</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                        {currentAssoc.pagos.length === 0 ? (
                          <tr>
                            <td colSpan={5} className="p-4 text-center text-slate-400 italic">No hay aportes registrados aún.</td>
                          </tr>
                        ) : (
                          currentAssoc.pagos.map(p => {
                            const stud = courseStudents.find(s => s.id === p.studentId);
                            const cuot = currentAssoc.cuotas.find(c => c.id === p.cuotaId);
                            return (
                              <tr key={p.id} className="hover:bg-slate-50/60">
                                <td className="p-3 font-bold text-slate-800">Fam. {stud ? stud.name.split(' ')[0] : 'Desconocido'}</td>
                                <td className="p-3 font-semibold text-slate-600">{p.guardianName}</td>
                                <td className="p-3 text-slate-500">{cuot ? cuot.name : 'Aporte Eliminado'}</td>
                                <td className="p-3 text-right font-bold text-emerald-600">${p.amountPaid}</td>
                                <td className="p-3 text-center">
                                  <div className="flex items-center justify-center gap-1.5">
                                    <button
                                      onClick={() => setSelectedReceiptPago(p)}
                                      className="text-xs bg-emerald-50 text-emerald-800 border border-emerald-200 px-2.5 py-1 rounded hover:bg-emerald-100 transition flex items-center gap-1 font-bold"
                                    >
                                      <Printer className="h-3 w-3" /> Ver Boleta APF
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

        {/* SUBTAB 3: RENDICIÓN & TRANSPARENCIA APF */}
        {activeSubTab === 'rendicion' && (
          <div className="space-y-6 text-left">
            
            {/* Resumen contable */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="border border-slate-200 bg-white p-4 rounded-xl shadow-xs flex items-center justify-between">
                <div>
                  <span className="text-slate-400 text-[10px] uppercase font-bold tracking-wider">Aportes Recaudados APF</span>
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
                  <span className="text-slate-400 text-[10px] uppercase font-bold tracking-wider">Compras y Egresos Visados</span>
                  <h4 className="text-2xl font-black text-red-650 mt-1">
                    {new Intl.NumberFormat('es-CL', { style: 'currency', currency: 'CLP' }).format(totalExpenses)}
                  </h4>
                </div>
                <div className="bg-red-50 text-red-600 p-2.5 rounded-lg border border-red-100">
                  <TrendingDown className="h-5 w-5" />
                </div>
              </div>
              <div className="border-2 border-emerald-500 bg-slate-900 text-white p-4 rounded-xl shadow-md flex items-center justify-between">
                <div>
                  <span className="text-emerald-300 text-[10px] uppercase font-bold tracking-wider block">Caja Disponible APF</span>
                  <h4 className="text-2xl font-black mt-1 text-emerald-400">
                    {new Intl.NumberFormat('es-CL', { style: 'currency', currency: 'CLP' }).format(remainingCash)}
                  </h4>
                </div>
                <div className="bg-emerald-600 p-2.5 rounded-lg">
                  <DollarSign className="h-5 w-5" />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              {/* Registrar egresos/gastos */}
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 space-y-4">
                <h3 className="font-black text-slate-800 text-sm flex items-center gap-2 border-b border-slate-200 pb-2">
                  <Plus className="h-4 w-4 text-emerald-600" /> Registrar Gasto / Compra APF
                </h3>
                <div className="space-y-3">
                  <div>
                    <label className="text-xs font-bold text-slate-500">Gasto / Concepto</label>
                    <input
                      type="text"
                      placeholder="Ej: Compra de Parlante Activo Sala"
                      disabled={!hasEditRights}
                      value={newLedger.name}
                      onChange={(e) => setNewLedger({ ...newLedger, name: e.target.value })}
                      className="bg-white border border-slate-300 text-xs rounded-lg p-2.5 mt-1 w-full font-medium"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="text-xs font-bold text-slate-500">Monto ($)</label>
                      <input
                        type="number"
                        placeholder="Ej: 35000"
                        disabled={!hasEditRights}
                        value={newLedger.amount || ''}
                        onChange={(e) => setNewLedger({ ...newLedger, amount: Number(e.target.value) })}
                        className="bg-white border border-slate-300 text-xs rounded-lg p-2 mt-1 w-full"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-bold text-slate-500">Clasificación APF</label>
                      <select
                        disabled={!hasEditRights}
                        value={newLedger.category}
                        onChange={(e) => setNewLedger({ ...newLedger, category: e.target.value as any })}
                        className="bg-white border border-slate-300 text-xs rounded-lg p-2 mt-1 w-full text-slate-700 font-semibold"
                      >
                        <option value="Materiales">Materiales de Aula</option>
                        <option value="Mejoras Establecimiento">Mejoras Establecimiento</option>
                        <option value="Convivencias y Eventos">Convivencias y Eventos</option>
                        <option value="Regalos y Premios">Regalos y Premios</option>
                        <option value="Ayuda Social">Ayuda Social / Emergencias</option>
                        <option value="Otro">Otro</option>
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-500">Número de Factura / Boleta Respaldo</label>
                    <input
                      type="text"
                      placeholder="Boleta N° 9812 Easy S.A."
                      disabled={!hasEditRights}
                      value={newLedger.receiptNumber || ''}
                      onChange={(e) => setNewLedger({ ...newLedger, receiptNumber: e.target.value })}
                      className="bg-white border border-slate-300 text-xs rounded-lg p-2.5 mt-1 w-full font-medium"
                    />
                  </div>
                  <button
                    onClick={handleAddLedger}
                    disabled={!hasEditRights}
                    className="bg-red-650 hover:bg-red-700 text-white font-bold text-xs p-2.5 rounded-lg w-full transition"
                  >
                    Guardar Gasto APF
                  </button>
                </div>
              </div>

              {/* Categorías de Gasto APF Dashboard */}
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 space-y-4">
                <h3 className="font-black text-slate-800 text-sm border-b border-slate-200 pb-2">
                  Distribución Financiera APF
                </h3>
                
                <div className="space-y-3">
                  {Object.keys(categorySummary).length === 0 ? (
                    <p className="text-xs text-slate-400 italic text-center py-8">No hay egresos visados registrados.</p>
                  ) : (
                    Object.entries(categorySummary).map(([cat, amt]) => {
                      const pct = totalExpenses > 0 ? Math.round((amt / totalExpenses) * 100) : 0;
                      return (
                        <div key={cat} className="space-y-1">
                          <div className="flex justify-between text-xs font-bold text-slate-700">
                            <span>{cat}</span>
                            <span>${amt} ({pct}%)</span>
                          </div>
                          <div className="w-full bg-slate-200 h-2.5 rounded-full">
                            <div className="bg-emerald-600 h-2.5 rounded-full" style={{ width: `${pct}%` }}></div>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>

              {/* Libro Auxiliar Diario */}
              <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
                <h3 className="font-black text-slate-800 text-sm border-b border-slate-100 pb-2 uppercase text-[11px] tracking-wider text-slate-400">
                  Libro de Compras y Movimientos APF
                </h3>

                <div className="space-y-2.5 max-h-[290px] overflow-y-auto pr-1">
                  {currentAssoc.ledger.length === 0 && (
                    <p className="text-xs text-slate-400 italic text-center py-6">Sin movimientos de caja chica.</p>
                  )}

                  {currentAssoc.ledger.map(g => (
                    <div key={g.id} className={`border rounded-xl p-2.5 flex justify-between items-start text-xs ${g.approvedByTeacher ? 'bg-red-50/50 border-red-100' : 'bg-amber-50 border-amber-200'}`}>
                      <div>
                        <div className="flex items-center gap-1">
                          <span className={`text-[8px] font-bold px-1.5 py-0.5 rounded uppercase ${g.approvedByTeacher ? 'bg-red-200 text-red-800' : 'bg-amber-200 text-amber-800'}`}>
                            {g.approvedByTeacher ? 'Compra Rendida' : 'Pendiente Visación'}
                          </span>
                          {!g.approvedByTeacher && simulatedScope === 'teacher' && (
                            <button
                              onClick={() => toggleApproveLedger(g.id)}
                              className="bg-indigo-600 text-white text-[9px] font-bold px-1.5 py-0.5 rounded hover:bg-indigo-700"
                            >
                              Visar Gasto
                            </button>
                          )}
                        </div>
                        <p className="font-bold text-slate-800 mt-1">{g.name}</p>
                        <span className="text-[9px] text-slate-400 block mt-0.5">{g.date} · {g.category} · Factura: {g.receiptNumber || 'N/A'}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className="font-black text-red-650">-${g.amount}</span>
                        {hasEditRights && (
                          <button onClick={() => handleRemoveLedger(g.id)} className="text-slate-400 hover:text-red-650">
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

        {/* SUBTAB 4: PROYECTOS Y EVENTOS KANBAN */}
        {activeSubTab === 'proyectos' && (
          <div className="space-y-6 text-left">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              {/* Form de proyectos */}
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 space-y-4">
                <h3 className="font-black text-slate-800 text-sm flex items-center gap-2">
                  <HeartHandshake className="h-4 w-4 text-emerald-600" /> Lanzar Evento Extraordinario APF
                </h3>
                <div className="space-y-3">
                  <div>
                    <label className="text-xs font-bold text-slate-500">Nombre del Evento</label>
                    <input
                      type="text"
                      placeholder="Ej: Bingo Familiar Escolar Anual"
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
                        className="bg-white border border-slate-300 text-xs rounded-lg p-2 mt-1 w-full text-slate-750 font-semibold"
                      >
                        <option value="Bingo Familiar">Bingo Familiar</option>
                        <option value="Feria de Pulgas">Feria de Pulgas</option>
                        <option value="Completada APF">Completada APF</option>
                        <option value="Gala Fin de Año">Gala Fin de Año</option>
                        <option value="Paseo Recreativo">Paseo Recreativo</option>
                        <option value="Otro">Otro</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-xs font-bold text-slate-500">Fecha del Evento</label>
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
                      <label className="text-xs font-bold text-slate-500">Inversión APF ($)</label>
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
                      <label className="text-xs font-bold text-slate-500">Meta Recaudación ($)</label>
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
                    <label className="text-xs font-bold text-slate-500">Descripción del Evento</label>
                    <textarea
                      rows={2}
                      placeholder="Ej: Distribución de empanadas, arriendo de mesas y compra de premios..."
                      disabled={!hasEditRights}
                      value={newProject.description}
                      onChange={(e) => setNewProject({ ...newProject, description: e.target.value })}
                      className="bg-white border border-slate-300 text-xs rounded-lg p-2 mt-1 w-full font-medium resize-none text-slate-700"
                    />
                  </div>
                  <button
                    onClick={handleAddProject}
                    disabled={!hasEditRights}
                    className="bg-emerald-650 hover:bg-emerald-700 text-white font-bold text-xs p-2.5 rounded-lg w-full transition"
                  >
                    Lanzar Iniciativa APF
                  </button>
                </div>
              </div>

              {/* Lista de proyectos */}
              <div className="lg:col-span-2 space-y-4">
                <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
                  <div className="flex justify-between items-center border-b border-slate-100 pb-3 flex-wrap gap-2">
                    <h4 className="font-extrabold text-xs text-slate-400 uppercase tracking-widest">Cartera de Eventos del Centro de Padres</h4>
                    
                    {currentAssoc.projects.length > 0 && (
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold text-slate-500">Comisiones de Padres:</span>
                        <select
                          value={selectedProjectForTasks}
                          onChange={(e) => setSelectedProjectForTasks(e.target.value)}
                          className="bg-slate-100 border border-slate-300 rounded text-xs p-1 font-semibold text-slate-700"
                        >
                          <option value="">Seleccione Evento...</option>
                          {currentAssoc.projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                        </select>
                      </div>
                    )}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {currentAssoc.projects.map(p => {
                      const pct = Math.min(100, Math.round((p.raisedAmount / p.goalAmount) * 100));
                      return (
                        <div key={p.id} className={`border rounded-xl p-4 space-y-3 shadow-xs bg-slate-50/50 hover:bg-white transition ${selectedProjectForTasks === p.id ? 'border-emerald-500 ring-2 ring-emerald-50' : 'border-slate-200'}`}>
                          <div className="flex justify-between items-start gap-2">
                            <div>
                              <span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 text-[9px] font-black rounded-full uppercase">{p.type}</span>
                              <h4 className="font-black text-slate-800 text-sm mt-1 leading-tight">{p.name}</h4>
                            </div>
                            <div className="flex items-center gap-1.5">
                              <select
                                disabled={!hasEditRights}
                                value={p.status}
                                onChange={(e) => handleUpdateProjectStatus(p.id, e.target.value as any)}
                                className="text-[10px] bg-white border border-slate-300 rounded p-1 font-bold text-slate-700 focus:ring-1 focus:ring-emerald-500"
                              >
                                <option value="Planificado">Planificado</option>
                                <option value="En Actividad">En Actividad</option>
                                <option value="Finalizado">Finalizado</option>
                                <option value="Cancelado">Cancelado</option>
                              </select>
                              {hasEditRights && (
                                <button onClick={() => handleRemoveProject(p.id)} className="text-slate-400 hover:text-red-650 p-1">
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              )}
                            </div>
                          </div>

                          <p className="text-[11px] text-slate-500 font-medium leading-relaxed">{p.description}</p>
                          
                          <div className="space-y-1 pt-1.5">
                            <div className="flex justify-between text-[10px] text-slate-400 font-bold uppercase">
                              <span>Recaudado: ${p.raisedAmount}</span>
                              <span>Meta: ${p.goalAmount}</span>
                            </div>
                            <div className="w-full bg-slate-200 rounded-full h-1.5">
                              <div className="bg-emerald-650 h-1.5 rounded-full" style={{ width: `${pct}%` }}></div>
                            </div>
                            <span className="text-[10px] font-bold text-emerald-700 block text-right">{pct}% recaudado</span>
                          </div>

                          {hasEditRights && (
                            <div className="pt-2.5 border-t border-slate-200/60 flex items-center gap-2">
                              <span className="text-[9px] font-black text-slate-400 uppercase shrink-0">Caja Registrada ($):</span>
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
                    const project = currentAssoc.projects.find(p => p.id === selectedProjectForTasks);
                    if (!project) return null;
                    const tasksList = project.tasks || [];

                    return (
                      <div className="bg-slate-50 border border-emerald-200 rounded-xl p-4 mt-6 space-y-4 text-left">
                        <div className="flex justify-between items-center border-b border-emerald-100 pb-2 flex-wrap gap-2">
                          <div>
                            <span className="text-[9px] bg-emerald-100 text-emerald-700 font-black px-1.5 py-0.5 rounded-full uppercase">Comisiones APF</span>
                            <h4 className="font-extrabold text-sm text-slate-800 mt-1">Organización de Apoderados para: {project.name}</h4>
                          </div>
                          <span className="text-[10px] text-emerald-600 font-bold flex items-center gap-1">
                            <ListTodo className="h-3.5 w-3.5" /> {tasksList.filter(t => t.status === 'Terminado').length}/{tasksList.length} comisiones listas
                          </span>
                        </div>

                        {/* Agregar Tarea */}
                        {hasEditRights && (
                          <div className="bg-white border border-slate-200 rounded-xl p-3 grid grid-cols-1 md:grid-cols-3 gap-3">
                            <div className="md:col-span-2">
                              <label className="text-[10px] font-bold text-slate-500 uppercase">¿Qué comisión / compra se requiere?</label>
                              <input
                                type="text"
                                placeholder="Ej: Donación y empaque de canastas de premios"
                                value={newTaskText}
                                onChange={(e) => setNewTaskText(e.target.value)}
                                className="bg-slate-50 border border-slate-300 text-xs rounded p-2.5 mt-1 w-full font-medium"
                              />
                            </div>
                            <div>
                              <label className="text-[10px] font-bold text-slate-500 uppercase">Apoderado Responsable</label>
                              <div className="flex gap-2 mt-1">
                                <input
                                  type="text"
                                  placeholder="Nombre de apoderado"
                                  value={newTaskAssignee}
                                  onChange={(e) => setNewTaskAssignee(e.target.value)}
                                  className="bg-slate-50 border border-slate-300 text-xs rounded p-2 flex-1 font-medium text-slate-700"
                                />
                                <button
                                  onClick={() => handleAddTaskToProject(project.id)}
                                  className="bg-emerald-650 hover:bg-emerald-700 text-white font-black text-xs px-3 py-2 rounded transition"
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
                            <span className="text-[10px] font-black text-slate-400 block uppercase tracking-wider">Por hacer ({tasksList.filter(t => t.status === 'Pendiente').length})</span>
                            <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1">
                              {tasksList.filter(t => t.status === 'Pendiente').length === 0 ? (
                                <p className="text-[10px] text-slate-400 italic text-center py-4">Sin comisiones pendientes.</p>
                              ) : (
                                tasksList.filter(t => t.status === 'Pendiente').map(t => (
                                  <div key={t.id} className="bg-slate-50 border border-slate-200 rounded-lg p-2.5 space-y-2 text-xs">
                                    <p className="font-semibold text-slate-700 leading-snug">{t.name}</p>
                                    <div className="flex justify-between items-center pt-1 border-t border-slate-200 text-[10px]">
                                      <span className="font-bold text-slate-500">Resp: {t.assigneeName || 'Directiva'}</span>
                                      <div className="flex gap-1">
                                        {hasEditRights && (
                                          <>
                                            <button onClick={() => handleUpdateTaskStatus(project.id, t.id, 'En Proceso')} className="text-[9px] font-bold bg-emerald-50 border border-emerald-200 text-emerald-700 rounded px-1.5 py-0.5">Iniciar</button>
                                            <button onClick={() => handleRemoveTask(project.id, t.id)} className="text-red-500 hover:text-red-700 font-bold text-[9px]">Eliminar</button>
                                          </>
                                        )}
                                      </div>
                                    </div>
                                  </div>
                                ))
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
                                tasksList.filter(t => t.status === 'En Proceso').map(t => (
                                  <div key={t.id} className="bg-slate-50 border border-slate-200 rounded-lg p-2.5 space-y-2 text-xs">
                                    <p className="font-semibold text-slate-700 leading-snug">{t.name}</p>
                                    <div className="flex justify-between items-center pt-1 border-t border-slate-200 text-[10px]">
                                      <span className="font-bold text-slate-500">Resp: {t.assigneeName || 'Directiva'}</span>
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
                                ))
                              )}
                            </div>
                          </div>

                          {/* Terminados */}
                          <div className="bg-white border border-slate-200 rounded-xl p-3 space-y-2">
                            <span className="text-[10px] font-black text-slate-400 block uppercase tracking-wider text-emerald-600">Completado ({tasksList.filter(t => t.status === 'Terminado').length})</span>
                            <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1">
                              {tasksList.filter(t => t.status === 'Terminado').length === 0 ? (
                                <p className="text-[10px] text-slate-400 italic text-center py-4">Ninguna completada aún.</p>
                              ) : (
                                tasksList.filter(t => t.status === 'Terminado').map(t => (
                                  <div key={t.id} className="bg-emerald-50/40 border border-emerald-100 rounded-lg p-2.5 space-y-2 text-xs">
                                    <p className="font-semibold text-slate-600 line-through leading-snug">{t.name}</p>
                                    <div className="flex justify-between items-center pt-1 border-t border-emerald-100 text-[10px]">
                                      <span className="font-bold text-slate-500">Resp: {t.assigneeName || 'Directiva'}</span>
                                      {hasEditRights && (
                                        <button onClick={() => handleUpdateTaskStatus(project.id, t.id, 'En Proceso')} className="text-slate-400 hover:text-slate-600 font-bold text-[9px]">Reabrir</button>
                                      )}
                                    </div>
                                  </div>
                                ))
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

        {/* SUBTAB 5: CIERRE ANUAL DE ASOCIACIÓN */}
        {activeSubTab === 'cierre' && (
          <div className="space-y-6">
            {!currentAssoc.closed ? (
              <div className="max-w-2xl mx-auto border-2 border-dashed border-red-200 rounded-xl p-6 text-center space-y-6 bg-red-50/20">
                <div className="inline-flex p-3.5 bg-red-50 border border-red-200 text-red-600 rounded-full">
                  <Lock className="h-8 w-8" />
                </div>
                
                <div className="space-y-2">
                  <h2 className="text-xl font-black text-slate-800">Cierre de Cuenta APF y Balance Anual</h2>
                  <p className="text-xs text-slate-500 max-w-md mx-auto leading-relaxed">
                    Esta acción congelará definitivamente la directiva de padres, los aportes extraordinarios y la rendición contable de este año. El Profesor Jefe debe visar la cuenta pública de apoderados.
                  </p>
                </div>

                <div className="bg-white border border-slate-200 rounded-xl max-w-sm mx-auto p-4 shadow-sm text-left grid grid-cols-2 gap-y-3 gap-x-2 text-xs">
                  <span className="text-slate-400 font-bold block uppercase tracking-wide text-[9px] col-span-2">Rendición Financiera Final APF</span>
                  <span className="font-medium text-slate-800">Caja Bruta Recaudada:</span>
                  <span className="font-extrabold text-slate-900 text-right">${totalIncomes}</span>
                  <span className="font-medium text-slate-800">Gastos Aprobados:</span>
                  <span className="font-extrabold text-red-600 text-right">${totalExpenses}</span>
                  <div className="h-[1px] bg-slate-100 col-span-2 my-1"></div>
                  <span className="font-bold text-emerald-700">Remanente Líquido APF:</span>
                  <span className="font-black text-emerald-955 text-right text-sm">${remainingCash}</span>
                </div>

                {simulatedScope === 'teacher' ? (
                  <div className="max-w-md mx-auto bg-white p-4 rounded-xl border border-slate-200 space-y-4 text-left">
                    <div>
                      <label className="text-xs font-black text-slate-705 block">1. Destino Contable del Remanente APF</label>
                      <select
                        value={closeDistribution}
                        onChange={(e) => setCloseDistribution(e.target.value as any)}
                        className="bg-slate-50 border border-slate-300 text-xs rounded-lg p-2.5 mt-1 w-full font-semibold"
                      >
                        <option value="traspaso-apf">A: Traspasar saldo como base de caja de apoderados año siguiente</option>
                        <option value="proporcional">B: Devolución equitativa proporcional por familia (${remainingCash > 0 && courseStudents.length > 0 ? Math.floor(remainingCash / courseStudents.length) : 0} p/p)</option>
                        <option value="donacion-colegio">C: Donación aprobada a compras de infraestructura del establecimiento</option>
                      </select>
                    </div>

                    <div>
                      <label className="text-xs font-black text-slate-705 block">2. Acta de Aprobación de Cuenta Pública APF</label>
                      <textarea
                        rows={2}
                        placeholder="Ej: Acta firmada N° 6 de apoderados. Se finiquitan los gastos y se aprueba la liquidación..."
                        value={closeDocs}
                        onChange={(e) => setCloseDocs(e.target.value)}
                        className="bg-slate-50 border border-slate-300 text-xs rounded-lg p-2.5 mt-1 w-full font-medium resize-none"
                      />
                    </div>

                    <button
                      onClick={handleExecuteClosure}
                      className="bg-red-600 hover:bg-red-700 text-white font-black text-xs p-3 rounded-lg w-full transition flex items-center justify-center gap-1.5 shadow-sm"
                    >
                      <Check className="h-4 w-4" /> Certificar y Archivar Caja APF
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
                      <h4 className="font-extrabold text-sm text-left">Finiquito de Cuenta Pública APF Formalizado</h4>
                      <p className="text-xs text-slate-500 mt-0.5 font-medium text-left">El libro contable del Centro de Padres de este año ha sido archivado.</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => window.print()}
                      className="bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 font-extrabold text-xs px-3.5 py-2 rounded-lg flex items-center gap-1.5 transition shadow-xs"
                    >
                      <Printer className="h-3.5 w-3.5" /> Imprimir Acta Pública APF
                    </button>
                    {simulatedScope === 'teacher' && (
                      <button
                        onClick={handleReopenCouncil}
                        className="bg-red-100 hover:bg-red-200 text-red-700 font-bold text-xs px-3.5 py-2 rounded-lg transition-colors"
                      >
                        Reabrir Cuenta
                      </button>
                    )}
                  </div>
                </div>

                <div className="border border-slate-300 bg-amber-50/15 p-8 rounded-2xl relative shadow-md space-y-6 text-left">
                  <div className="text-center space-y-2 border-b-2 border-double border-slate-300 pb-5">
                    <span className="text-[10px] font-black tracking-widest text-slate-450 block uppercase">ASOCIACIÓN DE PADRES Y APODERADOS CHILE</span>
                    <h2 className="text-2xl font-serif font-bold text-slate-800 italic uppercase">Libro de Cuenta Pública Contable APF</h2>
                    <h3 className="text-sm font-sans font-bold text-slate-600 uppercase">Término de Actividad y Liquidación del Directorio</h3>
                  </div>

                  <p className="text-xs text-slate-600 leading-relaxed font-serif text-justify">
                    Se certifica solemnemente que el Centro de Padres del curso <strong>"{selectedCourse?.name}"</strong> tutorado por el docente <strong>"{currentTeacher ? currentTeacher.name : 'No Especificado'}"</strong> ha culminado las actividades contables correspondientes al período ordinario. Por consiguiente se oficializa el examen contable y la liquidación de saldos del Centro de Padres.
                  </p>

                  <div className="grid grid-cols-2 gap-4 text-xs">
                    <div className="space-y-1.5 p-3 rounded-lg bg-white border border-slate-200">
                      <span className="text-[9px] font-black text-slate-400 uppercase block">Balance de Ingresos APF</span>
                      <p className="font-medium text-slate-600 flex justify-between">Aportes Ordinarios Familias: <span>${totalCuotasRecaudadas}</span></p>
                      <p className="font-medium text-slate-600 flex justify-between">Eventos de Recaudación APF: <span>${totalProyectoIngresos}</span></p>
                      <p className="font-medium text-slate-600 flex justify-between">Otros Orígenes: <span>${totalLedgerIngresos}</span></p>
                      <div className="h-[1px] bg-slate-100 my-1"></div>
                      <p className="font-black text-slate-800 flex justify-between">Total Ingresos APF: <span>${totalIncomes}</span></p>
                    </div>

                    <div className="space-y-1.5 p-3 rounded-lg bg-white border border-slate-200">
                      <span className="text-[9px] font-black text-slate-400 uppercase block">Balance de Egresos / Compras</span>
                      <p className="font-medium text-slate-600 flex justify-between">Materiales y Mejoras Visadas: <span>${totalExpenses}</span></p>
                      <div className="h-[1px] bg-slate-100 my-1"></div>
                      <p className="font-black text-red-700 flex justify-between">Total Egresado APF: <span>${totalExpenses}</span></p>
                    </div>
                  </div>

                  <div className="bg-slate-50 border border-slate-200 p-4 rounded-xl text-xs space-y-2">
                    <div className="flex justify-between font-black text-slate-800 text-sm">
                      <span>Saldo Remanente Final Liquidado APF:</span>
                      <span className="text-emerald-700">${remainingCash}</span>
                    </div>
                    <div className="h-[1px] bg-slate-200 my-1.5"></div>
                    <div>
                      <p className="font-bold text-[10px] uppercase text-slate-500">Dictamen de Destino Contable Autorizado</p>
                      <p className="mt-1 font-serif text-slate-600 italic">"{currentAssoc.closingDetails}"</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-8 pt-10 text-center text-xs">
                    <div className="space-y-1">
                      <div className="border-b border-slate-400 mx-auto max-w-[200px] h-8 flex items-end justify-center">
                        <span className="font-serif italic text-emerald-800 font-bold">{currentAssoc.directiva.presidentName || 'Firma'}</span>
                      </div>
                      <span className="font-bold text-slate-500 text-[10px] uppercase">Presidente de Padres APF</span>
                    </div>
                    <div className="space-y-1">
                      <div className="border-b border-slate-400 mx-auto max-w-[200px] h-8 flex items-end justify-center">
                        <span className="font-serif italic text-indigo-750 font-bold">{currentTeacher?.name || 'Firma'}</span>
                      </div>
                      <span className="font-bold text-slate-500 text-[10px] uppercase">Profesor Jefe (Visado)</span>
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

      {/* COMPROBANTE DE APORTE APF MODAL */}
      {selectedReceiptPago && (() => {
        const stud = courseStudents.find(s => s.id === selectedReceiptPago.studentId);
        const cuot = currentAssoc.cuotas.find(c => c.id === selectedReceiptPago.cuotaId);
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
              <div id="printable-invoice-apf" className="border border-slate-300 p-5 rounded-xl bg-amber-50/5 relative text-left space-y-4">
                <div className="absolute right-4 top-4 text-center border-2 border-emerald-450 text-emerald-700 font-black px-2 py-1 text-[10px] rounded uppercase select-none pointer-events-none transform rotate-12 opacity-80">
                  APROBADO
                </div>
                
                <div className="border-b border-slate-200 pb-3">
                  <span className="text-[8px] font-black text-slate-400 block uppercase tracking-widest">Establecimiento Educacional</span>
                  <h4 className="font-extrabold text-xs text-slate-800">ASOCIACIÓN DE APODERADOS APF</h4>
                  <p className="text-[9px] text-slate-400 mt-0.5">Comprobante de Ingreso de Caja APF · Folio N° {selectedReceiptPago.id}</p>
                </div>

                <div className="space-y-2 text-xs">
                  <div className="grid grid-cols-2">
                    <span className="text-slate-400 font-semibold">Fecha de Recibo:</span>
                    <span className="font-bold text-slate-700 text-right">{selectedReceiptPago.paidAt}</span>
                  </div>
                  <div className="grid grid-cols-2">
                    <span className="text-slate-400 font-semibold">Apoderado Aportante:</span>
                    <span className="font-bold text-slate-700 text-right">{selectedReceiptPago.guardianName}</span>
                  </div>
                  <div className="grid grid-cols-2">
                    <span className="text-slate-400 font-semibold">Estudiante Causante:</span>
                    <span className="font-bold text-slate-700 text-right">{stud ? stud.name : 'N/A'}</span>
                  </div>
                  <div className="grid grid-cols-2">
                    <span className="text-slate-400 font-semibold">Curso de la Familia:</span>
                    <span className="font-bold text-slate-700 text-right">{selectedCourse?.name}</span>
                  </div>
                  <div className="grid grid-cols-2">
                    <span className="text-slate-400 font-semibold">Medio de Pago APF:</span>
                    <span className="font-bold text-emerald-700 text-right uppercase">{selectedReceiptPago.paymentMethod}</span>
                  </div>
                </div>

                <div className="border-t border-slate-200 pt-3 bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">Ítem Colectado</span>
                  <div className="flex justify-between text-xs font-bold text-slate-800 mt-1">
                    <span>{cuot ? cuot.name : 'Aporte Extraordinario de Apoderados'}</span>
                    <span className="text-emerald-700 font-black">${selectedReceiptPago.amountPaid} CLP</span>
                  </div>
                </div>

                <div className="pt-6 grid grid-cols-2 gap-4 text-center text-[9px] font-bold text-slate-400">
                  <div className="space-y-1">
                    <div className="border-b border-slate-300 mx-auto max-w-[120px] h-6 flex items-end justify-center font-serif text-[10px] text-slate-700 italic">
                      {currentAssoc.directiva.treasurerName || 'Tesorero APF'}
                    </div>
                    <span>Tesorero Centro Padres</span>
                  </div>
                  <div className="space-y-1">
                    <div className="border-b border-slate-300 mx-auto max-w-[120px] h-6 flex items-end justify-center font-serif text-[10px] text-slate-700 italic">
                      {currentAssoc.directiva.presidentName || 'Presidente APF'}
                    </div>
                    <span>Presidente Directorio APF</span>
                  </div>
                </div>
              </div>

              <div className="flex gap-2 justify-end pt-2">
                <button
                  onClick={() => window.print()}
                  className="bg-emerald-650 hover:bg-emerald-700 text-white text-xs font-bold px-4 py-2 rounded-lg transition flex items-center gap-1.5"
                >
                  <Printer className="h-4 w-4" /> Imprimir Comprobante APF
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
