import React, { useState, useEffect } from 'react';
import { DashboardModuleConfig } from '../types';
import { loadFromStorage, saveToStorage } from '../data';
import { Save, Check } from 'lucide-react';

interface DashboardConfigManagerProps {
  role: 'Alumno' | 'Apoderado' | 'Colegio' | 'TrabajadorSaaS' | 'Trabajador';
  availableModules: { id: string; name: string }[];
}

export default function DashboardConfigManager({ role, availableModules }: DashboardConfigManagerProps) {
  const [config, setConfig] = useState<DashboardModuleConfig>(() => {
    const saved = loadFromStorage<DashboardModuleConfig>(`dashboard_config_${role}`, {
      id: `config-${role}`,
      role,
      enabledModules: availableModules.map(m => m.id)
    });
    return saved;
  });

  const [saved, setSaved] = useState(false);

  const toggleModule = (moduleId: string) => {
    setConfig(prev => {
      const enabled = prev.enabledModules.includes(moduleId);
      const updatedModules = enabled
        ? prev.enabledModules.filter(id => id !== moduleId)
        : [...prev.enabledModules, moduleId];
      return { ...prev, enabledModules: updatedModules };
    });
  };

  const saveConfig = () => {
    saveToStorage(`dashboard_config_${role}`, config);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
      <h3 className="text-sm font-bold text-slate-800">
        Configurar Dashboard: <span className="text-indigo-600">{role}</span>
      </h3>
      <p className="text-xs text-slate-500">Seleccione los módulos visibles en el dashboard para este perfil.</p>
      
      <div className="grid grid-cols-2 gap-3">
        {availableModules.map(module => (
          <label key={module.id} className="flex items-center space-x-2 text-xs text-slate-700 cursor-pointer p-2 hover:bg-slate-50 rounded">
            <input
              type="checkbox"
              checked={config.enabledModules.includes(module.id)}
              onChange={() => toggleModule(module.id)}
              className="rounded text-indigo-600 focus:ring-indigo-500"
            />
            <span>{module.name}</span>
          </label>
        ))}
      </div>
      
      <button
        onClick={saveConfig}
        className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2 rounded-lg text-xs"
      >
        {saved ? <Check className="w-4 h-4" /> : <Save className="w-4 h-4" />}
        {saved ? 'Guardado' : 'Guardar Configuración'}
      </button>
    </div>
  );
}
