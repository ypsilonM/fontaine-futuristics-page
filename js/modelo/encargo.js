import { uid, fechaISO } from '../utils.js';

export const ETAPAS_ENCARGO = [
  'consulta', 'aprobacion', 'medidas', 'confeccion', 
  'primera_prueba', 'acabados', 'prueba_final', 'entrega'
];

export class Encargo {
  #id; 
  #cotizacionId; 
  #clienteId; 
  #fechaEstimada; 
  #completadas; 
  #historial;

  constructor({ id = uid('enc'), cotizacionId, clienteId, fechaEstimada, completadas = 0, historial = [] }) {
    if (!cotizacionId || !clienteId) throw new Error('IDs requeridos');
    fechaISO(fechaEstimada, 'fechaEstimada');
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);
    const f = new Date(`${fechaEstimada}T00:00:00`);
    if (f < hoy) throw new Error('La fecha estimada no puede ser pasada');

    this.#id = id; 
    this.#cotizacionId = cotizacionId; 
    this.#clienteId = clienteId;
    this.#fechaEstimada = fechaEstimada; 
    this.#completadas = completadas;
    this.#historial = [...historial];
  }

  get id() { return this.#id; }
  get cotizacionId() { return this.#cotizacionId; }
  get clienteId() { return this.#clienteId; }
  get fechaEstimada() { return this.#fechaEstimada; }
  get historial() { return [...this.#historial]; }
  get completadas() { return this.#completadas; }

  get etapaActual() { return ETAPAS_ENCARGO[this.#completadas] ?? null; }
  get entregado() { return this.#completadas >= ETAPAS_ENCARGO.length; }
  get progreso() { return Math.round((this.#completadas / ETAPAS_ENCARGO.length) * 100); }

  avanzar() {
    if (this.entregado) throw new Error('Ya entregado');
    this.#completadas += 1;
    this.#historial.push({ etapa: ETAPAS_ENCARGO[this.#completadas - 1], fecha: new Date().toISOString() });
  }

  toJSON() { 
    return { 
      id: this.#id, 
      cotizacionId: this.#cotizacionId, 
      clienteId: this.#clienteId, 
      fechaEstimada: this.#fechaEstimada, 
      completadas: this.#completadas, 
      historial: [...this.#historial] 
    }; 
  }
  static fromJSON(o) { return new Encargo(o); }
}