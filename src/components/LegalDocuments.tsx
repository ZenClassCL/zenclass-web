import React, { useState } from 'react';
import { Shield, FileText, Check, Printer, X } from 'lucide-react';

export function PrivacyPolicyContent() {
  return (
    <div className="space-y-6 text-slate-700 text-xs md:text-sm leading-relaxed max-h-[60vh] overflow-y-auto pr-2 select-text font-sans">
      <div className="border-b border-slate-100 pb-4">
        <h3 className="text-base font-extrabold text-slate-900">POLÍTICA DE PRIVACIDAD</h3>
        <p className="text-[11px] text-slate-400 mt-1 font-medium font-mono">Última actualización: 19 de Julio, 2026</p>
      </div>

      <p className="font-medium">
        La presente Política de Privacidad describe cómo <strong>ZenClass ERP Chile</strong> (en adelante, "la Aplicación", accesible a través del dominio <code>zenclass-3a873.firebaseapp.com</code> y dominios autorizados de Google AI Studio) recopila, utiliza, protege y comparte la información de los usuarios que acceden a la plataforma de gestión y firma del Libro de Clases Digital.
      </p>

      <section className="space-y-2">
        <h4 className="font-black text-slate-900 uppercase tracking-tight text-xs flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-indigo-650"></span>
          1. Identidad del Responsable
        </h4>
        <p className="pl-3">
          El responsable del tratamiento de los datos personales es el equipo de desarrollo de <strong>ZenClass App</strong>, liderado por el desarrollador principal, con correo electrónico de contacto oficial: <a href="mailto:pablo.gutierrez.colegio@gmail.com" className="text-indigo-600 hover:underline font-bold">pablo.gutierrez.colegio@gmail.com</a>.
        </p>
      </section>

      <section className="space-y-2">
        <h4 className="font-black text-slate-900 uppercase tracking-tight text-xs flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-indigo-650"></span>
          2. Datos que Recopilamos a través de Google OAuth
        </h4>
        <p className="pl-3">
          Para garantizar la seguridad, la validez legal y evitar la suplantación de identidad de docentes y directivos en la firma del Libro Digital Escolar, la Aplicación utiliza exclusivamente el sistema de inicio de sesión **Google Single Sign-On (SSO)**. Al autenticarse, accedemos únicamente a los siguientes datos suministrados por Google:
        </p>
        <ul className="list-disc pl-8 space-y-1 text-slate-650 text-[12px] font-medium">
          <li><strong>Identificación básica de cuenta:</strong> Identificador único de Google (ID de usuario).</li>
          <li><strong>Información de perfil:</strong> Nombre completo, apellido y foto de perfil (para visualización del perfil del docente).</li>
          <li><strong>Dirección de correo electrónico:</strong> Su correo institucional o personal (utilizado como credencial única de acceso vinculada al RBD del establecimiento escolar).</li>
        </ul>
      </section>

      <section className="space-y-2">
        <h4 className="font-black text-slate-900 uppercase tracking-tight text-xs flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-indigo-650"></span>
          3. Finalidad del Tratamiento de Datos
        </h4>
        <p className="pl-3">
          Los datos personales obtenidos se utilizan exclusivamente para los siguientes propósitos operativos y de seguridad:
        </p>
        <ul className="list-disc pl-8 space-y-1 text-slate-650 text-[12px] font-medium">
          <li>Verificar la identidad del usuario y vincularlo con su establecimiento escolar (mediante el código RBD asignado).</li>
          <li>Permitir el registro y firma digital certificada con doble factor (OTP) en el Libro de Asistencia, Calificaciones y Bitácora Escolar del Mineduc.</li>
          <li>Enviar alertas institucionales importantes a través de correo electrónico (vía integraciones autorizadas).</li>
          <li>Monitorear accesos maliciosos y registrar logs de auditoría técnica exigidos por la Superintendencia de Educación.</li>
        </ul>
      </section>

      <section className="space-y-2 bg-indigo-50/50 border border-indigo-100 p-3.5 rounded-xl">
        <h4 className="font-black text-indigo-955 uppercase tracking-tight text-xs flex items-center gap-1.5">
          <span className="text-indigo-600">🛡️</span>
          4. Política de Uso Limitado de Google (Limited Use Policy)
        </h4>
        <p className="pl-3 text-indigo-900 text-[12px] leading-relaxed">
          <strong>ZenClass ERP</strong> cumple estrictamente con los Requisitos de Datos de Usuario de los Servicios de API de Google, incluyendo la política de <strong>Uso Limitado (Limited Use Requirements)</strong>:
        </p>
        <ul className="list-disc pl-8 mt-1.5 space-y-1 text-indigo-850 text-[11.5px] font-medium">
          <li>El uso y la transferencia a cualquier otra aplicación de la información recibida de las API de Google se adherirán a la Política de Datos del Usuario de los Servicios de API de Google, incluidas las condiciones de Uso Limitado.</li>
          <li><strong>No compartimos ni vendemos</strong> bajo ninguna circunstancia datos de usuario de Google a terceros, redes publicitarias, intermediarios de datos ni para fines de publicidad dirigida, marketing o análisis de comportamiento.</li>
          <li>El acceso a estos datos está estrictamente restringido a los procesos automatizados necesarios para que el usuario acceda a su panel educativo en ZenClass.</li>
        </ul>
      </section>

      <section className="space-y-2">
        <h4 className="font-black text-slate-900 uppercase tracking-tight text-xs flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-indigo-650"></span>
          5. Almacenamiento y Protección de la Información
        </h4>
        <p className="pl-3">
          La seguridad de su información es prioritaria. ZenClass utiliza la infraestructura de nube segura de <strong>Firebase (Google Cloud Platform)</strong>. La base de datos Firebase Firestore cuenta con reglas de seguridad estrictas (Firestore Security Rules) que impiden que cualquier persona no autenticada acceda o modifique información de los colegios. El canal de comunicación entre el navegador del usuario y el servidor está cifrado bajo protocolo HTTPS/SSL de 256 bits.
        </p>
      </section>

      <section className="space-y-2">
        <h4 className="font-black text-slate-900 uppercase tracking-tight text-xs flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-indigo-650"></span>
          6. Compartición de Datos con Terceros
        </h4>
        <p className="pl-3">
          ZenClass ERP <strong>no comparte, vende, alquila ni divulga</strong> información de los usuarios con ninguna entidad externa, excepto bajo requerimiento judicial expreso o fiscalizaciones oficiales del Ministerio de Educación de Chile, y siempre apegados a la legislación chilena vigente (Ley N° 19.628 sobre Protección de la Vida Privada).
        </p>
      </section>

      <section className="space-y-2">
        <h4 className="font-black text-slate-900 uppercase tracking-tight text-xs flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-indigo-650"></span>
          7. Derechos ARCO y Revocación del Acceso
        </h4>
        <p className="pl-3">
          Como titular de los datos personales, usted tiene derecho a Acceder, Rectificar, Cancelar u Oponerse al uso de sus datos. En cualquier momento puede:
        </p>
        <ul className="list-disc pl-8 space-y-1 text-slate-650 text-[12px] font-medium">
          <li>Solicitar la eliminación completa de su registro y cuenta del sistema ZenClass enviando un correo a <a href="mailto:pablo.gutierrez.colegio@gmail.com" className="text-indigo-600 hover:underline">pablo.gutierrez.colegio@gmail.com</a>.</li>
          <li>Revocar el acceso que le concedió a la Aplicación directamente desde la configuración de seguridad de su cuenta de Google en: <a href="https://myaccount.google.com/permissions" target="_blank" rel="noopener noreferrer" className="text-indigo-600 hover:underline font-bold">https://myaccount.google.com/permissions</a>.</li>
        </ul>
      </section>

      <section className="space-y-2">
        <h4 className="font-black text-slate-900 uppercase tracking-tight text-xs flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-indigo-650"></span>
          8. Modificaciones a la Política
        </h4>
        <p className="pl-3">
          Nos reservamos el derecho de actualizar esta política para adaptarla a nuevas regulaciones del Ministerio de Educación o de Google. Cualquier cambio sustancial será notificado oportunamente en la pantalla de inicio del sistema.
        </p>
      </section>
    </div>
  );
}

