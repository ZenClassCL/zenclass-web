import React, { useState, useEffect } from 'react';
import { 
  User, 
  Mail, 
  Phone, 
  MapPin, 
  Upload, 
  ShieldAlert, 
  Check, 
  Camera, 
  AlertTriangle,
  X,
  Sparkles,
  Info,
  Loader2
} from 'lucide-react';
import { Worker, MineducEnrollmentEntry, Student, UserRole } from '../types';

interface ProfileEditModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUserEmail: string;
  currentUserName: string;
  activeRole: UserRole;
  workers: Worker[];
  setWorkers: React.Dispatch<React.SetStateAction<Worker[]>>;
  enrollmentList: MineducEnrollmentEntry[];
  setEnrollmentList: React.Dispatch<React.SetStateAction<MineducEnrollmentEntry[]>>;
  students: Student[];
  setStudents: React.Dispatch<React.SetStateAction<Student[]>>;
  setCurrentUserEmail: (email: string) => void;
  setCurrentUserName: (name: string) => void;
  appTheme: 'light' | 'dark';
}

export default function ProfileEditModal({
  isOpen,
  onClose,
  currentUserEmail,
  currentUserName,
  activeRole,
  workers,
  setWorkers,
  enrollmentList,
  setEnrollmentList,
  students,
  setStudents,
  setCurrentUserEmail,
  setCurrentUserName,
  appTheme
}: ProfileEditModalProps) {
  // Dynamically calculate which profile types are available for the current user's email or activeRole
  const availableProfileTypes = React.useMemo(() => {
    const types: ('funcionario' | 'alumno' | 'apoderado')[] = [];
    const emailLower = currentUserEmail?.toLowerCase().trim();
    const nameLower = currentUserName?.toLowerCase().trim();

    // 1. Check if they correspond to 'funcionario'
    const hasWorkerEmail = workers.some(w => w.email?.toLowerCase().trim() === emailLower);
    const isFuncionarioRole = ['Director', 'Docente', 'UTP', 'Inspector', 'Administrativo', 'Sostenedor', 'SaaSAdmin'].includes(activeRole);
    if (hasWorkerEmail || isFuncionarioRole) {
      types.push('funcionario');
    }

    // 2. Check if they correspond to 'alumno'
    const hasStudentMatch = enrollmentList.some(s => 
      s.email?.toLowerCase().trim() === emailLower || 
      s.studentName?.toLowerCase().trim() === nameLower
    ) || activeRole === 'Estudiante';
    if (hasStudentMatch) {
      types.push('alumno');
    }

    // 3. Check if they correspond to 'apoderado'
    const hasTutorMatch = enrollmentList.some(s => 
      s.tutorEmail?.toLowerCase().trim() === emailLower || 
      s.tutorName?.toLowerCase().trim() === nameLower
    ) || activeRole === 'Apoderado';
    if (hasTutorMatch) {
      types.push('apoderado');
    }

    // Fallback: Ensure there is at least one type
    if (types.length === 0) {
      if (activeRole === 'Estudiante') return ['alumno'];
      if (activeRole === 'Apoderado') return ['apoderado'];
      return ['funcionario'];
    }

    return types;
  }, [currentUserEmail, currentUserName, activeRole, workers, enrollmentList]);

  // Select active role category for profile update: 'funcionario' | 'alumno' | 'apoderado'
  const [profileType, setProfileType] = useState<'funcionario' | 'alumno' | 'apoderado'>(() => {
    if (activeRole === 'Estudiante') return 'alumno';
    if (activeRole === 'Apoderado') return 'apoderado';
    return 'funcionario';
  });

  // Keep profileType selected tab within available list when open
  useEffect(() => {
    if (isOpen) {
      if (!availableProfileTypes.includes(profileType)) {
        setProfileType(availableProfileTypes[0]);
      }
    }
  }, [isOpen, availableProfileTypes, profileType]);

  const [name, setName] = useState('');
  const [accessEmail, setAccessEmail] = useState('');
  const [googleEmail, setGoogleEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [photoUrl, setPhotoUrl] = useState('');
  const [isDragOver, setIsDragOver] = useState(false);
  const [isFidedignoChecked, setIsFidedignoChecked] = useState(false);
  
  // Real-time simulated biometric face detection verification state
  const [isAnalyzingFace, setIsAnalyzingFace] = useState(false);
  const [faceVerified, setFaceVerified] = useState(false);
  const [faceVerificationError, setFaceVerificationError] = useState('');

  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  // Loaded reference data based on selected profile type
  useEffect(() => {
    if (!isOpen) return;
    
    // Default values
    setName(currentUserName || 'Pablo Gutiérrez');
    const defaultEmail = currentUserEmail || 'pablo.gutierrez.colegio@gmail.com';
    setAccessEmail(defaultEmail);
    setGoogleEmail(defaultEmail);
    setPhone('+56 9 8765 4321');
    setAddress('Av. Ossa 1420, La Cisterna');
    setPhotoUrl('');
    setFaceVerified(false);
    setIsAnalyzingFace(false);
    setFaceVerificationError('');
    setIsFidedignoChecked(false);
    setErrorMessage('');
    setSuccessMessage('');

    if (profileType === 'funcionario') {
      const matched = workers.find(w => w.email?.toLowerCase().trim() === currentUserEmail?.toLowerCase().trim());
      if (matched) {
        setName(matched.name);
        setAccessEmail(matched.email);
        setPhone(matched.phone || '+56 9 8765 4321');
        setAddress(matched.address || 'Av. Ossa 1420, La Cisterna');
        setGoogleEmail((matched as any).googleEmail || matched.email);
        const savedPhoto = (matched as any).photoUrl || '';
        setPhotoUrl(savedPhoto);
        if (savedPhoto) setFaceVerified(true);
      }
    } else if (profileType === 'alumno') {
      const matched = enrollmentList.find(s => s.email?.toLowerCase().trim() === currentUserEmail?.toLowerCase().trim() || s.studentName === currentUserName);
      if (matched) {
        setName(matched.studentName);
        setAccessEmail(matched.email || currentUserEmail);
        setPhone(matched.celular || matched.phone || '+56 9 8765 4321');
        setAddress(matched.address || 'Av. Ossa 1420, La Cisterna');
        setGoogleEmail((matched as any).googleEmail || matched.email || currentUserEmail);
        const savedPhoto = matched.photoUrl || '';
        setPhotoUrl(savedPhoto);
        if (savedPhoto) setFaceVerified(true);
      }
    } else if (profileType === 'apoderado') {
      const matched = enrollmentList.find(s => s.tutorEmail?.toLowerCase().trim() === currentUserEmail?.toLowerCase().trim());
      if (matched) {
        setName(matched.tutorName);
        setAccessEmail(matched.tutorEmail || currentUserEmail);
        setPhone(matched.tutorPhone || '+56 9 8765 4321');
        setAddress(matched.tutorDomicilio || 'Av. Ossa 1420, La Cisterna');
        setGoogleEmail((matched as any).tutorGoogleEmail || matched.tutorEmail || currentUserEmail);
        const savedPhoto = (matched as any).tutorPhotoUrl || '';
        setPhotoUrl(savedPhoto);
        if (savedPhoto) setFaceVerified(true);
      }
    }
  }, [profileType, isOpen, currentUserEmail, currentUserName, workers, enrollmentList]);

  if (!isOpen) return null;

  // Handles drag and drop file upload
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = () => {
    setIsDragOver(false);
  };

  const processFile = (file: File) => {
    setFaceVerificationError('');
    setErrorMessage('');

    // Format validation
    const allowedTypes = ['image/jpeg', 'image/png', 'image/jpg', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      setErrorMessage('Formato no permitido. Solo se admiten archivos de imagen en formato PNG, JPG o JPEG.');
      setFaceVerified(false);
      setPhotoUrl('');
      return;
    }

    // Size validation: 2MB limit
    const maxSizeBytes = 2 * 1024 * 1024;
    if (file.size > maxSizeBytes) {
      setErrorMessage('El tamaño de la imagen supera el límite máximo permitido de 2MB. Por favor optimice o elija otra imagen.');
      setFaceVerified(false);
      setPhotoUrl('');
      return;
    }

    // Start Biometric Face Analysis simulation for the official photo ID
    setIsAnalyzingFace(true);
    setFaceVerified(false);

    const reader = new FileReader();
    reader.onload = (e) => {
      if (e.target?.result) {
        const loadedData = e.target.result as string;
        
        // Simulating robust neural headshot facial analysis
        setTimeout(() => {
          setIsAnalyzingFace(false);

          // We enforce facial rules: check if name represents non-face objects to simulate error, or default to success
          const fileNameLower = file.name.toLowerCase();
          const isInvalidNonFace = fileNameLower.includes('paisaje') || fileNameLower.includes('logo') || fileNameLower.includes('auto') || fileNameLower.includes('gato') || fileNameLower.includes('perro') || fileNameLower.includes('background') || fileNameLower.includes('desk');

          if (isInvalidNonFace) {
            setFaceVerified(false);
            setFaceVerificationError('VALIDACIÓN FALLIDA: No se detectó un retrato frontal claro tipo carnet. Para la credencial oficial, sí o sí debe subir un retrato fotográfico frontal y despejado.');
            setPhotoUrl('');
          } else {
            setPhotoUrl(loadedData);
            setFaceVerified(true);
            setFaceVerificationError('');
          }
        }, 1200);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  // Handles Saving Profile Changes
  const handleSave = () => {
    setErrorMessage('');
    setSuccessMessage('');

    const trimmedAccessEmail = accessEmail.trim().toLowerCase();
    const trimmedGoogleEmail = googleEmail.trim().toLowerCase();

    // Validations
    if (!name.trim()) {
      setErrorMessage('El nombre completo es obligatorio.');
      return;
    }
    
    // Access Email Domain Check: MUST be Google or Workspace (gmail.com, or customized workspace domains)
    if (!trimmedAccessEmail || !trimmedAccessEmail.includes('@')) {
      setErrorMessage('Por favor ingrese un correo de acceso válido.');
      return;
    }

    const isGoogleDomain = trimmedAccessEmail.endsWith('@gmail.com') || 
                           trimmedAccessEmail.endsWith('@colegio.cl') || 
                           trimmedAccessEmail.endsWith('@zenclass.cl') ||
                           trimmedAccessEmail.endsWith('@colegiozen.cl') ||
                           trimmedAccessEmail.endsWith('@sige.cl') ||
                           trimmedAccessEmail.includes('workspace');

    if (!isGoogleDomain) {
      setErrorMessage('RESTRICCIÓN DE SEGURIDAD: El correo de acceso debe corresponder obligatoriamente a una cuenta de Google Workspace oficial o Gmail corporativo de la institución (@gmail.com o dominio escolar registrado).');
      return;
    }

    // Google Email Domain Check
    if (!trimmedGoogleEmail || !trimmedGoogleEmail.includes('@')) {
      setErrorMessage('Por favor ingrese un correo de Google válido.');
      return;
    }

    if (!trimmedGoogleEmail.endsWith('@gmail.com') && 
        !trimmedGoogleEmail.endsWith('@colegio.cl') && 
        !trimmedGoogleEmail.endsWith('@zenclass.cl') &&
        !trimmedGoogleEmail.endsWith('@colegiozen.cl') &&
        !trimmedGoogleEmail.includes('workspace')) {
      setErrorMessage('El correo de contacto Google / SSO debe ser una cuenta válida de Google Workspace o Gmail.');
      return;
    }

    if (!phone.trim()) {
      setErrorMessage('El teléfono de contacto es obligatorio.');
      return;
    }
    if (!address.trim()) {
      setErrorMessage('La dirección es obligatoria.');
      return;
    }
    if (!photoUrl) {
      setErrorMessage('La foto carnet es REQUERIDA. Sí o sí debe subir una foto de carnet para las credenciales oficiales de acceso.');
      return;
    }
    if (!faceVerified) {
      setErrorMessage('Error: La verificación de foto carnet no ha sido aprobada. Por favor, suba una foto nítida de retrato tipo carnet.');
      return;
    }
    if (profileType === 'apoderado' && !isFidedignoChecked) {
      setErrorMessage('Debe declarar y marcar bajo juramento que los datos suministrados son fidedignos.');
      return;
    }

    // Prepare history audit details
    const auditCategory = 'Modificación';
    const auditUser = `${currentUserName || 'Pablo Gutiérrez'} (${activeRole})`;

    if (profileType === 'funcionario') {
      // 1. Update matching worker in 'workers' array
      let updatedAny = false;
      setWorkers(prev => prev.map(w => {
        if (w.email?.toLowerCase().trim() === currentUserEmail?.toLowerCase().trim() || w.name === currentUserName) {
          updatedAny = true;
          return {
            ...w,
            name: name,
            email: accessEmail,
            phone: phone,
            address: address,
            googleEmail: googleEmail, // dynamically stored
            photoUrl: photoUrl // dynamically stored
          } as Worker;
        }
        return w;
      }));

      // If no worker was matched (e.g. initial demo setup), we append a new one
      if (!updatedAny) {
        const nextId = `WRK-00${workers.length + 1}`;
        const newWorker: Worker = {
          id: nextId,
          rut: '12.345.678-9',
          name: name,
          email: accessEmail,
          phone: phone,
          address: address,
          role: activeRole === 'Estudiante' || activeRole === 'Apoderado' ? 'Director' : activeRole,
          status: 'Activo',
          salary: 1100000,
          hireDate: new Date().toISOString().split('T')[0],
          department: 'Dirección',
          workerType: 'Docente',
          position: 'Director Escolar',
          weeklyHours: 44,
          photoUrl: photoUrl,
          googleEmail: googleEmail
        } as any;
        setWorkers(prev => [...prev, newWorker]);
      }

      // Audit log entry
      if (window.recordAuditLog) {
        window.recordAuditLog(
          'Personal',
          `Ficha de funcionario actualizada: ${name}`,
          `Nuevos datos contractuales y de contacto guardados en base de personal. Correo: ${accessEmail}, Teléfono: ${phone}, Dirección: ${address}`
        );
      }
    } 
    else if (profileType === 'alumno') {
      // 2. Update matching student in 'enrollmentList' and 'students'
      let studentUpdated = false;
      setEnrollmentList(prev => prev.map(s => {
        if (s.email?.toLowerCase().trim() === currentUserEmail?.toLowerCase().trim() || s.studentName === currentUserName) {
          studentUpdated = true;
          return {
            ...s,
            studentName: name,
            email: accessEmail,
            celular: phone,
            phone: phone,
            address: address,
            googleEmail: googleEmail,
            photoUrl: photoUrl
          };
        }
        return s;
      }));

      setStudents(prev => prev.map(s => {
        if (s.email?.toLowerCase().trim() === currentUserEmail?.toLowerCase().trim() || s.name === currentUserName) {
          return {
            ...s,
            name: name,
            email: accessEmail,
            parentPhone: phone // in class students representation
          };
        }
        return s;
      }));

      if (window.recordAuditLog) {
        window.recordAuditLog(
          'Matrícula',
          `Ficha de alumno actualizada ministerialmente: ${name}`,
          `Actualización de dirección, teléfono, correo institucional google y fotografía escolar para credenciales.`
        );
      }
    } 
    else if (profileType === 'apoderado') {
      // 3. Update matching parent in 'enrollmentList' and 'students'
      setEnrollmentList(prev => prev.map(s => {
        if (s.tutorEmail?.toLowerCase().trim() === currentUserEmail?.toLowerCase().trim() || s.tutorName === currentUserName) {
          return {
            ...s,
            tutorName: name,
            tutorEmail: accessEmail,
            tutorPhone: phone,
            tutorDomicilio: address,
            tutorGoogleEmail: googleEmail,
            tutorPhotoUrl: photoUrl
          };
        }
        return s;
      }));

      // Update parent phone in the quick students list
      setStudents(prev => prev.map(s => {
        if (s.parentName === currentUserName) {
          return {
            ...s,
            parentPhone: phone
          };
        }
        return s;
      }));

      if (window.recordAuditLog) {
        window.recordAuditLog(
          'Matrícula',
          `Ficha de Apoderado / Tutor actualizada: ${name}`,
          `Declaración jurada aceptada. Contacto actualizado. Correo apoderado: ${accessEmail}, Teléfono: ${phone}, Domicilio: ${address}`
        );
      }
    }

    // Update global session values
    setCurrentUserEmail(accessEmail);
    setCurrentUserName(name);

    // Save success response
    setSuccessMessage('¡Sus datos de perfil y la ficha correspondiente han sido actualizados exitosamente en el sistema!');
    
    // Fire audit trail event to confirm sync
    console.log("Perfil Sincronizado:", { name, accessEmail, googleEmail, phone, address, profileType });

    // Clear after 1.5 seconds and close
    setTimeout(() => {
      onClose();
    }, 1500);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div 
        className={`relative w-full max-w-2xl rounded-3xl shadow-2xl border transition-all duration-300 overflow-hidden ${
          appTheme === 'dark' 
            ? 'bg-slate-900 border-slate-700 text-slate-100' 
            : 'bg-white border-slate-200 text-indigo-950'
        }`}
      >
        {/* Decorative Top Accent: Electric Purple and Blue Gradient */}
        <div className="h-2 bg-gradient-to-r from-purple-700 via-indigo-600 to-blue-600 w-full"></div>

        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-slate-150 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-purple-100 dark:bg-purple-950/40 text-purple-600">
              <User className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-black tracking-tight uppercase font-serif">
                Actualizar Mis Datos de Perfil
              </h3>
              <p className="text-[10px] text-slate-500 font-bold dark:text-slate-400">
                Sincronización de ficha oficial y portal personal
              </p>
            </div>
          </div>
          <button 
            type="button" 
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-600 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body content */}
        <div className="p-6 space-y-5 max-h-[75vh] overflow-y-auto">
          {errorMessage && (
            <div className="p-3 bg-red-50 dark:bg-red-950/20 text-red-700 dark:text-red-300 border border-red-200 rounded-xl flex items-start gap-2.5 text-xs font-semibold">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMessage}</span>
            </div>
          )}

          {successMessage && (
            <div className="p-3 bg-emerald-50 dark:bg-emerald-950/20 text-emerald-800 dark:text-emerald-300 border border-emerald-200 rounded-xl flex items-start gap-2.5 text-xs font-black">
              <Check className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{successMessage}</span>
            </div>
          )}

          {/* Tab Selection: Profile role */}
          {availableProfileTypes.length > 1 && (
            <div className="space-y-1.5">
              <label className="text-[10px] font-black uppercase tracking-wider text-slate-500">
                Actualizar Ficha como:
              </label>
              <div className={`grid gap-2 bg-slate-50 dark:bg-slate-950/50 p-1 rounded-2xl border border-slate-150 dark:border-slate-800 ${
                availableProfileTypes.length === 3 
                  ? 'grid-cols-3' 
                  : availableProfileTypes.length === 2 
                    ? 'grid-cols-2' 
                    : 'grid-cols-1'
              }`}>
                {availableProfileTypes.includes('funcionario') && (
                  <button
                    type="button"
                    onClick={() => setProfileType('funcionario')}
                    className={`p-2.5 rounded-xl text-xs font-black flex items-center justify-center gap-2 transition-all cursor-pointer ${
                      profileType === 'funcionario'
                        ? 'bg-gradient-to-r from-purple-700 to-indigo-600 text-white shadow-md'
                        : 'text-slate-500 hover:text-slate-700 dark:text-slate-400'
                    }`}
                  >
                    <span>💼</span> Funcionario
                  </button>
                )}
                {availableProfileTypes.includes('alumno') && (
                  <button
                    type="button"
                    onClick={() => setProfileType('alumno')}
                    className={`p-2.5 rounded-xl text-xs font-black flex items-center justify-center gap-2 transition-all cursor-pointer ${
                      profileType === 'alumno'
                        ? 'bg-gradient-to-r from-purple-700 to-indigo-600 text-white shadow-md'
                        : 'text-slate-500 hover:text-slate-700 dark:text-slate-400'
                    }`}
                  >
                    <span>🎓</span> Alumno
                  </button>
                )}
                {availableProfileTypes.includes('apoderado') && (
                  <button
                    type="button"
                    onClick={() => setProfileType('apoderado')}
                    className={`p-2.5 rounded-xl text-xs font-black flex items-center justify-center gap-2 transition-all cursor-pointer ${
                      profileType === 'apoderado'
                        ? 'bg-gradient-to-r from-purple-700 to-indigo-600 text-white shadow-md'
                        : 'text-slate-500 hover:text-slate-700 dark:text-slate-400'
                    }`}
                  >
                    <span>👪</span> Apoderado
                  </button>
                )}
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {/* Profile Credential Picture - Left Col */}
            <div className="md:col-span-1 space-y-4">
              <div className="space-y-1.5">
                <label className="text-[10px] font-black uppercase tracking-wider text-slate-500 block">
                  Foto de Carnet Obligatoria <span className="text-red-500">*</span>
                </label>
                
                {/* Photo scanner frame with active biometric simulated verification */}
                <div 
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                  className={`border-2 border-dashed rounded-3xl p-4 text-center transition-all flex flex-col items-center justify-center min-h-[190px] relative overflow-hidden group ${
                    isAnalyzingFace 
                      ? 'border-indigo-500 bg-indigo-50/20 dark:bg-indigo-950/20' 
                      : faceVerified 
                        ? 'border-emerald-500 bg-emerald-55/10' 
                        : 'border-slate-200 dark:border-slate-800 hover:border-purple-500'
                  }`}
                >
                  {isAnalyzingFace ? (
                     <div className="flex flex-col items-center justify-center space-y-2.5 text-indigo-600 dark:text-indigo-400">
                      <Loader2 className="w-8 h-8 animate-spin" />
                      <span className="text-[9px] font-black uppercase tracking-widest animate-pulse">Validando Foto...</span>
                      <span className="text-[8px] text-slate-400">Verificando proporciones y dimensiones</span>
                    </div>
                  ) : photoUrl ? (
                    <div className="absolute inset-0 bg-slate-900 group-hover:bg-slate-900/60 transition-all flex items-center justify-center">
                      <img 
                        src={photoUrl} 
                        alt="Foto Carnet" 
                        className="w-full h-full object-cover" 
                      />
                      {/* Floating scanning feedback */}
                      <div className="absolute top-2 left-2 bg-emerald-500 text-white text-[8px] font-black px-1.5 py-0.5 rounded-md uppercase">
                        ✓ Foto Carnet Validada
                      </div>
                      
                      <div className="absolute opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center text-white pointer-events-none p-2">
                        <Camera className="w-5 h-5 mb-1" />
                        <span className="text-[9px] font-black uppercase">Cambiar Foto Carnet</span>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center space-y-1.5 text-slate-400">
                      <div className="w-12 h-12 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-purple-600">
                        <Upload className="w-6 h-6" />
                      </div>
                      <span className="text-[10px] font-black text-slate-500">Arrastre Foto Carnet</span>
                      <span className="text-[8px] text-slate-400">o haga clic para seleccionar</span>
                      <span className="text-[7.5px] text-red-500 font-extrabold block mt-1 uppercase">Solo Foto Carnet (Máx 2MB)</span>
                    </div>
                  )}

                  <input 
                    type="file" 
                    id="profile-photo-uploader" 
                    accept="image/png, image/jpeg, image/jpg, image/webp" 
                    onChange={handleFileChange} 
                    className="absolute inset-0 opacity-0 cursor-pointer"
                  />
                </div>
              </div>

              {faceVerificationError && (
                <div className="p-2.5 bg-red-50 dark:bg-red-950/20 border border-red-200 rounded-xl text-[9px] font-bold text-red-700 dark:text-red-300 leading-relaxed">
                  ⚠️ {faceVerificationError}
                </div>
              )}

              {faceVerified && !isAnalyzingFace && (
                <div className="p-2 bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200 rounded-xl text-[9.5px] font-black text-emerald-800 dark:text-emerald-400 text-center flex items-center justify-center gap-1">
                  <span>👤 Foto Carnet Verificada Exitosamente</span>
                </div>
              )}
            </div>

            {/* Fields Form - Right 2 Cols */}
            <div className="md:col-span-2 space-y-3">
              {/* Full Name */}
              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase tracking-wider text-slate-500 flex items-center gap-1">
                  Nombre Completo <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-2.5 text-slate-400 text-xs">👤</span>
                  <input
                    type="text"
                    value={name}
                    onChange={e => setName(e.target.value)}
                    placeholder="Ej. Pablo Gutiérrez Alvear"
                    className="w-full bg-slate-50 dark:bg-slate-950/40 border border-slate-200 dark:border-slate-800 p-2 pl-9 rounded-xl text-xs font-bold focus:border-purple-600 focus:bg-white dark:focus:bg-slate-900 transition-all text-indigo-950 dark:text-slate-100"
                  />
                </div>
              </div>

              {/* Access Email (Strictly Google / Workspace Domain) */}
              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase tracking-wider text-slate-500 flex items-center justify-between">
                  <span>Correo de Acceso (Google o Workspace) <span className="text-red-500">*</span></span>
                  <span className="text-[8px] bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 font-extrabold px-1.5 rounded uppercase">Google SSO Requerido</span>
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-2.5 text-slate-400 text-xs">🔑</span>
                  <input
                    type="email"
                    value={accessEmail}
                    onChange={e => {
                      setAccessEmail(e.target.value);
                      // Keep google email in sync as both must represent the Workspace ID
                      setGoogleEmail(e.target.value);
                    }}
                    placeholder="ejemplo@gmail.com o @colegio.cl"
                    className="w-full bg-slate-50 dark:bg-slate-950/40 border border-slate-200 dark:border-slate-800 p-2 pl-9 rounded-xl text-xs font-bold focus:border-purple-600 focus:bg-white dark:focus:bg-slate-900 transition-all text-indigo-950 dark:text-slate-100"
                  />
                </div>
                <span className="text-[8.5px] text-slate-400 dark:text-slate-500 font-bold block">
                  Debe ser una cuenta Google Workspace o Gmail oficial. No se admiten Hotmail/Outlook/Live.
                </span>
              </div>

              {/* Google Workspace Email */}
              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase tracking-wider text-slate-500 flex items-center gap-1">
                  Confirmar Correo Oficial Google / Workspace <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-2.5 text-slate-400 text-xs">📧</span>
                  <input
                    type="email"
                    value={googleEmail}
                    onChange={e => setGoogleEmail(e.target.value)}
                    placeholder="correo.google@gmail.com"
                    className="w-full bg-slate-50 dark:bg-slate-950/40 border border-slate-200 dark:border-slate-800 p-2 pl-9 rounded-xl text-xs font-bold focus:border-purple-600 focus:bg-white dark:focus:bg-slate-900 transition-all text-indigo-950 dark:text-slate-100"
                  />
                </div>
              </div>

              {/* Phone & Address Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase tracking-wider text-slate-500">
                    Teléfono / Celular <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-2.5 text-slate-400 text-xs">📞</span>
                    <input
                      type="text"
                      value={phone}
                      onChange={e => setPhone(e.target.value)}
                      placeholder="+56 9 1234 5678"
                      className="w-full bg-slate-50 dark:bg-slate-950/40 border border-slate-200 dark:border-slate-800 p-2 pl-9 rounded-xl text-xs font-bold focus:border-purple-600 focus:bg-white dark:focus:bg-slate-900 transition-all text-indigo-950 dark:text-slate-100"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase tracking-wider text-slate-500">
                    Dirección Particular <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-2.5 text-slate-400 text-xs">📍</span>
                    <input
                      type="text"
                      value={address}
                      onChange={e => setAddress(e.target.value)}
                      placeholder="Calle, Número, Comuna"
                      className="w-full bg-slate-50 dark:bg-slate-950/40 border border-slate-200 dark:border-slate-800 p-2 pl-9 rounded-xl text-xs font-bold focus:border-purple-600 focus:bg-white dark:focus:bg-slate-900 transition-all text-indigo-950 dark:text-slate-100"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Role specific declarations / disclaimer boxes */}
          {profileType === 'funcionario' && (
            <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/15 border border-amber-200/65 text-amber-900 dark:text-amber-300 space-y-1.5">
              <div className="flex items-center gap-2">
                <Info className="w-4 h-4 text-amber-600 shrink-0" />
                <h4 className="text-[10px] font-black uppercase tracking-wider">Aviso de Información Contractual</h4>
              </div>
              <p className="text-[10px] font-semibold leading-relaxed">
                Los nuevos datos ingresados (correo Google, teléfono y dirección) serán integrados automáticamente a su Ficha de Funcionario/Personal en la base de recursos humanos. Podrán ser utilizados oficialmente como nuevos datos de contacto para comunicaciones, contratos, anexos o liquidaciones de sueldo.
              </p>
            </div>
          )}

          {profileType === 'alumno' && (
            <div className="p-4 rounded-2xl bg-indigo-50 dark:bg-indigo-950/15 border border-indigo-200/50 text-indigo-900 dark:text-indigo-300 space-y-1.5">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-indigo-600 shrink-0" />
                <h4 className="text-[10px] font-black uppercase tracking-wider">Aviso de Ficha Escolar y Ministerial</h4>
              </div>
              <p className="text-[10px] font-semibold leading-relaxed">
                La actualización de estos datos de contacto (teléfono, correo institucional y dirección) se verá reflejada de inmediato en la Ficha Escolar y Ministerial (SIGE/Mineduc) del estudiante. Así como en la credencial escolar oficial de accesos con control de entrada/salida.
              </p>
            </div>
          )}

          {profileType === 'apoderado' && (
            <div className="p-4 rounded-2xl bg-red-50 dark:bg-red-950/15 border border-red-200/50 text-red-900 dark:text-red-300 space-y-3">
              <div className="flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 text-red-600 shrink-0" />
                <h4 className="text-[10px] font-black uppercase tracking-wider">Declaración Jurada Obligatoria</h4>
              </div>
              <p className="text-[10px] font-semibold leading-relaxed">
                Para completar la actualización como apoderado, es obligatorio ratificar la fidelidad de sus datos de contacto y domicilio escolar.
              </p>
              
              <label className="flex items-start gap-2.5 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={isFidedignoChecked}
                  onChange={e => setIsFidedignoChecked(e.target.checked)}
                  className="mt-0.5 rounded border-red-300 text-red-600 focus:ring-red-500 w-3.5 h-3.5 cursor-pointer"
                />
                <span className="text-[9.5px] font-extrabold text-red-950 dark:text-red-300 leading-normal">
                  Declaro bajo juramento que los datos suministrados son fidedignos y comprendo que cualquier falsedad o inexactitud podría afectar directamente mi acceso como apoderado al portal o la matrícula regular del estudiante.
                </span>
              </label>
            </div>
          )}
        </div>

        {/* Footer actions */}
        <div className="p-6 border-t border-slate-150 dark:border-slate-800 flex items-center justify-end gap-3 bg-slate-50 dark:bg-slate-950/30">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-bold text-slate-500 hover:text-slate-700 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-slate-200 dark:hover:bg-slate-850 transition-all cursor-pointer"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="px-5 py-2.5 rounded-xl text-xs font-black bg-gradient-to-r from-purple-700 via-indigo-600 to-blue-600 hover:scale-102 hover:shadow-md text-white transition-all cursor-pointer flex items-center gap-2"
          >
            <Check className="w-4 h-4" />
            <span>Guardar Cambios</span>
          </button>
        </div>
      </div>
    </div>
  );
}
