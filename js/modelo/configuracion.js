import { uid, numPositivo, PRECIOS } from "../utils.js";

export class Configuracion {
  #id; 
  #prendaBaseId; 
  #precioBase; 
  #tipo; 
  #silueta; 
  #tejido; 
  #color; 
  #detalles; 
  #confeccion; 
  #medidas; 
  #incluidos;

  constructor({ id = uid('cfg'), prendaBaseId = null, precioBase = 0, tipo = 'gala', silueta = '', tejido = '', color = '', detalles = [], confeccion = 'estandar', medidas = null, incluidos = { tejido: null, detalles: [] } }) {
    this.#id = id;
    this.#prendaBaseId = prendaBaseId;
    this.#precioBase = numPositivo(precioBase, 'precioBase');
    this.#tipo = tipo;
    this.#silueta = silueta;
    this.#tejido = tejido;
    this.#color = color;
    this.#detalles = [...detalles];
    this.#confeccion = confeccion;
    this.#medidas = medidas;
    this.#incluidos = { 
      tejido: incluidos.tejido, 
      detalles: [...incluidos.detalles] 
    };
  }

  static desdePrenda(prenda) {
    return new Configuracion({
      prendaBaseId: prenda.id,
      precioBase: prenda.precioBase,
      tipo: prenda.division,
      silueta: prenda.silueta,
      tejido: prenda.material,
      color: prenda.color,
      detalles: [],
      incluidos: { 
        tejido: prenda.material, 
        detalles: [] 
      }
    });
  }

  get id() { return this.#id; }
  get precioBase() { return this.#precioBase; }
  get prendaBaseId() { return this.#prendaBaseId; }
  get tipo() { return this.#tipo; }
  set tipo(v) { 
    this.#tipo = v; 
    this.limpiarIncompatibles(); 
  }
  get silueta() { return this.#silueta; }
  set silueta(v) { this.#silueta = v; }
  get tejido() { return this.#tejido; }
  set tejido(v) { this.#tejido = v; }
  get color() { return this.#color; }
  set color(v) { this.#color = v; }
  get confeccion() { return this.#confeccion; }
  set confeccion(v) { this.#confeccion = v; }
  get detalles() { return [...this.#detalles]; }
  get medidas() { return this.#medidas; }
  set medidas(v) { this.#medidas = v; }
  

  agregarDetalle(id) {
    if (!this.#detalles.includes(id)) this.#detalles.push(id);
  }
  quitarDetalle(id) {
    this.#detalles = this.#detalles.filter(d => d !== id);
  }

  limpiarIncompatibles() {
    const esVestido = ['gala', 'novia', 'xv', 'coctel'].includes(this.#tipo);
    this.#detalles = this.#detalles.filter(d => {
      if (['tiara', 'sobrefalda'].includes(d) && this.#tipo !== 'xv') return false;
      if (d === 'velo' && this.#tipo !== 'novia') return false;
      if (['capa', 'cristales'].includes(d) && !esVestido) return false;
      return true;
    });
  }

  desglose() {
    const esExtra = (d) => !this.#incluidos.detalles.includes(d);
    const tejidoExtra = (this.#tejido && this.#tejido !== this.#incluidos.tejido) ? (PRECIOS.tejidos[this.#tejido] ?? 0) : 0;
    const detallesExtra = this.#detalles.filter(esExtra).map(d => ({ id: d, precio: PRECIOS.detalles[d] ?? 0 }));
    const confeccionExtra = PRECIOS.confeccion[this.#confeccion] ?? 0;
    
    return { base: this.#precioBase, tejido: tejidoExtra, detalles: detallesExtra, confeccion: confeccionExtra };
  }

  calcularTotal() {
    const d = this.desglose();
    return d.base + d.tejido + d.detalles.reduce((s, x) => s + x.precio, 0) + d.confeccion;
  }

  clonar() { return Configuracion.fromJSON(this.toJSON()); }

  toJSON() {
    return { 
      id: this.#id, 
      prendaBaseId: this.#prendaBaseId, 
      precioBase: this.#precioBase, 
      tipo: this.#tipo, 
      silueta: this.#silueta, 
      tejido: this.#tejido, 
      color: this.#color, 
      detalles: [...this.#detalles], 
      confeccion: this.#confeccion, 
      medidas: this.#medidas, 
      incluidos: { ...this.#incluidos } 
    };
  }
  static fromJSON(o) { return new Configuracion(o); }
}