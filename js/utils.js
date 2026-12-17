export const uid = (prefijo) => {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefijo}-${crypto.randomUUID()}`;
  }
  return `${prefijo}-${Date.now().toString(36)}-${Math.floor(Math.random() * 1e4).toString(36)}`;
};

export const texto = (v, max = 1500) => {
  const str = String(v ?? '').trim();
  if (str.length > max) throw new Error(`El texto excede el máximo de ${max} caracteres`);
  return str;
};

export const textoObligatorio = (v, max = 1500, campo = 'texto') => {
  const str = texto(v, max);
  if (!str) throw new Error(`${campo} no puede estar vacío`);
  return str;
};

export const numPositivo = (valor, campo = 'valor') => {
  const n = Number(valor);
  if (!Number.isFinite(n) || n <= 0) 
    throw new Error(`${campo} debe ser un número mayor a cero`);
  return n;
};

export const fechaISO = (v, campo = 'fecha') => {
  if (typeof v !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(v)) {
    throw new Error(`${campo} debe tener formato YYYY-MM-DD`);
  }
  const [y, m, d] = v.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== m - 1 || dt.getUTCDate() !== d) {
    throw new Error(`${campo} no es una fecha válida`);
  }
  return v;
};

export const horaHHMM = (v, campo = 'hora') => {
  if (typeof v !== 'string' || !/^\d{2}:\d{2}$/.test(v)) {
    throw new Error(`${campo} debe tener formato HH:MM`);
  }
  const [hh, mm] = v.split(':').map(Number);
  if (hh < 0 || hh > 23 || mm < 0 || mm > 59) {
    throw new Error(`${campo} fuera de rango`);
  }
  return v;
};

export const correoValido = (v, campo = 'correo') => {
  const s = String(v ?? '').trim().toLowerCase();
  if (!s) throw new Error(`${campo} no puede estar vacío`);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s)) throw new Error(`${campo} inválido`);
  return s;
};

export const PRECIOS = {
  base: { gala: 18000, novia: 35000, xv: 18000, coctel: 12000, traje: 16000 },
  tejidos: { saten: 2500, organza: 3500, seda: 4500, tul_bordado: 4500, encaje: 6500 },
  detalles: { bordado: 8500, cristales: 4500, capa: 2800, sobrefalda: 5000, tiara: 1800, velo: 2000 },
  confeccion: { estandar: 0, medida: 5000 }
};

export function item(elemento) {
  return document.createElement(elemento);
}