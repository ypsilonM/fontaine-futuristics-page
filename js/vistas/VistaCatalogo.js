import { EstadoAplicacion } from '../core/EstadoAplicacion.js';
import { crearTarjetaPrenda } from '../componentes/TarjetaPrenda.js';
import { item } from '../utils.js';

export class VistaCatalogo {
  constructor(contenedor, param) {
    this.contenedor = contenedor;
    const divisionInicial = ['gala', 'novia', 'xv'].includes(param) ? param : '';
    this.filtros = {
      busqueda: '',
      division: divisionInicial,
      categoria: '',
      color: '',
      material: '',
      silueta: '',
      tematica: '',
      precioMin: '',
      precioMax: '',
      orden: 'nombre'
    };
  }

  _getTematica(prenda) {
    return prenda.detalles?.tema || '';
  }

  render() {
    const casa = EstadoAplicacion.casa;

    if (EstadoAplicacion.prendaPendiente) {
      const id = EstadoAplicacion.prendaPendiente;
      EstadoAplicacion.prendaPendiente = null;
      if (casa.obtenerPrenda(id)) {
        this.mostrarDetalle(id);
        return;
      }
    }

    const mainSection = item('section');
    mainSection.className = 'vista-catalogo';

    const h2 = item('h2');
    h2.textContent = this.filtros.division
      ? `Catalogo - ${this.filtros.division.toUpperCase()}`
      : 'Catalogo General';

    const formFiltros = item('form');
    formFiltros.className = 'filtros-contenedor';
    formFiltros.addEventListener('input', (e) => this.actualizarFiltro(e));
    formFiltros.addEventListener('submit', (e) => e.preventDefault());

    const prendasActivas = casa.prendas.filter(p => p.activo);
    const categorias = [...new Set(prendasActivas.map(p => p.categoria))];
    const colores = [...new Set(prendasActivas.map(p => p.color))];
    const materiales = [...new Set(prendasActivas.map(p => p.material))];
    const siluetas = [...new Set(prendasActivas.map(p => p.silueta).filter(Boolean))];

    const baseTematicas = this.filtros.division
      ? prendasActivas.filter(p => p.division === this.filtros.division)
      : prendasActivas;
    const tematicas = [...new Set(baseTematicas.map(p => this._getTematica(p)).filter(Boolean))];

    const lbl1 = item('label');
    const input1 = item('input');
    input1.value = `${this.filtros.busqueda}`;
    input1.name = 'busqueda';
    input1.type = 'text';
    lbl1.append('Buscar (Nombre/Código) ', input1);

    const lbl2 = item('label');
    const select1 = item('select');
    select1.name = 'categoria';
    const option1 = item('option');
    option1.value = '';
    option1.textContent = 'Todos';
    select1.append(option1);
    categorias.forEach(c => {
      const optionx = item('option');
      optionx.value = `${c}`;
      optionx.textContent = `${c}`;
      optionx.selected = this.filtros.categoria === c;
      select1.append(optionx);
    });
    lbl2.append('Categoria ', select1);

    const lbl3 = item('label');
    const select2 = item('select');
    select2.name = 'color';
    const option3 = item('option');
    option3.value = '';
    option3.textContent = 'Todos';
    select2.append(option3);
    colores.forEach(c => {
      const optionx = item('option');
      optionx.value = `${c}`;
      optionx.textContent = `${c}`;
      optionx.selected = this.filtros.color === c;
      select2.append(optionx);
    });
    lbl3.append('Color ', select2);

    const lbl4 = item('label');
    const select3 = item('select');
    select3.name = 'material';
    const option4 = item('option');
    option4.value = '';
    option4.textContent = 'Todos';
    select3.append(option4);
    materiales.forEach(m => {
      const optionx = item('option');
      optionx.value = `${m}`;
      optionx.textContent = `${m}`;
      optionx.selected = this.filtros.material === m;
      select3.append(optionx);
    });
    lbl4.append('Material ', select3);

    const lblSilueta = item('label');
    const selectSilueta = item('select');
    selectSilueta.name = 'silueta';
    const optSiluetaTodos = item('option');
    optSiluetaTodos.value = '';
    optSiluetaTodos.textContent = 'Todas';
    selectSilueta.append(optSiluetaTodos);
    siluetas.forEach(s => {
      const opt = item('option');
      opt.value = s;
      opt.textContent = s;
      opt.selected = this.filtros.silueta === s;
      selectSilueta.append(opt);
    });
    lblSilueta.append('Silueta ', selectSilueta);

    const lblTematica = item('label');
    const selectTematica = item('select');
    selectTematica.name = 'tematica';
    const optTematicaTodos = item('option');
    optTematicaTodos.value = '';
    optTematicaTodos.textContent = 'Todas';
    selectTematica.append(optTematicaTodos);
    tematicas.forEach(t => {
      const opt = item('option');
      opt.value = t;
      opt.textContent = t;
      opt.selected = this.filtros.tematica === t;
      selectTematica.append(opt);
    });
    lblTematica.append('Temática ', selectTematica);

    const lblPrecio = item('label');
    const inputPrecioMin = item('input');
    inputPrecioMin.type = 'number';
    inputPrecioMin.name = 'precioMin';
    inputPrecioMin.min = 0;
    inputPrecioMin.step = 1000;
    inputPrecioMin.placeholder = 'Mín.';
    inputPrecioMin.value = this.filtros.precioMin || '';
    const inputPrecioMax = item('input');
    inputPrecioMax.type = 'number';
    inputPrecioMax.name = 'precioMax';
    inputPrecioMax.min = 0;
    inputPrecioMax.step = 1000;
    inputPrecioMax.placeholder = 'Máx.';
    inputPrecioMax.value = this.filtros.precioMax || '';
    lblPrecio.append('Precio ($) ', inputPrecioMin, ' - ', inputPrecioMax);

    const lbl5 = item('label');
    const select4 = item('select');
    select4.name = 'orden';

    const option5 = item('option');
    option5.value = 'nombre';
    option5.textContent = 'Nombre (A-Z)';
    option5.selected = this.filtros.orden === 'nombre';

    const option6 = item('option');
    option6.value = 'precio_asc';
    option6.textContent = 'Precio (Menor a Mayor)';
    option6.selected = this.filtros.orden === 'precio_asc';

    const option7 = item('option');
    option7.value = 'precio_desc';
    option7.textContent = 'Precio (Mayor a Menor)';
    option7.selected = this.filtros.orden === 'precio_desc';

    select4.append(option5, option6, option7);
    lbl5.append('Ordenar por ', select4);

    const btn1 = item('button');
    btn1.type = 'button';
    btn1.id = 'btn-limpiar';
    btn1.textContent = 'Limpiar';
    btn1.className = 'btn-marco2';

    formFiltros.replaceChildren(
      lbl1, lbl2, lbl3, lbl4,
      lblSilueta, lblTematica, lblPrecio,
      lbl5, btn1
    );
    formFiltros.querySelector('#btn-limpiar').addEventListener('click', () => {
      this.filtros = {
        busqueda: '', division: '', categoria: '', color: '', material: '',
        silueta: '', tematica: '', precioMin: '', precioMax: '', orden: 'nombre'
      };
      this.render();
    });

    const pResultados = item('p');
    pResultados.id = 'resultados-busqueda';

    const grid = item('div');
    grid.id = 'grid-tarjetas';

    mainSection.append(h2, formFiltros, pResultados, grid);
    this.contenedor.replaceChildren(mainSection);

    this.renderTarjetas();
  }

