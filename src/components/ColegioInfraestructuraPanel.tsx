import React, { useState } from 'react';
import { Course } from '../types';
import { 
  Building, 
  Plus, 
  Trash2, 
  Edit2, 
  Upload, 
  FileText, 
  CheckCircle2, 
  MapPin, 
  AlertCircle, 
  ShieldCheck, 
  Save, 
  Download, 
  Info,
  Layers,
  Calendar
} from 'lucide-react';
import { loadFromStorage, saveToStorage } from '../data';

interface CapacityAllocation {
  modalityId: string;
  jornada: 'Mañana' | 'Tarde' | 'Noche' | 'Jornada Completa';
  capacity: number;
}

interface Premise {
  id: string;
  name: string;
  type: 'principal' | 'anexo';
  address: string;
  authorizedCapacity: number;
  capacityAllocations?: CapacityAllocation[];
}

interface Classroom {
  id: string;
  premiseId: string;
  name: string;
  capacity: number;
}

interface InfraDoc {
  id: string;
  name: string;
  category: 'Recepción Definitiva' | 'Planos' | 'Contrato de Arriendo/Comodato' | 'Resolución Sanitaria' | 'Patente Municipal' | 'Otros';
  uploadDate: string;
  fileName: string;
  fileSize: string;
  refNumber?: string;
  refDate?: string;
}

interface ColegioInfraestructuraPanelProps {
  courses?: Course[];
  onUpdateCourses?: (courses: Course[]) => void;
  activeSchoolName?: string;
}

