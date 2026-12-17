import { uid } from '../utils.js';
import { Configuracion } from './configuracion.js';

export class Cotizacion {
  #id; 
  #fecha; 
  #clienteId; 
  #configuracion; 
  #desglose; 
  #totalMXN; 
  #conversion;

  constructor({ id = uid('cot'), fecha = new Date().toISOString(), clienteId, configuracion, desglose, totalMXN, conversion = null }) {
    if (!clienteId) throw new Error('clienteId requerido');
    this.#id = id; 
    this.#fecha = fecha; 
    this.#clienteId = clienteId;
    this.#configuracion = configuracion instanceof Configuracion ? configuracion.clonar() : Configuracion.fromJSON(configuracion);
    this.#desglose = desglose ?? this.#configuracion.desglose();
    this.#totalMXN = totalMXN ?? this.#configuracion.calcularTotal();
    this.#conversion = conversion;
  }

  get id() { return this.#id; }
  get fecha() { return this.#fecha; }
  get clienteId() { return this.#clienteId; }
  get configuracion() { return this.#configuracion.clonar(); }
  get desglose() { return this.#desglose; }
  get totalMXN() { return this.#totalMXN; }
  get conversion() { return this.#conversion; }

  toJSON() { 
    return { 
      id: this.#id, 
      fecha: this.#fecha, 
      clienteId: this.#clienteId, 
      configuracion: this.#configuracion.toJSON(), 
      desglose: this.#desglose, 
      totalMXN: this.#totalMXN, 
      conversion: this.#conversion 
    }; 
  }
  static fromJSON(o) { return new Cotizacion(o); }
}