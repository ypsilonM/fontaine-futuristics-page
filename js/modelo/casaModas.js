import { Prenda } from './prenda.js';
import { Coleccion } from './coleccion.js';
import { Cliente } from './cliente.js';
import { Cita } from './cita.js';
import { Cotizacion } from './cotizacion.js';
import { Encargo } from './encargo.js';
import { Tecnica, Evento, Articulo } from './editorial.js';

export class CasaDeModas {
  #prendas = []; 
  #colecciones = []; 
  #clientes = []; 
  #citas = [];
  #cotizaciones = []; 
  #encargos = []; 
  #tecnicas = []; 
  #eventos = []; 
  #articulos = [];
  #perfilActivoId = null;

  get prendas() { return [...this.#prendas]; }
  get colecciones() { return [...this.#colecciones]; }
  get clientes() { return [...this.#clientes]; }
  get citas() { return [...this.#citas]; }
  get cotizaciones() { return [...this.#cotizaciones]; }
  get encargos() { return [...this.#encargos]; }
  get tecnicas() { return [...this.#tecnicas]; }
  get eventos() { return [...this.#eventos]; }
  get articulos() { return [...this.#articulos]; }

  get perfilActivoId() { return this.#perfilActivoId; }
  set perfilActivoId(id) {
    if (id !== null && !this.#clientes.some(c => c.id === id)) throw new Error('Cliente inexistente');
    this.#perfilActivoId = id;
  }
  get perfilActivo() { return this.#clientes.find(c => c.id === this.#perfilActivoId) ?? null; }
  obtenerPrenda(id) { return this.#prendas.find(p => p.id === id) ?? null; }
  obtenerColeccion(id) { return this.#colecciones.find(c => c.id === id) ?? null; }
  obtenerCliente(id) { return this.#clientes.find(c => c.id === id) ?? null; }

  agregarPrenda(p) {
    if (this.#prendas.some(x => x.id === p.id)) throw new Error('ID de prenda duplicado');
    const col = this.#colecciones.find(c => c.id === p.coleccionId);
    if (!col) throw new Error('Colección inexistente');
    if (col.division !== p.division) throw new Error('La colección no pertenece a la división de la prenda');
    this.#prendas.push(p);
  }

  agregarColeccion(c) {
    if (this.#colecciones.some(x => x.id === c.id)) throw new Error('ID de colección duplicado');
    this.#colecciones.push(c);
  }

  agregarCliente(c) {
    if (this.#clientes.some(x => x.correo === c.correo)) throw new Error('El correo ya está registrado');
    this.#clientes.push(c);
  }

  agregarCita(cita) {
    if (!this.#clientes.some(c => c.id === cita.clienteId)) throw new Error('Cliente inexistente');

    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);
    const fechaCita = new Date(cita.fecha + 'T00:00:00');
    if (fechaCita < hoy) throw new Error('No se aceptan fechas pasadas');

    const dia = fechaCita.getDay();
    if (dia === 0) throw new Error('No se atiende los domingos');
    const [hh, mm] = cita.hora.split(':').map(Number);
    if (mm !== 0) throw new Error('Las citas deben iniciar en hora en punto');
    if (hh < 10 || hh > 17) throw new Error('Horario de atención: 10:00 a 17:00 (último inicio)');

    const ahora = new Date();
    const inicio = new Date(`${cita.fecha}T${cita.hora}:00`);
    if (inicio <= ahora) throw new Error('No se aceptan horarios pasados');

    const ocupada = this.#citas.some(c => c.activa && c.fecha === cita.fecha && c.hora === cita.hora);
    if (ocupada) throw new Error('El horario ya está ocupado');

    this.#citas.push(cita);
  }

  agregarCotizacion(cotizacion) {
    if (!this.#clientes.some(c => c.id === cotizacion.clienteId)) throw new Error('Cliente inexistente');
    this.#cotizaciones.push(cotizacion);
  }

  agregarEncargo(encargo) {
    if (this.#encargos.some(e => e.cotizacionId === encargo.cotizacionId)) {
      throw new Error('Ya existe un encargo para esta cotización');
    }
    if (!this.#cotizaciones.some(c => c.id === encargo.cotizacionId)) {
      throw new Error('Cotización inexistente');
    }
    if (!this.#clientes.some(c => c.id === encargo.clienteId)) {
      throw new Error('Cliente inexistente');
    }
    this.#encargos.push(encargo);
  }

  eliminarPrenda(id) {
    if (this.#citas.some(c => c.prendaId === id)) {
      throw new Error('No se puede eliminar la prenda: tiene citas asociadas');
    }
    if (this.#clientes.some(cli => cli.esFavorito(id))) {
      throw new Error('No se puede eliminar la prenda: está en favoritos');
    }
    if (this.#cotizaciones.some(cot => cot.configuracion.prendaBaseId === id)) {
      throw new Error('No se puede eliminar la prenda: tiene cotizaciones asociadas');
    }
    this.#prendas = this.#prendas.filter(p => p.id !== id);
  }

  eliminarColeccion(id) {
    const tieneActivas = this.#prendas.some(p => p.coleccionId === id && p.activo);
    if (tieneActivas) throw new Error('No se puede eliminar una colección con prendas activas');
    this.#colecciones = this.#colecciones.filter(c => c.id !== id);
  }

  eliminarCliente(id) {
    if (this.#citas.some(c => c.clienteId === id)) throw new Error('No se puede eliminar un cliente con citas');
    if (this.#encargos.some(e => e.clienteId === id)) throw new Error('No se puede eliminar un cliente con encargos');
    this.#clientes = this.#clientes.filter(c => c.id !== id);
  }

  citasDeCliente(clienteId) { return this.#citas.filter(c => c.clienteId === clienteId); }
  cotizacionesDeCliente(clienteId) { return this.#cotizaciones.filter(c => c.clienteId === clienteId); }
  encargosDeCliente(clienteId) { return this.#encargos.filter(e => e.clienteId === clienteId); }

  obtenerTecnica(id) { return this.#tecnicas.find(t => t.id === id) ?? null; }
  agregarTecnica(t) {
    if (this.#tecnicas.some(x => x.id === t.id)) throw new Error('ID de técnica duplicado');
    this.#tecnicas.push(t);
  }
  eliminarTecnica(id) { this.#tecnicas = this.#tecnicas.filter(t => t.id !== id); }

  obtenerEvento(id) { return this.#eventos.find(e => e.id === id) ?? null; }
  agregarEvento(e) {
    if (this.#eventos.some(x => x.id === e.id)) throw new Error('ID de evento duplicado');
    if (e.coleccionId && !this.#colecciones.some(c => c.id === e.coleccionId)) {
      throw new Error('Colección inexistente');
    }
    this.#eventos.push(e);
  }
  eliminarEvento(id) { this.#eventos = this.#eventos.filter(e => e.id !== id); }

  obtenerArticulo(id) { return this.#articulos.find(a => a.id === id) ?? null; }
  agregarArticulo(a) {
    if (this.#articulos.some(x => x.id === a.id)) throw new Error('ID de artículo duplicado');
    this.#articulos.push(a);
  }
  eliminarArticulo(id) { this.#articulos = this.#articulos.filter(a => a.id !== id); }

  conteos() {
    const activas = this.#prendas.filter(p => p.activo);
    return {
      prendas: activas.length,
      gala: activas.filter(p => p.division === 'gala').length,
      novia: activas.filter(p => p.division === 'novia').length,
      xv: activas.filter(p => p.division === 'xv').length,
      colecciones: this.#colecciones.filter(c => c.activo).length,
    };
  }

  toJSON() {
    return {
      perfilActivoId: this.#perfilActivoId,
      prendas: this.#prendas.map(p => p.toJSON()),
      colecciones: this.#colecciones.map(c => c.toJSON()),
      clientes: this.#clientes.map(c => c.toJSON()),
      citas: this.#citas.map(c => c.toJSON()),
      cotizaciones: this.#cotizaciones.map(c => c.toJSON()),
      encargos: this.#encargos.map(e => e.toJSON()),
      tecnicas: this.#tecnicas.map(t => t.toJSON()),
      eventos: this.#eventos.map(e => e.toJSON()),
      articulos: this.#articulos.map(a => a.toJSON()),
    };
  }

  static fromJSON(o) {
    const casa = new CasaDeModas();
    casa.#colecciones = (o.colecciones ?? []).map(Coleccion.fromJSON);
    casa.#prendas = (o.prendas ?? []).map(Prenda.fromJSON);
    casa.#clientes = (o.clientes ?? []).map(Cliente.fromJSON);
    casa.#citas = (o.citas ?? []).map(Cita.fromJSON);
    casa.#cotizaciones = (o.cotizaciones ?? []).map(Cotizacion.fromJSON);
    casa.#encargos = (o.encargos ?? []).map(Encargo.fromJSON);
    casa.#tecnicas = (o.tecnicas ?? []).map(Tecnica.fromJSON);
    casa.#eventos = (o.eventos ?? []).map(Evento.fromJSON);
    casa.#articulos = (o.articulos ?? []).map(Articulo.fromJSON);
    casa.#perfilActivoId = o.perfilActivoId ?? null;
    return casa;
  }
}