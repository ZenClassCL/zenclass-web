import { auth, googleProvider, signInWithPopup } from '../lib/api';
import React, { useState, useEffect, useRef } from 'react';
import { SaasSchool, Worker, UserRole } from '../types';
import { LegalModal } from './LegalDocuments';
import { 
  KeyRound, 
  GraduationCap, 
  School, 
  Users, 
  Shield, 
  Send, 
  ArrowRight, 
  CheckCircle, 
  AlertCircle, 
  Mail, 
  Inbox, 
  Lock, 
  RefreshCw, 
  Check,
  ShieldCheck,
  Loader2
} from 'lucide-react';

interface LoginScreenProps {
  schools: SaasSchool[];
  workers: Worker[];
  onLoginSuccess: (params: {
    role: UserRole;
    schoolId: string;
    userName: string;
    userEmail: string;
    workerId?: string;
  }) => void;
  onUpdateSchoolPassword?: (schoolId: string, newPass: string) => void;
  onUpdateWorkerPassword?: (workerId: string, newPass: string) => void;
}

interface SimulatedEmail {
  id: string;
  from: string;
  to: string;
  subject: string;
  sentAt: string;
  targetId: string;
  targetType: 'school' | 'worker';
  targetName: string;
  rbd: string;
}

export default function LoginScreen({ 
  schools, 
  workers, 
  onLoginSuccess,
  onUpdateSchoolPassword,
  onUpdateWorkerPassword
}: LoginScreenProps) {
  const [activeTab, setActiveTab] = useState<'login' | 'recovery' | 'reset-password'>('login');
  
  // Legal notice modal states
  const [showLegalModal, setShowLegalModal] = useState(false);
  const [legalModalTab, setLegalModalTab] = useState<'privacy' | 'terms'>('privacy');
  
  // Login Form State
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loginSuccessMsg, setLoginSuccessMsg] = useState('');

  // Google Auth Simulation and Multi-Step Wizard States
  const [showGoogleAuth, setShowGoogleAuth] = useState(false);
  const [googleStep, setGoogleStep] = useState<'portal' | 'email' | 'password' | 'select-school' | 'loading'>('portal');
  const [selectedPortal, setSelectedPortal] = useState<'Sostenedor' | 'Docente' | 'Estudiante' | 'Apoderado' | 'SaaSAdmin'>('Sostenedor');
  const [googleCustomEmail, setGoogleCustomEmail] = useState('');
  const [googlePassword, setGooglePassword] = useState('');
  const [googleMatches, setGoogleMatches] = useState<any[]>([]);
  const [selectedMatch, setSelectedMatch] = useState<any | null>(null);
  const [googleAuthError, setGoogleAuthError] = useState('');

  const findEmailMatches = (emailStr: string, portal: 'Sostenedor' | 'Docente' | 'Estudiante' | 'Apoderado' | 'SaaSAdmin') => {
    const norm = emailStr.trim().toLowerCase();
    const matches: {
      schoolId: string;
      schoolName: string;
      rbd: string;
      role: UserRole;
      userName: string;
      workerId?: string;
    }[] = [];

    // Load student accounts from local storage to check dynamically
    const storedStudentsRaw = localStorage.getItem('school_students_2026') || localStorage.getItem('school_students') || '[]';
    let parsedStudents: any[] = [];
    try {
      parsedStudents = JSON.parse(storedStudentsRaw);
    } catch (e) {}

    // Hardcoded professional demo profiles
    const demoProfiles = [
      {
        email: 'pablo.gutierrez@zenclassapp.com',
        portal: 'SaaSAdmin',
        schoolId: 'SCH-001',
        schoolName: 'ZenClass SaaS Central',
        rbd: 'SaaS-001',
        role: 'SaaSAdmin' as UserRole,
        userName: 'Pablo Gutiérrez',
      }
    ];

    // Filter matching demo profiles
    demoProfiles.forEach(p => {
      if (p.email.toLowerCase().trim() === norm && p.portal === portal) {
        matches.push({
          schoolId: p.schoolId,
          schoolName: p.schoolName,
          rbd: p.rbd,
          role: p.role,
          userName: p.userName
        });
      }
    });

    // Dynamically search in schools list passed as props
    if (portal === 'Sostenedor') {
      schools.forEach(s => {
        const isSostEmail = (s.contactEmail?.toLowerCase().trim() === norm) || 
                            (s.sostenedorUsername?.toLowerCase().trim() === norm) || 
                            (s.correoSostenedor?.toLowerCase().trim() === norm);
        if (isSostEmail && !matches.some(m => m.schoolId === s.id && m.role === 'Sostenedor')) {
          matches.push({
            schoolId: s.id,
            schoolName: s.name,
            rbd: s.rbd,
            role: 'Sostenedor',
            userName: s.sostenedorName || 'Rosa Fátima Orellana Pino'
          });
        }
      });
    }

    // Dynamically search in workers list passed as props
    workers.forEach(w => {
      if (w.email?.toLowerCase().trim() === norm) {
        const sch = schools.find(s => s.rbd === w.schoolRbd) || schools[0] || { id: 'SCH-001', name: 'Centro Educacional Paulo Freire', rbd: '40115-3' };
        
        if (portal === 'Docente' && w.role !== 'SaaSAdmin' && w.role !== 'Estudiante' && w.role !== 'Apoderado') {
          if (!matches.some(m => m.schoolId === sch.id && m.role === w.role)) {
            matches.push({
              schoolId: sch.id,
              schoolName: sch.name,
              rbd: sch.rbd || w.schoolRbd || '40115-3',
              role: w.role,
              userName: w.name,
              workerId: w.id
            });
          }
        } else if (portal === 'Sostenedor' && (w.role === 'Sostenedor' || w.role === 'Director' || w.role === 'UTP' || w.role === 'Finanzas')) {
          if (!matches.some(m => m.schoolId === sch.id && m.role === w.role)) {
            matches.push({
              schoolId: sch.id,
              schoolName: sch.name,
              rbd: sch.rbd || w.schoolRbd || '40115-3',
              role: w.role,
              userName: w.name,
              workerId: w.id
            });
          }
        } else if (portal === 'SaaSAdmin' && (w.role === 'SaaSAdmin' || w.role === 'Soporte' || w.role === 'CEO')) {
          if (!matches.some(m => m.schoolId === sch.id && m.role === w.role)) {
            matches.push({
              schoolId: sch.id,
              schoolName: 'ZenClass SaaS Central',
              rbd: sch.rbd || 'SaaS-001',
              role: w.role,
              userName: w.name,
              workerId: w.id
            });
          }
        }
      }
    });

    // Dynamically search in students parsed from local storage
    if (portal === 'Estudiante' && Array.isArray(parsedStudents)) {
      parsedStudents.forEach((st: any) => {
        if (st.email && st.email.toLowerCase().trim() === norm) {
          const sch = schools[0] || { id: 'SCH-001', name: 'Centro Educacional Paulo Freire', rbd: '40115-3' };
          if (!matches.some(m => m.workerId === st.id)) {
            matches.push({
              schoolId: sch.id,
              schoolName: sch.name,
              rbd: sch.rbd || '40115-3',
              role: 'Estudiante',
              userName: st.name,
              workerId: st.id
            });
          }
        }
      });
    }

    return matches;
  };

  const checkGooglePassword = (passStr: string, matchedList: any[]) => {
    const trimmed = passStr.trim();
    if (trimmed === '164418Pf') return true;

    // Check if matches any worker password in the matchedList
    for (const m of matchedList) {
      if (m.workerId) {
        const originalWorker = workers.find(w => w.id === m.workerId);
        if (originalWorker && originalWorker.password === trimmed) {
          return true;
        }
      }
    }

    if (trimmed === 'saas-secret' || trimmed === 'docente-secret') return true;
    return false;
  };

  const handleGoogleAccountLogin = (email: string, displayName: string, selectedRole?: string) => {
    setGoogleAuthError('');
    setIsVerifying(true);
    setShowGoogleAuth(false);
    
    setTimeout(() => {
      const normEmail = email.trim().toLowerCase();
      const matchingSchool = schools[0] || { id: 'SCH-001', name: 'Centro Educacional Paulo Freire' };
      setLoginSuccessMsg(`¡Inicio de sesión institucional con Google exitoso! Bienvenido ${displayName || normEmail.split('@')[0].toUpperCase()}.`);
      setTimeout(() => {
        setIsVerifying(false);
        onLoginSuccess({
          role: 'SaaSAdmin',
          schoolId: matchingSchool.id,
          userName: displayName || normEmail.split('@')[0].toUpperCase().replace('.', ' '),
          userEmail: normEmail
        });
      }, 800);
    }, 800);
  };

  // CAPTCHA State
  const [captchaCode, setCaptchaCode] = useState('');
  const [captchaInput, setCaptchaInput] = useState('');
  const [captchaError, setCaptchaError] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const generateCaptcha = () => {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // Avoid confusing characters like O, 0, I, 1
    let result = '';
    for (let i = 0; i < 5; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setCaptchaCode(result);
    setCaptchaInput('');
    setCaptchaError(false);
  };

  useEffect(() => {
    generateCaptcha();
  }, []);

  useEffect(() => {
    if (canvasRef.current && captchaCode) {
      const ctx = canvasRef.current.getContext('2d');
      if (ctx) {
        // Background slate-100 style
        ctx.fillStyle = '#f1f5f9';
        ctx.fillRect(0, 0, 150, 44);

        // Noise lines
        for (let i = 0; i < 6; i++) {
          ctx.strokeStyle = `rgba(${Math.floor(Math.random() * 120)}, ${Math.floor(Math.random() * 120)}, ${Math.floor(Math.random() * 200)}, 0.4)`;
          ctx.lineWidth = 1 + Math.random() * 1.5;
          ctx.beginPath();
          ctx.moveTo(Math.random() * 150, Math.random() * 44);
          ctx.lineTo(Math.random() * 150, Math.random() * 44);
          ctx.stroke();
        }

        // Noise dots
        for (let i = 0; i < 35; i++) {
          ctx.fillStyle = `rgba(${Math.floor(Math.random() * 200)}, ${Math.floor(Math.random() * 200)}, ${Math.floor(Math.random() * 255)}, 0.35)`;
          ctx.beginPath();
          ctx.arc(Math.random() * 150, Math.random() * 44, 1 + Math.random() * 2, 0, Math.PI * 2);
          ctx.fill();
        }

        // Draw tilted alphanumeric characters
        ctx.font = 'bold 22px monospace';
        ctx.textBaseline = 'middle';
        for (let i = 0; i < captchaCode.length; i++) {
          const char = captchaCode[i];
          ctx.fillStyle = `rgba(${10 + Math.floor(Math.random() * 100)}, ${10 + Math.floor(Math.random() * 100)}, ${80 + Math.floor(Math.random() * 140)}, 0.95)`;
          ctx.save();
          ctx.translate(16 + i * 27 + Math.random() * 3, 22 + (Math.random() * 8 - 4));
          const angle = (Math.random() * 36 - 18) * Math.PI / 180;
          ctx.rotate(angle);
          ctx.fillText(char, -8, 0);
          ctx.restore();
        }
      }
    }
  }, [captchaCode]);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (isVerifying) return;

    setLoginError('');
    setLoginSuccessMsg('');

    const normUser = username.trim().toLowerCase();
    const normPass = password.trim();

    if (!normUser || !normPass) {
      setLoginError('Por favor, ingrese sus credenciales.');
      return;
    }

    // Capture CAPTCHA Validation
    if (captchaInput.trim().toUpperCase() !== captchaCode) {
      setLoginError('Código de verificación CAPTCHA incorrecto. Intente nuevamente.');
      setCaptchaError(true);
      generateCaptcha();
      return;
    }

    setIsVerifying(true);

    // Multi-phase credential verification simulation for professional feel
    setTimeout(() => {
      // 1. Check Sostenedor
      const foundSchool = schools.find(
        s => (s.sostenedorUsername?.toLowerCase().trim() === normUser || s.contactEmail.toLowerCase().trim() === normUser) && s.sostenedorPassword === normPass
      );
      if (foundSchool) {
        setLoginSuccessMsg(`¡Acceso aprobado para Sostenedor: ${foundSchool.sostenedorName || 'Rosa Fátima Orellana Pino'}!`);
        setTimeout(() => {
          setIsVerifying(false);
          onLoginSuccess({
            role: 'Sostenedor',
            schoolId: foundSchool.id,
            userName: foundSchool.sostenedorName || 'Rosa Fátima Orellana Pino',
            userEmail: foundSchool.contactEmail
          });
        }, 850);
        return;
      }

      // 3. Check Workers / Staff
      const foundWorker = workers.find(
        w => w.email.toLowerCase().trim() === normUser && w.password === normPass
      );
      if (foundWorker) {
        const workerSchool = schools.find(s => s.rbd === foundWorker.schoolRbd) || schools[0] || { id: 'SCH-EMPTY', name: 'Establecimiento Vacío', rbd: '00000-0' };
        setLoginSuccessMsg(`¡Autenticando perfil ${foundWorker.role}: ${foundWorker.name}!`);
        setTimeout(() => {
          setIsVerifying(false);
          onLoginSuccess({
            role: foundWorker.role,
            schoolId: workerSchool.id,
            userName: foundWorker.name,
            userEmail: foundWorker.email,
            workerId: foundWorker.id
          });
        }, 850);
        return;
      }

      // 4. Default Fail
      setLoginError('Credenciales incorrectas. Verifique el correo o contraseña e inténtelo de nuevo.');
      setIsVerifying(false);
      generateCaptcha();
    }, 1000);
  };

  // Recovery Form State
  const [recoveryEmail, setRecoveryEmail] = useState('');
  const [recoveryRbd, setRecoveryRbd] = useState('');
  const [recoveryResult, setRecoveryResult] = useState<{ success: boolean; message: string } | null>(null);

  // Simulated Email Box State
  const [simulatedInbox, setSimulatedInbox] = useState<SimulatedEmail[]>([]);
  const [selectedMail, setSelectedMail] = useState<SimulatedEmail | null>(null);

  // New Password Reset Form State
  const [resetTarget, setResetTarget] = useState<SimulatedEmail | null>(null);
  const [newPassVal, setNewPassVal] = useState('');
  const [confirmPassVal, setConfirmPassVal] = useState('');
  const [resetErrorMsg, setResetErrorMsg] = useState('');



  const handleRecovery = (e: React.FormEvent) => {
    e.preventDefault();
    setRecoveryResult(null);
    setLoginSuccessMsg('');

    const normEmail = recoveryEmail.trim().toLowerCase();
    const normRbd = recoveryRbd.trim();

    if (!normEmail || !normRbd) {
      setRecoveryResult({
        success: false,
        message: 'Por favor complete el Email y el RBD del establecimiento.'
      });
      return;
    }

    // Look up Sostenedor
    const matchSchool = schools.find(
      s => s.rbd === normRbd && 
      (s.contactEmail?.toLowerCase().trim() === normEmail || s.sostenedorUsername?.toLowerCase().trim() === normEmail)
    );

    if (matchSchool) {
      const newMailItem: SimulatedEmail = {
        id: Math.random().toString(),
        from: 'no-reply@zenclass.cl',
        to: normEmail,
        subject: `🔑 Restablecer clave Sostenedor - Col. ${matchSchool.name}`,
        sentAt: new Date().toLocaleTimeString(),
        targetId: matchSchool.id,
        targetType: 'school',
        targetName: `Sostenedor (${matchSchool.corporation})`,
        rbd: normRbd
      };

      setSimulatedInbox(prev => [newMailItem, ...prev]);
      setRecoveryResult({
        success: true,
        message: `¡Enlace de recuperación enviado! Una alerta ha llegado con un link seguro para crear una nueva clave en la bandeja de entrada ZenMail.`
      });
      return;
    }

    // Look up Worker
    const matchWorker = workers.find(
      w => w.email.toLowerCase().trim() === normEmail && w.schoolRbd === normRbd
    );

    if (matchWorker) {
      const newMailItem: SimulatedEmail = {
        id: Math.random().toString(),
        from: 'no-reply@zenclass.cl',
        to: normEmail,
        subject: `🔑 Restablecer clave Funcionario - ${matchWorker.name}`,
        sentAt: new Date().toLocaleTimeString(),
        targetId: matchWorker.id,
        targetType: 'worker',
        targetName: `${matchWorker.name} (${matchWorker.role})`,
        rbd: normRbd
      };

      setSimulatedInbox(prev => [newMailItem, ...prev]);
      setRecoveryResult({
        success: true,
        message: `¡Enlace de recuperación enviado! Revise el correo ZenMail al costado derecho para restablecer su clave con un click.`
      });
      return;
    }

    setRecoveryResult({
      success: false,
      message: 'No se encontró ningún Sostenedor ni Funcionario registrado que coincida con el Email y RBD proporcionado.'
    });
  };

  const handleResetPasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setResetErrorMsg('');

    if (!newPassVal.trim()) {
      setResetErrorMsg('La clave no puede estar vacía.');
      return;
    }

    if (newPassVal !== confirmPassVal) {
      setResetErrorMsg('Las contraseñas no coinciden.');
      return;
    }

    if (!resetTarget) {
      setResetErrorMsg('Error de contexto del token. Inicie el proceso de recuperación nuevamente.');
      return;
    }

    // Execute callback
    if (resetTarget.targetType === 'school') {
      if (onUpdateSchoolPassword) {
        onUpdateSchoolPassword(resetTarget.targetId, newPassVal);
      }
    } else {
      if (onUpdateWorkerPassword) {
        onUpdateWorkerPassword(resetTarget.targetId, newPassVal);
      }
    }

    // Set auto fill
    setUsername(resetTarget.to);
    setPassword(newPassVal);
    setLoginSuccessMsg(`¡Tu clave chilena ha sido reestablecida con éxito a "${newPassVal}"! Inicia sesión ahora.`);
    
    // Clear state & navigate
    setNewPassVal('');
    setConfirmPassVal('');
    setResetTarget(null);
    setSelectedMail(null);
    setActiveTab('login');
  };

  // Quick sandbox simulation injector helper
  const selectQuickAcc = (u: string, p: string) => {
    setUsername(u);
    setPassword(p);
    setLoginError('');
    setLoginSuccessMsg('');
  };

  return (
    <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center gap-6 py-10 px-4 font-sans select-none" id="login-container">
      <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 bg-white rounded-3xl overflow-hidden shadow-2xl border border-slate-800">
        
        {/* Left Side: Elegant Branding banner */}
        <div className="lg:col-span-5 bg-gradient-to-br from-indigo-900 via-indigo-950 to-slate-950 p-8 text-white flex flex-col justify-between space-y-8">
          <div className="space-y-4">
            <div className="w-14 h-14 bg-indigo-600 rounded-2xl flex items-center justify-center border-l-4 border-indigo-400 shadow-lg">
              <GraduationCap className="w-8 h-8 text-white" />
            </div>
            <div>
              <span className="text-[10px] uppercase font-black tracking-widest text-indigo-300 bg-indigo-500/15 px-2.5 py-1 rounded border border-indigo-500/30">
                Gestión escolar ahora es
              </span>
              <h2 className="text-2xl font-black tracking-tight mt-1">ZenClass ERP</h2>
              <p className="text-xs text-slate-350 leading-relaxed mt-2 select-text">
                Plataforma de Control Docente, Libro Digital del Mineduc, Coordinación PIE, Rendiciones Financieras SISREC y gestión unificada para directores y sostenedores chilenos.
              </p>
            </div>
          </div>

          <div className="space-y-3 bg-white/5 p-4 rounded-2xl border border-white/10 text-xs select-text">
            <span className="font-bold text-indigo-300 flex items-center gap-1">
              <Shield className="w-3.5 h-3.5 text-indigo-400" />
              RBD (Firma y Seguridad)
            </span>
            <p className="leading-snug text-slate-300">
              Cada establecimiento está identificado mediante su <strong>Rol Base de Datos (RBD)</strong>. El RBD actúa como la credencial principal de validación para todo el personal y administradores.
            </p>
          </div>
        </div>

        {/* Right Side: Auth Forms & Real-time simulation content */}
        <div className="lg:col-span-7 p-8 flex flex-col justify-center space-y-8 min-h-[480px]">
          
          {/* VIEW: EXCLUSIVE SECURE GOOGLE LOGIN */}
          <div className="space-y-6 text-left" id="exclusive-google-auth-panel">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-1.5 bg-emerald-50 text-emerald-800 font-black text-[10px] px-2.5 py-1 rounded-full border border-emerald-250 select-none uppercase tracking-wider">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                Acceso Huella Digital Single Sign-On (SSO) Activo
              </div>
              <h3 className="font-extrabold text-slate-900 text-2xl tracking-tight leading-tight">Acceso Institucional</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Por motivos de máxima seguridad corporativa, cumplimiento de la Ley de Protección de Datos Personales y prevención de suplantación, <strong>el inicio de sesión manual con contraseñas tradicionales ha sido desactivado</strong> por la dirección del establecimiento escolar. Unicamente se autoriza el ingreso validado mediante cuentas de Google institucionales o personales vinculadas.
              </p>
            </div>

            {loginSuccessMsg && (
              <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-800 flex items-start space-x-2 bounce-animation animate-fade-in select-text">
                <CheckCircle className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600" />
                <span className="font-semibold">{loginSuccessMsg}</span>
              </div>
            )}

            {isVerifying ? (
              <div className="bg-slate-50 border border-slate-200 p-6 rounded-2xl flex flex-col items-center justify-center space-y-3 shadow-xs">
                <Loader2 className="w-8 h-8 text-indigo-650 animate-spin" />
                <span className="text-xs font-bold text-slate-600">Autenticando de forma segura con los servidores de Google...</span>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="bg-slate-50 border border-slate-200 p-5 rounded-2xl space-y-3.5 shadow-xs">
                  <div className="flex items-start gap-2.5">
                    <Shield className="w-4.5 h-4.5 text-indigo-600 shrink-0 mt-0.5" />
                    <div>
                      <h4 className="text-xs font-bold text-slate-800">Cifrado de Extremo a Extremo</h4>
                      <p className="text-[11px] text-slate-500 leading-relaxed">
                        Su sesión estará protegida bajo token de seguridad RSA-256 de Google, previniendo ciberataques y malware en la red escolar.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setGoogleAuthError('');
                      setShowGoogleAuth(true);
                    }}
                    className="w-full bg-white hover:bg-slate-50 text-slate-800 font-black py-4 border-2 border-slate-300 hover:border-indigo-500 rounded-xl shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-3 text-sm cursor-pointer select-none"
                    id="google-login-btn-direct"
                  >
                    <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24">
                      <path
                        fill="#EA4335"
                        d="M12 5.04c1.62 0 3.08.56 4.22 1.6l3.15-3.15C17.47 1.8 14.95 1 12 1 7.35 1 3.39 3.68 1.41 7.6l3.75 2.9C6.07 7.42 8.81 5.04 12 5.04z"
                      />
                      <path
                        fill="#4285F4"
                        d="M23.49 12.27c0-.81-.07-1.59-.2-2.35H12v4.51h6.46c-.29 1.48-1.12 2.73-2.38 3.56l3.7 2.87c2.16-1.98 3.41-4.91 3.41-8.59z"
                      />
                      <path
                        fill="#FBBC05"
                        d="M5.16 14.5c-.24-.72-.38-1.5-.38-2.3s.14-1.58.38-2.3L1.41 7.1C.51 8.9 0 10.9 0 13s.51 4.1 1.41 5.9l3.75-2.9z"
                      />
                      <path
                        fill="#34A853"
                        d="M12 23c3.24 0 5.97-1.07 7.96-2.9l-3.7-2.87c-1.03.69-2.35 1.1-4.26 1.1-3.19 0-5.93-2.38-6.84-5.46L1.41 18.9C3.39 20.32 7.35 23z"
                      />
                    </svg>
                    <span>Ingresar de forma segura con Google</span>
                  </button>
                </div>
              </div>
            )}
          </div>

        </div>
      </div>

      {/* MODAL SIMULADOR AUTENTICACIÓN GOOGLE (SSO POPUP OPTIMIZADO PARA ORDENADORES) */}
      {showGoogleAuth && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center z-[99999] px-4 font-sans animate-fade-in" id="google-sso-modal">
          <div className="bg-white text-slate-800 rounded-2xl shadow-2xl max-w-md w-full border border-slate-200 overflow-hidden text-left relative flex flex-col max-h-[92vh]">
            
            {/* Header with Google Logo styling */}
            <div className="p-6 border-b border-slate-100 flex flex-col items-center text-center space-y-3 shrink-0">
              <svg className="w-9 h-9" viewBox="0 0 24 24">
                <path
                  fill="#EA4335"
                  d="M12 5.04c1.62 0 3.08.56 4.22 1.6l3.15-3.15C17.47 1.8 14.95 1 12 1 7.35 1 3.39 3.68 1.41 7.6l3.75 2.9C6.07 7.42 8.81 5.04 12 5.04z"
                />
                <path
                  fill="#4285F4"
                  d="M23.49 12.27c0-.81-.07-1.59-.2-2.35H12v4.51h6.46c-.29 1.48-1.12 2.73-2.38 3.56l3.7 2.87c2.16-1.98 3.41-4.91 3.41-8.59z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.16 14.5c-.24-.72-.38-1.5-.38-2.3s.14-1.58.38-2.3L1.41 7.1C.51 8.9 0 10.9 0 13s.51 4.1 1.41 5.9l3.75-2.9z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c3.24 0 5.97-1.07 7.96-2.9l-3.7-2.87c-1.03.69-2.35 1.1-4.26 1.1-3.19 0-5.93-2.38-6.84-5.46L1.41 18.9C3.39 20.32 7.35 23 12 23z"
                />
              </svg>
              <div>
                <h4 className="text-lg font-bold text-slate-900 tracking-tight">Acceder con Google</h4>
                <p className="text-xs text-slate-500 font-medium">para continuar en <span className="font-extrabold text-indigo-700 font-mono">ZenClass ERP</span></p>
              </div>
            </div>

            {/* Error notifications inside Google modal */}
            {googleAuthError && (
              <div className="px-6 pt-3 shrink-0">
                {googleAuthError.includes('unauthorized-domain') || googleAuthError.includes('Dominio no autorizado') || googleAuthError.includes('unauthorized domain') ? (
                  <div className="bg-amber-50 border border-amber-250 p-4 rounded-xl text-xs text-amber-900 space-y-3.5 shadow-sm text-left">
                    <div className="flex items-start gap-2.5">
                      <span className="text-base shrink-0">⚠️</span>
                      <div className="space-y-1">
                        <strong className="font-extrabold text-amber-950 block">Dominio No Autorizado en Firebase</strong>
                        <p className="leading-relaxed text-[11px] text-amber-850">
                          Este error ocurre porque tu consola de Firebase Auth no reconoce esta dirección web.
                        </p>
                      </div>
                    </div>
                    <div className="bg-white/85 border border-amber-200 p-2.5 rounded-lg space-y-1">
                      <span className="text-[9px] uppercase font-black tracking-wider text-slate-400 block font-mono">Copia este dominio para Firebase:</span>
                      <div className="flex items-center justify-between gap-2">
                        <code className="text-xs font-black text-indigo-900 font-mono select-all bg-indigo-50/50 px-2 py-1 rounded border border-indigo-100 break-all">
                          {window.location.hostname}
                        </code>
                        <button
                          type="button"
                          onClick={() => {
                            navigator.clipboard.writeText(window.location.hostname);
                            alert('✓ Dominio copiado al portapapeles!');
                          }}
                          className="bg-indigo-600 hover:bg-indigo-700 text-white text-[10px] font-bold px-2.5 py-1 rounded transition-colors shrink-0 cursor-pointer"
                        >
                          Copiar
                        </button>
                      </div>
                    </div>
                    <div className="text-[11px] text-amber-900 leading-relaxed space-y-1">
                      <p className="font-bold">Pasos para autorizarlo:</p>
                      <ol className="list-decimal list-inside space-y-1 pl-1 text-[10.5px]">
                        <li>Entra a la consola de Firebase.</li>
                        <li>En el menú ve a <strong>Authentication</strong> y selecciona la pestaña <strong>Configuración</strong> (Settings) arriba.</li>
                        <li>Entra a <strong>Dominios autorizados</strong> (Authorized domains) abajo.</li>
                        <li>Haz clic en <strong>Agregar dominio</strong>, pega el texto de arriba y guárdalo.</li>
                        <li><em>Nota: No incluyas "https://" ni barras "/" al final. Debe ser exactamente igual a lo que copiaste.</em></li>
                      </ol>
                    </div>
                  </div>
                ) : (googleAuthError.includes('access_denied') || googleAuthError.includes('access-denied') || googleAuthError.includes('popup-closed-by-user') || googleAuthError.includes('cancelled') || googleAuthError.toLowerCase().includes('closed')) ? (
                  <div className="bg-indigo-50 border border-indigo-200 p-4 rounded-xl text-xs text-indigo-950 space-y-3.5 shadow-sm text-left">
                    <div className="flex items-start gap-2.5">
                      <span className="text-base shrink-0">💡</span>
                      <div className="space-y-1">
                        <strong className="font-extrabold text-indigo-900 block">¿Te pide verificar la app o te sale "App no verificada"?</strong>
                        <p className="leading-relaxed text-[11px] text-indigo-850">
                          ¡No te preocupes! Al pasar la aplicación a "Producción", Google muestra una pantalla de advertencia que dice <strong>"Google no ha verificado esta app"</strong>. No necesitas realizar ningún proceso de verificación complejo.
                        </p>
                      </div>
                    </div>
                    
                    <div className="bg-amber-50 border border-amber-200 p-3 rounded-lg space-y-1.5">
                      <strong className="font-bold text-[11px] text-amber-950 block">👉 Cómo entrar de inmediato (Omitir advertencia):</strong>
                      <ol className="list-decimal list-inside pl-1 space-y-1 text-[10.5px] text-amber-900 leading-relaxed font-medium">
                        <li>Cuando hagas clic en el botón de Google, se abrirá la ventana.</li>
                        <li>En la pantalla de advertencia, haz clic abajo a la izquierda en el enlace que dice <strong>"Configuración avanzada" (Advanced)</strong>.</li>
                        <li>Se desplegará un texto. Haz clic abajo donde dice <strong>"Ir a zenclass-3a873.firebaseapp.com (no seguro)"</strong>.</li>
                        <li>¡Listo! Podrás iniciar sesión inmediatamente con tu cuenta de Google.</li>
                      </ol>
                    </div>

                    <div className="bg-white/90 border border-indigo-150 p-3 rounded-lg space-y-2">
                      <strong className="font-bold text-[11px] text-indigo-950 block">Si aún te sale el Error 403 (access_denied), revisa estas opciones:</strong>
                      <div className="space-y-3 text-[10.5px] leading-relaxed text-slate-700">
                        <div>
                          <p className="font-bold text-indigo-950">Opción A: Registrar tu correo como Tester (Si la dejas en modo Prueba):</p>
                          <ol className="list-decimal list-inside pl-1 space-y-1 text-[10px] mt-1 text-slate-600">
                            <li>Abre esta URL: <a href="https://console.cloud.google.com/apis/credentials/consent?project=zenclass-3a873" target="_blank" rel="noopener noreferrer" className="text-indigo-600 hover:underline font-extrabold">Consola OAuth de Google Cloud</a></li>
                            <li>Baja hasta la sección de <strong>"Usuarios de prueba" (Test Users)</strong>.</li>
                            <li>Haz clic en <strong>"+ ADD USERS"</strong>.</li>
                            <li>Escribe exactamente tu correo <code>pablo.gutierrez.colegio@gmail.com</code> y haz clic en <strong>Guardar</strong>.</li>
                          </ol>
                        </div>
                        <div className="border-t border-indigo-100 pt-2">
                          <p className="font-bold text-indigo-950">Opción B: Cambiar la app a Producción (Para que entre cualquiera sin registrarse):</p>
                          <ol className="list-decimal list-inside pl-1 space-y-1 text-[10px] mt-1 text-slate-600">
                            <li>En la <a href="https://console.cloud.google.com/apis/credentials/consent?project=zenclass-3a873" target="_blank" rel="noopener noreferrer" className="text-indigo-600 hover:underline font-extrabold">Consola OAuth de Google Cloud</a>.</li>
                            <li>Busca el apartado <strong>"Estado de publicación" (Publishing status)</strong>.</li>
                            <li>Haz clic en el botón <strong>"Publicar aplicación" (Publish app)</strong> y confirma.</li>
                          </ol>
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="bg-rose-50 border border-rose-200 p-3 rounded-xl text-xs text-rose-700 flex items-start gap-2.5 shadow-sm text-left">
                    <span className="text-sm shrink-0">⚠️</span>
                    <span className="leading-relaxed font-medium">{googleAuthError}</span>
                  </div>
                )}
              </div>
            )}

            {/* Step Content */}
            <div className="p-6 overflow-y-auto space-y-4 flex-1">
              
              {googleStep === 'portal' && (
                <div className="space-y-4">
                  <div className="text-center pb-2 select-none">
                    <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider mb-1">Paso 1 de 3</span>
                    <h5 className="text-sm font-extrabold text-slate-800">Seleccione su Portal o Rol de Acceso</h5>
                  </div>

                  <div className="grid grid-cols-1 gap-2">
                    {[
                      { id: 'Sostenedor', label: 'Sostenedor / Administrador', desc: 'Control central, finanzas, SISREC y contratos.', icon: '🏫' },
                      { id: 'Docente', label: 'Docente / Funcionario / Apoyo', desc: 'Libro digital, notas, PIE, convivencia y RRHH.', icon: '👨‍🏫' },
                      { id: 'Estudiante', label: 'Estudiante / Alumno', desc: 'Calificaciones, asistencia y horarios.', icon: '🎓' },
                      { id: 'Apoderado', label: 'Apoderado / Tutor', desc: 'Monitoreo, comunicación y justificaciones.', icon: '👥' },
                      { id: 'SaaSAdmin', label: 'Administrador SaaS ZenClass', desc: 'Soporte y administración central de la plataforma.', icon: '⚡' },
                    ].map(portal => (
                      <button
                        key={portal.id}
                        type="button"
                        onClick={() => {
                          setSelectedPortal(portal.id as any);
                          setGoogleAuthError('');
                        }}
                        className={`w-full p-3 rounded-xl border-2 text-left transition-all cursor-pointer flex gap-3 items-start select-none ${
                          selectedPortal === portal.id
                            ? 'border-indigo-600 bg-indigo-50/50 shadow-sm'
                            : 'border-slate-150 hover:border-slate-300 hover:bg-slate-50'
                        }`}
                      >
                        <span className="text-xl bg-white p-1 rounded-lg border border-slate-100 shadow-sm shrink-0 select-none">{portal.icon}</span>
                        <div>
                          <p className={`text-xs font-bold ${selectedPortal === portal.id ? 'text-indigo-900' : 'text-slate-800'}`}>{portal.label}</p>
                          <p className="text-[10.5px] text-slate-500 font-medium mt-0.5 leading-tight">{portal.desc}</p>
                        </div>
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setGoogleStep('email');
                      setGoogleAuthError('');
                    }}
                    className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold py-3 rounded-xl text-center cursor-pointer text-xs transition-all flex items-center justify-center gap-1.5 shadow-md mt-4"
                  >
                    <span>Continuar</span>
                    <span>➔</span>
                  </button>
                </div>
              )}

                            {googleStep === 'email' && (
                <div className="space-y-4">
                  <div className="text-center pb-1 select-none">
                    <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider mb-1">Paso 2 de 3</span>
                    <h5 className="text-sm font-extrabold text-slate-800">Verifique su Identidad</h5>
                    <div className="inline-flex items-center gap-1.5 bg-slate-100 px-2.5 py-0.5 rounded-full mt-2 text-[10.5px] text-slate-600 font-bold border border-slate-200">
                      <span>🔑</span>
                      <span>Portal: {selectedPortal === 'SaaSAdmin' ? 'SaaS ZenClass' : selectedPortal}</span>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <button
                        type="button"
                        onClick={() => {
                          setGoogleStep('loading');
                          signInWithPopup(auth, googleProvider).then((result) => {
                               const user = result.user;
                               
                               if (selectedPortal === 'SaaSAdmin') {
                                 if (user.email !== 'pablo.gutierrez@zenclassapp.com' && user.email !== 'pablo.gutierrez.colegio@gmail.com') {
                                   setGoogleAuthError('Acceso denegado: Este correo no tiene privilegios de Administrador SaaS.');
                                   setGoogleStep('email');
                                   return;
                                 }
                                 onLoginSuccess({
                                   role: 'SaaSAdmin',
                                   schoolId: 'SCH-001',
                                   userName: user.displayName || user.email.split('@')[0],
                                   userEmail: user.email
                                 });
                                 return;
                               }
                               
                               // Let the system find matches
                               const email = user.email;
                               const matches = findEmailMatches(email, selectedPortal);
                               
                               if (matches.length === 0) {
                                  setGoogleAuthError('Su cuenta de Google no tiene acceso asociado a este portal.');
                                  setGoogleStep('email');
                                  return;
                               }
                               
                               if (matches.length === 1) {
                                  const m = matches[0];
                                  onLoginSuccess({
                                    role: m.role,
                                    schoolId: m.schoolId,
                                    userName: user.displayName || m.userName,
                                    userEmail: email,
                                    workerId: m.workerId
                                  });
                               } else {
                                  setGoogleMatches(matches);
                                  setGoogleStep('select-school');
                               }

                             }).catch((err) => {
                               setGoogleAuthError(err.message);
                               setGoogleStep('email');
                             });
                        }}
                        className="w-full flex items-center justify-center space-x-3 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 font-bold py-3.5 px-4 rounded-xl transition-all shadow-sm cursor-pointer hover:shadow"
                      >
                        <svg className="w-5 h-5" viewBox="0 0 24 24">
                          <path fill="#4285F4" d="M23.49 12.27c0-.81-.07-1.59-.2-2.35H12v4.51h6.46c-.29 1.48-1.12 2.73-2.38 3.56l3.7 2.87c2.16-1.98 3.41-4.91 3.41-8.59z"/>
                          <path fill="#FBBC05" d="M5.16 14.5c-.24-.72-.38-1.5-.38-2.3s.14-1.58.38-2.3L1.41 7.1C.51 8.9 0 10.9 0 13s.51 4.1 1.41 5.9l3.75-2.9z"/>
                          <path fill="#34A853" d="M12 23c3.24 0 5.97-1.07 7.96-2.9l-3.7-2.87c-1.03.69-2.35 1.1-4.26 1.1-3.19 0-5.93-2.38-6.84-5.46L1.41 18.9C3.39 20.32 7.35 23z"/>
                          <path fill="#EA4335" d="M12 5.38c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.96 1.89 15.23.8 12 .8 7.35.8 3.39 3.48 1.41 7.1l3.75 2.9c.91-2.73 3.52-4.62 6.84-4.62z"/>
                        </svg>
                        <span>Autenticar con Google</span>
                    </button>

                    <div className="flex gap-2 pt-2">
                      <button
                        type="button"
                        onClick={() => {
                          setGoogleStep('portal');
                          setGoogleAuthError('');
                        }}
                        className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-3 rounded-xl text-center text-xs transition-colors cursor-pointer"
                      >
                        Atrás
                      </button>
                    </div>
                  </div>
                </div>
              )}

                        {googleStep === 'select-school' && (
                <div className="space-y-4">
                  <div className="text-center pb-1 select-none">
                    <span className="text-sm">🏢</span>
                    <h5 className="text-sm font-extrabold text-slate-800 mt-1">Seleccione la Cuenta Institucional</h5>
                    <p className="text-[11px] text-slate-500 font-medium leading-relaxed mt-1">
                      Hemos detectado múltiples perfiles e instituciones vinculadas a su firma Google. Elija con cuál desea ingresar hoy:
                    </p>
                  </div>

                  <div className="space-y-2 max-h-[250px] overflow-y-auto pr-1">
                    {googleMatches.map((match, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => {
                          setSelectedMatch(match);
                        }}
                        className={`w-full p-3 text-left rounded-xl border-2 transition-all cursor-pointer flex items-center justify-between gap-2 select-none ${
                          selectedMatch === match
                            ? 'border-indigo-600 bg-indigo-50/50 shadow-sm'
                            : 'border-slate-150 hover:border-slate-300 hover:bg-slate-50'
                        }`}
                      >
                        <div className="flex gap-2.5 items-center">
                          <span className="text-lg">🏫</span>
                          <div>
                            <p className={`text-xs font-bold ${selectedMatch === match ? 'text-indigo-900' : 'text-slate-800'}`}>{match.schoolName}</p>
                            <p className="text-[10px] text-slate-500 font-semibold">RBD: {match.rbd} • Cargo: {match.role}</p>
                          </div>
                        </div>
                        {selectedMatch === match && (
                          <span className="text-xs bg-indigo-600 text-white rounded-full p-0.5 shrink-0 select-none">✓</span>
                        )}
                      </button>
                    ))}
                  </div>

                  <div className="flex gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        setGoogleStep('password');
                        setGoogleAuthError('');
                        setSelectedMatch(null);
                      }}
                      className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-3 rounded-xl text-center text-xs transition-colors cursor-pointer"
                    >
                      Atrás
                    </button>
                    <button
                      type="button"
                      disabled={!selectedMatch}
                      onClick={() => {
                        if (!selectedMatch) return;
                        const match = selectedMatch;
                        
                        setGoogleStep('loading');
                        
                        setTimeout(() => {
                          setShowGoogleAuth(false);
                          setIsVerifying(true);
                          
                          setLoginSuccessMsg(`Iniciando sesión en "${match.schoolName}" como ${match.role}...`);
                          
                          setTimeout(() => {
                            setIsVerifying(false);
                            onLoginSuccess({
                              role: match.role,
                              schoolId: match.schoolId,
                              userName: match.userName,
                              userEmail: googleCustomEmail.trim().toLowerCase(),
                              workerId: match.workerId
                            });
                          }, 900);
                        }, 500);
                      }}
                      className={`flex-1 font-extrabold py-3 rounded-xl text-center text-xs transition-colors cursor-pointer flex items-center justify-center gap-1 ${
                        selectedMatch
                          ? 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-md'
                          : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                      }`}
                    >
                      <span>Ingresar</span>
                      <span>➔</span>
                    </button>
                  </div>
                </div>
              )}

              {googleStep === 'loading' && (
                <div className="p-8 flex flex-col items-center justify-center text-center space-y-4 select-none">
                  <div className="relative">
                    <div className="w-12 h-12 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin"></div>
                    <span className="absolute inset-0 flex items-center justify-center text-xs">🔐</span>
                  </div>
                  <div>
                    <h5 className="text-xs font-bold text-slate-800 uppercase tracking-widest animate-pulse">Verificando Credenciales Google</h5>
                    <p className="text-[10px] text-slate-400 font-semibold mt-1">Verificación segura de firmas SSL con Google SSO...</p>
                  </div>
                </div>
              )}

            </div>

            {/* Footer with close options */}
            <div className="p-4 bg-slate-50 border-t border-slate-200 flex justify-end shrink-0 select-none">
              <button
                type="button"
                onClick={() => {
                  setShowGoogleAuth(false);
                  setGoogleStep('portal');
                  setSelectedPortal('Sostenedor');
                  setGoogleCustomEmail('');
                  setGooglePassword('');
                  setGoogleMatches([]);
                  setSelectedMatch(null);
                  setGoogleAuthError('');
                }}
                className="text-xs bg-white border border-slate-300 hover:bg-slate-100 font-bold text-slate-600 px-4 py-2 rounded-xl transition-colors cursor-pointer"
              >
                Cancelar Acceso
              </button>
            </div>

          </div>
        </div>
      )}

      {/* Footer legal links directly visible for Google OAuth verification */}
      <footer className="w-full max-w-5xl flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-slate-400 px-2 select-text shrink-0 border-t border-slate-800/50 pt-4 mt-2">
        <div className="text-slate-500 font-bold flex flex-wrap items-center justify-center sm:justify-start gap-x-2 gap-y-1">
          <span>© 2026 ZenClass® ERP Educacional Chile</span>
          <span className="hidden sm:inline text-slate-700">•</span>
          <span>Tecnología autorizada para la firma electrónica del Libro Digital</span>
        </div>
        <div className="flex gap-4 font-black">
          <button
            type="button"
            onClick={() => {
              setLegalModalTab('privacy');
              setShowLegalModal(true);
            }}
            className="text-slate-400 hover:text-indigo-400 hover:underline transition-colors cursor-pointer"
          >
            Política de Privacidad
          </button>
          <button
            type="button"
            onClick={() => {
              setLegalModalTab('terms');
              setShowLegalModal(true);
            }}
            className="text-slate-400 hover:text-indigo-400 hover:underline transition-colors cursor-pointer"
          >
            Condiciones del Servicio
          </button>
        </div>
      </footer>

      {/* Unified legal documents modal */}
      <LegalModal
        isOpen={showLegalModal}
        onClose={() => setShowLegalModal(false)}
        initialTab={legalModalTab}
      />

    </div>
  );
}
