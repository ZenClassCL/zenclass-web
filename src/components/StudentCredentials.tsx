import React, { useState, useEffect } from 'react';
import { MineducEnrollmentEntry } from '../types';
import { 
  CreditCard, 
  Upload, 
  Sliders, 
  Printer, 
  Layers, 
  CheckSquare, 
  Square, 
  RefreshCw,
  Search,
  BookOpen,
  Settings,
  Image as ImageIcon,
  Pin,
  Download,
  FileJson,
  FileSpreadsheet,
  Check,
  CheckCircle2,
  Trash2,
  Palette,
  Type,
  Shield,
  SlidersHorizontal,
  Eye,
  X,
  Sparkles,
  Award,
  Save,
  FileUp
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export interface CredentialConfig {
  id: string;
  name: string;
  isDefault?: boolean;
  
  cardOrientation: 'vertical' | 'horizontal';
  institutionTitle: string;
  institutionSubtitle: string;
  schoolColor: string;
  schoolTextSize: string;
  schoolSlogan: string;
  schoolLogo: string;
  
  backReturnInstructions: string;
  emergencyPhone: string;
  schoolWebsite: string;
  schoolPhone: string;
  
  fontFamily: string;
  nameFontSize: number;
  detailsFontSize: number;
  sloganFontSize: number;
  titleFontSize?: number;
  subtitleFontSize?: number;
  textAlignment: 'left' | 'center' | 'right';
  isNameBold: boolean;
  isDetailsBold: boolean;
  isSloganBold: boolean;
  
  logoSize: number;
  logoXOffset: number;
  logoYOffset: number;
  
  cardBorderRadius: number;
  cardStylePreset: 'classic' | 'modern' | 'gradient' | 'minimalist';
  photoFrameStyle: 'rounded' | 'circle' | 'square';
  
  showRutField: boolean;
  showGradeField: boolean;
  showJornadaField: boolean;
  showEnrollmentField: boolean;
  showSloganField: boolean;
  showQrCode: boolean;
  qrCodeSize: number;
  
  showSignature: boolean;
  signatureImage: string;
  signatureLabel: string;
  
  backWatermarkImage: string;
  backImageSize: number;
  backImageOpacity: number;
  backImageXOffset: number;
  backImageYOffset: number;
  backImageStyle: 'center-fit' | 'full-bg';
  
  targetPrinter: 'pvc' | 'sheet';
  duplexPrintMode: 'both-duplex' | 'front-only' | 'back-only' | 'side-by-side';
  sheetColumns: number;
}

const DEFAULT_PRESETS: CredentialConfig[] = [
  {
    id: 'default-pvc-classic',
    name: '📌 PVC Clásico Institucional (Horizontal)',
    cardOrientation: 'horizontal',
    institutionTitle: 'COLEGIO SAN AGUSTÍN',
    institutionSubtitle: 'CREDENCIAL INSTITUCIONAL',
    schoolColor: '#1e293b',
    schoolTextSize: 'text-[12px]',
    schoolSlogan: 'FORMANDO LÍDERES PARA EL FUTURO',
    schoolLogo: '',
    backReturnInstructions: 'Si encuentra esta credencial, por favor devuélvala a la Dirección del Establecimiento o comuníquese a contacto@colegio.cl',
    emergencyPhone: '+56 72 2233 4455 / Fono Emergencia',
    schoolWebsite: 'www.colegiosanagustin.cl',
    schoolPhone: '+56 9 8765 4321',
    fontFamily: 'Outfit',
    nameFontSize: 12,
    detailsFontSize: 8.5,
    sloganFontSize: 7.5,
    textAlignment: 'left',
    isNameBold: true,
    isDetailsBold: false,
    isSloganBold: true,
    logoSize: 26,
    logoXOffset: 0,
    logoYOffset: 0,
    cardBorderRadius: 12,
    cardStylePreset: 'classic',
    photoFrameStyle: 'rounded',
    showRutField: true,
    showGradeField: true,
    showJornadaField: true,
    showEnrollmentField: false,
    showSloganField: true,
    showQrCode: true,
    qrCodeSize: 44,
    showSignature: false,
    signatureImage: '',
    signatureLabel: 'Director General',
    backWatermarkImage: '',
    backImageSize: 70,
    backImageOpacity: 20,
    backImageXOffset: 0,
    backImageYOffset: 0,
    backImageStyle: 'center-fit',
    targetPrinter: 'pvc',
    duplexPrintMode: 'both-duplex',
    sheetColumns: 2
  },
  {
    id: 'default-pvc-modern-vertical',
    name: '⚡ Pase Rápido Moderno (Vertical)',
    cardOrientation: 'vertical',
    institutionTitle: 'COLEGIO SAN AGUSTÍN',
    institutionSubtitle: 'CREDENCIAL DE ACCESO',
    schoolColor: '#4f46e5',
    schoolTextSize: 'text-[13px]',
    schoolSlogan: 'VIRTUS ET SAPIENTIA',
    schoolLogo: '',
    backReturnInstructions: 'Si encuentra esta credencial, por favor devuélvala a la Dirección del Establecimiento o comuníquese a contacto@colegio.cl',
    emergencyPhone: '+56 72 2233 4455 / Fono Emergencia',
    schoolWebsite: 'www.colegiosanagustin.cl',
    schoolPhone: '+56 9 8765 4321',
    fontFamily: 'Space Grotesk',
    nameFontSize: 12.5,
    detailsFontSize: 9,
    sloganFontSize: 8,
    textAlignment: 'center',
    isNameBold: true,
    isDetailsBold: true,
    isSloganBold: true,
    logoSize: 32,
    logoXOffset: 0,
    logoYOffset: 0,
    cardBorderRadius: 14,
    cardStylePreset: 'modern',
    photoFrameStyle: 'circle',
    showRutField: true,
    showGradeField: true,
    showJornadaField: false,
    showEnrollmentField: false,
    showSloganField: true,
    showQrCode: true,
    qrCodeSize: 52,
    showSignature: false,
    signatureImage: '',
    signatureLabel: 'Rectoría',
    backWatermarkImage: '',
    backImageSize: 80,
    backImageOpacity: 15,
    backImageXOffset: 0,
    backImageYOffset: 0,
    backImageStyle: 'center-fit',
    targetPrinter: 'pvc',
    duplexPrintMode: 'front-only',
    sheetColumns: 2
  },
  {
    id: 'default-pvc-premium-gradient',
    name: '🌟 Premium Gradiente (Horizontal, Firma)',
    cardOrientation: 'horizontal',
    institutionTitle: 'COLEGIO SAN AGUSTÍN',
    institutionSubtitle: 'PASAPORTE ESTUDIANTIL',
    schoolColor: '#0f766e',
    schoolTextSize: 'text-[12px]',
    schoolSlogan: 'EXCELENCIA ACADÉMICA Y VALORES',
    schoolLogo: '',
    backReturnInstructions: 'Si encuentra esta credencial, por favor devuélvala a la Dirección del Establecimiento o comuníquese a contacto@colegio.cl',
    emergencyPhone: '+56 72 2233 4455 / Fono Emergencia',
    schoolWebsite: 'www.colegiosanagustin.cl',
    schoolPhone: '+56 9 8765 4321',
    fontFamily: 'Inter',
    nameFontSize: 12,
    detailsFontSize: 8,
    sloganFontSize: 7,
    textAlignment: 'left',
    isNameBold: true,
    isDetailsBold: false,
    isSloganBold: false,
    logoSize: 24,
    logoXOffset: 0,
    logoYOffset: 0,
    cardBorderRadius: 12,
    cardStylePreset: 'gradient',
    photoFrameStyle: 'rounded',
    showRutField: true,
    showGradeField: true,
    showJornadaField: true,
    showEnrollmentField: true,
    showSloganField: true,
    showQrCode: true,
    qrCodeSize: 40,
    showSignature: true,
    signatureImage: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="30" viewBox="0 0 100 30"><path d="M10,20 Q30,10 50,20 T90,10" fill="none" stroke="black" stroke-width="1.5"/></svg>',
    signatureLabel: 'Dirección de Estudios',
    backWatermarkImage: '',
    backImageSize: 75,
    backImageOpacity: 30,
    backImageXOffset: 0,
    backImageYOffset: 0,
    backImageStyle: 'center-fit',
    targetPrinter: 'pvc',
    duplexPrintMode: 'both-duplex',
    sheetColumns: 2
  },
  {
    id: 'default-sheet-pvc-grilla',
    name: '🖨️ Impresión Carta (Grilla 2x4)',
    cardOrientation: 'horizontal',
    institutionTitle: 'COLEGIO SAN AGUSTÍN',
    institutionSubtitle: 'CREDENCIAL INSTITUCIONAL',
    schoolColor: '#be123c',
    schoolTextSize: 'text-[12px]',
    schoolSlogan: 'FORMANDO LÍDERES PARA EL FUTURO',
    schoolLogo: '',
    backReturnInstructions: 'Si encuentra esta credencial, por favor devuélvala a la Dirección del Establecimiento o comuníquese a contacto@colegio.cl',
    emergencyPhone: '+56 72 2233 4455 / Fono Emergencia',
    schoolWebsite: 'www.colegiosanagustin.cl',
    schoolPhone: '+56 9 8765 4321',
    fontFamily: 'Outfit',
    nameFontSize: 12,
    detailsFontSize: 8.5,
    sloganFontSize: 7.5,
    textAlignment: 'left',
    isNameBold: true,
    isDetailsBold: false,
    isSloganBold: true,
    logoSize: 26,
    logoXOffset: 0,
    logoYOffset: 0,
    cardBorderRadius: 10,
    cardStylePreset: 'classic',
    photoFrameStyle: 'rounded',
    showRutField: true,
    showGradeField: true,
    showJornadaField: true,
    showEnrollmentField: false,
    showSloganField: true,
    showQrCode: true,
    qrCodeSize: 44,
    showSignature: false,
    signatureImage: '',
    signatureLabel: 'Director General',
    backWatermarkImage: '',
    backImageSize: 70,
    backImageOpacity: 20,
    backImageXOffset: 0,
    backImageYOffset: 0,
    backImageStyle: 'center-fit',
    targetPrinter: 'sheet',
    duplexPrintMode: 'side-by-side',
    sheetColumns: 2
  }
];

interface StudentCredentialsProps {
  schoolName: string;
  enrollmentList: MineducEnrollmentEntry[];
  schoolColor: string;
  setSchoolColor: (color: string) => void;
  schoolTextSize: string;
  setSchoolTextSize: (size: string) => void;
  schoolSlogan: string;
  setSchoolSlogan: (slogan: string) => void;
  schoolLogo: string;
  setSchoolLogo: (logoUrl: string) => void;
  activeRole?: string;
  activeStudentId?: string;
}

export default function StudentCredentials({
  schoolName,
  enrollmentList,
  schoolColor,
  setSchoolColor,
  schoolTextSize,
  setSchoolTextSize,
  schoolSlogan,
  setSchoolSlogan,
  schoolLogo,
  setSchoolLogo,
  activeRole,
  activeStudentId
}: StudentCredentialsProps) {
  
  // Design state
  const [cardOrientation, setCardOrientation] = useState<'vertical' | 'horizontal'>('horizontal');
  const [activeSide, setActiveSide] = useState<'front' | 'back'>('front');
  const [selectedStudentId, setSelectedStudentId] = useState<string>('');
  
  // Custom presets states
  const [customPresets, setCustomPresets] = useState<CredentialConfig[]>(() => {
    try {
      const stored = localStorage.getItem('student_credentials_presets');
      return stored ? JSON.parse(stored) : [];
    } catch (e) {
      console.error('Error loading custom presets:', e);
      return [];
    }
  });

  const [activePresetId, setActivePresetId] = useState<string>(() => {
    try {
      const stored = localStorage.getItem('student_credentials_active_preset');
      return stored || 'default-pvc-classic';
    } catch {
      return 'default-pvc-classic';
    }
  });
  const [newPresetName, setNewPresetName] = useState<string>('');
  const [isFastPrintEnabled, setIsFastPrintEnabled] = useState<boolean>(() => {
    try {
      const stored = localStorage.getItem('fast_print_enabled');
      return stored === 'true';
    } catch {
      return false;
    }
  });
  const [isTriggeringQuickPrint, setIsTriggeringQuickPrint] = useState(false);

  // Sync presets changes to localStorage
  useEffect(() => {
    localStorage.setItem('student_credentials_presets', JSON.stringify(customPresets));
  }, [customPresets]);

  useEffect(() => {
    localStorage.setItem('student_credentials_active_preset', activePresetId);
  }, [activePresetId]);

  useEffect(() => {
    localStorage.setItem('fast_print_enabled', isFastPrintEnabled ? 'true' : 'false');
  }, [isFastPrintEnabled]);

  // Load and apply initial active preset on mount
  useEffect(() => {
    try {
      const storedActiveId = localStorage.getItem('student_credentials_active_preset');
      const activeId = storedActiveId || 'default-pvc-classic';
      const preset = [...DEFAULT_PRESETS, ...customPresets].find(p => p.id === activeId);
      if (preset) {
        applyPreset(preset);
      }
    } catch (e) {
      console.error('Error loading initial preset:', e);
    }
  }, []);
  
  // Institution text customization (integrated defaults)
  const [institutionTitle, setInstitutionTitle] = useState(schoolName ? schoolName.toUpperCase() : 'COLEGIO SAN AGUSTÍN');
  const [institutionSubtitle, setInstitutionSubtitle] = useState('CREDENCIAL INSTITUCIONAL');

  // Sync schoolName with institutionTitle if it changes
  useEffect(() => {
    if (schoolName) {
      setInstitutionTitle(schoolName.toUpperCase());
    }
  }, [schoolName]);

  // Custom contact back details
  const [backReturnInstructions, setBackReturnInstructions] = useState('Si encuentra esta credencial, por favor devuélvala a la Dirección del Establecimiento o comuníquese a contacto@colegio.cl');
  const [emergencyPhone, setEmergencyPhone] = useState('+56 72 2233 4455 / Fono Emergencia');
  const [schoolWebsite, setSchoolWebsite] = useState('www.colegiosanagustin.cl');
  const [schoolPhone, setSchoolPhone] = useState('+56 9 8765 4321');

  // New design custom properties for letter styles, scales and positioning
  const [fontFamily, setFontFamily] = useState<string>('Outfit');
  const [nameFontSize, setNameFontSize] = useState<number>(12);
  const [detailsFontSize, setDetailsFontSize] = useState<number>(8.5);
  const [sloganFontSize, setSloganFontSize] = useState<number>(7.5);
  const [titleFontSize, setTitleFontSize] = useState<number>(8.5);
  const [subtitleFontSize, setSubtitleFontSize] = useState<number>(6.5);
  const [textAlignment, setTextAlignment] = useState<'left' | 'center' | 'right'>('left');

  // Helper to format long system IDs prettier
  const formatStudentId = (id: string, enrollmentNumber?: string | number) => {
    if (!id) return '';
    if (enrollmentNumber) return String(enrollmentNumber);
    if (id.startsWith('MIN-SIGE-UPLOAD') || id.includes('SIGE-') || id.startsWith('new-') || id.includes('custom-')) {
      return '';
    }
    return id;
  };
  
  const [isNameBold, setIsNameBold] = useState<boolean>(true);
  const [isDetailsBold, setIsDetailsBold] = useState<boolean>(false);
  const [isSloganBold, setIsSloganBold] = useState<boolean>(true);

  // QR Code size parameter (allows expanding the QR dynamically)
  const [qrCodeSize, setQrCodeSize] = useState<number>(44);

  // Logo parameters
  const [logoSize, setLogoSize] = useState<number>(26);
  const [logoXOffset, setLogoXOffset] = useState<number>(0);
  const [logoYOffset, setLogoYOffset] = useState<number>(0);

  // Layout customization parameters
  const [cardBorderRadius, setCardBorderRadius] = useState<number>(12);
  const [cardStylePreset, setCardStylePreset] = useState<'classic' | 'modern' | 'gradient' | 'minimalist'>('classic');
  const [photoFrameStyle, setPhotoFrameStyle] = useState<'rounded' | 'circle' | 'square'>('rounded');

  // Display Fields Checklist
  const [showRutField, setShowRutField] = useState<boolean>(true);
  const [showGradeField, setShowGradeField] = useState<boolean>(true);
  const [showJornadaField, setShowJornadaField] = useState<boolean>(true);
  const [showEnrollmentField, setShowEnrollmentField] = useState<boolean>(false);
  const [showSloganField, setShowSloganField] = useState<boolean>(true);
  const [showQrCode, setShowQrCode] = useState<boolean>(true);

  // Digital Signature
  const [showSignature, setShowSignature] = useState<boolean>(false);
  const [signatureImage, setSignatureImage] = useState<string>('');
  const [signatureLabel, setSignatureLabel] = useState('Director General');

  // Back side watermark & custom background parameters
  const [backWatermarkImage, setBackWatermarkImage] = useState<string>('');
  const [backImageSize, setBackImageSize] = useState<number>(70);
  const [backImageOpacity, setBackImageOpacity] = useState<number>(20);
  const [backImageXOffset, setBackImageXOffset] = useState<number>(0);
  const [backImageYOffset, setBackImageYOffset] = useState<number>(0);
  const [backImageStyle, setBackImageStyle] = useState<'center-fit' | 'full-bg'>('center-fit');

  // Preview and bulk filters
  const [previewFilterCourse, setPreviewFilterCourse] = useState<string>('Todos');
  const [previewFilterJornada, setPreviewFilterJornada] = useState<string>('Todos');
  const [previewFilterPhoto, setPreviewFilterPhoto] = useState<string>('Todos');
  const [bulkFilterCourse, setBulkFilterCourse] = useState('Todos');
  const [bulkFilterJornada, setBulkFilterJornada] = useState<string>('Todos');
  const [bulkFilterPhoto, setBulkFilterPhoto] = useState<string>('Todos');

  // Print Format options
  const [targetPrinter, setTargetPrinter] = useState<'pvc' | 'sheet'>('pvc');
  const [duplexPrintMode, setDuplexPrintMode] = useState<'both-duplex' | 'front-only' | 'back-only' | 'side-by-side'>('both-duplex');
  const [sheetColumns, setSheetColumns] = useState<number>(2);

  // Course -> Jornada interactive map (deduced dynamically but customizable)
  const [courseJornadaMap, setCourseJornadaMap] = useState<Record<string, string>>(() => {
    const initialMap: Record<string, string> = {};
    const period = localStorage.getItem('selected_period') || '2026';
    const rawCourses = localStorage.getItem(`school_courses_${period}`) || localStorage.getItem('school_courses');
    const parsedCourses = rawCourses ? JSON.parse(rawCourses) : [];
    const coursesList = Array.isArray(parsedCourses) ? parsedCourses.map((c: any) => c.name).filter(Boolean) : [];
    coursesList.forEach(c => {
      const lower = c.toLowerCase();
      if (lower.includes('noche') || lower.includes('vesp') || lower.includes('adulto')) {
        initialMap[c] = 'Noche';
      } else if (lower.includes('tarde') || lower.includes('pre-kinder') || lower.includes('parvulo') || lower.includes('kinder')) {
        initialMap[c] = 'Tarde';
      } else if (lower.includes('diurno') || lower.includes('mañana')) {
        initialMap[c] = 'Mañana';
      } else {
        initialMap[c] = 'Jornada Completa';
      }
    });
    return initialMap;
  });

  const [controlTab, setControlTab] = useState<'style' | 'insignia' | 'back' | 'fields'>('style');

  const [bulkSearch, setBulkSearch] = useState('');
  const [selectedStudentIds, setSelectedStudentIds] = useState<string[]>([]);
  const [showBulkPrintView, setShowBulkPrintView] = useState(false);

  // Filter preview list of students
  const previewFilteredStudents = enrollmentList.filter(s => {
    if (s.isDeleted || s.status !== 'Vigente') return false;
    if (previewFilterCourse !== 'Todos' && s.grade !== previewFilterCourse) return false;
    
    const sJornada = courseJornadaMap[s.grade || ''] || 'Jornada Completa';
    if (previewFilterJornada !== 'Todos' && sJornada !== previewFilterJornada) return false;
    
    if (previewFilterPhoto === 'ConFoto' && !s.photoUrl) return false;
    if (previewFilterPhoto === 'SinFoto' && s.photoUrl) return false;
    
    return true;
  });

  // Auto select active student for single student role
  useEffect(() => {
    if (activeRole === 'Estudiante' && activeStudentId) {
      const match = enrollmentList.find(e => e.id === activeStudentId || (e.studentName.toLowerCase().includes('sofía') && activeStudentId === 'EST-001'));
      if (match) {
        setSelectedStudentId(match.id);
      }
    } else if (previewFilteredStudents[0]) {
      setSelectedStudentId(previewFilteredStudents[0].id);
    }
  }, [activeRole, activeStudentId, enrollmentList]);

  // Keep first student selected if filters change and current selection is gone
  useEffect(() => {
    if (previewFilteredStudents.length > 0) {
      const isStillInList = previewFilteredStudents.some(s => s.id === selectedStudentId);
      if (!isStillInList) {
        setSelectedStudentId(previewFilteredStudents[0].id);
      }
    }
  }, [previewFilterCourse, previewFilterJornada, previewFilterPhoto]);

  // Quick print automatic trigger effect
  useEffect(() => {
    if (showBulkPrintView && isTriggeringQuickPrint) {
      const timer = setTimeout(() => {
        window.print();
        setIsTriggeringQuickPrint(false);
      }, 700);
      return () => clearTimeout(timer);
    }
  }, [showBulkPrintView, isTriggeringQuickPrint]);

  // Preset design helper functions
  const applyPreset = (config: CredentialConfig) => {
    setCardOrientation(config.cardOrientation);
    setInstitutionTitle(config.institutionTitle);
    setInstitutionSubtitle(config.institutionSubtitle);
    setSchoolColor(config.schoolColor);
    setSchoolTextSize(config.schoolTextSize);
    setSchoolSlogan(config.schoolSlogan);
    setSchoolLogo(config.schoolLogo);
    
    setBackReturnInstructions(config.backReturnInstructions);
    setEmergencyPhone(config.emergencyPhone);
    setSchoolWebsite(config.schoolWebsite);
    setSchoolPhone(config.schoolPhone);
    
    setFontFamily(config.fontFamily);
    setNameFontSize(config.nameFontSize);
    setDetailsFontSize(config.detailsFontSize);
    setSloganFontSize(config.sloganFontSize);
    setTitleFontSize(config.titleFontSize || 8.5);
    setSubtitleFontSize(config.subtitleFontSize || 6.5);
    setTextAlignment(config.textAlignment);
    setIsNameBold(config.isNameBold);
    setIsDetailsBold(config.isDetailsBold);
    setIsSloganBold(config.isSloganBold);
    
    setLogoSize(config.logoSize);
    setLogoXOffset(config.logoXOffset);
    setLogoYOffset(config.logoYOffset);
    
    setCardBorderRadius(config.cardBorderRadius);
    setCardStylePreset(config.cardStylePreset);
    setPhotoFrameStyle(config.photoFrameStyle);
    
    setShowRutField(config.showRutField);
    setShowGradeField(config.showGradeField);
    setShowJornadaField(config.showJornadaField);
    setShowEnrollmentField(config.showEnrollmentField);
    setShowSloganField(config.showSloganField);
    setShowQrCode(config.showQrCode);
    setQrCodeSize(config.qrCodeSize);
    
    setShowSignature(config.showSignature);
    setSignatureImage(config.signatureImage);
    setSignatureLabel(config.signatureLabel);
    
    setBackWatermarkImage(config.backWatermarkImage);
    setBackImageSize(config.backImageSize);
    setBackImageOpacity(config.backImageOpacity);
    setBackImageXOffset(config.backImageXOffset);
    setBackImageYOffset(config.backImageYOffset);
    setBackImageStyle(config.backImageStyle);
    
    setTargetPrinter(config.targetPrinter);
    setDuplexPrintMode(config.duplexPrintMode);
    setSheetColumns(config.sheetColumns);
  };

  const getActiveConfig = (name: string, id?: string): CredentialConfig => {
    return {
      id: id || `custom-${Date.now()}`,
      name,
      cardOrientation,
      institutionTitle,
      institutionSubtitle,
      schoolColor,
      schoolTextSize,
      schoolSlogan,
      schoolLogo,
      
      backReturnInstructions,
      emergencyPhone,
      schoolWebsite,
      schoolPhone,
      
      fontFamily,
      nameFontSize,
      detailsFontSize,
      sloganFontSize,
      titleFontSize,
      subtitleFontSize,
      textAlignment,
      isNameBold,
      isDetailsBold,
      isSloganBold,
      
      logoSize,
      logoXOffset,
      logoYOffset,
      
      cardBorderRadius,
      cardStylePreset,
      photoFrameStyle,
      
      showRutField,
      showGradeField,
      showJornadaField,
      showEnrollmentField,
      showSloganField,
      showQrCode,
      qrCodeSize,
      
      showSignature,
      signatureImage,
      signatureLabel,
      
      backWatermarkImage,
      backImageSize,
      backImageOpacity,
      backImageXOffset,
      backImageYOffset,
      backImageStyle,
      
      targetPrinter,
      duplexPrintMode,
      sheetColumns
    };
  };

  const handleSelectPreset = (id: string) => {
    setActivePresetId(id);
    const preset = [...DEFAULT_PRESETS, ...customPresets].find(p => p.id === id);
    if (preset) {
      applyPreset(preset);
    }
  };

  const handleSaveCurrentPreset = () => {
    if (!newPresetName.trim()) {
      alert('⚠️ Por favor ingresa un nombre para la plantilla personalizada.');
      return;
    }
    const newPreset = getActiveConfig(newPresetName.trim());
    setCustomPresets(prev => [...prev, newPreset]);
    setActivePresetId(newPreset.id);
    setNewPresetName('');
    alert(`✅ Plantilla "${newPreset.name}" guardada con éxito para una rápida aplicación.`);
  };

  const handleUpdateCurrentPreset = () => {
    if (activePresetId.startsWith('default-')) {
      alert('⚠️ No se pueden modificar las plantillas por defecto del sistema. Crea una nueva plantilla personalizada.');
      return;
    }
    const targetPreset = customPresets.find(p => p.id === activePresetId);
    if (!targetPreset) return;
    
    const updated = getActiveConfig(targetPreset.name, targetPreset.id);
    setCustomPresets(prev => prev.map(p => p.id === activePresetId ? updated : p));
    alert(`✅ Plantilla "${targetPreset.name}" actualizada con éxito con los ajustes actuales.`);
  };

  const handleDeletePreset = (id: string) => {
    if (id.startsWith('default-')) {
      alert('⚠️ No se pueden eliminar las plantillas por defecto del sistema.');
      return;
    }
    if (confirm('¿Estás seguro de que deseas eliminar esta plantilla personalizada?')) {
      const remaining = customPresets.filter(p => p.id !== id);
      setCustomPresets(remaining);
      setActivePresetId('default-pvc-classic');
      const fallback = DEFAULT_PRESETS[0];
      applyPreset(fallback);
    }
  };

  const handleExportPresets = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(customPresets));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", "plantillas_credenciales_zenclass.json");
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const handleImportPresets = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        try {
          const imported = JSON.parse(event.target?.result as string);
          if (Array.isArray(imported)) {
            const valid = imported.every(p => p.id && p.name && p.cardOrientation);
            if (valid) {
              setCustomPresets(prev => {
                const combined = [...prev];
                imported.forEach(imp => {
                  if (!combined.some(c => c.id === imp.id)) {
                    combined.push(imp);
                  } else {
                    const idx = combined.findIndex(c => c.id === imp.id);
                    combined[idx] = imp;
                  }
                });
                return combined;
              });
              alert('✅ Plantillas importadas con éxito de manera segura.');
            } else {
              alert('⚠️ El archivo importado no contiene una estructura de plantillas válida.');
            }
          }
        } catch (err) {
          alert('⚠️ Error al decodificar el archivo JSON de plantillas.');
        }
      };
      reader.readAsText(file);
    }
  };

  // Handle student logo image loading
  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 1024 * 1024 * 3) {
         alert('Error: El escudo no debe pesar más de 3MB.');
         return;
      }
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setSchoolLogo(event.target.result as string);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  // Upload Photo directly from preview
  const handleCardSelfieUpload = (studentId: string, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 1024 * 1024 * 3) {
        alert('Error: La fotografía no debe superar 3MB.');
        return;
      }
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          // Update photoUrl of the student in the list
          const match = enrollmentList.find(s => s.id === studentId);
          if (match) {
            match.photoUrl = event.target.result as string;
            alert(`📷 Fotografía guardada y vinculada a ${match.studentName}.`);
            // Force re-render by setting selecting student ID
            setSelectedStudentId('');
            setTimeout(() => setSelectedStudentId(studentId), 50);
          }
        }
      };
      reader.readAsDataURL(file);
    }
  };

  // Signature Upload
  const handleSignatureUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setSignatureImage(event.target.result as string);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  // Find active student being previewed
  const currentStudent = enrollmentList.find(s => s.id === selectedStudentId) || previewFilteredStudents[0] || enrollmentList[0];

  // Adapter variables to link state customized properties to the reverse watermark components
  const backWatermark = backWatermarkImage;
  const backWatermarkSize = backImageSize;
  const backWatermarkOpacity = backImageOpacity / 100;
  const backWatermarkX = cardOrientation === 'horizontal' 
    ? 50 + (backImageXOffset / 325) * 100 
    : 50 + (backImageXOffset / 205) * 100;
  const backWatermarkY = cardOrientation === 'horizontal'
    ? 50 + (backImageYOffset / 205) * 100
    : 50 + (backImageYOffset / 325) * 100;

  // Helper lists
  const availableCourses = (() => {
    const period = localStorage.getItem('selected_period') || '2026';
    const rawCourses = localStorage.getItem(`school_courses_${period}`) || localStorage.getItem('school_courses');
    const parsedCourses = rawCourses ? JSON.parse(rawCourses) : [];
    return Array.isArray(parsedCourses) ? parsedCourses.map((c: any) => c.name).filter(Boolean) : [];
  })();

  // Filter students for bulk selection panel with Jornada and Course
  const bulkFilteredStudents = enrollmentList.filter(s => {
    if (s.isDeleted || s.status !== 'Vigente') return false;
    if (bulkFilterCourse !== 'Todos' && s.grade !== bulkFilterCourse) return false;
    
    const sJornada = courseJornadaMap[s.grade || ''] || 'Jornada Completa';
    if (bulkFilterJornada !== 'Todos' && sJornada !== bulkFilterJornada) return false;

    if (bulkFilterPhoto === 'ConFoto' && !s.photoUrl) return false;
    if (bulkFilterPhoto === 'SinFoto' && s.photoUrl) return false;

    if (bulkSearch) {
      const query = bulkSearch.toLowerCase();
      return s.studentName.toLowerCase().includes(query) || s.rut.toLowerCase().includes(query);
    }
    return true;
  });

  // Dynamic CSS Class or Styles object solver
  const getCardTextStyle = (part: 'name' | 'details' | 'slogan') => {
    let fontClass = 'font-sans';
    if (fontFamily === 'Space Grotesk') fontClass = 'font-serif';
    else if (fontFamily === 'Outfit') fontClass = 'font-sans antialiased';
    else if (fontFamily === 'Playfair Display') fontClass = 'font-serif';
    else if (fontFamily === 'JetBrains Mono') fontClass = 'font-mono';

    let alignClass = '';
    if (textAlignment === 'center') alignClass = 'text-center';
    else if (textAlignment === 'right') alignClass = 'text-right';
    else alignClass = 'text-left';

    const styles: React.CSSProperties = {
      fontFamily: fontFamily === 'Inter' ? '"Inter", sans-serif' : 
                   fontFamily === 'Space Grotesk' ? '"Space Grotesk", sans-serif' : 
                   fontFamily === 'Outfit' ? '"Outfit", sans-serif' :
                   fontFamily === 'Playfair Display' ? '"Playfair Display", serif' : 
                   '"JetBrains Mono", monospace'
    };

    if (part === 'name') {
      styles.fontSize = `${nameFontSize}px`;
      styles.fontWeight = isNameBold ? '800' : '500';
    } else if (part === 'details') {
      styles.fontSize = `${detailsFontSize}px`;
      styles.fontWeight = isDetailsBold ? '700' : '400';
    } else if (part === 'slogan') {
      styles.fontSize = `${sloganFontSize}px`;
      styles.fontWeight = isSloganBold ? '700' : '400';
    }

    return { fontClass, alignClass, styles };
  };

  const textStyles = {
    name: getCardTextStyle('name'),
    details: getCardTextStyle('details'),
    slogan: getCardTextStyle('slogan'),
  };

  // Toggle single student select
  const toggleStudentSelection = (id: string) => {
    if (selectedStudentIds.includes(id)) {
      setSelectedStudentIds(selectedStudentIds.filter(x => x !== id));
    } else {
      setSelectedStudentIds([...selectedStudentIds, id]);
    }
  };

  // Toggle all visible students
  const selectAllVisible = () => {
    const visibleIds = bulkFilteredStudents.map(s => s.id);
    const allSelectedAlready = visibleIds.every(id => selectedStudentIds.includes(id));

    if (allSelectedAlready) {
      setSelectedStudentIds(selectedStudentIds.filter(id => !visibleIds.includes(id)));
    } else {
      const combined = Array.from(new Set([...selectedStudentIds, ...visibleIds]));
      setSelectedStudentIds(combined);
    }
  };

  // Select only students with photo
  const selectAllWithPhoto = () => {
    const withPhotoIds = bulkFilteredStudents.filter(s => s.photoUrl).map(s => s.id);
    if (withPhotoIds.length === 0) {
      alert('⚠️ No hay estudiantes con fotografía cargada en este filtro.');
      return;
    }
    const combined = Array.from(new Set([...selectedStudentIds, ...withPhotoIds]));
    setSelectedStudentIds(combined);
    alert(`⚡ Seleccionados ${withPhotoIds.length} estudiantes con fotografía.`);
  };

  // Preset quick colors
  const presetColors = [
    { name: 'Índigo Real', value: '#4f46e5' },
    { name: 'Pizarra Clásica', value: '#1e293b' },
    { name: 'Verde Pino', value: '#0f766e' },
    { name: 'Rojo Carmesí', value: '#be123c' },
    { name: 'Ámbar Escolar', value: '#b45309' },
    { name: 'Azul Junaeb', value: '#0369a1' }
  ];

  // Printable grid formatting
  const triggerPrintBatch = () => {
    window.print();
  };

  // QR and Metadata Export
  const handleExportBackup = (format: 'json' | 'csv') => {
    const targetStudents = selectedStudentIds.length > 0 
      ? enrollmentList.filter(s => selectedStudentIds.includes(s.id))
      : previewFilteredStudents;

    if (targetStudents.length === 0) {
      alert('⚠️ No hay estudiantes disponibles para exportar con los filtros actuales.');
      return;
    }

    if (format === 'json') {
      const dataObj = targetStudents.map(s => ({
        id: s.id,
        enrollmentNumber: s.enrollmentNumber || '',
        studentName: s.studentName,
        rut: s.rut,
        grade: s.grade || '',
        jornada: courseJornadaMap[s.grade || ''] || 'Jornada Completa',
        qrCodeContent: s.rut,
        qrImageUrl: `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(s.rut)}`,
        photoUrl: s.photoUrl || ''
      }));

      const blob = new Blob([JSON.stringify(dataObj, null, 2)], { type: 'application/json;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.setAttribute("href", url);
      const filename = `respaldo_credenciales_${previewFilterCourse.replace(/\s+/g, '_')}.json`;
      link.setAttribute("download", filename);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } else {
      // CSV format using semicolon for excel compatibility in Spanish locale
      let csvContent = "\uFEFF"; // UTF-8 BOM
      csvContent += "ID;Numero_Matricula;Nombre_Estudiante;RUT;Curso;Jornada;Dato_QR;Enlace_QR_API;Tiene_Foto\n";

      targetStudents.forEach(s => {
        const jornada = courseJornadaMap[s.grade || ''] || 'Jornada Completa';
        const hasPhoto = s.photoUrl ? "SI" : "NO";
        const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(s.rut)}`;
        
        const row = [
          s.id,
          s.enrollmentNumber || '',
          `"${s.studentName.replace(/"/g, '""')}"`,
          s.rut,
          `"${(s.grade || '').replace(/"/g, '""')}"`,
          `"${jornada.replace(/"/g, '""')}"`,
          s.rut,
          `"${qrUrl}"`,
          hasPhoto
        ].join(";");
        csvContent += row + "\n";
      });

      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.setAttribute("href", url);
      const filename = `respaldo_credenciales_${previewFilterCourse.replace(/\s+/g, '_')}.csv`;
      link.setAttribute("download", filename);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  // Card Background CSS based on Style Preset
  const getCardBgStyle = (side: 'front' | 'back') => {
    if (side === 'back') {
      if (backImageStyle === 'full-bg' && backWatermark) {
        return {
          backgroundImage: `url(${backWatermark})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          opacity: 1
        };
      }
      return { backgroundColor: '#f8fafc' };
    }

    // Front card design styles
    switch (cardStylePreset) {
      case 'gradient':
        return {
          background: `linear-gradient(135deg, #ffffff 60%, ${schoolColor}15 100%)`,
          borderColor: `${schoolColor}30`,
        };
      case 'minimalist':
        return {
          background: '#ffffff',
          border: `2px solid ${schoolColor}40`,
        };
      case 'modern':
        return {
          background: '#ffffff',
          borderLeft: `8px solid ${schoolColor}`,
        };
      case 'classic':
      default:
        return { backgroundColor: '#ffffff' };
    }
  };

  // Count active stats
  const totalStudents = enrollmentList.filter(s => !s.isDeleted && s.status === 'Vigente').length;
  const studentsWithPhoto = enrollmentList.filter(s => !s.isDeleted && s.status === 'Vigente' && s.photoUrl).length;

  return (
    <div className="space-y-6 text-slate-800 text-left animate-fade-in" id="module-credentials-digital">
      
      {/* Title / Summary Banner */}
      <div className="bg-slate-100 border border-violet-200 border-l-4 border-l-violet-600 p-5 rounded-2xl shadow-xs text-slate-850 flex flex-col md:flex-row justify-between md:items-center gap-4 text-left">
        <div>
          <span className="bg-indigo-50 text-indigo-700 text-[10px] font-black uppercase px-2.5 py-1 rounded-full border border-indigo-200 tracking-wider inline-block mb-1">
            ⭐ Centro PVC Certificado ZenClass
          </span>
          <h2 className="text-xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            <CreditCard className="w-5 h-5 text-indigo-600" />
            Emisión de Credenciales PVC & Tarjetas Escolares
          </h2>
          <p className="text-slate-600 text-xs">
            Personalización total de colores, logotipos, reverso con reglamento, códigos QR y formatos compatibles con impresoras PVC directas o grillas autoadhesivas.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {selectedStudentIds.length > 0 ? (
            <button
              onClick={() => setShowBulkPrintView(true)}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-xs font-black text-white rounded-xl flex items-center gap-1.5 cursor-pointer shadow-sm transition-all"
            >
              <Printer className="w-4 h-4" /> Imprimir Seleccionados ({selectedStudentIds.length})
            </button>
          ) : (
            <button
              onClick={() => {
                // Select all and open bulk print
                const allIds = previewFilteredStudents.map(s => s.id);
                setSelectedStudentIds(allIds);
                setShowBulkPrintView(true);
              }}
              className="px-4 py-2 bg-slate-850 hover:bg-slate-800 text-xs font-black text-slate-300 rounded-xl flex items-center gap-1.5 cursor-pointer border border-slate-700 transition-all"
            >
              <Layers className="w-4 h-4" /> Imprimir Todo el Filtro ({previewFilteredStudents.length})
            </button>
          )}

          {/* Quick backup dropdown */}
          <div className="relative group">
            <button className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-xs font-black text-white rounded-xl flex items-center gap-1.5 cursor-pointer shadow-sm transition-all">
              <Download className="w-4 h-4" /> Respaldar QRs ▾
            </button>
            <div className="absolute right-0 top-full mt-1.5 bg-white border border-slate-200 rounded-xl shadow-xl py-2 w-48 hidden group-hover:block z-30 text-slate-800">
              <span className="block px-3 py-1.5 text-[9.5px] font-bold text-slate-400 uppercase tracking-wider">Formato de Respaldo</span>
              <button 
                onClick={() => handleExportBackup('csv')}
                className="w-full text-left px-3 py-2 text-xs hover:bg-slate-50 font-semibold flex items-center gap-2"
              >
                <FileSpreadsheet className="w-4 h-4 text-emerald-600" /> Descargar CSV (Excel)
              </button>
              <button 
                onClick={() => handleExportBackup('json')}
                className="w-full text-left px-3 py-2 text-xs hover:bg-slate-50 font-semibold flex items-center gap-2"
              >
                <FileJson className="w-4 h-4 text-indigo-600" /> Descargar JSON Completo
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Statistics Bar */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 bg-white p-4 rounded-xl border border-slate-200">
        <div className="text-center md:text-left md:border-r border-slate-100 pr-2">
          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Estudiantes de Alta</span>
          <strong className="text-slate-900 text-lg font-black font-mono">{totalStudents} Alumnos</strong>
        </div>
        <div className="text-center md:text-left md:border-r border-slate-100 pr-2">
          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Con Foto Cargada</span>
          <strong className="text-emerald-700 text-lg font-black font-mono">{studentsWithPhoto} / {totalStudents}</strong>
        </div>
        <div className="text-center md:text-left md:border-r border-slate-100 pr-2">
          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Faltan Fotografías</span>
          <strong className="text-amber-700 text-lg font-black font-mono">{totalStudents - studentsWithPhoto} Alumnos</strong>
        </div>
        <div className="text-center md:text-left">
          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Seleccionados Imprenta</span>
          <strong className="text-indigo-650 text-lg font-black font-mono">{selectedStudentIds.length} credenciales</strong>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* COLUMN 1: DESIGN & PRINT SETTINGS (4 Cols) */}
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-4">
            
            <div className="flex justify-between items-center border-b pb-2">
              <h3 className="font-extrabold text-slate-900 text-xs uppercase tracking-wide flex items-center gap-2">
                <Sliders className="w-4 h-4 text-indigo-650" /> 
                Diseñador de Plantilla
              </h3>
            </div>

            {/* SAVED CONFIGURATIONS & FAST PRINT PANEL */}
            <div className="bg-slate-50 rounded-xl p-3 border border-slate-200 space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-[10px] font-black text-slate-700 uppercase tracking-wider flex items-center gap-1">
                  <SlidersHorizontal className="w-3.5 h-3.5 text-indigo-650 animate-pulse" />
                  Plantilla de Impresión Guardada
                </span>
                <span className="text-[8px] bg-indigo-100 text-indigo-700 font-extrabold px-1.5 py-0.5 rounded-full uppercase">
                  FastPrint
                </span>
              </div>

              {/* Selector dropdown */}
              <div className="flex gap-1">
                <select
                  value={activePresetId}
                  onChange={e => handleSelectPreset(e.target.value)}
                  className="flex-1 bg-white border border-slate-350 text-slate-800 text-[11px] font-bold p-1.5 rounded-lg focus:ring-1 focus:ring-indigo-500 focus:outline-none"
                >
                  {[...DEFAULT_PRESETS, ...customPresets].map(preset => (
                    <option key={preset.id} value={preset.id}>
                      {preset.name}
                    </option>
                  ))}
                </select>

                {!activePresetId.startsWith('default-') && (
                  <button
                    type="button"
                    onClick={() => handleDeletePreset(activePresetId)}
                    className="p-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 rounded-lg transition-colors cursor-pointer flex items-center justify-center shrink-0"
                    title="Eliminar plantilla seleccionada"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {/* Fast print enable option */}
              <div className="flex items-center justify-between bg-white px-2.5 py-1.5 rounded-lg border border-slate-200 text-[10.5px]">
                <span className="font-bold text-slate-700 flex items-center gap-1">
                  <span className="animate-pulse">⚡</span> Habilitar Impresión Rápida
                </span>
                <button
                  type="button"
                  onClick={() => setIsFastPrintEnabled(!isFastPrintEnabled)}
                  className={`w-9 h-5 rounded-full transition-colors flex items-center px-0.5 cursor-pointer ${
                    isFastPrintEnabled ? 'bg-amber-500 justify-end' : 'bg-slate-300 justify-start'
                  }`}
                >
                  <span className="w-4 h-4 rounded-full bg-white shadow-sm block" />
                </button>
              </div>

              {/* Save current config as new template */}
              <div className="bg-white p-2.5 rounded-lg border border-slate-200 space-y-1.5">
                <label className="block text-[9px] font-black text-slate-500 uppercase">Guardar Ajustes Actuales Como:</label>
                <div className="flex gap-1">
                  <input
                    type="text"
                    placeholder="Ej: Pase Mañana Con Firma..."
                    value={newPresetName}
                    onChange={e => setNewPresetName(e.target.value)}
                    className="flex-1 bg-slate-50 border border-slate-200 text-[10.5px] px-2 py-1 rounded focus:bg-white focus:outline-none font-medium"
                  />
                  <button
                    type="button"
                    onClick={handleSaveCurrentPreset}
                    className="px-2 py-1 bg-indigo-600 hover:bg-indigo-700 text-white rounded text-[10px] font-black flex items-center gap-1 cursor-pointer transition-all shrink-0"
                  >
                    <Save className="w-3 h-3" /> Guardar
                  </button>
                </div>
                {!activePresetId.startsWith('default-') && (
                  <div className="pt-1.5 border-t border-slate-100 flex justify-between items-center gap-2">
                    <span className="text-[9px] font-bold text-indigo-700 truncate max-w-[120px]">Modificando: {customPresets.find(p => p.id === activePresetId)?.name || 'Plantilla'}</span>
                    <button
                      type="button"
                      onClick={handleUpdateCurrentPreset}
                      className="px-2.5 py-1 bg-amber-500 hover:bg-amber-600 text-white rounded text-[9.5px] font-black flex items-center gap-1 cursor-pointer transition-all shrink-0"
                    >
                      <Save className="w-3 h-3" /> Guardar Cambios
                    </button>
                  </div>
                )}
              </div>

              {/* Export / Import Presets Actions */}
              <div className="flex items-center justify-between text-[9px] pt-1">
                <button
                  type="button"
                  onClick={handleExportPresets}
                  className="text-indigo-600 hover:text-indigo-800 font-bold flex items-center gap-0.5 cursor-pointer"
                >
                  <Download className="w-3 h-3" /> Exportar Plantillas
                </button>
                <label className="text-emerald-600 hover:text-emerald-800 font-bold flex items-center gap-0.5 cursor-pointer relative">
                  <FileUp className="w-3 h-3" /> Importar Plantillas
                  <input
                    type="file"
                    accept=".json"
                    onChange={handleImportPresets}
                    className="absolute inset-0 opacity-0 w-full h-full cursor-pointer"
                  />
                </label>
              </div>
            </div>

            {/* Designer Tabs Selector */}
            <div className="grid grid-cols-4 gap-1 p-1 bg-slate-100 rounded-xl text-[10px]">
              <button
                type="button"
                onClick={() => setControlTab('style')}
                className={`py-1.5 font-extrabold rounded-lg cursor-pointer transition-all ${
                  controlTab === 'style' ? 'bg-white text-indigo-600 shadow-3xs' : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                🎨 Estilo
              </button>
              <button
                type="button"
                onClick={() => setControlTab('insignia')}
                className={`py-1.5 font-extrabold rounded-lg cursor-pointer transition-all ${
                  controlTab === 'insignia' ? 'bg-white text-indigo-600 shadow-3xs' : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                🛡️ Insignia
              </button>
              <button
                type="button"
                onClick={() => setControlTab('fields')}
                className={`py-1.5 font-extrabold rounded-lg cursor-pointer transition-all ${
                  controlTab === 'fields' ? 'bg-white text-indigo-600 shadow-3xs' : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                📝 Campos
              </button>
              <button
                type="button"
                onClick={() => setControlTab('back')}
                className={`py-1.5 font-extrabold rounded-lg cursor-pointer transition-all ${
                  controlTab === 'back' ? 'bg-white text-indigo-600 shadow-3xs' : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                🔄 Reverso
              </button>
            </div>

            {/* TAB 1: VISUAL STYLE & COLOR ACCENTS */}
            {controlTab === 'style' && (
              <div className="space-y-4 pt-1 animate-fade-in text-xs">
                {/* School color picker */}
                <div className="space-y-1.5">
                  <label className="block text-[11px] font-bold text-slate-550">Color Corporativo del Establecimiento</label>
                  <div className="flex items-center gap-2">
                    <input 
                      type="color" 
                      value={schoolColor || '#4f46e5'}
                      onChange={e => setSchoolColor(e.target.value)}
                      className="w-10 h-8 p-0.5 border rounded-lg cursor-pointer bg-white shrink-0"
                    />
                    <input 
                      type="text" 
                      value={schoolColor || '#4f46e5'}
                      onChange={e => setSchoolColor(e.target.value)}
                      className="bg-slate-50 border p-1 text-xs font-mono font-bold flex-grow text-center uppercase rounded-lg" 
                      maxLength={7}
                      placeholder="#4F46E5"
                    />
                  </div>
                  
                  {/* Preset Quick Accents */}
                  <div className="grid grid-cols-3 gap-1">
                     {presetColors.map(pc => (
                        <button 
                          key={pc.value}
                          type="button"
                          onClick={() => setSchoolColor(pc.value)}
                          className="p-1 bg-slate-50 hover:bg-slate-100 rounded text-[9.5px] font-semibold border flex items-center gap-1 cursor-pointer truncate"
                        >
                          <span className="w-2.5 h-2.5 rounded-full inline-block shrink-0" style={{ backgroundColor: pc.value }} />
                          <span className="truncate">{pc.name}</span>
                        </button>
                     ))}
                  </div>
                </div>

                {/* Card Background Layout Presets */}
                <div className="space-y-1 border-t pt-2.5">
                  <label className="block text-[11px] font-bold text-slate-550">Diseño / Estilo de Tarjeta</label>
                  <select
                    value={cardStylePreset}
                    onChange={e => setCardStylePreset(e.target.value as any)}
                    className="w-full bg-slate-50 border p-2 rounded-lg text-xs font-bold"
                  >
                    <option value="classic">Banda Superior Clásica (Color corporativo)</option>
                    <option value="modern">Moderna con Franja Lateral Izquierda</option>
                    <option value="gradient">Gradiente sutil hacia color corporativo</option>
                    <option value="minimalist">Minimalista (Borde fino y fondos limpios)</option>
                  </select>
                </div>

                {/* Font Choices */}
                <div className="space-y-1">
                  <label className="block text-[11px] font-bold text-slate-550">🔤 Tipografía General</label>
                  <select
                    value={fontFamily}
                    onChange={e => setFontFamily(e.target.value)}
                    className="w-full bg-slate-50 border p-2 rounded-lg text-xs font-bold"
                  >
                    <option value="Inter">Inter (Sans-Serif Limpia)</option>
                    <option value="Outfit">Outfit (Moderna y Redondeada)</option>
                    <option value="Space Grotesk">Space Grotesk (Tecnológica)</option>
                    <option value="Playfair Display">Playfair (Solemne / Tradicional)</option>
                    <option value="JetBrains Mono">JetBrains Mono (Datos compactos)</option>
                  </select>
                </div>

                {/* Border corner radius slider */}
                <div className="space-y-1 border-t pt-2.5">
                  <div className="flex justify-between text-[11px] font-bold text-slate-550">
                    <span>Curvatura de Esquinas PVC</span>
                    <span className="font-mono font-bold text-indigo-650">{cardBorderRadius}px</span>
                  </div>
                  <input 
                    type="range" 
                    min="0" 
                    max="24" 
                    value={cardBorderRadius} 
                    onChange={e => setCardBorderRadius(parseInt(e.target.value))}
                    className="w-full h-1 bg-slate-200 cursor-pointer accent-indigo-600 rounded-lg"
                  />
                  <div className="flex justify-between text-[9px] text-slate-400">
                    <span>Recto (0px)</span>
                    <span>Estándar CR-80 (12px)</span>
                    <span>Circular (24px)</span>
                  </div>
                </div>

                {/* Photo Frame Style */}
                <div className="space-y-1">
                  <label className="block text-[11px] font-bold text-slate-550">Estilo Marco de Fotografía</label>
                  <div className="grid grid-cols-3 gap-1 text-[10px]">
                    {['rounded', 'circle', 'square'].map(style => (
                      <button
                        key={style}
                        type="button"
                        onClick={() => setPhotoFrameStyle(style as any)}
                        className={`p-1.5 font-bold border rounded-lg cursor-pointer text-center capitalize ${
                          photoFrameStyle === style ? 'bg-indigo-50 border-indigo-250 text-indigo-700' : 'bg-white hover:bg-slate-50 text-slate-600'
                        }`}
                      >
                        {style === 'rounded' ? 'Curvo' : style === 'circle' ? 'Círculo' : 'Militar'}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Font Sizes adjustments */}
                <div className="space-y-2.5 border-t pt-2.5">
                  <span className="text-[10px] text-indigo-600 font-extrabold block uppercase tracking-wide">🔍 Escala de Fuentes (px)</span>
                  
                  <div className="space-y-1">
                    <div className="flex justify-between items-center text-[10.5px]">
                      <span className="font-semibold text-slate-500">Título Institución (Anverso)</span>
                      <span className="font-mono font-bold text-indigo-650">{titleFontSize}px</span>
                    </div>
                    <input 
                      type="range" min="6" max="15" step="0.5" value={titleFontSize} 
                      onChange={e => setTitleFontSize(parseFloat(e.target.value))}
                      className="w-full h-1 bg-slate-200 cursor-pointer accent-indigo-600"
                    />
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between items-center text-[10.5px]">
                      <span className="font-semibold text-slate-500">Subtítulo Institución (Anverso)</span>
                      <span className="font-mono font-bold text-indigo-650">{subtitleFontSize}px</span>
                    </div>
                    <input 
                      type="range" min="5" max="12" step="0.5" value={subtitleFontSize} 
                      onChange={e => setSubtitleFontSize(parseFloat(e.target.value))}
                      className="w-full h-1 bg-slate-200 cursor-pointer accent-indigo-600"
                    />
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between items-center text-[10.5px]">
                      <span className="font-semibold text-slate-500">Nombre Estudiante</span>
                      <span className="font-mono font-bold text-indigo-650">{nameFontSize}px</span>
                    </div>
                    <input 
                      type="range" min="8" max="16" step="0.5" value={nameFontSize} 
                      onChange={e => setNameFontSize(parseFloat(e.target.value))}
                      className="w-full h-1 bg-slate-200 cursor-pointer accent-indigo-600"
                    />
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between items-center text-[10.5px]">
                      <span className="font-semibold text-slate-500">Campos de Datos</span>
                      <span className="font-mono font-bold text-indigo-650">{detailsFontSize}px</span>
                    </div>
                    <input 
                      type="range" min="7" max="12" step="0.5" value={detailsFontSize} 
                      onChange={e => setDetailsFontSize(parseFloat(e.target.value))}
                      className="w-full h-1 bg-slate-200 cursor-pointer accent-indigo-600"
                    />
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between items-center text-[10.5px]">
                      <span className="font-semibold text-slate-500">Eslogan/Sello del Colegio</span>
                      <span className="font-mono font-bold text-indigo-650">{sloganFontSize}px</span>
                    </div>
                    <input 
                      type="range" min="5" max="14" step="0.5" value={sloganFontSize} 
                      onChange={e => setSloganFontSize(parseFloat(e.target.value))}
                      className="w-full h-1 bg-slate-200 cursor-pointer accent-indigo-600"
                    />
                  </div>
                </div>

                {/* Alignment & Weights */}
                <div className="space-y-1 border-t pt-2.5">
                  <label className="block text-[11px] font-bold text-slate-550">Alineación del Texto de Datos</label>
                  <div className="grid grid-cols-3 gap-1 text-[10px]">
                    {['left', 'center', 'right'].map(align => (
                      <button
                        key={align}
                        type="button"
                        onClick={() => setTextAlignment(align as any)}
                        className={`p-1.5 font-bold border rounded-lg cursor-pointer text-center capitalize ${
                          textAlignment === align ? 'bg-indigo-50 border-indigo-250 text-indigo-700' : 'bg-white hover:bg-slate-50 text-slate-600'
                        }`}
                      >
                        {align === 'left' ? 'Izquierda' : align === 'center' ? 'Centrado' : 'Derecha'}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: INSIGNIA, SHIELD & POSITIONING */}
            {controlTab === 'insignia' && (
              <div className="space-y-4 pt-1 animate-fade-in text-xs">
                {/* Custom school logo selector */}
                <div className="space-y-2">
                   <label className="block text-[11px] font-bold text-slate-550">Insignia o Escudo Oficial del Colegio</label>
                   <div className="flex items-center gap-2">
                      <div className="w-10 h-10 border bg-slate-50 rounded-xl flex items-center justify-center shrink-0 overflow-hidden">
                         {schoolLogo && schoolLogo !== '🛡️' ? (
                            <img 
                              src={schoolLogo} 
                              alt="Escudo" 
                              referrerPolicy="no-referrer"
                              className="w-8 h-8 object-contain" 
                            />
                         ) : (
                            <span className="text-xl">🛡️</span>
                         )}
                      </div>

                      <label className="flex-1 px-3 py-2 bg-slate-50 border border-slate-200 text-[10.5px] rounded-lg hover:bg-slate-100 cursor-pointer font-bold flex items-center justify-center gap-1.5">
                         <Upload className="w-3.5 h-3.5 text-indigo-600" /> Subir Logo Oficial
                         <input 
                           type="file" 
                           accept="image/*" 
                           onChange={handleLogoUpload} 
                           className="hidden" 
                         />
                      </label>
                   </div>
                </div>

                {/* Logo size slider */}
                <div className="space-y-1.5 border-t pt-2.5">
                  <div className="flex justify-between text-[11px]">
                    <span className="font-bold text-slate-550">Tamaño del Escudo</span>
                    <span className="font-mono font-bold text-indigo-650">{logoSize}px</span>
                  </div>
                  <input 
                    type="range" min="16" max="50" value={logoSize} 
                    onChange={e => setLogoSize(parseInt(e.target.value))}
                    className="w-full h-1 bg-slate-200 cursor-pointer accent-indigo-600"
                  />
                </div>

                {/* Fine adjustments */}
                <div className="space-y-2.5 border-t pt-2.5">
                  <span className="text-[10px] text-indigo-600 font-extrabold block uppercase tracking-wide">📍 Ajuste de Desplazamiento (Alineación)</span>
                  
                  <div className="space-y-1">
                    <div className="flex justify-between text-[10px]">
                      <span className="text-slate-500">Desplazar Horizontal (X)</span>
                      <span className="font-mono text-slate-750 font-bold">{logoXOffset}px</span>
                    </div>
                    <input 
                      type="range" min="-30" max="30" value={logoXOffset} 
                      onChange={e => setLogoXOffset(parseInt(e.target.value))}
                      className="w-full h-1 bg-slate-200 cursor-pointer accent-indigo-600"
                    />
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between text-[10px]">
                      <span className="text-slate-500">Desplazar Vertical (Y)</span>
                      <span className="font-mono text-slate-750 font-bold">{logoYOffset}px</span>
                    </div>
                    <input 
                      type="range" min="-15" max="15" value={logoYOffset} 
                      onChange={e => setLogoYOffset(parseInt(e.target.value))}
                      className="w-full h-1 bg-slate-200 cursor-pointer accent-indigo-600"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={() => { setLogoXOffset(0); setLogoYOffset(0); setLogoSize(26); }}
                    className="w-full py-1.5 bg-slate-50 text-[10px] font-extrabold text-slate-500 rounded-lg border border-slate-200 hover:bg-slate-100 cursor-pointer"
                  >
                    Restaurar Escala y Posición
                  </button>
                </div>
              </div>
            )}

            {/* TAB 3: VISIBLE FIELDS CHECKLIST */}
            {controlTab === 'fields' && (
              <div className="space-y-3 pt-1 animate-fade-in text-xs">
                <span className="text-[10px] text-indigo-700 font-black block uppercase tracking-wide">📝 Campos a Mostrar en el Frente</span>
                
                <div className="space-y-2 bg-slate-50 p-3 rounded-xl border border-slate-100">
                  <label className="flex items-center gap-2 cursor-pointer font-bold select-none text-[11px]">
                    <input 
                      type="checkbox" checked={showRutField} 
                      onChange={e => setShowRutField(e.target.checked)}
                      className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 h-3.5 w-3.5"
                    />
                    <span>Mostrar RUN / RUT Nacional</span>
                  </label>

                  <label className="flex items-center gap-2 cursor-pointer font-bold select-none text-[11px]">
                    <input 
                      type="checkbox" checked={showGradeField} 
                      onChange={e => setShowGradeField(e.target.checked)}
                      className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 h-3.5 w-3.5"
                    />
                    <span>Mostrar Curso / Nivel</span>
                  </label>

                  <label className="flex items-center gap-2 cursor-pointer font-bold select-none text-[11px]">
                    <input 
                      type="checkbox" checked={showJornadaField} 
                      onChange={e => setShowJornadaField(e.target.checked)}
                      className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 h-3.5 w-3.5"
                    />
                    <span>Mostrar Jornada Escolar</span>
                  </label>

                  <label className="flex items-center gap-2 cursor-pointer font-bold select-none text-[11px]">
                    <input 
                      type="checkbox" checked={showEnrollmentField} 
                      onChange={e => setShowEnrollmentField(e.target.checked)}
                      className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 h-3.5 w-3.5"
                    />
                    <span>Mostrar N° de Matrícula Oficial</span>
                  </label>

                  <label className="flex items-center gap-2 cursor-pointer font-bold select-none text-[11px]">
                    <input 
                      type="checkbox" checked={showSloganField} 
                      onChange={e => setShowSloganField(e.target.checked)}
                      className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 h-3.5 w-3.5"
                    />
                    <span>Sello o Slogan del Establecimiento</span>
                  </label>

                  <label className="flex items-center gap-2 cursor-pointer font-bold select-none text-[11px]">
                    <input 
                      type="checkbox" checked={showQrCode} 
                      onChange={e => setShowQrCode(e.target.checked)}
                      className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 h-3.5 w-3.5"
                    />
                    <span>Generar Código QR Dinámico</span>
                  </label>

                  {showQrCode && (
                    <div className="pl-5 mt-1 space-y-1">
                      <div className="flex justify-between text-[10px] text-slate-500 font-bold">
                        <span>Tamaño del QR:</span>
                        <span className="font-extrabold text-indigo-600">{qrCodeSize}px</span>
                      </div>
                      <input 
                        type="range" 
                        min="30" 
                        max="90" 
                        value={qrCodeSize} 
                        onChange={e => setQrCodeSize(Number(e.target.value))}
                        className="w-full h-1 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                      />
                    </div>
                  )}
                </div>

                {/* Institution Title Overrides */}
                <div className="space-y-1.5 border-t pt-2.5">
                  <label className="block text-[11px] font-bold text-slate-550">Nombre Institucional en Tarjeta</label>
                  <input
                    type="text"
                    value={institutionTitle}
                    onChange={e => setInstitutionTitle(e.target.value.toUpperCase())}
                    className="w-full bg-slate-50 border p-2 rounded-lg font-bold"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-[11px] font-bold text-slate-550">Subtítulo de Credencial</label>
                  <input
                    type="text"
                    value={institutionSubtitle}
                    onChange={e => setInstitutionSubtitle(e.target.value)}
                    className="w-full bg-slate-50 border p-2 rounded-lg font-semibold text-xs"
                  />
                </div>
              </div>
            )}

            {/* TAB 4: BACK SIDE WATERMARK & SIGNATURES */}
            {controlTab === 'back' && (
              <div className="space-y-3.5 pt-1 animate-fade-in text-xs">
                {/* Back side image uploader */}
                <div className="space-y-1 text-left">
                  <label className="block text-[10.5px] font-bold text-slate-550">Imagen de Fondo Reverso</label>
                  <div className="flex items-center gap-1.5">
                     <div className="w-8 h-8 border bg-slate-100 rounded-lg flex items-center justify-center shrink-0 overflow-hidden">
                        {backWatermarkImage ? (
                           <img 
                             src={backWatermarkImage} 
                             alt="Reverso preview" 
                             referrerPolicy="no-referrer"
                             className="w-full h-full object-contain" 
                           />
                        ) : (
                           <span className="text-sm">📷</span>
                        )}
                     </div>

                     <label className="flex-1 px-2.5 py-1.5 bg-slate-50 border text-[10px] rounded-lg hover:bg-slate-100 cursor-pointer font-bold flex items-center justify-center gap-1">
                        <Upload className="w-3.5 h-3.5 text-indigo-650" /> Seleccionar Fondo
                        <input 
                          type="file" 
                          accept="image/*" 
                          onChange={e => {
                            const file = e.target.files?.[0];
                            if (file) {
                               if (file.size > 2 * 1024 * 1024) {
                                  alert('Error: La imagen no debe pesar más de 2MB.');
                                  return;
                               }
                               const reader = new FileReader();
                               reader.onload = (event) => {
                                 if (event.target?.result) {
                                   setBackWatermarkImage(event.target.result as string);
                                 }
                               };
                               reader.readAsDataURL(file);
                            }
                          }} 
                          className="hidden" 
                        />
                     </label>
                     {backWatermarkImage && (
                       <button
                         type="button"
                         onClick={() => setBackWatermarkImage('')}
                         className="p-1.5 text-red-600 bg-red-50 border border-red-200 rounded-lg font-bold"
                       >
                         ❌
                       </button>
                     )}
                  </div>
                </div>

                {backWatermarkImage && (
                  <div className="space-y-2 border-t pt-2 bg-slate-50 p-2 rounded-lg text-[10.5px]">
                    <div className="space-y-1">
                      <span className="block font-bold text-slate-550">Ajuste de Fondo</span>
                      <div className="grid grid-cols-2 gap-1 font-bold">
                        <button
                          type="button"
                          onClick={() => setBackImageStyle('center-fit')}
                          className={`p-1 text-[10px] rounded border ${
                            backImageStyle === 'center-fit' ? 'bg-indigo-650 text-white' : 'bg-white text-slate-600'
                          }`}
                        >
                          Marca de Agua
                        </button>
                        <button
                          type="button"
                          onClick={() => setBackImageStyle('full-bg')}
                          className={`p-1 text-[10px] rounded border ${
                            backImageStyle === 'full-bg' ? 'bg-indigo-650 text-white' : 'bg-white text-slate-600'
                          }`}
                        >
                          Fondo Completo
                        </button>
                      </div>
                    </div>

                    {backImageStyle === 'center-fit' && (
                      <div className="space-y-1">
                        <div className="flex justify-between text-[10px]">
                          <span>Escala / Tamaño (%)</span>
                          <span className="font-mono text-indigo-750 font-bold">{backImageSize}%</span>
                        </div>
                        <input 
                          type="range" min="10" max="110" value={backImageSize} 
                          onChange={e => setBackImageSize(parseInt(e.target.value))}
                          className="w-full h-1 bg-slate-200 cursor-pointer accent-indigo-655"
                        />
                      </div>
                    )}

                    <div className="space-y-1">
                      <div className="flex justify-between text-[10px]">
                        <span>Opacidad (%)</span>
                        <span className="font-mono text-indigo-750 font-bold">{backImageOpacity}%</span>
                      </div>
                      <input 
                        type="range" min="5" max="100" value={backImageOpacity} 
                        onChange={e => setBackImageOpacity(parseInt(e.target.value))}
                        className="w-full h-1 bg-slate-200 cursor-pointer accent-indigo-655"
                      />
                    </div>
                  </div>
                )}

                {/* Digital Signature & stamp */}
                <div className="space-y-2 border-t pt-2.5">
                  <label className="flex items-center gap-2 cursor-pointer font-bold select-none text-[11px]">
                    <input 
                      type="checkbox" checked={showSignature} 
                      onChange={e => setShowSignature(e.target.checked)}
                      className="rounded border-slate-300 text-indigo-600 h-3.5 w-3.5"
                    />
                    <span>Habilitar Firma Digital de Autorización</span>
                  </label>

                  {showSignature && (
                    <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-100 space-y-1.5">
                      <div className="flex items-center gap-2">
                        {signatureImage && (
                          <img src={signatureImage} alt="Firma" className="w-10 h-6 object-contain border bg-white" />
                        )}
                        <label className="flex-1 px-2 py-1 bg-white border text-[9.5px] rounded hover:bg-slate-50 cursor-pointer font-bold text-center">
                          Subir Trazo / Firma
                          <input type="file" accept="image/*" onChange={handleSignatureUpload} className="hidden" />
                        </label>
                      </div>
                      <input 
                        type="text" value={signatureLabel} onChange={e => setSignatureLabel(e.target.value)}
                        placeholder="Cargo (Ej: Director)"
                        className="w-full p-1 border text-[10px] rounded font-bold"
                      />
                    </div>
                  )}
                </div>

                {/* Regulation & Emergency details on back */}
                <div className="space-y-2 border-t pt-2.5">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-550">Slogan en Anverso</label>
                    <input
                      type="text"
                      value={schoolSlogan}
                      onChange={e => setSchoolSlogan(e.target.value)}
                      placeholder="Ej: Disciplina y Saber"
                      className="w-full bg-slate-50 border p-1 rounded font-bold hover:bg-white text-xs mt-0.5"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-550">Reglamento en Reverso</label>
                    <textarea
                      rows={2}
                      value={backReturnInstructions}
                      onChange={e => setBackReturnInstructions(e.target.value)}
                      className="w-full bg-slate-50 border p-1 rounded text-xs mt-0.5 pointer-events-auto leading-tight"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-550">Contacto de Emergencia Reverso</label>
                    <input
                      type="text"
                      value={emergencyPhone}
                      onChange={e => setEmergencyPhone(e.target.value)}
                      className="w-full bg-slate-50 border p-1 rounded font-semibold text-xs mt-0.5"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-550">Sitio Web Colegio</label>
                      <input
                        type="text"
                        value={schoolWebsite}
                        onChange={e => setSchoolWebsite(e.target.value)}
                        className="w-full bg-slate-50 border p-1 rounded font-semibold text-xs mt-0.5"
                        placeholder="www.colegio.cl"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-550">Fono de Contacto</label>
                      <input
                        type="text"
                        value={schoolPhone}
                        onChange={e => setSchoolPhone(e.target.value)}
                        className="w-full bg-slate-50 border p-1 rounded font-semibold text-xs mt-0.5"
                        placeholder="+56 9 1234 5678"
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Print configuration drawer */}
            <div className="border-t pt-3 space-y-3">
              <span className="text-[10px] text-indigo-650 font-extrabold block uppercase tracking-wide">⚙️ Parámetros de Impresión de Salida</span>
              
              <div className="space-y-1.5">
                <label className="block text-[10px] font-bold text-slate-500">Dispositivo Impresor Objetivo</label>
                <div className="grid grid-cols-2 gap-2 text-[10px]">
                  <button
                    type="button"
                    onClick={() => setTargetPrinter('pvc')}
                    className={`p-2 font-bold border rounded-lg flex items-center justify-center gap-1 cursor-pointer transition-all ${
                      targetPrinter === 'pvc' ? 'bg-slate-900 text-white border-slate-900 shadow-sm' : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    💳 Impresora PVC (CR-80)
                  </button>
                  <button
                    type="button"
                    onClick={() => setTargetPrinter('sheet')}
                    className={`p-2 font-bold border rounded-lg flex items-center justify-center gap-1 cursor-pointer transition-all ${
                      targetPrinter === 'sheet' ? 'bg-slate-900 text-white border-slate-900 shadow-sm' : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    📄 Hoja Estándar A4/Carta
                  </button>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-[10px] font-bold text-slate-550">Caras / Modo de Impresión</label>
                <select
                  value={duplexPrintMode}
                  onChange={e => setDuplexPrintMode(e.target.value as any)}
                  className="w-full bg-slate-50 border p-1.5 rounded-lg text-[11px] font-bold"
                >
                  <option value="both-duplex">Páginas Alternadas (Dúplex Automático PVC)</option>
                  <option value="front-only">Solo Cara Delantera (Anverso)</option>
                  <option value="back-only">Solo Cara Trasera (Reverso)</option>
                  <option value="side-by-side">Frente y Reverso en Fila (Folleto/Doblado)</option>
                </select>
              </div>

              {targetPrinter === 'sheet' && (
                <div className="space-y-1 bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                  <div className="flex justify-between text-[10px] font-bold">
                    <span>Columnas por Fila (Hoja Carta)</span>
                    <span className="font-mono text-indigo-700">{sheetColumns} Col</span>
                  </div>
                  <input 
                    type="range" min="1" max="3" value={sheetColumns} 
                    onChange={e => setSheetColumns(parseInt(e.target.value))}
                    className="w-full h-1 bg-slate-200 cursor-pointer accent-indigo-650"
                  />
                </div>
              )}
            </div>

          </div>
        </div>

        {/* COLUMN 2: INTERACTIVE LIVE PREVIEW (4 Cols) */}
        <div className="lg:col-span-4 flex flex-col items-center justify-start space-y-4">
          <div className="w-full bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-4 text-center">
            
            {/* Student Preview selector with fine search filtering */}
            <div className="text-left space-y-2">
              <label className="block font-black text-slate-900 text-xs uppercase tracking-wide flex items-center gap-1.5">
                <Eye className="w-4 h-4 text-indigo-650" />
                Filtros de Previsualización
              </label>
              
              <div className="grid grid-cols-3 gap-1 pb-1">
                <div>
                  <span className="text-[9px] text-slate-400 font-extrabold block mb-0.5 uppercase">Curso</span>
                  <select
                    value={previewFilterCourse}
                    onChange={e => setPreviewFilterCourse(e.target.value)}
                    className="w-full bg-slate-50 text-[10px] border rounded-md p-1 font-bold"
                  >
                    <option value="Todos">🏫 Todos</option>
                    {availableCourses.map(ac => (
                      <option key={ac} value={ac}>{ac}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <span className="text-[9px] text-slate-400 font-extrabold block mb-0.5 uppercase">Jornada</span>
                  <select
                    value={previewFilterJornada}
                    onChange={e => setPreviewFilterJornada(e.target.value)}
                    className="w-full bg-slate-50 text-[10px] border rounded-md p-1 font-bold"
                  >
                    <option value="Todos">🌅 Todas</option>
                    <option value="Mañana">☀️ Mañana</option>
                    <option value="Tarde">⛅ Tarde</option>
                    <option value="Noche">🌙 Noche</option>
                    <option value="Jornada Completa">🏫 J. Comp</option>
                  </select>
                </div>
                <div>
                  <span className="text-[9px] text-slate-400 font-extrabold block mb-0.5 uppercase">Fotos</span>
                  <select
                    value={previewFilterPhoto}
                    onChange={e => setPreviewFilterPhoto(e.target.value)}
                    className="w-full bg-slate-50 text-[10px] border rounded-md p-1 font-bold"
                  >
                    <option value="Todos">🖼️ Todos</option>
                    <option value="ConFoto">✅ Con Foto</option>
                    <option value="SinFoto">❌ Sin Foto</option>
                  </select>
                </div>
              </div>

              <select
                value={selectedStudentId}
                onChange={e => setSelectedStudentId(e.target.value)}
                disabled={activeRole === 'Estudiante'}
                className="w-full bg-slate-50 text-xs border rounded-lg p-2.5 font-bold focus:outline-none"
              >
                {previewFilteredStudents.map(s => (
                  <option key={s.id} value={s.id}>{s.studentName} [RUT: {s.rut}]</option>
                ))}
                {previewFilteredStudents.length === 0 && (
                  <option value="">No hay alumnos con estos filtros</option>
                )}
              </select>
            </div>

            {/* REAL-TIME CARD COMPONENT MOCKUP */}
            {currentStudent ? (
              <div className="flex flex-col items-center justify-center py-4 space-y-4">
                <span className="text-[9.5px] bg-indigo-50 border border-indigo-100 text-indigo-700 font-extrabold px-3 py-1 rounded-full uppercase tracking-wider flex items-center gap-1">
                  <Sparkles className="w-3 h-3 text-indigo-500 animate-pulse" />
                  {activeSide === 'front' ? 'Vista Delantera (Anverso)' : 'Vista Trasera (Reverso)'} • {cardOrientation === 'horizontal' ? 'Horizontal' : 'Vertical'}
                </span>

                {/* PHYSICAL SIMULATED CONTAINER */}
                <div 
                  className={`relative bg-slate-100 p-1 shadow-xl border border-slate-300 overflow-hidden shrink-0 flex items-center justify-center transition-all duration-300 ${
                    cardOrientation === 'horizontal' 
                      ? 'w-[325px] h-[205px]' 
                      : 'w-[205px] h-[325px]'
                  }`}
                  style={{ borderRadius: `${cardBorderRadius + 4}px` }}
                  id="pvc-card-live"
                >
                  <div 
                    className="w-full h-full rounded-xl flex flex-col justify-between overflow-hidden relative border border-slate-200 shadow-3xs"
                    style={{ 
                      ...getCardBgStyle(activeSide),
                      borderRadius: `${cardBorderRadius}px` 
                    }}
                  >
                     {/* ANVERSO (FRONT SIDE) VIEW */}
                     {activeSide === 'front' ? (
                       cardOrientation === 'horizontal' ? (
                         // HORIZONTAL FRONT CARD
                         <div className="w-full h-full flex flex-col justify-between relative text-left">
                            {/* Accent Top bar */}
                            <div className="text-white p-2.5 flex items-center justify-between" style={{ backgroundColor: schoolColor || '#4f46e5' }}>
                               <div className="flex items-center gap-1.5 leading-none">
                                  <div 
                                    className="bg-white/20 rounded flex items-center justify-center shrink-0 overflow-hidden"
                                    style={{ 
                                      width: `${logoSize}px`, 
                                      height: `${logoSize}px`,
                                      transform: `translate(${logoXOffset}px, ${logoYOffset}px)`,
                                      transition: 'all 0.1s ease-out'
                                    }}
                                  >
                                    {schoolLogo && schoolLogo !== '🛡️' ? (
                                      <img src={schoolLogo} alt="Logo" referrerPolicy="no-referrer" className="w-[100%] h-[100%] object-contain" />
                                    ) : (
                                      <span style={{ fontSize: `${logoSize * 0.6}px` }}>🛡️</span>
                                    )}
                                  </div>
                                  <div>
                                     <span className="uppercase font-black block tracking-wider font-sans truncate max-w-[170px]" style={{ fontSize: `${titleFontSize}px` }}>
                                       {institutionTitle}
                                     </span>
                                     <span className="text-white/80 tracking-tight block font-sans" style={{ fontSize: `${subtitleFontSize}px` }}>
                                       {institutionSubtitle}
                                     </span>
                                  </div>
                               </div>
                               <span className="text-[8px] font-mono bg-white/25 px-1 rounded font-black shrink-0">#{currentStudent.enrollmentNumber}</span>
                            </div>

                            {/* Middle layout */}
                            <div className="flex-1 p-2.5 flex gap-3.5 items-center justify-between overflow-hidden bg-transparent">
                               
                               {/* Selfie Upload Interactive Avatar Frame */}
                               <label className="group relative w-15 h-19 border border-slate-300 bg-slate-50 flex flex-col items-center justify-center cursor-pointer overflow-hidden shrink-0 shadow-3xs"
                                 style={{ borderRadius: photoFrameStyle === 'circle' ? '50%' : photoFrameStyle === 'rounded' ? '8px' : '0px' }}
                               >
                                  {currentStudent.photoUrl ? (
                                    <img 
                                      src={currentStudent.photoUrl} 
                                      alt={currentStudent.studentName} 
                                      referrerPolicy="no-referrer"
                                      className="w-full h-full object-cover" 
                                    />
                                  ) : (
                                    <>
                                      <span className="text-lg group-hover:scale-110 transition-all">📸</span>
                                      <span className="text-[6px] text-slate-400 font-extrabold uppercase text-center">Subir</span>
                                    </>
                                  )}
                                  <input 
                                    type="file" accept="image/*" 
                                    onChange={e => handleCardSelfieUpload(currentStudent.id, e)}
                                    className="hidden" 
                                  />
                                  <div className="absolute inset-0 bg-slate-900/60 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                                    <span className="text-[7.5px] font-black text-white uppercase font-mono">Cambiar</span>
                                  </div>
                               </label>

                               {/* Text attributes details */}
                               <div className="flex-grow text-left overflow-hidden space-y-0.5">
                                 <strong 
                                   className={`text-slate-900 block line-clamp-2 leading-tight uppercase ${textStyles.name.fontClass} ${textStyles.name.alignClass}`}
                                   style={textStyles.name.styles}
                                 >
                                   {currentStudent.studentName}
                                 </strong>
                                 
                                 {showGradeField && (
                                   <span 
                                     className={`block text-slate-600 uppercase font-bold truncate ${textStyles.details.fontClass} ${textStyles.details.alignClass}`}
                                     style={textStyles.details.styles}
                                   >
                                     CURSO: {currentStudent.grade}
                                   </span>
                                 )}
                                 
                                 <div 
                                   className={`space-y-0.5 border-t border-slate-100 pt-1 mt-0.5 font-mono leading-none ${textStyles.details.fontClass} ${textStyles.details.alignClass}`}
                                   style={textStyles.details.styles}
                                 >
                                   {showRutField && (
                                     <div><span className="text-slate-400 font-extrabold">RUT:</span> <span className="text-slate-950 font-black">{currentStudent.rut}</span></div>
                                   )}
                                   {currentStudent.unauthorizedWithdrawalAlert && currentStudent.unauthorizedWithdrawalAlert.trim() && !currentStudent.unauthorizedWithdrawalAlert.toLowerCase().includes('sin restricciones') && (
                                     <div className="mt-0.5 inline-flex items-center gap-0.5 bg-red-100 text-red-800 border border-red-200 px-1 py-0.5 rounded-[3px] text-[5px] font-extrabold uppercase tracking-tighter">
                                       <span>🚫 REST. RETIRO</span>
                                     </div>
                                   )}
                                   {currentStudent.lunchPermissionOutside && currentStudent.lunchPermissionOutside.trim() && (
                                     <div className="mt-0.5 inline-flex items-center gap-0.5 bg-emerald-100 text-emerald-800 border border-emerald-200 px-1 py-0.5 rounded-[3px] text-[5px] font-extrabold uppercase tracking-tighter ml-1">
                                       <span>🍴 ALMUERZO FUERA</span>
                                     </div>
                                   )}
                                   {showJornadaField && (
                                     <div><span className="text-slate-400 font-extrabold">JORNADA:</span> <span className="text-indigo-700 font-black uppercase text-[7px]">{courseJornadaMap[currentStudent.grade || ''] || 'Jornada Completa'}</span></div>
                                   )}
                                   {showEnrollmentField && (
                                     <div><span className="text-slate-400 font-extrabold">N° MAT:</span> <span className="text-slate-900 font-bold">{formatStudentId(currentStudent.id, currentStudent.enrollmentNumber)}</span></div>
                                   )}
                                   {currentStudent.exitMethod === 'transportista' && (
                                     <div className="text-[7.5px] text-amber-700 font-extrabold uppercase mt-0.5">
                                       <span>🚌 {currentStudent.transportistType === 'colegio' ? `Recorrido: ${currentStudent.transportistRoute || 'Interna'}` : `Transportista: ${currentStudent.transportistName || 'Particular'}`}</span>
                                     </div>
                                   )}
                                 </div>
                               </div>

                               {/* Barcode/QR scan to student RUT */}
                               {showQrCode && (
                                 <div 
                                   className="border rounded bg-white flex flex-col items-center justify-center shrink-0 p-0.5 border-slate-300 relative overflow-visible shadow-3xs"
                                   style={{ width: `${qrCodeSize}px`, height: `${qrCodeSize}px` }}
                                 >
                                   <img 
                                     src={`https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(currentStudent.rut)}`} 
                                     alt="QR" 
                                     referrerPolicy="no-referrer"
                                     className="w-full h-full object-contain"
                                   />
                                   {currentStudent.exitMethod && (
                                     <div 
                                       className={`absolute -top-1.5 -right-1.5 ${
                                         currentStudent.exitMethod === 'solo' 
                                           ? 'bg-blue-600' 
                                           : currentStudent.exitMethod === 'apoderado' 
                                           ? 'bg-emerald-600' 
                                           : 'bg-amber-500'
                                       } text-white rounded-full flex items-center justify-center shadow-md border border-white`}
                                       style={{ 
                                         width: `${Math.max(12, qrCodeSize * 0.35)}px`, 
                                         height: `${Math.max(12, qrCodeSize * 0.35)}px`,
                                         fontSize: `${Math.max(7, qrCodeSize * 0.20)}px`
                                       }}
                                       title={`Método de retiro: ${
                                         currentStudent.exitMethod === 'solo' 
                                           ? 'Se va solo' 
                                           : currentStudent.exitMethod === 'apoderado' 
                                           ? 'Con apoderado' 
                                           : 'En transportista'
                                       }`}
                                     >
                                       {currentStudent.exitMethod === 'solo' ? '🚶' : currentStudent.exitMethod === 'apoderado' ? '🧑‍🧑‍🧒' : '🚌'}
                                     </div>
                                   )}
                                 </div>
                               )}
                            </div>

                            {/* Slogan Footer */}
                            {showSloganField && (
                              <div 
                                className={`bg-slate-50 border-t p-1 text-center text-slate-500 italic ${textStyles.slogan.fontClass}`}
                                style={textStyles.slogan.styles}
                              >
                                "{schoolSlogan || 'Educando con Sabiduria, Virtud y Respeto'}"
                              </div>
                            )}
                             {/* ZenClass Mandatory System Footer */}
                             <div className="bg-slate-950 text-white text-[5.5px] px-2.5 py-0.5 flex items-center justify-between font-bold tracking-wide z-10 shrink-0">
                               <div className="flex items-center gap-1">
                                 <span className="text-emerald-400">⚡</span>
                                 <span>SISTEMA DE ACCESOS <strong>ZENCLASS</strong></span>
                               </div>
                               <span className="text-indigo-300 font-mono tracking-tight font-black">www.zenclass.cl</span>
                             </div>
                         </div>
                       ) : (
                         // VERTICAL FRONT CARD
                         <div className="w-full h-full flex flex-col justify-between text-center relative">
                            {/* Accent Top bar */}
                            <div className="text-white p-2.5 text-center space-y-0.5" style={{ backgroundColor: schoolColor || '#4f46e5' }}>
                               <div className="rounded bg-white/20 flex items-center justify-center mx-auto shrink-0 overflow-hidden" style={{ width: `${logoSize}px`, height: `${logoSize}px`, transform: `translate(${logoXOffset}px, ${logoYOffset}px)`, transition: 'all 0.1s ease-out' }}>
                                 {schoolLogo && schoolLogo !== '🛡️' ? (
                                   <img src={schoolLogo} alt="Logo" referrerPolicy="no-referrer" className="w-[100%] h-[100%] object-contain" />
                                 ) : (
                                   <span className="text-sm">🛡️</span>
                                 )}
                               </div>
                               <span className="uppercase font-black block tracking-wide truncate max-w-[190px] mx-auto font-sans" style={{ fontSize: `${titleFontSize}px` }}>
                                 {institutionTitle}
                               </span>
                               <span className="text-white/70 block font-sans" style={{ fontSize: `${subtitleFontSize}px` }}>
                                 {institutionSubtitle}
                               </span>
                            </div>

                            {/* Main vertical layout */}
                            <div className="flex-grow p-2.5 flex flex-col items-center justify-center space-y-2">
                               {/* Avatar Circle/Frame upload photo */}
                               <label className="group relative w-15 h-19 border border-slate-305 bg-slate-50 flex flex-col items-center justify-center cursor-pointer rounded overflow-hidden shrink-0"
                                 style={{ borderRadius: photoFrameStyle === 'circle' ? '50%' : photoFrameStyle === 'rounded' ? '8px' : '0px' }}
                               >
                                  {currentStudent.photoUrl ? (
                                    <img 
                                      src={currentStudent.photoUrl} 
                                      alt={currentStudent.studentName} 
                                      referrerPolicy="no-referrer"
                                      className="w-full h-full object-cover" 
                                    />
                                  ) : (
                                    <>
                                      <span className="text-lg group-hover:scale-115 transition-transform">📸</span>
                                      <span className="text-[6px] text-slate-400 font-extrabold uppercase mt-0.5">Subir</span>
                                    </>
                                  )}
                                  <input 
                                    type="file" accept="image/*" 
                                    onChange={e => handleCardSelfieUpload(currentStudent.id, e)}
                                    className="hidden" 
                                  />
                                  <div className="absolute inset-0 bg-slate-900/60 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                                    <span className="text-[7.5px] font-black text-white uppercase font-mono">Cambiar</span>
                                  </div>
                               </label>

                               <div className="space-y-0.5 text-center w-full max-w-[190px] overflow-hidden">
                                  <strong 
                                    className={`text-slate-900 block truncate leading-tight uppercase ${textStyles.name.fontClass} ${textStyles.name.alignClass}`}
                                    style={textStyles.name.styles}
                                  >
                                    {currentStudent.studentName}
                                  </strong>
                                  {showGradeField && (
                                    <span 
                                      className={`block text-slate-650 uppercase font-extrabold truncate ${textStyles.details.fontClass} ${textStyles.details.alignClass}`}
                                      style={textStyles.details.styles}
                                    >
                                      CURSO: {currentStudent.grade}
                                    </span>
                                  )}
                               </div>

                               <div className={`space-y-0.5 text-[8.5px] font-mono text-center leading-none ${textStyles.details.fontClass} ${textStyles.details.alignClass}`} style={textStyles.details.styles}>
                                 {showRutField && (
                                   <div><span className="text-slate-400">RUT:</span> <span className="text-slate-900 font-black">{currentStudent.rut}</span></div>
                                 )}
                                 {showJornadaField && (
                                   <div className="text-[7px] text-indigo-700 font-bold uppercase mt-0.5">JORNADA: {courseJornadaMap[currentStudent.grade || ''] || 'Jor. Completa'}</div>
                                 )}
                                 {showEnrollmentField && (
                                   <div className="text-[7px] text-slate-500 font-bold uppercase">N° MAT: {formatStudentId(currentStudent.id, currentStudent.enrollmentNumber)}</div>
                                 )}
                                 {currentStudent.exitMethod === 'transportista' && (
                                   <div className="text-[7px] text-amber-700 font-black uppercase mt-0.5">
                                     🚌 {currentStudent.transportistType === 'colegio' ? `Recorrido: ${currentStudent.transportistRoute || 'Interna'}` : `Transportista: ${currentStudent.transportistName || 'Particular'}`}
                                   </div>
                                 )}
                                 {currentStudent.unauthorizedWithdrawalAlert && currentStudent.unauthorizedWithdrawalAlert.trim() && !currentStudent.unauthorizedWithdrawalAlert.toLowerCase().includes('sin restricciones') && (
                                   <div className="mt-1 inline-flex items-center gap-0.5 bg-red-100 text-red-800 border border-red-200 px-1.5 py-0.5 rounded-[3px] text-[5.5px] font-black uppercase tracking-tight mx-auto block w-fit">
                                     <span>🚫 REST. RETIRO</span>
                                   </div>
                                 )}
                                 {currentStudent.lunchPermissionOutside && currentStudent.lunchPermissionOutside.trim() && (
                                   <div className="mt-1 inline-flex items-center gap-0.5 bg-emerald-100 text-emerald-800 border border-emerald-200 px-1.5 py-0.5 rounded-[3px] text-[5.5px] font-black uppercase tracking-tight mx-auto block w-fit">
                                     <span>🍴 ALMUERZO FUERA</span>
                                   </div>
                                 )}
                                 
                                 {showQrCode && (
                                   <div 
                                     className="border rounded bg-white flex flex-col items-center justify-center shrink-0 p-0.5 border-slate-300 relative overflow-visible shadow-3xs mt-1.5 mx-auto"
                                     style={{ width: `${qrCodeSize}px`, height: `${qrCodeSize}px` }}
                                   >
                                     <img 
                                       src={`https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(currentStudent.rut)}`} 
                                       alt="QR" 
                                       referrerPolicy="no-referrer"
                                       className="w-full h-full object-contain"
                                     />
                                     {currentStudent.exitMethod && (
                                       <div 
                                         className={`absolute -top-1.5 -right-1.5 ${
                                           currentStudent.exitMethod === 'solo' 
                                             ? 'bg-blue-600' 
                                             : currentStudent.exitMethod === 'apoderado' 
                                             ? 'bg-emerald-600' 
                                             : 'bg-amber-500'
                                         } text-white rounded-full flex items-center justify-center shadow-md border border-white`}
                                         style={{ 
                                           width: `${Math.max(12, qrCodeSize * 0.35)}px`, 
                                           height: `${Math.max(12, qrCodeSize * 0.35)}px`,
                                           fontSize: `${Math.max(7, qrCodeSize * 0.20)}px`
                                         }}
                                         title={`Método de retiro: ${
                                           currentStudent.exitMethod === 'solo' 
                                             ? 'Se va solo' 
                                             : currentStudent.exitMethod === 'apoderado' 
                                             ? 'Con apoderado' 
                                             : 'En transportista'
                                         }`}
                                        >
                                          {currentStudent.exitMethod === 'solo' ? '🚶' : currentStudent.exitMethod === 'apoderado' ? '🧑‍🧑‍🧒' : '🚌'}
                                        </div>
                                      )}
                                   </div>
                                 )}
                               </div>
                            </div>

                            {/* Slogan Footer */}
                            {showSloganField && (
                              <div className={`bg-slate-50 border-t p-1 text-center text-slate-500 italic ${textStyles.slogan.fontClass}`} style={textStyles.slogan.styles}>
                                "{schoolSlogan || 'Saber, Virtud y Respeto'}"
                              </div>
                            )}
                             {/* ZenClass Mandatory System Footer */}
                             <div className="bg-slate-950 text-white text-[5.5px] px-2.5 py-0.5 flex items-center justify-between font-bold tracking-wide z-10 shrink-0">
                               <div className="flex items-center gap-1">
                                 <span className="text-emerald-400">⚡</span>
                                 <span>SISTEMA DE ACCESOS <strong>ZENCLASS</strong></span>
                               </div>
                               <span className="text-indigo-300 font-mono tracking-tight font-black">www.zenclass.cl</span>
                             </div>
                         </div>
                       )
                     ) : (
                       // REVERSO (BACK SIDE) VIEW
                       cardOrientation === 'horizontal' ? (
                         // HORIZONTAL BACK CARD
                         <div className="w-full h-full flex flex-col justify-between p-3 space-y-2 text-left relative overflow-hidden">
                            {/* Watermark Back image overlay */}
                            {backWatermark && backImageStyle === 'center-fit' && (
                              <img 
                                src={backWatermark}
                                alt="Watermark"
                                referrerPolicy="no-referrer"
                                className="absolute pointer-events-none select-none object-contain"
                                style={{
                                  width: `${backWatermarkSize}px`,
                                  height: `${backWatermarkSize}px`,
                                  opacity: backWatermarkOpacity,
                                  left: `${backWatermarkX}%`,
                                  top: `${backWatermarkY}%`,
                                  transform: 'translate(-50%, -50%)',
                                  zIndex: 0
                                }}
                              />
                            )}
                            <div className="border-b border-slate-200 pb-1 z-10">
                               <strong className="text-slate-900 uppercase font-black text-[8px] block tracking-wide">REGLAMENTO DE USO INSTITUCIONAL</strong>
                               <p className="text-[7px] text-slate-500 leading-tight mt-0.5">{backReturnInstructions}</p>
                            </div>

                            {/* Detailed safety restrictions / lunch permissions */}
                            <div className="space-y-1 bg-slate-50/80 p-1 rounded border border-slate-200 z-10 text-[6px]">
                              {currentStudent.unauthorizedWithdrawalAlert && currentStudent.unauthorizedWithdrawalAlert.trim() && !currentStudent.unauthorizedWithdrawalAlert.toLowerCase().includes('sin restricciones') && (
                                <div className="leading-tight text-slate-700">
                                  <strong className="text-red-750 font-extrabold uppercase">🚫 Restricción Retiro:</strong>{" "}
                                  <span className="text-slate-650">{currentStudent.unauthorizedWithdrawalAlert}</span>
                                </div>
                              )}
                              
                              {currentStudent.lunchPermissionOutside && currentStudent.lunchPermissionOutside.trim() ? (
                                <div className="leading-tight text-slate-700 border-t border-slate-100 pt-0.5 mt-0.5">
                                  <strong className="text-emerald-750 font-extrabold uppercase">🍴 Permiso Almuerzo:</strong>{" "}
                                  <span className="text-slate-650">{currentStudent.lunchPermissionOutside}</span>
                                </div>
                              ) : (
                                <div className="leading-tight text-slate-400 italic border-t border-slate-100 pt-0.5 mt-0.5">
                                  ✗ Almuerzo en recinto: Sin autorización de salida de alumnos.
                                </div>
                              )}
                            </div>

                            <div className="grid grid-cols-2 gap-2 items-center z-10">
                              <div className="bg-white p-1 rounded border flex flex-col justify-center text-[5.5px] text-slate-600 font-mono leading-tight">
                                 <div><span className="font-bold text-slate-400">EMERGENCIA:</span> <span className="font-black text-slate-800">{emergencyPhone}</span></div>
                                 {schoolPhone && <div className="mt-0.5"><span className="font-bold text-slate-400">CONTACTO:</span> <span className="font-black text-slate-800">{schoolPhone}</span></div>}
                              </div>

                              <div className="bg-white p-1 rounded border flex flex-col justify-center text-[5.5px] text-slate-650 font-mono leading-tight">
                                 {schoolWebsite && <div><span className="font-bold text-slate-400">WEB COLEGIO:</span> <span className="font-black text-indigo-700 block truncate">{schoolWebsite}</span></div>}
                                 {!schoolWebsite && <span className="font-bold text-indigo-650">🏫 Tarjeta Emitida</span>}
                              </div>
                            </div>

                            {/* ZenClass Mandatory System Footer */}
                            <div className="bg-slate-950 text-white text-[5.5px] px-2.5 py-0.5 flex items-center justify-between font-bold tracking-wide z-10 shrink-0">
                              <div className="flex items-center gap-1">
                                <span className="text-emerald-400">⚡</span>
                                <span>SISTEMA DE ACCESOS <strong>ZENCLASS</strong></span>
                              </div>
                              <span className="text-indigo-300 font-mono tracking-tight font-black">www.zenclass.cl</span>
                            </div>
                         </div>
                       ) : (
                         // VERTICAL BACK CARD
                         <div className="w-full h-full flex flex-col justify-between p-3 text-center relative overflow-hidden">
                            {/* Watermark Back image overlay */}
                            {backWatermark && backImageStyle === 'center-fit' && (
                              <img 
                                src={backWatermark}
                                alt="Watermark"
                                referrerPolicy="no-referrer"
                                className="absolute pointer-events-none select-none object-contain"
                                style={{
                                  width: `${backWatermarkSize}px`,
                                  height: `${backWatermarkSize}px`,
                                  opacity: backWatermarkOpacity,
                                  left: `${backWatermarkX}%`,
                                  top: `${backWatermarkY}%`,
                                  transform: 'translate(-50%, -50%)',
                                  zIndex: 0
                                }}
                              />
                            )}
                            <div className="space-y-1 text-center z-10">
                               <strong className="text-slate-900 uppercase font-black text-[8px] block tracking-wide border-b pb-1">REGLAMENTO</strong>
                               <p className="text-[7px] text-slate-500 leading-tight text-center">{backReturnInstructions}</p>
                            </div>

                            {showSignature && signatureImage && (
                              <div className="text-center flex flex-col items-center leading-none z-10">
                                <img src={signatureImage} alt="Firma" className="h-6 object-contain" />
                                <span className="text-[5.5px] font-mono uppercase text-slate-400 mt-0.5 border-t pt-0.5">{signatureLabel}</span>
                              </div>
                            )}

                            {/* Detailed safety restrictions / lunch permissions */}
                            <div className="space-y-0.5 bg-slate-50/80 p-1 rounded border border-slate-200 z-10 text-[6px] text-left">
                              {currentStudent.unauthorizedWithdrawalAlert && currentStudent.unauthorizedWithdrawalAlert.trim() && !currentStudent.unauthorizedWithdrawalAlert.toLowerCase().includes('sin restricciones') && (
                                <div className="leading-tight text-slate-700">
                                  <strong className="text-red-750 font-extrabold uppercase text-[5.5px]">🚫 Restricción Retiro:</strong>{" "}
                                  <span className="text-slate-600 font-medium">{currentStudent.unauthorizedWithdrawalAlert}</span>
                                </div>
                              )}
                              
                              {currentStudent.lunchPermissionOutside && currentStudent.lunchPermissionOutside.trim() ? (
                                <div className="leading-tight text-slate-700 border-t border-slate-100 pt-0.5 mt-0.5">
                                  <strong className="text-emerald-750 font-extrabold uppercase text-[5.5px]">🍴 Permiso Almuerzo:</strong>{" "}
                                  <span className="text-slate-600 font-medium">{currentStudent.lunchPermissionOutside}</span>
                                </div>
                              ) : (
                                <div className="leading-tight text-slate-400 italic border-t border-slate-100 pt-0.5 mt-0.5 text-[5.5px]">
                                  ✗ Almuerzo en recinto: Sin autorización de salida.
                                </div>
                              )}
                            </div>

                            <div className="bg-white p-1 rounded border border-slate-200 text-[5.5px] text-slate-500 space-y-0.5 font-mono text-center z-10 leading-tight">
                               <span className="block font-bold text-slate-400 text-[5px]">CONTACTO DE SEGURIDAD</span>
                               <span className="block font-black text-slate-800 truncate">EMERGENCIA: {emergencyPhone}</span>
                               {schoolPhone && <span className="block font-black text-slate-850 truncate">FONO: {schoolPhone}</span>}
                               {schoolWebsite && <span className="block font-bold text-indigo-700 truncate">{schoolWebsite}</span>}
                            </div>

                            {/* ZenClass Mandatory System Footer */}
                            <div className="bg-slate-950 text-white text-[5.5px] px-2 py-0.5 flex items-center justify-between font-bold tracking-wide z-10 shrink-0">
                              <div className="flex items-center gap-1">
                                <span className="text-emerald-400">⚡</span>
                                <span>SISTEMA <strong>ZENCLASS</strong></span>
                              </div>
                              <span className="text-indigo-300 font-mono text-[5px]">www.zenclass.cl</span>
                            </div>
                         </div>
                       )
                     )}

                  </div>
                </div>

                {/* Switch Face Buttons */}
                <div className="w-full flex justify-center gap-1.5">
                   <button
                     onClick={() => setActiveSide(activeSide === 'front' ? 'back' : 'front')}
                     className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl flex items-center justify-center gap-1.5 font-extrabold text-xs cursor-pointer shadow-sm"
                   >
                     <RefreshCw className="w-3.5 h-3.5" /> 
                     Girar Credencial (Frente/Atrás)
                   </button>
                   
                   <button
                     onClick={() => setCardOrientation(cardOrientation === 'horizontal' ? 'vertical' : 'horizontal')}
                     className="px-3 py-2 bg-slate-50 hover:bg-slate-100 text-slate-700 rounded-xl border flex items-center justify-center gap-1 font-bold text-xs cursor-pointer"
                   >
                     Orientación
                   </button>
                </div>

                {/* Fast Print Active Student Button */}
                {isFastPrintEnabled && currentStudent && (
                  <button
                    onClick={() => {
                      setSelectedStudentIds([currentStudent.id]);
                      setIsTriggeringQuickPrint(true);
                      setShowBulkPrintView(true);
                    }}
                    className="w-full py-2.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white rounded-xl flex items-center justify-center gap-2 font-black text-xs cursor-pointer shadow-md transition-all uppercase tracking-wider animate-pulse border border-amber-300"
                  >
                    <span>⚡</span> Imprimir de Inmediato
                  </button>
                )}
              </div>
            ) : (
              <div className="py-12 text-slate-400 font-bold">Seleccione un estudiante de la base de datos.</div>
            )}
          </div>
        </div>

        {/* COLUMN 3: STUDENT DATABASE & ADVANCED BULK SELECTION (4 Cols) */}
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-white rounded-xl border border-slate-205 p-5 shadow-sm space-y-4 flex flex-col justify-between h-full">
             
             <div className="space-y-2">
                <div className="flex justify-between items-center border-b pb-2">
                  <h3 className="font-extrabold text-slate-900 text-xs uppercase tracking-wide flex items-center gap-1.5">
                     <CheckSquare className="w-4 h-4 text-indigo-650" />
                     Base de Alumnos de Alta
                  </h3>
                  <span className="text-[9.5px] bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded-full font-bold">Live</span>
                </div>
                
                <p className="text-slate-450 text-[11px] leading-tight">
                   Filtre y marque alumnos para emitir credenciales individuales o por lotes completos.
                </p>
             </div>

             {/* Search/Filters */}
             <div className="space-y-2 pt-2 text-xs">
                <div className="relative">
                  <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Buscar alumno por nombre o RUT..."
                    value={bulkSearch}
                    onChange={e => setBulkSearch(e.target.value)}
                    className="w-full bg-slate-50 pl-8 pr-3 py-2 text-xs rounded-xl border focus:bg-white focus:outline-none font-medium"
                  />
                </div>

                <div className="grid grid-cols-2 gap-1.5">
                  <div>
                    <span className="text-[9px] text-slate-400 font-bold uppercase">Nivel/Curso</span>
                    <select
                      value={bulkFilterCourse}
                      onChange={e => setBulkFilterCourse(e.target.value)}
                      className="w-full bg-slate-50 text-xs border rounded-lg p-1.5 font-bold"
                    >
                      <option value="Todos">🏫 Todos</option>
                      {availableCourses.map(ac => (
                        <option key={ac} value={ac}>{ac}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <span className="text-[9px] text-slate-400 font-bold uppercase">Fotografía</span>
                    <select
                      value={bulkFilterPhoto}
                      onChange={e => setBulkFilterPhoto(e.target.value)}
                      className="w-full bg-slate-50 text-xs border rounded-lg p-1.5 font-bold"
                    >
                      <option value="Todos">🖼️ Todos</option>
                      <option value="ConFoto">Con Foto</option>
                      <option value="SinFoto">Sin Foto</option>
                    </select>
                  </div>
                </div>
             </div>

             {/* Action Selection Buttons */}
             <div className="grid grid-cols-3 gap-1 pt-1 text-[9.5px] font-black uppercase">
                <button
                  type="button" onClick={selectAllVisible}
                  className="py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-center font-black cursor-pointer border"
                >
                   Todo lo Filtrado
                </button>
                <button
                  type="button" onClick={selectAllWithPhoto}
                  className="py-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 rounded-lg text-center font-black cursor-pointer border border-emerald-100"
                >
                   Solo con Foto
                </button>
                <button
                  type="button" onClick={() => setSelectedStudentIds([])}
                  className="py-1 bg-rose-50 hover:bg-rose-100 text-rose-800 rounded-lg text-center font-black cursor-pointer border border-rose-100"
                >
                   Limpiar
                </button>
             </div>

             {/* Students Scrollable List */}
             <div className="border border-slate-100 bg-slate-50 rounded-xl p-2 max-h-[220px] overflow-y-auto space-y-1 flex-grow mt-2">
                {bulkFilteredStudents.map(s => {
                  const isSelected = selectedStudentIds.includes(s.id);
                  const isCurrent = s.id === selectedStudentId;
                  
                  return (
                    <div 
                      key={s.id}
                      className={`flex items-center justify-between p-2 rounded-xl cursor-pointer text-xs transition-all border ${
                        isCurrent ? 'bg-indigo-50/70 border-indigo-200' : isSelected ? 'bg-white border-indigo-100' : 'bg-white border-slate-100 hover:border-slate-300'
                      }`}
                      onClick={() => setSelectedStudentId(s.id)}
                    >
                      <div className="flex items-center gap-2.5 truncate pr-2">
                        {/* Selector checkbox */}
                        <div 
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleStudentSelection(s.id);
                          }}
                          className="hover:scale-110 transition-transform p-0.5"
                        >
                          {isSelected ? (
                            <CheckSquare className="w-4 h-4 text-indigo-600 shrink-0" />
                          ) : (
                            <Square className="w-4 h-4 text-slate-300 shrink-0" />
                          )}
                        </div>

                        {/* Thumbnail photo indicator */}
                        <div className="w-7 h-7 bg-slate-100 border border-slate-200 flex items-center justify-center shrink-0 rounded-lg overflow-hidden">
                          {s.photoUrl ? (
                            <img src={s.photoUrl} alt="avatar" referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                          ) : (
                            <span className="text-[10px]">👩‍🎓</span>
                          )}
                        </div>

                        <div className="truncate">
                          <span className={`block text-slate-800 font-extrabold truncate ${isCurrent ? 'text-indigo-800' : ''}`}>{s.studentName}</span>
                          <span className="text-[9.5px] text-slate-400 block font-mono">{s.rut} • {s.grade}</span>
                        </div>
                      </div>

                      {/* Photo upload flag indicator & Quick print action */}
                      <div className="flex items-center gap-1 shrink-0">
                        <span className={`text-[8.5px] font-black px-1.5 py-0.5 rounded-full ${s.photoUrl ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'}`}>
                          {s.photoUrl ? 'FOTO' : 'SIN F'}
                        </span>

                        {isFastPrintEnabled && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedStudentId(s.id);
                              setSelectedStudentIds([s.id]);
                              setIsTriggeringQuickPrint(true);
                              setShowBulkPrintView(true);
                            }}
                            className="p-1 bg-amber-500 hover:bg-amber-600 text-white rounded transition-colors cursor-pointer flex items-center justify-center shadow-2xs"
                            title="Impresión rápida de este alumno"
                          >
                            <Printer className="w-2.5 h-2.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}

                {bulkFilteredStudents.length === 0 && (
                   <div className="text-center py-12 text-slate-400 font-bold">No se registran alumnos con estos filtros.</div>
                )}
             </div>

             {/* Bulk Print Trigger Section */}
             <div className="pt-3 border-t space-y-2 text-xs">
                <div className="flex items-center justify-between py-1 border-b">
                   <span className="text-slate-500 font-bold text-[10.5px]">Total Seleccionados:</span>
                   <strong className="text-indigo-750 font-black font-mono text-[13px]">{selectedStudentIds.length} credenciales</strong>
                </div>

                {selectedStudentIds.length > 0 ? (
                  <button
                    type="button"
                    onClick={() => setShowBulkPrintView(true)}
                    className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold rounded-xl flex items-center justify-center gap-1.5 cursor-pointer text-xs shadow-md transition-all animate-pulse"
                  >
                    <Printer className="w-4 h-4" /> Generar Lote de Impresión ({selectedStudentIds.length})
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      // Select all filtered and open
                      const ids = previewFilteredStudents.map(s => s.id);
                      setSelectedStudentIds(ids);
                      setShowBulkPrintView(true);
                    }}
                    className="w-full py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-500 font-bold rounded-xl flex items-center justify-center gap-1.5 cursor-pointer text-xs"
                  >
                    <Layers className="w-4 h-4" /> Imprimir Alumnos del Filtro ({previewFilteredStudents.length})
                  </button>
                )}
             </div>
          </div>
        </div>

      </div>

      {/* DETAILED MASS BULK PRINT VIEW OVERLAY */}
      {showBulkPrintView && (
        <div 
          className="fixed inset-0 bg-slate-950/85 flex items-center justify-center p-4 z-50 overflow-y-auto print:fixed print:inset-0 print:p-0 print:bg-white print:z-50 cursor-zoom-out"
          onClick={() => setShowBulkPrintView(false)}
        >
          {/* Dynamic Style Injection for precise physical millimeter output */}
          <style dangerouslySetInnerHTML={{ __html: `
            @media print {
              body, html, #root {
                background: white !important;
                color: black !important;
                margin: 0 !important;
                padding: 0 !important;
                width: 100% !important;
                height: auto !important;
              }
              .print\\:hidden {
                display: none !important;
              }
              
              /* PVC CR-80 CARD PRINTING (Millimeter scale page boundaries) */
              ${targetPrinter === 'pvc' ? `
                @page {
                  size: ${cardOrientation === 'horizontal' ? '86mm 54mm landscape' : '54mm 86mm portrait'};
                  margin: 0;
                }
                .pvc-card-print-page {
                  page-break-after: always !important;
                  break-after: page !important;
                  width: ${cardOrientation === 'horizontal' ? '85.6mm' : '53.98mm'} !important;
                  height: ${cardOrientation === 'horizontal' ? '53.98mm' : '85.6mm'} !important;
                  margin: 0 !important;
                  padding: 0 !important;
                  box-sizing: border-box !important;
                  display: flex !important;
                  align-items: center !important;
                  justify-content: center !important;
                  position: relative !important;
                  background: white !important;
                }
                .pvc-card-print-inner {
                  width: 100% !important;
                  height: 100% !important;
                  border: none !important;
                  box-shadow: none !important;
                  border-radius: 0 !important;
                  overflow: hidden !important;
                }
              ` : `
                /* SHEET STANDARD PAPER PRINTING */
                @page {
                  size: letter portrait;
                  margin: 10mm;
                }
                .pvc-grid-print-container {
                  display: grid !important;
                  grid-template-columns: repeat(${sheetColumns}, minmax(0, 1fr)) !important;
                  gap: 12px !important;
                  padding: 0 !important;
                }
                .pvc-card-print-page {
                  page-break-inside: avoid !important;
                  break-inside: avoid !important;
                  display: inline-block !important;
                  background: white !important;
                  border: 1px dashed #cccccc !important;
                  padding: 2px !important;
                }
                .pvc-card-print-inner {
                  border: 1px solid #e2e8f0 !important;
                  box-shadow: none !important;
                }
              `}
            }
          `}} />

          <div 
            className="bg-white rounded-3xl p-6 md:p-8 max-w-5xl w-full border text-left space-y-6 print:p-0 print:border-none print:shadow-none shadow-2xl print:max-w-none print:w-auto cursor-default text-slate-800"
            onClick={(e) => e.stopPropagation()}
          >
             
             {/* Print toolbar (hidden during printing) */}
             <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 border-b pb-4 print:hidden">
               <div>
                  <span className="bg-indigo-100 text-indigo-700 text-[10px] font-extrabold px-2 py-0.5 rounded-full">
                    DISPOSITIVO: {targetPrinter === 'pvc' ? 'TARJETA CR-80 PVC' : `HOJA STANDARD G-${sheetColumns}`}
                  </span>
                  <h3 className="font-extrabold text-slate-900 text-lg">📄 Cola de Impresión Masiva ({selectedStudentIds.length} Alumnos)</h3>
                  <p className="text-slate-400 text-xs mt-0.5">
                    Modo actual: <strong>{duplexPrintMode === 'both-duplex' ? 'Páginas Alternadas (Frente/Atrás) [Doble Cara PVC]' : duplexPrintMode === 'front-only' ? 'Solo Anverso (Delante)' : duplexPrintMode === 'back-only' ? 'Solo Reverso (Atrás)' : 'Lado a Lado'}</strong>
                  </p>
               </div>
               <div className="flex gap-2">
                 <button
                   onClick={triggerPrintBatch}
                   className="px-5 py-2.5 bg-indigo-650 hover:bg-indigo-700 text-white font-black rounded-xl flex items-center gap-1.5 cursor-pointer shadow-sm text-xs transition-all"
                 >
                   <Printer className="w-4 h-4" /> Lanzar Impresión (Ctrl + P)
                 </button>
                 <button
                   onClick={() => setShowBulkPrintView(false)}
                   className="px-4 py-2 bg-slate-100 hover:bg-slate-200 font-bold rounded-xl text-xs cursor-pointer text-slate-700 border"
                 >
                   Volver al Editor
                 </button>
               </div>
             </div>

             {/* Guidelines box (hidden during print) */}
             <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-[11px] text-amber-900 leading-normal space-y-1 print:hidden">
                <strong className="flex items-center gap-1">💡 Consejos para una impresión perfecta:</strong>
                <p>1. En la ventana de impresión, configure los <strong>Márgenes como "Ninguno"</strong> (Margins: None).</p>
                <p>2. Active la opción de <strong>"Gráficos de Fondo"</strong> (Background graphics) para habilitar colores y logotipos.</p>
                <p>3. Ajuste la <strong>Escala al "100%"</strong> para que calce con las dimensiones estándar de las tarjetas PVC (85.6mm x 54mm).</p>
             </div>

             {/* COMPATIBLE PRINT CONTAINER GRID */}
             <div className={targetPrinter === 'sheet' ? 'pvc-grid-print-container grid grid-cols-1 sm:grid-cols-2 gap-4' : 'flex flex-wrap gap-4 justify-center'}>
                {enrollmentList
                  .filter(s => selectedStudentIds.includes(s.id))
                  .map((student) => {
                     // Deduced card items
                     const sJornada = courseJornadaMap[student.grade || ''] || 'Jornada Completa';

                     // Component rendering Front
                     const renderFrontCard = () => (
                       <div 
                         className="pvc-card-print-page shrink-0" 
                         style={{ 
                           width: cardOrientation === 'horizontal' ? '325px' : '205px',
                           height: cardOrientation === 'horizontal' ? '205px' : '325px'
                         }}
                       >
                         <div 
                           className="pvc-card-print-inner w-full h-full bg-white flex flex-col justify-between overflow-hidden relative border text-left"
                           style={{ 
                             ...getCardBgStyle('front'),
                             borderRadius: targetPrinter === 'pvc' ? '0px' : `${cardBorderRadius}px` 
                           }}
                         >
                            {cardOrientation === 'horizontal' ? (
                               // HORIZONTAL STYLE
                               <div className="w-full h-full flex flex-col justify-between">
                                  <div className="text-white p-2.5 flex items-center justify-between" style={{ backgroundColor: schoolColor || '#4f46e5' }}>
                                     <div className="flex items-center gap-1 leading-none">
                                        <div 
                                          className="bg-white/20 rounded flex items-center justify-center shrink-0 overflow-hidden"
                                          style={{ 
                                            width: `${logoSize}px`, 
                                            height: `${logoSize}px`,
                                            transform: `translate(${logoXOffset}px, ${logoYOffset}px)`,
                                          }}
                                        >
                                          {schoolLogo && schoolLogo !== '🛡️' ? (
                                            <img src={schoolLogo} alt="Logo" referrerPolicy="no-referrer" className="w-[100%] h-[100%] object-contain" />
                                          ) : (
                                            <span style={{ fontSize: `${logoSize * 0.6}px` }}>🛡️</span>
                                          )}
                                        </div>
                                        <div>
                                           <span className="uppercase font-black block tracking-widest font-sans truncate max-w-[170px]" style={{ fontSize: `${titleFontSize}px` }}>
                                             {institutionTitle}
                                           </span>
                                           <span className="block font-sans text-white/80" style={{ fontSize: `${subtitleFontSize}px` }}>
                                             {institutionSubtitle}
                                           </span>
                                        </div>
                                     </div>
                                     <span className="text-[8px] font-mono bg-white/20 px-1 rounded font-black">#{student.enrollmentNumber}</span>
                                  </div>

                                  <div className="flex-grow p-2.5 flex gap-3.5 items-center justify-between bg-transparent overflow-hidden">
                                     <div className="w-14 h-18 border border-slate-300 bg-slate-50 flex items-center justify-center overflow-hidden shrink-0 shadow-3xs"
                                        style={{ borderRadius: photoFrameStyle === 'circle' ? '50%' : photoFrameStyle === 'rounded' ? '8px' : '0px' }}
                                     >
                                        {student.photoUrl ? (
                                          <img 
                                            src={student.photoUrl} 
                                            alt={student.studentName} 
                                            referrerPolicy="no-referrer"
                                            className="w-full h-full object-cover" 
                                          />
                                        ) : (
                                          <span className="text-xl">👤</span>
                                        )}
                                     </div>

                                     <div className="flex-grow space-y-0.5 truncate text-left">
                                        <strong 
                                          className={`text-slate-900 block truncate font-black leading-tight uppercase ${textStyles.name.fontClass} ${textStyles.name.alignClass}`}
                                          style={textStyles.name.styles}
                                        >
                                          {student.studentName}
                                        </strong>
                                        {showGradeField && (
                                          <span 
                                            className={`block text-slate-600 uppercase font-bold truncate max-w-[160px] ${textStyles.details.fontClass} ${textStyles.details.alignClass}`}
                                            style={textStyles.details.styles}
                                          >
                                            CURSO: {student.grade}
                                          </span>
                                        )}
                                        
                                        <div 
                                          className={`font-mono leading-none pt-0.5 border-t border-slate-100 ${textStyles.details.fontClass} ${textStyles.details.alignClass}`}
                                          style={textStyles.details.styles}
                                        >
                                          {showRutField && (
                                            <div className="text-[8.5px]"><span className="text-slate-400 font-bold">RUT:</span> <span className="text-slate-900 font-extrabold">{student.rut}</span></div>
                                          )}
                                          {showJornadaField && (
                                            <div className="text-[7px] text-indigo-700 font-bold uppercase mt-0.5">JORNADA: {sJornada}</div>
                                          )}
                                          {showEnrollmentField && (
                                            <div className="text-[7px] text-slate-550">MAT: {formatStudentId(student.id, student.enrollmentNumber)}</div>
                                          )}
                                          {student.exitMethod === 'transportista' && (
                                            <div className="text-[7px] text-amber-700 font-black uppercase mt-0.5">
                                              🚌 {student.transportistType === 'colegio' ? `Recorrido: ${student.transportistRoute || 'Interna'}` : `Transportista: ${student.transportistName || 'Particular'}`}
                                            </div>
                                          )}
                                          {student.unauthorizedWithdrawalAlert && student.unauthorizedWithdrawalAlert.trim() && !student.unauthorizedWithdrawalAlert.toLowerCase().includes('sin restricciones') && (
                                            <div className="mt-0.5 inline-flex items-center bg-red-100 text-red-800 border border-red-200 px-1 py-0.5 rounded-[2px] text-[5px] font-black uppercase tracking-tight block w-fit">🚫 RESTR.</div>
                                          )}
                                          {student.lunchPermissionOutside && student.lunchPermissionOutside.trim() && (
                                            <div className="mt-0.5 inline-flex items-center bg-emerald-100 text-emerald-800 border border-emerald-200 px-1 py-0.5 rounded-[2px] text-[5px] font-black uppercase tracking-tight block w-fit">🍴 ALMUERZO</div>
                                          )}
                                        </div>
                                     </div>

                                     {/* QR image */}
                                     {showQrCode && (
                                       <div 
                                         className="border rounded bg-white flex flex-col items-center justify-center shrink-0 p-0.5 border-slate-300 relative overflow-visible shadow-3xs"
                                         style={{ width: `${qrCodeSize}px`, height: `${qrCodeSize}px` }}
                                       >
                                         <img 
                                           src={`https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(student.rut)}`} 
                                           alt="QR" 
                                           referrerPolicy="no-referrer"
                                           className="w-full h-full object-contain"
                                         />
                                         {student.exitMethod && (
                                           <div 
                                             className={`absolute -top-1.5 -right-1.5 ${
                                               student.exitMethod === 'solo' 
                                                 ? 'bg-blue-600' 
                                                 : student.exitMethod === 'apoderado' 
                                                 ? 'bg-emerald-600' 
                                                 : 'bg-amber-500'
                                             } text-white rounded-full flex items-center justify-center shadow-md border border-white`}
                                             style={{ 
                                               width: `${Math.max(12, qrCodeSize * 0.35)}px`, 
                                               height: `${Math.max(12, qrCodeSize * 0.35)}px`,
                                               fontSize: `${Math.max(7, qrCodeSize * 0.20)}px`
                                             }}
                                             title={`Método de retiro: ${
                                               student.exitMethod === 'solo' 
                                                 ? 'Se va solo' 
                                                 : student.exitMethod === 'apoderado' 
                                                 ? 'Con apoderado' 
                                                 : 'En transportista'
                                             }`}
                                            >
                                              {student.exitMethod === 'solo' ? '🚶' : student.exitMethod === 'apoderado' ? '🧑‍🧑‍🧒' : '🚌'}
                                            </div>
                                          )}
                                       </div>
                                     )}
                                  </div>

                                  {showSloganField && (
                                    <div className="bg-slate-50 border-t p-1 text-center font-bold text-[7px] text-slate-500 italic">
                                       "{schoolSlogan || 'Educando con Sabiduria, Virtud y Respeto'}"
                                    </div>
                                  )}

                                  {/* ZenClass Mandatory System Footer */}
                                  <div className="bg-slate-950 text-white text-[5.5px] px-2 py-0.5 flex items-center justify-between font-bold tracking-wide z-10 shrink-0">
                                    <div className="flex items-center gap-1">
                                      <span className="text-emerald-400">⚡</span>
                                      <span>SISTEMA DE ACCESOS <strong>ZENCLASS</strong></span>
                                    </div>
                                    <span className="text-indigo-300 font-mono tracking-tight font-black text-[5.5px]">www.zenclass.cl</span>
                                  </div>
                               </div>
                            ) : (
                               // VERTICAL STYLE
                               <div className="w-full h-full flex flex-col justify-between">
                                  <div className="text-white p-2.5 text-center space-y-0.5" style={{ backgroundColor: schoolColor || '#4f46e5' }}>
                                     {schoolLogo && schoolLogo !== '🛡️' && <img src={schoolLogo} alt="Logo" referrerPolicy="no-referrer" className="w-[18px] h-[18px] object-contain mx-auto bg-white/20 rounded mb-0.5" />}
                                     <span className="uppercase font-black tracking-wider block font-sans" style={{ fontSize: `${titleFontSize}px` }}>
                                       {institutionTitle}
                                     </span>
                                     <span className="text-white/70 block font-sans" style={{ fontSize: `${subtitleFontSize}px` }}>
                                       {institutionSubtitle}
                                     </span>
                                  </div>

                                  <div className="flex-grow p-2 flex flex-col items-center justify-center space-y-2 text-center">
                                     <div className="w-14 h-18 border border-slate-200 bg-slate-50 flex items-center justify-center overflow-hidden shrink-0 shadow-3xs"
                                        style={{ borderRadius: photoFrameStyle === 'circle' ? '50%' : photoFrameStyle === 'rounded' ? '8px' : '0px' }}
                                     >
                                        {student.photoUrl ? (
                                          <img 
                                            src={student.photoUrl} 
                                            alt={student.studentName} 
                                            referrerPolicy="no-referrer"
                                            className="w-full h-full object-cover" 
                                          />
                                        ) : (
                                          <span className="text-xl">👤</span>
                                        )}
                                     </div>

                                     <div className="space-y-0.5 truncate max-w-[170px] mx-auto text-center">
                                        <strong 
                                          className={`text-slate-900 block truncate leading-none uppercase ${textStyles.name.fontClass} ${textStyles.name.alignClass}`}
                                          style={textStyles.name.styles}
                                        >
                                          {student.studentName}
                                        </strong>
                                        {showGradeField && (
                                          <span 
                                            className={`block text-slate-500 truncate leading-none uppercase ${textStyles.details.fontClass} ${textStyles.details.alignClass}`}
                                            style={textStyles.details.styles}
                                          >
                                            CURSO: {student.grade}
                                          </span>
                                        )}
                                     </div>

                                     <div 
                                       className={`text-[7.5px] font-mono leading-none text-center ${textStyles.details.fontClass} ${textStyles.details.alignClass}`}
                                       style={textStyles.details.styles}
                                     >
                                        {showRutField && (
                                          <span>RUT: <strong className="text-slate-950 font-black">{student.rut}</strong></span>
                                        )}
                                        {showJornadaField && (
                                          <div className="text-[7px] text-indigo-700 font-bold uppercase mt-0.5">JORNADA: {sJornada}</div>
                                        )}
                                        {student.unauthorizedWithdrawalAlert && student.unauthorizedWithdrawalAlert.trim() && !student.unauthorizedWithdrawalAlert.toLowerCase().includes('sin restricciones') && (
                                          <div className="mt-0.5 inline-flex items-center bg-red-100 text-red-800 border border-red-200 px-1 py-0.5 rounded-[2px] text-[5px] font-black uppercase tracking-tight block w-fit mx-auto">🚫 RESTR.</div>
                                        )}
                                        {student.lunchPermissionOutside && student.lunchPermissionOutside.trim() && (
                                          <div className="mt-0.5 inline-flex items-center bg-emerald-100 text-emerald-800 border border-emerald-200 px-1 py-0.5 rounded-[2px] text-[5px] font-black uppercase tracking-tight block w-fit mx-auto">🍴 ALMUERZO</div>
                                        )}
                                        
                                        {showQrCode && (
                                          <div 
                                            className="border rounded bg-white flex flex-col items-center justify-center shrink-0 p-0.5 border-slate-300 relative overflow-visible shadow-3xs mt-1 mx-auto"
                                            style={{ width: `${qrCodeSize}px`, height: `${qrCodeSize}px` }}
                                          >
                                            <img 
                                              src={`https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(student.rut)}`} 
                                              alt="QR" 
                                              referrerPolicy="no-referrer"
                                              className="w-full h-full object-contain"
                                            />
                                            {student.exitMethod && (
                                              <div 
                                                className={`absolute -top-1.5 -right-1.5 ${
                                                  student.exitMethod === 'solo' 
                                                    ? 'bg-blue-600' 
                                                    : student.exitMethod === 'apoderado' 
                                                    ? 'bg-emerald-600' 
                                                    : 'bg-amber-500'
                                                } text-white rounded-full flex items-center justify-center shadow-md border border-white`}
                                                style={{ 
                                                  width: `${Math.max(12, qrCodeSize * 0.35)}px`, 
                                                  height: `${Math.max(12, qrCodeSize * 0.35)}px`,
                                                  fontSize: `${Math.max(7, qrCodeSize * 0.20)}px`
                                                }}
                                                title={`Método de retiro: ${
                                                  student.exitMethod === 'solo' 
                                                    ? 'Se va solo' 
                                                    : student.exitMethod === 'apoderado' 
                                                    ? 'Con apoderado' 
                                                    : 'En transportista'
                                                }`}
                                              >
                                                {student.exitMethod === 'solo' ? '🚶' : student.exitMethod === 'apoderado' ? '🧑‍🧑‍🧒' : '🚌'}
                                              </div>
                                            )}
                                          </div>
                                        )}
                                     </div>
                                  </div>

                                  {showSloganField && (
                                    <div className="bg-slate-100 p-1 text-center font-bold text-[7px] text-slate-500 italic">
                                       "{schoolSlogan || 'Saber, Virtud y Respeto'}"
                                    </div>
                                  )}

                                  {/* ZenClass Mandatory System Footer */}
                                  <div className="bg-slate-950 text-white text-[5.5px] px-2 py-0.5 flex items-center justify-between font-bold tracking-wide z-10 shrink-0">
                                    <div className="flex items-center gap-1">
                                      <span className="text-emerald-400">⚡</span>
                                      <span>SISTEMA <strong>ZENCLASS</strong></span>
                                    </div>
                                    <span className="text-indigo-300 font-mono text-[5px]">www.zenclass.cl</span>
                                  </div>
                               </div>
                            )}
                         </div>
                       </div>
                     );

                     // Component rendering Back
                     const renderBackCard = () => (
                       <div 
                         className="pvc-card-print-page shrink-0" 
                         style={{ 
                           width: cardOrientation === 'horizontal' ? '325px' : '205px',
                           height: cardOrientation === 'horizontal' ? '205px' : '325px'
                         }}
                       >
                         <div 
                           className="pvc-card-print-inner w-full h-full bg-slate-50 flex flex-col justify-between overflow-hidden relative border text-left"
                           style={{ 
                             ...getCardBgStyle('back'),
                             borderRadius: targetPrinter === 'pvc' ? '0px' : `${cardBorderRadius}px`
                           }}
                         >
                            {cardOrientation === 'horizontal' ? (
                               // HORIZONTAL BACK STYLE
                               <div className="w-full h-full flex flex-col justify-between p-3.5 relative overflow-hidden">
                                  {backWatermark && backImageStyle === 'center-fit' && (
                                    <img 
                                      src={backWatermark}
                                      alt="Watermark"
                                      referrerPolicy="no-referrer"
                                      className="absolute pointer-events-none select-none object-contain"
                                      style={{
                                        width: `${backWatermarkSize}px`,
                                        height: `${backWatermarkSize}px`,
                                        opacity: backWatermarkOpacity,
                                        left: `${backWatermarkX}%`,
                                        top: `${backWatermarkY}%`,
                                        transform: 'translate(-50%, -50%)',
                                        zIndex: 0
                                      }}
                                    />
                                  )}
                                  <div className="border-b border-slate-200 pb-1 z-10">
                                     <strong className="text-slate-900 uppercase font-black text-[8px] block tracking-wide">REGLAMENTO DE USO INSTITUCIONAL</strong>
                                     <p className="text-[7px] text-slate-500 leading-tight mt-0.5">{backReturnInstructions}</p>
                                  </div>

                                  {/* Detailed safety restrictions / lunch permissions */}
                                  <div className="space-y-0.5 bg-slate-50/80 p-1 rounded border border-slate-200 z-10 text-[6px]">
                                    {student.unauthorizedWithdrawalAlert && student.unauthorizedWithdrawalAlert.trim() && !student.unauthorizedWithdrawalAlert.toLowerCase().includes('sin restricciones') && (
                                      <div className="leading-tight text-slate-700">
                                        <strong className="text-red-750 font-extrabold uppercase">🚫 Restricción Retiro:</strong>{" "}
                                        <span className="text-slate-600 font-medium">{student.unauthorizedWithdrawalAlert}</span>
                                      </div>
                                    )}
                                    
                                    {student.lunchPermissionOutside && student.lunchPermissionOutside.trim() ? (
                                      <div className="leading-tight text-slate-700 border-t border-slate-100 pt-0.5 mt-0.5">
                                        <strong className="text-emerald-750 font-extrabold uppercase">🍴 Permiso Almuerzo:</strong>{" "}
                                        <span className="text-slate-600 font-medium">{student.lunchPermissionOutside}</span>
                                      </div>
                                    ) : (
                                      <div className="leading-tight text-slate-400 italic border-t border-slate-100 pt-0.5 mt-0.5">
                                        ✗ Almuerzo en recinto: Sin autorización de salida.
                                      </div>
                                    )}
                                  </div>

                                  <div className="grid grid-cols-2 gap-2 items-center z-10">
                                    <div className="bg-white p-1 rounded border flex flex-col justify-center text-[5.5px] text-slate-600 font-mono leading-tight">
                                       <div><span className="font-bold text-slate-400">EMERGENCIA:</span> <span className="font-black text-slate-800">{emergencyPhone}</span></div>
                                       {schoolPhone && <div className="mt-0.5"><span className="font-bold text-slate-400">CONTACTO:</span> <span className="font-black text-slate-800">{schoolPhone}</span></div>}
                                    </div>

                                    <div className="bg-white p-1 rounded border flex flex-col justify-center text-[5.5px] text-slate-650 font-mono leading-tight">
                                       {schoolWebsite && <div><span className="font-bold text-slate-400">WEB COLEGIO:</span> <span className="font-black text-indigo-700 block truncate">{schoolWebsite}</span></div>}
                                       {!schoolWebsite && <span className="font-bold text-indigo-650">🏫 Tarjeta Certificada</span>}
                                    </div>
                                  </div>

                                  {/* ZenClass Mandatory System Footer */}
                                  <div className="bg-slate-950 text-white text-[5.5px] px-2 py-0.5 flex items-center justify-between font-bold tracking-wide z-10 shrink-0">
                                    <div className="flex items-center gap-1">
                                      <span className="text-emerald-400">⚡</span>
                                      <span>SISTEMA DE ACCESOS <strong>ZENCLASS</strong></span>
                                    </div>
                                    <span className="text-indigo-300 font-mono tracking-tight font-black text-[5.5px]">www.zenclass.cl</span>
                                  </div>
                               </div>
                            ) : (
                               // VERTICAL BACK STYLE
                               <div className="w-full h-full flex flex-col justify-between p-3 text-center relative overflow-hidden">
                                  {backWatermark && backImageStyle === 'center-fit' && (
                                    <img 
                                      src={backWatermark}
                                      alt="Watermark"
                                      referrerPolicy="no-referrer"
                                      className="absolute pointer-events-none select-none object-contain"
                                      style={{
                                        width: `${backWatermarkSize}px`,
                                        height: `${backWatermarkSize}px`,
                                        opacity: backWatermarkOpacity,
                                        left: `${backWatermarkX}%`,
                                        top: `${backWatermarkY}%`,
                                        transform: 'translate(-50%, -50%)',
                                        zIndex: 0
                                      }}
                                    />
                                  )}
                                  <div className="space-y-1 text-center z-10">
                                     <strong className="text-slate-900 uppercase font-black text-[8px] block tracking-wide border-b pb-1">REGLAMENTO</strong>
                                     <p className="text-[7px] text-slate-500 leading-tight text-center">{backReturnInstructions}</p>
                                  </div>

                                  {showSignature && signatureImage && (
                                    <div className="text-center flex flex-col items-center leading-none z-10">
                                      <img src={signatureImage} alt="Firma" className="h-6 object-contain" />
                                      <span className="text-[5.5px] font-mono uppercase text-slate-400 mt-0.5 border-t pt-0.5">{signatureLabel}</span>
                                    </div>
                                  )}

                                  {/* Detailed safety restrictions / lunch permissions */}
                                  <div className="space-y-0.5 bg-slate-50/80 p-1 rounded border border-slate-200 z-10 text-[6px] text-left">
                                    {student.unauthorizedWithdrawalAlert && student.unauthorizedWithdrawalAlert.trim() && !student.unauthorizedWithdrawalAlert.toLowerCase().includes('sin restricciones') && (
                                      <div className="leading-tight text-slate-700">
                                        <strong className="text-red-750 font-extrabold uppercase text-[5.5px]">🚫 Restricción Retiro:</strong>{" "}
                                        <span className="text-slate-650 font-medium">{student.unauthorizedWithdrawalAlert}</span>
                                      </div>
                                    )}
                                    
                                    {student.lunchPermissionOutside && student.lunchPermissionOutside.trim() ? (
                                      <div className="leading-tight text-slate-700 border-t border-slate-100 pt-0.5 mt-0.5">
                                        <strong className="text-emerald-750 font-extrabold uppercase text-[5.5px]">🍴 Permiso Almuerzo:</strong>{" "}
                                        <span className="text-slate-650 font-medium">{student.lunchPermissionOutside}</span>
                                      </div>
                                    ) : (
                                      <div className="leading-tight text-slate-400 italic border-t border-slate-100 pt-0.5 mt-0.5 text-[5.5px]">
                                        ✗ Almuerzo en recinto: Sin autorización de salida.
                                      </div>
                                    )}
                                  </div>

                                  <div className="bg-white p-1 rounded border border-slate-200 text-[5.5px] text-slate-500 space-y-0.5 font-mono text-center z-10 leading-tight">
                                     <span className="block font-bold text-slate-400 text-[5px]">CONTACTO DE SEGURIDAD</span>
                                     <span className="block font-black text-slate-800 truncate">EMERGENCIA: {emergencyPhone}</span>
                                     {schoolPhone && <span className="block font-black text-slate-850 truncate">FONO: {schoolPhone}</span>}
                                     {schoolWebsite && <span className="block font-bold text-indigo-700 truncate">{schoolWebsite}</span>}
                                  </div>

                                  {/* ZenClass Mandatory System Footer */}
                                  <div className="bg-slate-950 text-white text-[5.5px] px-2 py-0.5 flex items-center justify-between font-bold tracking-wide z-10 shrink-0">
                                    <div className="flex items-center gap-1">
                                      <span className="text-emerald-400">⚡</span>
                                      <span>SISTEMA <strong>ZENCLASS</strong></span>
                                    </div>
                                    <span className="text-indigo-300 font-mono text-[5px]">www.zenclass.cl</span>
                                  </div>
                               </div>
                            )}
                         </div>
                       </div>
                     );

                     // Split outputs depending on duplex print mode configured
                     return (
                       <React.Fragment key={student.id}>
                         {/* Front Card rendering */}
                         {(duplexPrintMode === 'both-duplex' || duplexPrintMode === 'front-only' || duplexPrintMode === 'side-by-side') && (
                           renderFrontCard()
                         )}

                         {/* Back Card rendering */}
                         {(duplexPrintMode === 'both-duplex' || duplexPrintMode === 'back-only' || duplexPrintMode === 'side-by-side') && (
                           renderBackCard()
                         )}
                       </React.Fragment>
                     );
                  })}
             </div>

          </div>
        </div>
      )}

    </div>
  );
}
