import { uid, texto, textoObligatorio, correoValido } from "../utils.js";

export class Cliente {
  #id; 
  #nombre; 
  #correo; 
  #telefono; 
  #favoritos;

  constructor({ id = uid('cli'), nombre, correo, telefono = '', favoritos = [] }) {
    const nombreVal = textoObligatorio(nombre, 100, 'nombre');
    const correoVal = correoValido(correo, 'correo');

    this.#id = id;
    this.#nombre = nombreVal;
    this.#correo = correoVal;
    this.#telefono = texto(telefono);
    this.#favoritos = [...new Set(favoritos)];
  }

  get id(){ return this.#id; }
  get nombre(){ return this.#nombre; }
  get correo(){ return this.#correo; }
  get telefono(){ return this.#telefono; }
  get favoritos(){ return [...this.#favoritos]; }

  set nombre(v) {
    this.#nombre = textoObligatorio(v, 100, 'nombre');
  }

  set correo(v) {
    this.#correo = correoValido(v, 'correo');
  }

  set telefono(v) { this.#telefono = texto(v); }

  esFavorito(id) { return this.#favoritos.includes(id); }
  agregarFavorito(id) { 
    if (!this.esFavorito(id)) this.#favoritos.push(id); 
  }
  quitarFavorito(id) { this.#favoritos = this.#favoritos.filter(c => c !== id); }

  toJSON() { 
    return { 
      id: this.#id, 
      nombre: this.#nombre, 
      correo: this.#correo, 
      telefono: this.#telefono, 
      favoritos: [...this.#favoritos] 
    }; 
  }
  static fromJSON(o) { return new Cliente(o); }
}