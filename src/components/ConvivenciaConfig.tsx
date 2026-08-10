import React, { useState } from 'react';
import { 
  HeartHandshake, 
  Check, 
  Plus, 
  Trash2, 
  FileText, 
  UserCheck, 
  Users, 
  BookOpen, 
  Clock, 
  FileCheck, 
  Upload, 
  AlertTriangle, 
  Info, 
  Download 
} from 'lucide-react';
import { loadFromStorage, saveToStorage } from '../data';
import { 
  DEFAULT_PROTOCOLS, 
  DEFAULT_REGULATIONS, 
  DEFAULT_SANCTIONS, 
  DEFAULT_DERIVATIONS 
} from './convivenciaDefaults';

interface ConvivenciaConfigProps {
  workersList: any[];
  setWorkersList: (updater: any) => void;
  courses?: any[];
}

export default function ConvivenciaConfig({ workersList, setWorkersList, courses = [] }: ConvivenciaConfigProps) {
  // --- SUBTAB STEPPER STATE ---
  const [convivenciaActiveTab, setConvivenciaActiveTab] = useState<'versions-docs' | 'main-team' | 'support-teams' | 'catalogs' | 'deadlines-alerts'>('versions-docs');
  const [savedSuccessLabel, setSavedSuccessLabel] = useState(false);

  // --- VERSIONING STATES ---
  const [coexistenceVersions, setCoexistenceVersions] = useState<any[]>(() => {
    const stored = loadFromStorage<any[]>('school_convivencia_versions', []);
    if (stored.length === 0) {
      const firstVersion = {
        id: 'v_rice_original',
        name: 'Reglamento Original 2026-A',
        createdAt: new Date().toISOString(),
        protocols: loadFromStorage('school_convivencia_protocols', DEFAULT_PROTOCOLS),
        regulations: loadFromStorage('school_convivencia_regulations', DEFAULT_REGULATIONS),
        sanctions: loadFromStorage('school_convivencia_sanctions', DEFAULT_SANCTIONS),
        derivations: loadFromStorage('school_convivencia_derivations', DEFAULT_DERIVATIONS),
        deadlineDays: loadFromStorage('school_convivencia_deadline_days', 15),
        team: loadFromStorage('school_convivencia_team', {
          encargadoName: 'Viviana Cerda Muñoz',
          encargadoEmail: 'v.cerda.convivencia@establecimiento.cl',
          encargadoPhone: '+56 9 8472 1011',
          psicologoName: 'Ricardo Soto Pezo',
          psicologoEmail: 'r.soto.psicologo@establecimiento.cl',
          socialWorkerName: 'Magdalena Díaz Toro',
          socialWorkerEmail: 'm.diaz.social@establecimiento.cl'
        }),
        notifications: loadFromStorage('school_convivencia_notifications', {
          notifyDirectorOnVerySerious: true,
          notifyGuardianOnOpen: true,
          notifySostenedorOnCritical: false
        })
      };
      const list = [firstVersion];
      saveToStorage('school_convivencia_versions', list);
      return list;
    }
    return stored;
  });

  const [coexistenceActiveVersionId, setCoexistenceActiveVersionId] = useState<string>(() => {
    return loadFromStorage('school_convivencia_active_version_id', 'v_rice_original');
  });

  const [newVersionNameInput, setNewVersionNameInput] = useState('');

  // --- CORE SYSTEM STATES ---
  const [coexistenceProtocols, setCoexistenceProtocols] = useState<string[]>(() => 
    loadFromStorage('school_convivencia_protocols', DEFAULT_PROTOCOLS)
  );
  const [coexistenceRegulations, setCoexistenceRegulations] = useState<string[]>(() => 
    loadFromStorage('school_convivencia_regulations', DEFAULT_REGULATIONS)
  );
  const [coexistenceSanctions, setCoexistenceSanctions] = useState<string[]>(() => 
    loadFromStorage('school_convivencia_sanctions', DEFAULT_SANCTIONS)
  );
  const [coexistenceDerivations, setCoexistenceDerivations] = useState<string[]>(() => 
    loadFromStorage('school_convivencia_derivations', DEFAULT_DERIVATIONS)
  );
  const [coexistenceDeadlineDays, setCoexistenceDeadlineDays] = useState<number>(() => 
    loadFromStorage('school_convivencia_deadline_days', 15)
  );
  const [coexistenceTeam, setCoexistenceTeam] = useState<any>(() => 
    loadFromStorage('school_convivencia_team', {
      encargadoName: 'Viviana Cerda Muñoz',
      encargadoEmail: 'v.cerda.convivencia@establecimiento.cl',
      encargadoPhone: '+56 9 8472 1011',
      psicologoName: 'Ricardo Soto Pezo',
      psicologoEmail: 'r.soto.psicologo@establecimiento.cl',
      socialWorkerName: 'Magdalena Díaz Toro',
      socialWorkerEmail: 'm.diaz.social@establecimiento.cl'
    })
  );
  const [coexistenceNotifications, setCoexistenceNotifications] = useState<any>(() => 
    loadFromStorage('school_convivencia_notifications', {
      notifyDirectorOnVerySerious: true,
      notifyGuardianOnOpen: true,
      notifySostenedorOnCritical: false
    })
  );

  // --- INTEGRATED SPLIT PIE TEAMS ---
  const [pieTeams, setPieTeams] = useState<any[]>(() => {
    const defaultTeams = [
      {
        id: 'pie_team_1',
        name: 'Equipo PIE Educación Básica',
        encargadoName: 'Viviana Cerda Muñoz',
        encargadoEmail: 'v.cerda.convivencia@establecimiento.cl',
        encargadoPhone: '+56 9 8472 1011',
        psicologoName: 'Ricardo Soto Pezo',
        psicologoEmail: 'r.soto.psicologo@establecimiento.cl',
        socialWorkerName: 'Magdalena Díaz Toro',
        socialWorkerEmail: 'm.diaz.social@establecimiento.cl',
        courses: ['1º Básico A', '2º Básico A', '3º Básico A', '4º Básico A', '5º Básico A', '6º Básico A', '7º Básico A', '8º Básico A'],
        jornadas: ['Mañana', 'Completa'],
        modalities: ['Básica', 'Pre-Básica'],
        isActive: true
      },
      {
        id: 'pie_team_2',
        name: 'Equipo PIE Educación Media',
        encargadoName: 'Viviana Cerda Muñoz',
        encargadoEmail: 'v.cerda.convivencia@establecimiento.cl',
        encargadoPhone: '+56 9 8472 1011',
        psicologoName: 'Claudia Godoy Pinto',
        psicologoEmail: 'c.godoy.psicologa@establecimiento.cl',
        socialWorkerName: 'Magdalena Díaz Toro',
        socialWorkerEmail: 'm.diaz.social@establecimiento.cl',
        courses: ['1º Medio A', '2º Medio A', '3º Medio A', '4º Medio A'],
        jornadas: ['Tarde', 'Completa'],
        modalities: ['Media'],
        isActive: true
      }
    ];
    return loadFromStorage<any[]>('school_convivencia_pie_teams', defaultTeams);
  });

  const [isEditingPieTeamId, setIsEditingPieTeamId] = useState<string | null>(null);
  const [pieTeamName, setPieTeamName] = useState('');
  const [pieTeamEncargadoName, setPieTeamEncargadoName] = useState('');
  const [pieTeamEncargadoEmail, setPieTeamEncargadoEmail] = useState('');
  const [pieTeamEncargadoPhone, setPieTeamEncargadoPhone] = useState('');
  const [pieTeamPsicologoName, setPieTeamPsicologoName] = useState('');
  const [pieTeamPsicologoEmail, setPieTeamPsicologoEmail] = useState('');
  const [pieTeamSocialWorkerName, setPieTeamSocialWorkerName] = useState('');
  const [pieTeamSocialWorkerEmail, setPieTeamSocialWorkerEmail] = useState('');
  const [pieTeamCourses, setPieTeamCourses] = useState<string[]>([]);
  const [pieTeamJornadas, setPieTeamJornadas] = useState<string[]>([]);
  const [pieTeamModalities, setPieTeamModalities] = useState<string[]>([]);

  const [quickProfName, setQuickProfName] = useState('');
  const [quickProfRut, setQuickProfRut] = useState('');
  const [quickProfEmail, setQuickProfEmail] = useState('');
  const [quickProfPhone, setQuickProfPhone] = useState('');
  const [quickProfRole, setQuickProfRole] = useState<'Coordinador' | 'Psicología' | 'Asistencia Social' | 'Orientador' | 'Apoyo Familiar'>('Psicología');

  // --- PDF DOCUMENTS STATE ---
  const [coexistenceDocs, setCoexistenceDocs] = useState<any[]>(() => {
    const defaultDocs = [
      {
        id: 'doc_rice_2026',
        name: 'Reglamento Interno de Convivencia Escolar (RICE) - Oficial 2026',
        category: 'Reglamento Interno (RICE)',
        fileName: 'RICE_Establecimiento_Oficial_2026.pdf',
        fileSize: '3.4 MB',
        uploadDate: '2026-03-01T12:00:00.000Z',
        isActive: true,
        validityStartDate: '2026-03-01',
        deactivationReason: ''
      },
      {
        id: 'doc_bullying_v1',
        name: 'Protocolo de Prevención y Actuación ante Acoso Escolar (Bullying)',
        category: 'Protocolo de Convivencia',
        fileName: 'Protocolo_Acoso_Escolar_Ley_20536.pdf',
        fileSize: '1.8 MB',
        uploadDate: '2026-03-01T09:30:00.000Z',
        isActive: true,
        validityStartDate: '2026-03-01',
        deactivationReason: ''
      },
      {
        id: 'doc_ciber_v1',
        name: 'Protocolo de Seguridad Escolar y Ciberacoso Educativo',
        category: 'Protocolo de Ciberacoso',
        fileName: 'Protocolo_Seguridad_Ciberacoso_Digital.pdf',
        fileSize: '2.1 MB',
        uploadDate: '2026-03-01T14:45:00.000Z',
        isActive: true,
        validityStartDate: '2026-03-01',
        deactivationReason: ''
      }
    ];
    return loadFromStorage<any[]>('school_convivencia_pdfs', defaultDocs);
  });

  const [deactivatingDocId, setDeactivatingDocId] = useState<string | null>(null);
  const [deactivationMotive, setDeactivationMotive] = useState('');
  const [replacementValidityStartDate, setReplacementValidityStartDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [replacementFileName, setReplacementFileName] = useState('');
  const [replacementFileSize, setReplacementFileSize] = useState('');
  const [replacementFileTitle, setReplacementFileTitle] = useState('');
  const [replacementDragActive, setReplacementDragActive] = useState(false);

  const [newGeneralDocName, setNewGeneralDocName] = useState('');
  const [newGeneralDocCategory, setNewGeneralDocCategory] = useState('Reglamento Interno (RICE)');
  const [newGeneralDocValidityDate, setNewGeneralDocValidityDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [newGeneralDocFileName, setNewGeneralDocFileName] = useState('');
  const [newGeneralDocFileSize, setNewGeneralDocFileSize] = useState('');
  const [generalDocDragActive, setGeneralDocDragActive] = useState(false);

  const [newProtocol, setNewProtocol] = useState('');
  const [newRegulation, setNewRegulation] = useState('');
  const [newSanction, setNewSanction] = useState('');
  const [newDerivation, setNewDerivation] = useState('');
  const [configActiveTab, setConfigActiveTab] = useState<'protocols' | 'regulations' | 'sanctions' | 'derivations'>('protocols');

  // --- ACTIONS ---
  const selectAndLoadVersion = (versionId: string) => {
    const version = coexistenceVersions.find(v => v.id === versionId);
    if (version) {
      setCoexistenceActiveVersionId(versionId);
      saveToStorage('school_convivencia_active_version_id', versionId);
      
      setCoexistenceProtocols(version.protocols);
      setCoexistenceRegulations(version.regulations);
      setCoexistenceSanctions(version.sanctions);
      setCoexistenceDerivations(version.derivations);
      setCoexistenceDeadlineDays(version.deadlineDays);
      setCoexistenceTeam(version.team);
      setCoexistenceNotifications(version.notifications);

      saveToStorage('school_convivencia_protocols', version.protocols);
      saveToStorage('school_convivencia_regulations', version.regulations);
      saveToStorage('school_convivencia_sanctions', version.sanctions);
      saveToStorage('school_convivencia_derivations', version.derivations);
      saveToStorage('school_convivencia_deadline_days', version.deadlineDays);
      saveToStorage('school_convivencia_team', version.team);
      saveToStorage('school_convivencia_notifications', version.notifications);
    }
  };

  const handleCreateNewVersion = (name: string) => {
    if (!name.trim()) return;
    const newId = 'v_' + Date.now();
    const newVersion = {
      id: newId,
      name: name.trim(),
      createdAt: new Date().toISOString(),
      protocols: [...coexistenceProtocols],
      regulations: [...coexistenceRegulations],
      sanctions: [...coexistenceSanctions],
      derivations: [...coexistenceDerivations],
      deadlineDays: coexistenceDeadlineDays,
      team: { ...coexistenceTeam },
      notifications: { ...coexistenceNotifications }
    };

    const updated = [...coexistenceVersions, newVersion];
    setCoexistenceVersions(updated);
    saveToStorage('school_convivencia_versions', updated);
    setCoexistenceActiveVersionId(newId);
    saveToStorage('school_convivencia_active_version_id', newId);
    setNewVersionNameInput('');
    alert(`✓ Se ha respaldado y creado la versión "${name.trim()}".`);
  };

  const handleDeleteVersion = (versionId: string) => {
    if (versionId === coexistenceActiveVersionId) {
      alert("⚠️ No puedes eliminar la versión activa.");
      return;
    }
    if (coexistenceVersions.length <= 1) {
      alert("⚠️ Debe existir al menos una versión.");
      return;
    }
    const version = coexistenceVersions.find(v => v.id === versionId);
    if (!version) return;
    if (confirm(`¿Eliminar la versión "${version.name}" permanentemente?`)) {
      const updated = coexistenceVersions.filter(v => v.id !== versionId);
      setCoexistenceVersions(updated);
      saveToStorage('school_convivencia_versions', updated);
    }
  };

  // Drag and drop processing
  const handleReplacementDrag = (e: React.DragEvent) => {
    e.preventDefault();
    setReplacementDragActive(e.type === "dragenter" || e.type === "dragover");
  };

  const processReplacementFile = (file: File) => {
    if (!file.name.toLowerCase().endsWith('.pdf')) {
      alert("⚠️ Solo se permiten PDFs.");
      return;
    }
    setReplacementFileName(file.name);
    setReplacementFileSize(`${(file.size / (1024 * 1024)).toFixed(1)} MB`);
    setReplacementFileTitle(file.name.replace(/\.[^/.]+$/, "").replace(/[_-]/g, " "));
  };

  const handleReplacementDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setReplacementDragActive(false);
    if (e.dataTransfer.files?.[0]) processReplacementFile(e.dataTransfer.files[0]);
  };

  const handleReplacementFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.[0]) processReplacementFile(e.target.files[0]);
  };

  const handleExecuteDeactivationAndReplacement = (e: React.FormEvent) => {
    e.preventDefault();
    if (!deactivatingDocId || !deactivationMotive.trim() || !replacementFileName) {
      alert("⚠️ Complete todos los campos obligatorios y suba un PDF.");
      return;
    }
    const previousDoc = coexistenceDocs.find(d => d.id === deactivatingDocId);
    if (!previousDoc) return;

    const updatedDocs = coexistenceDocs.map(d => {
      if (d.id === deactivatingDocId) {
        return {
          ...d,
          isActive: false,
          deactivationReason: deactivationMotive.trim(),
          deactivatedAt: new Date().toISOString()
        };
      }
      return d;
    });

    const newDocObj = {
      id: 'doc_' + Date.now(),
      name: replacementFileTitle.trim(),
      category: previousDoc.category,
      fileName: replacementFileName,
      fileSize: replacementFileSize || '1.5 MB',
      uploadDate: new Date().toISOString(),
      isActive: true,
      validityStartDate: replacementValidityStartDate,
      deactivationReason: ''
    };

    const finalDocsList = [...updatedDocs, newDocObj];
    setCoexistenceDocs(finalDocsList);
    saveToStorage('school_convivencia_pdfs', finalDocsList);

    setDeactivatingDocId(null);
    setDeactivationMotive('');
    setReplacementFileName('');
    setReplacementFileSize('');
    setReplacementFileTitle('');
    alert(`✓ Reemplazo completado. El nuevo documento vigente es "${newDocObj.name}".`);
  };

  const handleGeneralDrag = (e: React.DragEvent) => {
    e.preventDefault();
    setGeneralDocDragActive(e.type === "dragenter" || e.type === "dragover");
  };

  const processGeneralFile = (file: File) => {
    if (!file.name.toLowerCase().endsWith('.pdf')) {
      alert("⚠️ Solo se permiten PDFs.");
      return;
    }
    setNewGeneralDocFileName(file.name);
    setNewGeneralDocFileSize(`${(file.size / (1024 * 1024)).toFixed(1)} MB`);
    if (!newGeneralDocName) {
      setNewGeneralDocName(file.name.replace(/\.[^/.]+$/, "").replace(/[_-]/g, " "));
    }
  };

  const handleGeneralDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setGeneralDocDragActive(false);
    if (e.dataTransfer.files?.[0]) processGeneralFile(e.dataTransfer.files[0]);
  };

  const handleGeneralFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.[0]) processGeneralFile(e.target.files[0]);
  };

  const handleAddGeneralDoc = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGeneralDocName.trim() || !newGeneralDocFileName) {
      alert("⚠️ Titule el documento y suba un PDF.");
      return;
    }

    const newDocObj = {
      id: 'doc_gen_' + Date.now(),
      name: newGeneralDocName.trim(),
      category: newGeneralDocCategory,
      fileName: newGeneralDocFileName,
      fileSize: newGeneralDocFileSize || '1.0 MB',
      uploadDate: new Date().toISOString(),
      isActive: true,
      validityStartDate: newGeneralDocValidityDate,
      deactivationReason: ''
    };

    const finalDocsList = [...coexistenceDocs, newDocObj];
    setCoexistenceDocs(finalDocsList);
    saveToStorage('school_convivencia_pdfs', finalDocsList);

    setNewGeneralDocName('');
    setNewGeneralDocFileName('');
    setNewGeneralDocFileSize('');
    alert(`✓ Documento "${newDocObj.name}" registrado correctamente.`);
  };

  // Quick professional creation
  const handleCreateQuickProfessional = () => {
    if (!quickProfName.trim() || !quickProfRut.trim()) {
      alert("⚠️ RUT y Nombre Completo son requeridos.");
      return;
    }
    const duplicate = workersList.find((w: any) => w.rut === quickProfRut.trim());
    if (duplicate) {
      alert(`⚠️ Ya existe un funcionario con el RUT ${quickProfRut.trim()}.`);
      return;
    }

    const newWorkerId = 'worker_q_' + Date.now();
    let newUserRole = 'Convivencia';
    let newPosition = 'Integrante de Convivencia';

    if (quickProfRole === 'Coordinador') {
      newUserRole = 'Coordinador PIE';
      newPosition = 'Coordinador(a) de Convivencia y PIE';
    } else if (quickProfRole === 'Psicología') {
      newUserRole = 'EspecialistaPIE';
      newPosition = 'Psicólogo(a) de Convivencia';
    } else if (quickProfRole === 'Asistencia Social') {
      newPosition = 'Asistente Social / Apoyo Familiar';
    } else if (quickProfRole === 'Orientador') {
      newPosition = 'Orientador(a) Escolar';
    } else if (quickProfRole === 'Apoyo Familiar') {
      newPosition = 'Apoyo Familiar Especialista';
    }

    const newWorkerRecord = {
      id: newWorkerId,
      rut: quickProfRut.trim(),
      name: quickProfName.trim(),
      email: quickProfEmail.trim() || `${quickProfName.toLowerCase().trim().replace(/\s+/g, '.')}@establecimiento.cl`,
      phone: quickProfPhone.trim() || '+56 9 ' + Math.floor(10000000 + Math.random() * 90000000),
      role: newUserRole,
      status: 'Activo',
      salary: 1350000,
      hireDate: new Date().toISOString().split('T')[0],
      department: 'Apoyo Psicosocial',
      workerType: 'Asistente',
      position: newPosition,
      isPieParticipant: true,
      weeklyHours: 44,
      contractType: 'Indefinido'
    };

    setWorkersList((prev: any[]) => [...prev, newWorkerRecord]);

    if (quickProfRole === 'Coordinador') {
      setPieTeamEncargadoName(newWorkerRecord.name);
      setPieTeamEncargadoEmail(newWorkerRecord.email);
    } else if (quickProfRole === 'Psicología') {
      setPieTeamPsicologoName(newWorkerRecord.name);
      setPieTeamPsicologoEmail(newWorkerRecord.email);
    } else if (quickProfRole === 'Asistencia Social') {
      setPieTeamSocialWorkerName(newWorkerRecord.name);
      setPieTeamSocialWorkerEmail(newWorkerRecord.email);
    }

    setQuickProfName('');
    setQuickProfRut('');
    setQuickProfEmail('');
    setQuickProfPhone('');
    alert(`✓ Profesional ${newWorkerRecord.name} registrado en Recursos Humanos y asignado temporalmente.`);
  };

  // Save PIE Team
  const handleSavePieTeam = () => {
    if (!pieTeamName.trim()) {
      alert("⚠️ Ingrese el nombre del Equipo de Convivencia.");
      return;
    }
    if (isEditingPieTeamId) {
      const updated = pieTeams.map(team => {
        if (team.id === isEditingPieTeamId) {
          return {
            ...team,
            name: pieTeamName,
            encargadoName: pieTeamEncargadoName,
            encargadoEmail: pieTeamEncargadoEmail,
            encargadoPhone: pieTeamEncargadoPhone,
            psicologoName: pieTeamPsicologoName,
            psicologoEmail: pieTeamPsicologoEmail,
            socialWorkerName: pieTeamSocialWorkerName,
            socialWorkerEmail: pieTeamSocialWorkerEmail,
            courses: pieTeamCourses,
            jornadas: pieTeamJornadas,
            modalities: pieTeamModalities
          };
        }
        return team;
      });
      setPieTeams(updated);
      saveToStorage('school_convivencia_pie_teams', updated);
      setIsEditingPieTeamId(null);
      alert("✓ Equipo de Convivencia actualizado correctamente.");
    } else {
      const newTeam = {
        id: 'pie_team_' + Date.now(),
        name: pieTeamName,
        encargadoName: pieTeamEncargadoName,
        encargadoEmail: pieTeamEncargadoEmail,
        encargadoPhone: pieTeamEncargadoPhone,
        psicologoName: pieTeamPsicologoName,
        psicologoEmail: pieTeamPsicologoEmail,
        socialWorkerName: pieTeamSocialWorkerName,
        socialWorkerEmail: pieTeamSocialWorkerEmail,
        courses: pieTeamCourses,
        jornadas: pieTeamJornadas,
        modalities: pieTeamModalities,
        isActive: true
      };
      const updated = [...pieTeams, newTeam];
      setPieTeams(updated);
      saveToStorage('school_convivencia_pie_teams', updated);
      alert("✓ Nuevo Equipo de Convivencia registrado.");
    }
    resetPieTeamForm();
  };

  const resetPieTeamForm = () => {
    setIsEditingPieTeamId(null);
    setPieTeamName('');
    setPieTeamEncargadoName('');
    setPieTeamEncargadoEmail('');
    setPieTeamEncargadoPhone('');
    setPieTeamPsicologoName('');
    setPieTeamPsicologoEmail('');
    setPieTeamSocialWorkerName('');
    setPieTeamSocialWorkerEmail('');
    setPieTeamCourses([]);
    setPieTeamJornadas([]);
    setPieTeamModalities([]);
  };

  const handleEditPieTeamClick = (team: any) => {
    setIsEditingPieTeamId(team.id);
    setPieTeamName(team.name);
    setPieTeamEncargadoName(team.encargadoName || '');
    setPieTeamEncargadoEmail(team.encargadoEmail || '');
    setPieTeamEncargadoPhone(team.encargadoPhone || '');
    setPieTeamPsicologoName(team.psicologoName || '');
    setPieTeamPsicologoEmail(team.psicologoEmail || '');
    setPieTeamSocialWorkerName(team.socialWorkerName || '');
    setPieTeamSocialWorkerEmail(team.socialWorkerEmail || '');
    setPieTeamCourses(team.courses || []);
    setPieTeamJornadas(team.jornadas || []);
    setPieTeamModalities(team.modalities || []);
  };

  const handleDeletePieTeam = (teamId: string) => {
    if (confirm("¿Desea eliminar este equipo definitivamente?")) {
      const updated = pieTeams.filter(t => t.id !== teamId);
      setPieTeams(updated);
      saveToStorage('school_convivencia_pie_teams', updated);
    }
  };

  // --- SAVE WHOLE MODULE CONFIG ---
  const handleSaveConvivenciaConfigGlobal = () => {
    saveToStorage('school_convivencia_protocols', coexistenceProtocols);
    saveToStorage('school_convivencia_regulations', coexistenceRegulations);
    saveToStorage('school_convivencia_sanctions', coexistenceSanctions);
    saveToStorage('school_convivencia_derivations', coexistenceDerivations);
    saveToStorage('school_convivencia_deadline_days', coexistenceDeadlineDays);
    saveToStorage('school_convivencia_team', coexistenceTeam);
    saveToStorage('school_convivencia_notifications', coexistenceNotifications);
    saveToStorage('school_convivencia_pie_teams', pieTeams);

    // Sync into active version
    const updatedVersions = coexistenceVersions.map(v => {
      if (v.id === coexistenceActiveVersionId) {
        return {
          ...v,
          protocols: coexistenceProtocols,
          regulations: coexistenceRegulations,
          sanctions: coexistenceSanctions,
          derivations: coexistenceDerivations,
          deadlineDays: coexistenceDeadlineDays,
          team: coexistenceTeam,
          notifications: coexistenceNotifications,
          pieTeams: pieTeams
        };
      }
      return v;
    });
    setCoexistenceVersions(updatedVersions);
    saveToStorage('school_convivencia_versions', updatedVersions);

    setSavedSuccessLabel(true);
    setTimeout(() => setSavedSuccessLabel(false), 3000);
    alert("✓ Todos los cambios de Convivencia Escolar han sido grabados y aplicados.");
  };

  return (
    <div className="space-y-6 text-left" id="configuracion-convivencia-panel">
      {/* Header Card */}
      <div className="bg-slate-100 border border-violet-200 border-l-4 border-l-violet-600 rounded-2xl p-6 space-y-4 shadow-xs text-slate-800">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="text-[11px] font-black tracking-wider text-rose-700 uppercase bg-rose-50 px-2.5 py-1 rounded border border-rose-200">
              🤝 Gestión de Clima Interno & Ley 20.536
            </span>
            <h3 className="text-xl font-black flex items-center gap-2 mt-2 leading-none text-slate-900">
              <HeartHandshake className="w-5.5 h-5.5 text-rose-600" />
              Módulo de Configuración Integral de Convivencia Escolar
            </h3>
            <p className="text-slate-600 text-xs max-w-2xl">
              Configure los equipos profesionales responsables, las plantillas del Reglamento Interno de Convivencia Escolar (RICE), plazos de respuesta legal y flujos automáticos de alertas a apoderados y autoridades.
            </p>
          </div>
          {savedSuccessLabel && (
            <span className="text-xs bg-emerald-500 text-slate-950 font-extrabold px-3 py-1.5 rounded-lg animate-pulse flex items-center gap-1 shrink-0">
              <Check className="w-4 h-4" /> Configuración Guardada
            </span>
          )}
        </div>
      </div>

      {/* Stepper / Sub-tab Navigation */}
      <div className="bg-slate-100 rounded-2xl p-1.5 border border-slate-200">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2">
          {[
            { id: 'versions-docs', label: 'RICE y Versiones', icon: FileText, desc: 'Reglamentos & PDFs', emoji: '📄' },
            { id: 'main-team', label: 'Equipo Principal', icon: UserCheck, desc: 'Profesionales Ley 20.536', emoji: '👤' },
            { id: 'support-teams', label: 'Equipos de Apoyo', icon: Users, desc: 'PIE & RRHH Coordinados', emoji: '👥' },
            { id: 'catalogs', label: 'Catálogos RICE', icon: BookOpen, desc: 'Protocolos y Sanciones', emoji: '📚' },
            { id: 'deadlines-alerts', label: 'Plazos y Alertas', icon: Clock, desc: 'SLAs de Respuesta', emoji: '⏱️' }
          ].map(tab => {
            const isActive = convivenciaActiveTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setConvivenciaActiveTab(tab.id as any)}
                className={`flex items-center justify-start gap-3 py-3 px-4 rounded-xl font-extrabold text-xs transition-all cursor-pointer border ${
                  isActive
                    ? 'bg-white text-indigo-950 shadow-sm border-slate-200/80 font-black'
                    : 'border-transparent text-slate-600 hover:text-slate-900 hover:bg-white/50'
                }`}
              >
                <span className="text-base select-none shrink-0">{tab.emoji}</span>
                <div className="text-left min-w-0">
                  <span className="block leading-none font-black truncate text-[11px]">{tab.label}</span>
                  <span className="block text-[9px] text-slate-450 font-medium mt-1.5 truncate">{tab.desc}</span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* ACTIVE STEP COMPONENT BODY */}
      <div className="space-y-6">
        
        {/* STEP 1: REGLAMENTOS Y VERSIONES */}
        {convivenciaActiveTab === 'versions-docs' && (
          <div className="space-y-6 animate-fade-in">
            <div className="p-4 bg-indigo-50 border border-indigo-100 rounded-2xl flex items-start gap-3 text-xs">
              <Info className="w-5 h-5 text-indigo-600 shrink-0 mt-0.5" />
              <div>
                <h5 className="font-extrabold text-indigo-950">Gestión de Documentación y Control de Cambios</h5>
                <p className="text-slate-600">
                  Suba el Reglamento Interno (RICE) oficial de la institución y controle sus versiones históricas. El sistema mantiene archivados de forma inalterable los reglamentos anteriores para resguardar la legalidad de las sanciones aplicadas en el pasado.
                </p>
              </div>
            </div>

            {/* VERSION CONTROL */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4 shadow-3xs text-slate-800">
              <div className="border-b pb-3 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <h4 className="font-extrabold text-slate-900 text-sm flex items-center gap-1.5">
                    📁 Control de Versiones del Reglamento RICE y Catálogos
                  </h4>
                  <p className="text-[11px] text-slate-400 mt-1">
                    Cambie o respalde de forma íntegra los catálogos y plazos de la institución.
                  </p>
                </div>
                <span className="text-[11px] font-bold text-indigo-700 bg-indigo-50 border border-indigo-150 px-2.5 py-1 rounded-full shrink-0">
                  Versión Vigente: {(coexistenceVersions.find(v => v.id === coexistenceActiveVersionId)?.name) || 'Reglamento Original 2026-A'}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3">
                  <span className="font-bold text-slate-700 block text-[11px] uppercase tracking-wide">🔄 Cambiar o Restaurar Versión</span>
                  <p className="text-slate-500 leading-normal text-[11px]">
                    Seleccione cuál de todas las versiones archivadas del RICE desea usar para los nuevos incidentes y mediaciones:
                  </p>
                  <select
                    value={coexistenceActiveVersionId || ''}
                    onChange={e => selectAndLoadVersion(e.target.value)}
                    className="w-full bg-white border border-slate-300 rounded-lg p-2 font-bold text-slate-800 outline-none cursor-pointer"
                  >
                    {coexistenceVersions.map(v => (
                      <option key={v.id} value={v.id}>
                        {v.name} (Creada: {new Date(v.createdAt).toLocaleDateString('es-CL')}) {v.id === coexistenceActiveVersionId ? '⭐ [ACTIVA]' : ''}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3 justify-between flex flex-col">
                  <div>
                    <span className="font-bold text-slate-700 block text-[11px] uppercase tracking-wide">💾 Respaldar y Crear Nueva Versión</span>
                    <p className="text-slate-500 leading-normal text-[11px]">
                      Clona de forma preventiva la versión activa para crear un nuevo respaldo independiente.
                    </p>
                  </div>
                  <div className="flex gap-2 items-center">
                    <input
                      type="text"
                      placeholder="Ej: Reglamento RICE 2026 - Versión Modificada"
                      value={newVersionNameInput}
                      onChange={e => setNewVersionNameInput(e.target.value)}
                      className="flex-1 bg-white border border-slate-350 p-2 rounded-lg text-xs font-semibold focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => handleCreateNewVersion(newVersionNameInput)}
                      className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold p-2 px-4 rounded-lg flex items-center gap-1 text-xs whitespace-nowrap cursor-pointer"
                    >
                      <Plus className="w-4 h-4" /> Clonar y Respaldar
                    </button>
                  </div>

                  {coexistenceVersions.length > 1 && (
                    <div className="pt-2 border-t border-slate-200">
                      <span className="font-bold text-slate-500 block text-[10px] uppercase mb-1">Eliminar versiones no utilizadas:</span>
                      <div className="flex flex-wrap gap-1">
                        {coexistenceVersions.map(v => (
                          v.id !== coexistenceActiveVersionId && (
                            <button
                              key={v.id}
                              type="button"
                              onClick={() => handleDeleteVersion(v.id)}
                              className="text-[9px] bg-white text-rose-600 hover:bg-rose-50 border border-slate-200 px-2 py-0.5 rounded-lg cursor-pointer"
                            >
                              ✕ {v.name}
                            </button>
                          )
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* SECCIÓN DOCUMENTOS PDF OFICIALES */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-6 shadow-3xs text-slate-800">
              <h4 className="font-extrabold text-slate-900 text-sm border-b pb-3 flex items-center gap-1.5">
                📄 Repositorio de Documentos, Protocolos y Reglamentos Oficiales (PDF)
              </h4>

              {/* MANDATORY REPLACEMENT INTERACTIVE FORM */}
              {deactivatingDocId && (
                <div className="bg-rose-50 border border-rose-200 p-5 rounded-xl space-y-4 animate-slide-in">
                  <div className="flex items-start gap-2 text-rose-800">
                    <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                    <div>
                      <h5 className="font-bold text-xs uppercase tracking-wider text-rose-900">⚠️ Reemplazo Obligatorio de Documento</h5>
                      <p className="text-[11px] text-slate-600 mt-1">
                        Para desactivar <strong>"{coexistenceDocs.find(d => d.id === deactivatingDocId)?.name}"</strong>, debe subir la nueva versión oficial reemplazante junto con la justificación y fecha de vigencia.
                      </p>
                    </div>
                  </div>

                  <form onSubmit={handleExecuteDeactivationAndReplacement} className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                    <div className="space-y-3">
                      <div>
                        <label className="block text-slate-700 font-bold mb-1">📝 Motivo del Cambio / Desactivación (Obligatorio)</label>
                        <textarea
                          rows={2}
                          required
                          value={deactivationMotive}
                          onChange={e => setDeactivationMotive(e.target.value)}
                          placeholder="Ej: Modificación del protocolo según circular ministerial 2026..."
                          className="w-full bg-white border border-slate-300 p-2 rounded-lg text-xs"
                        />
                      </div>
                      <div>
                        <label className="block text-slate-700 font-bold mb-1">Título del Nuevo Documento</label>
                        <input
                          type="text"
                          required
                          value={replacementFileTitle}
                          onChange={e => setReplacementFileTitle(e.target.value)}
                          placeholder="Ej: Reglamento RICE Versión 2026-B"
                          className="w-full bg-white border border-slate-300 p-2 rounded-lg text-xs"
                        />
                      </div>
                      <div>
                        <label className="block text-slate-700 font-bold mb-1">Vigencia del Nuevo Documento</label>
                        <input
                          type="date"
                          required
                          value={replacementValidityStartDate}
                          onChange={e => setReplacementValidityStartDate(e.target.value)}
                          className="w-full bg-white border border-slate-300 p-2 rounded-lg text-xs"
                        />
                      </div>
                    </div>

                    <div className="flex flex-col justify-between space-y-3">
                      <div>
                        <label className="block text-slate-700 font-bold mb-1">Cargar Archivo PDF Oficial</label>
                        <div
                          onDragEnter={handleReplacementDrag}
                          onDragOver={handleReplacementDrag}
                          onDragLeave={handleReplacementDrag}
                          onDrop={handleReplacementDrop}
                          className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer ${
                            replacementDragActive 
                              ? 'border-indigo-500 bg-indigo-50 text-indigo-700' 
                              : replacementFileName 
                                ? 'border-emerald-500 bg-emerald-50/15 text-emerald-800 font-bold'
                                : 'border-slate-300 hover:border-indigo-400 hover:bg-slate-50 text-slate-500'
                          }`}
                        >
                          <input
                            type="file"
                            id="replacement-pdf-file-input"
                            className="hidden"
                            accept=".pdf"
                            onChange={handleReplacementFileSelect}
                          />
                          <label htmlFor="replacement-pdf-file-input" className="cursor-pointer block space-y-1.5">
                            <Upload className="w-6 h-6 mx-auto text-indigo-500" />
                            <span className="text-[11px] block truncate">
                              {replacementFileName ? `✓ ${replacementFileName} (${replacementFileSize})` : 'Arrastre aquí nuevo PDF o búsquelo'}
                            </span>
                          </label>
                        </div>
                      </div>

                      <div className="flex gap-2 justify-end">
                        <button
                          type="button"
                          onClick={() => setDeactivatingDocId(null)}
                          className="bg-white border border-slate-300 hover:bg-slate-150 px-4 py-2 rounded-xl text-xs font-bold cursor-pointer"
                        >
                          Cancelar
                        </button>
                        <button
                          type="submit"
                          className="bg-rose-600 hover:bg-rose-700 text-white font-extrabold px-5 py-2 rounded-xl text-xs cursor-pointer"
                        >
                          ✓ Confirmar y Reemplazar
                        </button>
                      </div>
                    </div>
                  </form>
                </div>
              )}

              {/* GENERAL UPLOAD */}
              {!deactivatingDocId && (
                <details className="bg-slate-50 border border-slate-200 rounded-xl overflow-hidden group">
                  <summary className="bg-slate-100 p-3.5 px-4 font-bold text-xs text-slate-750 flex justify-between items-center cursor-pointer select-none">
                    <span>📥 Subir / Registrar Nuevo Documento o Protocolo sin Reemplazo</span>
                    <span className="text-indigo-650 font-bold group-open:hidden text-[10px]">[Expandir]</span>
                    <span className="text-slate-500 font-bold hidden group-open:inline text-[10px]">[Cerrar]</span>
                  </summary>

                  <form onSubmit={handleAddGeneralDoc} className="p-4 grid grid-cols-1 md:grid-cols-2 gap-4 text-xs border-t bg-white">
                    <div className="space-y-3">
                      <div>
                        <label className="block text-slate-700 font-bold mb-1">Nombre Descriptivo del Documento</label>
                        <input
                          type="text"
                          required
                          value={newGeneralDocName}
                          onChange={e => setNewGeneralDocName(e.target.value)}
                          placeholder="Ej: Protocolo de Apoyo de Salud Mental"
                          className="w-full bg-white border border-slate-300 p-2 rounded-lg text-xs"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="block text-slate-700 font-bold mb-1">Categoría</label>
                          <select
                            value={newGeneralDocCategory}
                            onChange={e => setNewGeneralDocCategory(e.target.value)}
                            className="w-full bg-white border border-slate-300 p-2 rounded-lg text-xs font-semibold text-slate-800"
                          >
                            <option value="Reglamento Interno (RICE)">Reglamento Interno (RICE)</option>
                            <option value="Protocolo de Convivencia">Protocolo de Convivencia</option>
                            <option value="Protocolo de Ciberacoso">Protocolo de Ciberacoso</option>
                            <option value="Protocolo de Sustancias">Protocolo de Sustancias</option>
                            <option value="Otro Documento RICE">Otro Documento RICE</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-slate-700 font-bold mb-1">Inicio de Vigencia</label>
                          <input
                            type="date"
                            required
                            value={newGeneralDocValidityDate}
                            onChange={e => setNewGeneralDocValidityDate(e.target.value)}
                            className="w-full bg-white border border-slate-300 p-2 rounded-lg text-xs font-semibold text-slate-800"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col justify-between space-y-3">
                      <div>
                        <label className="block text-slate-700 font-bold mb-1">Archivo PDF</label>
                        <div
                          onDragEnter={handleGeneralDrag}
                          onDragOver={handleGeneralDrag}
                          onDragLeave={handleGeneralDrag}
                          onDrop={handleGeneralDrop}
                          className={`border-2 border-dashed rounded-xl p-5 text-center cursor-pointer ${
                            generalDocDragActive 
                              ? 'border-indigo-500 bg-indigo-50 text-indigo-700' 
                              : newGeneralDocFileName 
                                ? 'border-emerald-500 bg-emerald-50/15 text-emerald-800 font-bold'
                                : 'border-slate-300 hover:border-indigo-400 hover:bg-slate-50 text-slate-500'
                          }`}
                        >
                          <input
                            type="file"
                            id="general-pdf-file-input"
                            className="hidden"
                            accept=".pdf"
                            onChange={handleGeneralFileSelect}
                          />
                          <label htmlFor="general-pdf-file-input" className="cursor-pointer block space-y-1">
                            <Upload className="w-5 h-5 mx-auto text-slate-400" />
                            <span className="text-[11px] block truncate">
                              {newGeneralDocFileName ? `✓ ${newGeneralDocFileName} (${newGeneralDocFileSize})` : 'Arrastre PDF aquí o búsquelo'}
                            </span>
                          </label>
                        </div>
                      </div>
                      <div className="text-right">
                        <button
                          type="submit"
                          className="bg-indigo-650 hover:bg-indigo-700 text-white font-extrabold px-5 py-2 rounded-xl text-xs cursor-pointer"
                        >
                          ✓ Registrar e Incorporar Documento
                        </button>
                      </div>
                    </div>
                  </form>
                </details>
              )}

              {/* LIST OF REGISTERED DOCUMENTS */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs pt-1">
                {coexistenceDocs.map(doc => (
                  <div
                    key={doc.id}
                    className={`border rounded-xl p-4 flex flex-col justify-between gap-3 ${
                      doc.isActive ? 'bg-white border-slate-200 hover:shadow-2xs' : 'bg-slate-50 border-slate-100 opacity-70'
                    }`}
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-[9.5px] font-black uppercase text-indigo-700 bg-indigo-50 border border-indigo-150 px-2 py-0.5 rounded-md">
                          {doc.category}
                        </span>
                        <span className={`text-[9px] font-extrabold px-2 py-0.5 rounded-full ${
                          doc.isActive ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                        }`}>
                          {doc.isActive ? '● VIGENTE' : '● HISTÓRICO / BAJA'}
                        </span>
                      </div>

                      <h5 className="font-extrabold text-slate-900 text-xs leading-snug">{doc.name}</h5>

                      <div className="grid grid-cols-2 gap-2 text-[10px] text-slate-500 font-semibold">
                        <div>
                          <span className="block text-slate-400 text-[8.5px] uppercase">F. Subida</span>
                          <span className="text-slate-700">📅 {new Date(doc.uploadDate).toLocaleDateString('es-CL')}</span>
                        </div>
                        <div>
                          <span className="block text-slate-400 text-[8.5px] uppercase">Vigencia</span>
                          <span className="text-slate-700">⏱️ {new Date(doc.validityStartDate + 'T12:00:00').toLocaleDateString('es-CL')}</span>
                        </div>
                      </div>

                      <div className="p-2 bg-slate-100 rounded-lg border border-slate-200 flex items-center justify-between text-[10px] font-mono">
                        <span className="truncate flex items-center gap-1">
                          <FileText className="w-4 h-4 text-indigo-600 shrink-0" />
                          <strong className="text-slate-900 truncate">{doc.fileName}</strong>
                          <span className="text-slate-400">({doc.fileSize})</span>
                        </span>
                        <button
                          type="button"
                          onClick={() => alert(`Descargando "${doc.fileName}"`)}
                          className="text-indigo-600 hover:text-indigo-800 p-1 cursor-pointer"
                        >
                          <Download className="w-4 h-4" />
                        </button>
                      </div>

                      {!doc.isActive && doc.deactivationReason && (
                        <div className="p-2 bg-rose-50/50 border border-rose-100 rounded-lg text-[10.5px] text-slate-600">
                          <strong className="text-rose-800 block text-[9px] uppercase">Justificación de Baja:</strong>
                          "{doc.deactivationReason}"
                        </div>
                      )}
                    </div>

                    {doc.isActive && (
                      <div className="pt-2 border-t border-slate-100 text-right">
                        <button
                          type="button"
                          onClick={() => {
                            setDeactivatingDocId(doc.id);
                            setDeactivationMotive('');
                            setReplacementFileName('');
                            setReplacementFileTitle(`Reemplazo de ${doc.name}`);
                          }}
                          className="bg-rose-50 hover:bg-rose-100 border border-slate-200 text-rose-700 font-extrabold px-3 py-1.5 rounded-lg text-[10px] cursor-pointer"
                        >
                          ❌ Desactivar y Reemplazar
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* STEP 2: MAIN TEAM */}
        {convivenciaActiveTab === 'main-team' && (
          <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4 shadow-3xs text-slate-800 animate-fade-in text-xs">
            <h4 className="font-extrabold text-slate-900 text-sm border-b pb-3 flex items-center gap-1.5 text-rose-900">
              👥 Equipo Titular de Convivencia Escolar
            </h4>
            <div className="space-y-4 font-sans text-slate-700">
              <div className="p-4 bg-rose-50/25 border border-rose-100 rounded-xl space-y-3">
                <span className="font-extrabold text-rose-900 text-[11px] uppercase tracking-wide block">🎖️ Encargado(a) de Convivencia (Obligatorio Ley 20.536)</span>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-slate-500 font-bold mb-1">Nombre Completo</label>
                    <input
                      type="text"
                      required
                      value={coexistenceTeam.encargadoName}
                      onChange={e => setCoexistenceTeam({ ...coexistenceTeam, encargadoName: e.target.value })}
                      className="w-full bg-white border border-slate-200 rounded-lg p-2 font-semibold text-xs focus:ring-1 focus:ring-rose-500 outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-500 font-bold mb-1">Correo Electrónico</label>
                    <input
                      type="email"
                      required
                      value={coexistenceTeam.encargadoEmail}
                      onChange={e => setCoexistenceTeam({ ...coexistenceTeam, encargadoEmail: e.target.value })}
                      className="w-full bg-white border border-slate-200 rounded-lg p-2 font-semibold text-xs focus:ring-1 focus:ring-rose-500 outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-500 font-bold mb-1">Fono de Contacto</label>
                    <input
                      type="text"
                      required
                      value={coexistenceTeam.encargadoPhone}
                      onChange={e => setCoexistenceTeam({ ...coexistenceTeam, encargadoPhone: e.target.value })}
                      className="w-full bg-white border border-slate-200 rounded-lg p-2 font-semibold text-xs focus:ring-1 focus:ring-rose-500 outline-none"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-2.5">
                  <span className="font-bold text-slate-700 block text-[11px] uppercase tracking-wide">🧠 Psicólogo(a) u Orientador(a)</span>
                  <div className="space-y-2">
                    <div>
                      <label className="block text-slate-500 font-bold mb-0.5">Nombre Completo</label>
                      <input
                        type="text"
                        required
                        value={coexistenceTeam.psicologoName}
                        onChange={e => setCoexistenceTeam({ ...coexistenceTeam, psicologoName: e.target.value })}
                        className="w-full bg-white border border-slate-200 rounded-lg p-2 font-semibold text-xs focus:ring-1 focus:ring-rose-500 outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-slate-505 font-bold mb-0.5">Correo de Derivación</label>
                      <input
                        type="email"
                        required
                        value={coexistenceTeam.psicologoEmail}
                        onChange={e => setCoexistenceTeam({ ...coexistenceTeam, psicologoEmail: e.target.value })}
                        className="w-full bg-white border border-slate-200 rounded-lg p-2 font-semibold text-xs focus:ring-1 focus:ring-rose-500 outline-none"
                      />
                    </div>
                  </div>
                </div>

                <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-2.5">
                  <span className="font-bold text-slate-700 block text-[11px] uppercase tracking-wide">🤝 Asistente Social / Apoyo Familiar</span>
                  <div className="space-y-2">
                    <div>
                      <label className="block text-slate-505 font-bold mb-0.5">Nombre Completo</label>
                      <input
                        type="text"
                        required
                        value={coexistenceTeam.socialWorkerName}
                        onChange={e => setCoexistenceTeam({ ...coexistenceTeam, socialWorkerName: e.target.value })}
                        className="w-full bg-white border border-slate-200 rounded-lg p-2 font-semibold text-xs focus:ring-1 focus:ring-rose-500 outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-slate-505 font-bold mb-0.5">Correo de Derivación</label>
                      <input
                        type="email"
                        required
                        value={coexistenceTeam.socialWorkerEmail}
                        onChange={e => setCoexistenceTeam({ ...coexistenceTeam, socialWorkerEmail: e.target.value })}
                        className="w-full bg-white border border-slate-200 rounded-lg p-2 font-semibold text-xs focus:ring-1 focus:ring-rose-500 outline-none"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* STEP 3: EQUIPOS DE APOYO / PIE */}
        {convivenciaActiveTab === 'support-teams' && (
          <div className="space-y-6 animate-fade-in text-xs text-slate-800">
            <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-6 shadow-3xs">
              <div className="border-b pb-3 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                  <h4 className="font-extrabold text-[#991b1b] text-sm uppercase tracking-wide">👥 Equipos y Células PIE / Convivencia</h4>
                  <p className="text-[11px] text-slate-400 mt-1">Gestione las asignaciones por ciclos escolares y jornadas de atención.</p>
                </div>
                <button
                  type="button"
                  onClick={resetPieTeamForm}
                  className="text-[10px] bg-rose-50 hover:bg-rose-100 text-rose-700 font-extrabold px-3 py-1.5 rounded-lg border border-rose-200 cursor-pointer font-sans"
                >
                  ➕ Crear Nuevo Equipo
                </button>
              </div>

              {/* Grid of Teams */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {pieTeams.map((team: any) => (
                  <div key={team.id} className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-3 flex flex-col justify-between">
                    <div className="space-y-2">
                      <div className="flex items-start justify-between gap-1.5">
                        <span className="font-extrabold text-slate-900 text-xs flex items-center gap-1">🛡️ {team.name}</span>
                        <span className="text-[9px] px-1.5 py-0.5 rounded font-black bg-emerald-100 text-emerald-800 uppercase">Activo</span>
                      </div>
                      
                      <div className="text-[10.5px] text-slate-600 bg-white p-3 rounded-lg border border-slate-200 space-y-1.5 font-semibold">
                        <div><strong className="text-slate-400 text-[10px]">Coordinador:</strong> <span className="text-slate-800 font-extrabold">{team.encargadoName}</span></div>
                        <div><strong className="text-slate-400 text-[10px]">Psicólogo(a):</strong> <span className="text-slate-800 font-extrabold">{team.psicologoName}</span></div>
                        <div><strong className="text-slate-400 text-[10px]">Asistente:</strong> <span className="text-slate-800 font-extrabold">{team.socialWorkerName}</span></div>
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5 text-[9.5px] text-slate-500 font-bold">
                        <span className="bg-slate-200 text-slate-700 px-1 py-0.5 rounded uppercase">Cursos:</span>
                        {(() => {
                          const validCourses = team.courses?.filter((c: string) => courses.some((rc: any) => rc.name === c)) || [];
                          return validCourses.length > 0 ? validCourses.map((c: string) => (
                            <span key={c} className="bg-white border px-1 rounded-sm">{c}</span>
                          )) : <span className="text-slate-400 italic">Ningún curso asignado</span>;
                        })()}
                      </div>
                    </div>

                    <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                      <button
                        type="button"
                        onClick={() => handleEditPieTeamClick(team)}
                        className="text-[10px] text-indigo-700 hover:text-indigo-900 hover:bg-indigo-50 font-bold px-2 py-1 rounded cursor-pointer"
                      >
                        ✏️ Editar Miembros
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeletePieTeam(team.id)}
                        className="text-[10px] text-rose-600 hover:text-rose-800 hover:bg-rose-50 font-bold px-2 py-1 rounded cursor-pointer"
                      >
                        🗑️ Eliminar
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Quick Professional Registration Ficha */}
              <div className="p-4 bg-indigo-50 border border-indigo-150 rounded-xl space-y-3">
                <span className="font-extrabold text-indigo-950 text-xs block uppercase">👤 Alta de Nuevo Profesional en Recursos Humanos</span>
                <p className="text-[10px] text-indigo-700 leading-normal font-semibold">
                  Cree de forma rápida la ficha laboral. Se agregará directamente como funcionario activo del establecimiento en Recursos Humanos y estará disponible para sus equipos.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 bg-white p-3 rounded-lg border border-indigo-100">
                  <div>
                    <label className="block text-slate-600 font-extrabold mb-1 text-[9px] uppercase">RUT / C.I. *</label>
                    <input
                      type="text"
                      value={quickProfRut}
                      onChange={e => setQuickProfRut(e.target.value)}
                      placeholder="Ej: 19.876.543-K"
                      className="w-full bg-slate-50 border border-slate-300 rounded p-1.5 font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-600 font-extrabold mb-1 text-[9px] uppercase">Nombre Completo *</label>
                    <input
                      type="text"
                      value={quickProfName}
                      onChange={e => setQuickProfName(e.target.value)}
                      placeholder="Patricia Ruiz"
                      className="w-full bg-slate-50 border border-slate-300 rounded p-1.5 font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-600 font-extrabold mb-1 text-[9px] uppercase">Cargo / Función *</label>
                    <select
                      value={quickProfRole}
                      onChange={e => setQuickProfRole(e.target.value as any)}
                      className="w-full bg-slate-50 border border-indigo-200 rounded p-1.5 font-bold text-indigo-950"
                    >
                      <option value="Coordinador">🛡️ Coordinador Principal</option>
                      <option value="Psicología">🧠 Psicólogo(a)</option>
                      <option value="Asistencia Social">👥 Asistente Social</option>
                      <option value="Orientador">📖 Orientador Escolar</option>
                      <option value="Apoyo Familiar">🏠 Apoyo Familiar</option>
                    </select>
                  </div>
                  <div className="flex items-end">
                    <button
                      type="button"
                      onClick={handleCreateQuickProfessional}
                      className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-[10px] py-2 px-3 rounded-lg transition-colors cursor-pointer"
                    >
                      ✓ Alta e Integrar en RRHH
                    </button>
                  </div>
                </div>
              </div>

              {/* Form to create/edit Team */}
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-4">
                <span className="text-xs font-black uppercase text-indigo-950 block border-b pb-2">
                  {isEditingPieTeamId ? `📝 Editar Equipo: ${pieTeamName}` : '➕ Registrar Nuevo Equipo de Convivencia'}
                </span>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-3">
                    <div>
                      <label className="block font-bold mb-1">Nombre del Módulo o Equipo PIE</label>
                      <input
                        type="text"
                        value={pieTeamName}
                        onChange={e => setPieTeamName(e.target.value)}
                        placeholder="Ej: Equipo PIE Segundo Ciclo"
                        className="w-full bg-white border border-slate-300 p-2 rounded-lg text-xs font-semibold"
                      />
                    </div>

                    <fieldset className="border border-slate-200 rounded-xl p-3 bg-white space-y-2">
                      <legend className="text-[10px] font-black text-indigo-900 px-1 uppercase tracking-wide">👤 Coordinador(a) / Encargado(a)</legend>
                      <select
                        onChange={e => {
                          const matched = workersList.find((w: any) => w.id === e.target.value);
                          if (matched) {
                            setPieTeamEncargadoName(matched.name);
                            setPieTeamEncargadoEmail(matched.email);
                          }
                        }}
                        className="w-full bg-slate-50 border rounded p-1 text-[11px] font-bold text-slate-800"
                        defaultValue=""
                      >
                        <option value="">-- Seleccionar de Recursos Humanos --</option>
                        {workersList.filter(w => w.status === 'Activo').map(w => (
                          <option key={w.id} value={w.id}>👤 {w.name} ({w.position || 'Funcionario'})</option>
                        ))}
                      </select>
                      <input
                        type="text"
                        value={pieTeamEncargadoName}
                        onChange={e => setPieTeamEncargadoName(e.target.value)}
                        placeholder="Nombre Coordinador"
                        className="w-full bg-slate-50 border p-1 text-xs"
                      />
                    </fieldset>

                    <fieldset className="border border-slate-200 rounded-xl p-3 bg-white space-y-2">
                      <legend className="text-[10px] font-black text-indigo-900 px-1 uppercase tracking-wide">🧠 Psicólogo(a)</legend>
                      <select
                        onChange={e => {
                          const matched = workersList.find((w: any) => w.id === e.target.value);
                          if (matched) {
                            setPieTeamPsicologoName(matched.name);
                            setPieTeamPsicologoEmail(matched.email);
                          }
                        }}
                        className="w-full bg-slate-50 border rounded p-1 text-[11px] font-bold text-slate-800"
                        defaultValue=""
                      >
                        <option value="">-- Seleccionar de Recursos Humanos --</option>
                        {workersList.filter(w => w.status === 'Activo').map(w => (
                          <option key={w.id} value={w.id}>👤 {w.name} ({w.position || 'Especialista'})</option>
                        ))}
                      </select>
                      <input
                        type="text"
                        value={pieTeamPsicologoName}
                        onChange={e => setPieTeamPsicologoName(e.target.value)}
                        placeholder="Nombre Psicólogo"
                        className="w-full bg-slate-50 border p-1 text-xs"
                      />
                    </fieldset>
                  </div>

                  <div className="space-y-3 flex flex-col justify-between">
                    <div className="bg-white border rounded-xl p-3 space-y-2">
                      <span className="text-[10px] font-black text-indigo-900 block uppercase">🏫 Cursos Integrados Asignados</span>
                      <div className="grid grid-cols-2 gap-1 text-[10px] max-h-36 overflow-y-auto">
                        {courses.length === 0 ? (
                          <span className="text-[10px] text-slate-400 italic col-span-2">No hay cursos creados.</span>
                        ) : (
                          courses.map((course: any) => {
                            const c = course.name;
                            const isSelected = pieTeamCourses.includes(c);
                            return (
                              <label key={course.id || c} className="flex items-center gap-1.5 cursor-pointer bg-slate-50 px-2 py-1 rounded hover:bg-rose-50 select-none">
                                <input
                                  type="checkbox"
                                  checked={isSelected}
                                  onChange={() => {
                                    setPieTeamCourses(isSelected ? pieTeamCourses.filter(curr => curr !== c) : [...pieTeamCourses, c]);
                                  }}
                                  className="rounded border-slate-300 text-rose-600 h-3.5 w-3.5 cursor-pointer"
                                />
                                <span>{c}</span>
                              </label>
                            );
                          })
                        )}
                      </div>
                    </div>

                    <div className="pt-2 flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={resetPieTeamForm}
                        className="bg-slate-200 text-slate-700 px-3 py-2 rounded-lg font-extrabold cursor-pointer text-xs"
                      >
                        Limpiar
                      </button>
                      <button
                        type="button"
                        onClick={handleSavePieTeam}
                        className="bg-indigo-650 hover:bg-indigo-700 text-white font-extrabold px-4 py-2 rounded-lg cursor-pointer text-xs"
                      >
                        {isEditingPieTeamId ? '🔄 Actualizar Equipo' : '💾 Guardar Equipo'}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* STEP 4: CATALOGS */}
        {convivenciaActiveTab === 'catalogs' && (
          <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4 shadow-3xs text-slate-800 animate-fade-in text-xs">
            <h4 className="font-extrabold text-slate-900 text-sm border-b pb-3 flex items-center gap-1.5 text-rose-900 uppercase">
              📖 Catálogos Normativos RICE y Tipificaciones
            </h4>

            <div className="bg-slate-100 rounded-2xl p-1.5 border border-slate-200">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
                {[
                  { id: 'protocols', label: 'Protocolos RICE', emoji: '📝', desc: 'Actuación ante faltas' },
                  { id: 'regulations', label: 'Normas y Artículos', emoji: '📖', desc: 'Marco normativo interno' },
                  { id: 'sanctions', label: 'Sanciones/Remediales', emoji: '⚖️', desc: 'Medidas disciplinarias' },
                  { id: 'derivations', label: 'Derivaciones', emoji: '🔗', desc: 'Derivación externa' }
                ].map(tab => {
                  const isActive = configActiveTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setConfigActiveTab(tab.id as any)}
                      className={`flex items-center justify-start gap-3 py-2.5 px-4 rounded-xl font-extrabold text-xs transition-all cursor-pointer border ${
                        isActive
                          ? 'bg-white text-indigo-950 shadow-sm border-slate-200/80 font-black'
                          : 'border-transparent text-slate-650 hover:text-slate-900 hover:bg-white/50'
                      }`}
                    >
                      <span className="text-base select-none shrink-0">{tab.emoji}</span>
                      <div className="text-left min-w-0">
                        <span className="block leading-none font-black truncate text-[11px]">{tab.label}</span>
                        <span className="block text-[9px] text-slate-400 font-medium mt-1 truncate">{tab.desc}</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-3xs text-slate-800 mt-4">
              <div className="space-y-4">
                {configActiveTab === 'protocols' && (
                  <div className="space-y-3">
                    <p className="text-slate-500 text-[11px] leading-tight font-semibold">Defina los protocolos que guían la actuación ante faltas:</p>
                    <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                      {coexistenceProtocols.map((protocol, index) => (
                        <div key={index} className="flex justify-between items-center bg-slate-50 border border-slate-200 p-2 rounded-lg font-bold">
                          <span>{protocol}</span>
                          <button
                            type="button"
                            onClick={() => setCoexistenceProtocols(coexistenceProtocols.filter((_, i) => i !== index))}
                            className="text-slate-450 hover:text-rose-600 p-1 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                    <div className="flex gap-2 pt-2 border-t">
                      <input
                        type="text"
                        placeholder="Agregar protocolo..."
                        value={newProtocol}
                        onChange={e => setNewProtocol(e.target.value)}
                        className="flex-1 bg-white border p-2 rounded-lg text-xs"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          if (newProtocol.trim()) {
                            setCoexistenceProtocols([...coexistenceProtocols, newProtocol.trim()]);
                            setNewProtocol('');
                          }
                        }}
                        className="bg-rose-600 hover:bg-rose-700 text-white px-4 py-2 rounded-lg font-bold cursor-pointer"
                      >
                        Agregar
                      </button>
                    </div>
                  </div>
                )}

                {configActiveTab === 'regulations' && (
                  <div className="space-y-3">
                    <p className="text-slate-500 text-[11px] leading-tight font-semibold">Defina los artículos legales o reglamentarios del RICE:</p>
                    <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                      {coexistenceRegulations.map((reg, index) => (
                        <div key={index} className="flex justify-between items-center bg-slate-50 border border-slate-200 p-2 rounded-lg font-bold">
                          <span>{reg}</span>
                          <button
                            type="button"
                            onClick={() => setCoexistenceRegulations(coexistenceRegulations.filter((_, i) => i !== index))}
                            className="text-slate-450 hover:text-rose-600 p-1 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                    <div className="flex gap-2 pt-2 border-t">
                      <input
                        type="text"
                        placeholder="Agregar artículo..."
                        value={newRegulation}
                        onChange={e => setNewRegulation(e.target.value)}
                        className="flex-1 bg-white border p-2 rounded-lg text-xs"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          if (newRegulation.trim()) {
                            setCoexistenceRegulations([...coexistenceRegulations, newRegulation.trim()]);
                            setNewRegulation('');
                          }
                        }}
                        className="bg-rose-600 hover:bg-rose-700 text-white px-4 py-2 rounded-lg font-bold cursor-pointer"
                      >
                        Agregar
                      </button>
                    </div>
                  </div>
                )}

                {configActiveTab === 'sanctions' && (
                  <div className="space-y-3">
                    <p className="text-slate-500 text-[11px] leading-tight font-semibold">Acciones y remediales formativos vigentes para aplicar:</p>
                    <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                      {coexistenceSanctions.map((sanct, index) => (
                        <div key={index} className="flex justify-between items-center bg-slate-50 border border-slate-200 p-2 rounded-lg font-bold">
                          <span>{sanct}</span>
                          <button
                            type="button"
                            onClick={() => setCoexistenceSanctions(coexistenceSanctions.filter((_, i) => i !== index))}
                            className="text-slate-450 hover:text-rose-600 p-1 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                    <div className="flex gap-2 pt-2 border-t">
                      <input
                        type="text"
                        placeholder="Agregar remedial..."
                        value={newSanction}
                        onChange={e => setNewSanction(e.target.value)}
                        className="flex-1 bg-white border p-2 rounded-lg text-xs"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          if (newSanction.trim()) {
                            setCoexistenceSanctions([...coexistenceSanctions, newSanction.trim()]);
                            setNewSanction('');
                          }
                        }}
                        className="bg-rose-600 hover:bg-rose-700 text-white px-4 py-2 rounded-lg font-bold cursor-pointer"
                      >
                        Agregar
                      </button>
                    </div>
                  </div>
                )}

                {configActiveTab === 'derivations' && (
                  <div className="space-y-3">
                    <p className="text-slate-500 text-[11px] leading-tight font-semibold">Organismos oficiales externos de derivación (COSAM, etc.):</p>
                    <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                      {coexistenceDerivations.map((deriv, index) => (
                        <div key={index} className="flex justify-between items-center bg-slate-50 border border-slate-200 p-2 rounded-lg font-bold">
                          <span>{deriv}</span>
                          <button
                            type="button"
                            onClick={() => setCoexistenceDerivations(coexistenceDerivations.filter((_, i) => i !== index))}
                            className="text-slate-450 hover:text-rose-600 p-1 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                    <div className="flex gap-2 pt-2 border-t">
                      <input
                        type="text"
                        placeholder="Agregar red de derivación..."
                        value={newDerivation}
                        onChange={e => setNewDerivation(e.target.value)}
                        className="flex-1 bg-white border p-2 rounded-lg text-xs"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          if (newDerivation.trim()) {
                            setCoexistenceDerivations([...coexistenceDerivations, newDerivation.trim()]);
                            setNewDerivation('');
                          }
                        }}
                        className="bg-rose-600 hover:bg-rose-700 text-white px-4 py-2 rounded-lg font-bold cursor-pointer"
                      >
                        Agregar
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* STEP 5: DEADLINES AND ALERTS */}
        {convivenciaActiveTab === 'deadlines-alerts' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-fade-in text-xs text-slate-800">
            <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4 shadow-3xs">
              <h4 className="font-extrabold text-slate-900 border-b pb-2 flex items-center gap-1 uppercase tracking-wide">
                ⏰ Plazo Exigido de Resolución (SLA)
              </h4>
              <p className="text-slate-500 leading-tight font-medium">Límite reglamentario para resolver mediaciones e incidencias complejas.</p>
              
              <div className="bg-slate-50 p-4 rounded-xl flex items-center justify-between border border-slate-150">
                <span className="font-bold text-slate-700">Plazo Máximo en Días</span>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    min={1}
                    max={60}
                    value={coexistenceDeadlineDays}
                    onChange={e => setCoexistenceDeadlineDays(Number(e.target.value))}
                    className="w-16 bg-white border p-1.5 rounded-lg text-center font-bold text-slate-900"
                  />
                  <span className="font-extrabold text-slate-600">días hábiles</span>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4 shadow-3xs">
              <h4 className="font-extrabold text-slate-900 border-b pb-2 flex items-center gap-1 uppercase tracking-wide">
                🔔 Alertas y Notificaciones Automatizadas
              </h4>
              <div className="space-y-3">
                <label className="flex items-start gap-2.5 p-2.5 bg-slate-50 rounded-lg border border-slate-200 hover:bg-slate-100/50 cursor-pointer transition-colors select-none">
                  <input
                    type="checkbox"
                    checked={coexistenceNotifications.notifyDirectorOnVerySerious}
                    onChange={e => setCoexistenceNotifications({
                      ...coexistenceNotifications,
                      notifyDirectorOnVerySerious: e.target.checked
                    })}
                    className="mt-1 accent-rose-600 h-4 w-4 cursor-pointer"
                  />
                  <div>
                    <span className="font-bold text-slate-700 block">Alertar a Dirección por Falta Gravísima</span>
                    <span className="text-[10px] text-slate-400 font-medium">Aviso inmediato al director por hechos de maltrato físico o ciberacoso.</span>
                  </div>
                </label>

                <label className="flex items-start gap-2.5 p-2.5 bg-slate-50 rounded-lg border border-slate-200 hover:bg-slate-100/50 cursor-pointer transition-colors select-none">
                  <input
                    type="checkbox"
                    checked={coexistenceNotifications.notifyGuardianOnOpen}
                    onChange={e => setCoexistenceNotifications({
                      ...coexistenceNotifications,
                      notifyGuardianOnOpen: e.target.checked
                    })}
                    className="mt-1 accent-rose-600 h-4 w-4 cursor-pointer"
                  />
                  <div>
                    <span className="font-bold text-slate-700 block">Notificar Apoderados Involucrados</span>
                    <span className="text-[10px] text-slate-400 font-medium">Citación digital automática en línea al apoderado cuando se abre el caso.</span>
                  </div>
                </label>

                <label className="flex items-start gap-2.5 p-2.5 bg-slate-50 rounded-lg border border-slate-200 hover:bg-slate-100/50 cursor-pointer transition-colors select-none">
                  <input
                    type="checkbox"
                    checked={coexistenceNotifications.notifySostenedorOnCritical}
                    onChange={e => setCoexistenceNotifications({
                      ...coexistenceNotifications,
                      notifySostenedorOnCritical: e.target.checked
                    })}
                    className="mt-1 accent-rose-600 h-4 w-4 cursor-pointer"
                  />
                  <div>
                    <span className="font-bold text-slate-700 block">Notificar a Sostenedor Jurídico</span>
                    <span className="text-[10px] text-slate-400 font-medium">Informa copia legal confidencial ante derivaciones externas o fiscalía.</span>
                  </div>
                </label>
              </div>
            </div>
          </div>
        )}

      </div>

      {/* STICKY BOTTOM PROGRESS & WIZARD CONTROL BAR */}
      <div className="sticky bottom-4 z-40 bg-white/95 backdrop-blur-md p-4 rounded-2xl border border-slate-200 shadow-md flex flex-col sm:flex-row items-center justify-between gap-4 animate-fade-in mt-6">
        <div className="flex items-center gap-2">
          <span className="text-slate-400 text-[11px] font-bold uppercase tracking-wide">
            Paso {
              convivenciaActiveTab === 'versions-docs' ? '1 de 5' :
              convivenciaActiveTab === 'main-team' ? '2 de 5' :
              convivenciaActiveTab === 'support-teams' ? '3 de 5' :
              convivenciaActiveTab === 'catalogs' ? '4 de 5' : '5 de 5'
            }
          </span>
          <span className="text-slate-200">|</span>
          <span className="text-slate-500 text-[10.5px] font-semibold hidden md:inline">
            {convivenciaActiveTab === 'versions-docs' && 'Resguarde y administre el Reglamento RICE oficial y PDFs.'}
            {convivenciaActiveTab === 'main-team' && 'Defina los encargados titulares con fono y correo de derivación.'}
            {convivenciaActiveTab === 'support-teams' && 'Asigne coordinadores, psicólogos y cursos por equipos escolares.'}
            {convivenciaActiveTab === 'catalogs' && 'Modifique protocolos, normas, remediales disciplinarios y derivaciones.'}
            {convivenciaActiveTab === 'deadlines-alerts' && 'Configure el SLA de respuesta en días hábiles y alertas automáticas.'}
          </span>
        </div>
        
        <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
          <button
            type="button"
            disabled={convivenciaActiveTab === 'versions-docs'}
            onClick={() => {
              const tabs = ['versions-docs', 'main-team', 'support-teams', 'catalogs', 'deadlines-alerts'] as const;
              const idx = tabs.indexOf(convivenciaActiveTab);
              if (idx > 0) setConvivenciaActiveTab(tabs[idx - 1]);
            }}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              convivenciaActiveTab === 'versions-docs'
                ? 'text-slate-300 bg-slate-50 cursor-not-allowed border border-slate-100'
                : 'text-slate-700 bg-white hover:bg-slate-100 border border-slate-200 cursor-pointer shadow-3xs'
            }`}
          >
            ◀ Anterior
          </button>
          
          {convivenciaActiveTab !== 'deadlines-alerts' ? (
            <button
              type="button"
              onClick={() => {
                const tabs = ['versions-docs', 'main-team', 'support-teams', 'catalogs', 'deadlines-alerts'] as const;
                const idx = tabs.indexOf(convivenciaActiveTab);
                if (idx < tabs.length - 1) setConvivenciaActiveTab(tabs[idx + 1]);
              }}
              className="px-4 py-2 rounded-xl text-xs font-bold bg-slate-800 text-white hover:bg-slate-900 transition-all cursor-pointer shadow-3xs"
            >
              Siguiente ▶
            </button>
          ) : null}

          <span className="text-slate-200">|</span>

          <button
            type="button"
            onClick={handleSaveConvivenciaConfigGlobal}
            className="bg-rose-600 hover:bg-rose-700 text-white font-extrabold py-2 px-6 rounded-xl shadow-md transition-all cursor-pointer flex items-center gap-1.5 text-xs"
          >
            <Check className="w-4 h-4" /> Guardar Todos los Cambios
          </button>
        </div>
      </div>
    </div>
  );
}