  obtenerFiltradas() {
    const casa = EstadoAplicacion.casa;
    let filtradas = casa.prendas.filter(p => p.activo);

    if (this.filtros.division) filtradas = filtradas.filter(p => p.division === this.filtros.division);
    if (this.filtros.busqueda) {
      const q = this.filtros.busqueda.toLowerCase();
      filtradas = filtradas.filter(p => p.nombre.toLowerCase().includes(q) || p.id.toLowerCase().includes(q));
    }
    if (this.filtros.categoria) filtradas = filtradas.filter(p => p.categoria === this.filtros.categoria);
    if (this.filtros.color) filtradas = filtradas.filter(p => p.color === this.filtros.color);
    if (this.filtros.material) filtradas = filtradas.filter(p => p.material === this.filtros.material);
    if (this.filtros.silueta) filtradas = filtradas.filter(p => p.silueta === this.filtros.silueta);
    if (this.filtros.tematica) filtradas = filtradas.filter(p => this._getTematica(p) === this.filtros.tematica);

    if (this.filtros.precioMin) {
      const min = Number(this.filtros.precioMin);
      if (!Number.isNaN(min) && min > 0) filtradas = filtradas.filter(p => p.precioBase >= min);
    }
    if (this.filtros.precioMax) {
      const max = Number(this.filtros.precioMax);
      if (!Number.isNaN(max) && max > 0) filtradas = filtradas.filter(p => p.precioBase <= max);
    }

    if (this.filtros.orden === 'nombre') filtradas.sort((a, b) => a.nombre.localeCompare(b.nombre));
    if (this.filtros.orden === 'precio_asc') filtradas.sort((a, b) => a.precioBase - b.precioBase);
    if (this.filtros.orden === 'precio_desc') filtradas.sort((a, b) => b.precioBase - a.precioBase);
    return filtradas;
  }

