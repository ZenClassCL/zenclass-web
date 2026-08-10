import React, { useState } from 'react';
import { Worker } from '../types';
import { X, Upload, FileText, Trash2 } from 'lucide-react';

interface WorkerFichaProps {
  worker: Worker;
  onClose: () => void;
  onUpdate: (worker: Worker) => void;
}

export default function WorkerFicha({ worker, onClose, onUpdate }: WorkerFichaProps) {
  const [activeTab, setActiveTab] = useState<'info' | 'contrato'>('info');

  const addFile = () => {
    const fileName = prompt('Nombre del documento (ej. Contrato.pdf):');
    if (!fileName) return;
    
    const newFile = {
      id: Math.random().toString(36).substr(2, 9),
      name: fileName,
      fileType: 'PDF',
      uploadedAt: new Date().toISOString().split('T')[0]
    };
    
    onUpdate({
      ...worker,
      laborFiles: [...(worker.laborFiles || []), newFile]
    });
  };

  const removeFile = (fileId: string) => {
    onUpdate({
      ...worker,
      laborFiles: (worker.laborFiles || []).filter(f => f.id !== fileId)
    });
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl">
        <div className="p-6 border-b flex justify-between items-center sticky top-0 bg-white">
          <h2 className="text-xl font-bold text-slate-900">Ficha: {worker.name}</h2>
          <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-full"><X className="w-5 h-5" /></button>
        </div>
        
        <div className="flex border-b">
          <button 
            className={`px-6 py-3 font-semibold ${activeTab === 'info' ? 'border-b-2 border-indigo-600 text-indigo-700' : 'text-slate-500'}`}
            onClick={() => setActiveTab('info')}
          >
            Información Personal y Contractual
          </button>
          <button 
            className={`px-6 py-3 font-semibold ${activeTab === 'contrato' ? 'border-b-2 border-indigo-600 text-indigo-700' : 'text-slate-500'}`}
            onClick={() => setActiveTab('contrato')}
          >
            Contratos y Documentos
          </button>
        </div>

        <div className="p-6">
          {activeTab === 'info' && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div><label className="text-xs font-bold text-slate-500 uppercase">Email</label><p className="font-semibold text-slate-800">{worker.email}</p></div>
                <div><label className="text-xs font-bold text-slate-500 uppercase">RUT</label><p className="font-semibold text-slate-800">{worker.rut}</p></div>
                <div><label className="text-xs font-bold text-slate-500 uppercase">Sueldo</label><p className="font-semibold text-slate-800">${(worker.salary || 0).toLocaleString('es-CL')}</p></div>
                <div><label className="text-xs font-bold text-slate-500 uppercase">Tipo</label><p className="font-semibold text-slate-800">{worker.workerType}</p></div>
                <div><label className="text-xs font-bold text-slate-500 uppercase">Departamento</label><p className="font-semibold text-slate-800">{worker.department}</p></div>
                <div><label className="text-xs font-bold text-slate-500 uppercase">Tipo Contrato</label><p className="font-semibold text-slate-800">{worker.contractType}</p></div>
              </div>
            </div>
          )}

          {activeTab === 'contrato' && (
            <div className="space-y-4">
              <button 
                onClick={addFile}
                className="w-full flex items-center justify-center p-3 border-2 border-dashed border-indigo-200 rounded-xl text-indigo-600 hover:bg-indigo-50 transition"
              >
                <Upload className="w-5 h-5 mr-2" /> Subir contrato o documento
              </button>
              
              <div className="space-y-2 mt-4">
                {(worker.laborFiles || []).map(file => (
                  <div key={file.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg border">
                    <div className="flex items-center">
                        <FileText className="w-4 h-4 mr-3 text-slate-400" />
                        <span className="text-sm">{file.name}</span>
                    </div>
                    <button onClick={() => removeFile(file.id)} className="text-rose-500 hover:text-rose-700">
                        <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
