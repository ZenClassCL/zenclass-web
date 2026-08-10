import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Lock, ShieldCheck, AlertCircle } from 'lucide-react';
import { MineducEnrollmentEntry } from '../types';

interface EstudianteClaveProps {
  activeStudentId: string;
  enrollmentList: MineducEnrollmentEntry[];
  onUpdateEnrollmentFull: (id: string, updatedFields: Partial<MineducEnrollmentEntry>) => void;
}

export default function EstudianteClave({
  activeStudentId,
  enrollmentList,
  onUpdateEnrollmentFull
}: EstudianteClaveProps) {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Find active student entry
  const student = enrollmentList.find(s => s.studentId === activeStudentId || s.id === activeStudentId);

  const handleUpdatePassword = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!student) {
      setErrorMsg('No se pudo determinar el estudiante activo. Intente reingresar.');
      return;
    }

    if (!currentPassword || !newPassword || !confirmPassword) {
      setErrorMsg('Por favor complete todos los campos requeridos (*).');
      return;
    }

    // Determine expected current password
    // Normalize student rut to numbers only for the default/initial check
    const rawRut = student.rut || '';
    const cleanRut = rawRut.replace(/[^0-9kK]/g, '');
    const defaultInitialPass = cleanRut.substring(0, 4); // First 4 digits/characters of clean RUT
    
    const actualCurrentPass = student.password || defaultInitialPass;

    if (currentPassword !== actualCurrentPass) {
      setErrorMsg('La contraseña actual ingresada es incorrecta.');
      return;
    }

    if (newPassword.length < 4) {
      setErrorMsg('La nueva contraseña debe tener al menos 4 caracteres.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setErrorMsg('La nueva contraseña y su confirmación no coinciden.');
      return;
    }

    // Call updates
    onUpdateEnrollmentFull(student.id, { password: newPassword });
    setSuccessMsg('🎉 ¡Tu contraseña de acceso ha sido modificada con éxito!');
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
  };

  if (!student) {
    return (
      <div className="p-6 bg-rose-50 border border-rose-100 rounded-2xl text-rose-800 text-xs flex items-center gap-2">
        <AlertCircle className="w-5 h-5 shrink-0" />
        <span>No se encontró la correspondencia de matrícula activa de estudiante para cambiar clave.</span>
      </div>
    );
  }

  // Initial pass indicator
  const rawRut = student.rut || '';
  const cleanRut = rawRut.replace(/[^0-9kK]/g, '');
  const initialClave = cleanRut.substring(0, 4);

  return (
    <motion.div 
      initial={{ opacity: 0, y: 15 }} 
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -15 }}
      className="max-w-xl mx-auto space-y-6"
      id="estudiante-password-container"
    >
      <div className="flex flex-col gap-1.5 text-left border-b pb-4">
        <h2 className="text-xl font-sans font-black tracking-tight text-slate-900 inline-flex items-center gap-2">
          <Lock className="w-5 h-5 text-indigo-650" />
          <span>Configuración de Clave de Seguridad</span>
        </h2>
        <p className="text-slate-450 text-xs">
          Administre la clave secreta utilizada para iniciar sesión de forma particular en el portal de estudiantes de <strong>{student.studentName}</strong>.
        </p>
      </div>

      <form onSubmit={handleUpdatePassword} className="bg-white border border-slate-205 rounded-2xl p-6 shadow-3xs space-y-4 text-left">
        
        {errorMsg && (
          <div className="p-3.5 bg-rose-50 text-rose-800 border-l-4 border-rose-600 rounded-r-lg text-xs font-semibold flex items-center gap-2">
            <AlertCircle className="w-4.5 h-4.5 text-rose-700 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {successMsg && (
          <div className="p-3.5 bg-emerald-50 text-emerald-800 border-l-4 border-emerald-600 rounded-r-lg text-xs font-semibold flex items-center gap-2">
            <ShieldCheck className="w-4.5 h-4.5 text-emerald-700 shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}

        <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 text-[11px] text-slate-600 space-y-1 font-sans">
          <p className="font-bold text-slate-800">🔐 Acerca de su clave de seguridad:</p>
          <ul className="list-disc list-inside space-y-0.5 text-slate-500">
            <li>Clave inicial asignada por el colegio: <strong className="font-mono text-indigo-600 font-extrabold">{initialClave}</strong> (los primeros 4 dígitos de su RUT).</li>
            <li>Si ya la modificó, recuerde que sólo usted mediante este portal o solicitando restablecimiento a su correo puede actualizarla.</li>
          </ul>
        </div>

        <div className="space-y-3 text-xs text-slate-700 font-bold">
          <div>
            <label className="block mb-1">Contraseña Actual *</label>
            <input
              type="password"
              placeholder="Ingrese su contraseña actual o clave inicial"
              value={currentPassword}
              onChange={e => setCurrentPassword(e.target.value)}
              className="w-full bg-slate-50 hover:bg-slate-100 focus:bg-white border border-slate-205 rounded-xl p-2.5 outline-none focus:ring-2 focus:ring-indigo-100 transition-all font-mono font-medium"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block mb-1">Nueva Contraseña *</label>
              <input
                type="password"
                placeholder="Mínimo 4 caracteres"
                value={newPassword}
                onChange={e => setNewPassword(e.target.value)}
                className="w-full bg-slate-50 hover:bg-slate-100 focus:bg-white border border-slate-205 rounded-xl p-2.5 outline-none focus:ring-2 focus:ring-indigo-100 transition-all font-mono font-medium"
              />
            </div>
            <div>
              <label className="block mb-1">Confirme Nueva Contraseña *</label>
              <input
                type="password"
                placeholder="Repita la nueva contraseña"
                value={confirmPassword}
                onChange={e => setConfirmPassword(e.target.value)}
                className="w-full bg-slate-50 hover:bg-slate-100 focus:bg-white border border-slate-205 rounded-xl p-2.5 outline-none focus:ring-2 focus:ring-indigo-100 transition-all font-mono font-medium"
              />
            </div>
          </div>
        </div>

        <div className="pt-2 flex justify-end">
          <button
            type="submit"
            className="bg-indigo-650 hover:bg-indigo-750 text-white font-black text-xs px-4 py-2.5 rounded-xl shadow-2xs cursor-pointer transition-colors"
          >
            Guardar Nueva Clave
          </button>
        </div>
      </form>
    </motion.div>
  );
}
