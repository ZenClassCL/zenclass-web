import React from 'react';
import DashboardConfigManager from './DashboardConfigManager';

export default function SaaSConfigDashboardView() {
  const workerModules = [
    { id: 'gestion_colegios', name: 'Gestión de Colegios' },
    { id: 'cotizaciones', name: 'Cotizaciones SaaS' },
    { id: 'facturacion_saas', name: 'Facturación SaaS' },
    { id: 'soporte', name: 'Soporte Técnico' }
  ];

  return (
    <div className="space-y-6 animate-fade-in text-left">
      <div className="bg-slate-900 rounded-xl p-5 border border-slate-800 text-white">
        <h3 className="text-sm font-black">⚙️ Configuración Dashboard SaaS</h3>
        <p className="text-xs text-slate-400">Personalice los módulos visibles para los trabajadores de SaaS central.</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <DashboardConfigManager role="TrabajadorSaaS" availableModules={workerModules} />
      </div>
    </div>
  );
}