export function TermsOfServiceContent() {
  return (
    <div className="space-y-6 text-slate-700 text-xs md:text-sm leading-relaxed max-h-[60vh] overflow-y-auto pr-2 select-text font-sans">
      <div className="border-b border-slate-100 pb-4">
        <h3 className="text-base font-extrabold text-slate-900">CONDICIONES DEL SERVICIO</h3>
        <p className="text-[11px] text-slate-400 mt-1 font-medium font-mono">Última actualización: 19 de Julio, 2026</p>
      </div>

      <p className="font-medium">
        Bienvenido a <strong>ZenClass ERP Chile</strong>. El acceso y uso de este software web de gestión escolar están condicionados a la aceptación y cumplimiento de los siguientes Términos y Condiciones del Servicio (en adelante, "Condiciones"). Si usted no está de acuerdo con alguno de los puntos, le solicitamos abstenerse de utilizar la plataforma.
      </p>

      <section className="space-y-2">
        <h4 className="font-black text-slate-900 uppercase tracking-tight text-xs flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-indigo-650"></span>
          1. Descripción del Servicio y Destinatarios
        </h4>
        <p className="pl-3">
          ZenClass es un sistema SaaS (Software as a Service) de planificación de recursos empresariales educativos (ERP) diseñado específicamente para sostenedores, directivos, equipos de convivencia, coordinadores PIE y docentes de establecimientos educacionales de Chile. La plataforma permite digitalizar el Libro de Clases, registrar asistencia diaria en tiempo real, firmar registros educacionales bajo regulaciones vigentes y consolidar datos para auditorías de la Superintendencia de Educación (Supereduc).
        </p>
      </section>

      <section className="space-y-2">
        <h4 className="font-black text-slate-900 uppercase tracking-tight text-xs flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-indigo-650"></span>
          2. Requisitos de Registro y Cuentas de Usuario
        </h4>
        <p className="pl-3">
          El acceso a la plataforma requiere una cuenta activa vinculada al Rol Base de Datos (RBD) de un establecimiento escolar registrado en el sistema. El usuario se compromete a:
        </p>
        <ul className="list-disc pl-8 space-y-1 text-slate-650 text-[12px] font-medium">
          <li>Iniciar sesión de forma segura únicamente mediante el botón integrado de **Google Single Sign-On (SSO)** utilizando su cuenta autorizada.</li>
          <li>Mantener la confidencialidad de sus credenciales de Google. Cualquier acción realizada a través de su cuenta de Google en la Aplicación se considerará de su exclusiva responsabilidad.</li>
          <li>No utilizar identidades falsas ni suplantar la identidad de otro docente, directivo o funcionario del establecimiento.</li>
        </ul>
      </section>

      <section className="space-y-2">
        <h4 className="font-black text-slate-900 uppercase tracking-tight text-xs flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-indigo-650"></span>
          3. Uso Permitido y Obligaciones Legales
        </h4>
        <p className="pl-3">
          El usuario acepta utilizar el servicio en estricto cumplimiento con la normativa educacional chilena, incluyendo las directrices del Ministerio de Educación (Mineduc) respecto al Libro de Clases Digital (Circular N°30, Circular N°1 de la Superintendencia y dictámenes asociados). Queda estrictamente prohibido:
        </p>
        <ul className="list-disc pl-8 space-y-1 text-slate-650 text-[12px] font-medium">
          <li>Alterar de forma fraudulenta registros de asistencia, calificaciones o bitácoras escolares de los estudiantes.</li>
          <li>Utilizar scripts, bots o herramientas de extracción automatizada de datos (scraping) que puedan sobrecargar o desestabilizar el rendimiento de la Aplicación en los servidores de Firebase.</li>
          <li>Subir material ofensivo, difamatorio o que atente contra los derechos de los menores de edad y el personal del colegio.</li>
        </ul>
      </section>

      <section className="space-y-2">
        <h4 className="font-black text-slate-900 uppercase tracking-tight text-xs flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-indigo-650"></span>
          4. Integración con Google y Limitación de Datos
        </h4>
        <p className="pl-3">
          Nuestra integración con las API de Google sirve exclusivamente para validar la autenticidad del usuario (SSO). Los datos obtenidos de Google se adhieren estrictamente a las pautas de **Uso Limitado** definidas en nuestra Política de Privacidad. ZenClass se compromete a no utilizar las APIs de Google para ningún otro fin que no sea la prestación del servicio educativo contratado.
        </p>
      </section>

      <section className="space-y-2">
        <h4 className="font-black text-slate-900 uppercase tracking-tight text-xs flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-indigo-650"></span>
          5. Propiedad Intelectual
        </h4>
        <p className="pl-3">
          Todo el software, código fuente, logotipos, diseños, bases de datos y algoritmos de ZenClass ERP son propiedad exclusiva de los desarrolladores del proyecto y están protegidos por las leyes de propiedad intelectual chilenas e internacionales. Se otorga al usuario una licencia temporal, no exclusiva, intransferible y revocable para acceder al software en el contexto del ejercicio de sus funciones profesionales en el colegio correspondiente.
        </p>
      </section>

      <section className="space-y-2">
        <h4 className="font-black text-slate-900 uppercase tracking-tight text-xs flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-indigo-650"></span>
          6. Limitación de Responsabilidad
        </h4>
        <p className="pl-3">
          Aunque nos esforzamos por garantizar la máxima estabilidad del sistema (99.9% de uptime) y la integridad de los datos en Firebase Cloud Firestore, no nos hacemos responsables de interrupciones del servicio causadas por fallas en la red de internet de los colegios, caídas generales de los servicios de Google Cloud Platform, o pérdida de información debido al uso inadecuado o negligente de las claves por parte de los usuarios.
        </p>
      </section>

      <section className="space-y-2">
        <h4 className="font-black text-slate-900 uppercase tracking-tight text-xs flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-indigo-650"></span>
          7. Suspensión y Término del Servicio
        </h4>
        <p className="pl-3">
          Nos reservamos el derecho de suspender o cancelar de forma inmediata el acceso a cualquier usuario que infrinja estas Condiciones, incurra en prácticas de suplantación de identidad o realice acciones que pongan en peligro la ciberseguridad del sistema o la privacidad de los datos escolares.
        </p>
      </section>

      <section className="space-y-2">
        <h4 className="font-black text-slate-900 uppercase tracking-tight text-xs flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-indigo-650"></span>
          8. Ley Aplicable y Jurisdicción
        </h4>
        <p className="pl-3">
          Estas Condiciones se rigen e interpretan de acuerdo con las leyes de la República de Chile. Cualquier disputa relacionada con el uso de este software será sometida a la jurisdicción de los tribunales chilenos competentes.
        </p>
      </section>
    </div>
  );
}

