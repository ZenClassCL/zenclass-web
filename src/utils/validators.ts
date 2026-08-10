/**
 * Valida un RUT chileno (acepta formatos con/sin puntos, guion, y minúsculas/mayúsculas para la 'K').
 * Retorna true si es válido, de lo contrario false.
 */
export function validateChileanRut(rut: string): boolean {
  if (!rut || typeof rut !== 'string') return false;

  // Limpiar el RUT dejando solo números y la letra K/k
  const clean = rut.replace(/[^0-9kK]/g, '');
  if (clean.length < 2) return false;

  const body = clean.slice(0, -1);
  const dv = clean.slice(-1).toUpperCase();

  // El cuerpo debe contener solo dígitos
  if (!/^\d+$/.test(body)) return false;

  // Calcular dígito verificador esperado usando algoritmo módulo 11
  let sum = 0;
  let mul = 2;
  for (let i = body.length - 1; i >= 0; i--) {
    sum += parseInt(body[i], 10) * mul;
    mul = mul === 7 ? 2 : mul + 1;
  }

  const expectedDVs = 11 - (sum % 11);
  let expectedDV = '';
  if (expectedDVs === 11) {
    expectedDV = '0';
  } else if (expectedDVs === 10) {
    expectedDV = 'K';
  } else {
    expectedDV = expectedDVs.toString();
  }

  return dv === expectedDV;
}

/**
 * Formatea un RUT chileno al estándar tradicional (ej: 12.345.678-K).
 * Si el RUT no es lo suficientemente largo, retorna el valor limpio.
 */
export function formatChileanRut(rut: string): string {
  if (!rut) return '';
  const clean = rut.replace(/[^0-9kK]/g, '');
  if (clean.length < 2) return clean.toUpperCase();
  
  const body = clean.slice(0, -1);
  const dv = clean.slice(-1).toUpperCase();
  
  // Formatear cuerpo agregando puntos cada 3 dígitos de derecha a izquierda
  let formattedBody = '';
  let count = 0;
  for (let i = body.length - 1; i >= 0; i--) {
    formattedBody = body[i] + formattedBody;
    count++;
    if (count % 3 === 0 && i !== 0) {
      formattedBody = '.' + formattedBody;
    }
  }
  
  return `${formattedBody}-${dv}`;
}

/**
 * Determina si un identificador corresponde a un IPE (Identificador Provisorio Escolar) chileno.
 * Comúnmente los IPE comienzan con "100" o tienen una longitud específica de 10-12 caracteres sin dígito verificador tradicional,
 * o son indicados explícitamente por el usuario para estudiantes extranjeros.
 */
export function isChileanIPE(rut: string): boolean {
  if (!rut) return false;
  const clean = rut.replace(/[^0-9kK]/g, '');
  // Generalmente los IPEs no cumplen con el algoritmo del DV de RUT pero son numéricos largos
  return clean.startsWith('100') || clean.length >= 10;
}