  renderTarjetas() {
    const casa = EstadoAplicacion.casa;
    const filtradas = this.obtenerFiltradas();

    const resultados = document.getElementById('resultados-busqueda');
    resultados.textContent = `Mostrando ${filtradas.length} resultados.`;
    const grid = document.getElementById('grid-tarjetas');
    grid.replaceChildren();

    if (filtradas.length === 0) {
      const p = item('p');
      p.className = 'estado-vacio';
      p.textContent = 'No se encontraron prendas con los filtros seleccionados';
      grid.append(p);
    } else {
      filtradas.forEach(p => {
        const colNombre = casa.obtenerColeccion(p.coleccionId)?.nombre || '';
        grid.append(crearTarjetaPrenda(p, colNombre, (id) => this.mostrarDetalle(id)));
      });
    }
  }

  actualizarFiltro(e) {
    const { name, value } = e.target;
    if (name) {
      this.filtros[name] = value;
      this.renderTarjetas();
    }
  }

  mostrarDetalle(idPrenda) {
    const casa = EstadoAplicacion.casa;
    const prenda = casa.obtenerPrenda(idPrenda);
    if (!prenda) return;

    const coleccion = casa.obtenerColeccion(prenda.coleccionId);
    const mainSection = item('section');
    mainSection.className = 'vista-prenda-detalle';

    const volver = item('button');
    volver.textContent = 'Volver al catálogo';
    volver.className = 'btn-volver';
    volver.addEventListener('click', () => this.render());

    const layout = item('div');
    layout.className = 'detalle-layout';

    const galeria = item('div');
    galeria.className = 'galeria';

    const img = item('img');
    img.src = prenda.imagenes[0];
    img.alt = prenda.nombre;
    galeria.append(img);

    const info = item('div');
    info.className = 'info-detalle';

    const h2 = item('h2');
    h2.textContent = prenda.nombre;

    const precio = item('p');
    precio.className = 'precio-grande';
    precio.textContent = `$${prenda.precioBase.toLocaleString()} MXN`;

    const pCodigo = item('p');
    pCodigo.textContent = `Código: ${prenda.id} | División: ${prenda.division} | Colección: ${coleccion?.nombre}`;

    const pDesc = item('p');
    pDesc.textContent = prenda.descripcion;

    const pInsp = item('p');
    pInsp.textContent = `Inspiración: ${prenda.inspiracion}`;

    const ulDetalles = item('ul');
    ulDetalles.className = 'atributos';

    const li1 = item('li');
    const str1 = item('strong');
    str1.textContent = 'Material: ';
    li1.append(str1, `${prenda.material}`);

    const li2 = item('li');
    const str2 = item('strong');
    str2.textContent = 'Color: ';
    li2.append(str2, `${prenda.color}`);

    const li3 = item('li');
    const str3 = item('strong');
    str3.textContent = 'Silueta: ';
    li3.append(str3, `${prenda.silueta}`);

    const li4 = item('li');
    const str4 = item('strong');
    str4.textContent = 'Disponibilidad: ';
    li4.append(str4, `${prenda.disponibilidad}`);

    ulDetalles.replaceChildren(li1, li2, li3, li4);

    Object.entries(prenda.detalles).forEach(([clave, valor]) => {
      if (typeof valor === 'string') {
        const li = item('li');
        const str = item('strong');
        const label = clave === 'tema' ? 'Temática' : clave;
        str.textContent = `${label}: `;
        li.append(str, `${valor}`);
        ulDetalles.append(li);
      }
    });

    const acciones = item('div');
    acciones.className = 'acciones-detalle';

    const btnFav = item('button');
    btnFav.className = 'btn-fav';

    const cliente = casa.perfilActivo;
    const esFav = cliente ? cliente.esFavorito(prenda.id) : false;
    btnFav.textContent = esFav ? 'Quitar de Favoritos' : 'Guardar en Favoritos';
    btnFav.className = esFav ? 'btn-fav is-fav btn-marco' : 'btn-fav btn-marco';

    btnFav.addEventListener('click', () => {
      if (!cliente) {
        alert('Selecciona un perfil en "Mi Maison" para guardar favoritos.');
        return;
      }
      if (cliente.esFavorito(prenda.id)) cliente.quitarFavorito(prenda.id);
      else cliente.agregarFavorito(prenda.id);

      EstadoAplicacion.guardar();
      btnFav.textContent = cliente.esFavorito(prenda.id) ? 'Quitar de Favoritos' : 'Guardar en Favoritos';
    });

    const btnAtelier = item('a');
    btnAtelier.href = `#/atelier/${prenda.id}`;
    btnAtelier.className = 'btn-secundario btn-marco';
    btnAtelier.textContent = 'Personalizar en Atelier';

    const btnCita = item('a');
    btnCita.href = `#/salon/${prenda.id}`;
    btnCita.className = 'btn-secundario btn-marco';
    btnCita.textContent = 'Solicitar Cita';

    acciones.append(btnFav, btnAtelier, btnCita);
    info.append(h2, precio, pCodigo, pDesc, pInsp, ulDetalles, acciones);

    layout.append(galeria, info);
    mainSection.append(volver, layout);
    this.contenedor.replaceChildren(mainSection);
  }
}