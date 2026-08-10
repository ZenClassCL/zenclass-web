import React, { useState, useEffect } from 'react';
import { Mail, X, Trash2, ShieldCheck, MailOpen, Clock } from 'lucide-react';
import { sendRealGmail } from '../lib/api';

export interface SimulatedEmail {
  id: string;
  from: string;
  to: string;
  subject: string;
  body: string;
  code: string;
  sentAt: string;
  isRead: boolean;
}

export function sendSimulatedEmail(toEmail: string, subject: string, bodyText: string, otpCode: string) {
  try {
    const existingRaw = localStorage.getItem('@school-simulated-emails');
    const existing: SimulatedEmail[] = existingRaw ? JSON.parse(existingRaw) : [];
    
    // Check for duplicates within last 3 seconds
    const now = Date.now();
    const newEmail: SimulatedEmail = {
      id: 'em-' + now + '-' + Math.random().toString(36).substring(2, 6).toUpperCase(),
      from: 'seguridad-firma@sineduc.cl',
      to: toEmail,
      subject: subject,
      body: bodyText,
      code: otpCode,
      sentAt: new Date().toLocaleTimeString('es-CL', { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      isRead: false
    };

    const updated = [newEmail, ...existing].slice(0, 20); // Keep last 20
    localStorage.setItem('@school-simulated-emails', JSON.stringify(updated));
    
    // Dispatch custom window event so any listening MailboxWidget can update instantly
    window.dispatchEvent(new CustomEvent('school-new-email-received', { detail: newEmail }));

    // Send real email if Google Workspace token is available
    const htmlBody = bodyText.replace(/\n/g, '<br />');
    sendRealGmail(toEmail, subject, htmlBody).then(success => {
      if (success) {
        console.log('Real email sent via Gmail API!');
      } else {
        console.log('Using simulated mailbox only.');
      }
    }).catch(err => {
      console.error('Error sending real email:', err);
    });
  } catch (err) {
    console.error('Error sending simulated email:', err);
  }
}

export default function MailboxWidget({ currentUserEmail = 'pablo.gutierrez@zenclassapp.com' }: { currentUserEmail?: string }) {
  const [isOpen, setIsOpen] = useState(false);
  const [emails, setEmails] = useState<SimulatedEmail[]>([]);
  const [selectedEmail, setSelectedEmail] = useState<SimulatedEmail | null>(null);
  const [hasNewPulse, setHasNewPulse] = useState(false);

  const loadEmails = () => {
    try {
      const existingRaw = localStorage.getItem('@school-simulated-emails');
      if (existingRaw) {
        setEmails(JSON.parse(existingRaw));
      } else {
        setEmails([]);
      }
    } catch {
      setEmails([]);
    }
  };

  useEffect(() => {
    loadEmails();

    const handleNewEmail = (e: Event) => {
      loadEmails();
      setHasNewPulse(true);
      // Automatically pop up or show pulse
      setTimeout(() => setHasNewPulse(false), 2500);
      
      // If closed, maybe auto open or show a persistent indicator so they know it arrived
    };

    window.addEventListener('school-new-email-received', handleNewEmail);
    return () => window.removeEventListener('school-new-email-received', handleNewEmail);
  }, []);

  const unreadCount = emails.filter(e => !e.isRead).length;

  const handleOpen = () => {
    setIsOpen(true);
    // Mark all as read
    const updated = emails.map(e => ({ ...e, isRead: true }));
    setEmails(updated);
    localStorage.setItem('@school-simulated-emails', JSON.stringify(updated));
  };

  const clearInbox = () => {
    if (window.confirm('¿Desea vaciar todos los correos del simulador?')) {
      localStorage.setItem('@school-simulated-emails', JSON.stringify([]));
      setEmails([]);
      setSelectedEmail(null);
    }
  };

  const handleSelect = (email: SimulatedEmail) => {
    setSelectedEmail(email);
  };

  return (
    <div className="fixed bottom-24 right-6 z-40 font-sans text-xs">
      {/* Floating launcher bubble */}
      <button
        onClick={isOpen ? () => setIsOpen(false) : handleOpen}
        className={`relative flex items-center gap-2 p-3 rounded-full shadow-2xl transition-all cursor-pointer select-none ${
          unreadCount > 0 
            ? 'bg-rose-600 text-white ring-4 ring-rose-100 animate-bounce' 
            : 'bg-slate-800 text-slate-100 hover:bg-slate-900 border border-slate-700'
        }`}
        title="Buzón de Correo Institucional"
        id="mailbox-sim-bubble"
      >
        <Mail className={`w-5 h-5 ${hasNewPulse ? 'animate-pulse text-amber-300' : ''}`} />
        <span className="font-bold text-xs tracking-tight hidden md:inline">Correo OTP</span>
        
        {unreadCount > 0 && (
          <span className="absolute -top-1.5 -right-1.5 bg-yellow-400 text-slate-950 font-black text-[10px] w-5 h-5 rounded-full flex items-center justify-center border-2 border-white animate-pulse">
            {unreadCount}
          </span>
        )}
      </button>

      {/* Slide-out simulated email window */}
      {isOpen && (
        <div 
          className="absolute bottom-16 right-0 w-80 md:w-96 bg-white border border-slate-200 rounded-2xl shadow-2xl flex flex-col overflow-hidden animate-slide-up"
          style={{ height: '420px' }}
          id="mailbox-cabinet"
        >
          {/* Header */}
          <div className="bg-slate-900 p-3 text-white flex justify-between items-center shrink-0">
            <div className="flex items-center gap-1.5">
              <span className="bg-rose-500 p-1 rounded">
                <MailOpen className="w-3.5 h-3.5 text-white" />
              </span>
              <div className="text-left">
                <h4 className="font-bold text-[11px] uppercase tracking-wide">Bandeja de Correo Institucional</h4>
                <p className="text-[9px] text-slate-400">Canal Seguro de Firma y Acceso OTP</p>
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              {emails.length > 0 && (
                <button 
                  onClick={clearInbox}
                  className="text-slate-400 hover:text-white p-1 rounded hover:bg-slate-800 transition-colors cursor-pointer"
                  title="Vaciar Bandeja"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
              <button 
                onClick={() => setIsOpen(false)}
                className="text-slate-400 hover:text-white p-1 rounded hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Main area splits into list or detail view */}
          <div className="flex-1 overflow-hidden flex flex-col bg-slate-50">
            {selectedEmail ? (
              /* Email Detail View */
              <div className="flex-1 flex flex-col overflow-hidden">
                <div className="p-3 bg-white border-b border-slate-200 text-left shrink-0 space-y-1">
                  <button 
                    onClick={() => setSelectedEmail(null)}
                    className="text-indigo-600 hover:text-indigo-800 font-bold mb-1 flex items-center gap-1"
                  >
                    ← Volver a la bandeja
                  </button>
                  <div className="text-[10px] text-slate-500 space-y-0.5">
                    <div><strong>De:</strong> <span className="font-mono">{selectedEmail.from}</span></div>
                    <div><strong>Para:</strong> <span className="font-mono">{selectedEmail.to}</span></div>
                    <div><strong>Enviado:</strong> {selectedEmail.sentAt} hrs</div>
                  </div>
                  <h5 className="font-black text-xs text-slate-900 border-t border-slate-100 pt-1.5 mt-1">
                    {selectedEmail.subject}
                  </h5>
                </div>
                
                {/* Body Content */}
                <div className="flex-1 p-4 overflow-y-auto bg-white text-left text-slate-700 leading-relaxed text-[11px]">
                  <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 mb-4 text-center space-y-2">
                    <ShieldCheck className="w-8 h-8 text-emerald-500 mx-auto" />
                    <div>
                      <span className="text-[9px] text-slate-400 block uppercase tracking-wide">SU SEGUNDA CLAVE TEMPORAL</span>
                      <strong className="text-xl font-mono text-slate-900 tracking-widest select-all bg-white px-3 py-1 rounded-sm border border-slate-200 inline-block mt-1 font-black">
                        {selectedEmail.code}
                      </strong>
                    </div>
                  </div>
                  <p className="whitespace-pre-line text-slate-650">{selectedEmail.body}</p>
                  
                  <div className="border-t border-slate-100 mt-4 pt-3 text-[9px] text-slate-400 flex items-center justify-center gap-1">
                    <Clock className="w-3 h-3" />
                    <span>Este código caducará de forma técnica en 10 minutos.</span>
                  </div>
                </div>
              </div>
            ) : (
              /* Email List View */
              <div className="flex-1 overflow-y-auto">
                {emails.length === 0 ? (
                  <div className="p-8 text-center text-slate-400 space-y-2 h-full flex flex-col justify-center items-center">
                    <Mail className="w-10 h-10 text-slate-300 stroke-[1.5]" />
                    <div>
                      <p className="font-black text-slate-600">Bandeja Vacía</p>
                      <p className="text-[10px] mt-0.5">Cuando ejecute acciones que requieran Segunda Clave (Cierre de Periodo, Reabrir Periodo o Firma Docente), los correos con los passcodes se recibirán en este buzón.</p>
                    </div>
                  </div>
                ) : (
                  <div className="divide-y divide-slate-100 bg-white">
                    {emails.map((em) => (
                      <div 
                        key={em.id}
                        onClick={() => handleSelect(em)}
                        className={`p-3 text-left hover:bg-slate-50 transition-colors cursor-pointer flex flex-col gap-0.5 relative ${
                          !em.isRead ? 'border-l-4 border-rose-500 font-bold bg-rose-50/10' : ''
                        }`}
                      >
                        <div className="flex justify-between items-center text-[10px] text-slate-400 font-medium">
                          <span className="truncate max-w-[150px] font-mono">{em.to}</span>
                          <span>{em.sentAt}</span>
                        </div>
                        <h5 className="font-extrabold text-[11px] text-slate-900 truncate">
                          {em.subject}
                        </h5>
                        <p className="text-[10px] text-slate-500 truncate">
                          Código: {em.code} - Haz clic para ver detalles del correo.
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
          
          {/* Footer banner */}
          <div className="bg-slate-100 p-2 text-center text-[10px] text-slate-500 font-medium border-t border-slate-200 shrink-0">
            Colegio Activo: <strong className="text-slate-700">ZenClass ERP</strong>
          </div>
        </div>
      )}
    </div>
  );
}
