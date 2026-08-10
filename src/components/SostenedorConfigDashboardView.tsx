import React from 'react';
import DashboardConfigManager from './DashboardConfigManager';

interface SostenedorConfigDashboardViewProps {
  activeRole: string;
  currentUserName: string;
}

export default function SostenedorConfigDashboardView({
  activeRole,
  currentUserName
}: SostenedorConfigDashboardViewProps) {
  const commonModules = [
    { id: 'asistencia', name: 'Asistencia Diaria' },
    { id: 'calificaciones', name: 'Calificaciones y Notas' },
    { id: 'convivencia', name: 'Convivencia Escolar' },
    { id: 'agenda', name: 'Agenda Escolar' },
    { id: 'mensajeria', name: 'Mensajería Interna' },
    { id: 'remuneraciones', name: 'Mis Remuneraciones' }
  ];

  return (
    <div className="space-y-6 animate-fade-in text-left">
      <div className="bg-slate-900 rounded-xl p-5 border border-slate-800 text-white">
        <h3 className="text-sm font-black">⚙️ Configuración del Dashboard</h3>
        <p className="text-xs text-slate-400">Personalice los módulos visibles para los distintos perfiles de su comunidad escolar.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <DashboardConfigManager role="Alumno" availableModules={commonModules} />
        <DashboardConfigManager role="Apoderado" availableModules={commonModules} />
        <DashboardConfigManager role="Trabajador" availableModules={commonModules} />
      </div>
    </div>
  );
}