export default function ColegioInfraestructuraPanel({
  courses = [],
  onUpdateCourses,
  activeSchoolName = 'Establecimiento Educacional'
}: ColegioInfraestructuraPanelProps) {
  
  // --- STATE WITH LOCAL PERSISTENCE ---
  const [premises, setPremises] = useState<Premise[]>(() => {
    return loadFromStorage<Premise[]>('infra_premises', []);
  });

  const [classrooms, setClassrooms] = useState<Classroom[]>(() => {
    return loadFromStorage<Classroom[]>('infra_classrooms', []);
  });

  const [docs, setDocs] = useState<InfraDoc[]>(() => {
    return loadFromStorage<InfraDoc[]>('infra_docs', []);
  });

  const [infraInfo, setInfraInfo] = useState(() => {
    return loadFromStorage('infra_general_info', {
      totalCapacityPerShift: 670,
      notes: 'Ambos locales cuentan con salidas de emergencia certificadas y extintores al día según normativa de la Superintendencia de Educación.'
    });
  });

  // --- UI STATES ---
  const [showSaveAlert, setShowSaveAlert] = useState(false);
  const [activeTab, setActiveTab] = useState<'locales' | 'salas' | 'documentos' | 'asignaciones'>('locales');
  
  // Premise modal / form
  const [showPremiseModal, setShowPremiseModal] = useState(false);
  const [editingPremiseId, setEditingPremiseId] = useState<string | null>(null);
  const [premiseForm, setPremiseForm] = useState<Omit<Premise, 'id'>>({
    name: '',
    type: 'anexo',
    address: '',
    authorizedCapacity: 100,
    capacityAllocations: []
  });

  // Classroom modal / form
  const [showClassroomModal, setShowClassroomModal] = useState(false);
  const [editingClassroomId, setEditingClassroomId] = useState<string | null>(null);
  const [classroomForm, setClassroomForm] = useState<Omit<Classroom, 'id'>>({
    premiseId: '',
    name: '',
    capacity: 35
  });

  // Document upload mock
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [docForm, setDocForm] = useState<{
    name: string;
    category: InfraDoc['category'];
    refNumber: string;
    refDate: string;
    fileName: string;
  }>({
    name: '',
    category: 'Otros',
    refNumber: '',
    refDate: '',
    fileName: ''
  });

  // Course room assignment helpers
  const [editingCourseRoomId, setEditingCourseRoomId] = useState<string | null>(null);
  const [selectedAssignedRoom, setSelectedAssignedRoom] = useState<string>('');

  // --- HELPER WRITERS TO STORAGE ---
  const persistPremises = (data: Premise[]) => {
    setPremises(data);
    saveToStorage('infra_premises', data);
  };

  const persistClassrooms = (data: Classroom[]) => {
    setClassrooms(data);
    saveToStorage('infra_classrooms', data);
  };

  const persistDocs = (data: InfraDoc[]) => {
    setDocs(data);
    saveToStorage('infra_docs', data);
  };

  const saveInfraInfo = () => {
    saveToStorage('infra_general_info', infraInfo);
    setShowSaveAlert(true);
    setTimeout(() => setShowSaveAlert(false), 3000);
  };

  // --- ACTIONS ---
  const handleSavePremise = (e: React.FormEvent) => {
    e.preventDefault();
    if (!premiseForm.name || !premiseForm.address) return;

    if (editingPremiseId) {
      const updated = premises.map(p => p.id === editingPremiseId ? { ...p, ...premiseForm } : p);
      persistPremises(updated);
    } else {
      const newPremise: Premise = {
        id: 'prem-' + Date.now(),
        ...premiseForm
      };
      persistPremises([...premises, newPremise]);
    }
    setShowPremiseModal(false);
    setEditingPremiseId(null);
    setPremiseForm({ name: '', type: 'anexo', address: '', authorizedCapacity: 100, capacityAllocations: [] });
  };

  const handleEditPremise = (p: Premise) => {
    setEditingPremiseId(p.id);
    setPremiseForm({
      name: p.name,
      type: p.type,
      address: p.address,
      authorizedCapacity: p.authorizedCapacity,
      capacityAllocations: p.capacityAllocations || []
    });
    setShowPremiseModal(true);
  };

  const handleDeletePremise = (id: string) => {
    if (window.confirm('¿Está seguro de eliminar este local? También se afectarán las salas asignadas a este local.')) {
      persistPremises(premises.filter(p => p.id !== id));
      persistClassrooms(classrooms.filter(c => c.premiseId !== id));
    }
  };

  const handleSaveClassroom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!classroomForm.name || !classroomForm.premiseId) {
      alert('Debe especificar un nombre de sala y asociarlo a un local.');
      return;
    }

    if (editingClassroomId) {
      const updated = classrooms.map(c => c.id === editingClassroomId ? { ...c, ...classroomForm } : c);
      persistClassrooms(updated);
    } else {
      const newClassroom: Classroom = {
        id: 'class-' + Date.now(),
        ...classroomForm
      };
      persistClassrooms([...classrooms, newClassroom]);
    }
    setShowClassroomModal(false);
    setEditingClassroomId(null);
    setClassroomForm({ premiseId: premises[0]?.id || '', name: '', capacity: 35 });
  };

  const handleEditClassroom = (c: Classroom) => {
    setEditingClassroomId(c.id);
    setClassroomForm({
      premiseId: c.premiseId,
      name: c.name,
      capacity: c.capacity
    });
    setShowClassroomModal(true);
  };

  const handleDeleteClassroom = (id: string) => {
    if (window.confirm('¿Desea eliminar esta sala?')) {
      persistClassrooms(classrooms.filter(c => c.id !== id));
    }
  };

  const handleSaveDoc = (e: React.FormEvent) => {
    e.preventDefault();
    if (!docForm.name) return;

    const newDoc: InfraDoc = {
      id: 'doc-' + Date.now(),
      name: docForm.name,
      category: docForm.category,
      uploadDate: new Date().toISOString().split('T')[0],
      fileName: docForm.fileName || `${docForm.category.toLowerCase().replace(/[^a-z]/g, '_')}_documento.pdf`,
      fileSize: '1.5 MB',
      refNumber: docForm.refNumber || undefined,
      refDate: docForm.refDate || undefined
    };

    persistDocs([...docs, newDoc]);
    setShowUploadModal(false);
    setDocForm({ name: '', category: 'Otros', refNumber: '', refDate: '', fileName: '' });
  };

  const handleDeleteDoc = (id: string) => {
    if (window.confirm('¿Está seguro de eliminar este documento del repositorio oficial de infraestructura?')) {
      persistDocs(docs.filter(d => d.id !== id));
    }
  };

  const handleAssignRoomToCourse = (courseId: string, roomName: string) => {
    if (!onUpdateCourses) return;
    const room = classrooms.find(r => r.name === roomName);
    const capacity = room ? room.capacity : 35;
    
    const updatedCourses = courses.map(c => {
      if (c.id === courseId) {
        return {
          ...c,
          assignedRoom: roomName,
          assignedRoomCapacity: capacity
        };
      }
      return c;
    });

    onUpdateCourses(updatedCourses);
    setEditingCourseRoomId(null);
  };

  return (
    <div className="space-y-6" id="colegio-infraestructura-panel">
      {/* Title block */}
      <div className="bg-slate-100 border border-violet-200 border-l-4 border-l-violet-600 p-6 rounded-2xl shadow-xs text-left">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <div className="flex items-center space-x-2 text-indigo-700 font-bold text-xs uppercase tracking-wider mb-1">
              <Building className="w-4 h-4 text-indigo-600" />
              <span>Infraestructura & Locales Escolares</span>
            </div>
            <h2 className="text-xl font-extrabold text-slate-900 tracking-tight">
              Módulo de Infraestructura y Capacidad
            </h2>
            <p className="text-xs text-slate-600 mt-0.5">
              Administración de Recepción Definitiva, Planos, Resoluciones Sanitarias, Locales Anexos, Capacidad Autorizada de Salas y Asignación Directa de Cursos.
            </p>
          </div>
          <div className="bg-indigo-50 border border-indigo-100 p-3 rounded-xl flex items-center gap-3">
            <ShieldCheck className="w-5 h-5 text-indigo-600 shrink-0" />
            <div className="text-left">
              <p className="text-[10px] uppercase font-bold text-indigo-800 tracking-wider">Capacidad Total Autorizada</p>
              <div className="flex items-center gap-2">
                <input 
                  type="number"
                  value={infraInfo.totalCapacityPerShift}
                  onChange={e => setInfraInfo({ ...infraInfo, totalCapacityPerShift: parseInt(e.target.value) || 0 })}
                  className="w-20 bg-white border border-indigo-200 rounded px-1.5 py-0.5 text-xs font-black text-indigo-950 text-center"
                />
                <button 
                  onClick={saveInfraInfo}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white p-1 rounded transition-colors cursor-pointer"
                  title="Guardar Capacidad"
                >
                  <Save className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {showSaveAlert && (
          <div className="mt-4 p-3 bg-emerald-50 border border-emerald-150 text-emerald-800 text-xs rounded-lg flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>Capacidad Autorizada por Jornada y parámetros de infraestructura actualizados correctamente en el sistema.</span>
          </div>
        )}
      </div>

      {/* Grid of details summary cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-xl border border-slate-100 flex items-center gap-3">
          <div className="p-3 bg-indigo-50 rounded-lg text-indigo-600">
            <Building className="w-5 h-5" />
          </div>
          <div className="text-left">
            <span className="text-[10px] text-slate-400 font-bold block uppercase">Locales Registrados</span>
            <span className="text-base font-extrabold text-slate-800">
              {premises.length} ({premises.filter(p => p.type === 'principal').length} Principal + {premises.filter(p => p.type === 'anexo').length} Anexo)
            </span>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-100 flex items-center gap-3">
          <div className="p-3 bg-indigo-50 rounded-lg text-indigo-600">
            <Layers className="w-5 h-5" />
          </div>
          <div className="text-left">
            <span className="text-[10px] text-slate-400 font-bold block uppercase">Salas de Clases</span>
            <span className="text-base font-extrabold text-slate-800">
              {classrooms.length} Salas Totales
            </span>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-100 flex items-center gap-3">
          <div className="p-3 bg-indigo-50 rounded-lg text-indigo-600">
            <FileText className="w-5 h-5" />
          </div>
          <div className="text-left">
            <span className="text-[10px] text-slate-400 font-bold block uppercase">Documentos Cargados</span>
            <span className="text-base font-extrabold text-slate-800">
              {docs.length} Documentos Oficiales
            </span>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-100 flex items-center gap-3">
          <div className="p-3 bg-indigo-50 rounded-lg text-indigo-600">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div className="text-left">
            <span className="text-[10px] text-slate-400 font-bold block uppercase">Cursos Asignados</span>
            <span className="text-base font-extrabold text-slate-800">
              {courses.filter(c => c.assignedRoom).length} / {courses.length} Cursos
            </span>
          </div>
        </div>
      </div>

      {/* Navigation tabs */}
      <div className="bg-white border-b border-slate-200 flex gap-2 overflow-x-auto p-1.5 rounded-lg">
        <button
          onClick={() => setActiveTab('locales')}
          className={`px-4 py-2 text-xs font-extrabold rounded-lg whitespace-nowrap transition-colors cursor-pointer ${
            activeTab === 'locales' 
              ? 'bg-slate-900 text-white' 
              : 'text-slate-600 hover:bg-slate-50'
          }`}
        >
          📍 Locales y Plantas ({premises.length})
        </button>
        <button
          onClick={() => setActiveTab('salas')}
          className={`px-4 py-2 text-xs font-extrabold rounded-lg whitespace-nowrap transition-colors cursor-pointer ${
            activeTab === 'salas' 
              ? 'bg-slate-900 text-white' 
              : 'text-slate-600 hover:bg-slate-50'
          }`}
        >
          🏫 Capacidad de Salas ({classrooms.length})
        </button>
        <button
          onClick={() => setActiveTab('documentos')}
          className={`px-4 py-2 text-xs font-extrabold rounded-lg whitespace-nowrap transition-colors cursor-pointer ${
            activeTab === 'documentos' 
              ? 'bg-slate-900 text-white' 
              : 'text-slate-600 hover:bg-slate-50'
          }`}
        >
          📂 Carpeta Documental Oficial ({docs.length})
        </button>
        <button
          onClick={() => setActiveTab('asignaciones')}
          className={`px-4 py-2 text-xs font-extrabold rounded-lg whitespace-nowrap transition-colors cursor-pointer ${
            activeTab === 'asignaciones' 
              ? 'bg-slate-900 text-white' 
              : 'text-slate-600 hover:bg-slate-50'
          }`}
        >
          🔄 Asignación de Salas a Cursos
        </button>
      </div>

      {/* TAB CONTENT: LOCALES */}
      {activeTab === 'locales' && (
        <div className="space-y-4">
          <div className="bg-white p-6 rounded-xl border border-slate-100 text-left">
            <div className="flex justify-between items-center mb-4">
              <div>
                <h3 className="text-sm font-bold text-slate-900">Locales y Direcciones del Establecimiento</h3>
                <p className="text-xs text-slate-400 mt-0.5">Lista de locales principales y anexos autorizados por el MINEDUC.</p>
              </div>
              <button
                onClick={() => {
                  setEditingPremiseId(null);
                  setPremiseForm({ name: '', type: 'anexo', address: '', authorizedCapacity: 100, capacityAllocations: [] });
                  setShowPremiseModal(true);
                }}
                className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-extrabold px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4" /> Crear Nuevo Local
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {premises.map((p) => {
                const premiseRooms = classrooms.filter(c => c.premiseId === p.id);
                const sumClassroomCap = premiseRooms.reduce((acc, cr) => acc + cr.capacity, 0);

                return (
                  <div key={p.id} className="border border-slate-150 rounded-xl p-4 bg-slate-50/50 hover:bg-slate-50 hover:shadow-xs transition-all relative flex flex-col justify-between">
                    <div>
                      <div className="flex justify-between items-start mb-2">
                        <div className="flex items-center gap-2">
                          <span className={`px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-wider ${
                            p.type === 'principal' 
                              ? 'bg-indigo-100 text-indigo-800 border border-indigo-200' 
                              : 'bg-amber-100 text-amber-800 border border-amber-200'
                          }`}>
                            {p.type === 'principal' ? '📍 Local Principal' : '🏢 Local Anexo'}
                          </span>
                        </div>
                        <div className="flex items-center gap-1">
                          <button 
                            onClick={() => handleEditPremise(p)}
                            className="p-1 text-slate-400 hover:text-indigo-600 rounded cursor-pointer"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button 
                            onClick={() => handleDeletePremise(p.id)}
                            className="p-1 text-slate-400 hover:text-rose-600 rounded cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      <h4 className="text-xs font-black text-slate-900 uppercase tracking-tight">{p.name}</h4>
                      <div className="flex items-center gap-1 text-xs text-slate-500 mt-1">
                        <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span className="truncate" title={p.address}>{p.address}</span>
                      </div>
                    </div>

                    <div className="border-t border-slate-100 mt-4 pt-3 flex justify-between text-[11px] text-slate-600">
                      <div>
                        <span className="block font-bold">Capacidad Autorizada:</span>
                        <strong className="text-slate-900 font-extrabold text-xs">{p.authorizedCapacity} Alumnos</strong>
                      </div>
                      <div className="text-right">
                        <span className="block font-bold">Salas Declaradas ({premiseRooms.length}):</span>
                        <strong className="text-slate-900 font-extrabold text-xs">{sumClassroomCap} Alumnos en salas</strong>
                      </div>
                    </div>

                    {p.capacityAllocations && p.capacityAllocations.length > 0 && (
                      <div className="mt-3 bg-slate-100/70 p-2.5 rounded-lg border border-slate-150 text-[10px] space-y-1">
                        <span className="block font-bold text-slate-500 uppercase tracking-wider text-[8px]">📋 Reconocimiento Oficial:</span>
                        {p.capacityAllocations.map((alloc, index) => {
                          const modalityName = 
                            alloc.modalityId === 'parvularia' ? 'Parvularia' :
                            alloc.modalityId === 'basica_jec' ? 'Básica JEC' :
                            alloc.modalityId === 'basica_sin_jec' ? 'Básica sin JEC' :
                            alloc.modalityId === 'media_hc' ? 'Media H-C' :
                            alloc.modalityId === 'media_tp' ? 'Media T-P' :
                            alloc.modalityId === 'adultos_epja' ? 'Adultos EPJA' : alloc.modalityId;
                          return (
                            <div key={index} className="flex justify-between text-slate-700">
                              <span>{modalityName} ({alloc.jornada}):</span>
                              <strong className="font-extrabold">{alloc.capacity} alumnos</strong>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* TAB CONTENT: SALAS */}
      {activeTab === 'salas' && (
        <div className="space-y-4">
          <div className="bg-white p-6 rounded-xl border border-slate-100 text-left">
            <div className="flex justify-between items-center mb-4">
              <div>
                <h3 className="text-sm font-bold text-slate-900">Capacidad de las Salas de Clases</h3>
                <p className="text-xs text-slate-400 mt-0.5">Habilite el registro por sala y configure la capacidad de aforo normativo para cada una.</p>
              </div>
              <button
                onClick={() => {
                  setEditingClassroomId(null);
                  setClassroomForm({ premiseId: premises[0]?.id || '', name: '', capacity: 35 });
                  setShowClassroomModal(true);
                }}
                className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-extrabold px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4" /> Crear Nueva Sala
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 text-slate-500 font-bold uppercase tracking-wider border-b border-slate-200">
                    <th className="p-3">Nombre / Identificador de la Sala</th>
                    <th className="p-3">Local Asociado</th>
                    <th className="p-3 text-center">Aforo / Capacidad Máxima</th>
                    <th className="p-3 text-right">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {classrooms.map((c) => {
                    const local = premises.find(p => p.id === c.premiseId);
                    return (
                      <tr key={c.id} className="hover:bg-slate-50/50">
                        <td className="p-3 font-extrabold text-slate-900">{c.name}</td>
                        <td className="p-3">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            local?.type === 'principal' 
                              ? 'bg-indigo-50 text-indigo-700' 
                              : 'bg-amber-50 text-amber-700'
                          }`}>
                            {local?.name || 'Local no encontrado'}
                          </span>
                        </td>
                        <td className="p-3 text-center font-black text-slate-800 text-xs">
                          {c.capacity} alumnos
                        </td>
                        <td className="p-3 text-right">
                          <div className="flex justify-end gap-1.5">
                            <button
                              onClick={() => handleEditClassroom(c)}
                              className="text-indigo-650 hover:text-indigo-800 p-1 font-bold rounded cursor-pointer"
                              title="Editar sala"
                            >
                              <Edit2 className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleDeleteClassroom(c.id)}
                              className="text-rose-600 hover:text-rose-800 p-1 font-bold rounded cursor-pointer"
                              title="Eliminar sala"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                  {classrooms.length === 0 && (
                    <tr>
                      <td colSpan={4} className="p-6 text-center text-slate-400">
                        No hay salas registradas en el sistema. Presione "Crear Nueva Sala" para registrar la primera.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB CONTENT: CARPETA DOCUMENTAL */}
      {activeTab === 'documentos' && (
        <div className="space-y-4">
          <div className="bg-white p-6 rounded-xl border border-slate-100 text-left">
            <div className="flex justify-between items-center mb-4">
              <div>
                <h3 className="text-sm font-bold text-slate-900">Repositorio Oficial de Documentos de Infraestructura</h3>
                <p className="text-xs text-slate-400 mt-0.5">Mantenga un respaldo centralizado de planos, escrituras, resoluciones sanitarias y patentes municipales para revisiones de la Superintendencia.</p>
              </div>
              <button
                onClick={() => {
                  setDocForm({ name: '', category: 'Otros', refNumber: '', refDate: '', fileName: '' });
                  setShowUploadModal(true);
                }}
                className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-extrabold px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Upload className="w-4 h-4" /> Cargar Documento Oficial
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {docs.map((doc) => (
                <div key={doc.id} className="border border-slate-150 rounded-xl p-4 bg-white hover:border-slate-300 transition-all flex flex-col justify-between">
                  <div>
                    <div className="flex justify-between items-start mb-2">
                      <span className="p-2 bg-slate-50 rounded-lg text-slate-600">
                        <FileText className="w-5 h-5" />
                      </span>
                      <span className="text-[9px] font-extrabold bg-slate-100 text-slate-600 px-2 py-0.5 rounded uppercase">
                        {doc.category}
                      </span>
                    </div>

                    <h4 className="text-xs font-extrabold text-slate-900 line-clamp-1">{doc.name}</h4>
                    <p className="text-[10px] text-slate-400 mt-1 flex items-center gap-1">
                      <span>Archivo:</span> <strong className="text-slate-600 font-bold max-w-[150px] truncate" title={doc.fileName}>{doc.fileName}</strong>
                      <span className="text-slate-300">|</span> <span>{doc.fileSize}</span>
                    </p>

                    {(doc.refNumber || doc.refDate) && (
                      <div className="mt-3 p-2 bg-indigo-50/50 rounded-lg text-[10.5px] text-indigo-950 space-y-0.5 text-left border border-indigo-50">
                        {doc.refNumber && (
                          <p>Reference: <strong className="font-bold">{doc.refNumber}</strong></p>
                        )}
                        {doc.refDate && (
                          <p>Fecha Resolución: <strong className="font-bold">{doc.refDate}</strong></p>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="border-t border-slate-100 mt-4 pt-3 flex justify-between items-center text-[10px] text-slate-400">
                    <span>Subido el {doc.uploadDate}</span>
                    <div className="flex gap-1">
                      <a
                        href="#"
                        onClick={(e) => {
                          e.preventDefault();
                          alert(`Descargando archivo simulado: ${doc.fileName}\nCategoría: ${doc.category}`);
                        }}
                        className="bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 px-2.5 py-1 rounded font-bold flex items-center gap-1 cursor-pointer"
                      >
                        <Download className="w-3 h-3" /> Descargar
                      </a>
                      <button
                        onClick={() => handleDeleteDoc(doc.id)}
                        className="text-rose-600 hover:bg-rose-50 px-2 py-1 rounded font-bold cursor-pointer"
                        title="Eliminar documento"
                      >
                        Eliminar
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB CONTENT: ASIGNACIÓN DE SALAS */}
      {activeTab === 'asignaciones' && (
        <div className="space-y-4">
          <div className="bg-white p-6 rounded-xl border border-slate-100 text-left">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Configuración de Salas y Aforo por Curso</h3>
              <p className="text-xs text-slate-400 mt-0.5">Asigne directamente salas de clases físicas a sus cursos creados. Esto pre-configurará las capacidades de aula de forma automática para evitar el sobrecupo.</p>
            </div>

            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 text-slate-500 font-bold uppercase tracking-wider border-b border-slate-200">
                    <th className="p-3">Curso / Grado</th>
                    <th className="p-3">Jornada</th>
                    <th className="p-3">Sala Asignada</th>
                    <th className="p-3 text-center">Capacidad de Sala</th>
                    <th className="p-3 text-center">Fecha Corte Cálculo Edad</th>
                    <th className="p-3 text-right">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {courses.map((c) => (
                    <tr key={c.id} className="hover:bg-slate-50/50">
                      <td className="p-3 font-extrabold text-slate-900">{c.name}</td>
                      <td className="p-3">
                        <span className="bg-slate-100 text-slate-650 px-2 py-0.5 rounded-md text-[10px] font-bold">
                          {c.jornada || 'Diurna'}
                        </span>
                      </td>
                      <td className="p-3 font-bold text-slate-700">
                        {editingCourseRoomId === c.id ? (
                          <select
                            value={selectedAssignedRoom}
                            onChange={(e) => setSelectedAssignedRoom(e.target.value)}
                            className="bg-white border border-slate-200 rounded p-1 font-bold text-xs"
                          >
                            <option value="">-- Sin Sala --</option>
                            {classrooms.map(cr => (
                              <option key={cr.id} value={cr.name}>{cr.name} (Cap: {cr.capacity})</option>
                            ))}
                          </select>
                        ) : (
                          c.assignedRoom || <span className="text-rose-500 italic">No asignada</span>
                        )}
                      </td>
                      <td className="p-3 text-center font-extrabold text-slate-800">
                        {c.assignedRoomCapacity ? `${c.assignedRoomCapacity} Alumnos` : 'N/D'}
                      </td>
                      <td className="p-3 text-center text-slate-600 font-bold">
                        <div className="flex items-center justify-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 text-indigo-500" />
                          <span>{c.cutoffDate ? c.cutoffDate.split('-').reverse().join('/') : '30/06'}</span>
                        </div>
                      </td>
                      <td className="p-3 text-right">
                        {editingCourseRoomId === c.id ? (
                          <div className="flex justify-end gap-1.5">
                            <button
                              onClick={() => handleAssignRoomToCourse(c.id, selectedAssignedRoom)}
                              className="bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold px-2.5 py-1 rounded text-[10px] cursor-pointer"
                            >
                              Guardar
                            </button>
                            <button
                              onClick={() => setEditingCourseRoomId(null)}
                              className="bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold px-2.5 py-1 rounded text-[10px] cursor-pointer"
                            >
                              Cancelar
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => {
                              setEditingCourseRoomId(c.id);
                              setSelectedAssignedRoom(c.assignedRoom || '');
                            }}
                            className="text-indigo-650 hover:bg-indigo-50 border border-indigo-200 font-black px-2.5 py-1 rounded-md text-[10px] cursor-pointer"
                          >
                            Cambiar Sala
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                  {courses.length === 0 && (
                    <tr>
                      <td colSpan={6} className="p-6 text-center text-slate-400">
                        No hay cursos vigentes registrados en el sistema.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: PREMISE (LOCAL) */}
      {showPremiseModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-100 w-full max-w-xl p-6 shadow-2xl relative text-left">
            <h3 className="text-sm font-extrabold text-slate-950 uppercase tracking-tight mb-2">
              {editingPremiseId ? '✏️ Editar Local Escolar' : '➕ Crear Nuevo Local Escolar'}
            </h3>
            <p className="text-xs text-slate-400 mb-4">Ingrese la dirección reglamentaria oficial del local aprobado por resolución y sus capacidades oficiales por jornada y modalidad educativa.</p>

            <form onSubmit={handleSavePremise} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-600 font-bold mb-1">Nombre o Apodo del Local *</label>
                <input
                  type="text"
                  required
                  placeholder="Ej: Local Principal, Anexo Enseñanza Media"
                  value={premiseForm.name}
                  onChange={e => setPremiseForm({ ...premiseForm, name: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 font-bold focus:bg-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-600 font-bold mb-1">Tipo de Local</label>
                  <select
                    value={premiseForm.type}
                    onChange={e => setPremiseForm({ ...premiseForm, type: e.target.value as 'principal' | 'anexo' })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 font-bold focus:bg-white"
                  >
                    <option value="principal">📍 Principal</option>
                    <option value="anexo">🏢 Anexo</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-600 font-bold mb-1">Capacidad Total Autorizada *</label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={premiseForm.authorizedCapacity}
                    onChange={e => setPremiseForm({ ...premiseForm, authorizedCapacity: parseInt(e.target.value) || 0 })}
                    className="w-full bg-slate-100 border border-slate-200 rounded-lg p-2.5 font-bold focus:outline-none cursor-not-allowed text-center text-indigo-700"
                    disabled
                    title="Se calcula automáticamente sumando las capacidades por modalidad y jornada"
                  />
                  <span className="text-[9px] text-slate-400 block mt-0.5">Suma automática de las capacidades abajo declaradas</span>
                </div>
              </div>

              <div>
                <label className="block text-slate-600 font-bold mb-1">Dirección Completa *</label>
                <input
                  type="text"
                  required
                  placeholder="Ej: Calle Principal 123, Comuna"
                  value={premiseForm.address}
                  onChange={e => setPremiseForm({ ...premiseForm, address: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 font-bold focus:bg-white"
                />
              </div>

              {/* Capacities per shift and educational modality section */}
              <div className="border-t border-slate-150 pt-3.5 space-y-3">
                <div className="flex justify-between items-center">
                  <label className="block text-slate-700 font-extrabold text-[11px] uppercase tracking-wide">
                    📋 Capacidad Autorizada por Jornada y Modalidad (Reconocimiento Oficial)
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      const current = premiseForm.capacityAllocations || [];
                      const updated = [
                        ...current,
                        { modalityId: 'basica_jec', jornada: 'Jornada Completa', capacity: 45 }
                      ];
                      setPremiseForm({
                        ...premiseForm,
                        capacityAllocations: updated,
                        authorizedCapacity: updated.reduce((sum, item) => sum + item.capacity, 0)
                      });
                    }}
                    className="bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 text-[10px] font-extrabold px-2 py-1 rounded flex items-center gap-1 cursor-pointer transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5" /> Agregar Fila
                  </button>
                </div>

                <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                  {(premiseForm.capacityAllocations || []).map((alloc, idx) => (
                    <div key={idx} className="flex gap-2 items-center bg-slate-50 border border-slate-150 p-2 rounded-lg">
                      <div className="flex-1">
                        <label className="text-[9px] font-bold text-slate-500 uppercase block">Modalidad Educativa</label>
                        <select
                          value={alloc.modalityId}
                          onChange={(e) => {
                            const updated = [...(premiseForm.capacityAllocations || [])];
                            updated[idx].modalityId = e.target.value;
                            setPremiseForm({
                              ...premiseForm,
                              capacityAllocations: updated,
                              authorizedCapacity: updated.reduce((sum, item) => sum + item.capacity, 0)
                            });
                          }}
                          className="w-full bg-white border border-slate-200 rounded p-1 font-semibold text-[11px]"
                        >
                          <option value="parvularia">👶 Parvularia</option>
                          <option value="basica_jec">📚 Básica JEC</option>
                          <option value="basica_sin_jec">📖 Básica sin JEC</option>
                          <option value="media_hc">📐 Media H-C</option>
                          <option value="media_tp">🛠️ Media T-P</option>
                          <option value="adultos_epja">👥 Adultos EPJA</option>
                        </select>
                      </div>

                      <div className="flex-1">
                        <label className="text-[9px] font-bold text-slate-500 uppercase block">Jornada Horaria</label>
                        <select
                          value={alloc.jornada}
                          onChange={(e) => {
                            const updated = [...(premiseForm.capacityAllocations || [])];
                            updated[idx].jornada = e.target.value as any;
                            setPremiseForm({ ...premiseForm, capacityAllocations: updated });
                          }}
                          className="w-full bg-white border border-slate-200 rounded p-1 font-semibold text-[11px]"
                        >
                          <option value="Jornada Completa">Jornada Completa</option>
                          <option value="Mañana">Mañana</option>
                          <option value="Tarde">Tarde</option>
                          <option value="Noche">Noche (EPJA)</option>
                        </select>
                      </div>

                      <div className="w-20">
                        <label className="text-[9px] font-bold text-slate-500 uppercase block">Capacidad</label>
                        <input
                          type="number"
                          min={1}
                          required
                          value={alloc.capacity}
                          onChange={(e) => {
                            const updated = [...(premiseForm.capacityAllocations || [])];
                            updated[idx].capacity = parseInt(e.target.value) || 0;
                            setPremiseForm({
                              ...premiseForm,
                              capacityAllocations: updated,
                              authorizedCapacity: updated.reduce((sum, item) => sum + item.capacity, 0)
                            });
                          }}
                          className="w-full bg-white border border-slate-200 rounded p-1 font-bold text-[11px] font-mono text-center"
                        />
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          const updated = (premiseForm.capacityAllocations || []).filter((_, i) => i !== idx);
                          setPremiseForm({
                            ...premiseForm,
                            capacityAllocations: updated,
                            authorizedCapacity: updated.reduce((sum, item) => sum + item.capacity, 0)
                          });
                        }}
                        className="text-red-500 hover:text-red-700 font-extrabold text-xs cursor-pointer p-1 mt-3"
                        title="Eliminar esta fila"
                      >
                        ×
                      </button>
                    </div>
                  ))}

                  {(premiseForm.capacityAllocations || []).length === 0 && (
                    <div className="text-center py-4 bg-slate-50 rounded-xl border border-dashed border-slate-200 text-slate-400 text-[11px] italic">
                      No se han ingresado capacidades oficiales aún. Use "Agregar Fila" para definir la capacidad autorizada por el Reconocimiento Oficial.
                    </div>
                  )}
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowPremiseModal(false)}
                  className="px-4 py-2 font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 font-black text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors cursor-pointer"
                >
                  {editingPremiseId ? 'Actualizar Local' : 'Guardar Local'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: CLASSROOM (SALA) */}
      {showClassroomModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-100 w-full max-w-md p-6 shadow-2xl relative text-left">
            <h3 className="text-sm font-extrabold text-slate-950 uppercase tracking-tight mb-2">
              {editingClassroomId ? '✏️ Editar Sala de Clases' : '➕ Crear Nueva Sala de Clases'}
            </h3>
            <p className="text-xs text-slate-400 mb-4">Especifique el nombre identificador de la sala y su aforo máximo autorizado.</p>

            <form onSubmit={handleSaveClassroom} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-600 font-bold mb-1">Local Asociado *</label>
                <select
                  value={classroomForm.premiseId}
                  onChange={e => setClassroomForm({ ...classroomForm, premiseId: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 font-bold focus:bg-white"
                  required
                >
                  <option value="" disabled>-- Seleccione local --</option>
                  {premises.map(p => (
                    <option key={p.id} value={p.id}>{p.name} ({p.address})</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-600 font-bold mb-1">Nombre de la Sala *</label>
                  <input
                    type="text"
                    required
                    placeholder="Ej: Sala 103, Laboratorio PIE"
                    value={classroomForm.name}
                    onChange={e => setClassroomForm({ ...classroomForm, name: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 font-bold focus:bg-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-600 font-bold mb-1">Aforo / Capacidad Máxima *</label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={classroomForm.capacity}
                    onChange={e => setClassroomForm({ ...classroomForm, capacity: parseInt(e.target.value) || 0 })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 font-bold focus:bg-white"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowClassroomModal(false)}
                  className="px-4 py-2 font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 font-black text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors cursor-pointer"
                >
                  {editingClassroomId ? 'Actualizar Sala' : 'Guardar Sala'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: DOCUMENT UPLOAD */}
      {showUploadModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-100 w-full max-w-md p-6 shadow-2xl relative text-left">
            <h3 className="text-sm font-extrabold text-slate-950 uppercase tracking-tight mb-2">
              📂 Cargar Documento Oficial de Infraestructura
            </h3>
            <p className="text-xs text-slate-400 mb-4">Registre un nuevo archivo en el expediente digital oficial de infraestructura de la institución.</p>

            <form onSubmit={handleSaveDoc} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-600 font-bold mb-1">Categoría del Documento *</label>
                <select
                  value={docForm.category}
                  onChange={e => setDocForm({ ...docForm, category: e.target.value as InfraDoc['category'] })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 font-bold focus:bg-white"
                >
                  <option value="Recepción Definitiva">🏢 Recepción Definitiva</option>
                  <option value="Planos">🗺️ Planos</option>
                  <option value="Contrato de Arriendo/Comodato">📜 Contrato de Arriendo / Comodato</option>
                  <option value="Resolución Sanitaria">🧪 Resolución Sanitaria SEREMI</option>
                  <option value="Patente Municipal">🏛️ Patente Municipal</option>
                  <option value="Otros">📂 Otros Documentos</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-600 font-bold mb-1">Nombre Descriptivo del Documento *</label>
                <input
                  type="text"
                  required
                  placeholder="Ej: Resolución Sanitaria SEREMI N° 1420"
                  value={docForm.name}
                  onChange={e => setDocForm({ ...docForm, name: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 font-bold focus:bg-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-600 font-bold mb-1">Número de Registro / Resolución</label>
                  <input
                    type="text"
                    placeholder="Ej: RESOL-2024-5"
                    value={docForm.refNumber}
                    onChange={e => setDocForm({ ...docForm, refNumber: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 font-bold focus:bg-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-600 font-bold mb-1">Fecha de Emisión / Aprobación</label>
                  <input
                    type="date"
                    value={docForm.refDate}
                    onChange={e => setDocForm({ ...docForm, refDate: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 font-bold focus:bg-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-600 font-bold mb-1">Nombre de Archivo Simulado *</label>
                <input
                  type="text"
                  required
                  placeholder="Ej: resolucion_sanitaria_firmada.pdf"
                  value={docForm.fileName}
                  onChange={e => setDocForm({ ...docForm, fileName: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 font-bold focus:bg-white"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowUploadModal(false)}
                  className="px-4 py-2 font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 font-black text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors cursor-pointer"
                >
                  Confirmar Registro
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