interface LegalModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialTab?: 'privacy' | 'terms';
}

export function LegalModal({ isOpen, onClose, initialTab = 'privacy' }: LegalModalProps) {
  const [activeTab, setActiveTab] = useState<'privacy' | 'terms'>(initialTab);

  if (!isOpen) return null;

  const handlePrint = () => {
    const printWindow = window.open('', '_blank');
    if (printWindow) {
      const docHTML = `
        <html>
          <head>
            <title>ZenClass ERP Chile - Documento Legal</title>
            <style>
              body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; line-height: 1.6; padding: 40px; color: #334155; }
              h3 { font-size: 20px; font-weight: 800; color: #0f172a; border-bottom: 2px solid #e2e8f0; padding-bottom: 10px; margin-top: 0; }
              h4 { font-size: 14px; font-weight: 800; color: #1e293b; margin-top: 25px; margin-bottom: 10px; }
              p, li { font-size: 13px; color: #475569; }
              ul { padding-left: 20px; }
              code { font-family: monospace; background: #f1f5f9; padding: 2px 6px; border-radius: 4px; font-size: 12px; }
              .box { background: #f8fafc; border: 1px solid #e2e8f0; padding: 15px; border-radius: 8px; margin: 20px 0; }
            </style>
          </head>
          <body>
            <div>
              ${activeTab === 'privacy' 
                ? '<h3>POLÍTICA DE PRIVACIDAD - ZENCLASS ERP</h3>' 
                : '<h3>CONDICIONES DEL SERVICIO - ZENCLASS ERP</h3>'}
              <p><strong>ZenClass ERP Chile</strong> - Plataforma Digital Educativa</p>
              <p>Dominio: <code>zenclass-3a873.firebaseapp.com</code></p>
              <hr style="border:0; border-top: 1px solid #e2e8f0; margin: 20px 0;" />
              
              ${activeTab === 'privacy' 
                ? `
                  <p>La presente Política de Privacidad describe cómo ZenClass ERP Chile recopila, utiliza, protege y comparte la información de los usuarios que acceden a la plataforma.</p>
                  <h4>1. Identidad del Responsable</h4>
                  <p>El responsable es el equipo de desarrollo de ZenClass App, correo de contacto: pablo.gutierrez.colegio@gmail.com.</p>
                  <h4>2. Datos que Recopilamos a través de Google OAuth</h4>
                  <p>ID único de usuario de Google, Nombre completo, foto de perfil y Dirección de correo electrónico institucional o personal.</p>
                  <h4>3. Finalidad del Tratamiento de Datos</h4>
                  <p>Verificar identidad vinculada al RBD, firma digital certificada en Libro de Clases y logs de auditoría para fiscalización escolar.</p>
                  <div class="box">
                    <strong>4. Política de Uso Limitado de Google (Limited Use Requirements):</strong><br/>
                    El uso de la información recibida a través de las API de Google se adhiere a la Política de Datos de Usuario de Google. NO compartimos ni vendemos datos personales para publicidad, marketing ni perfiles de comportamiento.
                  </div>
                  <h4>5. Almacenamiento y Protección de la Información</h4>
                  <p>Alojado de forma segura en Firebase Firestore (Google Cloud Platform) con reglas estrictas de control de acceso y encriptación HTTPS.</p>
                  <h4>6. Derechos ARCO</h4>
                  <p>Puedes revocar permisos en tu cuenta de Google o solicitar la eliminación total del perfil escribiendo a pablo.gutierrez.colegio@gmail.com.</p>
                `
                : `
                  <p>El acceso y uso de este software web de gestión escolar están condicionados a la aceptación y cumplimiento de las presentes Condiciones.</p>
                  <h4>1. Descripción del Servicio</h4>
                  <p>ZenClass es un sistema SaaS de planificación y firma del Libro de Clases Digital para sostenedores, directores y docentes de establecimientos chilenos.</p>
                  <h4>2. Requisitos de Cuentas de Usuario</h4>
                  <p>Uso obligatorio de Google Single Sign-On (SSO) para ingreso validado. El usuario es responsable de mantener la seguridad de sus credenciales.</p>
                  <h4>3. Uso Permitido y Obligaciones Legales</h4>
                  <p>Uso en estricto apego a la Circular N°30 del Mineduc sobre Libro de Clases Digital. Prohibida la alteración fraudulenta de datos y suplantación de identidad.</p>
                  <h4>4. Propiedad Intelectual</h4>
                  <p>ZenClass ERP y todo su código fuente son de propiedad intelectual exclusiva de sus creadores. Licencia de uso temporal para el colegio contratante.</p>
                  <h4>5. Ley Aplicable</h4>
                  <p>Rige bajo las leyes de la República de Chile y ante sus tribunales competentes.</p>
                `
              }
            </div>
            <script>window.print();</script>
          </body>
        </html>
      `;
      printWindow.document.write(docHTML);
      printWindow.document.close();
    }
  };

  return (
    <div className="fixed inset-0 z-[100000] flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-xs animate-fade-in">
      <div className="bg-white rounded-3xl w-full max-w-2xl shadow-2xl border border-slate-150 overflow-hidden flex flex-col relative max-h-[90vh]">
        
        {/* Modal Close Icon Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 transition-colors cursor-pointer w-8 h-8 flex items-center justify-center rounded-full hover:bg-slate-100 z-10"
          title="Cerrar ventana"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header & Tabs */}
        <div className="p-6 bg-slate-50 border-b border-slate-150 shrink-0">
          <div className="flex items-center gap-2 mb-4">
            <div className="p-1.5 bg-indigo-100 rounded-lg text-indigo-700">
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-black text-slate-900 text-lg leading-tight">Documentos Legales ZenClass</h3>
              <p className="text-[10.5px] text-slate-400 font-semibold uppercase tracking-wider font-mono">zenclass-3a873.firebaseapp.com</p>
            </div>
          </div>

          <div className="flex gap-2">
            <button
              onClick={() => setActiveTab('privacy')}
              className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl font-bold text-xs transition-all cursor-pointer ${
                activeTab === 'privacy'
                  ? 'bg-white border-2 border-indigo-650 text-indigo-950 shadow-sm'
                  : 'bg-slate-100 hover:bg-slate-200 border-2 border-transparent text-slate-600'
              }`}
            >
              <Shield className="w-4 h-4" />
              <span>Política de Privacidad</span>
              {activeTab === 'privacy' && <Check className="w-3.5 h-3.5 text-indigo-650" />}
            </button>
            <button
              onClick={() => setActiveTab('terms')}
              className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl font-bold text-xs transition-all cursor-pointer ${
                activeTab === 'terms'
                  ? 'bg-white border-2 border-indigo-650 text-indigo-950 shadow-sm'
                  : 'bg-slate-100 hover:bg-slate-200 border-2 border-transparent text-slate-600'
              }`}
            >
              <FileText className="w-4 h-4" />
              <span>Condiciones del Servicio</span>
              {activeTab === 'terms' && <Check className="w-3.5 h-3.5 text-indigo-650" />}
            </button>
          </div>
        </div>

        {/* Scrollable Document Content */}
        <div className="p-6 overflow-y-auto bg-white flex-1">
          {activeTab === 'privacy' ? <PrivacyPolicyContent /> : <TermsOfServiceContent />}
        </div>

        {/* Action Footer */}
        <div className="p-4 bg-slate-50 border-t border-slate-150 flex items-center justify-between shrink-0">
          <button
            onClick={handlePrint}
            className="flex items-center gap-1.5 text-xs text-indigo-700 hover:text-indigo-900 bg-indigo-55 hover:bg-indigo-100 font-black px-4 py-2 rounded-xl transition-all cursor-pointer"
            title="Imprimir o guardar como PDF"
          >
            <Printer className="w-4 h-4" />
            <span>Imprimir / Guardar PDF</span>
          </button>
          
          <button
            onClick={onClose}
            className="text-xs bg-slate-900 hover:bg-slate-850 text-white font-black px-5 py-2.5 rounded-xl transition-all cursor-pointer uppercase tracking-wider"
          >
            Entendido y Aceptar
          </button>
        </div>

      </div>
    </div>
  );
}
