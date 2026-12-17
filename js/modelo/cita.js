import { uid, texto, textoObligatorio, fechaISO, horaHHMM } from "../utils.js";

export const ESTADOS_CITA = ['pendiente', 'confirmada', 'cancelada', 'realizada'];

export class Cita {
  #id; 
  #clienteId; 
  #servicio; 
  #fecha; 
  #hora; 
  #division; 
  #prendaId; 
  #cotizacionId; 
  #observaciones; 
  #estado; 
  #fechaRegistro;

  constructor({ id = uid('cita'), clienteId, servicio, fecha, hora, division = '', prendaId = null, cotizacionId = null, observaciones = '', estado = 'pendiente', fechaRegistro = new Date().toISOString() }) {
    if (!clienteId) throw new Error('clienteId requerido');
    fechaISO(fecha, 'fecha');
    horaHHMM(hora, 'hora');
    const servicioVal = textoObligatorio(servicio, 100, 'servicio');
    if (!ESTADOS_CITA.includes(estado)) throw new Error('estado inválido');
    
    this.#id = id; 
    this.#clienteId = clienteId; 
    this.#servicio = servicioVal;
    this.#fecha = fecha; 
    this.#hora = hora; 
    this.#division = division;
    this.#prendaId = prendaId; 
    this.#cotizacionId = cotizacionId;
    this.#observaciones = texto(observaciones, 500);
    this.#estado = estado; 
    this.#fechaRegistro = fechaRegistro;
  }

  get id() { return this.#id; }
  get clienteId() { return this.#clienteId; }
  get servicio() { return this.#servicio; }
  get fecha() { return this.#fecha; }
  get hora() { return this.#hora; }
  get division() { return this.#division; }
  get prendaId() { return this.#prendaId; }
  get cotizacionId() { return this.#cotizacionId; }
  get observaciones() { return this.#observaciones; }
  get estado() { return this.#estado; }
  get fechaRegistro() { return this.#fechaRegistro; }
  get activa() { return this.#estado === 'pendiente' || this.#estado === 'confirmada'; }
  get fechaHora() { return new Date(`${this.#fecha}T${this.#hora}`); }

  confirmar() {
    if (this.#estado !== 'pendiente') 
      throw new Error('solo se confirman pendientes');
    this.#estado = 'confirmada';
  }
  cancelar() {
    if (!this.activa) 
      throw new Error('no es cancelable');
    this.#estado = 'cancelada';
  }
  marcarRealizada() {
    if (this.#estado !== 'confirmada') 
      throw new Error('solo se marcan confirmadas');
    if (this.fechaHora > new Date()) 
      throw new Error('la cita aún no ocurre');
    this.#estado = 'realizada';
  }

  toJSON() {
    return { 
      id: this.#id, 
      clienteId: this.#clienteId, 
      servicio: this.#servicio, 
      fecha: this.#fecha, 
      hora: this.#hora, 
      division: this.#division, 
      prendaId: this.#prendaId, 
      cotizacionId: this.#cotizacionId, 
      observaciones: this.#observaciones, 
      estado: this.#estado, 
      fechaRegistro: this.#fechaRegistro 
    };
  }
  static fromJSON(o) { return new Cita(o); }
}