import React, { useState, useEffect } from 'react';
import { getCollection, saveDocument } from '../lib/api';
import { 
  Shield, 
  Users, 
  Lock, 
  ChevronDown, 
  Check, 
  UserCheck, 
  AlertCircle, 
  Trash2, 
  Plus, 
  FileText, 
  Upload, 
  X, 
  Briefcase, 
  Calendar, 
  MapPin,
  Settings,
  Sliders,
  Award
} from 'lucide-react';
import { Worker, UserRole, Course } from '../types';

interface AccessControlProps {
  workers: Worker[];
  onAddWorker: (worker: Omit<Worker, 'id' | 'hireDate'>) => void;
  onDeleteWorker: (id: string) => void;
  onUpdateWorkerFull?: (id: string, updatedFields: Partial<Worker>) => void;
  activeRole: UserRole;
  onChangeActiveRole: (role: UserRole) => void;
  rolePermissions: { [key in UserRole]: string[] };
  onUpdatePermissions: (role: UserRole, allowedTabs: string[]) => void;
  activeSchoolRbd?: string;
  courses?: Course[];
  onUpdateCourses?: (courses: Course[]) => void;
}

export default function AccessControl({
  workers,
  onAddWorker,
  onDeleteWorker,
  onUpdateWorkerFull,
  activeRole,
  onChangeActiveRole,
  rolePermissions,
  onUpdatePermissions,
  activeSchoolRbd,
  courses = [],
  onUpdateCourses
}: AccessControlProps) {
  const schoolWorkers = (activeSchoolRbd ? workers.filter(w => w.schoolRbd === activeSchoolRbd) : workers)
    .filter(w => w.role !== 'SaaSAdmin');
  
  // Navigation tabs to separate HR directory from permissions configuration
  const [activeSubTab, setActiveSubTab] = useState<'directory' | 'permissions'>('directory');
  
  // Custom Dynamic Roles list
  const [customRoleNames, setCustomRoleNames] = useState<string[]>([]);
  
  useEffect(() => {
    getCollection<{ id: string, name: string }>('school_custom_roles_list').then(roles => {
      setCustomRoleNames(roles.map(r => r.name));
    });
  }, []);

  const [newCustomRoleInput, setNewCustomRoleInput] = useState('');

  // Sostenedor Custom Role Creation Handler
  const handleCreateCustomRole = (e: React.FormEvent) => {
    e.preventDefault();
    const formatted = newCustomRoleInput.trim();
    if (!formatted) return;
    if (['Sostenedor', 'Director', 'UTP', 'Finanzas', 'Profesor', 'EspecialistaPIE', 'Convivencia', 'Estudiante'].includes(formatted) || customRoleNames.includes(formatted)) {
      alert('⚠️ Este rol ya existe o es parte del núcleo del sistema.');
      return;
    }
    const updated = [...customRoleNames, formatted];
    setCustomRoleNames(updated);
    saveDocument('school_custom_roles_list', formatted, { id: formatted, name: formatted }).catch(console.error);
    
    // Initialize its permissions in state with standard values
    onUpdatePermissions(formatted as any, ['dashboard', 'notificaciones']);
    setNewCustomRoleInput('');
    alert(`🎉 Rol de "${formatted}" creado correctamente. Configura sus privilegios en la sección inferior.`);
  };

  // Create Worker Form States
  const [showAddWorkerForm, setShowAddWorkerForm] = useState(false);
  const [showAdvancedForm, setShowAdvancedForm] = useState(false);
  
  // CSV Mass Import States
  const [showCsvUpload, setShowCsvUpload] = useState(false);
  const [csvImportLogs, setCsvImportLogs] = useState<string[]>([]);
  
  const formatRut = (value: string) => {
    let clean = value.replace(/[^0-9kK]/g, '').toUpperCase();
    if (clean.length === 0) return '';
    if (clean.length < 2) return clean;
    
    const dv = clean.slice(-1);
    const body = clean.slice(0, -1);
    
    let formattedBody = '';
    let count = 0;
    for (let i = body.length - 1; i >= 0; i--) {
      formattedBody = body[i] + formattedBody;
      count++;
      if (count % 3 === 0 && i !== 0) {
        formattedBody = '.' + formattedBody;
      }
    }
    return `${formattedBody}-${dv}`;
  };

  const handleDownloadCsvTemplate = () => {
    const csvContent = "RUT,Nombre Completo,Correo Google,Cargo,Departamento,Remuneracion,Telefono,Horas Semanales,Tipo Contrato,Estamento\n" +
      "12.345.678-5,JUAN PEREZ GONZALEZ,juan.perez@gmail.com,Profesor,Pedagogía,1200000,+56 9 1234 5678,44,Indefinido,Docente\n" +
      "18.987.654-K,MARIA IGNACIA TOLEDO,maria.toledo@gmail.com,UTP,Pedagogía,1500000,+56 9 8765 4321,44,Indefinido,Docente\n" +
      "15.341.982-3,PEDRO HUMBERTO VALENZUELA,pedro.valenzuela@gmail.com,Personalizado,Administración,1000000,+56 9 6543 2109,30,Honorarios,Asistente";
    
    const blob = new Blob([new Uint8Array([0xEF, 0xBB, 0xBF]), csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", "plantilla_trabajadores.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleCsvUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const text = event.target?.result as string;
        if (!text) return;

        const lines = text.split(/\r?\n/);
        if (lines.length <= 1) {
          alert("⚠️ El archivo CSV está vacío o solo contiene la cabecera.");
          return;
        }

        const importedWorkers: any[] = [];
        const logs: string[] = [];

        for (let i = 1; i < lines.length; i++) {
          const line = lines[i].trim();
          if (!line) continue;

          const columns = line.includes(';') ? line.split(';') : line.split(',');
          if (columns.length < 3) {
            logs.push(`Fila ${i + 1}: Ignorada (campos insuficientes. Formato esperado: RUT, Nombre, Correo...)`);
            continue;
          }

          const rawRut = columns[0]?.trim() || '';
          const rawName = columns[1]?.trim() || '';
          const rawEmail = columns[2]?.trim() || '';
          
          if (!rawRut || !rawName || !rawEmail) {
            logs.push(`Fila ${i + 1}: Ignorada (Nombre, RUT y Correo son obligatorios)`);
            continue;
          }

          const rut = formatRut(rawRut).toUpperCase();
          const name = rawName.toUpperCase();
          const email = rawEmail.toLowerCase().trim();
          
          const role = (columns[3]?.trim() as UserRole) || 'Profesor';
          const dept = (columns[4]?.trim() as any) || 'Pedagogía';
          const salary = Number(columns[5]?.trim()) || 1200000;
          const phone = columns[6]?.trim() || '+56 9 1234 5678';
          const hours = Number(columns[7]?.trim()) || 44;
          const contractType = (columns[8]?.trim() as any) || 'Indefinido';
          const workerType = (columns[9]?.trim() as any) || 'Docente';

          const newWorker = {
            id: `WRK-CSV-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
            rut,
            name,
            email,
            phone,
            role,
            salary,
            department: dept,
            workerType,
            position: role.toUpperCase(),
            weeklyHours: hours,
            contractType,
            gender: 'M',
            birthDate: '1985-01-01',
            address: 'SANTIAGO',
            commune: 'SANTIAGO',
            status: 'Activo',
            password: 'secret-staff',
            customPermissions: [],
            isProfesorJefe: false,
            jefeCourses: [],
            isEncargadoConvivencia: false,
            isComiteSeguridad: false,
            isOrientador: false,
            contractFunctions: [{ functionName: role.toUpperCase(), hours: hours }],
            laborFiles: []
          };

          importedWorkers.push(newWorker);
          logs.push(`FILA ${i + 1}: IMPORTADO CON ÉXITO -> ${name} (${rut})`);
        }

        if (importedWorkers.length > 0) {
          importedWorkers.forEach(w => {
            onAddWorker(w);
          });
          alert(`🎉 Se importaron con éxito ${importedWorkers.length} trabajadores.`);
          setShowCsvUpload(false);
        } else {
          alert("❌ No se pudo importar ningún trabajador válido. Revise el formato del archivo.");
        }
        setCsvImportLogs(logs);

      } catch (err) {
        console.error(err);
        alert("❌ Error al procesar el archivo CSV. Asegúrese de que tenga formato UTF-8.");
      }
    };
    reader.readAsText(file, "UTF-8");
  };

  const handleNewWorkerFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const selectEl = document.getElementById('new-doc-type') as HTMLSelectElement | null;
    const docType = selectEl ? selectEl.value : 'otro';

    const reader = new FileReader();
    reader.onload = (event) => {
      const fileDataUrl = event.target?.result as string;
      const newFileObj = {
        id: `FL-NEW-${Math.floor(1000 + Math.random() * 9000).toString()}`,
        name: file.name,
        fileType: docType,
        uploadedAt: new Date().toISOString().split('T')[0],
        fileDataUrl: fileDataUrl
      };
      setNewWorkerFiles(prev => [...prev, newFileObj]);
      // Reset input value to allow uploading same file
      e.target.value = '';
    };
    reader.readAsDataURL(file);
  };

  const [newName, setNewName] = useState('');
  const [newRut, setNewRut] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [newPassword, setNewPassword] = useState('secret-staff');
  const [newRole, setNewRole] = useState<UserRole>('Profesor');
  const [newSalary, setNewSalary] = useState(1200000);
  const [newDept, setNewDept] = useState<'Dirección' | 'Pedagogía' | 'Administración' | 'Apoyo Psicosocial'>('Pedagogía');
  
  // Expanded HR Form States (Docente/Asistente values)
  const [newWorkerType, setNewWorkerType] = useState<'Docente' | 'Asistente'>('Docente');
  const [newPosition, setNewPosition] = useState('');
  const [newWeeklyHours, setNewWeeklyHours] = useState(44);
  const [newContractType, setNewContractType] = useState<'Indefinido' | 'Plazo Fijo' | 'Honorarios' | 'Reemplazo'>('Indefinido');
  const [newGender, setNewGender] = useState<'M' | 'F' | 'No Binario'>('M');
  const [newBirthDate, setNewBirthDate] = useState('');
  const [newAddress, setNewAddress] = useState('');
  const [newCommune, setNewCommune] = useState('');

  const [newIsJefe, setNewIsJefe] = useState(false);
  const [newJefeCourses, setNewJefeCourses] = useState<string[]>([]);
  const [newIsConvivencia, setNewIsConvivencia] = useState(false);
  const [newIsComiteSeguridad, setNewIsComiteSeguridad] = useState(false);
  const [newIsOrientador, setNewIsOrientador] = useState(false);
  const [newContractFunctions, setNewContractFunctions] = useState<{ functionName: string; hours: number }[]>([]);
  const [newWorkerFiles, setNewWorkerFiles] = useState<{ id: string; name: string; fileType: string; uploadedAt: string; fileDataUrl?: string }[]>([]);

  // Selected Worker Dossier Modal State
  const [selectedWorker, setSelectedWorker] = useState<Worker | null>(null);
  
  // Edit Worker States
  const [editWName, setEditWName] = useState('');
  const [editWRut, setEditWRut] = useState('');
  const [editWEmail, setEditWEmail] = useState('');
  const [editWPhone, setEditWPhone] = useState('');
  const [editWRole, setEditWRole] = useState<UserRole>('Profesor');
  const [editWSalary, setEditWSalary] = useState(1200000);
  const [editWDept, setEditWDept] = useState<'Dirección' | 'Pedagogía' | 'Administración' | 'Apoyo Psicosocial'>('Pedagogía');
  const [editWType, setEditWType] = useState<'Docente' | 'Asistente'>('Docente');
  const [editWPosition, setEditWPosition] = useState('');
  const [editWHours, setEditWHours] = useState(44);
  const [editWContract, setEditWContract] = useState<'Indefinido' | 'Plazo Fijo' | 'Honorarios' | 'Reemplazo'>('Indefinido');
  const [editWGender, setEditWGender] = useState<'M' | 'F' | 'No Binario'>('M');
  const [editWBirthDate, setEditWBirthDate] = useState('');
  const [editWAddress, setEditWAddress] = useState('');
  const [editWCommune, setEditWCommune] = useState('');
  
  // Carrera docente and complex contract states
  const [editWDocenteStage, setEditWDocenteStage] = useState<'Inicial' | 'Temprano' | 'Avanzado' | 'Experto I' | 'Experto II' | 'No Aplica'>('No Aplica');
  const [editWDobleFuncionEnabled, setEditWDobleFuncionEnabled] = useState(false);
  const [editWDobleFuncionRole, setEditWDobleFuncionRole] = useState('');
  const [editWHorasPrincipal, setEditWHorasPrincipal] = useState(44);
  const [editWHorasSecundaria, setEditWHorasSecundaria] = useState(0);
  const [editWIsPieParticipant, setEditWIsPieParticipant] = useState(false);
  const [editWRequiredDocumentsStatus, setEditWRequiredDocumentsStatus] = useState<{[docKey: string]: 'Pendiente' | 'Entregado' | 'No Aplica'}>({});
  
  const [editWIsJefe, setEditWIsJefe] = useState(false);
  const [editWJefeCourses, setEditWJefeCourses] = useState<string[]>([]);
  const [editWIsConvivencia, setEditWIsConvivencia] = useState(false);
  const [editWIsComiteSeguridad, setEditWIsComiteSeguridad] = useState(false);
  const [editWIsOrientador, setEditWIsOrientador] = useState(false);
  const [editWContractFunctions, setEditWContractFunctions] = useState<{ functionName: string; hours: number }[]>([]);
  
  // Custom privileges per worker
  const [editWCustomPermissions, setEditWCustomPermissions] = useState<string[]>([]);

  // New edit worker fields requested by the user
  const [editWAfp, setEditWAfp] = useState('');
  const [editWPrevisionSalud, setEditWPrevisionSalud] = useState<'Fonasa' | 'Isapre' | 'No registra'>('No registra');
  const [editWIsapreNombre, setEditWIsapreNombre] = useState('');
  const [editWCajaCompensacion, setEditWCajaCompensacion] = useState('');
  const [editWDescuentosJudiciales, setEditWDescuentosJudiciales] = useState(false);
  const [editWDescuentosJudicialesDetalle, setEditWDescuentosJudicialesDetalle] = useState('');
  const [editWCargasFamiliares, setEditWCargasFamiliares] = useState<{ id: string; name: string; rut: string; relationship: string; documentUrl?: string; documentName?: string; uploadedAt?: string }[]>([]);
  const [editWPayrollFiles, setEditWPayrollFiles] = useState<{ id: string; name: string; fileType: string; uploadedAt: string; content?: string }[]>([]);
  const [editWCurrentContractStartDate, setEditWCurrentContractStartDate] = useState('');
  const [editWContractHistory, setEditWContractHistory] = useState<{ id: string; startDate: string; endDate?: string; contractType: 'Indefinido' | 'Plazo Fijo' | 'Honorarios' | 'Reemplazo'; terminationReason?: string }[]>([]);
  const [editWBankName, setEditWBankName] = useState('');
  const [editWAccountType, setEditWAccountType] = useState<'Corriente' | 'Vista' | 'Ahorro' | 'RUT'>('RUT');
  const [editWAccountNumber, setEditWAccountNumber] = useState('');
  
  // Dynamic required documents list from school configurations
  const [requiredDocsConfig, setRequiredDocsConfig] = useState<any[]>([]);

  // Re-sync configured required docs list on mount and open dossier
  useEffect(() => {
    getCollection<any>('school_required_docs').then(docs => {
      if (docs.length > 0) {
        setRequiredDocsConfig(docs);
      } else {
        const defaults = [
            { key: 'autorizacion_docente', label: 'Autorización Docente (Súper o Ministerial)', required: true },
            { key: 'evaluacion_psicologica', label: 'Evaluación Psicológica de Idoneidad', required: true },
            { key: 'idoneidad_moral_psicologica', label: 'Idoneidad Moral y Psicológica', required: true },
            { key: 'registro_maltrato_relevante', label: 'Certificado de Maltrato Relevante / Inhabilidades Maltrato', required: true },
            { key: 'antecedentes_fines_especiales', label: 'Certificado de Antecedentes Fines Especiales', required: true },
            { key: 'antecedentes_fines_particulares', label: 'Certificado de Antecedentes Fines Particulares', required: true },
            { key: 'trabajar_menores_edad', label: 'Certificado de Inhabilidades para Trabajar con Menores', required: true },
            { key: 'curriculum_vitae', label: 'Currículum Vitae Actualizado', required: true },
            { key: 'titulo_profesional', label: 'Certificado de Título Profesional', required: true },
            { key: 'certificado_mencion', label: 'Certificado de Mención Escolar', required: true },
            { key: 'certificado_licenciatura', label: 'Certificado de Licenciatura', required: true },
            { key: 'certificado_especialidad', label: 'Certificado de Postgrados o Especialidades', required: true },
            { key: 'horas_pedagogicas', label: 'Certificado de Horas Pedagógicas y Distribución', required: true },
            { key: 'evaluacion_docente', label: 'Certificado de Portafolio / Evaluación Docente', required: true },
            { key: 'otros_certificados', label: 'Otros antecedentes y certificaciones adicionales', required: false }
        ];
        setRequiredDocsConfig(defaults);
        defaults.forEach(d => saveDocument('school_required_docs', d.key, d).catch(console.error));
      }
    });
  }, []);
  
  const [editWModulePermissions, setEditWModulePermissions] = useState<{
    [key: string]: {
      visible: boolean;
      readonly: boolean;
      canEdit: boolean;
      canConfigure: boolean;
    };
  }>({});
  
  // Dedicated state for editing granular per-worker permissions
  const [dossierTab, setDossierTab] = useState<'personales' | 'contractuales' | 'bancarios' | 'cargas' | 'liquidaciones' | 'expediente'>('personales');
  const [permissionsWorker, setPermissionsWorker] = useState<Worker | null>(null);
  const [searchModuleQuery, setSearchModuleQuery] = useState('');
  const [editPermModuleDetails, setEditPermModuleDetails] = useState<{
    [key: string]: {
      visible: boolean;
      readonly: boolean;
      canEdit: boolean;
      canConfigure: boolean;
    };
  }>({});

  const openWorkerPermissionsModal = (wrk: Worker) => {
    setPermissionsWorker(wrk);
    setSearchModuleQuery(''); // Reset search when modal opens
    const defaultModulePerms = {
      dashboard: { visible: true, readonly: false, canEdit: true, canConfigure: true },
      'matricula-lista': { visible: true, readonly: false, canEdit: true, canConfigure: true },
      'matricula-estadisticas': { visible: true, readonly: false, canEdit: true, canConfigure: true },
      'colegio-config-cursos': { visible: true, readonly: false, canEdit: true, canConfigure: true },
      'matricula-importar': { visible: true, readonly: false, canEdit: true, canConfigure: true },
      'matricula-nueva': { visible: true, readonly: false, canEdit: true, canConfigure: true },
      'school-certificates': { visible: true, readonly: false, canEdit: true, canConfigure: true },
      'attendance-calendar': { visible: true, readonly: false, canEdit: true, canConfigure: true },
      'access-control-qr': { visible: true, readonly: false, canEdit: true, canConfigure: true },
      reportes: { visible: true, readonly: false, canEdit: true, canConfigure: true },
      credentials: { visible: true, readonly: false, canEdit: true, canConfigure: true },
      justificativos: { visible: true, readonly: false, canEdit: true, canConfigure: true },
      comunicaciones: { visible: true, readonly: false, canEdit: true, canConfigure: true },
      librodigital: { visible: true, readonly: false, canEdit: true, canConfigure: true },
      pie: { visible: true, readonly: false, canEdit: true, canConfigure: true },
      convivencia: { visible: true, readonly: false, canEdit: true, canConfigure: true },
      superintendencia: { visible: true, readonly: false, canEdit: true, canConfigure: true },
      facturacion: { visible: true, readonly: false, canEdit: true, canConfigure: true },
      access: { visible: true, readonly: false, canEdit: true, canConfigure: true },
      'colegio-parametros': { visible: true, readonly: false, canEdit: true, canConfigure: true },
      'colegio-dashboard-config': { visible: true, readonly: false, canEdit: true, canConfigure: true },
      'colegio-calendario-escolar': { visible: true, readonly: false, canEdit: true, canConfigure: true },
      'horarios-config': { visible: true, readonly: false, canEdit: true, canConfigure: true },
      'colegio-suscripcion': { visible: true, readonly: false, canEdit: true, canConfigure: true },
      'colegio-mensajeria': { visible: true, readonly: false, canEdit: true, canConfigure: true },
      'colegio-control-acceso': { visible: true, readonly: false, canEdit: true, canConfigure: true },
      'colegio-config-rrhh': { visible: true, readonly: false, canEdit: true, canConfigure: true },
      'colegio-convivencia': { visible: true, readonly: false, canEdit: true, canConfigure: true },
      'colegio-auditoria': { visible: true, modulePermissionsDetails: true, visibleDefault: true, canConfigure: true }
    };
    setEditPermModuleDetails({
      ...defaultModulePerms,
      ...((wrk as any).modulePermissionsDetails || {})
    });
  };

  const handleSaveWorkerPermissions = (e: React.FormEvent) => {
    e.preventDefault();
    if (!permissionsWorker || !onUpdateWorkerFull) return;

    onUpdateWorkerFull(permissionsWorker.id, {
      modulePermissionsDetails: editPermModuleDetails
    } as any);

    setPermissionsWorker(null);
    alert('🛡️ Permisos modulares actualizados correctamente.');
  };
  
  // Add labor file descriptor
  const [newFileName, setNewFileName] = useState('');

  // Populate worker edit details inside the drawer
  const openWorkerDossier = (wrk: Worker) => {
    setSelectedWorker(wrk);
    setEditWName(wrk.name || '');
    setEditWRut(wrk.rut || '');
    setEditWEmail(wrk.email || '');
    setEditWPhone(wrk.phone || '');
    setEditWRole(wrk.role || 'Profesor');
    setEditWSalary(wrk.salary || 1200000);
    setEditWDept(wrk.department || 'Pedagogía');
    setEditWType(wrk.workerType || 'Docente');
    setEditWPosition(wrk.position || '');
    setEditWHours(wrk.weeklyHours || 44);
    setEditWContract(wrk.contractType || 'Indefinido');
    setEditWGender(wrk.gender || 'M');
    setEditWBirthDate(wrk.birthDate || '');
    setEditWAddress(wrk.address || '');
    setEditWCommune(wrk.commune || 'Santiago');
    setEditWCustomPermissions(wrk.customPermissions || []);
    
    // Set career, double function and required docs status
    setEditWDocenteStage(wrk.carreraDocenteStage || 'No Aplica');
    setEditWDobleFuncionEnabled(wrk.dobleFuncionEnabled || false);
    setEditWDobleFuncionRole(wrk.dobleFuncionRole || '');
    setEditWHorasPrincipal(wrk.horasPrincipal || wrk.weeklyHours || 44);
    setEditWHorasSecundaria(wrk.horasSecundaria || 0);
    setEditWIsPieParticipant(wrk.isPieParticipant || false);
    setEditWRequiredDocumentsStatus(wrk.requiredDocumentsStatus || {});
    
    setEditWIsJefe(wrk.isProfesorJefe || false);
    setEditWJefeCourses(wrk.jefeCourses || []);
    setEditWIsConvivencia(wrk.isEncargadoConvivencia || false);
    setEditWIsComiteSeguridad(wrk.isComiteSeguridad || false);
    setEditWIsOrientador(wrk.isOrientador || false);
    setEditWContractFunctions(wrk.contractFunctions || [{ functionName: wrk.position || wrk.role || '', hours: wrk.weeklyHours || 44 }]);

    // Populate new fields
    setEditWAfp(wrk.afp || 'Modelo');
    setEditWPrevisionSalud(wrk.previsionSalud || 'Fonasa');
    setEditWIsapreNombre(wrk.isapreNombre || '');
    setEditWCajaCompensacion(wrk.cajaCompensacion || 'Ninguna');
    setEditWDescuentosJudiciales(wrk.descuentosJudiciales || false);
    setEditWDescuentosJudicialesDetalle(wrk.descuentosJudicialesDetalle || '');
    setEditWCargasFamiliares(wrk.cargasFamiliares || []);
    setEditWPayrollFiles(wrk.payrollFiles || []);
    setEditWCurrentContractStartDate(wrk.currentContractStartDate || wrk.hireDate || '');
    setEditWContractHistory(wrk.contractHistory || []);
    setEditWBankName(wrk.bankAccount?.bankName || 'Banco Estado');
    setEditWAccountType(wrk.bankAccount?.accountType || 'RUT');
    setEditWAccountNumber(wrk.bankAccount?.accountNumber || '');
    
    const defaultModulePerms = {
      dashboard: { visible: true, readonly: false, canEdit: true, canConfigure: true },
      'matricula-lista': { visible: true, readonly: false, canEdit: true, canConfigure: true },
      'matricula-estadisticas': { visible: true, readonly: false, canEdit: true, canConfigure: true },
      'colegio-config-cursos': { visible: true, readonly: false, canEdit: true, canConfigure: true },
      'matricula-importar': { visible: true, readonly: false, canEdit: true, canConfigure: true },
      'matricula-nueva': { visible: true, readonly: false, canEdit: true, canConfigure: true },
      'school-certificates': { visible: true, readonly: false, canEdit: true, canConfigure: true },
      'attendance-calendar': { visible: true, readonly: false, canEdit: true, canConfigure: true },
      'access-control-qr': { visible: true, readonly: false, canEdit: true, canConfigure: true },
      reportes: { visible: true, readonly: false, canEdit: true, canConfigure: true },
      credentials: { visible: true, readonly: false, canEdit: true, canConfigure: true },
      justificativos: { visible: true, readonly: false, canEdit: true, canConfigure: true },
      comunicaciones: { visible: true, readonly: false, canEdit: true, canConfigure: true },
      librodigital: { visible: true, readonly: false, canEdit: true, canConfigure: true },
      pie: { visible: true, readonly: false, canEdit: true, canConfigure: true },
      convivencia: { visible: true, readonly: false, canEdit: true, canConfigure: true },
      superintendencia: { visible: true, readonly: false, canEdit: true, canConfigure: true },
      facturacion: { visible: true, readonly: false, canEdit: true, canConfigure: true },
      access: { visible: true, readonly: false, canEdit: true, canConfigure: true },
      'colegio-parametros': { visible: true, readonly: false, canEdit: true, canConfigure: true },
      'colegio-dashboard-config': { visible: true, readonly: false, canEdit: true, canConfigure: true },
      'colegio-calendario-escolar': { visible: true, readonly: false, canEdit: true, canConfigure: true },
      'horarios-config': { visible: true, readonly: false, canEdit: true, canConfigure: true },
      'colegio-suscripcion': { visible: true, readonly: false, canEdit: true, canConfigure: true },
      'colegio-mensajeria': { visible: true, readonly: false, canEdit: true, canConfigure: true },
      'colegio-control-acceso': { visible: true, readonly: false, canEdit: true, canConfigure: true },
      'colegio-config-rrhh': { visible: true, readonly: false, canEdit: true, canConfigure: true },
      'colegio-convivencia': { visible: true, readonly: false, canEdit: true, canConfigure: true },
      'colegio-auditoria': { visible: true, modulePermissionsDetails: true, visibleDefault: true, canConfigure: true }
    };
    
    setEditWModulePermissions({
      ...defaultModulePerms,
      ...((wrk as any).modulePermissionsDetails || {})
    });
    
    setNewFileName('');
    setDossierTab('personales');
  };

  const ALL_MODULES = [
    { id: 'dashboard', name: 'Resumen e Indicadores (Dashboard)' },
    { id: 'matricula-lista', name: 'Matrícula: Directorio de Estudiantes' },
    { id: 'matricula-estadisticas', name: 'Matrícula: Estadísticas Estudiantiles' },
    { id: 'colegio-config-cursos', name: 'Establecimiento: Configuración de Cursos' },
    { id: 'matricula-importar', name: 'Matrícula: Importar o Exportar (CSV)' },
    { id: 'matricula-nueva', name: 'Matrícula: Nueva Matrícula' },
    { id: 'school-certificates', name: 'Certificados Escolares Académicos' },
    { id: 'attendance-calendar', name: 'Asistencia y Calendario Escolar' },
    { id: 'access-control-qr', name: 'Control de Acceso (QR y Biométrico)' },
    { id: 'reportes', name: 'Reportes de Flujo y Accesos' },
    { id: 'credentials', name: 'Credenciales Escolares PVC' },
    { id: 'justificativos', name: 'Justificativos Médicos o Inasistencias' },
    { id: 'comunicaciones', name: 'Portal de Mensajería y Comunicaciones' },
    { id: 'librodigital', name: 'Libro Digital de Clases (Respaldo)' },
    { id: 'pie', name: 'Módulo Integración PIE' },
    { id: 'convivencia', name: 'Convivencia Escolar' },
    { id: 'superintendencia', name: 'Rendición de Cuentas SISREC' },
    { id: 'facturacion', name: 'Finanzas e Ingresos / Subvenciones' },
    { id: 'access', name: 'Ficha de Funcionarios y RRHH' },
    { id: 'colegio-parametros', name: 'Config: Ficha del Establecimiento' },
    { id: 'colegio-dashboard-config', name: 'Config: Configuración Dashboard' },
    { id: 'colegio-calendario-escolar', name: 'Config: Calendario Escolar (Feriados)' },
    { id: 'horarios-config', name: 'Config: Horarios de Clases' },
    { id: 'colegio-suscripcion', name: 'Config: Suscripción ZenClass' },
    { id: 'colegio-mensajeria', name: 'Config: Config. Mensajería (Motor SMS/Circular)' },
    { id: 'colegio-control-acceso', name: 'Config: Config. Control de Acceso (Portería)' },
    { id: 'colegio-config-rrhh', name: 'Config: Config. Recursos Humanos' },
    { id: 'colegio-convivencia', name: 'Config: Config. Convivencia Escolar (RICE)' },
    { id: 'colegio-auditoria', name: 'Config: Historial y Auditoría Escolar' }
  ];

  const isAuthorizedToEdit = activeRole === 'Sostenedor' || activeRole === 'Director' || activeRole === 'SaaSAdmin';

  const canEditPermissionsForRole = (targetRole: UserRole) => {
    if (targetRole === 'Sostenedor') {
      return false; // El Sostenedor nunca puede perder sus módulos.
    }
    if (activeRole === 'Sostenedor' || activeRole === 'SaaSAdmin') {
      return true;
    }
    if (activeRole === 'Director') {
      return targetRole !== 'Director';
    }
    return false;
  };

  const handleCreateWorker = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName || !newRut || !newEmail) {
      alert('Por favor complete Nombre, RUT y Email.');
      return;
    }

    const totalHoursFromFunctions = newContractFunctions.reduce((sum, f) => sum + (Number(f.hours) || 0), 0);
    const totalContractedHours = Number(newWeeklyHours);
    if (newContractFunctions.length > 0 && totalHoursFromFunctions > totalContractedHours) {
      alert(`⚠️ Error: La suma de horas de las distintas funciones (${totalHoursFromFunctions} hrs) no debe superar su jornada total contratada (${totalContractedHours} hrs). Por favor corrija los valores.`);
      return;
    }

    onAddWorker({
      name: newName.toUpperCase(),
      rut: newRut.toUpperCase(),
      email: newEmail.toLowerCase().trim(),
      phone: newPhone || '+56 9 1234 5678',
      role: newRole,
      salary: Number(newSalary),
      department: newDept,
      workerType: newWorkerType,
      position: newPosition.toUpperCase() || newRole.toUpperCase(),
      weeklyHours: Number(newWeeklyHours),
      contractType: newContractType,
      gender: newGender as any,
      birthDate: newBirthDate || '1985-01-01',
      address: newAddress.toUpperCase() || 'SANTIAGO',
      commune: newCommune.toUpperCase() || 'SANTIAGO',
      status: 'Activo',
      password: newPassword,
      customPermissions: [],
      isProfesorJefe: newIsJefe,
      jefeCourses: newIsJefe ? newJefeCourses : [],
      isEncargadoConvivencia: newIsConvivencia,
      isComiteSeguridad: newIsComiteSeguridad,
      isOrientador: newIsOrientador,
      contractFunctions: newContractFunctions.length > 0 ? newContractFunctions.map(f => ({ ...f, functionName: f.functionName.toUpperCase() })) : [
        { functionName: (newPosition || newRole).toUpperCase(), hours: Number(newWeeklyHours) }
      ],
      laborFiles: newWorkerFiles
    });

    // Reset Form
    setNewName('');
    setNewRut('');
    setNewEmail('');
    setNewPhone('');
    setNewPassword('google-auth-only'); // Explicitly Google Authenticated, No password needed.
    setNewSalary(1200000);
    setNewPosition('');
    setNewIsJefe(false);
    setNewJefeCourses([]);
    setNewIsConvivencia(false);
    setNewIsComiteSeguridad(false);
    setNewIsOrientador(false);
    setNewContractFunctions([]);
    setNewWorkerFiles([]);
    setShowAddWorkerForm(false);
    alert(`👷 Funcionario registrado con éxito. Correo de acceso: ${newEmail}. Recuerda que podrá iniciar sesión de inmediato con su cuenta de Google.`);
  };

  const handleSaveWorkerFull = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedWorker || !onUpdateWorkerFull) return;

    const totalHoursFromFunctions = editWContractFunctions.reduce((sum, f) => sum + (Number(f.hours) || 0), 0);
    const totalContractedHours = Number(editWHours);

    if (editWContractFunctions.length > 0 && totalHoursFromFunctions > totalContractedHours) {
      alert(`⚠️ Error: La suma de horas de las distintas funciones o nombramientos (${totalHoursFromFunctions} hrs) no debe superar su jornada total contratada (${totalContractedHours} hrs). Por favor corrija las horas asignadas.`);
      return;
    }

    const payload = {
      name: editWName.toUpperCase(),
      rut: editWRut.toUpperCase(),
      email: editWEmail.toLowerCase().trim(),
      phone: editWPhone,
      role: editWRole,
      salary: Number(newSalary || editWSalary),
      department: editWDept,
      workerType: editWType,
      position: editWPosition.toUpperCase(),
      weeklyHours: totalContractedHours,
      contractType: editWContract,
      gender: editWGender as any,
      birthDate: editWBirthDate,
      address: editWAddress.toUpperCase(),
      commune: editWCommune.toUpperCase(),
      customPermissions: editWCustomPermissions,
      modulePermissionsDetails: editWModulePermissions,
      carreraDocenteStage: editWDocenteStage,
      dobleFuncionEnabled: editWDobleFuncionEnabled,
      dobleFuncionRole: editWDobleFuncionRole,
      horasPrincipal: Number(editWHorasPrincipal),
      horasSecundaria: Number(editWHorasSecundaria),
      isPieParticipant: editWIsPieParticipant,
      requiredDocumentsStatus: editWRequiredDocumentsStatus,
      isProfesorJefe: editWIsJefe,
      jefeCourses: editWIsJefe ? editWJefeCourses : [],
      isEncargadoConvivencia: editWIsConvivencia,
      isComiteSeguridad: editWIsComiteSeguridad,
      isOrientador: editWIsOrientador,
      contractFunctions: editWContractFunctions,
      
      // New fields saved:
      afp: editWAfp,
      previsionSalud: editWPrevisionSalud,
      isapreNombre: editWPrevisionSalud === 'Isapre' ? editWIsapreNombre : '',
      cajaCompensacion: editWCajaCompensacion,
      descuentosJudiciales: editWDescuentosJudiciales,
      descuentosJudicialesDetalle: editWDescuentosJudiciales ? editWDescuentosJudicialesDetalle : '',
      cargasFamiliares: editWCargasFamiliares,
      payrollFiles: editWPayrollFiles,
      currentContractStartDate: editWCurrentContractStartDate,
      contractHistory: editWContractHistory,
      bankAccount: {
        bankName: editWBankName,
        accountType: editWAccountType,
        accountNumber: editWAccountNumber
      }
    };

    onUpdateWorkerFull(selectedWorker.id, payload as any);

    // Sync Course Jefaturas
    if (onUpdateCourses && courses) {
      const updatedCourses = courses.map(course => {
        const isNowJefeOfThis = editWIsJefe && editWJefeCourses.includes(course.id);
        if (isNowJefeOfThis) {
          return { ...course, teacherId: selectedWorker.id };
        } else if (course.teacherId === selectedWorker.id) {
          return { ...course, teacherId: undefined };
        }
        return course;
      });
      onUpdateCourses(updatedCourses);
    }

    // Update selected worker in local state for instant feedback
    setSelectedWorker(prev => prev ? {
      ...prev,
      ...payload
    } as any : null);

    alert('✅ Expediente guardado con éxito y asignación de jefaturas sincronizada.');
  };

  const handleAddLaborFile = (fileType: string) => {
    if (!selectedWorker || !onUpdateWorkerFull) return;
    
    // Create an actual input element to allow picking genuine PDF, Word, Excel, images, etc.
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.pdf,.doc,.docx,.xls,.xlsx,.png,.jpg,.jpeg,.txt';
    input.onchange = (e: any) => {
      const file = e.target.files[0];
      if (!file) return;

      // Restrict file size to 4MB for high performance across multi-device synchronizations
      if (file.size > 4 * 1024 * 1024) {
        alert('❌ El archivo supera el límite de 4MB diseñado para almacenamiento de alto rendimiento escolar.');
        return;
      }

      const reader = new FileReader();
      reader.onload = () => {
        const fileDataUrl = reader.result as string;
        const currentFiles = selectedWorker.laborFiles || [];
        
        // Define clean custom description or fallback to genuine filename
        const customName = newFileName.trim() 
          ? `${newFileName.trim()} (${file.name})` 
          : file.name;
          
        const newFileObj = {
          id: `FL-FREE-${Math.floor(1000 + Math.random() * 9000)}`,
          name: customName,
          fileType: fileType,
          uploadedAt: new Date().toISOString().split('T')[0],
          fileDataUrl: fileDataUrl
        };
        const updatedFiles = [...currentFiles, newFileObj];

        onUpdateWorkerFull(selectedWorker.id, { laborFiles: updatedFiles });
        setSelectedWorker(prev => prev ? { ...prev, laborFiles: updatedFiles } : null);
        setNewFileName('');
        alert(`📎 El archivo libre "${file.name}" ha sido cargado e indexado de manera exitosa.`);
      };
      reader.readAsDataURL(file);
    };
    input.click();
  };

  const handleDeleteLaborFile = (fileId: string) => {
    if (!selectedWorker || !onUpdateWorkerFull) return;
    const currentFiles = selectedWorker.laborFiles || [];
    const updatedFiles = currentFiles.filter(f => f.id !== fileId);

    onUpdateWorkerFull(selectedWorker.id, { laborFiles: updatedFiles });
    setSelectedWorker(prev => prev ? { ...prev, laborFiles: updatedFiles } : null);
    alert('🗑️ Archivo removido con éxito.');
  };

  const downloadFileBlob = (fileObj: { name: string; fileType?: string; uploadedAt?: string; id?: string; fileDataUrl?: string }) => {
    if (!selectedWorker) return;

    if (fileObj.fileDataUrl) {
      // Direct high-fidelity download of actual uploaded file (PDF / Word / Image / Excel, etc.)
      const link = document.createElement('a');
      link.href = fileObj.fileDataUrl;
      link.download = fileObj.name;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      return;
    }

    // Generate clean text containing official system headers, career tramos, and authentication keys as a graceful fallback.
    const fileContent = `========================================================================
       SISTEMA DE EXPEDIENTES LABORALES ZENCLASS ERP - EDUCACIÓN CHILE
========================================================================
ID EXPEDIENTE: ${fileObj.id || 'N/A'}
NOMBRE ARCHIVO: ${fileObj.name}
TIPO DOCUMENTO: ${fileObj.fileType || 'Anexo General / Otros'}
FECHA DE INDEXACIÓN: ${fileObj.uploadedAt || new Date().toISOString().split('T')[0]}

------------------------------------------------------------------------
DATOS GENERALES DEL TRABAJADOR / FUNCIONARIO VIGENTE:
------------------------------------------------------------------------
Nombre Completo : ${selectedWorker.name}
RUT             : ${selectedWorker.rut}
Cargo / Función : ${selectedWorker.position || selectedWorker.role}
Email Contacto  : ${selectedWorker.email}
Teléfono        : ${selectedWorker.phone || 'No registrado'}
Departamento    : ${selectedWorker.department || 'Dirección / Aula'}
Tipo de Contrato: ${selectedWorker.contractType || 'Vigente'}
Jornada Semanal : ${selectedWorker.weeklyHours || 44} horas

------------------------------------------------------------------------
ESPECIFICACIONES DE CARRERA DOCENTE Y DOBLE FUNCIÓN:
------------------------------------------------------------------------
Tramo Carrera Docente : ${selectedWorker.carreraDocenteStage || 'No Aplica'}
Programa PIE          : ${selectedWorker.isPieParticipant ? 'SÍ, Adscripto al Programa de Integración Escolar' : 'NO'}
Contrato Doble Función: ${selectedWorker.dobleFuncionEnabled ? 'SÍ' : 'NO'}
${selectedWorker.dobleFuncionEnabled ? `-> Cargo Secundario  : ${selectedWorker.dobleFuncionRole}
-> Horas Flujo Principal  : ${selectedWorker.horasPrincipal || 0} hrs.
-> Horas Flujo Secundario : ${selectedWorker.horasSecundaria || 0} hrs.
-> Total Contratado Semanal: ${(selectedWorker.horasPrincipal || 0) + (selectedWorker.horasSecundaria || 0)} hrs.` : ''}

------------------------------------------------------------------------
CERTIFICACIÓN Y FISCALIZACIÓN SUPERINTENDENCIA:
------------------------------------------------------------------------
La presente copia digital simula el respaldo resguardado en los servidores 
encriptados de la plataforma ZenClass Enterprise ERP. Este documento cumple 
con las exigencias formales de fiscalización con firma e idoneidad docente 
verificada en los sistemas de la Superintendencia de Educación Chilena.

CÓDIGO DE VERIFICACIÓN UNÍVOCA: SHA256-${Math.random().toString(36).substring(2, 11).toUpperCase()}-${selectedWorker.id}
ESTADO DE DOCUMENTO: ENTREGADO / VIGENTE / CON FORMA LEGAL
========================================================================`;

    const blob = new Blob([fileContent], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = fileObj.name.endsWith('.txt') || fileObj.name.endsWith('.pdf') ? fileObj.name : `${fileObj.name}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const simulateDocumentUpload = (docKey: string, docLabel: string) => {
    if (!selectedWorker) return;
    
    // Create an actual input element to allow picking genuine PDF, Word, Excel, images, etc.
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.pdf,.doc,.docx,.xls,.xlsx,.png,.jpg,.jpeg,.txt';
    input.onchange = (e: any) => {
      const file = e.target.files[0];
      if (!file) return;

      // Restrict file size to 4MB for high performance across multi-device synchronizations
      if (file.size > 4 * 1024 * 1024) {
        alert('❌ El archivo supera el límite de 4MB diseñado para almacenamiento de alto rendimiento escolar.');
        return;
      }

      const reader = new FileReader();
      reader.onload = () => {
        const fileDataUrl = reader.result as string;
        const currentFiles = selectedWorker.laborFiles || [];
        const newFileObj = {
          id: `FL-${docKey.substring(0, 4).toUpperCase()}-${Math.floor(1000 + Math.random() * 9000)}`,
          name: file.name,
          fileType: docKey,
          uploadedAt: new Date().toISOString().split('T')[0],
          fileDataUrl: fileDataUrl
        };
        const updatedFiles = [...currentFiles, newFileObj];
        
        // Auto status to Entregado
        const nextStatus = {
          ...editWRequiredDocumentsStatus,
          [docKey]: 'Entregado'
        };
        setEditWRequiredDocumentsStatus(nextStatus);

        if (onUpdateWorkerFull) {
          onUpdateWorkerFull(selectedWorker.id, { 
            laborFiles: updatedFiles,
            requiredDocumentsStatus: nextStatus
          } as any);
        }
        setSelectedWorker(prev => prev ? { ...prev, laborFiles: updatedFiles, requiredDocumentsStatus: nextStatus } : null);
        alert(`📎 El archivo "${file.name}" ha sido cargado e indexado de manera exitosa para el personal.`);
      };
      reader.readAsDataURL(file);
    };
    input.click();
  };

  const togglePermission = (role: UserRole, moduleId: string) => {
    if (!canEditPermissionsForRole(role)) return;
    const allowed = rolePermissions[role] || [];
    const updated = allowed.includes(moduleId)
      ? allowed.filter(id => id !== moduleId)
      : [...allowed, moduleId];
    onUpdatePermissions(role, updated);
  };

  const toggleWorkerPermissionOverride = (moduleId: string) => {
    const updated = editWCustomPermissions.includes(moduleId)
      ? editWCustomPermissions.filter(id => id !== moduleId)
      : [...editWCustomPermissions, moduleId];
    setEditWCustomPermissions(updated);
  };

  const getRoleBadgeColor = (r: string) => {
    switch (r) {
      case 'Sostenedor': return 'bg-violet-100 text-violet-900 border-violet-300 font-black';
      case 'Director': return 'bg-violet-50 text-violet-800 border-violet-200';
      case 'UTP': return 'bg-teal-50 text-teal-800 border-teal-200';
      case 'Finanzas': return 'bg-amber-50 text-amber-800 border-amber-200';
      case 'EspecialistaPIE': return 'bg-blue-50 text-blue-800 border-blue-200';
      case 'Convivencia': return 'bg-pink-50 text-pink-800 border-pink-200';
      case 'Estudiante': return 'bg-slate-50 text-slate-800 border-slate-200';
      default: return 'bg-slate-50 text-slate-600 border-slate-200';
    }
  };

  const rolesToRenderList = [
    'Sostenedor', 'Director', 'UTP', 'Finanzas', 'Profesor', 'EspecialistaPIE', 'Convivencia', 'Estudiante', 'Personalizado',
    ...customRoleNames
  ] as UserRole[];

  return (
    <div className="space-y-6 text-slate-900" id="access-control-module">
      {/* Module Title info */}
      <div className="bg-slate-100 border border-violet-200 border-l-4 border-l-violet-600 rounded-2xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 text-left select-none shadow-xs">
        <div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-1.5 font-sans">
            <Shield className="w-5 h-5 text-violet-600" />
            Control de Accesos, Estamentos y Roles Avanzados
          </h2>
          <p className="text-xs text-slate-600 mt-1">
            Administración centralizada de trabajadores y regulaciones de privilegio sobre el ERP.
          </p>
        </div>

        {/* Action Toggle Switch */}
        <div className="bg-violet-100 p-1 rounded-lg flex space-x-1 self-start md:self-auto">
          <button
            onClick={() => setActiveSubTab('directory')}
            className={`px-3.5 py-1.5 rounded-md font-bold text-xs transition-with-all cursor-pointer flex items-center gap-1 ${
              activeSubTab === 'directory'
                ? 'bg-white text-slate-900 shadow-sm border border-violet-200'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Users className="w-3.5 h-3.5" /> Fichas y Registro Personal
          </button>
          <button
            onClick={() => setActiveSubTab('permissions')}
            className={`px-3.5 py-1.5 rounded-md font-bold text-xs transition-all cursor-pointer flex items-center gap-1 ${
              activeSubTab === 'permissions'
                ? 'bg-violet-600 text-white shadow-sm'
                : 'text-slate-600 hover:text-violet-700'
            }`}
          >
            <Shield className="w-3.5 h-3.5" /> Permisos y Privilegios
          </button>
        </div>
      </div>

      {activeSubTab === 'directory' ? (
        <div className="space-y-6">
          
          {/* Top action: Register new worker toggle or CSV action */}
          {isAuthorizedToEdit && (
            <div className="bg-white p-4 rounded-xl border border-violet-100 shadow-sm space-y-3">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                <div className="text-left">
                  <span className="text-xs text-slate-600 font-bold block">Gestión de Personal & Incorporación Laboral</span>
                  <p className="text-[10px] text-slate-450 leading-tight">Registre la dotación docente y de asistentes. Todos los datos de texto se capitalizarán automáticamente en MAYÚSCULAS.</p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      setShowAddWorkerForm(!showAddWorkerForm);
                      setShowCsvUpload(false);
                    }}
                    className={`font-black text-xs px-3.5 py-2 rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer ${
                      showAddWorkerForm 
                        ? 'bg-amber-600 hover:bg-amber-700 text-white' 
                        : 'bg-violet-600 hover:bg-violet-700 text-white'
                    }`}
                    id="new-worker-btn"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    {showAddWorkerForm ? 'Cerrar Registro' : 'Registrar Funcionario Individual'}
                  </button>
                  
                  <button
                    onClick={() => {
                      setShowCsvUpload(!showCsvUpload);
                      setShowAddWorkerForm(false);
                    }}
                    className={`font-black text-xs px-3.5 py-2 rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer ${
                      showCsvUpload 
                        ? 'bg-amber-600 hover:bg-amber-700 text-white' 
                        : 'bg-indigo-600 hover:bg-indigo-700 text-white'
                    }`}
                    id="csv-worker-btn"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    {showCsvUpload ? 'Cerrar Importador' : 'Carga Masiva (CSV)'}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* CSV Bulk Load UI */}
          {showCsvUpload && (
            <div className="bg-gradient-to-br from-indigo-50 to-white border-2 border-indigo-200 rounded-2xl p-5 text-left space-y-4 shadow-sm animate-fade-in text-xs">
              <div className="flex justify-between items-start border-b pb-2.5">
                <div>
                  <h3 className="text-sm font-extrabold text-indigo-950 flex items-center gap-1.5">
                    📥 Carga Masiva de Funcionarios desde Archivo CSV
                  </h3>
                  <p className="text-slate-500 text-[10.5px] mt-0.5">Defina múltiples trabajadores al instante. El sistema ingresará sus credenciales de Google Workspace automáticamente.</p>
                </div>
                <button 
                  onClick={() => setShowCsvUpload(false)}
                  className="p-1 hover:bg-slate-100 rounded text-slate-400"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
                <div className="space-y-3">
                  <span className="font-extrabold text-slate-800 text-[11px] block uppercase tracking-wide">Paso 1: Descargue el Formato Oficial</span>
                  <p className="text-[10.5px] text-slate-600 leading-normal">
                    Descargue la plantilla de hojas de cálculo estructurada. Utilícela para vaciar la información requerida por el Departamento de Recursos Humanos respetando el orden de columnas.
                  </p>
                  <button
                    type="button"
                    onClick={handleDownloadCsvTemplate}
                    className="inline-flex items-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-[11px] font-black rounded-lg transition-all cursor-pointer shadow-3xs"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    Descargar Plantilla CSV Oficial (.csv)
                  </button>
                </div>

                <div className="space-y-3 border-t md:border-t-0 md:border-l md:pl-4 pt-3 md:pt-0">
                  <span className="font-extrabold text-slate-800 text-[11px] block uppercase tracking-wide">Paso 2: Suba su Archivo Completado</span>
                  <p className="text-[10.5px] text-slate-600 leading-normal">
                    Suba el archivo rellenado en formato <strong className="font-serif">.csv</strong> con codificación UTF-8. El sistema procesará cada fila de inmediato.
                  </p>
                  <label className="flex flex-col items-center justify-center p-4 border-2 border-dashed border-indigo-300 rounded-xl bg-indigo-50/20 hover:bg-indigo-50/50 transition-colors cursor-pointer group">
                    <Upload className="w-6 h-6 text-indigo-500 group-hover:scale-110 transition-transform mb-1.5" />
                    <span className="font-black text-indigo-700 text-[10.5px]">Seleccionar o soltar archivo .csv</span>
                    <input
                      type="file"
                      accept=".csv"
                      onChange={handleCsvUpload}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              {csvImportLogs.length > 0 && (
                <div className="pt-3 border-t">
                  <span className="font-black text-slate-700 uppercase tracking-widest text-[9px] block mb-1">Último reporte de procesamiento:</span>
                  <div className="bg-slate-900 text-slate-100 font-mono text-[9px] p-2.5 rounded-lg max-h-[140px] overflow-y-auto space-y-0.5">
                    {csvImportLogs.map((log, idx) => (
                      <div key={idx} className={log.includes("ÉXITO") ? "text-emerald-400" : "text-amber-400"}>{log}</div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Form Create New Employee */}
          {showAddWorkerForm && (
            <form onSubmit={handleCreateWorker} className="bg-white border-2 border-violet-100 rounded-2xl p-6 text-left space-y-4 shadow-sm animate-fade-in text-xs" id="add-worker-form">
              <h3 className="text-sm font-extrabold text-slate-905 flex items-center gap-1.5 border-b pb-2">
                🗂️ Registro Inicial de Funcionario (Acceso & Identidad)
              </h3>

              {/* MANDATORY / OBLIGATORIOS FIELDS FOR EASY CREATION */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div>
                  <label className="block text-slate-600 mb-1 font-semibold text-slate-700 font-bold">Nombre del Trabajador *</label>
                  <input
                    type="text" required placeholder="EJ: FRANCISCA ANTILEO OROZCO"
                    value={newName} onChange={e => setNewName(e.target.value.toUpperCase())}
                    className="w-full bg-white border border-slate-300 rounded p-1.5 text-slate-900 font-bold uppercase"
                  />
                </div>
                <div>
                  <label className="block text-slate-600 mb-1 font-semibold text-slate-700 font-bold">RUT Nacional *</label>
                  <input
                    type="text" required placeholder="EJ: 16.890.352-4"
                    value={newRut} onChange={e => setNewRut(formatRut(e.target.value))}
                    className="w-full bg-white border border-slate-300 rounded p-1.5 font-mono text-slate-900 font-bold uppercase"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-slate-600 mb-1 font-semibold text-slate-700 font-bold">Correo de Google Workspace / Cuenta Google *</label>
                  <input
                    type="email" required placeholder="EJ: F.ANTILEO@GMAIL.COM o Cuenta Corporativa"
                    value={newEmail} onChange={e => setNewEmail(e.target.value.toLowerCase().trim())}
                    className="w-full bg-white border border-slate-300 rounded p-1.5 font-mono text-slate-900 font-bold"
                  />
                  <span className="text-[10px] text-indigo-600 font-medium block mt-0.5">⚠️ Acceso mediante Google Sign-In. Sin clave provisoria.</span>
                </div>
              </div>

              {/* Quick Function Selector Grid / Chips */}
              <div className="space-y-2 p-4 bg-gradient-to-br from-violet-50/50 to-indigo-50/50 rounded-2xl border border-violet-100 shadow-3xs">
                <div className="flex justify-between items-center border-b pb-1">
                  <span className="block font-extrabold text-slate-800 text-[10.5px] uppercase tracking-wide">💼 Selección de Función / Rol Principal (Siga las Directrices)</span>
                  <span className="text-[9.5px] text-indigo-600 font-bold bg-indigo-50 px-2 py-0.5 rounded-full uppercase">Google Sign-In Activo</span>
                </div>
                <p className="text-[10px] text-slate-450 leading-tight">Haga clic en cualquiera de estas funciones rápidas para auto-completar el formulario. El correo se validará directamente contra los servidores GSuite/Workspace corporativos.</p>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {[
                    { label: '📈 Ventas', value: 'Ventas', color: 'bg-purple-50 text-purple-700 hover:bg-purple-100 border-purple-200' },
                    { label: '🛠️ Soporte', value: 'Soporte', color: 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border-emerald-200' },
                    { label: '💰 Cobranza', value: 'Cobranza', color: 'bg-[#f0f9ff] text-sky-700 hover:bg-sky-100 border-sky-200' },
                    { label: '💻 Desarrollador', value: 'Desarrollador', color: 'bg-[#e0e7ff] text-indigo-700 hover:bg-indigo-100 border-indigo-200' },
                    { label: '📊 Analista', value: 'Analista', color: 'bg-[#f0fdfa] text-teal-700 hover:bg-teal-100 border-[#ccfbf1]' },
                    { label: '👑 CEO', value: 'CEO', color: 'bg-[#fffbeb] text-amber-800 hover:bg-[#fef3c7] border-amber-200' },
                    { label: '📜 Contratos', value: 'Contratos', color: 'bg-[#fff5f5] text-rose-700 hover:bg-[#fee2e2] border-rose-200' },
                    { label: '👩‍🏫 Docente Aula', value: 'Profesor', color: 'bg-slate-50 text-slate-700 hover:bg-slate-100 border-slate-200' },
                    { label: '🎓 Director Colegial', value: 'Director', color: 'bg-indigo-50 text-indigo-800 hover:bg-indigo-100 border-indigo-200' }
                  ].map(item => (
                    <button
                      key={item.value}
                      type="button"
                      onClick={() => {
                        setNewRole(item.value as UserRole);
                        setNewPosition(item.value.toUpperCase());
                        if (['Ventas', 'Soporte', 'Cobranza', 'Desarrollador', 'Analista', 'CEO', 'Contratos'].includes(item.value)) {
                          setNewWorkerType('Asistente');
                          setNewDept('Administración');
                        } else {
                          setNewWorkerType(item.value === 'Profesor' ? 'Docente' : 'Asistente');
                          setNewDept(item.value === 'Profesor' ? 'Pedagogía' : 'Dirección');
                        }
                      }}
                      className={`text-[11px] font-extrabold px-3 py-1.5 rounded-lg border transition-all cursor-pointer flex items-center gap-1 ${item.color} ${
                        newRole === item.value ? 'ring-2 ring-violet-500 scale-105 shadow-2xs font-black bg-white' : 'opacity-85'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div>
                  <label className="block text-slate-600 mb-1 font-semibold text-slate-705 font-bold">Cargo / Función Principal *</label>
                  <select
                    value={newRole} onChange={e => {
                      const val = e.target.value as UserRole;
                      setNewRole(val);
                      setNewPosition(val.toUpperCase());
                      if (['Ventas', 'Soporte', 'Cobranza', 'Desarrollador', 'Analista', 'CEO', 'Contratos', 'Finanzas'].includes(val)) {
                        setNewWorkerType('Asistente');
                        setNewDept('Administración');
                      }
                    }}
                    className="w-full bg-white border border-slate-300 rounded p-1.5 h-[32px] text-xs font-bold text-slate-900 uppercase"
                  >
                    <option value="Profesor">PROFESOR / DOCENTE</option>
                    <option value="Director">DIRECTOR SOSTENEDOR</option>
                    <option value="UTP">COORDINADOR PEDAGOGÍA UTP</option>
                    <option value="Finanzas">ADMINISTRADOR FINANZAS</option>
                    <option value="EspecialistaPIE">ESPECIALISTA PIE</option>
                    <option value="Convivencia">AYUDANTE CONVIVENCIA</option>
                    <option value="Ventas">📈 DEPARTAMENTO VENTAS</option>
                    <option value="Soporte">🛠️ SOPORTE TÉCNICO SAAS</option>
                    <option value="Cobranza">💰 COBRANZA & CONTROL PAGOS</option>
                    <option value="Desarrollador">💻 DESARROLLADOR DE PLATAFORMA</option>
                    <option value="Analista">📊 ANALISTA DE DATOS / BI</option>
                    <option value="CEO">👑 CHIEF EXECUTIVE OFFICER (CEO)</option>
                    <option value="Contratos">📜 CONTRATOS & RECURSOS HUMANOS</option>
                    <option value="Personalizado">CARGO PERSONALIZADO / CUSTOM</option>
                    {customRoleNames.map(rname => (
                      <option key={rname} value={rname}>{rname.toUpperCase()}</option>
                    ))}
                  </select>
                </div>
                <div className="md:col-span-3 flex items-end">
                  <button
                    type="button"
                    onClick={() => setShowAdvancedForm(!showAdvancedForm)}
                    className="w-full h-[32px] bg-gradient-to-r from-[#eceeff] to-[#f4f6ff] hover:from-[#e1e4ff] hover:to-[#ebedff] border border-indigo-200 rounded-lg font-black text-indigo-700 text-[10.5px] uppercase tracking-wide flex items-center justify-center gap-1.5 transition-colors shadow-3xs cursor-pointer"
                  >
                    <span>{showAdvancedForm ? '❌ Ocultar Antecedentes Adicionales y Hojas de Dossier' : '🔧 Completar Más Antecedentes y Adjuntar Documentos / Dossier (Opcional)'}</span>
                  </button>
                </div>
              </div>

              {/* ADVANCED / OPTIONAL FIELDS */}
              {showAdvancedForm && (
                <div className="space-y-4 pt-3 border-t border-slate-100 animate-slide-in">
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div>
                      <label className="block text-slate-600 mb-1 font-semibold text-slate-700 font-bold">Título / Cargo Específico</label>
                      <input
                        type="text" placeholder="Ej: PROF. DE HISTORIA"
                        value={newPosition} onChange={e => setNewPosition(e.target.value.toUpperCase())}
                        className="w-full bg-white border border-slate-300 rounded p-1.5 text-slate-900 font-bold uppercase"
                      />
                    </div>
                    <div>
                      <label className="block text-slate-600 mb-1 font-semibold text-slate-700 font-bold">Remuneración Mensual ($) *</label>
                      <input
                        type="number" required value={newSalary} onChange={e => setNewSalary(Number(e.target.value))}
                        className="w-full bg-white border border-slate-300 rounded p-1.5 font-mono text-slate-900 font-bold"
                      />
                    </div>
                    <div>
                      <label className="block text-slate-600 mb-1 font-semibold text-slate-700 font-bold">Departamento</label>
                      <select
                        value={newDept} onChange={e => setNewDept(e.target.value as any)}
                        className="w-full bg-white border border-slate-300 rounded p-1.5 h-[32px] text-xs text-slate-900 font-bold uppercase"
                      >
                        <option value="Dirección">DIRECCIÓN</option>
                        <option value="Pedagogía">PEDAGOGÍA </option>
                        <option value="Administración">ADMINISTRACIÓN</option>
                        <option value="Apoyo Psicosocial">APOYO PSICOSOCIAL</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-slate-600 mb-1 font-semibold text-slate-700 font-bold">Clasificación Estamento *</label>
                      <select
                        value={newWorkerType} onChange={e => setNewWorkerType(e.target.value as any)}
                        className="w-full bg-white border border-slate-300 rounded p-1.5 h-[32px] text-xs font-bold text-slate-900 uppercase"
                      >
                        <option value="Docente">DOCENTE / PEDAGOGO DE AULA</option>
                        <option value="Asistente">ASISTENTE DE EDUCACIÓN O SOPORTE</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-slate-600 mb-1 font-semibold text-slate-800 font-bold">Fono Contacto</label>
                      <input
                        type="text" placeholder="+56 9 8887 2221"
                        value={newPhone} onChange={e => setNewPhone(e.target.value)}
                        className="w-full bg-white border border-slate-300 rounded p-1.5 text-slate-900 font-bold"
                      />
                    </div>
                    <div>
                      <label className="block text-slate-600 mb-1 font-semibold text-slate-800 font-bold">Horas de Contratación Semanal</label>
                      <input
                        type="number" required value={newWeeklyHours} onChange={e => setNewWeeklyHours(Number(e.target.value))}
                        className="w-full bg-white border border-slate-300 rounded p-1.5 font-mono text-slate-900 font-bold"
                      />
                    </div>
                    <div>
                      <label className="block text-slate-600 mb-1 font-semibold text-slate-800 font-bold">Modalidad Contrato</label>
                      <select
                        value={newContractType} onChange={e => setNewContractType(e.target.value as any)}
                        className="w-full bg-white border border-slate-300 rounded p-1.5 h-[32px] text-xs text-slate-900 font-bold uppercase"
                      >
                    <option value="Indefinido">Indefinido de Aula</option>
                    <option value="Plazo Fijo">Plazo Fijo Temporal</option>
                    <option value="Honorarios">Honorarios de Servicios</option>
                    <option value="Reemplazo">Reemplazo / Licencia</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div>
                  <label className="block text-slate-600 mb-1 font-semibold text-slate-70s font-bold">Género</label>
                  <select
                    value={newGender} onChange={e => setNewGender(e.target.value as any)}
                    className="w-full bg-white border border-slate-300 rounded p-1.5 h-[32px] text-xs text-slate-900 font-bold"
                  >
                    <option value="M">Hombres</option>
                    <option value="F">Mujeres</option>
                    <option value="No Binario">No Binario / Otro</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-600 mb-1 font-semibold text-slate-700 font-bold">Fecha de Nacimiento</label>
                  <input
                    type="date" value={newBirthDate} onChange={e => setNewBirthDate(e.target.value)}
                    className="w-full bg-white border border-slate-300 rounded p-1.5 text-slate-900 font-bold"
                  />
                </div>
                <div>
                  <div className="grid grid-cols-2 gap-1">
                    <div>
                      <label className="block text-slate-600 mb-0.5 font-semibold text-slate-700 font-bold font-mono">Dirección</label>
                      <input
                        type="text" value={newAddress} onChange={e => setNewAddress(e.target.value)}
                        className="w-full bg-white border border-slate-300 rounded p-1.5 text-slate-900"
                      />
                    </div>
                    <div>
                      <label className="block text-slate-600 mb-0.5 font-semibold text-slate-700 font-bold font-mono">Comuna</label>
                      <input
                        type="text" value={newCommune} onChange={e => setNewCommune(e.target.value)}
                        className="w-full bg-white border border-slate-300 rounded p-1.5 text-slate-900"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* ASIGNACIONES INICIALES: JEFATURA, NOMBRAMIENTOS Y MÚLTIPLES CARGOS */}
              <div className="bg-slate-50 rounded-xl p-4 border border-slate-200 mt-2 space-y-4 text-xs font-sans text-[#1e1b4b]">
                <h5 className="font-extrabold text-[11px] uppercase tracking-wider border-b pb-1.5 border-slate-300 flex items-center gap-1.5">
                  💼 Asignación Inicial de Jefatura y Roles Especiales
                </h5>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* JEFATURA DE CURSO */}
                  <div className="space-y-2">
                    <label className="flex items-center gap-2 select-none cursor-pointer">
                      <input
                        type="checkbox"
                        checked={newIsJefe}
                        onChange={e => setNewIsJefe(e.target.checked)}
                        className="accent-indigo-600 w-3.5 h-3.5 shrink-0"
                      />
                      <span className="font-black text-slate-900 text-[10px] uppercase">🏫 Asignar como Profesor Jefe</span>
                    </label>
                    <p className="text-[9px] text-[#475569] leading-normal">
                      Permite nombrar al docente como profesor jefe de un curso inmediatamente al dar de alta.
                    </p>

                    {newIsJefe && (
                      <div className="p-2.5 bg-white border border-slate-200 rounded-lg space-y-1 animate-slide-in">
                        <span className="block font-black text-slate-500 text-[8.5px] uppercase">Seleccione Cursos (Soporta múltiples asignaciones):</span>
                        {!courses || courses.length === 0 ? (
                          <p className="text-[9.5px] text-slate-400 italic">No hay cursos creados en el establecimiento.</p>
                        ) : (
                          <div className="grid grid-cols-2 gap-1 max-h-[100px] overflow-y-auto pr-1">
                            {courses.map(course => (
                              <label key={course.id} className="flex items-center gap-1 cursor-pointer hover:bg-slate-50 p-1 rounded">
                                <input
                                  type="checkbox"
                                  checked={newJefeCourses.includes(course.id)}
                                  onChange={e => {
                                    if (e.target.checked) {
                                      setNewJefeCourses([...newJefeCourses, course.id]);
                                    } else {
                                      setNewJefeCourses(newJefeCourses.filter(cid => cid !== course.id));
                                    }
                                  }}
                                  className="accent-indigo-600 w-3 h-3"
                                />
                                <span className="text-[9.5px] font-bold text-slate-800">{course.name} <span className="text-slate-450 font-normal">({course.jornada})</span></span>
                              </label>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  {/* SPECIAL APPOINTMENTS */}
                  <div className="space-y-2">
                    <span className="block font-black text-slate-900 text-[10px] uppercase">🌟 Cargas o Nombramientos Especiales</span>
                    <p className="text-[9px] text-[#475569] leading-normal">
                      Habilite roles ministeriales coordinados para el funcionario.
                    </p>

                    <div className="grid grid-cols-1 gap-1.5 pt-1">
                      <label className="flex items-center gap-2 cursor-pointer bg-white p-2 border border-slate-200 rounded hover:border-indigo-300">
                        <input
                          type="checkbox"
                          checked={newIsConvivencia}
                          onChange={e => setNewIsConvivencia(e.target.checked)}
                          className="accent-indigo-600 w-3.5 h-3.5"
                        />
                        <span className="text-[10px] font-bold text-slate-805">🗣️ Encargado de Convivencia Escolar</span>
                      </label>
                      <label className="flex items-center gap-2 cursor-pointer bg-white p-2 border border-slate-200 rounded hover:border-indigo-300">
                        <input
                          type="checkbox"
                          checked={newIsComiteSeguridad}
                          onChange={e => setNewIsComiteSeguridad(e.target.checked)}
                          className="accent-indigo-600 w-3.5 h-3.5"
                        />
                        <span className="text-[10px] font-bold text-slate-805">🛡️ Comité de Seguridad Escolar</span>
                      </label>
                      <label className="flex items-center gap-2 cursor-pointer bg-white p-2 border border-slate-200 rounded hover:border-indigo-300">
                        <input
                          type="checkbox"
                          checked={newIsOrientador}
                          onChange={e => setNewIsOrientador(e.target.checked)}
                          className="accent-indigo-600 w-3.5 h-3.5"
                        />
                        <span className="text-[10px] font-bold text-slate-850">🎯 Orientador Institucional</span>
                      </label>
                    </div>
                  </div>
                </div>

                {/* MULTIPLE CONTRACT FUNCTIONS - CREATION PORTAL */}
                <div className="pt-3 border-t border-slate-200">
                  <div className="flex justify-between items-center mb-1 bg-white p-1.5 rounded-lg border">
                    <span className="font-extrabold text-[#1e1b4b] text-[10px] uppercase">🏷️ Desglose de Funciones del Contrato</span>
                    <button
                      type="button"
                      onClick={() => setNewContractFunctions([...newContractFunctions, { functionName: '', hours: 0 }])}
                      className="px-2 py-0.5 bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-[9px] rounded flex items-center gap-1 cursor-pointer"
                    >
                      <Plus className="w-2.5 h-2.5" /> Añadir Función
                    </button>
                  </div>
                  <p className="text-[9px] text-[#475569] leading-tight mb-2">
                    Si aplica, desglose las distintas funciones estipuladas en el contrato del funcionario (ej. Director, Profesor de Aula, Inspector, etc.).
                  </p>

                  {newContractFunctions.length === 0 ? (
                    <div className="p-2 border border-dashed rounded text-center text-slate-400 italic bg-white text-[9.5px]">
                      Haga clic en "Añadir Función" para desglosar sus cargos. En su defecto, se utilizará el "Título/Cargo" y "Horas de Contratación" ingresadas arriba.
                    </div>
                  ) : (
                    <div className="space-y-1 max-h-[110px] overflow-y-auto pr-1">
                      {newContractFunctions.map((fn, index) => (
                        <div key={index} className="flex gap-2 items-center bg-white p-1.5 border rounded hover:border-slate-300">
                          <input
                            type="text"
                            required
                            placeholder="Función laboral (ej: Profesor Jefe, Talleres)"
                            value={fn.functionName}
                            onChange={e => {
                              const updated = [...newContractFunctions];
                              updated[index].functionName = e.target.value;
                              setNewContractFunctions(updated);
                            }}
                            className="flex-grow bg-[#f8fafc] border rounded p-1 text-[10.5px] font-bold text-slate-900"
                          />
                          <div className="flex items-center gap-1 w-20 shrink-0">
                            <input
                              type="number"
                              required
                              min={1}
                              max={44}
                              placeholder="Horas"
                              value={fn.hours || ''}
                              onChange={e => {
                                const updated = [...newContractFunctions];
                                updated[index].hours = Number(e.target.value);
                                setNewContractFunctions(updated);
                              }}
                              className="w-full bg-[#f8fafc] border rounded p-1 font-mono text-[10.5px] font-black text-center"
                            />
                            <span className="text-[9px] text-slate-400">hrs</span>
                          </div>
                          <button
                            type="button"
                            onClick={() => setNewContractFunctions(newContractFunctions.filter((_, idx) => idx !== index))}
                            className="p-1 hover:bg-rose-50 text-rose-500 hover:text-rose-700 rounded"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}

                  {newContractFunctions.length > 0 && (
                    <div className="text-[9.5px] font-black text-indigo-900 bg-indigo-50 p-2 rounded-lg border border-indigo-150 flex justify-between items-center mt-2">
                      <span>⏳ Sumatoria Total del Ajuste de Horas Laborales:</span>
                      <span className="text-[11px] font-mono text-indigo-700">
                        {newContractFunctions.reduce((sum, f) => sum + (Number(f.hours) || 0), 0)} horas semanales
                      </span>
                    </div>
                  )}
                </div>

                {/* DOSSIER/DOCUMENTOS DE INGRESO SECCIÓN ADICIONAL */}
                <div className="bg-gradient-to-br from-[#fafaff] to-white rounded-xl p-4 border border-violet-150 space-y-3.5 shadow-3xs">
                  <div className="flex items-center gap-2 border-b pb-2">
                    <span className="text-sm">📂</span>
                    <div>
                      <span className="block font-black text-[#1e1b4b] text-[11px] uppercase tracking-wide">Dossier Digital: Documentos & Archivos de Ingreso</span>
                      <p className="text-[9.5px] text-slate-500">Cargue los archivos iniciales requeridos para el expediente laboral del trabajador antes de confirmar.</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1.5 text-left">
                      <label className="block text-[10.5px] font-bold text-slate-700">Tipo de Documento a Cargar</label>
                      <select 
                        id="new-doc-type" 
                        className="w-full bg-white border border-slate-300 rounded p-1.5 text-xs text-slate-950 font-bold uppercase"
                      >
                        <option value="identidad">Copia Cédula Identidad (RUT)</option>
                        <option value="cert_titulo">Certificado de Título Profesional</option>
                        <option value="contrato">Contrato de Trabajo Firmado</option>
                        <option value="cert_antecedentes">Certificado de Antecedentes</option>
                        <option value="otro">Otro Antecedente Adjunto</option>
                      </select>
                    </div>

                    <div className="space-y-1.5 text-left">
                      <label className="block text-[10.5px] font-bold text-slate-700">Seleccionar Archivo de Expediente</label>
                      <input
                        type="file"
                        id="new-doc-file"
                        accept=".pdf,.doc,.docx,.png,.jpg,.jpeg,.xlsx"
                        onChange={handleNewWorkerFileUpload}
                        className="block w-full text-xs text-slate-500
                          file:mr-3 file:py-1.5 file:px-3
                          file:rounded-lg file:border
                          file:text-xs file:font-semibold
                          file:bg-violet-50 file:text-violet-700 file:border-violet-200
                          hover:file:bg-violet-100 transition-colors"
                      />
                    </div>
                  </div>

                  {newWorkerFiles.length > 0 && (
                    <div className="pt-2 border-t border-slate-100">
                      <span className="block font-black text-slate-600 text-[9px] uppercase tracking-wider mb-2">Archivos Adjuntos de Ingreso ({newWorkerFiles.length}):</span>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-[140px] overflow-y-auto pr-1">
                        {newWorkerFiles.map((fileObj, idx) => (
                          <div key={fileObj.id} className="flex justify-between items-center bg-violet-50/40 border border-violet-100 p-2.5 rounded-lg text-[10.5px] shadow-3xs animate-fade-in font-sans">
                            <div className="truncate pr-2">
                              <span className="font-extrabold text-violet-950 block truncate" title={fileObj.name}>📌 {fileObj.name}</span>
                              <span className="text-[9px] text-[#4f46e5] uppercase font-mono font-black">Clasificación: {fileObj.fileType.toUpperCase()}</span>
                            </div>
                            <button
                              type="button"
                              onClick={() => setNewWorkerFiles(newWorkerFiles.filter(f => f.id !== fileObj.id))}
                              className="text-rose-600 hover:text-rose-800 p-1.5 rounded-md font-bold hover:bg-rose-50 text-[10px] uppercase font-black cursor-pointer transition-colors shrink-0"
                            >
                              Remover
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

              </div>
            </div>
          )}

              <div className="flex justify-end space-x-2 pt-2 border-t font-sans">
                <button
                  type="button" onClick={() => setShowAddWorkerForm(false)}
                  className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-lg font-bold cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-black cursor-pointer"
                >
                  Confirmar Registro de Trabajador
                </button>
              </div>
            </form>
          )}

          {/* ORGANIZED VIEW: DOCENTES VS ASISTENTES DE LA EDUCACIÓN */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6" id="directory-estamentos-grid">
            
            {/* ESTAMENTO 1: DOCENTES Y DIRECTIVOS DE AULA */}
            <div className="bg-white rounded-xl border border-slate-200 p-4 space-y-3 shadow-3xs text-left">
              <div className="border-b pb-2 flex justify-between items-center bg-slate-50 -mx-4 -mt-4 p-4 rounded-t-xl select-none">
                <div>
                  <h4 className="font-extrabold text-slate-900 text-xs flex items-center gap-1.5">
                     👩‍🏫 Docentes y Sostenedores Académicos
                  </h4>
                  <p className="text-[10px] text-slate-500">Profesores jefes, coordinadores UTP y directivos pedagógicos habilitados.</p>
                </div>
                <span className="bg-indigo-100 text-indigo-700 font-black text-[10px] px-2 py-0.5 rounded-full font-mono">
                  {schoolWorkers.filter(w => w.workerType === 'Docente' || w.role === 'Profesor' || w.role === 'UTP').length} Docentes
                </span>
              </div>

              <div className="space-y-2 max-h-[480px] overflow-y-auto pr-1">
                {schoolWorkers.filter(w => w.workerType === 'Docente' || w.role === 'Profesor' || w.role === 'UTP').map(wrk => (
                  <div 
                    key={wrk.id} 
                    onClick={() => openWorkerDossier(wrk)}
                    className="p-3 bg-white border rounded-xl hover:border-indigo-400 cursor-pointer shadow-3xs transition-all flex items-center justify-between group text-slate-800"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-1.5">
                        <strong className="text-slate-950 text-xs font-black block group-hover:text-indigo-700 transition-colors">{wrk.name}</strong>
                        <span className="text-[9px] bg-slate-100 text-slate-707 px-1.5 py-0.2 rounded font-mono border">
                          #{wrk.id}
                        </span>
                      </div>
                      <span className="text-slate-400 font-mono text-[9.5px] block font-semibold">RUT: {wrk.rut} &bull; Email: {wrk.email}</span>
                      <p className="text-[10px] text-slate-600 font-medium">Cargo: <span className="font-bold text-slate-800">{wrk.position || wrk.role}</span> &bull; Depto: <span className="font-bold">{wrk.department}</span></p>
                      
                      <div className="flex flex-wrap gap-1 mt-1.5 select-none font-sans">
                        {wrk.isProfesorJefe && (
                          <span className="bg-indigo-50 text-indigo-700 text-[8.5px] font-extrabold px-1.5 py-0.5 rounded border border-indigo-150 flex items-center gap-1" title="Profesor Jefe">
                            🏫 Jefe
                            {wrk.jefeCourses && wrk.jefeCourses.length > 0 && (
                              <span className="font-mono font-black text-[8px] opacity-90 bg-white px-1 text-indigo-950 rounded-sm border border-indigo-100">
                                {wrk.jefeCourses.map(cid => courses?.find(c => c.id === cid)?.name || cid).join(', ')}
                              </span>
                            )}
                          </span>
                        )}
                        {wrk.isEncargadoConvivencia && (
                          <span className="bg-pink-50 text-pink-700 text-[8.5px] font-extrabold px-1.5 py-0.5 rounded border border-pink-200" title="Encargado de Convivencia Escolar">
                            🤝 Convivencia
                          </span>
                        )}
                        {wrk.isComiteSeguridad && (
                          <span className="bg-amber-50 text-amber-700 text-[8.5px] font-extrabold px-1.5 py-0.5 rounded border border-amber-250" title="Comité de Seguridad">
                            🛡️ Seguridad
                          </span>
                        )}
                        {wrk.isOrientador && (
                          <span className="bg-emerald-50 text-emerald-700 text-[8.5px] font-extrabold px-1.5 py-0.5 rounded border border-emerald-250" title="Orientador Vocacional">
                            🎯 Orientador
                          </span>
                        )}
                        {wrk.contractFunctions && wrk.contractFunctions.length > 1 && (
                          <span className="bg-purple-50 text-purple-700 text-[8.5px] font-extrabold px-1.5 py-0.5 rounded border border-purple-200" title="Múltiples Cargos/Funciones contractuales">
                            ⚙️ Funciones ({wrk.contractFunctions.length})
                          </span>
                        )}
                      </div>
                    </div>
                    
                    <div className="text-right space-y-1 shrink-0">
                      <span className={`px-2.5 py-0.5 rounded text-[9.5px] font-black border uppercase block ${getRoleBadgeColor(wrk.role)}`}>
                        {wrk.role}
                      </span>
                      <span className="text-[10px] text-indigo-600 font-bold font-mono block">
                        ${wrk.salary.toLocaleString('es-CL')}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* ESTAMENTO 2: ASISTENTES DE LA EDUCACIÓN */}
            <div className="bg-white rounded-xl border border-slate-200 p-4 space-y-3 shadow-3xs text-left">
              <div className="border-b pb-2 flex justify-between items-center bg-slate-50 -mx-4 -mt-4 p-4 rounded-t-xl select-none">
                <div>
                  <h4 className="font-extrabold text-slate-900 text-xs flex items-center gap-1.5">
                     🧱 Asistentes de la Educación y Administración
                  </h4>
                  <p className="text-[10px] text-slate-500">Inspectores de patio, personal financiero, psicólogos y asistentes técnicos.</p>
                </div>
                <span className="bg-emerald-100 text-emerald-800 font-black text-[10px] px-2 py-0.5 rounded-full font-mono">
                  {schoolWorkers.filter(w => w.workerType === 'Asistente' && w.role !== 'Profesor' && w.role !== 'UTP').length} Asistentes
                </span>
              </div>

              <div className="space-y-2 max-h-[480px] overflow-y-auto pr-1">
                {schoolWorkers.filter(w => w.workerType === 'Asistente' && w.role !== 'Profesor' && w.role !== 'UTP').map(wrk => (
                  <div 
                    key={wrk.id} 
                    onClick={() => openWorkerDossier(wrk)}
                    className="p-3 bg-white border rounded-xl hover:border-emerald-400 cursor-pointer shadow-3xs transition-all flex items-center justify-between group text-slate-800"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-1.5">
                        <strong className="text-slate-950 text-xs font-black block group-hover:text-emerald-700 transition-colors">{wrk.name}</strong>
                        <span className="text-[9px] bg-slate-100 text-slate-705 px-1.5 py-0.2 rounded font-mono border">
                          #{wrk.id}
                        </span>
                      </div>
                      <span className="text-slate-400 font-mono text-[9.5px] block font-semibold">RUT: {wrk.rut} &bull; Email: {wrk.email}</span>
                      <p className="text-[10px] text-slate-600 font-medium font-sans">Cargo: <span className="font-bold text-slate-800">{wrk.position || wrk.role}</span> &bull; Depto: <span className="font-bold">{wrk.department}</span></p>
                      
                      <div className="flex flex-wrap gap-1 mt-1.5 select-none font-sans">
                        {wrk.isProfesorJefe && (
                          <span className="bg-indigo-50 text-indigo-700 text-[8.5px] font-extrabold px-1.5 py-0.5 rounded border border-indigo-150 flex items-center gap-1" title="Profesor Jefe">
                            🏫 Jefe
                            {wrk.jefeCourses && wrk.jefeCourses.length > 0 && (
                              <span className="font-mono font-black text-[8px] opacity-90 bg-white px-1 text-indigo-955 rounded-sm border border-indigo-100">
                                {wrk.jefeCourses.map(cid => courses?.find(c => c.id === cid)?.name || cid).join(', ')}
                              </span>
                            )}
                          </span>
                        )}
                        {wrk.isEncargadoConvivencia && (
                          <span className="bg-pink-50 text-pink-700 text-[8.5px] font-extrabold px-1.5 py-0.5 rounded border border-pink-200" title="Encargado de Convivencia Escolar">
                            🤝 Convivencia
                          </span>
                        )}
                        {wrk.isComiteSeguridad && (
                          <span className="bg-amber-50 text-amber-700 text-[8.5px] font-extrabold px-1.5 py-0.5 rounded border border-amber-250" title="Comité de Seguridad">
                            🛡️ Seguridad
                          </span>
                        )}
                        {wrk.isOrientador && (
                          <span className="bg-emerald-50 text-emerald-700 text-[8.5px] font-extrabold px-1.5 py-0.5 rounded border border-emerald-250" title="Orientador Vocacional">
                            🎯 Orientador
                          </span>
                        )}
                        {wrk.contractFunctions && wrk.contractFunctions.length > 1 && (
                          <span className="bg-purple-50 text-purple-700 text-[8.5px] font-extrabold px-1.5 py-0.5 rounded border border-purple-200" title="Múltiples Cargos/Funciones contractuales">
                            ⚙️ Funciones ({wrk.contractFunctions.length})
                          </span>
                        )}
                      </div>
                    </div>
                    
                    <div className="text-right space-y-1 shrink-0">
                      <span className={`px-2.5 py-0.5 rounded text-[9.5px] font-black border uppercase block ${getRoleBadgeColor(wrk.role)}`}>
                        {wrk.role}
                      </span>
                      <span className="text-[10px] text-indigo-600 font-bold font-mono block">
                        ${wrk.salary.toLocaleString('es-CL')}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>
        </div>
      ) : (
        <div className="space-y-6 text-left" id="permissions-tab-container">
          
          <div className="bg-slate-100 border border-violet-200 border-l-4 border-l-violet-600 p-5 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4 select-none">
            <div className="space-y-1">
              <h4 className="font-extrabold text-slate-900 text-sm flex items-center gap-2">
                🔑 Configuración de Permisos Personalizados por Trabajador
              </h4>
              <p className="text-[11px] text-slate-600 max-w-2xl leading-relaxed">
                Las políticas colectivas globales han sido eliminadas para garantizar la privacidad y personalización de cada estamento. En ZenClass, los accesos se configuran de manera detallada y exclusiva en el expediente de cada funcionario.
              </p>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-4">
            <div>
              <h3 className="font-extrabold text-slate-900 text-sm flex items-center gap-1.5 select-none">
                <Lock className="w-4.5 h-4.5 text-indigo-600" />
                Asignación de Accesos por Trabajador
              </h3>
              <p className="text-slate-500 text-[11px]">Lista completa de personal registrado. Haga clic en <strong>Configurar Permisos Modulares</strong> para abrir la matriz de autorizaciones individuales de cada funcionario.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {schoolWorkers.map((w) => (
                <div key={w.id} className="border border-slate-200 rounded-xl p-3.5 bg-slate-50 hover:bg-slate-100/50 hover:border-slate-350 transition-all flex flex-col justify-between gap-3 shadow-3xs">
                  <div className="flex items-start justify-between gap-2 select-none">
                    <div className="space-y-1">
                      <h4 className="font-black text-slate-900 text-xs">{w.name}</h4>
                      <p className="text-slate-450 font-mono text-[9px]">{w.rut}</p>
                      <span className="inline-block mt-1 bg-indigo-50 text-indigo-800 text-[9px] font-black uppercase px-2 py-0.5 rounded border border-indigo-150">
                        {w.position || w.role}
                      </span>
                    </div>
                    <span className={`px-2 py-0.5 rounded text-[8.5px] font-extrabold uppercase border ${w.status === 'Activo' ? 'bg-emerald-50 text-emerald-700 border-emerald-250' : 'bg-amber-50 text-amber-700 border-amber-250'}`}>
                      {w.status}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => openWorkerPermissionsModal(w)}
                    className="w-full bg-violet-600 hover:bg-violet-700 text-white font-extrabold text-[10px] py-2 rounded-lg cursor-pointer transition-all flex items-center justify-center gap-1.5 shadow-3xs hover:shadow-2xs"
                  >
                    🛡️ Configurar Permisos Modulares
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* MODAL DRAWER: COMPREHENSIVE WORKER DOSSIER & LABOR ATTACHMENTS */}
      {selectedWorker && (
        <div 
          className="fixed inset-0 bg-violet-950/20 flex items-center justify-center p-4 z-50 text-xs overflow-y-auto cursor-zoom-out animate-fade-in"
          onClick={() => setSelectedWorker(null)}
        >
          <div 
            className="bg-white rounded-2xl shadow-xl border p-6 max-w-4xl w-full text-slate-800 text-left space-y-4 my-8 max-h-[90vh] overflow-y-auto cursor-default"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-center border-b pb-3 select-none">
              <div className="space-y-0.5">
                <span className="text-slate-405 font-mono font-bold text-[10px] uppercase">EXPEDIENTE DIGITAL DEL TRABAJADOR: #{selectedWorker.id}</span>
                <h3 className="font-black text-slate-950 text-base flex items-center gap-1.5">
                  📁 Expediente Laboral y Permisos de Funcionario
                </h3>
              </div>
              <button 
                type="button" 
                onClick={() => setSelectedWorker(null)}
                className="text-slate-450 hover:text-rose-600 font-bold text-xl p-1 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
              >
                &times;
              </button>
            </div>

            <form onSubmit={handleSaveWorkerFull} className="space-y-5">
              
              {/* TABS SELECTOR FOR COMPREHENSIVE ERP DOSSIER MANAGEMENT */}
              <div className="flex flex-wrap gap-1.5 border-b pb-3 select-none">
                <button
                  type="button"
                  onClick={() => setDossierTab('personales')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                    dossierTab === 'personales'
                      ? 'bg-indigo-600 text-white shadow-xs'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  🧑‍💼 Personales & Nombramientos
                </button>
                <button
                  type="button"
                  onClick={() => setDossierTab('contractuales')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                    dossierTab === 'contractuales'
                      ? 'bg-indigo-600 text-white shadow-xs'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  📜 Previsión, Salud & Contratos ({editWContractHistory.length + 1})
                </button>
                <button
                  type="button"
                  onClick={() => setDossierTab('bancarios')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                    dossierTab === 'bancarios'
                      ? 'bg-indigo-600 text-white shadow-xs'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  🏦 Cuenta Bancaria
                </button>
                <button
                  type="button"
                  onClick={() => setDossierTab('cargas')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                    dossierTab === 'cargas'
                      ? 'bg-indigo-600 text-white shadow-xs'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  👨‍👩‍👦 Cargas Familiares ({editWCargasFamiliares.length})
                </button>
                <button
                  type="button"
                  onClick={() => setDossierTab('liquidaciones')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                    dossierTab === 'liquidaciones'
                      ? 'bg-indigo-600 text-white shadow-xs'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  💵 Liquidaciones ({editWPayrollFiles.length})
                </button>
                <button
                  type="button"
                  onClick={() => setDossierTab('expediente')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                    dossierTab === 'expediente'
                      ? 'bg-indigo-600 text-white shadow-xs'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  📁 Req. Superintendencia & Anexos
                </button>
              </div>

              {/* Tab 1: Datos Personales & Nombramientos */}
              {dossierTab === 'personales' && (
                <div className="space-y-4 bg-slate-50/50 p-5 rounded-2xl border">
                  <h4 className="font-extrabold text-indigo-950 border-b pb-2 flex items-center gap-1.5 text-xs uppercase">
                     🧑‍💼 Datos Clínico-Laborales del Funcionario
                  </h4>
                  <div className="space-y-3">
                    <div>
                      <label className="block text-slate-500 text-[10px] mb-0.5 font-bold">Nombre Completo del Trabajador</label>
                      <input 
                        type="text" required value={editWName}
                        onChange={e => setEditWName(e.target.value)}
                        className="w-full bg-slate-50 hover:bg-white border border-slate-200 rounded p-1.5 text-slate-900 font-black focus:bg-white transition-colors"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-slate-500 text-[10px] mb-0.5 font-bold">RUT Trabajador</label>
                        <input 
                          type="text" required value={editWRut}
                          onChange={e => setEditWRut(e.target.value.toUpperCase())}
                          className="w-full bg-slate-50 border border-slate-200 rounded p-1.5 font-mono text-slate-900 font-bold"
                        />
                      </div>
                      <div>
                        <label className="block text-slate-500 text-[10px] mb-0.5 font-bold">Fono Contacto</label>
                        <input 
                          type="text" value={editWPhone}
                          onChange={e => setEditWPhone(e.target.value)}
                          className="w-full bg-slate-50 hover:bg-white border border-slate-200 rounded p-1.5 text-slate-900 font-bold focus:bg-white transition-colors"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-slate-500 text-[10px] mb-0.5 font-semibold">Tipo Estamento</label>
                        <select 
                          value={editWType}
                          onChange={e => setEditWType(e.target.value as any)}
                          className="w-full bg-slate-50 border border-slate-200 rounded p-1.5 h-[32px] text-xs font-bold text-slate-900"
                        >
                          <option value="Docente">Docente / Pedagogo</option>
                          <option value="Asistente">Asistente de Educación</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-slate-500 text-[10px] mb-0.5 font-semibold">Cargo Escolar</label>
                        <select 
                          value={editWRole}
                          onChange={e => setEditWRole(e.target.value as UserRole)}
                          className="w-full bg-slate-50 border border-slate-200 rounded p-1.5 h-[32px] text-xs font-bold text-slate-900"
                        >
                          <option value="Profesor">Profesor / Docente</option>
                          <option value="Director">Director Sostenedor</option>
                          <option value="UTP">Coordinador Pedagogía UTP</option>
                          <option value="Finanzas">Administrador Finanzas</option>
                          <option value="EspecialistaPIE">Especialista PIE</option>
                          <option value="Convivencia">Ayudante Convivencia</option>
                          <option value="Personalizado">Cargo Personalizado / Custom</option>
                          {customRoleNames.map(r => (
                            <option key={r} value={r}>{r}</option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-slate-500 text-[10px] mb-0.5 font-bold">Remuneración Mensual ($)</label>
                        <input 
                          type="number" required value={editWSalary}
                          onChange={e => setEditWSalary(Number(e.target.value))}
                          className="w-full bg-slate-50 hover:bg-white border border-slate-200 rounded p-1.5 font-mono font-bold text-slate-950 focus:bg-white"
                        />
                      </div>
                      <div>
                        <label className="block text-slate-500 text-[10px] mb-0.5 font-normal">Cargo / Asignatura</label>
                        <input 
                          type="text" value={editWPosition}
                          onChange={e => setEditWPosition(e.target.value)}
                          className="w-full bg-slate-50 hover:bg-white border border-slate-200 rounded p-1.5 text-slate-900 font-medium focus:bg-white"
                          placeholder="Ej: Prof. de Química"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-slate-500 text-[10px] mb-0.5 font-bold">Email de Acceso Registrado</label>
                      <input 
                        type="email" required value={editWEmail}
                        onChange={e => setEditWEmail(e.target.value)}
                        className="w-full bg-slate-50 hover:bg-white border border-slate-200 rounded p-1.5 font-mono text-slate-900 font-bold focus:bg-white"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-slate-500 text-[10px] mb-0.5 font-semibold">Tipo de Contrato</label>
                        <select 
                          value={editWContract}
                          onChange={e => setEditWContract(e.target.value as any)}
                          className="w-full bg-slate-50 border border-slate-200 rounded p-1.5 h-[32px] text-xs text-slate-900 font-bold"
                        >
                          <option value="Indefinido">Indefinido</option>
                          <option value="Plazo Fijo">Plazo Fijo</option>
                          <option value="Honorarios">Honorarios</option>
                          <option value="Reemplazo">Reemplazo</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-slate-500 text-[10px] mb-0.5 font-semibold">Horas Contractuales</label>
                        <input 
                          type="number" required value={editWHours}
                          onChange={e => setEditWHours(Number(e.target.value))}
                          className="w-full bg-slate-50 hover:bg-white border border-slate-200 rounded p-1.5 font-mono text-slate-900 font-bold focus:bg-white"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2 font-sans text-xs">
                      <div>
                        <label className="block text-slate-500 text-[10px] mb-0.5 font-semibold">Género</label>
                        <select 
                          value={editWGender}
                          onChange={e => setEditWGender(e.target.value as any)}
                          className="w-full bg-slate-50 border border-slate-200 rounded p-1.5 h-[32px] text-xs text-slate-950 font-bold"
                        >
                          <option value="M">Hombres</option>
                          <option value="F">Mujeres</option>
                          <option value="No Binario">No Binario/Otro</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-slate-500 text-[10px] mb-0.5 font-semibold">Fecha Nacimiento</label>
                        <input 
                          type="date" value={editWBirthDate}
                          onChange={e => setEditWBirthDate(e.target.value)}
                          className="w-full bg-slate-50 hover:bg-white border border-slate-200 rounded p-1.5 text-slate-900 font-bold focus:bg-white"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-slate-500 text-[10px] mb-0.5 font-semibold">Dirección Casa</label>
                        <input 
                          type="text" value={editWAddress}
                          onChange={e => setEditWAddress(e.target.value)}
                          className="w-full bg-slate-50 hover:bg-white border border-slate-200 rounded p-1.5 text-slate-900 font-bold focus:bg-white"
                        />
                      </div>
                      <div>
                        <label className="block text-slate-500 text-[10px] mb-0.5 font-semibold">Comuna</label>
                        <input 
                          type="text" value={editWCommune}
                          onChange={e => setEditWCommune(e.target.value)}
                          className="w-full bg-slate-50 hover:bg-white border border-slate-200 rounded p-1.5 text-slate-900 font-bold focus:bg-white"
                        />
                      </div>
                    </div>

                    {/* SECCIÓN ESPECIAL: CARRERA DOCENTE, PIE, JEFATURA, NOMBRAMIENTOS Y MÚLTIPLES FUNCIONES */}
                    <div className="p-3.5 bg-indigo-50/60 border border-indigo-150 rounded-xl space-y-4 font-sans text-xs">
                      <h5 className="font-extrabold text-[#1e1b4b] text-[10.5px] uppercase tracking-wider flex items-center gap-1.5 border-b pb-1 border-indigo-200/50">
                        💼 Despliegue de Funciones y Nombramientos Escolares
                      </h5>
                      
                      {/* ORIGINAL CAREER DOCENTE AND PIE COMPATIBILITY */}
                      <div className="grid grid-cols-2 gap-2 pb-2 border-b border-indigo-100/40">
                        <div>
                          <label className="block text-slate-600 text-[9.5px] mb-0.5 font-bold">Tramo Carrera Docente</label>
                          <select 
                            value={editWDocenteStage}
                            onChange={e => setEditWDocenteStage(e.target.value as any)}
                            className="w-full bg-white border border-slate-350 rounded p-1 text-[11px] font-bold text-slate-900 h-7"
                          >
                            <option value="No Aplica">No Aplica / No rige</option>
                            <option value="Inicial">Desarrollo Profesional: Inicial</option>
                            <option value="Temprano">Desarrollo Profesional: Temprano</option>
                            <option value="Avanzado">Desarrollo Profesional: Avanzado</option>
                            <option value="Experto I">Desarrollo Profesional: Experto I</option>
                            <option value="Experto II">Desarrollo Profesional: Experto II</option>
                          </select>
                        </div>

                        <div className="flex flex-col justify-center pl-1">
                          <label className="flex items-center gap-1.5 select-none cursor-pointer mt-3">
                            <input 
                              type="checkbox" 
                              checked={editWIsPieParticipant} 
                              onChange={e => setEditWIsPieParticipant(e.target.checked)}
                              className="accent-indigo-600 w-3.5 h-3.5"
                            />
                            <span className="font-bold text-slate-700 text-[10.5px]">Pertenece a Programa PIE</span>
                          </label>
                        </div>
                      </div>

                      {/* JEFATURA DE CURSO (PROFESOR JEFE) - REVENUE DESIGN */}
                      <div className="pt-2 space-y-1.5">
                        <label className="flex items-center gap-2 select-none cursor-pointer">
                          <input
                            type="checkbox"
                            checked={editWIsJefe}
                            onChange={e => setEditWIsJefe(e.target.checked)}
                            className="accent-indigo-600 w-3.5 h-3.5 shrink-0"
                          />
                          <span className="font-extrabold text-slate-900 text-[10px] uppercase tracking-wider">🏫 ¿Es Profesor Jefe (Jefatura de Cursos)?</span>
                        </label>
                        <p className="text-[9px] text-slate-500 leading-tight">
                          En rige de reglamentos, cualquier funcionario (o incluso el director) puede ser asignado como Profesor Jefe de múltiples cursos.
                        </p>

                        {editWIsJefe && (
                          <div className="p-2.5 bg-white border border-slate-200 rounded-lg space-y-1.5 animate-slide-in">
                            <span className="block font-black text-slate-600 text-[9px] uppercase tracking-widest mb-1">Seleccione los cursos bajo su jefatura directa:</span>
                            {!courses || courses.length === 0 ? (
                              <p className="text-[9.5px] text-slate-400 italic">No hay cursos creados en la institución escolar.</p>
                            ) : (
                              <div className="grid grid-cols-2 gap-1.5 max-h-[120px] overflow-y-auto pr-1">
                                {courses.map(course => (
                                  <label key={course.id} className="flex items-center gap-1.5 cursor-pointer hover:bg-slate-50 p-1 rounded border border-transparent hover:border-slate-100 transition-all">
                                    <input
                                      type="checkbox"
                                      checked={editWJefeCourses.includes(course.id)}
                                      onChange={e => {
                                        if (e.target.checked) {
                                          setEditWJefeCourses([...editWJefeCourses, course.id]);
                                        } else {
                                          setEditWJefeCourses(editWJefeCourses.filter(cid => cid !== course.id));
                                        }
                                      }}
                                      className="accent-indigo-600 w-3 h-3"
                                    />
                                    <span className="text-[10px] font-bold text-slate-805">{course.name} <span className="text-slate-400 font-mono text-[8.5px]">({course.jornada})</span></span>
                                  </label>
                                ))}
                              </div>
                            )}
                          </div>
                        )}
                      </div>

                      {/* SPECIAL APPOINTMENTS / NOMBRANIENTOS ESPECIALES */}
                      <div className="pt-2 border-t border-indigo-100/60 space-y-1.5">
                        <span className="block font-bold text-slate-900 text-[10px] uppercase tracking-wider">🌟 Nombramientos Especiales y Comisiones</span>
                        <p className="text-[9px] text-slate-500 leading-tight">
                          Marque si este trabajador posee designaciones ministeriales o de confianza para labores de convivencia, seguridad, u orientación.
                        </p>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                          <label className="flex items-center gap-1.5 cursor-pointer bg-white p-1.5 border border-slate-200 rounded hover:border-indigo-300 hover:bg-indigo-50/10 transition-all">
                            <input
                              type="checkbox"
                              checked={editWIsConvivencia}
                              onChange={e => setEditWIsConvivencia(e.target.checked)}
                              className="accent-indigo-600 w-3.5 h-3.5 shrink-0"
                            />
                            <span className="text-[9.5px] font-bold text-slate-800">Conv. Escolar</span>
                          </label>
                          <label className="flex items-center gap-1.5 cursor-pointer bg-white p-1.5 border border-slate-200 rounded hover:border-indigo-300 hover:bg-indigo-50/10 transition-all">
                            <input
                              type="checkbox"
                              checked={editWIsComiteSeguridad}
                              onChange={e => setEditWIsComiteSeguridad(e.target.checked)}
                              className="accent-indigo-600 w-3.5 h-3.5 shrink-0"
                            />
                            <span className="text-[9.5px] font-bold text-slate-800">Comité Seguridad</span>
                          </label>
                          <label className="flex items-center gap-1.5 cursor-pointer bg-white p-1.5 border border-slate-200 rounded hover:border-indigo-300 hover:bg-indigo-50/10 transition-all">
                            <input
                              type="checkbox"
                              checked={editWIsOrientador}
                              onChange={e => setEditWIsOrientador(e.target.checked)}
                              className="accent-indigo-600 w-3.5 h-3.5 shrink-0"
                            />
                            <span className="text-[9.5px] font-bold text-slate-800">Orientador</span>
                          </label>
                        </div>
                      </div>

                      {/* CONTRACT FUNCTIONS DETAILED EDITOR - MULTIPLE CONTRACT FUNCTIONS */}
                      <div className="pt-2 border-t border-indigo-100/60 space-y-2">
                        <div className="flex justify-between items-center mb-1 bg-white p-1.5 rounded-lg border">
                          <span className="font-extrabold text-[#1e1b4b] text-[10px] uppercase">🏷️ Funciones Detalladas del Contrato</span>
                          <button
                            type="button"
                            onClick={() => setEditWContractFunctions([...editWContractFunctions, { functionName: '', hours: 0 }])}
                            className="px-2 py-0.5 bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-[9px] rounded flex items-center gap-1 cursor-pointer transition-colors"
                          >
                            <Plus className="w-2.5 h-2.5" /> Añadir Función
                          </button>
                        </div>
                        <p className="text-[9px] text-slate-500 leading-tight">
                          Especifique las múltiples asignaciones del contrato laboral del empleado (ej. Docente de Ciencia: 22h, Coordinador Técnico: 22h, etc.).
                        </p>

                        {editWContractFunctions.length === 0 ? (
                          <div className="p-2.5 border border-dashed rounded text-center text-slate-400 italic text-[9.5px] bg-white">
                            No hay funciones específicas detalladas. El cálculo laboral se basará en las horas contractuales generales.
                          </div>
                        ) : (
                          <div className="space-y-1.5 max-h-[140px] overflow-y-auto pr-1">
                            {editWContractFunctions.map((fn, index) => (
                              <div key={index} className="flex gap-2 items-center bg-white p-1.5 border rounded shadow-3xs">
                                <input
                                  type="text"
                                  required
                                  placeholder="Función (ej: Profesor Jefe, Inspector)"
                                  value={fn.functionName}
                                  onChange={e => {
                                    const updated = [...editWContractFunctions];
                                    updated[index].functionName = e.target.value;
                                    setEditWContractFunctions(updated);
                                  }}
                                  className="flex-grow bg-slate-50 border rounded p-1 text-[10.5px] font-bold text-slate-900"
                                />
                                <div className="flex items-center gap-1 w-20 shrink-0">
                                  <input
                                    type="number"
                                    required
                                    min={1}
                                    max={44}
                                    placeholder="Horas"
                                    value={fn.hours || ''}
                                    onChange={e => {
                                      const updated = [...editWContractFunctions];
                                      updated[index].hours = Number(e.target.value);
                                      setEditWContractFunctions(updated);
                                    }}
                                    className="w-full bg-slate-50 border rounded p-1 font-mono text-[10.5px] font-black text-center"
                                  />
                                  <span className="text-[9px] text-slate-400">hrs</span>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => setEditWContractFunctions(editWContractFunctions.filter((_, idx) => idx !== index))}
                                  className="p-1 hover:bg-rose-50 text-rose-500 hover:text-rose-700 rounded transition-colors"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            ))}
                          </div>
                        )}

                        <div className="text-[9.5px] font-black text-indigo-900 bg-indigo-50 p-2 rounded-lg border border-indigo-150 flex justify-between items-center">
                          <span>⏳ Horas Totales Contractuales Sumadas:</span>
                          <span className="text-[11px] font-mono text-indigo-700">
                            {editWContractFunctions.reduce((sum, f) => sum + (Number(f.hours) || 0), 0)} horas semanales
                          </span>
                        </div>
                      </div>

                    </div>
                  </div>
                </div>
              )}

              {/* Tab 2: Datos Contractuales */}
              {dossierTab === 'contractuales' && (
                <div className="space-y-5 bg-slate-50 p-5 rounded-2xl border">
                  <h4 className="font-extrabold text-[#111827] border-b pb-2 flex items-center gap-1.5 text-xs text-indigo-950 uppercase">
                     📜 Datos Contractuales, Previsión y Salud
                  </h4>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-slate-500 text-[10.5px] mb-1 font-bold">Fecha Inicio Contrato Actual</label>
                      <input 
                        type="date" 
                        value={editWCurrentContractStartDate}
                        onChange={e => setEditWCurrentContractStartDate(e.target.value)}
                        className="w-full bg-white border border-slate-200 rounded-lg p-2 text-slate-900 font-bold text-xs"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-slate-500 text-[10.5px] mb-1 font-bold">Tipo Contrato Vigente</label>
                      <select 
                        value={editWContract} 
                        onChange={e => setEditWContract(e.target.value as any)}
                        className="w-full bg-white border border-slate-200 rounded-lg p-2 text-slate-900 font-bold text-xs h-9"
                      >
                        <option value="Indefinido">Indefinido</option>
                        <option value="Plazo Fijo">Plazo Fijo</option>
                        <option value="Honorarios">Honorarios</option>
                        <option value="Reemplazo">Reemplazo</option>
                      </select>
                    </div>
                  </div>

                  {/* Previsión (AFP & ISAPRE/Fonasa) */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 border-t pt-4">
                    <div>
                      <label className="block text-slate-500 text-[10.5px] mb-1 font-bold">Aseguradora de Fondo de Pensiones (AFP)</label>
                      <select 
                        value={editWAfp}
                        onChange={e => setEditWAfp(e.target.value)}
                        className="w-full bg-white border border-slate-200 rounded-lg p-2 text-slate-900 font-bold text-xs h-9"
                      >
                        <option value="Habitat">AFP Habitat</option>
                        <option value="Capital">AFP Capital</option>
                        <option value="Cuprum">AFP Cuprum</option>
                        <option value="Provida">AFP Provida</option>
                        <option value="PlanVital">AFP PlanVital</option>
                        <option value="Modelo">AFP Modelo</option>
                        <option value="Uno">AFP Uno</option>
                        <option value="No cotiza">No Cotiza (Pensionado/Otro)</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-slate-500 text-[10.5px] mb-1 font-bold">Previsión de Salud</label>
                      <select 
                        value={editWPrevisionSalud}
                        onChange={e => setEditWPrevisionSalud(e.target.value as any)}
                        className="w-full bg-white border border-slate-200 rounded-lg p-2 text-slate-900 font-bold text-xs h-9"
                      >
                        <option value="Fonasa">FONASA (Público)</option>
                        <option value="Isapre">ISAPRE (Privado)</option>
                        <option value="No registra">No Registra / Particular</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-slate-500 text-[10.5px] mb-1 font-bold">Nombre ISAPRE (Si aplica)</label>
                      <select 
                        disabled={editWPrevisionSalud !== 'Isapre'}
                        value={editWIsapreNombre}
                        onChange={e => setEditWIsapreNombre(e.target.value)}
                        className="w-full bg-white disabled:bg-slate-100 border border-slate-200 rounded-lg p-2 text-slate-900 font-bold text-xs h-9"
                      >
                        <option value="">-- Seleccione ISAPRE --</option>
                        <option value="Colmena">Isapre Colmena</option>
                        <option value="Consalud">Isapre Consalud</option>
                        <option value="Banmédica">Isapre Banmédica</option>
                        <option value="Vida Tres">Isapre Vida Tres</option>
                        <option value="Cruz Blanca">Isapre Cruz Blanca</option>
                        <option value="Nueva Masvida">Isapre Nueva Masvida</option>
                        <option value="Esencial">Isapre Esencial</option>
                        <option value="Isalud">Isapre Isalud</option>
                        <option value="Fundación">Isapre Fundación (Banco Estado)</option>
                        <option value="Cruz del Norte">Isapre Cruz del Norte</option>
                        <option value="Chuquicamata">Isapre Chuquicamata</option>
                        <option value="San Lorenzo">Isapre San Lorenzo</option>
                        <option value="Río Blanco">Isapre Río Blanco</option>
                        <option value="Fusat">Isapre Fusat</option>
                        <option value="Particular / Otro">Particular / Otro</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 border-t pt-4">
                    <div>
                      <label className="block text-slate-500 text-[10.5px] mb-1 font-bold">Caja de Compensación</label>
                      <select 
                        value={editWCajaCompensacion}
                        onChange={e => setEditWCajaCompensacion(e.target.value)}
                        className="w-full bg-white border border-slate-200 rounded-lg p-2 text-slate-900 font-bold text-xs h-9"
                      >
                        <option value="Los Andes">Caja Los Andes</option>
                        <option value="La Araucana">Caja La Araucana</option>
                        <option value="18 de Septiembre">Caja 18 de Septiembre</option>
                        <option value="Ninguna">Ninguna / No Adherido</option>
                      </select>
                    </div>

                    <div className="flex flex-col justify-end">
                      <label className="flex items-center gap-2 select-none cursor-pointer p-2.5 bg-white rounded-lg border">
                        <input 
                          type="checkbox" 
                          checked={editWDescuentosJudiciales}
                          onChange={e => setEditWDescuentosJudiciales(e.target.checked)}
                          className="w-4 h-4 accent-indigo-600 shrink-0 cursor-pointer"
                        />
                        <span className="font-bold text-slate-705 text-xs">Tiene Descuentos Judiciales (Pensión alimenticia, etc.)</span>
                      </label>
                    </div>
                  </div>

                  {editWDescuentosJudiciales && (
                    <div className="bg-amber-50 border border-amber-200 p-3.5 rounded-xl space-y-1">
                      <label className="block text-amber-900 text-[10px] font-bold">Detalle / Medida de Retención Judicial</label>
                      <textarea
                        value={editWDescuentosJudicialesDetalle}
                        onChange={e => setEditWDescuentosJudicialesDetalle(e.target.value)}
                        placeholder="Escriba el juzgado de familia de origen, porcentaje de retención, monto a transferir o beneficiario judicial..."
                        className="w-full bg-white border border-amber-300 rounded-lg p-2 text-xs text-slate-800 font-medium h-16 resize-none"
                      />
                    </div>
                  )}

                  {/* Historial de contratos anteriores */}
                  <div className="border-t pt-4 space-y-3">
                    <div className="flex justify-between items-center bg-white p-2 rounded-lg border">
                      <span className="font-extrabold text-slate-900 text-[11px] uppercase">📜 Historial de Contratos Anteriores, Reemplazo o Plazo Fijo</span>
                      <button
                        type="button"
                        onClick={() => setEditWContractHistory([
                          ...editWContractHistory, 
                          { id: `CH-${Date.now()}`, startDate: '', endDate: '', contractType: 'Plazo Fijo', terminationReason: 'Término de contrato' }
                        ])}
                        className="px-2 py-1 bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-[10px] rounded flex items-center gap-1 cursor-pointer transition-colors"
                      >
                        + Añadir Registro Histórico
                      </button>
                    </div>

                    {editWContractHistory.length === 0 ? (
                      <div className="p-4 border border-dashed rounded-lg text-center text-slate-400 italic text-xs bg-white">
                        No registra contratos anteriores en el expediente de ZenClass ERP. El contrato actual rige desde {editWCurrentContractStartDate || 'su fecha de alta'}.
                      </div>
                    ) : (
                      <div className="space-y-2 max-h-[180px] overflow-y-auto pr-1">
                        {editWContractHistory.map((hist, hIdx) => (
                          <div key={hist.id} className="bg-white p-3 border rounded-xl shadow-3xs space-y-2">
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                              <div>
                                <label className="block text-[9px] font-bold text-slate-400">Fecha Inicio</label>
                                <input 
                                  type="date" 
                                  value={hist.startDate}
                                  required
                                  onChange={e => {
                                    const updated = [...editWContractHistory];
                                    updated[hIdx].startDate = e.target.value;
                                    setEditWContractHistory(updated);
                                  }}
                                  className="w-full bg-slate-50 border p-1 rounded font-bold text-xs"
                                />
                              </div>
                              <div>
                                <label className="block text-[9px] font-bold text-slate-400">Fecha Término</label>
                                <input 
                                  type="date" 
                                  value={hist.endDate || ''}
                                  onChange={e => {
                                    const updated = [...editWContractHistory];
                                    updated[hIdx].endDate = e.target.value;
                                    setEditWContractHistory(updated);
                                  }}
                                  className="w-full bg-slate-50 border p-1 rounded font-bold text-xs"
                                />
                              </div>
                              <div>
                                <label className="block text-[9px] font-bold text-slate-400">Tipo Contrato</label>
                                <select 
                                  value={hist.contractType}
                                  onChange={e => {
                                    const updated = [...editWContractHistory];
                                    updated[hIdx].contractType = e.target.value as any;
                                    setEditWContractHistory(updated);
                                  }}
                                  className="w-full bg-slate-50 border p-1 rounded font-bold text-xs h-7"
                                >
                                  <option value="Indefinido">Indefinido</option>
                                  <option value="Plazo Fijo">Plazo Fijo</option>
                                  <option value="Honorarios">Honorarios</option>
                                  <option value="Reemplazo">Reemplazo</option>
                                </select>
                              </div>
                              <div className="flex items-center gap-1">
                                <div className="flex-grow">
                                  <label className="block text-[9px] font-bold text-slate-400">Causa Término / Detalle</label>
                                  <input 
                                    type="text" 
                                    value={hist.terminationReason || ''}
                                    placeholder="Ej: Término de periodo"
                                    onChange={e => {
                                      const updated = [...editWContractHistory];
                                      updated[hIdx].terminationReason = e.target.value;
                                      setEditWContractHistory(updated);
                                    }}
                                    className="w-full bg-slate-50 border p-1 rounded font-bold text-xs"
                                  />
                                </div>
                                <button
                                  type="button"
                                  onClick={() => setEditWContractHistory(editWContractHistory.filter(h => h.id !== hist.id))}
                                  className="p-1 hover:bg-rose-50 text-rose-500 rounded mt-4"
                                  title="Remover este contrato del historial"
                                >
                                  🗑️
                                </button>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Tab 3: Datos de Cuenta Bancaria */}
              {dossierTab === 'bancarios' && (
                <div className="space-y-4 bg-slate-50 p-5 rounded-2xl border">
                  <h4 className="font-extrabold text-[#111827] border-b pb-2 flex items-center gap-1.5 text-xs text-indigo-950 uppercase">
                     🏦 Datos de Cuenta Bancaria para Pago de Haberes
                  </h4>
                  <p className="text-[10px] text-slate-405 leading-tight">
                    Suministre los datos bancarios del trabajador para los procesos de nómina mensuales.
                  </p>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-white p-4 rounded-xl border">
                    <div>
                      <label className="block text-slate-500 text-[10.5px] mb-1 font-bold">Institución Bancaria (Banco)</label>
                      <select 
                        value={editWBankName}
                        onChange={e => setEditWBankName(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-205 rounded-lg p-2 text-slate-900 font-bold text-xs h-9"
                      >
                        {/* Bancos Tradicionales */}
                        <optgroup label="Bancos Tradicionales e Inst. Financieras">
                          <option value="Banco Estado">Banco Estado</option>
                          <option value="Banco de Chile">Banco de Chile / Edwards</option>
                          <option value="Banco Santander">Banco Santander</option>
                          <option value="Banco BCI">Banco BCI / TBanc</option>
                          <option value="Banco Itaú">Banco Itaú Chile</option>
                          <option value="Banco Scotiabank">Scotiabank Chile</option>
                          <option value="Banco Falabella">Banco Falabella</option>
                          <option value="Banco Ripley">Banco Ripley</option>
                          <option value="Banco Security">Banco Security</option>
                          <option value="Banco BICE">Banco BICE</option>
                          <option value="Banco Internacional">Banco Internacional</option>
                          <option value="Banco Consorcio">Banco Consorcio</option>
                          <option value="Coopeuch">Coopeuch</option>
                          <option value="HSBC Chile">HSBC Chile</option>
                          <option value="Caja Los Andes">Caja Los Andes</option>
                          <option value="Caja La Araucana">Caja La Araucana</option>
                          <option value="Caja 18 de Septiembre">Caja 18 de Septiembre</option>
                        </optgroup>
                        
                        {/* Cuentas Digitales y Prepago */}
                        <optgroup label="Cuentas Digitales y Tarjetas Prepago">
                          <option value="Mercado Pago">Mercado Pago (Digital / Prepago)</option>
                          <option value="Tenpo">Tenpo (Digital / Prepago)</option>
                          <option value="Tapp">Tapp de Caja Los Andes (Digital / Prepago)</option>
                          <option value="MACH">MACH de Banco Bci (Digital / Prepago)</option>
                          <option value="Chek">Chek de Banco Ripley (Digital / Prepago)</option>
                          <option value="Copec Pay">Copec Pay (Digital / Prepago)</option>
                          <option value="Superdigital">Superdigital de Santander (Digital / Prepago)</option>
                          <option value="Dale Coopeuch">Dale Coopeuch (Digital / Prepago)</option>
                          <option value="Prepago Los Héroes">Prepago Los Héroes (Digital / Prepago)</option>
                        </optgroup>
                      </select>
                    </div>

                    <div>
                      <label className="block text-slate-500 text-[10.5px] mb-1 font-bold">Tipo de Cuenta</label>
                      <select 
                        value={editWAccountType}
                        onChange={e => setEditWAccountType(e.target.value as any)}
                        className="w-full bg-slate-50 border border-slate-210 rounded-lg p-2 text-slate-900 font-bold text-xs h-9"
                      >
                        <option value="RUT">Cuenta RUT / CuentaVista (RUT)</option>
                        <option value="Corriente">Cuenta Corriente</option>
                        <option value="Vista">Cuenta Vista</option>
                        <option value="Ahorro">Cuenta de Ahorro</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-slate-500 text-[10.5px] mb-1 font-bold">Número de Cuenta</label>
                      <input 
                        type="text" 
                        value={editWAccountNumber}
                        onChange={e => setEditWAccountNumber(e.target.value)}
                        placeholder="Ej: 1234567890 o RUT sin guion"
                        className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-slate-900 font-mono font-bold text-xs"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Tab 4: Cargas Familiares */}
              {dossierTab === 'cargas' && (
                <div className="space-y-4 bg-slate-50 p-5 rounded-2xl border">
                  <div className="flex justify-between items-center border-b pb-2">
                    <h4 className="font-extrabold text-[#111827] flex items-center gap-1.5 text-xs text-indigo-950 uppercase">
                       👨+👩+👦 Cargas Familiares Autorizadas (IPS o C.C.A.F)
                    </h4>
                    <button
                      type="button"
                      onClick={() => setEditWCargasFamiliares([
                        ...editWCargasFamiliares,
                        { id: `CAR-${Date.now()}`, name: '', rut: '', relationship: 'Hijo' }
                      ])}
                      className="px-2.5 py-1 bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-[10.5px] rounded-lg cursor-pointer transition-colors"
                    >
                      + Añadir Carga Familiar
                    </button>
                  </div>
                  <p className="text-[10px] text-slate-500 leading-tight">
                    Agregue las cargas familiares del trabajador y suba los documentos justificativos correspondientes. Al descargarse, se obtendrán en el mismo formato subido.
                  </p>

                  {editWCargasFamiliares.length === 0 ? (
                    <div className="p-6 border border-dashed rounded-xl bg-white text-center text-slate-450 italic text-[11px]">
                      No registra cargas familiares activas. Haga clic en "+ Añadir Carga Familiar".
                    </div>
                  ) : (
                    <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1">
                      {editWCargasFamiliares.map((carga, cIdx) => (
                        <div key={carga.id} className="bg-white p-3.5 rounded-xl border space-y-3 shadow-3xs">
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-2 flex-wrap">
                            <div>
                              <label className="block text-[9.5px] font-bold text-slate-500">Nombre Carga Familiar</label>
                              <input 
                                type="text" 
                                value={carga.name}
                                required
                                onChange={e => {
                                  const updated = [...editWCargasFamiliares];
                                  updated[cIdx].name = e.target.value;
                                  setEditWCargasFamiliares(updated);
                                }}
                                className="w-full bg-slate-50 border p-1 rounded font-bold text-xs"
                              />
                            </div>
                            <div>
                              <label className="block text-[9.5px] font-bold text-slate-500">RUT de la Carga</label>
                              <input 
                                type="text" 
                                value={carga.rut}
                                required
                                onChange={e => {
                                  const updated = [...editWCargasFamiliares];
                                  updated[cIdx].rut = e.target.value.toUpperCase();
                                  setEditWCargasFamiliares(updated);
                                }}
                                className="w-full bg-slate-50 border p-1 rounded font-bold text-xs"
                              />
                            </div>
                            <div>
                              <label className="block text-[9.5px] font-bold text-slate-500">Parentesco / Relación</label>
                              <div className="flex items-center gap-1.5 h-7">
                                <select 
                                  value={carga.relationship}
                                  onChange={e => {
                                    const updated = [...editWCargasFamiliares];
                                    updated[cIdx].relationship = e.target.value;
                                    setEditWCargasFamiliares(updated);
                                  }}
                                  className="flex-grow bg-slate-50 border p-1 rounded font-bold text-xs h-7"
                                >
                                  <option value="Hijo">Hijo/a / Descendiente</option>
                                  <option value="Cónyuge">Cónyuge / Esposo/a</option>
                                  <option value="Conviviente">Conviviente Civil</option>
                                  <option value="Ascendiente">Ascendiente (Madre/Padre)</option>
                                  <option value="Otro">Otros</option>
                                </select>
                                <button
                                  type="button"
                                  onClick={() => setEditWCargasFamiliares(editWCargasFamiliares.filter(c => c.id !== carga.id))}
                                  className="p-1 hover:bg-rose-50 text-rose-500 rounded shrink-0"
                                >
                                  🗑️
                                </button>
                              </div>
                            </div>
                          </div>

                          {/* Subida de documentos justificativos de la carga */}
                          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 text-[10px] bg-slate-50 p-2 text-slate-800 rounded-lg border">
                            {carga.documentName ? (
                              <div className="flex items-center justify-between w-full">
                                <span className="text-slate-800 font-medium flex items-center gap-1">
                                  📄 Certificado Carga: <strong className="text-indigo-650 hover:underline cursor-pointer font-bold truncate block max-w-[200px]" onClick={() => {
                                    if (carga.documentUrl) {
                                      const link = document.createElement('a');
                                      link.href = carga.documentUrl;
                                      link.download = carga.documentName || 'documento_carga';
                                      document.body.appendChild(link);
                                      link.click();
                                      document.body.removeChild(link);
                                    }
                                  }} title="Descargar en formato original">{carga.documentName}</strong>
                                  <span className="text-[8.5px] text-slate-450">({carga.uploadedAt})</span>
                                </span>
                                
                                <button
                                  type="button"
                                  onClick={() => {
                                    const updated = [...editWCargasFamiliares];
                                    updated[cIdx].documentName = undefined;
                                    updated[cIdx].documentUrl = undefined;
                                    updated[cIdx].uploadedAt = undefined;
                                    setEditWCargasFamiliares(updated);
                                  }}
                                  className="text-rose-600 hover:text-rose-800 font-extrabold text-[9.5px] hover:bg-rose-100 px-1 rounded"
                                >
                                  Quitar Soporte
                                </button>
                              </div>
                            ) : (
                              <div className="flex justify-between items-center w-full">
                                <span className="text-slate-400 italic text-[9px]">⚠️ No cuenta con certificado de acreditación (Subir PDF/Certificado Nacimiento o CCAF)</span>
                                <button
                                  type="button"
                                  onClick={() => {
                                    const fileInput = document.createElement('input');
                                    fileInput.type = 'file';
                                    fileInput.accept = '.pdf,.doc,.docx,.png,.jpg,.jpeg,.zip';
                                    fileInput.onchange = (fEvent: any) => {
                                      const file = fEvent.target.files[0];
                                      if (!file) return;
                                      if (file.size > 4 * 1024 * 1024) {
                                        alert('Máximo 4MB permitido.');
                                        return;
                                      }
                                      const rdr = new FileReader();
                                      rdr.onload = () => {
                                        const updated = [...editWCargasFamiliares];
                                        updated[cIdx].documentName = file.name;
                                        updated[cIdx].documentUrl = rdr.result as string;
                                        updated[cIdx].uploadedAt = new Date().toISOString().split('T')[0];
                                        setEditWCargasFamiliares(updated);
                                      };
                                      rdr.readAsDataURL(file);
                                    };
                                    fileInput.click();
                                  }}
                                  className="px-2 py-0.5 bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold rounded text-[9.5px] cursor-pointer"
                                >
                                  ↑ Subir Soporte Original
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Tab 5: Liquidaciones de Sueldo */}
              {dossierTab === 'liquidaciones' && (
                <div className="space-y-4 bg-slate-50 p-5 rounded-2xl border">
                  <div className="flex justify-between items-center border-b pb-2">
                    <h4 className="font-extrabold text-indigo-900 flex items-center gap-1.5 text-xs text-indigo-950 uppercase">
                       💵 Liquidaciones Mensuales de Sueldo (Portal de Transparencia)
                    </h4>
                    
                    <button
                      type="button"
                      onClick={() => {
                        const fileInput = document.createElement('input');
                        fileInput.type = 'file';
                        fileInput.accept = '.pdf,.doc,.docx,.xls,.xlsx,.png,.jpg,.jpeg';
                        fileInput.onchange = (fEvent: any) => {
                          const file = fEvent.target.files[0];
                          if (!file) return;
                          const rdr = new FileReader();
                          rdr.onload = () => {
                            const defaultDescription = prompt('Escriba el período o nombre para esta liquidación de sueldo:', `Liquidación de Sueldo ${new Date().toLocaleString('es-CL', { month: 'long', year: 'numeric' })}`);
                            if (defaultDescription === null) return;
                            
                            const newSlObj = {
                              id: `PAY-${Date.now().toString().slice(-4)}`,
                              name: defaultDescription || file.name,
                              fileType: 'Liquidación de Sueldo',
                              uploadedAt: new Date().toISOString().split('T')[0],
                              content: rdr.result as string
                            };
                            setEditWPayrollFiles([...editWPayrollFiles, newSlObj]);
                            alert('✅ Liquidación indexada con éxito.');
                          };
                          rdr.readAsDataURL(file);
                        };
                        fileInput.click();
                      }}
                      className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-[10.5px] rounded-lg cursor-pointer transition-colors"
                    >
                      ↑ Subir Nueva Liquidación
                    </button>
                  </div>
                  <p className="text-[10px] text-slate-505 leading-tight">
                    Suba los comprobantes o liquidaciones firmadas por el trabajador. Estarán disponibles de inmediato para su posterior visualización o descarga en su formato nativo.
                  </p>

                  {editWPayrollFiles.length === 0 ? (
                    <div className="p-6 border border-dashed rounded-xl bg-white text-center text-slate-450 italic text-[11px]">
                      No registra liquidaciones de sueldo anteriores. Para subir el archivo pdf de remuneración haga clic en "↑ Subir Nueva Liquidación".
                    </div>
                  ) : (
                    <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1">
                      {editWPayrollFiles.map((pf) => (
                        <div key={pf.id} className="bg-white p-3 rounded-xl border flex justify-between items-center text-xs font-bold shadow-3xs">
                          <div className="flex items-center gap-2">
                            <span className="text-emerald-600 text-sm">💵</span>
                            <div>
                              <span className="text-slate-900 block font-extrabold">{pf.name}</span>
                              <span className="text-slate-400 text-[9.5px] font-mono font-medium block">Indexado el: {pf.uploadedAt}</span>
                            </div>
                          </div>
                          
                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                if (pf.content) {
                                  const link = document.createElement('a');
                                  link.href = pf.content;
                                  link.download = pf.name;
                                  document.body.appendChild(link);
                                  link.click();
                                  document.body.removeChild(link);
                                }
                              }}
                              className="px-2 py-1 bg-slate-100 hover:bg-slate-205 text-slate-705 rounded text-[10.5px]"
                            >
                              Descargar original
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setEditWPayrollFiles(editWPayrollFiles.filter(item => item.id !== pf.id));
                              }}
                              className="p-1 text-rose-500 hover:bg-rose-50 rounded"
                            >
                              🗑
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Tab 6: Req. Superintendencia & Anexos */}
              {dossierTab === 'expediente' && (
                <div className="space-y-4">
                    <div className="bg-slate-50 p-4 rounded-xl border space-y-3 text-slate-800">
                      <div className="flex justify-between items-center border-b pb-1">
                        <h4 className="font-extrabold text-slate-900 flex items-center gap-1.5 text-[11px]">
                          📋 Checklist de Antecedentes y Certificaciones Obligatorias
                        </h4>
                        <span className="text-[9px] bg-indigo-100 text-indigo-800 font-bold px-1.5 py-0.5 rounded-full select-none">
                          Colegio Configurable
                        </span>
                      </div>
                      
                      <p className="text-[10px] text-slate-500 leading-tight">
                        Seleccione el estado de entrega y suba el respaldo digital oficial para cada documento requerido según regulaciones de fiscalización de la Superintendencia de Educación.
                      </p>

                      <div className="space-y-2 max-h-[380px] overflow-y-auto pr-1">
                        {requiredDocsConfig.map((doc: any) => {
                          const status = editWRequiredDocumentsStatus[doc.key] || 'Pendiente';
                          const associatedFile = (selectedWorker.laborFiles || []).find((f: any) => f.fileType === doc.key);
                          
                          return (
                            <div key={doc.key} className="p-2.5 bg-white rounded-lg border border-slate-200 space-y-2 hover:border-indigo-200 transition-all shadow-3xs">
                              <div className="flex justify-between items-start gap-2">
                                <div>
                                  <span className="font-bold text-slate-800 text-[10.5px] block leading-tight">
                                    {doc.label} {doc.required && <strong className="text-rose-500" title="Requerido">*</strong>}
                                  </span>
                                </div>

                                <div className="flex items-center gap-1 shrink-0">
                                  {/* Pill Status Clickable */}
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const nextStatus = status === 'Pendiente' ? 'Entregado' : status === 'Entregado' ? 'No Aplica' : 'Pendiente';
                                      setEditWRequiredDocumentsStatus(prev => ({
                                        ...prev,
                                        [doc.key]: nextStatus
                                      }));
                                    }}
                                    className={`px-2 py-0.5 rounded text-[9px] font-black pointer-events-auto cursor-pointer select-none transition-colors ${
                                      status === 'Entregado' ? 'bg-emerald-100 text-emerald-800 border border-emerald-300' :
                                      status === 'No Aplica' ? 'bg-slate-100 text-slate-600 border border-slate-200' :
                                      'bg-amber-100 text-amber-800 border border-amber-300'
                                    }`}
                                  >
                                    {status.toUpperCase()}
                                  </button>
                                </div>
                              </div>

                              {/* File Responders & Direct Upload */}
                              <div className="flex items-center justify-between text-[10px] bg-slate-50 p-1.5 rounded border border-slate-100">
                                {associatedFile ? (
                                  <div className="flex items-center justify-between w-full">
                                    <span className="text-slate-700 font-medium truncate max-w-[200px] flex items-center gap-1">
                                      📥 <a href="#" onClick={(e) => { e.preventDefault(); downloadFileBlob(associatedFile); }} className="text-indigo-600 hover:underline font-bold truncate block" title="Haga clic para descargar este documento de inmediato">{associatedFile.name}</a>
                                    </span>
                                    <button
                                      type="button"
                                      onClick={() => handleDeleteLaborFile(associatedFile.id)}
                                      className="text-rose-600 hover:text-rose-800 font-extrabold text-[9.5px] px-1 hover:bg-rose-50 rounded"
                                    >
                                      Remover Archivo
                                    </button>
                                  </div>
                                ) : (
                                  <div className="flex justify-between items-center w-full">
                                    <span className="text-slate-400 italic text-[9.5px]">No se ha adjuntado archivo</span>
                                    <button
                                      type="button"
                                      onClick={() => simulateDocumentUpload(doc.key, doc.label)}
                                      className="px-2 py-0.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded text-[9.5px]"
                                    >
                                      ↑ Subir Archivo
                                    </button>
                                  </div>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* GENERAL ATTACHMENTS PORTAL */}
                    <div className="bg-slate-50 p-4 rounded-xl border space-y-3 text-slate-800">
                      <h4 className="font-extrabold text-slate-900 border-b pb-1 flex items-center gap-1.5 text-[11px]">
                         📁 Anexos y Otros Archivos Adicionales (Indexación Libre)
                      </h4>
                      
                      <div className="space-y-2">
                        <div className="flex gap-2 items-end">
                          <div className="flex-grow">
                            <label className="block text-slate-550 text-[10px] mb-0.5 font-bold">Descripción de Archivo Adicional</label>
                            <input 
                              type="text" 
                              value={newFileName}
                              onChange={e => setNewFileName(e.target.value)}
                              placeholder="Ej: Anexo Jornada Escolar Completa 2026, Capacitación Excel"
                              className="w-full bg-white border border-slate-200 rounded p-1.5 text-slate-900 font-bold h-7 mt-0 text-xs focus:outline-none focus:border-indigo-500"
                            />
                          </div>
                          <div>
                            <button
                              type="button"
                              onClick={() => handleAddLaborFile('Otros / Anexo')}
                              className="px-4 py-1.5 bg-slate-700 hover:bg-slate-800 text-white font-extrabold rounded-lg text-[10px] cursor-pointer"
                            >
                              📂 Indexar
                            </button>
                          </div>
                        </div>
                        
                        {/* Digital files repository list for arbitrary items */}
                        <div className="space-y-1.5 max-h-[100px] overflow-y-auto pt-1">
                          {selectedWorker.laborFiles?.filter((f: any) => !requiredDocsConfig.some((doc: any) => doc.key === f.fileType)).length === 0 ? (
                            <p className="text-slate-400 italic text-[10px] p-2 bg-white rounded border border-dashed text-center select-none">
                              No hay otros archivos de indexación libre.
                            </p>
                          ) : (
                            selectedWorker.laborFiles?.filter((f: any) => !requiredDocsConfig.some((doc: any) => doc.key === f.fileType)).map((f: any) => (
                              <div key={f.id} className="flex items-center justify-between p-2 bg-white border rounded shadow-3xs text-[11px] text-slate-800 font-bold">
                                <div className="flex items-center gap-1.5 text-slate-800 hover:text-indigo-700 transition-colors">
                                  <span className="text-emerald-600 text-sm">📋</span>
                                  <div>
                                    <strong className="text-slate-950 font-bold block cursor-pointer hover:underline" onClick={() => downloadFileBlob(f)} title="Haga clic para descargar este documento">{f.name}</strong>
                                    <span className="text-slate-400 font-mono text-[9px]">Registrado: {f.uploadedAt} (Libre)</span>
                                  </div>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteLaborFile(f.id)}
                                  className="text-rose-600 hover:text-rose-800 font-extrabold px-1.5 py-0.5 rounded hover:bg-rose-50 cursor-pointer text-[10px]"
                                >
                                  Eliminar
                                </button>
                              </div>
                            ))
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                )}

              {/* Actions Footer */}
              <div className="flex justify-end gap-2 border-t pt-4">
                {selectedWorker.role !== 'Director' && selectedWorker.role !== 'Sostenedor' && selectedWorker.email !== 'admin@zenclass.cl' && (
                  <button
                    type="button"
                    onClick={() => {
                      if (confirm('¿Está seguro de rescindir contrato y eliminar este funcionario del sistema ERP? El acceso será revocado de inmediato.')) {
                        onDeleteWorker(selectedWorker.id);
                        setSelectedWorker(null);
                      }
                    }}
                    className="px-4 py-2 bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold rounded-lg mr-auto text-xs cursor-pointer"
                  >
                    Rescindir Contrato (Eliminar)
                  </button>
                )}
                
                <button
                  type="button" onClick={() => setSelectedWorker(null)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-205 text-slate-705 font-bold rounded-lg cursor-pointer"
                >
                  Cerrar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-black rounded-lg cursor-pointer animate-none"
                >
                  Guardar Cambios Expediente
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* MODAL: CHOOSE SPECIAL GRANULAR PERMISSIONS PER-WORKER */}
      {permissionsWorker && (
        <div 
          className="fixed inset-0 bg-slate-950/50 flex items-center justify-center p-4 z-50 text-xs overflow-y-auto cursor-zoom-out animate-fade-in"
          onClick={() => setPermissionsWorker(null)}
        >
          <div 
            className="bg-white rounded-2xl w-full max-w-2xl shadow-xl overflow-hidden cursor-default border border-slate-200"
            onClick={e => e.stopPropagation()}
          >
            <div className="bg-indigo-900 text-white p-5 select-none flex justify-between items-center">
              <div>
                <span className="text-[10px] bg-indigo-850 px-2 py-0.5 rounded font-mono font-bold text-indigo-300 uppercase tracking-widest">
                  🛡️ Control de Accesos Modulares
                </span>
                <h3 className="text-sm font-extrabold mt-1">
                  Matriz Especial de Permisos por Trabajador
                </h3>
              </div>
              <button 
                type="button" 
                onClick={() => setPermissionsWorker(null)}
                className="text-indigo-200 hover:text-white transition-all cursor-pointer text-base font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveWorkerPermissions} className="p-5 space-y-4">
              <div className="bg-indigo-50/50 rounded-xl border border-indigo-100/50 p-4 flex items-center justify-between gap-3 select-none">
                <div className="space-y-0.5">
                  <h4 className="text-[11.5px] font-black text-slate-900">{permissionsWorker.name}</h4>
                  <p className="text-[10px] text-slate-500 font-mono">RUT: {permissionsWorker.rut} &bull; Email: {permissionsWorker.email}</p>
                </div>
                <div className="text-right">
                  <span className="bg-indigo-100 text-indigo-800 text-[9px] font-black uppercase px-2 py-0.5 rounded border border-indigo-150">
                    {permissionsWorker.position || permissionsWorker.role}
                  </span>
                </div>
              </div>

              <div className="space-y-0.5 select-none">
                <h4 className="font-extrabold text-slate-800 text-[10.5px]">🔐 Configuración de Permisos Modulares Opcionales</h4>
                <p className="text-slate-500 text-[10px] leading-snug">
                  Configura de forma dedicada e independiente los accesos de este trabajador para el establecimiento escolar.
                </p>
              </div>

              <div className="relative">
                <input
                  type="text"
                  placeholder="🔍 Buscar módulo o vista autorizada..."
                  className="w-full text-[11px] p-2 bg-slate-50 border border-slate-200 rounded-xl outline-hidden focus:border-indigo-500 font-medium font-sans"
                  value={searchModuleQuery}
                  onChange={(e) => setSearchModuleQuery(e.target.value)}
                />
              </div>

              <div className="space-y-3 max-h-[380px] overflow-y-auto pr-1">
                {[
                  { key: 'dashboard', label: '📊 Dashboard Ejecutivo' },
                  { key: 'matricula-lista', label: '📄 Directorio Estudiantes' },
                  { key: 'matricula-estadisticas', label: '📊 Estadísticas Estudiantiles' },
                  { key: 'colegio-config-cursos', label: '🏫 Configuración de Cursos' },
                  { key: 'matricula-importar', label: '📤 Importar o Exportar' },
                  { key: 'matricula-nueva', label: '➕ Nueva Matrícula' },
                  { key: 'school-certificates', label: '🖨️ Certificados Escolares' },
                  { key: 'attendance-calendar', label: '📅 Asistencia y Calendario' },
                  { key: 'access-control-qr', label: '🔒 Control de Accesos' },
                  { key: 'reportes', label: '📋 Reportes de Accesos' },
                  { key: 'credentials', label: '💳 Credenciales Escolares PVC' },
                  { key: 'justificativos', label: '📝 Justificativos Médicos' },
                  { key: 'comunicaciones', label: '✉️ Mensajes y comunicaciones' },
                  { key: 'librodigital', label: '📚 Libro de Clases (Respaldo)' },
                  { key: 'pie', label: '🧩 Integración PIE (Dec. 83)' },
                  { key: 'convivencia', label: '⚖️ Convivencia Escolar' },
                  { key: 'superintendencia', label: '🏛️ Rendición SISREC' },
                  { key: 'facturacion', label: '💵 Ingresos y Subvenciones' },
                  { key: 'access', label: '👥 Funcionarios y Accesos' },
                  { key: 'colegio-parametros', label: '📋 Ficha del Establecimiento' },
                  { key: 'colegio-dashboard-config', label: '⚙️ Configuración Dashboard' },
                  { key: 'colegio-calendario-escolar', label: '📅 Calendario Escolar' },
                  { key: 'horarios-config', label: '⏰ Horarios de Clases' },
                  { key: 'colegio-suscripcion', label: '💳 Suscripción ZenClass' },
                  { key: 'colegio-mensajeria', label: '✉️ Config. Mensajería' },
                  { key: 'colegio-control-acceso', label: '🔒 Config. Control de Acceso' },
                  { key: 'colegio-config-rrhh', label: '👥 Config. Recursos Humanos' },
                  { key: 'colegio-convivencia', label: '🤝 Config. Convivencia Escolar' },
                  { key: 'colegio-auditoria', label: '🕒 Historial y Auditoría' }
                ].filter(pm => 
                  pm.label.toLowerCase().includes(searchModuleQuery.toLowerCase()) ||
                  pm.key.toLowerCase().includes(searchModuleQuery.toLowerCase())
                ).map((pm) => {
                  const val = editPermModuleDetails[pm.key] || { visible: true, readonly: false, canEdit: true, canConfigure: true };
                  return (
                    <div key={pm.key} className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-2.5 hover:border-slate-350 transition-all">
                      <div className="flex justify-between items-center bg-white border-b -m-3 p-2.5 rounded-t-xl mb-1 select-none">
                        <span className="font-extrabold text-slate-900 text-[10.5px] uppercase tracking-wide">{pm.label}</span>
                        <span className={`text-[8.5px] font-black uppercase px-2 py-0.5 rounded ${val.visible ? 'bg-emerald-50 text-emerald-700 border border-emerald-250' : 'bg-rose-50 text-rose-600 border border-rose-150'}`}>
                          {val.visible ? 'Visible' : 'Oculto'}
                        </span>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-2 text-[10px] pt-1">
                        {/* Visible switch */}
                        <div className="flex items-center justify-between border-b pb-1.5 border-slate-200 font-bold">
                          <span className="text-slate-500">¿Ver módulo?</span>
                          <button
                            type="button"
                            onClick={() => {
                              const nextVal = !val.visible;
                              setEditPermModuleDetails(prev => ({
                                ...prev,
                                [pm.key]: { ...val, visible: nextVal }
                              }));
                            }}
                            className={`px-2 py-1 rounded text-[9px] font-black uppercase transition-all cursor-pointer ${
                              val.visible
                                ? 'bg-emerald-600 text-white shadow-3xs'
                                : 'bg-slate-200 text-slate-600'
                            }`}
                          >
                            {val.visible ? 'Sí' : 'No'}
                          </button>
                        </div>

                        {/* Readonly switch */}
                        <div className="flex items-center justify-between border-b pb-1.5 border-slate-200 font-bold">
                          <span className="text-slate-500">¿Solo Lectura?</span>
                          <button
                            type="button"
                            disabled={!val.visible}
                            onClick={() => {
                              const nextVal = !val.readonly;
                              setEditPermModuleDetails(prev => ({
                                ...prev,
                                [pm.key]: { ...val, readonly: nextVal, canEdit: nextVal ? false : val.canEdit }
                              }));
                            }}
                            className={`px-2 py-1 rounded text-[9px] font-black uppercase transition-all cursor-pointer ${
                              !val.visible
                                ? 'bg-slate-100 text-slate-300 cursor-not-allowed border-transparent'
                                : val.readonly
                                  ? 'bg-amber-500 text-white shadow-3xs'
                                  : 'bg-slate-200 text-slate-600'
                            }`}
                          >
                            {val.readonly ? 'Sí' : 'No'}
                          </button>
                        </div>

                        {/* canEdit switch */}
                        <div className="flex items-center justify-between font-bold">
                          <span className="text-slate-500">¿Permitir Editar?</span>
                          <button
                            type="button"
                            disabled={!val.visible || val.readonly}
                            onClick={() => {
                              const nextVal = !val.canEdit;
                              setEditPermModuleDetails(prev => ({
                                ...prev,
                                [pm.key]: { ...val, canEdit: nextVal }
                              }));
                            }}
                            className={`px-2 py-1 rounded text-[9px] font-black uppercase transition-all cursor-pointer ${
                              (!val.visible || val.readonly)
                                ? 'bg-slate-100 text-slate-300 cursor-not-allowed border-transparent'
                                : val.canEdit
                                  ? 'bg-indigo-600 text-white shadow-3xs'
                                  : 'bg-slate-200 text-slate-600'
                            }`}
                          >
                            {val.canEdit ? 'Sí' : 'No'}
                          </button>
                        </div>

                        {/* canConfigure switch */}
                        <div className="flex items-center justify-between font-bold">
                          <span className="text-slate-500">¿Configurar?</span>
                          <button
                            type="button"
                            disabled={!val.visible}
                            onClick={() => {
                              const nextVal = !val.canConfigure;
                              setEditPermModuleDetails(prev => ({
                                ...prev,
                                [pm.key]: { ...val, canConfigure: nextVal }
                              }));
                            }}
                            className={`px-2 py-1 rounded text-[9px] font-black uppercase transition-all cursor-pointer ${
                              !val.visible
                                ? 'bg-slate-100 text-slate-300 cursor-not-allowed border-transparent'
                                : val.canConfigure
                                  ? 'bg-indigo-650 text-white shadow-3xs'
                                  : 'bg-slate-200 text-slate-600'
                            }`}
                          >
                            {val.canConfigure ? 'Sí' : 'No'}
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="flex justify-end gap-2 border-t pt-4">
                <button
                  type="button" 
                  onClick={() => setPermissionsWorker(null)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-lg cursor-pointer text-xs"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-black rounded-lg cursor-pointer text-xs shadow-3xs"
                >
                  Guardar Permisos Trabajador
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
