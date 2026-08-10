import React, { useState, useEffect } from 'react';
import { MineducEnrollmentEntry, SaasSchool, Course } from '../types';
import { getCollection, saveDocument } from '../lib/api';
import { 
  FileText, 
  Award, 
  Printer, 
  Search, 
  Upload, 
  CheckCircle, 
  AlertTriangle, 
  Plus, 
  Trash2, 
  UserCheck, 
  BookOpen, 
  FileSpreadsheet, 
  Save, 
  FileCheck, 
  Download, 
  ShieldCheck,
  UserCheck2,
  Calendar,
  Layers,
  Clock,
  Mail,
  Edit3,
  Sliders,
  History,
  Image as ImageIcon
} from 'lucide-react';


interface CertificadosEscolaresProps {
  enrollmentList: MineducEnrollmentEntry[];
  activeSchool: SaasSchool;
  onUpdateEnrollmentFull: (id: string, updatedFields: Partial<MineducEnrollmentEntry>) => void;
  courses: Course[];
  activeRole?: string;
  activeStudentId?: string;
  schoolLogo?: string;
  selectedPeriod?: string;
}

const FILE_TYPES = [
  { value: 'Nacimiento', label: 'Certificado de Nacimiento' },
  { value: 'Estudio', label: 'Certificado de Estudio' },
  { value: 'Traslado', label: 'Certificado de Traslado' },
  { value: 'RSH', label: 'Informe Registro Social de Hogares' },
  { value: 'Adicional', label: 'Informes Adicionales' }
];

