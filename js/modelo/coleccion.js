import { uid, texto, textoObligatorio } from "../utils.js";

export class Coleccion {
  #id; 
  #nombre; 
  #division; 
  #temporada; 
  #anio; 
  #inspiracion; 
  #descripcion; 
  #imagen; 
  #activo;

  constructor({ id = uid('col'), nombre, division, temporada = '', anio = 2026, inspiracion = '', descripcion = '', imagen = '', activo = true }) {
    const nombreVal = textoObligatorio(nombre, 100, 'nombre');
    if (!['gala', 'novia', 'xv'].includes(division)) throw new Error('división inválida');
    const anioNum = Number(anio);
    if (!Number.isInteger(anioNum) || anioNum < 1900 || anioNum > 2100) throw new Error('año fuera de rango (1900-2100)');

    this.#id = id;
    this.#nombre = nombreVal;
    this.#division = division;
    this.#temporada = texto(temporada);
    this.#anio = anioNum;
    this.#inspiracion = texto(inspiracion);
    this.#descripcion = texto(descripcion);
    this.#imagen = imagen;
    this.#activo = Boolean(activo);
  }

  get id(){ return this.#id; } 
  get nombre(){ return this.#nombre; }
  get division(){ return this.#division; }
  get temporada(){ return this.#temporada; }
  get anio(){ return this.#anio; }
  get inspiracion() { return this.#inspiracion; }
  get descripcion(){ return this.#descripcion; }
  get imagen(){ return this.#imagen; }
  get activo(){ return this.#activo; }

  set nombre(v) { this.#nombre = textoObligatorio(v, 100, 'nombre'); }

  set division(v) {
    if (!['gala', 'novia', 'xv'].includes(v)) throw new Error('división inválida');
    this.#division = v;
  }

  set temporada(v) { this.#temporada = texto(v); }
  set inspiracion(v) { this.#inspiracion = texto(v); }
  set descripcion(v) { this.#descripcion = texto(v); }
  set imagen(v) { this.#imagen = v; }

  set anio(v) {
    const n = Number(v);
    if (!Number.isInteger(n) || n < 1900 || n > 2100) {
      throw new Error('año fuera de rango (1900-2100)');
    }
    this.#anio = n;
  }

  set activo(v) { this.#activo = Boolean(v); }

  toJSON() {
    return { 
      id: this.#id, 
      nombre: this.#nombre, 
      division: this.#division, 
      temporada: this.#temporada, 
      anio: this.#anio, 
      inspiracion: this.#inspiracion, 
      descripcion: this.#descripcion, 
      imagen: this.#imagen, 
      activo: this.#activo 
    };
  }
  static fromJSON(o) { return new Coleccion(o); }
}