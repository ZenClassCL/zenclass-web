import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { 
  FileText, 
  Plus, 
  Trash2, 
  Download, 
  Search, 
  CheckCircle2, 
  AlertTriangle, 
  AlertCircle,
  Pencil,
  Briefcase,
  List, 
  DollarSign, 
  Scale, 
  Building, 
  User, 
  Users, 
  CreditCard, 
  HelpCircle, 
  Percent, 
  ChevronRight, 
  Info,
  RefreshCw,
  PlusCircle,
  FileCheck,
  Camera,
  Upload,
  Eye,
  Paperclip,
  Check,
  EyeOff,
  Settings,
  Filter,
  Lock,
  LayoutDashboard,
  TrendingUp,
  BarChart3,
  PieChart
} from 'lucide-react';
import { getCollection as apiGetCollection, saveDocument as apiSaveDocument, deleteDocument as apiDeleteDocument } from '../lib/api';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

// Account plan item
interface PlanCuenta {
  code: string;
  name: string;
  type: 'Ingresos' | 'Remuneraciones' | 'Honorarios' | 'Compras';
  types?: ('Ingresos' | 'Remuneraciones' | 'Honorarios' | 'Compras')[];
  allowedDocs: string[];
  desc: string;
}

type SubvencionType = string;

interface CustomSubvencion {
  id: string;
  name: string;
}

const DEFAULT_SUBVENCIONES: CustomSubvencion[] = [
  { id: 'General', name: 'Subvención General' },
  { id: 'SEP', name: 'SEP (Preferencial)' },
  { id: 'PIE', name: 'PIE (Integración)' },
  { id: 'Mantenimiento', name: 'Apoyo Mantenimiento' },
  { id: 'Pro-Retención', name: 'Pro-Retención' },
  { id: 'Internado', name: 'Subvención Internado' }
];

// Supplier model
interface CustomBankAccount {
  id: string;
  name: string;
  tipo: string; // 'Cuenta Corriente' | 'Cuenta Vista' | 'Cuenta RUT' | 'Chequera Electrónica'
  banco: string;
  numero: string;
  saldoInicial?: number; // Saldo inicial al 31 de diciembre del año anterior
  subvencion?: string; // Subvención principal asociada (Regular, SEP, PIE)
}

// Supplier model
interface Proveedor {
  id: string;
  rut: string;
  name: string;
  telefono?: string;
  correo?: string;
  web?: string;
}

// Centro de Costo model
interface CentroCosto {
  id: string;
  code: string;
  name: string;
  ambito: 'RBD' | 'AC';
}

// Books item interfaces
interface RecordIngreso {
  id: string;
  rbd: string; // e.g. "9382" or "AC" (Administración Central)
  subvencion: SubvencionType;
  codigoCuenta: string;
  tipoDocumento: string; // e.g. "LIP", "MEMO", "RESOL"
  nroDocumento: string;
  fechaDocumento: string;
  fechaIngreso: string;
  descripcionIngreso: string;
  montoIngreso: number;
  respaldoUrl?: string;
  respaldoNombre?: string;
  prioritario?: boolean;
  conAlerta?: boolean;
  alertaDetalle?: string;
}

type MedioPagoType = 
  | 'Efectivo' 
  | 'Tarjeta de Débito' 
  | 'Tarjeta de Crédito' 
  | 'Transferencia' 
  | 'Nota de Crédito' 
  | 'Vale Vista' 
  | 'Cheque' 
  | 'Depósito' 
  | 'Tarjeta Giftcard';

interface PagoItem {
  id: string;
  medioPago: MedioPagoType;
  monto: number;
  cuentaOrigen?: string;
  folioNotaCredito?: string;
  folioFacturaOrigen?: string;
  referencia?: string;
}

interface RecordRemuneracion {
  id: string;
  rbd: string; // RBD or "AC"
  subvencion: SubvencionType;
  codigoCuenta: string;
  tipoDocumento: string; // "LIQ" (Liquidación), "PLANILLA"
  nroDocumento: string;
  fechaDocumento: string;
  fechaPago: string;
  descripcionGasto: string;
  rutProveedor: string; // Employee/Worker RUT
  nombreProveedor: string; // Employee Name
  montoGasto: number;
  montoDocumento: number;
  documentoOriginal: string; // "SI" or "NO"
  respaldoUrl?: string;
  respaldoNombre?: string;
  medioPago?: MedioPagoType;
  cuentaOrigen?: string;
  folioNotaCredito?: string;
  folioFacturaOrigen?: string;
  referencia?: string;
  isMultiplePagos?: boolean;
  pagos?: PagoItem[];
  gastoNoRendibleSupereduc?: boolean;
  contratoUrl?: string;
  contratoNombre?: string;
  otroDocumentoUrl?: string;
  otroDocumentoNombre?: string;
  prioritario?: boolean;
  conAlerta?: boolean;
  alertaDetalle?: string;
}

interface RecordHonorario {
  id: string;
  rbd: string; // RBD or "AC"
  subvencion: SubvencionType;
  codigoCuenta: string;
  tipoDocumento: string;
  nroDocumento: string;
  fechaDocumento: string;
  fechaPago: string;
  descripcionGasto: string;
  rutProveedor: string;
  nombreProveedor: string;
  montoGasto: number;
  montoDocumento: number;
  documentoOriginal: string; // "SI" or "NO"
  respaldoUrl?: string;
  respaldoNombre?: string;
  medioPago?: MedioPagoType;
  cuentaOrigen?: string;
  folioNotaCredito?: string;
  folioFacturaOrigen?: string;
  referencia?: string;
  isMultiplePagos?: boolean;
  pagos?: PagoItem[];
  gastoNoRendibleSupereduc?: boolean;
  contratoUrl?: string;
  contratoNombre?: string;
  otroDocumentoUrl?: string;
  otroDocumentoNombre?: string;
  prioritario?: boolean;
  conAlerta?: boolean;
  alertaDetalle?: string;
  retieneImpuesto?: 'emisor' | 'receptor';
  montoBruto?: number;
  montoImpuesto?: number;
  montoNeto?: number;
  tasaImpuesto?: number;
  asociadoContrato?: boolean;
  contratoNombreAsociado?: string;
  tipoPagoContrato?: string;
  detallePagoContrato?: string;
}

// Compras can be split (prorrateadas)
interface SplitItem {
  id: string;
  codigoCuenta: string;
  descripcionGasto: string;
  montoNeto: number;
  montoGasto: number; // Monto IVA incluido (bruto)
  subvencion?: SubvencionType;
}

interface RecordCompra {
  id: string;
  rbd: string; // RBD or "AC"
  subvencion: SubvencionType;
  codigoCuenta: string; // Primary or first code
  tipoDocumento: string;
  nroDocumento: string;
  fechaDocumento: string;
  fechaPago: string;
  descripcionGasto: string;
  rutProveedor: string;
  nombreProveedor: string;
  montoGasto: number; // total / sum of splits
  montoDocumento: number; // total document amount
  documentoAsociado?: string; // For NOTACRE (Credit Notes) associated to an existing Invoice
  isProrated: boolean;
  splits: SplitItem[];
  respaldoUrl?: string;
  respaldoNombre?: string;
  medioPago?: MedioPagoType;
  cuentaOrigen?: string;
  folioNotaCredito?: string;
  folioFacturaOrigen?: string;
  referencia?: string;
  isMultiplePagos?: boolean;
  pagos?: PagoItem[];
  gastoNoRendibleSupereduc?: boolean;
  contratoUrl?: string;
  contratoNombre?: string;
  otroDocumentoUrl?: string;
  otroDocumentoNombre?: string;
  prioritario?: boolean;
  conAlerta?: boolean;
  alertaDetalle?: string;
}

const PLAN_DE_CUENTAS: PlanCuenta[] = [
  // 310 100 INGRESOS POR SUBVENCIONES
  { code: '310101', name: 'Subvención Base Art. 9° DFL N° 2/98 + Ley N° 19.933', type: 'Ingresos', allowedDocs: ['LIP', 'RESOL', 'MEMO', 'BOLE', 'FACEL', 'ODE'], desc: 'Financiamiento público a establecimientos subvencionados por alumno atendido' },
  { code: '310102', name: 'Incremento Subvención PIE Art. 9° DFL N° 2/98 + Ley N° 19.933', type: 'Ingresos', allowedDocs: ['LIP', 'RESOL', 'MEMO', 'BOLE', 'FACEL', 'ODE'], desc: 'Incremento de subvención por alumnos con Necesidades Educativas Especiales (NEE)' },
  { code: '310103', name: 'Incremento de Zona', type: 'Ingresos', allowedDocs: ['LIP', 'RESOL', 'MEMO', 'BOLE', 'FACEL', 'ODE'], desc: 'Incremento de la Subvención General según la localidad del establecimiento' },
  { code: '310104', name: 'Incremento de Ruralidad + Piso Rural', type: 'Ingresos', allowedDocs: ['LIP', 'RESOL', 'MEMO', 'BOLE', 'FACEL', 'ODE'], desc: 'Incremento para paliar el mayor costo per cápita de educar en zonas rurales' },
  { code: '310106', name: 'Ley N° 19.410', type: 'Ingresos', allowedDocs: ['LIP', 'RESOL', 'MEMO', 'BOLE', 'FACEL', 'ODE'], desc: 'Mejoramiento especial de remuneraciones de los profesionales de la educación' },
  { code: '310107', name: 'Ley N° 19.464 y N° 21.109', type: 'Ingresos', allowedDocs: ['LIP', 'RESOL', 'MEMO', 'BOLE', 'FACEL', 'ODE'], desc: 'Aumento de remuneraciones para el personal asistente de la educación' },
  { code: '310108', name: 'Aporte por Fondos de Becas', type: 'Ingresos', allowedDocs: ['LIP', 'RESOL', 'MEMO', 'BOLE', 'FACEL', 'ODE'], desc: 'Aporte para financiamiento compartido destinado a exención parcial o total de arancel' },
  { code: '310109', name: 'Aporte por Gratuidad', type: 'Ingresos', allowedDocs: ['LIP', 'RESOL', 'MEMO', 'BOLE', 'FACEL', 'ODE'], desc: 'Aporte para establecimientos gratuitos y sin fines de lucro' },
  { code: '310110', name: 'Diferencia Subvención Mínima', type: 'Ingresos', allowedDocs: ['LIP', 'RESOL', 'MEMO', 'BOLE', 'FACEL', 'ODE'], desc: 'Ajuste para alcanzar el mínimo legal cuando la suma de aportes es inferior' },
  { code: '310111', name: 'Aporte Reforma de Pensiones Ley N° 21.735', type: 'Ingresos', allowedDocs: ['LIP', 'RESOL', 'MEMO', 'BOLE', 'FACEL', 'ODE'], desc: 'Aporte de cargo de la entidad sostenedora o empleador por reforma previsional' },

  // 310 200 BONIFICACIONES E INCREMENTOS REMUNERACIONALES
  { code: '310201', name: 'Asignación Desempeño Condiciones Difíciles Docentes', type: 'Ingresos', allowedDocs: ['LIP', 'RESOL', 'MEMO', 'BOLE', 'FACEL', 'ODE'], desc: 'Por desempeño en establecimientos calificados como difíciles' },
  { code: '310202', name: 'Bonificación Compensatoria, Art. 3°, Ley N° 19.200', type: 'Ingresos', allowedDocs: ['LIP', 'RESOL', 'MEMO', 'BOLE', 'FACEL', 'ODE'], desc: 'Bono para mantener la remuneración líquida de docentes y asistentes municipales' },
  { code: '310203', name: 'UMP Complementaria Inciso 2° Art. 10° Ley N° 19.278', type: 'Ingresos', allowedDocs: ['LIP', 'RESOL', 'MEMO', 'BOLE', 'FACEL', 'ODE'], desc: 'Unidad de Mejoramiento Profesional complementaria para docentes del sector municipal' },
  { code: '310204', name: 'SNED Docentes Art. 40° DFL N° 2/98 ED.', type: 'Ingresos', allowedDocs: ['LIP', 'RESOL', 'MEMO', 'BOLE', 'FACEL', 'ODE'], desc: 'Subvención por Desempeño de Excelencia Docente (SNED)' },
  { code: '310205', name: 'SNED Asistentes Educación Ley N° 20.244 y Art. 45 Ley N° 21.109', type: 'Ingresos', allowedDocs: ['LIP', 'RESOL', 'MEMO', 'BOLE', 'FACEL', 'ODE'], desc: 'Subvención por Desempeño de Excelencia para los asistentes de la educación' },
  { code: '310206', name: 'Bonificación de Profesores Encargados, Ley N° 19.715, Art. 13°', type: 'Ingresos', allowedDocs: ['LIP', 'RESOL', 'MEMO', 'BOLE', 'FACEL', 'ODE'], desc: 'Para profesores que cumplen función de encargado en escuelas rurales' },
  { code: '310207', name: 'BRP Título y Mención Ley N° 20.158', type: 'Ingresos', allowedDocs: ['LIP', 'RESOL', 'MEMO', 'BOLE', 'FACEL', 'ODE'], desc: 'Bonificación de Reconocimiento Profesional (BRP) docente' },
  { code: '310208', name: 'Asignación de Excelencia Pedagógica (AEP) Ley N° 19.715', type: 'Ingresos', allowedDocs: ['LIP', 'RESOL', 'MEMO', 'BOLE', 'FACEL', 'ODE'], desc: 'Beneficio por acreditación del mérito profesional docente' },
  { code: '310209', name: 'Asignación Variable de Desempeño Individual Art. 17, Ley N° 19.933', type: 'Ingresos', allowedDocs: ['LIP', 'RESOL', 'MEMO', 'BOLE', 'FACEL', 'ODE'], desc: 'Asignación de incentivo por evaluación de desempeño destacado o competente' },
  { code: '310210', name: 'Asignación por Desempeño Colectivo, Art. 18, Ley N° 19.933', type: 'Ingresos', allowedDocs: ['LIP', 'RESOL', 'MEMO', 'BOLE', 'FACEL', 'ODE'], desc: 'Incentivo para directivos y jefes técnicos de establecimientos municipales' },
  { code: '310211', name: 'Asignación Desempeño Condiciones Difíciles de los Asistentes de la Educación', type: 'Ingresos', allowedDocs: ['LIP', 'RESOL', 'MEMO', 'BOLE', 'FACEL', 'ODE'], desc: 'Bono para asistentes en establecimientos calificados de desempeño difícil' },
  { code: '310212', name: 'Asignación de Reconocimiento en EACAP Docentes', type: 'Ingresos', allowedDocs: ['LIP', 'RESOL', 'MEMO', 'BOLE', 'FACEL', 'ODE'], desc: 'Reconocimiento en establecimientos de alta concentración de alumnos prioritarios' },
  { code: '310213', name: 'Asignación por Tramo de Desarrollo Profesional', type: 'Ingresos', allowedDocs: ['LIP', 'RESOL', 'MEMO', 'BOLE', 'FACEL', 'ODE'], desc: 'Carrera docente (tramo de desarrollo profesional)' },
  { code: '310214', name: 'Asignación de Reconocimiento en EACAP Asistentes de la Educación', type: 'Ingresos', allowedDocs: ['LIP', 'RESOL', 'MEMO', 'BOLE', 'FACEL', 'ODE'], desc: 'Reconocimiento EACAP para personal asistente de la educación' },
  { code: '310215', name: 'Bono Rentas Menores Asistentes de la Educación', type: 'Ingresos', allowedDocs: ['LIP', 'RESOL', 'MEMO', 'BOLE', 'FACEL', 'ODE'], desc: 'Para asistentes de la educación con remuneraciones brutas mensuales más bajas' },

  // 310 300 SUBVENCIONES ESPECIALES
  { code: '310301', name: 'Subvención Escolar Preferencial, Ley N° 20.248', type: 'Ingresos', allowedDocs: ['LIP', 'RESOL', 'MEMO', 'BOLE', 'FACEL', 'ODE'], desc: 'Subvención Escolar Preferencial (SEP) para alumnos prioritarios y preferentes' },
  { code: '310302', name: 'Subvención por Concentración, Art. 16 de la Ley N° 20.248', type: 'Ingresos', allowedDocs: ['LIP', 'RESOL', 'MEMO', 'BOLE', 'FACEL', 'ODE'], desc: 'Subvención por alta concentración de alumnos vulnerables' },
  { code: '310303', name: 'Aporte Adicional SEP', type: 'Ingresos', allowedDocs: ['LIP', 'RESOL', 'MEMO', 'BOLE', 'FACEL', 'ODE'], desc: 'Aportes adicionales para establecimientos de menor desarrollo' },
  { code: '310304', name: 'Aporte Extraordinario SEP', type: 'Ingresos', allowedDocs: ['LIP', 'RESOL', 'MEMO', 'BOLE', 'FACEL', 'ODE'], desc: 'Aporte extraordinario en establecimientos con convenio SEP' },
  { code: '310305', name: 'Subvención Anual de Apoyo al Mantenimiento, Art. 37°, DFL(ED) N° 2, de 1998', type: 'Ingresos', allowedDocs: ['LIP', 'RESOL', 'MEMO', 'BOLE', 'FACEL', 'ODE'], desc: 'Apoyo para reparaciones, conservación y mantención física del local escolar' },
  { code: '310306', name: 'Subvención Educacional Proretención', type: 'Ingresos', allowedDocs: ['LIP', 'RESOL', 'MEMO', 'BOLE', 'FACEL', 'ODE'], desc: 'Para favorecer la permanencia y término de los 12 años de escolaridad de alumnos vulnerables' },
  { code: '310307', name: 'Subvención de Internado', type: 'Ingresos', allowedDocs: ['LIP', 'RESOL', 'MEMO', 'BOLE', 'FACEL', 'ODE'], desc: 'Recursos para el financiamiento de alojamiento y alimentación en internados' },
  { code: '310308', name: 'Subvención de Refuerzo Educativo, Art. 39, D.F.L. (ED) N° 2, de 1998', type: 'Ingresos', allowedDocs: ['LIP', 'RESOL', 'MEMO', 'BOLE', 'FACEL', 'ODE'], desc: 'Para cursos de reforzamiento y apoyo a alumnos con rendimiento deficiente' },

  // 310 400 RELIQUIDACIONES, DEVOLUCIONES Y PAGOS MANUALES
  { code: '310401', name: 'Reliquidaciones', type: 'Ingresos', allowedDocs: ['LIP', 'RESOL', 'MEMO', 'BOLE', 'FACEL', 'ODE'], desc: 'Pagos o descuentos por recalculo de subvenciones de años anteriores' },
  { code: '310402', name: 'Reliquidaciones Financiamiento Compartido', type: 'Ingresos', allowedDocs: ['LIP', 'RESOL', 'MEMO', 'BOLE', 'FACEL', 'ODE'], desc: 'Diferencias entre ingresos proyectados y percibidos de FICOM' },
  { code: '310403', name: 'Pagos Manuales', type: 'Ingresos', allowedDocs: ['LIP', 'RESOL', 'MEMO', 'BOLE', 'FACEL', 'ODE'], desc: 'Reliquidaciones no ingresadas automáticamente o canceladas manualmente' },
  { code: '310404', name: 'Devoluciones', type: 'Ingresos', allowedDocs: ['LIP', 'RESOL', 'MEMO', 'BOLE', 'FACEL', 'ODE'], desc: 'Montos devueltos a las entidades sostenedoras por diversos conceptos' },
  { code: '310406', name: 'Ajustes por Pago Rezagado SEP', type: 'Ingresos', allowedDocs: ['LIP', 'RESOL', 'MEMO', 'BOLE', 'FACEL', 'ODE'], desc: 'Ajustes retroactivos o rezagados de la subvención SEP' },

  // 310 500 DESCUENTOS Y MULTAS
  { code: '310501', name: 'Reintegros', type: 'Ingresos', allowedDocs: ['LIP', 'RESOL', 'MEMO', 'BOLE', 'FACEL', 'ODE'], desc: 'Ajustes negativos por diferencias en declaración de asistencia' },
  { code: '310502', name: 'Multas', type: 'Ingresos', allowedDocs: ['LIP', 'RESOL', 'MEMO', 'BOLE', 'FACEL', 'ODE'], desc: 'Descuentos por sanciones por infracciones a la normativa educacional' },
  { code: '310503', name: 'Descuentos por Discrepancias', type: 'Ingresos', allowedDocs: ['LIP', 'RESOL', 'MEMO', 'BOLE', 'FACEL', 'ODE'], desc: 'Ajustes mensuales por diferencias en fiscalizaciones de asistencia media' },
  { code: '310504', name: 'Descuentos por Derechos de Escolaridad', type: 'Ingresos', allowedDocs: ['LIP', 'RESOL', 'MEMO', 'BOLE', 'FACEL', 'ODE'], desc: 'Ajustes aplicados cuando los derechos superan el límite del 10%' },
  { code: '310505', name: 'Descuentos por Financiamiento Compartido', type: 'Ingresos', allowedDocs: ['LIP', 'RESOL', 'MEMO', 'BOLE', 'FACEL', 'ODE'], desc: 'Descuentos progresivos aplicados según tabla del DFL N° 2 de 1998' },
  { code: '310506', name: 'Descuento por Anticipo Subvención Ley N° 20.822', type: 'Ingresos', allowedDocs: ['LIP', 'RESOL', 'MEMO', 'BOLE', 'FACEL', 'ODE'], desc: 'Descuento por devolución de anticipos por bono retiro voluntario' },
  { code: '310507', name: 'Otros Descuentos', type: 'Ingresos', allowedDocs: ['LIP', 'RESOL', 'MEMO', 'BOLE', 'FACEL', 'ODE'], desc: 'Cualquier descuento no clasificado en los códigos anteriores' },
  { code: '310508', name: 'Garantía Fondo Infraestructura Escolar (GIE)', type: 'Ingresos', allowedDocs: ['LIP', 'RESOL', 'MEMO', 'BOLE', 'FACEL', 'ODE'], desc: 'Descuentos del Ministerio para el pago de créditos bancarios con garantía estatal' },
  { code: '310509', name: 'Retenciones Judiciales', type: 'Ingresos', allowedDocs: ['LIP', 'RESOL', 'MEMO', 'BOLE', 'FACEL', 'ODE'], desc: 'Descuentos por orden judicial de retenciones de subvenciones' },
  { code: '310510', name: 'Retenciones Previsionales', type: 'Ingresos', allowedDocs: ['LIP', 'RESOL', 'MEMO', 'BOLE', 'FACEL', 'ODE'], desc: 'Retención de subvenciones por incumplimiento de obligaciones previsionales' },
  { code: '310511', name: 'Otras Retenciones', type: 'Ingresos', allowedDocs: ['LIP', 'RESOL', 'MEMO', 'BOLE', 'FACEL', 'ODE'], desc: 'Otras retenciones no clasificadas en los ítems anteriores' },
  { code: '310512', name: 'Privaciones', type: 'Ingresos', allowedDocs: ['LIP', 'RESOL', 'MEMO', 'BOLE', 'FACEL', 'ODE'], desc: 'Ajustes por sanción de privación temporal de la subvención' },

  // 310 600 BONOS Y AGUINALDOS LEY DE REAJUSTE SECTOR PÚBLICO
  { code: '310601', name: 'Bono de Escolaridad y Adicional', type: 'Ingresos', allowedDocs: ['LIP', 'RESOL', 'MEMO', 'BOLE', 'FACEL', 'ODE'], desc: 'Bonos otorgados por hijos estudiantes del personal del colegio' },
  { code: '310602', name: 'Aguinaldo de Navidad', type: 'Ingresos', allowedDocs: ['LIP', 'RESOL', 'MEMO', 'BOLE', 'FACEL', 'ODE'], desc: 'Recursos para pagar aguinaldo de fin de año al personal' },
  { code: '310603', name: 'Aguinaldo de Fiestas Patrias', type: 'Ingresos', allowedDocs: ['LIP', 'RESOL', 'MEMO', 'BOLE', 'FACEL', 'ODE'], desc: 'Recursos fiscales para el pago de aguinaldo de septiembre' },
  { code: '310604', name: 'Bono Especial', type: 'Ingresos', allowedDocs: ['LIP', 'RESOL', 'MEMO', 'BOLE', 'FACEL', 'ODE'], desc: 'Bonos extraordinarios como término de conflicto o de acuerdo a ley reajuste' },
  { code: '310605', name: 'Bono Vacaciones', type: 'Ingresos', allowedDocs: ['LIP', 'RESOL', 'MEMO', 'BOLE', 'FACEL', 'ODE'], desc: 'Recursos por concepto de bono vacaciones entregados por el Estado' },
  { code: '310606', name: 'Bono Desempeño Laboral', type: 'Ingresos', allowedDocs: ['LIP', 'RESOL', 'MEMO', 'BOLE', 'FACEL', 'ODE'], desc: 'Incentivos estatales para asistentes de la educación por desempeño laboral' },
  { code: '310607', name: 'Otros Bonos Fiscales', type: 'Ingresos', allowedDocs: ['LIP', 'RESOL', 'MEMO', 'BOLE', 'FACEL', 'ODE'], desc: 'Bonos y asignaciones específicas de la Ley de Reajuste' },

  // 310 700 OTROS INGRESOS FISCALES
  { code: '310701', name: 'Franquicia D.L. N° 889', type: 'Ingresos', allowedDocs: ['LIP', 'RESOL', 'MEMO', 'BOLE', 'FACEL', 'ODE'], desc: 'Bonificación por contratación de mano de obra en zonas extremas de Chile' },
  { code: '310702', name: 'Otros Ingresos Fiscales', type: 'Ingresos', allowedDocs: ['LIP', 'RESOL', 'MEMO', 'BOLE', 'FACEL', 'ODE'], desc: 'Cualquier otro ingreso fiscal no contemplado en categorías anteriores' },
  { code: '310704', name: 'Bonificación Adicional por Antigüedad Art. N° 6 Ley N° 20.652', type: 'Ingresos', allowedDocs: ['LIP', 'RESOL', 'MEMO', 'BOLE', 'FACEL', 'ODE'], desc: 'Aportes fiscales recibidos para el incentivo al retiro' },
  { code: '310705', name: 'Aporte Fiscal Extraordinario por Retiro Voluntario Profesionales de la Educación', type: 'Ingresos', allowedDocs: ['LIP', 'RESOL', 'MEMO', 'BOLE', 'FACEL', 'ODE'], desc: 'Recursos asociados al retiro voluntario docente según Ley 20.822/20.976' },
  { code: '310706', name: 'Aporte Complementario por Retiro Voluntario Profesionales de la Educación', type: 'Ingresos', allowedDocs: ['LIP', 'RESOL', 'MEMO', 'BOLE', 'FACEL', 'ODE'], desc: 'Montos complementarios estatales para el pago de bonos de retiro voluntario' },
  { code: '310708', name: 'Bonificación Adicional, Ley N° 20.964 de Retiro Voluntario de Asistentes', type: 'Ingresos', allowedDocs: ['LIP', 'RESOL', 'MEMO', 'BOLE', 'FACEL', 'ODE'], desc: 'Montos recibidos para el pago de retiro de asistentes de la educación' },
  { code: '310709', name: 'Apoyo al Sistema de Transporte Escolar Rural (Decreto Supremo N° 118)', type: 'Ingresos', allowedDocs: ['LIP', 'RESOL', 'MEMO', 'BOLE', 'FACEL', 'ODE'], desc: 'Recursos ministeriales específicos destinados a transporte escolar rural' },
  { code: '310710', name: 'Anticipo por Subvención', type: 'Ingresos', allowedDocs: ['LIP', 'RESOL', 'MEMO', 'BOLE', 'FACEL', 'ODE'], desc: 'Anticipo de subvención ordinaria de escolaridad' },
  { code: '310711', name: 'Ingresos por Convenio a Liceos Bicentenario', type: 'Ingresos', allowedDocs: ['LIP', 'RESOL', 'MEMO', 'BOLE', 'FACEL', 'ODE'], desc: 'Recursos otorgados por el programa del Ministerio para liceos Bicentenarios' },
  { code: '310712', name: 'Ingresos por Planes de Superación Profesional (PSP)', type: 'Ingresos', allowedDocs: ['LIP', 'RESOL', 'MEMO', 'BOLE', 'FACEL', 'ODE'], desc: 'Fondos asignados por el CPEIP para planes de superación profesional' },

  // 310 800 INGRESOS PRIVADOS ESTABLECIMIENTO
  { code: '310801', name: 'Matrículas', type: 'Ingresos', allowedDocs: ['LIP', 'RESOL', 'MEMO', 'BOLE', 'FACEL', 'ODE'], desc: 'Cobros anuales por concepto de matrícula regular autorizada' },
  { code: '310806', name: 'Arriendo de Instalaciones', type: 'Ingresos', allowedDocs: ['LIP', 'RESOL', 'MEMO', 'BOLE', 'FACEL', 'ODE'], desc: 'Ingresos por concepto de arriendo de dependencias del establecimiento' },
  { code: '310807', name: 'Otros Ingresos de la Operación', type: 'Ingresos', allowedDocs: ['LIP', 'RESOL', 'MEMO', 'BOLE', 'FACEL', 'ODE'], desc: 'Venta de bienes producidos o servicios prestados en especialidades técnico profesionales' },
  { code: '310808', name: 'Ingreso Financiamiento Compartido (FICOM)', type: 'Ingresos', allowedDocs: ['LIP', 'RESOL', 'MEMO', 'BOLE', 'FACEL', 'ODE'], desc: 'Cobros mensuales reglamentados efectuados a padres y apoderados' },
  { code: '310809', name: 'Ingresos por Recuperación Judicial de Financiamiento Compartido (FICOM)', type: 'Ingresos', allowedDocs: ['LIP', 'RESOL', 'MEMO', 'BOLE', 'FACEL', 'ODE'], desc: 'Recuperación de deudas por mensualidades vía cobranzas judiciales' },

  // 310 900 DONACIONES Y OTROS APORTES
  { code: '310901', name: 'Centros de Padres y Apoderados', type: 'Ingresos', allowedDocs: ['LIP', 'RESOL', 'MEMO', 'BOLE', 'FACEL', 'ODE'], desc: 'Aportes recaudados por el Centro de Padres y traspasados al colegio' },
  { code: '310902', name: 'Instituciones y Empresas', type: 'Ingresos', allowedDocs: ['LIP', 'RESOL', 'MEMO', 'BOLE', 'FACEL', 'ODE'], desc: 'Donaciones monetarias o especies otorgadas por personas jurídicas privadas' },
  { code: '310903', name: 'Personas Naturales', type: 'Ingresos', allowedDocs: ['LIP', 'RESOL', 'MEMO', 'BOLE', 'FACEL', 'ODE'], desc: 'Donaciones entregadas por particulares para el financiamiento del establecimiento' },
  { code: '310904', name: 'Otras Donaciones', type: 'Ingresos', allowedDocs: ['LIP', 'RESOL', 'MEMO', 'BOLE', 'FACEL', 'ODE'], desc: 'Donaciones por conceptos especiales no clasificados' },

  // 311 100 OTROS INGRESOS
  { code: '311101', name: 'Intereses y Reajustes del Mercado de Capitales', type: 'Ingresos', allowedDocs: ['LIP', 'RESOL', 'MEMO', 'BOLE', 'FACEL', 'ODE'], desc: 'Intereses devengados por inversiones en activos financieros de renta fija' },
  { code: '311102', name: 'Otros Ingresos Financieros', type: 'Ingresos', allowedDocs: ['LIP', 'RESOL', 'MEMO', 'BOLE', 'FACEL', 'ODE'], desc: 'Recursos obtenidos por préstamos bancarios o créditos ordinarios' },
  { code: '311103', name: 'Otros Ingresos', type: 'Ingresos', allowedDocs: ['LIP', 'RESOL', 'MEMO', 'BOLE', 'FACEL', 'ODE'], desc: 'Transacciones económicas no habituales, como venta de vehículos o activo fijo' },
  { code: '311104', name: 'Ingresos Apoyo Inicio Actividad', type: 'Ingresos', allowedDocs: ['LIP', 'RESOL', 'MEMO', 'BOLE', 'FACEL', 'ODE'], desc: 'Recursos privados para financiar el establecimiento antes del pago de subvenciones' },
  { code: '311105', name: 'Reintegro Licencias Médicas', type: 'Ingresos', allowedDocs: ['LIP', 'RESOL', 'MEMO', 'BOLE', 'FACEL', 'ODE'], desc: 'Recuperación de subsidios de incapacidad laboral (SIL) por Isapres/Compin' },
  { code: '311106', name: 'Aporte Municipal', type: 'Ingresos', allowedDocs: ['LIP', 'RESOL', 'MEMO', 'BOLE', 'FACEL', 'ODE'], desc: 'Traspasos directos realizados por el municipio al DAEM o Corporación Municipal' },

  // 410 100 GASTOS REMUNERACIONALES (REMUNERACIONES)
  { code: '410101', name: 'Sueldo Base', type: 'Remuneraciones', allowedDocs: ['LIQ', 'PLANILLA', 'FIN', 'RESOL', 'ODE', 'MEMO'], desc: 'Pago obligatorio y fijo estipulado en el contrato de trabajo de docentes y asistentes' },
  { code: '410102', name: 'Horas Extras', type: 'Remuneraciones', allowedDocs: ['LIQ', 'PLANILLA', 'FIN', 'RESOL', 'ODE', 'MEMO'], desc: 'Montos pagados por realización de tareas en jornadas extraordinarias' },
  { code: '410103', name: 'Ley N° 19.933', type: 'Remuneraciones', allowedDocs: ['LIQ', 'PLANILLA', 'FIN', 'RESOL', 'ODE', 'MEMO'], desc: 'Mejoramiento especial para los profesionales de la educación' },
  { code: '410104', name: 'Incremento % Zona', type: 'Remuneraciones', allowedDocs: ['LIQ', 'PLANILLA', 'FIN', 'RESOL', 'ODE', 'MEMO'], desc: 'Pago adicional que complementa la remuneración básica en localidades aisladas' },
  { code: '410105', name: 'BRP Título y Mención Ley N° 20.158', type: 'Remuneraciones', allowedDocs: ['LIQ', 'PLANILLA', 'FIN', 'RESOL', 'ODE', 'MEMO'], desc: 'Bonificación de Reconocimiento Profesional (BRP) docente' },
  { code: '410106', name: 'Ley 19.464 Asistentes (Incluye Internados) (Art. 5° Trans. DFL N° 2/98 ED) y Ley N° 21.109', type: 'Remuneraciones', allowedDocs: ['LIQ', 'PLANILLA', 'FIN', 'RESOL', 'ODE', 'MEMO'], desc: 'Aumento de remuneraciones para asistentes de la educación de internados y públicos' },
  { code: '410107', name: 'Asignación Desempeño Condiciones Difíciles Docentes', type: 'Remuneraciones', allowedDocs: ['LIQ', 'PLANILLA', 'FIN', 'RESOL', 'ODE', 'MEMO'], desc: 'Asignación especial para docentes de establecimientos difíciles' },
  { code: '410108', name: 'Bonificación Compensatoria, Art. 3°, Ley N° 19.200', type: 'Remuneraciones', allowedDocs: ['LIQ', 'PLANILLA', 'FIN', 'RESOL', 'ODE', 'MEMO'], desc: 'Compensación de base previsional para cotizantes municipales' },
  { code: '410109', name: 'SNED Docentes Art. 40° DFL N° 2/98 ED.', type: 'Remuneraciones', allowedDocs: ['LIQ', 'PLANILLA', 'FIN', 'RESOL', 'ODE', 'MEMO'], desc: 'Subvención por Desempeño de Excelencia Docente (SNED)' },
  { code: '410110', name: 'SNED Asistentes Educación Ley N° 20.244 y Art. 45 Ley N° 21.109', type: 'Remuneraciones', allowedDocs: ['LIQ', 'PLANILLA', 'FIN', 'RESOL', 'ODE', 'MEMO'], desc: 'Desempeño de Excelencia para asistentes de la educación calificados' },
  { code: '410111', name: 'UMP Complementaria Inciso 2° Art. 10° Ley N° 19.278', type: 'Remuneraciones', allowedDocs: ['LIQ', 'PLANILLA', 'FIN', 'RESOL', 'ODE', 'MEMO'], desc: 'Unidad de Mejoramiento Profesional complementaria para docentes' },
  { code: '410112', name: 'Bonificación de Profesores Encargados, Ley N° 19.715, Art. 13', type: 'Remuneraciones', allowedDocs: ['LIQ', 'PLANILLA', 'FIN', 'RESOL', 'ODE', 'MEMO'], desc: 'Asignación especial para docentes encargados en escuelas rurales' },
  { code: '410113', name: 'Asignación de Excelencia Pedagógica (AEP) Ley N° 19.715', type: 'Remuneraciones', allowedDocs: ['LIQ', 'PLANILLA', 'FIN', 'RESOL', 'ODE', 'MEMO'], desc: 'Incentivo para docentes acreditados con excelencia pedagógica' },
  { code: '410114', name: 'Asignación Variable de Desempeño Individual Art. 17 y 17 Bis de la Ley N° 19.933', type: 'Remuneraciones', allowedDocs: ['LIQ', 'PLANILLA', 'FIN', 'RESOL', 'ODE', 'MEMO'], desc: 'Aumento del 30% para docentes evaluados como destacados o competentes' },
  { code: '410115', name: 'Asignación por Desempeño Colectivo, Art. 18, Ley N° 19.933', type: 'Remuneraciones', allowedDocs: ['LIQ', 'PLANILLA', 'FIN', 'RESOL', 'ODE', 'MEMO'], desc: 'Asignación para profesionales de la educación municipal por cumplimiento de metas' },
  { code: '410116', name: 'Asignaciones', type: 'Remuneraciones', allowedDocs: ['LIQ', 'PLANILLA', 'FIN', 'RESOL', 'ODE', 'MEMO'], desc: 'Asignaciones legales y voluntarias que no tienen cuenta específica' },
  { code: '410117', name: 'Pago Otros Bonos Docentes Fiscales', type: 'Remuneraciones', allowedDocs: ['LIQ', 'PLANILLA', 'FIN', 'RESOL', 'ODE', 'MEMO'], desc: 'Bonos de cargo fiscal financiados con recursos estatales específicos' },
  { code: '410118', name: 'Pago Otros Bonos Asistentes de la Educación Fiscales', type: 'Remuneraciones', allowedDocs: ['LIQ', 'PLANILLA', 'FIN', 'RESOL', 'ODE', 'MEMO'], desc: 'Bonos e incentivos fiscales para personal asistente de la educación' },
  { code: '410119', name: 'Colación y Movilización', type: 'Remuneraciones', allowedDocs: ['LIQ', 'PLANILLA', 'FIN', 'RESOL', 'ODE', 'MEMO'], desc: 'Reembolsos no imponibles pagados al personal de educación' },
  { code: '410120', name: 'Devolución Bonos Remuneracionales Fiscales', type: 'Remuneraciones', allowedDocs: ['LIQ', 'PLANILLA', 'FIN', 'RESOL', 'ODE', 'MEMO'], desc: 'Devoluciones de saldos no utilizados al Ministerio de Educación' },
  { code: '410121', name: 'Bonos Acordados con la Entidad Sostenedora', type: 'Remuneraciones', allowedDocs: ['LIQ', 'PLANILLA', 'FIN', 'RESOL', 'ODE', 'MEMO'], desc: 'Bonificaciones contractuales, colectivas o particulares pactadas' },
  { code: '410123', name: 'Asignación Desempeño Condiciones Difíciles Asistentes de la Educación', type: 'Remuneraciones', allowedDocs: ['LIQ', 'PLANILLA', 'FIN', 'RESOL', 'ODE', 'MEMO'], desc: 'Bono para personal asistente en escuelas vulnerables' },
  { code: '410124', name: 'Bono Incentivo al Desempeño Ley N° 20.248 Art. 8° N° 4', type: 'Remuneraciones', allowedDocs: ['LIQ', 'PLANILLA', 'FIN', 'RESOL', 'ODE', 'MEMO'], desc: 'Bono de incentivo para personal directivo, docente y asistentes (SEP)' },
  { code: '410125', name: 'Planilla Complementaria', type: 'Remuneraciones', allowedDocs: ['LIQ', 'PLANILLA', 'FIN', 'RESOL', 'ODE', 'MEMO'], desc: 'Para alcanzar la remuneración total mínima obligatoria' },
  { code: '410126', name: 'Bono Extraordinario (SAE)', type: 'Remuneraciones', allowedDocs: ['LIQ', 'PLANILLA', 'FIN', 'RESOL', 'ODE', 'MEMO'], desc: 'Bono anual extraordinario remanente para docentes sin Carrera Docente' },
  { code: '410127', name: 'Asignación de Reconocimiento en EACAP Docentes', type: 'Remuneraciones', allowedDocs: ['LIQ', 'PLANILLA', 'FIN', 'RESOL', 'ODE', 'MEMO'], desc: 'Para docentes de Carrera Docente en escuelas de alta concentración vulnerable' },
  { code: '410128', name: 'Asignación por Tramo de Desarrollo Profesional', type: 'Remuneraciones', allowedDocs: ['LIQ', 'PLANILLA', 'FIN', 'RESOL', 'ODE', 'MEMO'], desc: 'Incentivos de tramos del desarrollo profesional docente' },
  { code: '410129', name: 'Planilla Suplementaria, Artículos 19° y 33° Transitorios de la Ley N° 20.903', type: 'Remuneraciones', allowedDocs: ['LIQ', 'PLANILLA', 'FIN', 'RESOL', 'ODE', 'MEMO'], desc: 'Planilla de resguardo al ingresar a la Carrera Docente para asegurar sueldos' },
  { code: '410130', name: 'Asignación de Reconocimiento en EACAP Asistentes de la Educación', type: 'Remuneraciones', allowedDocs: ['LIQ', 'PLANILLA', 'FIN', 'RESOL', 'ODE', 'MEMO'], desc: 'Incentivos específicos EACAP para asistentes de la educación' },
  { code: '410131', name: 'Bono Rentas Menores Asistentes de la Educación', type: 'Remuneraciones', allowedDocs: ['LIQ', 'PLANILLA', 'FIN', 'RESOL', 'ODE', 'MEMO'], desc: 'Bono fiscal mensual para asistentes con rentas brutas reducidas' },

  // 410 200 GASTOS BONOS Y AGUINALDOS LEY DE REAJUSTE SECTOR PÚBLICO
  { code: '410201', name: 'Pago de Bono Escolar y Adicional', type: 'Remuneraciones', allowedDocs: ['LIQ', 'PLANILLA', 'FIN', 'RESOL', 'ODE', 'MEMO'], desc: 'Bono fiscal no imponible anual otorgado por hijo estudiante' },
  { code: '410202', name: 'Pago Aguinaldo Navidad', type: 'Remuneraciones', allowedDocs: ['LIQ', 'PLANILLA', 'FIN', 'RESOL', 'ODE', 'MEMO'], desc: 'Gasto por concepto de aguinaldo decembrino financiado por el Estado' },
  { code: '410203', name: 'Pago Aguinaldo de Fiestas Patrias', type: 'Remuneraciones', allowedDocs: ['LIQ', 'PLANILLA', 'FIN', 'RESOL', 'ODE', 'MEMO'], desc: 'Gasto por concepto de aguinaldo patrio estipulado en la ley' },
  { code: '410204', name: 'Pago Bono Especial', type: 'Remuneraciones', allowedDocs: ['LIQ', 'PLANILLA', 'FIN', 'RESOL', 'ODE', 'MEMO'], desc: 'Asignación extraordinaria legal de sector público' },
  { code: '410205', name: 'Pago Bono Vacaciones', type: 'Remuneraciones', allowedDocs: ['LIQ', 'PLANILLA', 'FIN', 'RESOL', 'ODE', 'MEMO'], desc: 'Asignaciones de bono vacaciones para el personal financiados por ley' },
  { code: '410206', name: 'Pago Bono Desempeño Laboral', type: 'Remuneraciones', allowedDocs: ['LIQ', 'PLANILLA', 'FIN', 'RESOL', 'ODE', 'MEMO'], desc: 'Para asistentes de la educación calificados según evaluación de ley' },
  { code: '410207', name: 'Otros Bonos No Imponibles Ley de Reajuste', type: 'Remuneraciones', allowedDocs: ['LIQ', 'PLANILLA', 'FIN', 'RESOL', 'ODE', 'MEMO'], desc: 'Cualquier bono no imponible adicional regulado por la Ley de Reajuste' },
  { code: '410208', name: 'Devolución Bonos Ley de Reajuste', type: 'Remuneraciones', allowedDocs: ['LIQ', 'PLANILLA', 'FIN', 'RESOL', 'ODE', 'MEMO'], desc: 'Reembolso de remanentes de bonos de reajuste no aplicados' },

  // 410 400 APORTES PREVISIONALES
  { code: '410401', name: 'Seguro de Accidente del Trabajo', type: 'Remuneraciones', allowedDocs: ['LIQ', 'PLANILLA', 'FIN', 'RESOL', 'ODE', 'MEMO'], desc: 'Pago mensual de cotización para mutuales o IPS de accidentes' },
  { code: '410402', name: 'Seguro de Cesantía', type: 'Remuneraciones', allowedDocs: ['LIQ', 'PLANILLA', 'FIN', 'RESOL', 'ODE', 'MEMO'], desc: 'Aportes de cargo del empleador al Fondo de Cesantía Solidario (AFC)' },
  { code: '410403', name: 'Seguro de Invalidez y Sobrevivencia (SIS)', type: 'Remuneraciones', allowedDocs: ['LIQ', 'PLANILLA', 'FIN', 'RESOL', 'ODE', 'MEMO'], desc: 'Pago obligatorio mensual del Seguro de Invalidez y Sobrevivencia' },
  { code: '410404', name: 'Otros Aportes Previsionales de la Entidad Sostenedora', type: 'Remuneraciones', allowedDocs: ['LIQ', 'PLANILLA', 'FIN', 'RESOL', 'ODE', 'MEMO'], desc: 'Cotizaciones adicionales voluntarias o de cargo del empleador' },
  { code: '410405', name: 'Aporte Reforma de Pensiones Ley N° 21.735', type: 'Remuneraciones', allowedDocs: ['LIQ', 'PLANILLA', 'FIN', 'RESOL', 'ODE', 'MEMO'], desc: 'Financiamiento de cotización previsional complementaria por reforma' },

  // 410 300 GASTOS EN PERSONAL / HONORARIOS
  { code: '410301', name: 'Indemnizaciones y/o Feriado Proporcional', type: 'Honorarios', allowedDocs: ['BHE', 'BOLH', 'BOLHE', 'F29', 'BPST', 'BPSTE', 'BOL', 'ODE'], desc: 'Compensación económica por despido o término de contrato' },
  { code: '410302', name: 'Viáticos', type: 'Honorarios', allowedDocs: ['BHE', 'BOLH', 'BOLHE', 'F29', 'BPST', 'BPSTE', 'BOL', 'ODE'], desc: 'Asignación para gastos de alimentación, alojamiento o traslados del personal en comisión' },
  { code: '410303', name: 'Bono Retiro Asistentes Educación', type: 'Honorarios', allowedDocs: ['BHE', 'BOLH', 'BOLHE', 'F29', 'BPST', 'BPSTE', 'BOL', 'ODE'], desc: 'Incentivos de retiro voluntario acordados o de ley para asistentes' },
  { code: '410304', name: 'Otros Gastos en Personal', type: 'Honorarios', allowedDocs: ['BOL', 'BOLE', 'BOLH', 'BHE', 'FAC', 'FACE', 'ODE', 'BOLEC', 'BOLEX', 'BOLHE', 'FACEL', 'FACEX', 'FIN', 'BPST', 'BPSTE', 'NOTACRE', 'NOTADEB'], desc: 'Gastos de bienestar, vestuarios de seguridad, elementos de protección' },
  { code: '410304', name: 'Otros Gastos en Personal (Compras)', type: 'Compras', allowedDocs: ['BOL', 'BOLE', 'BOLH', 'BHE', 'FAC', 'FACE', 'ODE', 'BOLEC', 'BOLEX', 'BOLHE', 'FACEL', 'FACEX', 'FIN', 'BPST', 'BPSTE', 'NOTACRE', 'NOTADEB'], desc: 'Gastos de bienestar, vestuarios de seguridad, elementos de protección' },
  { code: '410306', name: 'Bonificación Adicional por Antigüedad', type: 'Honorarios', allowedDocs: ['BHE', 'BOLH', 'BOLHE', 'F29', 'BPST', 'BPSTE', 'BOL', 'ODE'], desc: 'Bono para asistentes con al menos 15 años de servicio' },
  { code: '410307', name: 'Aporte Fiscal Extraordinario por Retiro Voluntario Profesionales de la Educación', type: 'Honorarios', allowedDocs: ['BHE', 'BOLH', 'BOLHE', 'F29', 'BPST', 'BPSTE', 'BOL', 'ODE'], desc: 'Recursos por indemnizaciones del retiro voluntario de docentes' },
  { code: '410308', name: 'Aporte Complementario por Retiro Voluntario Profesionales de la Educación', type: 'Honorarios', allowedDocs: ['BHE', 'BOLH', 'BOLHE', 'F29', 'BPST', 'BPSTE', 'BOL', 'ODE'], desc: 'Asignaciones complementarias para el incentivo al retiro voluntario' },
  { code: '410309', name: 'Sala Cuna', type: 'Honorarios', allowedDocs: ['BOL', 'BOLE', 'BOLH', 'BHE', 'FAC', 'FACE', 'ODE', 'BOLEC', 'BOLEX', 'BOLHE', 'FACEL', 'FACEX', 'BPST', 'BPSTE', 'NOTACRE', 'NOTADEB'], desc: 'Gasto en beneficio legal del cuidado infantil de hijos de colaboradoras' },
  { code: '410309', name: 'Sala Cuna (Compras)', type: 'Compras', allowedDocs: ['BOL', 'BOLE', 'BOLH', 'BHE', 'FAC', 'FACE', 'ODE', 'BOLEC', 'BOLEX', 'BOLHE', 'FACEL', 'FACEX', 'BPST', 'BPSTE', 'NOTACRE', 'NOTADEB'], desc: 'Gasto en beneficio legal del cuidado infantil de hijos de colaboradoras' },
  { code: '410312', name: 'Bonificación por Retiro Voluntario al Personal Asistente de la Educacion (Ley N° 20.964)', type: 'Honorarios', allowedDocs: ['BHE', 'BOLH', 'BOLHE', 'F29', 'BPST', 'BPSTE', 'BOL', 'ODE'], desc: 'Bono retiro voluntario asistentes según ley' },
  { code: '410501', name: 'Asistencia Técnico Pedagógica Educativa (Registro ATE)', type: 'Honorarios', allowedDocs: ['BHE', 'BOLH', 'BOLHE', 'F29', 'BPST', 'BPSTE', 'BOL', 'ODE'], desc: 'Servicios de consultoras pedagógicas acreditadas en el Registro ATE' },
  { code: '410502', name: 'Acciones Formativas y Perfeccionamiento de RR.HH.', type: 'Honorarios', allowedDocs: ['BHE', 'BOLH', 'BOLHE', 'F29', 'BPST', 'BPSTE', 'BOL', 'ODE'], desc: 'Capacitaciones institucionales, cursos y talleres del personal que no son ATE' },
  { code: '410503', name: 'Actividades para el Fortalecimiento de los Objetivos de Mejoramiento de la Calidad Educativa', type: 'Honorarios', allowedDocs: ['BHE', 'BOLH', 'BOLHE', 'F29', 'BPST', 'BPSTE', 'BOL', 'ODE'], desc: 'Talleres externos, charlas, conversatorios curriculares contratados' },
  { code: '410803', name: 'Talleres Extraprogramáticos', type: 'Honorarios', allowedDocs: ['BHE', 'BOLH', 'BOLHE', 'F29', 'BPST', 'BPSTE', 'BOL', 'ODE'], desc: 'Monitores o talleristas externos contratados a honorarios para alumnos' },
  { code: '410804', name: 'Contratación de Apoyo de Especialistas', type: 'Honorarios', allowedDocs: ['BHE', 'BOLH', 'BOLHE', 'F29', 'BPST', 'BPSTE', 'BOL', 'ODE'], desc: 'Psicólogos, fonoaudiólogos, neurólogos transitorios para evaluaciones diagnósticas' },

  // 410 600 GASTOS EN RECURSOS DE APRENDIZAJE (COMPRAS)
  { code: '410601', name: 'Implementos de Laboratorio', type: 'Compras', allowedDocs: ['FACEL', 'BOLEX', 'NOTACRE', 'NOTADEB', 'FAC', 'BOL', 'FIN', 'ODE', 'DOCEX'], desc: 'Instrumentos, probetas, reactivos de laboratorio de ciencias' },
  { code: '410602', name: 'Implementos Deportivos', type: 'Compras', allowedDocs: ['FACEL', 'BOLEX', 'NOTACRE', 'NOTADEB', 'FAC', 'BOL', 'FIN', 'ODE', 'DOCEX'], desc: 'Balones, colchonetas, arcos, cronómetros de clases de educación física' },
  { code: '410603', name: 'Instrumentos Musicales y Artísticos', type: 'Compras', allowedDocs: ['FACEL', 'BOLEX', 'NOTACRE', 'NOTADEB', 'FAC', 'BOL', 'FIN', 'ODE', 'DOCEX'], desc: 'Teclados, guitarras, flautas, atriles, pinceles, témperas' },
  { code: '410604', name: 'Recursos Audiovisuales y Software Educativo', type: 'Compras', allowedDocs: ['FACEL', 'BOLEX', 'NOTACRE', 'NOTADEB', 'FAC', 'BOL', 'FIN', 'ODE', 'DOCEX'], desc: 'Suscripciones o adquisición de software de aula, recursos multimedia' },
  { code: '410605', name: 'Material y Recursos Didácticos', type: 'Compras', allowedDocs: ['FACEL', 'BOLEX', 'NOTACRE', 'NOTADEB', 'FAC', 'BOL', 'FIN', 'ODE', 'DOCEX'], desc: 'Papel de dibujo, plasticinas, cartulinas, bloques de madera didácticos' },
  { code: '410606', name: 'Bibliotecas, Libros y Revistas', type: 'Compras', allowedDocs: ['FACEL', 'BOLEX', 'NOTACRE', 'NOTADEB', 'FAC', 'BOL', 'FIN', 'ODE', 'DOCEX'], desc: 'Suscripciones literarias, enciclopedias, textos impresos o digitales' },
  { code: '410607', name: 'Eventos Educativos y Culturales', type: 'Compras', allowedDocs: ['FACEL', 'BOLEX', 'NOTACRE', 'NOTADEB', 'FAC', 'BOL', 'FIN', 'ODE', 'DOCEX'], desc: 'Salidas a museos, conmemoraciones de efemérides, pasajes, material de apoyo' },
  { code: '410608', name: 'Evaluación Diagnóstica', type: 'Compras', allowedDocs: ['FACEL', 'BOLEX', 'NOTACRE', 'NOTADEB', 'FAC', 'BOL', 'FIN', 'ODE', 'DOCEX'], desc: 'Tests estandarizados, cuestionarios e instrumentos evaluativos impresos' },
  { code: '410609', name: 'Otros Gastos en Recursos de Aprendizaje', type: 'Compras', allowedDocs: ['FACEL', 'BOLEX', 'NOTACRE', 'NOTADEB', 'FAC', 'BOL', 'FIN', 'ODE', 'DOCEX'], desc: 'Equipos y materiales menores de aprendizaje que no van en las cuentas anteriores' },

  // 410 700 GASTOS EN EQUIPAMIENTO DE APOYO PEDAGÓGICO
  { code: '410701', name: 'Equipos de Fotografía y Filmación', type: 'Compras', allowedDocs: ['FACEL', 'BOLEX', 'NOTACRE', 'NOTADEB', 'FAC', 'BOL', 'FIN', 'ODE', 'DOCEX'], desc: 'Cámaras fotográficas, videocámaras para uso de talleres y diagnóstico' },
  { code: '410702', name: 'Pizarras Interactivas', type: 'Compras', allowedDocs: ['FACEL', 'BOLEX', 'NOTACRE', 'NOTADEB', 'FAC', 'BOL', 'FIN', 'ODE', 'DOCEX'], desc: 'Adquisición de pizarras de proyección digital o pantallas táctiles' },
  { code: '410703', name: 'Equipos Informáticos y Licencias', type: 'Compras', allowedDocs: ['FACEL', 'BOLEX', 'NOTACRE', 'NOTADEB', 'FAC', 'BOL', 'FIN', 'ODE', 'DOCEX'], desc: 'Notebooks, computadores de laboratorio, licencias de sistemas operativos' },
  { code: '410704', name: 'Equipos Reproductores de Imagen', type: 'Compras', allowedDocs: ['FACEL', 'BOLEX', 'NOTACRE', 'NOTADEB', 'FAC', 'BOL', 'FIN', 'ODE', 'DOCEX'], desc: 'Televisores, reproductores, data show de las aulas del colegio' },
  { code: '410705', name: 'Equipos Multicopiadores', type: 'Compras', allowedDocs: ['FACEL', 'BOLEX', 'NOTACRE', 'NOTADEB', 'FAC', 'BOL', 'FIN', 'ODE', 'DOCEX'], desc: 'Fotocopiadoras, impresoras multifuncionales o escáneres de soporte' },
  { code: '410706', name: 'Equipos de Amplificación y Sonido', type: 'Compras', allowedDocs: ['FACEL', 'BOLEX', 'NOTACRE', 'NOTADEB', 'FAC', 'BOL', 'FIN', 'ODE', 'DOCEX'], desc: 'Radios, micrófonos, amplificadores de sonido escolares' },
  { code: '410707', name: 'Otros Gastos en Equipamiento de Apoyo Pedagógico', type: 'Compras', allowedDocs: ['FACEL', 'BOLEX', 'NOTACRE', 'NOTADEB', 'FAC', 'BOL', 'FIN', 'ODE', 'DOCEX'], desc: 'Sillas multisensoriales, zonas de calma, equipamientos inclusivos' },

  // 410 800 GASTOS EN ALUMNOS
  { code: '410801', name: 'Uniformes y Vestuario', type: 'Compras', allowedDocs: ['FACEL', 'BOLEX', 'NOTACRE', 'NOTADEB', 'FAC', 'BOL', 'FIN', 'ODE', 'DOCEX'], desc: 'Adquisición de delantales, ropa deportiva, calzado o uniformes para alumnos' },
  { code: '410802', name: 'Otros Gastos Alumnos', type: 'Compras', allowedDocs: ['FACEL', 'BOLEX', 'NOTACRE', 'NOTADEB', 'FAC', 'BOL', 'FIN', 'ODE', 'DOCEX'], desc: 'Implementos para vida diaria, pañales, apoyos intensivos en el aula' },
  { code: '410805', name: 'Apoyo al Estudiante', type: 'Compras', allowedDocs: ['FACEL', 'BOLEX', 'NOTACRE', 'NOTADEB', 'FAC', 'BOL', 'FIN', 'ODE', 'DOCEX'], desc: 'Acciones de prevención de deserción, medicamentos, apoyos a familias' },
  { code: '410806', name: 'Útiles Escolares', type: 'Compras', allowedDocs: ['FACEL', 'BOLEX', 'NOTACRE', 'NOTADEB', 'FAC', 'BOL', 'FIN', 'ODE', 'DOCEX'], desc: 'Set de lápices, cuadernos, estuches, gomas entregados a estudiantes' },

  // 410 900 GASTOS DE OPERACIÓN
  { code: '410901', name: 'Transporte Escolar', type: 'Compras', allowedDocs: ['BOL', 'BOLE', 'BOLH', 'BHE', 'FAC', 'FACE', 'ODE', 'BOLEC', 'BOLEX', 'BOLHE', 'FACEL', 'FACEX', 'FIN', 'BPST', 'BPSTE', 'NOTACRE', 'NOTADEB'], desc: 'Servicios de traslado permanente domicilio-colegio de los alumnos' },
  { code: '410901', name: 'Transporte Escolar (Honorarios)', type: 'Honorarios', allowedDocs: ['BOL', 'BOLE', 'BOLH', 'BHE', 'FAC', 'FACE', 'ODE', 'BOLEC', 'BOLEX', 'BOLHE', 'FACEL', 'FACEX', 'FIN', 'BPST', 'BPSTE', 'NOTACRE', 'NOTADEB'], desc: 'Servicios de traslado permanente domicilio-colegio de los alumnos' },
  { code: '410902', name: 'Materiales de Oficina', type: 'Compras', allowedDocs: ['FACEL', 'BOLEX', 'NOTACRE', 'NOTADEB', 'FAC', 'BOL', 'FIN', 'ODE', 'DOCEX'], desc: 'Papel fotocopia, carpetas, corcheteras, archivadores de oficina' },
  { code: '410903', name: 'Reproducción de Documentos', type: 'Compras', allowedDocs: ['BOL', 'BOLE', 'BOLH', 'BHE', 'FAC', 'FACE', 'ODE', 'BOLEC', 'BOLEX', 'BOLHE', 'FACEL', 'FACEX', 'FIN', 'BPST', 'BPSTE', 'NOTACRE', 'NOTADEB'], desc: 'Servicios externos de fotocopias o digitalización de documentos' },
  { code: '410903', name: 'Reproducción de Documentos (Honorarios)', type: 'Honorarios', allowedDocs: ['BOL', 'BOLE', 'BOLH', 'BHE', 'FAC', 'FACE', 'ODE', 'BOLEC', 'BOLEX', 'BOLHE', 'FACEL', 'FACEX', 'FIN', 'BPST', 'BPSTE', 'NOTACRE', 'NOTADEB'], desc: 'Servicios externos de fotocopias o digitalización de documentos' },
  { code: '410904', name: 'Alimentación', type: 'Compras', allowedDocs: ['FACEL', 'BOLEX', 'NOTACRE', 'NOTADEB', 'FAC', 'BOL', 'FIN', 'ODE', 'DOCEX'], desc: 'Colaciones, comidas entregadas en jornadas especiales de la comunidad' },
  { code: '410905', name: 'Insumos Computacionales', type: 'Compras', allowedDocs: ['FACEL', 'BOLEX', 'NOTACRE', 'NOTADEB', 'FAC', 'BOL', 'FIN', 'ODE', 'DOCEX'], desc: 'Tóner, tintas, mouse, teclados, cables, repuestos informáticos menores' },
  { code: '410906', name: 'Combustible y Peajes', type: 'Compras', allowedDocs: ['FACEL', 'BOLEX', 'NOTACRE', 'NOTADEB', 'FAC', 'BOL', 'FIN', 'ODE', 'DOCEX'], desc: 'Gasto de combustible para vehículos de traslado o peajes asociados' },
  { code: '410907', name: 'Materiales y Útiles de Aseo', type: 'Compras', allowedDocs: ['FACEL', 'BOLEX', 'NOTACRE', 'NOTADEB', 'FAC', 'BOL', 'FIN', 'ODE', 'DOCEX'], desc: 'Basura, desinfectantes, cloro, elementos de limpieza general' },
  { code: '410908', name: 'Publicidad', type: 'Compras', allowedDocs: ['BOL', 'BOLE', 'BOLH', 'BHE', 'FAC', 'FACE', 'ODE', 'BOLEC', 'BOLEX', 'BOLHE', 'FACEL', 'FACEX', 'FIN', 'BPST', 'BPSTE', 'NOTACRE', 'NOTADEB'], desc: 'Folletos, prospectos, lienzos o diarios de difusión escolar' },
  { code: '410908', name: 'Publicidad (Honorarios)', type: 'Honorarios', allowedDocs: ['BOL', 'BOLE', 'BOLH', 'BHE', 'FAC', 'FACE', 'ODE', 'BOLEC', 'BOLEX', 'BOLHE', 'FACEL', 'FACEX', 'FIN', 'BPST', 'BPSTE', 'NOTACRE', 'NOTADEB'], desc: 'Folletos, prospectos, lienzos o diarios de difusión escolar' },
  { code: '410909', name: 'Pasajes', type: 'Compras', allowedDocs: ['FACEL', 'BOLEX', 'NOTACRE', 'NOTADEB', 'FAC', 'BOL', 'FIN', 'ODE', 'DOCEX'], desc: 'Pasajes y movilizaciones urbanas o rurales por comisión de servicio' },
  { code: '410910', name: 'Otros Gastos de Operación', type: 'Compras', allowedDocs: ['BOL', 'BOLE', 'BOLH', 'BHE', 'FAC', 'FACE', 'ODE', 'BOLEC', 'BOLEX', 'BOLHE', 'FACEL', 'FACEX', 'FIN', 'BPST', 'BPSTE', 'NOTACRE', 'NOTADEB'], desc: 'Egresos generales de la operación escolar no asignados en otras cuentas' },
  { code: '410910', name: 'Otros Gastos de Operación (Honorarios)', type: 'Honorarios', allowedDocs: ['BOL', 'BOLE', 'BOLH', 'BHE', 'FAC', 'FACE', 'ODE', 'BOLEC', 'BOLEX', 'BOLHE', 'FACEL', 'FACEX', 'FIN', 'BPST', 'BPSTE', 'NOTACRE', 'NOTADEB'], desc: 'Egresos generales de la operación escolar no asignados en otras cuentas' },
  { code: '410911', name: 'Gastos Municipales, Impuestos y Donaciones Originadas en Cumplimiento de Exigencias Legal', type: 'Compras', allowedDocs: ['FACEL', 'BOLEX', 'NOTACRE', 'NOTADEB', 'FAC', 'BOL', 'FIN', 'ODE', 'DOCEX'], desc: 'Patentes comerciales, contribuciones, permisos de edificación' },
  { code: '410912', name: 'Créditos Financieros', type: 'Compras', allowedDocs: ['FACEL', 'BOLEX', 'NOTACRE', 'NOTADEB', 'FAC', 'BOL', 'FIN', 'ODE', 'DOCEX'], desc: 'Pago de cuotas de préstamos o créditos bancarios hipotecarios autorizados' },
  { code: '410913', name: 'Gastos Bancarios', type: 'Compras', allowedDocs: ['FACEL', 'BOLEX', 'NOTACRE', 'NOTADEB', 'FAC', 'BOL', 'FIN', 'ODE', 'DOCEX'], desc: 'Mantención de cuentas corrientes, talonarios, boletas de garantía' },
  { code: '410914', name: 'Devolución Apoyo Inicio Actividad', type: 'Compras', allowedDocs: ['FACEL', 'BOLEX', 'NOTACRE', 'NOTADEB', 'FAC', 'BOL', 'FIN', 'ODE', 'DOCEX'], desc: 'Reintegro de aportes de inicio de actividad una vez recibidas las subvenciones' },
  { code: '410916', name: 'Contratación de Seguros', type: 'Compras', allowedDocs: ['FACEL', 'BOLEX', 'NOTACRE', 'NOTADEB', 'FAC', 'BOL', 'FIN', 'ODE', 'DOCEX'], desc: 'Seguro de incendios, contra robos, accidentes de vehículos institucionales' },
  { code: '410917', name: 'Devoluciones de Fondos Públicos', type: 'Compras', allowedDocs: ['FACEL', 'BOLEX', 'NOTACRE', 'NOTADEB', 'FAC', 'BOL', 'FIN', 'ODE', 'DOCEX'], desc: 'Devoluciones de saldos o excedentes al Ministerio o instituciones públicas' },
  { code: '410918', name: 'Traslado de Estudiantes por Actividad Escolar', type: 'Compras', allowedDocs: ['FACEL', 'BOLEX', 'NOTACRE', 'NOTADEB', 'FAC', 'BOL', 'FIN', 'ODE', 'DOCEX'], desc: 'Gastos de traslado específico para un taller o salida educativa particular' },

  // 411 000 SERVICIOS BÁSICOS
  { code: '411001', name: 'Internet', type: 'Compras', allowedDocs: ['FACEL', 'BOLEX', 'NOTACRE', 'NOTADEB', 'FAC', 'BOL', 'FIN', 'ODE', 'DOCEX'], desc: 'Consumo mensual de internet y redes inalámbricas del colegio' },
  { code: '411002', name: 'Agua', type: 'Compras', allowedDocs: ['FACEL', 'BOLEX', 'NOTACRE', 'NOTADEB', 'FAC', 'BOL', 'FIN', 'ODE', 'DOCEX'], desc: 'Boletas mensuales de servicio de agua potable o derechos' },
  { code: '411003', name: 'Gas', type: 'Compras', allowedDocs: ['FACEL', 'BOLEX', 'NOTACRE', 'NOTADEB', 'FAC', 'BOL', 'FIN', 'ODE', 'DOCEX'], desc: 'Servicio de gas licuado o natural por cañería para laboratorios y calefacción' },
  { code: '411004', name: 'Electricidad', type: 'Compras', allowedDocs: ['FACEL', 'BOLEX', 'NOTACRE', 'NOTADEB', 'FAC', 'BOL', 'FIN', 'ODE', 'DOCEX'], desc: 'Egresos mensuales por consumo de energía eléctrica institucional' },
  { code: '411005', name: 'Servicio de Correspondencia (Correos)', type: 'Compras', allowedDocs: ['FACEL', 'BOLEX', 'NOTACRE', 'NOTADEB', 'FAC', 'BOL', 'FIN', 'ODE', 'DOCEX'], desc: 'Envío de correspondencia, encomiendas, courier o notificaciones' },
  { code: '411006', name: 'Telefonía (Móvil y Fija)', type: 'Compras', allowedDocs: ['FACEL', 'BOLEX', 'NOTACRE', 'NOTADEB', 'FAC', 'BOL', 'FIN', 'ODE', 'DOCEX'], desc: 'Llamadas e internet móvil utilizado para la gestión institutional' },
  { code: '411007', name: 'Combustible o Fuente de Energía para Calefacción', type: 'Compras', allowedDocs: ['FACEL', 'BOLEX', 'NOTACRE', 'NOTADEB', 'FAC', 'BOL', 'FIN', 'ODE', 'DOCEX'], desc: 'Adquisición de leña, pellet, parafina, bencil o petróleo' },
  { code: '411008', name: 'Otros Gastos Servicios Básicos', type: 'Compras', allowedDocs: ['FACEL', 'BOLEX', 'NOTACRE', 'NOTADEB', 'FAC', 'BOL', 'FIN', 'ODE', 'DOCEX'], desc: 'Servicios de consumos básicos adicionales no contemplados' },

  // 411 100 SERVICIOS GENERALES
  { code: '411101', name: 'Contratación Servicios de Aseo y Jardinería', type: 'Compras', allowedDocs: ['BOL', 'BOLE', 'BOLH', 'BHE', 'FAC', 'FACE', 'BOLEC', 'BOLEX', 'BOLHE', 'FACEL', 'FACEX', 'BPST', 'BPSTE', 'NOTACRE', 'NOTADEB'], desc: 'Prestación de servicios externos de limpieza, jardines y desinfección' },
  { code: '411101', name: 'Contratación Servicios de Aseo y Jardinería (Honorarios)', type: 'Honorarios', allowedDocs: ['BOL', 'BOLE', 'BOLH', 'BHE', 'FAC', 'FACE', 'BOLEC', 'BOLEX', 'BOLHE', 'FACEL', 'FACEX', 'BPST', 'BPSTE', 'NOTACRE', 'NOTADEB'], desc: 'Prestación de servicios externos de limpieza, jardines y desinfección' },
  { code: '411102', name: 'Contratación Servicios de Seguridad', type: 'Compras', allowedDocs: ['BOL', 'BOLE', 'BOLH', 'BHE', 'FAC', 'FACE', 'BOLEC', 'BOLEX', 'BOLHE', 'FACEL', 'FACEX', 'BPST', 'BPSTE', 'NOTACRE', 'NOTADEB'], desc: 'Servicio de alarmas, vigilancia, conserjes externos, monitoreo' },
  { code: '411102', name: 'Contratación Servicios de Seguridad (Honorarios)', type: 'Honorarios', allowedDocs: ['BOL', 'BOLE', 'BOLH', 'BHE', 'FAC', 'FACE', 'BOLEC', 'BOLEX', 'BOLHE', 'FACEL', 'FACEX', 'BPST', 'BPSTE', 'NOTACRE', 'NOTADEB'], desc: 'Servicio de alarmas, vigilancia, conserjes externos, monitoreo' },
  { code: '411103', name: 'Contratación Otros Servicios Externos', type: 'Compras', allowedDocs: ['BOL', 'BOLE', 'BOLH', 'BHE', 'FAC', 'FACE', 'BOLEC', 'BOLEX', 'BOLHE', 'FACEL', 'FACEX', 'BPST', 'BPSTE', 'NOTACRE', 'NOTADEB'], desc: 'Servicios legales, notariales, consultoría contable que no son ATE' },
  { code: '411103', name: 'Contratación Otros Servicios Externos (Honorarios)', type: 'Honorarios', allowedDocs: ['BOL', 'BOLE', 'BOLH', 'BHE', 'FAC', 'FACE', 'BOLEC', 'BOLEX', 'BOLHE', 'FACEL', 'FACEX', 'BPST', 'BPSTE', 'NOTACRE', 'NOTADEB'], desc: 'Servicios legales, notariales, consultoría contable que no son ATE' },

  // 411 200 MULTAS E INTERESES
  { code: '411201', name: 'Multas e Intereses Fiscales y Previsionales', type: 'Compras', allowedDocs: ['FACEL', 'BOLEX', 'NOTACRE', 'NOTADEB', 'FAC', 'BOL', 'FIN', 'ODE', 'DOCEX'], desc: 'Pago de multas tributarias, intereses por mora previsional o municipales' },

  // 411 400 ARRIENDOS DE INMUEBLES
  { code: '411401', name: 'Arriendo de Local Escolar', type: 'Compras', allowedDocs: ['FACEL', 'BOLEX', 'NOTACRE', 'NOTADEB', 'FAC', 'BOL', 'FIN', 'ODE', 'DOCEX'], desc: 'Pago de canon de arriendo del inmueble principal donde funciona el colegio' },
  { code: '411402', name: 'Arriendo de Oficinas y/o Dependencias de Administración', type: 'Compras', allowedDocs: ['FACEL', 'BOLEX', 'NOTACRE', 'NOTADEB', 'FAC', 'BOL', 'FIN', 'ODE', 'DOCEX'], desc: 'Arrendamientos de dependencias externas para oficinas de administración superior' },
  { code: '411403', name: 'Arriendo de Otros Bienes Inmuebles', type: 'Compras', allowedDocs: ['FACEL', 'BOLEX', 'NOTACRE', 'NOTADEB', 'FAC', 'BOL', 'FIN', 'ODE', 'DOCEX'], desc: 'Arriendo de recintos deportivos, teatros, canchas de entrenamiento' },
  { code: '411404', name: 'Mejoras Útiles y Necesarias en Local Escolar Arrendado', type: 'Compras', allowedDocs: ['FACEL', 'BOLEX', 'NOTACRE', 'NOTADEB', 'FAC', 'BOL', 'FIN', 'ODE', 'DOCEX'], desc: 'Inversiones obligatorias de conservación o mejoras del recinto escolar arrendado' },

  // 411 500 ARRIENDOS DE BIENES MUEBLES
  { code: '411501', name: 'Arriendo de Equipos Informáticos', type: 'Compras', allowedDocs: ['FACEL', 'BOLEX', 'NOTACRE', 'NOTADEB', 'FAC', 'BOL', 'FIN', 'ODE', 'DOCEX'], desc: 'Suscripción o arriendo operativo de computadores, servidores, tablets' },
  { code: '411502', name: 'Arriendo de Maquinarias y Equipos', type: 'Compras', allowedDocs: ['FACEL', 'BOLEX', 'NOTACRE', 'NOTADEB', 'FAC', 'BOL', 'FIN', 'ODE', 'DOCEX'], desc: 'Arrendamientos temporales de herramientas pesadas o equipos de mantención' },
  { code: '411503', name: 'Arriendo de Mobiliario', type: 'Compras', allowedDocs: ['FACEL', 'BOLEX', 'NOTACRE', 'NOTADEB', 'FAC', 'BOL', 'FIN', 'ODE', 'DOCEX'], desc: 'Alquiler de sillas, mesas o mobiliarios para licenciaturas o desfiles' },
  { code: '411504', name: 'Arriendo de Otros Bienes Muebles', type: 'Compras', allowedDocs: ['FACEL', 'BOLEX', 'NOTACRE', 'NOTADEB', 'FAC', 'BOL', 'FIN', 'ODE', 'DOCEX'], desc: 'Arriendos de bienes muebles no clasificados en las cuentas anteriores' },

  // 411 600 GASTOS EN CONSTRUCCIÓN Y MANTENCIÓN DE INFRAESTRUCTURA
  { code: '411601', name: 'Mantenimiento y Reparación de Infraestructura', type: 'Compras', allowedDocs: ['BOL', 'BOLE', 'BOLH', 'BHE', 'FAC', 'FACE', 'BOLEC', 'BOLEX', 'BOLHE', 'FACEL', 'FACEX', 'BPST', 'BPSTE', 'NOTACRE', 'NOTADEB'], desc: 'Reparaciones de vidrios, puertas, gasfitería, pinturas o cerrajería' },
  { code: '411601', name: 'Mantenimiento y Reparación de Infraestructura (Honorarios)', type: 'Honorarios', allowedDocs: ['BOL', 'BOLE', 'BOLH', 'BHE', 'FAC', 'FACE', 'BOLEC', 'BOLEX', 'BOLHE', 'FACEL', 'FACEX', 'BPST', 'BPSTE', 'NOTACRE', 'NOTADEB'], desc: 'Reparaciones de vidrios, puertas, gasfitería, pinturas o cerrajería' },
  { code: '411602', name: 'Construcción de Infraestructura (Obra Gruesa)', type: 'Compras', allowedDocs: ['BOL', 'BOLE', 'BOLH', 'BHE', 'FAC', 'FACE', 'BOLEC', 'BOLEX', 'BOLHE', 'FACEL', 'FACEX', 'BPST', 'BPSTE', 'NOTACRE', 'NOTADEB'], desc: 'Construcción de salas, canchas, comedores nuevos que alteran el plano' },
  { code: '411602', name: 'Construcción de Infraestructura (Obra Gruesa) (Honorarios)', type: 'Honorarios', allowedDocs: ['BOL', 'BOLE', 'BOLH', 'BHE', 'FAC', 'FACE', 'BOLEC', 'BOLEX', 'BOLHE', 'FACEL', 'FACEX', 'BPST', 'BPSTE', 'NOTACRE', 'NOTADEB'], desc: 'Construcción de salas, canchas, comedores nuevos que alteran el plano' },
  { code: '411603', name: 'Terminaciones de Infraestructura', type: 'Compras', allowedDocs: ['BOL', 'BOLE', 'BOLH', 'BHE', 'FAC', 'FACE', 'BOLEC', 'BOLEX', 'BOLHE', 'FACEL', 'FACEX', 'BPST', 'BPSTE', 'NOTACRE', 'NOTADEB'], desc: 'Instalación de pavimentos, cielos, revestimientos, pintura exterior o de canchas' },
  { code: '411603', name: 'Terminaciones de Infraestructura (Honorarios)', type: 'Honorarios', allowedDocs: ['BOL', 'BOLE', 'BOLH', 'BHE', 'FAC', 'FACE', 'BOLEC', 'BOLEX', 'BOLHE', 'FACEL', 'FACEX', 'BPST', 'BPSTE', 'NOTACRE', 'NOTADEB'], desc: 'Instalación de pavimentos, cielos, revestimientos, pintura exterior o de canchas' },
  { code: '411604', name: 'Instalaciones Eléctricas, Iluminación y Sistemas de Calefacción', type: 'Compras', allowedDocs: ['BOL', 'BOLE', 'BOLH', 'BHE', 'FAC', 'FACE', 'BOLEC', 'BOLEX', 'BOLHE', 'FACEL', 'FACEX', 'BPST', 'BPSTE', 'NOTACRE', 'NOTADEB'], desc: 'Cambios de luminarias, focos led, mantención de radiadores o tableros' },
  { code: '411604', name: 'Instalaciones Eléctricas, Iluminación y Sistemas de Calefacción (Honorarios)', type: 'Honorarios', allowedDocs: ['BOL', 'BOLE', 'BOLH', 'BHE', 'FAC', 'FACE', 'BOLEC', 'BOLEX', 'BOLHE', 'FACEL', 'FACEX', 'BPST', 'BPSTE', 'NOTACRE', 'NOTADEB'], desc: 'Cambios de luminarias, focos led, mantención de radiadores o tableros' },
  { code: '411605', name: 'Instalaciones de Gas', type: 'Compras', allowedDocs: ['BOL', 'BOLE', 'BOLH', 'BHE', 'FAC', 'FACE', 'BOLEC', 'BOLEX', 'BOLHE', 'FACEL', 'FACEX', 'BPST', 'BPSTE', 'NOTACRE', 'NOTADEB'], desc: 'Reparaciones o conservación de redes internas y balones de gas licuado' },
  { code: '411605', name: 'Instalaciones de Gas (Honorarios)', type: 'Honorarios', allowedDocs: ['BOL', 'BOLE', 'BOLH', 'BHE', 'FAC', 'FACE', 'BOLEC', 'BOLEX', 'BOLHE', 'FACEL', 'FACEX', 'BPST', 'BPSTE', 'NOTACRE', 'NOTADEB'], desc: 'Reparaciones o conservación de redes internas y balones de gas licuado' },
  { code: '411606', name: 'Instalaciones de Agua', type: 'Compras', allowedDocs: ['BOL', 'BOLE', 'BOLH', 'BHE', 'FAC', 'FACE', 'BOLEC', 'BOLEX', 'BOLHE', 'FACEL', 'FACEX', 'BPST', 'BPSTE', 'NOTACRE', 'NOTADEB'], desc: 'Reparación de filtraciones, redes de distribución de agua y llaves' },
  { code: '411606', name: 'Instalaciones de Agua (Honorarios)', type: 'Honorarios', allowedDocs: ['BOL', 'BOLE', 'BOLH', 'BHE', 'FAC', 'FACE', 'BOLEC', 'BOLEX', 'BOLHE', 'FACEL', 'FACEX', 'BPST', 'BPSTE', 'NOTACRE', 'NOTADEB'], desc: 'Reparación de filtraciones, redes de distribución de agua y llaves' },
  { code: '411607', name: 'Alcantarillados o Pozos Sépticos', type: 'Compras', allowedDocs: ['BOL', 'BOLE', 'BOLH', 'BHE', 'FAC', 'FACE', 'BOLEC', 'BOLEX', 'BOLHE', 'FACEL', 'FACEX', 'BPST', 'BPSTE', 'NOTACRE', 'NOTADEB'], desc: 'Limpieza de cámaras desgrasadoras, fosas sépticas o destape de alcantarillado' },
  { code: '411607', name: 'Alcantarillados o Pozos Sépticos (Honorarios)', type: 'Honorarios', allowedDocs: ['BOL', 'BOLE', 'BOLH', 'BHE', 'FAC', 'FACE', 'BOLEC', 'BOLEX', 'BOLHE', 'FACEL', 'FACEX', 'BPST', 'BPSTE', 'NOTACRE', 'NOTADEB'], desc: 'Limpieza de cámaras desgrasadoras, fosas sépticas o destape de alcantarillado' },
  { code: '411608', name: 'Cierres Perimetrales y Obras Complementarias', type: 'Compras', allowedDocs: ['BOL', 'BOLE', 'BOLH', 'BHE', 'FAC', 'FACE', 'BOLEC', 'BOLEX', 'BOLHE', 'FACEL', 'FACEX', 'BPST', 'BPSTE', 'NOTACRE', 'NOTADEB'], desc: 'Reparación de cercos, panderetas, portones perimetrales de seguridad' },
  { code: '411608', name: 'Cierres Perimetrales y Obras Complementarias (Honorarios)', type: 'Honorarios', allowedDocs: ['BOL', 'BOLE', 'BOLH', 'BHE', 'FAC', 'FACE', 'BOLEC', 'BOLEX', 'BOLHE', 'FACEL', 'FACEX', 'BPST', 'BPSTE', 'NOTACRE', 'NOTADEB'], desc: 'Reparación de cercos, panderetas, portones perimetrales de seguridad' },
  { code: '411609', name: 'Servicios Higiénicos', type: 'Compras', allowedDocs: ['BOL', 'BOLE', 'BOLH', 'BHE', 'FAC', 'FACE', 'BOLEC', 'BOLEX', 'BOLHE', 'FACEL', 'FACEX', 'BPST', 'BPSTE', 'NOTACRE', 'NOTADEB'], desc: 'Reparaciones y mantenciones menores de baños, inodoros, urinarios, duchas' },
  { code: '411609', name: 'Servicios Higiénicos (Honorarios)', type: 'Honorarios', allowedDocs: ['BOL', 'BOLE', 'BOLH', 'BHE', 'FAC', 'FACE', 'BOLEC', 'BOLEX', 'BOLHE', 'FACEL', 'FACEX', 'BPST', 'BPSTE', 'NOTACRE', 'NOTADEB'], desc: 'Reparaciones y mantenciones menores de baños, inodoros, urinarios, duchas' },
  { code: '411610', name: 'Eliminación de Barreras Arquitectónicas de Menor Envergadura', type: 'Compras', allowedDocs: ['BOL', 'BOLE', 'BOLH', 'BHE', 'FAC', 'FACE', 'BOLEC', 'BOLEX', 'BOLHE', 'FACEL', 'FACEX', 'BPST', 'BPSTE', 'NOTACRE', 'NOTADEB'], desc: 'Construcción de rampas de acceso, salva escaleras o puertas ensanchadas' },
  { code: '411610', name: 'Eliminación de Barreras Arquitectónicas de Menor Envergadura (Honorarios)', type: 'Honorarios', allowedDocs: ['BOL', 'BOLE', 'BOLH', 'BHE', 'FAC', 'FACE', 'BOLEC', 'BOLEX', 'BOLHE', 'FACEL', 'FACEX', 'BPST', 'BPSTE', 'NOTACRE', 'NOTADEB'], desc: 'Construcción de rampas de acceso, salva escaleras o puertas ensanchadas' },

  // 411 700 GASTOS MANTENCIÓN Y REPARACIÓN DE BIENES MUEBLES
  { code: '411701', name: 'Mantención y Reparación de Bienes Muebles', type: 'Compras', allowedDocs: ['BOL', 'BOLE', 'BOLH', 'BHE', 'FAC', 'FACE', 'BOLEC', 'BOLEX', 'BOLHE', 'FACEL', 'FACEX', 'BPST', 'BPSTE', 'NOTACRE', 'NOTADEB'], desc: 'Mantenciones de fotocopiadoras, aire acondicionado, extintores' },
  { code: '411701', name: 'Mantención y Reparación de Bienes Muebles (Honorarios)', type: 'Honorarios', allowedDocs: ['BOL', 'BOLE', 'BOLH', 'BHE', 'FAC', 'FACE', 'BOLEC', 'BOLEX', 'BOLHE', 'FACEL', 'FACEX', 'BPST', 'BPSTE', 'NOTACRE', 'NOTADEB'], desc: 'Mantenciones de fotocopiadoras, aire acondicionado, extintores' },
  { code: '411702', name: 'Repuestos, Mantención y Reparación de Vehículos', type: 'Compras', allowedDocs: ['BOL', 'BOLE', 'BOLH', 'BHE', 'FAC', 'FACE', 'BOLEC', 'BOLEX', 'BOLHE', 'FACEL', 'FACEX', 'BPST', 'BPSTE', 'NOTACRE', 'NOTADEB'], desc: 'Ajuste de motores, frenos o repuestos para vehículos del colegio' },
  { code: '411702', name: 'Repuestos, Mantención y Reparación de Vehículos (Honorarios)', type: 'Honorarios', allowedDocs: ['BOL', 'BOLE', 'BOLH', 'BHE', 'FAC', 'FACE', 'BOLEC', 'BOLEX', 'BOLHE', 'FACEL', 'FACEX', 'BPST', 'BPSTE', 'NOTACRE', 'NOTADEB'], desc: 'Ajuste de motores, frenos o repuestos para vehículos del colegio' },
  { code: '411703', name: 'Mantención y Reparación de Equipos Computacionales', type: 'Compras', allowedDocs: ['BOL', 'BOLE', 'BOLH', 'BHE', 'FAC', 'FACE', 'BOLEC', 'BOLEX', 'BOLHE', 'FACEL', 'FACEX', 'BPST', 'BPSTE', 'NOTACRE', 'NOTADEB'], desc: 'Reparación de servidores fijos, computadores, notebooks o impresoras' },
  { code: '411703', name: 'Mantención y Reparación de Equipos Computacionales (Honorarios)', type: 'Honorarios', allowedDocs: ['BOL', 'BOLE', 'BOLH', 'BHE', 'FAC', 'FACE', 'BOLEC', 'BOLEX', 'BOLHE', 'FACEL', 'FACEX', 'BPST', 'BPSTE', 'NOTACRE', 'NOTADEB'], desc: 'Reparación de servidores fijos, computadores, notebooks o impresoras' },
  { code: '411704', name: 'Mantención y Reparación de Mobiliario Escolar', type: 'Compras', allowedDocs: ['BOL', 'BOLE', 'BOLH', 'BHE', 'FAC', 'FACE', 'BOLEC', 'BOLEX', 'BOLHE', 'FACEL', 'FACEX', 'BPST', 'BPSTE', 'NOTACRE', 'NOTADEB'], desc: 'Reparación de bancos, sillas de los alumnos, escritorios' },
  { code: '411704', name: 'Mantención y Reparación de Mobiliario Escolar (Honorarios)', type: 'Honorarios', allowedDocs: ['BOL', 'BOLE', 'BOLH', 'BHE', 'FAC', 'FACE', 'BOLEC', 'BOLEX', 'BOLHE', 'FACEL', 'FACEX', 'BPST', 'BPSTE', 'NOTACRE', 'NOTADEB'], desc: 'Reparación de bancos, sillas de los alumnos, escritorios' },

  // 411 800 ADQUISICIÓN DE BIENES MUEBLES E INMUEBLES
  { code: '411801', name: 'Adquisición de Bienes Inmuebles', type: 'Compras', allowedDocs: ['BOL', 'BOLE', 'BOLH', 'BHE', 'FAC', 'FACE', 'BOLEC', 'BOLEX', 'BOLHE', 'FACEL', 'FACEX', 'BPST', 'BPSTE', 'NOTACRE', 'NOTADEB'], desc: 'Compra o pago de cuotas hipotecarias para adquirir terrenos o locales' },
  { code: '411801', name: 'Adquisición de Bienes Inmuebles (Honorarios)', type: 'Honorarios', allowedDocs: ['BOL', 'BOLE', 'BOLH', 'BHE', 'FAC', 'FACE', 'BOLEC', 'BOLEX', 'BOLHE', 'FACEL', 'FACEX', 'BPST', 'BPSTE', 'NOTACRE', 'NOTADEB'], desc: 'Compra o pago de cuotas hipotecarias para adquirir terrenos o locales' },
  { code: '411802', name: 'Adquisición de Mobiliario', type: 'Compras', allowedDocs: ['FACEL', 'BOLEX', 'NOTACRE', 'NOTADEB', 'FAC', 'BOL', 'FIN', 'ODE', 'DOCEX'], desc: 'Compra de mesas, sillas, muebles de biblioteca, bancos escolares' },
  { code: '411803', name: 'Adquisición de Vehículo', type: 'Compras', allowedDocs: ['FACEL', 'BOLEX', 'NOTACRE', 'NOTADEB', 'FAC', 'BOL', 'FIN', 'ODE', 'DOCEX'], desc: 'Compra de vehículos autorizados para transporte escolar o de carga' },
  { code: '411804', name: 'Adquisición de Otros Bienes Muebles No Pedagógicos', type: 'Compras', allowedDocs: ['FACEL', 'BOLEX', 'NOTACRE', 'NOTADEB', 'FAC', 'BOL', 'FIN', 'ODE', 'DOCEX'], desc: 'Máquinas de oficina, herramientas de mantención, muebles administrativos' },

  // 700 000 EGRESOS POR RECURSOS CENTRALIZADOS
  { code: '700001', name: 'Egresos por Recursos Centralizados', type: 'Compras', allowedDocs: ['FACEL', 'BOLEX', 'NOTACRE', 'NOTADEB', 'FAC', 'BOL', 'FIN', 'ODE', 'DOCEX'], desc: 'Transferencia realizada a la Administración Central de Subvención' }
];

interface DocumentAttachmentWidgetProps {
  fileUrl: string;
  fileName: string;
  onChange: (url: string, name: string) => void;
  formKey: string;
  label?: string;
}

const DocumentAttachmentWidget = ({
  fileUrl,
  fileName,
  onChange,
  formKey,
  label
}: DocumentAttachmentWidgetProps) => {
  const [cameraActive, setCameraActive] = useState(false);
  const [localStream, setLocalStream] = useState<MediaStream | null>(null);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const startCamera = async () => {
    setCameraError(null);
    setCameraActive(true);
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'environment', width: 640, height: 480 } 
      });
      setLocalStream(mediaStream);
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = mediaStream;
        }
      }, 100);
    } catch (err: any) {
      console.error("Camera access error:", err);
      setCameraError("No se pudo iniciar la cámara. Verifique los permisos o conecte un dispositivo.");
      setCameraActive(false);
    }
  };

  const stopCamera = () => {
    if (localStream) {
      localStream.getTracks().forEach(track => track.stop());
      setLocalStream(null);
    }
    setCameraActive(false);
  };

  const capturePhoto = () => {
    if (videoRef.current) {
      const video = videoRef.current;
      const canvas = document.createElement('canvas');
      canvas.width = video.videoWidth || 640;
      canvas.height = video.videoHeight || 480;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.8);
        onChange(dataUrl, `foto_captura_${Date.now()}.jpg`);
      }
      stopCamera();
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        onChange(reader.result as string, file.name);
      };
      reader.readAsDataURL(file);
    }
  };

  useEffect(() => {
    return () => {
      if (localStream) {
        localStream.getTracks().forEach(track => track.stop());
      }
    };
  }, [localStream]);

  return (
    <div className="bg-slate-50 p-3 rounded-lg border border-slate-200 space-y-2 text-left">
      <div className="flex justify-between items-center">
        <span className="text-[10px] uppercase font-black text-slate-500">{label || "Documento / Respaldo Digital"}</span>
        {fileUrl ? (
          <span className="text-[10px] bg-emerald-100 text-emerald-800 px-1.5 py-0.5 rounded font-bold">✓ Cargado</span>
        ) : (
          <span className="text-[10px] text-slate-400 font-bold">Sin adjunto</span>
        )}
      </div>

      {!cameraActive ? (
        <div className="space-y-2">
          {fileUrl ? (
            <div className="flex items-center justify-between bg-white p-2 border border-slate-200 rounded">
              <div className="flex items-center gap-1.5 truncate max-w-[70%]">
                <Paperclip className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span className="font-mono text-[10px] text-slate-700 truncate font-bold">{fileName || "documento.jpg"}</span>
              </div>
              <div className="flex gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    const win = window.open();
                    if (win) {
                      win.document.write(`
                        <html>
                          <head><title>Visualizador de Respaldo: ${fileName}</title></head>
                          <body style="margin:0; background:#0f172a; display:flex; align-items:center; justify-center; min-height:100vh;">
                            <img src="${fileUrl}" style="max-width:100%; max-height:100vh; object-fit:contain; margin:auto; display:block;" />
                          </body>
                        </html>
                      `);
                    }
                  }}
                  className="text-[10px] text-indigo-600 hover:underline font-bold px-1.5 cursor-pointer"
                >
                  Ver
                </button>
                <button
                  type="button"
                  onClick={() => onChange('', '')}
                  className="text-[10px] text-rose-600 hover:underline font-bold px-1.5 cursor-pointer"
                >
                  Eliminar
                </button>
              </div>
            </div>
          ) : (
            <div className="flex gap-2">
              <label className="flex-1 flex flex-col items-center justify-center p-3 border border-dashed border-slate-300 hover:border-indigo-400 rounded-lg cursor-pointer bg-white transition-all text-center">
                <Upload className="w-4 h-4 text-slate-400 mb-1" />
                <span className="text-[10px] font-bold text-slate-600">Subir archivo (PDF, JPG)</span>
                <input type="file" accept="image/*,application/pdf" className="hidden" onChange={handleFileChange} />
              </label>
              
              <button
                type="button"
                onClick={startCamera}
                className="flex-1 flex flex-col items-center justify-center p-3 border border-dashed border-slate-300 hover:border-indigo-400 rounded-lg bg-white transition-all text-center cursor-pointer"
              >
                <Camera className="w-4 h-4 text-slate-400 mb-1" />
                <span className="text-[10px] font-bold text-slate-600">Tomar Foto</span>
              </button>
            </div>
          )}
          {cameraError && <p className="text-[10px] text-rose-600 font-bold">{cameraError}</p>}
        </div>
      ) : (
        <div className="space-y-2 bg-black p-2 rounded relative">
          <video
            ref={videoRef}
            autoPlay
            playsInline
            className="w-full h-40 object-cover bg-neutral-900"
          />
          <div className="flex justify-center gap-2">
            <button
              type="button"
              onClick={capturePhoto}
              className="px-2.5 py-1 bg-indigo-600 text-white rounded font-bold text-[10px] flex items-center gap-1 hover:bg-indigo-700 cursor-pointer"
            >
              <Check className="w-3 h-3" /> Capturar Foto
            </button>
            <button
              type="button"
              onClick={stopCamera}
              className="px-2.5 py-1 bg-slate-700 text-white rounded font-bold text-[10px] hover:bg-slate-800 cursor-pointer"
            >
              Cancelar
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

const formatMoney = (val: number | string | undefined | null): string => {
  if (val === undefined || val === null || val === '') return '$0';
  const num = typeof val === 'number' ? val : Number(val);
  if (isNaN(num)) return '$0';
  return `$${Math.round(num).toLocaleString('es-CL')}`;
};

const formatAccounting = (val: number | string | '') => {
  if (val === '' || val === undefined || val === null) return '';
  const cleanVal = String(val).replace(/[^\d]/g, '');
  if (!cleanVal) return '';
  const num = parseInt(cleanVal, 10);
  return `$${num.toLocaleString('es-CL')}`;
};

const parseAccounting = (formatted: string): number | '' => {
  const cleanVal = formatted.replace(/[^\d]/g, '');
  if (!cleanVal) return '';
  return parseInt(cleanVal, 10);
};

interface PaymentSelectionWidgetProps {
  isMultiple: boolean;
  setIsMultiple: (val: boolean) => void;
  singleMedio: MedioPagoType;
  setSingleMedio: (val: MedioPagoType) => void;
  singleCuenta: string;
  setSingleCuenta: (val: string) => void;
  singleFolioNC: string;
  setSingleFolioNC: (val: string) => void;
  singleFolioFact: string;
  setSingleFolioFact: (val: string) => void;
  singleRef: string;
  setSingleRef: (val: string) => void;
  pagos: PagoItem[];
  setPagos: React.Dispatch<React.SetStateAction<PagoItem[]>>;
  totalMonto: number;
  savedAccounts: string[];
}

const PaymentSelectionWidget: React.FC<PaymentSelectionWidgetProps> = ({
  isMultiple,
  setIsMultiple,
  singleMedio,
  setSingleMedio,
  singleCuenta,
  setSingleCuenta,
  singleFolioNC,
  setSingleFolioNC,
  singleFolioFact,
  setSingleFolioFact,
  singleRef,
  setSingleRef,
  pagos,
  setPagos,
  totalMonto,
  savedAccounts
}) => {
  const sumOfPagos = pagos.reduce((acc, p) => acc + p.monto, 0);
  const remainingMonto = totalMonto - sumOfPagos;

  const handleAddPago = () => {
    const newPago: PagoItem = {
      id: `PAGO-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      medioPago: 'Transferencia',
      monto: remainingMonto > 0 ? remainingMonto : 0,
      cuentaOrigen: ''
    };
    setPagos(prev => [...prev, newPago]);
  };

  const handleRemovePago = (id: string) => {
    setPagos(prev => prev.filter(p => p.id !== id));
  };

  const handleUpdatePago = (id: string, updates: Partial<PagoItem>) => {
    setPagos(prev => prev.map(p => p.id === id ? { ...p, ...updates } : p));
  };

  const handleAutofillRest = (id: string) => {
    const otherSum = pagos.filter(p => p.id !== id).reduce((acc, p) => acc + p.monto, 0);
    const difference = totalMonto - otherSum;
    if (difference > 0) {
      handleUpdatePago(id, { monto: difference });
    }
  };

  return (
    <div className="space-y-4 border border-slate-200 bg-slate-50/50 p-3.5 rounded-xl text-left">
      <div className="flex items-center justify-between">
        <span className="text-[11px] font-black uppercase tracking-wider text-slate-500">Configuración de Pago</span>
        <label className="flex items-center gap-1.5 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={isMultiple}
            onChange={(e) => {
              setIsMultiple(e.target.checked);
              if (e.target.checked && pagos.length === 0) {
                // Initialize with one payment for full amount
                setPagos([{
                  id: `PAGO-${Date.now()}`,
                  medioPago: singleMedio,
                  monto: totalMonto || 0,
                  cuentaOrigen: singleCuenta,
                  folioNotaCredito: singleFolioNC,
                  folioFacturaOrigen: singleFolioFact,
                  referencia: singleRef
                }]);
              }
            }}
            className="rounded text-indigo-600 focus:ring-indigo-500 h-3.5 w-3.5"
          />
          <span className="text-xs font-bold text-slate-700">Combinar múltiples medios de pago</span>
        </label>
      </div>

      {!isMultiple ? (
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-[10px] uppercase font-black text-slate-500">Medio de Pago</label>
              <select
                value={singleMedio}
                onChange={(e) => setSingleMedio(e.target.value as MedioPagoType)}
                className="w-full bg-white border border-slate-200 p-2 rounded-lg font-bold text-xs"
              >
                <option value="Transferencia">Transferencia Bancaria</option>
                <option value="Efectivo">Efectivo</option>
                <option value="Tarjeta de Débito">Tarjeta de Débito</option>
                <option value="Tarjeta de Crédito">Tarjeta de Crédito</option>
                <option value="Nota de Crédito">Nota de Crédito</option>
                <option value="Vale Vista">Vale Vista</option>
                <option value="Cheque">Cheque</option>
                <option value="Depósito">Depósito</option>
                <option value="Tarjeta Giftcard">Tarjeta Giftcard</option>
              </select>
            </div>

            {['Tarjeta de Débito', 'Tarjeta de Crédito', 'Transferencia', 'Cheque', 'Depósito'].includes(singleMedio) ? (
              <div className="space-y-1 animate-in slide-in-from-top duration-200">
                <label className="text-[10px] uppercase font-black text-slate-500">Cuenta Origen</label>
                <select
                  required
                  value={singleCuenta}
                  onChange={(e) => setSingleCuenta(e.target.value)}
                  className="w-full bg-white border border-slate-200 p-2 rounded-lg font-bold font-mono text-[11px]"
                >
                  <option value="" disabled>-- Seleccione Cuenta Origen --</option>
                  {savedAccounts.map((acct, idx) => (
                    <option key={idx} value={acct}>{acct}</option>
                  ))}
                </select>
              </div>
            ) : singleMedio === 'Nota de Crédito' ? (
              <div className="space-y-1 animate-in slide-in-from-top duration-200">
                <label className="text-[10px] uppercase font-black text-slate-500">Folio Nota de Crédito</label>
                <input
                  type="text"
                  required
                  placeholder="Folio N.C."
                  value={singleFolioNC}
                  onChange={(e) => setSingleFolioNC(e.target.value)}
                  className="w-full bg-white border border-slate-200 p-2 rounded-lg font-bold text-xs"
                />
              </div>
            ) : ['Cheque', 'Vale Vista', 'Depósito', 'Tarjeta Giftcard'].includes(singleMedio) ? (
              <div className="space-y-1 animate-in slide-in-from-top duration-200">
                <label className="text-[10px] uppercase font-black text-slate-500">Referencia / Identificador</label>
                <input
                  type="text"
                  required
                  placeholder={
                    singleMedio === 'Cheque' ? 'Nº Cheque / Banco' :
                    singleMedio === 'Vale Vista' ? 'Nº Vale Vista / Banco' :
                    singleMedio === 'Depósito' ? 'Nº Transacción / Banco' : 'Código Giftcard'
                  }
                  value={singleRef}
                  onChange={(e) => setSingleRef(e.target.value)}
                  className="w-full bg-white border border-slate-200 p-2 rounded-lg font-bold text-xs"
                />
              </div>
            ) : (
              <div className="flex items-center justify-center pt-4 text-slate-400 font-bold text-[11px]">
                Caja Chica / Efectivo
              </div>
            )}
          </div>

          {singleMedio === 'Nota de Crédito' && (
            <div className="space-y-1 animate-in slide-in-from-top duration-200">
              <label className="text-[10px] uppercase font-black text-slate-500">Folio de Factura o Documento Origen</label>
              <input
                type="text"
                required
                placeholder="E.g. Factura de inicio Nº 10239"
                value={singleFolioFact}
                onChange={(e) => setSingleFolioFact(e.target.value)}
                className="w-full bg-white border border-slate-200 p-2 rounded-lg font-bold text-xs"
              />
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          <div className="max-h-[300px] overflow-y-auto space-y-3 pr-1">
            {pagos.map((p, idx) => (
              <div key={p.id} className="p-3 bg-white border border-slate-200 rounded-lg relative space-y-2.5 shadow-sm animate-in fade-in">
                <div className="flex items-center justify-between border-b border-slate-100 pb-1.5">
                  <span className="font-bold text-[10px] text-indigo-600">Medio de Pago #{idx + 1}</span>
                  {pagos.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleRemovePago(p.id)}
                      className="text-slate-400 hover:text-rose-600 transition"
                      title="Quitar medio de pago"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <label className="text-[9px] uppercase font-black text-slate-400">Medio</label>
                    <select
                      value={p.medioPago}
                      onChange={(e) => handleUpdatePago(p.id, { medioPago: e.target.value as MedioPagoType })}
                      className="w-full bg-slate-50 border border-slate-200 p-1.5 rounded text-xs font-bold"
                    >
                      <option value="Transferencia">Transferencia Bancaria</option>
                      <option value="Efectivo">Efectivo</option>
                      <option value="Tarjeta de Débito">Tarjeta de Débito</option>
                      <option value="Tarjeta de Crédito">Tarjeta de Crédito</option>
                      <option value="Nota de Crédito">Nota de Crédito</option>
                      <option value="Vale Vista">Vale Vista</option>
                      <option value="Cheque">Cheque</option>
                      <option value="Depósito">Depósito</option>
                      <option value="Tarjeta Giftcard">Tarjeta Giftcard</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between items-center">
                      <label className="text-[9px] uppercase font-black text-slate-400">Monto</label>
                      {remainingMonto !== 0 && (
                        <button
                          type="button"
                          onClick={() => handleAutofillRest(p.id)}
                          className="text-[9px] font-black text-indigo-650 hover:underline cursor-pointer"
                          title="Ajustar para calzar con el total"
                        >
                          Calzar
                        </button>
                      )}
                    </div>
                    <input
                      type="text"
                      required
                      placeholder="$0"
                      value={formatAccounting(p.monto)}
                      onChange={(e) => handleUpdatePago(p.id, { monto: parseAccounting(e.target.value) || 0 })}
                      className="w-full bg-slate-50 border border-slate-200 p-1.5 rounded text-xs font-black font-mono text-right text-indigo-750"
                    />
                  </div>
                </div>

                {/* Subfields for specific payments */}
                {['Tarjeta de Débito', 'Tarjeta de Crédito', 'Transferencia', 'Cheque', 'Depósito'].includes(p.medioPago) && (
                  <div className="space-y-1 animate-in slide-in-from-top duration-200">
                    <label className="text-[9px] uppercase font-black text-slate-400">Cuenta Origen</label>
                    <select
                      required
                      value={p.cuentaOrigen || ''}
                      onChange={(e) => handleUpdatePago(p.id, { cuentaOrigen: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 p-1.5 rounded font-mono text-[10px]"
                    >
                      <option value="" disabled>-- Seleccione Cuenta Origen --</option>
                      {savedAccounts.map((acct, idx) => (
                        <option key={idx} value={acct}>{acct}</option>
                      ))}
                    </select>
                  </div>
                )}

                {p.medioPago === 'Nota de Crédito' && (
                  <div className="grid grid-cols-2 gap-2 animate-in slide-in-from-top duration-200">
                    <div className="space-y-1">
                      <label className="text-[9px] uppercase font-black text-slate-400">Folio N.C.</label>
                      <input
                        type="text"
                        required
                        placeholder="Folio N.C."
                        value={p.folioNotaCredito || ''}
                        onChange={(e) => handleUpdatePago(p.id, { folioNotaCredito: e.target.value })}
                        className="w-full bg-slate-50 border border-slate-200 p-1.5 rounded text-[10px]"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[9px] uppercase font-black text-slate-400">Doc. Origen</label>
                      <input
                        type="text"
                        required
                        placeholder="Folio Factura Origen"
                        value={p.folioFacturaOrigen || ''}
                        onChange={(e) => handleUpdatePago(p.id, { folioFacturaOrigen: e.target.value })}
                        className="w-full bg-slate-50 border border-slate-200 p-1.5 rounded text-[10px]"
                      />
                    </div>
                  </div>
                )}

                {['Cheque', 'Vale Vista', 'Depósito', 'Tarjeta Giftcard'].includes(p.medioPago) && (
                  <div className="space-y-1 animate-in slide-in-from-top duration-200">
                    <label className="text-[9px] uppercase font-black text-slate-400">Referencia / Identificador</label>
                    <input
                      type="text"
                      required
                      placeholder={
                        p.medioPago === 'Cheque' ? 'Nº Cheque / Banco' :
                        p.medioPago === 'Vale Vista' ? 'Nº Vale Vista / Banco' :
                        p.medioPago === 'Depósito' ? 'Nº Transacción / Banco' : 'Código Giftcard'
                      }
                      value={p.referencia || ''}
                      onChange={(e) => handleUpdatePago(p.id, { referencia: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 p-1.5 rounded text-[10px]"
                    />
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="flex justify-between items-center pt-2">
            <button
              type="button"
              onClick={handleAddPago}
              className="flex items-center gap-1 px-3 py-1.5 bg-indigo-50 text-indigo-700 hover:bg-indigo-100 rounded-lg text-xs font-black transition cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              Agregar Medio
            </button>

            <div className="text-right">
              <span className="text-[10px] text-slate-500 block">Suma Combinada</span>
              <span className={`font-mono text-sm font-black ${Math.abs(remainingMonto) < 0.1 ? 'text-emerald-600' : 'text-rose-600'}`}>
                {formatMoney(sumOfPagos)} / {formatMoney(totalMonto)}
              </span>
            </div>
          </div>

          {Math.abs(remainingMonto) < 0.1 ? (
            <div className="flex items-center gap-1.5 text-emerald-600 font-bold text-[10px] bg-emerald-50 p-2 rounded-lg border border-emerald-150 animate-in fade-in">
              <Check className="w-3.5 h-3.5" />
              La suma de los medios de pago calza perfectamente con el total.
            </div>
          ) : (
            <div className="flex items-start gap-1.5 text-rose-600 font-bold text-[10px] bg-rose-50 p-2 rounded-lg border border-rose-150 animate-in fade-in">
              <AlertTriangle className="w-3.5 h-3.5 mt-0.5 shrink-0" />
              <div>
                La suma no coincide con el total.
                {remainingMonto > 0 ? (
                  <span> Falta asignar {formatMoney(remainingMonto)}</span>
                ) : (
                  <span> Sobran {formatMoney(Math.abs(remainingMonto))}</span>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

interface UploadedConfigFile {
  id: string;
  filename: string;
  timestamp: string;
  catalogType: 'plan_cuentas' | 'subvenciones' | 'costos' | 'bancos' | 'proveedores';
  rowCount: number;
  content: string;
}

interface FinanzasRendicionModuleProps {
  workers?: any[];
  selectedPeriod?: string;
  periodParams?: Record<string, any>;
}

export default function FinanzasRendicionModule({ workers = [], selectedPeriod = '2026', periodParams }: FinanzasRendicionModuleProps) {
  const currentPeriodInfo = periodParams ? periodParams[selectedPeriod] : undefined;
  const isPeriodClosed = currentPeriodInfo?.status === 'Cerrado';
  const isRendicionClosed = currentPeriodInfo?.rendicionStatus === 'Cerrado';
  const isPeriodNonExistent = periodParams ? !periodParams[selectedPeriod] : false;
  const isReadOnly = isRendicionClosed || isPeriodNonExistent;

  // Shadow API calls to transparently append selectedPeriod suffix to collection names
  const getCollection = useCallback(<T = any>(col: string) => apiGetCollection<T>(`${col}_${selectedPeriod}`), [selectedPeriod]);
  const saveDocument = useCallback((col: string, id: string | null, data: any) => apiSaveDocument(`${col}_${selectedPeriod}`, id, data), [selectedPeriod]);
  const deleteDocument = useCallback((col: string, id: string) => apiDeleteDocument(`${col}_${selectedPeriod}`, id), [selectedPeriod]);

  const [activeBookTab, setActiveBookTab] = useState<'dashboard' | 'ingresos' | 'remuneraciones' | 'honorarios' | 'compras' | 'configuraciones'>('dashboard');
  const [activeConfigTab, setActiveConfigTab] = useState<'plan_cuentas' | 'subvenciones' | 'costos' | 'bancos' | 'proveedores' | 'import_export'>('plan_cuentas');
  
  // CSV Import/Reset States & Types
  const [selectedImportType, setSelectedImportType] = useState<'plan_cuentas' | 'subvenciones' | 'costos' | 'bancos' | 'proveedores'>('plan_cuentas');
  const [parsedRows, setParsedRows] = useState<any[]>([]);
  const [validationErrors, setValidationErrors] = useState<string[]>([]);
  const [validationWarnings, setValidationWarnings] = useState<string[]>([]);
  const [importFileName, setImportFileName] = useState<string>('');
  const [rawFileContent, setRawFileContent] = useState<string>('');
  const [isImportValidating, setIsImportValidating] = useState<boolean>(false);
  const [uploadedConfigs, setUploadedConfigs] = useState<UploadedConfigFile[]>([]);
  const [dragOver, setDragOver] = useState(false);

  // Catalog Clear/Reset States
  const [showClearConfirmModal, setShowClearConfirmModal] = useState<boolean>(false);
  const [clearTargetCatalog, setClearTargetCatalog] = useState<'plan_cuentas' | 'subvenciones' | 'costos' | 'bancos' | 'proveedores' | 'transacciones' | 'todo' | null>(null);
  const [clearUnderstandsRisk, setClearUnderstandsRisk] = useState<boolean>(false);

  // Selection filter: RBD vs AC (Administración Central)
  const [selectedRbdFilter, setSelectedRbdFilter] = useState<string>('ALL');
  
  // Independent Search Filters for each of the rendición de cuentas books
  // 1. Ingresos Filter States
  const [filterSubvencionIng, setFilterSubvencionIng] = useState<string>('ALL');
  const [filterPlanCuentaIng, setFilterPlanCuentaIng] = useState<string>('ALL');
  const [filterTipoDocIng, setFilterTipoDocIng] = useState<string>('ALL');

  // 2. Remuneraciones Filter States
  const [filterSubvencionRem, setFilterSubvencionRem] = useState<string>('ALL');
  const [filterPlanCuentaRem, setFilterPlanCuentaRem] = useState<string>('ALL');
  const [filterTipoDocRem, setFilterTipoDocRem] = useState<string>('ALL');
  const [filterMedioPagoRem, setFilterMedioPagoRem] = useState<string>('ALL');
  const [filterPersonalRem, setFilterPersonalRem] = useState<string>('ALL');

  // 3. Honorarios Filter States
  const [filterSubvencionHon, setFilterSubvencionHon] = useState<string>('ALL');
  const [filterPlanCuentaHon, setFilterPlanCuentaHon] = useState<string>('ALL');
  const [filterTipoDocHon, setFilterTipoDocHon] = useState<string>('ALL');
  const [filterMedioPagoHon, setFilterMedioPagoHon] = useState<string>('ALL');
  const [filterProfesionalHon, setFilterProfesionalHon] = useState<string>('ALL');

  // 4. Compras Filter States
  const [filterSubvencionCom, setFilterSubvencionCom] = useState<string>('ALL');
  const [filterPlanCuentaCom, setFilterPlanCuentaCom] = useState<string>('ALL');
  const [filterTipoDocCom, setFilterTipoDocCom] = useState<string>('ALL');
  const [filterMedioPagoCom, setFilterMedioPagoCom] = useState<string>('ALL');
  const [filterProveedorCom, setFilterProveedorCom] = useState<string>('ALL');
  
  // Database State
  const [ingresos, setIngresos] = useState<RecordIngreso[]>([]);
  const [remuneraciones, setRemuneraciones] = useState<RecordRemuneracion[]>([]);
  const [honorarios, setHonorarios] = useState<RecordHonorario[]>([]);
  const [compras, setCompras] = useState<RecordCompra[]>([]);
  const [proveedores, setProveedores] = useState<Proveedor[]>([]);
  const [savedBankAccounts, setSavedBankAccounts] = useState<CustomBankAccount[]>([]);
  
  // New States for Payment Details and Additional Documents
  const [remMedioPago, setRemMedioPago] = useState<MedioPagoType>('Transferencia');
  const [remCuentaOrigen, setRemCuentaOrigen] = useState('');
  const [remFolioNotaCredito, setRemFolioNotaCredito] = useState('');
  const [remFolioFacturaOrigen, setRemFolioFacturaOrigen] = useState('');
  const [remReferencia, setRemReferencia] = useState('');
  const [remIsMultiplePagos, setRemIsMultiplePagos] = useState(false);
  const [remPagos, setRemPagos] = useState<PagoItem[]>([]);
  const [remGastoNoRendibleSupereduc, setRemGastoNoRendibleSupereduc] = useState(false);
  const [remContratoUrl, setRemContratoUrl] = useState('');
  const [remContratoName, setRemContratoName] = useState('');
  const [remOtroUrl, setRemOtroUrl] = useState('');
  const [remOtroName, setRemOtroName] = useState('');

  const [honMedioPago, setHonMedioPago] = useState<MedioPagoType>('Transferencia');
  const [honCuentaOrigen, setHonCuentaOrigen] = useState('');
  const [honFolioNotaCredito, setHonFolioNotaCredito] = useState('');
  const [honFolioFacturaOrigen, setHonFolioFacturaOrigen] = useState('');
  const [honReferencia, setHonReferencia] = useState('');
  const [honIsMultiplePagos, setHonIsMultiplePagos] = useState(false);
  const [honPagos, setHonPagos] = useState<PagoItem[]>([]);
  const [honGastoNoRendibleSupereduc, setHonGastoNoRendibleSupereduc] = useState(false);
  const [honContratoUrl, setHonContratoUrl] = useState('');
  const [honContratoName, setHonContratoName] = useState('');
  const [honOtroUrl, setHonOtroUrl] = useState('');
  const [honOtroName, setHonOtroName] = useState('');

  const [comMedioPago, setComMedioPago] = useState<MedioPagoType>('Transferencia');
  const [comCuentaOrigen, setComCuentaOrigen] = useState('');
  const [comFolioNotaCredito, setComFolioNotaCredito] = useState('');
  const [comFolioFacturaOrigen, setComFolioFacturaOrigen] = useState('');
  const [comReferencia, setComReferencia] = useState('');
  const [comIsMultiplePagos, setComIsMultiplePagos] = useState(false);
  const [comPagos, setComPagos] = useState<PagoItem[]>([]);
  const [comGastoNoRendibleSupereduc, setComGastoNoRendibleSupereduc] = useState(false);
  const [comContratoUrl, setComContratoUrl] = useState('');
  const [comContratoName, setComContratoName] = useState('');
  const [comOtroUrl, setComOtroUrl] = useState('');
  const [comOtroName, setComOtroName] = useState('');
  
  // Search state for Plan de cuentas guide
  const [planSearch, setPlanSearch] = useState('');
  
  // State for alert notifications
  const [alertMsg, setAlertMsg] = useState<{ text: string; type: 'success' | 'warning' | 'error' | 'info' } | null>(null);

  // Editing and Priority/Alert States
  const [editingIngresoId, setEditingIngresoId] = useState<string | null>(null);
  const [editingRemuId, setEditingRemuId] = useState<string | null>(null);
  const [editingHonoId, setEditingHonoId] = useState<string | null>(null);
  const [editingCompraId, setEditingCompraId] = useState<string | null>(null);

  const [ingPrioritario, setIngPrioritario] = useState(false);
  const [ingConAlerta, setIngConAlerta] = useState(false);
  const [ingAlertaDetalle, setIngAlertaDetalle] = useState('');

  const [remPrioritario, setRemPrioritario] = useState(false);
  const [remConAlerta, setRemConAlerta] = useState(false);
  const [remAlertaDetalle, setRemAlertaDetalle] = useState('');

  const [honPrioritario, setHonPrioritario] = useState(false);
  const [honConAlerta, setHonConAlerta] = useState(false);
  const [honAlertaDetalle, setHonAlertaDetalle] = useState('');

  const [comPrioritario, setComPrioritario] = useState(false);
  const [comConAlerta, setComConAlerta] = useState(false);
  const [comAlertaDetalle, setComAlertaDetalle] = useState('');

  const [viewingRecord, setViewingRecord] = useState<{ type: 'ingreso' | 'remu' | 'hono' | 'compra'; data: any } | null>(null);

  // Forms modals / toggles
  const [showAddIngreso, setShowAddIngreso] = useState(false);
  const [showAddRemu, setShowAddRemu] = useState(false);
  const [showAddHono, setShowAddHono] = useState(false);
  const [showAddCompra, setShowAddCompra] = useState(false);

  // Auto-Save Provider mechanism
  const triggerAutoSaveProvider = async (rut: string, name: string) => {
    if (!rut || !name) return;
    const cleanRut = rut.trim().toUpperCase();
    const cleanName = name.trim();
    if (cleanRut.length < 5 || cleanName.length < 3) return;

    // Check if provider already exists
    const exists = proveedores.some(p => p.rut === cleanRut);
    if (!exists) {
      const newProv: Proveedor = {
        id: `PROV-${cleanRut.replace(/[^A-Za-z0-9]/g, '')}`,
        rut: cleanRut,
        name: cleanName
      };
      const updated = [...proveedores, newProv];
      setProveedores(updated);
      try {
        await saveDocument('school_saved_providers', newProv.id, newProv);
      } catch (err) {
        console.error("Error auto-saving provider:", err);
      }
    }
  };

  // Auto-Save Bank Account mechanism
  const triggerAutoSaveBankAccount = async (acctName: string) => {
    if (!acctName || acctName.trim().length < 3) return;
    const cleanAcct = acctName.trim();
    if (!savedBankAccounts.some(a => a.name === cleanAcct)) {
      let inferredBanco = 'Otro';
      let inferredTipo = 'Cuenta Corriente';
      let inferredNumero = '';

      const lower = cleanAcct.toLowerCase();
      if (lower.includes('corriente')) inferredTipo = 'Cuenta Corriente';
      else if (lower.includes('vista')) inferredTipo = 'Cuenta Vista';
      else if (lower.includes('rut')) inferredTipo = 'Cuenta RUT';
      else if (lower.includes('chequera') || lower.includes('electrónica') || lower.includes('electronica')) inferredTipo = 'Chequera Electrónica';

      if (lower.includes('banco estado') || lower.includes('estado')) inferredBanco = 'Banco Estado';
      else if (lower.includes('chile')) inferredBanco = 'Banco de Chile';
      else if (lower.includes('bci')) inferredBanco = 'BCI';
      else if (lower.includes('santander')) inferredBanco = 'Banco Santander';
      else if (lower.includes('itau') || lower.includes('itaú')) inferredBanco = 'Banco Itaú';
      else if (lower.includes('scotiabank')) inferredBanco = 'Scotiabank';

      const numMatch = cleanAcct.match(/\d+/);
      if (numMatch) inferredNumero = numMatch[0];

      const newAcct: CustomBankAccount = {
        id: `ACCT-${cleanAcct.replace(/[^A-Za-z0-9]/g, '')}`,
        name: cleanAcct,
        tipo: inferredTipo,
        banco: inferredBanco,
        numero: inferredNumero
      };

      const updated = [...savedBankAccounts, newAcct];
      setSavedBankAccounts(updated);
      try {
        await saveDocument('school_saved_bank_accounts', newAcct.id, newAcct);
      } catch (err) {
        console.error("Error auto-saving bank account:", err);
      }
    }
  };

  // Input states for INGRESO form
  const [ingRbd, setIngRbd] = useState('14920');
  const [ingSubvencion, setIngSubvencion] = useState<SubvencionType>('General');
  const [ingCodigo, setIngCodigo] = useState('310101');
  const [ingTipoDoc, setIngTipoDoc] = useState('LIP');
  const [ingNroDoc, setIngNroDoc] = useState('');
  const [ingFechaDoc, setIngFechaDoc] = useState('');
  const [ingFechaIng, setIngFechaIng] = useState('');
  const [ingDesc, setIngDesc] = useState('');
  const [ingMonto, setIngMonto] = useState<number | ''>('');
  const [ingRespaldoUrl, setIngRespaldoUrl] = useState('');
  const [ingRespaldoName, setIngRespaldoName] = useState('');

  // Input states for REMUNERACION form
  const [remRbd, setRemRbd] = useState('14920');
  const [remSubvencion, setRemSubvencion] = useState<SubvencionType>('General');
  const [remCodigo, setRemCodigo] = useState('410101');
  const [remTipoDoc, setRemTipoDoc] = useState('LIQ');
  const [remNroDoc, setRemNroDoc] = useState('');
  const [remFechaDoc, setRemFechaDoc] = useState('');
  const [remFechaPago, setRemFechaPago] = useState('');
  const [remDesc, setRemDesc] = useState('');
  const [remRut, setRemRut] = useState('');
  const [remNombre, setRemNombre] = useState('');
  const [remMonto, setRemMonto] = useState<number | ''>('');
  const [remDocOrig, setRemDocOrig] = useState<'SI' | 'NO'>('SI');
  const [remRespaldoUrl, setRemRespaldoUrl] = useState('');
  const [remRespaldoName, setRemRespaldoName] = useState('');

  // Input states for HONORARIO form
  const [honRbd, setHonoRbd] = useState('14920');
  const [honSubvencion, setHonoSubvencion] = useState<SubvencionType>('SEP');
  const [honCodigo, setHonoCodigo] = useState('410304');
  const [honTipoDoc, setHonoTipoDoc] = useState<string>('BHE');
  const [honNroDoc, setHonoNroDoc] = useState('');
  const [honFechaDoc, setHonoFechaDoc] = useState('');
  const [honFechaPago, setHonoFechaPago] = useState('');
  const [honDesc, setHonoDesc] = useState('');
  const [honRut, setHonoRut] = useState('');
  const [honNombre, setHonoName] = useState('');
  const [honMonto, setHonoMonto] = useState<number | ''>('');
  const [honMontoBruto, setHonMontoBruto] = useState<number | ''>('');
  const [honMontoImpuesto, setHonMontoImpuesto] = useState<number | ''>('');
  const [honMontoNeto, setHonMontoNeto] = useState<number | ''>('');
  const [honTaxRate, setHonTaxRate] = useState<number>(13.75);
  const [isCustomTaxRate, setIsCustomTaxRate] = useState<boolean>(false);
  const [honAsociadoContrato, setHonAsociadoContrato] = useState<boolean>(false);
  const [honContratoNombreAsociado, setHonContratoNombreAsociado] = useState<string>('');
  const [honTipoPagoContrato, setHonTipoPagoContrato] = useState<string>('Mensualidad');
  const [honDetallePagoContrato, setHonDetallePagoContrato] = useState<string>('');
  const [honGroupingMode, setHonGroupingMode] = useState<'list' | 'contract'>('list');
  const [honDocOrig, setHonoDocOrig] = useState<'SI' | 'NO'>('SI');
  const [honRetieneImpuesto, setHonRetieneImpuesto] = useState<'emisor' | 'receptor'>('emisor');
  const [honRespaldoUrl, setHonRespaldoUrl] = useState('');
  const [honRespaldoName, setHonRespaldoName] = useState('');

  const recalculateFromBruto = (brutoVal: number | '', rate: number = honTaxRate) => {
    if (brutoVal === '' || isNaN(Number(brutoVal))) {
      setHonMontoBruto('');
      setHonMontoImpuesto('');
      setHonMontoNeto('');
      setHonoMonto('');
      return;
    }
    const bruto = Math.round(Number(brutoVal));
    const impuesto = Math.round(bruto * (rate / 100));
    const neto = bruto - impuesto;
    
    setHonMontoBruto(bruto);
    setHonMontoImpuesto(impuesto);
    setHonMontoNeto(neto);
  };

  const recalculateFromNeto = (netoVal: number | '', rate: number = honTaxRate) => {
    if (netoVal === '' || isNaN(Number(netoVal))) {
      setHonMontoBruto('');
      setHonMontoImpuesto('');
      setHonMontoNeto('');
      setHonoMonto('');
      return;
    }
    const neto = Math.round(Number(netoVal));
    const bruto = Math.round(neto / (1 - (rate / 100)));
    const impuesto = bruto - neto;
    
    setHonMontoBruto(bruto);
    setHonMontoImpuesto(impuesto);
    setHonMontoNeto(neto);
  };

  const recalculateFromImpuesto = (impVal: number | '', rate: number = honTaxRate) => {
    if (impVal === '' || isNaN(Number(impVal))) {
      setHonMontoBruto('');
      setHonMontoImpuesto('');
      setHonMontoNeto('');
      setHonoMonto('');
      return;
    }
    const impuesto = Math.round(Number(impVal));
    const bruto = Math.round(impuesto / (rate / 100));
    const neto = bruto - impuesto;

    setHonMontoBruto(bruto);
    setHonMontoImpuesto(impuesto);
    setHonMontoNeto(neto);
  };

  useEffect(() => {
    if (honRetieneImpuesto === 'receptor') {
      if (honMontoNeto !== '') {
        setHonoMonto(Number(honMontoNeto));
      } else {
        setHonoMonto('');
      }
    } else {
      if (honMontoBruto !== '') {
        setHonoMonto(Number(honMontoBruto));
      } else {
        setHonoMonto('');
      }
    }
  }, [honRetieneImpuesto, honMontoNeto, honMontoBruto]);

  const resetHonoForm = () => {
    setShowAddHono(false);
    setEditingHonoId(null);
    setHonoNroDoc('');
    setHonoDesc('');
    setHonoRut('');
    setHonoName('');
    setHonoMonto('');
    setHonMontoBruto('');
    setHonMontoImpuesto('');
    setHonMontoNeto('');
    setHonTaxRate(13.75);
    setIsCustomTaxRate(false);
    setHonAsociadoContrato(false);
    setHonContratoNombreAsociado('');
    setHonTipoPagoContrato('Mensualidad');
    setHonDetallePagoContrato('');
    setHonoFechaDoc('');
    setHonoFechaPago('');
    setHonRetieneImpuesto('emisor');
    setHonRespaldoUrl('');
    setHonRespaldoName('');
    setHonMedioPago('Transferencia');
    setHonCuentaOrigen('');
    setHonFolioNotaCredito('');
    setHonFolioFacturaOrigen('');
    setHonReferencia('');
    setHonIsMultiplePagos(false);
    setHonPagos([]);
    setHonGastoNoRendibleSupereduc(false);
    setHonContratoUrl('');
    setHonContratoName('');
    setHonOtroUrl('');
    setHonOtroName('');
    setHonPrioritario(false);
    setHonConAlerta(false);
    setHonAlertaDetalle('');
  };

  // Input states for COMPRA form (with Proration Split support)
  const [comRbd, setComRbd] = useState('14920');
  const [comSubvencion, setComSubvencion] = useState<SubvencionType>('General');
  const [comCodigo, setComCodigo] = useState('410605'); // Materiales didacticos
  const [comTipoDoc, setComTipoDoc] = useState<string>('FACEL');
  const [comNroDoc, setComNroDoc] = useState('');
  const [comFechaDoc, setComFechaDoc] = useState('');
  const [comFechaPago, setComFechaPago] = useState('');
  const [comDesc, setComDesc] = useState('');
  const [comRut, setComRut] = useState('');
  const [comNombre, setComNombre] = useState('');
  const [comMontoDocumento, setComMontoDocumento] = useState<number | ''>('');
  const [comMontoNeto, setComMontoNeto] = useState<number | ''>('');
  const [comAsocDoc, setComAsocDoc] = useState(''); // existing invoice linked to Credit Note
  const [comRespaldoUrl, setComRespaldoUrl] = useState('');
  const [comRespaldoName, setComRespaldoName] = useState('');
  
  // Prorated Splits state in active form
  const [isProrated, setIsProrated] = useState(false);
  const [splits, setSplits] = useState<SplitItem[]>([]);

  // State to preview documents
  const [previewDoc, setPreviewDoc] = useState<{ url: string; name: string } | null>(null);

  // Custom Account Plan state (added dynamically)
  const [customPlanCuentas, setCustomPlanCuentas] = useState<PlanCuenta[]>([]);
  const [deletedAccountCodes, setDeletedAccountCodes] = useState<string[]>([]);

  // Custom Plan de Cuenta Creation form state
  const [showCustomAccForm, setShowCustomAccForm] = useState(false);
  const [newAccCode, setNewAccCode] = useState('');
  const [newAccName, setNewAccName] = useState('');
  const [newAccType, setNewAccType] = useState<'Ingresos' | 'Remuneraciones' | 'Honorarios' | 'Compras'>('Compras');
  const [newAccTypes, setNewAccTypes] = useState<('Ingresos' | 'Remuneraciones' | 'Honorarios' | 'Compras')[]>(['Compras']);
  const [newAccDesc, setNewAccDesc] = useState('');
  const [newAccDocs, setNewAccDocs] = useState('');

  // Editing state for existing accounts
  const [editingCuenta, setEditingCuenta] = useState<PlanCuenta | null>(null);
  const [editAccName, setEditAccName] = useState('');
  const [editAccDesc, setEditAccDesc] = useState('');
  const [editAccType, setEditAccType] = useState<'Ingresos' | 'Remuneraciones' | 'Honorarios' | 'Compras'>('Compras');
  const [editAccTypes, setEditAccTypes] = useState<('Ingresos' | 'Remuneraciones' | 'Honorarios' | 'Compras')[]>([]);
  const [editAccDocs, setEditAccDocs] = useState('');

  // Centro de Costo list state (default RBD and AC)
  const [centroCostos, setCentroCostos] = useState<CentroCosto[]>([
    { id: '14920', code: '14920', name: 'RBD 14920 (Establecimiento)', ambito: 'RBD' },
    { id: 'AC', code: 'AC', name: 'Administración Central (AC)', ambito: 'AC' }
  ]);

  // Form states for adding custom cost center
  const [showCentroCostoForm, setShowCentroCostoForm] = useState(false);
  const [newCcCode, setNewCcCode] = useState('');
  const [newCcName, setNewCcName] = useState('');
  const [newCcAmbito, setNewCcAmbito] = useState<'RBD' | 'AC'>('RBD');

  // Form states for adding bank accounts
  const [showBankAccountForm, setShowBankAccountForm] = useState(false);
  const [newBankAccountName, setNewBankAccountName] = useState('');
  const [newBankType, setNewBankType] = useState('Cuenta Corriente');
  const [newBankName, setNewBankName] = useState('Banco Estado');
  const [newBankAccountNum, setNewBankAccountNum] = useState('');
  const [newBankSaldoInicial, setNewBankSaldoInicial] = useState<number>(0);
  const [newBankSubvencion, setNewBankSubvencion] = useState<string>('Regular');

  // Form states for providers
  const [provEditingId, setProvEditingId] = useState<string | null>(null);
  const [provRut, setProvRut] = useState('');
  const [provName, setProvName] = useState('');
  const [provTelefono, setProvTelefono] = useState('');
  const [provCorreo, setProvCorreo] = useState('');
  const [provWeb, setProvWeb] = useState('');
  const [provSearch, setProvSearch] = useState('');

  // Real-time suggestions & checking for existing RUTs
  // 1. Directorio de Proveedores Form
  const provMatchedProv = useMemo(() => {
    const normRut = provRut.replace(/[^0-9Kk]/g, '').toUpperCase();
    if (!normRut) return null;
    return proveedores.find(p => p.rut.replace(/[^0-9Kk]/g, '').toUpperCase() === normRut);
  }, [provRut, proveedores]);

  const provSuggestions = useMemo(() => {
    const normRut = provRut.replace(/[^0-9Kk]/g, '').toUpperCase();
    const nameQuery = provName.toLowerCase();
    if (!normRut && !nameQuery) return [];
    return proveedores.filter(p => {
      const pNormRut = p.rut.replace(/[^0-9Kk]/g, '').toUpperCase();
      if (pNormRut === normRut) return false; // Hide exact matches
      return (normRut && pNormRut.includes(normRut)) || (nameQuery && p.name.toLowerCase().includes(nameQuery));
    });
  }, [provRut, provName, proveedores]);

  // Autofill provider name on exact match in register form if not editing
  useEffect(() => {
    if (provMatchedProv && !provEditingId && provName !== provMatchedProv.name) {
      setProvName(provMatchedProv.name);
      setProvTelefono(provMatchedProv.telefono || '');
      setProvCorreo(provMatchedProv.correo || '');
      setProvWeb(provMatchedProv.web || '');
    }
  }, [provMatchedProv, provEditingId]);

  // 2. Compras Form
  const comMatchedProv = useMemo(() => {
    const normRut = comRut.replace(/[^0-9Kk]/g, '').toUpperCase();
    if (!normRut) return null;
    return proveedores.find(p => p.rut.replace(/[^0-9Kk]/g, '').toUpperCase() === normRut);
  }, [comRut, proveedores]);

  const comSuggestions = useMemo(() => {
    const normRut = comRut.replace(/[^0-9Kk]/g, '').toUpperCase();
    const nameQuery = comNombre.toLowerCase();
    if (!normRut && !nameQuery) return [];
    return proveedores.filter(p => {
      const pNormRut = p.rut.replace(/[^0-9Kk]/g, '').toUpperCase();
      if (pNormRut === normRut) return false;
      return (normRut && pNormRut.includes(normRut)) || (nameQuery && p.name.toLowerCase().includes(nameQuery));
    });
  }, [comRut, comNombre, proveedores]);

  useEffect(() => {
    if (comMatchedProv && comNombre !== comMatchedProv.name) {
      setComNombre(comMatchedProv.name);
    }
  }, [comMatchedProv]);

  // 3. Remuneraciones Form
  const remMatchedProv = useMemo(() => {
    const normRut = remRut.replace(/[^0-9Kk]/g, '').toUpperCase();
    if (!normRut) return null;
    return proveedores.find(p => p.rut.replace(/[^0-9Kk]/g, '').toUpperCase() === normRut);
  }, [remRut, proveedores]);

  const remSuggestions = useMemo(() => {
    const normRut = remRut.replace(/[^0-9Kk]/g, '').toUpperCase();
    const nameQuery = remNombre.toLowerCase();
    if (!normRut && !nameQuery) return [];
    return proveedores.filter(p => {
      const pNormRut = p.rut.replace(/[^0-9Kk]/g, '').toUpperCase();
      if (pNormRut === normRut) return false;
      return (normRut && pNormRut.includes(normRut)) || (nameQuery && p.name.toLowerCase().includes(nameQuery));
    });
  }, [remRut, remNombre, proveedores]);

  useEffect(() => {
    if (remMatchedProv && remNombre !== remMatchedProv.name) {
      setRemNombre(remMatchedProv.name);
    }
  }, [remMatchedProv]);

  // 4. Honorarios Form
  const honMatchedProv = useMemo(() => {
    const normRut = honRut.replace(/[^0-9Kk]/g, '').toUpperCase();
    if (!normRut) return null;
    return proveedores.find(p => p.rut.replace(/[^0-9Kk]/g, '').toUpperCase() === normRut);
  }, [honRut, proveedores]);

  const honSuggestions = useMemo(() => {
    const normRut = honRut.replace(/[^0-9Kk]/g, '').toUpperCase();
    const nameQuery = honNombre.toLowerCase();
    if (!normRut && !nameQuery) return [];
    return proveedores.filter(p => {
      const pNormRut = p.rut.replace(/[^0-9Kk]/g, '').toUpperCase();
      if (pNormRut === normRut) return false;
      return (normRut && pNormRut.includes(normRut)) || (nameQuery && p.name.toLowerCase().includes(nameQuery));
    });
  }, [honRut, honNombre, proveedores]);

  useEffect(() => {
    if (honMatchedProv && honNombre !== honMatchedProv.name) {
      setHonoName(honMatchedProv.name);
    }
  }, [honMatchedProv]);

  // Subvenciones (Subsidies/Founds) state
  const [customSubvenciones, setCustomSubvenciones] = useState<CustomSubvencion[]>([]);
  const [showSubvencionForm, setShowSubvencionForm] = useState(false);
  const [newSubvencionId, setNewSubvencionId] = useState('');
  const [newSubvencionName, setNewSubvencionName] = useState('');

  // Editing state for existing custom subventions
  const [editingSubvencion, setEditingSubvencion] = useState<CustomSubvencion | null>(null);
  const [editSubvencionName, setEditSubvencionName] = useState('');

  // Fetch initial collections
  useEffect(() => {
    async function loadData() {
      try {
        if (isPeriodNonExistent) {
          setIngresos([]);
          setRemuneraciones([]);
          setHonorarios([]);
          setCompras([]);
          setProveedores([]);
          setCustomPlanCuentas([]);
          setDeletedAccountCodes([]);
          setCustomSubvenciones([]);
          setCentroCostos([]);
          setSavedBankAccounts([]);
          setUploadedConfigs([]);
          return;
        }

        const ingList = await getCollection<RecordIngreso>('school_rend_ingresos_v2');
        const remList = await getCollection<RecordRemuneracion>('school_rend_remu_v2');
        const honList = await getCollection<RecordHonorario>('school_rend_hono_v2');
        const comList = await getCollection<RecordCompra>('school_rend_compras_v3');
        const provs = await getCollection<Proveedor>('school_saved_providers');
        const bankAccts = await getCollection<{ name: string }>('school_saved_bank_accounts');
        const customCuentas = await getCollection<PlanCuenta>('school_custom_accounts');
        const customCcList = await getCollection<CentroCosto>('school_centro_costos');
        const deletedCuentas = await getCollection<{ code: string }>('school_deleted_accounts');
        const customSubvList = await getCollection<CustomSubvencion>('school_custom_subvenciones');
        
        setIngresos(ingList);
        setRemuneraciones(remList);
        setHonorarios(honList);
        setCompras(comList);
        
        if (provs.length > 0) {
          setProveedores(provs);
        } else {
          setProveedores([
            { id: 'PROV-76123456K', rut: '76.123.456-K', name: 'Distribuidora Escolar Ltda.', telefono: '+56 2 2345 6789', correo: 'contacto@distribuidora.cl', web: 'www.distribuidora.cl' },
            { id: 'PROV-158765432', rut: '15.876.543-2', name: 'Constructora Maipú S.A.', telefono: '+56 9 8765 4321', correo: 'ventas@constructoramaipu.cl', web: 'www.constructoramaipu.cl' }
          ]);
        }
        setCustomPlanCuentas(customCuentas);
        setDeletedAccountCodes(deletedCuentas.map(d => d.code));
        setCustomSubvenciones(customSubvList);
        
        const defaultCc = [
          { id: '14920', code: '14920', name: 'RBD 14920 (Establecimiento)', ambito: 'RBD' as const },
          { id: 'AC', code: 'AC', name: 'Administración Central (AC)', ambito: 'AC' as const }
        ];
        if (customCcList.length > 0) {
          const mergedCc = [
            ...defaultCc,
            ...customCcList.filter(cc => cc.code !== '14920' && cc.code !== 'AC')
          ];
          setCentroCostos(mergedCc);
        } else {
          setCentroCostos(defaultCc);
        }
        
        if (bankAccts.length > 0) {
          const parsedAccts = bankAccts.map((a: any) => {
            const cleanAcct = a.name || '';
            let inferredBanco = a.banco || 'Otro';
            let inferredTipo = a.tipo || 'Cuenta Corriente';
            let inferredNumero = a.numero || '';
 
            if (!a.banco && !a.tipo) {
              const lower = cleanAcct.toLowerCase();
              if (lower.includes('corriente')) inferredTipo = 'Cuenta Corriente';
              else if (lower.includes('vista')) inferredTipo = 'Cuenta Vista';
              else if (lower.includes('rut')) inferredTipo = 'Cuenta RUT';
              else if (lower.includes('chequera') || lower.includes('electrónica') || lower.includes('electronica')) inferredTipo = 'Chequera Electrónica';
 
              if (lower.includes('banco estado') || lower.includes('estado')) inferredBanco = 'Banco Estado';
              else if (lower.includes('chile')) inferredBanco = 'Banco de Chile';
              else if (lower.includes('bci')) inferredBanco = 'BCI';
              else if (lower.includes('santander')) inferredBanco = 'Banco Santander';
              else if (lower.includes('itau') || lower.includes('itaú')) inferredBanco = 'Banco Itaú';
              else if (lower.includes('scotiabank')) inferredBanco = 'Scotiabank';
 
              const numMatch = cleanAcct.match(/\d+/);
              if (numMatch) inferredNumero = numMatch[0];
            }
 
            return {
              id: a.id || `ACCT-${cleanAcct.replace(/[^A-Za-z0-9]/g, '')}`,
              name: cleanAcct,
              tipo: inferredTipo,
              banco: inferredBanco,
              numero: inferredNumero
            };
          });
          setSavedBankAccounts(parsedAccts);
        } else {
          setSavedBankAccounts([
            { id: 'ACCT-EstadoCorriente1234', name: 'Banco Estado - Cuenta Corriente *1234', tipo: 'Cuenta Corriente', banco: 'Banco Estado', numero: '1234' },
            { id: 'ACCT-ChileSEP5678', name: 'Banco de Chile - Cuenta SEP *5678', tipo: 'Cuenta Corriente', banco: 'Banco de Chile', numero: '5678' },
            { id: 'ACCT-BCIGeneral9012', name: 'BCI - Cuenta General *9012', tipo: 'Cuenta Corriente', banco: 'BCI', numero: '9012' }
          ]);
        }
 
        // Fetch custom imported configs files
        const uploadedList = await getCollection<UploadedConfigFile>('school_uploaded_configs');
        if (uploadedList && uploadedList.length > 0) {
          setUploadedConfigs(uploadedList.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()));
        } else {
          setUploadedConfigs([]);
        }
      } catch (e) {
        console.error("Error reading rendición documents:", e);
      }
    }
    loadData();
  }, [selectedPeriod, isPeriodNonExistent]);

  const allPlanCuentas = useMemo(() => {
    if (isPeriodNonExistent) return [];
    // 1. Filter out deleted accounts from static list
    const filteredStatic = PLAN_DE_CUENTAS.filter(pc => !deletedAccountCodes.includes(pc.code));
    
    const staticCodes = new Set(PLAN_DE_CUENTAS.map(pc => pc.code));
    
    // 2. Map standard accounts, replacing with edited (custom) version if present
    const merged = filteredStatic.map(pc => {
      const custom = customPlanCuentas.find(cc => cc.code === pc.code);
      return custom ? custom : pc;
    });

    // 3. Append custom accounts that are completely new and not deleted
    const completelyNew = customPlanCuentas.filter(cc => !staticCodes.has(cc.code) && !deletedAccountCodes.includes(cc.code));
    
    const all = [...merged, ...completelyNew];

    // 4. Consolidate by code to support multiple types/books
    const consolidatedMap = new Map<string, PlanCuenta>();
    for (const pc of all) {
      const existing = consolidatedMap.get(pc.code);
      if (existing) {
        // Merge them
        const existingTypes = existing.types && existing.types.length > 0 ? existing.types : [existing.type];
        const newTypes = pc.types && pc.types.length > 0 ? pc.types : [pc.type];
        const combinedTypes = Array.from(new Set([...existingTypes, ...newTypes]));
        
        const combinedDocs = Array.from(new Set([...existing.allowedDocs, ...pc.allowedDocs]));
        
        // Clean name (remove trailing "(Honorarios)", "(Compras)", etc. parentheses)
        let cleanName = existing.name;
        if (cleanName.includes('(')) {
          cleanName = cleanName.split('(')[0].trim();
        }
        
        consolidatedMap.set(pc.code, {
          ...existing,
          name: cleanName,
          type: combinedTypes[0],
          types: combinedTypes,
          allowedDocs: combinedDocs,
        });
      } else {
        let cleanName = pc.name;
        if (cleanName.includes('(')) {
          cleanName = cleanName.split('(')[0].trim();
        }
        consolidatedMap.set(pc.code, {
          ...pc,
          name: cleanName,
          types: pc.types && pc.types.length > 0 ? pc.types : [pc.type]
        });
      }
    }

    return Array.from(consolidatedMap.values());
  }, [customPlanCuentas, deletedAccountCodes, isPeriodNonExistent]);

  const allSubvenciones = useMemo(() => {
    if (isPeriodNonExistent) return [];
    return [...DEFAULT_SUBVENCIONES, ...customSubvenciones];
  }, [customSubvenciones, isPeriodNonExistent]);

  const getCuentaTypes = (pc: PlanCuenta): ('Ingresos' | 'Remuneraciones' | 'Honorarios' | 'Compras')[] => {
    return pc.types && pc.types.length > 0 ? pc.types : [pc.type];
  };

  const handleCreateCustomAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isReadOnly) {
      showAlert('El periodo está cerrado o no existe. No se pueden realizar modificaciones.', 'warning');
      return;
    }
    if (!newAccCode || !newAccName) {
      showAlert('Código y Nombre de cuenta son obligatorios', 'warning');
      return;
    }
    if (!newAccTypes || newAccTypes.length === 0) {
      showAlert('Debe seleccionar al menos un libro para imputar', 'warning');
      return;
    }
    
    // Check if code already exists in static plan de cuentas or custom plan de cuentas
    const exists = allPlanCuentas.some(pc => pc.code === newAccCode);
    if (exists) {
      showAlert(`El código de cuenta ${newAccCode} ya existe en el plan de cuentas.`, 'error');
      return;
    }

    // Process allowed docs (split by commas and clean spaces)
    const docsArray = newAccDocs.trim().length > 0
      ? newAccDocs.split(',').map(d => d.trim().toUpperCase())
      : (newAccTypes.includes('Ingresos') ? ['LIP', 'RESOL'] : ['FACEL', 'BOLEX', 'NOTACRE', 'ODE']);

    const newCuenta: PlanCuenta = {
      code: newAccCode,
      name: newAccName,
      type: newAccTypes[0] || 'Compras',
      types: newAccTypes,
      allowedDocs: docsArray,
      desc: newAccDesc || 'Cuenta de gasto personalizada creada por la institución'
    };

    try {
      await saveDocument('school_custom_accounts', newAccCode, newCuenta);
      setCustomPlanCuentas([...customPlanCuentas, newCuenta]);
      showAlert('¡Cuenta de plan de cuentas agregada con éxito!', 'success');
      
      // Reset form
      setNewAccCode('');
      setNewAccName('');
      setNewAccDesc('');
      setNewAccDocs('');
      setNewAccTypes(['Compras']);
      setShowCustomAccForm(false);
    } catch (err) {
      console.error("Error saving custom plan account:", err);
      showAlert('Ocurrió un error al guardar la cuenta en la base de datos.', 'error');
    }
  };

  const startEditCuenta = (pc: PlanCuenta) => {
    setEditingCuenta(pc);
    setEditAccName(pc.name);
    setEditAccDesc(pc.desc);
    setEditAccType(pc.type);
    setEditAccTypes(pc.types && pc.types.length > 0 ? pc.types : [pc.type]);
    setEditAccDocs(pc.allowedDocs.join(', '));
  };

  const handleUpdateCuenta = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isReadOnly) {
      showAlert('El periodo está cerrado o no existe. No se pueden realizar modificaciones.', 'warning');
      return;
    }
    if (!editingCuenta) return;
    if (!editAccName.trim()) {
      showAlert('El nombre de la cuenta es obligatorio', 'warning');
      return;
    }
    if (!editAccTypes || editAccTypes.length === 0) {
      showAlert('Debe seleccionar al menos un libro para imputar', 'warning');
      return;
    }

    const docsArray = editAccDocs.trim().length > 0
      ? editAccDocs.split(',').map(d => d.trim().toUpperCase())
      : (editAccTypes.includes('Ingresos') ? ['LIP', 'RESOL'] : ['FACEL', 'BOLEX', 'NOTACRE', 'ODE']);

    const updatedCuenta: PlanCuenta = {
      code: editingCuenta.code,
      name: editAccName.trim(),
      type: editAccTypes[0] || 'Compras',
      types: editAccTypes,
      allowedDocs: docsArray,
      desc: editAccDesc.trim() || 'Cuenta de plan de cuentas modificada'
    };

    try {
      await saveDocument('school_custom_accounts', editingCuenta.code, updatedCuenta);
      
      const exists = customPlanCuentas.some(cc => cc.code === editingCuenta.code);
      if (exists) {
        setCustomPlanCuentas(customPlanCuentas.map(cc => cc.code === editingCuenta.code ? updatedCuenta : cc));
      } else {
        setCustomPlanCuentas([...customPlanCuentas, updatedCuenta]);
      }

      showAlert('¡Cuenta del plan de cuentas actualizada con éxito!', 'success');
      setEditingCuenta(null);
    } catch (err) {
      console.error("Error updating account:", err);
      showAlert('Error al actualizar la cuenta en la base de datos', 'error');
    }
  };

  const handleDeleteCuenta = async (code: string) => {
    if (isReadOnly) {
      showAlert('El periodo está cerrado o no existe. No se pueden realizar modificaciones.', 'warning');
      return;
    }
    // Check if there are existing records in any of the books
    const countIng = ingresos.filter(i => i.codigoCuenta === code).length;
    const countRem = remuneraciones.filter(r => r.codigoCuenta === code).length;
    const countHon = honorarios.filter(h => h.codigoCuenta === code).length;
    const countCom = compras.filter(c => c.codigoCuenta === code).length;

    if (countIng + countRem + countHon + countCom > 0) {
      showAlert(`No se puede eliminar la cuenta ${code} porque ya tiene registros asociados en los libros de finanzas.`, 'error');
      return;
    }

    try {
      // 1. Save to school_deleted_accounts
      await saveDocument('school_deleted_accounts', code, { code });
      
      // 2. Remove from school_custom_accounts in DB
      await deleteDocument('school_custom_accounts', code);

      // 3. Update states
      setDeletedAccountCodes([...deletedAccountCodes, code]);
      setCustomPlanCuentas(customPlanCuentas.filter(cc => cc.code !== code));
      
      showAlert('¡Cuenta eliminada del plan de cuentas con éxito!', 'success');
      
      if (editingCuenta?.code === code) {
        setEditingCuenta(null);
      }
    } catch (err) {
      console.error("Error deleting account from plan de cuentas:", err);
      showAlert('Error al eliminar la cuenta', 'error');
    }
  };

  const handleCreateSubvencion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isReadOnly) {
      showAlert('El periodo está cerrado o no existe. No se pueden realizar modificaciones.', 'warning');
      return;
    }
    if (!newSubvencionId || !newSubvencionName) {
      showAlert('El ID y el Nombre de la subvención son obligatorios', 'warning');
      return;
    }

    const cleanId = newSubvencionId.trim();
    const cleanName = newSubvencionName.trim();

    // Check if ID already exists in DEFAULT_SUBVENCIONES or customSubvenciones
    const exists = allSubvenciones.some(s => s.id.toLowerCase() === cleanId.toLowerCase());
    if (exists) {
      showAlert(`La subvención con ID "${cleanId}" ya existe.`, 'error');
      return;
    }

    const newSubv: CustomSubvencion = {
      id: cleanId,
      name: cleanName
    };

    try {
      await saveDocument('school_custom_subvenciones', cleanId, newSubv);
      setCustomSubvenciones([...customSubvenciones, newSubv]);
      showAlert('¡Subvención agregada con éxito!', 'success');
      setNewSubvencionId('');
      setNewSubvencionName('');
      setShowSubvencionForm(false);
    } catch (err) {
      console.error("Error creating subvention:", err);
      showAlert('Error al guardar la subvención', 'error');
    }
  };

  const startEditSubvencion = (subv: CustomSubvencion) => {
    setEditingSubvencion(subv);
    setEditSubvencionName(subv.name);
  };

  const handleUpdateSubvencion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isReadOnly) {
      showAlert('El periodo está cerrado o no existe. No se pueden realizar modificaciones.', 'warning');
      return;
    }
    if (!editingSubvencion) return;
    if (!editSubvencionName.trim()) {
      showAlert('El nombre de la subvención es obligatorio', 'warning');
      return;
    }

    const updatedSubv: CustomSubvencion = {
      id: editingSubvencion.id,
      name: editSubvencionName.trim()
    };

    try {
      await saveDocument('school_custom_subvenciones', editingSubvencion.id, updatedSubv);
      setCustomSubvenciones(customSubvenciones.map(s => s.id === editingSubvencion.id ? updatedSubv : s));
      showAlert('¡Subvención actualizada con éxito!', 'success');
      setEditingSubvencion(null);
    } catch (err) {
      console.error("Error updating subvention:", err);
      showAlert('Error al actualizar la subvención', 'error');
    }
  };

  const handleDeleteSubvencion = async (id: string) => {
    if (isReadOnly) {
      showAlert('El periodo está cerrado o no existe. No se pueden realizar modificaciones.', 'warning');
      return;
    }
    // Check if there are existing records using this subvention
    const countIng = ingresos.filter(i => i.subvencion === id).length;
    const countRem = remuneraciones.filter(r => r.subvencion === id).length;
    const countHon = honorarios.filter(h => h.subvencion === id).length;
    const countCom = compras.filter(c => c.subvencion === id || (c.splits && c.splits.some(s => s.subvencion === id))).length;

    if (countIng + countRem + countHon + countCom > 0) {
      showAlert(`No se puede eliminar la subvención ${id} porque ya tiene registros asociados en los libros de finanzas.`, 'error');
      return;
    }

    try {
      await deleteDocument('school_custom_subvenciones', id);
      setCustomSubvenciones(customSubvenciones.filter(s => s.id !== id));
      showAlert('¡Subvención eliminada con éxito!', 'success');
      if (editingSubvencion?.id === id) {
        setEditingSubvencion(null);
      }
    } catch (err) {
      console.error("Error deleting subvention:", err);
      showAlert('Error al eliminar la subvención', 'error');
    }
  };

  const handleCreateCentroCosto = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isReadOnly) {
      showAlert('El periodo está cerrado o no existe. No se pueden realizar modificaciones.', 'warning');
      return;
    }
    if (!newCcCode || !newCcName) {
      showAlert('Código y Nombre del Centro de Costo son obligatorios', 'warning');
      return;
    }

    const cleanCode = newCcCode.trim().toUpperCase();
    const exists = centroCostos.some(cc => cc.code.toUpperCase() === cleanCode);
    if (exists) {
      showAlert(`El Centro de Costo con código ${cleanCode} ya existe.`, 'error');
      return;
    }

    const newCc: CentroCosto = {
      id: `CC-${cleanCode.replace(/[^A-Za-z0-9]/g, '')}`,
      code: cleanCode,
      name: `${newCcAmbito === 'RBD' ? 'RBD ' : ''}${cleanCode} (${newCcName.trim()})`,
      ambito: newCcAmbito
    };

    try {
      await saveDocument('school_centro_costos', newCc.id, newCc);
      setCentroCostos([...centroCostos, newCc]);
      showAlert('¡Centro de Costo agregado con éxito!', 'success');
      
      // Reset form
      setNewCcCode('');
      setNewCcName('');
      setShowCentroCostoForm(false);
    } catch (err) {
      console.error("Error creating custom centro de costo:", err);
      showAlert('Error al guardar el Centro de Costo en la base de datos', 'error');
    }
  };

  const handleDeleteCentroCosto = async (id: string, code: string) => {
    if (isReadOnly) {
      showAlert('El periodo está cerrado o no existe. No se pueden realizar modificaciones.', 'warning');
      return;
    }
    if (code === '14920' || code === 'AC') {
      showAlert('No se pueden eliminar los centros de costo por defecto.', 'error');
      return;
    }

    // Check if there are existing records using this cost center code
    const countIng = ingresos.filter(i => i.rbd === code).length;
    const countRem = remuneraciones.filter(r => r.rbd === code).length;
    const countHon = honorarios.filter(h => h.rbd === code).length;
    const countCom = compras.filter(c => c.rbd === code).length;

    if (countIng + countRem + countHon + countCom > 0) {
      showAlert(`No se puede eliminar el centro de costo ${code} porque ya tiene registros asociados en los libros de finanzas.`, 'error');
      return;
    }

    try {
      await deleteDocument('school_centro_costos', id);
      setCentroCostos(centroCostos.filter(cc => cc.id !== id));
      showAlert('¡Centro de Costo eliminado con éxito!', 'success');
    } catch (err) {
      console.error("Error deleting custom centro de costo:", err);
      showAlert('Error al eliminar el Centro de Costo', 'error');
    }
  };

  const handleCreateBankAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isReadOnly) {
      showAlert('El periodo está cerrado o no existe. No se pueden realizar modificaciones.', 'warning');
      return;
    }
    if (!newBankName || newBankName.trim().length < 2) {
      showAlert('Por favor ingrese el nombre del banco.', 'warning');
      return;
    }
    if (!newBankAccountNum || newBankAccountNum.trim().length < 2) {
      showAlert('Por favor ingrese el número de cuenta.', 'warning');
      return;
    }

    const cleanBanco = newBankName.trim();
    const cleanNum = newBankAccountNum.trim();
    const cleanType = newBankType.trim();
    
    // Construct display name: e.g. "Banco Estado - Cuenta Corriente *5678"
    const lastDigits = cleanNum.length > 4 ? `*${cleanNum.slice(-4)}` : `Nº ${cleanNum}`;
    const generatedName = `${cleanBanco} - ${cleanType} ${lastDigits}`;

    if (savedBankAccounts.some(a => a.name === generatedName || (a.banco === cleanBanco && a.tipo === cleanType && a.numero === cleanNum))) {
      showAlert(`La cuenta bancaria "${generatedName}" ya existe.`, 'error');
      return;
    }

    const id = `ACCT-${generatedName.replace(/[^A-Za-z0-9]/g, '')}`;
    const newAcct: CustomBankAccount = {
      id,
      name: generatedName,
      tipo: cleanType,
      banco: cleanBanco,
      numero: cleanNum,
      saldoInicial: Number(newBankSaldoInicial) || 0,
      subvencion: newBankSubvencion
    };

    try {
      await saveDocument('school_saved_bank_accounts', id, newAcct);
      setSavedBankAccounts([...savedBankAccounts, newAcct]);
      showAlert('¡Cuenta bancaria agregada con éxito!', 'success');
      
      // Reset forms
      setNewBankName('Banco Estado');
      setNewBankType('Cuenta Corriente');
      setNewBankAccountNum('');
      setNewBankAccountName('');
      setNewBankSaldoInicial(0);
      setNewBankSubvencion('Regular');
      setShowBankAccountForm(false);
    } catch (err) {
      console.error("Error creating bank account:", err);
      showAlert('Error al guardar la cuenta bancaria', 'error');
    }
  };

  const handleDeleteBankAccount = async (id: string) => {
    if (isReadOnly) {
      showAlert('El periodo está cerrado o no existe. No se pueden realizar modificaciones.', 'warning');
      return;
    }
    try {
      await deleteDocument('school_saved_bank_accounts', id);
      setSavedBankAccounts(savedBankAccounts.filter(a => a.id !== id));
      showAlert('¡Cuenta bancaria eliminada con éxito!', 'success');
    } catch (err) {
      console.error("Error deleting bank account:", err);
      showAlert('Error al eliminar la cuenta bancaria', 'error');
    }
  };

  const handleCreateOrUpdateProveedor = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isReadOnly) {
      showAlert('El periodo está cerrado o no existe. No se pueden realizar modificaciones.', 'warning');
      return;
    }
    if (!provRut || provRut.trim().length < 5) {
      showAlert('Por favor ingrese un RUT válido.', 'warning');
      return;
    }
    if (!provName || provName.trim().length < 3) {
      showAlert('Por favor ingrese un nombre de proveedor.', 'warning');
      return;
    }

    const cleanRut = provRut.trim().toUpperCase();
    const cleanName = provName.trim();
    const cleanTel = provTelefono.trim();
    const cleanCor = provCorreo.trim();
    const cleanWeb = provWeb.trim();

    if (provEditingId) {
      // Editing mode
      const updatedProv: Proveedor = {
        id: provEditingId,
        rut: cleanRut,
        name: cleanName,
        telefono: cleanTel || undefined,
        correo: cleanCor || undefined,
        web: cleanWeb || undefined
      };

      try {
        await saveDocument('school_saved_providers', provEditingId, updatedProv);
        setProveedores(proveedores.map(p => p.id === provEditingId ? updatedProv : p));
        showAlert('¡Proveedor actualizado con éxito!', 'success');
        
        // Reset form
        setProvEditingId(null);
        setProvRut('');
        setProvName('');
        setProvTelefono('');
        setProvCorreo('');
        setProvWeb('');
      } catch (err) {
        console.error("Error updating provider:", err);
        showAlert('Error al actualizar el proveedor', 'error');
      }
    } else {
      // Create mode
      const generatedId = `PROV-${cleanRut.replace(/[^A-Za-z0-9]/g, '')}`;
      if (proveedores.some(p => p.rut === cleanRut || p.id === generatedId)) {
        showAlert('Ya existe un proveedor con ese RUT.', 'error');
        return;
      }

      const newProv: Proveedor = {
        id: generatedId,
        rut: cleanRut,
        name: cleanName,
        telefono: cleanTel || undefined,
        correo: cleanCor || undefined,
        web: cleanWeb || undefined
      };

      try {
        await saveDocument('school_saved_providers', generatedId, newProv);
        setProveedores([...proveedores, newProv]);
        showAlert('¡Proveedor registrado con éxito!', 'success');
        
        // Reset form
        setProvRut('');
        setProvName('');
        setProvTelefono('');
        setProvCorreo('');
        setProvWeb('');
      } catch (err) {
        console.error("Error registering provider:", err);
        showAlert('Error al registrar el proveedor', 'error');
      }
    }
  };

  const handleEditProveedorClick = (prov: Proveedor) => {
    setProvEditingId(prov.id);
    setProvRut(prov.rut);
    setProvName(prov.name);
    setProvTelefono(prov.telefono || '');
    setProvCorreo(prov.correo || '');
    setProvWeb(prov.web || '');
  };

  const handleDeleteProveedor = async (id: string) => {
    if (isReadOnly) {
      showAlert('El periodo está cerrado o no existe. No se pueden realizar modificaciones.', 'warning');
      return;
    }
    try {
      await deleteDocument('school_saved_providers', id);
      setProveedores(proveedores.filter(p => p.id !== id));
      showAlert('¡Proveedor eliminado con éxito!', 'success');
      if (provEditingId === id) {
        setProvEditingId(null);
        setProvRut('');
        setProvName('');
        setProvTelefono('');
        setProvCorreo('');
        setProvWeb('');
      }
    } catch (err) {
      console.error("Error deleting provider:", err);
      showAlert('Error al eliminar el proveedor', 'error');
    }
  };

  // CSV Helper & Actions
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(true);
  };

  const handleDragLeave = () => {
    setDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      handleFileSelected(files[0]);
    }
  };

  const parseCSV = (text: string): string[][] => {
    const result: string[][] = [];
    let row: string[] = [];
    let inQuotes = false;
    let currentValue = "";
    
    let commaCount = 0;
    let semicolonCount = 0;
    for (let i = 0; i < Math.min(text.length, 1000); i++) {
      if (text[i] === ',') commaCount++;
      else if (text[i] === ';') semicolonCount++;
    }
    const delimiter = semicolonCount > commaCount ? ';' : ',';

    for (let i = 0; i < text.length; i++) {
      const char = text[i];
      const nextChar = text[i + 1];

      if (inQuotes) {
        if (char === '"') {
          if (nextChar === '"') {
            currentValue += '"';
            i++;
          } else {
            inQuotes = false;
          }
        } else {
          currentValue += char;
        }
      } else {
        if (char === '"') {
          inQuotes = true;
        } else if (char === delimiter) {
          row.push(currentValue.trim());
          currentValue = "";
        } else if (char === '\r' || char === '\n') {
          if (char === '\r' && nextChar === '\n') {
            i++;
          }
          row.push(currentValue.trim());
          if (row.length > 1 || row[0] !== "") {
            result.push(row);
          }
          row = [];
          currentValue = "";
        } else {
          currentValue += char;
        }
      }
    }
    if (currentValue !== "" || row.length > 0) {
      row.push(currentValue.trim());
      if (row.length > 1 || row[0] !== "") {
        result.push(row);
      }
    }
    return result;
  };

  const validateCSVContent = (text: string, type: 'plan_cuentas' | 'subvenciones' | 'costos' | 'bancos' | 'proveedores') => {
    setIsImportValidating(true);
    const rows = parseCSV(text);
    if (rows.length < 2) {
      setValidationErrors(['El archivo está vacío o solo contiene la fila de encabezados']);
      setParsedRows([]);
      setIsImportValidating(false);
      return;
    }

    const headers = rows[0].map(h => h.toLowerCase().trim().replace(/^[^\w]+|[^\w]+$/g, ''));
    const dataRows = rows.slice(1);
    
    const errors: string[] = [];
    const warnings: string[] = [];
    const validatedData: any[] = [];

    if (type === 'plan_cuentas') {
      const reqHeaders = ['codigo', 'nombre'];
      const missing = reqHeaders.filter(rh => !headers.includes(rh));
      if (missing.length > 0) {
        errors.push(`Faltan columnas obligatorias: ${missing.join(', ')}`);
      } else {
        const idxCodigo = headers.indexOf('codigo');
        const idxNombre = headers.indexOf('nombre');
        const idxLibro = headers.indexOf('libro_imputacion');
        const idxDocs = headers.indexOf('tipo_documentos');
        const idxDesc = headers.indexOf('descripcion');

        const codesSeen = new Set<string>();

        dataRows.forEach((row, rowIdx) => {
          const numRow = rowIdx + 2;
          if (row.length < Math.max(idxCodigo, idxNombre) + 1) {
            errors.push(`Fila ${numRow}: Faltan columnas mínimas (Código y Nombre)`);
            return;
          }
          const code = row[idxCodigo]?.trim();
          const name = row[idxNombre]?.trim();
          const libroRaw = idxLibro !== -1 ? row[idxLibro]?.trim() : 'Compras';
          const docsRaw = idxDocs !== -1 ? row[idxDocs]?.trim() : 'FAC,FACE,BOL,BOLE';
          const desc = idxDesc !== -1 ? row[idxDesc]?.trim() : '';

          if (!code) {
            errors.push(`Fila ${numRow}: El campo "codigo" es obligatorio.`);
          } else if (codesSeen.has(code)) {
            warnings.push(`Fila ${numRow}: Código de cuenta "${code}" duplicado dentro del archivo CSV (se usará la última definición).`);
          }
          codesSeen.add(code);

          if (!name) {
            errors.push(`Fila ${numRow}: El campo "nombre" es obligatorio.`);
          }

          const rawTypes = libroRaw.split(/[,;|]/).map(t => t.trim()).filter(Boolean);
          const validTypes: ('Ingresos' | 'Remuneraciones' | 'Honorarios' | 'Compras')[] = [];
          rawTypes.forEach(rt => {
            const lower = rt.toLowerCase();
            if (lower.includes('compr') || lower.includes('prorrat')) validTypes.push('Compras');
            else if (lower.includes('hono')) validTypes.push('Honorarios');
            else if (lower.includes('remu')) validTypes.push('Remuneraciones');
            else if (lower.includes('ingr')) validTypes.push('Ingresos');
          });

          if (validTypes.length === 0) {
            validTypes.push('Compras');
            warnings.push(`Fila ${numRow}: Libro de imputación "${libroRaw}" no reconocido, se asignó "Compras" de forma predeterminada.`);
          }

          const allowedDocs = docsRaw.split(/[,;|]/).map(d => d.trim().toUpperCase()).filter(Boolean);

          validatedData.push({
            code,
            name,
            type: validTypes[0],
            types: validTypes,
            allowedDocs: allowedDocs.length > 0 ? allowedDocs : ['BOL', 'BOLE', 'FAC', 'FACE'],
            desc: desc || `Cuenta contable importada el ${new Date().toLocaleDateString()}`
          });
        });
      }
    } else if (type === 'subvenciones') {
      const reqHeaders = ['id', 'nombre'];
      const missing = reqHeaders.filter(rh => !headers.includes(rh));
      if (missing.length > 0) {
        errors.push(`Faltan columnas obligatorias: ${missing.join(', ')}`);
      } else {
        const idxId = headers.indexOf('id');
        const idxNombre = headers.indexOf('nombre');
        const idsSeen = new Set<string>();

        dataRows.forEach((row, rowIdx) => {
          const numRow = rowIdx + 2;
          const id = row[idxId]?.trim();
          const name = row[idxNombre]?.trim();

          if (!id) {
            errors.push(`Fila ${numRow}: El ID de subvención es obligatorio.`);
          } else if (idsSeen.has(id)) {
            warnings.push(`Fila ${numRow}: ID de subvención "${id}" duplicado en el archivo.`);
          }
          idsSeen.add(id);

          if (!name) {
            errors.push(`Fila ${numRow}: El Nombre de subvención es obligatorio.`);
          }

          validatedData.push({ id, name });
        });
      }
    } else if (type === 'costos') {
      const reqHeaders = ['codigo', 'nombre', 'ambito'];
      const missing = reqHeaders.filter(rh => !headers.includes(rh));
      if (missing.length > 0) {
        errors.push(`Faltan columnas obligatorias: ${missing.join(', ')}`);
      } else {
        const idxCodigo = headers.indexOf('codigo');
        const idxNombre = headers.indexOf('nombre');
        const idxAmbito = headers.indexOf('ambito');
        const codesSeen = new Set<string>();

        dataRows.forEach((row, rowIdx) => {
          const numRow = rowIdx + 2;
          const code = row[idxCodigo]?.trim();
          const name = row[idxNombre]?.trim();
          const ambitoRaw = row[idxAmbito]?.trim()?.toUpperCase();

          if (!code) {
            errors.push(`Fila ${numRow}: El código de centro de costo es obligatorio.`);
          } else if (codesSeen.has(code)) {
            warnings.push(`Fila ${numRow}: Código de centro de costo "${code}" duplicado.`);
          }
          codesSeen.add(code);

          if (!name) {
            errors.push(`Fila ${numRow}: El nombre de centro de costo es obligatorio.`);
          }

          const ambito = (ambitoRaw === 'AC' || ambitoRaw === 'ADMINISTRACION CENTRAL') ? 'AC' : 'RBD';
          if (ambitoRaw && ambitoRaw !== 'AC' && ambitoRaw !== 'RBD') {
            warnings.push(`Fila ${numRow}: Ámbito "${ambitoRaw}" no reconocido. Se asignó "RBD" de forma predeterminada.`);
          }

          validatedData.push({
            id: code,
            code,
            name,
            ambito
          });
        });
      }
    } else if (type === 'bancos') {
      const reqHeaders = ['nombre', 'tipo', 'banco', 'numero'];
      const missing = reqHeaders.filter(rh => !headers.includes(rh));
      if (missing.length > 0) {
        errors.push(`Faltan columnas obligatorias: ${missing.join(', ')}`);
      } else {
        const idxNombre = headers.indexOf('nombre');
        const idxTipo = headers.indexOf('tipo');
        const idxBanco = headers.indexOf('banco');
        const idxNumero = headers.indexOf('numero');

        dataRows.forEach((row, rowIdx) => {
          const numRow = rowIdx + 2;
          const name = row[idxNombre]?.trim();
          const tipo = row[idxTipo]?.trim() || 'Cuenta Corriente';
          const banco = row[idxBanco]?.trim() || 'Banco Estado';
          const numero = row[idxNumero]?.trim() || '';

          if (!name) {
            errors.push(`Fila ${numRow}: El nombre identificador de la cuenta es obligatorio.`);
          }
          if (!numero) {
            warnings.push(`Fila ${numRow}: Falta el número de cuenta.`);
          }

          const id = `ACCT-${name.replace(/[^A-Za-z0-9]/g, '') || Math.random().toString(36).substr(2, 5)}`;

          validatedData.push({
            id,
            name,
            tipo,
            banco,
            numero
          });
        });
      }
    } else if (type === 'proveedores') {
      const reqHeaders = ['rut', 'nombre'];
      const missing = reqHeaders.filter(rh => !headers.includes(rh));
      if (missing.length > 0) {
        errors.push(`Faltan columnas obligatorias: ${missing.join(', ')}`);
      } else {
        const idxRut = headers.indexOf('rut');
        const idxNombre = headers.indexOf('nombre');
        const idxTel = headers.indexOf('telefono');
        const idxMail = headers.indexOf('correo');
        const idxWeb = headers.indexOf('web');
        const rutsSeen = new Set<string>();

        dataRows.forEach((row, rowIdx) => {
          const numRow = rowIdx + 2;
          const rut = row[idxRut]?.trim();
          const name = row[idxNombre]?.trim();
          const telefono = idxTel !== -1 ? row[idxTel]?.trim() : '';
          const correo = idxMail !== -1 ? row[idxMail]?.trim() : '';
          const web = idxWeb !== -1 ? row[idxWeb]?.trim() : '';

          if (!rut) {
            errors.push(`Fila ${numRow}: El RUT es obligatorio.`);
          } else {
            const cleanedRut = rut.replace(/[^0-9kK]/g, '');
            if (cleanedRut.length < 7 || cleanedRut.length > 9) {
              warnings.push(`Fila ${numRow}: RUT "${rut}" tiene un formato inusual (debería ser similar a XX.XXX.XXX-X).`);
            }
            if (rutsSeen.has(rut)) {
              warnings.push(`Fila ${numRow}: RUT "${rut}" duplicado en el archivo.`);
            }
            rutsSeen.add(rut);
          }

          if (!name) {
            errors.push(`Fila ${numRow}: El nombre del proveedor es obligatorio.`);
          }

          const id = `PROV-${rut ? rut.replace(/[^A-Za-z0-9]/g, '') : Math.random().toString(36).substr(2, 5)}`;

          validatedData.push({
            id,
            rut: rut || '',
            name: name || '',
            telefono,
            correo,
            web
          });
        });
      }
    }

    setValidationErrors(errors);
    setValidationWarnings(warnings);
    setParsedRows(validatedData);
    setIsImportValidating(false);
  };

  const handleFileSelected = (file: File) => {
    if (isReadOnly) {
      showAlert('El periodo está cerrado o no existe. No se pueden realizar modificaciones.', 'warning');
      return;
    }
    if (!file.name.endsWith('.csv')) {
      showAlert('Por favor seleccione un archivo CSV válido (.csv)', 'error');
      return;
    }
    setImportFileName(file.name);
    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      setRawFileContent(text);
      validateCSVContent(text, selectedImportType);
    };
    reader.readAsText(file);
  };

  const handleConfirmImport = async () => {
    if (isReadOnly) {
      showAlert('El periodo está cerrado o no existe. No se pueden realizar modificaciones.', 'warning');
      return;
    }
    if (parsedRows.length === 0) return;
    try {
      const type = selectedImportType;
      const configId = `CONF-${type}-${Date.now()}`;
      const newUpload: UploadedConfigFile = {
        id: configId,
        filename: importFileName || `plantilla_${type}_${new Date().toISOString().slice(0, 10)}.csv`,
        timestamp: new Date().toISOString(),
        catalogType: type,
        rowCount: parsedRows.length,
        content: rawFileContent
      };
      await saveDocument('school_uploaded_configs', configId, newUpload);
      setUploadedConfigs(prev => [newUpload, ...prev]);

      if (type === 'plan_cuentas') {
        for (const item of parsedRows) {
          await saveDocument('school_custom_accounts', item.code, item);
        }
        const newCustom = [...customPlanCuentas];
        parsedRows.forEach(item => {
          const idx = newCustom.findIndex(c => c.code === item.code);
          if (idx !== -1) {
            newCustom[idx] = item;
          } else {
            newCustom.push(item);
          }
        });
        setCustomPlanCuentas(newCustom);
        showAlert(`Se importaron ${parsedRows.length} cuentas contables exitosamente`, 'success');
      } else if (type === 'subvenciones') {
        for (const item of parsedRows) {
          await saveDocument('school_custom_subvenciones', item.id, item);
        }
        const newSubv = [...customSubvenciones];
        parsedRows.forEach(item => {
          const idx = newSubv.findIndex(s => s.id === item.id);
          if (idx !== -1) {
            newSubv[idx] = item;
          } else {
            newSubv.push(item);
          }
        });
        setCustomSubvenciones(newSubv);
        showAlert(`Se importaron ${parsedRows.length} subvenciones exitosamente`, 'success');
      } else if (type === 'costos') {
        for (const item of parsedRows) {
          await saveDocument('school_centro_costos', item.id, item);
        }
        const filteredCustom = centroCostos.filter(c => c.code !== '14920' && c.code !== 'AC');
        const newCc = [...filteredCustom];
        parsedRows.forEach(item => {
          if (item.code !== '14920' && item.code !== 'AC') {
            const idx = newCc.findIndex(c => c.code === item.code);
            if (idx !== -1) {
              newCc[idx] = item;
            } else {
              newCc.push(item);
            }
          }
        });
        const mergedCc = [
          { id: '14920', code: '14920', name: 'RBD 14920 (Establecimiento)', ambito: 'RBD' as const },
          { id: 'AC', code: 'AC', name: 'Administración Central (AC)', ambito: 'AC' as const },
          ...newCc
        ];
        setCentroCostos(mergedCc);
        showAlert(`Se importaron ${parsedRows.length} centros de costo exitosamente`, 'success');
      } else if (type === 'bancos') {
        for (const item of parsedRows) {
          await saveDocument('school_saved_bank_accounts', item.id, item);
        }
        const newBancos = [...savedBankAccounts];
        parsedRows.forEach(item => {
          const idx = newBancos.findIndex(b => b.id === item.id || b.name === item.name);
          if (idx !== -1) {
            newBancos[idx] = item;
          } else {
            newBancos.push(item);
          }
        });
        setSavedBankAccounts(newBancos);
        showAlert(`Se importaron ${parsedRows.length} cuentas bancarias exitosamente`, 'success');
      } else if (type === 'proveedores') {
        for (const item of parsedRows) {
          await saveDocument('school_saved_providers', item.id, item);
        }
        const newProvs = [...proveedores];
        parsedRows.forEach(item => {
          const idx = newProvs.findIndex(p => p.id === item.id || p.rut === item.rut);
          if (idx !== -1) {
            newProvs[idx] = item;
          } else {
            newProvs.push(item);
          }
        });
        setProveedores(newProvs);
        showAlert(`Se importaron ${parsedRows.length} proveedores exitosamente`, 'success');
      }

      setParsedRows([]);
      setImportFileName('');
      setRawFileContent('');
      setValidationErrors([]);
      setValidationWarnings([]);
    } catch (err) {
      console.error("Error importing CSV:", err);
      showAlert("Error al importar el archivo CSV", "error");
    }
  };

  const getDependenciesCount = (type: 'plan_cuentas' | 'subvenciones' | 'costos' | 'bancos' | 'proveedores' | 'transacciones') => {
    if (type === 'plan_cuentas') {
      let count = 0;
      count += ingresos.filter(r => r.codigoCuenta).length;
      count += remuneraciones.filter(r => r.codigoCuenta).length;
      count += honorarios.filter(r => r.codigoCuenta).length;
      count += compras.filter(r => r.codigoCuenta || r.splits?.some(s => s.codigoCuenta)).length;
      return count;
    }
    if (type === 'subvenciones') {
      let count = 0;
      count += ingresos.filter(r => r.subvencion).length;
      count += remuneraciones.filter(r => r.subvencion).length;
      count += honorarios.filter(r => r.subvencion).length;
      count += compras.filter(r => r.subvencion || r.splits?.some(s => s.subvencion)).length;
      return count;
    }
    if (type === 'costos') {
      let count = 0;
      count += ingresos.filter(r => r.rbd).length;
      count += remuneraciones.filter(r => r.rbd).length;
      count += honorarios.filter(r => r.rbd).length;
      count += compras.filter(r => r.rbd).length;
      return count;
    }
    if (type === 'bancos') {
      let count = 0;
      count += remuneraciones.filter(r => r.cuentaOrigen).length;
      count += honorarios.filter(r => r.cuentaOrigen).length;
      count += compras.filter(r => r.cuentaOrigen).length;
      return count;
    }
    if (type === 'proveedores') {
      let count = 0;
      count += remuneraciones.filter(r => r.rutProveedor).length;
      count += honorarios.filter(r => r.rutProveedor).length;
      count += compras.filter(r => r.rutProveedor).length;
      return count;
    }
    if (type === 'transacciones') {
      return ingresos.length + remuneraciones.length + honorarios.length + compras.length;
    }
    return 0;
  };

  const handleClearCatalog = async (target: 'plan_cuentas' | 'subvenciones' | 'costos' | 'bancos' | 'proveedores' | 'transacciones' | 'todo' | null) => {
    if (!target) return;
    if (isReadOnly) {
      showAlert('El periodo está cerrado o no existe. No se pueden realizar modificaciones.', 'warning');
      return;
    }
    try {
      if (target === 'plan_cuentas' || target === 'todo') {
        for (const c of customPlanCuentas) {
          await deleteDocument('school_custom_accounts', c.code);
        }
        for (const code of deletedAccountCodes) {
          await deleteDocument('school_deleted_accounts', code);
        }
        setCustomPlanCuentas([]);
        setDeletedAccountCodes([]);
      }
      
      if (target === 'subvenciones' || target === 'todo') {
        for (const s of customSubvenciones) {
          await deleteDocument('school_custom_subvenciones', s.id);
        }
        setCustomSubvenciones([]);
      }

      if (target === 'costos' || target === 'todo') {
        const customCc = centroCostos.filter(c => c.code !== '14920' && c.code !== 'AC');
        for (const c of customCc) {
          await deleteDocument('school_centro_costos', c.id);
        }
        setCentroCostos([
          { id: '14920', code: '14920', name: 'RBD 14920 (Establecimiento)', ambito: 'RBD' },
          { id: 'AC', code: 'AC', name: 'Administración Central (AC)', ambito: 'AC' }
        ]);
      }

      if (target === 'bancos' || target === 'todo') {
        for (const b of savedBankAccounts) {
          await deleteDocument('school_saved_bank_accounts', b.id);
        }
        setSavedBankAccounts([
          { id: 'ACCT-EstadoCorriente1234', name: 'Banco Estado - Cuenta Corriente *1234', tipo: 'Cuenta Corriente', banco: 'Banco Estado', numero: '1234' },
          { id: 'ACCT-ChileSEP5678', name: 'Banco de Chile - Cuenta SEP *5678', tipo: 'Cuenta Corriente', banco: 'Banco de Chile', numero: '5678' },
          { id: 'ACCT-BCIGeneral9012', name: 'BCI - Cuenta General *9012', tipo: 'Cuenta Corriente', banco: 'BCI', numero: '9012' }
        ]);
      }

      if (target === 'proveedores' || target === 'todo') {
        for (const p of proveedores) {
          await deleteDocument('school_saved_providers', p.id);
        }
        setProveedores([
          { id: 'PROV-76123456K', rut: '76.123.456-K', name: 'Distribuidora Escolar Ltda.', telefono: '+56 2 2345 6789', correo: 'contacto@distribuidora.cl', web: 'www.distribuidora.cl' },
          { id: 'PROV-158765432', rut: '15.876.543-2', name: 'Constructora Maipú S.A.', telefono: '+56 9 8765 4321', correo: 'ventas@constructoramaipu.cl', web: 'www.constructoramaipu.cl' }
        ]);
      }

      if (target === 'transacciones' || target === 'todo') {
        for (const r of ingresos) await deleteDocument('school_rend_ingresos_v2', r.id);
        for (const r of remuneraciones) await deleteDocument('school_rend_remu_v2', r.id);
        for (const r of honorarios) await deleteDocument('school_rend_hono_v2', r.id);
        for (const r of compras) await deleteDocument('school_rend_compras_v3', r.id);
        
        setIngresos([]);
        setRemuneraciones([]);
        setHonorarios([]);
        setCompras([]);
      }

      showAlert(`Proceso de vaciado completado con éxito`, 'success');
      setShowClearConfirmModal(false);
      setClearTargetCatalog(null);
      setClearUnderstandsRisk(false);
    } catch (err) {
      console.error("Error clearing catalog:", err);
      showAlert("Error al realizar el vaciado de datos", "error");
    }
  };

  const downloadTemplate = (type: 'plan_cuentas' | 'subvenciones' | 'costos' | 'bancos' | 'proveedores') => {
    const TEMPLATE_HEADERS = {
      plan_cuentas: "codigo;nombre;libro_imputacion;tipo_documentos;descripcion\n411704;Mantención y Reparación de Mobiliario Escolar;Compras,Honorarios;BOL,BOLE,BOLH,BHE,FAC,FACE;Reparación de bancos y sillas\n411705;Arriendo de Bienes Inmuebles;Compras;FAC,FACE;Arriendo de dependencias escolares",
      subvenciones: "id;nombre\nSEP;SEP (Subvención Escolar Preferencial)\nPIE;PIE (Programa de Integración Escolar)\nMantenimiento;Apoyo Mantenimiento",
      costos: "codigo;nombre;ambito\n14920;RBD 14920 Establecimiento Principal;RBD\nAC;Administración Central Regional;AC",
      bancos: "nombre;tipo;banco;numero\nBanco Estado SEP;Cuenta Corriente;Banco Estado;123456789\nBCI Principal;Cuenta Vista;BCI;987654321",
      proveedores: "rut;nombre;telefono;correo;web\n76.123.456-K;Distribuidora Escolar Ltda.;+56 2 2345 6789;contacto@distribuidora.cl;www.distribuidora.cl\n15.876.543-2;Constructora Maipú S.A.;+56 9 8765 4321;ventas@constructoramaipu.cl;www.constructoramaipu.cl"
    };

    const csvContent = TEMPLATE_HEADERS[type];
    const blob = new Blob([new Uint8Array([0xEF, 0xBB, 0xBF]), csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `plantilla_${type}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const downloadFile = (file: UploadedConfigFile) => {
    const blob = new Blob([new Uint8Array([0xEF, 0xBB, 0xBF]), file.content], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", file.filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const showAlert = (text: string, type: 'success' | 'warning' | 'error' | 'info') => {
    setAlertMsg({ text, type });
    setTimeout(() => setAlertMsg(null), 5000);
  };

  // Actions creators
  const handleAddIngreso = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isReadOnly) {
      showAlert('El periodo está cerrado o no existe. No se pueden realizar modificaciones.', 'warning');
      return;
    }
    if (!ingNroDoc || !ingDesc || !ingMonto || Number(ingMonto) <= 0) {
      showAlert("Por favor complete todos los datos requeridos.", "error");
      return;
    }

    const id = editingIngresoId || `ING-${Date.now()}`;
    const newRecord: RecordIngreso = {
      id,
      rbd: ingRbd,
      subvencion: ingSubvencion,
      codigoCuenta: ingCodigo,
      tipoDocumento: ingTipoDoc,
      nroDocumento: ingNroDoc,
      fechaDocumento: ingFechaDoc,
      fechaIngreso: ingFechaIng,
      descripcionIngreso: ingDesc,
      montoIngreso: Number(ingMonto),
      respaldoUrl: ingRespaldoUrl || undefined,
      respaldoNombre: ingRespaldoName || undefined,
      prioritario: ingPrioritario,
      conAlerta: ingConAlerta,
      alertaDetalle: ingConAlerta ? ingAlertaDetalle : ''
    };

    if (editingIngresoId) {
      setIngresos(ingresos.map(i => i.id === editingIngresoId ? newRecord : i));
      setEditingIngresoId(null);
      showAlert("Ingreso editado con éxito.", "success");
    } else {
      setIngresos([newRecord, ...ingresos]);
      showAlert("Ingreso percibido declarado exitosamente.", "success");
    }
    setShowAddIngreso(false);
    
    // Reset states
    setIngNroDoc('');
    setIngDesc('');
    setIngMonto('');
    setIngFechaDoc('');
    setIngFechaIng('');
    setIngRespaldoUrl('');
    setIngRespaldoName('');
    setIngPrioritario(false);
    setIngConAlerta(false);
    setIngAlertaDetalle('');

    await saveDocument('school_rend_ingresos_v2', id, newRecord);
  };

  const handleAddRemuneracion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isReadOnly) {
      showAlert('El periodo está cerrado o no existe. No se pueden realizar modificaciones.', 'warning');
      return;
    }
    if (!remNroDoc || !remDesc || !remRut || !remNombre || !remMonto || Number(remMonto) <= 0) {
      showAlert("Por favor complete todos los datos requeridos.", "error");
      return;
    }

    let finalMedioPago: MedioPagoType = remMedioPago;
    let finalCuentaOrigen = '';
    let finalFolioNC = '';
    let finalFolioFact = '';
    let finalRef = '';
    let finalPagos: PagoItem[] = [];

    if (remIsMultiplePagos) {
      if (remPagos.length === 0) {
        showAlert("Debe agregar al menos un medio de pago en la combinación.", "error");
        return;
      }
      const sum = remPagos.reduce((acc, p) => acc + p.monto, 0);
      if (Math.abs(sum - Number(remMonto)) > 0.1) {
        showAlert(`La suma de los medios de pago combinados ($${sum.toLocaleString('es-CL')}) debe coincidir exactamente con el monto de la remuneración (${formatMoney(remMonto)}).`, "error");
        return;
      }
      finalPagos = [...remPagos];
      finalMedioPago = remPagos[0].medioPago;
      finalCuentaOrigen = remPagos[0].cuentaOrigen || '';
      finalFolioNC = remPagos[0].folioNotaCredito || '';
      finalFolioFact = remPagos[0].folioFacturaOrigen || '';
      finalRef = remPagos[0].referencia || '';
    } else {
      finalMedioPago = remMedioPago;
      finalCuentaOrigen = ['Tarjeta de Débito', 'Tarjeta de Crédito', 'Transferencia', 'Cheque', 'Depósito'].includes(remMedioPago) ? remCuentaOrigen : '';
      finalFolioNC = remMedioPago === 'Nota de Crédito' ? remFolioNotaCredito : '';
      finalFolioFact = remMedioPago === 'Nota de Crédito' ? remFolioFacturaOrigen : '';
      finalRef = ['Cheque', 'Vale Vista', 'Depósito', 'Tarjeta Giftcard'].includes(remMedioPago) ? remReferencia : '';
      
      finalPagos = [{
        id: `PAGO-${Date.now()}`,
        medioPago: remMedioPago,
        monto: Number(remMonto),
        cuentaOrigen: finalCuentaOrigen || undefined,
        folioNotaCredito: finalFolioNC || undefined,
        folioFacturaOrigen: finalFolioFact || undefined,
        referencia: finalRef || undefined
      }];
    }

    const id = editingRemuId || `REM-${Date.now()}`;
    const newRecord: RecordRemuneracion = {
      id,
      rbd: remRbd,
      subvencion: remSubvencion,
      codigoCuenta: remCodigo,
      tipoDocumento: remTipoDoc,
      nroDocumento: remNroDoc,
      fechaDocumento: remFechaDoc,
      fechaPago: remFechaPago,
      descripcionGasto: remDesc,
      rutProveedor: remRut,
      nombreProveedor: remNombre,
      montoGasto: Number(remMonto),
      montoDocumento: Number(remMonto),
      documentoOriginal: remDocOrig,
      respaldoUrl: remRespaldoUrl || undefined,
      respaldoNombre: remRespaldoName || undefined,
      medioPago: finalMedioPago,
      cuentaOrigen: finalCuentaOrigen,
      folioNotaCredito: finalFolioNC || undefined,
      folioFacturaOrigen: finalFolioFact || undefined,
      referencia: finalRef || undefined,
      isMultiplePagos: remIsMultiplePagos,
      pagos: finalPagos,
      gastoNoRendibleSupereduc: remGastoNoRendibleSupereduc,
      contratoUrl: remContratoUrl || undefined,
      contratoNombre: remContratoName || undefined,
      otroDocumentoUrl: remOtroUrl || undefined,
      otroDocumentoNombre: remOtroName || undefined,
      prioritario: remPrioritario,
      conAlerta: remConAlerta,
      alertaDetalle: remConAlerta ? remAlertaDetalle : ''
    };

    if (editingRemuId) {
      setRemuneraciones(remuneraciones.map(r => r.id === editingRemuId ? newRecord : r));
      setEditingRemuId(null);
      showAlert("Remuneración editada con éxito.", "success");
    } else {
      setRemuneraciones([newRecord, ...remuneraciones]);
      showAlert("Remuneración declarada exitosamente.", "success");
    }
    setShowAddRemu(false);

    // Reset states to be completely blank
    setRemNroDoc('');
    setRemDesc('');
    setRemRut('');
    setRemNombre('');
    setRemMonto('');
    setRemFechaDoc('');
    setRemFechaPago('');
    setRemRespaldoUrl('');
    setRemRespaldoName('');
    setRemMedioPago('Transferencia');
    setRemCuentaOrigen('');
    setRemFolioNotaCredito('');
    setRemFolioFacturaOrigen('');
    setRemReferencia('');
    setRemIsMultiplePagos(false);
    setRemPagos([]);
    setRemGastoNoRendibleSupereduc(false);
    setRemContratoUrl('');
    setRemContratoName('');
    setRemOtroUrl('');
    setRemOtroName('');
    setRemPrioritario(false);
    setRemConAlerta(false);
    setRemAlertaDetalle('');

    await triggerAutoSaveProvider(remRut, remNombre);
    if (finalCuentaOrigen) {
      await triggerAutoSaveBankAccount(finalCuentaOrigen);
    }
    if (remIsMultiplePagos) {
      for (const p of remPagos) {
        if (p.cuentaOrigen) {
          await triggerAutoSaveBankAccount(p.cuentaOrigen);
        }
      }
    }
    await saveDocument('school_rend_remu_v2', id, newRecord);
  };

  const handleAddHonorario = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isReadOnly) {
      showAlert('El periodo está cerrado o no existe. No se pueden realizar modificaciones.', 'warning');
      return;
    }
    if (!honNroDoc || !honDesc || !honRut || !honNombre || !honMonto || Number(honMonto) <= 0) {
      showAlert("Por favor complete todos los datos requeridos.", "error");
      return;
    }

    let finalMedioPago: MedioPagoType = honMedioPago;
    let finalCuentaOrigen = '';
    let finalFolioNC = '';
    let finalFolioFact = '';
    let finalRef = '';
    let finalPagos: PagoItem[] = [];

    if (honIsMultiplePagos) {
      if (honPagos.length === 0) {
        showAlert("Debe agregar al menos un medio de pago en la combinación.", "error");
        return;
      }
      const sum = honPagos.reduce((acc, p) => acc + p.monto, 0);
      if (Math.abs(sum - Number(honMonto)) > 0.1) {
        showAlert(`La suma de los medios de pago combinados ($${sum.toLocaleString('es-CL')}) debe coincidir exactamente con el monto de los honorarios (${formatMoney(honMonto)}).`, "error");
        return;
      }
      finalPagos = [...honPagos];
      finalMedioPago = honPagos[0].medioPago;
      finalCuentaOrigen = honPagos[0].cuentaOrigen || '';
      finalFolioNC = honPagos[0].folioNotaCredito || '';
      finalFolioFact = honPagos[0].folioFacturaOrigen || '';
      finalRef = honPagos[0].referencia || '';
    } else {
      finalMedioPago = honMedioPago;
      finalCuentaOrigen = ['Tarjeta de Débito', 'Tarjeta de Crédito', 'Transferencia', 'Cheque', 'Depósito'].includes(honMedioPago) ? honCuentaOrigen : '';
      finalFolioNC = honMedioPago === 'Nota de Crédito' ? honFolioNotaCredito : '';
      finalFolioFact = honMedioPago === 'Nota de Crédito' ? honFolioFacturaOrigen : '';
      finalRef = ['Cheque', 'Vale Vista', 'Depósito', 'Tarjeta Giftcard'].includes(honMedioPago) ? honReferencia : '';
      
      finalPagos = [{
        id: `PAGO-${Date.now()}`,
        medioPago: honMedioPago,
        monto: Number(honMonto),
        cuentaOrigen: finalCuentaOrigen || undefined,
        folioNotaCredito: finalFolioNC || undefined,
        folioFacturaOrigen: finalFolioFact || undefined,
        referencia: finalRef || undefined
      }];
    }

    const id = editingHonoId || `HON-${Date.now()}`;
    const newRecord: RecordHonorario = {
      id,
      rbd: honRbd,
      subvencion: honSubvencion,
      codigoCuenta: honCodigo,
      tipoDocumento: honTipoDoc,
      nroDocumento: honNroDoc,
      fechaDocumento: honFechaDoc,
      fechaPago: honFechaPago,
      descripcionGasto: honDesc,
      rutProveedor: honRut,
      nombreProveedor: honNombre,
      montoGasto: Number(honMonto),
      montoDocumento: Number(honMonto),
      montoBruto: honMontoBruto !== '' ? Number(honMontoBruto) : undefined,
      montoImpuesto: honMontoImpuesto !== '' ? Number(honMontoImpuesto) : undefined,
      montoNeto: honMontoNeto !== '' ? Number(honMontoNeto) : undefined,
      documentoOriginal: honDocOrig,
      retieneImpuesto: honRetieneImpuesto,
      tasaImpuesto: honTaxRate,
      respaldoUrl: honRespaldoUrl || undefined,
      respaldoNombre: honRespaldoName || undefined,
      medioPago: finalMedioPago,
      cuentaOrigen: finalCuentaOrigen,
      folioNotaCredito: finalFolioNC || undefined,
      folioFacturaOrigen: finalFolioFact || undefined,
      referencia: finalRef || undefined,
      isMultiplePagos: honIsMultiplePagos,
      pagos: finalPagos,
      gastoNoRendibleSupereduc: honGastoNoRendibleSupereduc,
      contratoUrl: honContratoUrl || undefined,
      contratoNombre: honContratoName || undefined,
      otroDocumentoUrl: honOtroUrl || undefined,
      otroDocumentoNombre: honOtroName || undefined,
      prioritario: honPrioritario,
      conAlerta: honConAlerta,
      alertaDetalle: honConAlerta ? honAlertaDetalle : '',
      asociadoContrato: honAsociadoContrato,
      contratoNombreAsociado: honAsociadoContrato ? honContratoNombreAsociado : undefined,
      tipoPagoContrato: honAsociadoContrato ? honTipoPagoContrato : undefined,
      detallePagoContrato: honAsociadoContrato ? honDetallePagoContrato : undefined
    };

    if (editingHonoId) {
      setHonorarios(honorarios.map(h => h.id === editingHonoId ? newRecord : h));
      setEditingHonoId(null);
      showAlert("Boleta de honorario editada con éxito.", "success");
    } else {
      setHonorarios([newRecord, ...honorarios]);
      showAlert("Boleta de honorario declarada exitosamente.", "success");
    }
    resetHonoForm();

    await triggerAutoSaveProvider(honRut, honNombre);
    if (finalCuentaOrigen) {
      await triggerAutoSaveBankAccount(finalCuentaOrigen);
    }
    if (honIsMultiplePagos) {
      for (const p of honPagos) {
        if (p.cuentaOrigen) {
          await triggerAutoSaveBankAccount(p.cuentaOrigen);
        }
      }
    }
    await saveDocument('school_rend_hono_v2', id, newRecord);
  };

  const handleAddCompra = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isReadOnly) {
      showAlert('El periodo está cerrado o no existe. No se pueden realizar modificaciones.', 'warning');
      return;
    }
    if (!comNroDoc || !comRut || !comNombre || !comMontoDocumento || Number(comMontoDocumento) <= 0) {
      showAlert("Por favor complete todos los datos requeridos de compra.", "error");
      return;
    }

    // Validation for Credit Note: must have original document
    if (comTipoDoc === 'NOTACRE' && !comAsocDoc) {
      showAlert("Las Notas de Crédito (NOTACRE) deben ir asociadas a un número de factura existente.", "warning");
      return;
    }

    let finalMontoGasto = Number(comMontoDocumento);
    let finalSplits: SplitItem[] = [];

    if (isProrated) {
      if (splits.length === 0) {
        showAlert("Debe agregar al menos una cuenta de prorrateo para distribuir el egreso.", "error");
        return;
      }
      const sumOfSplits = splits.reduce((acc, curr) => acc + curr.montoGasto, 0);
      if (sumOfSplits !== Number(comMontoDocumento)) {
        showAlert(`Error de Prorrateo: La suma de los montos prorrateados (${formatMoney(sumOfSplits)}) debe ser exactamente igual al monto total del documento (${formatMoney(comMontoDocumento)}).`, "error");
        return;
      }
      finalMontoGasto = sumOfSplits;
      finalSplits = [...splits];
    } else {
      finalSplits = [{
        id: `SP-${Date.now()}-1`,
        codigoCuenta: comCodigo,
        descripcionGasto: comDesc || 'Gasto directo',
        montoNeto: comMontoNeto ? Number(comMontoNeto) : Math.round(Number(comMontoDocumento) / 1.19),
        montoGasto: Number(comMontoDocumento)
      }];
    }

    let finalMedioPago: MedioPagoType = comMedioPago;
    let finalCuentaOrigen = '';
    let finalFolioNC = '';
    let finalFolioFact = '';
    let finalRef = '';
    let finalPagos: PagoItem[] = [];

    if (comIsMultiplePagos) {
      if (comPagos.length === 0) {
        showAlert("Debe agregar al menos un medio de pago en la combinación.", "error");
        return;
      }
      const sum = comPagos.reduce((acc, p) => acc + p.monto, 0);
      if (Math.abs(sum - Number(comMontoDocumento)) > 0.1) {
        showAlert(`La suma de los medios de pago combinados ($${sum.toLocaleString('es-CL')}) debe coincidir exactamente con el monto total de la compra (${formatMoney(comMontoDocumento)}).`, "error");
        return;
      }
      finalPagos = [...comPagos];
      finalMedioPago = comPagos[0].medioPago;
      finalCuentaOrigen = comPagos[0].cuentaOrigen || '';
      finalFolioNC = comPagos[0].folioNotaCredito || '';
      finalFolioFact = comPagos[0].folioFacturaOrigen || '';
      finalRef = comPagos[0].referencia || '';
    } else {
      finalMedioPago = comMedioPago;
      finalCuentaOrigen = ['Tarjeta de Débito', 'Tarjeta de Crédito', 'Transferencia', 'Cheque', 'Depósito'].includes(comMedioPago) ? comCuentaOrigen : '';
      finalFolioNC = comMedioPago === 'Nota de Crédito' ? comFolioNotaCredito : '';
      finalFolioFact = comMedioPago === 'Nota de Crédito' ? comFolioFacturaOrigen : '';
      finalRef = ['Cheque', 'Vale Vista', 'Depósito', 'Tarjeta Giftcard'].includes(comMedioPago) ? comReferencia : '';
      
      finalPagos = [{
        id: `PAGO-${Date.now()}`,
        medioPago: comMedioPago,
        monto: Number(comMontoDocumento),
        cuentaOrigen: finalCuentaOrigen || undefined,
        folioNotaCredito: finalFolioNC || undefined,
        folioFacturaOrigen: finalFolioFact || undefined,
        referencia: finalRef || undefined
      }];
    }

    const newRecords: RecordCompra[] = [];

    if (editingCompraId) {
      newRecords.push({
        id: editingCompraId,
        rbd: comRbd,
        subvencion: comSubvencion,
        codigoCuenta: comCodigo,
        tipoDocumento: comTipoDoc,
        nroDocumento: comNroDoc,
        fechaDocumento: comFechaDoc,
        fechaPago: comFechaPago,
        descripcionGasto: comDesc || 'Gasto directo',
        rutProveedor: comRut,
        nombreProveedor: comNombre,
        montoGasto: finalMontoGasto,
        montoDocumento: Number(comMontoDocumento),
        documentoAsociado: comTipoDoc === 'NOTACRE' ? comAsocDoc : undefined,
        isProrated: isProrated,
        splits: finalSplits,
        respaldoUrl: comRespaldoUrl || undefined,
        respaldoNombre: comRespaldoName || undefined,
        medioPago: finalMedioPago,
        cuentaOrigen: finalCuentaOrigen,
        folioNotaCredito: finalFolioNC || undefined,
        folioFacturaOrigen: finalFolioFact || undefined,
        referencia: finalRef || undefined,
        isMultiplePagos: comIsMultiplePagos,
        pagos: finalPagos,
        gastoNoRendibleSupereduc: comGastoNoRendibleSupereduc,
        contratoUrl: comContratoUrl || undefined,
        contratoNombre: comContratoName || undefined,
        otroDocumentoUrl: comOtroUrl || undefined,
        otroDocumentoNombre: comOtroName || undefined,
        prioritario: comPrioritario,
        conAlerta: comConAlerta,
        alertaDetalle: comConAlerta ? comAlertaDetalle : ''
      });
    } else {
      if (isProrated) {
        finalSplits.forEach((split, index) => {
          newRecords.push({
            id: `COM-${Date.now()}-${index}`,
            rbd: comRbd,
            subvencion: split.subvencion || comSubvencion,
            codigoCuenta: split.codigoCuenta,
            tipoDocumento: comTipoDoc,
            nroDocumento: comNroDoc,
            fechaDocumento: comFechaDoc,
            fechaPago: comFechaPago,
            descripcionGasto: split.descripcionGasto || comDesc || 'Gasto prorrateado',
            rutProveedor: comRut,
            nombreProveedor: comNombre,
            montoGasto: split.montoGasto,
            montoDocumento: Number(comMontoDocumento),
            documentoAsociado: comTipoDoc === 'NOTACRE' ? comAsocDoc : undefined,
            isProrated: false,
            splits: [{
              id: `SP-${Date.now()}-${index}-1`,
              codigoCuenta: split.codigoCuenta,
              descripcionGasto: split.descripcionGasto || comDesc || 'Gasto prorrateado',
              montoNeto: split.montoNeto,
              montoGasto: split.montoGasto,
              subvencion: split.subvencion || comSubvencion
            }],
            respaldoUrl: comRespaldoUrl || undefined,
            respaldoNombre: comRespaldoName || undefined,
            medioPago: finalMedioPago,
            cuentaOrigen: finalCuentaOrigen,
            folioNotaCredito: finalFolioNC || undefined,
            folioFacturaOrigen: finalFolioFact || undefined,
            referencia: finalRef || undefined,
            isMultiplePagos: comIsMultiplePagos,
            pagos: finalPagos,
            gastoNoRendibleSupereduc: comGastoNoRendibleSupereduc,
            contratoUrl: comContratoUrl || undefined,
            contratoNombre: comContratoName || undefined,
            otroDocumentoUrl: comOtroUrl || undefined,
            otroDocumentoNombre: comOtroName || undefined,
            prioritario: comPrioritario,
            conAlerta: comConAlerta,
            alertaDetalle: comConAlerta ? comAlertaDetalle : ''
          });
        });
      } else {
        newRecords.push({
          id: `COM-${Date.now()}`,
          rbd: comRbd,
          subvencion: comSubvencion,
          codigoCuenta: finalSplits[0]?.codigoCuenta || comCodigo,
          tipoDocumento: comTipoDoc,
          nroDocumento: comNroDoc,
          fechaDocumento: comFechaDoc,
          fechaPago: comFechaPago,
          descripcionGasto: comDesc || 'Gasto directo',
          rutProveedor: comRut,
          nombreProveedor: comNombre,
          montoGasto: finalMontoGasto,
          montoDocumento: Number(comMontoDocumento),
          documentoAsociado: comTipoDoc === 'NOTACRE' ? comAsocDoc : undefined,
          isProrated: false,
          splits: finalSplits,
          respaldoUrl: comRespaldoUrl || undefined,
          respaldoNombre: comRespaldoName || undefined,
          medioPago: finalMedioPago,
          cuentaOrigen: finalCuentaOrigen,
          folioNotaCredito: finalFolioNC || undefined,
          folioFacturaOrigen: finalFolioFact || undefined,
          referencia: finalRef || undefined,
          isMultiplePagos: comIsMultiplePagos,
          pagos: finalPagos,
          gastoNoRendibleSupereduc: comGastoNoRendibleSupereduc,
          contratoUrl: comContratoUrl || undefined,
          contratoNombre: comContratoName || undefined,
          otroDocumentoUrl: comOtroUrl || undefined,
          otroDocumentoNombre: comOtroName || undefined,
          prioritario: comPrioritario,
          conAlerta: comConAlerta,
          alertaDetalle: comConAlerta ? comAlertaDetalle : ''
        });
      }
    }

    if (editingCompraId) {
      setCompras(compras.map(c => c.id === editingCompraId ? newRecords[0] : c));
      setEditingCompraId(null);
      showAlert("Compra editada con éxito.", "success");
    } else {
      setCompras([...newRecords, ...compras]);
      showAlert(isProrated ? "Compra prorrateada ingresada como registros independientes exitosamente." : "Compra declarada y sincronizada correctamente.", "success");
    }
    setShowAddCompra(false);

    // Reset states to be completely blank
    setComNroDoc('');
    setComDesc('');
    setComRut('');
    setComNombre('');
    setComMontoDocumento('');
    setComMontoNeto('');
    setComFechaDoc('');
    setComFechaPago('');
    setComAsocDoc('');
    setComRespaldoUrl('');
    setComRespaldoName('');
    setComMedioPago('Transferencia');
    setComCuentaOrigen('');
    setComFolioNotaCredito('');
    setComFolioFacturaOrigen('');
    setComReferencia('');
    setComIsMultiplePagos(false);
    setComPagos([]);
    setComGastoNoRendibleSupereduc(false);
    setComContratoUrl('');
    setComContratoName('');
    setComOtroUrl('');
    setComOtroName('');
    setIsProrated(false);
    setSplits([]);
    setComPrioritario(false);
    setComConAlerta(false);
    setComAlertaDetalle('');

    await triggerAutoSaveProvider(comRut, comNombre);
    if (finalCuentaOrigen) {
      await triggerAutoSaveBankAccount(finalCuentaOrigen);
    }
    if (comIsMultiplePagos) {
      for (const p of comPagos) {
        if (p.cuentaOrigen) {
          await triggerAutoSaveBankAccount(p.cuentaOrigen);
        }
      }
    }
    for (const record of newRecords) {
      await saveDocument('school_rend_compras_v3', record.id, record);
    }
  };

  const handleAutoAdjustLastSplit = () => {
    if (splits.length === 0 || !comMontoDocumento) {
      showAlert("Ingrese un monto total de documento y agregue al menos un prorrateo.", "warning");
      return;
    }
    const totalGasto = Number(comMontoDocumento);
    const sumOfOthers = splits.slice(0, -1).reduce((acc, curr) => acc + curr.montoGasto, 0);
    const missingGasto = totalGasto - sumOfOthers;
    
    if (missingGasto <= 0) {
      showAlert("El monto de los otros elementos ya supera o iguala al total.", "warning");
      return;
    }
    
    const copy = [...splits];
    const lastIdx = copy.length - 1;
    copy[lastIdx].montoGasto = missingGasto;
    copy[lastIdx].montoNeto = Math.round(missingGasto / 1.19);
    setSplits(copy);
    showAlert("Último elemento de prorrateo ajustado con éxito para cuadrar el total.", "success");
  };

  const deleteIngreso = async (id: string) => {
    if (isReadOnly) {
      showAlert('El periodo está cerrado o no existe. No se pueden realizar modificaciones.', 'warning');
      return;
    }
    setIngresos(ingresos.filter(i => i.id !== id));
    await deleteDocument('school_rend_ingresos_v2', id);
    showAlert("Registro eliminado de ingresos.", "info");
  };

  const deleteRemuneracion = async (id: string) => {
    if (isReadOnly) {
      showAlert('El periodo está cerrado o no existe. No se pueden realizar modificaciones.', 'warning');
      return;
    }
    setRemuneraciones(remuneraciones.filter(r => r.id !== id));
    await deleteDocument('school_rend_remu_v2', id);
    showAlert("Registro eliminado de remuneraciones.", "info");
  };

  const deleteHonorario = async (id: string) => {
    if (isReadOnly) {
      showAlert('El periodo está cerrado o no existe. No se pueden realizar modificaciones.', 'warning');
      return;
    }
    setHonorarios(honorarios.filter(h => h.id !== id));
    await deleteDocument('school_rend_hono_v2', id);
    showAlert("Registro eliminado de honorarios.", "info");
  };

  const deleteCompra = async (id: string) => {
    if (isReadOnly) {
      showAlert('El periodo está cerrado o no existe. No se pueden realizar modificaciones.', 'warning');
      return;
    }
    setCompras(compras.filter(c => c.id !== id));
    await deleteDocument('school_rend_compras_v3', id);
    showAlert("Registro de compra eliminado.", "info");
  };

  const startEditIngreso = (item: RecordIngreso) => {
    setEditingIngresoId(item.id);
    setIngRbd(item.rbd);
    setIngSubvencion(item.subvencion);
    setIngCodigo(item.codigoCuenta);
    setIngTipoDoc(item.tipoDocumento);
    setIngNroDoc(item.nroDocumento);
    setIngFechaDoc(item.fechaDocumento);
    setIngFechaIng(item.fechaIngreso);
    setIngDesc(item.descripcionIngreso);
    setIngMonto(item.montoIngreso);
    setIngRespaldoUrl(item.respaldoUrl || '');
    setIngRespaldoName(item.respaldoNombre || '');
    setIngPrioritario(item.prioritario || false);
    setIngConAlerta(item.conAlerta || false);
    setIngAlertaDetalle(item.alertaDetalle || '');
    setShowAddIngreso(true);
  };

  const startEditRemuneracion = (item: RecordRemuneracion) => {
    setEditingRemuId(item.id);
    setRemRbd(item.rbd);
    setRemSubvencion(item.subvencion);
    setRemCodigo(item.codigoCuenta);
    setRemTipoDoc(item.tipoDocumento);
    setRemNroDoc(item.nroDocumento);
    setRemFechaDoc(item.fechaDocumento);
    setRemFechaPago(item.fechaPago);
    setRemDesc(item.descripcionGasto);
    setRemRut(item.rutProveedor);
    setRemNombre(item.nombreProveedor);
    setRemMonto(item.montoGasto);
    setRemDocOrig(item.documentoOriginal as 'SI' | 'NO');
    setRemRespaldoUrl(item.respaldoUrl || '');
    setRemRespaldoName(item.respaldoNombre || '');
    setRemMedioPago(item.medioPago || 'Transferencia');
    setRemCuentaOrigen(item.cuentaOrigen || '');
    setRemFolioNotaCredito(item.folioNotaCredito || '');
    setRemFolioFacturaOrigen(item.folioFacturaOrigen || '');
    setRemReferencia(item.referencia || '');
    setRemIsMultiplePagos(item.isMultiplePagos || false);
    setRemPagos(item.pagos || []);
    setRemGastoNoRendibleSupereduc(item.gastoNoRendibleSupereduc || false);
    setRemContratoUrl(item.contratoUrl || '');
    setRemContratoName(item.contratoNombre || '');
    setRemOtroUrl(item.otroDocumentoUrl || '');
    setRemOtroName(item.otroDocumentoNombre || '');
    setRemPrioritario(item.prioritario || false);
    setRemConAlerta(item.conAlerta || false);
    setRemAlertaDetalle(item.alertaDetalle || '');
    setShowAddRemu(true);
  };

  const startEditHonorario = (item: RecordHonorario) => {
    setEditingHonoId(item.id);
    setHonoRbd(item.rbd);
    setHonoSubvencion(item.subvencion);
    setHonoCodigo(item.codigoCuenta);
    setHonoTipoDoc(item.tipoDocumento);
    setHonoNroDoc(item.nroDocumento);
    setHonoFechaDoc(item.fechaDocumento);
    setHonoFechaPago(item.fechaPago);
    setHonoDesc(item.descripcionGasto);
    setHonoRut(item.rutProveedor);
    setHonoName(item.nombreProveedor);
    setHonoMonto(item.montoGasto);
    
    // Set amounts with legacy fallback
    const retiene = item.retieneImpuesto || 'emisor';
    setHonRetieneImpuesto(retiene);
    const rate = item.tasaImpuesto !== undefined ? item.tasaImpuesto : 13.75;
    setHonTaxRate(rate);
    const standardRates = [13.75, 14.5, 15.25, 10];
    setIsCustomTaxRate(!standardRates.includes(rate));

    if (item.montoBruto !== undefined && item.montoBruto > 0) {
      setHonMontoBruto(item.montoBruto);
      setHonMontoImpuesto(item.montoImpuesto || 0);
      setHonMontoNeto(item.montoNeto || 0);
    } else {
      const total = item.montoGasto || 0;
      if (retiene === 'receptor') {
        const bruto = Math.round(total / (1 - (rate / 100)));
        const impuesto = bruto - total;
        setHonMontoBruto(bruto);
        setHonMontoImpuesto(impuesto);
        setHonMontoNeto(total);
      } else {
        const impuesto = Math.round(total * (rate / 100));
        const neto = total - impuesto;
        setHonMontoBruto(total);
        setHonMontoImpuesto(impuesto);
        setHonMontoNeto(neto);
      }
    }

    setHonoDocOrig(item.documentoOriginal as 'SI' | 'NO');
    setHonRespaldoUrl(item.respaldoUrl || '');
    setHonRespaldoName(item.respaldoNombre || '');
    setHonMedioPago(item.medioPago || 'Transferencia');
    setHonCuentaOrigen(item.cuentaOrigen || '');
    setHonFolioNotaCredito(item.folioNotaCredito || '');
    setHonFolioFacturaOrigen(item.folioFacturaOrigen || '');
    setHonReferencia(item.referencia || '');
    setHonIsMultiplePagos(item.isMultiplePagos || false);
    setHonPagos(item.pagos || []);
    setHonGastoNoRendibleSupereduc(item.gastoNoRendibleSupereduc || false);
    setHonContratoUrl(item.contratoUrl || '');
    setHonContratoName(item.contratoNombre || '');
    setHonOtroUrl(item.otroDocumentoUrl || '');
    setHonOtroName(item.otroDocumentoNombre || '');
    setHonPrioritario(item.prioritario || false);
    setHonConAlerta(item.conAlerta || false);
    setHonAlertaDetalle(item.alertaDetalle || '');
    setHonAsociadoContrato(item.asociadoContrato || false);
    setHonContratoNombreAsociado(item.contratoNombreAsociado || '');
    setHonTipoPagoContrato(item.tipoPagoContrato || 'Mensualidad');
    setHonDetallePagoContrato(item.detallePagoContrato || '');
    setShowAddHono(true);
  };

  const startEditCompra = (item: RecordCompra) => {
    setEditingCompraId(item.id);
    setComRbd(item.rbd);
    setComSubvencion(item.subvencion);
    setComCodigo(item.codigoCuenta);
    setComTipoDoc(item.tipoDocumento);
    setComNroDoc(item.nroDocumento);
    setComFechaDoc(item.fechaDocumento);
    setComFechaPago(item.fechaPago);
    setComDesc(item.descripcionGasto);
    setComRut(item.rutProveedor);
    setComNombre(item.nombreProveedor);
    setComMontoDocumento(item.montoDocumento);
    if (item.splits && item.splits[0]) {
      setComMontoNeto(item.splits[0].montoNeto);
    } else {
      setComMontoNeto(Math.round(item.montoDocumento / 1.19));
    }
    setComAsocDoc(item.documentoAsociado || '');
    setComRespaldoUrl(item.respaldoUrl || '');
    setComRespaldoName(item.respaldoNombre || '');
    setComMedioPago(item.medioPago || 'Transferencia');
    setComCuentaOrigen(item.cuentaOrigen || '');
    setComFolioNotaCredito(item.folioNotaCredito || '');
    setComFolioFacturaOrigen(item.folioFacturaOrigen || '');
    setComReferencia(item.referencia || '');
    setComIsMultiplePagos(item.isMultiplePagos || false);
    setComPagos(item.pagos || []);
    setComGastoNoRendibleSupereduc(item.gastoNoRendibleSupereduc || false);
    setComContratoUrl(item.contratoUrl || '');
    setComContratoName(item.contratoNombre || '');
    setComOtroUrl(item.otroDocumentoUrl || '');
    setComOtroName(item.otroDocumentoNombre || '');
    setIsProrated(item.isProrated || false);
    setSplits(item.splits || []);
    setComPrioritario(item.prioritario || false);
    setComConAlerta(item.conAlerta || false);
    setComAlertaDetalle(item.alertaDetalle || '');
    setShowAddCompra(true);
  };

  // CSV Generator depending on selection & scope
  const downloadCsv = (bookType: 'ingresos' | 'remuneraciones' | 'honorarios' | 'compras', scope: 'RBD' | 'AC') => {
    let csvContent = "";
    
    if (bookType === 'ingresos') {
      // Header: RBD;Subvencion;Codigo Cuenta;Tipo de Documento;Nro Documento;Fecha Documento;Fecha Ingreso;Descripcion Ingreso;Monto Ingreso
      csvContent += "RBD;Subvencion;Codigo Cuenta;Tipo de Documento;Nro Documento;Fecha Documento;Fecha Ingreso;Descripcion Ingreso;Monto Ingreso\n";
      
      const filtered = ingresos.filter(i => {
        const cc = centroCostos.find(c => c.code === i.rbd);
        const isAc = cc ? cc.ambito === 'AC' : i.rbd === 'AC' || i.rbd === 'Administración Central';
        return scope === 'AC' ? isAc : !isAc;
      });

      filtered.forEach(i => {
        csvContent += `${i.rbd};${i.subvencion};${i.codigoCuenta};${i.tipoDocumento};${i.nroDocumento};${i.fechaDocumento};${i.fechaIngreso};${i.descripcionIngreso};${i.montoIngreso}\n`;
      });
    } 
    else if (bookType === 'remuneraciones') {
      // Header: RBD;Subvencion;Codigo Cuenta;Tipo de Documento;Nro Documento;Fecha Documento;Fecha Pago;Descripcion Gasto;Rut Proveedor;Nombre Proveedor;Monto Gasto;Monto Documento;Documento Original
      csvContent += "RBD;Subvencion;Codigo Cuenta;Tipo de Documento;Nro Documento;Fecha Documento;Fecha Pago;Descripcion Gasto;Rut Proveedor;Nombre Proveedor;Monto Gasto;Monto Documento;Documento Original\n";
      
      const filtered = remuneraciones.filter(r => {
        const cc = centroCostos.find(c => c.code === r.rbd);
        const isAc = cc ? cc.ambito === 'AC' : r.rbd === 'AC' || r.rbd === 'Administración Central';
        return scope === 'AC' ? isAc : !isAc;
      });

      filtered.forEach(r => {
        csvContent += `${r.rbd};${r.subvencion};${r.codigoCuenta};${r.tipoDocumento};${r.nroDocumento};${r.fechaDocumento};${r.fechaPago};${r.descripcionGasto};${r.rutProveedor};${r.nombreProveedor};${r.montoGasto};${r.montoDocumento};${r.documentoOriginal}\n`;
      });
    }
    else if (bookType === 'honorarios') {
      // Honorarios also fits the Gastos/Remuneracion pattern with the document original field
      csvContent += "RBD;Subvencion;Codigo Cuenta;Tipo de Documento;Nro Documento;Fecha Documento;Fecha Pago;Descripcion Gasto;Rut Proveedor;Nombre Proveedor;Monto Gasto;Monto Documento;Documento Original\n";
      
      const filtered = honorarios.filter(h => {
        const cc = centroCostos.find(c => c.code === h.rbd);
        const isAc = cc ? cc.ambito === 'AC' : h.rbd === 'AC' || h.rbd === 'Administración Central';
        return scope === 'AC' ? isAc : !isAc;
      });

      filtered.forEach(h => {
        csvContent += `${h.rbd};${h.subvencion};${h.codigoCuenta};${h.tipoDocumento};${h.nroDocumento};${h.fechaDocumento};${h.fechaPago};${h.descripcionGasto};${h.rutProveedor};${h.nombreProveedor};${h.montoGasto};${h.montoDocumento};${h.documentoOriginal}\n`;
      });
    }
    else if (bookType === 'compras') {
      // Header: RBD;Subvencion;Codigo Cuenta;Tipo de Documento;Nro Documento;Fecha Documento;Fecha Pago;Descripcion Gasto;Rut Proveedor;Nombre Proveedor;Monto Gasto;Monto Documento
      // If prorated, generate one row for each split segment as required!
      csvContent += "RBD;Subvencion;Codigo Cuenta;Tipo de Documento;Nro Documento;Fecha Documento;Fecha Pago;Descripcion Gasto;Rut Proveedor;Nombre Proveedor;Monto Gasto;Monto Documento\n";
      
      const filtered = compras.filter(c => {
        const cc = centroCostos.find(c => c.code === c.rbd);
        const isAc = cc ? cc.ambito === 'AC' : c.rbd === 'AC' || c.rbd === 'Administración Central';
        return scope === 'AC' ? isAc : !isAc;
      });

      filtered.forEach(c => {
        if (c.isProrated && c.splits && c.splits.length > 0) {
          c.splits.forEach(split => {
            csvContent += `${c.rbd};${c.subvencion};${split.codigoCuenta};${c.tipoDocumento};${c.nroDocumento};${c.fechaDocumento};${c.fechaPago};${split.descripcionGasto};${c.rutProveedor};${c.nombreProveedor};${split.montoGasto};${c.montoDocumento}\n`;
          });
        } else {
          csvContent += `${c.rbd};${c.subvencion};${c.codigoCuenta};${c.tipoDocumento};${c.nroDocumento};${c.fechaDocumento};${c.fechaPago};${c.descripcionGasto};${c.rutProveedor};${c.nombreProveedor};${c.montoGasto};${c.montoDocumento}\n`;
        }
      });
    }

    // Trigger file download
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `Libro_${bookType}_${scope}_${new Date().getFullYear()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showAlert(`Archivo CSV de ${bookType} (${scope}) descargado exitosamente.`, "success");
  };

  // Landscape PDF Generator depending on selection & applied filters
  const printLandscapePDF = (bookType: 'ingresos' | 'remuneraciones' | 'honorarios' | 'compras') => {
    // 1. Initialize jsPDF in Landscape orientation
    const doc = new jsPDF({
      orientation: 'landscape',
      unit: 'mm',
      format: 'a4'
    });

    const timestamp = new Date().toLocaleString('es-CL');
    const isRbdAll = selectedRbdFilter === 'ALL';
    const scopeText = isRbdAll ? 'Todos los RBD y Adm. Central' : `RBD / Ámbito: ${selectedRbdFilter}`;

    // 2. Identify the active list and set properties
    let listToPrint: any[] = [];
    let title = "";
    let headers: string[][] = [];
    let body: any[][] = [];
    let primaryColor: [number, number, number] = [79, 70, 229]; // Indigo default

    if (bookType === 'ingresos') {
      listToPrint = filteredIngresos;
      title = "LIBRO DE INGRESOS PERCIBIDOS - RENDICIÓN DE CUENTAS";
      primaryColor = [16, 185, 129]; // Emerald
      headers = [["RBD", "Subvención", "Cta. Contable", "Tipo Doc", "N° Doc", "Fecha Doc", "Fecha Ingreso", "Glosa / Detalle", "Monto Ingreso"]];
      body = listToPrint.map(i => [
        i.rbd,
        i.subvencion,
        i.codigoCuenta,
        i.tipoDocumento,
        i.nroDocumento,
        i.fechaDocumento || '-',
        i.fechaIngreso || '-',
        i.descripcionIngreso || '',
        formatMoney(i.montoIngreso)
      ]);
    } 
    else if (bookType === 'remuneraciones') {
      listToPrint = filteredRemuneraciones;
      title = "LIBRO DE REMUNERACIONES PERCIBIDAS - RENDICIÓN DE CUENTAS";
      primaryColor = [217, 119, 6]; // Amber
      headers = [["RBD", "Subvención", "Cta. Contable", "Tipo Doc", "N° Doc", "Fecha Doc", "Fecha Pago", "Proveedor / RUT", "Glosa / Concepto", "Medio Pago", "Orig.", "Monto Gasto"]];
      body = listToPrint.map(r => [
        r.rbd,
        r.subvencion,
        r.codigoCuenta,
        r.tipoDocumento,
        r.nroDocumento,
        r.fechaDocumento || '-',
        r.fechaPago || '-',
        `${r.nombreProveedor}\n${r.rutProveedor}`,
        r.descripcionGasto || '',
        r.medioPago || 'Efectivo',
        r.documentoOriginal || 'NO',
        formatMoney(r.montoGasto)
      ]);
    }
    else if (bookType === 'honorarios') {
      listToPrint = filteredHonorarios;
      title = "LIBRO DE HONORARIOS PERCIBIDOS - RENDICIÓN DE CUENTAS";
      primaryColor = [147, 51, 234]; // Purple
      headers = [["RBD", "Subvención", "Cta. Contable", "Tipo Doc", "N° Doc", "Fecha Doc", "Fecha Pago", "Profesional / RUT", "Glosa Servicio", "Medio Pago", "Retención", "Monto Gasto (Pago)"]];
      body = listToPrint.map(h => {
        const retiene = h.retieneImpuesto === 'receptor' ? 'RECEPTOR' : 'EMISOR';
        return [
          h.rbd,
          h.subvencion,
          h.codigoCuenta,
          h.tipoDocumento,
          h.nroDocumento,
          h.fechaDocumento || '-',
          h.fechaPago || '-',
          `${h.nombreProveedor}\n${h.rutProveedor}`,
          h.descripcionGasto || '',
          h.medioPago || 'Efectivo',
          retiene,
          formatMoney(h.montoGasto)
        ];
      });
    }
    else if (bookType === 'compras') {
      listToPrint = filteredCompras;
      title = "LIBRO DE COMPRAS Y PRORRATEOS - RENDICIÓN DE CUENTAS";
      primaryColor = [37, 99, 235]; // Blue
      headers = [["RBD", "Subvención", "Cta. Contable", "Tipo Doc", "N° Doc", "Fecha Doc", "Fecha Pago", "Proveedor / RUT", "Glosa / Concepto", "Medio Pago", "Monto Gasto", "Monto Doc"]];
      
      listToPrint.forEach(c => {
        if (c.isProrated && c.splits && c.splits.length > 0) {
          c.splits.forEach((split: any) => {
            body.push([
              c.rbd,
              split.subvencion || c.subvencion,
              split.codigoCuenta,
              c.tipoDocumento,
              c.nroDocumento,
              c.fechaDocumento || '-',
              c.fechaPago || '-',
              `${c.nombreProveedor}\n${c.rutProveedor}`,
              split.descripcionGasto || c.descripcionGasto,
              c.medioPago || 'Efectivo',
              formatMoney(split.montoGasto),
              formatMoney(c.montoDocumento)
            ]);
          });
        } else {
          body.push([
            c.rbd,
            c.subvencion,
            c.codigoCuenta,
            c.tipoDocumento,
            c.nroDocumento,
            c.fechaDocumento || '-',
            c.fechaPago || '-',
            `${c.nombreProveedor}\n${c.rutProveedor}`,
            c.descripcionGasto || '',
            c.medioPago || 'Efectivo',
            formatMoney(c.montoGasto),
            formatMoney(c.montoDocumento)
          ]);
        }
      });
    }

    // 3. Add Brand Title and Styling
    doc.setFillColor(248, 250, 252); // Soft light blue-gray background for header box
    doc.rect(10, 10, 277, 30, 'F');
    doc.setDrawColor(226, 232, 240);
    doc.rect(10, 10, 277, 30, 'D');

    // Title text
    doc.setFont("helvetica", "bold");
    doc.setFontSize(14);
    doc.setTextColor(30, 41, 59); // Slate-800
    doc.text(title, 14, 18);

    // Meta details
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(100, 116, 139); // Slate-500
    doc.text(`Ámbito / RBD: ${scopeText}   |   Fecha de Generación: ${timestamp}`, 14, 23);

    // Render Filters Box inside header
    const filtersUsed: string[] = [];
    if (bookType === 'ingresos') {
      if (filterSubvencionIng !== 'ALL') filtersUsed.push(`Subvención: ${filterSubvencionIng}`);
      if (filterPlanCuentaIng !== 'ALL') filtersUsed.push(`Cuenta: ${filterPlanCuentaIng}`);
      if (filterTipoDocIng !== 'ALL') filtersUsed.push(`Tipo Doc: ${filterTipoDocIng}`);
    } else if (bookType === 'remuneraciones') {
      if (filterSubvencionRem !== 'ALL') filtersUsed.push(`Subvención: ${filterSubvencionRem}`);
      if (filterPlanCuentaRem !== 'ALL') filtersUsed.push(`Cuenta: ${filterPlanCuentaRem}`);
      if (filterTipoDocRem !== 'ALL') filtersUsed.push(`Tipo Doc: ${filterTipoDocRem}`);
      if (filterMedioPagoRem !== 'ALL') filtersUsed.push(`Medio de Pago: ${filterMedioPagoRem}`);
      if (filterPersonalRem !== 'ALL') filtersUsed.push(`Personal: ${filterPersonalRem}`);
    } else if (bookType === 'honorarios') {
      if (filterSubvencionHon !== 'ALL') filtersUsed.push(`Subvención: ${filterSubvencionHon}`);
      if (filterPlanCuentaHon !== 'ALL') filtersUsed.push(`Cuenta: ${filterPlanCuentaHon}`);
      if (filterTipoDocHon !== 'ALL') filtersUsed.push(`Tipo Doc: ${filterTipoDocHon}`);
      if (filterMedioPagoHon !== 'ALL') filtersUsed.push(`Medio de Pago: ${filterMedioPagoHon}`);
      if (filterProfesionalHon !== 'ALL') filtersUsed.push(`Profesional: ${filterProfesionalHon}`);
    } else if (bookType === 'compras') {
      if (filterSubvencionCom !== 'ALL') filtersUsed.push(`Subvención: ${filterSubvencionCom}`);
      if (filterPlanCuentaCom !== 'ALL') filtersUsed.push(`Cuenta: ${filterPlanCuentaCom}`);
      if (filterTipoDocCom !== 'ALL') filtersUsed.push(`Tipo Doc: ${filterTipoDocCom}`);
      if (filterMedioPagoCom !== 'ALL') filtersUsed.push(`Medio de Pago: ${filterMedioPagoCom}`);
      if (filterProveedorCom !== 'ALL') filtersUsed.push(`Proveedor: ${filterProveedorCom}`);
    }

    const filterString = filtersUsed.length > 0 
      ? `Filtros Aplicados: ${filtersUsed.join("  |  ")}`
      : "Filtros Aplicados: Ninguno (Mostrando todos los registros del RBD)";

    doc.setFont("helvetica", "bold");
    doc.setTextColor(79, 70, 229); // Indigo
    doc.text(filterString, 14, 28);
    
    // Summary values
    let totalMontoText = "";
    if (bookType === 'ingresos') {
      const total = listToPrint.reduce((acc, i) => acc + i.montoIngreso, 0);
      totalMontoText = `Total Ingresos: ${formatMoney(total)}   |   Registros: ${listToPrint.length}`;
    } else {
      const total = listToPrint.reduce((acc, x) => acc + x.montoGasto, 0);
      totalMontoText = `Total Gasto: ${formatMoney(total)}   |   Registros: ${listToPrint.length}`;
    }
    doc.setFont("helvetica", "bold");
    doc.setTextColor(30, 41, 59);
    doc.text(totalMontoText, 14, 33);

    // 4. Generate AutoTable with beautiful landscape layout
    autoTable(doc, {
      startY: 45,
      head: headers,
      body: body,
      theme: 'striped',
      headStyles: {
        fillColor: primaryColor,
        textColor: [255, 255, 255],
        fontSize: 8.5,
        fontStyle: 'bold',
        halign: 'left',
        cellPadding: 2.5
      },
      bodyStyles: {
        fontSize: 8,
        textColor: [51, 65, 85],
        cellPadding: 2.5
      },
      alternateRowStyles: {
        fillColor: [250, 251, 252]
      },
      columnStyles: {
        // Right align monetary amounts
        [headers[0].length - 1]: { halign: 'right', fontStyle: 'bold' },
        // If compras, second to last is split amount, also right align
        ...(bookType === 'compras' ? { [headers[0].length - 2]: { halign: 'right' } } : {})
      },
      margin: { left: 10, right: 10 },
      didDrawPage: (data) => {
        // Footer: Page number
        const pageCount = (doc as any).internal.getNumberOfPages();
        doc.setFont("helvetica", "normal");
        doc.setFontSize(8);
        doc.setTextColor(148, 163, 184); // Slate-400
        doc.text(
          `Página ${data.pageNumber} de ${pageCount}`,
          data.settings.margin.left,
          doc.internal.pageSize.height - 10
        );
        doc.text(
          "Generado de forma segura por el Sistema Unificado de Rendición de Cuentas Escolar",
          doc.internal.pageSize.width - 120,
          doc.internal.pageSize.height - 10
        );
      }
    });

    // 5. Save safe PDF download
    const filename = `Reporte_${bookType}_${selectedRbdFilter}_${new Date().toISOString().slice(0, 10)}.pdf`;
    doc.save(filename);
    showAlert(`Reporte PDF en orientación horizontal generado y descargado exitosamente.`, "success");
  };

  // Match suggestions for Rut auto-fill
  const selectSuggestedProvider = (prov: Proveedor, formType: 'remu' | 'hono' | 'comp') => {
    if (formType === 'remu') {
      setRemRut(prov.rut);
      setRemNombre(prov.name);
    } else if (formType === 'hono') {
      setHonoRut(prov.rut);
      setHonoName(prov.name);
    } else if (formType === 'comp') {
      setComRut(prov.rut);
      setComNombre(prov.name);
    }
  };

  // Filter plan de cuentas based on tab and search query
  const filteredPlanCuentas = allPlanCuentas.filter(pc => {
    const matchesSearch = pc.code.includes(planSearch) || pc.name.toLowerCase().includes(planSearch.toLowerCase());
    return matchesSearch;
  });

  // Filters state helper
  const filterByRbdScope = (rbdVal: string) => {
    if (selectedRbdFilter === 'ALL') return true;
    if (selectedRbdFilter === 'RBD') {
      const cc = centroCostos.find(c => c.code === rbdVal);
      return cc ? cc.ambito === 'RBD' : rbdVal !== 'AC' && rbdVal !== 'Administración Central';
    }
    if (selectedRbdFilter === 'AC') {
      const cc = centroCostos.find(c => c.code === rbdVal);
      return cc ? cc.ambito === 'AC' : rbdVal === 'AC' || rbdVal === 'Administración Central';
    }
    return rbdVal === selectedRbdFilter;
  };

  // ------------------------------------------------------------
  // Dynamically Filter Book Records Based on Active Filter States
  // ------------------------------------------------------------

  const filteredIngresos = useMemo(() => {
    return ingresos.filter(i => {
      // 1. RBD Scope Filter
      if (!filterByRbdScope(i.rbd)) return false;
      
      // 2. Subvencion Filter
      if (filterSubvencionIng !== 'ALL' && i.subvencion !== filterSubvencionIng) return false;
      
      // 3. Plan Cuenta Filter
      if (filterPlanCuentaIng !== 'ALL' && i.codigoCuenta !== filterPlanCuentaIng) return false;
      
      // 4. Tipo Documento Filter
      if (filterTipoDocIng !== 'ALL' && i.tipoDocumento !== filterTipoDocIng) return false;
      
      return true;
    });
  }, [ingresos, selectedRbdFilter, filterSubvencionIng, filterPlanCuentaIng, filterTipoDocIng, centroCostos]);

  const filteredRemuneraciones = useMemo(() => {
    return remuneraciones.filter(r => {
      // 1. RBD Scope Filter
      if (!filterByRbdScope(r.rbd)) return false;
      
      // 2. Subvencion Filter
      if (filterSubvencionRem !== 'ALL' && r.subvencion !== filterSubvencionRem) return false;
      
      // 3. Plan Cuenta Filter
      if (filterPlanCuentaRem !== 'ALL' && r.codigoCuenta !== filterPlanCuentaRem) return false;
      
      // 4. Medio Pago Filter
      if (filterMedioPagoRem !== 'ALL') {
        const hasMatch = ((r.medioPago || 'Efectivo') === filterMedioPagoRem) || 
          (r.isMultiplePagos === true && Array.isArray(r.pagos) && r.pagos.some(p => p.medioPago === filterMedioPagoRem));
        if (!hasMatch) return false;
      }
      
      // 5. Personal / Trabajador Filter
      if (filterPersonalRem !== 'ALL' && r.nombreProveedor !== filterPersonalRem) return false;
      
      // 6. Tipo Documento Filter
      if (filterTipoDocRem !== 'ALL' && r.tipoDocumento !== filterTipoDocRem) return false;
      
      return true;
    });
  }, [remuneraciones, selectedRbdFilter, filterSubvencionRem, filterPlanCuentaRem, filterMedioPagoRem, filterPersonalRem, filterTipoDocRem, centroCostos]);

  const filteredHonorarios = useMemo(() => {
    return honorarios.filter(h => {
      // 1. RBD Scope Filter
      if (!filterByRbdScope(h.rbd)) return false;
      
      // 2. Subvencion Filter
      if (filterSubvencionHon !== 'ALL' && h.subvencion !== filterSubvencionHon) return false;
      
      // 3. Plan Cuenta Filter
      if (filterPlanCuentaHon !== 'ALL' && h.codigoCuenta !== filterPlanCuentaHon) return false;
      
      // 4. Medio Pago Filter
      if (filterMedioPagoHon !== 'ALL') {
        const hasMatch = ((h.medioPago || 'Efectivo') === filterMedioPagoHon) || 
          (h.isMultiplePagos === true && Array.isArray(h.pagos) && h.pagos.some(p => p.medioPago === filterMedioPagoHon));
        if (!hasMatch) return false;
      }
      
      // 5. Profesional / Prestador Filter
      if (filterProfesionalHon !== 'ALL' && h.nombreProveedor !== filterProfesionalHon) return false;
      
      // 6. Tipo Documento Filter
      if (filterTipoDocHon !== 'ALL' && h.tipoDocumento !== filterTipoDocHon) return false;
      
      return true;
    });
  }, [honorarios, selectedRbdFilter, filterSubvencionHon, filterPlanCuentaHon, filterMedioPagoHon, filterProfesionalHon, filterTipoDocHon, centroCostos]);

  const filteredCompras = useMemo(() => {
    return compras.filter(c => {
      // 1. RBD Scope Filter
      if (!filterByRbdScope(c.rbd)) return false;
      
      // 2. Subvencion Filter
      if (filterSubvencionCom !== 'ALL' && c.subvencion !== filterSubvencionCom) return false;
      
      // 3. Plan Cuenta Filter
      if (filterPlanCuentaCom !== 'ALL' && c.codigoCuenta !== filterPlanCuentaCom) return false;
      
      // 4. Medio Pago Filter
      if (filterMedioPagoCom !== 'ALL') {
        const hasMatch = ((c.medioPago || 'Efectivo') === filterMedioPagoCom) || 
          (c.isMultiplePagos === true && Array.isArray(c.pagos) && c.pagos.some(p => p.medioPago === filterMedioPagoCom));
        if (!hasMatch) return false;
      }
      
      // 5. Proveedor Filter
      if (filterProveedorCom !== 'ALL' && c.nombreProveedor !== filterProveedorCom) return false;
      
      // 6. Tipo Documento Filter
      if (filterTipoDocCom !== 'ALL' && c.tipoDocumento !== filterTipoDocCom) return false;
      
      return true;
    });
  }, [compras, selectedRbdFilter, filterSubvencionCom, filterPlanCuentaCom, filterMedioPagoCom, filterProveedorCom, filterTipoDocCom, centroCostos]);

  // Compute unique values available for each filter dropdown based on actual list entries per tab
  const ingresosFilterOptions = useMemo(() => {
    const items = ingresos.filter(i => filterByRbdScope(i.rbd));
    const subvencionesSet = new Set<string>();
    const planCuentasSet = new Set<string>();
    const tipoDocSet = new Set<string>();
    items.forEach(item => {
      if (item.subvencion) subvencionesSet.add(item.subvencion);
      if (item.codigoCuenta) planCuentasSet.add(item.codigoCuenta);
      if (item.tipoDocumento) tipoDocSet.add(item.tipoDocumento);
    });
    return {
      subvenciones: Array.from(subvencionesSet).sort(),
      planCuentas: Array.from(planCuentasSet).sort(),
      tiposDoc: Array.from(tipoDocSet).sort()
    };
  }, [ingresos, selectedRbdFilter, centroCostos]);

  const remuneracionesFilterOptions = useMemo(() => {
    const items = remuneraciones.filter(r => filterByRbdScope(r.rbd));
    const subvencionesSet = new Set<string>();
    const planCuentasSet = new Set<string>();
    const medioPagoSet = new Set<string>();
    const personalSet = new Set<string>();
    const tipoDocSet = new Set<string>();
    items.forEach(item => {
      if (item.subvencion) subvencionesSet.add(item.subvencion);
      if (item.codigoCuenta) planCuentasSet.add(item.codigoCuenta);
      if (item.isMultiplePagos === true && Array.isArray(item.pagos) && item.pagos.length > 0) {
        item.pagos.forEach(p => {
          if (p.medioPago) medioPagoSet.add(p.medioPago);
        });
      } else {
        if (item.medioPago) medioPagoSet.add(item.medioPago);
        else medioPagoSet.add('Efectivo');
      }
      if (item.nombreProveedor) personalSet.add(item.nombreProveedor);
      if (item.tipoDocumento) tipoDocSet.add(item.tipoDocumento);
    });
    return {
      subvenciones: Array.from(subvencionesSet).sort(),
      planCuentas: Array.from(planCuentasSet).sort(),
      mediosPago: Array.from(medioPagoSet).sort(),
      personal: Array.from(personalSet).sort(),
      tiposDoc: Array.from(tipoDocSet).sort()
    };
  }, [remuneraciones, selectedRbdFilter, centroCostos]);

  const honorariosFilterOptions = useMemo(() => {
    const items = honorarios.filter(h => filterByRbdScope(h.rbd));
    const subvencionesSet = new Set<string>();
    const planCuentasSet = new Set<string>();
    const medioPagoSet = new Set<string>();
    const profesionalSet = new Set<string>();
    const tipoDocSet = new Set<string>();
    items.forEach(item => {
      if (item.subvencion) subvencionesSet.add(item.subvencion);
      if (item.codigoCuenta) planCuentasSet.add(item.codigoCuenta);
      if (item.isMultiplePagos === true && Array.isArray(item.pagos) && item.pagos.length > 0) {
        item.pagos.forEach(p => {
          if (p.medioPago) medioPagoSet.add(p.medioPago);
        });
      } else {
        if (item.medioPago) medioPagoSet.add(item.medioPago);
        else medioPagoSet.add('Efectivo');
      }
      if (item.nombreProveedor) profesionalSet.add(item.nombreProveedor);
      if (item.tipoDocumento) tipoDocSet.add(item.tipoDocumento);
    });
    return {
      subvenciones: Array.from(subvencionesSet).sort(),
      planCuentas: Array.from(planCuentasSet).sort(),
      mediosPago: Array.from(medioPagoSet).sort(),
      profesionales: Array.from(profesionalSet).sort(),
      tiposDoc: Array.from(tipoDocSet).sort()
    };
  }, [honorarios, selectedRbdFilter, centroCostos]);

  const comprasFilterOptions = useMemo(() => {
    const items = compras.filter(c => filterByRbdScope(c.rbd));
    const subvencionesSet = new Set<string>();
    const planCuentasSet = new Set<string>();
    const medioPagoSet = new Set<string>();
    const proveedorSet = new Set<string>();
    const tipoDocSet = new Set<string>();
    items.forEach(item => {
      if (item.subvencion) subvencionesSet.add(item.subvencion);
      if (item.codigoCuenta) planCuentasSet.add(item.codigoCuenta);
      if (item.isMultiplePagos === true && Array.isArray(item.pagos) && item.pagos.length > 0) {
        item.pagos.forEach(p => {
          if (p.medioPago) medioPagoSet.add(p.medioPago);
        });
      } else {
        if (item.medioPago) medioPagoSet.add(item.medioPago);
        else medioPagoSet.add('Efectivo');
      }
      if (item.nombreProveedor) proveedorSet.add(item.nombreProveedor);
      if (item.tipoDocumento) tipoDocSet.add(item.tipoDocumento);
    });
    return {
      subvenciones: Array.from(subvencionesSet).sort(),
      planCuentas: Array.from(planCuentasSet).sort(),
      mediosPago: Array.from(medioPagoSet).sort(),
      proveedores: Array.from(proveedorSet).sort(),
      tiposDoc: Array.from(tipoDocSet).sort()
    };
  }, [compras, selectedRbdFilter, centroCostos]);

  // Exclusive Dashboard Memoized Statistics
  const dashboardStats = useMemo(() => {
    // Filter source lists based on RBD scope filter
    const dbIngresos = ingresos.filter(i => filterByRbdScope(i.rbd));
    const dbRemuneraciones = remuneraciones.filter(r => filterByRbdScope(r.rbd));
    const dbHonorarios = honorarios.filter(h => filterByRbdScope(h.rbd));
    const dbCompras = compras.filter(c => filterByRbdScope(c.rbd));

    // Calculate totals
    const totalIngresos = dbIngresos.reduce((acc, c) => acc + (c.montoIngreso || 0), 0);
    const totalRemu = dbRemuneraciones.reduce((acc, c) => acc + (c.montoGasto || 0), 0);
    const totalHon = dbHonorarios.reduce((acc, c) => acc + (c.montoGasto || 0), 0);
    const totalCom = dbCompras.reduce((acc, c) => acc + (c.montoGasto || 0), 0);
    const totalGastos = totalRemu + totalHon + totalCom;
    const balance = totalIngresos - totalGastos;

    const countIngresos = dbIngresos.length;
    const countRemu = dbRemuneraciones.length;
    const countHon = dbHonorarios.length;
    const countCom = dbCompras.length;
    const countTotal = countIngresos + countRemu + countHon + countCom;

    // 1. Grouping by Subvencion
    const subStatsMap: Record<string, { id: string; name: string; ingresos: number; gastos: number }> = {};
    
    // Initialize map with all available subventions
    allSubvenciones.forEach(s => {
      subStatsMap[s.id] = { id: s.id, name: s.name, ingresos: 0, gastos: 0 };
    });

    // Accumulate incomes
    dbIngresos.forEach(i => {
      const key = i.subvencion || 'General';
      if (!subStatsMap[key]) {
        subStatsMap[key] = { id: key, name: `Subvención ${key}`, ingresos: 0, gastos: 0 };
      }
      subStatsMap[key].ingresos += i.montoIngreso || 0;
    });

    // Accumulate expenses
    const addExpense = (sub: string, amount: number) => {
      const key = sub || 'General';
      if (!subStatsMap[key]) {
        subStatsMap[key] = { id: key, name: `Subvención ${key}`, ingresos: 0, gastos: 0 };
      }
      subStatsMap[key].gastos += amount;
    };
    dbRemuneraciones.forEach(r => addExpense(r.subvencion, r.montoGasto || 0));
    dbHonorarios.forEach(h => addExpense(h.subvencion, h.montoGasto || 0));
    dbCompras.forEach(c => addExpense(c.subvencion, c.montoGasto || 0));

    // Convert map to array, filtering out subventions that have absolutely no activity
    const subvencionesStats = Object.values(subStatsMap)
      .filter(item => item.ingresos > 0 || item.gastos > 0)
      .sort((a, b) => b.ingresos + b.gastos - (a.ingresos + a.gastos));

    // 2. Incomes by Account
    const incAccountMap: Record<string, { code: string; name: string; total: number; count: number }> = {};
    dbIngresos.forEach(i => {
      const code = i.codigoCuenta || 'Sin Cuenta';
      if (!incAccountMap[code]) {
        const pc = allPlanCuentas.find(p => p.code === code);
        incAccountMap[code] = { code, name: pc ? pc.name : 'Ingresos Varios', total: 0, count: 0 };
      }
      incAccountMap[code].total += i.montoIngreso || 0;
      incAccountMap[code].count += 1;
    });
    const ingresosByCuenta = Object.values(incAccountMap).sort((a, b) => b.total - a.total);

    // 3. Expenses by Account
    const expAccountMap: Record<string, { code: string; name: string; total: number; count: number; book: 'Remuneraciones' | 'Honorarios' | 'Compras' }> = {};
    dbRemuneraciones.forEach(r => {
      const code = r.codigoCuenta || 'Sin Cuenta';
      if (!expAccountMap[code]) {
        const pc = allPlanCuentas.find(p => p.code === code);
        expAccountMap[code] = { code, name: pc ? pc.name : 'Remuneraciones Personal', total: 0, count: 0, book: 'Remuneraciones' };
      }
      expAccountMap[code].total += r.montoGasto || 0;
      expAccountMap[code].count += 1;
    });
    dbHonorarios.forEach(h => {
      const code = h.codigoCuenta || 'Sin Cuenta';
      if (!expAccountMap[code]) {
        const pc = allPlanCuentas.find(p => p.code === code);
        expAccountMap[code] = { code, name: pc ? pc.name : 'Honorarios de Terceros', total: 0, count: 0, book: 'Honorarios' };
      }
      expAccountMap[code].total += h.montoGasto || 0;
      expAccountMap[code].count += 1;
    });
    dbCompras.forEach(c => {
      const code = c.codigoCuenta || 'Sin Cuenta';
      if (!expAccountMap[code]) {
        const pc = allPlanCuentas.find(p => p.code === code);
        expAccountMap[code] = { code, name: pc ? pc.name : 'Compras y Servicios', total: 0, count: 0, book: 'Compras' };
      }
      expAccountMap[code].total += c.montoGasto || 0;
      expAccountMap[code].count += 1;
    });
    const gastosByCuenta = Object.values(expAccountMap).sort((a, b) => b.total - a.total);

    // 4. Monthly/Periodic simulation or distribution by document type
    const docTypeMap: Record<string, { type: string; total: number; count: number }> = {};
    const registerDoc = (type: string, amount: number) => {
      const t = type || 'Otros';
      if (!docTypeMap[t]) docTypeMap[t] = { type: t, total: 0, count: 0 };
      docTypeMap[t].total += amount;
      docTypeMap[t].count += 1;
    };
    dbIngresos.forEach(i => registerDoc(i.tipoDocumento, i.montoIngreso));
    dbRemuneraciones.forEach(r => registerDoc(r.tipoDocumento, r.montoGasto));
    dbHonorarios.forEach(h => registerDoc(h.tipoDocumento, h.montoGasto));
    dbCompras.forEach(c => registerDoc(c.tipoDocumento, c.montoGasto));
    const docTypesStats = Object.values(docTypeMap).sort((a, b) => b.total - a.total);

    return {
      totalIngresos,
      totalRemu,
      totalHon,
      totalCom,
      totalGastos,
      balance,
      countIngresos,
      countRemu,
      countHon,
      countCom,
      countTotal,
      subvencionesStats,
      ingresosByCuenta,
      gastosByCuenta,
      docTypesStats
    };
  }, [ingresos, remuneraciones, honorarios, compras, selectedRbdFilter, allSubvenciones, allPlanCuentas, centroCostos]);

  return (
    <div className="space-y-6 text-slate-800" id="rendicion-cuentas-root">
      
      {/* HEADER BAR */}
      <div className="bg-slate-100 border border-violet-200 border-l-4 border-l-violet-600 rounded-2xl p-6 shadow-xs text-left">
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="bg-indigo-50 border border-indigo-200 text-indigo-700 text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full flex items-center gap-1">
                ✓ Superintendencia de Educación {selectedPeriod}
              </span>
              <span className="bg-amber-50 border border-amber-200 text-amber-800 text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full flex items-center gap-1">
                📅 Periodo Activo: {selectedPeriod}
              </span>
              <span className={`text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full flex items-center gap-1 ${
                isRendicionClosed 
                  ? 'bg-rose-50 border border-rose-200 text-rose-700' 
                  : isPeriodNonExistent 
                  ? 'bg-orange-50 border border-orange-200 text-orange-700' 
                  : 'bg-emerald-50 border border-emerald-200 text-emerald-700'
              }`}>
                {isRendicionClosed ? '🔒 Rendición Cerrada (Solo Lectura)' : isPeriodNonExistent ? '⚠️ No Existe (Solo Lectura / Vacío)' : '🔓 Rendición Abierta'}
              </span>
            </div>
            <h1 className="text-2xl font-black tracking-tight text-slate-900">
              💼 Módulo de Rendición de Cuentas (Supereduc / SISREC)
            </h1>
            <p className="text-xs text-slate-600 max-w-3xl leading-relaxed">
              Sistema unificado de conciliación bancaria y consistencia de egresos. Registre sus subvenciones SEP, PIE y Regular,
              genere archivos individuales para <strong>RBD (Establecimiento)</strong> y <strong>Administración Central (AC)</strong>, 
              utilice el prorrateo de compras y guarde proveedores automáticamente para agilizar sus auditorías ministeriales.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 bg-slate-50 p-3 rounded-xl border border-slate-200 text-xs">
            <div className="text-left shrink-0">
              <p className="text-[9px] text-slate-400 font-bold uppercase">Descarga de Libros Oficiales CSV</p>
              <div className="flex gap-2 mt-1">
                <div className="flex flex-col gap-1">
                  <span className="text-[9px] font-black text-indigo-700 uppercase">1. RBD</span>
                  <div className="flex gap-1">
                    <button onClick={() => downloadCsv('ingresos', 'RBD')} title="Ingresos" className="px-2 py-1 bg-white hover:bg-slate-100 border border-slate-250 rounded text-[9.5px] font-bold text-slate-700 cursor-pointer flex items-center gap-0.5"><Download className="w-2.5 h-2.5" /> ING</button>
                    <button onClick={() => downloadCsv('remuneraciones', 'RBD')} title="Remu" className="px-2 py-1 bg-white hover:bg-slate-100 border border-slate-250 rounded text-[9.5px] font-bold text-slate-700 cursor-pointer flex items-center gap-0.5"><Download className="w-2.5 h-2.5" /> REM</button>
                    <button onClick={() => downloadCsv('honorarios', 'RBD')} title="Hono" className="px-2 py-1 bg-white hover:bg-slate-100 border border-slate-250 rounded text-[9.5px] font-bold text-slate-700 cursor-pointer flex items-center gap-0.5"><Download className="w-2.5 h-2.5" /> HON</button>
                    <button onClick={() => downloadCsv('compras', 'RBD')} title="Compras" className="px-2 py-1 bg-white hover:bg-slate-100 border border-slate-250 rounded text-[9.5px] font-bold text-slate-700 cursor-pointer flex items-center gap-0.5"><Download className="w-2.5 h-2.5" /> COM</button>
                  </div>
                </div>
                
                <div className="w-px bg-slate-200 mx-1" />

                <div className="flex flex-col gap-1">
                  <span className="text-[9px] font-black text-emerald-700 uppercase">2. Adm. Central (AC)</span>
                  <div className="flex gap-1">
                    <button onClick={() => downloadCsv('ingresos', 'AC')} title="Ingresos" className="px-2 py-1 bg-white hover:bg-slate-100 border border-slate-250 rounded text-[9.5px] font-bold text-slate-700 cursor-pointer flex items-center gap-0.5"><Download className="w-2.5 h-2.5" /> ING</button>
                    <button onClick={() => downloadCsv('remuneraciones', 'AC')} title="Remu" className="px-2 py-1 bg-white hover:bg-slate-100 border border-slate-250 rounded text-[9.5px] font-bold text-slate-700 cursor-pointer flex items-center gap-0.5"><Download className="w-2.5 h-2.5" /> REM</button>
                    <button onClick={() => downloadCsv('honorarios', 'AC')} title="Hono" className="px-2 py-1 bg-white hover:bg-slate-100 border border-slate-250 rounded text-[9.5px] font-bold text-slate-700 cursor-pointer flex items-center gap-0.5"><Download className="w-2.5 h-2.5" /> HON</button>
                    <button onClick={() => downloadCsv('compras', 'AC')} title="Compras" className="px-2 py-1 bg-white hover:bg-slate-100 border border-slate-250 rounded text-[9.5px] font-bold text-slate-700 cursor-pointer flex items-center gap-0.5"><Download className="w-2.5 h-2.5" /> COM</button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Global Filter Bar */}
        <div className="border-t border-slate-150 mt-6 pt-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div className="flex flex-wrap gap-1">
            <button
              onClick={() => setActiveBookTab('dashboard')}
              className={`px-3 py-2 text-xs font-black rounded-lg transition-all flex items-center gap-1.5 border ${
                activeBookTab === 'dashboard' 
                  ? 'bg-rose-600 text-white border-rose-600 shadow-[0_2px_8px_-1px_rgba(225,29,72,0.3)]' 
                  : 'bg-white text-rose-800 border-rose-200 hover:bg-rose-50/50'
              }`}
            >
              <LayoutDashboard className="w-3.5 h-3.5" /> 📊 Dashboard & Estadísticas
            </button>
            <button
              onClick={() => setActiveBookTab('ingresos')}
              className={`px-3 py-2 text-xs font-black rounded-lg transition-all flex items-center gap-1.5 border ${
                activeBookTab === 'ingresos' 
                  ? 'bg-emerald-600 text-white border-emerald-600 shadow-[0_2px_8px_-1px_rgba(16,185,129,0.3)]' 
                  : 'bg-white text-emerald-800 border-emerald-200 hover:bg-emerald-50/50'
              }`}
            >
              <DollarSign className="w-3.5 h-3.5" /> 1. Ingresos Percibidos
            </button>
            <button
              onClick={() => setActiveBookTab('remuneraciones')}
              className={`px-3 py-2 text-xs font-black rounded-lg transition-all flex items-center gap-1.5 border ${
                activeBookTab === 'remuneraciones' 
                  ? 'bg-amber-600 text-white border-amber-600 shadow-[0_2px_8px_-1px_rgba(245,158,11,0.3)]' 
                  : 'bg-white text-amber-800 border-amber-200 hover:bg-amber-50/50'
              }`}
            >
              <Users className="w-3.5 h-3.5" /> 2. Remuneraciones Percibidas
            </button>
            <button
              onClick={() => setActiveBookTab('honorarios')}
              className={`px-3 py-2 text-xs font-black rounded-lg transition-all flex items-center gap-1.5 border ${
                activeBookTab === 'honorarios' 
                  ? 'bg-purple-600 text-white border-purple-600 shadow-[0_2px_8px_-1px_rgba(139,92,246,0.3)]' 
                  : 'bg-white text-purple-800 border-purple-200 hover:bg-purple-50/50'
              }`}
            >
              <FileCheck className="w-3.5 h-3.5" /> 3. Honorarios Percibidos
            </button>
            <button
              onClick={() => setActiveBookTab('compras')}
              className={`px-3 py-2 text-xs font-black rounded-lg transition-all flex items-center gap-1.5 border ${
                activeBookTab === 'compras' 
                  ? 'bg-blue-600 text-white border-blue-600 shadow-[0_2px_8px_-1px_rgba(59,130,246,0.3)]' 
                  : 'bg-white text-blue-800 border-blue-200 hover:bg-blue-50/50'
              }`}
            >
              <Briefcase className="w-3.5 h-3.5" /> 4. Compras y Prorrateos
            </button>
            <button
              onClick={() => setActiveBookTab('configuraciones')}
              className={`px-3 py-2 text-xs font-black rounded-lg transition-all flex items-center gap-1.5 border ${
                activeBookTab === 'configuraciones' 
                  ? 'bg-indigo-600 text-white border-indigo-600 shadow-[0_2px_8px_-1px_rgba(79,70,229,0.3)]' 
                  : 'bg-white text-indigo-800 border-indigo-200 hover:bg-indigo-50/50'
              }`}
            >
              <Settings className="w-3.5 h-3.5" /> ⚙️ Config. Rendición
            </button>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-[10px] text-slate-400 font-bold uppercase">Filtrar Ámbito:</span>
            <select
              value={selectedRbdFilter}
              onChange={(e) => setSelectedRbdFilter(e.target.value)}
              className="bg-white border border-slate-200 text-slate-700 text-xs px-2.5 py-1.5 rounded-lg font-bold"
            >
              <option value="ALL">Mostrar Todos</option>
              <option value="AC">Mostrar AC</option>
              <option value="RBD">Mostrar RBD</option>
            </select>
          </div>
        </div>
      </div>

      {/* ALERT TOAST */}
      {alertMsg && (
        <div className={`p-4 rounded-xl border flex items-center gap-2 text-xs font-bold shadow-md animate-in slide-in-from-top-2 ${
          alertMsg.type === 'success' ? 'bg-emerald-50 text-emerald-900 border-emerald-200' :
          alertMsg.type === 'warning' ? 'bg-amber-50 text-amber-900 border-amber-200' :
          alertMsg.type === 'info' ? 'bg-sky-50 text-sky-900 border-sky-200' :
          'bg-rose-50 text-rose-900 border-rose-200'
        }`}>
          {alertMsg.type === 'success' ? <CheckCircle2 className="w-4 h-4 text-emerald-600" /> : 
           alertMsg.type === 'info' ? <Info className="w-4 h-4 text-sky-600" /> :
           <AlertTriangle className="w-4 h-4 text-amber-600" />}
          <span>{alertMsg.text}</span>
        </div>
      )}

      {/* BOOK TABS SECTIONS */}
      <div className="grid grid-cols-1 xl:grid-cols-4 gap-6">
        
        {/* Left Side: interactive listings */}
        <div className="xl:col-span-4 space-y-6">

          {/* Panel de Filtros Dinámicos Personalizado por Libro */}
          {activeBookTab !== 'configuraciones' && activeBookTab !== 'dashboard' && (
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 space-y-4 shadow-sm text-left">
              <div className="flex items-center justify-between border-b border-slate-200/60 pb-3">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 bg-indigo-50 text-indigo-700 rounded-xl">
                    <Filter className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="font-extrabold text-xs text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                      Filtros de Búsqueda ({activeBookTab === 'ingresos' ? 'Ingresos Percibidos' : activeBookTab === 'remuneraciones' ? 'Remuneraciones' : activeBookTab === 'honorarios' ? 'Honorarios' : 'Compras y Prorrateos'})
                    </h3>
                    <p className="text-[10px] text-slate-500 mt-0.5 font-medium">Refina los registros según los criterios oficiales del libro seleccionado.</p>
                  </div>
                </div>
                {/* Clear filters specifically for the active tab */}
                {(() => {
                  const isAnyFilterActive = 
                    activeBookTab === 'ingresos' ? (filterSubvencionIng !== 'ALL' || filterPlanCuentaIng !== 'ALL' || filterTipoDocIng !== 'ALL') :
                    activeBookTab === 'remuneraciones' ? (filterSubvencionRem !== 'ALL' || filterPlanCuentaRem !== 'ALL' || filterTipoDocRem !== 'ALL' || filterMedioPagoRem !== 'ALL' || filterPersonalRem !== 'ALL') :
                    activeBookTab === 'honorarios' ? (filterSubvencionHon !== 'ALL' || filterPlanCuentaHon !== 'ALL' || filterTipoDocHon !== 'ALL' || filterMedioPagoHon !== 'ALL' || filterProfesionalHon !== 'ALL') :
                    activeBookTab === 'compras' ? (filterSubvencionCom !== 'ALL' || filterPlanCuentaCom !== 'ALL' || filterTipoDocCom !== 'ALL' || filterMedioPagoCom !== 'ALL' || filterProveedorCom !== 'ALL') : false;

                  if (!isAnyFilterActive) return null;

                  return (
                    <button
                      type="button"
                      onClick={() => {
                        if (activeBookTab === 'ingresos') {
                          setFilterSubvencionIng('ALL');
                          setFilterPlanCuentaIng('ALL');
                          setFilterTipoDocIng('ALL');
                        } else if (activeBookTab === 'remuneraciones') {
                          setFilterSubvencionRem('ALL');
                          setFilterPlanCuentaRem('ALL');
                          setFilterTipoDocRem('ALL');
                          setFilterMedioPagoRem('ALL');
                          setFilterPersonalRem('ALL');
                        } else if (activeBookTab === 'honorarios') {
                          setFilterSubvencionHon('ALL');
                          setFilterPlanCuentaHon('ALL');
                          setFilterTipoDocHon('ALL');
                          setFilterMedioPagoHon('ALL');
                          setFilterProfesionalHon('ALL');
                        } else if (activeBookTab === 'compras') {
                          setFilterSubvencionCom('ALL');
                          setFilterPlanCuentaCom('ALL');
                          setFilterTipoDocCom('ALL');
                          setFilterMedioPagoCom('ALL');
                          setFilterProveedorCom('ALL');
                        }
                      }}
                      className="text-[10px] bg-white hover:bg-rose-50 text-rose-600 font-bold px-3 py-1.5 rounded-lg border border-rose-200 hover:border-rose-300 transition-colors flex items-center gap-1 cursor-pointer shadow-3xs"
                    >
                      🧹 Limpiar Filtros
                    </button>
                  );
                })()}
              </div>

              {/* Dynamic Filter fields depending on selected Tab */}
              {activeBookTab === 'ingresos' && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {/* 1. Subvención */}
                  <div className="bg-white border border-slate-200/60 rounded-xl p-3 shadow-2xs hover:shadow-xs hover:border-indigo-200 transition-all flex flex-col gap-1.5">
                    <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                      <Building className="w-3.5 h-3.5 text-indigo-500" />
                      1. Subvención de Ingreso
                    </span>
                    <select
                      value={filterSubvencionIng}
                      onChange={(e) => setFilterSubvencionIng(e.target.value)}
                      className="w-full bg-slate-50 hover:bg-white border border-slate-200 hover:border-slate-300 p-2 rounded-lg text-xs font-bold text-slate-800 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition-all cursor-pointer shadow-3xs"
                    >
                      <option value="ALL">Todas las Subvenciones</option>
                      {ingresosFilterOptions.subvenciones.map(subv => {
                        const found = allSubvenciones.find(s => s.id === subv);
                        return (
                          <option key={subv} value={subv}>
                            {subv} {found ? `(${found.name})` : ''}
                          </option>
                        );
                      })}
                    </select>
                  </div>

                  {/* 2. Plan de Cuentas */}
                  <div className="bg-white border border-slate-200/60 rounded-xl p-3 shadow-2xs hover:shadow-xs hover:border-indigo-200 transition-all flex flex-col gap-1.5">
                    <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                      <List className="w-3.5 h-3.5 text-indigo-500" />
                      2. Cuenta Contable
                    </span>
                    <select
                      value={filterPlanCuentaIng}
                      onChange={(e) => setFilterPlanCuentaIng(e.target.value)}
                      className="w-full bg-slate-50 hover:bg-white border border-slate-200 hover:border-slate-300 p-2 rounded-lg text-xs font-bold text-slate-800 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition-all cursor-pointer shadow-3xs"
                    >
                      <option value="ALL">Todas las Cuentas</option>
                      {ingresosFilterOptions.planCuentas.map(code => {
                        const found = allPlanCuentas.find(pc => pc.code === code);
                        return (
                          <option key={code} value={code}>
                            {code} - {found ? found.name : 'Cuenta'}
                          </option>
                        );
                      })}
                    </select>
                  </div>

                  {/* 3. Tipo Documento */}
                  <div className="bg-white border border-slate-200/60 rounded-xl p-3 shadow-2xs hover:shadow-xs hover:border-indigo-200 transition-all flex flex-col gap-1.5">
                    <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                      <FileText className="w-3.5 h-3.5 text-indigo-500" />
                      3. Tipo Documento
                    </span>
                    <select
                      value={filterTipoDocIng}
                      onChange={(e) => setFilterTipoDocIng(e.target.value)}
                      className="w-full bg-slate-50 hover:bg-white border border-slate-200 hover:border-slate-300 p-2 rounded-lg text-xs font-bold text-slate-800 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition-all cursor-pointer shadow-3xs"
                    >
                      <option value="ALL">Todos los Documentos</option>
                      {ingresosFilterOptions.tiposDoc.map(td => (
                        <option key={td} value={td}>{td}</option>
                      ))}
                    </select>
                  </div>
                </div>
              )}

              {activeBookTab === 'remuneraciones' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
                  {/* 1. Subvención */}
                  <div className="bg-white border border-slate-200/60 rounded-xl p-3 shadow-2xs hover:shadow-xs hover:border-indigo-200 transition-all flex flex-col gap-1.5">
                    <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                      <Building className="w-3.5 h-3.5 text-indigo-500" />
                      1. Subvención (Personal)
                    </span>
                    <select
                      value={filterSubvencionRem}
                      onChange={(e) => setFilterSubvencionRem(e.target.value)}
                      className="w-full bg-slate-50 hover:bg-white border border-slate-200 hover:border-slate-300 p-2 rounded-lg text-xs font-bold text-slate-800 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition-all cursor-pointer shadow-3xs"
                    >
                      <option value="ALL">Todas las Subvenciones</option>
                      {remuneracionesFilterOptions.subvenciones.map(subv => {
                        const found = allSubvenciones.find(s => s.id === subv);
                        return (
                          <option key={subv} value={subv}>
                            {subv} {found ? `(${found.name})` : ''}
                          </option>
                        );
                      })}
                    </select>
                  </div>

                  {/* 2. Plan de Cuentas */}
                  <div className="bg-white border border-slate-200/60 rounded-xl p-3 shadow-2xs hover:shadow-xs hover:border-indigo-200 transition-all flex flex-col gap-1.5">
                    <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                      <List className="w-3.5 h-3.5 text-indigo-500" />
                      2. Cuenta Remuneración
                    </span>
                    <select
                      value={filterPlanCuentaRem}
                      onChange={(e) => setFilterPlanCuentaRem(e.target.value)}
                      className="w-full bg-slate-50 hover:bg-white border border-slate-200 hover:border-slate-300 p-2 rounded-lg text-xs font-bold text-slate-800 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition-all cursor-pointer shadow-3xs"
                    >
                      <option value="ALL">Todas las Cuentas</option>
                      {remuneracionesFilterOptions.planCuentas.map(code => {
                        const found = allPlanCuentas.find(pc => pc.code === code);
                        return (
                          <option key={code} value={code}>
                            {code} - {found ? found.name : 'Cuenta'}
                          </option>
                        );
                      })}
                    </select>
                  </div>

                  {/* 3. Medio de Pago */}
                  <div className="bg-white border border-slate-200/60 rounded-xl p-3 shadow-2xs hover:shadow-xs hover:border-indigo-200 transition-all flex flex-col gap-1.5">
                    <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                      <CreditCard className="w-3.5 h-3.5 text-indigo-500" />
                      3. Medio de Pago
                    </span>
                    <select
                      value={filterMedioPagoRem}
                      onChange={(e) => setFilterMedioPagoRem(e.target.value)}
                      className="w-full bg-slate-50 hover:bg-white border border-slate-200 hover:border-slate-300 p-2 rounded-lg text-xs font-bold text-slate-800 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition-all cursor-pointer shadow-3xs"
                    >
                      <option value="ALL">Todos los Medios</option>
                      {remuneracionesFilterOptions.mediosPago.map(mp => (
                        <option key={mp} value={mp}>{mp}</option>
                      ))}
                    </select>
                  </div>

                  {/* 4. Personal / Funcionario */}
                  <div className="bg-white border border-slate-200/60 rounded-xl p-3 shadow-2xs hover:shadow-xs hover:border-indigo-200 transition-all flex flex-col gap-1.5">
                    <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                      <User className="w-3.5 h-3.5 text-indigo-500" />
                      4. Personal / Trabajador
                    </span>
                    <select
                      value={filterPersonalRem}
                      onChange={(e) => setFilterPersonalRem(e.target.value)}
                      className="w-full bg-slate-50 hover:bg-white border border-slate-200 hover:border-slate-300 p-2 rounded-lg text-xs font-bold text-slate-800 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition-all cursor-pointer shadow-3xs"
                    >
                      <option value="ALL">Todo el Personal</option>
                      {remuneracionesFilterOptions.personal.map(p => (
                        <option key={p} value={p}>{p}</option>
                      ))}
                    </select>
                  </div>

                  {/* 5. Tipo Documento */}
                  <div className="bg-white border border-slate-200/60 rounded-xl p-3 shadow-2xs hover:shadow-xs hover:border-indigo-200 transition-all flex flex-col gap-1.5">
                    <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                      <FileText className="w-3.5 h-3.5 text-indigo-500" />
                      5. Tipo Documento
                    </span>
                    <select
                      value={filterTipoDocRem}
                      onChange={(e) => setFilterTipoDocRem(e.target.value)}
                      className="w-full bg-slate-50 hover:bg-white border border-slate-200 hover:border-slate-300 p-2 rounded-lg text-xs font-bold text-slate-800 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition-all cursor-pointer shadow-3xs"
                    >
                      <option value="ALL">Todos los Documentos</option>
                      {remuneracionesFilterOptions.tiposDoc.map(td => (
                        <option key={td} value={td}>{td}</option>
                      ))}
                    </select>
                  </div>
                </div>
              )}

              {activeBookTab === 'honorarios' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
                  {/* 1. Subvención */}
                  <div className="bg-white border border-slate-200/60 rounded-xl p-3 shadow-2xs hover:shadow-xs hover:border-indigo-200 transition-all flex flex-col gap-1.5">
                    <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                      <Building className="w-3.5 h-3.5 text-indigo-500" />
                      1. Subvención (Hono)
                    </span>
                    <select
                      value={filterSubvencionHon}
                      onChange={(e) => setFilterSubvencionHon(e.target.value)}
                      className="w-full bg-slate-50 hover:bg-white border border-slate-200 hover:border-slate-300 p-2 rounded-lg text-xs font-bold text-slate-800 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition-all cursor-pointer shadow-3xs"
                    >
                      <option value="ALL">Todas las Subvenciones</option>
                      {honorariosFilterOptions.subvenciones.map(subv => {
                        const found = allSubvenciones.find(s => s.id === subv);
                        return (
                          <option key={subv} value={subv}>
                            {subv} {found ? `(${found.name})` : ''}
                          </option>
                        );
                      })}
                    </select>
                  </div>

                  {/* 2. Plan de Cuentas */}
                  <div className="bg-white border border-slate-200/60 rounded-xl p-3 shadow-2xs hover:shadow-xs hover:border-indigo-200 transition-all flex flex-col gap-1.5">
                    <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                      <List className="w-3.5 h-3.5 text-indigo-500" />
                      2. Cuenta Honorarios
                    </span>
                    <select
                      value={filterPlanCuentaHon}
                      onChange={(e) => setFilterPlanCuentaHon(e.target.value)}
                      className="w-full bg-slate-50 hover:bg-white border border-slate-200 hover:border-slate-300 p-2 rounded-lg text-xs font-bold text-slate-800 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition-all cursor-pointer shadow-3xs"
                    >
                      <option value="ALL">Todas las Cuentas</option>
                      {honorariosFilterOptions.planCuentas.map(code => {
                        const found = allPlanCuentas.find(pc => pc.code === code);
                        return (
                          <option key={code} value={code}>
                            {code} - {found ? found.name : 'Cuenta'}
                          </option>
                        );
                      })}
                    </select>
                  </div>

                  {/* 3. Medio de Pago */}
                  <div className="bg-white border border-slate-200/60 rounded-xl p-3 shadow-2xs hover:shadow-xs hover:border-indigo-200 transition-all flex flex-col gap-1.5">
                    <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                      <CreditCard className="w-3.5 h-3.5 text-indigo-500" />
                      3. Medio de Pago
                    </span>
                    <select
                      value={filterMedioPagoHon}
                      onChange={(e) => setFilterMedioPagoHon(e.target.value)}
                      className="w-full bg-slate-50 hover:bg-white border border-slate-200 hover:border-slate-300 p-2 rounded-lg text-xs font-bold text-slate-800 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition-all cursor-pointer shadow-3xs"
                    >
                      <option value="ALL">Todos los Medios</option>
                      {honorariosFilterOptions.mediosPago.map(mp => (
                        <option key={mp} value={mp}>{mp}</option>
                      ))}
                    </select>
                  </div>

                  {/* 4. Profesional / Prestador */}
                  <div className="bg-white border border-slate-200/60 rounded-xl p-3 shadow-2xs hover:shadow-xs hover:border-indigo-200 transition-all flex flex-col gap-1.5">
                    <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                      <User className="w-3.5 h-3.5 text-indigo-500" />
                      4. Profesional / Prestador
                    </span>
                    <select
                      value={filterProfesionalHon}
                      onChange={(e) => setFilterProfesionalHon(e.target.value)}
                      className="w-full bg-slate-50 hover:bg-white border border-slate-200 hover:border-slate-300 p-2 rounded-lg text-xs font-bold text-slate-800 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition-all cursor-pointer shadow-3xs"
                    >
                      <option value="ALL">Todos los Profesionales</option>
                      {honorariosFilterOptions.profesionales.map(p => (
                        <option key={p} value={p}>{p}</option>
                      ))}
                    </select>
                  </div>

                  {/* 5. Tipo Documento */}
                  <div className="bg-white border border-slate-200/60 rounded-xl p-3 shadow-2xs hover:shadow-xs hover:border-indigo-200 transition-all flex flex-col gap-1.5">
                    <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                      <FileText className="w-3.5 h-3.5 text-indigo-500" />
                      5. Tipo Documento
                    </span>
                    <select
                      value={filterTipoDocHon}
                      onChange={(e) => setFilterTipoDocHon(e.target.value)}
                      className="w-full bg-slate-50 hover:bg-white border border-slate-200 hover:border-slate-300 p-2 rounded-lg text-xs font-bold text-slate-800 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition-all cursor-pointer shadow-3xs"
                    >
                      <option value="ALL">Todos los Documentos</option>
                      {honorariosFilterOptions.tiposDoc.map(td => (
                        <option key={td} value={td}>{td}</option>
                      ))}
                    </select>
                  </div>
                </div>
              )}

              {activeBookTab === 'compras' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
                  {/* 1. Subvención */}
                  <div className="bg-white border border-slate-200/60 rounded-xl p-3 shadow-2xs hover:shadow-xs hover:border-indigo-200 transition-all flex flex-col gap-1.5">
                    <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                      <Building className="w-3.5 h-3.5 text-indigo-500" />
                      1. Subvención (Gasto)
                    </span>
                    <select
                      value={filterSubvencionCom}
                      onChange={(e) => setFilterSubvencionCom(e.target.value)}
                      className="w-full bg-slate-50 hover:bg-white border border-slate-200 hover:border-slate-300 p-2 rounded-lg text-xs font-bold text-slate-800 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition-all cursor-pointer shadow-3xs"
                    >
                      <option value="ALL">Todas las Subvenciones</option>
                      {comprasFilterOptions.subvenciones.map(subv => {
                        const found = allSubvenciones.find(s => s.id === subv);
                        return (
                          <option key={subv} value={subv}>
                            {subv} {found ? `(${found.name})` : ''}
                          </option>
                        );
                      })}
                    </select>
                  </div>

                  {/* 2. Plan de Cuentas */}
                  <div className="bg-white border border-slate-200/60 rounded-xl p-3 shadow-2xs hover:shadow-xs hover:border-indigo-200 transition-all flex flex-col gap-1.5">
                    <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                      <List className="w-3.5 h-3.5 text-indigo-500" />
                      2. Cuenta de Gasto
                    </span>
                    <select
                      value={filterPlanCuentaCom}
                      onChange={(e) => setFilterPlanCuentaCom(e.target.value)}
                      className="w-full bg-slate-50 hover:bg-white border border-slate-200 hover:border-slate-300 p-2 rounded-lg text-xs font-bold text-slate-800 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition-all cursor-pointer shadow-3xs"
                    >
                      <option value="ALL">Todas las Cuentas</option>
                      {comprasFilterOptions.planCuentas.map(code => {
                        const found = allPlanCuentas.find(pc => pc.code === code);
                        return (
                          <option key={code} value={code}>
                            {code} - {found ? found.name : 'Cuenta'}
                          </option>
                        );
                      })}
                    </select>
                  </div>

                  {/* 3. Medio de Pago */}
                  <div className="bg-white border border-slate-200/60 rounded-xl p-3 shadow-2xs hover:shadow-xs hover:border-indigo-200 transition-all flex flex-col gap-1.5">
                    <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                      <CreditCard className="w-3.5 h-3.5 text-indigo-500" />
                      3. Medio de Pago
                    </span>
                    <select
                      value={filterMedioPagoCom}
                      onChange={(e) => setFilterMedioPagoCom(e.target.value)}
                      className="w-full bg-slate-50 hover:bg-white border border-slate-200 hover:border-slate-300 p-2 rounded-lg text-xs font-bold text-slate-800 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition-all cursor-pointer shadow-3xs"
                    >
                      <option value="ALL">Todos los Medios</option>
                      {comprasFilterOptions.mediosPago.map(mp => (
                        <option key={mp} value={mp}>{mp}</option>
                      ))}
                    </select>
                  </div>

                  {/* 4. Proveedor Comercial */}
                  <div className="bg-white border border-slate-200/60 rounded-xl p-3 shadow-2xs hover:shadow-xs hover:border-indigo-200 transition-all flex flex-col gap-1.5">
                    <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                      <User className="w-3.5 h-3.5 text-indigo-500" />
                      4. Proveedor Comercial
                    </span>
                    <select
                      value={filterProveedorCom}
                      onChange={(e) => setFilterProveedorCom(e.target.value)}
                      className="w-full bg-slate-50 hover:bg-white border border-slate-200 hover:border-slate-300 p-2 rounded-lg text-xs font-bold text-slate-800 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition-all cursor-pointer shadow-3xs"
                    >
                      <option value="ALL">Todos los Proveedores</option>
                      {comprasFilterOptions.proveedores.map(p => (
                        <option key={p} value={p}>{p}</option>
                      ))}
                    </select>
                  </div>

                  {/* 5. Tipo Documento */}
                  <div className="bg-white border border-slate-200/60 rounded-xl p-3 shadow-2xs hover:shadow-xs hover:border-indigo-200 transition-all flex flex-col gap-1.5">
                    <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                      <FileText className="w-3.5 h-3.5 text-indigo-500" />
                      5. Tipo Documento
                    </span>
                    <select
                      value={filterTipoDocCom}
                      onChange={(e) => setFilterTipoDocCom(e.target.value)}
                      className="w-full bg-slate-50 hover:bg-white border border-slate-200 hover:border-slate-300 p-2 rounded-lg text-xs font-bold text-slate-800 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition-all cursor-pointer shadow-3xs"
                    >
                      <option value="ALL">Todos los Documentos</option>
                      {comprasFilterOptions.tiposDoc.map(td => (
                        <option key={td} value={td}>{td}</option>
                      ))}
                    </select>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* 0. DASHBOARD & ESTADÍSTICAS TAB */}
          {activeBookTab === 'dashboard' && (
            <div className="space-y-6 animate-in fade-in duration-300">
              
              {/* TOP STATS CARDS */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-left">
                {/* 1. Ingresos Totales */}
                <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs flex items-center justify-between hover:border-emerald-200 hover:shadow-sm transition-all">
                  <div className="space-y-1">
                    <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Ingresos Percibidos</span>
                    <h3 className="text-xl font-black text-emerald-600 font-sans tracking-tight">
                      {formatMoney(dashboardStats.totalIngresos)}
                    </h3>
                    <p className="text-[10px] text-slate-500 font-medium">
                      {dashboardStats.countIngresos} transacciones declaradas
                    </p>
                  </div>
                  <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl">
                    <TrendingUp className="w-5 h-5" />
                  </div>
                </div>

                {/* 2. Egresos Totales */}
                <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs flex items-center justify-between hover:border-rose-200 hover:shadow-sm transition-all">
                  <div className="space-y-1">
                    <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Egresos / Gastos</span>
                    <h3 className="text-xl font-black text-rose-600 font-sans tracking-tight">
                      {formatMoney(dashboardStats.totalGastos)}
                    </h3>
                    <p className="text-[10px] text-slate-500 font-medium flex flex-wrap gap-1">
                      <span>{dashboardStats.countRemu + dashboardStats.countHon + dashboardStats.countCom} egresos</span>
                    </p>
                  </div>
                  <div className="p-3 bg-rose-50 text-rose-600 rounded-xl">
                    <Briefcase className="w-5 h-5" />
                  </div>
                </div>

                {/* 3. Balance Neto */}
                <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs flex items-center justify-between hover:border-blue-200 hover:shadow-sm transition-all">
                  <div className="space-y-1">
                    <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Saldo Neto / Balance</span>
                    <h3 className={`text-xl font-black font-sans tracking-tight ${dashboardStats.balance >= 0 ? 'text-indigo-600' : 'text-amber-600'}`}>
                      {formatMoney(dashboardStats.balance)}
                    </h3>
                    <p className="text-[10px] text-slate-500 font-medium">
                      {dashboardStats.balance >= 0 ? 'Excedente / Superávit' : 'Déficit presupuestario'}
                    </p>
                  </div>
                  <div className={`p-3 rounded-xl ${dashboardStats.balance >= 0 ? 'bg-indigo-50 text-indigo-600' : 'bg-amber-50 text-amber-600'}`}>
                    <Scale className="w-5 h-5" />
                  </div>
                </div>

                {/* 4. Total Registros */}
                <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs flex items-center justify-between hover:border-indigo-200 hover:shadow-sm transition-all">
                  <div className="space-y-1">
                    <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Registros Totales</span>
                    <h3 className="text-xl font-black text-slate-800 font-sans tracking-tight">
                      {dashboardStats.countTotal}
                    </h3>
                    <p className="text-[10px] text-slate-500 font-medium">
                      Libros unificados en período
                    </p>
                  </div>
                  <div className="p-3 bg-slate-100 text-slate-600 rounded-xl">
                    <List className="w-5 h-5" />
                  </div>
                </div>
              </div>



              {/* EMPTY STATE WARNING IF NO DATA IN THE ENTIRE PERIOD */}
              {dashboardStats.countTotal === 0 && (
                <div className="bg-amber-50 border border-amber-200 rounded-2xl p-10 text-center max-w-2xl mx-auto space-y-4">
                  <AlertCircle className="w-12 h-12 text-amber-500 mx-auto" />
                  <div className="space-y-1">
                    <h3 className="text-base font-black text-slate-800">No hay datos registrados en este período ({selectedPeriod})</h3>
                    <p className="text-xs text-slate-500 max-w-md mx-auto leading-relaxed">
                      Para ver gráficos e informes de conciliación, declare un ingreso o egreso en cualquiera de los libros contables, o bien configure un plan de cuentas e importe un archivo de prueba.
                    </p>
                  </div>
                  <div className="pt-2 flex justify-center gap-3">
                    <button
                      onClick={() => setActiveBookTab('ingresos')}
                      className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs rounded-xl shadow-xs cursor-pointer transition-all"
                    >
                      + Declarar Ingreso
                    </button>
                    <button
                      onClick={() => setActiveBookTab('compras')}
                      className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-xs rounded-xl shadow-xs cursor-pointer transition-all"
                    >
                      + Registrar Factura
                    </button>
                  </div>
                </div>
              )}

              {/* DASHBOARD CHARTS BENTO GRID */}
              {dashboardStats.countTotal > 0 && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 text-left">
                  
                  {/* CHART 1: EJECUCIÓN Y BALANCE POR SUBVENCIÓN */}
                  <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-4">
                    <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                      <div>
                        <h3 className="font-black text-slate-900 text-sm flex items-center gap-1.5">
                          <Building className="w-4 h-4 text-indigo-500" /> Rendimiento & Ejecución por Subvención
                        </h3>
                        <p className="text-[10px] text-slate-400">Comparación oficial de fondos recibidos vs. fondos imputados por fondo ministerial.</p>
                      </div>
                    </div>

                    <div className="space-y-5">
                      {dashboardStats.subvencionesStats.map(item => {
                        const executionPercent = item.ingresos > 0 ? (item.gastos / item.ingresos) * 100 : 0;
                        const hasExcess = item.gastos > item.ingresos;
                        const barPercent = Math.min(100, executionPercent);

                        return (
                          <div key={item.id} className="bg-slate-50 rounded-xl p-4 border border-slate-150/60 space-y-3 hover:border-slate-300 transition-all">
                            <div className="flex justify-between items-center">
                              <div>
                                <span className="text-[11px] font-black text-slate-800 uppercase tracking-tight block">
                                  {item.name || item.id}
                                </span>
                                <span className="text-[9px] font-black text-indigo-600 uppercase">
                                  Código: {item.id}
                                </span>
                              </div>
                              <span className={`text-[10px] font-black px-2 py-0.5 rounded-full border ${
                                executionPercent > 100 
                                  ? 'bg-rose-50 border-rose-200 text-rose-700' 
                                  : executionPercent > 90 
                                  ? 'bg-amber-50 border-amber-200 text-amber-700' 
                                  : 'bg-emerald-50 border-emerald-200 text-emerald-700'
                              }`}>
                                {executionPercent === 0 && item.ingresos === 0 
                                  ? 'Solo Egresos' 
                                  : `Ejecutado: ${executionPercent.toFixed(1)}%`}
                              </span>
                            </div>

                            <div className="grid grid-cols-2 gap-4 text-[10px] py-1 border-t border-b border-slate-150/40">
                              <div>
                                <span className="text-slate-400 font-bold block">Ingresos Percibidos:</span>
                                <strong className="text-emerald-700 font-black text-[11px]">{formatMoney(item.ingresos)}</strong>
                              </div>
                              <div>
                                <span className="text-slate-400 font-bold block">Gastos Imputados:</span>
                                <strong className="text-rose-600 font-black text-[11px]">{formatMoney(item.gastos)}</strong>
                              </div>
                            </div>

                            {/* Execution progress bar comparison */}
                            {item.ingresos > 0 ? (
                              <div className="space-y-1">
                                <div className="flex justify-between text-[9px] font-bold text-slate-400">
                                  <span>Progreso de Ejecución Presupuestaria</span>
                                  <span>{executionPercent.toFixed(0)}%</span>
                                </div>
                                <div className="w-full bg-slate-200 rounded-full h-2.5 overflow-hidden flex">
                                  <div 
                                    className={`h-full rounded-full transition-all duration-500 ${
                                      executionPercent > 100 
                                        ? 'bg-rose-500' 
                                        : executionPercent > 90 
                                        ? 'bg-amber-500' 
                                        : 'bg-emerald-500'
                                    }`}
                                    style={{ width: `${barPercent}%` }}
                                  />
                                </div>
                                {hasExcess && (
                                  <p className="text-[8.5px] font-bold text-rose-600 flex items-center gap-1 mt-1">
                                    ⚠️ Sobregiro presupuestario en {formatMoney(item.gastos - item.ingresos)} para este fondo.
                                  </p>
                                )}
                              </div>
                            ) : (
                              <div className="text-[9px] text-amber-700 font-bold bg-amber-50 border border-amber-100 p-2 rounded-lg">
                                * Nota: Se han imputado egresos por {formatMoney(item.gastos)} sin haber registrado transferencias de ingresos para este fondo en el período.
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* CHART 2: DISTRIBUCIÓN DE GASTOS POR LIBRO CONTABLE */}
                  <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-4">
                    <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                      <div>
                        <h3 className="font-black text-slate-900 text-sm flex items-center gap-1.5">
                          <PieChart className="w-4 h-4 text-indigo-500" /> Distribución de Egresos por Libro
                        </h3>
                        <p className="text-[10px] text-slate-400">Proporciones de gastos acumulados entre personal, honorarios y adquisiciones.</p>
                      </div>
                    </div>

                    <div className="space-y-6">
                      
                      {/* Graphical visualizer */}
                      <div className="flex flex-col sm:flex-row items-center justify-around gap-6 py-4 bg-slate-50 rounded-2xl p-4 border border-slate-100">
                        {/* Custom Pure CSS / SVG circular breakdown */}
                        <div className="relative w-32 h-32 flex items-center justify-center">
                          <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                            {/* Total background */}
                            <circle cx="50" cy="50" r="40" fill="transparent" stroke="#f1f5f9" strokeWidth="12" />
                            {(() => {
                              const total = dashboardStats.totalGastos || 1;
                              const remPct = (dashboardStats.totalRemu / total) * 100;
                              const honPct = (dashboardStats.totalHon / total) * 100;
                              const comPct = (dashboardStats.totalCom / total) * 100;

                              const r = 40;
                              const circ = 2 * Math.PI * r; // ~251.2
                              
                              const remStroke = (remPct / 100) * circ;
                              const honStroke = (honPct / 100) * circ;
                              const comStroke = (comPct / 100) * circ;

                              const remOffset = 0;
                              const honOffset = remStroke;
                              const comOffset = remStroke + honStroke;

                              return (
                                <>
                                  {/* Remuneraciones (Amber) */}
                                  {dashboardStats.totalRemu > 0 && (
                                    <circle 
                                      cx="50" cy="50" r="40" 
                                      fill="transparent" 
                                      stroke="#f59e0b" 
                                      strokeWidth="12" 
                                      strokeDasharray={`${remStroke} ${circ}`} 
                                      strokeDashoffset={-remOffset}
                                      className="transition-all duration-500"
                                      title={`Remuneraciones: ${remPct.toFixed(1)}%`}
                                    />
                                  )}
                                  {/* Honorarios (Purple) */}
                                  {dashboardStats.totalHon > 0 && (
                                    <circle 
                                      cx="50" cy="50" r="40" 
                                      fill="transparent" 
                                      stroke="#8b5cf6" 
                                      strokeWidth="12" 
                                      strokeDasharray={`${honStroke} ${circ}`} 
                                      strokeDashoffset={-honOffset}
                                      className="transition-all duration-500"
                                      title={`Honorarios: ${honPct.toFixed(1)}%`}
                                    />
                                  )}
                                  {/* Compras (Blue) */}
                                  {dashboardStats.totalCom > 0 && (
                                    <circle 
                                      cx="50" cy="50" r="40" 
                                      fill="transparent" 
                                      stroke="#3b82f6" 
                                      strokeWidth="12" 
                                      strokeDasharray={`${comStroke} ${circ}`} 
                                      strokeDashoffset={-comOffset}
                                      className="transition-all duration-500"
                                      title={`Compras: ${comPct.toFixed(1)}%`}
                                    />
                                  )}
                                </>
                              );
                            })()}
                          </svg>
                          <div className="absolute text-center space-y-0.5">
                            <span className="text-[9px] uppercase font-black text-slate-400 block leading-none">Egreso Total</span>
                            <span className="text-xs font-black text-slate-800 block font-mono">{formatMoney(dashboardStats.totalGastos)}</span>
                          </div>
                        </div>

                        {/* Legends and detailed info */}
                        <div className="flex-1 space-y-2.5 w-full">
                          {/* Remuneraciones row */}
                          <div className="flex items-center justify-between text-xs">
                            <div className="flex items-center gap-2">
                              <span className="w-2.5 h-2.5 rounded-full bg-amber-500 shrink-0" />
                              <span className="font-bold text-slate-600">2. Remuneraciones</span>
                            </div>
                            <div className="text-right font-mono">
                              <span className="font-black text-slate-800">{formatMoney(dashboardStats.totalRemu)}</span>
                              <span className="text-[10px] text-slate-400 block font-sans">
                                {dashboardStats.totalGastos > 0 ? ((dashboardStats.totalRemu / dashboardStats.totalGastos) * 100).toFixed(1) : 0}%
                              </span>
                            </div>
                          </div>

                          {/* Honorarios row */}
                          <div className="flex items-center justify-between text-xs">
                            <div className="flex items-center gap-2">
                              <span className="w-2.5 h-2.5 rounded-full bg-purple-500 shrink-0" />
                              <span className="font-bold text-slate-600">3. Honorarios</span>
                            </div>
                            <div className="text-right font-mono">
                              <span className="font-black text-slate-800">{formatMoney(dashboardStats.totalHon)}</span>
                              <span className="text-[10px] text-slate-400 block font-sans">
                                {dashboardStats.totalGastos > 0 ? ((dashboardStats.totalHon / dashboardStats.totalGastos) * 100).toFixed(1) : 0}%
                              </span>
                            </div>
                          </div>

                          {/* Compras row */}
                          <div className="flex items-center justify-between text-xs">
                            <div className="flex items-center gap-2">
                              <span className="w-2.5 h-2.5 rounded-full bg-blue-500 shrink-0" />
                              <span className="font-bold text-slate-600">4. Compras y Prorrateos</span>
                            </div>
                            <div className="text-right font-mono">
                              <span className="font-black text-slate-800">{formatMoney(dashboardStats.totalCom)}</span>
                              <span className="text-[10px] text-slate-400 block font-sans">
                                {dashboardStats.totalGastos > 0 ? ((dashboardStats.totalCom / dashboardStats.totalGastos) * 100).toFixed(1) : 0}%
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Interactive shortcuts and audit overview */}
                      <div className="bg-slate-50 border border-slate-150 p-4 rounded-xl text-xs space-y-2.5">
                        <span className="text-[9px] font-black uppercase text-slate-400 block tracking-wider">Enlaces Rápidos del Periodo</span>
                        <div className="grid grid-cols-3 gap-2">
                          <button
                            onClick={() => setActiveBookTab('remuneraciones')}
                            className="bg-white hover:bg-amber-50 text-amber-800 border border-amber-200 py-1.5 px-2 rounded-lg text-[10px] font-bold text-center cursor-pointer transition-all"
                          >
                            Ir a Remuneraciones
                          </button>
                          <button
                            onClick={() => setActiveBookTab('honorarios')}
                            className="bg-white hover:bg-purple-50 text-purple-800 border border-purple-200 py-1.5 px-2 rounded-lg text-[10px] font-bold text-center cursor-pointer transition-all"
                          >
                            Ir a Honorarios
                          </button>
                          <button
                            onClick={() => setActiveBookTab('compras')}
                            className="bg-white hover:bg-blue-50 text-blue-800 border border-blue-200 py-1.5 px-2 rounded-lg text-[10px] font-bold text-center cursor-pointer transition-all"
                          >
                            Ir a Compras
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* CHART 3: TOP 8 CUENTAS CONTABLES CON MAYOR GASTO */}
                  <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-4">
                    <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                      <div>
                        <h3 className="font-black text-slate-900 text-sm flex items-center gap-1.5">
                          <BarChart3 className="w-4 h-4 text-indigo-500" /> Distribución de Gastos por Cuenta Contable
                        </h3>
                        <p className="text-[10px] text-slate-400">Las cuentas del plan de cuentas con mayor cantidad de fondos asignados.</p>
                      </div>
                    </div>

                    <div className="space-y-3.5 max-h-[380px] overflow-y-auto pr-1">
                      {dashboardStats.gastosByCuenta.length === 0 ? (
                        <p className="text-xs text-slate-400 text-center py-10 italic">No hay cuentas de gastos con montos declarados.</p>
                      ) : (
                        dashboardStats.gastosByCuenta.slice(0, 8).map((item, index) => {
                          const total = dashboardStats.totalGastos || 1;
                          const percent = (item.total / total) * 100;
                          
                          // Set different bar colors depending on the book to maintain clear visual separation
                          const barColor = 
                            item.book === 'Remuneraciones' ? 'bg-amber-500' :
                            item.book === 'Honorarios' ? 'bg-purple-500' : 'bg-blue-500';

                          return (
                            <div key={item.code} className="space-y-1">
                              <div className="flex justify-between items-start text-xs">
                                <div className="space-y-0.5">
                                  <div className="flex items-center gap-1.5">
                                    <span className="w-4 h-4 bg-slate-100 border border-slate-250 text-slate-600 font-extrabold text-[9px] rounded flex items-center justify-center shrink-0">
                                      {index + 1}
                                    </span>
                                    <span className="font-mono font-black text-indigo-800 text-[10.5px]">{item.code}</span>
                                    <span className="text-[9px] font-black uppercase text-slate-400 tracking-wider">
                                      {item.book}
                                    </span>
                                  </div>
                                  <span className="font-bold text-slate-700 text-[11px] block text-left">
                                    {item.name}
                                  </span>
                                </div>
                                <div className="text-right">
                                  <strong className="text-slate-900 font-black font-mono text-[11px]">{formatMoney(item.total)}</strong>
                                  <span className="text-[9px] text-slate-400 font-bold block">{percent.toFixed(1)}% del total</span>
                                </div>
                              </div>
                              <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                                <div 
                                  className={`${barColor} h-full rounded-full transition-all duration-500`}
                                  style={{ width: `${percent}%` }}
                                />
                              </div>
                            </div>
                          );
                        })
                      )}
                    </div>
                  </div>

                  {/* CHART 4: TOP CUENTAS DE INGRESOS */}
                  <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-4">
                    <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                      <div>
                        <h3 className="font-black text-slate-900 text-sm flex items-center gap-1.5">
                          <BarChart3 className="w-4 h-4 text-emerald-600" /> Distribución de Ingresos por Cuenta
                        </h3>
                        <p className="text-[10px] text-slate-400">Análisis detallado de las cuentas contables de procedencia de ingresos.</p>
                      </div>
                    </div>

                    <div className="space-y-3.5 max-h-[380px] overflow-y-auto pr-1">
                      {dashboardStats.ingresosByCuenta.length === 0 ? (
                        <p className="text-xs text-slate-400 text-center py-10 italic">No hay cuentas de ingresos con montos declarados.</p>
                      ) : (
                        dashboardStats.ingresosByCuenta.slice(0, 8).map((item, index) => {
                          const total = dashboardStats.totalIngresos || 1;
                          const percent = (item.total / total) * 100;

                          return (
                            <div key={item.code} className="space-y-1">
                              <div className="flex justify-between items-start text-xs">
                                <div className="space-y-0.5">
                                  <div className="flex items-center gap-1.5">
                                    <span className="w-4 h-4 bg-emerald-50 border border-emerald-150 text-emerald-700 font-extrabold text-[9px] rounded flex items-center justify-center shrink-0">
                                      {index + 1}
                                    </span>
                                    <span className="font-mono font-black text-indigo-800 text-[10.5px]">{item.code}</span>
                                    <span className="text-[9px] font-bold text-slate-400">
                                      {item.count} ingresos
                                    </span>
                                  </div>
                                  <span className="font-bold text-slate-700 text-[11px] block text-left">
                                    {item.name}
                                  </span>
                                </div>
                                <div className="text-right">
                                  <strong className="text-emerald-700 font-black font-mono text-[11px]">{formatMoney(item.total)}</strong>
                                  <span className="text-[9px] text-slate-400 font-bold block">{percent.toFixed(1)}% del total</span>
                                </div>
                              </div>
                              <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                                <div 
                                  className="bg-emerald-500 h-full rounded-full transition-all duration-500"
                                  style={{ width: `${percent}%` }}
                                />
                              </div>
                            </div>
                          );
                        })
                      )}
                    </div>
                  </div>

                  {/* CHART 5: TIPOS DE DOCUMENTOS REGISTRADOS */}
                  <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-4 lg:col-span-2">
                    <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                      <div>
                        <h3 className="font-black text-slate-900 text-sm flex items-center gap-1.5">
                          <FileText className="w-4 h-4 text-indigo-500" /> Estadísticas por Tipo de Documento Oficial
                        </h3>
                        <p className="text-[10px] text-slate-400">Agrupación de transacciones según el formato tributario imputado ante la Supereduc.</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                      {dashboardStats.docTypesStats.slice(0, 8).map(item => {
                        const totalTransactionsValue = dashboardStats.totalIngresos + dashboardStats.totalGastos;
                        const percentOfActivity = totalTransactionsValue > 0 ? (item.total / totalTransactionsValue) * 100 : 0;

                        return (
                          <div key={item.type} className="bg-slate-50 border border-slate-200/85 p-4 rounded-2xl flex flex-col justify-between hover:border-slate-350 transition-all">
                            <div className="space-y-1.5">
                              <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider block">
                                {item.type}
                              </span>
                              <strong className="text-sm font-black text-slate-800 block font-mono">
                                {formatMoney(item.total)}
                              </strong>
                            </div>
                            <div className="border-t border-slate-200/50 mt-3 pt-2 flex justify-between items-center text-[10px] text-slate-500">
                              <span>{item.count} documentos</span>
                              <span className="font-bold text-indigo-600 bg-indigo-50 px-1.5 py-0.5 rounded border border-indigo-100">
                                {percentOfActivity.toFixed(1)}%
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                </div>
              )}
            </div>
          )}
          {activeBookTab === 'ingresos' && (
            <div className="bg-white border border-slate-200 rounded-2xl shadow-xs p-6 space-y-4">
              <div className="flex flex-wrap justify-between items-center gap-3">
                <div>
                  <h2 className="text-base font-black text-slate-900">Libro de Ingresos Percibidos</h2>
                  <p className="text-[11px] text-slate-500">Listado oficial de transferencias ministeriales e ingresos declarados.</p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => printLandscapePDF('ingresos')}
                    className="bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 font-extrabold text-xs px-4 py-2.5 rounded-xl flex items-center gap-1.5 shadow-xs cursor-pointer transition-all hover:scale-102 active:scale-98"
                    title="Descargar Reporte PDF Horizontal"
                  >
                    <FileText className="w-4 h-4 text-emerald-600" /> Descargar PDF
                  </button>
                  {isReadOnly ? (
                    <span className="text-xs bg-rose-50 border border-rose-200 text-rose-700 font-bold px-3 py-1.5 rounded-lg flex items-center gap-1.5">
                      🔒 Solo Lectura
                    </span>
                  ) : (
                    !showAddIngreso && (
                      <button
                        onClick={() => setShowAddIngreso(true)}
                        className="bg-emerald-100 hover:bg-emerald-200/80 text-emerald-800 border border-emerald-400 font-extrabold text-sm px-5 py-3 rounded-xl flex items-center gap-2 shadow-[0_2px_6px_-2px_rgba(16,185,129,0.2)] cursor-pointer transition-all hover:scale-102 active:scale-98"
                      >
                        <Plus className="w-4 h-4" /> Declarar Ingreso Percibido
                      </button>
                    )
                  )}
                </div>
              </div>

              {showAddIngreso && (
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 space-y-4 animate-in slide-in-from-top duration-200">
                  <div className="flex justify-between items-center border-b border-slate-200 pb-3">
                    <h4 className="text-sm font-black flex items-center gap-1.5 text-slate-900">
                      {editingIngresoId ? '📝 Editar Ingreso Percibido' : '🏦 Registrar Ingreso Percibido'}
                    </h4>
                    <button type="button" onClick={() => {
                      setShowAddIngreso(false);
                      setEditingIngresoId(null);
                      setIngNroDoc('');
                      setIngDesc('');
                      setIngMonto('');
                      setIngFechaDoc('');
                      setIngFechaIng('');
                      setIngRespaldoUrl('');
                      setIngRespaldoName('');
                      setIngPrioritario(false);
                      setIngConAlerta(false);
                      setIngAlertaDetalle('');
                    }} className="text-slate-400 hover:text-slate-600 font-extrabold text-lg">×</button>
                  </div>
                  <form onSubmit={handleAddIngreso} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 text-xs">
                      
                      <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-1 text-left">
                          <label className="font-bold text-slate-500">Ámbito / RBD</label>
                          <select value={ingRbd} onChange={(e) => setIngRbd(e.target.value)} className="w-full bg-white border border-slate-200 p-2 rounded-lg font-bold">
                            {centroCostos.map(cc => (
                              <option key={cc.code} value={cc.code}>{cc.name}</option>
                            ))}
                          </select>
                        </div>
                        <div className="space-y-1 text-left">
                          <label className="font-bold text-slate-500">Subvención Imputación</label>
                          <select value={ingSubvencion} onChange={(e) => setIngSubvencion(e.target.value as any)} className="w-full bg-white border border-slate-200 p-2 rounded-lg font-bold">
                            {allSubvenciones.map(s => (
                              <option key={s.id} value={s.id}>{s.name}</option>
                            ))}
                          </select>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-1 text-left">
                          <label className="font-bold text-slate-500">Plan de Cuentas</label>
                          <select value={ingCodigo} onChange={(e) => setIngCodigo(e.target.value)} className="w-full bg-white border border-slate-200 p-2 rounded-lg font-bold">
                            {allPlanCuentas.filter(pc => getCuentaTypes(pc).includes('Ingresos')).map(pc => (
                              <option key={pc.code} value={pc.code}>{pc.code} - {pc.name}</option>
                            ))}
                          </select>
                        </div>
                        <div className="space-y-1 text-left">
                          <label className="font-bold text-slate-500">Tipo de Documento</label>
                          <select value={ingTipoDoc} onChange={(e) => setIngTipoDoc(e.target.value)} className="w-full bg-white border border-slate-200 p-2 rounded-lg font-bold">
                            <option value="LIP">LIP (Liquidación de Ingresos Percibidos / Cartola Mineduc)</option>
                            <option value="RESOL">RESOL (Resolución Mineduc / Convenio)</option>
                            <option value="MEMO">MEMO (Memorándum Interno / Certificado Gasto)</option>
                            <option value="BOLE">BOLE (Boleta Electrónica de Ingreso)</option>
                            <option value="FACEL">FACEL (Factura Electrónica de Venta)</option>
                            <option value="ODE">ODE (Otro Documento Exento / Depósito Bancario)</option>
                          </select>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-1 text-left">
                          <label className="font-bold text-slate-500">Número Documento</label>
                          <input type="text" required placeholder="E.g. 9410" value={ingNroDoc} onChange={(e) => setIngNroDoc(e.target.value)} className="w-full bg-white border border-slate-200 p-2 rounded-lg font-mono font-bold" />
                        </div>
                        <div className="space-y-1 text-left">
                          <label className="font-bold text-slate-500">Monto del Ingreso ($)</label>
                          <input
                            type="text"
                            required
                            value={formatAccounting(ingMonto)}
                            onChange={(e) => setIngMonto(parseAccounting(e.target.value))}
                            placeholder="$0"
                            className="w-full bg-white border border-slate-200 p-2 rounded-lg font-mono font-black text-indigo-700 text-right"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-1 text-left">
                          <label className="font-bold text-slate-500">Fecha Documento</label>
                          <input type="date" required value={ingFechaDoc} onChange={(e) => setIngFechaDoc(e.target.value)} className="w-full bg-white border border-slate-200 p-2 rounded-lg" />
                        </div>
                        <div className="space-y-1 text-left">
                          <label className="font-bold text-slate-500">Fecha Ingreso Caja</label>
                          <input type="date" required value={ingFechaIng} onChange={(e) => setIngFechaIng(e.target.value)} className="w-full bg-white border border-slate-200 p-2 rounded-lg" />
                        </div>
                      </div>

                    </div>

                    <div className="space-y-1 text-left text-xs">
                      <label className="font-bold text-slate-500">Descripción / Glosa detallada</label>
                      <textarea required placeholder="Indique la justificación e imputación según el manual..." value={ingDesc} onChange={(e) => setIngDesc(e.target.value)} className="w-full bg-white border border-slate-200 p-2 rounded-lg h-16 resize-none" />
                    </div>

                    <div className="bg-slate-100/60 p-4 border border-slate-200 rounded-xl space-y-3 text-xs text-left">
                      <div className="font-bold text-slate-700 flex items-center gap-1">
                        <AlertCircle className="w-4 h-4 text-slate-500" />
                        <span>Estado de Seguimiento y Alertas</span>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <label className="flex items-start gap-2.5 cursor-pointer select-none">
                          <input 
                            type="checkbox" 
                            checked={ingPrioritario} 
                            onChange={(e) => setIngPrioritario(e.target.checked)} 
                            className="mt-0.5 rounded border-slate-300 text-indigo-650 focus:ring-indigo-500 w-4 h-4" 
                          />
                          <div>
                            <span className="font-bold text-slate-800 block">Prioridad Especial</span>
                            <span className="text-[11px] text-slate-500">Marcar si requiere revisión urgente o tiene importancia especial.</span>
                          </div>
                        </label>
                        
                        <div className="space-y-1.5">
                          <label className="flex items-start gap-2.5 cursor-pointer select-none">
                            <input 
                              type="checkbox" 
                              checked={ingConAlerta} 
                              onChange={(e) => setIngConAlerta(e.target.checked)} 
                              className="mt-0.5 rounded border-slate-300 text-indigo-650 focus:ring-indigo-500 w-4 h-4" 
                            />
                            <div>
                              <span className="font-bold text-slate-800 block">Establecer Alerta de Pendiente</span>
                              <span className="text-[11px] text-slate-500">Activar para complementar información o subir archivos más adelante.</span>
                            </div>
                          </label>
                          
                          {ingConAlerta && (
                            <input 
                              type="text" 
                              required
                              placeholder="E.g. Falta boleta original de depósito, subir antes de fin de mes." 
                              value={ingAlertaDetalle} 
                              onChange={(e) => setIngAlertaDetalle(e.target.value)} 
                              className="w-full bg-white border border-rose-250 focus:border-rose-400 focus:ring-rose-200 p-2 rounded-lg font-medium text-xs mt-1 text-slate-700 placeholder-slate-400" 
                            />
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="text-xs text-left">
                      <DocumentAttachmentWidget
                        fileUrl={ingRespaldoUrl}
                        fileName={ingRespaldoName}
                        onChange={(url, name) => {
                          setIngRespaldoUrl(url);
                          setIngRespaldoName(name);
                        }}
                        formKey="ingreso"
                      />
                    </div>

                    <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
                      <button type="button" onClick={() => {
                        setShowAddIngreso(false);
                        setEditingIngresoId(null);
                        setIngNroDoc('');
                        setIngDesc('');
                        setIngMonto('');
                        setIngFechaDoc('');
                        setIngFechaIng('');
                        setIngRespaldoUrl('');
                        setIngRespaldoName('');
                        setIngPrioritario(false);
                        setIngConAlerta(false);
                        setIngAlertaDetalle('');
                      }} className="px-4 py-2 bg-slate-200 hover:bg-slate-300 rounded-lg font-bold text-xs text-slate-800">Cancelar</button>
                      <button type="submit" className="px-4 py-2 bg-indigo-650 hover:bg-indigo-700 text-white font-extrabold rounded-lg text-xs">
                        {editingIngresoId ? 'Guardar Cambios' : 'Declarar Ingreso'}
                      </button>
                    </div>
                  </form>
                </div>
              )}

              <div className="overflow-x-auto border border-emerald-100 rounded-xl shadow-[0_2px_8px_-3px_rgba(16,185,129,0.08)]">
                <table className="w-full min-w-[1300px] text-left text-xs">
                  <thead className="bg-emerald-50/60 text-[10px] uppercase font-black tracking-wider text-emerald-800 border-b border-emerald-150">
                    <tr>
                      <th className="p-3">RBD Scope</th>
                      <th className="p-3">Subvención</th>
                      <th className="p-3">Cód. Cuenta</th>
                      <th className="p-3">Doc / Nro</th>
                      <th className="p-3">Fecha Doc.</th>
                      <th className="p-3">Fecha Ingreso</th>
                      <th className="p-3">Glosa Ingreso</th>
                      <th className="p-3 text-right">Monto</th>
                      <th className="p-3 text-center">Acciones</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-emerald-100/50 text-slate-700">
                    {filteredIngresos.length === 0 ? (
                      <tr>
                        <td colSpan={9} className="p-8 text-center text-slate-450 font-bold">
                          📭 No se encontraron ingresos con los filtros aplicados.
                        </td>
                      </tr>
                    ) : (
                      filteredIngresos.map(i => (
                        <tr key={i.id} className={`hover:bg-emerald-50/40 border-b border-emerald-100/60 last:border-0 transition-colors ${i.prioritario ? 'bg-amber-50/30 border-l-4 border-l-amber-500' : 'even:bg-emerald-50/15'}`}>
                          <td className="p-3">
                            <span className="bg-emerald-100/80 text-emerald-900 border border-emerald-200/50 font-bold px-1.5 py-0.5 rounded text-[10px] font-mono">{i.rbd}</span>
                          </td>
                          <td className="p-3">
                            <span className="text-[10px] font-black bg-emerald-50 text-emerald-700 border border-emerald-200/50 px-1.5 py-0.5 rounded uppercase">{i.subvencion}</span>
                          </td>
                          <td className="p-3">
                            <div className="font-mono font-bold text-emerald-700/90">{i.codigoCuenta}</div>
                            <div className="text-[10px] text-slate-500 font-medium truncate max-w-[160px] whitespace-normal" title={allPlanCuentas.find(p => p.code === i.codigoCuenta)?.name}>
                              {allPlanCuentas.find(p => p.code === i.codigoCuenta)?.name || 'Cuenta no encontrada'}
                            </div>
                          </td>
                          <td className="p-3">
                            <div className="flex flex-col gap-0.5">
                              <span className="font-mono font-bold text-emerald-950">{i.tipoDocumento} N° {i.nroDocumento}</span>
                              <div className="flex flex-wrap gap-1 mt-0.5">
                                {i.prioritario && (
                                  <span className="bg-amber-100 text-amber-800 border border-amber-200 px-1 py-0.2 rounded text-[8px] font-extrabold uppercase tracking-wider flex items-center gap-0.5">
                                    <AlertTriangle className="w-2.5 h-2.5 text-amber-600" /> Prioritario
                                  </span>
                                )}
                                {i.conAlerta && (
                                  <span className="bg-rose-100 text-rose-800 border border-rose-200 px-1 py-0.2 rounded text-[8px] font-extrabold uppercase tracking-wider flex items-center gap-0.5" title={i.alertaDetalle}>
                                    <AlertCircle className="w-2.5 h-2.5 text-rose-600" /> Alerta
                                  </span>
                                )}
                              </div>
                            </div>
                          </td>
                          <td className="p-3 text-slate-500 whitespace-nowrap">{i.fechaDocumento || '-'}</td>
                          <td className="p-3 text-slate-500 whitespace-nowrap">{i.fechaIngreso || '-'}</td>
                          <td className="p-3 max-w-[200px] truncate font-medium" title={i.descripcionIngreso}>{i.descripcionIngreso}</td>
                          <td className="p-3 font-black text-right text-emerald-700 text-sm whitespace-nowrap">{formatMoney(i.montoIngreso)}</td>
                          <td className="p-3">
                            <div className="flex items-center justify-center gap-1">
                              <button 
                                onClick={() => setViewingRecord({ type: 'ingreso', data: i })}
                                className="text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 p-1 rounded-md transition-colors cursor-pointer" 
                                title="Ver Detalle Completo"
                              >
                                <Info className="w-4 h-4" />
                              </button>
                              
                              {i.respaldoUrl && (
                                <button 
                                  onClick={() => setPreviewDoc({ url: i.respaldoUrl!, name: i.respaldoNombre || 'documento.jpg' })}
                                  className="text-emerald-600 hover:text-emerald-800 hover:bg-emerald-50 p-1 rounded-md transition-colors cursor-pointer" 
                                  title="Previsualizar Archivo"
                                >
                                  <Eye className="w-4 h-4" />
                                </button>
                              )}

                              {!isReadOnly && (
                                <>
                                  <button 
                                    onClick={() => startEditIngreso(i)}
                                    className="text-slate-500 hover:text-amber-600 hover:bg-amber-50 p-1 rounded-md transition-colors cursor-pointer" 
                                    title="Editar"
                                  >
                                    <Pencil className="w-4 h-4" />
                                  </button>

                                  <button 
                                    onClick={() => {
                                      if (confirm("¿Está seguro de eliminar este registro de ingreso?")) {
                                        deleteIngreso(i.id);
                                      }
                                    }} 
                                    className="text-slate-400 hover:text-rose-600 hover:bg-rose-50 p-1 rounded-md transition-colors cursor-pointer" 
                                    title="Eliminar"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </button>
                                </>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 2. REMUNERACIONES PERCIBIDAS TAB */}
          {activeBookTab === 'remuneraciones' && (
            <div className="bg-white border border-slate-200 rounded-2xl shadow-xs p-6 space-y-4">
              <div className="flex flex-wrap justify-between items-center gap-3">
                <div>
                  <h2 className="text-base font-black text-slate-900">Libro de Remuneraciones Percibidas</h2>
                  <p className="text-[11px] text-slate-500">Imputación mensual de personal docente y asistentes vinculada a subvenciones.</p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => printLandscapePDF('remuneraciones')}
                    className="bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 font-extrabold text-xs px-4 py-2.5 rounded-xl flex items-center gap-1.5 shadow-xs cursor-pointer transition-all hover:scale-102 active:scale-98"
                    title="Descargar Reporte PDF Horizontal"
                  >
                    <FileText className="w-4 h-4 text-amber-600" /> Descargar PDF
                  </button>
                  {isReadOnly ? (
                    <span className="text-xs bg-rose-50 border border-rose-200 text-rose-700 font-bold px-3 py-1.5 rounded-lg flex items-center gap-1.5">
                      🔒 Solo Lectura
                    </span>
                  ) : (
                    !showAddRemu && (
                      <button
                        onClick={() => setShowAddRemu(true)}
                        className="bg-amber-100 hover:bg-amber-200/80 text-amber-800 border border-amber-400 font-extrabold text-sm px-5 py-3 rounded-xl flex items-center gap-2 shadow-[0_2px_6px_-2px_rgba(245,158,11,0.2)] cursor-pointer transition-all hover:scale-102 active:scale-98"
                      >
                        <Plus className="w-4 h-4" /> Declarar Remuneración
                      </button>
                    )
                  )}
                </div>
              </div>

              {showAddRemu && (
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 space-y-4 animate-in slide-in-from-top duration-200">
                  <div className="flex justify-between items-center border-b border-slate-200 pb-3">
                    <h4 className="text-sm font-black flex items-center gap-1.5 text-slate-900">
                      {editingRemuId ? '📝 Editar Remuneración Escolar' : '💼 Imputar Remuneración Escolar'}
                    </h4>
                    <button type="button" onClick={() => {
                      setShowAddRemu(false);
                      setEditingRemuId(null);
                      setRemNroDoc('');
                      setRemDesc('');
                      setRemRut('');
                      setRemNombre('');
                      setRemMonto('');
                      setRemFechaPago('');
                      setRemRespaldoUrl('');
                      setRemRespaldoName('');
                      setRemContratoUrl('');
                      setRemContratoName('');
                      setRemOtroUrl('');
                      setRemOtroName('');
                      setRemPrioritario(false);
                      setRemConAlerta(false);
                      setRemAlertaDetalle('');
                    }} className="text-slate-400 hover:text-slate-600 font-extrabold text-lg">×</button>
                  </div>
                  <form onSubmit={handleAddRemuneracion} className="space-y-4 text-xs">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      
                      <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-1 text-left">
                          <label className="font-bold text-slate-500">Ámbito de Imputación</label>
                          <select value={remRbd} onChange={(e) => setRemRbd(e.target.value)} className="w-full bg-white border border-slate-200 p-2 rounded-lg font-bold">
                            {centroCostos.map(cc => (
                              <option key={cc.code} value={cc.code}>{cc.name}</option>
                            ))}
                          </select>
                        </div>
                        <div className="space-y-1 text-left">
                          <label className="font-bold text-slate-500">Fondo Subvención</label>
                          <select value={remSubvencion} onChange={(e) => setRemSubvencion(e.target.value as any)} className="w-full bg-white border border-slate-200 p-2 rounded-lg font-bold">
                            {allSubvenciones.map(s => (
                              <option key={s.id} value={s.id}>{s.name}</option>
                            ))}
                          </select>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-1 text-left">
                          <label className="font-bold text-slate-500">Plan de Cuentas</label>
                          <select value={remCodigo} onChange={(e) => setRemCodigo(e.target.value)} className="w-full bg-white border border-slate-200 p-2 rounded-lg font-bold">
                            {allPlanCuentas.filter(pc => getCuentaTypes(pc).includes('Remuneraciones')).map(pc => (
                              <option key={pc.code} value={pc.code}>{pc.code} - {pc.name}</option>
                            ))}
                          </select>
                        </div>
                        <div className="space-y-1 text-left">
                          <label className="font-bold text-slate-500">Tipo de Documento</label>
                          <select value={remTipoDoc} onChange={(e) => setRemTipoDoc(e.target.value)} className="w-full bg-white border border-slate-200 p-2 rounded-lg font-bold">
                            <option value="LIQ">LIQ (Liquidación de Sueldo)</option>
                            <option value="PLANILLA">PLANILLA (Nómina Firmada / Planilla de Declaración y Pago)</option>
                            <option value="FIN">FIN (Finiquito Laboral / Acta de Conciliación)</option>
                            <option value="RESOL">RESOL (Resolución Exenta / Decreto)</option>
                            <option value="ODE">ODE (Otro Documento Exento / Comprobante Transferencia)</option>
                            <option value="MEMO">MEMO (Memorándum de Pago Interno)</option>
                          </select>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-1 text-left">
                          <label className="font-bold text-slate-500">N° Folio Liquidación</label>
                          <input type="text" required placeholder="E.g. LIQ-06-2026" value={remNroDoc} onChange={(e) => setRemNroDoc(e.target.value)} className="w-full bg-white border border-slate-200 p-2 rounded-lg font-mono font-bold" />
                        </div>
                        <div className="space-y-1 text-left">
                          <label className="font-bold text-slate-500">Monto Líquido Pagado ($)</label>
                          <input
                            type="text"
                            required
                            value={formatAccounting(remMonto)}
                            onChange={(e) => setRemMonto(parseAccounting(e.target.value))}
                            placeholder="$0"
                            className="w-full bg-white border border-slate-200 p-2 rounded-lg font-mono font-black text-rose-600 text-right"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-3 gap-2 text-left">
                        <div className="space-y-1 col-span-2">
                          <label className="font-bold text-slate-500">Fecha de Pago</label>
                          <input type="date" required value={remFechaPago} onChange={(e) => setRemFechaPago(e.target.value)} className="w-full bg-white border border-slate-200 p-2 rounded-lg" />
                        </div>
                        <div className="space-y-1">
                          <label className="font-bold text-slate-500">Original</label>
                          <select value={remDocOrig} onChange={(e) => setRemDocOrig(e.target.value as any)} className="w-full bg-white border border-slate-200 p-2 rounded-lg font-bold">
                            <option value="SI">SI</option>
                            <option value="NO">NO</option>
                          </select>
                        </div>
                      </div>

                    </div>

                    <div className="bg-white p-4 rounded-xl border border-slate-200 space-y-3.5 shadow-sm">
                      <div className="flex justify-between items-center">
                        <span className="text-[10px] text-slate-400 uppercase font-black tracking-wider block">Ficha del Funcionario (Reuse / Auto-Fill sugerido)</span>
                        {remMatchedProv && (
                          <span className="bg-emerald-50 text-emerald-700 border border-emerald-250 text-[9px] font-mono font-black px-2 py-0.5 rounded-full flex items-center gap-1">
                            ✓ FUNCIONARIO REGISTRADO
                          </span>
                        )}
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <div className="space-y-1 text-left">
                          <label className="text-[10px] font-bold text-slate-500">RUT Funcionario</label>
                          <input type="text" required placeholder="12.345.678-K" value={remRut} onChange={(e) => setRemRut(e.target.value)} className="w-full bg-white border border-slate-200 p-2 rounded-lg font-mono font-bold" />
                        </div>
                        <div className="space-y-1 text-left">
                          <label className="text-[10px] font-bold text-slate-500">Nombre Completo</label>
                          <input type="text" required placeholder="E.g. Juan Pérez" value={remNombre} onChange={(e) => setRemNombre(e.target.value)} className="w-full bg-white border border-slate-200 p-2 rounded-lg font-bold" />
                        </div>
                      </div>

                      {/* Real-time exact match banner */}
                      {remMatchedProv && (
                        <div className="p-2 bg-emerald-50 border border-emerald-150 rounded-lg text-[10px] text-emerald-900 font-medium flex items-center gap-2">
                          <span className="font-bold text-emerald-800">✅ Coincide con:</span>
                          <span className="font-black bg-white/75 border border-emerald-100 px-2 py-0.5 rounded text-xs">{remMatchedProv.name}</span>
                        </div>
                      )}

                      {/* Filtered suggestions list */}
                      {remSuggestions.length > 0 && (
                        <div className="space-y-1 text-left mt-2 bg-slate-55 p-2 rounded-lg border border-slate-200">
                          <span className="text-[9px] text-indigo-700 font-black block uppercase tracking-wider">💡 Sugerencias de funcionarios existentes:</span>
                          <div className="flex flex-wrap gap-1 max-h-24 overflow-y-auto pt-1">
                            {remSuggestions.map(p => (
                              <button
                                key={p.id}
                                type="button"
                                onClick={() => selectSuggestedProvider(p, 'remu')}
                                className="px-2 py-1 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 rounded text-[9.5px] cursor-pointer font-bold text-indigo-800 transition-all"
                              >
                                {p.rut} | {p.name}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Default list if input is empty */}
                      {!remRut && !remNombre && proveedores.length > 0 && (
                        <div className="space-y-1 text-left">
                          <span className="text-[9px] text-slate-400 block font-bold">Autocompletar prestadores guardados:</span>
                          <div className="flex flex-wrap gap-1 max-h-24 overflow-y-auto">
                            {proveedores.slice(0, 5).map(p => (
                              <button key={p.id} type="button" onClick={() => selectSuggestedProvider(p, 'remu')} className="px-2 py-1 bg-white hover:bg-slate-100 border border-slate-200 rounded text-[9.5px] cursor-pointer font-bold text-slate-700">
                                {p.name}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="space-y-1 text-left">
                      <label className="font-bold text-slate-500">Glosa / Concepto del Gasto</label>
                      <input type="text" required placeholder="Docente básica, 44 horas, mes de junio..." value={remDesc} onChange={(e) => setRemDesc(e.target.value)} className="w-full bg-white border border-slate-200 p-2 rounded-lg" />
                    </div>

                    <PaymentSelectionWidget
                      isMultiple={remIsMultiplePagos}
                      setIsMultiple={setRemIsMultiplePagos}
                      singleMedio={remMedioPago}
                      setSingleMedio={setRemMedioPago}
                      singleCuenta={remCuentaOrigen}
                      setSingleCuenta={setRemCuentaOrigen}
                      singleFolioNC={remFolioNotaCredito}
                      setSingleFolioNC={setRemFolioNotaCredito}
                      singleFolioFact={remFolioFacturaOrigen}
                      setSingleFolioFact={setRemFolioFacturaOrigen}
                      singleRef={remReferencia}
                      setSingleRef={setRemReferencia}
                      pagos={remPagos}
                      setPagos={setRemPagos}
                      totalMonto={Number(remMonto)}
                      savedAccounts={savedBankAccounts.map(a => a.name)}
                    />

                    <div className="flex items-center gap-2 py-1 select-none text-left">
                      <input
                        type="checkbox"
                        id="rem-gasto-no-rendible"
                        checked={remGastoNoRendibleSupereduc}
                        onChange={(e) => setRemGastoNoRendibleSupereduc(e.target.checked)}
                        className="rounded text-indigo-600 focus:ring-indigo-500 h-3.5 w-3.5"
                      />
                      <label htmlFor="rem-gasto-no-rendible" className="font-bold text-slate-700 cursor-pointer">
                        Gasto no rendible en rendición de cuentas Superintendencia de Educación
                      </label>
                    </div>

                    <div className="space-y-2">
                      <span className="text-[10px] uppercase font-black text-slate-500 block">Documentos Respaldos</span>
                      <DocumentAttachmentWidget
                        fileUrl={remRespaldoUrl}
                        fileName={remRespaldoName}
                        onChange={(url, name) => {
                          setRemRespaldoUrl(url);
                          setRemRespaldoName(name);
                        }}
                        formKey="remuneracion"
                        label="Liquidación Respaldo Principal"
                      />
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                        <DocumentAttachmentWidget
                          fileUrl={remContratoUrl}
                          fileName={remContratoName}
                          onChange={(url, name) => {
                            setRemContratoUrl(url);
                            setRemContratoName(name);
                          }}
                          formKey="remuneracion-contrato"
                          label="Contrato de Prestación"
                        />
                        <DocumentAttachmentWidget
                          fileUrl={remOtroUrl}
                          fileName={remOtroName}
                          onChange={(url, name) => {
                            setRemOtroUrl(url);
                            setRemOtroName(name);
                          }}
                          formKey="remuneracion-otro"
                          label="Documento Personalizado"
                        />
                      </div>
                    </div>

                    <div className="bg-slate-100/60 p-4 border border-slate-200 rounded-xl space-y-3 text-xs text-left">
                      <div className="font-bold text-slate-700 flex items-center gap-1">
                        <AlertCircle className="w-4 h-4 text-slate-500" />
                        <span>Estado de Seguimiento y Alertas</span>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <label className="flex items-start gap-2.5 cursor-pointer select-none">
                          <input 
                            type="checkbox" 
                            checked={remPrioritario} 
                            onChange={(e) => setRemPrioritario(e.target.checked)} 
                            className="mt-0.5 rounded border-slate-300 text-indigo-650 focus:ring-indigo-500 w-4 h-4" 
                          />
                          <div>
                            <span className="font-bold text-slate-800 block">Prioridad Especial</span>
                            <span className="text-[11px] text-slate-500">Marcar si requiere revisión urgente o tiene importancia especial.</span>
                          </div>
                        </label>
                        
                        <div className="space-y-1.5">
                          <label className="flex items-start gap-2.5 cursor-pointer select-none">
                            <input 
                              type="checkbox" 
                              checked={remConAlerta} 
                              onChange={(e) => setRemConAlerta(e.target.checked)} 
                              className="mt-0.5 rounded border-slate-300 text-indigo-650 focus:ring-indigo-500 w-4 h-4" 
                            />
                            <div>
                              <span className="font-bold text-slate-800 block">Establecer Alerta de Pendiente</span>
                              <span className="text-[11px] text-slate-500">Activar para complementar información o subir archivos más adelante.</span>
                            </div>
                          </label>
                          
                          {remConAlerta && (
                            <input 
                              type="text" 
                              required
                              placeholder="E.g. Falta firma en liquidación, subir respaldo firmado antes de rendir." 
                              value={remAlertaDetalle} 
                              onChange={(e) => setRemAlertaDetalle(e.target.value)} 
                              className="w-full bg-white border border-rose-250 focus:border-rose-400 focus:ring-rose-200 p-2 rounded-lg font-medium text-xs mt-1 text-slate-700 placeholder-slate-400" 
                            />
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
                      <button type="button" onClick={() => {
                        setShowAddRemu(false);
                        setEditingRemuId(null);
                        setRemNroDoc('');
                        setRemDesc('');
                        setRemRut('');
                        setRemNombre('');
                        setRemMonto('');
                        setRemFechaPago('');
                        setRemRespaldoUrl('');
                        setRemRespaldoName('');
                        setRemContratoUrl('');
                        setRemContratoName('');
                        setRemOtroUrl('');
                        setRemOtroName('');
                        setRemPrioritario(false);
                        setRemConAlerta(false);
                        setRemAlertaDetalle('');
                      }} className="px-4 py-2 bg-slate-200 hover:bg-slate-300 rounded-lg font-bold text-slate-800">Cancelar</button>
                      <button type="submit" className="px-4 py-2 bg-indigo-650 hover:bg-indigo-700 text-white font-extrabold rounded-lg">
                        {editingRemuId ? 'Guardar Cambios' : 'Imputar Sueldo'}
                      </button>
                    </div>
                  </form>
                </div>
              )}

              <div className="overflow-x-auto border border-amber-100 rounded-xl shadow-[0_2px_8px_-3px_rgba(245,158,11,0.08)]">
                <table className="w-full min-w-[1500px] text-left text-xs">
                  <thead className="bg-amber-50/60 text-[10px] uppercase font-black tracking-wider text-amber-800 border-b border-amber-150">
                    <tr>
                      <th className="p-3">RBD Scope</th>
                      <th className="p-3">Subvención</th>
                      <th className="p-3">Cód. Cuenta</th>
                      <th className="p-3">Doc / Nro</th>
                      <th className="p-3">Fecha Doc.</th>
                      <th className="p-3">Fecha Pago</th>
                      <th className="p-3">Funcionario / RUT</th>
                      <th className="p-3">Monto Gasto</th>
                      <th className="p-3">Monto Doc.</th>
                      <th className="p-3 text-center">Original</th>
                      <th className="p-3 text-center">Acciones</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-amber-100/50 text-slate-700">
                    {filteredRemuneraciones.length === 0 ? (
                      <tr>
                        <td colSpan={11} className="p-8 text-center text-slate-450 font-bold">
                          📭 No se encontraron remuneraciones con los filtros aplicados.
                        </td>
                      </tr>
                    ) : (
                      filteredRemuneraciones.map(r => (
                        <tr key={r.id} className={`hover:bg-amber-50/40 border-b border-amber-100/60 last:border-0 transition-colors ${r.prioritario ? 'bg-amber-50/30 border-l-4 border-l-amber-500' : 'even:bg-amber-50/15'}`}>
                          <td className="p-3">
                            <span className="bg-amber-100/80 text-amber-900 border border-amber-200/50 font-bold px-1.5 py-0.5 rounded text-[10px] font-mono">{r.rbd}</span>
                          </td>
                          <td className="p-3">
                            <span className="text-[10px] font-black bg-amber-50 text-amber-700 border border-amber-200/50 px-1.5 py-0.5 rounded uppercase">{r.subvencion}</span>
                          </td>
                          <td className="p-3">
                            <div className="font-mono font-bold text-amber-700/90">{r.codigoCuenta}</div>
                            <div className="text-[10px] text-slate-500 font-medium truncate max-w-[160px] whitespace-normal" title={allPlanCuentas.find(p => p.code === r.codigoCuenta)?.name}>
                              {allPlanCuentas.find(p => p.code === r.codigoCuenta)?.name || 'Cuenta no encontrada'}
                            </div>
                          </td>
                          <td className="p-3">
                            <div className="flex flex-col gap-0.5">
                              <span className="font-mono font-bold text-amber-950">{r.tipoDocumento} N° {r.nroDocumento}</span>
                              <div className="flex flex-wrap gap-1 mt-0.5">
                                {r.prioritario && (
                                  <span className="bg-amber-100 text-amber-800 border border-amber-200 px-1 py-0.2 rounded text-[8px] font-extrabold uppercase tracking-wider flex items-center gap-0.5">
                                    <AlertTriangle className="w-2.5 h-2.5 text-amber-600" /> Prioritario
                                  </span>
                                )}
                                {r.conAlerta && (
                                  <span className="bg-rose-100 text-rose-800 border border-rose-200 px-1 py-0.2 rounded text-[8px] font-extrabold uppercase tracking-wider flex items-center gap-0.5" title={r.alertaDetalle}>
                                    <AlertCircle className="w-2.5 h-2.5 text-rose-600" /> Alerta
                                  </span>
                                )}
                              </div>
                            </div>
                          </td>
                          <td className="p-3 text-slate-500 whitespace-nowrap">{r.fechaDocumento || '-'}</td>
                          <td className="p-3 text-slate-500 whitespace-nowrap">{r.fechaPago || '-'}</td>
                          <td className="p-3">
                            <div className="font-bold text-slate-850">{r.nombreProveedor}</div>
                            <div className="text-[10px] text-slate-400 font-mono">{r.rutProveedor}</div>
                            <div className="text-[10px] text-indigo-700 font-bold mt-1 flex flex-col gap-0.5">
                              {r.isMultiplePagos && r.pagos && r.pagos.length > 0 ? (
                                <div className="space-y-1">
                                  <span className="bg-purple-100 text-indigo-900 px-1.5 py-0.5 rounded text-[8.5px] uppercase font-black">Pagos Combinados ({r.pagos.length})</span>
                                </div>
                              ) : (
                                <>
                                  <span className="bg-slate-100 px-1.5 py-0.5 rounded w-fit text-[9px] uppercase tracking-wider">{r.medioPago || 'Efectivo'}</span>
                                  {r.cuentaOrigen && <span className="text-slate-500 font-mono font-medium truncate max-w-[150px]" title={r.cuentaOrigen}>🏦 {r.cuentaOrigen}</span>}
                                  {r.folioNotaCredito && <span className="text-[8.5px] text-amber-600 block font-bold">📄 NC: {r.folioNotaCredito}</span>}
                                  {r.referencia && <span className="text-[8.5px] text-indigo-600 block font-bold">Ref: {r.referencia}</span>}
                                </>
                              )}
                              {r.gastoNoRendibleSupereduc && (
                                <span className="bg-rose-100 text-rose-850 px-1.5 py-0.5 rounded w-fit text-[8px] font-black tracking-wide uppercase border border-rose-200 mt-1">
                                  No Rendible Supereduc
                                </span>
                              )}
                            </div>
                          </td>
                          <td className="p-3 font-bold text-rose-600 text-sm whitespace-nowrap">{formatMoney(r.montoGasto)}</td>
                          <td className="p-3 text-slate-500 font-mono whitespace-nowrap">{formatMoney(r.montoDocumento)}</td>
                          <td className="p-3 text-center">
                            <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${r.documentoOriginal === 'SI' ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-500'}`}>{r.documentoOriginal}</span>
                          </td>
                          <td className="p-3">
                            <div className="flex items-center justify-center gap-1">
                              <button 
                                onClick={() => setViewingRecord({ type: 'remu', data: r })}
                                className="text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 p-1 rounded-md transition-colors cursor-pointer" 
                                title="Ver Detalle Completo"
                              >
                                <Info className="w-4 h-4" />
                              </button>

                              {r.respaldoUrl && (
                                <button 
                                  onClick={() => setPreviewDoc({ url: r.respaldoUrl!, name: r.respaldoNombre || 'documento.jpg' })}
                                  className="text-emerald-650 hover:text-emerald-800 p-1 cursor-pointer rounded-md hover:bg-emerald-50 transition-colors" 
                                  title="Ver Respaldo Digital"
                                >
                                  <Eye className="w-4 h-4" />
                                </button>
                              )}
                              
                              {r.contratoUrl && (
                                <button 
                                  onClick={() => setPreviewDoc({ url: r.contratoUrl!, name: r.contratoNombre || 'contrato.pdf' })}
                                  className="text-indigo-650 hover:text-indigo-800 p-1 cursor-pointer rounded-md hover:bg-indigo-50 transition-colors" 
                                  title="Ver Contrato"
                                >
                                  <FileCheck className="w-4 h-4 text-indigo-600" />
                                </button>
                              )}

                              {r.otroDocumentoUrl && (
                                <button 
                                  onClick={() => setPreviewDoc({ url: r.otroDocumentoUrl!, name: r.otroDocumentoNombre || 'documento_adicional.pdf' })}
                                  className="text-cyan-650 hover:text-cyan-800 p-1 cursor-pointer rounded-md hover:bg-cyan-50 transition-colors" 
                                  title="Ver Doc. Adicional"
                                >
                                  <Paperclip className="w-4 h-4 text-cyan-600" />
                                </button>
                              )}

                              {!isReadOnly && (
                                <>
                                  <button 
                                    onClick={() => startEditRemuneracion(r)}
                                    className="text-slate-500 hover:text-amber-650 hover:bg-amber-50 p-1 rounded-md transition-colors cursor-pointer" 
                                    title="Editar"
                                  >
                                    <Pencil className="w-4 h-4" />
                                  </button>

                                  <button 
                                    onClick={() => {
                                      if (confirm("¿Está seguro de eliminar esta remuneración?")) {
                                        deleteRemuneracion(r.id);
                                      }
                                    }} 
                                    className="text-slate-400 hover:text-rose-600 hover:bg-rose-50 p-1 rounded-md transition-colors cursor-pointer" 
                                    title="Eliminar"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </button>
                                </>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 3. HONORARIOS PERCIBIDOS TAB */}
          {activeBookTab === 'honorarios' && (
            <div className="bg-white border border-slate-200 rounded-2xl shadow-xs p-6 space-y-4">
              <div className="flex flex-wrap justify-between items-center gap-3">
                <div>
                  <h2 className="text-base font-black text-slate-900">Libro de Honorarios Percibidos</h2>
                  <p className="text-[11px] text-slate-500">Registro de prestaciones transitorias y boletas de honorarios profesionales de segunda categoría.</p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => printLandscapePDF('honorarios')}
                    className="bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 font-extrabold text-xs px-4 py-2.5 rounded-xl flex items-center gap-1.5 shadow-xs cursor-pointer transition-all hover:scale-102 active:scale-98"
                    title="Descargar Reporte PDF Horizontal"
                  >
                    <FileText className="w-4 h-4 text-purple-600" /> Descargar PDF
                  </button>
                  {isReadOnly ? (
                    <span className="text-xs bg-rose-50 border border-rose-200 text-rose-700 font-bold px-3 py-1.5 rounded-lg flex items-center gap-1.5">
                      🔒 Solo Lectura
                    </span>
                  ) : (
                    !showAddHono && (
                      <button
                        onClick={() => setShowAddHono(true)}
                        className="bg-purple-100 hover:bg-purple-200/80 text-purple-800 border border-purple-400 font-extrabold text-sm px-5 py-3 rounded-xl flex items-center gap-2 shadow-[0_2px_6px_-2px_rgba(139,92,246,0.2)] cursor-pointer transition-all hover:scale-102 active:scale-98"
                      >
                        <Plus className="w-4 h-4" /> Declarar Boleta de Honorarios
                      </button>
                    )
                  )}
                </div>
              </div>

              {showAddHono && (
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 space-y-4 animate-in slide-in-from-top duration-200">
                  <div className="flex justify-between items-center border-b border-slate-200 pb-3">
                    <h4 className="text-sm font-black flex items-center gap-1.5 text-slate-900">
                      {editingHonoId ? '📝 Editar Boleta de Honorarios (SII F29)' : '📄 Declarar Boleta de Honorarios (SII F29)'}
                    </h4>
                    <button type="button" onClick={resetHonoForm} className="text-slate-400 hover:text-slate-600 font-extrabold text-lg">×</button>
                  </div>
                  <form onSubmit={handleAddHonorario} className="space-y-4 text-xs">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      
                      <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-1 text-left">
                          <label className="font-bold text-slate-500">Ámbito Imputación</label>
                          <select value={honRbd} onChange={(e) => setHonoRbd(e.target.value)} className="w-full bg-white border border-slate-200 p-2 rounded-lg font-bold">
                            {centroCostos.map(cc => (
                              <option key={cc.code} value={cc.code}>{cc.name}</option>
                            ))}
                          </select>
                        </div>
                        <div className="space-y-1 text-left">
                          <label className="font-bold text-slate-500">Fondo Subvención</label>
                          <select value={honSubvencion} onChange={(e) => setHonoSubvencion(e.target.value as any)} className="w-full bg-white border border-slate-200 p-2 rounded-lg font-bold">
                            {allSubvenciones.map(s => (
                              <option key={s.id} value={s.id}>{s.name}</option>
                            ))}
                          </select>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-1 text-left">
                          <label className="font-bold text-slate-500">Plan de Cuentas</label>
                          <select value={honCodigo} onChange={(e) => setHonoCodigo(e.target.value)} className="w-full bg-white border border-slate-200 p-2 rounded-lg font-bold">
                            {allPlanCuentas.filter(pc => getCuentaTypes(pc).includes('Honorarios')).map(pc => (
                              <option key={pc.code} value={pc.code}>{pc.code} - {pc.name}</option>
                            ))}
                          </select>
                        </div>
                        <div className="space-y-1 text-left">
                          <label className="font-bold text-slate-500">Tipo de Documento</label>
                          <select value={honTipoDoc} onChange={(e) => setHonoTipoDoc(e.target.value as any)} className="w-full bg-white border border-slate-200 p-2 rounded-lg font-bold">
                            <option value="BHE">BHE (Boleta de Honorarios Electrónica - SII)</option>
                            <option value="BOLH">BOLH (Boleta de Honorarios Manual / Papel)</option>
                            <option value="BOLHE">BOLHE (Boleta de Honorarios de Terceros)</option>
                            <option value="F29">F29 (Impuesto Retención F29 / Pago de Tasa)</option>
                            <option value="BPST">BPST (Boleta Prestación Servicios Terceros Manual)</option>
                            <option value="BPSTE">BPSTE (Boleta Prestación Servicios Terceros Electrónica)</option>
                            <option value="BOL">BOL (Boleta de Venta / Servicio regular)</option>
                            <option value="ODE">ODE (Otro Documento Exento / Transferencia)</option>
                          </select>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-1 text-left">
                          <label className="font-bold text-slate-500">Número de Boleta / Doc</label>
                          <input type="text" required placeholder="E.g. 481" value={honNroDoc} onChange={(e) => setHonoNroDoc(e.target.value)} className="w-full bg-white border border-slate-200 p-2 rounded-lg font-mono font-bold" />
                        </div>
                        <div className="space-y-1 text-left">
                          <div className="flex justify-between items-center">
                            <label className="font-bold text-slate-500">Tasa de Impuesto (%)</label>
                            <button
                              type="button"
                              onClick={() => {
                                const newCustom = !isCustomTaxRate;
                                setIsCustomTaxRate(newCustom);
                                if (!newCustom) {
                                  // Reset to standard
                                  setHonTaxRate(13.75);
                                  if (honMontoBruto !== '') {
                                    recalculateFromBruto(Number(honMontoBruto), 13.75);
                                  } else if (honMontoNeto !== '') {
                                    recalculateFromNeto(Number(honMontoNeto), 13.75);
                                  }
                                }
                              }}
                              className="text-[10px] text-indigo-650 hover:text-indigo-800 font-extrabold flex items-center gap-0.5"
                            >
                              {isCustomTaxRate ? '📋 Seleccionar de Lista' : '✍️ Escribir Tasa Manual'}
                            </button>
                          </div>
                          <div className="relative">
                            {isCustomTaxRate ? (
                              <div className="relative">
                                <input
                                  type="number"
                                  step="0.01"
                                  min="0"
                                  max="100"
                                  required
                                  value={honTaxRate}
                                  onChange={(e) => {
                                    const newRate = parseFloat(e.target.value) || 0;
                                    setHonTaxRate(newRate);
                                    if (honMontoBruto !== '') {
                                      recalculateFromBruto(Number(honMontoBruto), newRate);
                                    } else if (honMontoNeto !== '') {
                                      recalculateFromNeto(Number(honMontoNeto), newRate);
                                    }
                                  }}
                                  className="w-full bg-white border border-slate-200 p-2 pr-8 rounded-lg font-mono font-bold text-slate-800"
                                  placeholder="Escribe la tasa (ej: 13.75)"
                                />
                                <span className="absolute right-3 top-2.5 text-slate-400 font-bold">%</span>
                              </div>
                            ) : (
                              <select
                                value={honTaxRate}
                                onChange={(e) => {
                                  const val = e.target.value;
                                  if (val === 'custom') {
                                    setIsCustomTaxRate(true);
                                  } else {
                                    const newRate = Number(val);
                                    setHonTaxRate(newRate);
                                    if (honMontoBruto !== '') {
                                      recalculateFromBruto(Number(honMontoBruto), newRate);
                                    } else if (honMontoNeto !== '') {
                                      recalculateFromNeto(Number(honMontoNeto), newRate);
                                    }
                                  }
                                }}
                                className="w-full bg-white border border-slate-200 p-2 rounded-lg font-bold text-slate-800"
                              >
                                <option value={13.75}>13.75% (2024)</option>
                                <option value={14.5}>14.50% (2025)</option>
                                <option value={15.25}>15.25% (2026)</option>
                                <option value={10}>10.00% (Histórico)</option>
                                <option value="custom">⚙️ Otra Tasa (Escribir)...</option>
                              </select>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="grid grid-cols-3 gap-3">
                        <div className="space-y-1 text-left">
                          <label className="font-bold text-slate-500">Monto Bruto ($)</label>
                          <input
                            type="text"
                            required
                            value={formatAccounting(honMontoBruto)}
                            onChange={(e) => recalculateFromBruto(parseAccounting(e.target.value))}
                            placeholder="$0"
                            className="w-full bg-white border border-slate-200 p-2 rounded-lg font-mono font-bold text-right"
                          />
                        </div>
                        <div className="space-y-1 text-left">
                          <label className="font-bold text-slate-500 font-mono text-[10px]">Retención ({honTaxRate}%)</label>
                          <input
                            type="text"
                            value={formatAccounting(honMontoImpuesto)}
                            onChange={(e) => recalculateFromImpuesto(parseAccounting(e.target.value))}
                            placeholder="$0"
                            className="w-full bg-slate-50 border border-slate-200 p-2 rounded-lg font-mono font-bold text-right text-slate-600"
                          />
                        </div>
                        <div className="space-y-1 text-left">
                          <label className="font-bold text-slate-500">Monto Neto ($)</label>
                          <input
                            type="text"
                            value={formatAccounting(honMontoNeto)}
                            onChange={(e) => recalculateFromNeto(parseAccounting(e.target.value))}
                            placeholder="$0"
                            className="w-full bg-white border border-slate-200 p-2 rounded-lg font-mono font-bold text-right"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-3 text-left">
                        <div className="space-y-1">
                          <label className="font-bold text-slate-500">Fecha de Pago</label>
                          <input type="date" required value={honFechaPago} onChange={(e) => setHonoFechaPago(e.target.value)} className="w-full bg-white border border-slate-200 p-2 rounded-lg" />
                        </div>
                        <div className="space-y-1">
                          <label className="font-bold text-slate-500">Retenedor de Impuesto</label>
                          <select value={honRetieneImpuesto} onChange={(e) => setHonRetieneImpuesto(e.target.value as any)} className="w-full bg-white border border-slate-200 p-2 rounded-lg font-bold">
                            <option value="emisor">Emisor (Profesional)</option>
                            <option value="receptor">Receptor (Establecimiento)</option>
                          </select>
                        </div>
                      </div>

                      {/* Resumen de cálculo de Honorarios */}
                      <div className="p-3 bg-indigo-50 border border-indigo-150 rounded-xl text-left text-[11px] space-y-1.5 shadow-2xs mt-1">
                        <div className="flex justify-between items-center text-indigo-950">
                          <span className="font-extrabold text-indigo-900">RESUMEN DE PAGO</span>
                          <span className="font-black text-indigo-700 font-mono text-xs">
                            Monto a Transferir: {formatMoney(Number(honMonto) || 0)}
                          </span>
                        </div>
                        <p className="text-indigo-900 leading-normal">
                          {honRetieneImpuesto === 'receptor' ? (
                            <>
                              El establecimiento retiene el impuesto, por lo que el pago al profesional se realiza por el <strong>Valor Neto ({formatMoney(Number(honMontoNeto) || 0)})</strong>. El impuesto retenido de <strong>{formatMoney(Number(honMontoImpuesto) || 0)}</strong> debe ser declarado en el Formulario F-29.
                            </>
                          ) : (
                            <>
                              El profesional (emisor) retiene su impuesto, por lo que el pago al profesional se realiza por el <strong>Valor Bruto ({formatMoney(Number(honMontoBruto) || 0)})</strong>.
                            </>
                          )}
                        </p>
                      </div>

                      {honRetieneImpuesto === 'receptor' && (
                        <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-left text-[11px] text-amber-950 space-y-1 shadow-2xs mt-1 animate-fade-in">
                          <div className="flex items-center gap-1.5 font-extrabold text-amber-900">
                            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                            <span>DECLARACIÓN OBLIGATORIA F-29</span>
                          </div>
                          <p className="font-semibold leading-relaxed">
                            Al ser retenido por el receptor, <strong className="font-black text-rose-700 underline">este gasto debe ser informado y declarado en el Formulario F-29</strong> del periodo correspondiente.
                          </p>
                        </div>
                      )}

                    </div>

                    <div className="bg-white p-4 rounded-xl border border-slate-200 space-y-3.5 shadow-sm">
                      <div className="flex justify-between items-center">
                        <span className="text-[10px] text-slate-400 uppercase font-black tracking-wider block">Ficha del Profesional (Sugerencia Proveedor)</span>
                        {honMatchedProv && (
                          <span className="bg-emerald-50 text-emerald-700 border border-emerald-250 text-[9px] font-mono font-black px-2 py-0.5 rounded-full flex items-center gap-1">
                            ✓ PROFESIONAL REGISTRADO
                          </span>
                        )}
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <div className="space-y-1 text-left">
                          <label className="text-[10px] font-bold text-slate-500">RUT Profesional</label>
                          <input type="text" required placeholder="12.345.678-K" value={honRut} onChange={(e) => setHonoRut(e.target.value)} className="w-full bg-white border border-slate-200 p-2 rounded-lg font-mono font-bold" />
                        </div>
                        <div className="space-y-1 text-left">
                          <label className="text-[10px] font-bold text-slate-500">Nombre Completo</label>
                          <input type="text" required placeholder="E.g. Alicia Marín" value={honNombre} onChange={(e) => setHonoName(e.target.value)} className="w-full bg-white border border-slate-200 p-2 rounded-lg font-bold" />
                        </div>
                      </div>

                      {/* Real-time exact match banner */}
                      {honMatchedProv && (
                        <div className="p-2 bg-emerald-50 border border-emerald-150 rounded-lg text-[10px] text-emerald-900 font-medium flex items-center gap-2">
                          <span className="font-bold text-emerald-800">✅ Coincide con:</span>
                          <span className="font-black bg-white/75 border border-emerald-100 px-2 py-0.5 rounded text-xs">{honMatchedProv.name}</span>
                        </div>
                      )}

                      {/* Filtered suggestions list */}
                      {honSuggestions.length > 0 && (
                        <div className="space-y-1 text-left mt-2 bg-slate-55 p-2 rounded-lg border border-slate-200">
                          <span className="text-[9px] text-indigo-700 font-black block uppercase tracking-wider">💡 Sugerencias de profesionales existentes:</span>
                          <div className="flex flex-wrap gap-1 max-h-24 overflow-y-auto pt-1">
                            {honSuggestions.map(p => (
                              <button
                                key={p.id}
                                type="button"
                                onClick={() => selectSuggestedProvider(p, 'hono')}
                                className="px-2 py-1 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 rounded text-[9.5px] cursor-pointer font-bold text-indigo-800 transition-all"
                              >
                                {p.rut} | {p.name}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Default list if input is empty */}
                      {!honRut && !honNombre && proveedores.length > 0 && (
                        <div className="space-y-1 text-left">
                          <span className="text-[9px] text-slate-400 block font-bold">Autocompletar con prestadores guardados:</span>
                          <div className="flex flex-wrap gap-1 max-h-24 overflow-y-auto">
                            {proveedores.slice(0, 5).map(p => (
                              <button key={p.id} type="button" onClick={() => selectSuggestedProvider(p, 'hono')} className="px-2 py-1 bg-white hover:bg-slate-100 border border-slate-200 rounded text-[9.5px] cursor-pointer font-bold text-slate-700">
                                {p.name}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="space-y-1 text-left">
                      <label className="font-bold text-slate-500">Descripción del Servicio / Glosa</label>
                      <input type="text" required placeholder="Taller de robótica educativa, mes de junio..." value={honDesc} onChange={(e) => setHonoDesc(e.target.value)} className="w-full bg-white border border-slate-200 p-2 rounded-lg" />
                    </div>

                    {/* Contract association option */}
                    <div className="bg-slate-50/70 p-3.5 border border-slate-150 rounded-xl space-y-3 text-left">
                      <label className="flex items-start gap-2.5 cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={honAsociadoContrato}
                          onChange={(e) => setHonAsociadoContrato(e.target.checked)}
                          className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 w-4 h-4 mt-0.5"
                        />
                        <div>
                          <span className="font-bold text-slate-800 text-xs block">Asociar pago de boleta a un Contrato</span>
                          <span className="text-[11px] text-slate-500">Permite agrupar y hacer un seguimiento ordenado de todas las boletas de honorarios asociadas a un mismo contrato.</span>
                        </div>
                      </label>

                      {honAsociadoContrato && (
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-3 border-t border-slate-200/60">
                          <div className="space-y-1">
                            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Nombre o Identificador del Contrato</label>
                            <input
                              type="text"
                              required
                              list="existing-contracts"
                              placeholder="Ej: Contrato Taller Robótica 2026, Alicia M."
                              value={honContratoNombreAsociado}
                              onChange={(e) => setHonContratoNombreAsociado(e.target.value)}
                              className="w-full bg-white border border-slate-200 p-2 rounded-lg text-xs font-bold text-slate-800"
                            />
                            <datalist id="existing-contracts">
                              {Array.from(
                                new Set(
                                  honorarios
                                    .map(h => h.contratoNombreAsociado)
                                    .filter((name): name is string => typeof name === 'string' && name.trim() !== '')
                                )
                              ).map(name => (
                                <option key={name} value={name} />
                              ))}
                            </datalist>
                          </div>

                          <div className="space-y-1">
                            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Tipo de Pago / Cuota</label>
                            <select
                              value={honTipoPagoContrato}
                              onChange={(e) => setHonTipoPagoContrato(e.target.value)}
                              className="w-full bg-white border border-slate-200 p-2 rounded-lg text-xs font-bold text-slate-800"
                            >
                              <option value="Mensualidad">Mensualidad / Pago Mensual</option>
                              <option value="Pago Inicial">Pago Inicial / Abono / Pie</option>
                              <option value="Avance">Pago por Avance / Hito</option>
                              <option value="Finiquito">Pago Final / Finiquito</option>
                              <option value="Otro">Otro Tipo de Pago</option>
                            </select>
                          </div>

                          <div className="space-y-1">
                            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Detalle de Cuota / Hito</label>
                            <input
                              type="text"
                              placeholder="Ej: Cuota 2 de 6, Abono de Inicio"
                              value={honDetallePagoContrato}
                              onChange={(e) => setHonDetallePagoContrato(e.target.value)}
                              className="w-full bg-white border border-slate-200 p-2 rounded-lg text-xs text-slate-800 font-medium"
                            />
                          </div>
                        </div>
                      )}
                    </div>

                    <PaymentSelectionWidget
                      isMultiple={honIsMultiplePagos}
                      setIsMultiple={setHonIsMultiplePagos}
                      singleMedio={honMedioPago}
                      setSingleMedio={setHonMedioPago}
                      singleCuenta={honCuentaOrigen}
                      setSingleCuenta={setHonCuentaOrigen}
                      singleFolioNC={honFolioNotaCredito}
                      setSingleFolioNC={setHonFolioNotaCredito}
                      singleFolioFact={honFolioFacturaOrigen}
                      setSingleFolioFact={setHonFolioFacturaOrigen}
                      singleRef={honReferencia}
                      setSingleRef={setHonReferencia}
                      pagos={honPagos}
                      setPagos={setHonPagos}
                      totalMonto={Number(honMonto)}
                      savedAccounts={savedBankAccounts.map(a => a.name)}
                    />

                    <div className="flex items-center gap-2 py-1 select-none text-left">
                      <input
                        type="checkbox"
                        id="hon-gasto-no-rendible"
                        checked={honGastoNoRendibleSupereduc}
                        onChange={(e) => setHonGastoNoRendibleSupereduc(e.target.checked)}
                        className="rounded text-indigo-600 focus:ring-indigo-500 h-3.5 w-3.5"
                      />
                      <label htmlFor="hon-gasto-no-rendible" className="font-bold text-slate-700 cursor-pointer">
                        Gasto no rendible en rendición de cuentas Superintendencia de Educación
                      </label>
                    </div>

                    <div className="space-y-2">
                      <span className="text-[10px] uppercase font-black text-slate-500 block">Documentos Respaldos</span>
                      <DocumentAttachmentWidget
                        fileUrl={honRespaldoUrl}
                        fileName={honRespaldoName}
                        onChange={(url, name) => {
                          setHonRespaldoUrl(url);
                          setHonRespaldoName(name);
                        }}
                        formKey="honorario"
                        label="Boleta Respaldo Principal"
                      />
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                        <DocumentAttachmentWidget
                          fileUrl={honContratoUrl}
                          fileName={honContratoName}
                          onChange={(url, name) => {
                            setHonContratoUrl(url);
                            setHonContratoName(name);
                          }}
                          formKey="honorario-contrato"
                          label="Contrato de Prestación"
                        />
                        <DocumentAttachmentWidget
                          fileUrl={honOtroUrl}
                          fileName={honOtroName}
                          onChange={(url, name) => {
                            setHonOtroUrl(url);
                            setHonOtroName(name);
                          }}
                          formKey="honorario-otro"
                          label="Documento Personalizado"
                        />
                      </div>
                    </div>

                    <div className="bg-slate-100/60 p-4 border border-slate-200 rounded-xl space-y-3 text-xs text-left">
                      <div className="font-bold text-slate-700 flex items-center gap-1">
                        <AlertCircle className="w-4 h-4 text-slate-500" />
                        <span>Estado de Seguimiento y Alertas</span>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <label className="flex items-start gap-2.5 cursor-pointer select-none">
                          <input 
                            type="checkbox" 
                            checked={honPrioritario} 
                            onChange={(e) => setHonPrioritario(e.target.checked)} 
                            className="mt-0.5 rounded border-slate-300 text-indigo-650 focus:ring-indigo-500 w-4 h-4" 
                          />
                          <div>
                            <span className="font-bold text-slate-800 block">Prioridad Especial</span>
                            <span className="text-[11px] text-slate-500">Marcar si requiere revisión urgente o tiene importancia especial.</span>
                          </div>
                        </label>
                        
                        <div className="space-y-1.5">
                          <label className="flex items-start gap-2.5 cursor-pointer select-none">
                            <input 
                              type="checkbox" 
                              checked={honConAlerta} 
                              onChange={(e) => setHonConAlerta(e.target.checked)} 
                              className="mt-0.5 rounded border-slate-300 text-indigo-650 focus:ring-indigo-500 w-4 h-4" 
                            />
                            <div>
                              <span className="font-bold text-slate-800 block">Establecer Alerta de Pendiente</span>
                              <span className="text-[11px] text-slate-500">Activar para complementar información o subir archivos más adelante.</span>
                            </div>
                          </label>
                          
                          {honConAlerta && (
                            <input 
                              type="text" 
                              required
                              placeholder="E.g. Falta subir boleta de honorario firmada o el informe de actividades." 
                              value={honAlertaDetalle} 
                              onChange={(e) => setHonAlertaDetalle(e.target.value)} 
                              className="w-full bg-white border border-rose-250 focus:border-rose-400 focus:ring-rose-200 p-2 rounded-lg font-medium text-xs mt-1 text-slate-700 placeholder-slate-400" 
                            />
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
                      <button type="button" onClick={resetHonoForm} className="px-4 py-2 bg-slate-200 hover:bg-slate-300 rounded-lg font-bold text-slate-800">Cancelar</button>
                      <button type="submit" className="px-4 py-2 bg-indigo-650 hover:bg-indigo-700 text-white font-extrabold rounded-lg">
                        {editingHonoId ? 'Guardar Cambios' : 'Declarar Honorario'}
                      </button>
                    </div>
                  </form>
                </div>
              )}

              {/* Grouping / Filter Bar for Honorarios */}
              <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-50 p-3 rounded-xl border border-slate-200">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-black text-slate-500 uppercase tracking-wider">Agrupamiento de Boletas:</span>
                  <div className="bg-white p-0.5 rounded-lg border border-slate-250 inline-flex">
                    <button
                      type="button"
                      onClick={() => setHonGroupingMode('list')}
                      className={`px-3 py-1.5 rounded-md text-xs font-black flex items-center gap-1.5 cursor-pointer transition-all ${
                        honGroupingMode === 'list'
                          ? 'bg-purple-600 text-white shadow-xs'
                          : 'text-slate-600 hover:text-slate-950 hover:bg-slate-55'
                      }`}
                    >
                      <List className="w-3.5 h-3.5" /> Listado Plano (SII)
                    </button>
                    <button
                      type="button"
                      onClick={() => setHonGroupingMode('contract')}
                      className={`px-3 py-1.5 rounded-md text-xs font-black flex items-center gap-1.5 cursor-pointer transition-all ${
                        honGroupingMode === 'contract'
                          ? 'bg-purple-600 text-white shadow-xs'
                          : 'text-slate-600 hover:text-slate-950 hover:bg-slate-55'
                      }`}
                    >
                      <Briefcase className="w-3.5 h-3.5" /> Agrupado por Contrato
                    </button>
                  </div>
                </div>
                <div className="text-[11px] text-slate-500 font-bold flex gap-3">
                  <span>Total Boletas: <strong className="text-purple-750 font-mono text-xs">{filteredHonorarios.length}</strong></span>
                  <span>Monto Total: <strong className="text-emerald-700 font-mono text-xs">{formatMoney(filteredHonorarios.reduce((acc, h) => acc + h.montoGasto, 0))}</strong></span>
                </div>
              </div>

              {honGroupingMode === 'list' ? (
                <div className="overflow-x-auto border border-purple-100 rounded-xl shadow-[0_2px_8px_-3px_rgba(139,92,246,0.08)]">
                  <table className="w-full min-w-[1500px] text-left text-xs">
                    <thead className="bg-purple-50/60 text-[10px] uppercase font-black tracking-wider text-purple-800 border-b border-purple-150">
                      <tr>
                        <th className="p-3">RBD Scope</th>
                        <th className="p-3">Subvención</th>
                        <th className="p-3">Cód. Cuenta</th>
                        <th className="p-3">Doc / Nro</th>
                        <th className="p-3">Fecha Doc.</th>
                        <th className="p-3">Fecha Pago</th>
                        <th className="p-3">Profesional / RUT</th>
                        <th className="p-3">Glosa Servicio</th>
                        <th className="p-3 text-right">Monto (Bruto / Impuesto / Neto)</th>
                        <th className="p-3 text-center">Retención</th>
                        <th className="p-3 text-center">Acciones</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-purple-100/50 text-slate-700">
                      {filteredHonorarios.length === 0 ? (
                        <tr>
                          <td colSpan={11} className="p-8 text-center text-slate-450 font-bold">
                            📭 No se encontraron boletas de honorarios con los filtros aplicados.
                          </td>
                        </tr>
                      ) : (
                        filteredHonorarios.map(h => (
                          <tr key={h.id} className={`hover:bg-purple-50/40 border-b border-purple-100/60 last:border-0 transition-colors ${h.prioritario ? 'bg-amber-50/30 border-l-4 border-l-amber-500' : 'even:bg-purple-50/15'}`}>
                            <td className="p-3">
                              <span className="bg-purple-100/80 text-purple-900 border border-purple-200/50 font-bold px-1.5 py-0.5 rounded text-[10px] font-mono">{h.rbd}</span>
                            </td>
                            <td className="p-3">
                              <span className="text-[10px] font-black bg-purple-50 text-purple-700 border border-purple-200/50 px-1.5 py-0.5 rounded uppercase">{h.subvencion}</span>
                            </td>
                            <td className="p-3">
                              <div className="font-mono font-bold text-purple-700/90">{h.codigoCuenta}</div>
                              <div className="text-[10px] text-slate-500 font-medium truncate max-w-[160px] whitespace-normal" title={allPlanCuentas.find(p => p.code === h.codigoCuenta)?.name}>
                                {allPlanCuentas.find(p => p.code === h.codigoCuenta)?.name || 'Cuenta no encontrada'}
                              </div>
                            </td>
                            <td className="p-3">
                              <div className="flex flex-col gap-0.5">
                                <span className="font-mono font-bold text-purple-950">{h.tipoDocumento} N° {h.nroDocumento}</span>
                                <div className="flex flex-wrap gap-1 mt-0.5">
                                  {h.prioritario && (
                                    <span className="bg-amber-100 text-amber-800 border border-amber-200 px-1 py-0.2 rounded text-[8px] font-extrabold uppercase tracking-wider flex items-center gap-0.5">
                                      <AlertTriangle className="w-2.5 h-2.5 text-amber-600" /> Prioritario
                                    </span>
                                  )}
                                  {h.conAlerta && (
                                    <span className="bg-rose-100 text-rose-800 border border-rose-200 px-1 py-0.2 rounded text-[8px] font-extrabold uppercase tracking-wider flex items-center gap-0.5" title={h.alertaDetalle}>
                                      <AlertCircle className="w-2.5 h-2.5 text-rose-600" /> Alerta
                                    </span>
                                  )}
                                </div>
                              </div>
                            </td>
                            <td className="p-3 text-slate-500 whitespace-nowrap">{h.fechaDocumento || '-'}</td>
                            <td className="p-3 text-slate-500 whitespace-nowrap">{h.fechaPago || '-'}</td>
                            <td className="p-3">
                              <div className="font-bold text-slate-850">{h.nombreProveedor}</div>
                              <div className="text-[10px] text-slate-400 font-mono">{h.rutProveedor}</div>
                              <div className="text-[10px] text-indigo-700 font-bold mt-1 flex flex-col gap-0.5">
                                {h.isMultiplePagos && h.pagos && h.pagos.length > 0 ? (
                                  <div className="space-y-1">
                                    <span className="bg-purple-100 text-indigo-900 px-1.5 py-0.5 rounded text-[8.5px] uppercase font-black">Pagos Combinados ({h.pagos.length})</span>
                                  </div>
                                ) : (
                                  <>
                                    <span className="bg-slate-100 px-1.5 py-0.5 rounded w-fit text-[9px] uppercase tracking-wider">{h.medioPago || 'Efectivo'}</span>
                                    {h.cuentaOrigen && <span className="text-slate-500 font-mono font-medium truncate max-w-[150px]" title={h.cuentaOrigen}>🏦 {h.cuentaOrigen}</span>}
                                    {h.folioNotaCredito && <span className="text-[8.5px] text-amber-600 block font-bold">📄 NC: {h.folioNotaCredito}</span>}
                                    {h.referencia && <span className="text-[8.5px] text-indigo-600 block font-bold">Ref: {h.referencia}</span>}
                                  </>
                                )}
                                {h.gastoNoRendibleSupereduc && (
                                  <span className="bg-rose-100 text-rose-850 px-1.5 py-0.5 rounded w-fit text-[8px] font-black tracking-wide uppercase border border-rose-200 mt-1">
                                    No Rendible Supereduc
                                  </span>
                                )}
                              </div>
                            </td>
                            <td className="p-3 max-w-xs truncate font-medium" title={h.descripcionGasto}>{h.descripcionGasto}</td>
                            <td className="p-3 text-right whitespace-nowrap">
                              <div className="flex flex-col items-end gap-0.5">
                                <span className="text-xs font-black text-slate-900" title="Valor real pagado / egreso de caja">
                                  Pago: {formatMoney(h.montoGasto)}
                                </span>
                                {(() => {
                                  const retiene = h.retieneImpuesto || 'emisor';
                                  const rate = h.tasaImpuesto !== undefined ? h.tasaImpuesto : 13.75;
                                  const bruteVal = h.montoBruto || (retiene === 'receptor' ? Math.round(h.montoGasto / (1 - (rate / 100))) : h.montoGasto);
                                  const impVal = h.montoImpuesto || Math.round(bruteVal * (rate / 100));
                                  const netVal = h.montoNeto || (bruteVal - impVal);
                                  return (
                                    <div className="text-[9.5px] text-slate-500 font-bold flex gap-1 bg-slate-50 border border-slate-100 px-1 py-0.2 rounded" title={`Tasa de impuesto: ${rate}%`}>
                                      <span className="text-slate-600">B: <strong className="font-mono text-[9px]">{formatMoney(bruteVal)}</strong></span>
                                      <span className="text-rose-600">I: <strong className="font-mono text-[9px]">{formatMoney(impVal)}</strong></span>
                                      <span className="text-emerald-700">N: <strong className="font-mono text-[9px]">{formatMoney(netVal)}</strong></span>
                                    </div>
                                  );
                                })()}
                              </div>
                            </td>
                            <td className="p-3 text-center">
                              {h.retieneImpuesto === 'receptor' ? (
                                <span className="bg-amber-100 text-amber-900 border border-amber-200 px-2 py-0.5 rounded text-[9.5px] font-black uppercase tracking-wide inline-flex items-center gap-0.5" title="Declarar en F-29">
                                  Receptor (F-29)
                                </span>
                              ) : (
                                <span className="bg-slate-100 text-slate-700 border border-slate-200 px-2 py-0.5 rounded text-[9.5px] font-bold uppercase tracking-wide">
                                  Emisor
                                </span>
                              )}
                            </td>
                            <td className="p-3">
                              <div className="flex items-center justify-center gap-1">
                                <button 
                                  onClick={() => setViewingRecord({ type: 'hono', data: h })}
                                  className="text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 p-1 rounded-md transition-colors cursor-pointer" 
                                  title="Ver Detalle Completo"
                                >
                                  <Info className="w-4 h-4" />
                                </button>
  
                                {h.respaldoUrl && (
                                  <button 
                                    onClick={() => setPreviewDoc({ url: h.respaldoUrl!, name: h.respaldoNombre || 'documento.jpg' })}
                                    className="text-emerald-650 hover:text-emerald-800 p-1 cursor-pointer rounded-md hover:bg-emerald-50 transition-colors" 
                                    title="Ver Respaldo Digital"
                                  >
                                    <Eye className="w-4 h-4" />
                                  </button>
                                )}
                                
                                {h.contratoUrl && (
                                  <button 
                                    onClick={() => setPreviewDoc({ url: h.contratoUrl!, name: h.contratoNombre || 'contrato.pdf' })}
                                    className="text-indigo-650 hover:text-indigo-800 p-1 cursor-pointer rounded-md hover:bg-indigo-50 transition-colors" 
                                    title="Ver Contrato"
                                  >
                                    <FileCheck className="w-4 h-4 text-indigo-600" />
                                  </button>
                                )}
  
                                {h.otroDocumentoUrl && (
                                  <button 
                                    onClick={() => setPreviewDoc({ url: h.otroDocumentoUrl!, name: h.otroDocumentoNombre || 'documento_adicional.pdf' })}
                                    className="text-cyan-650 hover:text-cyan-800 p-1 cursor-pointer rounded-md hover:bg-cyan-50 transition-colors" 
                                    title="Ver Doc. Adicional"
                                  >
                                    <Paperclip className="w-4 h-4 text-cyan-600" />
                                  </button>
                                )}
  
                              {!isReadOnly && (
                                <>
                                  <button 
                                    onClick={() => startEditHonorario(h)}
                                    className="text-slate-500 hover:text-amber-650 hover:bg-amber-50 p-1 rounded-md transition-colors cursor-pointer" 
                                    title="Editar"
                                  >
                                    <Pencil className="w-4 h-4" />
                                  </button>
  
                                  <button 
                                    onClick={() => {
                                      if (confirm("¿Está seguro de eliminar esta boleta de honorario?")) {
                                        deleteHonorario(h.id);
                                      }
                                    }} 
                                    className="text-slate-400 hover:text-rose-600 hover:bg-rose-50 p-1 rounded-md transition-colors cursor-pointer" 
                                    title="Eliminar"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </button>
                                </>
                              )}
                            </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              ) : (
                /* Grouped by Contract View */
                <div className="space-y-4">
                  {(() => {
                    const filteredHono = filteredHonorarios;
                    
                    // Grouping logic
                    const groups: { [key: string]: RecordHonorario[] } = {};
                    filteredHono.forEach(h => {
                      const key = (h.asociadoContrato && h.contratoNombreAsociado) ? h.contratoNombreAsociado.trim() : 'Sin Contrato';
                      if (!groups[key]) {
                        groups[key] = [];
                      }
                      groups[key].push(h);
                    });
  
                    const groupEntries = Object.entries(groups).sort((a, b) => {
                      if (a[0] === 'Sin Contrato') return 1;
                      if (b[0] === 'Sin Contrato') return -1;
                      return a[0].localeCompare(b[0]);
                    });
  
                    if (filteredHono.length === 0) {
                      return (
                        <div className="text-center py-10 text-slate-405 bg-slate-50 rounded-xl border border-dashed border-slate-200">
                          <Briefcase className="w-8 h-8 mx-auto mb-2 text-slate-300 animate-pulse" />
                          <p className="font-bold">No hay boletas de honorarios declaradas para agrupar.</p>
                        </div>
                      );
                    }
  
                    return groupEntries.map(([contractName, groupHono]) => {
                      const isUnassigned = contractName === 'Sin Contrato';
                      const totalMontoGroup = groupHono.reduce((acc, h) => acc + h.montoGasto, 0);
                      const professionals = Array.from(new Set(groupHono.map(h => h.nombreProveedor))).join(', ');
  
                      return (
                        <div key={contractName} className="border border-slate-200 rounded-2xl bg-white shadow-xs overflow-hidden transition-all duration-150 hover:shadow-md">
                          {/* Contract Group Header Card */}
                          <div className={`p-4 flex flex-wrap items-center justify-between gap-3 border-b ${isUnassigned ? 'bg-slate-50 border-slate-150' : 'bg-purple-50/40 border-purple-100'}`}>
                            <div className="flex items-center gap-2.5">
                              <div className={`p-2.5 rounded-xl ${isUnassigned ? 'bg-slate-100 text-slate-500' : 'bg-purple-100 text-purple-700'}`}>
                                {isUnassigned ? <Paperclip className="w-4 h-4" /> : <Briefcase className="w-4 h-4" />}
                              </div>
                              <div>
                                <h3 className="font-extrabold text-xs text-slate-900 block">
                                  {isUnassigned ? '🔓 Boletas sin contrato asociado' : `💼 Contrato: ${contractName}`}
                                </h3>
                                <span className="text-[10px] text-slate-500 font-bold block mt-0.5">
                                  {isUnassigned ? 'Boletas transitorias de profesionales o servicios eventuales' : `Profesional(es): ${professionals}`}
                                </span>
                              </div>
                            </div>
  
                            <div className="flex items-center gap-4 text-[11px] font-bold">
                              <div className="text-right">
                                <span className="text-[9px] text-slate-400 uppercase block">Cant. Boletas</span>
                                <span className="text-slate-800 font-mono bg-white border border-slate-200 rounded px-1.5 py-0.5">{groupHono.length} doc(s)</span>
                              </div>
                              <div className="text-right">
                                <span className="text-[9px] text-slate-400 uppercase block">Total Egresado Contrato</span>
                                <span className="text-emerald-700 font-mono text-xs font-black bg-white border border-emerald-100 rounded px-1.5 py-0.5">{formatMoney(totalMontoGroup)}</span>
                              </div>
                            </div>
                          </div>
  
                          {/* Nested Table */}
                          <div className="overflow-x-auto">
                            <table className="w-full text-left text-xs min-w-[1200px]">
                              <thead className="bg-slate-50/50 text-[10px] uppercase font-black tracking-wider text-slate-500 border-b border-slate-100">
                                <tr>
                                  <th className="p-3 w-28">Sede/Subv.</th>
                                  <th className="p-3 w-36">Documento</th>
                                  <th className="p-3 w-44">Hito / Tipo de Pago</th>
                                  <th className="p-3 w-32">Fechas</th>
                                  <th className="p-3">Profesional / RUT</th>
                                  <th className="p-3">Glosa Servicio</th>
                                  <th className="p-3 text-right">Monto (Bruto / Impuesto / Neto)</th>
                                  <th className="p-3 text-center w-40">Acciones</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-slate-100 text-slate-700">
                                {groupHono.map(h => (
                                  <tr key={h.id} className="hover:bg-slate-50/50 transition-colors">
                                    <td className="p-3 whitespace-nowrap">
                                      <div className="flex flex-col gap-0.5">
                                        <span className="bg-slate-100 text-slate-800 font-mono font-bold px-1 py-0.2 rounded text-[9px] w-fit">{h.rbd}</span>
                                        <span className="text-[8.5px] font-black uppercase text-purple-600">{h.subvencion}</span>
                                      </div>
                                    </td>
                                    <td className="p-3 whitespace-nowrap">
                                      <span className="font-mono font-bold text-slate-900">{h.tipoDocumento} N° {h.nroDocumento}</span>
                                    </td>
                                    <td className="p-3">
                                      {h.asociadoContrato ? (
                                        <div className="flex flex-col gap-0.5">
                                          <span className="bg-purple-100 text-purple-800 border border-purple-200/50 font-black px-1.5 py-0.5 rounded text-[9.5px] w-fit">
                                            {h.tipoPagoContrato || 'Mensualidad'}
                                          </span>
                                          {h.detallePagoContrato && (
                                            <span className="text-[10px] text-slate-500 font-bold italic block pl-1">
                                              ↳ {h.detallePagoContrato}
                                            </span>
                                          )}
                                        </div>
                                      ) : (
                                        <span className="text-slate-400 italic text-[10px]">No asociado</span>
                                      )}
                                    </td>
                                    <td className="p-3 whitespace-nowrap">
                                      <div className="text-[10px] text-slate-500 font-medium">
                                        <div title="Fecha Documento">📅 Doc: {h.fechaDocumento || '-'}</div>
                                        <div title="Fecha Pago" className="mt-0.5">💰 Pago: {h.fechaPago || '-'}</div>
                                      </div>
                                    </td>
                                    <td className="p-3">
                                      <div className="font-bold text-slate-800">{h.nombreProveedor}</div>
                                      <div className="text-[9.5px] text-slate-450 font-mono">{h.rutProveedor}</div>
                                    </td>
                                    <td className="p-3 max-w-xs truncate font-semibold" title={h.descripcionGasto}>
                                      {h.descripcionGasto}
                                    </td>
                                    <td className="p-3 text-right whitespace-nowrap">
                                      <div className="flex flex-col items-end gap-0.5">
                                        <span className="text-xs font-black text-slate-900">
                                          Pago: {formatMoney(h.montoGasto)}
                                        </span>
                                        {(() => {
                                          const retiene = h.retieneImpuesto || 'emisor';
                                          const rate = h.tasaImpuesto !== undefined ? h.tasaImpuesto : 13.75;
                                          const bruteVal = h.montoBruto || (retiene === 'receptor' ? Math.round(h.montoGasto / (1 - (rate / 100))) : h.montoGasto);
                                          const impVal = h.montoImpuesto || Math.round(bruteVal * (rate / 100));
                                          const netVal = h.montoNeto || (bruteVal - impVal);
                                          return (
                                            <div className="text-[9.5px] text-slate-500 font-bold flex gap-1 bg-slate-50 border border-slate-100 px-1 py-0.2 rounded" title={`Tasa: ${rate}%`}>
                                              <span>B: <strong className="font-mono text-[9px]">{formatMoney(bruteVal)}</strong></span>
                                              <span className="text-rose-600">I: <strong className="font-mono text-[9px]">{formatMoney(impVal)}</strong></span>
                                              <span className="text-emerald-700">N: <strong className="font-mono text-[9px]">{formatMoney(netVal)}</strong></span>
                                            </div>
                                          );
                                        })()}
                                      </div>
                                    </td>
                                    <td className="p-3">
                                      <div className="flex items-center justify-center gap-1">
                                        <button 
                                          onClick={() => setViewingRecord({ type: 'hono', data: h })}
                                          className="text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 p-1 rounded-md transition-colors cursor-pointer" 
                                          title="Ver Detalle Completo"
                                        >
                                          <Info className="w-4 h-4" />
                                        </button>
  
                                        {h.respaldoUrl && (
                                          <button 
                                            onClick={() => setPreviewDoc({ url: h.respaldoUrl!, name: h.respaldoNombre || 'documento.jpg' })}
                                            className="text-emerald-650 hover:text-emerald-800 p-1 cursor-pointer rounded-md hover:bg-emerald-50 transition-colors" 
                                            title="Ver Respaldo Digital"
                                          >
                                            <Eye className="w-4 h-4" />
                                          </button>
                                        )}
                                        
                                        {h.contratoUrl && (
                                          <button 
                                            onClick={() => setPreviewDoc({ url: h.contratoUrl!, name: h.contratoNombre || 'contrato.pdf' })}
                                            className="text-indigo-650 hover:text-indigo-800 p-1 cursor-pointer rounded-md hover:bg-indigo-50 transition-colors" 
                                            title="Ver Contrato"
                                          >
                                            <FileCheck className="w-4 h-4 text-indigo-600" />
                                          </button>
                                        )}
  
                                        <button 
                                          onClick={() => startEditHonorario(h)}
                                          className="text-slate-500 hover:text-amber-650 hover:bg-amber-50 p-1 rounded-md transition-colors cursor-pointer" 
                                          title="Editar"
                                        >
                                          <Pencil className="w-4 h-4" />
                                        </button>
  
                                        <button 
                                          onClick={() => {
                                            if (confirm("¿Está seguro de eliminar esta boleta de honorario?")) {
                                              deleteHonorario(h.id);
                                            }
                                          }} 
                                          className="text-slate-400 hover:text-rose-600 hover:bg-rose-50 p-1 rounded-md transition-colors cursor-pointer" 
                                          title="Eliminar"
                                        >
                                          <Trash2 className="w-4 h-4" />
                                        </button>
                                      </div>
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        </div>
                      );
                    });
                  })()}
                </div>
              )}
            </div>
          )}

          {/* 4. COMPRAS Y PRORRATEOS TAB */}
          {activeBookTab === 'compras' && (
            <div className="bg-white border border-slate-200 rounded-2xl shadow-xs p-6 space-y-4">
              <div className="flex flex-wrap justify-between items-center gap-3">
                <div>
                  <h2 className="text-base font-black text-slate-900">Libro de Compras y Prorrateos</h2>
                  <p className="text-[11px] text-slate-500">Egresos mercantiles. Permite prorratear un solo documento entre múltiples cuentas de gasto.</p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => printLandscapePDF('compras')}
                    className="bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 font-extrabold text-xs px-4 py-2.5 rounded-xl flex items-center gap-1.5 shadow-xs cursor-pointer transition-all hover:scale-102 active:scale-98"
                    title="Descargar Reporte PDF Horizontal"
                  >
                    <FileText className="w-4 h-4 text-blue-600" /> Descargar PDF
                  </button>
                  {isReadOnly ? (
                    <span className="text-xs bg-rose-50 border border-rose-200 text-rose-700 font-bold px-3 py-1.5 rounded-lg flex items-center gap-1.5">
                      🔒 Solo Lectura
                    </span>
                  ) : (
                    !showAddCompra && (
                      <button
                        onClick={() => setShowAddCompra(true)}
                        className="bg-blue-100 hover:bg-blue-200/80 text-blue-800 border border-blue-400 font-extrabold text-sm px-5 py-3 rounded-xl flex items-center gap-2 shadow-[0_2px_6px_-2px_rgba(59,130,246,0.2)] cursor-pointer transition-all hover:scale-102 active:scale-98"
                      >
                        <Plus className="w-4 h-4" /> Registrar Compra / Factura
                      </button>
                    )
                  )}
                </div>
              </div>

              {showAddCompra && (
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 space-y-4 animate-in slide-in-from-top duration-200">
                  <div className="flex justify-between items-center border-b border-slate-200 pb-3">
                    <h4 className="text-sm font-black flex items-center gap-1.5 text-slate-900">
                      {editingCompraId ? '📝 Editar Compra / Factura con Prorrateo' : '🧾 Declarar Compra / Factura con Prorrateo'}
                    </h4>
                    <button type="button" onClick={() => {
                      setShowAddCompra(false);
                      setEditingCompraId(null);
                      setComNroDoc('');
                      setComDesc('');
                      setComRut('');
                      setComNombre('');
                      setComMontoDocumento('');
                      setComFechaPago('');
                      setComFechaDoc('');
                      setComRespaldoUrl('');
                      setComRespaldoName('');
                      setComContratoUrl('');
                      setComContratoName('');
                      setComOtroUrl('');
                      setComOtroName('');
                      setComPrioritario(false);
                      setComConAlerta(false);
                      setComAlertaDetalle('');
                      setSplits([]);
                    }} className="text-slate-400 hover:text-slate-600 font-extrabold text-lg">×</button>
                  </div>
                  <form onSubmit={handleAddCompra} className="space-y-4 text-xs">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      
                      <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-1 text-left">
                          <label className="font-bold text-slate-500">Ámbito de Egresos</label>
                          <select value={comRbd} onChange={(e) => setComRbd(e.target.value)} className="w-full bg-white border border-slate-200 p-2 rounded-lg font-bold">
                            {centroCostos.map(cc => (
                              <option key={cc.code} value={cc.code}>{cc.name}</option>
                            ))}
                          </select>
                        </div>
                        <div className="space-y-1 text-left">
                          <label className="font-bold text-slate-500">Fondo Financiamiento</label>
                          <select value={comSubvencion} onChange={(e) => setComSubvencion(e.target.value as any)} className="w-full bg-white border border-slate-200 p-2 rounded-lg font-bold">
                            {allSubvenciones.map(s => (
                              <option key={s.id} value={s.id}>{s.name}</option>
                            ))}
                          </select>
                        </div>
                      </div>

                      <div className="grid grid-cols-3 gap-3">
                        <div className="space-y-1 text-left col-span-2">
                          <label className="font-bold text-slate-500">Tipo de Documento</label>
                          <select value={comTipoDoc} onChange={(e) => setComTipoDoc(e.target.value as any)} className="w-full bg-white border border-slate-200 p-2 rounded-lg font-bold text-indigo-700">
                            <option value="FACEL">FACEL (Factura Electrónica Compra)</option>
                            <option value="BOLEX">BOLEX (Boleta de Ventas y Servicios Electrónica)</option>
                            <option value="NOTACRE">NOTACRE (Nota de Crédito)</option>
                            <option value="NOTADEB">NOTADEB (Nota de Débito)</option>
                            <option value="FAC">FAC (Factura Manual Respaldo / Papel)</option>
                            <option value="BOL">BOL (Boleta de Venta / Servicio Manual)</option>
                            <option value="FIN">FIN (Finiquito de Trabajo o ActaDT)</option>
                            <option value="ODE">ODE (Otro Documento Exento o Pago Directo)</option>
                            <option value="DOCEX">DOCEX (Documento de Proveedor Extranjero / Invoice)</option>
                          </select>
                        </div>
                        <div className="space-y-1 text-left">
                          <label className="font-bold text-slate-500">N° de Documento</label>
                          <input type="text" required placeholder="E.g. 10492" value={comNroDoc} onChange={(e) => setComNroDoc(e.target.value)} className="w-full bg-white border border-slate-200 p-2 rounded-lg font-mono font-bold" />
                        </div>
                      </div>

                    </div>

                    {comTipoDoc === 'NOTACRE' && (
                      <div className="bg-amber-50 p-3 rounded-lg border border-amber-200 text-[11px] text-amber-900 space-y-1 animate-in slide-in-from-top-1">
                        <strong>Nota de Crédito Requerida:</strong> Ingrese el folio de la factura original que es afectada por esta NOTACRE.
                        <input
                          type="text"
                          required
                          placeholder="E.g. Factura N° 9382 afectada"
                          value={comAsocDoc}
                          onChange={(e) => setComAsocDoc(e.target.value)}
                          className="w-full bg-white border border-amber-300 p-2 rounded-lg mt-1 font-mono font-bold text-xs"
                        />
                      </div>
                    )}

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      <div className="space-y-1 text-left">
                        <label className="font-bold text-slate-500 text-[11px] block truncate">Monto Neto ($)</label>
                        <input 
                          type="text" 
                          required
                          value={formatAccounting(comMontoNeto)} 
                          onChange={(e) => {
                            const net = parseAccounting(e.target.value);
                            setComMontoNeto(net);
                            if (net !== '') {
                              setComMontoDocumento(Math.round(net * 1.19));
                            } else {
                              setComMontoDocumento('');
                            }
                          }} 
                          placeholder="E.g. $100.000"
                          className="w-full bg-white border border-slate-200 p-2 rounded-lg font-mono font-bold text-slate-800 text-xs text-right" 
                        />
                      </div>
                      <div className="space-y-1 text-left">
                        <label className="font-bold text-slate-500 text-[11px] block truncate font-sans">Monto Bruto (Total con IVA)</label>
                        <input 
                          type="text" 
                          required 
                          value={formatAccounting(comMontoDocumento)} 
                          onChange={(e) => {
                            const gross = parseAccounting(e.target.value);
                            setComMontoDocumento(gross);
                            if (gross !== '') {
                              setComMontoNeto(Math.round(gross / 1.19));
                            } else {
                              setComMontoNeto('');
                            }
                          }} 
                          placeholder="E.g. $119.000"
                          className="w-full bg-white border border-slate-200 p-2 rounded-lg font-mono font-black text-rose-600 text-xs text-right" 
                        />
                      </div>
                      <div className="space-y-1 text-left">
                        <label className="font-bold text-slate-500 text-[11px] block truncate">Fecha de Pago</label>
                        <input type="date" required value={comFechaPago} onChange={(e) => setComFechaPago(e.target.value)} className="w-full bg-white border border-slate-200 p-2 rounded-lg text-xs" />
                      </div>
                    </div>

                    <div className="bg-white p-4 rounded-xl border border-slate-200 space-y-3.5 shadow-sm">
                      <div className="flex justify-between items-center">
                        <span className="text-[10px] text-slate-400 uppercase font-black tracking-wider block">Ficha del Proveedor (RUT auto-save)</span>
                        {comMatchedProv && (
                          <span className="bg-emerald-50 text-emerald-700 border border-emerald-250 text-[9px] font-mono font-black px-2 py-0.5 rounded-full flex items-center gap-1">
                            ✓ RUT REGISTRADO
                          </span>
                        )}
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <div className="space-y-1 text-left">
                          <label className="text-[10px] font-bold text-slate-500">RUT Proveedor</label>
                          <input type="text" required placeholder="76.120.304-K" value={comRut} onChange={(e) => setComRut(e.target.value)} className="w-full bg-white border border-slate-200 p-2 rounded-lg font-mono font-bold" />
                        </div>
                        <div className="space-y-1 text-left">
                          <label className="text-[10px] font-bold text-slate-500">Razón Social</label>
                          <input type="text" required placeholder="Distribuidora Escrita Ltda" value={comNombre} onChange={(e) => setComNombre(e.target.value)} className="w-full bg-white border border-slate-200 p-2 rounded-lg font-bold" />
                        </div>
                      </div>

                      {/* Real-time exact match banner */}
                      {comMatchedProv && (
                        <div className="p-2 bg-emerald-50 border border-emerald-150 rounded-lg text-[10px] text-emerald-900 font-medium flex items-center gap-2">
                          <span className="font-bold text-emerald-800">✅ Coincide con:</span>
                          <span className="font-black bg-white/75 border border-emerald-100 px-2 py-0.5 rounded text-xs">{comMatchedProv.name}</span>
                        </div>
                      )}

                      {/* Filtered suggestions list */}
                      {comSuggestions.length > 0 && (
                        <div className="space-y-1 text-left mt-2 bg-slate-55 p-2 rounded-lg border border-slate-200">
                          <span className="text-[9px] text-indigo-700 font-black block uppercase tracking-wider">💡 Sugerencias de proveedores existentes:</span>
                          <div className="flex flex-wrap gap-1 max-h-24 overflow-y-auto pt-1">
                            {comSuggestions.map(p => (
                              <button
                                key={p.id}
                                type="button"
                                onClick={() => selectSuggestedProvider(p, 'comp')}
                                className="px-2 py-1 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 rounded text-[9.5px] cursor-pointer font-bold text-indigo-800 transition-all"
                              >
                                {p.rut} | {p.name}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Default full list of suggestions if input is empty */}
                      {!comRut && !comNombre && proveedores.length > 0 && (
                        <div className="space-y-1 text-left">
                          <span className="text-[9px] text-slate-400 block font-bold">Autocompletar con proveedores sugeridos:</span>
                          <div className="flex flex-wrap gap-1 max-h-24 overflow-y-auto">
                            {proveedores.map(p => (
                              <button key={p.id} type="button" onClick={() => selectSuggestedProvider(p, 'comp')} className="px-2 py-1 bg-white hover:bg-slate-100 border border-slate-200 rounded text-[9.5px] cursor-pointer font-bold text-slate-700">
                                {p.name}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Toggle Prorrateo */}
                    <div className="flex items-center justify-between p-3 bg-indigo-50/50 rounded-xl border border-indigo-100">
                      <div>
                        <strong className="text-xs text-indigo-900 block">¿Desea Prorratear este egreso?</strong>
                        <span className="text-[10.5px] text-indigo-700">Permite imputar y detallar a qué corresponde la compra en diferentes planes de cuenta.</span>
                      </div>
                      <input
                        type="checkbox"
                        checked={isProrated}
                        onChange={(e) => setIsProrated(e.target.checked)}
                        className="w-4 h-4 text-indigo-600 rounded"
                      />
                    </div>

                    {isProrated ? (
                      <div className="space-y-3 bg-slate-50 p-3 rounded-xl border border-slate-200 animate-in slide-in-from-bottom-2 text-left">
                        <div className="flex justify-between items-center">
                          <span className="text-[10px] uppercase font-black text-slate-500">Distribución de Prorrateo</span>
                          <button
                            type="button"
                            onClick={() => setSplits([...splits, { id: Date.now().toString(), codigoCuenta: '410605', descripcionGasto: '', montoNeto: 0, montoGasto: 0, subvencion: comSubvencion }])}
                            className="text-indigo-650 hover:text-indigo-800 font-extrabold text-[10.5px] flex items-center gap-1 cursor-pointer"
                          >
                            <PlusCircle className="w-3.5 h-3.5" /> Agregar cuenta de prorrateo
                          </button>
                        </div>

                        <div className="space-y-3">
                          {splits.map((split, idx) => (
                            <div key={split.id} className="bg-white p-3 rounded-lg border border-slate-200 space-y-2 relative">
                              <button
                                type="button"
                                onClick={() => setSplits(splits.filter(s => s.id !== split.id))}
                                className="text-slate-400 hover:text-rose-600 font-black absolute top-2 right-2 text-xs cursor-pointer"
                              >
                                ×
                              </button>
                              
                              <div className="grid grid-cols-1 md:grid-cols-3 gap-2 pt-2">
                                <div>
                                  <label className="text-[10px] font-bold text-slate-500">Cuenta de Gasto</label>
                                  <select
                                    value={split.codigoCuenta}
                                    onChange={(e) => {
                                      const copy = [...splits];
                                      copy[idx].codigoCuenta = e.target.value;
                                      setSplits(copy);
                                    }}
                                    className="w-full bg-slate-50 border border-slate-200 p-1.5 rounded text-[11px]"
                                  >
                                    {allPlanCuentas.filter(pc => getCuentaTypes(pc).includes('Compras')).map(pc => (
                                      <option key={pc.code} value={pc.code}>{pc.code} - {pc.name}</option>
                                    ))}
                                  </select>
                                </div>
                                <div>
                                  <label className="text-[10px] font-bold text-slate-500">Fondo Financiamiento</label>
                                  <select
                                    value={split.subvencion || comSubvencion}
                                    onChange={(e) => {
                                      const copy = [...splits];
                                      copy[idx].subvencion = e.target.value as SubvencionType;
                                      setSplits(copy);
                                    }}
                                    className="w-full bg-slate-50 border border-slate-200 p-1.5 rounded text-[11px] font-bold"
                                  >
                                    {allSubvenciones.map(s => (
                                      <option key={s.id} value={s.id}>{s.name}</option>
                                    ))}
                                  </select>
                                </div>
                                <div>
                                  <label className="text-[10px] font-bold text-slate-500">Monto total (con IVA)</label>
                                  <input
                                    type="text"
                                    required
                                    value={formatAccounting(split.montoGasto)}
                                    onChange={(e) => {
                                      const copy = [...splits];
                                      const bruto = parseAccounting(e.target.value) || 0;
                                      copy[idx].montoGasto = bruto;
                                      copy[idx].montoNeto = Math.round(bruto / 1.19);
                                      setSplits(copy);
                                    }}
                                    placeholder="$0"
                                    className="w-full bg-slate-50 border border-slate-200 p-1.5 rounded text-[11px] font-mono font-bold text-rose-600 text-right"
                                  />
                                </div>
                              </div>

                              <div>
                                <label className="text-[10px] font-bold text-slate-500">Descripción / Detalle del ítem</label>
                                <input
                                  type="text"
                                  required
                                  placeholder="E.g. Compra de resmas básicas"
                                  value={split.descripcionGasto}
                                  onChange={(e) => {
                                    const copy = [...splits];
                                    copy[idx].descripcionGasto = e.target.value;
                                    setSplits(copy);
                                  }}
                                  className="w-full bg-slate-50 border border-slate-200 p-1.5 rounded text-[11px]"
                                />
                              </div>

                              <div className="text-[9.5px] text-slate-400 font-medium">
                                Calculado Neto: ${split.montoNeto.toLocaleString('es-CL')} | IVA estimado: ${(split.montoGasto - split.montoNeto).toLocaleString('es-CL')}
                              </div>
                            </div>
                          ))}
                        </div>

                        {(() => {
                          const totalSuma = splits.reduce((acc, curr) => acc + curr.montoGasto, 0);
                          const dif = Number(comMontoDocumento || 0) - totalSuma;
                          const isBalanced = Math.abs(dif) === 0;

                          return (
                            <div className="space-y-2">
                              <div className={`p-3 rounded-lg border flex flex-col sm:flex-row justify-between items-center gap-2 text-xs font-bold ${
                                isBalanced 
                                  ? 'bg-emerald-50 border-emerald-200 text-emerald-900' 
                                  : 'bg-amber-50 border-amber-200 text-amber-900'
                              }`}>
                                <div className="flex items-center gap-2">
                                  {isBalanced ? (
                                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                                  ) : (
                                    <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                                  )}
                                  <div>
                                    <span>Suma Prorrateada: ${totalSuma.toLocaleString('es-CL')}</span>
                                    <span className="mx-2">|</span>
                                    <span>Monto Total: ${Number(comMontoDocumento || 0).toLocaleString('es-CL')}</span>
                                  </div>
                                </div>
                                
                                <div className="flex items-center gap-2 shrink-0">
                                  {!isBalanced ? (
                                    <>
                                      <span className="bg-amber-100 text-amber-800 px-2 py-0.5 rounded text-[10px] font-black">
                                        Diferencia: ${dif.toLocaleString('es-CL')}
                                      </span>
                                      <button
                                        type="button"
                                        onClick={handleAutoAdjustLastSplit}
                                        className="px-2.5 py-1 bg-amber-600 hover:bg-amber-700 text-white rounded text-[10px] font-black shadow-sm transition-all cursor-pointer"
                                      >
                                        Cuadrar automático
                                      </button>
                                    </>
                                  ) : (
                                    <span className="bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded text-[10px] font-black flex items-center gap-1">
                                      ✓ Cuadrado
                                    </span>
                                  )}
                                </div>
                              </div>
                            </div>
                          );
                        })()}
                      </div>
                    ) : (
                      <div className="space-y-3">
                        <div className="grid grid-cols-2 gap-3">
                          <div className="space-y-1 text-left">
                            <label className="font-bold text-slate-500">Plan de Cuentas único</label>
                            <select value={comCodigo} onChange={(e) => setComCodigo(e.target.value)} className="w-full bg-white border border-slate-200 p-2 rounded-lg font-bold">
                              {allPlanCuentas.filter(pc => getCuentaTypes(pc).includes('Compras')).map(pc => (
                                <option key={pc.code} value={pc.code}>{pc.code} - {pc.name}</option>
                              ))}
                            </select>
                          </div>
                          <div className="space-y-1 text-left">
                            <label className="font-bold text-slate-500">Fecha Documento</label>
                            <input type="date" required value={comFechaDoc} onChange={(e) => setComFechaDoc(e.target.value)} className="w-full bg-white border border-slate-200 p-2 rounded-lg" />
                          </div>
                        </div>

                        <div className="space-y-1 text-left">
                          <label className="font-bold text-slate-500">Descripción / Glosa única</label>
                          <input type="text" required placeholder="E.g. Compra de mobiliario para 1° Medio..." value={comDesc} onChange={(e) => setComDesc(e.target.value)} className="w-full bg-white border border-slate-200 p-2 rounded-lg" />
                        </div>
                      </div>
                    )}

                    <PaymentSelectionWidget
                      isMultiple={comIsMultiplePagos}
                      setIsMultiple={setComIsMultiplePagos}
                      singleMedio={comMedioPago}
                      setSingleMedio={setComMedioPago}
                      singleCuenta={comCuentaOrigen}
                      setSingleCuenta={setComCuentaOrigen}
                      singleFolioNC={comFolioNotaCredito}
                      setSingleFolioNC={setComFolioNotaCredito}
                      singleFolioFact={comFolioFacturaOrigen}
                      setSingleFolioFact={setComFolioFacturaOrigen}
                      singleRef={comReferencia}
                      setSingleRef={setComReferencia}
                      pagos={comPagos}
                      setPagos={setComPagos}
                      totalMonto={Number(comMontoDocumento)}
                      savedAccounts={savedBankAccounts.map(a => a.name)}
                    />

                    <div className="flex items-center gap-2 py-1 select-none text-left animate-in slide-in-from-top duration-200">
                      <input
                        type="checkbox"
                        id="com-gasto-no-rendible"
                        checked={comGastoNoRendibleSupereduc}
                        onChange={(e) => setComGastoNoRendibleSupereduc(e.target.checked)}
                        className="rounded text-indigo-600 focus:ring-indigo-500 h-3.5 w-3.5"
                      />
                      <label htmlFor="com-gasto-no-rendible" className="font-bold text-slate-700 cursor-pointer">
                        Gasto no rendible en rendición de cuentas Superintendencia de Educación
                      </label>
                    </div>

                    <div className="space-y-2">
                      <span className="text-[10px] uppercase font-black text-slate-500 block">Documentos Respaldos</span>
                      <DocumentAttachmentWidget
                        fileUrl={comRespaldoUrl}
                        fileName={comRespaldoName}
                        onChange={(url, name) => {
                          setComRespaldoUrl(url);
                          setComRespaldoName(name);
                        }}
                        formKey="compra"
                        label="Documento Respaldo Principal"
                      />
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                        <DocumentAttachmentWidget
                          fileUrl={comContratoUrl}
                          fileName={comContratoName}
                          onChange={(url, name) => {
                            setComContratoUrl(url);
                            setComContratoName(name);
                          }}
                          formKey="compra-contrato"
                          label="Contrato o Convenio"
                        />
                        <DocumentAttachmentWidget
                          fileUrl={comOtroUrl}
                          fileName={comOtroName}
                          onChange={(url, name) => {
                            setComOtroUrl(url);
                            setComOtroName(name);
                          }}
                          formKey="compra-otro"
                          label="Documento Personalizado"
                        />
                      </div>
                    </div>

                    <div className="bg-slate-100/60 p-4 border border-slate-200 rounded-xl space-y-3 text-xs text-left">
                      <div className="font-bold text-slate-700 flex items-center gap-1">
                        <AlertCircle className="w-4 h-4 text-slate-500" />
                        <span>Estado de Seguimiento y Alertas</span>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <label className="flex items-start gap-2.5 cursor-pointer select-none">
                          <input 
                            type="checkbox" 
                            checked={comPrioritario} 
                            onChange={(e) => setComPrioritario(e.target.checked)} 
                            className="mt-0.5 rounded border-slate-300 text-indigo-650 focus:ring-indigo-500 w-4 h-4" 
                          />
                          <div>
                            <span className="font-bold text-slate-800 block">Prioridad Especial</span>
                            <span className="text-[11px] text-slate-500">Marcar si requiere revisión urgente o tiene importancia especial.</span>
                          </div>
                        </label>
                        
                        <div className="space-y-1.5">
                          <label className="flex items-start gap-2.5 cursor-pointer select-none">
                            <input 
                              type="checkbox" 
                              checked={comConAlerta} 
                              onChange={(e) => setComConAlerta(e.target.checked)} 
                              className="mt-0.5 rounded border-slate-300 text-indigo-650 focus:ring-indigo-500 w-4 h-4" 
                            />
                            <div>
                              <span className="font-bold text-slate-800 block">Establecer Alerta de Pendiente</span>
                              <span className="text-[11px] text-slate-500">Activar para complementar información o subir archivos más adelante.</span>
                            </div>
                          </label>
                          
                          {comConAlerta && (
                            <input 
                              type="text" 
                              required
                              placeholder="E.g. Falta factura firmada por bodega o cotización de respaldo." 
                              value={comAlertaDetalle} 
                              onChange={(e) => setComAlertaDetalle(e.target.value)} 
                              className="w-full bg-white border border-rose-250 focus:border-rose-400 focus:ring-rose-200 p-2 rounded-lg font-medium text-xs mt-1 text-slate-700 placeholder-slate-400" 
                            />
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
                      <button type="button" onClick={() => {
                        setShowAddCompra(false);
                        setEditingCompraId(null);
                        setComNroDoc('');
                        setComDesc('');
                        setComRut('');
                        setComNombre('');
                        setComMontoDocumento('');
                        setComFechaPago('');
                        setComFechaDoc('');
                        setComRespaldoUrl('');
                        setComRespaldoName('');
                        setComContratoUrl('');
                        setComContratoName('');
                        setComOtroUrl('');
                        setComOtroName('');
                        setComPrioritario(false);
                        setComConAlerta(false);
                        setComAlertaDetalle('');
                        setSplits([]);
                      }} className="px-4 py-2 bg-slate-200 hover:bg-slate-300 rounded-lg font-bold text-slate-800">Cancelar</button>
                      <button type="submit" className="px-4 py-2 bg-indigo-650 hover:bg-indigo-700 text-white font-extrabold rounded-lg">
                        {editingCompraId ? 'Guardar Cambios' : 'Registrar Compra'}
                      </button>
                    </div>
                  </form>
                </div>
              )}

              <div className="overflow-x-auto border border-blue-100 rounded-xl shadow-[0_2px_8px_-3px_rgba(59,130,246,0.08)]">
                <table className="w-full min-w-[1500px] text-left text-xs animate-in fade-in">
                  <thead className="bg-blue-50/60 text-[10px] uppercase font-black tracking-wider text-blue-800 border-b border-blue-150">
                    <tr>
                      <th className="p-3">RBD Scope</th>
                      <th className="p-3">Subvención</th>
                      <th className="p-3">Tipo Doc</th>
                      <th className="p-3">N° Doc</th>
                      <th className="p-3">Fecha Pago</th>
                      <th className="p-3">Proveedor / RUT</th>
                      <th className="p-3">Distribución / Cuentas Imputadas</th>
                      <th className="p-3 text-right">Monto Gasto</th>
                      <th className="p-3 text-right">Monto Doc</th>
                      <th className="p-3 text-center">Asoc. NC</th>
                      <th className="p-3 text-center">Acciones</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-blue-100/50 text-slate-700">
                    {filteredCompras.length === 0 ? (
                      <tr>
                        <td colSpan={11} className="p-8 text-center text-slate-450 font-bold">
                          📭 No se encontraron compras o gastos con los filtros aplicados.
                        </td>
                      </tr>
                    ) : (
                      filteredCompras.map(c => (
                        <tr key={c.id} className={`hover:bg-blue-50/40 border-b border-blue-100/60 last:border-0 transition-colors align-top ${c.prioritario ? 'bg-amber-50/30 border-l-4 border-l-amber-500' : 'even:bg-blue-50/15'}`}>
                          <td className="p-3 pt-4"><span className="bg-blue-100/80 text-blue-900 border border-blue-200/50 font-bold px-1.5 py-0.5 rounded text-[10px] font-mono">{c.rbd}</span></td>
                          <td className="p-3 pt-4"><span className="text-[10px] font-black bg-blue-50 text-blue-700 border border-blue-200/50 px-1.5 py-0.5 rounded uppercase">{c.subvencion}</span></td>
                          <td className="p-3 pt-4"><span className={`font-mono font-bold px-1.5 py-0.5 rounded text-[10px] ${c.tipoDocumento === 'NOTACRE' ? 'bg-amber-150 text-amber-900' : 'bg-slate-100 text-slate-700'}`}>{c.tipoDocumento}</span></td>
                          <td className="p-3 pt-4">
                            <div className="flex flex-col gap-0.5">
                              <span className="font-mono font-bold text-blue-950">{c.nroDocumento}</span>
                              <div className="flex flex-wrap gap-1 mt-0.5">
                                {c.prioritario && (
                                  <span className="bg-amber-100 text-amber-800 border border-amber-200 px-1 py-0.2 rounded text-[8px] font-extrabold uppercase tracking-wider flex items-center gap-0.5">
                                    <AlertTriangle className="w-2.5 h-2.5 text-amber-600" /> Prioritario
                                  </span>
                                )}
                                {c.conAlerta && (
                                  <span className="bg-rose-100 text-rose-800 border border-rose-200 px-1 py-0.2 rounded text-[8px] font-extrabold uppercase tracking-wider flex items-center gap-0.5" title={c.alertaDetalle}>
                                    <AlertCircle className="w-2.5 h-2.5 text-rose-600" /> Alerta
                                  </span>
                                )}
                              </div>
                            </div>
                          </td>
                          <td className="p-3 pt-4 text-slate-500 whitespace-nowrap">{c.fechaPago || '-'}</td>
                          <td className="p-3 pt-4">
                            <div className="font-bold text-slate-850">{c.nombreProveedor}</div>
                            <div className="text-[10px] text-slate-400 font-mono">{c.rutProveedor}</div>
                            <div className="text-[10px] text-indigo-700 font-bold mt-1 flex flex-col gap-0.5">
                              {c.isMultiplePagos && c.pagos && c.pagos.length > 0 ? (
                                <div className="space-y-1">
                                  <span className="bg-purple-100 text-indigo-900 px-1.5 py-0.5 rounded text-[8.5px] uppercase font-black">Pagos Combinados ({c.pagos.length})</span>
                                </div>
                              ) : (
                                <>
                                  <span className="bg-slate-100 px-1.5 py-0.5 rounded w-fit text-[9px] uppercase tracking-wider">{c.medioPago || 'Efectivo'}</span>
                                  {c.cuentaOrigen && <span className="text-slate-500 font-mono font-medium truncate max-w-[150px]" title={c.cuentaOrigen}>🏦 {c.cuentaOrigen}</span>}
                                  {c.folioNotaCredito && <span className="text-[8.5px] text-amber-600 block font-bold">📄 NC: {c.folioNotaCredito}</span>}
                                  {c.referencia && <span className="text-[8.5px] text-indigo-600 block font-bold">Ref: {c.referencia}</span>}
                                </>
                              )}
                              {c.gastoNoRendibleSupereduc && (
                                <span className="bg-rose-100 text-rose-850 px-1.5 py-0.5 rounded w-fit text-[8px] font-black tracking-wide uppercase border border-rose-200 mt-1">
                                  No Rendible Supereduc
                                </span>
                              )}
                            </div>
                          </td>
                          <td className="p-3">
                            <div className="space-y-1.5 py-1">
                              {c.isProrated && c.splits ? (
                                c.splits.map((s, idx) => (
                                  <div key={idx} className="bg-slate-50 p-2 rounded border border-slate-150 text-[10.5px]">
                                    <div className="flex justify-between font-bold text-slate-800">
                                      <div className="flex flex-col">
                                         <span className="text-blue-900 font-extrabold font-mono">Cta: {s.codigoCuenta}</span>
                                         <span className="text-[9.5px] text-slate-500 font-medium whitespace-normal max-w-[150px]" title={allPlanCuentas.find(p => p.code === s.codigoCuenta)?.name}>
                                           {allPlanCuentas.find(p => p.code === s.codigoCuenta)?.name || 'Cuenta no encontrada'}
                                         </span>
                                       </div>
                                      <span className="text-rose-600">${s.montoGasto.toLocaleString('es-CL')}</span>
                                    </div>
                                    <p className="text-slate-500 text-[10px] mt-0.5">{s.descripcionGasto}</p>
                                    <div className="text-[9px] text-slate-400 mt-0.5 flex gap-2">
                                      <span>Neto: ${s.montoNeto.toLocaleString('es-CL')}</span>
                                      <span>IVA: ${(s.montoGasto - s.montoNeto).toLocaleString('es-CL')}</span>
                                    </div>
                                  </div>
                                ))
                              ) : (
                                <div className="text-[11px] text-slate-600">
                                  <div className="font-mono text-slate-700 font-bold flex flex-col gap-0.5">
                                     <span className="text-blue-950 font-extrabold">Cta: {c.codigoCuenta}</span>
                                     <span className="text-[10px] text-slate-500 font-semibold whitespace-normal max-w-[180px]" title={allPlanCuentas.find(p => p.code === c.codigoCuenta)?.name}>
                                       {allPlanCuentas.find(p => p.code === c.codigoCuenta)?.name || 'Cuenta no encontrada'}
                                     </span>
                                   </div>
                                  <p className="text-slate-500 mt-0.5 max-w-xs truncate" title={c.descripcionGasto}>{c.descripcionGasto}</p>
                                </div>
                              )}
                            </div>
                          </td>
                          <td className="p-3 pt-4 font-black text-right text-rose-600 text-sm whitespace-nowrap">{formatMoney(c.montoGasto)}</td>
                          <td className="p-3 pt-4 text-right text-slate-500 font-mono whitespace-nowrap">{formatMoney(c.montoDocumento)}</td>
                          <td className="p-3 pt-4 text-center">
                            {c.documentoAsociado ? (
                              <span className="bg-amber-100 text-amber-800 border border-amber-250 px-1.5 py-0.5 rounded font-mono text-[9px]" title={`Asoc. Fac: ${c.documentoAsociado}`}>
                                Fact: {c.documentoAsociado}
                              </span>
                            ) : '-'}
                          </td>
                          <td className="p-3 pt-4">
                            <div className="flex items-center justify-center gap-1">
                              <button 
                                onClick={() => setViewingRecord({ type: 'compra', data: c })}
                                className="text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 p-1 rounded-md transition-colors cursor-pointer" 
                                title="Ver Detalle Completo"
                              >
                                <Info className="w-4 h-4" />
                              </button>

                              {c.respaldoUrl && (
                                <button 
                                  onClick={() => setPreviewDoc({ url: c.respaldoUrl!, name: c.respaldoNombre || 'documento.jpg' })}
                                  className="text-emerald-650 hover:text-emerald-800 p-1 cursor-pointer rounded-md hover:bg-emerald-50 transition-colors" 
                                  title="Ver Respaldo Digital"
                                >
                                  <Eye className="w-4 h-4" />
                                </button>
                              )}
                              
                              {c.contratoUrl && (
                                <button 
                                  onClick={() => setPreviewDoc({ url: c.contratoUrl!, name: c.contratoNombre || 'contrato.pdf' })}
                                  className="text-indigo-650 hover:text-indigo-800 p-1 cursor-pointer rounded-md hover:bg-indigo-50 transition-colors" 
                                  title="Ver Contrato"
                                >
                                  <FileCheck className="w-4 h-4 text-indigo-600" />
                                </button>
                              )}

                              {c.otroDocumentoUrl && (
                                <button 
                                  onClick={() => setPreviewDoc({ url: c.otroDocumentoUrl!, name: c.otroDocumentoNombre || 'documento_adicional.pdf' })}
                                  className="text-cyan-650 hover:text-cyan-800 p-1 cursor-pointer rounded-md hover:bg-cyan-50 transition-colors" 
                                  title="Ver Doc. Adicional"
                                >
                                  <Paperclip className="w-4 h-4 text-cyan-600" />
                                </button>
                              )}

                              {!isReadOnly && (
                                <>
                                  <button 
                                    onClick={() => startEditCompra(c)}
                                    className="text-slate-500 hover:text-amber-650 hover:bg-amber-50 p-1 rounded-md transition-colors cursor-pointer" 
                                    title="Editar"
                                  >
                                    <Pencil className="w-4 h-4" />
                                  </button>

                                  <button 
                                    onClick={() => {
                                      if (confirm("¿Está seguro de eliminar esta compra?")) {
                                        deleteCompra(c.id);
                                      }
                                    }} 
                                    className="text-slate-400 hover:text-rose-600 hover:bg-rose-50 p-1 rounded-md transition-colors cursor-pointer" 
                                    title="Eliminar"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </button>
                                </>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 5. CONFIGURACIONES DE RENDICIÓN DE CUENTAS */}
          {activeBookTab === 'configuraciones' && (
            <div className="bg-white border border-slate-200 rounded-2xl shadow-xs p-6 space-y-6 animate-in fade-in duration-200">
              <div className="border-b border-slate-150 pb-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="text-left">
                  <div className="flex items-center gap-2">
                    <Settings className="w-5 h-5 text-indigo-600" />
                    <h2 className="text-base font-black text-slate-900">Módulo de Configuraciones de Rendición de Cuentas</h2>
                  </div>
                  <p className="text-[11px] text-slate-500 mt-1">
                    Administre catálogos y parámetros oficiales: plan de cuentas, fondos de subvención, centros de costo y cuentas bancarias.
                  </p>
                </div>
                <div className="flex items-center gap-1.5 self-start md:self-auto bg-slate-100 p-1 rounded-xl border border-slate-200">
                  <span className="bg-indigo-600 text-white text-[8px] font-bold px-2 py-0.5 rounded-lg uppercase">CONFIG</span>
                  <span className="text-[9px] font-mono font-black text-indigo-950 pr-1">VERSIÓN 1.2</span>
                </div>
              </div>

              {isReadOnly && (
                <div className="bg-rose-50 border border-rose-200 text-rose-800 rounded-xl p-4 flex items-start gap-3">
                  <span className="text-xl">🔒</span>
                  <div className="space-y-1">
                    <h4 className="text-xs font-black text-rose-900">Modo Solo Lectura - Rendición {isRendicionClosed ? 'Cerrada' : 'Inexistente'}</h4>
                    <p className="text-[11px] leading-relaxed">
                      El módulo de Rendición de Cuentas para el período académico {selectedPeriod} {isRendicionClosed ? 'está cerrado para edición desde la sección de Gestión de Períodos.' : 'no existe en los parámetros de períodos.'} No se pueden agregar, modificar, eliminar ni importar elementos en los catálogos ni realizar cierres o cargas de información.
                    </p>
                  </div>
                </div>
              )}

              {/* Navigation Sub-Tabs */}
              <div className="flex flex-wrap gap-1 border-b border-slate-150 pb-2 select-none">
                <button
                  type="button"
                  onClick={() => setActiveConfigTab('plan_cuentas')}
                  className={`px-4 py-2.5 text-xs font-black rounded-lg transition-all flex items-center gap-2 border ${
                    activeConfigTab === 'plan_cuentas'
                      ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <Scale className="w-4 h-4" /> Plan de Cuentas
                </button>

                <button
                  type="button"
                  onClick={() => setActiveConfigTab('subvenciones')}
                  className={`px-4 py-2.5 text-xs font-black rounded-lg transition-all flex items-center gap-2 border ${
                    activeConfigTab === 'subvenciones'
                      ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <DollarSign className="w-4 h-4" /> Fondos de Subvención
                </button>

                <button
                  type="button"
                  onClick={() => setActiveConfigTab('costos')}
                  className={`px-4 py-2.5 text-xs font-black rounded-lg transition-all flex items-center gap-2 border ${
                    activeConfigTab === 'costos'
                      ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <Building className="w-4 h-4" /> Centros de Costo
                </button>

                <button
                  type="button"
                  onClick={() => setActiveConfigTab('bancos')}
                  className={`px-4 py-2.5 text-xs font-black rounded-lg transition-all flex items-center gap-2 border ${
                    activeConfigTab === 'bancos'
                      ? 'bg-amber-600 text-white border-amber-600 shadow-sm'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <CreditCard className="w-4 h-4" /> Cuentas Bancarias
                </button>

                <button
                  type="button"
                  onClick={() => setActiveConfigTab('proveedores')}
                  className={`px-4 py-2.5 text-xs font-black rounded-lg transition-all flex items-center gap-2 border ${
                    activeConfigTab === 'proveedores'
                      ? 'bg-teal-600 text-white border-teal-600 shadow-sm'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <Users className="w-4 h-4" /> Directorio de Proveedores
                </button>

                <button
                  type="button"
                  onClick={() => setActiveConfigTab('import_export')}
                  className={`px-4 py-2.5 text-xs font-black rounded-lg transition-all flex items-center gap-2 border ${
                    activeConfigTab === 'import_export'
                      ? 'bg-indigo-900 text-white border-indigo-900 shadow-sm'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <RefreshCw className="w-4 h-4 text-violet-300" /> Importar & Reset (CSV)
                </button>
              </div>

              {/* Tab Contents Container */}
              <div className="pt-2">

                {/* 1. PLAN DE CUENTAS */}
                {activeConfigTab === 'plan_cuentas' && (
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <div className="lg:col-span-2 space-y-4 text-left">
                      <div className="flex justify-between items-center pb-2 border-b border-slate-100">
                        <div>
                          <h3 className="font-extrabold text-slate-900 text-sm">Cuentas Contables Registradas</h3>
                          <p className="text-[10px] text-slate-450 mt-0.5">Sugerencias y cuentas personalizadas por nivel y tipo.</p>
                        </div>
                        {/* Search filter */}
                        <div className="relative w-64">
                          <input
                            type="text"
                            placeholder="Buscar código o cuenta..."
                            value={planSearch}
                            onChange={(e) => setPlanSearch(e.target.value)}
                            className="w-full bg-slate-50 border border-slate-200 rounded-lg text-xs pl-8 pr-3 py-1.5 focus:bg-white focus:ring-1 focus:ring-indigo-500 font-medium"
                          />
                          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-[500px] overflow-y-auto pr-2">
                        {filteredPlanCuentas.map((pc, idx) => (
                          <div key={idx} className="bg-slate-50 hover:bg-slate-100/80 p-3.5 rounded-xl border border-slate-200 text-xs transition-all space-y-1.5 flex flex-col justify-between">
                            <div>
                              <div className="flex justify-between items-start gap-1.5">
                                <div className="flex items-center gap-1.5">
                                  <span className="font-mono text-indigo-700 font-extrabold bg-indigo-50 px-1.5 py-0.5 rounded border border-indigo-150">
                                    {pc.code}
                                  </span>
                                  <button
                                    onClick={() => startEditCuenta(pc)}
                                    type="button"
                                    className="p-1 text-slate-450 hover:text-indigo-600 hover:bg-indigo-50 rounded transition-all cursor-pointer"
                                    title="Editar cuenta"
                                  >
                                    <Pencil className="w-3 h-3" />
                                  </button>
                                  <button
                                    onClick={() => handleDeleteCuenta(pc.code)}
                                    type="button"
                                    className="p-1 text-slate-450 hover:text-rose-600 hover:bg-rose-50 rounded transition-all cursor-pointer"
                                    title="Eliminar cuenta"
                                  >
                                    <Trash2 className="w-3 h-3" />
                                  </button>
                                </div>
                                <div className="flex flex-wrap gap-1 justify-end max-w-[130px]">
                                  {getCuentaTypes(pc).map((t, tIdx) => (
                                    <span key={tIdx} className={`text-[8px] font-black uppercase px-1.5 py-0.5 rounded border whitespace-nowrap ${
                                      t === 'Ingresos' ? 'bg-emerald-50 text-emerald-800 border-emerald-150' :
                                      t === 'Remuneraciones' ? 'bg-amber-50 text-amber-800 border-amber-150' :
                                      t === 'Honorarios' ? 'bg-purple-50 text-purple-800 border-purple-150' :
                                      'bg-blue-50 text-blue-800 border-blue-150'
                                    }`}>
                                      {t === 'Compras' ? 'Compras' : t}
                                    </span>
                                  ))}
                                </div>
                              </div>
                              <h4 className="font-extrabold text-slate-900 mt-2 leading-snug">{pc.name}</h4>
                              {pc.desc && (
                                <p className="text-[10px] text-slate-500 leading-normal mt-1 italic">{pc.desc}</p>
                              )}
                            </div>

                            <div className="space-y-2 mt-2">
                              {pc.allowedDocs && pc.allowedDocs.length > 0 && (
                                <div className="pt-2 border-t border-slate-150/60">
                                  <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Doc. Permitidos:</span>
                                  <div className="flex flex-wrap gap-1">
                                    {pc.allowedDocs.map((doc, dIdx) => (
                                      <span key={dIdx} className="bg-white border border-slate-200 text-slate-600 text-[9px] font-mono px-1 py-0.2 rounded font-black">
                                        {doc}
                                      </span>
                                    ))}
                                  </div>
                                </div>
                              )}

                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Left block to add custom Plan Cuenta / Edit Plan Cuenta */}
                    <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 space-y-4 text-left self-start">
                      {editingCuenta ? (
                        <form onSubmit={handleUpdateCuenta} className="space-y-3.5 animate-in fade-in duration-150">
                          <div className="flex justify-between items-center pb-2 border-b border-slate-200">
                            <div className="flex items-center gap-1.5">
                              <Pencil className="w-4 h-4 text-amber-600" />
                              <h3 className="font-black text-slate-900 text-sm">Editar Cuenta</h3>
                            </div>
                            <button
                              type="button"
                              onClick={() => setEditingCuenta(null)}
                              className="text-[10px] text-rose-650 hover:underline font-black cursor-pointer"
                            >
                              Cancelar
                            </button>
                          </div>
                          <p className="text-[11px] text-slate-500 leading-relaxed">
                            Modificando la cuenta: <strong className="font-mono text-indigo-700 bg-indigo-50 px-1.5 py-0.5 rounded border border-indigo-150">{editingCuenta.code}</strong>
                          </p>

                          <div className="space-y-1.5">
                            <label className="text-[10px] font-bold text-slate-500 block">Libros para Imputar (Puede seleccionar varios)</label>
                            <div className="grid grid-cols-2 gap-2">
                              {[
                                { key: 'Compras', label: 'Compras' },
                                { key: 'Honorarios', label: 'Honorarios' },
                                { key: 'Remuneraciones', label: 'Remuneraciones' },
                                { key: 'Ingresos', label: 'Ingresos' }
                              ].map((b) => {
                                const isSelected = editAccTypes.includes(b.key as any);
                                return (
                                  <label key={b.key} className={`flex items-center gap-2 p-2 rounded-lg border text-xs font-bold cursor-pointer transition-all select-none ${
                                    isSelected 
                                      ? 'bg-amber-50 border-amber-200 text-amber-900 font-extrabold' 
                                      : 'bg-white border-slate-200 hover:bg-slate-50 text-slate-600'
                                  }`}>
                                    <input
                                      type="checkbox"
                                      className="rounded border-slate-300 text-amber-600 focus:ring-amber-500 w-3.5 h-3.5 cursor-pointer"
                                      checked={isSelected}
                                      onChange={() => {
                                        if (isSelected) {
                                          if (editAccTypes.length > 1) {
                                            setEditAccTypes(editAccTypes.filter(t => t !== b.key));
                                          } else {
                                            showAlert('Debe seleccionar al menos un libro', 'warning');
                                          }
                                        } else {
                                          setEditAccTypes([...editAccTypes, b.key as any]);
                                        }
                                      }}
                                    />
                                    {b.label}
                                  </label>
                                );
                              })}
                            </div>
                          </div>

                          <div className="space-y-1">
                            <label className="text-[10px] font-bold text-slate-500">Nombre de la Cuenta</label>
                            <input
                              type="text"
                              required
                              placeholder="E.g. Honorarios de Asesoría Externa"
                              value={editAccName}
                              onChange={(e) => setEditAccName(e.target.value)}
                              className="w-full bg-white border border-slate-200 p-2 rounded text-xs font-bold"
                            />
                          </div>

                          <div className="space-y-1">
                            <label className="text-[10px] font-bold text-slate-500">Descripción / Detalle del Gasto</label>
                            <textarea
                              placeholder="E.g. Permite registrar egresos por asesorías externas para SEP."
                              value={editAccDesc}
                              onChange={(e) => setEditAccDesc(e.target.value)}
                              className="w-full bg-white border border-slate-200 p-2 rounded text-xs h-16 resize-none font-medium"
                            />
                          </div>

                          <div className="space-y-1">
                            <label className="text-[10px] font-bold text-slate-500">Documentos Respaldos Permitidos</label>
                            <input
                              type="text"
                              placeholder="E.g. FACEL, BOLEX, NOTACRE, LIP"
                              value={editAccDocs}
                              onChange={(e) => setEditAccDocs(e.target.value)}
                              className="w-full bg-white border border-slate-200 p-2 rounded text-[11px]"
                            />
                            <span className="text-[9px] text-slate-400 block mt-0.5">Separados por coma.</span>
                          </div>

                          <button
                            type="submit"
                            className="w-full py-2.5 bg-amber-600 hover:bg-amber-700 text-white font-black text-xs rounded-lg transition-all shadow-sm cursor-pointer"
                          >
                            Guardar Cambios
                          </button>
                        </form>
                      ) : (
                        <>
                          <div className="flex items-center gap-1.5">
                            <PlusCircle className="w-4 h-4 text-indigo-600" />
                            <h3 className="font-black text-slate-900 text-sm">Nueva Cuenta Contable</h3>
                          </div>
                          <p className="text-[11px] text-slate-500 leading-relaxed">
                            Registre cuentas específicas si su colegio o sostenedora utiliza códigos no estandarizados en su plan oficial.
                          </p>

                          <form onSubmit={handleCreateCustomAccount} className="space-y-3.5">
                            <div className="space-y-1.5">
                              <label className="text-[10px] font-bold text-slate-500 block">Libros para Imputar (Puede seleccionar varios)</label>
                              <div className="grid grid-cols-2 gap-2">
                                {[
                                  { key: 'Compras', label: 'Compras' },
                                  { key: 'Honorarios', label: 'Honorarios' },
                                  { key: 'Remuneraciones', label: 'Remuneraciones' },
                                  { key: 'Ingresos', label: 'Ingresos' }
                                ].map((b) => {
                                  const isSelected = newAccTypes.includes(b.key as any);
                                  return (
                                    <label key={b.key} className={`flex items-center gap-2 p-2 rounded-lg border text-xs font-bold cursor-pointer transition-all select-none ${
                                      isSelected 
                                        ? 'bg-indigo-50 border-indigo-200 text-indigo-900 font-extrabold' 
                                        : 'bg-white border-slate-200 hover:bg-slate-50 text-slate-600'
                                    }`}>
                                      <input
                                        type="checkbox"
                                        className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 w-3.5 h-3.5 cursor-pointer"
                                        checked={isSelected}
                                        onChange={() => {
                                          if (isSelected) {
                                            if (newAccTypes.length > 1) {
                                              setNewAccTypes(newAccTypes.filter(t => t !== b.key));
                                            } else {
                                              showAlert('Debe seleccionar al menos un libro', 'warning');
                                            }
                                          } else {
                                            setNewAccTypes([...newAccTypes, b.key as any]);
                                          }
                                        }}
                                      />
                                      {b.label}
                                    </label>
                                  );
                                })}
                              </div>
                            </div>

                            <div className="grid grid-cols-1 gap-3">
                              <div className="space-y-1">
                                <label className="text-[10px] font-bold text-slate-500">Código de la Cuenta (6 dígitos)</label>
                                <input
                                  type="text"
                                  required
                                  placeholder="E.g. 410105"
                                  value={newAccCode}
                                  onChange={(e) => setNewAccCode(e.target.value.replace(/\D/g, '').slice(0, 8))}
                                  className="w-full bg-white border border-slate-200 p-2 rounded text-xs font-mono font-bold"
                                />
                              </div>
                              
                              <div className="space-y-1">
                                <label className="text-[10px] font-bold text-slate-500">Nombre de la Cuenta</label>
                                <input
                                  type="text"
                                  required
                                  placeholder="E.g. Honorarios de Asesoría Externa"
                                  value={newAccName}
                                  onChange={(e) => setNewAccName(e.target.value)}
                                  className="w-full bg-white border border-slate-200 p-2 rounded text-xs font-bold"
                                />
                              </div>
                            </div>

                            <div className="space-y-1">
                              <label className="text-[10px] font-bold text-slate-500">Descripción / Detalle del Gasto</label>
                              <textarea
                                placeholder="E.g. Permite registrar egresos por asesorías externas para SEP."
                                value={newAccDesc}
                                onChange={(e) => setNewAccDesc(e.target.value)}
                                className="w-full bg-white border border-slate-200 p-2 rounded text-xs h-16 resize-none font-medium"
                              />
                            </div>

                            <div className="space-y-1">
                              <label className="text-[10px] font-bold text-slate-500">Documentos Respaldos Permitidos</label>
                              <input
                                type="text"
                                placeholder="E.g. FACEL, BOLEX, NOTACRE, LIP"
                                value={newAccDocs}
                                onChange={(e) => setNewAccDocs(e.target.value)}
                                className="w-full bg-white border border-slate-200 p-2 rounded text-[11px]"
                              />
                              <span className="text-[9px] text-slate-400 block mt-0.5">Separados por coma.</span>
                            </div>

                            <button
                              type="submit"
                              className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-black text-xs rounded-lg transition-all shadow-sm cursor-pointer"
                            >
                              Registrar Cuenta
                            </button>
                          </form>
                        </>
                      )}
                    </div>
                  </div>
                )}

                {/* 2. FONDOS DE SUBVENCIÓN */}
                {activeConfigTab === 'subvenciones' && (
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <div className="lg:col-span-2 space-y-4 text-left">
                      <div>
                        <h3 className="font-extrabold text-slate-900 text-sm">Fondos de Subvención Oficiales</h3>
                        <p className="text-[10px] text-slate-450 mt-0.5">Subvenciones base del Mineduc y fondos complementarios agregados.</p>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-[500px] overflow-y-auto pr-2">
                        {allSubvenciones.map((subv) => {
                          const isCustom = customSubvenciones.some(s => s.id === subv.id);
                          return (
                            <div key={subv.id} className="bg-slate-50 hover:bg-slate-100/80 p-4 rounded-xl border border-slate-200 text-xs transition-all flex justify-between items-center">
                              <div className="flex items-center gap-3">
                                <span className="font-mono font-bold text-emerald-850 text-xs bg-emerald-50 px-2 py-1 rounded border border-emerald-150">
                                  {subv.id}
                                </span>
                                <span className="font-extrabold text-slate-900">{subv.name}</span>
                              </div>
                              
                              <div className="flex items-center gap-1.5 shrink-0">
                                {isCustom ? (
                                  <>
                                    <button
                                      onClick={() => startEditSubvencion(subv)}
                                      type="button"
                                      className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all cursor-pointer border border-transparent hover:border-indigo-100"
                                      title="Editar"
                                    >
                                      <Pencil className="w-3.5 h-3.5" />
                                    </button>
                                    <button
                                      onClick={() => handleDeleteSubvencion(subv.id)}
                                      type="button"
                                      className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-all cursor-pointer border border-transparent hover:border-rose-100"
                                      title="Eliminar"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                  </>
                                ) : (
                                  <span className="text-[8.5px] font-black uppercase text-slate-400 px-2 py-0.5 bg-slate-100 rounded border border-slate-200">
                                    Base Oficial
                                  </span>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    <div className="space-y-4 text-left self-start">
                      {/* Edit Subvencion form */}
                      {editingSubvencion && (
                        <form onSubmit={handleUpdateSubvencion} className="bg-amber-50/50 border border-amber-250 p-5 rounded-2xl space-y-3.5 animate-in slide-in-from-top-2">
                          <div className="flex justify-between items-center border-b border-amber-200 pb-2">
                            <h4 className="font-extrabold text-amber-950 text-xs flex items-center gap-1.5">
                              <Pencil className="w-3.5 h-3.5 text-amber-600" />
                              Editar Subvención: <span className="font-mono bg-amber-100 px-1 rounded">{editingSubvencion.id}</span>
                            </h4>
                            <button
                              type="button"
                              onClick={() => setEditingSubvencion(null)}
                              className="text-[10px] text-amber-800 hover:underline font-bold cursor-pointer"
                            >
                              Cancelar
                            </button>
                          </div>
                          
                          <div className="space-y-1">
                            <label className="text-[10px] font-bold text-slate-500">Nombre del Fondo</label>
                            <input
                              type="text"
                              required
                              placeholder="E.g. Excelencia Académica"
                              value={editSubvencionName}
                              onChange={(e) => setEditSubvencionName(e.target.value)}
                              className="w-full bg-white border border-slate-200 p-2 rounded text-xs font-bold"
                            />
                          </div>

                          <button
                            type="submit"
                            className="w-full py-2 bg-amber-600 hover:bg-amber-700 text-white font-black text-xs rounded transition-all shadow-sm cursor-pointer"
                          >
                            Guardar Cambios
                          </button>
                        </form>
                      )}

                      {/* Add Subvencion Form */}
                      <form onSubmit={handleCreateSubvencion} className="bg-slate-50 border border-slate-200 p-5 rounded-2xl space-y-4">
                        <div className="flex items-center gap-1.5">
                          <PlusCircle className="w-4 h-4 text-emerald-600" />
                          <h4 className="font-black text-slate-900 text-sm">Nueva Subvención Propia</h4>
                        </div>
                        
                        <div className="bg-amber-50 border border-amber-150 rounded-xl p-3 text-[10px] text-amber-850 font-medium leading-relaxed">
                          <strong>⚠️ Formato Exigido:</strong> Debe cerciorarse de que el plan de cuentas o centro de costos concuerden con lo exigido por la Superintendencia de Educación en su rendición.
                        </div>
                        
                        <div className="space-y-3">
                          <div className="space-y-1">
                            <label className="text-[10px] font-bold text-slate-500">ID / Código de Subvención</label>
                            <input
                              type="text"
                              required
                              placeholder="E.g. EXCELENCIA"
                              value={newSubvencionId}
                              onChange={(e) => setNewSubvencionId(e.target.value.toUpperCase().replace(/[^A-Z0-9-]/g, ''))}
                              className="w-full bg-white border border-slate-200 p-2 rounded text-xs font-mono font-bold"
                            />
                          </div>
                          
                          <div className="space-y-1">
                            <label className="text-[10px] font-bold text-slate-500">Nombre de Subvención</label>
                            <input
                              type="text"
                              required
                              placeholder="E.g. Excelencia Académica"
                              value={newSubvencionName}
                              onChange={(e) => setNewSubvencionName(e.target.value)}
                              className="w-full bg-white border border-slate-200 p-2 rounded text-xs font-bold"
                            />
                          </div>
                        </div>

                        <button
                          type="submit"
                          className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs rounded-lg transition-all shadow-sm cursor-pointer"
                        >
                          Registrar Subvención
                        </button>
                      </form>
                    </div>
                  </div>
                )}

                {/* 3. CENTROS DE COSTO */}
                {activeConfigTab === 'costos' && (
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <div className="lg:col-span-2 space-y-4 text-left">
                      <div>
                        <h3 className="font-extrabold text-slate-900 text-sm">Ámbitos y Centros de Costo</h3>
                        <p className="text-[10px] text-slate-450 mt-0.5">Centros habilitados para imputaciones en los distintos libros.</p>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-[500px] overflow-y-auto pr-2">
                        {centroCostos.map(cc => {
                          const isDefault = cc.code === '14920' || cc.code === 'AC';
                          return (
                            <div key={cc.id} className="p-4 bg-slate-50 hover:bg-slate-100/80 rounded-xl border border-slate-200 text-xs flex justify-between items-center transition-all">
                              <div>
                                <div className="font-bold text-slate-800 flex items-center gap-1.5">
                                  <span className="font-mono text-indigo-700 font-extrabold bg-indigo-50 px-1.5 rounded border border-indigo-150">{cc.code}</span>
                                  {isDefault && (
                                    <span className="bg-slate-200 text-slate-700 text-[8px] px-1.5 py-0.5 rounded uppercase font-extrabold border border-slate-300">Defecto</span>
                                  )}
                                </div>
                                <h4 className="font-extrabold text-slate-900 mt-1.5">{cc.name}</h4>
                                <span className={`inline-block mt-1 text-[9px] font-black px-1.5 py-0.2 rounded border ${
                                  cc.ambito === 'RBD' ? 'bg-sky-50 text-sky-800 border-sky-150' : 'bg-violet-50 text-violet-800 border-violet-150'
                                }`}>
                                  {cc.ambito === 'RBD' ? 'Establecimiento (RBD)' : 'Administración Central (AC)'}
                                </span>
                              </div>
                              
                              <div className="shrink-0 ml-2">
                                {isDefault ? (
                                  <span className="text-[8.5px] font-black uppercase text-slate-400 px-2 py-0.5 bg-slate-100 rounded border border-slate-200">
                                    Fijo
                                  </span>
                                ) : (
                                  <button
                                    onClick={() => handleDeleteCentroCosto(cc.id, cc.code)}
                                    type="button"
                                    className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-all border border-transparent hover:border-rose-100 cursor-pointer"
                                    title="Eliminar"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 space-y-4 text-left self-start">
                      <div className="flex items-center gap-1.5">
                        <PlusCircle className="w-4 h-4 text-blue-600" />
                        <h3 className="font-black text-slate-900 text-sm">Nuevo Centro de Costo</h3>
                      </div>
                      <p className="text-[11px] text-slate-500 leading-relaxed">
                        Defina sedes anexas, comedores u otras dependencias para prorratear compras, honorarios y salarios.
                      </p>

                      <form onSubmit={handleCreateCentroCosto} className="space-y-3.5">
                        <div className="grid grid-cols-2 gap-2">
                          <div className="space-y-1">
                            <label className="text-[10px] font-bold text-slate-500">Código o Id</label>
                            <input
                              type="text"
                              required
                              placeholder="E.g. 14921 o AC-A"
                              value={newCcCode}
                              onChange={(e) => setNewCcCode(e.target.value.toUpperCase())}
                              className="w-full bg-white border border-slate-200 p-2 rounded text-xs font-mono font-bold"
                            />
                          </div>
                          
                          <div className="space-y-1">
                            <label className="text-[10px] font-bold text-slate-500">Ámbito</label>
                            <select
                              value={newCcAmbito}
                              onChange={(e) => setNewCcAmbito(e.target.value as 'RBD' | 'AC')}
                              className="w-full bg-white border border-slate-200 p-2 rounded text-xs font-bold"
                            >
                              <option value="RBD">Colegio (RBD)</option>
                              <option value="AC">Adm. Central (AC)</option>
                            </select>
                          </div>
                        </div>

                        <div className="space-y-1">
                          <label className="text-[10px] font-bold text-slate-500">Nombre Descriptivo</label>
                          <input
                            type="text"
                            required
                            placeholder="E.g. Sede Básica Anexa"
                            value={newCcName}
                            onChange={(e) => setNewCcName(e.target.value)}
                            className="w-full bg-white border border-slate-200 p-2 rounded text-xs font-bold"
                          />
                        </div>

                        <button
                          type="submit"
                          className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-black text-xs rounded-lg transition-all shadow-sm cursor-pointer"
                        >
                          Registrar Centro de Costo
                        </button>
                      </form>
                    </div>
                  </div>
                )}

                {/* 4. CUENTAS BANCARIAS */}
                {activeConfigTab === 'bancos' && (
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <div className="lg:col-span-2 space-y-4 text-left">
                      <div>
                        <h3 className="font-extrabold text-slate-900 text-sm">Cuentas Bancarias Registradas</h3>
                        <p className="text-[10px] text-slate-450 mt-0.5">Cuentas receptoras oficiales para transferencias y reembolsos de caja chica.</p>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-[500px] overflow-y-auto pr-2">
                        {savedBankAccounts.map((acct) => (
                          <div key={acct.id} className="p-4 bg-slate-50 hover:bg-slate-100/80 rounded-xl border border-slate-200 text-xs flex justify-between items-center transition-all">
                            <div className="flex items-start gap-3">
                              <CreditCard className="w-5 h-5 text-indigo-500 mt-0.5 shrink-0" />
                              <div className="flex flex-col space-y-1">
                                <span className="font-extrabold text-slate-800">{acct.name}</span>
                                <span className="text-[10px] text-slate-500 font-medium">
                                  Banco: <strong>{acct.banco}</strong> • Tipo: <strong>{acct.tipo}</strong> {acct.numero ? `• Nº ${acct.numero}` : ''}
                                </span>
                                <div className="flex gap-1.5 flex-wrap items-center pt-0.5">
                                  <span className="bg-amber-100 text-amber-800 text-[9px] px-1.5 py-0.5 rounded font-black font-mono">
                                    S. Inicial: ${(acct.saldoInicial || 0).toLocaleString('es-CL')}
                                  </span>
                                  <span className="bg-indigo-50 text-indigo-700 text-[9px] px-1.5 py-0.5 rounded font-black uppercase">
                                    Subvención: {acct.subvencion || 'Regular'}
                                  </span>
                                </div>
                              </div>
                            </div>
                            
                            <button
                              onClick={() => handleDeleteBankAccount(acct.id)}
                              type="button"
                              className="p-1.5 hover:bg-rose-50 text-rose-500 hover:text-rose-700 rounded-lg transition-all border border-transparent hover:border-rose-100 cursor-pointer shrink-0 ml-2"
                              title="Eliminar"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 space-y-4 text-left self-start">
                      <div className="flex items-center gap-1.5">
                        <PlusCircle className="w-4 h-4 text-amber-600" />
                        <h3 className="font-black text-slate-900 text-sm">Registrar Cuenta Bancaria</h3>
                      </div>
                      <p className="text-[11px] text-slate-500 leading-relaxed">
                        Agregue una nueva cuenta de banco para agilizar el registro de transferencias y pagos a terceros.
                      </p>

                      <datalist id="common-chilean-banks">
                        <option value="Banco Estado" />
                        <option value="Banco de Chile" />
                        <option value="Banco Santander" />
                        <option value="BCI" />
                        <option value="Banco Itaú" />
                        <option value="Scotiabank" />
                        <option value="Banco BICE" />
                        <option value="Banco Security" />
                        <option value="Banco Falabella" />
                        <option value="Banco Ripley" />
                        <option value="Banco Consorcio" />
                      </datalist>

                      <form onSubmit={handleCreateBankAccount} className="space-y-3.5">
                        <div className="space-y-1">
                          <label className="text-[10px] font-bold text-slate-500">Banco (escriba o seleccione)</label>
                          <input
                            type="text"
                            required
                            list="common-chilean-banks"
                            placeholder="E.g. Banco Estado"
                            value={newBankName}
                            onChange={(e) => setNewBankName(e.target.value)}
                            className="w-full bg-white border border-slate-200 p-2 rounded text-xs font-bold"
                          />
                          <span className="text-[9px] text-slate-400 block mt-0.5">
                            Permite escribir cualquier banco manualmente o elegir una sugerencia.
                          </span>
                        </div>

                        <div className="space-y-1">
                          <label className="text-[10px] font-bold text-slate-500">Tipo de Cuenta</label>
                          <select
                            value={newBankType}
                            onChange={(e) => setNewBankType(e.target.value)}
                            className="w-full bg-white border border-slate-200 p-2.5 rounded-lg text-xs font-bold"
                          >
                            <option value="Cuenta Corriente">Cuenta Corriente</option>
                            <option value="Cuenta Vista">Cuenta Vista</option>
                            <option value="Cuenta RUT">Cuenta RUT</option>
                            <option value="Chequera Electrónica">Chequera Electrónica</option>
                          </select>
                        </div>

                        <div className="space-y-1">
                          <label className="text-[10px] font-bold text-slate-500">Número de Cuenta</label>
                          <input
                            type="text"
                            required
                            placeholder="E.g. 123456789"
                            value={newBankAccountNum}
                            onChange={(e) => setNewBankAccountNum(e.target.value.replace(/[^0-9-]/g, ''))}
                            className="w-full bg-white border border-slate-200 p-2 rounded text-xs font-mono font-bold"
                          />
                        </div>

                        <div className="space-y-1">
                          <label className="text-[10px] font-bold text-slate-500">Saldo Inicial al 31 de Diciembre del año anterior ($ CLP)</label>
                          <input
                            type="number"
                            required
                            min="0"
                            placeholder="E.g. 15000000"
                            value={newBankSaldoInicial || ''}
                            onChange={(e) => setNewBankSaldoInicial(Number(e.target.value) || 0)}
                            className="w-full bg-white border border-slate-200 p-2 rounded text-xs font-mono font-bold"
                          />
                          <span className="text-[9px] text-slate-400 block mt-0.5">
                            Saldo de apertura al 31 de diciembre del año anterior, sin restar ningún gasto o depósito del período actual.
                          </span>
                        </div>

                        <div className="space-y-1">
                          <label className="text-[10px] font-bold text-slate-500">Subvención Principal Asociada</label>
                          <select
                            value={newBankSubvencion}
                            onChange={(e) => setNewBankSubvencion(e.target.value)}
                            className="w-full bg-white border border-slate-200 p-2.5 rounded-lg text-xs font-bold"
                          >
                            <option value="Regular">Subvención General / Regular</option>
                            <option value="SEP">Subvención SEP</option>
                            <option value="PIE">Subvención PIE</option>
                          </select>
                          <span className="text-[9px] text-slate-400 block mt-0.5">
                            Esto vincula la cuenta bancaria con los reportes de arrastre de esta subvención.
                          </span>
                        </div>

                        <button
                          type="submit"
                          className="w-full py-2.5 bg-amber-600 hover:bg-amber-700 text-white font-black text-xs rounded-lg transition-all shadow-sm cursor-pointer"
                        >
                          Registrar Cuenta Bancaria
                        </button>
                      </form>
                    </div>
                  </div>
                )}

                {/* 5. DIRECTORIO DE PROVEEDORES */}
                {activeConfigTab === 'proveedores' && (
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <div className="lg:col-span-2 space-y-4 text-left">
                      <div className="flex justify-between items-center pb-2 border-b border-slate-100">
                        <div>
                          <h3 className="font-extrabold text-slate-900 text-sm">Proveedores Registrados</h3>
                          <p className="text-[10px] text-slate-450 mt-0.5">Directorio completo de proveedores y profesionales registrados.</p>
                        </div>
                        {/* Search filter */}
                        <div className="relative w-64">
                          <input
                            type="text"
                            placeholder="Buscar RUT o Nombre..."
                            value={provSearch}
                            onChange={(e) => setProvSearch(e.target.value)}
                            className="w-full bg-slate-50 border border-slate-200 rounded-lg text-xs pl-8 pr-3 py-1.5 focus:bg-white focus:ring-1 focus:ring-indigo-500 font-medium"
                          />
                          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-[500px] overflow-y-auto pr-2">
                        {proveedores
                          .filter(p => {
                            if (!provSearch) return true;
                            const query = provSearch.toLowerCase();
                            return p.name.toLowerCase().includes(query) || p.rut.toLowerCase().includes(query);
                          })
                          .map((p) => (
                            <div key={p.id} id={p.id} className="p-4 bg-slate-50 hover:bg-slate-100/80 rounded-xl border border-slate-200 text-xs flex flex-col justify-between transition-all space-y-2">
                              <div className="flex items-start justify-between">
                                <div className="flex items-start gap-3">
                                  <Users className="w-5 h-5 text-teal-600 mt-0.5 shrink-0" />
                                  <div className="flex flex-col">
                                    <span className="font-extrabold text-slate-800">{p.name}</span>
                                    <span className="text-[10px] font-mono font-bold text-indigo-700 mt-0.5">
                                      RUT: {p.rut}
                                    </span>
                                  </div>
                                </div>
                                <div className="flex items-center gap-1 shrink-0">
                                  <button
                                    onClick={() => handleEditProveedorClick(p)}
                                    type="button"
                                    className="p-1.5 hover:bg-indigo-50 text-indigo-600 hover:text-indigo-800 rounded-lg transition-all border border-transparent hover:border-indigo-100 cursor-pointer"
                                    title="Editar"
                                  >
                                    <Pencil className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    onClick={() => handleDeleteProveedor(p.id)}
                                    type="button"
                                    className="p-1.5 hover:bg-rose-50 text-rose-500 hover:text-rose-700 rounded-lg transition-all border border-transparent hover:border-rose-100 cursor-pointer"
                                    title="Eliminar"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </div>
                              
                              {/* Extra contact fields */}
                              <div className="border-t border-slate-150 pt-2 grid grid-cols-1 gap-1 text-[10px] text-slate-600 font-medium">
                                <div>
                                  <span className="font-bold text-slate-400">Teléfono:</span>{' '}
                                  {p.telefono ? (
                                    <span className="text-slate-700 font-bold">{p.telefono}</span>
                                  ) : (
                                    <span className="text-slate-350 italic">No registrado</span>
                                  )}
                                </div>
                                <div>
                                  <span className="font-bold text-slate-400">Correo:</span>{' '}
                                  {p.correo ? (
                                    <span className="text-slate-700 font-mono font-bold">{p.correo}</span>
                                  ) : (
                                    <span className="text-slate-350 italic">No registrado</span>
                                  )}
                                </div>
                                <div>
                                  <span className="font-bold text-slate-400">Pág. Web:</span>{' '}
                                  {p.web ? (
                                    <a
                                      href={p.web.startsWith('http') ? p.web : `https://${p.web}`}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="text-teal-600 hover:underline font-bold"
                                    >
                                      {p.web}
                                    </a>
                                  ) : (
                                    <span className="text-slate-350 italic">No registrado</span>
                                  )}
                                </div>
                              </div>
                            </div>
                          ))}
                      </div>
                    </div>

                    <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 space-y-4 text-left self-start">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1.5">
                          <PlusCircle className="w-4 h-4 text-teal-600" />
                          <h3 className="font-black text-slate-900 text-sm">
                            {provEditingId ? 'Editar Proveedor' : 'Registrar Proveedor'}
                          </h3>
                        </div>
                        {provEditingId && (
                          <button
                            type="button"
                            onClick={() => {
                              setProvEditingId(null);
                              setProvRut('');
                              setProvName('');
                              setProvTelefono('');
                              setProvCorreo('');
                              setProvWeb('');
                            }}
                            className="text-[10px] bg-slate-200 hover:bg-slate-300 px-2 py-0.5 rounded font-bold text-slate-700 transition-all cursor-pointer"
                          >
                            Cancelar
                          </button>
                        )}
                      </div>
                      <p className="text-[11px] text-slate-500 leading-relaxed">
                        Complete los datos del proveedor. Los campos de contacto son opcionales y facilitan la comunicación de adquisiciones.
                      </p>

                      <form onSubmit={handleCreateOrUpdateProveedor} className="space-y-3.5">
                        <div className="space-y-1">
                          <label className="text-[10px] font-bold text-slate-500">RUT Proveedor</label>
                          <input
                            type="text"
                            required
                            placeholder="E.g. 76.123.456-K"
                            value={provRut}
                            disabled={!!provEditingId}
                            onChange={(e) => setProvRut(e.target.value)}
                            className="w-full bg-white border border-slate-200 p-2 rounded text-xs font-mono font-bold disabled:bg-slate-100 disabled:text-slate-500"
                          />
                        </div>

                        {/* Real-time RUT already exists alert */}
                        {provMatchedProv && !provEditingId && (
                          <div className="p-2.5 bg-amber-50 border border-amber-200 rounded-lg text-[10px] text-amber-950 font-medium space-y-1">
                            <span className="block font-black text-amber-900">⚠️ RUT ya registrado como:</span>
                            <span className="block font-bold text-xs bg-white/70 px-1.5 py-0.5 rounded border border-amber-100">{provMatchedProv.name}</span>
                            <button
                              type="button"
                              onClick={() => handleEditProveedorClick(provMatchedProv)}
                              className="text-indigo-700 hover:underline font-extrabold mt-1 block cursor-pointer"
                            >
                              ✏️ Cargar este proveedor para editar sus datos
                            </button>
                          </div>
                        )}

                        {/* Real-time partial suggestions */}
                        {provSuggestions.length > 0 && !provEditingId && (
                          <div className="space-y-1 text-left mt-2 bg-slate-100/50 p-2 rounded-lg border border-slate-200">
                            <span className="text-[9px] text-slate-500 font-black block uppercase tracking-wider">💡 Coincidencias sugeridas:</span>
                            <div className="flex flex-wrap gap-1 max-h-24 overflow-y-auto pt-1">
                              {provSuggestions.map(p => (
                                <button
                                  key={p.id}
                                  type="button"
                                  onClick={() => handleEditProveedorClick(p)}
                                  className="px-2 py-1 bg-white hover:bg-slate-100 border border-slate-250 rounded text-[9.5px] cursor-pointer font-bold transition-all text-slate-700 flex items-center gap-1 shadow-2xs"
                                >
                                  <span>{p.rut}</span>
                                  <span className="text-slate-300">|</span>
                                  <span className="text-slate-900 font-extrabold">{p.name}</span>
                                </button>
                              ))}
                            </div>
                          </div>
                        )}

                        <div className="space-y-1">
                          <label className="text-[10px] font-bold text-slate-500">Nombre o Razón Social</label>
                          <input
                            type="text"
                            required
                            placeholder="E.g. Distribuidora Central Ltda."
                            value={provName}
                            onChange={(e) => setProvName(e.target.value)}
                            className="w-full bg-white border border-slate-200 p-2 rounded text-xs font-bold"
                          />
                        </div>

                        <div className="space-y-1">
                          <label className="text-[10px] font-bold text-slate-500">Teléfono de Contacto (Opcional)</label>
                          <input
                            type="text"
                            placeholder="E.g. +56 9 1234 5678"
                            value={provTelefono}
                            onChange={(e) => setProvTelefono(e.target.value)}
                            className="w-full bg-white border border-slate-200 p-2 rounded text-xs font-bold"
                          />
                        </div>

                        <div className="space-y-1">
                          <label className="text-[10px] font-bold text-slate-500">Correo Electrónico (Opcional)</label>
                          <input
                            type="email"
                            placeholder="E.g. contacto@proveedor.cl"
                            value={provCorreo}
                            onChange={(e) => setProvCorreo(e.target.value)}
                            className="w-full bg-white border border-slate-200 p-2 rounded text-xs font-bold"
                          />
                        </div>

                        <div className="space-y-1">
                          <label className="text-[10px] font-bold text-slate-500">Página Web (Opcional)</label>
                          <input
                            type="text"
                            placeholder="E.g. www.proveedor.cl"
                            value={provWeb}
                            onChange={(e) => setProvWeb(e.target.value)}
                            className="w-full bg-white border border-slate-200 p-2 rounded text-xs font-bold"
                          />
                        </div>

                        <button
                          type="submit"
                          className="w-full py-2.5 bg-teal-600 hover:bg-teal-700 text-white font-black text-xs rounded-lg transition-all shadow-sm cursor-pointer"
                        >
                          {provEditingId ? 'Guardar Cambios' : 'Registrar Proveedor'}
                        </button>
                      </form>
                    </div>
                  </div>
                )}

                {/* 6. IMPORTACIÓN & PROCESOS (CSV / RESET) */}
                {activeConfigTab === 'import_export' && (
                  <div className="space-y-6">
                    {/* Header */}
                    <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 text-left flex flex-col md:flex-row md:items-center justify-between gap-4">
                      <div>
                        <h3 className="font-extrabold text-slate-900 text-sm flex items-center gap-2">
                          <RefreshCw className="w-4 h-4 text-indigo-600 animate-spin-slow" /> 
                          Centro de Importación de Datos & Procesos de Sistema
                        </h3>
                        <p className="text-[10px] text-slate-450 mt-0.5">
                          Administre de forma masiva los catálogos del sistema mediante archivos CSV o restablezca datos de forma selectiva.
                        </p>
                      </div>
                      <div className="flex gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            setClearTargetCatalog('todo');
                            setClearUnderstandsRisk(false);
                            setShowClearConfirmModal(true);
                          }}
                          className="px-3 py-1.5 bg-rose-50 border border-rose-200 hover:bg-rose-100 text-rose-700 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" /> Restablecer Todo (Factory Reset)
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 text-left">
                      {/* Left Block: Import CSV (Col Span 8) */}
                      <div className="lg:col-span-8 bg-white border border-slate-200 rounded-2xl p-5 space-y-5">
                        <div className="border-b border-slate-100 pb-3 flex justify-between items-center">
                          <div>
                            <h4 className="font-black text-slate-800 text-xs uppercase tracking-wider">1. Importar Catálogos desde CSV</h4>
                            <p className="text-[10.5px] text-slate-450">Seleccione el catálogo, descargue la plantilla y suba su archivo completo.</p>
                          </div>
                        </div>

                        {/* Catalog Selector Tabs inside Import */}
                        <div className="grid grid-cols-2 md:grid-cols-5 gap-1.5 bg-slate-50 p-1 rounded-xl border border-slate-200">
                          {(['plan_cuentas', 'subvenciones', 'costos', 'bancos', 'proveedores'] as const).map((type) => {
                            const label = {
                              plan_cuentas: 'Plan de Cuentas',
                              subvenciones: 'Subvenciones',
                              costos: 'C. de Costos',
                              bancos: 'Cuentas Banco',
                              proveedores: 'Proveedores'
                            }[type];
                            return (
                              <button
                                key={type}
                                type="button"
                                onClick={() => {
                                  setSelectedImportType(type);
                                  setParsedRows([]);
                                  setImportFileName('');
                                  setRawFileContent('');
                                  setValidationErrors([]);
                                  setValidationWarnings([]);
                                }}
                                className={`px-2 py-1.5 text-[10px] font-black rounded-lg transition-all ${
                                  selectedImportType === type
                                    ? 'bg-indigo-600 text-white shadow-sm'
                                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-800'
                                }`}
                              >
                                {label}
                              </button>
                            );
                          })}
                        </div>

                        {/* Template Download & Instructions */}
                        <div className="p-4 bg-indigo-50/50 border border-indigo-100 rounded-xl space-y-3">
                          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                            <div className="space-y-0.5">
                              <span className="text-[10px] uppercase font-mono font-extrabold text-indigo-700 tracking-wider">Formato Requerido (Delimitador: Punto y Coma o Coma)</span>
                              <div className="text-[10px] text-slate-600 font-medium leading-relaxed">
                                {selectedImportType === 'plan_cuentas' && (
                                  <span>Columnas: <code className="bg-white/80 px-1 py-0.5 rounded border border-indigo-100 font-bold">codigo;nombre;libro_imputacion;tipo_documentos;descripcion</code> (libro_imputacion puede contener 'Compras,Honorarios,Remuneraciones,Ingresos' separados por coma).</span>
                                )}
                                {selectedImportType === 'subvenciones' && (
                                  <span>Columnas: <code className="bg-white/80 px-1 py-0.5 rounded border border-indigo-100 font-bold">id;nombre</code> (E.g. SEP; SEP Subvención Escolar Preferencial).</span>
                                )}
                                {selectedImportType === 'costos' && (
                                  <span>Columnas: <code className="bg-white/80 px-1 py-0.5 rounded border border-indigo-100 font-bold">codigo;nombre;ambito</code> (ámbito puede ser 'RBD' o 'AC').</span>
                                )}
                                {selectedImportType === 'bancos' && (
                                  <span>Columnas: <code className="bg-white/80 px-1 py-0.5 rounded border border-indigo-100 font-bold">nombre;tipo;banco;numero</code> (tipo de cuenta corriente, vista, etc.).</span>
                                )}
                                {selectedImportType === 'proveedores' && (
                                  <span>Columnas: <code className="bg-white/80 px-1 py-0.5 rounded border border-indigo-100 font-bold">rut;nombre;telefono;correo;web</code> (RUT chileno obligatorio).</span>
                                )}
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() => downloadTemplate(selectedImportType)}
                              className="px-3 py-1.5 bg-white hover:bg-slate-50 border border-slate-200 text-indigo-600 font-black rounded-lg text-[10px] flex items-center gap-1 transition-all shrink-0 cursor-pointer shadow-2xs"
                            >
                              <Download className="w-3.5 h-3.5" /> Descargar Plantilla (.csv)
                            </button>
                          </div>
                        </div>

                        {/* Drag and Drop Zone */}
                        <div
                          onDragOver={isReadOnly ? undefined : handleDragOver}
                          onDragLeave={isReadOnly ? undefined : handleDragLeave}
                          onDrop={isReadOnly ? undefined : handleDrop}
                          onClick={isReadOnly ? undefined : () => document.getElementById('csv-file-input')?.click()}
                          className={`border-2 border-dashed rounded-2xl p-6 text-center transition-all space-y-2 flex flex-col items-center justify-center ${
                            isReadOnly
                              ? 'border-slate-200 bg-slate-50 cursor-not-allowed opacity-60'
                              : dragOver 
                                ? 'border-indigo-500 bg-indigo-50/50 scale-[0.99] cursor-pointer' 
                                : importFileName 
                                  ? 'border-emerald-500 bg-emerald-50/20 cursor-pointer' 
                                  : 'border-slate-300 hover:border-indigo-400 hover:bg-slate-50/50 cursor-pointer'
                          }`}
                        >
                          <input
                            type="file"
                            id="csv-file-input"
                            accept=".csv"
                            className="hidden"
                            onChange={(e) => {
                              const files = e.target.files;
                              if (files && files.length > 0) handleFileSelected(files[0]);
                            }}
                          />
                          {isReadOnly ? (
                            <>
                              <div className="w-10 h-10 bg-slate-100 text-slate-400 rounded-full flex items-center justify-center">
                                <Lock className="w-5 h-5 text-rose-400" />
                              </div>
                              <div className="space-y-0.5">
                                <span className="font-bold text-xs text-slate-500 block">Subida Deshabilitada</span>
                                <span className="text-[10px] text-rose-600 block font-bold">El período actual {selectedPeriod} está cerrado o no existe</span>
                              </div>
                            </>
                          ) : importFileName ? (
                            <>
                              <div className="w-10 h-10 bg-emerald-100 rounded-full flex items-center justify-center text-emerald-600">
                                <FileCheck className="w-5 h-5" />
                              </div>
                              <div className="space-y-0.5">
                                <span className="font-extrabold text-xs text-slate-800 block">{importFileName}</span>
                                <span className="text-[10px] text-slate-400 font-medium block">Haga clic o arrastre otro archivo para reemplazar</span>
                              </div>
                            </>
                          ) : (
                            <>
                              <div className="w-10 h-10 bg-slate-100 text-slate-500 rounded-full flex items-center justify-center">
                                <Upload className="w-5 h-5 text-indigo-500" />
                              </div>
                              <div className="space-y-0.5">
                                <span className="font-bold text-xs text-slate-700 block">Subir archivo CSV</span>
                                <span className="text-[10px] text-slate-400 block font-medium">Arrastre el archivo CSV o haga clic para buscar en su equipo</span>
                              </div>
                            </>
                          )}
                        </div>

                        {/* Validation Results */}
                        {importFileName && (
                          <div className="space-y-4 pt-2">
                            {/* Validation Badges */}
                            <div className="flex items-center gap-3 bg-slate-50 p-3 rounded-xl border border-slate-200 justify-between text-xs font-bold text-slate-700">
                              <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-slate-400"></span> Filas leídas: {parsedRows.length}</span>
                              <span className="flex items-center gap-1">
                                <span className={`w-2 h-2 rounded-full ${validationErrors.length > 0 ? 'bg-rose-500 animate-pulse' : 'bg-emerald-500'}`}></span>
                                Errores fatales: <span className={validationErrors.length > 0 ? 'text-rose-600 font-extrabold' : 'text-emerald-600'}>{validationErrors.length}</span>
                              </span>
                              <span className="flex items-center gap-1">
                                <span className={`w-2 h-2 rounded-full ${validationWarnings.length > 0 ? 'bg-amber-500 animate-pulse' : 'bg-slate-400'}`}></span>
                                Advertencias: <span className={validationWarnings.length > 0 ? 'text-amber-600 font-extrabold' : 'text-slate-500'}>{validationWarnings.length}</span>
                              </span>
                            </div>

                            {/* Error listing */}
                            {validationErrors.length > 0 && (
                              <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-xl space-y-2 text-xs">
                                <span className="font-black text-rose-800 flex items-center gap-1">
                                  <AlertCircle className="w-4 h-4" /> El archivo tiene errores fatales que impiden la importación:
                                </span>
                                <div className="max-h-28 overflow-y-auto pl-5 space-y-1 text-rose-700 list-disc font-medium">
                                  {validationErrors.map((err, idx) => (
                                    <div key={idx} className="flex gap-1.5 items-start">
                                      <span className="text-rose-400 mt-0.5">•</span>
                                      <span>{err}</span>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )}

                            {/* Warnings listing */}
                            {validationWarnings.length > 0 && (
                              <div className="p-3.5 bg-amber-50 border border-amber-200 rounded-xl space-y-2 text-xs">
                                <span className="font-black text-amber-800 flex items-center gap-1">
                                  <AlertTriangle className="w-4 h-4" /> Advertencias detectadas (se ignorarán y se procederá con valores corregidos):
                                </span>
                                <div className="max-h-28 overflow-y-auto pl-5 space-y-1 text-amber-700 font-medium">
                                  {validationWarnings.map((warn, idx) => (
                                    <div key={idx} className="flex gap-1.5 items-start">
                                      <span className="text-amber-400 mt-0.5">⚠️</span>
                                      <span>{warn}</span>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )}

                            {/* Data Preview Table (First 5 rows) */}
                            {parsedRows.length > 0 && validationErrors.length === 0 && (
                              <div className="space-y-1.5">
                                <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider block">Vista Previa de Datos a Importar (Primeros 5 registros)</span>
                                <div className="border border-slate-200 rounded-xl overflow-hidden">
                                  <table className="w-full text-xs font-medium text-slate-700">
                                    <thead className="bg-slate-50 text-slate-500 font-bold border-b border-slate-200">
                                      <tr>
                                        {selectedImportType === 'plan_cuentas' && (
                                          <>
                                            <th className="p-2 text-left">Código</th>
                                            <th className="p-2 text-left">Nombre</th>
                                            <th className="p-2 text-left">Imputaciones</th>
                                          </>
                                        )}
                                        {selectedImportType === 'subvenciones' && (
                                          <>
                                            <th className="p-2 text-left">ID Subvención</th>
                                            <th className="p-2 text-left">Nombre</th>
                                          </>
                                        )}
                                        {selectedImportType === 'costos' && (
                                          <>
                                            <th className="p-2 text-left">Código</th>
                                            <th className="p-2 text-left">Nombre</th>
                                            <th className="p-2 text-left">Ámbito</th>
                                          </>
                                        )}
                                        {selectedImportType === 'bancos' && (
                                          <>
                                            <th className="p-2 text-left">Nombre</th>
                                            <th className="p-2 text-left">Banco</th>
                                            <th className="p-2 text-left">Nro Cuenta</th>
                                          </>
                                        )}
                                        {selectedImportType === 'proveedores' && (
                                          <>
                                            <th className="p-2 text-left">RUT</th>
                                            <th className="p-2 text-left">Nombre Proveedor</th>
                                            <th className="p-2 text-left">Correo</th>
                                          </>
                                        )}
                                      </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100 bg-white">
                                      {parsedRows.slice(0, 5).map((row, idx) => (
                                        <tr key={idx} className="hover:bg-slate-50/50">
                                          {selectedImportType === 'plan_cuentas' && (
                                            <>
                                              <td className="p-2 font-mono font-bold text-indigo-700">{row.code}</td>
                                              <td className="p-2 truncate max-w-xs font-semibold">{row.name}</td>
                                              <td className="p-2">
                                                <div className="flex flex-wrap gap-1">
                                                  {(row.types || [row.type]).map((t: string) => (
                                                    <span key={t} className="bg-slate-100 border border-slate-200 text-[9px] font-bold px-1 py-0.5 rounded text-slate-700">{t}</span>
                                                  ))}
                                                </div>
                                              </td>
                                            </>
                                          )}
                                          {selectedImportType === 'subvenciones' && (
                                            <>
                                              <td className="p-2 font-mono font-bold text-teal-700">{row.id}</td>
                                              <td className="p-2 truncate font-semibold">{row.name}</td>
                                            </>
                                          )}
                                          {selectedImportType === 'costos' && (
                                            <>
                                              <td className="p-2 font-mono font-bold text-blue-700">{row.code}</td>
                                              <td className="p-2 truncate font-semibold">{row.name}</td>
                                              <td className="p-2">
                                                <span className="bg-slate-100 text-[9px] font-bold px-1.5 py-0.5 border rounded text-slate-700">{row.ambito}</span>
                                              </td>
                                            </>
                                          )}
                                          {selectedImportType === 'bancos' && (
                                            <>
                                              <td className="p-2 font-semibold text-slate-800">{row.name}</td>
                                              <td className="p-2 text-slate-500">{row.banco}</td>
                                              <td className="p-2 font-mono font-bold text-amber-700">{row.numero}</td>
                                            </>
                                          )}
                                          {selectedImportType === 'proveedores' && (
                                            <>
                                              <td className="p-2 font-mono font-bold text-teal-700">{row.rut}</td>
                                              <td className="p-2 font-semibold truncate max-w-xs">{row.name}</td>
                                              <td className="p-2 font-mono text-slate-500 text-[10px] truncate max-w-40">{row.correo || '—'}</td>
                                            </>
                                          )}
                                        </tr>
                                      ))}
                                    </tbody>
                                  </table>
                                </div>
                              </div>
                            )}

                            {/* Submit Import Action Button */}
                            <div className="flex justify-end pt-2">
                              <button
                                type="button"
                                disabled={validationErrors.length > 0 || parsedRows.length === 0}
                                onClick={handleConfirmImport}
                                className={`px-5 py-2.5 rounded-xl font-black text-xs flex items-center gap-1.5 cursor-pointer shadow-sm transition-all ${
                                  validationErrors.length > 0 
                                    ? 'bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed'
                                    : 'bg-indigo-600 hover:bg-indigo-700 text-white'
                                }`}
                              >
                                <CheckCircle2 className="w-4 h-4" /> Confirmar e Importar {parsedRows.length} Registros
                              </button>
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Right Block: System Resets & History (Col Span 4) */}
                      <div className="lg:col-span-4 space-y-6">
                        {/* 1. Dejar en Cero Section */}
                        <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
                          <h4 className="font-black text-slate-800 text-xs uppercase tracking-wider border-b border-slate-100 pb-2">2. Procesos de Limpieza (Dejar en Cero)</h4>
                          <p className="text-[10px] text-slate-500 leading-relaxed">
                            Vacíe o limpie los catálogos del sistema. Antes de confirmar, el sistema validará si existen transacciones ingresadas que dependan de estos ítems.
                          </p>

                          <div className="space-y-2.5 pt-2">
                            {([
                              { id: 'plan_cuentas', label: 'Plan de Cuentas', count: customPlanCuentas.length + PLAN_DE_CUENTAS.filter(pc => !deletedAccountCodes.includes(pc.code)).length },
                              { id: 'subvenciones', label: 'Fondos Subvención', count: customSubvenciones.length + DEFAULT_SUBVENCIONES.length },
                              { id: 'costos', label: 'Centros de Costo', count: centroCostos.length },
                              { id: 'bancos', label: 'Cuentas Bancarias', count: savedBankAccounts.length },
                              { id: 'proveedores', label: 'Directorio Proveedores', count: proveedores.length },
                              { id: 'transacciones', label: 'Libros / Registros', count: ingresos.length + remuneraciones.length + honorarios.length + compras.length }
                            ] as const).map((catalog) => {
                              const depCount = getDependenciesCount(catalog.id);
                              return (
                                <div key={catalog.id} className="flex items-center justify-between p-2.5 bg-slate-50 rounded-xl border border-slate-200 text-xs">
                                  <div className="flex flex-col text-left space-y-0.5">
                                    <span className="font-extrabold text-slate-800">{catalog.label}</span>
                                    <span className="text-[10px] text-slate-450 font-medium">Registros: <strong className="text-slate-700">{catalog.count}</strong> | Dependencias: <strong className={depCount > 0 ? "text-amber-600" : "text-slate-500"}>{depCount}</strong></span>
                                  </div>
                                  <button
                                    type="button"
                                    disabled={isReadOnly}
                                    onClick={() => {
                                      setClearTargetCatalog(catalog.id);
                                      setClearUnderstandsRisk(false);
                                      setShowClearConfirmModal(true);
                                    }}
                                    className={`px-2 py-1 font-extrabold rounded-lg text-[10px] transition-all ${
                                      isReadOnly 
                                        ? 'bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed'
                                        : 'hover:bg-rose-50 text-rose-600 hover:text-rose-700 border border-transparent hover:border-rose-100 cursor-pointer'
                                    }`}
                                  >
                                    {isReadOnly ? '🔒 Bloqueado' : 'Vaciar'}
                                  </button>
                                </div>
                              );
                            })}
                          </div>
                        </div>

                        {/* 2. File Download History */}
                        <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
                          <h4 className="font-black text-slate-800 text-xs uppercase tracking-wider border-b border-slate-100 pb-2">3. Historial de Archivos Importados</h4>
                          
                          {uploadedConfigs.length === 0 ? (
                            <div className="text-center py-6 text-slate-400 space-y-1">
                              <FileText className="w-8 h-8 text-slate-350 mx-auto animate-pulse" />
                              <span className="text-[10.5px] font-bold block">Sin importaciones previas</span>
                              <p className="text-[9.5px] text-slate-400 px-4">Los archivos que cargue con éxito quedarán guardados aquí de forma duradera para su descarga.</p>
                            </div>
                          ) : (
                            <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                              {uploadedConfigs.map((file) => (
                                <div key={file.id} className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs flex items-center justify-between transition-all hover:bg-slate-100/50">
                                  <div className="flex items-start gap-2 text-left">
                                    <FileText className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
                                    <div className="flex flex-col space-y-0.5">
                                      <span className="font-extrabold text-slate-800 truncate w-36" title={file.filename}>{file.filename}</span>
                                      <span className="text-[9px] font-mono font-bold text-slate-400">{new Date(file.timestamp).toLocaleDateString()} {new Date(file.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                                      <span className="text-[9.5px] bg-slate-200/60 px-1.5 py-0.5 border border-slate-300 rounded text-slate-700 font-bold self-start uppercase tracking-wider mt-0.5">
                                        {file.catalogType === 'plan_cuentas' && 'Cuentas'}
                                        {file.catalogType === 'subvenciones' && 'Subvenciones'}
                                        {file.catalogType === 'costos' && 'C. Costos'}
                                        {file.catalogType === 'bancos' && 'Bancos'}
                                        {file.catalogType === 'proveedores' && 'Provs'}
                                      </span>
                                    </div>
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() => downloadFile(file)}
                                    className="p-1.5 hover:bg-indigo-50 text-indigo-600 hover:text-indigo-800 rounded-lg border border-transparent hover:border-indigo-100 transition-all cursor-pointer"
                                    title="Descargar archivo original"
                                  >
                                    <Download className="w-4 h-4" />
                                  </button>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                )}

              </div>
            </div>
          )}

        </div>

        {/* Right Side: Account guide & saved providers */}
        {false && (
          <div className="space-y-6">

          {/* Quick Stats Summary widget */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-4 font-sans">
            <h3 className="font-black text-slate-900 text-sm">Resumen de Libros (UF / CLP)</h3>
            <div className="space-y-3 text-xs">
              <div className="flex justify-between items-center py-2 border-b border-slate-100">
                <span className="text-slate-500 font-medium">Ingresos Totales</span>
                <span className="font-black text-indigo-700">{formatMoney(ingresos.reduce((acc, c) => acc + c.montoIngreso, 0))}</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-slate-100">
                <span className="text-slate-500 font-medium">Remuneraciones</span>
                <span className="font-black text-slate-800">{formatMoney(remuneraciones.reduce((acc, c) => acc + c.montoGasto, 0))}</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-slate-100">
                <span className="text-slate-500 font-medium">Honorarios</span>
                <span className="font-black text-slate-800">{formatMoney(honorarios.reduce((acc, c) => acc + c.montoGasto, 0))}</span>
              </div>
              <div className="flex justify-between items-center py-2">
                <span className="text-slate-500 font-medium">Compras / Facturas</span>
                <span className="font-black text-rose-600">{formatMoney(compras.reduce((acc, c) => acc + c.montoGasto, 0))}</span>
              </div>
            </div>
          </div>



          {/* Accounts & Guide details (Show permitted uses of the account plan) */}
          <div className="hidden">
            <h3 className="font-black text-slate-900 text-sm">Plan de Cuentas</h3>
            
            {/* Search filter */}
            <div className="relative">
              <input
                type="text"
                placeholder="Buscar código o cuenta..."
                value={planSearch}
                onChange={(e) => setPlanSearch(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg text-xs pl-8 pr-3 py-1.5"
              />
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
            </div>

            <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
              {filteredPlanCuentas.map((pc, idx) => (
                <div key={idx} className="bg-slate-50 hover:bg-slate-100/80 p-3 rounded-xl border border-slate-200 text-xs transition-all space-y-1">
                  <div className="flex justify-between items-center">
                    <span className="font-mono font-bold text-indigo-750 text-[11px]">{pc.code}</span>
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => startEditCuenta(pc)}
                        type="button"
                        className="p-1 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded transition-all cursor-pointer"
                        title="Editar cuenta"
                      >
                        <Pencil className="w-3 h-3" />
                      </button>
                      <button
                        onClick={() => handleDeleteCuenta(pc.code)}
                        type="button"
                        className="p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded transition-all cursor-pointer"
                        title="Eliminar cuenta"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                      <span className={`text-[8.5px] font-black uppercase px-1.5 py-0.5 rounded border ${
                        pc.type === 'Ingresos' ? 'bg-indigo-50 border-indigo-150 text-indigo-700' :
                        pc.type === 'Remuneraciones' ? 'bg-amber-50 border-amber-150 text-amber-700' :
                        pc.type === 'Honorarios' ? 'bg-emerald-50 border-emerald-150 text-emerald-700' :
                        'bg-rose-50 border-rose-150 text-rose-700'
                      }`}>
                        {pc.type}
                      </span>
                    </div>
                  </div>
                  <h4 className="font-black text-slate-900 leading-tight">{pc.name}</h4>
                  <p className="text-[10px] text-slate-500 leading-snug">{pc.desc}</p>
                  <div className="text-[9px] font-semibold text-slate-400 pt-1 border-t border-slate-150">
                    Documentos permitidos: {pc.allowedDocs.join(', ')}
                  </div>
                </div>
              ))}
            </div>

            {/* Edit Account form */}
            {editingCuenta && (
              <form onSubmit={handleUpdateCuenta} className="bg-amber-50/50 border border-amber-250 p-4 rounded-xl space-y-3 animate-in slide-in-from-top-2 text-left">
                <div className="flex justify-between items-center">
                  <h4 className="font-extrabold text-amber-950 text-xs flex items-center gap-1.5">
                    <Pencil className="w-3.5 h-3.5 text-amber-600" />
                    Editar Cuenta: <span className="font-mono">{editingCuenta.code}</span>
                  </h4>
                  <button
                    type="button"
                    onClick={() => setEditingCuenta(null)}
                    className="text-[10px] text-amber-800 hover:underline font-bold cursor-pointer"
                  >
                    Cancelar
                  </button>
                </div>
                
                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-500">Nombre de la Cuenta</label>
                    <input
                      type="text"
                      required
                      placeholder="E.g. Materiales Tecnológicos Aula"
                      value={editAccName}
                      onChange={(e) => setEditAccName(e.target.value)}
                      className="w-full bg-white border border-slate-200 p-2 rounded text-xs font-bold"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-500">Tipo de Imputación</label>
                    <select
                      value={editAccType}
                      onChange={(e) => setEditAccType(e.target.value as any)}
                      className="w-full bg-white border border-slate-200 p-2 rounded text-xs font-bold"
                    >
                      <option value="Compras">Compras / Egresos</option>
                      <option value="Honorarios">Honorarios</option>
                      <option value="Remuneraciones">Remuneraciones</option>
                      <option value="Ingresos">Ingresos</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-500">Documentos Permitidos (separados por coma)</label>
                  <input
                    type="text"
                    placeholder="E.g. FACEL, BOLEX, ODE"
                    value={editAccDocs}
                    onChange={(e) => setEditAccDocs(e.target.value)}
                    className="w-full bg-white border border-slate-200 p-2 rounded text-xs font-mono font-bold"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-500">Descripción / Uso permitido</label>
                  <textarea
                    placeholder="Describa brevemente qué tipo de gastos se rinden aquí..."
                    value={editAccDesc}
                    onChange={(e) => setEditAccDesc(e.target.value)}
                    className="w-full bg-white border border-slate-200 p-2 rounded text-xs h-16 resize-none"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-2 bg-amber-600 hover:bg-amber-700 text-white font-black text-xs rounded transition-all shadow-sm cursor-pointer"
                >
                  Guardar Cambios
                </button>
              </form>
            )}

            {/* Toggle custom account form */}
            <div className="pt-2 border-t border-slate-100 flex justify-end">
              <button
                type="button"
                onClick={() => setShowCustomAccForm(!showCustomAccForm)}
                className="px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-black rounded-lg transition-all flex items-center gap-1.5 cursor-pointer"
              >
                {showCustomAccForm ? 'Cerrar Formulario' : '＋ Agregar Cuenta'}
              </button>
            </div>

            {showCustomAccForm && (
              <form onSubmit={handleCreateCustomAccount} className="bg-slate-50 border border-indigo-150 p-4 rounded-xl space-y-3 animate-in slide-in-from-top-2 text-left">
                <h4 className="font-extrabold text-indigo-950 text-xs">Nueva Cuenta de Gasto/Ingreso</h4>
                
                <div className="bg-amber-50 border border-amber-200 rounded-lg p-2 text-[10px] text-amber-850 font-medium leading-relaxed">
                  <strong>⚠️ Recordatorio Importante:</strong> Debe cerciorarse de que el formato de ingreso de la subvención, plan de cuentas o centro de costos concuerden con lo exigido por la Superintendencia de Educación, ya que pueden existir diferencias entre anualidades.
                </div>
                
                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-500">Código Cuenta</label>
                    <input
                      type="text"
                      required
                      placeholder="E.g. 410610"
                      value={newAccCode}
                      onChange={(e) => setNewAccCode(e.target.value.replace(/\D/g, ''))}
                      className="w-full bg-white border border-slate-200 p-2 rounded text-xs font-mono font-bold"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-500">Tipo de Imputación</label>
                    <select
                      value={newAccType}
                      onChange={(e) => setNewAccType(e.target.value as any)}
                      className="w-full bg-white border border-slate-200 p-2 rounded text-xs font-bold"
                    >
                      <option value="Compras">Compras / Egresos</option>
                      <option value="Honorarios">Honorarios</option>
                      <option value="Remuneraciones">Remuneraciones</option>
                      <option value="Ingresos">Ingresos</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-500">Nombre de la Cuenta</label>
                  <input
                    type="text"
                    required
                    placeholder="E.g. Materiales Tecnológicos Aula"
                    value={newAccName}
                    onChange={(e) => setNewAccName(e.target.value)}
                    className="w-full bg-white border border-slate-200 p-2 rounded text-xs font-bold"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-500">Descripción / Uso permitido</label>
                  <textarea
                    placeholder="Describa brevemente qué tipo de gastos se rinden aquí..."
                    value={newAccDesc}
                    onChange={(e) => setNewAccDesc(e.target.value)}
                    className="w-full bg-white border border-slate-200 p-2 rounded text-xs h-16 resize-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-500">Documentos Respaldos Permitidos</label>
                  <input
                    type="text"
                    placeholder="E.g. FACEL, BOLEX, NOTACRE"
                    value={newAccDocs}
                    onChange={(e) => setNewAccDocs(e.target.value)}
                    className="w-full bg-white border border-slate-200 p-2 rounded text-[11px]"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-2 bg-indigo-650 hover:bg-indigo-700 text-white font-black text-xs rounded transition-all shadow-sm cursor-pointer"
                >
                  Registrar Cuenta
                </button>
              </form>
            )}
          </div>

          {/* Fondos de Subvención Management */}
          <div className="hidden">
            <h3 className="font-black text-slate-900 text-sm flex items-center gap-1.5">
              <DollarSign className="w-4 h-4 text-emerald-600" />
              Fondos de Subvención
            </h3>
            <p className="text-[11px] text-slate-500 leading-snug">
              Gestione los fondos de subvención disponibles para imputación. Las subvenciones base son de solo lectura, pero puede agregar fondos propios y editar o eliminar solo los creados por usted.
            </p>

            <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
              {allSubvenciones.map((subv) => {
                const isCustom = customSubvenciones.some(s => s.id === subv.id);
                return (
                  <div key={subv.id} className="bg-slate-50 hover:bg-slate-100/80 p-3 rounded-xl border border-slate-200 text-xs transition-all flex justify-between items-center">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-emerald-750 text-[10px] bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-150">
                        {subv.id}
                      </span>
                      <span className="font-black text-slate-900">{subv.name}</span>
                    </div>
                    
                    <div className="flex items-center gap-1">
                      {isCustom ? (
                        <>
                          <button
                            onClick={() => startEditSubvencion(subv)}
                            type="button"
                            className="p-1 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded transition-all cursor-pointer"
                            title="Editar subvención"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDeleteSubvencion(subv.id)}
                            type="button"
                            className="p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded transition-all cursor-pointer"
                            title="Eliminar subvención"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </>
                      ) : (
                        <span className="text-[8.5px] font-black uppercase text-slate-400 px-1.5 py-0.5 bg-slate-100 rounded border border-slate-200">
                          Lectura
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Edit Subvencion form */}
            {editingSubvencion && (
              <form onSubmit={handleUpdateSubvencion} className="bg-amber-50/50 border border-amber-250 p-4 rounded-xl space-y-3 animate-in slide-in-from-top-2 text-left">
                <div className="flex justify-between items-center">
                  <h4 className="font-extrabold text-amber-950 text-xs flex items-center gap-1.5">
                    <Pencil className="w-3.5 h-3.5 text-amber-600" />
                    Editar Subvención: <span className="font-mono">{editingSubvencion.id}</span>
                  </h4>
                  <button
                    type="button"
                    onClick={() => setEditingSubvencion(null)}
                    className="text-[10px] text-amber-800 hover:underline font-bold cursor-pointer"
                  >
                    Cancelar
                  </button>
                </div>
                
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-500">Nombre de la Subvención</label>
                  <input
                    type="text"
                    required
                    placeholder="E.g. Excelencia Académica"
                    value={editSubvencionName}
                    onChange={(e) => setEditSubvencionName(e.target.value)}
                    className="w-full bg-white border border-slate-200 p-2 rounded text-xs font-bold"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-2 bg-amber-600 hover:bg-amber-700 text-white font-black text-xs rounded transition-all shadow-sm cursor-pointer"
                >
                  Guardar Cambios
                </button>
              </form>
            )}

            {/* Toggle custom subvencion form */}
            <div className="pt-2 border-t border-slate-100 flex justify-end">
              <button
                type="button"
                onClick={() => setShowSubvencionForm(!showSubvencionForm)}
                className="px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-750 text-xs font-black rounded-lg transition-all flex items-center gap-1.5 cursor-pointer"
              >
                {showSubvencionForm ? 'Cerrar Formulario' : '＋ Agregar Subvención'}
              </button>
            </div>

            {showSubvencionForm && (
              <form onSubmit={handleCreateSubvencion} className="bg-slate-50 border border-emerald-150 p-4 rounded-xl space-y-3 animate-in slide-in-from-top-2 text-left">
                <h4 className="font-extrabold text-emerald-950 text-xs">Nueva Subvención Propia</h4>
                
                <div className="bg-amber-50 border border-amber-200 rounded-lg p-2 text-[10px] text-amber-850 font-medium leading-relaxed">
                  <strong>⚠️ Recordatorio Importante:</strong> Debe cerciorarse de que el formato de ingreso de la subvención, plan de cuentas o centro de costos concuerden con lo exigido por la Superintendencia de Educación, ya que pueden existir diferencias entre anualidades.
                </div>
                
                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-500">ID / Código</label>
                    <input
                      type="text"
                      required
                      placeholder="E.g. EXCELENCIA"
                      value={newSubvencionId}
                      onChange={(e) => setNewSubvencionId(e.target.value.toUpperCase().replace(/[^A-Z0-9-]/g, ''))}
                      className="w-full bg-white border border-slate-200 p-2 rounded text-xs font-mono font-bold"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-500">Nombre Subvención</label>
                    <input
                      type="text"
                      required
                      placeholder="E.g. Excelencia Académica"
                      value={newSubvencionName}
                      onChange={(e) => setNewSubvencionName(e.target.value)}
                      className="w-full bg-white border border-slate-200 p-2 rounded text-xs font-bold"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs rounded transition-all shadow-sm cursor-pointer"
                >
                  Registrar Subvención
                </button>
              </form>
            )}
          </div>

        </div>
      )}

      </div>

      {/* MODAL: DETALLE COMPLETO DEL REGISTRO */}
      {viewingRecord && (
        <div className="fixed inset-0 bg-slate-900/70 backdrop-blur-xs flex items-center justify-center z-50 p-4 animate-in fade-in">
          <div className="bg-white border border-slate-200 w-full max-w-3xl rounded-2xl shadow-2xl overflow-hidden flex flex-col font-sans">
            <div className="bg-slate-900 text-white p-5 flex justify-between items-center">
              <div className="flex items-center gap-2">
                <Info className="w-5 h-5 text-indigo-400" />
                <h4 className="text-base font-black truncate">
                  Detalle de {viewingRecord.type === 'ingreso' ? 'Ingreso' : viewingRecord.type === 'remu' ? 'Remuneración' : viewingRecord.type === 'hono' ? 'Honorario' : 'Compra'}
                </h4>
              </div>
              <button onClick={() => setViewingRecord(null)} className="text-white hover:text-slate-200 font-extrabold text-xl">×</button>
            </div>
            
            <div className="p-6 overflow-y-auto max-h-[70vh] space-y-6">
              {/* Prioridad y Alertas */}
              {(viewingRecord.data.prioritario || viewingRecord.data.conAlerta) && (
                <div className="flex flex-col gap-2 p-4 bg-amber-50/50 border border-amber-200 rounded-xl">
                  {viewingRecord.data.prioritario && (
                    <div className="flex items-center gap-2 text-amber-800 text-xs font-bold">
                      <span className="px-2 py-0.5 bg-amber-250 rounded text-[10px] uppercase">Prioridad Especial</span>
                      <span>Este registro requiere atención o seguimiento prioritario.</span>
                    </div>
                  )}
                  {viewingRecord.data.conAlerta && (
                    <div className="flex flex-col gap-1 mt-1">
                      <div className="flex items-center gap-2 text-rose-800 text-xs font-bold">
                        <span className="px-2 py-0.5 bg-rose-250 rounded text-[10px] uppercase font-bold text-white">Alerta Pendiente</span>
                        <span>Falta complementar información.</span>
                      </div>
                      {viewingRecord.data.alertaDetalle && (
                        <p className="text-xs text-slate-700 bg-white border border-slate-200 p-2.5 rounded-lg mt-1 font-mono">
                          {viewingRecord.data.alertaDetalle}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* Grid de Campos Comunes */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-3">
                  <div className="border-b border-slate-100 pb-2">
                    <span className="text-[10px] text-slate-400 block uppercase font-bold tracking-wider">ID Registro</span>
                    <span className="text-xs font-mono font-bold text-slate-800">{viewingRecord.data.id}</span>
                  </div>
                  <div className="border-b border-slate-100 pb-2">
                    <span className="text-[10px] text-slate-400 block uppercase font-bold tracking-wider">Establecimiento (RBD)</span>
                    <span className="text-xs font-bold text-slate-800">{viewingRecord.data.rbd === 'AC' ? 'Administración Central (AC)' : `RBD ${viewingRecord.data.rbd}`}</span>
                  </div>
                  <div className="border-b border-slate-100 pb-2">
                    <span className="text-[10px] text-slate-400 block uppercase font-bold tracking-wider">Subvención</span>
                    <span className="text-xs font-bold text-slate-800">{viewingRecord.data.subvencion}</span>
                  </div>
                  <div className="border-b border-slate-100 pb-2">
                    <span className="text-[10px] text-slate-400 block uppercase font-bold tracking-wider">Código de Cuenta</span>
                    <span className="text-xs font-bold text-slate-800">{viewingRecord.data.codigoCuenta}</span>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="border-b border-slate-100 pb-2">
                    <span className="text-[10px] text-slate-400 block uppercase font-bold tracking-wider">Tipo y Nro Documento</span>
                    <span className="text-xs font-bold text-slate-800">{viewingRecord.data.tipoDocumento} - {viewingRecord.data.nroDocumento}</span>
                  </div>
                  <div className="border-b border-slate-100 pb-2">
                    <span className="text-[10px] text-slate-400 block uppercase font-bold tracking-wider">Fecha de Documento</span>
                    <span className="text-xs font-bold text-slate-800">{viewingRecord.data.fechaDocumento}</span>
                  </div>
                  {viewingRecord.type === 'ingreso' ? (
                    <div className="border-b border-slate-100 pb-2">
                      <span className="text-[10px] text-slate-400 block uppercase font-bold tracking-wider">Fecha de Ingreso</span>
                      <span className="text-xs font-bold text-slate-800">{viewingRecord.data.fechaIngreso}</span>
                    </div>
                  ) : (
                    <div className="border-b border-slate-100 pb-2">
                      <span className="text-[10px] text-slate-400 block uppercase font-bold tracking-wider">Fecha de Pago</span>
                      <span className="text-xs font-bold text-slate-800">{viewingRecord.data.fechaPago}</span>
                    </div>
                  )}
                   <div className="border-b border-slate-100 pb-2">
                    <span className="text-[10px] text-slate-400 block uppercase font-bold tracking-wider">Monto Total</span>
                    <span className="text-sm font-extrabold text-indigo-700">{formatMoney(viewingRecord.type === 'ingreso' ? viewingRecord.data.montoIngreso : viewingRecord.data.montoGasto)}</span>
                  </div>
                  {viewingRecord.type === 'hono' && (() => {
                    const data = viewingRecord.data;
                    const retiene = data.retieneImpuesto || 'emisor';
                    const rate = data.tasaImpuesto !== undefined ? data.tasaImpuesto : 13.75;
                    const bruteVal = data.montoBruto || (retiene === 'receptor' ? Math.round((data.montoGasto || 0) / (1 - (rate / 100))) : (data.montoGasto || 0));
                    const impVal = data.montoImpuesto || Math.round(bruteVal * (rate / 100));
                    const netVal = data.montoNeto || (bruteVal - impVal);
                    return (
                      <>
                        <div className="border-b border-slate-100 pb-2">
                          <span className="text-[10px] text-slate-400 block uppercase font-bold tracking-wider">Retención de Impuesto</span>
                          <span className={`text-[11px] font-extrabold px-2 py-0.5 rounded-md inline-block mt-1 ${retiene === 'receptor' ? 'bg-amber-100 text-amber-900 border border-amber-200' : 'bg-slate-100 text-slate-700 border border-slate-200'}`}>
                            {retiene === 'receptor' ? `RECEPTOR (Declarar en F-29) - Tasa: ${rate}%` : `EMISOR (Profesional) - Tasa: ${rate}%`}
                          </span>
                        </div>
                        <div className="border-b border-slate-100 pb-2 grid grid-cols-3 gap-2">
                          <div>
                            <span className="text-[10px] text-slate-400 block uppercase font-bold tracking-wider">Bruto</span>
                            <span className="text-xs font-extrabold text-slate-800">{formatMoney(bruteVal)}</span>
                          </div>
                          <div>
                            <span className="text-[10px] text-slate-400 block uppercase font-bold tracking-wider">Impuesto ({rate}%)</span>
                            <span className="text-xs font-extrabold text-rose-600">{formatMoney(impVal)}</span>
                          </div>
                          <div>
                            <span className="text-[10px] text-slate-400 block uppercase font-bold tracking-wider">Neto</span>
                            <span className="text-xs font-extrabold text-emerald-700">{formatMoney(netVal)}</span>
                          </div>
                        </div>
                      </>
                    );
                  })()}
                </div>
              </div>

              {/* Descripción */}
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                <span className="text-[10px] text-slate-400 block uppercase font-bold tracking-wider mb-1">Descripción / Glosa</span>
                <p className="text-xs text-slate-700 font-medium">
                  {viewingRecord.type === 'ingreso' ? viewingRecord.data.descripcionIngreso : viewingRecord.data.descripcionGasto}
                </p>
              </div>

              {/* Datos de Proveedor/Funcionario */}
              {viewingRecord.type !== 'ingreso' && (
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-2">
                  <span className="text-[10px] text-slate-400 block uppercase font-bold tracking-wider">Beneficiario / Proveedor / Funcionario</span>
                  <div className="flex justify-between text-xs">
                    <div>
                      <span className="text-slate-500 font-bold block">Nombre/Razón Social</span>
                      <span className="font-extrabold text-slate-800">{viewingRecord.data.nombreProveedor}</span>
                    </div>
                    <div className="text-right">
                      <span className="text-slate-500 font-bold block">RUT</span>
                      <span className="font-mono font-bold text-slate-800">{viewingRecord.data.rutProveedor}</span>
                    </div>
                  </div>
                </div>
              )}

              {/* Prorrateos / Splits para Compras */}
              {viewingRecord.type === 'compra' && viewingRecord.data.splits && viewingRecord.data.splits.length > 0 && (
                <div className="space-y-2">
                  <span className="text-[10px] text-slate-400 block uppercase font-bold tracking-wider">Distribución / Prorrateo de Cuentas</span>
                  <div className="border border-slate-200 rounded-xl overflow-hidden text-xs">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-slate-100 border-b border-slate-200 text-slate-600">
                          <th className="p-2 font-bold">Cuenta</th>
                          <th className="p-2 font-bold">Glosa Prorrateada</th>
                          <th className="p-2 font-bold text-right">Monto Bruto</th>
                        </tr>
                      </thead>
                      <tbody>
                        {viewingRecord.data.splits.map((s: any, idx: number) => (
                          <tr key={idx} className="border-b border-slate-100 last:border-none">
                            <td className="p-2 font-mono text-slate-600 font-bold">{s.codigoCuenta}</td>
                            <td className="p-2 text-slate-700">{s.descripcionGasto}</td>
                            <td className="p-2 text-right text-indigo-600 font-bold">{formatMoney(s.montoGasto)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Pagos / Medios de Pago */}
              {viewingRecord.type !== 'ingreso' && viewingRecord.data.pagos && viewingRecord.data.pagos.length > 0 && (
                <div className="space-y-2">
                  <span className="text-[10px] text-slate-400 block uppercase font-bold tracking-wider">Combinación de Medios de Pago</span>
                  <div className="border border-slate-200 rounded-xl overflow-hidden text-xs">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-slate-100 border-b border-slate-200 text-slate-600 font-bold">
                          <th className="p-2">Medio</th>
                          <th className="p-2">Cuenta Origen / NC / Ref</th>
                          <th className="p-2 text-right">Monto</th>
                        </tr>
                      </thead>
                      <tbody>
                        {viewingRecord.data.pagos.map((p: any, idx: number) => (
                          <tr key={idx} className="border-b border-slate-100 last:border-none">
                            <td className="p-2 text-slate-700 font-bold">{p.medioPago}</td>
                            <td className="p-2 text-slate-500 font-mono text-[10px]">
                              {p.cuentaOrigen && <span>Cta: {p.cuentaOrigen} </span>}
                              {p.folioNotaCredito && <span>NC: {p.folioNotaCredito} (Orig: {p.folioFacturaOrigen}) </span>}
                              {p.referencia && <span>Ref: {p.referencia}</span>}
                              {!p.cuentaOrigen && !p.folioNotaCredito && !p.referencia && <span className="text-slate-350">-</span>}
                            </td>
                            <td className="p-2 text-right text-slate-700 font-bold">{formatMoney(p.monto)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Respaldos Digitales */}
              <div className="space-y-2">
                <span className="text-[10px] text-slate-400 block uppercase font-bold tracking-wider">Archivos y Documentos de Respaldo</span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  {/* Respaldo Principal */}
                  {viewingRecord.data.respaldoUrl ? (
                    <button 
                      type="button"
                      onClick={() => {
                        setPreviewDoc({ url: viewingRecord.data.respaldoUrl, name: viewingRecord.data.respaldoNombre || 'Respaldo' });
                      }}
                      className="flex items-center gap-2 p-3 bg-indigo-50 hover:bg-indigo-100 text-indigo-800 border border-indigo-200 rounded-xl text-left font-bold"
                    >
                      <FileText className="w-4 h-4 text-indigo-500 flex-shrink-0" />
                      <div className="truncate">
                        <span className="block text-[9px] text-indigo-500 uppercase">Documento Principal</span>
                        <span className="truncate block">{viewingRecord.data.respaldoNombre || 'Ver Respaldo'}</span>
                      </div>
                    </button>
                  ) : (
                    <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-400 flex items-center gap-2">
                      <FileText className="w-4 h-4 text-slate-300" />
                      <span className="text-[11px]">Sin documento principal adjunto</span>
                    </div>
                  )}

                  {/* Contrato */}
                  {viewingRecord.data.contratoUrl && (
                    <button 
                      type="button"
                      onClick={() => {
                        setPreviewDoc({ url: viewingRecord.data.contratoUrl, name: viewingRecord.data.contratoNombre || 'Contrato' });
                      }}
                      className="flex items-center gap-2 p-3 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 rounded-xl text-left font-bold"
                    >
                      <Paperclip className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                      <div className="truncate">
                        <span className="block text-[9px] text-emerald-500 uppercase">Contrato Adjunto</span>
                        <span className="truncate block">{viewingRecord.data.contratoNombre || 'Ver Contrato'}</span>
                      </div>
                    </button>
                  )}

                  {/* Otro Documento */}
                  {viewingRecord.data.otroDocumentoUrl && (
                    <button 
                      type="button"
                      onClick={() => {
                        setPreviewDoc({ url: viewingRecord.data.otroDocumentoUrl, name: viewingRecord.data.otroDocumentoNombre || 'Documento Adicional' });
                      }}
                      className="flex items-center gap-2 p-3 bg-sky-50 hover:bg-sky-100 text-sky-800 border border-sky-200 rounded-xl text-left font-bold"
                    >
                      <Paperclip className="w-4 h-4 text-sky-500 flex-shrink-0" />
                      <div className="truncate">
                        <span className="block text-[9px] text-sky-500 uppercase">Doc Adicional</span>
                        <span className="truncate block">{viewingRecord.data.otroDocumentoNombre || 'Ver Doc Adicional'}</span>
                      </div>
                    </button>
                  )}
                </div>
              </div>
            </div>

            <div className="bg-slate-100 p-4 border-t border-slate-200 flex justify-between gap-2">
              <button 
                type="button" 
                onClick={() => {
                  const data = viewingRecord.data;
                  const type = viewingRecord.type;
                  setViewingRecord(null);
                  if (type === 'ingreso') startEditIngreso(data);
                  else if (type === 'remu') startEditRemuneracion(data);
                  else if (type === 'hono') startEditHonorario(data);
                  else if (type === 'compra') startEditCompra(data);
                }} 
                className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-lg text-xs flex items-center gap-1.5"
              >
                <Pencil className="w-3.5 h-3.5" />
                Editar Registro
              </button>
              
              <button 
                type="button" 
                onClick={() => setViewingRecord(null)} 
                className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-800 font-bold rounded-lg text-xs"
              >
                Cerrar Detalle
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: PREVISUALIZACIÓN DE RESPALDO DIGITAL */}
      {previewDoc && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4 animate-in fade-in">
          <div className="bg-white border border-slate-200 w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden flex flex-col font-sans">
            <div className="bg-gradient-to-r from-emerald-700 to-indigo-900 text-white p-4 flex justify-between items-center">
              <div className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-emerald-300" />
                <h4 className="text-sm font-black truncate max-w-md">Visor de Respaldo: {previewDoc.name}</h4>
              </div>
              <button onClick={() => setPreviewDoc(null)} className="text-white hover:text-slate-200 font-extrabold text-lg">×</button>
            </div>
            <div className="p-6 bg-slate-50 flex flex-col items-center justify-center min-h-[300px] max-h-[500px] overflow-auto">
              {previewDoc.url.startsWith('data:image/') || previewDoc.url.startsWith('http') ? (
                <img 
                  src={previewDoc.url} 
                  alt="Respaldo Documento" 
                  referrerPolicy="no-referrer"
                  className="max-w-full max-h-[400px] object-contain rounded-lg shadow-md border border-slate-200" 
                />
              ) : (
                <div className="text-center p-8 space-y-3 bg-white border border-slate-200 rounded-xl max-w-sm">
                  <FileText className="w-12 h-12 text-slate-350 mx-auto" />
                  <p className="text-xs font-bold text-slate-700">Documento PDF o binario adjunto</p>
                  <p className="text-[10px] text-slate-500">Este tipo de archivo no puede renderizarse de manera nativa en el visor.</p>
                  <a 
                    href={previewDoc.url} 
                    download={previewDoc.name}
                    className="inline-block px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-lg text-xs"
                  >
                    Descargar Archivo
                  </a>
                </div>
              )}
            </div>
            <div className="bg-slate-100 p-3.5 border-t border-slate-200 flex justify-end gap-2">
              <a 
                href={previewDoc.url} 
                download={previewDoc.name}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-lg text-xs flex items-center gap-1.5"
              >
                Descargar Respaldo
              </a>
              <button 
                type="button" 
                onClick={() => setPreviewDoc(null)} 
                className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-800 font-bold rounded-lg text-xs"
              >
                Cerrar Visor
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: CONFIRMACIÓN DE VACIADO / DEJAR EN CERO */}
      {showClearConfirmModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4 animate-in fade-in">
          <div className="bg-white border border-slate-200 w-full max-w-md rounded-2xl shadow-2xl overflow-hidden flex flex-col font-sans text-left">
            <div className="bg-rose-700 text-white p-4 flex justify-between items-center">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-rose-200 animate-pulse" />
                <h4 className="text-sm font-black uppercase tracking-wider">¡Advertencia de Seguridad!</h4>
              </div>
              <button 
                onClick={() => {
                  setShowClearConfirmModal(false);
                  setClearTargetCatalog(null);
                  setClearUnderstandsRisk(false);
                }} 
                className="text-white hover:text-slate-200 font-extrabold text-lg"
              >
                ×
              </button>
            </div>
            <div className="p-6 bg-slate-50 space-y-4 text-xs text-slate-700">
              <div className="space-y-1">
                <p className="font-extrabold text-slate-900 text-sm">
                  {clearTargetCatalog === 'todo' && '¿Está seguro de que desea restablecer TODO el sistema?'}
                  {clearTargetCatalog === 'plan_cuentas' && '¿Está seguro de vaciar el Plan de Cuentas?'}
                  {clearTargetCatalog === 'subvenciones' && '¿Está seguro de vaciar los Fondos de Subvención?'}
                  {clearTargetCatalog === 'costos' && '¿Está seguro de vaciar los Centros de Costo?'}
                  {clearTargetCatalog === 'bancos' && '¿Está seguro de vaciar las Cuentas Bancarias?'}
                  {clearTargetCatalog === 'proveedores' && '¿Está seguro de vaciar el Directorio de Proveedores?'}
                  {clearTargetCatalog === 'transacciones' && '¿Está seguro de eliminar todos los Libros y Registros?'}
                </p>
                <p className="text-slate-500 font-medium leading-relaxed">
                  Esta acción es permanente y no se puede deshacer. Se eliminarán los datos guardados en la base de datos en la nube.
                </p>
              </div>

              {/* Warnings and Linked Records Alerts */}
              {clearTargetCatalog && (
                <div className="p-3.5 bg-amber-50 border border-amber-250 rounded-xl space-y-2">
                  <span className="font-black text-amber-900 block uppercase tracking-wider text-[10px]">⚠️ Análisis de Impacto en Cascadas:</span>
                  <div className="space-y-1.5 text-[11px] font-medium text-amber-850">
                    {clearTargetCatalog === 'todo' && (
                      <p>• Se eliminarán todas las transacciones, centros de costo, subvenciones, cuentas de banco, proveedores y cuentas contables registradas.</p>
                    )}
                    {clearTargetCatalog === 'plan_cuentas' && (
                      <p>
                        • Cuentas custom a eliminar: <strong className="text-rose-700">{customPlanCuentas.length}</strong>.<br />
                        • Transacciones vinculadas (compras/honorarios/ingresos/remuneraciones) que quedarán sin cuenta imputada: <strong className="text-rose-700">{getDependenciesCount('plan_cuentas')}</strong>.
                      </p>
                    )}
                    {clearTargetCatalog === 'subvenciones' && (
                      <p>
                        • Subvenciones custom a eliminar: <strong className="text-rose-700">{customSubvenciones.length}</strong>.<br />
                        • Transacciones vinculadas que quedarán sin fondo de financiamiento asignado: <strong className="text-rose-700">{getDependenciesCount('subvenciones')}</strong>.
                      </p>
                    )}
                    {clearTargetCatalog === 'costos' && (
                      <p>
                        • Centros de costo custom a eliminar: <strong className="text-rose-700">{centroCostos.filter(c => c.code !== '14920' && c.code !== 'AC').length}</strong>.<br />
                        • Transacciones vinculadas que perderán la asignación del RBD o centro de costo: <strong className="text-rose-700">{getDependenciesCount('costos')}</strong>.
                      </p>
                    )}
                    {clearTargetCatalog === 'bancos' && (
                      <p>
                        • Cuentas bancarias a eliminar: <strong className="text-rose-700">{savedBankAccounts.length}</strong>.<br />
                        • Transacciones con movimientos bancarios que perderán su cuenta de origen de financiamiento: <strong className="text-rose-700">{getDependenciesCount('bancos')}</strong>.
                      </p>
                    )}
                    {clearTargetCatalog === 'proveedores' && (
                      <p>
                        • Proveedores custom a eliminar: <strong className="text-rose-700">{proveedores.length}</strong>.<br />
                        • Compras o transacciones vinculadas que perderán la referencia de este proveedor: <strong className="text-rose-700">{getDependenciesCount('proveedores')}</strong>.
                      </p>
                    )}
                    {clearTargetCatalog === 'transacciones' && (
                      <p>• Se eliminarán un total de <strong className="text-rose-700">{getDependenciesCount('transacciones')}</strong> registros de compras, honorarios, remuneraciones e ingresos.</p>
                    )}
                  </div>
                </div>
              )}

              <div className="flex items-start gap-2 pt-1">
                <input 
                  type="checkbox" 
                  id="understand-risk-checkbox" 
                  checked={clearUnderstandsRisk} 
                  onChange={(e) => setClearUnderstandsRisk(e.target.checked)}
                  className="mt-0.5 w-4 h-4 rounded text-rose-600 focus:ring-rose-500 border-slate-300"
                />
                <label htmlFor="understand-risk-checkbox" className="text-[10.5px] font-bold text-slate-700 leading-tight select-none cursor-pointer">
                  Entiendo que esta acción es destructiva, irreversible y que puede alterar la coherencia de los libros y registros contables existentes.
                </label>
              </div>
            </div>
            <div className="bg-slate-100 p-3.5 border-t border-slate-200 flex justify-end gap-2 text-xs">
              <button 
                type="button" 
                onClick={() => {
                  setShowClearConfirmModal(false);
                  setClearTargetCatalog(null);
                  setClearUnderstandsRisk(false);
                }} 
                className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-800 font-bold rounded-lg cursor-pointer"
              >
                Cancelar
              </button>
              <button 
                type="button" 
                disabled={!clearUnderstandsRisk}
                onClick={() => handleClearCatalog(clearTargetCatalog)}
                className={`px-4 py-2 font-black rounded-lg cursor-pointer shadow-sm ${
                  clearUnderstandsRisk 
                    ? 'bg-rose-700 hover:bg-rose-800 text-white' 
                    : 'bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed'
                }`}
              >
                Confirmar y Vaciar
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
