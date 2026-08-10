import React, { useState, useEffect, useRef } from 'react';
import { MineducEnrollmentEntry, Worker, AccessLogEntry, Transportist, Course } from '../types';
import { getCollection, saveDocument } from '../lib/api';
import { 
  Scan, 
  Search, 
  CheckCircle, 
  X, 
  ArrowRight, 
  ShieldAlert, 
  Wifi, 
  Users, 
  Clock, 
  UserCheck, 
  FileText, 
  AlertTriangle,
  Award,
  Video,
  Camera,
  Keyboard,
  Settings,
  HelpCircle,
  TrendingUp,
  Bookmark
} from 'lucide-react';
import { Html5Qrcode } from 'html5-qrcode';

interface SeguridadAccesoProps {
  enrollmentList: MineducEnrollmentEntry[];
  workers: Worker[];
  accessLogs: AccessLogEntry[];
  onAddAccessLog: (log: Omit<AccessLogEntry, 'id' | 'timestamp'>) => void;
  onUpdateEnrollmentFull?: (id: string, updatedFields: Partial<MineducEnrollmentEntry>) => void;
  schoolName?: string;
  activeRole?: string;
  activeStudentId?: string;
  courses?: Course[];
}

export default function SeguridadAcceso({
  enrollmentList,
  workers,
  accessLogs,
  onAddAccessLog,
  onUpdateEnrollmentFull,
  schoolName,
  activeRole,
  activeStudentId,
  courses = []
}: SeguridadAccesoProps) {
  const isBlankMode = localStorage.getItem('zenclass_official_blank_production_v17');

  const availableInspectors = isBlankMode 
    ? workers.filter(w => 
        (w.position || '').toLowerCase().includes('inspect') || 
        (w.position || '').toLowerCase().includes('porter') || 
        (w.position || '').toLowerCase().includes('vigilant') || 
        (w.position || '').toLowerCase().includes('guard') ||
        (w.position || '').toLowerCase().includes('secur')
      ).map(w => `${w.name} (${w.position || 'Funcionario'})`)
    : [
        'Marta Tapia Carrasco (Inspector General)',
        'Carlos Nelson Valdivia (Inspector Patio)',
        'Sebastián Muñoz Reyes (Portero Acceso Norte)',
        'Margarita Salinas (Vigilante General)'
      ];

  const savedAccessPoints = isBlankMode 
    ? (() => {
        try {
          const stored = localStorage.getItem('school_access_points');
          const parsed = stored ? JSON.parse(stored) : [];
          return Array.isArray(parsed) && parsed.length > 0 ? parsed.map((ap: any) => ap.name || ap.description) : [];
        } catch { return []; }
      })()
    : [
        'Portón Principal (Calle Prat)',
        'Portón Norte (Básica)',
        'Acceso Lateral (Gimnasio)',
        'Entrada Auxiliar (Parvulario)'
      ];

  // Device Persisted Session settings
  const [activeInspector, setActiveInspector] = useState<string>(() => {
    const isBlank = localStorage.getItem('zenclass_official_blank_production_v17');
    if (isBlank) {
      const filtered = workers.filter(w => 
        (w.position || '').toLowerCase().includes('inspect') || 
        (w.position || '').toLowerCase().includes('porter') || 
        (w.position || '').toLowerCase().includes('vigilant') || 
        (w.position || '').toLowerCase().includes('guard') ||
        (w.position || '').toLowerCase().includes('secur')
      );
      if (filtered.length > 0) return `${filtered[0].name} (${filtered[0].position || 'Funcionario'})`;
      return 'Por Sistema (Tótem Biométrico QR)';
    }
    return localStorage.getItem('school_terminal_inspector') || 'Marta Tapia Carrasco (Inspector General)';
  });

  const [activeGate, setActiveGate] = useState<string>(() => {
    const isBlank = localStorage.getItem('zenclass_official_blank_production_v17');
    if (isBlank) {
      try {
        const stored = localStorage.getItem('school_access_points');
        const parsed = stored ? JSON.parse(stored) : [];
        if (Array.isArray(parsed) && parsed.length > 0) return parsed[0].name || parsed[0].description;
      } catch {}
      return 'Sin Portón Configurado';
    }
    return localStorage.getItem('school_terminal_gate') || 'Portón Principal (Calle Prat)';
  });

  // Transit Action Config
  const [transitType, setTransitType] = useState<'Entrada' | 'Salida' | 'Salida Especial'>('Entrada');
  const [subReasonType, setSubReasonType] = useState<string>('Regular (Jornada General)');
  const [specialExitReason, setSpecialExitReason] = useState<string>('');

  // Selected Student for Special Withdrawal verification
  const [selectedStudentForWithdrawal, setSelectedStudentForWithdrawal] = useState<MineducEnrollmentEntry | null>(null);
  const [legalCheckedId, setLegalCheckedId] = useState<boolean>(false);
  const [legalCheckedSignature, setLegalCheckedSignature] = useState<boolean>(false);

  // Parent Authorization states (only for Salida Especial)
  const [authRole, setAuthRole] = useState<'Apoderado Titular' | 'Apoderado Suplente' | 'Otro Autorizado'>('Apoderado Titular');
  const [customAuthName, setCustomAuthName] = useState<string>('');
  const [customAuthDetails, setCustomAuthDetails] = useState<string>('');

  // Search parameters
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCourse, setSelectedCourse] = useState<string>('');
  const [showSuggestions, setShowSuggestions] = useState<boolean>(false);
  
  // Camera state
  const [cameraActive, setCameraActive] = useState<boolean>(false);
  const [cameraError, setCameraError] = useState<string | null>(null);

  // Focus preservation for barcode gun
  const barcodeInputRef = useRef<HTMLInputElement>(null);
  const [barcodeInputVal, setBarcodeInputVal] = useState<string>('');

  // Commercial non-blocking scan error State
  const [scanError, setScanError] = useState<string | null>(null);

  // Success Feedback overlay
  const [successOverlay, setSuccessOverlay] = useState<{
    student: MineducEnrollmentEntry;
    action: 'Entrada' | 'Salida' | 'Salida Especial';
    status: string;
    gate: string;
    inspector: string;
    details?: string;
    authorizedStr?: string;
  } | null>(null);

  const [overlayTimeLeft, setOverlayTimeLeft] = useState<number>(3);
  const overlayTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Transport management and assignment state variables
  const [activeTab, setActiveTab] = useState<'terminal' | 'pantalla-llamados' | 'transportistas'>('terminal');
  const [transportists, setTransportists] = useState<Transportist[]>([]);

  // Fetch transportists from Firestore
  useEffect(() => {
    getCollection<Transportist>('school_transportists').then(setTransportists);
  }, []);

  // One-time clean up to ensure simulated/pre-created transportists and arrivals are fully deleted
  useEffect(() => {
    const hasClearedSimulated = localStorage.getItem('school_transportists_sim_cleared_v1');
    if (!hasClearedSimulated) {
      localStorage.setItem('school_transportists', JSON.stringify([]));
      localStorage.setItem('school_arrived_transporters', JSON.stringify([]));
      localStorage.setItem('school_transportists_sim_cleared_v1', 'true');
      setTransportists([]);
      setArrivedTransporters([]);
    }
  }, []);

  const [isEditingTransportist, setIsEditingTransportist] = useState<boolean>(false);
  const [editingTransportistId, setEditingTransportistId] = useState<string | null>(null);
  const [transportistName, setTransportistName] = useState<string>('');
  const [transportistType, setTransportistType] = useState<'particular' | 'colegio'>('particular');
  const [transportistRut, setTransportistRut] = useState<string>('');
  const [transportistPhone, setTransportistPhone] = useState<string>('');
  const [transportistPlate, setTransportistPlate] = useState<string>('');
  const [transportistRoute, setTransportistRoute] = useState<string>('');
  const [transportistCapacity, setTransportistCapacity] = useState<number>(15);
  const [transportistPhoto, setTransportistPhoto] = useState<string>('');
  const [transportistSchedules, setTransportistSchedules] = useState<string>('');

  // Additional legally required transportist states
  const [driverLicenseClass, setDriverLicenseClass] = useState<string>('');
  const [driverLicenseExpiry, setDriverLicenseExpiry] = useState<string>('');
  const [vehicleBrand, setVehicleBrand] = useState<string>('');
  const [vehicleModel, setVehicleModel] = useState<string>('');
  const [vehicleYear, setVehicleYear] = useState<number>(2020);
  const [revisionTecnicaExpiry, setRevisionTecnicaExpiry] = useState<string>('');
  const [padronFile, setPadronFile] = useState<string>('');
  const [assistantName, setAssistantName] = useState<string>('');
  const [assistantRut, setAssistantRut] = useState<string>('');
  const [assistantPhone, setAssistantPhone] = useState<string>('');
  const [permitsInfo, setPermitsInfo] = useState<string>('');
  const [emergencyContactName, setEmergencyContactName] = useState<string>('');
  const [emergencyContactPhone, setEmergencyContactPhone] = useState<string>('');
  const [emergencyInsurance, setEmergencyInsurance] = useState<string>('');
  const [transportistDocs, setTransportistDocs] = useState<{ id: string; name: string; status: 'Pendiente' | 'Entregado' | 'No Aplica'; uploadedAt?: string; fileName?: string; }[]>([]);

  // Credential viewing state
  const [selectedCredentialTransportist, setSelectedCredentialTransportist] = useState<Transportist | null>(null);

  // Credential Customization Config
  const [credentialConfig, setCredentialConfig] = useState<{
    schoolName: string;
    badgeHeader: string;
    badgeSubHeader: string;
    badgeColor: string;
    securitySealText: string;
    showPhone: boolean;
    showVehicle: boolean;
  }>(() => {
    try {
      const stored = localStorage.getItem('school_transportist_credential_config');
      if (stored) return JSON.parse(stored);
    } catch {}
    return {
      schoolName: 'Liceo Bicentenario "San Carlos"',
      badgeHeader: 'CREDENCIAL DE ACCESO AUTORIZADO',
      badgeSubHeader: 'MINISTERIO DE TRANSPORTES',
      securitySealText: 'Revisiones técnicas y licencias vigentes ante el MINEDUC.',
      showPhone: true,
      showVehicle: true,
      badgeColor: '#8b5cf6' // violet
    };
  });

  // Persist credential config
  useEffect(() => {
    localStorage.setItem('school_transportist_credential_config', JSON.stringify(credentialConfig));
  }, [credentialConfig]);

  const [isCredentialConfigExpanded, setIsCredentialConfigExpanded] = useState<boolean>(false);

  // TV Screen Real-time States
  const [currentTime, setCurrentTime] = useState<Date>(new Date());
  const [isTvFullscreen, setIsTvFullscreen] = useState<boolean>(false);
  const [tvSelectedGateFilter, setTvSelectedGateFilter] = useState<string>('all');

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  // State for manual transportist arrival input (by RUT or Route/Recorrido)
  const [manualArrivalInput, setManualArrivalInput] = useState<string>('');
  const [manualArrivalSuccess, setManualArrivalSuccess] = useState<string | null>(null);
  const [manualArrivalError, setManualArrivalError] = useState<string | null>(null);

  // Auto-clear manual arrival messages after 5 seconds
  useEffect(() => {
    if (manualArrivalSuccess || manualArrivalError) {
      const timer = setTimeout(() => {
        setManualArrivalSuccess(null);
        setManualArrivalError(null);
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [manualArrivalSuccess, manualArrivalError]);

  // Transit Errors state (Salida sin Entrada)
  const [transitErrors, setTransitErrors] = useState<{
    id: string;
    studentId: string;
    studentName: string;
    grade: string;
    action: 'Salida' | 'Salida Especial';
    timestamp: string;
    solved: boolean;
  }[]>(() => {
    try {
      const stored = localStorage.getItem('school_transit_errors');
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  // Persist transit errors to localStorage
  useEffect(() => {
    localStorage.setItem('school_transit_errors', JSON.stringify(transitErrors));
  }, [transitErrors]);

  // Active/Arrived Transporters on school grounds
  const [arrivedTransporters, setArrivedTransporters] = useState<{ id: string; arrivedAt: string; status: 'Esperando' | 'Cargando' | 'Listo' | 'Salido'; activeSchedule?: string }[]>([]);

  // Fetch arrived transporters from Firestore
  useEffect(() => {
    getCollection('school_arrived_transporters')
      .then((data: any) => setArrivedTransporters(data))
      .catch(console.error);
  }, []);

  const [assignStudentId, setAssignStudentId] = useState<string>('');
  const [assignTransportistId, setAssignTransportistId] = useState<string>('');
  const [studentSearchTerm, setStudentSearchTerm] = useState<string>('');
  const [assignDepartureSchedule, setAssignDepartureSchedule] = useState<string>('General');
  const [assignCustomSchedule, setAssignCustomSchedule] = useState<string>('');

  // Save arrived transporters to Firestore
  const saveArrivedTransporters = async (transporters: typeof arrivedTransporters) => {
    for (const t of transporters) {
        await saveDocument('school_arrived_transporters', t.id, t);
    }
  };

  // Sync state across multiple open tabs/devices in real time!
  useEffect(() => {
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'school_arrived_transporters') {
        try {
          setArrivedTransporters(e.newValue ? JSON.parse(e.newValue) : []);
        } catch {}
      }
      if (e.key === 'school_transportists') {
        try {
          setTransportists(e.newValue ? JSON.parse(e.newValue) : []);
        } catch {}
      }
    };
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  // Web Audio chime generator
  const playArrivalChime = () => {
    try {
      const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const now = ctx.currentTime;
      
      const playTone = (freq: number, delay: number, duration: number) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + delay);
        
        gain.gain.setValueAtTime(0, now + delay);
        gain.gain.linearRampToValueAtTime(0.25, now + delay + 0.05);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + delay + duration);
        
        osc.connect(gain);
        gain.connect(ctx.destination);
        
        osc.start(now + delay);
        osc.stop(now + delay + duration);
      };
      
      // Major chord arpeggio: C5 (523.25 Hz), E5 (659.25 Hz), G5 (783.99 Hz), C6 (1046.50 Hz)
      playTone(523.25, 0, 0.4);
      playTone(659.25, 0.1, 0.4);
      playTone(783.99, 0.2, 0.4);
      playTone(1046.50, 0.3, 0.6);
    } catch (err) {
      console.log("Audio not allowed or blocked:", err);
    }
  };

  const handleMarkTransportistArrival = (t: Transportist) => {
    const existing = arrivedTransporters.find(x => x.id === t.id);
    if (existing) {
      if (existing.status !== 'Salido') {
        setScanError(`El transportista "${t.name}" ya se encuentra registrado como arribado.`);
        return;
      }
      
      // Allow re-entering if status is 'Salido'
      setArrivedTransporters(prev => prev.map(x => 
        x.id === t.id 
          ? { 
              ...x, 
              status: 'Esperando' as const, 
              arrivedAt: new Date().toLocaleTimeString('es-CL', { hour: '2-digit', minute: '2-digit', second: '2-digit' }) 
            }
          : x
      ));
      playArrivalChime();
      
      setSuccessOverlay({
        student: {
          id: t.id,
          studentName: t.name,
          rut: t.rut || 'S/R',
          grade: t.type === 'colegio' ? `Recorrido: ${t.routeNumber || 'N/A'}` : 'Particular',
          status: 'Vigente',
        } as any,
        action: 'Entrada',
        status: 'A Tiempo',
        gate: activeGate,
        inspector: activeInspector,
        details: `🚍 ¡Re-ingreso de Transporte! ${t.type === 'colegio' ? `Ruta: ${t.routeNumber}` : `Furgón: ${t.name}`} para retiro de alumnos en nuevo horario.`
      });
      return;
    }
    
    const newArrival = {
      id: t.id,
      arrivedAt: new Date().toLocaleTimeString('es-CL', { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      status: 'Esperando' as const
    };
    
    setArrivedTransporters(prev => [newArrival, ...prev]);
    playArrivalChime();
    
    // Trigger successful scanner feedback overlay with custom details
    setSuccessOverlay({
      student: {
        id: t.id,
        studentName: t.name,
        rut: t.rut || 'S/R',
        grade: t.type === 'colegio' ? `Recorrido: ${t.routeNumber || 'N/A'}` : 'Particular',
        status: 'Vigente',
      } as any,
      action: 'Entrada',
      status: 'A Tiempo',
      gate: activeGate,
      inspector: activeInspector,
      details: `🚍 ¡Llegó Transporte Escolar! ${t.type === 'colegio' ? `Ruta: ${t.routeNumber}` : `Furgón: ${t.name}`}`
    });
  };

  // Helper to determine if a student has scanned/exited today
  const hasStudentExitedToday = (studentId: string) => {
    const todayStr = new Date().toDateString();
    return accessLogs.some(log => {
      if (log.rut === undefined) return false;
      const cleanLogRut = log.rut.replace(/[^0-9kK]/g, '').toLowerCase();
      const s = enrollmentList.find(stud => stud.id === studentId);
      if (!s) return false;
      const cleanStudRut = s.rut.replace(/[^0-9kK]/g, '').toLowerCase();
      if (cleanLogRut !== cleanStudRut) return false;
      
      if (log.action !== 'Salida' && log.action !== 'Salida Especial') return false;
      
      try {
        const logDateStr = new Date(log.timestamp).toDateString();
        return logDateStr === todayStr;
      } catch {
        return log.timestamp.includes(new Date().toISOString().split('T')[0]);
      }
    });
  };

  // Helper to determine if a student has scanned/entered today
  const hasStudentEnteredToday = (studentId: string) => {
    const todayStr = new Date().toDateString();
    return accessLogs.some(log => {
      if (log.rut === undefined) return false;
      const cleanLogRut = log.rut.replace(/[^0-9kK]/g, '').toLowerCase();
      const s = enrollmentList.find(stud => stud.id === studentId);
      if (!s) return false;
      const cleanStudRut = s.rut.replace(/[^0-9kK]/g, '').toLowerCase();
      if (cleanLogRut !== cleanStudRut) return false;
      
      if (log.action !== 'Entrada') return false;
      
      try {
        const logDateStr = new Date(log.timestamp).toDateString();
        return logDateStr === todayStr;
      } catch {
        return log.timestamp.includes(new Date().toISOString().split('T')[0]);
      }
    });
  };

  // Auto-complete transport status to "Salido" when all expected students (those who entered today) have exited
  useEffect(() => {
    let updated = false;
    const newArrived = arrivedTransporters.map(arrival => {
      if (arrival.status === 'Salido') return arrival;
      const t = transportists.find(trans => trans.id === arrival.id);
      if (!t) return arrival;
      
      const assignedStudents = enrollmentList.filter(s => s.transportistId === t.id);
      const expectedStudents = assignedStudents.filter(s => hasStudentEnteredToday(s.id));
      
      // Auto-complete only if there are expected students and all have exited
      if (expectedStudents.length > 0) {
        const pending = expectedStudents.filter(s => !hasStudentExitedToday(s.id));
        if (pending.length === 0) {
          updated = true;
          return { ...arrival, status: 'Salido' as const };
        }
      }
      return arrival;
    });
    
    if (updated) {
      setArrivedTransporters(newArrived);
    }
  }, [accessLogs, enrollmentList, transportists, arrivedTransporters]);

  // Persist transportists to Firestore on change
  useEffect(() => {
    transportists.forEach(t => {
      saveDocument('school_transportists', t.id, t).catch(console.error);
    });
  }, [transportists]);

  // Persist device configuration
  useEffect(() => {
    localStorage.setItem('school_terminal_inspector', activeInspector);
  }, [activeInspector]);

  useEffect(() => {
    localStorage.setItem('school_terminal_gate', activeGate);
  }, [activeGate]);

  // Auto-clear scan error after 4 seconds
  useEffect(() => {
    if (scanError) {
      const errorTimer = setTimeout(() => {
        setScanError(null);
      }, 4000);
      return () => clearTimeout(errorTimer);
    }
  }, [scanError]);

  // Hands-free high-speed auto-submit reader effect:
  // If the barcode/QR gun deposits characters into the input,
  // we wait 300ms after the last character is received, and if it's a valid candidate (len >= 5),
  // we automatically process it instantly without hitting "Enter" or clicking any buttons!
  useEffect(() => {
    if (!barcodeInputVal || barcodeInputVal.trim().length < 5) return;

    const timer = setTimeout(() => {
      handleProcessRUTScan(barcodeInputVal);
      setBarcodeInputVal('');
    }, 300);

    return () => clearTimeout(timer);
  }, [barcodeInputVal]);

  // Handle default subReason types based on transit action
  useEffect(() => {
    if (transitType === 'Entrada') {
      setSubReasonType('Regular (Jornada General)');
    } else if (transitType === 'Salida') {
      setSubReasonType('Fin de Jornada Oficial');
    } else {
      setSubReasonType('Cita / Tratamiento Médico');
    }
    // Deep wipe of security selection when transition type is toggled
    setSelectedStudentForWithdrawal(null);
    setLegalCheckedId(false);
    setLegalCheckedSignature(false);
  }, [transitType]);

  // Keep focus on reader input for physical barcode scanner guns intelligently
  useEffect(() => {
    const handleGlobalClick = (e: MouseEvent) => {
      const activeEl = document.activeElement;
      const clickedEl = e.target as HTMLElement;

      // Check if we are clicking on/focusing an input/select/textarea element that is NOT the barcode input
      if (
        (clickedEl.tagName === 'INPUT' && clickedEl !== barcodeInputRef.current) ||
        clickedEl.tagName === 'SELECT' ||
        clickedEl.tagName === 'TEXTAREA' ||
        clickedEl.tagName === 'BUTTON' ||
        clickedEl.closest('button') ||
        clickedEl.closest('select') ||
        clickedEl.closest('.manual-search-container') ||
        (activeEl && activeEl.tagName === 'INPUT' && activeEl !== barcodeInputRef.current) ||
        (activeEl && activeEl.tagName === 'SELECT') ||
        (activeEl && activeEl.tagName === 'TEXTAREA')
      ) {
        // Do not steal focus if user is actively interacting with another input or control
        return;
      }

      if (barcodeInputRef.current) {
        barcodeInputRef.current.focus();
      }
    };

    document.addEventListener('click', handleGlobalClick);
    
    // Initial safe trigger with safety delay
    const initialFocusTimer = setTimeout(() => {
      if (barcodeInputRef.current) {
        barcodeInputRef.current.focus();
      }
    }, 500);

    return () => {
      document.removeEventListener('click', handleGlobalClick);
      clearTimeout(initialFocusTimer);
    };
  }, []);

  // Web Camera QR Code Decoding Engine (real html5-qrcode)
  useEffect(() => {
    let html5QrcodeScanner: Html5Qrcode | null = null;
    
    if (cameraActive) {
      setCameraError(null);
      // Wait for DOM layout
      setTimeout(() => {
        try {
          html5QrcodeScanner = new Html5Qrcode('seguridad-webcam-reader');
          html5QrcodeScanner.start(
            { facingMode: 'environment' },
            {
              fps: 15,
              qrbox: (width, height) => {
                const size = Math.min(width, height) * 0.7;
                return { width: size, height: size };
              }
            },
            (decodedText) => {
              // Successfully decoded student RUT/ID!
              handleProcessRUTScan(decodedText);
              // Trigger a tactile success buzz if available
              if (navigator.vibrate) {
                navigator.vibrate(120);
              }
            },
            (errorMessage) => {
              // Silent redundancy logs
            }
          ).catch((err) => {
            console.error('Camera startup failure:', err);
            setCameraError('No se pudo acceder a la cámara. Verifique los permisos del dispositivo u otorgue acceso en una nueva pestaña.');
            setCameraActive(false);
          });
        } catch (catchedErr: any) {
          console.error(catchedErr);
          setCameraError(catchedErr?.message || 'Error al iniciar escáner.');
          setCameraActive(false);
        }
      }, 300);
    }

    return () => {
      if (html5QrcodeScanner) {
        if (html5QrcodeScanner.isScanning) {
          html5QrcodeScanner.stop().catch(e => console.warn('Error stopping reader:', e));
        }
      }
    };
  }, [cameraActive]);

  // Overlay Countdown closer
  useEffect(() => {
    if (successOverlay) {
      setOverlayTimeLeft(3);
      if (overlayTimerRef.current) clearInterval(overlayTimerRef.current);
      
      overlayTimerRef.current = setInterval(() => {
        setOverlayTimeLeft(prev => {
          if (prev <= 1) {
            if (overlayTimerRef.current) clearInterval(overlayTimerRef.current);
            setSuccessOverlay(null);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => {
      if (overlayTimerRef.current) clearInterval(overlayTimerRef.current);
    };
  }, [successOverlay]);

  // Core business logic: Process student accession
  const handleMarkAccess = (student: MineducEnrollmentEntry) => {
    // If we're performing a special withdrawal, the inspector must validate the details before completing the mark
    if (transitType === 'Salida Especial') {
      setSelectedStudentForWithdrawal(student);
      setLegalCheckedId(false);
      setLegalCheckedSignature(false);
      setSearchQuery('');
      setShowSuggestions(false);
      return;
    }

    // Verify if trying to record a standard exit but student didn't enter today
    if (transitType === 'Salida' && !hasStudentEnteredToday(student.id)) {
      const errorExists = transitErrors.some(e => e.studentId === student.id && !e.solved);
      if (!errorExists) {
        const newErr = {
          id: 'ERR-' + Date.now(),
          studentId: student.id,
          studentName: student.studentName,
          grade: student.grade || 'Sin Curso',
          action: 'Salida' as const,
          timestamp: new Date().toLocaleTimeString('es-CL'),
          solved: false
        };
        setTransitErrors(prev => [newErr, ...prev]);
      }
      setScanError(`⚠️ Entrada Faltante: ${student.studentName} no registra ingreso hoy. El inspector debe corregir el error.`);
      return;
    }

    // Check if student has active alerts
    const hasUnauthAlert = student.unauthorizedWithdrawalAlert && student.unauthorizedWithdrawalAlert.trim().length > 0;
    
    // Status calculation mapping
    let computedStatus: 'A Tiempo' | 'Atraso Justificado' | 'Atrasado' | 'Salida Autorizada' = 'A Tiempo';
    if (transitType === 'Entrada') {
      if (subReasonType.includes('Atraso') || subReasonType.includes('Tardío')) {
        computedStatus = 'Atrasado';
      }
    } else {
      computedStatus = 'Salida Autorizada';
    }

    // Determine authorization details
    let finalAuthStr = 'N/A';
    if (transitType === 'Salida Especial') {
      if (authRole === 'Apoderado Titular') {
        finalAuthStr = `Autorizado por Titular: ${student.tutorName || 'Apoderado no registrado'}`;
      } else if (authRole === 'Apoderado Suplente') {
        finalAuthStr = `Autorizado por Suplente: ${student.tutorSuplenteName || 'Suplente no registrado'}`;
      } else {
        finalAuthStr = `Autorizado por Tercero: ${customAuthName || 'Persona autorizada'} (RUT: ${customAuthDetails || 'Sin indicar'})`;
      }
    }

    // Create log object
    const newLogObj: Omit<AccessLogEntry, 'id' | 'timestamp'> = {
      name: student.studentName,
      rut: student.rut,
      gradeOrDept: student.grade || 'Sin Curso',
      type: 'Estudiante',
      action: transitType,
      status: computedStatus,
      specialExitReason: transitType !== 'Entrada' ? (specialExitReason || subReasonType) : undefined,
      reasonType: subReasonType,
      gate: activeGate,
      responsibleInspector: activeInspector,
      authorizedBy: transitType === 'Entrada' ? 'N/A' : authRole,
      authorizerName: transitType === 'Entrada' ? undefined : (authRole === 'Apoderado Titular' ? student.tutorName : authRole === 'Apoderado Suplente' ? student.tutorSuplenteName : customAuthName),
      authorizerDetails: transitType === 'Entrada' ? undefined : (authRole === 'Apoderado Titular' ? `Madre/Padre - RUT ${student.tutorRut || 'S/R'}` : authRole === 'Apoderado Suplente' ? `Suplente - RUT ${student.tutorSuplenteRut || 'S/R'}` : customAuthDetails)
    };

    // Commit to database
    onAddAccessLog(newLogObj);

    // Save success metadata for display
    setSuccessOverlay({
      student,
      action: transitType,
      status: computedStatus,
      gate: activeGate,
      inspector: activeInspector,
      details: transitType !== 'Entrada' ? (specialExitReason || subReasonType) : subReasonType,
      authorizedStr: transitType !== 'Entrada' ? finalAuthStr : undefined
    });

    // Reset temporary Student selection states
    setSearchQuery('');
    setSpecialExitReason('');
    setCustomAuthName('');
    setCustomAuthDetails('');
    setShowSuggestions(false);
  };

  // Explicit, legally-tracked confirmation of student Special Withdrawal (Retiro Especial)
  const handleConfirmWithdrawal = () => {
    if (!selectedStudentForWithdrawal) return;
    
    const student = selectedStudentForWithdrawal;

    // Verify if trying to record a special withdrawal but student didn't enter today
    if (!hasStudentEnteredToday(student.id)) {
      const errorExists = transitErrors.some(e => e.studentId === student.id && !e.solved);
      if (!errorExists) {
        const newErr = {
          id: 'ERR-' + Date.now(),
          studentId: student.id,
          studentName: student.studentName,
          grade: student.grade || 'Sin Curso',
          action: 'Salida Especial' as const,
          timestamp: new Date().toLocaleTimeString('es-CL'),
          solved: false
        };
        setTransitErrors(prev => [newErr, ...prev]);
      }
      setScanError(`⚠️ Entrada Faltante: ${student.studentName} no registra ingreso hoy. El inspector debe corregir el error.`);
      setSelectedStudentForWithdrawal(null);
      return;
    }

    const computedStatus = 'Salida Autorizada';

    // Determine authorization details
    let finalAuthStr = 'N/A';
    let finalAuthorizerName = '';
    let finalAuthorizerDetails = '';

    if (authRole === 'Apoderado Titular') {
      finalAuthStr = `Autorizado por Titular: ${student.tutorName || 'Apoderado no registrado'}`;
      finalAuthorizerName = student.tutorName;
      finalAuthorizerDetails = `${student.tutorRelationship || 'Tutor Principal'} - RUT ${student.tutorRut || 'S/R'} - Fono: ${student.tutorPhone || 'S/N'}`;
    } else if (authRole === 'Apoderado Suplente') {
      finalAuthStr = `Autorizado por Suplente: ${student.tutorSuplenteName || 'Suplente no registrado'}`;
      finalAuthorizerName = student.tutorSuplenteName || 'Suplente';
      finalAuthorizerDetails = `Suplente (${student.tutorSuplenteRelationship || 'N/A'}) - RUT ${student.tutorSuplenteRut || 'S/R'} - Fono: ${student.tutorSuplentePhone || 'S/N'}`;
    } else {
      finalAuthStr = `Autorizado por Tercero: ${customAuthName || 'Persona autorizada'} (${customAuthDetails || 'Sin indicar'})`;
      finalAuthorizerName = customAuthName || 'Tercero';
      finalAuthorizerDetails = customAuthDetails || 'Detalles s/d';
    }

    // Create log object
    const newLogObj: Omit<AccessLogEntry, 'id' | 'timestamp'> = {
      name: student.studentName,
      rut: student.rut,
      gradeOrDept: student.grade || 'Sin Curso',
      type: 'Estudiante',
      action: 'Salida Especial',
      status: computedStatus,
      specialExitReason: specialExitReason || subReasonType,
      reasonType: subReasonType,
      gate: activeGate,
      responsibleInspector: activeInspector,
      authorizedBy: authRole,
      authorizerName: finalAuthorizerName,
      authorizerDetails: finalAuthorizerDetails
    };

    // Commit to database
    onAddAccessLog(newLogObj);

    // Save success metadata for display
    setSuccessOverlay({
      student,
      action: 'Salida Especial',
      status: computedStatus,
      gate: activeGate,
      inspector: activeInspector,
      details: specialExitReason || subReasonType,
      authorizedStr: finalAuthStr
    });

    // Reset temporary Student selection states
    setSearchQuery('');
    setSpecialExitReason('');
    setCustomAuthName('');
    setCustomAuthDetails('');
    setSelectedStudentForWithdrawal(null);
    setLegalCheckedId(false);
    setLegalCheckedSignature(false);
    setShowSuggestions(false);
  };

  // Match scanned/entered string to student or worker
  const handleProcessRUTScan = (scannedRut: string) => {
    if (!scannedRut || scannedRut.trim() === '') return;
    
    let cleanScanned = scannedRut.trim();

    // Support QR codes containing URLs by extracting the last segment or query param
    try {
      if (cleanScanned.startsWith('http://') || cleanScanned.startsWith('https://')) {
        const url = new URL(cleanScanned);
        const searchParams = url.searchParams;
        if (searchParams.has('rut')) {
          cleanScanned = searchParams.get('rut') || cleanScanned;
        } else if (searchParams.has('id')) {
          cleanScanned = searchParams.get('id') || cleanScanned;
        } else {
          const pathname = url.pathname;
          const segments = pathname.split('/').filter(Boolean);
          if (segments.length > 0) {
            cleanScanned = segments[segments.length - 1];
          }
        }
      }
    } catch (e) {
      // Not a URL
    }

    // Strip out unnecessary chars for normalized comparisons (keep numbers and K/k)
    const normalizedScanned = cleanScanned.replace(/[^0-9kK]/g, '').toLowerCase();

    // Look for transportist matching RUT or ID (Credential scan)
    const foundTransportist = transportists.find(t => {
      const cleanTRut = (t.rut || '').replace(/[^0-9kK]/g, '').toLowerCase();
      return cleanTRut === normalizedScanned || t.id.toLowerCase() === cleanScanned.toLowerCase();
    });

    if (foundTransportist) {
      handleMarkTransportistArrival(foundTransportist);
      setSearchQuery('');
      setBarcodeInputVal('');
      return true;
    }

    // Look for student matching RUT or ID
    const foundStudent = enrollmentList.find(s => {
      const cleanStudRut = s.rut.replace(/[^0-9kK]/g, '').toLowerCase();
      return cleanStudRut === normalizedScanned || s.id.toLowerCase() === cleanScanned.toLowerCase();
    });

    if (foundStudent) {
      if (transitType === 'Salida Especial') {
        setSelectedStudentForWithdrawal(foundStudent);
        setLegalCheckedId(false);
        setLegalCheckedSignature(false);
        setSearchQuery('');
        return true;
      }
      handleMarkAccess(foundStudent);
      return true;
    } else {
      // Also look for worker/staff
      const foundWorker = workers.find(w => {
        const cleanWorkRut = w.rut.replace(/[^0-9kK]/g, '').toLowerCase();
        return cleanWorkRut === normalizedScanned || w.id.toLowerCase() === cleanScanned.toLowerCase();
      });

      if (foundWorker) {
        const newLogObj: Omit<AccessLogEntry, 'id' | 'timestamp'> = {
          name: foundWorker.name,
          rut: foundWorker.rut,
          gradeOrDept: foundWorker.department || 'Personal',
          type: 'Profesor/Funcionario',
          action: transitType,
          status: 'A Tiempo',
          gate: activeGate,
          responsibleInspector: activeInspector,
          reasonType: transitType === 'Entrada' ? 'Ingreso Funcionario' : 'Salida Funcionario'
        };
        onAddAccessLog(newLogObj);

        setSuccessOverlay({
          student: {
            id: foundWorker.id,
            studentName: foundWorker.name,
            rut: foundWorker.rut,
            grade: foundWorker.department || 'Personal',
            status: 'Vigente',
          } as any,
          action: transitType,
          status: 'A Tiempo',
          gate: activeGate,
          inspector: activeInspector,
          details: transitType === 'Entrada' ? 'Ingreso Personal / Funcionario' : 'Salida Personal / Funcionario'
        });

        setSearchQuery('');
        return true;
      } else {
        setScanError(`Código, RUT o ID "${scannedRut}" (RUT normalizado: "${normalizedScanned}") no fue encontrado en los registros de matrícula ni del personal administrativo.`);
        return false;
      }
    }
  };

  // Transporter management handlers
  const handleMarkArrivalByRutOrRoute = (input: string) => {
    if (!input || input.trim() === '') return;
    const cleanInput = input.trim();
    const normalized = cleanInput.replace(/[^0-9kK]/g, '').toLowerCase();

    // 1. Find by RUT (exact normalized match) or ID
    let found = transportists.find(t => {
      const cleanTRut = (t.rut || '').replace(/[^0-9kK]/g, '').toLowerCase();
      return (cleanTRut !== '' && cleanTRut === normalized) || t.id.toLowerCase() === cleanInput.toLowerCase();
    });

    // 2. If not found, find by Route/Recorrido (case-insensitive substring or exact match)
    if (!found) {
      found = transportists.find(t => {
        if (!t.routeNumber) return false;
        const routeLower = t.routeNumber.toLowerCase();
        const inputLower = cleanInput.toLowerCase();
        return routeLower === inputLower || 
               routeLower.includes(inputLower) || 
               inputLower.includes(routeLower);
      });
    }

    if (found) {
      if (arrivedTransporters.some(x => x.id === found!.id && x.status !== 'Salido')) {
        setManualArrivalError(`El transportista "${found.name}" ya se encuentra registrado como arribado.`);
        setManualArrivalSuccess(null);
        return;
      }
      handleMarkTransportistArrival(found);
      setManualArrivalSuccess(`¡Arribo registrado con éxito para "${found.name}" (${found.type === 'colegio' ? `Recorrido: ${found.routeNumber}` : `Patente: ${found.plateNumber}`})!`);
      setManualArrivalError(null);
      setManualArrivalInput('');
    } else {
      setManualArrivalError(`No se encontró ningún transportista con el RUT o Número de Recorrido "${cleanInput}".`);
      setManualArrivalSuccess(null);
    }
  };

  const handleSaveTransportist = (e: React.FormEvent) => {
    e.preventDefault();
    if (!transportistName.trim()) return;

    if (editingTransportistId) {
      // Edit mode
      setTransportists(prev => prev.map(t => {
        if (t.id === editingTransportistId) {
          return {
            ...t,
            name: transportistName.trim(),
            type: transportistType,
            rut: transportistRut.trim() || undefined,
            phone: transportistPhone.trim() || undefined,
            plateNumber: transportistPlate.trim() || undefined,
            routeNumber: transportistType === 'colegio' ? (transportistRoute.trim() || undefined) : undefined,
            capacity: Number(transportistCapacity) || 15,
            photoUrl: transportistPhoto.trim() || undefined,
            
            // New legal attributes
            driverLicenseClass: driverLicenseClass.trim() || undefined,
            driverLicenseExpiry: driverLicenseExpiry.trim() || undefined,
            vehicleBrand: vehicleBrand.trim() || undefined,
            vehicleModel: vehicleModel.trim() || undefined,
            vehicleYear: Number(vehicleYear) || undefined,
            revisionTecnicaExpiry: revisionTecnicaExpiry.trim() || undefined,
            padronFile: padronFile.trim() || undefined,
            assistantName: assistantName.trim() || undefined,
            assistantRut: assistantRut.trim() || undefined,
            assistantPhone: assistantPhone.trim() || undefined,
            permitsInfo: permitsInfo.trim() || undefined,
            emergencyContactName: emergencyContactName.trim() || undefined,
            emergencyContactPhone: emergencyContactPhone.trim() || undefined,
            emergencyInsurance: emergencyInsurance.trim() || undefined,
            documents: transportistDocs,
            withdrawalSchedules: transportistSchedules.split(',').map(s => s.trim()).filter(Boolean)
          };
        }
        return t;
      }));
    } else {
      // Create mode
      const newTransportist: Transportist = {
        id: `TR-${Date.now()}`,
        name: transportistName.trim(),
        type: transportistType,
        rut: transportistRut.trim() || undefined,
        phone: transportistPhone.trim() || undefined,
        plateNumber: transportistPlate.trim() || undefined,
        routeNumber: transportistType === 'colegio' ? (transportistRoute.trim() || undefined) : undefined,
        capacity: Number(transportistCapacity) || 15,
        photoUrl: transportistPhoto.trim() || undefined,
        
        // New legal attributes
        driverLicenseClass: driverLicenseClass.trim() || undefined,
        driverLicenseExpiry: driverLicenseExpiry.trim() || undefined,
        vehicleBrand: vehicleBrand.trim() || undefined,
        vehicleModel: vehicleModel.trim() || undefined,
        vehicleYear: Number(vehicleYear) || undefined,
        revisionTecnicaExpiry: revisionTecnicaExpiry.trim() || undefined,
        padronFile: padronFile.trim() || undefined,
        assistantName: assistantName.trim() || undefined,
        assistantRut: assistantRut.trim() || undefined,
        assistantPhone: assistantPhone.trim() || undefined,
        permitsInfo: permitsInfo.trim() || undefined,
        emergencyContactName: emergencyContactName.trim() || undefined,
        emergencyContactPhone: emergencyContactPhone.trim() || undefined,
        emergencyInsurance: emergencyInsurance.trim() || undefined,
        documents: transportistDocs,
        withdrawalSchedules: transportistSchedules.split(',').map(s => s.trim()).filter(Boolean)
      };
      setTransportists(prev => [...prev, newTransportist]);
    }

    // Reset form states
    setIsEditingTransportist(false);
    setEditingTransportistId(null);
    setTransportistName('');
    setTransportistRut('');
    setTransportistPhone('');
    setTransportistPlate('');
    setTransportistRoute('');
    setTransportistCapacity(15);
    setTransportistPhoto('');
    setTransportistSchedules('');
    
    // Reset additional fields
    setDriverLicenseClass('');
    setDriverLicenseExpiry('');
    setVehicleBrand('');
    setVehicleModel('');
    setVehicleYear(2020);
    setRevisionTecnicaExpiry('');
    setPadronFile('');
    setAssistantName('');
    setAssistantRut('');
    setAssistantPhone('');
    setPermitsInfo('');
    setEmergencyContactName('');
    setEmergencyContactPhone('');
    setEmergencyInsurance('');
    setTransportistDocs([]);
  };

  const handleDeleteTransportist = (id: string) => {
    if (!window.confirm('¿Está seguro de eliminar este transportista?')) return;
    setTransportists(prev => prev.filter(t => t.id !== id));
  };

  const handleStartEditTransportist = (t: Transportist) => {
    setIsEditingTransportist(true);
    setEditingTransportistId(t.id);
    setTransportistName(t.name);
    setTransportistType(t.type);
    setTransportistRut(t.rut || '');
    setTransportistPhone(t.phone || '');
    setTransportistPlate(t.plateNumber || '');
    setTransportistRoute(t.routeNumber || '');
    setTransportistCapacity(t.capacity || 15);
    setTransportistPhoto(t.photoUrl || '');
    setTransportistSchedules(t.withdrawalSchedules ? t.withdrawalSchedules.join(', ') : '');

    // Load additional attributes
    setDriverLicenseClass(t.driverLicenseClass || '');
    setDriverLicenseExpiry(t.driverLicenseExpiry || '');
    setVehicleBrand(t.vehicleBrand || '');
    setVehicleModel(t.vehicleModel || '');
    setVehicleYear(t.vehicleYear || 2020);
    setRevisionTecnicaExpiry(t.revisionTecnicaExpiry || '');
    setPadronFile(t.padronFile || '');
    setAssistantName(t.assistantName || '');
    setAssistantRut(t.assistantRut || '');
    setAssistantPhone(t.assistantPhone || '');
    setPermitsInfo(t.permitsInfo || '');
    setEmergencyContactName(t.emergencyContactName || '');
    setEmergencyContactPhone(t.emergencyContactPhone || '');
    setEmergencyInsurance(t.emergencyInsurance || '');
    setTransportistDocs(t.documents || [
      { id: 'doc-licencia', name: 'Licencia de Conducir (Vigente)', status: 'Pendiente' },
      { id: 'doc-revision', name: 'Revisión Técnica al día', status: 'Pendiente' },
      { id: 'doc-permiso', name: 'Certificado Registro Nacional (TE)', status: 'Pendiente' },
      { id: 'doc-antecedentes', name: 'Certificado Antecedentes Especiales', status: 'Pendiente' },
      { id: 'doc-soap', name: 'Seguro Obligatorio SOAP', status: 'Pendiente' },
    ]);
  };

  const handleStartCreateTransportist = () => {
    setIsEditingTransportist(true);
    setEditingTransportistId(null);
    setTransportistName('');
    setTransportistType('particular');
    setTransportistRut('');
    setTransportistPhone('');
    setTransportistPlate('');
    setTransportistRoute('');
    setTransportistCapacity(15);
    setTransportistPhoto('');
    setTransportistSchedules('');

    // Reset additional attributes
    setDriverLicenseClass('');
    setDriverLicenseExpiry('');
    setVehicleBrand('');
    setVehicleModel('');
    setVehicleYear(2020);
    setRevisionTecnicaExpiry('');
    setPadronFile('');
    setAssistantName('');
    setAssistantRut('');
    setAssistantPhone('');
    setPermitsInfo('');
    setEmergencyContactName('');
    setEmergencyContactPhone('');
    setEmergencyInsurance('');
    setTransportistDocs([
      { id: 'doc-licencia', name: 'Licencia de Conducir (Vigente)', status: 'Pendiente' },
      { id: 'doc-revision', name: 'Revisión Técnica al día', status: 'Pendiente' },
      { id: 'doc-permiso', name: 'Certificado Registro Nacional (TE)', status: 'Pendiente' },
      { id: 'doc-antecedentes', name: 'Certificado Antecedentes Especiales', status: 'Pendiente' },
      { id: 'doc-soap', name: 'Seguro Obligatorio SOAP', status: 'Pendiente' },
    ]);
  };

  const handleAssignStudentToTransportist = (studentId: string, transportId: string) => {
    if (!onUpdateEnrollmentFull) {
      window.alert('La función de actualización de matrícula no está disponible.');
      return;
    }

    const t = transportists.find(x => x.id === transportId);
    if (!t) {
      // Unassign student
      onUpdateEnrollmentFull(studentId, {
        exitMethod: undefined,
        transportistType: undefined,
        transportistId: undefined,
        transportistName: undefined,
        transportistRoute: undefined,
        departureSchedule: undefined
      });
      return;
    }

    const finalSchedule = assignDepartureSchedule === 'Otro' ? assignCustomSchedule.trim() : assignDepartureSchedule;

    onUpdateEnrollmentFull(studentId, {
      exitMethod: 'transportista',
      transportistType: t.type,
      transportistId: t.id,
      transportistName: t.name,
      transportistRoute: t.type === 'colegio' ? t.routeNumber : undefined,
      departureSchedule: finalSchedule || 'General'
    });

    // Reset assignment fields
    setAssignStudentId('');
    setAssignTransportistId('');
    setStudentSearchTerm('');
    setAssignDepartureSchedule('General');
    setAssignCustomSchedule('');
  };

  // Keyboard GUN listener execution on enter key press
  const handleBarcodeGunSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!barcodeInputVal) return;
    handleProcessRUTScan(barcodeInputVal);
    setBarcodeInputVal('');
  };

  // Extracted lists
  const availableCourses = Array.from(new Set(courses.map(c => c.name).filter(Boolean))).sort() as string[];

  // Suggestions on name typing values
  const suggestions = searchQuery.trim().length >= 2 
    ? enrollmentList.filter(s => {
        const q = searchQuery.toLowerCase();
        return s.studentName.toLowerCase().includes(q) || s.rut.toLowerCase().includes(q);
      }).slice(0, 5)
    : [];

  // Course Grid students filter
  const courseStudents = selectedCourse 
    ? enrollmentList.filter(s => s.grade === selectedCourse && s.status === 'Vigente') 
    : [];

  return (
    <div className="bg-slate-50 text-slate-900 min-h-screen p-4 lg:p-6 font-sans relative overflow-hidden">

      {/* Floating non-blocking Error Toast */}
      {scanError && (
        <div className="fixed top-6 left-1/2 -translate-x-1/2 z-[200] max-w-lg w-10/12 md:w-full animate-bounce bg-rose-50 border-2 border-rose-200 rounded-2xl p-4 shadow-xl flex items-start gap-3">
          <div className="bg-rose-100 text-rose-600 p-1.5 rounded-lg shrink-0 mt-0.5">
            <ShieldAlert className="w-5 h-5 font-black" />
          </div>
          <div className="space-y-1 text-left flex-1">
            <span className="text-xs uppercase font-black text-rose-800 block tracking-wider font-mono">⚠️ Error de Lectura / No Encontrado</span>
            <p className="text-slate-700 text-xs font-semibold leading-relaxed">{scanError}</p>
          </div>
          <button 
            type="button" 
            onClick={() => setScanError(null)} 
            className="text-slate-400 hover:text-slate-600 shrink-0 cursor-pointer p-0.5"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
      
      {/* Header section with school and clock indicator */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white rounded-2xl border border-violet-100 p-5 shadow-sm mb-6">
        <div>
          <div className="flex items-center gap-2">
            <span className="bg-violet-100 text-violet-700 font-black text-[10px] px-2 py-0.5 rounded-full uppercase tracking-wider">
              🛡️ Terminal Seguro en Vivo
            </span>
            <span className="text-xs text-emerald-600 font-bold flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
              Sesión Local
            </span>
          </div>
          <h1 className="text-xl md:text-2xl font-black tracking-tight text-slate-900 mt-1">
            SISTEMA DE CONTROL, ACCESO Y SEGURIDAD ALUMNO
          </h1>
          <p className="text-slate-500 text-xs mt-0.5">
            Establecimiento: <span className="text-violet-700 font-extrabold uppercase">{schoolName || 'Establecimiento Educacional'}</span>
          </p>
        </div>

        {/* Device Active Session Customizer */}
        <div className="flex flex-wrap md:flex-nowrap gap-3 bg-violet-50/50 p-3 rounded-xl border border-violet-100 w-full md:w-auto">
          <div className="space-y-1 w-full md:w-48">
            <label className="block text-[10px] uppercase font-black tracking-wider text-slate-500 font-mono">
              🚪 Portón / Entrada asignada
            </label>
            <select
              value={activeGate}
              onChange={(e) => setActiveGate(e.target.value)}
              className="w-full bg-white hover:bg-slate-50 border border-slate-200 rounded px-2 py-1 text-xs font-bold text-slate-900 outline-none focus:ring-1 focus:ring-violet-500 cursor-pointer"
            >
              {savedAccessPoints.map(name => (
                <option key={name} value={name}>{name}</option>
              ))}
              {savedAccessPoints.length === 0 && (
                <option value="Sin Portón Configurado" disabled>⚠️ No hay portones creados</option>
              )}
            </select>
          </div>

          <div className="space-y-1 w-full md:w-56">
            <label className="block text-[10px] uppercase font-black tracking-wider text-slate-500 font-mono">
              👮 Inspector responsable de turno
            </label>
            <select
              value={activeInspector}
              onChange={(e) => setActiveInspector(e.target.value)}
              className="w-full bg-white hover:bg-slate-50 border border-slate-200 rounded px-2 py-1 text-xs font-bold text-slate-900 outline-none focus:ring-1 focus:ring-violet-500 cursor-pointer"
            >
              {availableInspectors.map(name => (
                <option key={name} value={name}>{name}</option>
              ))}
              <option value="Por Sistema (Tótem Biométrico QR)">Por Sistema (Tótem Biométrico / Tótem QR)</option>
              {availableInspectors.length === 0 && (
                <option value="" disabled>⚠️ No hay inspectores registrados</option>
              )}
            </select>
          </div>
        </div>
      </div>

      {/* Tab Switcher */}
      <div className="flex flex-wrap items-center gap-2 mb-6 bg-violet-100/50 p-1.5 rounded-xl border border-violet-200/50 w-fit">
        <button
          type="button"
          onClick={() => setActiveTab('terminal')}
          className={`flex items-center gap-2 px-4 py-2 text-xs font-black uppercase tracking-wider rounded-lg transition-all cursor-pointer ${
            activeTab === 'terminal'
              ? 'bg-white text-violet-800 shadow-sm'
              : 'text-slate-600 hover:text-slate-800 hover:bg-white/40'
          }`}
        >
          <span>🚪</span> Terminal de Marcajes
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('pantalla-llamados')}
          className={`flex items-center gap-2 px-4 py-2 text-xs font-black uppercase tracking-wider rounded-lg transition-all cursor-pointer relative ${
            activeTab === 'pantalla-llamados'
              ? 'bg-white text-violet-800 shadow-sm'
              : 'text-slate-600 hover:text-slate-800 hover:bg-white/40'
          }`}
        >
          <span>📺</span> Pantalla de Llamados (TV Portería)
          {arrivedTransporters.filter(x => x.status !== 'Salido').length > 0 && (
            <span className="absolute -top-1 -right-1 bg-amber-500 text-white font-mono text-[9px] w-4 h-4 rounded-full flex items-center justify-center animate-bounce font-bold">
              {arrivedTransporters.filter(x => x.status !== 'Salido').length}
            </span>
          )}
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('transportistas')}
          className={`flex items-center gap-2 px-4 py-2 text-xs font-black uppercase tracking-wider rounded-lg transition-all cursor-pointer ${
            activeTab === 'transportistas'
              ? 'bg-white text-violet-800 shadow-sm'
              : 'text-slate-600 hover:text-slate-800 hover:bg-white/40'
          }`}
        >
          <span>🚌</span> Configuraciones de Transporte
        </button>
      </div>

      {activeTab === 'terminal' ? (
        /* Main Layout Grid */
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        
        {/* LEFT COLUMN: Main Scanning & Direct Configuration Inputs (7 cols) */}
        <div className="xl:col-span-7 space-y-6">

          {/* Section 1: Selector of Transit Type (Big styled options) */}
          <div className="bg-white rounded-2xl border border-violet-100 p-5 shadow-sm">
            <h2 className="text-xs uppercase font-extrabold tracking-widest text-slate-500 mb-3 block">
              1. Seleccionar Tipo de Tránsito Escolar
            </h2>

            <div className="grid grid-cols-3 gap-3">
              <button
                type="button"
                onClick={() => setTransitType('Entrada')}
                className={`flex flex-col items-center justify-center py-4 px-3 rounded-xl border transition-all cursor-pointer ${
                  transitType === 'Entrada'
                    ? 'bg-violet-50 text-violet-800 border-violet-300 shadow-sm font-black'
                    : 'bg-white border-slate-200 text-slate-500 hover:bg-slate-50'
                }`}
              >
                <span className="text-2xl mb-1">📥</span>
                <span className="text-sm font-black">ENTRADA</span>
                <span className="text-[10px] text-slate-400 mt-1 uppercase font-semibold">Ingreso Colegio</span>
              </button>

              <button
                type="button"
                onClick={() => setTransitType('Salida')}
                className={`flex flex-col items-center justify-center py-4 px-3 rounded-xl border transition-all cursor-pointer ${
                  transitType === 'Salida'
                    ? 'bg-slate-100 text-slate-800 border-slate-300 shadow-sm font-black'
                    : 'bg-white border-slate-200 text-slate-500 hover:bg-slate-50'
                }`}
              >
                <span className="text-2xl mb-1">📤</span>
                <span className="text-sm font-black">SALIDA</span>
                <span className="text-[10px] text-slate-400 mt-1 uppercase font-semibold">Término Jornada</span>
              </button>

              <button
                type="button"
                onClick={() => setTransitType('Salida Especial')}
                className={`flex flex-col items-center justify-center py-4 px-3 rounded-xl border transition-all cursor-pointer ${
                  transitType === 'Salida Especial'
                    ? 'bg-amber-50 text-amber-800 border-amber-200 shadow-sm font-black'
                    : 'bg-white border-slate-200 text-slate-500 hover:bg-slate-50'
                }`}
              >
                <span className="text-2xl mb-1">⚠️</span>
                <span className="text-sm font-black">RETIRO ESPECIAL</span>
                <span className="text-[10px] text-slate-400 mt-1 uppercase font-semibold">Antes de la hora</span>
              </button>
            </div>

            {/* Subreason Options dropdown */}
            {transitType !== 'Salida Especial' ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-5 pt-4 border-t border-slate-100">
                <div className="space-y-1.5">
                  <label className="block text-xs font-black text-slate-600">
                    Causa del Tránsito (Estadística de Inspectoría)
                  </label>
                  <select
                    value={subReasonType}
                    onChange={(e) => setSubReasonType(e.target.value)}
                    className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-900 outline-none focus:border-violet-500"
                  >
                    {transitType === 'Entrada' ? (
                      <>
                        <option value="Regular (Jornada General)">Regular (Jornada General)</option>
                        <option value="Atraso Regular">Atraso Regular (Tardío estándar)</option>
                        <option value="Atraso Climático o Temporal">Atraso Climático o Temporal</option>
                        <option value="Atraso Justificado con Carta o Ficha">Atraso Justificado con Carta o Ficha</option>
                        <option value="Ingreso de Media Jornada">Ingreso de Media Jornada</option>
                      </>
                    ) : (
                      <>
                        <option value="Fin de Jornada Oficial">Fin de Jornada Oficial</option>
                        <option value="Término Jornada Corta / Talleres">Término Jornada Corta / Talleres</option>
                        <option value="Salida por Actividad Extraescolar">Salida por Actividad Extraescolar</option>
                      </>
                    )}
                  </select>
                </div>
              </div>
            ) : (
              /* SALIDA ESPECIAL/RETIRO ESPECIAL CONDITIONAL FLOWS */
              <div className="mt-5 pt-4 border-t border-slate-700 space-y-4">
                {selectedStudentForWithdrawal === null ? (
                  /* STATE A: Awaiting student selection */
                  <div className="p-5 rounded-xl bg-indigo-950/40 border-2 border-dashed border-indigo-500/40 text-center space-y-3 animate-pulse">
                    <div className="w-12 h-12 rounded-full bg-indigo-900/60 flex items-center justify-center mx-auto text-xl">
                      🔍
                    </div>
                    <div>
                      <h3 className="font-black text-xs text-indigo-300 uppercase tracking-wider">Esperando Selección de Estudiante</h3>
                      <p className="text-[11px] text-slate-350 max-w-md mx-auto mt-1 leading-relaxed">
                        Para validar legalmente quién es el apoderado (titular o suplente) autorizado, por seguridad de resguardo <strong>debe ingresar el estudiante primero</strong>.
                      </p>
                    </div>
                    <div className="text-[10px] text-slate-400 bg-slate-900/80 rounded-lg py-2 px-3 inline-block font-mono">
                      👉 Busque al alumno abajo en el buscador (Paso 2) o escanee su RUT/Matrícula.
                    </div>
                  </div>
                ) : (
                  /* STATE B: Student loaded, perform custody checks */
                  <div className="space-y-4 text-left animate-fade-in">
                    
                    {/* Selected Student Card */}
                    <div className="p-3 bg-slate-900/90 rounded-xl border border-slate-700 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-amber-500 text-slate-950 font-black flex items-center justify-center text-xs overflow-hidden">
                          {selectedStudentForWithdrawal.photoUrl ? (
                            <img referrerPolicy="no-referrer" src={selectedStudentForWithdrawal.photoUrl} alt="Estudiante" className="w-full h-full object-cover" />
                          ) : (
                            selectedStudentForWithdrawal.studentName.charAt(0)
                          )}
                        </div>
                        <div>
                          <div className="font-black text-slate-100 text-xs">{selectedStudentForWithdrawal.studentName}</div>
                          <div className="text-[10px] text-slate-400 font-mono">
                            Curso: <strong className="text-amber-400">{selectedStudentForWithdrawal.grade || 'Sin Curso'}</strong> | RUT: {selectedStudentForWithdrawal.rut}
                          </div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setSelectedStudentForWithdrawal(null)}
                        className="px-2 py-1 bg-rose-950 hover:bg-rose-900 text-rose-300 rounded text-[9px] font-black uppercase tracking-wider transition-colors cursor-pointer"
                      >
                        Cambiar Alumno
                      </button>
                    </div>

                    {/* RED ALERT: Unauthorized withdrawal warnings (Restricción Judicial) */}
                    <div>
                      <span className="text-[10px] font-black uppercase text-rose-400 tracking-wider font-mono block mb-1">
                        ⚠️ Alertas de Restricción Legal de Retiro y Custodia
                      </span>
                      {selectedStudentForWithdrawal.unauthorizedWithdrawalAlert && selectedStudentForWithdrawal.unauthorizedWithdrawalAlert.trim().length > 0 ? (
                        <div className="p-3.5 rounded-xl bg-rose-500/10 border-2 border-rose-500 text-xs text-rose-200 font-bold space-y-1 animate-pulse">
                          <div className="flex items-center gap-1.5 text-rose-400 font-extrabold uppercase text-[10px] tracking-wider">
                            <ShieldAlert className="w-4 h-4 shrink-0 text-rose-400" />
                            <span>RESTRICCIÓN JUDICIAL / ALERTA DE SEGURIDAD LEGAL DETECTADA</span>
                          </div>
                          <p className="text-slate-100 leading-normal bg-rose-950/45 p-2 rounded-lg border border-rose-800/40 mt-1">
                            "{selectedStudentForWithdrawal.unauthorizedWithdrawalAlert}"
                          </p>
                        </div>
                      ) : (
                        <div className="p-2.5 rounded-lg bg-emerald-950/20 border border-emerald-500/30 text-xs text-emerald-400 flex items-center gap-2">
                          <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                          <span>Sin prohibiciones legales ni restricciones de custodia registradas.</span>
                        </div>
                      )}
                    </div>

                    {/* AMBER ALERT: Special Instructions from Tutors */}
                    <div>
                      <span className="text-[10px] font-black uppercase text-amber-400 tracking-wider font-mono block mb-1">
                        📝 Instrucción Especial de Retiro Autorizada por Apoderado Titular
                      </span>
                      {selectedStudentForWithdrawal.importantBackground && selectedStudentForWithdrawal.importantBackground.trim().length > 0 ? (
                        <div className="p-3.5 rounded-xl bg-amber-550/10 border-2 border-amber-500/50 text-xs text-amber-200 font-bold space-y-1">
                          <div className="flex items-center gap-1.5 text-amber-400 font-extrabold uppercase text-[10px] tracking-wider">
                            <AlertTriangle className="w-4 h-4 shrink-0 text-amber-400" />
                            <span>INSTRUCCIÓN EXTRAORDINARIA / CONDICIÓN ESPECIAL</span>
                          </div>
                          <p className="text-slate-100 leading-normal bg-amber-950/40 p-2 rounded-lg border border-amber-800/40 mt-1">
                            "{selectedStudentForWithdrawal.importantBackground}"
                          </p>
                        </div>
                      ) : (
                        <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-755 text-xs text-slate-400 flex items-center gap-2">
                          <FileText className="w-4 h-4 text-slate-400 shrink-0" />
                          <span>Sin indicaciones extraordinarias de entrega en su ficha ministerial.</span>
                        </div>
                      )}
                    </div>

                    {/* APODERADOS EN SISTEMA (Ficha de Cotejo de Tutor Titular y Suplente) */}
                    <div className="p-4 rounded-xl bg-slate-850 border border-slate-700/80 space-y-3">
                      <span className="text-[10px] font-black uppercase text-indigo-300 tracking-wider font-mono block">
                        👥 Apoderados Oficiales Registrados para Validar Adulto que Retira
                      </span>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {/* Titular */}
                        <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-750 space-y-1">
                          <span className="text-[9px] uppercase font-mono font-bold text-emerald-400 tracking-wide block">🏆 Apoderado Titular ({selectedStudentForWithdrawal.tutorRelationship || 'Padre/Madre'})</span>
                          <div className="font-bold text-slate-100 text-xs truncate">{selectedStudentForWithdrawal.tutorName}</div>
                          <div className="text-[9.5px] font-mono text-slate-400 space-y-0.5">
                            <div>RUT: <strong className="text-slate-200">{selectedStudentForWithdrawal.tutorRut || 'Sin RUT'}</strong></div>
                            <div>Fono: <strong className="text-slate-200">{selectedStudentForWithdrawal.tutorPhone || 'Sin fono'}</strong></div>
                          </div>
                        </div>

                        {/* Suplente */}
                        <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-750 space-y-1">
                          <span className="text-[9px] uppercase font-mono font-bold text-indigo-450 tracking-wide block">🥈 Apoderado Suplente</span>
                          {selectedStudentForWithdrawal.tutorSuplenteName ? (
                            <>
                              <div className="font-bold text-slate-100 text-xs truncate">{selectedStudentForWithdrawal.tutorSuplenteName}</div>
                              <div className="text-[9.5px] font-mono text-slate-400 space-y-0.5">
                                <div>RUT: <strong className="text-slate-200">{selectedStudentForWithdrawal.tutorSuplenteRut || 'S/R'}</strong></div>
                                <div>Fono: <strong className="text-slate-200">{selectedStudentForWithdrawal.tutorSuplentePhone || 'S/F'}</strong></div>
                              </div>
                            </>
                          ) : (
                            <div className="text-[10px] italic text-slate-500 py-2">No se registra suplente en matrícula</div>
                          )}
                        </div>
                      </div>

                      {/* Interactive Selection of Who is Withdrawing */}
                      <div className="space-y-1.5 pt-2 border-t border-slate-700/60">
                        <span className="block text-[10px] font-black uppercase text-slate-400">Seleccione Adulto que está retirando en este momento:</span>
                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={() => setAuthRole('Apoderado Titular')}
                            className={`px-3 py-1.5 text-2xs font-extrabold rounded-lg transition-all cursor-pointer ${
                              authRole === 'Apoderado Titular'
                                ? 'bg-emerald-600 text-white font-black ring-2 ring-emerald-500/40'
                                : 'bg-slate-900 hover:bg-slate-750 text-slate-300 border border-slate-750'
                            }`}
                          >
                            👤 Apoderado Titular
                          </button>
                          
                          <button
                            type="button"
                            disabled={!selectedStudentForWithdrawal.tutorSuplenteName}
                            onClick={() => setAuthRole('Apoderado Suplente')}
                            className={`px-3 py-1.5 text-2xs font-extrabold rounded-lg transition-all cursor-pointer ${
                              !selectedStudentForWithdrawal.tutorSuplenteName 
                                ? 'opacity-40 cursor-not-allowed bg-slate-900 text-slate-600' 
                                : authRole === 'Apoderado Suplente'
                                  ? 'bg-indigo-650 text-white font-black ring-2 ring-indigo-500/40'
                                  : 'bg-slate-900 hover:bg-slate-750 text-slate-300 border border-slate-750'
                            }`}
                          >
                            👥 Apoderado Suplente
                          </button>

                          <button
                            type="button"
                            onClick={() => setAuthRole('Otro Autorizado')}
                            className={`px-3 py-1.5 text-2xs font-extrabold rounded-lg transition-all cursor-pointer ${
                              authRole === 'Otro Autorizado'
                                ? 'bg-amber-500 text-slate-950 font-black ring-2 ring-amber-500/30'
                                : 'bg-slate-900 hover:bg-slate-755 text-slate-300 border border-slate-755'
                            }`}
                          >
                            ⚠️ Tercero (Otro Autorizado)
                          </button>
                        </div>
                      </div>

                      {/* Custom Auth details inputs */}
                      {authRole === 'Otro Autorizado' && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 p-3 rounded-lg bg-slate-900 border border-slate-750 animate-fade-in text-slate-200">
                          <div>
                            <label className="block text-[10px] text-slate-300 uppercase font-black mb-1">Nombre Tercero Autorizado</label>
                            <input
                              type="text"
                              required
                              placeholder="Ej. Juan Carlos Pérez Lagos"
                              value={customAuthName}
                              onChange={(e) => setCustomAuthName(e.target.value)}
                              className="w-full bg-slate-900 border border-slate-700 rounded p-2 text-xs text-white outline-none focus:border-amber-500 font-bold"
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] text-slate-300 uppercase font-black mb-1">Parentesco & RUT / Teléfono</label>
                            <input
                              type="text"
                              required
                              placeholder="Ej. Tío paterno - RUT 15.332.112-9"
                              value={customAuthDetails}
                              onChange={(e) => setCustomAuthDetails(e.target.value)}
                              className="w-full bg-slate-900 border border-slate-700 rounded p-2 text-xs text-white outline-none focus:border-amber-500 font-bold"
                            />
                          </div>
                        </div>
                      )}
                    </div>

                    {/* TRANSIT MOTIVES INPUTS */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="block text-xs font-black text-slate-300">
                          Causa Estadística de Salida
                        </label>
                        <select
                          value={subReasonType}
                          onChange={(e) => setSubReasonType(e.target.value)}
                          className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-100 outline-none focus:border-indigo-500"
                        >
                          <option value="Cita / Tratamiento Médico">Cita / Tratamiento Médico (Salud)</option>
                          <option value="Urgencia Familiar Extraordinaria">Urgencia Familiar Extraordinaria</option>
                          <option value="Retiro por Enfermedad o Enfermería">Retiro por Enfermedad / Enfermería</option>
                          <option value="Calamidad Pública / Trámite Legal">Calamidad Pública / Trámite Legal</option>
                          <option value="Salida Pedagógica autorizada">Salida Pedagógica autorizada</option>
                          <option value="Suspensión del Alumno por Convivencia">Suspensión Disciplinaria</option>
                        </select>
                      </div>

                      <div className="space-y-1.5">
                        <label className="block text-xs font-black text-amber-300">
                          * Detalle o Motivo del Retiro Especial
                        </label>
                        <input
                          type="text"
                          required
                          placeholder="Ej. Se retira por fiebre alta..."
                          value={specialExitReason}
                          onChange={(e) => setSpecialExitReason(e.target.value)}
                          className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white placeholder-slate-500 outline-none focus:border-amber-500 font-bold"
                        />
                      </div>
                    </div>

                    {/* REQUIRED SECURITY CHECKLIST BOX TO PREVENT LEGAL PROBLEMS */}
                    <div className="p-4 rounded-xl bg-slate-950 border-2 border-rose-500/20 space-y-2.5">
                      <span className="text-[10px] font-black uppercase text-rose-300 tracking-wider font-mono block">
                        🛡️ Declaración de Seguridad e Identificación del Inspector General
                      </span>
                      
                      <label className="flex items-start gap-2.5 cursor-pointer text-xs select-none">
                        <input
                          type="checkbox"
                          checked={legalCheckedId}
                          onChange={(e) => setLegalCheckedId(e.target.checked)}
                          className="mt-0.5 accent-rose-500 focus:ring-0 shrink-0 w-4 h-4 cursor-pointer"
                        />
                        <span className="text-slate-300 leading-snug">
                          <strong>COTEJO COMPLETO:</strong> Confirmo que solicité la Cédula de Identidad del adulto y que sus datos (nombre y RUT) coinciden fidedignamente con el apoderado oficial en pantalla para evitar problemas legales.
                        </span>
                      </label>

                      <label className="flex items-start gap-2.5 cursor-pointer text-xs select-none pt-1">
                        <input
                          type="checkbox"
                          checked={legalCheckedSignature}
                          onChange={(e) => setLegalCheckedSignature(e.target.checked)}
                          className="mt-0.5 accent-rose-500 focus:ring-0 shrink-0 w-4 h-4 cursor-pointer"
                        />
                        <span className="text-slate-300 leading-snug">
                          <strong>CUMPLE REGULACIÓN:</strong> Declaro que verifiqué las restricciones legales sobre disputas de custodia de este alumno y este retiro NO vulnera ninguna orden ni medida judicial vigente.
                        </span>
                      </label>
                    </div>

                    {/* FINAL SUBMIT BUTTON */}
                    <div className="flex flex-col sm:flex-row gap-3 pt-2">
                      <button
                        type="button"
                        onClick={handleConfirmWithdrawal}
                        disabled={!legalCheckedId || !legalCheckedSignature || (authRole === 'Otro Autorizado' && (!customAuthName || !customAuthDetails)) || !specialExitReason}
                        className={`flex-1 py-3 px-4 rounded-xl font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all ${
                          legalCheckedId && legalCheckedSignature && (authRole !== 'Otro Autorizado' || (customAuthName && customAuthDetails)) && specialExitReason
                            ? 'bg-rose-600 hover:bg-rose-500 text-white shadow-lg shadow-rose-950/40 cursor-pointer'
                            : 'bg-slate-800 text-slate-500 border border-slate-750 cursor-not-allowed'
                        }`}
                      >
                        <UserCheck className="w-4 h-4" />
                        <span>REGISTRAR RETIRO LEGALMENTE AUTORIZADO</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setSelectedStudentForWithdrawal(null);
                          setLegalCheckedId(false);
                          setLegalCheckedSignature(false);
                        }}
                        className="py-3 px-4 bg-slate-900 border border-slate-700 hover:bg-slate-850 rounded-xl font-bold text-xs text-slate-400 hover:text-slate-200 transition-all cursor-pointer"
                      >
                        Cancelar
                      </button>
                    </div>

                    {(!legalCheckedId || !legalCheckedSignature || !specialExitReason) && (
                      <p className="text-[10px] text-rose-300 text-center font-bold">
                        * Debe marcar ambas casillas de verificación legal e ingresar el detalle/motivo para poder autorizar la salida del menor.
                      </p>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Section 2: Huge Instant search tool */}
          <div className="bg-white rounded-2xl border border-violet-100 p-5 shadow-sm space-y-4">
            <div>
              <h2 className="text-sm font-black text-slate-900 block">
                🔍 2. Buscar Alumno o Digitar RUT/ID (Mnemónico Ultra-Rápido)
              </h2>
              <p className="text-slate-700 text-2xs mt-0.5 uppercase tracking-wide font-mono">
                Consejo: Puede buscar por apellido, nombre o aproximar RUT sin puntos ni guión
              </p>
            </div>

            <div className="relative">
              <div className="absolute left-3.5 top-3.5 text-slate-400">
                <Search className="w-5 h-5 text-violet-600" />
              </div>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setShowSuggestions(true);
                }}
                onFocus={() => setShowSuggestions(true)}
                placeholder="Escriba Apellido, Nombre o RUT..."
                className="w-full bg-white border-2 border-violet-100 focus:border-violet-500 rounded-xl pl-11 pr-4 py-3 text-base text-slate-900 placeholder-slate-400 outline-none font-bold shadow-sm"
              />

              {/* Suggestions Floating Drawer */}
              {showSuggestions && suggestions.length > 0 && (
                <div className="absolute left-0 right-0 top-full mt-2 bg-white rounded-xl border border-violet-100 p-2 shadow-2xl z-[100] max-h-72 overflow-y-auto divide-y divide-slate-100">
                  <div className="p-2 text-[10px] text-violet-700 uppercase font-black font-mono tracking-wider">
                    Sugerencias Encontradas ({suggestions.length})
                  </div>
                  {suggestions.map(student => (
                    <button
                      key={student.id}
                      type="button"
                      onClick={() => handleMarkAccess(student)}
                      className="w-full text-left p-3 hover:bg-violet-50 flex items-center justify-between transition-colors rounded-lg cursor-pointer group"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-violet-50 border border-violet-100 flex items-center justify-center font-bold text-violet-600 text-xs shrink-0 overflow-hidden">
                          {student.photoUrl ? (
                            <img src={student.photoUrl} alt="Estudiante" className="w-full h-full object-cover" />
                          ) : (
                            student.studentName.charAt(0)
                          )}
                        </div>
                        <div>
                          <div className="font-bold text-slate-900 group-hover:text-violet-700 text-xs">{student.studentName}</div>
                          <div className="text-[10px] font-mono text-slate-500">
                            Curso: <strong className="text-slate-700">{student.grade || 'Sin Curso'}</strong> &nbsp;|&nbsp; RUT: {student.rut}
                          </div>
                        </div>
                      </div>
                      <div className="bg-violet-600 text-white p-1 rounded-md text-[10px] font-black uppercase tracking-wider opacity-0 group-hover:opacity-100 transition-opacity">
                        Marcar &rarr;
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Section 3: COURSE SECTORING & EASY CLICK (Touch panel) */}
          <div className="bg-white rounded-2xl border border-violet-100 p-5 shadow-sm space-y-4">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
              <div>
                <h2 className="text-sm font-black text-slate-900">
                  🏫 3. Marcación Masiva de Tránsito por Curso
                </h2>
                <p className="text-slate-500 text-2xs uppercase font-mono mt-0.5">
                  Perfecto para recreos o portería general de acceso
                </p>
              </div>

              {/* Course Selector select */}
              <select
                value={selectedCourse}
                onChange={(e) => setSelectedCourse(e.target.value)}
                className="bg-white border border-violet-100 rounded-lg px-3 py-1.5 text-xs font-bold text-slate-900 outline-none max-w-xs cursor-pointer focus:border-violet-500"
              >
                <option value="">-- Seleccionar curso --</option>
                {availableCourses.map(course => (
                  <option key={course} value={course}>{course}</option>
                ))}
              </select>
            </div>

            {selectedCourse ? (
              courseStudents.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 max-h-96 overflow-y-auto pr-1">
                  {courseStudents.map(student => {
                    const unauthAlert = student.unauthorizedWithdrawalAlert;
                    const medicalNote = student.healthAlerts;

                    return (
                      <div 
                        key={student.id} 
                        className={`p-3.5 rounded-xl border bg-slate-850/60 transition-all flex flex-col justify-between gap-3 text-left ${
                          unauthAlert ? 'border-rose-400/40 shadow-sm shadow-rose-950/20' : 'border-slate-700/80 hover:border-slate-650'
                        }`}
                      >
                        <div className="flex gap-2.5">
                          {/* Face image avatar */}
                          <div className={`w-11 h-11 rounded-xl shrink-0 border flex items-center justify-center font-bold text-xs uppercase overflow-hidden ${
                            unauthAlert ? 'bg-rose-950/20 border-rose-500' : 'bg-slate-800 border-slate-700'
                          }`}>
                            {student.photoUrl ? (
                              <img src={student.photoUrl} alt="FOTO" className="w-full h-full object-cover" />
                            ) : (
                              student.studentName.charAt(0)
                            )}
                          </div>
                          
                          <div className="leading-tight">
                            <span className="font-extrabold text-slate-100 text-xs block truncate max-w-[180px]" title={student.studentName}>
                              {student.studentName}
                            </span>
                            <span className="font-mono text-[10px] text-slate-405 block">RUT: {student.rut}</span>
                            
                            {/* Alert indicators inside course cards */}
                            {unauthAlert && (
                              <span className="inline-flex items-center gap-0.5 bg-rose-500/10 text-rose-300 text-[8px] font-black tracking-wide border border-rose-500/20 px-1 py-0.2 rounded uppercase mt-1">
                                🚨 Restricción Retiro
                              </span>
                            )}
                            {medicalNote && (
                              <span className="inline-flex items-center gap-0.5 bg-yellow-400/10 text-yellow-300 text-[8px] font-black tracking-wide border border-yellow-500/20 px-1 py-0.2 rounded uppercase mt-1 ml-1">
                                💊 Alerta Salud
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Express action buttons inside course student card */}
                        <div className="grid grid-cols-2 gap-1.5 pt-2.5 border-t border-slate-800">
                          <button
                            type="button"
                            onClick={() => {
                              // Set transit and execute
                              setTransitType('Entrada');
                              setTimeout(() => handleMarkAccess(student), 50);
                            }}
                            className="bg-emerald-650 hover:bg-emerald-600 text-white font-black text-[10px] py-1.5 px-2 rounded-lg text-center cursor-pointer transition-colors uppercase tracking-wider"
                          >
                            📥 Entrada
                          </button>
                          
                          <button
                            type="button"
                            onClick={() => {
                              if (unauthAlert) {
                                let goAhead = window.confirm(`ATENCIÓN: Este alumno tiene restricciones de seguridad registradas: "${unauthAlert}". ¿Desea proceder con el registro bajo su responsabilidad?`);
                                if (!goAhead) return;
                              }
                              setTransitType('Salida Especial');
                              // Auto focus on the reasons
                              setTimeout(() => handleMarkAccess(student), 50);
                            }}
                            className="bg-amber-600 hover:bg-amber-505 text-white font-black text-[10px] py-1.5 px-2 rounded-lg text-center cursor-pointer transition-colors uppercase tracking-wider"
                          >
                            ⚠️ Salida Esp
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="p-8 text-center bg-slate-850 rounded-xl text-slate-500 border border-slate-800 text-xs">
                  No se registran alumnos con matrícula "Vigente" matriculados en {selectedCourse}.
                </div>
              )
            ) : (
              <div className="p-10 text-center bg-slate-850/60 rounded-xl text-indigo-400 border border-slate-800 text-xs font-mono">
                💡 POR FAVOR SELECCIONE UN CURSO DESDE EL DROPDOWN PARA ACCEDER A LA PLANILLA DE EXPRESOS AUTOMÁTICOS
              </div>
            )}
          </div>

        </div>

        {/* RIGHT COLUMN: Real live camera hardware integration, simulator & logs (5 cols) */}
        <div className="xl:col-span-5 space-y-6">

          {/* Lector Físico de Credenciales QR/Barras */}
          <div className="bg-white rounded-2xl border border-violet-100 p-5 shadow-sm space-y-4 relative overflow-hidden">
            <div className="absolute top-0 right-0 bg-emerald-100 text-emerald-700 px-3 py-1 text-[9px] font-black uppercase tracking-wider rounded-bl-xl font-mono flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
              Lector Físico Listo
            </div>
            
            <div>
              <h2 className="text-sm font-black text-slate-900 flex items-center gap-1.5">
                <span className="text-lg">🔌</span>
                Lector de Credencial QR / Barra Físico
              </h2>
              <p className="text-slate-500 text-2xs uppercase font-mono mt-1">
                Entrada automatizada sin interacción en pantalla (USB)
              </p>
            </div>

            <form onSubmit={handleBarcodeGunSubmit} className="space-y-3">
              <div className="relative">
                <input 
                  ref={barcodeInputRef}
                  type="text"
                  value={barcodeInputVal}
                  onChange={(e) => setBarcodeInputVal(e.target.value)}
                  placeholder="Haga clic aquí y escanee o digite RUT..."
                  className="w-full bg-slate-50 border-2 border-violet-100 focus:border-violet-500 rounded-xl px-4 py-3.5 text-base font-mono tracking-wider text-slate-900 font-bold uppercase text-center outline-none transition-all placeholder:text-slate-400 focus:ring-1 focus:ring-violet-500"
                  autoFocus
                />
                {barcodeInputVal && (
                  <button
                    type="button"
                    onClick={() => setBarcodeInputVal('')}
                    className="absolute right-3 top-3.5 text-slate-400 hover:text-slate-600"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
              <div className="flex gap-2">
                <button
                  type="submit"
                  disabled={!barcodeInputVal}
                  className="w-full bg-violet-600 hover:bg-violet-700 disabled:bg-slate-100 disabled:text-slate-400 transition-colors text-white font-extrabold text-xs py-2 rounded-lg uppercase tracking-wider h-9 cursor-pointer"
                >
                  Procesar RUT/Código &larr; (Enter)
                </button>
              </div>
            </form>

            <div className="text-[11px] leading-relaxed text-slate-600 border-t border-slate-100 pt-3 space-y-1.5">
              <p>
                ✔️ <strong>Lectura Automática:</strong> Al escanear una credencial, el dispositivo ingresa el RUT directamente y envía los datos de manera instantánea, sin requerir clics manuales.
              </p>
              <p>
                ✔️ <strong>Enfoque Continuo:</strong> El sistema mantiene enfocada esta caja para recibir lecturas al vuelo. Si hace clic en el fondo de pantalla, el foco se recupera automáticamente.
              </p>
            </div>
          </div>

          {/* Real live Camera QR hardware reader */}
          <div className="bg-white rounded-2xl border border-violet-100 p-5 shadow-sm space-y-4">
            <div className="flex justify-between items-center">
              <div>
                <h2 className="text-sm font-black text-slate-900 flex items-center gap-1.5">
                  <Camera className="w-5 h-5 text-violet-600 font-bold" />
                  Escaneo con Cámara (Webcam - Opcional)
                </h2>
                <p className="text-slate-500 text-2xs uppercase font-mono">
                  Alternativa opcional utilizando la cámara de su laptop/móvil
                </p>
              </div>

              {/* Activation Switch Button */}
              <button
                type="button"
                onClick={() => setCameraActive(!cameraActive)}
                className={`px-3 py-1.5 text-xs font-black rounded-xl transition-all flex items-center gap-1 cursor-pointer ${
                  cameraActive 
                    ? 'bg-rose-500 text-white shadow-md' 
                    : 'bg-violet-600 hover:bg-violet-700 text-white shadow-sm'
                }`}
              >
                <Camera className="w-3.5 h-3.5" />
                {cameraActive ? 'Apagar Cámara' : 'Encender Cámara'}
              </button>
            </div>

            {cameraActive ? (
              <div className="relative rounded-xl overflow-hidden bg-black aspect-video max-w-sm mx-auto border-2 border-violet-500/40">
                <div id="seguridad-webcam-reader" className="w-full h-full"></div>
                <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
                  <div className="w-36 h-36 border-2 border-violet-500 animate-pulse rounded-xl border-dashed"></div>
                </div>
                <span className="absolute bottom-2 left-2 bg-white/80 px-2 py-0.5 text-[8.5px] font-mono tracking-wider text-slate-900 rounded">
                  🟢 LECTOR ACTIVO FPS: 15
                </span>
              </div>
            ) : (
              <div className="p-8 text-center bg-slate-50 rounded-xl border border-slate-200">
                <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center text-slate-400 mx-auto mb-3">
                  <Camera className="w-6 h-6 text-slate-400" />
                </div>
                <span className="font-bold text-slate-900 text-xs block">El Lector de Cámara está desactivado</span>
                <span className="text-[10px] text-slate-500 block max-w-xs mx-auto mt-1 leading-normal">
                  Haga clic en "Encender Cámara" para habilitar la decodificación de credenciales PVC utilizando la cámara integrada de su equipo.
                </span>
              </div>
            )}

            {cameraError && (
              <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-2xs leading-relaxed animate-fade-in text-left">
                ⚠️ {cameraError}
              </div>
            )}
          </div>




          {/* Security alerts index */}
          <div className="bg-white rounded-2xl border border-violet-100 p-5 shadow-sm text-left space-y-4">
            <h3 className="text-xs font-black text-slate-900 uppercase font-mono tracking-wide flex items-center gap-1.5 border-b border-violet-50 pb-2">
              <ShieldAlert className="w-4 h-4 text-rose-600" />
              Índice General de Restricciones del Alumnado
            </h3>

            <div className="space-y-3.5 max-h-56 overflow-y-auto">
              {enrollmentList
                .filter(s => s.unauthorizedWithdrawalAlert && s.unauthorizedWithdrawalAlert.trim().length > 0)
                .map(s => (
                  <div key={s.id} className="p-3 rounded-lg bg-rose-50 border border-rose-100 space-y-1">
                    <div className="flex justify-between items-center">
                      <span className="font-extrabold text-xs text-slate-950">{s.studentName}</span>
                      <span className="font-mono text-[9.5px] text-slate-500">{s.grade}</span>
                    </div>
                    <p className="text-[10px] text-slate-600 leading-tight">
                      🛑 <strong className="text-rose-800">Alerta de Retiro:</strong> "{s.unauthorizedWithdrawalAlert}"
                    </p>
                  </div>
                ))}
            </div>
          </div>

        </div>
      </div>
      ) : activeTab === 'pantalla-llamados' ? (
        /* PANTALLA DE LLAMADO DE ALUMNOS (TV DISPLAY) */
        <div className="space-y-6 text-left animate-fadeIn">
          
          {/* Header Dashboard Banner */}
          <div className="bg-slate-900 rounded-3xl p-6 border border-slate-800 text-white flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6 shadow-xl relative overflow-hidden">
            <div className="absolute top-0 right-0 bg-violet-600/15 px-6 py-2 rounded-bl-3xl border-l border-b border-violet-500/25">
              <span className="font-mono text-xs font-black text-violet-400 tracking-widest uppercase animate-pulse">
                🎛️ TABLERO ACTIVO
              </span>
            </div>

            <div className="space-y-1 max-w-xl">
              <span className="bg-violet-500/10 border border-violet-500/30 text-violet-400 font-black text-[9.5px] uppercase tracking-wider px-2.5 py-1 rounded-full">
                SISTEMA DE LLAMADO DIGITAL PORTEO
              </span>
              <h2 className="text-xl md:text-2xl font-black tracking-tight text-white flex items-center gap-2 mt-1">
                <span>🎛️</span> Tablero de Control y Monitoreo de Furgones
              </h2>
              <p className="text-xs text-slate-400 leading-relaxed">
                Controle los furgones que ingresan al recinto escolar, gestione sus estados y configure los horarios de salida. Haga clic en el botón de proyección para abrir la pantalla optimizada para el televisor del patio.
              </p>
            </div>

            {/* Date, Time & Proyectar button container */}
            <div className="flex flex-col sm:flex-row lg:flex-col xl:flex-row items-stretch sm:items-center lg:items-stretch xl:items-center gap-3 w-full lg:w-auto relative z-10">
              <div className="text-center bg-slate-850 text-white px-5 py-2.5 rounded-2xl border border-slate-700 min-w-[190px] flex flex-col justify-center">
                <span className="font-mono text-xl font-black tracking-wider block text-indigo-400">
                  {currentTime.toLocaleTimeString('es-CL')}
                </span>
                <span className="text-[9px] uppercase font-black tracking-widest text-slate-400 block mt-0.5">
                  {currentTime.toLocaleDateString('es-CL', { weekday: 'long', day: 'numeric', month: 'long' })}
                </span>
              </div>
              
              <button
                type="button"
                onClick={() => setIsTvFullscreen(true)}
                className="bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-xs px-5 py-3.5 rounded-xl transition-all shadow-lg flex items-center justify-center gap-2 cursor-pointer active:scale-95 hover:shadow-indigo-500/20"
                title="Proyectar esta pizarra en pantalla completa en el televisor del patio"
              >
                <span>🖥️</span> Proyectar en Pantalla Completa (TV)
              </button>
            </div>
          </div>

          {/* Core Dashboard Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            
            {/* Arrived and Active vehicles board (8 cols) */}
            <div className="lg:col-span-8 space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="text-xs uppercase font-black tracking-widest text-slate-500 font-mono flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                  Transportes Arribados Hoy ({arrivedTransporters.filter(x => x.status !== 'Salido').length})
                </h3>
              </div>

              {arrivedTransporters.filter(x => x.status !== 'Salido').length === 0 ? (
                /* Scanning placeholder */
                <div className="bg-slate-900 border border-slate-800 rounded-3xl p-12 text-center relative overflow-hidden flex flex-col items-center justify-center min-h-[400px]">
                  {/* Subtle animated background scanline grid */}
                  <div className="absolute inset-0 bg-[linear-gradient(to_bottom,rgba(99,102,241,0.05)_1px,transparent_1px)] bg-[size:100%_4px] pointer-events-none"></div>
                  
                  <div className="w-16 h-16 bg-slate-800 rounded-full flex items-center justify-center mb-4 text-violet-400 animate-pulse relative z-10 border border-slate-700">
                    <span className="text-3xl animate-bounce">📡</span>
                  </div>
                  
                  <h4 className="font-extrabold text-base text-white tracking-wide uppercase relative z-10">Esperando Arribo de Transportes Escolares</h4>
                  <p className="text-slate-400 text-xs mt-1 max-w-md relative z-10 leading-relaxed">
                    Los transportistas deben aproximarse a la portería y escanear el código QR de su credencial oficial o marcar RUT en el terminal. Al escanear, esta pizarra se actualizará con alertas visuales y sonoras en tiempo real.
                  </p>
                  
                  <div className="mt-6 flex gap-2 flex-wrap justify-center relative z-10">
                    <span className="bg-slate-800 text-slate-400 font-mono text-[9.5px] px-3 py-1 rounded-full border border-slate-700">
                      📟 LECTOR ESCANEO LISTO
                    </span>
                    <span className="bg-slate-800 text-slate-400 font-mono text-[9.5px] px-3 py-1 rounded-full border border-slate-700">
                      🔊 TONO AUDIO ACTIVO
                    </span>
                  </div>
                </div>
              ) : (
                /* Active arrived transporters grid */
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {arrivedTransporters
                    .filter(x => x.status !== 'Salido')
                    .map(arrival => {
                      const t = transportists.find(trans => trans.id === arrival.id);
                      if (!t) return null;
                      
                      const assignedStudentsAll = enrollmentList.filter(s => s.transportistId === t.id);
                      
                      const activeSchedule = arrival.activeSchedule || 'Todos';
                      const assignedStudents = activeSchedule === 'Todos' || activeSchedule.toLowerCase() === 'retirar a todos'
                        ? assignedStudentsAll
                        : assignedStudentsAll.filter(s => s.departureSchedule === activeSchedule);

                      const enteredStudents = assignedStudents.filter(s => hasStudentEnteredToday(s.id));
                      const enteredAndExited = assignedStudents.filter(s => hasStudentEnteredToday(s.id) && hasStudentExitedToday(s.id));
                      const pendingStudents = assignedStudents.filter(s => hasStudentEnteredToday(s.id) && !hasStudentExitedToday(s.id));
                      const absentStudents = assignedStudents.filter(s => !hasStudentEnteredToday(s.id));
                      
                      const departedStudentsCount = enteredAndExited.length;
                      const expectedCount = enteredStudents.length;
                      
                      return (
                        <div key={arrival.id} className="bg-slate-900 rounded-2xl border-2 border-indigo-500/40 shadow-xl overflow-hidden flex flex-col justify-between animate-fadeIn">
                          
                          {/* Card Header Banner */}
                          <div className="bg-slate-850 p-4 border-b border-slate-800 flex justify-between items-start gap-3">
                            <div>
                              <div className="flex items-center gap-1.5 flex-wrap">
                                {t.type === 'colegio' ? (
                                  <span className="bg-indigo-500/10 border border-indigo-500/30 text-indigo-400 font-black text-[9.5px] uppercase tracking-wider px-2 py-0.5 rounded">
                                    🚌 Recorrido Colegio
                                  </span>
                                ) : (
                                  <span className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 font-black text-[9.5px] uppercase tracking-wider px-2 py-0.5 rounded">
                                    🚐 Particular
                                  </span>
                                )}
                                
                                <span className="bg-slate-800 text-slate-350 font-mono text-[9px] font-black px-1.5 py-0.5 rounded border border-slate-700">
                                  {t.plateNumber || 'CC-XX-99'}
                                </span>
                              </div>
                              
                              <h4 className="font-extrabold text-base text-white mt-1.5 flex items-center gap-1.5">
                                🧑‍✈️ {t.name}
                              </h4>
                              {t.type === 'colegio' && (
                                <p className="text-xs text-indigo-300 font-bold mt-0.5">
                                  📍 Recorrido: {t.routeNumber || 'N/A'}
                                </p>
                              )}

                              {/* Active schedule dropdown */}
                              <div className="mt-2.5 flex items-center gap-1.5">
                                <span className="text-[9px] font-black text-slate-400 uppercase font-mono">⏰ HORARIO RETIRO:</span>
                                <select
                                  value={activeSchedule}
                                  onChange={(e) => {
                                    const nextSchedule = e.target.value;
                                    setArrivedTransporters(prev => prev.map(item =>
                                      item.id === arrival.id ? { ...item, activeSchedule: nextSchedule } : item
                                    ));
                                  }}
                                  className="bg-slate-800 border border-slate-700 text-white font-mono text-[10px] font-bold rounded px-1.5 py-0.5 cursor-pointer outline-none focus:border-indigo-500 max-w-[150px] text-ellipsis overflow-hidden"
                                >
                                  <option value="Todos">Todos ({assignedStudentsAll.length})</option>
                                  {(t.withdrawalSchedules && t.withdrawalSchedules.length > 0
                                    ? t.withdrawalSchedules
                                    : Array.from(new Set(assignedStudentsAll.map(s => s.departureSchedule).filter(Boolean)))
                                  ).map(sched => {
                                    const count = assignedStudentsAll.filter(s => {
                                      if (sched.toLowerCase() === 'retirar a todos') return true;
                                      return s.departureSchedule === sched;
                                    }).length;
                                    return (
                                      <option key={sched} value={sched}>
                                        {sched.toUpperCase()} ({count})
                                      </option>
                                    );
                                  })}
                                </select>
                              </div>
                            </div>
                            
                            <div className="text-right">
                              <span className="text-[10px] text-slate-400 block font-mono">Arribo: {arrival.arrivedAt}</span>
                              
                              {/* Status select dropdown */}
                              <select
                                value={arrival.status}
                                onChange={(e) => {
                                  const nextStatus = e.target.value as any;
                                  if (nextStatus === 'Salido' && pendingStudents.length > 0) {
                                    const confirmLeave = window.confirm(`¡Atención! Aún faltan ${pendingStudents.length} alumnos por abordar este transporte. ¿Desea registrar la salida del furgón de todas formas?`);
                                    if (!confirmLeave) return;
                                  }
                                  setArrivedTransporters(prev => prev.map(item => 
                                    item.id === arrival.id ? { ...item, status: nextStatus } : item
                                  ));
                                }}
                                className={`mt-2 text-[10px] font-black uppercase tracking-wider rounded px-2 py-1 outline-none border cursor-pointer ${
                                  arrival.status === 'Esperando' 
                                    ? 'bg-amber-500/10 border-amber-500/30 text-amber-400'
                                    : arrival.status === 'Cargando'
                                    ? 'bg-yellow-500/10 border-yellow-500/30 text-yellow-400'
                                    : arrival.status === 'Listo'
                                    ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                                    : 'bg-rose-500/10 border-rose-500/30 text-rose-450'
                                }`}
                              >
                                <option value="Esperando" className="bg-slate-900 text-amber-400 font-bold">📍 ESPERANDO</option>
                                <option value="Cargando" className="bg-slate-900 text-yellow-400 font-bold">⚡ CARGANDO</option>
                                <option value="Listo" className="bg-slate-900 text-emerald-400 font-bold">✅ LISTO</option>
                                <option value="Salido" className="bg-slate-900 text-rose-400 font-bold">💨 SALIDO / PARTIDO</option>
                              </select>
                            </div>
                          </div>
 
                          {/* Student roster lists */}
                          <div className="p-4 bg-slate-950/40 grow space-y-3">
                            <div className="flex justify-between items-center text-2xs uppercase tracking-wider text-slate-450 font-bold">
                              <span>ALUMNOS ASOCIADOS ({assignedStudents.length})</span>
                              <span>{departedStudentsCount} de {expectedCount} LISTOS</span>
                            </div>
 
                            <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
                              
                              {/* 1. INGRESADOS / ABORDADOS */}
                              {enteredAndExited.length > 0 && (
                                <div className="space-y-1">
                                  <span className="text-[9px] font-black tracking-widest text-emerald-400 block font-mono uppercase">
                                    ✓ INGRESADOS / RETIRADOS ({enteredAndExited.length})
                                  </span>
                                  {enteredAndExited.map(student => (
                                    <div key={student.id} className="flex justify-between items-center p-2 rounded-lg bg-emerald-950/10 border border-emerald-900/40 text-xs font-semibold">
                                      <div>
                                        <p className="font-extrabold text-white">{student.studentName}</p>
                                        <p className="text-[10px] text-slate-400 font-mono">{student.grade}</p>
                                      </div>
                                      <span className="bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 font-mono text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded">
                                        ✅ RETIRADO
                                      </span>
                                    </div>
                                  ))}
                                </div>
                              )}
 
                              {/* 2. PENDIENTES */}
                              {pendingStudents.length > 0 && (
                                <div className="space-y-1">
                                  <span className="text-[9px] font-black tracking-widest text-amber-400 block font-mono uppercase">
                                    ⏳ PENDIENTES EN COLEGIO ({pendingStudents.length})
                                  </span>
                                  {pendingStudents.map(student => (
                                    <div key={student.id} className="flex justify-between items-center p-2 rounded-lg bg-slate-900/80 border border-amber-900/40 text-xs font-semibold">
                                      <div>
                                        <p className="font-extrabold text-white">{student.studentName}</p>
                                        <p className="text-[10px] text-slate-400 font-mono">{student.grade}</p>
                                      </div>
                                      <div className="flex items-center gap-1.5">
                                        <span className="bg-amber-500/15 border border-amber-500/30 text-amber-400 font-mono text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded flex items-center gap-1">
                                          <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-ping"></span>
                                          PENDIENTE
                                        </span>
                                        <button
                                          type="button"
                                          onClick={() => {
                                            const newLogObj: Omit<AccessLogEntry, 'id' | 'timestamp'> = {
                                              name: student.studentName,
                                              rut: student.rut,
                                              gradeOrDept: student.grade || 'S/G',
                                              type: 'Estudiante',
                                              action: 'Salida',
                                              status: 'A Tiempo',
                                              gate: activeGate,
                                              responsibleInspector: activeInspector,
                                              reasonType: 'Retiro en Furgón Escolar'
                                            };
                                            onAddAccessLog(newLogObj);
                                            
                                            setSuccessOverlay({
                                              student,
                                              action: 'Salida',
                                              status: 'A Tiempo',
                                              gate: activeGate,
                                              inspector: activeInspector,
                                              details: `Retiro manual registrado en furgón escolar`
                                            });
                                          }}
                                          className="text-indigo-400 hover:text-indigo-300 font-bold text-2xs uppercase tracking-wider hover:underline ml-1"
                                          title="Registrar marcaje de salida de manera manual para este alumno"
                                        >
                                          Marcar ✓
                                        </button>
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              )}
 
                              {/* 3. AUSENTES */}
                              {absentStudents.length > 0 && (
                                <div className="space-y-1">
                                  <span className="text-[9px] font-black tracking-widest text-slate-450 block font-mono uppercase">
                                    ❌ AUSENTES / NO INGRESARON HOY ({absentStudents.length})
                                  </span>
                                  {absentStudents.map(student => (
                                    <div key={student.id} className="flex justify-between items-center p-2 rounded-lg bg-slate-900/40 border border-slate-800/40 text-xs font-semibold opacity-60">
                                      <div>
                                        <p className="font-extrabold text-slate-400">{student.studentName}</p>
                                        <p className="text-[10px] text-slate-500 font-mono">{student.grade}</p>
                                      </div>
                                      <div className="flex items-center gap-1.5">
                                        <span className="bg-slate-800 border border-slate-700 text-slate-400 font-mono text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded">
                                          🚫 AUSENTE
                                        </span>
                                        <button
                                          type="button"
                                          onClick={() => {
                                            // Since the student is absent (no entrance), trigger transit error when attempting manual exit
                                            const errorExists = transitErrors.some(e => e.studentId === student.id && !e.solved);
                                            if (!errorExists) {
                                              const newErr = {
                                                id: 'ERR-' + Date.now(),
                                                studentId: student.id,
                                                studentName: student.studentName,
                                                grade: student.grade || 'Sin Curso',
                                                action: 'Salida' as const,
                                                timestamp: new Date().toLocaleTimeString('es-CL'),
                                                solved: false
                                              };
                                              setTransitErrors(prev => [newErr, ...prev]);
                                            }
                                            setScanError(`⚠️ Entrada Faltante: ${student.studentName} no registra ingreso hoy. El inspector debe corregir el error.`);
                                          }}
                                          className="text-rose-400 hover:text-rose-300 font-bold text-2xs uppercase tracking-wider hover:underline ml-1"
                                          title="Intento de marcar salida de alumno ausente registrará error"
                                        >
                                          Forzar ✓
                                        </button>
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              )}
 
                              {assignedStudents.length === 0 && (
                                <p className="text-center text-slate-500 text-xs py-4 italic">
                                  No hay alumnos asignados a este furgón.
                                </p>
                              )}
                            </div>
                          </div>

                          {/* Card Footer controls */}
                          <div className="bg-slate-900 p-3 border-t border-slate-800 flex justify-between items-center gap-2">
                            <button
                              type="button"
                              onClick={() => setSelectedCredentialTransportist(t)}
                              className="text-slate-350 hover:text-white font-black text-2xs uppercase tracking-wider px-2.5 py-1.5 rounded-lg border border-slate-750 hover:bg-slate-800 transition-all cursor-pointer"
                            >
                              🏷️ Credencial QR
                            </button>

                            <button
                              type="button"
                              onClick={() => {
                                // Mark as left school grounds
                                if (pendingStudents.length > 0) {
                                  const confirmLeave = window.confirm(`¡Atención! Aún faltan ${pendingStudents.length} alumnos por abordar este transporte. ¿Desea registrar la salida del furgón de todas formas?`);
                                  if (!confirmLeave) return;
                                }
                                
                                setArrivedTransporters(prev => prev.map(item => 
                                  item.id === arrival.id ? { ...item, status: 'Salido' } : item
                                ));
                                
                                setSuccessOverlay({
                                  student: {
                                    id: t.id,
                                    studentName: t.name,
                                    rut: t.rut || 'S/R',
                                    grade: t.type === 'colegio' ? `Ruta: ${t.routeNumber || 'N/A'}` : 'Particular',
                                    status: 'Vigente',
                                  } as any,
                                  action: 'Salida',
                                  status: 'Completado',
                                  gate: activeGate,
                                  inspector: activeInspector,
                                  details: `El furgón escolar ha salido de los terrenos del establecimiento.`
                                });
                              }}
                              className="bg-emerald-600 hover:bg-emerald-700 text-white font-black text-2xs uppercase tracking-wider px-3 py-1.5 rounded-lg transition-all cursor-pointer"
                            >
                              🚀 Despachar / Salida
                            </button>
                          </div>

                        </div>
                      );
                    })}
                </div>
              )}
            </div>

            {/* Sidebar directory (4 cols) */}
            <div className="lg:col-span-4 space-y-6">

              {/* Registrar Arribo Manual Card */}
              <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 text-white text-left space-y-4 shadow-xl">
                <h3 className="text-xs font-black uppercase font-mono tracking-wider text-slate-400 flex items-center gap-1.5 border-b border-slate-800 pb-2">
                  <span>🚌</span> Registrar Arribo de Transporte
                </h3>
                
                <p className="text-[11px] text-slate-400 leading-normal">
                  Marque la llegada de un furgón escolar ingresando el <strong>RUT del conductor</strong> o su <strong>Número de Recorrido</strong>.
                </p>

                <div className="space-y-3">
                  <div>
                    <label className="block text-[9px] uppercase font-black tracking-wider text-slate-400 mb-1">RUT o Recorrido del Transportista</label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        placeholder="Ej. 12.345.678-9 o Recorrido 3"
                        value={manualArrivalInput}
                        onChange={(e) => setManualArrivalInput(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            handleMarkArrivalByRutOrRoute(manualArrivalInput);
                          }
                        }}
                        className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs font-semibold text-white placeholder-slate-600 outline-none focus:border-indigo-500 transition-colors"
                      />
                      <button
                        type="button"
                        onClick={() => handleMarkArrivalByRutOrRoute(manualArrivalInput)}
                        className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs px-3 py-2 rounded-xl transition-all cursor-pointer shadow"
                      >
                        Registrar
                      </button>
                    </div>
                  </div>

                  {/* Feedback Messages */}
                  {manualArrivalSuccess && (
                    <div className="p-2.5 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-2xs rounded-xl leading-normal animate-fadeIn">
                      ✅ {manualArrivalSuccess}
                    </div>
                  )}
                  {manualArrivalError && (
                    <div className="p-2.5 bg-rose-500/10 border border-rose-500/30 text-rose-400 text-2xs rounded-xl leading-normal animate-fadeIn">
                      ⚠️ {manualArrivalError}
                    </div>
                  )}
                </div>
              </div>
              
              {/* TV Screen Control & Setup Details */}
              <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 text-white text-left space-y-4 shadow-xl">
                <h3 className="text-xs font-black uppercase font-mono tracking-wider text-slate-400 flex items-center gap-1.5 border-b border-slate-800 pb-2">
                  <span>⚙️</span> Configuración Pantalla TV
                </h3>

                <div className="text-2xs text-slate-400 space-y-2 leading-relaxed">
                  <div className="flex justify-between border-b border-slate-800/50 pb-1.5">
                    <span className="font-bold">Puerta Activa:</span>
                    <span className="text-violet-400 font-bold font-mono">{activeGate}</span>
                  </div>
                  <div className="flex justify-between border-b border-slate-800/50 pb-1.5">
                    <span className="font-bold">Inspector a Cargo:</span>
                    <span className="text-violet-400 font-bold">{activeInspector}</span>
                  </div>
                  <div className="flex justify-between pb-1.5">
                    <span className="font-bold">Total Furgones Registrados:</span>
                    <span className="text-white font-extrabold font-mono">{transportists.length}</span>
                  </div>
                </div>

                <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 text-[10.5px] leading-normal text-slate-350 space-y-2">
                  <p>💡 <strong>¿Cómo funciona la pantalla?</strong></p>
                  <p>Al proyectar esta pestaña en televisores o pantallas LED del colegio, los alumnos que esperan en el patio pueden identificar rápidamente qué furgón escolar ha llegado a portería.</p>
                  <p>Cuando el furgón se marca como <strong>"Cargando"</strong> o <strong>"Listo"</strong>, los alumnos deben aproximarse al inspector de la puerta para marcar su credencial de salida y poder subir al transporte de forma segura.</p>
                </div>
              </div>

              {/* Historical arrivals feed */}
              <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 text-white text-left space-y-4 shadow-xl">
                <div className="flex justify-between items-center border-b border-slate-800 pb-2 flex-wrap gap-2">
                  <h3 className="text-xs font-black uppercase font-mono tracking-wider text-slate-400 flex items-center gap-1.5">
                    <span>🕒</span> Historial de Movimientos de Hoy
                  </h3>
                </div>

                <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                  {arrivedTransporters.map(arrival => {
                    const t = transportists.find(trans => trans.id === arrival.id);
                    if (!t) return null;
                    return (
                      <div key={arrival.id} className="p-3 rounded-xl bg-slate-950/75 border border-slate-800/60 text-[11px] flex flex-col gap-2">
                        <div className="flex justify-between items-start gap-2">
                          <div>
                            <p className="font-extrabold text-white text-xs">{t.name}</p>
                            <p className="text-[10px] text-slate-400 font-mono mt-0.5">Arribo: {arrival.arrivedAt}</p>
                          </div>
                          <div>
                            <select
                              value={arrival.status}
                              onChange={(e) => {
                                const nextStatus = e.target.value as any;
                                setArrivedTransporters(prev => prev.map(item => 
                                  item.id === arrival.id ? { ...item, status: nextStatus } : item
                                ));
                              }}
                              className={`text-[9px] font-black uppercase tracking-wider rounded px-2 py-1 outline-none border cursor-pointer ${
                                arrival.status === 'Esperando' 
                                  ? 'bg-amber-500/10 border-amber-500/30 text-amber-400 font-extrabold'
                                  : arrival.status === 'Cargando'
                                  ? 'bg-yellow-500/10 border-yellow-500/30 text-yellow-400 font-extrabold'
                                  : arrival.status === 'Listo'
                                  ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400 font-extrabold'
                                  : 'bg-slate-800 border-slate-700 text-slate-400 font-bold'
                              }`}
                            >
                              <option value="Esperando" className="bg-slate-900 text-amber-400 font-bold">📍 ESPERANDO</option>
                              <option value="Cargando" className="bg-slate-900 text-yellow-400 font-bold">⚡ CARGANDO</option>
                              <option value="Listo" className="bg-slate-900 text-emerald-400 font-bold">✅ LISTO</option>
                              <option value="Salido" className="bg-slate-900 text-slate-400 font-bold">🚀 SALIÓ</option>
                            </select>
                          </div>
                        </div>

                        <div className="flex justify-between items-center border-t border-slate-800/40 pt-2 mt-1 gap-2">
                          {arrival.status === 'Salido' ? (
                            <span className="text-[9.5px] text-indigo-300 font-bold flex items-center gap-1">
                              🔄 Re-ingresable scan/RUT
                            </span>
                          ) : (
                            <span className="text-[9.5px] text-slate-400 font-mono">
                              {t.type === 'colegio' ? `🚌 Ruta ${t.routeNumber || 'N/A'}` : 'Particular'}
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}

                  {arrivedTransporters.length === 0 && (
                    <p className="text-center text-slate-600 text-[11px] py-4 italic">
                      Aún no se registran movimientos de transportes escolares hoy.
                    </p>
                  )}
                </div>
              </div>

            </div>

          </div>

        </div>
      ) : (
        /* GESTION DE TRANSPORTISTAS Y RECORRIDOS PANEL */
        <div className="bg-white rounded-2xl border border-violet-100 p-6 shadow-sm space-y-8 text-left">
          
          {/* Header section of subpanel */}
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-100 pb-5">
            <div>
              <h2 className="text-lg font-black text-slate-900 flex items-center gap-2">
                <span>🚌</span> Directorio y Recorridos de Transportistas Escolares
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Cree, edite, elimine choferes, asigne recorridos y vincule estudiantes para la entrega de credenciales.
              </p>
            </div>
            
            {!isEditingTransportist && (
              <button
                type="button"
                onClick={handleStartCreateTransportist}
                className="bg-violet-600 hover:bg-violet-700 text-white font-bold text-xs px-4 py-2.5 rounded-xl transition-all shadow-sm flex items-center gap-1.5 cursor-pointer animate-fadeIn"
              >
                <span>➕</span> Crear Transportista
              </button>
            )}
          </div>

          {/* Collapsible Credential customizer card */}
          {!isEditingTransportist && (
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 transition-all">
              <button
                type="button"
                onClick={() => setIsCredentialConfigExpanded(!isCredentialConfigExpanded)}
                className="w-full flex justify-between items-center text-slate-800 hover:text-slate-900 cursor-pointer outline-none font-bold text-sm"
              >
                <div className="flex items-center gap-2">
                  <span className="text-lg">🪪</span>
                  <span className="font-extrabold text-slate-900 text-sm">Personalizar Diseño y Datos de Credenciales Escolares</span>
                  <span className="bg-indigo-100 text-indigo-700 text-[9px] px-2 py-0.5 rounded-full font-black uppercase tracking-wider">Nueva Configuración</span>
                </div>
                <span className="text-slate-400 transition-transform duration-200" style={{ transform: isCredentialConfigExpanded ? 'rotate(180deg)' : 'rotate(0)' }}>
                  ▼
                </span>
              </button>

              {isCredentialConfigExpanded && (
                <div className="mt-4 pt-4 border-t border-slate-200 grid grid-cols-1 md:grid-cols-3 gap-6 animate-fadeIn">
                  
                  {/* Left columns: Form config inputs (2 cols) */}
                  <div className="md:col-span-2 space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <label className="block text-[10px] font-black uppercase text-slate-500 tracking-wider">Nombre de la Institución</label>
                        <input
                          type="text"
                          value={credentialConfig.schoolName}
                          onChange={(e) => setCredentialConfig(prev => ({ ...prev, schoolName: e.target.value }))}
                          className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs font-semibold text-slate-800 outline-none focus:border-indigo-500"
                        />
                      </div>
                      
                      <div className="space-y-1">
                        <label className="block text-[10px] font-black uppercase text-slate-500 tracking-wider">Color Temático de Credencial</label>
                        <div className="flex items-center gap-2">
                          <input
                            type="color"
                            value={credentialConfig.badgeColor}
                            onChange={(e) => setCredentialConfig(prev => ({ ...prev, badgeColor: e.target.value }))}
                            className="w-10 h-8 rounded border border-slate-200 cursor-pointer outline-none bg-transparent"
                          />
                          <div className="flex flex-wrap gap-1">
                            {[
                              { label: 'Violeta', hex: '#8b5cf6' },
                              { label: 'Azul', hex: '#3b82f6' },
                              { label: 'Esmeralda', hex: '#10b981' },
                              { label: 'Índigo', hex: '#6366f1' },
                              { label: 'Carmesí', hex: '#ef4444' },
                            ].map(preset => (
                              <button
                                key={preset.hex}
                                type="button"
                                onClick={() => setCredentialConfig(prev => ({ ...prev, badgeColor: preset.hex }))}
                                className={`text-[9px] font-bold px-2 py-1 rounded border transition-all cursor-pointer ${
                                  credentialConfig.badgeColor === preset.hex
                                    ? 'bg-slate-900 text-white border-slate-900'
                                    : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                                }`}
                              >
                                {preset.label}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <label className="block text-[10px] font-black uppercase text-slate-500 tracking-wider">Encabezado de Credencial</label>
                        <input
                          type="text"
                          value={credentialConfig.badgeHeader}
                          onChange={(e) => setCredentialConfig(prev => ({ ...prev, badgeHeader: e.target.value }))}
                          className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs font-semibold text-slate-800 outline-none focus:border-indigo-500"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="block text-[10px] font-black uppercase text-slate-500 tracking-wider">Sub-Encabezado / Categoría</label>
                        <input
                          type="text"
                          value={credentialConfig.badgeSubHeader}
                          onChange={(e) => setCredentialConfig(prev => ({ ...prev, badgeSubHeader: e.target.value }))}
                          className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs font-semibold text-slate-800 outline-none focus:border-indigo-500"
                        />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="block text-[10px] font-black uppercase text-slate-500 tracking-wider">Texto de Cumplimiento / Sello de Seguridad</label>
                      <textarea
                        value={credentialConfig.securitySealText}
                        onChange={(e) => setCredentialConfig(prev => ({ ...prev, securitySealText: e.target.value }))}
                        rows={2}
                        className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs font-semibold text-slate-800 outline-none focus:border-indigo-500 resize-none"
                      />
                    </div>

                    <div className="flex flex-col md:flex-row gap-4 pt-1">
                      <label className="flex items-center gap-2 cursor-pointer text-xs font-bold text-slate-700">
                        <input
                          type="checkbox"
                          checked={credentialConfig.showPhone}
                          onChange={(e) => setCredentialConfig(prev => ({ ...prev, showPhone: e.target.checked }))}
                          className="w-4 h-4 text-indigo-600 rounded border-slate-300 focus:ring-indigo-500 cursor-pointer"
                        />
                        Mostrar Teléfono del Conductor
                      </label>

                      <label className="flex items-center gap-2 cursor-pointer text-xs font-bold text-slate-700">
                        <input
                          type="checkbox"
                          checked={credentialConfig.showVehicle}
                          onChange={(e) => setCredentialConfig(prev => ({ ...prev, showVehicle: e.target.checked }))}
                          className="w-4 h-4 text-indigo-600 rounded border-slate-300 focus:ring-indigo-500 cursor-pointer"
                        />
                        Mostrar Datos y Revisión del Furgón
                      </label>
                    </div>
                  </div>

                  {/* Right column: live thumbnail preview of the badge design (1 col) */}
                  <div className="bg-white border border-slate-200 p-4 rounded-2xl flex flex-col items-center justify-center space-y-3 shadow-inner">
                    <span className="text-[10px] font-black uppercase font-mono text-slate-400 tracking-wider">Vista Previa Credencial</span>
                    
                    <div className="bg-white rounded-2xl w-full border border-slate-200 shadow-md overflow-hidden text-center p-4 space-y-3 relative">
                      <div className="h-1.5 w-full rounded" style={{ backgroundColor: credentialConfig.badgeColor }}></div>
                      
                      <div className="space-y-0.5 leading-none">
                        <span className="text-[7.5px] font-black text-slate-400 font-mono tracking-widest uppercase block">{credentialConfig.badgeSubHeader}</span>
                        <span 
                          className="font-black text-[7.5px] px-1.5 py-0.5 rounded uppercase tracking-wider inline-block text-white"
                          style={{ backgroundColor: credentialConfig.badgeColor }}
                        >
                          {credentialConfig.badgeHeader}
                        </span>
                        <h5 className="text-[9.5px] font-black text-slate-800 tracking-tight block mt-1">{credentialConfig.schoolName}</h5>
                      </div>

                      <div 
                        className="w-12 h-12 mx-auto rounded-xl bg-slate-50 border-2 flex items-center justify-center text-slate-400 font-mono relative overflow-hidden shadow-inner"
                        style={{ borderColor: `${credentialConfig.badgeColor}30` }}
                      >
                        <span className="text-base font-black uppercase" style={{ color: credentialConfig.badgeColor }}>P</span>
                        <div 
                          className="absolute bottom-0 left-0 right-0 py-0.5 text-[7px] font-black text-white uppercase tracking-wider"
                          style={{ backgroundColor: credentialConfig.badgeColor }}
                        >
                          CHOFER MTT
                        </div>
                      </div>

                      <div className="space-y-0.5 leading-none">
                        <h6 className="font-extrabold text-xs text-slate-900">Patricio Gómez</h6>
                        <p className="text-[8.5px] font-mono font-bold text-indigo-700">Recorrido N° 4</p>
                      </div>

                      <div 
                        className="p-2 rounded-lg border text-left text-[8px] leading-tight"
                        style={{ backgroundColor: `${credentialConfig.badgeColor}08`, borderColor: `${credentialConfig.badgeColor}15` }}
                      >
                        <span className="font-extrabold block text-[7px] uppercase" style={{ color: credentialConfig.badgeColor }}>Sello de Cumplimiento</span>
                        <span className="text-slate-500 font-medium block leading-normal">{credentialConfig.securitySealText}</span>
                      </div>
                    </div>
                  </div>

                </div>
              )}
            </div>
          )}

          {/* Form to Create/Edit Transportist */}
          {isEditingTransportist && (
            <form onSubmit={handleSaveTransportist} className="bg-slate-50 border border-violet-150 p-6 rounded-2xl space-y-6 animate-fadeIn">
              <h3 className="text-sm uppercase font-black tracking-wider text-violet-800 flex items-center gap-1.5 border-b border-violet-100 pb-3">
                <span>📝</span> {editingTransportistId ? 'Editar Ficha Completa del Transportista' : 'Registrar Nuevo Transportista y Habilitar Vehículo'}
              </h3>
              
              {/* Section 1: Identificación del Chofer */}
              <div className="space-y-3">
                <h4 className="text-xs font-black uppercase tracking-wider text-slate-700 flex items-center gap-1">
                  <span>👤</span> 1. Datos Identificación de Conductor/Chofer
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                  <div className="space-y-1">
                    <label className="block text-[10px] font-black uppercase text-slate-500 tracking-wider">Nombre del Chofer *</label>
                    <input
                      type="text"
                      required
                      value={transportistName}
                      onChange={(e) => setTransportistName(e.target.value)}
                      placeholder="Ej. Patricia Carrasco"
                      className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs font-semibold text-slate-800 outline-none focus:border-violet-500"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="block text-[10px] font-black uppercase text-slate-500 tracking-wider">RUT del Chofer *</label>
                    <input
                      type="text"
                      required
                      value={transportistRut}
                      onChange={(e) => setTransportistRut(e.target.value)}
                      placeholder="Ej. 12.345.678-9"
                      className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs font-semibold text-slate-800 outline-none focus:border-violet-500"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="block text-[10px] font-black uppercase text-slate-500 tracking-wider">Teléfono de Contacto *</label>
                    <input
                      type="text"
                      required
                      value={transportistPhone}
                      onChange={(e) => setTransportistPhone(e.target.value)}
                      placeholder="Ej. +56912345678"
                      className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs font-semibold text-slate-800 outline-none focus:border-violet-500"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="block text-[10px] font-black uppercase text-slate-500 tracking-wider">URL Foto Conductor (Opcional)</label>
                    <input
                      type="text"
                      value={transportistPhoto}
                      onChange={(e) => setTransportistPhoto(e.target.value)}
                      placeholder="Ej. https://images.unsplash.com/photo-..."
                      className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs font-semibold text-slate-800 outline-none focus:border-violet-500"
                    />
                  </div>

                  <div className="space-y-1 grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[10px] font-black uppercase text-slate-500 tracking-wider">Clase Licencia</label>
                      <select
                        value={driverLicenseClass}
                        onChange={(e) => setDriverLicenseClass(e.target.value)}
                        className="w-full bg-white border border-slate-200 rounded-lg px-2 py-2 text-xs font-semibold text-slate-800 outline-none focus:border-violet-500 cursor-pointer"
                      >
                        <option value="">-- Clase --</option>
                        <option value="Clase A1">Clase A1 (Ley 18.290)</option>
                        <option value="Clase A2">Clase A2 (Profesional)</option>
                        <option value="Clase A3">Clase A3 (Furgón/Bus)</option>
                        <option value="Clase B">Clase B (Particular)</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[10px] font-black uppercase text-slate-500 tracking-wider">Vence Licencia</label>
                      <input
                        type="date"
                        value={driverLicenseExpiry}
                        onChange={(e) => setDriverLicenseExpiry(e.target.value)}
                        className="w-full bg-white border border-slate-200 rounded-lg px-2 py-2 text-xs font-semibold text-slate-800 outline-none focus:border-violet-500 cursor-pointer"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Section 2: Datos Técnicos del Vehículo */}
              <div className="space-y-3 pt-3 border-t border-slate-200/50">
                <h4 className="text-xs font-black uppercase tracking-wider text-slate-700 flex items-center gap-1">
                  <span>🚗</span> 2. Datos del Vehículo / Furgón Escolar
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div className="space-y-1">
                    <label className="block text-[10px] font-black uppercase text-slate-500 tracking-wider">Tipo de Convenio</label>
                    <select
                      value={transportistType}
                      onChange={(e) => setTransportistType(e.target.value as 'particular' | 'colegio')}
                      className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs font-semibold text-slate-800 outline-none focus:border-violet-500 cursor-pointer"
                    >
                      <option value="particular">Particular (Contratado por Apoderados)</option>
                      <option value="colegio">Del Colegio (Recorrido Oficial / Interno)</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="block text-[10px] font-black uppercase text-slate-500 tracking-wider">Patente Única (PPU) *</label>
                    <input
                      type="text"
                      required
                      value={transportistPlate}
                      onChange={(e) => setTransportistPlate(e.target.value)}
                      placeholder="Ej. BB-YY-77"
                      className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs font-semibold text-slate-800 outline-none focus:border-violet-500"
                    />
                  </div>

                  <div className="space-y-1 grid grid-cols-3 gap-1">
                    <div className="col-span-1">
                      <label className="block text-[10px] font-black uppercase text-slate-500 tracking-wider">Marca</label>
                      <input
                        type="text"
                        value={vehicleBrand}
                        onChange={(e) => setVehicleBrand(e.target.value)}
                        placeholder="Toyota"
                        className="w-full bg-white border border-slate-200 rounded-lg px-2 py-2 text-xs font-semibold text-slate-800 outline-none"
                      />
                    </div>
                    <div className="col-span-1">
                      <label className="block text-[10px] font-black uppercase text-slate-500 tracking-wider">Modelo</label>
                      <input
                        type="text"
                        value={vehicleModel}
                        onChange={(e) => setVehicleModel(e.target.value)}
                        placeholder="Hiace"
                        className="w-full bg-white border border-slate-200 rounded-lg px-2 py-2 text-xs font-semibold text-slate-800 outline-none"
                      />
                    </div>
                    <div className="col-span-1">
                      <label className="block text-[10px] font-black uppercase text-slate-500 tracking-wider">Año</label>
                      <input
                        type="number"
                        value={vehicleYear}
                        onChange={(e) => setVehicleYear(Number(e.target.value))}
                        placeholder="2022"
                        className="w-full bg-white border border-slate-200 rounded-lg px-1 py-2 text-xs font-semibold text-slate-800 outline-none"
                      />
                    </div>
                  </div>

                  {transportistType === 'colegio' ? (
                    <div className="space-y-1">
                      <label className="block text-[10px] font-black uppercase text-indigo-700 tracking-wider font-extrabold">N° de Recorrido Asignado *</label>
                      <input
                        type="text"
                        required
                        value={transportistRoute}
                        onChange={(e) => setTransportistRoute(e.target.value)}
                        placeholder="Ej. Recorrido N° 4 (Lo Prado)"
                        className="w-full bg-indigo-50/50 border-2 border-indigo-200 rounded-lg px-3 py-1.5 text-xs font-extrabold text-indigo-900 outline-none focus:border-indigo-500"
                      />
                    </div>
                  ) : (
                    <div className="space-y-1">
                      <label className="block text-[10px] font-black uppercase text-slate-500 tracking-wider">Capacidad Máxima Pasajeros</label>
                      <input
                        type="number"
                        value={transportistCapacity}
                        onChange={(e) => setTransportistCapacity(Number(e.target.value))}
                        placeholder="18"
                        min="1"
                        className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs font-semibold text-slate-800 outline-none focus:border-violet-500"
                      />
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="block text-[10px] font-black uppercase text-slate-500 tracking-wider">Vencimiento Revisión Técnica</label>
                    <input
                      type="date"
                      value={revisionTecnicaExpiry}
                      onChange={(e) => setRevisionTecnicaExpiry(e.target.value)}
                      className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs font-semibold text-slate-800 outline-none focus:border-violet-500 cursor-pointer"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="block text-[10px] font-black uppercase text-slate-500 tracking-wider">Folio / Código Certificado Registro Nacional (MT/TE)</label>
                    <input
                      type="text"
                      value={permitsInfo}
                      onChange={(e) => setPermitsInfo(e.target.value)}
                      placeholder="Ej. Folio N° 4492-2024 Región Metropolitana"
                      className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs font-semibold text-slate-800 outline-none focus:border-violet-500"
                    />
                  </div>
                </div>

                {/* Configuración de Horarios de Retiro */}
                <div className="bg-violet-50/70 border border-violet-150 p-4.5 rounded-xl space-y-2 mt-4 text-slate-900">
                  <div className="flex justify-between items-center flex-wrap gap-2">
                    <label className="block text-[11px] font-black uppercase text-violet-950 tracking-wider flex items-center gap-1.5">
                      <span>⏰</span> Horarios de Retiro de Alumnos (Ficha)
                    </label>
                    <span className="text-[9.5px] font-bold text-violet-700 bg-white border border-violet-200 px-2.5 py-0.5 rounded-full uppercase tracking-wide">
                      Configuración de la Ficha
                    </span>
                  </div>
                  
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={transportistSchedules}
                      onChange={(e) => setTransportistSchedules(e.target.value)}
                      placeholder="Ej: 13:00, 14:15, 15:30, retirar a todos"
                      className="grow bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs font-semibold text-slate-800 outline-none focus:border-violet-500"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const current = transportistSchedules.trim();
                        const addition = 'retirar a todos';
                        if (!current) {
                          setTransportistSchedules(addition);
                        } else {
                          const items = current.split(',').map(s => s.trim().toLowerCase());
                          if (!items.includes(addition)) {
                            setTransportistSchedules(current + ', ' + addition);
                          }
                        }
                      }}
                      className="bg-violet-600 hover:bg-violet-700 text-white font-black text-xs px-4 py-2 rounded-lg transition-all flex items-center gap-1 cursor-pointer shadow-sm shrink-0"
                    >
                      <span>✨</span> Inserte "retirar a todos"
                    </button>
                  </div>
                  <p className="text-[10px] text-slate-600 leading-normal">
                    Ingrese los horarios separados por coma. En caso de días en que salgan varios horarios a la misma hora, <strong>se debe ingresar 'retirar a todos'</strong>. Al seleccionar esta opción se llamarán a todos los alumnos asignados.
                  </p>
                </div>
              </div>

              {/* Section 3: Acompañante de Furgón & Emergencias */}
              <div className="space-y-3 pt-3 border-t border-slate-200/50">
                <h4 className="text-xs font-black uppercase tracking-wider text-slate-700 flex items-center gap-1">
                  <span>🧑‍🤝‍🧑</span> 3. Acompañante de Ruta (Asistente) & Datos de Emergencia
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-1">
                    <label className="block text-[10px] font-black uppercase text-slate-500 tracking-wider">Nombre del Acompañante / Asistente</label>
                    <input
                      type="text"
                      value={assistantName}
                      onChange={(e) => setAssistantName(e.target.value)}
                      placeholder="Ej. Tía María José"
                      className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs font-semibold text-slate-800 outline-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="block text-[10px] font-black uppercase text-slate-500 tracking-wider">RUT del Acompañante</label>
                    <input
                      type="text"
                      value={assistantRut}
                      onChange={(e) => setAssistantRut(e.target.value)}
                      placeholder="Ej. 18.992.482-K"
                      className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs font-semibold text-slate-800 outline-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="block text-[10px] font-black uppercase text-slate-500 tracking-wider">Teléfono del Acompañante</label>
                    <input
                      type="text"
                      value={assistantPhone}
                      onChange={(e) => setAssistantPhone(e.target.value)}
                      placeholder="Ej. +56999887766"
                      className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs font-semibold text-slate-800 outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-1">
                    <label className="block text-[10px] font-black uppercase text-slate-500 tracking-wider">Contacto de Emergencia Auxiliar (Nombre)</label>
                    <input
                      type="text"
                      value={emergencyContactName}
                      onChange={(e) => setEmergencyContactName(e.target.value)}
                      placeholder="Ej. Juan Pérez (Esposo)"
                      className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs font-semibold text-slate-800 outline-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="block text-[10px] font-black uppercase text-slate-500 tracking-wider">Teléfono de Emergencia Auxiliar</label>
                    <input
                      type="text"
                      value={emergencyContactPhone}
                      onChange={(e) => setEmergencyContactPhone(e.target.value)}
                      placeholder="Ej. +56988884422"
                      className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs font-semibold text-slate-800 outline-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="block text-[10px] font-black uppercase text-slate-500 tracking-wider">Aseguradora SOAP / Mutualidad de Accidentes</label>
                    <input
                      type="text"
                      value={emergencyInsurance}
                      onChange={(e) => setEmergencyInsurance(e.target.value)}
                      placeholder="Ej. Mutual de Seguridad CChC / SOAP HDI"
                      className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs font-semibold text-slate-800 outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Section 4: Carga y Validación de Documentos Legales Obligatorios */}
              <div className="space-y-3 pt-3 border-t border-slate-200/50">
                <div className="flex justify-between items-center">
                  <h4 className="text-xs font-black uppercase tracking-wider text-slate-700 flex items-center gap-1">
                    <span>📁</span> 4. Carga de Documentación Legal y Permisos del Ministerio
                  </h4>
                  <span className="text-[10px] font-bold text-violet-600 bg-violet-50 border border-violet-100 px-2 py-0.5 rounded-full uppercase tracking-wide">
                    {transportistDocs.filter(d => d.status === 'Entregado').length} de {transportistDocs.length} Cargados
                  </span>
                </div>

                {/* Simulated file upload area & drag-and-drop dropzone */}
                <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
                  {transportistDocs.map((doc, index) => (
                    <div 
                      key={doc.id} 
                      className={`p-3 rounded-xl border flex flex-col justify-between space-y-2 text-center transition-all ${
                        doc.status === 'Entregado' 
                          ? 'bg-emerald-50/50 border-emerald-200 text-emerald-850' 
                          : doc.status === 'No Aplica'
                          ? 'bg-slate-50 border-slate-200 text-slate-500'
                          : 'bg-amber-50/30 border-amber-150 text-amber-850'
                      }`}
                    >
                      <div>
                        <span className="text-[10px] uppercase font-black tracking-wider block leading-tight mb-1">{doc.name}</span>
                        {doc.status === 'Entregado' ? (
                          <p className="text-[9px] font-mono text-emerald-700 font-extrabold truncate" title={doc.fileName}>
                            📂 {doc.fileName || 'documento_cargado.pdf'}
                          </p>
                        ) : (
                          <p className="text-[9.5px] font-mono text-slate-400">⏳ No Cargado aún</p>
                        )}
                      </div>

                      <div className="flex gap-1 pt-1 border-t border-slate-100">
                        <button
                          type="button"
                          onClick={() => {
                            // Simulate high contrast direct drag-and-drop upload click
                            const fakeFileNames: Record<string, string> = {
                              'doc-licencia': `licencia_conducir_${transportistName.replace(/\s+/g, '_').toLowerCase() || 'chofer'}.pdf`,
                              'doc-revision': `revision_tecnica_furgon_${transportistPlate || 'ppu'}.pdf`,
                              'doc-permiso': `permiso_mtt_registro_nacional.pdf`,
                              'doc-antecedentes': `antecedentes_fines_especiales.pdf`,
                              'doc-soap': `soap_seguro_obligatorio_valido.pdf`,
                            };
                            
                            setTransportistDocs(prev => prev.map((d, i) => {
                              if (i === index) {
                                return {
                                  ...d,
                                  status: 'Entregado',
                                  fileName: fakeFileNames[d.id] || 'documento_legal_adjunto.pdf',
                                  uploadedAt: new Date().toLocaleDateString('es-CL')
                                };
                              }
                                return d;
                            }));
                          }}
                          className="grow bg-violet-600 hover:bg-violet-700 text-white font-black text-[9px] py-1 px-1.5 rounded uppercase cursor-pointer"
                          title="Simular subir archivo PDF o Foto desde computador"
                        >
                          Adjuntar
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setTransportistDocs(prev => prev.map((d, i) => {
                              if (i === index) {
                                return {
                                  ...d,
                                  status: d.status === 'No Aplica' ? 'Pendiente' : 'No Aplica'
                                };
                              }
                              return d;
                            }));
                          }}
                          className="bg-white hover:bg-slate-100 text-slate-600 border border-slate-200 font-bold text-[9px] py-1 px-1 rounded uppercase cursor-pointer"
                          title="Marcar como no aplicable para este conductor"
                        >
                          N/A
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Form Actions */}
              <div className="flex justify-end gap-2 pt-4 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setIsEditingTransportist(false)}
                  className="bg-white hover:bg-slate-100 text-slate-700 font-bold text-xs px-4 py-2.5 rounded-lg border border-slate-200 cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="bg-violet-600 hover:bg-violet-700 text-white font-black text-xs px-6 py-2.5 rounded-lg cursor-pointer shadow-md transition-all"
                >
                  {editingTransportistId ? 'Guardar Cambios y Validar Ficha' : 'Vincular y Registrar Transportista'}
                </button>
              </div>
            </form>
          )}

          {/* Grid of registered transportists */}
          <div className="space-y-3">
            <h3 className="text-xs uppercase font-black tracking-widest text-slate-400 font-mono">
              Listado de Transportes Registrados ({transportists.length})
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {transportists.map(t => {
                const assignedStudents = enrollmentList.filter(s => s.transportistId === t.id);
                
                // Check document completion
                const completedDocsCount = transportistDocs.filter(doc => doc.status === 'Entregado').length; 
                const hasLicenseExpired = t.driverLicenseExpiry && new Date(t.driverLicenseExpiry) < new Date();
                
                return (
                  <div key={t.id} className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex flex-col justify-between hover:border-violet-400 hover:shadow-md transition-all space-y-4">
                    <div className="space-y-3">
                      <div className="flex justify-between items-start">
                        {t.type === 'colegio' ? (
                          <span className="bg-indigo-50 border border-indigo-200 text-indigo-700 font-black text-[9px] px-2 py-0.5 rounded uppercase tracking-wider">
                            🚌 Recorrido Colegio
                          </span>
                        ) : (
                          <span className="bg-emerald-50 border border-emerald-200 text-emerald-700 font-black text-[9px] px-2 py-0.5 rounded uppercase tracking-wider">
                            🚐 Particular
                          </span>
                        )}
                        <span className="text-[10px] font-mono text-slate-500 font-bold bg-slate-50 border border-slate-200 px-1.5 py-0.5 rounded">
                          {t.plateNumber || 'S/P'}
                        </span>
                      </div>
                      
                      <div>
                        <h4 className="font-extrabold text-sm text-slate-900 flex items-center gap-1">
                          🧑‍✈️ {t.name}
                        </h4>
                        {t.type === 'colegio' ? (
                          <p className="text-xs text-indigo-700 font-extrabold mt-0.5 font-mono">
                            📍 Recorrido: {t.routeNumber || 'N/A'}
                          </p>
                        ) : (
                          <p className="text-xs text-slate-500 font-semibold mt-0.5 italic">
                            Transporte Privado Escolar
                          </p>
                        )}
                      </div>

                      {/* Expanded legal & vehicle badge details */}
                      <div className="space-y-1.5 text-[10.5px] text-slate-600 font-semibold pt-2 border-t border-slate-100">
                        {t.rut && <p className="flex justify-between"><span className="text-slate-400">RUT:</span> <span className="text-slate-800 font-mono font-bold">{t.rut}</span></p>}
                        {t.phone && <p className="flex justify-between"><span className="text-slate-400">Contacto:</span> <span className="text-slate-800">{t.phone}</span></p>}
                        
                        {/* Driver License Badge status */}
                        {t.driverLicenseClass && (
                          <p className="flex justify-between items-center">
                            <span className="text-slate-400">Licencia:</span>
                            <span className={`text-[9.5px] font-black px-1.5 py-0.5 rounded ${
                              hasLicenseExpired 
                                ? 'bg-rose-50 border border-rose-200 text-rose-700' 
                                : 'bg-violet-50 border border-violet-100 text-violet-700'
                            }`}>
                              {t.driverLicenseClass} {hasLicenseExpired ? '(Vencida)' : ''}
                            </span>
                          </p>
                        )}

                        {/* Legal Documents Badge status */}
                        <p className="flex justify-between items-center">
                          <span className="text-slate-400">Doc. Legales:</span>
                          <span className="text-[9.5px] font-black bg-emerald-50 border border-emerald-100 text-emerald-700 px-1.5 py-0.5 rounded">
                            ✓ {completedDocsCount}/5 Aprobados
                          </span>
                        </p>

                        {/* Configured Withdrawal Schedules */}
                        <div className="flex flex-col gap-1 pt-1.5 border-t border-dashed border-slate-200">
                          <span className="text-slate-400 text-[10px] font-bold">Horarios de Retiro:</span>
                          <div className="flex flex-wrap gap-1">
                            {t.withdrawalSchedules && t.withdrawalSchedules.length > 0 ? (
                              t.withdrawalSchedules.map(sched => (
                                <span key={sched} className={`text-[9px] font-black px-1.5 py-0.5 rounded ${
                                  sched.toLowerCase() === 'retirar a todos'
                                    ? 'bg-rose-50 border border-rose-200 text-rose-700'
                                    : 'bg-violet-50 border border-violet-100 text-violet-700 font-mono'
                                }`}>
                                  {sched.toUpperCase()}
                                </span>
                              ))
                            ) : (
                              <span className="text-[9.5px] italic text-slate-400">Ninguno (usa por defecto)</span>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="pt-3 border-t border-slate-150 space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="bg-slate-100 text-slate-700 font-extrabold text-[10px] px-2 py-1 rounded-lg border border-slate-200">
                          👥 {assignedStudents.length} Alumnos
                        </span>

                        <div className="flex gap-1">
                          <button
                            type="button"
                            onClick={() => handleStartEditTransportist(t)}
                            className="text-slate-500 hover:text-indigo-600 p-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 transition-colors cursor-pointer text-xs"
                            title="Editar Ficha"
                          >
                            ✏️
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteTransportist(t.id)}
                            className="text-slate-400 hover:text-rose-600 p-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 transition-colors cursor-pointer text-xs"
                            title="Eliminar"
                          >
                            🗑️
                          </button>
                        </div>
                      </div>

                      {/* Issue official QR card credential button */}
                      <button
                        type="button"
                        onClick={() => setSelectedCredentialTransportist(t)}
                        className="w-full bg-violet-50 hover:bg-violet-100 text-violet-700 border border-violet-200 font-black text-xs py-2 rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 shadow-sm"
                      >
                        🏷️ Emitir Credencial QR
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Quick Student Assignment Section */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-4 border-t border-slate-150">
            
            {/* Left box: Quick Assignment tool */}
            <div className="lg:col-span-4 bg-slate-50/50 p-5 rounded-2xl border border-slate-200/60 space-y-4">
              <h3 className="text-xs uppercase font-black tracking-widest text-slate-600 flex items-center gap-1">
                <span>🔗</span> Asignación Rápida de Alumnos
              </h3>
              
              <div className="space-y-3">
                <div className="space-y-1">
                  <label className="block text-[10px] font-black uppercase text-slate-500 tracking-wider">Buscar Estudiante</label>
                  <div className="relative">
                    <input
                      type="text"
                      value={studentSearchTerm}
                      onChange={(e) => {
                        setStudentSearchTerm(e.target.value);
                        setAssignStudentId('');
                      }}
                      placeholder="Escriba nombre o RUT..."
                      className="w-full bg-white border border-slate-200 rounded-lg pl-8 pr-3 py-1.5 text-xs font-semibold text-slate-800 outline-none focus:border-violet-500"
                    />
                    <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
                  </div>

                  {studentSearchTerm && !assignStudentId && (
                    <div className="bg-white border border-slate-200 rounded-lg mt-1 max-h-40 overflow-y-auto shadow-md divide-y divide-slate-100 text-xs z-50 relative">
                      {enrollmentList
                        .filter(s => {
                          const q = studentSearchTerm.toLowerCase();
                          return s.studentName.toLowerCase().includes(q) || s.rut.toLowerCase().includes(q);
                        })
                        .slice(0, 5)
                        .map(s => (
                          <button
                            key={s.id}
                            type="button"
                            onClick={() => {
                              setAssignStudentId(s.id);
                              setStudentSearchTerm(s.studentName);
                            }}
                            className="w-full text-left px-3 py-2 hover:bg-violet-50/50 flex justify-between items-center transition-colors cursor-pointer"
                          >
                            <span className="font-extrabold text-slate-900">{s.studentName}</span>
                            <span className="text-[10px] text-slate-500 font-mono">{s.grade}</span>
                          </button>
                        ))}
                    </div>
                  )}
                </div>

                <div className="space-y-1">
                  <label className="block text-[10px] font-black uppercase text-slate-500 tracking-wider">Transportista / Furgón Escolar</label>
                  <select
                    value={assignTransportistId}
                    onChange={(e) => setAssignTransportistId(e.target.value)}
                    className="w-full bg-white border border-slate-200 rounded-lg px-3 py-1.5 text-xs font-semibold text-slate-800 outline-none focus:border-violet-500 cursor-pointer"
                  >
                    <option value="">-- Quitar Transportista (Retirar Asignación) --</option>
                    {transportists.map(t => (
                      <option key={t.id} value={t.id}>
                        {t.name} {t.routeNumber ? `(${t.routeNumber})` : t.plateNumber ? `[${t.plateNumber}]` : ''}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="block text-[10px] font-black uppercase text-slate-500 tracking-wider">
                    ⏰ Horario de Salida / Retiro de Alumno
                  </label>
                  <select
                    value={assignDepartureSchedule}
                    onChange={(e) => setAssignDepartureSchedule(e.target.value)}
                    className="w-full bg-white border border-slate-200 rounded-lg px-3 py-1.5 text-xs font-semibold text-slate-800 outline-none focus:border-violet-500 cursor-pointer text-ellipsis overflow-hidden"
                  >
                    <option value="General">General (Todo el Día / Por Defecto)</option>
                    {assignTransportistId ? (
                      (() => {
                        const selectedT = transportists.find(x => x.id === assignTransportistId);
                        const tSchedules = selectedT?.withdrawalSchedules || [];
                        if (tSchedules.length > 0) {
                          return tSchedules.map(sched => (
                            <option key={sched} value={sched}>{sched.toUpperCase()}</option>
                          ));
                        } else {
                          return (
                            <>
                              <option value="13:00">13:00 Hrs - Pre-Básica / Kinder</option>
                              <option value="13:30">13:30 Hrs - Especial (En 30 minutos)</option>
                              <option value="14:15">14:15 Hrs - Básica Temprana</option>
                              <option value="15:30">15:30 Hrs - Básica Tarde</option>
                              <option value="16:45">16:45 Hrs - Educación Media / Talleres</option>
                            </>
                          );
                        }
                      })()
                    ) : (
                      <>
                        <option value="13:00">13:00 Hrs - Pre-Básica / Kinder</option>
                        <option value="13:30">13:30 Hrs - Especial (En 30 minutos)</option>
                        <option value="14:15">14:15 Hrs - Básica Temprana</option>
                        <option value="15:30">15:30 Hrs - Básica Tarde</option>
                        <option value="16:45">16:45 Hrs - Educación Media / Talleres</option>
                      </>
                    )}
                    <option value="Otro">Otro (Especificar horario...)</option>
                  </select>
                </div>

                {assignDepartureSchedule === 'Otro' && (
                  <div className="space-y-1 animate-fadeIn">
                    <label className="block text-[10px] font-black uppercase text-slate-500 tracking-wider">
                      Especificar Horario Personalizado (ej: 13:30, 15:00)
                    </label>
                    <input
                      type="text"
                      value={assignCustomSchedule}
                      onChange={(e) => setAssignCustomSchedule(e.target.value)}
                      placeholder="Ej: 13:30 o 15:00..."
                      className="w-full bg-white border border-slate-200 rounded-lg px-3 py-1.5 text-xs font-semibold text-slate-800 outline-none focus:border-violet-500"
                    />
                  </div>
                )}

                <button
                  type="button"
                  disabled={!assignStudentId}
                  onClick={() => handleAssignStudentToTransportist(assignStudentId, assignTransportistId)}
                  className="w-full bg-indigo-600 disabled:bg-slate-300 disabled:cursor-not-allowed hover:bg-indigo-700 text-white font-black text-xs py-2.5 rounded-xl transition-all cursor-pointer uppercase tracking-wider"
                >
                  Confirmar Asignación
                </button>
              </div>
            </div>

            {/* Right box: Grouped assignment list */}
            <div className="lg:col-span-8 space-y-4">
              <h3 className="text-xs uppercase font-black tracking-widest text-slate-600 flex items-center gap-1">
                <span>📋</span> Alumnos Matriculados con Transporte Oficial Escolar
              </h3>

              <div className="border border-slate-200 rounded-2xl overflow-hidden bg-white shadow-sm">
                <div className="max-h-72 overflow-y-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200 font-black text-[10px] uppercase tracking-wider text-slate-500">
                        <th className="px-4 py-2.5">Alumno</th>
                        <th className="px-4 py-2.5">Curso</th>
                        <th className="px-4 py-2.5">Transportista Asignado</th>
                        <th className="px-4 py-2.5">Tipo / Ruta</th>
                        <th className="px-4 py-2.5">Horario Retiro</th>
                        <th className="px-4 py-2.5 text-right">Acción</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 font-semibold">
                      {enrollmentList
                        .filter(s => s.exitMethod === 'transportista')
                        .map(s => (
                          <tr key={s.id} className="hover:bg-slate-50/40">
                            <td className="px-4 py-3 font-extrabold text-slate-900">{s.studentName}</td>
                            <td className="px-4 py-3 text-slate-600 font-mono text-[11px]">{s.grade || 'N/A'}</td>
                            <td className="px-4 py-3 text-violet-700 font-extrabold">{s.transportistName || 'No especificado'}</td>
                            <td className="px-4 py-3">
                              {s.transportistType === 'colegio' ? (
                                <span className="text-indigo-600 font-bold font-mono text-2xs">
                                  🚌 Recorrido: {s.transportistRoute || 'S/N'}
                                </span>
                              ) : (
                                <span className="text-emerald-600 font-bold font-mono text-2xs">
                                  🚐 Particular
                                </span>
                              )}
                            </td>
                            <td className="px-4 py-3">
                              <span className="bg-slate-100 border border-slate-200 text-slate-700 font-mono text-[10px] px-2 py-0.5 rounded font-bold">
                                ⏰ {s.departureSchedule || 'General'}
                              </span>
                            </td>
                            <td className="px-4 py-3 text-right">
                              <button
                                type="button"
                                onClick={() => handleAssignStudentToTransportist(s.id, '')}
                                className="text-rose-600 hover:text-rose-800 text-[10px] uppercase font-black hover:underline cursor-pointer"
                              >
                                Quitar
                              </button>
                            </td>
                          </tr>
                        ))}

                      {enrollmentList.filter(s => s.exitMethod === 'transportista').length === 0 && (
                        <tr>
                          <td colSpan={6} className="text-center py-10 text-slate-400 font-semibold">
                            No hay alumnos asignados a transportes escolares en estos momentos.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

          </div>

        </div>
      )}

      {/* GIANT SUCCESS FEEDBACK MODAL OVERLAY */}
      {successOverlay && (
        <div className="fixed inset-0 bg-black/95 flex items-center justify-center p-4 z-[9999] animate-fade-in backdrop-blur-md overflow-y-auto">
          <div className="bg-slate-850 rounded-3xl border-4 border-indigo-500 max-w-lg w-full max-h-[92vh] overflow-y-auto p-4 md:p-6 text-center shadow-2xl relative animate-scale-up space-y-3 md:space-y-4">
            
            {/* Auto-Close indicator banner */}
            <div className="absolute top-4 right-4 bg-slate-900/60 text-slate-400 font-mono font-black text-[11px] px-3 py-1 rounded-full flex items-center gap-1.5 border border-slate-750">
              <span className="w-2 h-2 rounded-full bg-indigo-400 animate-ping"></span>
              Auto-cerrado en {overlayTimeLeft}s
            </div>

            {/* Icon and giant status check banner */}
            <div className="pt-4 flex flex-col items-center">
              <div className="w-16 h-16 rounded-full bg-emerald-500/10 text-emerald-400 flex items-center justify-center border-4 border-emerald-500 mb-3 animate-pulse">
                <CheckCircle className="w-10 h-10" />
              </div>
              
              <h2 className={`text-xl md:text-2xl font-black uppercase tracking-wider ${
                successOverlay.action === 'Entrada' 
                  ? 'text-emerald-400' 
                  : successOverlay.action === 'Salida' 
                  ? 'text-slate-200' 
                  : 'text-amber-400'
              }`}>
                ¡MARCAJE EXITOSO DE {successOverlay.action === 'Entrada' ? 'INGRESOS' : successOverlay.action === 'Salida' ? 'SALIDA' : 'SALIDA ESPECIAL'}!
              </h2>
              
              <p className="text-[11px] font-mono uppercase text-slate-450 tracking-widest mt-1">
                Trazabilidad oficial verificada por sistema
              </p>
            </div>

            {/* Student photo & description bundle */}
            <div className="bg-slate-900 rounded-2xl p-5 border border-slate-750 flex flex-col md:flex-row items-center gap-5 text-left shadow-inner">
              
              {/* Massive Student Photo with border */}
              <div className="w-32 h-32 rounded-xl border-2 border-indigo-500/40 overflow-hidden bg-slate-800 shrink-0 flex items-center justify-center">
                {successOverlay.student.photoUrl ? (
                  <img 
                    src={successOverlay.student.photoUrl} 
                    alt="FOTO" 
                    className="w-full h-full object-cover" 
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <span className="text-3xl font-black text-indigo-400 uppercase">
                    {successOverlay.student.studentName.charAt(0)}
                  </span>
                )}
              </div>

              {/* Student demographic information */}
              <div className="space-y-1.5 leading-snug w-full">
                <div>
                  <span className="text-[10px] uppercase font-black tracking-wider text-slate-400 font-mono block">Alumno Regular</span>
                  <span className="text-lg font-black text-white block">{successOverlay.student.studentName}</span>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs text-slate-300">
                  <div>
                    <span className="text-[9px] uppercase font-bold text-slate-500 block">RUT</span>
                    <strong className="text-slate-100 font-mono">{successOverlay.student.rut}</strong>
                  </div>
                  <div>
                    <span className="text-[9px] uppercase font-bold text-slate-500 block">Curso Oficial</span>
                    <strong className="text-indigo-350">{successOverlay.student.grade || 'Grado regular'}</strong>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-800 mt-1">
                  <span className="text-[9px] uppercase font-bold text-slate-500 block">Tipo & Justificación de tránsito</span>
                  <strong className="text-indigo-300 uppercase text-xs">{successOverlay.details || 'Regular'}</strong>
                </div>
              </div>

            </div>

            {/* Demographics / Family Details (Mayor Información) */}
            <div className="bg-slate-900/60 p-4 rounded-xl border border-slate-750/80 text-left space-y-2 text-xs">
              <span className="text-[10px] uppercase font-bold text-indigo-400 tracking-wider block border-b pb-1 font-mono">
                👤 Mayor Información de Contacto / Apoderados
              </span>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
                <div>
                  <span className="block text-[10px] text-slate-450 uppercase font-bold">Apoderado Titular:</span>
                  <span className="text-slate-202 text-2xs block font-bold">{successOverlay.student.tutorName || 'No registrado'}</span>
                  {successOverlay.student.tutorPhone && (
                    <span className="text-slate-400 text-[10px] block font-mono">Fono: {successOverlay.student.tutorPhone}</span>
                  )}
                </div>

                <div>
                  <span className="block text-[10px] text-slate-450 uppercase font-bold">Apoderado Suplente:</span>
                  <span className="text-slate-201 text-2xs block font-bold">{successOverlay.student.tutorSuplenteName || 'No registrado'}</span>
                  {successOverlay.student.tutorSuplentePhone && (
                    <span className="text-slate-400 text-[10px] block font-mono">Fono: {successOverlay.student.tutorSuplentePhone}</span>
                  )}
                </div>
              </div>

              {/* Security or Medical warnings if exists */}
              {successOverlay.student.unauthorizedWithdrawalAlert && (
                <div className="mt-2.5 p-2 bg-rose-500/10 border border-rose-500/20 text-rose-300 text-2xs rounded-lg">
                  🛑 <strong>Alerta Seguridad:</strong> "{successOverlay.student.unauthorizedWithdrawalAlert}"
                </div>
              )}
              {successOverlay.student.healthAlerts && (
                <div className="p-2 bg-yellow-400/10 border border-yellow-500/20 text-yellow-300 text-2xs rounded-lg">
                  💊 <strong>Alerta Médica:</strong> "{successOverlay.student.healthAlerts}"
                </div>
              )}
            </div>

            {/* Audit compliance footer indicators */}
            <div className="pt-2 grid grid-cols-2 gap-4 text-left text-2xs text-slate-400 font-mono">
              <div>
                <span className="block text-slate-500 font-bold uppercase text-[9px]">Ubicación Acceso</span>
                <span>🚪 {successOverlay.gate}</span>
              </div>
              <div>
                <span className="block text-slate-500 font-bold uppercase text-[9px]">Funcionario a cargo</span>
                <span>👮 {successOverlay.inspector}</span>
              </div>
            </div>

            {/* Manual confirm button */}
            <div className="pt-2">
              <button
                type="button"
                onClick={() => setSuccessOverlay(null)}
                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-black text-xs py-3 rounded-xl transition-colors cursor-pointer uppercase tracking-wider"
              >
                ✓ Continuar (Siguiente Alumno)
              </button>
            </div>

          </div>
        </div>
      )}

      {/* Credencial de Transportista QR Modal */}
      {selectedCredentialTransportist && (
        <div className="fixed inset-0 bg-slate-900/85 backdrop-blur-md flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full border border-slate-200 shadow-2xl overflow-hidden animate-fadeIn relative text-left">
            
            {/* Custom color header stripe */}
            <div className="h-3" style={{ backgroundColor: credentialConfig.badgeColor }}></div>

            {/* Modal Exit */}
            <button
              type="button"
              onClick={() => setSelectedCredentialTransportist(null)}
              className="absolute top-4 right-4 bg-white/85 hover:bg-slate-200 text-slate-700 w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm cursor-pointer border border-slate-200 transition-colors shadow-sm z-10"
              title="Cerrar Credencial"
            >
              ✕
            </button>

            {/* Official ID Badge container */}
            <div className="p-6 space-y-5 text-center">
              
              <div className="space-y-1">
                <span className="text-[9px] font-black uppercase text-slate-400 font-mono tracking-widest block">
                  {credentialConfig.badgeSubHeader}
                </span>
                <span 
                  className="font-black text-[9px] px-2.5 py-0.5 rounded uppercase tracking-wider inline-block text-white"
                  style={{ backgroundColor: credentialConfig.badgeColor }}
                >
                  {credentialConfig.badgeHeader}
                </span>
                <h3 className="text-sm font-black text-slate-800 tracking-tight mt-1">
                  {credentialConfig.schoolName}
                </h3>
              </div>

              {/* Photo placeholder or custom driver photo */}
              <div 
                className="w-24 h-24 mx-auto rounded-2xl bg-slate-50 border-2 flex items-center justify-center text-slate-400 relative overflow-hidden shadow-inner"
                style={{ borderColor: `${credentialConfig.badgeColor}30` }}
              >
                {selectedCredentialTransportist.photoUrl ? (
                  <img 
                    src={selectedCredentialTransportist.photoUrl} 
                    alt={selectedCredentialTransportist.name} 
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <span className="text-3xl font-black uppercase" style={{ color: credentialConfig.badgeColor }}>
                    {selectedCredentialTransportist.name.charAt(0)}
                  </span>
                )}
                <div 
                  className="absolute bottom-0 left-0 right-0 py-0.5 text-[8.5px] font-black text-white uppercase tracking-wider"
                  style={{ backgroundColor: credentialConfig.badgeColor }}
                >
                  CHOFER MTT
                </div>
              </div>

              {/* Personal details */}
              <div className="space-y-1 text-center font-semibold">
                <h4 className="font-extrabold text-base text-slate-900">{selectedCredentialTransportist.name}</h4>
                <p className="text-xs font-mono font-bold text-slate-500">RUT: {selectedCredentialTransportist.rut || 'N/A'}</p>
                
                {credentialConfig.showPhone && selectedCredentialTransportist.phone && (
                  <p className="text-2xs font-mono text-slate-500">📞 Fono: {selectedCredentialTransportist.phone}</p>
                )}
                
                <p className="text-xs font-extrabold text-indigo-700 font-mono">
                  {selectedCredentialTransportist.type === 'colegio' 
                    ? `🚌 Recorrido Oficial: ${selectedCredentialTransportist.routeNumber || 'N/A'}` 
                    : `🚐 Particular (Patente: ${selectedCredentialTransportist.plateNumber || 'S/P'})`
                  }
                </p>

                {credentialConfig.showVehicle && (selectedCredentialTransportist.vehicleBrand || selectedCredentialTransportist.vehicleModel) && (
                  <p className="text-[10px] text-slate-500 leading-tight">
                    🚙 {selectedCredentialTransportist.vehicleBrand || ''} {selectedCredentialTransportist.vehicleModel || ''} 
                    {selectedCredentialTransportist.vehicleYear ? ` (${selectedCredentialTransportist.vehicleYear})` : ''}
                    {selectedCredentialTransportist.revisionTecnicaExpiry ? ` | Rev. Vence: ${selectedCredentialTransportist.revisionTecnicaExpiry}` : ''}
                  </p>
                )}
              </div>

              {/* High fidelity interactive QR Code visual */}
              <div 
                className="bg-slate-50 p-4 rounded-2xl border-2 border-dashed inline-block"
                style={{ borderColor: `${credentialConfig.badgeColor}30` }}
              >
                <svg className="w-32 h-32 mx-auto text-slate-900" viewBox="0 0 100 100" fill="currentColor">
                  {/* Outer Frame with theme color */}
                  <path d="M5 5h30v10H15v20H5V5zm60 0h30v30H85V15H65V5zM5 65h10v20h20v10H5V65zm80 0h10v30H65V85h20V65z" fill={credentialConfig.badgeColor} />
                  {/* Top-Left Finder Pattern */}
                  <path d="M15 15h20v20H15zm5 5v10h10V20z" />
                  <rect x="22" y="22" width="6" height="6" />
                  {/* Top-Right Finder Pattern */}
                  <path d="M65 15h20v20H65zm5 5v10h10V20z" />
                  <rect x="72" y="22" width="6" height="6" />
                  {/* Bottom-Left Finder Pattern */}
                  <path d="M15 65h20v20H15zm5 5v10h10V70z" />
                  <rect x="22" y="72" width="6" height="6" />
                  {/* Dynamic Noise / QR simulation blocks */}
                  <rect x="42" y="15" width="5" height="5" />
                  <rect x="52" y="18" width="5" height="5" />
                  <rect x="47" y="25" width="5" height="5" />
                  <rect x="42" y="35" width="10" height="5" />
                  <rect x="15" y="45" width="5" height="10" />
                  <rect x="25" y="42" width="5" height="5" />
                  <rect x="35" y="47" width="10" height="5" />
                  <rect x="55" y="42" width="5" height="5" />
                  <rect x="65" y="45" width="15" height="5" />
                  <rect x="80" y="42" width="5" height="10" />
                  <rect x="42" y="55" width="5" height="15" />
                  <rect x="52" y="62" width="8" height="5" />
                  <rect x="65" y="58" width="5" height="5" />
                  <rect x="75" y="65" width="10" height="5" />
                  <rect x="85" y="55" width="5" height="5" />
                  <rect x="47" y="75" width="5" height="5" />
                  <rect x="57" y="72" width="5" height="10" />
                  <rect x="65" y="78" width="10" height="5" />
                  <rect x="72" y="85" width="15" height="5" />
                </svg>
                <span className="text-[9.5px] font-mono text-slate-400 font-bold tracking-wider mt-2 block uppercase">
                  Código de Identificación: {selectedCredentialTransportist.rut || 'MTT'}
                </span>
              </div>

              {/* Status footer with official security seal */}
              <div 
                className="p-3 rounded-xl border flex items-center justify-between gap-3 text-left"
                style={{ backgroundColor: `${credentialConfig.badgeColor}08`, borderColor: `${credentialConfig.badgeColor}15` }}
              >
                <span className="text-[17px]">🛡️</span>
                <div className="grow">
                  <span className="text-[8.5px] font-black uppercase tracking-wider block" style={{ color: credentialConfig.badgeColor }}>
                    Sello de Cumplimiento Legal
                  </span>
                  <span className="text-[10.5px] font-semibold text-slate-600 block leading-tight">
                    {credentialConfig.securitySealText}
                  </span>
                </div>
              </div>

              {/* Download, Print and simulated porter scans */}
              <div className="space-y-2 pt-2">
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      window.print();
                    }}
                    className="bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 font-bold text-xs py-2 rounded-xl cursor-pointer transition-all"
                  >
                    🖨️ Imprimir
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      alert(`Descargando credencial de ${selectedCredentialTransportist.name} en formato PDF...`);
                    }}
                    className="bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 font-bold text-xs py-2 rounded-xl cursor-pointer transition-all"
                  >
                    💾 Descargar PDF
                  </button>
                </div>
              </div>

            </div>
          </div>
        </div>
      )}

      {/* TV FULLSCREEN OVERLAY MODAL */}
      {isTvFullscreen && (
        <div className="fixed inset-0 bg-slate-50 z-[99999] flex flex-col justify-between p-8 md:p-12 overflow-y-auto animate-fadeIn select-none text-slate-800">
          
          {/* Header */}
          <div className="flex flex-col md:flex-row justify-between items-center gap-6 border-b-4 border-slate-200 pb-6 relative">
            <div className="space-y-1 text-center md:text-left">
              <div className="flex items-center justify-center md:justify-start gap-3">
                <span className="w-3.5 h-3.5 rounded-full bg-rose-500 animate-ping"></span>
                <span className="text-xs font-black uppercase tracking-widest text-rose-500 font-mono">RED DE TRANSMISIÓN DE EMBARQUE EN VIVO (TV PATIO)</span>
              </div>
              <h1 className="text-3xl md:text-4xl font-black text-slate-950 uppercase tracking-tight">{schoolName || 'Liceo Bicentenario "San Carlos"'}</h1>
              <p className="text-sm font-extrabold text-slate-500 flex items-center justify-center md:justify-start gap-2">
                <span>🚪 Bahía de Carga Activa:</span> 
                <span className="text-indigo-700 bg-indigo-50 border border-indigo-100 px-3 py-0.5 rounded-xl text-xs font-black font-mono">{activeGate}</span>
              </p>
            </div>

            {/* Huge, beautiful Clock for high legibility - Fully light-themed */}
            <div className="text-center bg-white text-slate-900 px-8 py-4 rounded-3xl border-4 border-slate-200 shadow-lg min-w-[260px]">
              <span className="font-mono text-4xl md:text-5xl font-black tracking-widest block text-slate-950">
                {currentTime.toLocaleTimeString('es-CL')}
              </span>
              <span className="text-xs uppercase font-black tracking-widest text-slate-500 block mt-1">
                {currentTime.toLocaleDateString('es-CL', { weekday: 'long', day: 'numeric', month: 'long' })}
              </span>
            </div>

            {/* Exit Fullscreen Control */}
            <button
              type="button"
              onClick={() => setIsTvFullscreen(false)}
              className="absolute top-0 right-0 bg-slate-200/80 hover:bg-slate-300 text-slate-800 w-12 h-12 rounded-full flex items-center justify-center font-bold text-lg cursor-pointer border border-slate-300 transition-colors shadow shadow-indigo-100/50"
              title="Salir de Pantalla Completa"
            >
              ✕
            </button>
          </div>

          {/* Core active list */}
          <div className="my-10 grow flex flex-col justify-center">
            {arrivedTransporters.filter(x => x.status !== 'Salido').length === 0 ? (
              <div className="bg-white rounded-3xl border border-slate-200 p-16 text-center max-w-2xl mx-auto space-y-6 shadow-md">
                <div className="w-24 h-24 rounded-full bg-emerald-50 text-emerald-500 flex items-center justify-center mx-auto text-5xl shadow-inner border border-emerald-100 animate-pulse">
                  🚌
                </div>
                <div className="space-y-2">
                  <h2 className="text-2xl font-black text-slate-900">Bahía de Estacionamiento Despejada</h2>
                  <p className="text-sm text-slate-500 max-w-md mx-auto leading-relaxed font-semibold">
                    No se registran furgones ni transportes activos en la zona de salida en este instante. Los alumnos deben esperar las instrucciones de Inspectoría en el patio.
                  </p>
                </div>
                <div className="bg-slate-100 text-xs font-mono text-slate-400 px-4 py-2 rounded-xl inline-block border border-slate-200">
                  🔴 Sistema en línea • Esperando actualizaciones de portería...
                </div>
              </div>
            ) : (
              <div className={`grid grid-cols-1 ${
                arrivedTransporters.filter(x => x.status !== 'Salido').length === 1 
                  ? 'md:grid-cols-1 max-w-3xl mx-auto w-full' 
                  : arrivedTransporters.filter(x => x.status !== 'Salido').length === 2
                  ? 'md:grid-cols-2' 
                  : 'lg:grid-cols-3'
              } gap-8`}>
                {arrivedTransporters
                  .filter(x => x.status !== 'Salido')
                  .map(arrival => {
                    const t = transportists.find(trans => trans.id === arrival.id);
                    if (!t) return null;

                    return (
                      <div 
                        key={arrival.id} 
                        className={`bg-white rounded-[2rem] border-4 shadow-xl overflow-hidden flex flex-col justify-between transition-all ${
                          arrival.status === 'Cargando' 
                            ? 'border-amber-500 ring-8 ring-amber-500/10 scale-[1.02]' 
                            : arrival.status === 'Listo' 
                            ? 'border-emerald-500' 
                            : 'border-slate-300'
                        }`}
                      >
                        {/* Huge Status Bar */}
                        <div className={`px-6 py-5 text-center ${
                          arrival.status === 'Cargando' 
                            ? 'bg-amber-500 text-white font-black animate-pulse' 
                            : arrival.status === 'Listo' 
                            ? 'bg-emerald-500 text-white font-black' 
                            : 'bg-slate-200 text-slate-800 font-extrabold'
                        }`}>
                          <span className="text-base md:text-lg uppercase tracking-widest font-black block">
                            {arrival.status === 'Cargando' 
                              ? '⚡ EMBARCANDO / SUBIR AHORA' 
                              : arrival.status === 'Listo' 
                              ? '✅ FURGÓN LISTO / PARTIENDO' 
                              : '⏳ EN ESPERA EN EL PATIO'
                            }
                          </span>
                        </div>

                        {/* Details */}
                        <div className="p-8 space-y-6 grow">
                          <div className="space-y-3 text-center md:text-left">
                            <div className="flex items-center justify-center md:justify-start gap-2 flex-wrap">
                              {t.type === 'colegio' ? (
                                <span className="bg-indigo-50 border border-indigo-200 text-indigo-700 font-extrabold text-xs uppercase tracking-wider px-3 py-1 rounded-lg">
                                  🚌 RECORRIDO OFICIAL
                                </span>
                              ) : (
                                <span className="bg-emerald-50 border border-emerald-200 text-emerald-700 font-extrabold text-xs uppercase tracking-wider px-3 py-1 rounded-lg">
                                  🚐 PARTICULAR
                                </span>
                              )}
                              <span className="bg-slate-100 border border-slate-200 text-slate-600 font-mono text-xs font-bold px-2.5 py-1 rounded-lg">
                                {t.plateNumber || 'S/P'}
                              </span>
                              
                              {/* Display active schedule on the TV card */}
                              <span className="bg-rose-50 border border-rose-200 text-rose-700 font-mono text-xs font-black px-2.5 py-1 rounded-lg">
                                ⏰ {arrival.activeSchedule === 'Todos' || !arrival.activeSchedule ? 'TODOS LOS HORARIOS' : `HORARIO RETIRO: ${arrival.activeSchedule}`}
                              </span>
                            </div>

                            <h2 className="text-4xl font-black text-slate-900 leading-none">
                              {t.type === 'colegio' && t.routeNumber ? `Ruta N° ${t.routeNumber}` : t.name}
                            </h2>
                            <p className="text-base text-slate-500 font-bold">
                              Conductor: <strong className="text-slate-800 font-extrabold">{t.name}</strong>
                            </p>
                          </div>

                          {/* Vehicle descriptor info */}
                          {(t.vehicleBrand || t.vehicleModel) && (
                            <div className="text-sm text-slate-600 bg-slate-100 border border-slate-200 px-4 py-2.5 rounded-2xl flex items-center justify-center md:justify-start gap-2 font-bold">
                              <span>🚌</span>
                              <span>
                                {t.vehicleBrand || ''} {t.vehicleModel || ''}
                                {t.vehicleColor ? ` • Color ${t.vehicleColor}` : ''}
                              </span>
                            </div>
                          )}

                          {/* Active student names called for this schedule on the TV card */}
                          <div className="border-t border-slate-150 pt-5 space-y-3 text-left">
                            {(() => {
                              const assignedStudentsAll = enrollmentList.filter(s => s.transportistId === t.id);
                              const activeSchedule = arrival.activeSchedule || 'Todos';
                              const assignedStudents = activeSchedule === 'Todos' || activeSchedule.toLowerCase() === 'retirar a todos'
                                ? assignedStudentsAll
                                : assignedStudentsAll.filter(s => s.departureSchedule === activeSchedule);

                              const pendingStudents = assignedStudents.filter(s => hasStudentEnteredToday(s.id) && !hasStudentExitedToday(s.id));

                              return (
                                <>
                                  <span className="text-xs font-black uppercase tracking-widest text-slate-400 font-mono block">
                                    📢 ALUMNOS LLAMADOS ({pendingStudents.length})
                                  </span>

                                  {pendingStudents.length > 0 ? (
                                    <div className="flex flex-wrap gap-2">
                                      {pendingStudents.map(student => (
                                        <span 
                                          key={student.id} 
                                          className="bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-900 px-3.5 py-2 rounded-2xl font-black text-sm md:text-base flex items-center gap-2 transition-colors shadow-sm"
                                        >
                                          <span className="w-2.5 h-2.5 rounded-full bg-amber-500 animate-pulse"></span>
                                          {student.studentName} <span className="text-xs text-slate-500 font-mono">[{student.grade}]</span>
                                        </span>
                                      ))}
                                    </div>
                                  ) : (
                                    <div className="bg-emerald-50 border border-emerald-200 p-4 rounded-2xl text-center">
                                      <p className="text-sm font-black text-emerald-800 uppercase tracking-wider">
                                        ✨ COMPLETO / EMBARCADO
                                      </p>
                                      <p className="text-xs font-bold text-emerald-600 mt-1">
                                        Todos los alumnos asignados a este horario ya abordaron el furgón.
                                      </p>
                                    </div>
                                  )}
                                </>
                              );
                            })()}
                          </div>

                          {/* Status Descriptor Message */}
                          <div className="border-t border-slate-150 pt-5 text-center">
                            {arrival.status === 'Cargando' ? (
                              <div className="space-y-2">
                                <p className="text-lg font-black text-amber-600 animate-pulse">
                                  ⚠️ ¡ATENCIÓN ALUMNOS!
                                </p>
                                <p className="text-sm font-bold text-slate-600 max-w-sm mx-auto leading-normal">
                                  Favor de acercarse a la puerta de embarque y subir al furgón escolar ordenadamente.
                                </p>
                              </div>
                            ) : arrival.status === 'Listo' ? (
                              <div className="bg-emerald-50 border border-emerald-100 p-4 rounded-2xl">
                                <p className="text-sm font-black text-emerald-800 uppercase tracking-wider">
                                  👍 EMBARQUE FINALIZADO
                                </p>
                                <p className="text-xs font-bold text-emerald-600 mt-1">
                                  El vehículo ha completado el abordaje de alumnos y procederá a retirarse.
                                </p>
                              </div>
                            ) : (
                              <p className="text-sm font-bold text-slate-500 italic">
                                Vehículo estacionado. Por favor, espere el llamado del inspector para iniciar el abordaje.
                              </p>
                            )}
                          </div>
                        </div>

                        {/* Card footer details */}
                        <div className="bg-slate-100 px-6 py-4 border-t border-slate-200 text-center text-sm text-slate-500 font-black flex items-center justify-center gap-2">
                          <span>🚪 Sector de Embarque:</span>
                          <span className="text-slate-900 font-mono font-black bg-white border border-slate-200 px-3 py-1 rounded-xl shadow-xs">{activeGate}</span>
                        </div>
                      </div>
                    );
                  })}
              </div>
            )}
          </div>

          {/* Footer warning message for security */}
          <div className="border-t-4 border-slate-200 pt-6 flex flex-col md:flex-row justify-between items-center text-slate-500 text-xs md:text-sm font-bold gap-4">
            <p className="flex items-center gap-1.5 font-semibold">
              <span>🛡️</span> 
              <span>Trazabilidad y Control de Seguridad mediante credenciales oficiales vinculadas a Inspectoría.</span>
            </p>
            <p className="font-mono text-slate-400">
              Puerto de Embarque: {activeGate} • Inspector General: {activeInspector}
            </p>
          </div>
        </div>
      )}

    </div>
  );
}
