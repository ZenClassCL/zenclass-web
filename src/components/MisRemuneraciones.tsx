import React, { useState } from 'react';
import { FileText, Download, CreditCard } from 'lucide-react';
import { Worker } from '../types';

interface MisRemuneracionesProps {
  workers: Worker[];
  currentUserEmail: string;
}

export const MisRemuneraciones: React.FC<MisRemuneracionesProps> = ({ workers, currentUserEmail }) => {
  // Find matching worker by email
  const matchedRealWorker = workers.find(
    w => w.email && w.email.toLowerCase().trim() === currentUserEmail.toLowerCase().trim()
  );

  const activeWorker = matchedRealWorker || workers[0];

  // Helper to handle download of base64 document or Blob falling back
  const handleDownload = (file: { name: string; content?: string }) => {
    if (!file.content) {
      alert('Contenido del archivo no disponible.');
      return;
    }
    const link = document.createElement('a');
    link.href = file.content;
    link.download = file.name;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6 w-full" id="remun-panel">
      {/* Header card with labor information */}
      <div className="bg-slate-100 border border-violet-200 border-l-4 border-l-violet-600 p-6 rounded-2xl text-slate-800 shadow-xs flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <span className="bg-slate-200 text-slate-750 text-[9px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">
            Portal del Trabajador
          </span>
          <h2 className="text-2xl font-black tracking-tight mt-1 flex items-center gap-2 text-slate-900">
            💵 Remuneraciones, Liquidaciones y Contratos
          </h2>
          <p className="text-[11px] text-slate-600 mt-1 max-w-xl leading-relaxed">
            Consulte sus liquidaciones históricas firmadas, verifique la vigencia de su previsión social, cargas familiares justificadas, y descargue copias de sus liquidaciones autorizadas por ZenClass ERP.
          </p>
        </div>
      </div>

      {activeWorker ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Column 1: Personal Dossier & Financial Summary */}
          <div className="lg:col-span-1 space-y-6">
            <div className="bg-white p-5 rounded-2xl border shadow-3xs space-y-4">
              <div className="text-center pb-4 border-b">
                <div className="w-16 h-16 bg-indigo-50 text-indigo-700 rounded-2xl mx-auto flex items-center justify-center text-2xl font-black border border-indigo-100 mb-3 uppercase shadow-2xs">
                  {activeWorker.name.slice(0, 2)}
                </div>
                <h3 className="font-extrabold text-slate-900 text-sm leading-tight">{activeWorker.name}</h3>
                <span className="text-[10px] text-slate-400 block font-mono font-bold mt-1">{activeWorker.rut}</span>
                <span className="bg-indigo-50 text-indigo-805 text-[10px] font-extrabold px-2.5 py-1 rounded-full inline-block mt-2 border border-indigo-100">
                  {activeWorker.position || activeWorker.role || 'Funcionario'}
                </span>
              </div>

              {/* Contratados metadata */}
              <div className="space-y-3 pt-2 text-xs">
                <div className="flex justify-between items-center bg-slate-50 p-2 rounded-lg">
                  <span className="text-slate-500 font-bold">Jornada Semanal:</span>
                  <span className="font-mono text-slate-800 font-black">{activeWorker.hours} hrs</span>
                </div>
                <div className="flex justify-between items-center bg-slate-50 p-2 rounded-lg">
                  <span className="text-slate-500 font-bold">Tipo Contrato:</span>
                  <span className="text-slate-800 font-black">{activeWorker.contract || 'No estipulado'}</span>
                </div>
                <div className="flex justify-between items-center bg-slate-50 p-2 rounded-lg">
                  <span className="text-slate-500 font-bold">Fecha de Inicio:</span>
                  <span className="text-slate-800 font-black font-mono">{activeWorker.currentContractStartDate || 'Rige Alta Inicial'}</span>
                </div>
                <div className="flex justify-between items-center bg-slate-50 p-2 rounded-lg">
                  <span className="text-slate-500 font-bold">Email ERP:</span>
                  <span className="text-slate-850 font-medium truncate max-w-[140px]" title={activeWorker.email}>{activeWorker.email || 'No registra'}</span>
                </div>
              </div>
            </div>

            {/* Bank account data portal */}
            <div className="bg-white p-5 rounded-2xl border shadow-3xs space-y-4">
              <h4 className="font-black text-slate-900 text-xs border-b pb-2 tracking-tight uppercase flex items-center gap-1.5 text-indigo-950">
                 🏦 Datos Bancarios Autorizados para Abonos
              </h4>
              
              {activeWorker.bankName ? (
                <div className="space-y-3">
                  <div className="p-3 bg-indigo-50/50 rounded-xl border border-indigo-150 space-y-2">
                    <div className="flex items-center gap-2">
                      <CreditCard className="w-5 h-5 text-indigo-600 shrink-0" />
                      <div>
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Institución Financiera</span>
                        <strong className="text-xs font-bold text-indigo-900 block">{activeWorker.bankName}</strong>
                      </div>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="bg-slate-50 p-2.5 rounded-lg">
                      <span className="text-slate-400 font-bold block text-[9px] uppercase">Tipo Cuenta</span>
                      <strong className="text-slate-800 block text-xs font-extrabold mt-0.5">{activeWorker.accountType || 'Vista'}</strong>
                    </div>
                    <div className="bg-slate-50 p-2.5 rounded-lg">
                      <span className="text-slate-400 font-bold block text-[9px] uppercase">Nº de Cuenta</span>
                      <strong className="text-slate-805 block text-xs font-mono font-bold mt-0.5">{activeWorker.accountNumber || activeWorker.rut}</strong>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="p-4 border border-dashed rounded-xl bg-slate-50 text-center text-slate-400 italic text-xs">
                  No ha declarado cuenta bancaria. Póngase en contacto con Recursos Humanos para activar la firma digital y abono automático.
                </div>
              )}
            </div>
          </div>

          {/* Column 2 & 3: Salary payslips & dependents details */}
          <div className="lg:col-span-2 space-y-6">
            {/* Liquidaciones de Sueldo (The primary requirement!) */}
            <div className="bg-white p-5 rounded-2xl border shadow-3xs space-y-4">
              <div className="flex justify-between items-center border-b pb-2">
                <h4 className="font-black text-slate-900 text-xs tracking-tight uppercase flex items-center gap-1.5 text-indigo-950">
                   💵 Historico de Liquidaciones de Remuneraciones
                </h4>
                <span className="bg-emerald-100 text-emerald-800 text-[9.5px] font-black px-2 py-0.5 rounded-full select-none">
                  Portal Transparente
                </span>
              </div>
              <p className="text-[10px] text-slate-500 leading-relaxed mt-1">
                A continuación puede descargar en el formato cargado original (generalmente PDF) sus certificados de sueldo visados por la superintendencia y el departamento financiero del establecimiento.
              </p>

              {(!activeWorker.payrollFiles || activeWorker.payrollFiles.length === 0) ? (
                <div className="p-8 border border-dashed rounded-2xl bg-slate-50/50 text-center text-slate-450 italic text-xs">
                  No tiene liquidaciones emitidas cargadas en sus antecedentes laborales aún.
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {activeWorker.payrollFiles.map((pf: any) => (
                    <div key={pf.id} className="p-3.5 bg-gradient-to-br from-white to-slate-50 border border-slate-200 hover:border-indigo-300 rounded-xl flex justify-between items-center transition-all group shadow-3xs">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-emerald-50 rounded-xl flex items-center justify-center text-emerald-600 shrink-0 group-hover:scale-105 transition-transform">
                          <FileText className="w-5 h-5" />
                        </div>
                        <div>
                          <strong className="text-xs text-slate-900 font-extrabold block truncate max-w-[150px]">{pf.name}</strong>
                          <span className="text-[9.5px] font-mono text-slate-400 block mt-0.5">Emisión: {pf.uploadedAt}</span>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleDownload(pf)}
                        className="p-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 hover:text-indigo-900 rounded-xl transition-all cursor-pointer shadow-3xs"
                        title="Descargar Liquidación en Formato Original"
                      >
                        <Download className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Previsión e Isapre + Cargas Familiares */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Prev y salud de contrato actual */}
              <div className="bg-white p-5 rounded-2xl border shadow-3xs space-y-4">
                <h4 className="font-black text-slate-900 text-xs border-b pb-2 tracking-tight uppercase flex items-center gap-1.5 text-indigo-950">
                   🛡️ Datos de Prevision y Salud
                </h4>

                <div className="space-y-2.5 text-xs">
                  <div className="flex justify-between items-center bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                    <span className="text-slate-500 font-bold">AFP Cotización:</span>
                    <span className="font-black text-indigo-950">{activeWorker.afp || 'No especificada'}</span>
                  </div>
                  <div className="flex justify-between items-center bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                    <span className="text-slate-500 font-bold">Sistema Salud:</span>
                    <span className="font-black text-indigo-950">{activeWorker.previsionSalud || 'Fonasa'}</span>
                  </div>
                  {activeWorker.previsionSalud === 'Isapre' && (
                    <div className="flex justify-between items-center bg-amber-50 p-2.5 rounded-xl border border-amber-200">
                      <span className="text-amber-800 font-bold">Inst. Isapre:</span>
                      <span className="font-black text-amber-950">{activeWorker.isapreNombre || 'Particular'}</span>
                    </div>
                  )}
                  {activeWorker.cajaCompensacion && (
                    <div className="flex justify-between items-center bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                      <span className="text-slate-500 font-bold">C.C.A.F:</span>
                      <span className="font-black text-indigo-950">{activeWorker.cajaCompensacion}</span>
                    </div>
                  )}
                  {activeWorker.descuentosJudiciales && (
                    <div className="p-2.5 bg-rose-50 border border-rose-200 rounded-xl text-[10.5px] space-y-1">
                      <strong className="text-rose-800 font-black block">⚠️ Descuentos y Retenciones Judiciales</strong>
                      <p className="text-[9.5px] text-rose-700 leading-tight">
                        {activeWorker.descuentosJudicialesDetalle || 'Registra descuentos judiciales vigentes.'}
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* Cargas familiares panel check view */}
              <div className="bg-white p-5 rounded-2xl border shadow-3xs space-y-4">
                <h4 className="font-black text-slate-900 text-xs border-b pb-2 tracking-tight uppercase flex items-center gap-1.5 text-indigo-950">
                   👨‍👩‍👦 Cargas Familiares Justificadas
                </h4>

                {(!activeWorker.cargasFamiliares || activeWorker.cargasFamiliares.length === 0) ? (
                  <div className="p-6 border border-dashed rounded-xl bg-slate-50/50 text-center text-slate-400 italic text-xs">
                    No registra cargas familiares con compensación activa o certificados visados.
                  </div>
                ) : (
                  <div className="space-y-2 max-h-[160px] overflow-y-auto pr-1">
                    {activeWorker.cargasFamiliares.map((carga: any) => (
                      <div key={carga.id} className="p-2.5 bg-slate-50 rounded-xl border space-y-1.5 text-[11px]">
                        <div className="flex justify-between items-center font-bold">
                          <span className="text-slate-900 font-extrabold">{carga.name}</span>
                          <span className="text-[9px] bg-indigo-150 text-indigo-850 px-1.5 py-0.5 rounded font-black select-none">
                            {carga.relationship || 'Hijo'}
                          </span>
                        </div>
                        <div className="flex justify-between items-center text-[10px]">
                          <span className="text-slate-400 font-medium font-mono">{carga.rut}</span>
                          {carga.documentName && (
                            <button
                              type="button"
                              onClick={() => handleDownload({ name: carga.documentName, content: carga.documentUrl })}
                              className="text-indigo-600 hover:text-indigo-800 hover:underline font-bold text-[9px] flex items-center gap-1"
                              title="Descargar Certificado Original en el formato subido"
                            >
                              📂 Certificado original
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

            </div>

            {/* Contratos Historial Log del Trabajador */}
            {activeWorker.contractHistory && activeWorker.contractHistory.length > 0 && (
              <div className="bg-white p-5 rounded-2xl border shadow-3xs space-y-3">
                <h4 className="font-black text-slate-900 text-xs border-b pb-2 tracking-tight uppercase flex items-center gap-1.5 text-indigo-950">
                   ⏳ Historial de Contratación Escolar y Reemplazos
                </h4>

                <div className="relative border-l border-indigo-150 pl-4 ml-2 space-y-4 py-1.5">
                  {activeWorker.contractHistory.map((hist: any) => (
                    <div key={hist.id} className="relative text-xs">
                      {/* Bullet point accent */}
                      <span className="absolute -left-[20.5px] mt-1 text-[9px]">🔮</span>
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-1 mt-0">
                        <strong className="text-slate-900 font-extrabold">Periodo Contractual {hist.contractType || 'Plazo Fijo'}</strong>
                        <span className="text-[9.5px] font-mono text-slate-400 bg-slate-50 px-1.5 py-0.5 rounded border">
                          {hist.startDate} al {hist.endDate || 'Vigente'}
                        </span>
                      </div>
                      <p className="text-[10px] text-slate-550 leading-tight mt-0.5">
                        Causa de Término / Detalle histórico: <span className="italic text-slate-600 font-semibold">{hist.terminationReason || 'Cambio de planta o término de período'}</span>
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

          </div>
        </div>
      ) : (
        <div className="bg-white p-8 rounded-2xl border text-center text-slate-400 italic text-sm">
          Falta configurar el perfil de trabajador activo.
        </div>
      )}
    </div>
  );
};
