import { texto, textoObligatorio, numPositivo } from '../utils.js';

export class Prenda {
  #id;
  #nombre; 
  #division; 
  #categoria; 
  #coleccionId; 
  #descripcion; 
  #inspiracion;
  #material; 
  #color; 
  #silueta; 
  #precioBase; 
  #imagenes; 
  #disponibilidad; 
  #activo; 
  #detalles;

  constructor({ id, nombre, division, categoria = '', coleccionId, descripcion = '', inspiracion = '', material = '', color = '', silueta = '', precioBase, imagenes = [], disponibilidad = 'Disponible', activo = true, detalles = {} }) {
    if (!id) throw new Error('id requerido');
    const nombreVal = textoObligatorio(nombre, 100, 'nombre');
    if (!['gala', 'novia', 'xv'].includes(division)) throw new Error('división inválida');
    if (!Array.isArray(imagenes) || imagenes.length < 2) throw new Error('Se requieren al menos 2 imágenes por prenda');

    this.#id = id;
    this.#nombre = nombreVal;
    this.#division = division;
    this.#categoria = texto(categoria);
    this.#coleccionId = coleccionId;
    this.#descripcion = texto(descripcion);
    this.#inspiracion = texto(inspiracion);
    this.#material = texto(material);
    this.#color = texto(color);
    this.#silueta = texto(silueta);
    this.#precioBase = numPositivo(precioBase, 'precioBase');
    this.#imagenes = [...imagenes];
    this.#disponibilidad = disponibilidad === 'Sobre pedido' ? 'Sobre pedido' : 'Disponible';
    this.#activo = Boolean(activo);
    this.#detalles = { ...detalles };
  }

  get id() { return this.#id; }

  get nombre() { return this.#nombre; }
  set nombre(v) { this.#nombre = textoObligatorio(v, 100, 'nombre'); } 

  get division() { return this.#division; }
  set division(v) {
    if (!['gala', 'novia', 'xv'].includes(v)) throw new Error('división inválida');
    this.#division = v;
  }

  get categoria() { return this.#categoria; }
  set categoria(v) { this.#categoria = texto(v); }

  get coleccionId() { return this.#coleccionId; }
  set coleccionId(v) { this.#coleccionId = v; }

  get descripcion() { return this.#descripcion; }
  set descripcion(v) { this.#descripcion = texto(v); }

  get inspiracion() { return this.#inspiracion; }
  set inspiracion(v) { this.#inspiracion = texto(v); } 

  get material() { return this.#material; }
  set material(v) { this.#material = texto(v); }

  get color() { return this.#color; }
  set color(v) { this.#color = texto(v); }

  get silueta() { return this.#silueta; }
  set silueta(v) { this.#silueta = texto(v); }

  get precioBase() { return this.#precioBase; }
  set precioBase(v) { this.#precioBase = numPositivo(v, 'precioBase'); }

  get imagenes() { return [...this.#imagenes]; }
  set imagenes(v) {
    if (!Array.isArray(v) || v.length < 2) throw new Error('Se requieren al menos 2 imágenes por prenda');
    this.#imagenes = [...v];
  }

  get disponibilidad() { return this.#disponibilidad; }
  set disponibilidad(v) { 
    this.#disponibilidad = v === 'Sobre pedido' ? 'Sobre pedido' : 'Disponible'; 
  }

  get activo() { return this.#activo; }
  set activo(v) { this.#activo = Boolean(v); }

  get detalles() { return { ...this.#detalles }; }

  toJSON() {
    return { 
      id: this.#id, 
      nombre: this.#nombre, 
      division: this.#division, 
      categoria: this.#categoria, 
      coleccionId: this.#coleccionId, 
      descripcion: this.#descripcion, 
      inspiracion: this.#inspiracion, 
      material: this.#material, 
      color: this.#color, 
      silueta: this.#silueta, 
      precioBase: this.#precioBase, 
      imagenes: [...this.#imagenes], 
      disponibilidad: this.#disponibilidad, 
      activo: this.#activo, 
      detalles: { ...this.#detalles } 
    };
  }
  static fromJSON(o) { return new Prenda(o); }
}