export default function CertificadosEscolares({
  enrollmentList,
  activeSchool,
  onUpdateEnrollmentFull,
  courses,
  activeRole,
  activeStudentId,
  schoolLogo,
  selectedPeriod = '2026'
}: CertificadosEscolaresProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStudentId, setSelectedStudentId] = useState<string>('');
  const [activeCertType, setActiveCertType] = useState<
    'alumno_regular' | 'matricula' | 'asistencia' | 'inasistencia' | 'apoderado' | 'notas'
  >('alumno_regular');

  // Lock student session context if logged in as student
  useEffect(() => {
    if (activeRole === 'Estudiante' && activeStudentId) {
      setSelectedStudentId(activeStudentId);
    }
  }, [activeRole, activeStudentId]);

  // Selected student entity
  const activeStudent = enrollmentList.find(s => s.id === selectedStudentId);

  // Editing state variables for on-the-fly updates
  const [asistencia, setAsistencia] = useState<number>(95);
  const [inasistencias, setInasistencias] = useState<number>(4);
  const [grades, setGrades] = useState<Record<string, number>>({
    'Lenguaje y Comunicación': 6.2,
    'Matemática': 5.8,
    'Ciencias Naturales': 6.0,
    'Historia, Geografía y Ciencias Sociales': 6.5,
    'Idioma Extranjero: Inglés': 6.1,
    'Artes Visuales': 6.8
  });

  // Tutor (Apoderado) Titular
  const [tutorName, setTutorName] = useState('');
  const [tutorRut, setTutorRut] = useState('');
  const [tutorRel, setTutorRel] = useState<string>('Madre');
  const [tutorPhone, setTutorPhone] = useState('');

  // Tutor (Apoderado) Suplente
  const [tutorSuplenteName, setTutorSuplenteName] = useState('');
  const [tutorSuplenteRut, setTutorSuplenteRut] = useState('');
  const [tutorSuplenteRel, setTutorSuplenteRel] = useState('');
  const [tutorSuplentePhone, setTutorSuplentePhone] = useState('');

  // File Upload State
  const [uploadType, setUploadType] = useState<'Nacimiento' | 'Estudio' | 'Traslado' | 'RSH' | 'Adicional'>('Nacimiento');
  const [uploadCustomName, setUploadCustomName] = useState('');
  const [uploadPeriod, setUploadPeriod] = useState(selectedPeriod);

  // Sync uploadPeriod state if selectedPeriod updates
  useEffect(() => {
    setUploadPeriod(selectedPeriod);
  }, [selectedPeriod]);

  // Dynamic templates store (Persisted in Firestore)
  const [documentTemplates, setDocumentTemplates] = useState<Record<string, string>>({
    alumno_regular: 'La Dirección del establecimiento que suscribe, certifica por medio del presente instrumento que el estudiante se encuentra matriculado de manera regular y asiste de forma presencial y reglamentaria en calidad de Alumno Regular en nuestro establecimiento durante todo el presente año escolar lectivo.',
    matricula: 'Para los efectos legales y administrativos pertinentes, se hace constar formalmente de forma oficial que el mencionado estudiante se encuentra incorporado en los registros oficiales del Libro de Matrícula General bajo nuestro RBD en esta entidad de educación subvencionada.',
    asistencia: 'La Dirección y el Departamento de Inspectoría General certifican formalmente el porcentaje de asistencia presencial acumulada y clases asistidas por el estudiante, validado bajo control biométrico oficial.',
    inasistencia: 'Por medio del presente informe oficial de inspección escolar, se deja registro oficial respecto a las inasistencias y ausentismos justificados e injustificados cargados en la bitácora escolar del estudiante.',
    apoderado: 'Se certifica formalmente quiénes son los apoderados declarados con facultades legales de tutoría y retiros del menor para los fines pertinentes que el requirente estime conveniente.',
    notas: 'La Coordinación Técnica y Pedagógica (UTP) certifica los promedios parciales vigentes obtenidos por el alumno regular en los distintos subsectores de aprendizaje escolar.'
  });

  // Requests store
  const [requestsList, setRequestsList] = useState<any[]>([]);

  // Sent documents history store
  const [sentHistory, setSentHistory] = useState<any[]>([]);

  // Custom Logo URL state
  const [schoolLogoType, setSchoolLogoType] = useState<string>('custom');
  const [customLogoUrl, setCustomLogoUrl] = useState<string>('');

  useEffect(() => {
    getCollection<any>('cert_config').then(data => {
      data.forEach(item => {
        if (item.id === 'templates' && item.data) setDocumentTemplates(item.data);
        if (item.id === 'requests' && item.data) setRequestsList(item.data);
        if (item.id === 'sent_history' && item.data) setSentHistory(item.data);
        if (item.id === 'logo_type' && item.data) setSchoolLogoType(item.data);
        if (item.id === 'custom_logo_url' && item.data) setCustomLogoUrl(item.data);
      });
    });
  }, []);

  const getEffectiveLogoUrl = () => {
    if (schoolLogo && schoolLogo !== '🛡️') {
      return schoolLogo;
    }
    if (customLogoUrl && customLogoUrl !== '🛡️') {
      return customLogoUrl;
    }
    const localBrand = localStorage.getItem('school_brand_logo');
    if (localBrand && localBrand !== '🛡️') {
      return localBrand;
    }
    return '';
  };

  // Save states to Firestore
  useEffect(() => {
    saveDocument('cert_config', 'templates', { data: documentTemplates }).catch(console.error);
  }, [documentTemplates]);

  useEffect(() => {
    saveDocument('cert_config', 'requests', { data: requestsList }).catch(console.error);
  }, [requestsList]);

  useEffect(() => {
    saveDocument('cert_config', 'sent_history', { data: sentHistory }).catch(console.error);
  }, [sentHistory]);

  useEffect(() => {
    saveDocument('cert_config', 'logo_type', { data: schoolLogoType }).catch(console.error);
    saveDocument('cert_config', 'custom_logo_url', { data: customLogoUrl }).catch(console.error);
  }, [schoolLogoType, customLogoUrl]);

  // Sync state with selected student
  useEffect(() => {
    if (activeStudent) {
      setAsistencia(activeStudent.asistenciaPorcentaje ?? 95);
      setInasistencias(activeStudent.inasistenciasDias ?? 4);
      
      // Load grades or set defaults
      if (activeStudent.grades && activeStudent.grades.length > 0) {
        const mapped: Record<string, number> = {};
        activeStudent.grades.forEach(g => {
          mapped[g.subject] = g.score;
        });
        setGrades(mapped);
      } else {
        setGrades({
          'Lenguaje y Comunicación': 6.2,
          'Matemática': 5.8,
          'Ciencias Naturales': 6.0,
          'Historia, Geografía y Ciencias Sociales': 6.5,
          'Idioma Extranjero: Inglés': 6.1,
          'Artes Visuales': 6.8
        });
      }

      setTutorName(activeStudent.tutorName || '');
      setTutorRut(activeStudent.tutorRut || '');
      setTutorRel(activeStudent.tutorRelationship || 'Madre');
      setTutorPhone(activeStudent.tutorPhone || '');

      setTutorSuplenteName(activeStudent.tutorSuplenteName || '');
      setTutorSuplenteRut(activeStudent.tutorSuplenteRut || '');
      setTutorSuplenteRel(activeStudent.tutorSuplenteRelationship || '');
      setTutorSuplentePhone(activeStudent.tutorSuplentePhone || '');
    }
  }, [selectedStudentId, activeStudent]);

  // Handle saving the supplemented data to student file
  const handleSaveStudentData = () => {
    if (!selectedStudentId) return;

    // Build grades structure
    const updatedGrades = Object.entries(grades).map(([subject, score]) => ({
      subject,
      score: Number(score)
    }));

    onUpdateEnrollmentFull(selectedStudentId, {
      asistenciaPorcentaje: Number(asistencia),
      inasistenciasDias: Number(inasistencias),
      grades: updatedGrades,
      tutorName,
      tutorRut,
      tutorRelationship: tutorRel as any,
      tutorPhone,
      tutorSuplenteName: tutorSuplenteName || undefined,
      tutorSuplenteRut: tutorSuplenteRut || undefined,
      tutorSuplenteRelationship: tutorSuplenteRel || undefined,
      tutorSuplentePhone: tutorSuplentePhone || undefined
    });

    alert('✓ ¡Información académica y de apoderados guardada con éxito en la ficha digital del alumno!');
  };

  // Add mock file upload
  const handleAddFile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStudentId || !activeStudent) return;

    const baseName = `comprobante_${uploadType.toLowerCase()}_digital.pdf`;
    const newFile = {
      id: `FILE-${Date.now()}-${Math.floor(Math.random() * 900)}`,
      type: uploadType,
      customName: uploadCustomName || `Archivo Respaldo: ${uploadType}`,
      period: uploadPeriod,
      fileName: baseName,
      uploadedAt: new Date().toISOString().split('T')[0]
    };

    const currentFiles = activeStudent.enrollmentFiles || [];
    onUpdateEnrollmentFull(selectedStudentId, {
      enrollmentFiles: [...currentFiles, newFile]
    });

    setUploadCustomName('');
    alert(`✓ Documento cargado exitosamente al expediente de matrícula del estudiante.`);
  };

  // Remove uploaded file
  const handleRemoveFile = (fileId: string) => {
    if (!selectedStudentId || !activeStudent) return;
    const currentFiles = activeStudent.enrollmentFiles || [];
    onUpdateEnrollmentFull(selectedStudentId, {
      enrollmentFiles: currentFiles.filter(f => f.id !== fileId)
    });
    alert('✓ Documento desvinculado del expediente de matrícula.');
  };

  // Submit student request
  const handleStudentSubmitRequest = () => {
    if (!activeStudent) return;

    // Check if there is already a pending request for this student and certificate type
    const existsPending = requestsList.some(r => r.studentId === activeStudent.id && r.certType === activeCertType && r.status === 'Pendiente');
    if (existsPending) {
      alert(`⚠️ Ya tienes una solicitud pendiente para tu Certificado de ${activeCertType.toUpperCase().replace('_',' ')} en secretaría.`);
      return;
    }

    // Turnaround rule: 2 business days. Simple simulation: add 2 days.
    const now = new Date();
    const limitDate = new Date(now.getTime() + 48 * 60 * 60 * 1000).toISOString().split('T')[0];

    const newReq = {
      id: `REQ-${Math.floor(100 + Math.random() * 900)}`,
      studentId: activeStudent.id,
      studentName: activeStudent.studentName,
      rut: activeStudent.rut,
      grade: activeStudent.grade || 'Sin Curso',
      certType: activeCertType,
      date: now.toISOString().split('T')[0],
      limitDate: limitDate,
      status: 'Pendiente'
    };

    setRequestsList(prev => [newReq, ...prev]);
    alert(`✓ ¡Solicitud ingresada con éxito! Su solicitud de Certificado de "${activeCertType.toUpperCase().replace('_',' ')}" ha sido enviada a Coordinación y Secretaría. Plazo de procesamiento máximo: 2 días hábiles.`);
  };

  // Process a pending request from students list
  const handleProcessAndSendRequest = (req: any) => {
    // Mark requested as Sent
    setRequestsList(prev => prev.map(r => r.id === req.id ? { ...r, status: 'Enviado' } : r));

    // Guess target email
    const studentEmail = enrollmentList.find(s => s.id === req.studentId)?.email || `${req.studentName.toLowerCase().replace(/\s+/g,'')}@colegio.cl`;

    // Append to issued history log
    const code = `ZC-${req.studentId}-${Date.now().toString().slice(-5)}`;
    const newHistoryEntry = {
      id: `HIS-${Math.floor(1000 + Math.random() * 9000).toString()}`,
      studentName: req.studentName,
      rut: req.rut,
      certType: req.certType,
      sentDate: new Date().toISOString().split('T')[0],
      email: studentEmail,
      verifiedCode: code
    };

    setSentHistory(prev => [newHistoryEntry, ...prev]);
    alert(`✓ ¡Certificado firmado digitalmente y enviado con éxito! Se ha despachado el documento en un archivo PDF validado al correo: ${studentEmail}. Plazo cumplido antes de las 48 horas.`);
  };

  // Autocomplete matching list
  const filteredStudents = enrollmentList.filter(s => {
    const q = searchQuery.toLowerCase();
    return s.studentName.toLowerCase().includes(q) || s.rut.includes(q);
  });

  // Calculate Average GPA
  const gpa = Object.values(grades).length > 0
    ? ((Object.values(grades) as number[]).reduce((a, b) => a + b, 0) / Object.values(grades).length).toFixed(2)
    : '0.00';

  // Check which mandatory file types exist
  const uploadedFiles = activeStudent?.enrollmentFiles || [];
  const filesCheckStatus = {
    Nacimiento: uploadedFiles.some(f => f.type === 'Nacimiento'),
    Estudio: uploadedFiles.some(f => f.type === 'Estudio'),
    Traslado: uploadedFiles.some(f => f.type === 'Traslado'),
    RSH: uploadedFiles.some(f => f.type === 'RSH'),
    Adicional: uploadedFiles.some(f => f.type === 'Adicional')
  };

  const allMandatoryUploaded = filesCheckStatus.Nacimiento && filesCheckStatus.Estudio;

  // Resolve logo node shown in template based on configuration
  const renderLogoOnDocument = () => {
    const effectiveLogo = getEffectiveLogoUrl();
    if (effectiveLogo) {
      return (
        <img 
          src={effectiveLogo} 
          alt="Colegio Logo" 
          referrerPolicy="no-referrer"
          className="h-10 mx-auto object-contain block mb-1"
          onError={(e) => {
            // fallback
            (e.target as any).src = 'https://images.unsplash.com/photo-1546410531-bb4caa6b424d?w=80&fit=crop&q=80';
          }}
        />
      );
    }
    return (
      <div className="text-xl font-bold pb-1 text-slate-800">
        🎓 <span className="text-[10px] uppercase font-black tracking-widest text-indigo-700 block">ZENCLASS RED</span>
      </div>
    );
  };

  const handlePrintHistoricalDoc = (hist: any) => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      alert('Por favor, permite ventanas emergentes para poder descargar el documento.');
      return;
    }

    const effectiveLogo = getEffectiveLogoUrl();
    const selectedLogoObj = effectiveLogo 
      ? `<img src="${effectiveLogo}" style="height:50px; display:block; margin-bottom:10px;" />`
      : schoolLogoType === 'lion_shield' 
        ? `<span style="font-size:28px;">🦁</span>`
        : `<span style="font-size:28px;">🛡️</span>`;

    // Retrieve proper template text
    const templateText = documentTemplates[hist.certType as keyof typeof documentTemplates] || 'Por medio de la presente, se certifica que el estudiante se encuentra matriculado en nuestro establecimiento.';

    // Find student details
    const student = enrollmentList.find(s => s.rut === hist.rut) || {
      studentName: hist.studentName,
      rut: hist.rut,
      grade: 'Primer Nivel',
      tutorName: 'Apoderado Titular',
      tutorRut: '',
    };

    const typeLabel = hist.certType === 'alumno_regular' ? 'CERTIFICADO DE ALUMNO REGULAR' :
                     hist.certType === 'matricula' ? 'ACTA OFICIAL DE MATRÍCULA' :
                     hist.certType === 'salud' ? 'EXPEDIENTE DE SALUD Y ALERGIAS' : 'DOCUMENTO ESCOLAR MINEDUC';

    const contentHtml = `
      <div style="font-family: inherit; margin-top:20px;">
        <div style="text-align: center; font-weight: bold; font-size: 14px; color:#1e3a8a; text-transform: uppercase; border-top:1px solid #cbd5e1; border-bottom:1px solid #cbd5e1; padding: 6px 0; margin-bottom:20px;">
          ${typeLabel}
        </div>
        <p style="text-align: justify; text-indent: 30px; font-size: 13.5px; line-height: 1.8; margin-bottom: 25px;">
          ${templateText}
        </p>
        <div style="background-color: #f8fafc; padding: 15px; border: 1px solid #e2e8f0; border-radius: 6px; font-size: 11.5px; line-height: 1.7; margin-bottom: 30px;">
          <div><strong>Nombre del Alumno:</strong> ${student.studentName}</div>
          <div><strong>RUT / RUN:</strong> <span style="font-family: monospace;">${student.rut}</span></div>
          <div><strong>Curso / Nivel:</strong> ${student.grade || 'Cargado desde el Libro de Matrícula'}</div>
          <div><strong>Estado de Matrícula:</strong> Vigente Escolar</div>
          <div><strong>Apoderado Titular:</strong> ${student.tutorName || 'Apoderado'} (${student.tutorRut || 'RUN no provisto'})</div>
        </div>
        
        <div style="margin-top: 60px; text-align: center; font-size: 11px; color: #475569;">
          <div style="margin-bottom: 5px;"><strong>FIRMADO DIGITALMENTE Y CERTIFICADO</strong></div>
          <div>Firma Electrónica Avanzada Sello Digital: ${hist.verifiedCode}</div>
          <div>Verificación oficial en https://zenclass.cl/validar-certificado</div>
        </div>
      </div>
    `;

    printWindow.document.write(`
      <html>
        <head>
          <title>Descarga Certificado - ${hist.studentName}</title>
          <style>
            body {
              font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif;
              color: #2D3748;
              padding: 40px;
              line-height: 1.6;
            }
            .border-frame {
              border: 4px double #4B5563;
              padding: 40px;
              min-height: 800px;
              position: relative;
            }
            .watermark {
              position: absolute;
              top: 50%;
              left: 50%;
              transform: translate(-50%, -50%) rotate(-45deg);
              font-size: 50px;
              color: rgba(229, 231, 235, 0.4);
              font-weight: bold;
              letter-spacing: 10px;
              z-index: 0;
              pointer-events: none;
              text-align: center;
            }
            .content-wrapper {
              position: relative;
              z-index: 1;
            }
            .school-info {
              font-size: 11px;
              text-transform: uppercase;
              color: #4B5563;
              text-align: left;
              margin-bottom: 40px;
            }
          </style>
        </head>
        <body>
          <div class="border-frame">
            <div class="watermark">ZENCLASS DIGITAL<br/>MINISTERIAL VALIDADO</div>
            <div class="content-wrapper">
              <div class="school-info">
                ` + "${selectedLogoObj}" + `<br/>
                <strong>` + "${activeSchool.name}" + `</strong><br/>
                RBD: ` + "${activeSchool.rbd || '10234-8'}" + `<br/>
                Sostenedor: ` + "${activeSchool.corporation}" + `<br/>
                Vía: Subvención Escolar Preferencial
              </div>
              
              <div style="text-align: right; font-size: 11px; color:#4B5563;">
                Documento Electrónico Folio: ` + "${hist.verifiedCode}" + `<br/>
                Fecha de Firma Original: ` + "${hist.sentDate}" + `
              </div>
              
              ` + "${contentHtml}" + `
            </div>
          </div>
          <script>
            window.onload = function() {
              window.print();
            };
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  // Print function (triggers printing the designated certificate iframe/div container)
  const handlePrintCertificate = () => {
    if (!activeStudent) return;
    
    const printContent = document.getElementById('printable-certificate-area');
    if (!printContent) return;

    const printWindow = window.open('', '_blank');
    if (printWindow) {
      const effectiveLogo = getEffectiveLogoUrl();
      const selectedLogoObj = effectiveLogo 
        ? `<img src="${effectiveLogo}" style="height:50px; display:block; margin-bottom:10px;" />`
        : schoolLogoType === 'lion_shield' 
          ? `<span style="font-size:28px;">🦁</span>`
          : `<span style="font-size:28px;">🛡️</span>`;

      printWindow.document.write(`
        <html>
          <head>
            <title>Certificado - ${activeStudent.studentName}</title>
            <style>
              body {
                font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif;
                color: #2D3748;
                padding: 40px;
                line-height: 1.6;
              }
              .border-frame {
                border: 4px double #4B5563;
                padding: 40px;
                min-height: 800px;
                position: relative;
              }
              .watermark {
                position: absolute;
                top: 50%;
                left: 50%;
                transform: translate(-50%, -50%) rotate(-45deg);
                font-size: 50px;
                color: rgba(229, 231, 235, 0.4);
                font-weight: bold;
                letter-spacing: 10px;
                z-index: 0;
                pointer-events: none;
                text-align: center;
              }
              .content-wrapper {
                position: relative;
                z-index: 1;
              }
              .header {
                text-align: center;
                border: none;
                padding-bottom: 20px;
                margin-bottom: 40px;
              }
              .school-info {
                font-size: 11px;
                text-transform: uppercase;
                color: #4B5563;
                text-align: left;
                position: absolute;
                top: 10px;
                left: 10px;
              }
              .ministerial-label {
                font-size: 12px;
                font-weight: bold;
                text-align: center;
                margin-top: 10px;
                color: #1F2937;
              }
              .title {
                text-align: center;
                font-size: 20px;
                font-weight: 800;
                letter-spacing: 1px;
                margin-top: 50px;
                margin-bottom: 40px;
                text-transform: uppercase;
                color: #111827;
              }
              .body-paragraph {
                font-size: 13.5px;
                text-align: justify;
                margin-bottom: 24px;
                text-indent: 30px;
              }
            </style>
          </head>
          <body>
            <div class="border-frame">
              <div class="watermark">ZENCLASS DIGITAL<br/>MINISTERIAL VALIDADO</div>
              <div class="content-wrapper">
                <div class="school-info">
                  ${selectedLogoObj}<br/>
                  <strong>${activeSchool.name}</strong><br/>
                  RBD: ${activeSchool.rbd || '10234-8'}<br/>
                  Sostenedor: ${activeSchool.corporation}<br/>
                  Vía: Subvención Escolar Preferencial
                </div>
                
                <div class="ministerial-label" style="text-align: right; font-size: 11px; color:#4B5563;">
                  Documento Electrónico Folio: ZC-${activeStudent.id}-${Date.now().toString().slice(-6)}<br/>
                  Fecha de Firma: ${new Date().toLocaleDateString('es-CL')}
                </div>
                
                <div style="margin-top: 100px;">
                  ${printContent.innerHTML}
                </div>
              </div>
            </div>
            <script>window.print();</script>
          </body>
        </html>
      `);
      printWindow.document.close();
    }
  };

  const handleLogoFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      if (event.target?.result) {
        const base64Url = event.target.result as string;
        setCustomLogoUrl(base64Url);
        setSchoolLogoType('custom');
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-6" id="school-certificates-panel">
      
      {/* activePeriod status alert banner */}
      {(() => {
        const yrNum = Number(selectedPeriod);
        if (isNaN(yrNum)) return null;

        const savedOfficial = localStorage.getItem('official_active_period');
        let presentPeriodNum = 2026;
        if (savedOfficial) {
          presentPeriodNum = Number(savedOfficial);
        } else {
          try {
            const raw = localStorage.getItem('school_period_parameters');
            if (raw) {
              const parsed = JSON.parse(raw);
              const openPeriods = Object.keys(parsed).filter(yr => parsed[yr]?.status !== 'Cerrado');
              if (openPeriods.length > 0) {
                presentPeriodNum = Number(openPeriods.sort().reverse()[0]);
              }
            }
          } catch (e) {}
        }

        let pLabel = "";
        let pDesc = "";
        let pToneClass = "";
        let pIconStr = "";
        if (yrNum === presentPeriodNum) {
          pLabel = `Emisión de Certificados Año Escolar Activo (${presentPeriodNum})`;
          pDesc = `Los certificados, informes de notas y actas se emitirán de forma regular y con validez digital para el presente año escolar unificado ${presentPeriodNum}.`;
          pToneClass = "bg-indigo-50 border-indigo-200 text-indigo-900";
          pIconStr = "🏛️";
        } else if (yrNum > presentPeriodNum) {
          pLabel = `Certificados Año Siguiente: ${selectedPeriod}`;
          pDesc = `Está emitiendo certificados de matrícula anticipada y/o alumno regular predictivos correspondientes al año escolar futuro ${selectedPeriod}, usando datos proyectados.`;
          pToneClass = "bg-emerald-50 border-emerald-350 text-emerald-950 ring-2 ring-emerald-100";
          pIconStr = "🚀";
        } else {
          pLabel = `Expedientes y Certificados Históricos de Archivo: ${selectedPeriod}`;
          pDesc = `Usted está visualizando y emitiendo certificados históricos retroactivos de asistencia, notas o conducta para alumnos registrados en el año anterior ${selectedPeriod}.`;
          pToneClass = "bg-slate-50 border-slate-300 text-slate-900";
          pIconStr = "📂";
        }

        return (
          <div className="p-4 rounded-2xl border flex gap-3.5 items-start text-xs leading-normal animate-fade-in bg-white" style={{ borderColor: yrNum === presentPeriodNum ? '#c7d2fe' : yrNum > presentPeriodNum ? '#86efac' : '#cbd5e1' }}>
            <span className="text-xl shrink-0 select-none">{pIconStr}</span>
            <div className="space-y-0.5 text-left text-slate-800">
              <strong className="text-sm font-black block" style={{ color: yrNum === presentPeriodNum ? '#3730a3' : yrNum > presentPeriodNum ? '#064e3b' : '#334155' }}>{pLabel}</strong>
              <p className="text-[11.5px] opacity-90">{pDesc}</p>
            </div>
          </div>
        );
      })()}

      {/* Dynamic Turnaround policy banner */}
      <div className="bg-slate-100 border border-violet-200 border-l-4 border-l-violet-600 text-slate-800 p-5 rounded-2xl shadow-xs text-left flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="space-y-1 max-w-2xl">
          <div className="flex items-center gap-2">
            <span className="text-[10px] uppercase font-black px-2.5 py-0.5 bg-indigo-50 text-indigo-700 border border-indigo-200 rounded-full inline-block">
              Módulo de Solicitudes y Envíos Oficiales (Secretaría)
            </span>
            <span className="text-[10px] uppercase font-bold px-2 py-0.5 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-md inline-block">
              Plazo Máximo: 2 Días Hábiles
            </span>
          </div>
          <h2 className="text-lg md:text-xl font-black tracking-tight flex items-center gap-2 text-slate-900">
            <FileCheck className="w-5 h-5 text-indigo-600" /> Certificados y Expedientes de Alumnos
          </h2>
          <p className="text-slate-600 text-[11px] leading-relaxed">
            Gestión documental integrada bajo estándares ministeriales y de la Superintendencia de Educación de Chile. Es obligatorio el dossier de matrícula digital para regularizar los certificados.
          </p>
        </div>
        
        {activeRole === 'Estudiante' && (
          <div className="bg-slate-200/50 border border-slate-300 p-3 rounded-xl max-w-xs text-xs text-left text-slate-700">
            <span className="font-extrabold text-amber-700 block mb-1">📢 Política Directa Estudiantes</span>
            <p className="text-[10.5px] text-slate-600">
              No se permite la impresión directa. Solicita tu documento y secretaría lo firmará y despachará en menos de <strong>48 horas hábiles</strong>.
            </p>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        
        {/* Left Side: Student Selection and Parameters Forms */}
        <div className="xl:col-span-7 space-y-6">
          
          {/* Card A: Search and Choose Student */}
          {activeRole === 'Estudiante' ? (
            <div className="bg-slate-50 rounded-2xl p-6 shadow-xs text-slate-800 text-left space-y-4 border border-slate-200">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-slate-200 text-slate-700 flex items-center justify-center font-extrabold text-lg shrink-0 border border-slate-300 select-none">
                  🎓
                </div>
                <div>
                  <span className="text-[9.5px] text-indigo-700 font-extrabold uppercase tracking-widest block bg-indigo-50 px-2.5 py-0.5 rounded-full w-max border border-indigo-150">
                    Expediente Estudiante Vigente
                  </span>
                  <h3 className="font-extrabold text-sm tracking-tight leading-tight mt-1 text-slate-900">{activeStudent?.studentName || 'Estudiante'}</h3>
                  <span className="font-mono text-[11px] text-slate-500 block mt-0.5">
                    RUN: {activeStudent?.rut} • RBD: {activeSchool.rbd} • Curso: {activeStudent?.grade || 'Cursando'}
                  </span>
                </div>
              </div>
              
              <div className="border-t border-slate-200 pt-3 text-[11px] text-slate-600 leading-relaxed space-y-1.5 font-sans">
                <div className="flex justify-between border-b border-slate-150 pb-1">
                  <span>Asistencia Oficial:</span>
                  <span className="font-bold text-indigo-600 font-mono">{activeStudent?.asistenciaPorcentaje ?? 95}%</span>
                </div>
                <div className="flex justify-between border-b border-slate-150 pb-1">
                  <span>Inasistencias:</span>
                  <span className="font-bold text-indigo-600 font-mono">{activeStudent?.inasistenciasDias ?? 4} Días</span>
                </div>
                <div className="flex justify-between select-all leading-tight">
                  <span>Correo Despacho:</span>
                  <span className="font-semibold text-slate-700">{activeStudent?.email || `${activeStudent?.id.toLowerCase()}@colegio.cl`}</span>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs text-left">
              <h3 className="font-extrabold text-slate-800 text-xs mb-3 uppercase tracking-wider flex items-center gap-1.5">
                <Search className="w-4 h-4 text-indigo-600" /> Búsqueda de Alumno
              </h3>
              
              <div className="relative mb-3">
                <input 
                  type="text" 
                  placeholder="Buscar alumno por RUT, RUN o Nombre..." 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full text-xs p-3 pl-10 border border-slate-200 rounded-xl focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 bg-slate-50 transition-all font-medium"
                />
                <Search className="absolute left-3.5 top-3.5 text-slate-400 w-4 h-4" />
              </div>

              {/* Quick Matching list or dropdown */}
              <div className="max-h-40 overflow-y-auto border border-slate-100 rounded-xl divide-y divide-slate-50">
                {filteredStudents.length === 0 ? (
                  <div className="p-3 text-xs text-slate-450 italic text-center">No se encontraron estudiantes en los libros de matrícula.</div>
                ) : (
                  filteredStudents.map(student => (
                    <button
                      key={student.id}
                      onClick={() => {
                        setSelectedStudentId(student.id);
                        setSearchQuery('');
                      }}
                      className={`w-full p-2.5 text-xs text-left font-medium flex items-center justify-between transition-colors ${
                        selectedStudentId === student.id 
                          ? 'bg-indigo-50 text-indigo-900 border-l-4 border-indigo-600 font-extrabold' 
                          : 'text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] bg-slate-100 text-slate-600 rounded px-1.5 py-0.5">{student.grade || 'Sin Curso'}</span>
                        <span>{student.studentName}</span>
                      </div>
                      <span className="font-mono text-[10px] text-slate-450">{student.rut}</span>
                    </button>
                  ))
                )}
              </div>
            </div>
          )}

          {/* Core admin action tables if not Student */}
          {activeRole !== 'Estudiante' && (
            <>
              {/* Tab: Solicitude list and backlog */}
              <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs text-left">
                <div className="flex items-center justify-between border-b border-slate-100 pb-2.5 mb-3">
                  <div>
                    <h3 className="font-extrabold text-slate-800 text-xs uppercase tracking-wider flex items-center gap-1.5">
                      <Clock className="w-4 h-4 text-amber-500" /> Solicitudes Pendientes de Estudiantes
                    </h3>
                    <p className="text-[10.5px] text-slate-500 mt-0.5">Firmas atrasadas deben procesarse en máximo 48 hrs hábiles (Plazo Inapelable).</p>
                  </div>
                  <span className="bg-amber-100 text-amber-800 text-[10px] font-bold px-2 py-0.5 rounded-full">
                    {requestsList.filter(r => r.status === 'Pendiente').length} Esperando
                  </span>
                </div>

                <div className="space-y-2 max-h-56 overflow-y-auto">
                  {requestsList.filter(r => r.status === 'Pendiente').length === 0 ? (
                    <div className="p-4 rounded-xl border border-dashed border-slate-200 text-center text-slate-400 italic text-xs">
                      No hay solicitudes pendientes en este momento. Todas las firmas de matrícula están al día.
                    </div>
                  ) : (
                    requestsList.filter(r => r.status === 'Pendiente').map(req => (
                      <div key={req.id} className="p-3 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-2">
                        <div className="space-y-0.5">
                          <div className="flex items-center gap-1.5">
                            <span className="font-extrabold text-slate-900 text-xs">{req.studentName}</span>
                            <span className="text-[9px] bg-indigo-100 text-indigo-800 rounded px-1">{req.grade}</span>
                          </div>
                          <p className="text-[10.5px] text-slate-500">
                            Tipo: <span className="font-semibold text-slate-700 capitalize">{req.certType.replace('_', ' ')}</span> | Solicitado: <span className="font-semibold">{req.date}</span>
                          </p>
                          <p className="text-[10px] font-mono font-bold text-rose-500 flex items-center gap-1">
                            ⚠️ Plazo Expiración: {req.limitDate} (48 hrs)
                          </p>
                        </div>
                        <div className="flex gap-1">
                          <button
                            type="button"
                            onClick={() => handleProcessAndSendRequest(req)}
                            className="bg-indigo-650 hover:bg-indigo-700 text-white font-extrabold text-[10px] px-2.5 py-1.5 rounded-lg flex items-center gap-1 cursor-pointer transition-all"
                          >
                            <Mail className="w-3.5 h-3.5" /> Firmar y Despachar Correo
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Tab: Issued Documents History */}
              <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs text-left">
                <div className="flex items-center justify-between border-b border-slate-100 pb-2.5 mb-3">
                  <div>
                    <h3 className="font-extrabold text-slate-800 text-xs uppercase tracking-wider flex items-center gap-1.5">
                      <History className="w-4 h-4 text-indigo-600" /> Historial de Documentos Enviados al Alumno
                    </h3>
                    <p className="text-[10.5px] text-slate-450 mt-0.5">Bitácora oficial de folios despachados en línea con firmas certificadas.</p>
                  </div>
                </div>

                <div className="space-y-2 max-h-48 overflow-y-auto">
                  {sentHistory.length === 0 ? (
                    <div className="p-3 text-center italic text-xs text-slate-400">Ningún documento enviado todavía.</div>
                  ) : (
                    sentHistory.map((hist) => (
                      <div key={hist.id} className="p-2 bg-white rounded-lg border border-slate-100 flex items-center justify-between text-xs hover:bg-slate-50">
                        <div>
                          <div className="flex items-center gap-1">
                            <span className="font-bold text-slate-800">{hist.studentName}</span>
                            <span className="text-[9.5px] bg-slate-100 text-slate-500 px-1 py-0.2 rounded font-mono uppercase">{hist.certType}</span>
                          </div>
                          <span className="text-[10.5px] text-slate-400 block mt-0.5">Correo: {hist.email} | Enviado: {hist.sentDate}</span>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => handlePrintHistoricalDoc(hist)}
                            className="px-2 py-1 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 text-indigo-700 font-extrabold text-[10.5px] rounded-md transition-all flex items-center gap-1 cursor-pointer select-none active:scale-95"
                            title="Descargar este documento emitido"
                          >
                            <Download className="w-3 h-3 text-indigo-600" />
                            <span>Descargar</span>
                          </button>
                          <span className="text-[10px] font-mono bg-emerald-50 text-emerald-700 font-bold px-2 py-0.5 rounded border border-emerald-200 flex items-center gap-1">
                            <CheckCircle className="w-3 h-3 text-emerald-500" /> Folio: {hist.verifiedCode}
                          </span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Tab: Dynamic Configuration UI (Templates & Logos) */}
              <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs text-left space-y-4">
                <div className="border-b border-slate-100 pb-2">
                  <h3 className="font-extrabold text-slate-800 text-xs uppercase tracking-wider flex items-center gap-1.5">
                    <Sliders className="w-4 h-4 text-emerald-600" /> Personalización y Editor de Textos de Plantillas
                  </h3>
                  <p className="text-[10.5px] text-slate-500 mt-0.5">Permite editar e incorporar logo de forma flexible y modificar párrafos vigentes.</p>
                </div>

                {/* Logo Editor Node */}
                <div className="p-3 bg-slate-50 border border-slate-100 rounded-xl space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold text-slate-600 uppercase block">1. Personalizar Logo e Insignia Escolar</span>
                    {customLogoUrl && (
                      <button
                        type="button"
                        onClick={() => {
                          setCustomLogoUrl('');
                          setSchoolLogoType('custom');
                        }}
                        className="text-[9px] hover:underline font-extrabold text-red-650 cursor-pointer"
                      >
                        ✕ Quitar Logo
                      </button>
                    )}
                  </div>

                  {customLogoUrl ? (
                    <div className="flex items-center gap-3 p-2 bg-white rounded-lg border border-slate-200">
                      <img 
                        src={customLogoUrl} 
                        alt="Previsualización de Logo" 
                        className="h-10 w-10 object-contain rounded border bg-slate-50"
                        referrerPolicy="no-referrer"
                        onError={(e) => {
                          (e.target as any).src = "https://images.unsplash.com/photo-1546410531-bb4caa6b424d?w=80&fit=crop&q=80";
                        }}
                      />
                      <div>
                        <span className="text-[10.5px] font-black text-slate-800 block">✓ Logo Activo Cargado</span>
                        <span className="text-[9px] text-slate-400 block break-all truncate max-w-[200px]">
                          {customLogoUrl.startsWith('data:') ? 'Archivo local codificado' : customLogoUrl}
                        </span>
                      </div>
                    </div>
                  ) : (
                    <div className="bg-white p-3 border border-dashed border-slate-250 rounded-lg text-center text-[10px] text-slate-500">
                      No se ha cargado un logo personalizado. Se usará el identificador estándar ZenClass.
                    </div>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
                    <div>
                      <label className="block mb-1 text-[10px] font-bold text-slate-600 uppercase">Subir archivo de logo (.png, .jpg) *</label>
                      <input 
                        type="file" 
                        accept="image/*"
                        onChange={handleLogoFileUpload}
                        id="logo-image-file-input"
                        className="w-full text-[10px] text-slate-500 file:mr-2 file:py-1.5 file:px-3 file:rounded-md file:border-0 file:text-[10px] file:font-semibold file:bg-indigo-550 file:text-white file:cursor-pointer"
                      />
                    </div>
                    <div>
                      <label className="block mb-1 text-[10px] font-bold text-slate-600 uppercase">o ingresar URL de imagen *</label>
                      <input 
                        type="url" 
                        value={customLogoUrl}
                        onChange={(e) => {
                          setCustomLogoUrl(e.target.value);
                          setSchoolLogoType('custom');
                        }}
                        placeholder="https://colegio.cl/logo.png"
                        className="w-full text-[11px] p-2 border border-slate-200 rounded-lg bg-white"
                      />
                    </div>
                  </div>
                </div>

                {/* Templates Paragraphs editor */}
                <div className="p-3 bg-slate-50 border border-slate-100 rounded-xl space-y-3">
                  <span className="text-[10px] font-bold text-slate-600 uppercase block">2. Editar Cuerpo de Documentos Oficiales</span>
                  
                  <div className="space-y-2">
                    <label className="text-xs text-slate-700 font-bold block">Seleccione el Documento a Modificar:</label>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 text-[10px]">
                      {Object.keys(documentTemplates).map(tmplKey => (
                        <button
                          key={tmplKey}
                          type="button"
                          onClick={() => setActiveCertType(tmplKey as any)}
                          className={`p-1.5 rounded-lg border font-bold capitalize transition-all ${activeCertType === tmplKey ? 'bg-slate-900 text-white' : 'bg-white text-slate-600 hover:bg-slate-100'}`}
                        >
                          {tmplKey.replace('_', ' ')}
                        </button>
                      ))}
                    </div>

                    <div className="space-y-1 pt-2">
                      <label className="text-[10.5px] text-slate-600 font-bold block capitalize">Texto de Introducción y Cuerpo - {activeCertType.replace('_',' ')}:</label>
                      <textarea
                        rows={4}
                        value={documentTemplates[activeCertType]}
                        onChange={(e) => {
                          const val = e.target.value;
                          setDocumentTemplates(prev => ({
                            ...prev,
                            [activeCertType]: val
                          }));
                        }}
                        className="w-full p-2.5 text-xs text-slate-800 border border-slate-200 rounded-xl bg-white focus:ring-1 focus:ring-indigo-500 font-sans leading-relaxed"
                        placeholder="Escriba el párrafo adaptado..."
                      />
                      <button
                        type="button"
                        onClick={() => {
                          alert('✓ ¡Párrafo de plantilla escolar actualizado y guardado correctamente!');
                        }}
                        className="bg-slate-900 hover:bg-slate-800 text-white font-bold px-3 py-1.5 text-[11px] rounded-lg cursor-pointer flex items-center justify-center gap-1 mt-1 font-sans"
                      >
                        <Save className="w-3.5 h-3.5" /> Guardar Texto Editado
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}

          {activeStudent ? (
            <>
              {/* Card B: Expeditious File Upload of Registration Docs (Only school staff) */}
              {activeRole !== 'Estudiante' && (
                <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs text-left">
                  <div className="flex justify-between items-start mb-3 border-b border-slate-100 pb-2.5">
                    <div>
                      <h3 className="font-extrabold text-slate-800 text-xs uppercase tracking-wider flex items-center gap-1.5">
                        <Upload className="w-4 h-4 text-emerald-600" /> Respaldos Escolares de Matrícula (Expediente)
                      </h3>
                      <p className="text-[11px] text-slate-450 mt-1">Sube copias de respaldo requeridas por la Superintendencia.</p>
                    </div>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${allMandatoryUploaded ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}`}>
                      {allMandatoryUploaded ? '✓ Expediente Completo' : '⚠️ Dossier Incompleto'}
                    </span>
                  </div>

                  <form onSubmit={handleAddFile} className="grid grid-cols-1 md:grid-cols-12 gap-3 mb-4 bg-slate-50 p-3 rounded-xl border border-slate-100">
                    <div className="md:col-span-4 space-y-1">
                      <label className="text-[10px] font-extrabold text-slate-600 uppercase block">Tipo de Copia</label>
                      <select 
                        value={uploadType} 
                        onChange={(e) => setUploadType(e.target.value as any)}
                        className="w-full text-xs p-2 border border-slate-200 rounded-lg bg-white cursor-pointer"
                      >
                        {FILE_TYPES.map(f => (
                          <option key={f.value} value={f.value}>{f.label}</option>
                        ))}
                      </select>
                    </div>

                    <div className="md:col-span-4 space-y-1">
                      <label className="text-[10px] font-extrabold text-slate-600 uppercase block">Nombre de Archivo</label>
                      <input 
                        type="text" 
                        placeholder="Ej: Nacido Francisca" 
                        required
                        value={uploadCustomName}
                        onChange={(e) => setUploadCustomName(e.target.value)}
                        className="w-full text-xs p-2 border border-slate-200 rounded-lg bg-white"
                      />
                    </div>

                    <div className="md:col-span-2 space-y-1">
                      <label className="text-[10px] font-extrabold text-slate-600 uppercase block">Periodo</label>
                      <input 
                        type="text" 
                        placeholder="Ej: 2026" 
                        required
                        value={uploadPeriod}
                        onChange={(e) => setUploadPeriod(e.target.value)}
                        className="w-full text-xs p-2 border border-slate-200 rounded-lg bg-white"
                      />
                    </div>

                    <div className="md:col-span-2 flex items-end">
                      <button 
                        type="submit"
                        className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold p-2 text-xs rounded-lg transition-colors cursor-pointer text-center"
                      >
                        Adjuntar
                      </button>
                    </div>
                  </form>

                  {/* Grid checklist of mandatory documentation status */}
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 mb-4 text-[10.5px]">
                    {FILE_TYPES.map(t => {
                      const hasFile = filesCheckStatus[t.value as keyof typeof filesCheckStatus];
                      return (
                        <div key={t.value} className={`p-2 rounded-lg border text-center ${hasFile ? 'bg-emerald-50 border-emerald-200 text-emerald-800 font-bold' : 'bg-slate-50 border-slate-200 text-slate-400'}`}>
                          <span className="font-extrabold uppercase text-[8px] block">{t.value}</span>
                          <span className="mt-1 block font-semibold text-[10px]">{hasFile ? '✓ Subido' : '❌ Pendiente'}</span>
                        </div>
                      );
                    })}
                  </div>

                  {/* List of currently uploaded files */}
                  {uploadedFiles.length === 0 ? (
                    <div className="p-3 bg-amber-50 text-amber-900 border border-amber-100 rounded-xl text-xs flex items-center gap-2">
                      <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0" />
                      El estudiante no registra archivos vigentes. Cargue Nacimiento o Estudio para regularizar expedientes.
                    </div>
                  ) : (
                    <div className="space-y-1.5">
                      <span className="text-[10.5px] font-extrabold text-slate-500 block">Archivos Digitales en el Expediente ({uploadedFiles.length})</span>
                      <div className="divide-y divide-slate-100 border border-slate-100 rounded-lg overflow-hidden">
                        {uploadedFiles.map(file => (
                          <div key={file.id} className="p-2.5 bg-white text-xs flex items-center justify-between text-slate-700 hover:bg-slate-50">
                            <div>
                              <span className="font-bold text-slate-800 block text-[11px]">{file.customName}</span>
                              <span className="text-[10px] text-slate-450">Tipo: {file.type} | Periodo: {file.period} | Cargado: {file.uploadedAt}</span>
                            </div>
                            <div className="flex items-center gap-1.5">
                              <span className="text-[9px] font-mono text-slate-400 bg-slate-100 px-1.5 py-0.5 rounded flex items-center gap-1">
                                <ShieldCheck className="w-3 h-3 text-emerald-500" /> Respaldo Verificado
                              </span>
                              <button 
                                onClick={() => handleRemoveFile(file.id)}
                                className="text-rose-500 hover:bg-rose-50 p-1 rounded-lg transition-colors cursor-pointer"
                                title="Eliminar documento"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Card C: Ficha parameters correction & supplements needed for certifications (Only staff) */}
              {activeRole !== 'Estudiante' && (
                <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs text-left">
                  <div className="flex justify-between items-center mb-4 border-b border-slate-100 pb-2">
                    <h3 className="font-extrabold text-slate-800 text-xs uppercase tracking-wider flex items-center gap-1.5">
                      <Save className="w-4 h-4 text-indigo-600" /> Corregir Datos de Asistencia y Apoderados
                    </h3>
                    <button
                      onClick={handleSaveStudentData}
                      className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-3 py-1 text-xs rounded-lg flex items-center gap-1.5 cursor-pointer transition-colors shadow-2xs"
                    >
                      <Save className="w-3.5 h-3.5" /> Guardar Ficha
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Attendance parameters block */}
                    <div className="p-4 bg-slate-50 rounded-xl border border-slate-100 space-y-3">
                      <h4 className="font-bold text-slate-800 text-xs">📊 Rendimiento de Asistencia</h4>
                      <div className="grid grid-cols-2 gap-2 text-xs">
                        <div>
                          <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Porcentaje Asistencia</label>
                          <input 
                            type="number" 
                            min="0" max="100" step="0.1"
                            value={asistencia} 
                            onChange={(e) => setAsistencia(Number(e.target.value))}
                            className="w-full p-2 border border-slate-200 rounded-lg bg-white text-xs font-semibold"
                          />
                        </div>
                        <div>
                          <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Días de Inasistencias</label>
                          <input 
                            type="number" 
                            min="0" max="100"
                            value={inasistencias} 
                            onChange={(e) => setInasistencias(Number(e.target.value))}
                            className="w-full p-2 border border-slate-200 rounded-lg bg-white text-xs font-semibold"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Apoderados details block */}
                    <div className="p-4 bg-slate-50 rounded-xl border border-slate-100 space-y-3">
                      <h4 className="font-bold text-slate-800 text-xs">👥 Contacto Apoderado</h4>
                      <div className="space-y-1.5 text-xs text-left">
                        <div>
                          <label className="text-[9px] text-slate-450 uppercase block">Nombre Apoderado Titular</label>
                          <input 
                            type="text" 
                            value={tutorName} 
                            onChange={(e) => setTutorName(e.target.value)}
                            className="w-full p-1.5 border border-slate-200 rounded-lg bg-white text-xs"
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className="text-[9px] text-slate-450 uppercase block">RUT Titular</label>
                            <input 
                              type="text" 
                              value={tutorRut} 
                              onChange={(e) => setTutorRut(e.target.value)}
                              className="w-full p-1.5 border border-slate-200 rounded-lg bg-white text-xs font-mono"
                            />
                          </div>
                          <div>
                            <label className="text-[9px] text-slate-450 uppercase block">Fono Titular</label>
                            <input 
                              type="text" 
                              value={tutorPhone} 
                              onChange={(e) => setTutorPhone(e.target.value)}
                              className="w-full p-1.5 border border-slate-200 rounded-lg bg-white text-xs"
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Grades / GPA editing block */}
                  <div className="p-4 bg-slate-50 rounded-xl border border-slate-100 space-y-3 mt-4">
                    <h4 className="font-bold text-slate-800 text-xs flex justify-between">
                      <span>📚 Calificaciones en Registro Escolar</span>
                      <span className="text-indigo-650 font-extrabold bg-indigo-50 px-2 py-0.5 rounded text-[11px]">Promedio General: {gpa}</span>
                    </h4>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                      {Object.entries(grades).map(([subj, score]) => (
                        <div key={subj} className="bg-white p-2 rounded-lg border border-slate-250 flex flex-col justify-between">
                          <span className="text-[9px] font-semibold text-slate-500 leading-tight block mb-1 h-7 truncate" title={subj}>{subj}</span>
                          <input 
                            type="number" 
                            min="1" max="7" step="0.1"
                            value={score} 
                            onChange={(e) => {
                              const val = Number(e.target.value);
                              setGrades(prev => ({ ...prev, [subj]: val }));
                            }}
                            className="w-full text-xs p-1 bg-slate-50 border border-slate-200 rounded text-center font-bold"
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </>
          ) : activeRole === 'Estudiante' ? null : (
            <div className="bg-amber-50 rounded-2xl border border-amber-200 p-8 text-center text-amber-900 space-y-3">
              <UserCheck2 className="w-10 h-10 mx-auto text-amber-500 animate-pulse" />
              <div className="text-sm font-extrabold">Por favor elija un estudiante para desplegar el expediente</div>
              <p className="text-xs text-slate-600 max-w-sm mx-auto">
                Seleccione un alumno arriba en el buscador de la red ZenClass para cargar su ficha oficial, habilitar la edición de notas, cargar copias físicas y previsualizar certificados ministeriales de traslado o asistencia.
              </p>
            </div>
          )}
        </div>

        {/* Right Side: Virtual Interactive Certification Viewer with dynamic printing layout */}
        <div className="xl:col-span-5">
          <div className="bg-slate-900 text-white rounded-2xl shadow-xl overflow-hidden text-left flex flex-col sticky top-4 border border-slate-800 h-[calc(100vh-220px)] min-h-[550px]" id="certificate-preview-card">
            
            {/* Header Controller */}
            <div className="p-4 bg-slate-950 border-b border-slate-800 flex items-center justify-between">
              <div>
                <span className="text-[10px] text-indigo-400 font-extrabold uppercase tracking-wider block">Previsualización de Documento</span>
                <span className="text-[11px] text-slate-300 font-mono">Formato Ministerial Chile</span>
              </div>
              
              {/* Only Allow administrative roles (Not students) to directly print/issue */}
              {activeRole !== 'Estudiante' ? (
                <button
                  disabled={!activeStudent}
                  onClick={handlePrintCertificate}
                  className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 text-white font-extrabold px-3 py-2 text-xs rounded-xl flex items-center gap-1.5 cursor-pointer transition-colors"
                >
                  <Printer className="w-4 h-4" /> Emitir PDF
                </button>
              ) : (
                <span className="text-[10px] font-bold px-2.5 py-1 bg-slate-800 border border-slate-700 rounded-lg text-amber-300">
                  Firma Certificada Requiere Secretaría
                </span>
              )}
            </div>

            {/* Selector of Certificate of Choice */}
            <div className="p-2 bg-slate-850 border-b border-slate-800 grid grid-cols-3 gap-1 text-[10px] leading-tight font-extrabold text-center select-none shrink-0">
              <button 
                onClick={() => setActiveCertType('alumno_regular')}
                className={`p-1.5 rounded transition-all cursor-pointer ${activeCertType === 'alumno_regular' ? 'bg-indigo-600 text-white' : 'bg-slate-900 text-slate-400 hover:text-white'}`}
              >
                Alumno Regular
              </button>
              <button 
                onClick={() => setActiveCertType('matricula')}
                className={`p-1.5 rounded transition-all cursor-pointer ${activeCertType === 'matricula' ? 'bg-indigo-600 text-white' : 'bg-slate-900 text-slate-400 hover:text-white'}`}
              >
                Matrícula
              </button>
              <button 
                onClick={() => setActiveCertType('asistencia')}
                className={`p-1.5 rounded transition-all cursor-pointer ${activeCertType === 'asistencia' ? 'bg-indigo-600 text-white' : 'bg-slate-900 text-slate-400 hover:text-white'}`}
              >
                Asistencia
              </button>
              <button 
                onClick={() => setActiveCertType('inasistencia')}
                className={`p-1.5 rounded transition-all cursor-pointer ${activeCertType === 'inasistencia' ? 'bg-indigo-600 text-white' : 'bg-slate-900 text-slate-400 hover:text-white'}`}
              >
                Inasistencias
              </button>
              <button 
                onClick={() => setActiveCertType('apoderado')}
                className={`p-1.5 rounded transition-all cursor-pointer ${activeCertType === 'apoderado' ? 'bg-indigo-600 text-white' : 'bg-slate-900 text-slate-400 hover:text-white'}`}
              >
                Apoderados
              </button>
              <button 
                onClick={() => setActiveCertType('notas')}
                className={`p-1.5 rounded transition-all cursor-pointer ${activeCertType === 'notas' ? 'bg-indigo-600 text-white' : 'bg-slate-900 text-slate-400 hover:text-white'}`}
              >
                Notasparciales
              </button>
            </div>

            {/* Report visual representation body */}
            <div className="flex-1 overflow-y-auto bg-slate-950 p-4 flex flex-col justify-between items-center">
              
              {activeStudent ? (
                <div className="w-full flex-1 flex flex-col justify-between">
                  <div 
                    className="bg-white text-slate-800 p-6 rounded-lg shadow-2xl w-full text-xs font-serif leading-relaxed border-2 border-slate-300 relative select-all my-2" 
                    id="printable-certificate-area"
                  >
                    {/* Digital Signature watermark effect inside preview */}
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 -rotate-45 text-[35px] font-black text-slate-100 tracking-widest opacity-25 uppercase pointer-events-none z-0">
                      ZENCLASS CERTIFICADOS
                    </div>

                    <div className="relative z-10 space-y-4">
                      {/* Logo header displaying configured logo symbol / custom URL image */}
                      <div className="border-b border-slate-200 pb-3 text-center font-sans flex items-center justify-between">
                        {renderLogoOnDocument()}
                        <div className="text-right">
                          <span className="font-extrabold block text-slate-900 text-[10.5px] uppercase">{activeSchool.name}</span>
                          <span className="text-[9px] text-slate-500 block">RBD: {activeSchool.rbd || '10234-8'} | Sostenedor: {activeSchool.corporation}</span>
                        </div>
                      </div>

                      {/* Certificate Specific Layout */}
                      {activeCertType === 'alumno_regular' && (
                        <div className="space-y-3">
                          <div className="text-center font-bold text-xs tracking-wide text-indigo-900 uppercase border-y border-slate-100 py-1 font-sans">
                            CERTIFICADO DE ALUMNO REGULAR
                          </div>
                          
                          <p className="text-justify indent-6 text-[10.5px] leading-relaxed whitespace-pre-wrap">
                            {documentTemplates.alumno_regular}
                          </p>

                          <div className="mt-3 p-3 bg-slate-50 rounded-lg border border-slate-150 space-y-1 font-sans text-[10px]">
                            <div><strong>Nombre del Alumno:</strong> {activeStudent.studentName}</div>
                            <div><strong>RUT / RUN:</strong> <span className="font-mono">{activeStudent.rut}</span></div>
                            <div><strong>Curso / Nivel:</strong> {activeStudent.grade || 'Primer Nivel'}</div>
                            <div><strong>Estado Matrícula:</strong> Vigente Activa (Periodo Lectivo {selectedPeriod})</div>
                            <div><strong>Apoderado Vigente:</strong> {activeStudent.tutorName || 'No Registrado'} ({activeStudent.tutorRut || 'Sin RUT'})</div>
                          </div>
                        </div>
                      )}

                      {activeCertType === 'matricula' && (
                        <div className="space-y-3">
                          <div className="text-center font-bold text-xs tracking-wide text-indigo-900 uppercase border-y border-slate-100 py-1 font-sans">
                            ACTA OFICIAL DE MATRÍCULA
                          </div>
                          
                          <p className="text-justify indent-6 text-[10.5px] leading-relaxed whitespace-pre-wrap">
                            {documentTemplates.matricula}
                          </p>

                          <div className="mt-3 p-3 bg-slate-50 rounded-lg border border-slate-150 space-y-1 font-sans text-[10px]">
                            <div><strong>Nombre Matriculado:</strong> {activeStudent.studentName}</div>
                            <div><strong>RUN Escolar:</strong> <span className="font-mono">{activeStudent.rut}</span></div>
                            <div><strong>Nº Folio General:</strong> Nº {activeStudent.enrollmentNumber || 102}</div>
                            <div><strong>Fecha Incorporación:</strong> {activeStudent.enrollmentDate || `03-03-${selectedPeriod}`}</div>
                            <div><strong>Apoderado Titular:</strong> {activeStudent.tutorName}</div>
                          </div>
                        </div>
                      )}

                      {activeCertType === 'asistencia' && (
                        <div className="space-y-3">
                          <div className="text-center font-bold text-xs tracking-wide text-indigo-900 uppercase border-y border-slate-100 py-1 font-sans">
                            CERTIFICADO GENERAL DE ASISTENCIA
                          </div>
                          
                          <p className="text-justify indent-6 text-[10.5px] leading-relaxed whitespace-pre-wrap">
                            {documentTemplates.asistencia}
                          </p>

                          <div className="mt-3 p-3 bg-indigo-50/50 rounded-lg border border-indigo-100 text-center font-sans space-y-1">
                            <span className="text-[9px] uppercase text-indigo-850 block font-extrabold">Porcentaje de Rendimiento Presencial</span>
                            <span className="text-2xl font-black text-indigo-900 block font-mono">{asistencia}%</span>
                            <span className={`font-bold text-[9px] ${asistencia >= 85 ? 'text-emerald-700' : 'text-rose-600'}`}>
                              {asistencia >= 85 ? '✓ Cumple Promoción Mínima (Exigencia Mineduc 85%)' : '⚠️ Alerta de Repitencia Directa por Asistencia'}
                            </span>
                          </div>
                        </div>
                      )}

                      {activeCertType === 'inasistencia' && (
                        <div className="space-y-3">
                          <div className="text-center font-bold text-xs tracking-wide text-indigo-900 uppercase border-y border-slate-100 py-1 font-sans">
                            INFORME REGULADO DE INASISTENCIAS
                          </div>
                          
                          <p className="text-justify indent-6 text-[10.5px] leading-relaxed whitespace-pre-wrap">
                            {documentTemplates.inasistencia}
                          </p>

                          <div className="grid grid-cols-2 gap-2 text-center font-sans py-2">
                            <div className="p-2 border border-slate-200 rounded-lg bg-slate-50/50">
                              <span className="text-[8.5px] font-bold text-slate-500 uppercase block">Días Ausentes</span>
                              <span className="font-extrabold text-sm block font-mono text-slate-800">{inasistencias} Días Resguardados</span>
                            </div>
                            <div className="p-2 border border-slate-200 rounded-lg bg-slate-50/50">
                              <span className="text-[8.5px] font-bold text-slate-500 uppercase block">Clases de Impacto</span>
                              <span className="font-extrabold text-sm block font-mono text-slate-800">{inasistencias * 6} Clases Aprox</span>
                            </div>
                          </div>
                        </div>
                      )}

                      {activeCertType === 'apoderado' && (
                        <div className="space-y-3">
                          <div className="text-center font-bold text-xs tracking-wide text-indigo-900 uppercase border-y border-slate-100 py-1 font-sans">
                            CERTIFICADO DE APODERADOS Y TUTORES
                          </div>
                          
                          <p className="text-justify indent-6 text-[10.5px] leading-relaxed whitespace-pre-wrap">
                            {documentTemplates.apoderado}
                          </p>

                          <div className="space-y-2 font-sans text-[10px]">
                            <div className="p-2 border-l-4 border-indigo-500 bg-slate-50 rounded-r-lg">
                              <span className="font-bold text-[9px] uppercase tracking-wider block text-indigo-900">Apoderado Titular Legal</span>
                              <div className="flex justify-between font-extrabold text-slate-900">
                                <span>{tutorName || 'No Declarado'}</span>
                                <span className="font-mono">{tutorRut}</span>
                              </div>
                              <span className="text-slate-500 block">Relación: {tutorRel} | Teléfono: {tutorPhone}</span>
                            </div>

                            {tutorSuplenteName && (
                              <div className="p-2 border-l-4 border-slate-400 bg-slate-50 rounded-r-lg">
                                <span className="font-bold text-[9px] uppercase tracking-wider block text-slate-600">Apoderado Suplente Autorizado</span>
                                <div className="flex justify-between font-extrabold text-slate-800">
                                  <span>{tutorSuplenteName}</span>
                                  <span className="font-mono">{tutorSuplenteRut}</span>
                                </div>
                                <span className="text-slate-500 block">Relación: {tutorSuplenteRel || 'Familiar'} | Teléfono: {tutorSuplentePhone}</span>
                              </div>
                            )}
                          </div>
                        </div>
                      )}

                      {activeCertType === 'notas' && (
                        <div className="space-y-3">
                          <div className="text-center font-bold text-xs tracking-wide text-indigo-900 uppercase border-y border-slate-100 py-1 font-sans">
                            RESPALDO CONSOLIDADO DE NOTAS PARCIALES
                          </div>
                          
                          <p className="text-justify indent-6 text-[10.5px] leading-relaxed whitespace-pre-wrap">
                            {documentTemplates.notas}
                          </p>

                          <table className="w-full border-collapse border border-slate-200 text-[10px] font-sans my-2">
                            <thead>
                              <tr className="bg-slate-100 text-slate-800 font-bold">
                                <th className="border border-slate-200 p-1 text-left">Sector / Taller Educacional</th>
                                <th className="border border-slate-200 p-1 text-center w-24">Calificación</th>
                              </tr>
                            </thead>
                            <tbody>
                              {Object.entries(grades).map(([subj, score]) => {
                                const examScore = Number(score);
                                return (
                                  <tr key={subj}>
                                    <td className="border border-slate-200 p-1 text-left font-medium">{subj}</td>
                                    <td className={`border border-slate-200 p-1 text-center font-bold font-mono ${examScore >= 4.0 ? 'text-indigo-705' : 'text-rose-600'}`}>{examScore.toFixed(1)}</td>
                                  </tr>
                                );
                              })}
                              <tr className="bg-slate-50 font-black">
                                <td className="border border-slate-200 p-1 text-left uppercase">PROMEDIO VIGENTE</td>
                                <td className={`border border-slate-200 p-1 text-center font-mono ${Number(gpa) >= 4.0 ? 'text-indigo-900' : 'text-rose-600'}`}>{gpa}</td>
                              </tr>
                            </tbody>
                          </table>
                        </div>
                      )}

                      {/* Official Signature stamp and valid code footer */}
                      <div className="pt-4 border-t border-slate-200 flex justify-between items-center font-sans">
                        <div className="text-[8px] text-slate-450 space-y-0.5 text-left">
                          <span className="font-semibold text-slate-705 block">Firma en custodia digital ZenClass ERP</span>
                          <span>Código Validar: <span className="font-mono font-bold text-indigo-700">ZC-{activeStudent.id}-{Date.now().toString().slice(-6)}</span></span>
                          <span className="block italic text-[7.5px] text-rose-500 font-bold">Plazo oficial de emisión: 2 días hábiles</span>
                        </div>
                        <div className="relative text-center shrink-0">
                          <div className="border border-indigo-500/30 text-indigo-500/40 rounded-full w-12 h-12 flex flex-col items-center justify-center text-[7px] text-center font-extrabold uppercase scale-85 leading-none rotate-12 mx-auto">
                            <span>REGISTRO</span>
                            <span>INTERNO</span>
                            <span>2026</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Student-facing Call to Action: Request from Secretaría */}
                  {activeRole === 'Estudiante' && (
                    <div className="w-full mt-3 p-3.5 bg-indigo-950 border border-indigo-800 rounded-xl text-left space-y-2.5 animate-pulse">
                      <div className="flex items-center gap-2">
                        <Clock className="w-4 h-4 text-amber-400 shrink-0" />
                        <span className="text-xs font-extrabold text-amber-300">Emisión sujeta a Plazo de Entrega (2 días hábiles)</span>
                      </div>
                      <p className="text-[10.5px] text-slate-300 leading-relaxed leading-normal">
                        Al presionar el botón inferior, secretaría del colegio firmará la copia legal y la despachará con código QR a tu correo registrado en un plazo inapelable de 48 horas.
                      </p>
                      
                      <button
                        type="button"
                        onClick={handleStudentSubmitRequest}
                        className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold py-2.5 px-4 rounded-xl text-xs transition-colors cursor-pointer flex items-center justify-center gap-2"
                      >
                        <Mail className="w-4 h-4" /> Solicitar Copia Certificada a Secretaría
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-slate-400 text-xs italic text-center p-8">
                  Ningún expediente cargado en visor digital. Busque un estudiante acima.
                </div>
              )}
            </div>
            
          </div>
        </div>

      </div>
    </div>
  );
}
