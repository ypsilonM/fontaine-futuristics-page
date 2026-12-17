import { uid, texto, textoObligatorio, fechaISO } from '../utils.js';

export class Tecnica {
  #id; 
  #nombre; 
  #descripcion; 
  #imagen; 
  #categoria;

  constructor({ id = uid('tec'), nombre, descripcion = '', imagen = '', categoria = '' }) {
    const nombreVal = textoObligatorio(nombre, 100, 'nombre');
    this.#id = id; 
    this.#nombre = nombreVal;
    this.#descripcion = texto(descripcion); 
    this.#imagen = imagen;
    this.#categoria = texto(categoria);
  }

  get id() { return this.#id; }
  get nombre() { return this.#nombre; }
  get descripcion() { return this.#descripcion; }
  get imagen() { return this.#imagen; }
  get categoria() { return this.#categoria; }

  set nombre(v) { this.#nombre = textoObligatorio(v, 100, 'nombre'); }
  set descripcion(v) { this.#descripcion = texto(v); }
  set imagen(v) { this.#imagen = v; }
  set categoria(v) { this.#categoria = texto(v); }

  toJSON() { 
    return { 
      id: this.#id, 
      nombre: this.#nombre, 
      descripcion: this.#descripcion, 
      imagen: this.#imagen, 
      categoria: this.#categoria 
    }; 
  }
  static fromJSON(o) { return new Tecnica(o); }
}

export class Evento {
  #id; 
  #titulo; 
  #descripcion; 
  #fecha; 
  #lugar; 
  #imagen; 
  #coleccionId;

  constructor({ id = uid('evt'), titulo, descripcion = '', fecha, lugar = '', imagen = '', coleccionId = '' }) {
    const tituloVal = textoObligatorio(titulo, 100, 'titulo');
    fechaISO(fecha, 'fecha');
    this.#id = id; 
    this.#titulo = tituloVal; 
    this.#descripcion = texto(descripcion);
    this.#fecha = fecha; 
    this.#lugar = texto(lugar); 
    this.#imagen = imagen;
    this.#coleccionId = coleccionId;
  }

  get id() { return this.#id; }
  get titulo() { return this.#titulo; }
  get descripcion() { return this.#descripcion; }
  get fecha() { return this.#fecha; }
  get lugar() { return this.#lugar; }
  get imagen() { return this.#imagen; }
  get coleccionId() { return this.#coleccionId; }
  get esPasado() { return new Date(this.#fecha) < new Date(); }

  set titulo(v) { this.#titulo = textoObligatorio(v, 100, 'titulo'); }
  set descripcion(v) { this.#descripcion = texto(v); }
  set fecha(v) { this.#fecha = fechaISO(v, 'fecha'); }
  set lugar(v) { this.#lugar = texto(v); }
  set imagen(v) { this.#imagen = v; }
  set coleccionId(v) { this.#coleccionId = v; }

  toJSON() { 
    return { 
      id: this.#id, 
      titulo: this.#titulo, 
      descripcion: this.#descripcion, 
      fecha: this.#fecha, 
      lugar: this.#lugar, 
      imagen: this.#imagen,
      coleccionId: this.#coleccionId 
    }; 
  }
  static fromJSON(o) { return new Evento(o); }
}

export class Articulo {
  #id; 
  #titulo; 
  #resumen; 
  #contenido; 
  #imagen; 
  #fecha; 
  #autor; 
  #categoria; 
  #fuente;

  constructor({ id = uid('art'), titulo, resumen = '', contenido = '', imagen = '', fecha = new Date().toISOString(), autor = '', categoria = '', fuente = null }) {
    const tituloVal = textoObligatorio(titulo, 100, 'titulo');
    if (!fecha || isNaN(new Date(fecha).getTime())) throw new Error('fecha inválida');
    this.#id = id; 
    this.#titulo = tituloVal;
    this.#resumen = texto(resumen, 300);
    this.#contenido = texto(contenido, 1500);
    this.#imagen = imagen; 
    this.#fecha = fecha;
    this.#autor = texto(autor) || 'Redacción';
    this.#categoria = texto(categoria);
    this.#fuente = fuente;
  }

  get id() { return this.#id; }
  get titulo() { return this.#titulo; }
  get resumen() { return this.#resumen; }
  get contenido() { return this.#contenido; }
  get imagen() { return this.#imagen; }
  get fecha() { return this.#fecha; }
  get autor() { return this.#autor; }
  get categoria() { return this.#categoria; }
  get fuente() { return this.#fuente; }

  set titulo(v) { this.#titulo = textoObligatorio(v, 100, 'titulo'); }
  set resumen(v) { this.#resumen = texto(v, 300); }
  set contenido(v) { this.#contenido = texto(v, 1500); }
  set imagen(v) { this.#imagen = v; }
  set fecha(v) {
    if (!v || isNaN(new Date(v).getTime())) throw new Error('fecha inválida');
    this.#fecha = v;
  }
  set autor(v) { this.#autor = texto(v) || 'Redacción'; }
  set categoria(v) { this.#categoria = texto(v); }
  set fuente(v) { this.#fuente = v || null; }

  toJSON() {
    return {
      id: this.#id, 
      titulo: this.#titulo, 
      resumen: this.#resumen, 
      contenido: this.#contenido,
      imagen: this.#imagen, 
      fecha: this.#fecha, 
      autor: this.#autor, 
      categoria: this.#categoria, 
      fuente: this.#fuente
    };
  }
  static fromJSON(o) { return new Articulo(o); }
}