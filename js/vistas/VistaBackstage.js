import { EstadoAplicacion } from '../core/EstadoAplicacion.js';
import { Cliente } from '../modelo/cliente.js';
import { Coleccion } from '../modelo/coleccion.js';
import { Articulo, Evento, Tecnica } from '../modelo/editorial.js';
import { Encargo, ETAPAS_ENCARGO } from '../modelo/encargo.js';
import { Prenda } from '../modelo/prenda.js';
import { item } from '../utils.js';
import { CasaDeModas } from '../modelo/casaModas.js';


export class VistaBackstage {
  constructor(contenedor) {
    this.contenedor = contenedor;
    this.seccionActiva = 'dashboard';
  }

  render() {
    const casa = EstadoAplicacion.casa;
    const layout = item('div');
    layout.className = 'admin-layout';

    const sidebar = item('aside');
    sidebar.className = 'admin-sidebar';
    
    const h2 = item('h2');
    h2.textContent = 'Backstage';
    sidebar.append(h2);

    const botones = [
      { id: 'dashboard', txt: 'Dashboard' },
      { id: 'prendas', txt: 'Diseños' },
      { id: 'colecciones', txt: 'Colecciones' },
      { id: 'clientes', txt: 'Clientes' },
      { id: 'citas', txt: 'Citas' },
      { id: 'encargos', txt: 'Encargos' },
      { id: 'contenido', txt: 'Contenido' }

    ];

    botones.forEach(b => {
      const btn = item('button');
      btn.textContent = b.txt;
      btn.className = this.seccionActiva === b.id ? 'active' : '';
      btn.addEventListener('click', () => {
        this.seccionActiva = b.id;
        this.render();
      });
      sidebar.append(btn);
    });

    const btnVolver = item('button');
    btnVolver.className = 'btn-volver';
    btnVolver.textContent = 'Volver a la Maison';
    btnVolver.addEventListener('click', () => window.location.hash = '#/inicio');
    sidebar.append(btnVolver);

    const main = item('main');
    main.className = 'admin-main';

    layout.append(sidebar, main);
    this.contenedor.replaceChildren(layout);

    if (this.seccionActiva === 'dashboard') this.renderDashboard(main, casa);
    if (this.seccionActiva === 'prendas') this.renderPrendas(main, casa);
    if (this.seccionActiva === 'colecciones') this.renderColecciones(main, casa);
    if (this.seccionActiva === 'clientes') this.renderClientes(main, casa);
    if (this.seccionActiva === 'citas') this.renderCitas(main, casa);
    if (this.seccionActiva === 'encargos') this.renderEncargos(main, casa);
    if (this.seccionActiva === 'contenido') this.renderContenido(main, casa);
  }

  renderDashboard(container, casa) {
    const prendasActivas = casa.prendas.filter(p => p.activo).length;
    const coleccionesActivas = casa.colecciones.filter(c => c.activo).length;
    const citasPendientes = casa.citas.filter(c => c.estado === 'pendiente').length;
    const encargosProceso = casa.encargos.filter(e => !e.entregado).length;

    const h2 = item('h2');
    h2.textContent = 'Indicadores de la Casa';

    const grid = item('div');
    grid.className = 'admin-dashboard-grid';

    const stats = [
      { num: prendasActivas, label: 'Diseños Activos' },
      { num: coleccionesActivas, label: 'Colecciones Activas' },
      { num: citasPendientes, label: 'Citas Pendientes' },
      { num: encargosProceso, label: 'Encargos en Proceso' }
    ];

    stats.forEach(s => {
      const card = item('div');
      card.className = 'admin-card-stat';
      const h3 = item('h3');
      h3.textContent = s.num;
      const p = item('p');
      p.textContent = s.label;
      card.append(h3, p);
      grid.append(card);
    });

    const datosPanel = item('div');
    datosPanel.className = 'admin-datos-panel';

    const h3Datos = item('h3');
    h3Datos.textContent = 'Gestión de Datos';
    datosPanel.append(h3Datos);

    const pInfo = item('p');
    pInfo.textContent = 'Exporta el estado actual como respaldo, importa un archivo JSON o restablece los datos iniciales.';
    datosPanel.append(pInfo);

    const btns = item('div');
    btns.className = 'admin-datos-btns';

    const btnExport = item('button');
    btnExport.className = 'btn-info';
    btnExport.textContent = 'Exportar JSON';
    btnExport.addEventListener('click', () => this.exportarJSON(casa));
    btns.append(btnExport);

    const btnImport = item('button');
    btnImport.className = 'btn-primario';
    btnImport.textContent = 'Importar JSON';
    const fileInput = item('input');
    fileInput.type = 'file';
    fileInput.accept = '.json,application/json';
    fileInput.style.display = 'none';
    fileInput.addEventListener('change', (e) => this.importarJSON(e));
    btnImport.addEventListener('click', () => fileInput.click());
    btns.append(btnImport, fileInput);

    const btnReset = item('button');
    btnReset.className = 'btn-peligro';
    btnReset.textContent = 'Restablecer semillas';
    btnReset.addEventListener('click', () => {
      if (confirm('¿Restablecer todos los datos a las semillas iniciales? Se perderán los cambios locales.')) {
        localStorage.removeItem('maison-elegance-v1');
        location.reload();
      }
    });
    btns.append(btnReset);

    datosPanel.append(btns);

    container.replaceChildren(h2, grid, datosPanel);
  }

  exportarJSON(casa) {
    try {
      const data = {
        version: 2,
        fecha: new Date().toISOString(),
        casa: casa.toJSON()
      };
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `maison-elegance-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (error) {
      alert(`Error al exportar: ${error.message}`);
    }
  }

  async importarJSON(event) {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const casaData = parsed.casa ?? parsed;
      if (!casaData || !Array.isArray(casaData.prendas)) {
        throw new Error('El archivo no tiene el formato esperado de Maison Élégance.');
      }

      if (!confirm('¿Importar este respaldo? Se reemplazarán los datos actuales.')) {
        event.target.value = '';
        return;
      }
      const nuevaCasa = CasaDeModas.fromJSON(casaData);
      EstadoAplicacion.casa = nuevaCasa;
      EstadoAplicacion.guardar();
      alert('Datos importados correctamente.');
      this.render();
    } catch (error) {
      alert(`Error al importar: ${error.message}`);
    } finally {
      event.target.value = '';
    }
  }

  renderPrendas(container, casa) {
    if (!this.filtrosPrendas) this.filtrosPrendas = { q: '', division: '', estado: '' };
    const F = this.filtrosPrendas;

    const header = item('div');
    header.className = 'admin-header-seccion';

    const h2 = item('h2');
    h2.textContent = 'Gestión de Diseños';
    const btnNuevo = item('button');
    btnNuevo.textContent = '+ Nuevo Diseño';
    btnNuevo.className = 'btn-primario btn-sm';
    btnNuevo.addEventListener('click', () => this.mostrarFormularioPrenda(container, casa, null));
    header.append(h2, btnNuevo);

    // Contenedor que solo contendrá la tabla (se reemplaza al filtrar)
    const tablaWrap = item('div');
    tablaWrap.className = 'admin-tabla-wrap';

    const refrescarTabla = () => this.renderTablaPrendas(tablaWrap, casa);

    // ── Barra de filtros (se construye UNA vez) ──
    const filtros = item('div');
    filtros.className = 'admin-filtros';

    const inputQ = item('input');
    inputQ.type = 'search';
    inputQ.placeholder = 'Buscar por nombre o código…';
    inputQ.value = F.q;
    inputQ.addEventListener('input', (e) => {
      F.q = e.target.value;
      refrescarTabla();
    });

    const selDiv = item('select');
    ['', 'gala', 'novia', 'xv'].forEach(v => {
      const opt = item('option');
      opt.value = v;
      opt.textContent = v === '' ? 'Todas las divisiones' : v;
      opt.selected = F.division === v;
      selDiv.append(opt);
    });
    selDiv.addEventListener('change', (e) => {
      F.division = e.target.value;
      refrescarTabla();
    });

    const selEst = item('select');
    [['', 'Todos'], ['1', 'Activos'], ['0', 'Inactivos']].forEach(([v, txt]) => {
      const opt = item('option');
      opt.value = v;
      opt.textContent = txt;
      opt.selected = F.estado === v;
      selEst.append(opt);
    });
    selEst.addEventListener('change', (e) => {
      F.estado = e.target.value;
      refrescarTabla();
    });

    filtros.append(inputQ, selDiv, selEst);

    container.replaceChildren(header, filtros, tablaWrap);
    refrescarTabla();
  }

  renderTablaPrendas(wrap, casa) {
    const F = this.filtrosPrendas;

    // Filtrado
    let lista = casa.prendas;
    if (F.q) {
      const q = F.q.toLowerCase();
      lista = lista.filter(p => p.nombre.toLowerCase().includes(q) || p.id.toLowerCase().includes(q));
    }
    if (F.division) lista = lista.filter(p => p.division === F.division);
    if (F.estado !== '') lista = lista.filter(p => String(p.activo ? 1 : 0) === F.estado);

    // Tabla
    const table = item('table');
    table.className = 'tabla-admin';
    const thead = item('thead'); const trHead = item('tr');
    ['Código', 'Nombre', 'División', 'Colección', 'Precio', 'Estado', 'Acciones'].forEach(txt => {
      const th = item('th'); th.textContent = txt; trHead.append(th);
    });
    thead.append(trHead);

    const tbody = item('tbody');
    if (lista.length === 0) {
      const tr = item('tr');
      const td = item('td');
      td.colSpan = 7;
      td.textContent = 'Sin resultados con esos filtros.';
      td.style.textAlign = 'center';
      td.style.padding = '1.5rem';
      td.style.color = '#777';
      tr.append(td);
      tbody.append(tr);
    } else {
      lista.forEach(p => {
        const col = casa.obtenerColeccion(p.coleccionId);
        const tr = item('tr');
        const tdId = item('td'); tdId.textContent = p.id;
        const tdNom = item('td'); tdNom.textContent = p.nombre;
        const tdDiv = item('td'); tdDiv.textContent = p.division; tdDiv.className = 'texto-capitalize';
        const tdCol = item('td'); tdCol.textContent = col ? col.nombre : 'N/A';
        const tdPre = item('td'); tdPre.textContent = `$${p.precioBase.toLocaleString()}`;
        const tdEst = item('td');
        const span = item('span');
        span.textContent = p.activo ? 'Activo' : 'Inactivo';
        span.className = p.activo ? 'status-activo' : 'status-inactivo';
        tdEst.append(span);

        const tdAcc = item('td');
        const btnEditar = item('button'); btnEditar.className = 'btn-exito btn-sm'; btnEditar.textContent = 'Editar';
        btnEditar.addEventListener('click', () => this.mostrarFormularioPrenda(wrap.parentElement, casa, p.id));
        const btnToggle = item('button');
        btnToggle.className = p.activo ? 'btn-peligro btn-sm' : 'btn-info btn-sm';
        btnToggle.textContent = p.activo ? 'Desactivar' : 'Activar';
        btnToggle.style.marginLeft = '5px';
        btnToggle.addEventListener('click', () => {
          if (confirm(`¿Seguro que deseas ${p.activo ? 'desactivar' : 'activar'} este diseño?`)) {
            p.activo = !p.activo;
            EstadoAplicacion.guardar();
            this.renderTablaPrendas(wrap, casa);   // solo refresca la tabla
          }
        });
        tdAcc.append(btnEditar, btnToggle);

        tr.append(tdId, tdNom, tdDiv, tdCol, tdPre, tdEst, tdAcc);
        tbody.append(tr);
      });
    }

    table.append(thead, tbody);
    wrap.replaceChildren(table);
  }

  mostrarFormularioPrenda(container, casa, idPrenda) {
    const esEdicion = idPrenda !== null;
    const prenda = esEdicion ? casa.obtenerPrenda(idPrenda) : null;

    const form = item('form');
    form.className = 'form-admin';
    
    const h2 = item('h2');
    h2.textContent = esEdicion ? 'Editar Diseño' : 'Nuevo Diseño';
    form.append(h2);

    const crearCampo = (labelTxt, inputElement) => {
      const div = item('div'); div.className = 'campo';
      const lbl = item('label'); lbl.textContent = labelTxt;
      div.append(lbl, inputElement);
      return div;
    };

    const inputId = item('input'); inputId.name = 'id'; inputId.required = true; inputId.value = prenda ? prenda.id : '';
    if (esEdicion) inputId.readOnly = true;
    form.append(crearCampo('Código', inputId));

    const inputNom = item('input'); inputNom.name = 'nombre'; inputNom.required = true; inputNom.value = prenda ? prenda.nombre : '';
    form.append(crearCampo('Nombre', inputNom));

    const selectDiv = item('select'); selectDiv.name = 'division'; selectDiv.required = true;
    ['gala', 'novia', 'xv'].forEach(d => {
      const opt = item('option'); opt.value = d; opt.textContent = d; opt.selected = prenda?.division === d;
      selectDiv.append(opt);
    });
    form.append(crearCampo('División', selectDiv));

    const selectCol = item('select'); selectCol.name = 'coleccionId'; selectCol.required = true;
    casa.colecciones.forEach(c => {
      const opt = item('option'); opt.value = c.id; opt.textContent = `${c.nombre} (${c.division})`; opt.selected = prenda?.coleccionId === c.id;
      selectCol.append(opt);
    });
    form.append(crearCampo('Colección', selectCol));

    const inputPre = item('input'); inputPre.type = 'number'; inputPre.name = 'precioBase'; inputPre.required = true; inputPre.min = 1; inputPre.value = prenda ? prenda.precioBase : '';
    form.append(crearCampo('Precio Base (MXN)', inputPre));

    const inputCat = item('input'); inputCat.name = 'categoria'; inputCat.required = true; inputCat.value = prenda ? prenda.categoria : '';
    form.append(crearCampo('Categoría', inputCat));

    const inputMat = item('input'); inputMat.name = 'material'; inputMat.required = true; inputMat.value = prenda ? prenda.material : '';
    form.append(crearCampo('Material', inputMat));

    const inputCol = item('input'); inputCol.name = 'color'; inputCol.required = true; inputCol.value = prenda ? prenda.color : '';
    form.append(crearCampo('Color', inputCol));

    const inputSil = item('input'); inputSil.name = 'silueta'; inputSil.required = true; inputSil.value = prenda ? prenda.silueta : '';
    form.append(crearCampo('Silueta', inputSil));

    const btnDiv = item('div');
    btnDiv.className = 'form-botones';
    
    const btnGuardar = item('button'); btnGuardar.type = 'submit'; btnGuardar.className = 'btn-primario'; btnGuardar.textContent = 'Guardar';
    const btnCancelar = item('button'); btnCancelar.type = 'button'; btnCancelar.className = 'btn-cancelar'; btnCancelar.textContent = 'Cancelar';
    btnCancelar.addEventListener('click', () => this.renderPrendas(container, casa));
    
    btnDiv.append(btnGuardar, btnCancelar);
    form.append(btnDiv);

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const formData = new FormData(form);
      
      try {
        const division = formData.get('division');
        const coleccionId = formData.get('coleccionId');
        const coleccion = casa.obtenerColeccion(coleccionId);

        if (coleccion.division !== division) {
          throw new Error('La colección seleccionada no pertenece a la división.');
        }

        if (esEdicion) {
          prenda.nombre = formData.get('nombre');
          prenda.categoria = formData.get('categoria');
          prenda.precioBase = Number(formData.get('precioBase'));
          prenda.material = formData.get('material');
          prenda.color = formData.get('color');
          prenda.silueta = formData.get('silueta');
          prenda.coleccionId = formData.get('coleccionId');
          prenda.division = formData.get('division');
        } else {
          const nuevaPrenda = new Prenda({
            id: formData.get('id'),
            nombre: formData.get('nombre'),
            division: division,
            categoria: formData.get('categoria'),
            coleccionId: coleccionId,
            descripcion: 'Descripción pendiente',
            inspiracion: 'Inspiración pendiente',
            material: formData.get('material'),
            color: formData.get('color'),
            silueta: formData.get('silueta'),
            precioBase: Number(formData.get('precioBase')),
            imagenes: ['recursos/imagenes/vestidos/placeholder.jpg', 'recursos/imagenes/vestidos/placeholder.jpg'],
            disponibilidad: 'Disponible',
            activo: true,
            detalles: {}
          });
          casa.agregarPrenda(nuevaPrenda);
        }

        EstadoAplicacion.guardar();
        alert('Diseño guardado exitosamente.');
        this.renderPrendas(container, casa);
      } catch (error) {
        alert(`Error: ${error.message}`);
      }
    });

    container.replaceChildren(form);
  }

  renderColecciones(container, casa) {
    const header = item('div');
    header.className = 'admin-header-seccion';
    const h2 = item('h2'); h2.textContent = 'Gestión de Colecciones';
    const btnNuevo = item('button'); btnNuevo.textContent = '+ Nueva Colección'; btnNuevo.className = 'btn-primario btn-sm';
    btnNuevo.addEventListener('click', () => this.mostrarFormularioColeccion(container, casa, null));
    header.append(h2, btnNuevo);

    const table = item('table');
    table.className = 'tabla-admin';
    const thead = item('thead');
    const trHead = item('tr');
    ['ID', 'Nombre', 'División', 'Temporada / Año', 'Estado', 'Acciones'].forEach(t => {
      const th = item('th'); th.textContent = t; trHead.append(th);
    });
    thead.append(trHead);

    const tbody = item('tbody');
    casa.colecciones.forEach(c => {
      const tr = item('tr');
      const tdId = item('td'); tdId.textContent = c.id;
      const tdNom = item('td'); tdNom.textContent = c.nombre;
      const tdDiv = item('td'); tdDiv.textContent = c.division; tdDiv.className = 'texto-capitalize';
      const tdTemp = item('td'); tdTemp.textContent = `${c.temporada} ${c.anio}`;
      
      const tdEst = item('td');
      const spanEst = item('span'); spanEst.textContent = c.activo ? 'Activa' : 'Inactiva';
      spanEst.className = c.activo ? 'status-activo' : 'status-inactivo';
      tdEst.append(spanEst);

      const tdAcc = item('td');
      const btnEditar = item('button'); btnEditar.className = 'btn-exito btn-sm'; btnEditar.textContent = 'Editar';
      btnEditar.addEventListener('click', () => this.mostrarFormularioColeccion(container, casa, c.id));

      const btnToggle = item('button'); btnToggle.className = c.activo ? 'btn-peligro btn-sm' : 'btn-info btn-sm';
      btnToggle.textContent = c.activo ? 'Desactivar' : 'Activar';
      btnToggle.style.marginLeft = '5px';
      btnToggle.addEventListener('click', () => {
        if (c.activo) {
          const tienePrendasActivas = casa.prendas.some(p => p.coleccionId === c.id && p.activo);
          if (tienePrendasActivas) return alert('No puedes desactivar esta colección porque tiene prendas activas.');
        }
        c.activo = !c.activo;
        EstadoAplicacion.guardar();
        this.renderColecciones(container, casa);
      });

      const btnBorrar = item('button'); btnBorrar.className = 'btn-peligro btn-sm'; btnBorrar.textContent = 'Borrar';
      btnBorrar.style.marginLeft = '5px';
      btnBorrar.addEventListener('click', () => {
        const tienePrendas = casa.prendas.some(p => p.coleccionId === c.id);
        if (tienePrendas) return alert('No puedes borrar esta colección porque tiene prendas asociadas.');
        if (confirm('¿Seguro que deseas borrar esta colección permanentemente?')) {
          casa.eliminarColeccion(c.id);
          EstadoAplicacion.guardar();
          this.renderColecciones(container, casa);
        }
      });

      tdAcc.append(btnEditar, btnToggle, btnBorrar);
      tr.append(tdId, tdNom, tdDiv, tdTemp, tdEst, tdAcc);
      tbody.append(tr);
    });

    table.append(thead, tbody);
    container.replaceChildren(header, table);
  }

  mostrarFormularioColeccion(container, casa, idCol) {
    const esEdicion = idCol !== null;
    const col = esEdicion ? casa.obtenerColeccion(idCol) : null;

    const form = item('form');
    form.className = 'form-admin';
    
    const h2 = item('h2'); h2.textContent = esEdicion ? 'Editar Colección' : 'Nueva Colección';
    form.append(h2);

    const crearCampo = (labelTxt, inputElement) => {
      const div = item('div'); div.className = 'campo';
      const lbl = item('label'); lbl.textContent = labelTxt;
      div.append(lbl, inputElement);
      return div;
    };

    const inputId = item('input'); inputId.name = 'id'; inputId.required = true; inputId.value = col ? col.id : '';
    if (esEdicion) inputId.readOnly = true;
    form.append(crearCampo('ID (Ej: col-gala-3)', inputId));

    const inputNom = item('input'); inputNom.name = 'nombre'; inputNom.required = true; inputNom.value = col ? col.nombre : '';
    form.append(crearCampo('Nombre', inputNom));

    const selectDiv = item('select'); selectDiv.name = 'division'; selectDiv.required = true;
    if (esEdicion) selectDiv.disabled = true;
    ['gala', 'novia', 'xv'].forEach(d => {
      const opt = item('option'); opt.value = d; opt.textContent = d; opt.selected = col?.division === d;
      selectDiv.append(opt);
    });
    form.append(crearCampo('División', selectDiv));

    const inputTemp = item('input'); inputTemp.name = 'temporada'; inputTemp.required = true; inputTemp.value = col ? col.temporada : '';
    form.append(crearCampo('Temporada', inputTemp));

    const inputAnio = item('input'); inputAnio.type = 'number'; inputAnio.name = 'anio'; inputAnio.required = true; inputAnio.min = 1900; inputAnio.max = 2100; inputAnio.value = col ? col.anio : 2026;
    form.append(crearCampo('Año', inputAnio));

    const inputInsp = item('input'); inputInsp.name = 'inspiracion'; inputInsp.value = col ? col.inspiracion : '';
    form.append(crearCampo('Inspiración', inputInsp));

    const inputDesc = item('textarea'); inputDesc.name = 'descripcion'; inputDesc.rows = 3; inputDesc.value = col ? col.descripcion : '';
    form.append(crearCampo('Descripción', inputDesc));

    const btnDiv = item('div'); btnDiv.className = 'form-botones';
    const btnGuardar = item('button'); btnGuardar.type = 'submit'; btnGuardar.className = 'btn-primario'; btnGuardar.textContent = 'Guardar';
    const btnCancelar = item('button'); btnCancelar.type = 'button'; btnCancelar.className = 'btn-cancelar'; btnCancelar.textContent = 'Cancelar';
    btnCancelar.addEventListener('click', () => this.renderColecciones(container, casa));
    btnDiv.append(btnGuardar, btnCancelar);
    form.append(btnDiv);

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const formData = new FormData(form);
      try {
        if (esEdicion) {
          col.nombre = formData.get('nombre');
          col.temporada = formData.get('temporada');
          col.anio = Number(formData.get('anio'));
          col.inspiracion = formData.get('inspiracion');
          col.descripcion = formData.get('descripcion');
        } else {
          const nuevaCol = new Coleccion({
            id: formData.get('id'),
            nombre: formData.get('nombre'),
            division: formData.get('division'),
            temporada: formData.get('temporada'),
            anio: Number(formData.get('anio')),
            inspiracion: formData.get('inspiracion'),
            descripcion: formData.get('descripcion'),
            imagen: 'recursos/imagenes/vestidos/placeholder.jpg',
            activo: true
          });
          casa.agregarColeccion(nuevaCol);
        }
        EstadoAplicacion.guardar();
        alert('Colección guardada exitosamente.');
        this.renderColecciones(container, casa);
      } catch (error) {
        alert(`Error: ${error.message}`);
      }
    });

    container.replaceChildren(form);
  }

  renderClientes(container, casa) {
    const header = item('div'); header.className = 'admin-header-seccion';
    const h2 = item('h2'); h2.textContent = 'Gestión de Clientes';
    const btnNuevo = item('button'); btnNuevo.textContent = '+ Nuevo Cliente'; btnNuevo.className = 'btn-primario btn-sm';
    btnNuevo.addEventListener('click', () => this.mostrarFormularioCliente(container, casa, null));
    header.append(h2, btnNuevo);

    const table = item('table'); table.className = 'tabla-admin';
    const thead = item('thead'); const trHead = item('tr');
    ['ID', 'Nombre', 'Correo', 'Teléfono', 'Acciones'].forEach(t => {
      const th = item('th'); th.textContent = t; trHead.append(th);
    });
    thead.append(trHead);

    const tbody = item('tbody');
    casa.clientes.forEach(c => {
      const tr = item('tr');
      const tdId = item('td'); tdId.textContent = c.id;
      const tdNom = item('td'); tdNom.textContent = c.nombre;
      const tdCor = item('td'); tdCor.textContent = c.correo;
      const tdTel = item('td'); tdTel.textContent = c.telefono || '-';
      
      const tdAcc = item('td');
      const btnEditar = item('button'); btnEditar.className = 'btn-exito btn-sm'; btnEditar.textContent = 'Editar';
      btnEditar.addEventListener('click', () => this.mostrarFormularioCliente(container, casa, c.id));
      
      const btnBorrar = item('button'); btnBorrar.className = 'btn-peligro btn-sm'; btnBorrar.textContent = 'Borrar'; btnBorrar.style.marginLeft = '5px';
      btnBorrar.addEventListener('click', () => {
        const tieneCitas = casa.citas.some(cita => cita.clienteId === c.id);
        const tieneEncargos = casa.encargos.some(enc => enc.clienteId === c.id);
        if (tieneCitas || tieneEncargos) return alert('No puedes borrar a este cliente porque tiene historial.');
        if (confirm('¿Seguro que deseas borrar a este cliente permanentemente?')) {
          casa.eliminarCliente(c.id);
          EstadoAplicacion.guardar();
          this.renderClientes(container, casa);
        }
      });

      tdAcc.append(btnEditar, btnBorrar);
      tr.append(tdId, tdNom, tdCor, tdTel, tdAcc);
      tbody.append(tr);
    });

    table.append(thead, tbody);
    container.replaceChildren(header, table);
  }

  mostrarFormularioCliente(container, casa, idCli) {
    const esEdicion = idCli !== null;
    const cli = esEdicion ? casa.obtenerCliente(idCli) : null;

    const form = item('form'); form.className = 'form-admin';
    const h2 = item('h2'); h2.textContent = esEdicion ? 'Editar Cliente' : 'Nuevo Cliente';
    form.append(h2);

    const crearCampo = (labelTxt, inputElement) => {
      const div = item('div'); div.className = 'campo';
      const lbl = item('label'); lbl.textContent = labelTxt;
      div.append(lbl, inputElement);
      return div;
    };

    const inputId = item('input'); inputId.name = 'id'; inputId.required = true; inputId.value = cli ? cli.id : '';
    if (esEdicion) inputId.readOnly = true;
    form.append(crearCampo('ID (Ej: cli-luis)', inputId));

    const inputNom = item('input'); inputNom.name = 'nombre'; inputNom.required = true; inputNom.value = cli ? cli.nombre : '';
    form.append(crearCampo('Nombre Completo', inputNom));

    const inputCor = item('input'); inputCor.type = 'email'; inputCor.name = 'correo'; inputCor.required = true; inputCor.value = cli ? cli.correo : '';
    form.append(crearCampo('Correo Electrónico', inputCor));

    const inputTel = item('input'); inputTel.type = 'tel'; inputTel.name = 'telefono'; inputTel.value = cli ? cli.telefono : '';
    form.append(crearCampo('Teléfono', inputTel));

    const btnDiv = item('div'); btnDiv.className = 'form-botones';
    const btnGuardar = item('button'); btnGuardar.type = 'submit'; btnGuardar.className = 'btn-primario'; btnGuardar.textContent = 'Guardar';
    const btnCancelar = item('button'); btnCancelar.type = 'button'; btnCancelar.className = 'btn-cancelar'; btnCancelar.textContent = 'Cancelar';
    btnCancelar.addEventListener('click', () => this.renderClientes(container, casa));
    btnDiv.append(btnGuardar, btnCancelar);
    form.append(btnDiv);

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const formData = new FormData(form);
      try {
        const correo = formData.get('correo').trim().toLowerCase();
        const correoExistente = casa.clientes.some(c => c.correo === correo && c.id !== idCli);
        if (correoExistente) throw new Error('Ya existe un cliente con este correo.');

        if (esEdicion) {
          cli.nombre = formData.get('nombre');
          cli.correo = correo;
          cli.telefono = formData.get('telefono');
        } else {
          const nuevoCli = new Cliente({
            id: formData.get('id'),
            nombre: formData.get('nombre'),
            correo: correo,
            telefono: formData.get('telefono'),
            favoritos: []
          });
          casa.agregarCliente(nuevoCli);
        }
        EstadoAplicacion.guardar();
        alert('Cliente guardado exitosamente.');
        this.renderClientes(container, casa);
      } catch (error) {
        alert(`Error: ${error.message}`);
      }
    });

    container.replaceChildren(form);
  }
  
  renderCitas(container, casa) {
    if (!this.filtrosCitas) this.filtrosCitas = { q: '', estado: '' };
    const F = this.filtrosCitas;

    const h2 = item('h2');
    h2.textContent = 'Gestión de Citas';

    const tablaWrap = item('div');
    tablaWrap.className = 'admin-tabla-wrap';
    const refrescarTabla = () => this.renderTablaCitas(tablaWrap, casa);

    const filtros = item('div');
    filtros.className = 'admin-filtros';

    const inputQ = item('input');
    inputQ.type = 'search';
    inputQ.placeholder = 'Buscar por cliente, servicio o fecha…';
    inputQ.value = F.q;
    inputQ.addEventListener('input', (e) => {
      F.q = e.target.value;
      refrescarTabla();
    });

    const selEst = item('select');
    ['', 'pendiente', 'confirmada', 'cancelada', 'realizada'].forEach(v => {
      const opt = item('option');
      opt.value = v;
      opt.textContent = v === '' ? 'Todos los estados' : v;
      opt.selected = F.estado === v;
      selEst.append(opt);
    });
    selEst.addEventListener('change', (e) => {
      F.estado = e.target.value;
      refrescarTabla();
    });

    filtros.append(inputQ, selEst);

    container.replaceChildren(h2, filtros, tablaWrap);
    refrescarTabla();
  }
  renderTablaCitas(wrap, casa) {
    const F = this.filtrosCitas;

    // Filtrado
    let lista = [...casa.citas].sort((a, b) => new Date(b.fecha) - new Date(a.fecha));
    if (F.q) {
      const q = F.q.toLowerCase();
      lista = lista.filter(c => {
        const cli = casa.obtenerCliente(c.clienteId);
        const blob = `${cli ? cli.nombre : ''} ${c.servicio} ${c.fecha} ${c.hora}`.toLowerCase();
        return blob.includes(q);
      });
    }
    if (F.estado) lista = lista.filter(c => c.estado === F.estado);

    const table = item('table');
    table.className = 'tabla-admin';
    const thead = item('thead'); const trHead = item('tr');
    ['Fecha / Hora', 'Cliente', 'Servicio', 'Estado', 'Acciones'].forEach(txt => {
      const th = item('th'); th.textContent = txt; trHead.append(th);
    });
    thead.append(trHead);

    const tbody = item('tbody');
    if (lista.length === 0) {
      const tr = item('tr');
      const td = item('td');
      td.colSpan = 5;
      td.textContent = 'Sin citas con esos filtros.';
      td.style.textAlign = 'center';
      td.style.padding = '1.5rem';
      td.style.color = '#777';
      tr.append(td);
      tbody.append(tr);
    } else {
      lista.forEach(c => {
        const cliente = casa.obtenerCliente(c.clienteId);
        const yaPaso = new Date(`${c.fecha}T${c.hora}`) < new Date();

        const tr = item('tr');
        const tdFecha = item('td'); tdFecha.textContent = `${c.fecha} - ${c.hora}`;
        const tdCli = item('td'); tdCli.textContent = cliente ? cliente.nombre : 'Desconocido';
        const tdServ = item('td'); tdServ.textContent = c.servicio;

        const tdEst = item('td');
        const spanEst = item('span');
        spanEst.textContent = c.estado.toUpperCase();
        spanEst.className = `status-${c.estado}`;
        tdEst.append(spanEst);

        const tdAcc = item('td');
        if (c.estado === 'pendiente') {
          const btnConf = item('button'); btnConf.className = 'btn-exito btn-sm'; btnConf.textContent = 'Confirmar';
          btnConf.addEventListener('click', () => { c.confirmar(); EstadoAplicacion.guardar(); this.renderTablaCitas(wrap, casa); });
          tdAcc.append(btnConf);
        }
        if (c.activa) {
          const btnCanc = item('button'); btnCanc.className = 'btn-peligro btn-sm'; btnCanc.textContent = 'Cancelar'; btnCanc.style.marginLeft = '5px';
          btnCanc.addEventListener('click', () => {
            if (confirm('¿Cancelar cita?')) { c.cancelar(); EstadoAplicacion.guardar(); this.renderTablaCitas(wrap, casa); }
          });
          tdAcc.append(btnCanc);
        }
        if (c.estado === 'confirmada' && yaPaso) {
          const btnReal = item('button'); btnReal.className = 'btn-info btn-sm'; btnReal.textContent = 'Realizada'; btnReal.style.marginLeft = '5px';
          btnReal.addEventListener('click', () => { c.marcarRealizada(); EstadoAplicacion.guardar(); this.renderTablaCitas(wrap, casa); });
          tdAcc.append(btnReal);
        }

        tr.append(tdFecha, tdCli, tdServ, tdEst, tdAcc);
        tbody.append(tr);
      });
    }

    table.append(thead, tbody);
    wrap.replaceChildren(table);
  }


  renderEncargos(container, casa) {
    const h2 = item('h2'); h2.textContent = 'Gestión de Encargos';

    const cotizacionesDisponibles = casa.cotizaciones.filter(cot => 
      !casa.encargos.some(enc => enc.cotizacionId === cot.id)
    );

    const divCrear = item('div');
    divCrear.className = 'admin-crear-encargo';

    if (cotizacionesDisponibles.length > 0) {
      const h3 = item('h3'); h3.textContent = 'Crear Encargo desde Cotización';
      divCrear.append(h3);
      
      cotizacionesDisponibles.forEach(cot => {
        const cliente = casa.obtenerCliente(cot.clienteId);
        const btn = item('button');
        btn.className = 'btn-info';
        btn.textContent = `Generar Encargo (Cotización ${cot.id} de ${cliente.nombre})`;
        btn.style.display = 'block';
        btn.style.marginTop = '0.5rem';
        
        btn.addEventListener('click', () => {
          const fechaEst = prompt('Ingresa la fecha estimada (YYYY-MM-DD):', '2027-12-31');
          if (fechaEst) {
            try {
              const nuevoEncargo = new Encargo({ cotizacionId: cot.id, clienteId: cot.clienteId, fechaEstimada: fechaEst });
              casa.agregarEncargo(nuevoEncargo);
              EstadoAplicacion.guardar();
              alert('Encargo creado.');
              this.renderEncargos(container, casa);
            } catch (error) { alert(`Error: ${error.message}`); }
          }
        });
        divCrear.append(btn);
      });
    } else {
      const p = item('p'); p.textContent = 'No hay cotizaciones pendientes de encargo.';
      divCrear.append(p);
    }

    const table = item('table'); table.className = 'tabla-admin';
    const thead = item('thead'); const trHead = item('tr');
    ['ID Encargo', 'Cliente', 'Fecha Estimada', 'Progreso (8 etapas)', 'Acciones'].forEach(t => {
      const th = item('th'); th.textContent = t; trHead.append(th);
    });

    thead.append(trHead);

    const tbody = item('tbody');
    casa.encargos.forEach(e => {
      const cliente = casa.obtenerCliente(e.clienteId);
      const etapaActual = e.etapaActual ?? 'Finalizado';
      
      const tr = item('tr');
      const tdId = item('td'); tdId.textContent = e.id;
      const tdCli = item('td'); tdCli.textContent = cliente ? cliente.nombre : 'Desconocido';
      const tdFec = item('td'); tdFec.textContent = e.fechaEstimada;
      
      const tdProg = item('td');
      const progContainer = item('div'); progContainer.className = 'progress-container';
      const progBar = item('div'); progBar.className = 'progress-bar'; progBar.style.width = `${e.progreso}%`; progBar.textContent = `${e.progreso}%`;
      progContainer.append(progBar);
      const small = item('small'); small.textContent = `Etapa: ${etapaActual}`;
      tdProg.append(progContainer, small);

      const tdAcc = item('td');
      const btnDetalle = item('button');
      btnDetalle.className = 'btn-info btn-sm';
      btnDetalle.textContent = 'Ver detalles';
      btnDetalle.addEventListener('click', () => {
        this.mostrarDetalleEncargo(container, casa, e.id);
      });
      tdAcc.append(btnDetalle);

      if (!e.entregado) {
        const btnAvanzar = item('button');
        btnAvanzar.className = 'btn-exito btn-sm';
        btnAvanzar.textContent = 'Avanzar Etapa';
        btnAvanzar.addEventListener('click', () => {
          try { 
            e.avanzar(); EstadoAplicacion.guardar(); 
            this.renderEncargos(container, casa); 
          } catch (error) { alert(`Error: ${error.message}`); }
        });
        tdAcc.append(btnAvanzar);
      } else {
        const span = item('span');
        span.className = 'status-activo';
        span.textContent = 'Completado';
        tdAcc.append(span);
      }

      tr.append(tdId, tdCli, tdFec, tdProg, tdAcc);
      tbody.append(tr);
    });

    table.append(thead, tbody);
    container.replaceChildren(h2, divCrear, table);
  }

   mostrarDetalleEncargo(container, casa, idEncargo) {
    const enc = casa.encargos.find(e => e.id === idEncargo);
    if (!enc) return;

    const cliente = casa.obtenerCliente(enc.clienteId);
    const cot = casa.cotizaciones.find(c => c.id === enc.cotizacionId);

    const detalle = item('div');
    detalle.className = 'detalle-encargo-admin';

    const volver = item('button');
    volver.textContent = '← Volver a Encargos';
    volver.className = 'btn-volver';
    volver.addEventListener('click', () => this.renderEncargos(container, casa));
    detalle.append(volver);

    const h2 = item('h2');
    h2.textContent = `Detalle del Encargo ${enc.id}`;
    detalle.append(h2);

    const h3Info = item('h3');
    h3Info.textContent = 'Información general';
    detalle.append(h3Info);

    const pCliente = item('p');
    const sCli = item('strong'); sCli.textContent = 'Cliente: ';
    pCliente.append(sCli, cliente ? `${cliente.nombre} (${cliente.correo})` : 'Desconocido');
    detalle.append(pCliente);

    const pFecha = item('p');
    const sFec = item('strong'); sFec.textContent = 'Fecha estimada de entrega: ';
    pFecha.append(sFec, enc.fechaEstimada);
    detalle.append(pFecha);

    const pEstado = item('p');
    const sEst = item('strong'); sEst.textContent = 'Estado: ';
    pEstado.append(sEst, enc.entregado
      ? 'Completado'
      : `En proceso — Etapa actual: ${enc.etapaActual}`);
    detalle.append(pEstado);

    const h3Prog = item('h3');
    h3Prog.textContent = `Progreso (${enc.completadas}/${ETAPAS_ENCARGO.length} etapas)`;
    detalle.append(h3Prog);

    const progressContainer = item('div');
    progressContainer.className = 'progress-container';
    const progressBar = item('div');
    progressBar.className = 'progress-bar';
    progressBar.style.width = `${enc.progreso}%`;
    progressBar.textContent = `${enc.progreso}%`;
    progressContainer.append(progressBar);
    detalle.append(progressContainer);

    const ulEtapas = item('ul');
    ulEtapas.className = 'etapas-encargo-admin';
    ETAPAS_ENCARGO.forEach((etapa, idx) => {
      const li = item('li');
      let clase = 'etapa-pendiente';
      if (idx < enc.completadas) clase = 'etapa-completada';
      else if (idx === enc.completadas) clase = 'etapa-actual';
      li.className = clase;
      li.textContent = `${idx + 1}. ${etapa}`;
      ulEtapas.append(li);
    });
    detalle.append(ulEtapas);

    const h3Cot = item('h3');
    h3Cot.textContent = 'Cotización asociada';
    detalle.append(h3Cot);

    if (cot) {
      const pCotFolio = item('p');
      const sFolio = item('strong'); sFolio.textContent = 'Folio: ';
      pCotFolio.append(sFolio, `${cot.id} — Total: $${cot.totalMXN.toLocaleString()} MXN`);
      detalle.append(pCotFolio);

      const config = cot.configuracion;
      const pConfig = item('p');
      const sConfig = item('strong'); sConfig.textContent = 'Diseño: ';
      pConfig.append(sConfig,
        `${config.tipo} · ${config.silueta || '—'} · ${config.tejido || '—'} · ${config.color || '—'}`);
      detalle.append(pConfig);

      if (config.detalles.length > 0) {
        const pDet = item('p');
        const sDet = item('strong'); sDet.textContent = 'Complementos: ';
        pDet.append(sDet, config.detalles.join(', '));
        detalle.append(pDet);
      }

      if (config.medidas) {
        const m = config.medidas;
        const pMed = item('p');
        const sMed = item('strong'); sMed.textContent = 'Medidas: ';
        pMed.append(sMed,
          `Busto ${m.busto}cm · Cintura ${m.cintura}cm · Cadera ${m.cadera}cm · Estatura ${m.estatura}cm`);
        detalle.append(pMed);
      }

      if (config.prendaBaseId) {
        const prenda = casa.obtenerPrenda(config.prendaBaseId);
        if (prenda) {
          const pPrenda = item('p');
          const sPrenda = item('strong'); sPrenda.textContent = 'Basada en: ';
          pPrenda.append(sPrenda, `${prenda.nombre} (${prenda.id})`);
          detalle.append(pPrenda);
        }
      }
    } else {
      const pCot = item('p');
      const sCot = item('strong'); sCot.textContent = 'Folio: ';
      pCot.append(sCot, `${enc.cotizacionId} (no encontrada)`);
      detalle.append(pCot);
    }
    const h3Hist = item('h3');
    h3Hist.textContent = 'Historial de avances';
    detalle.append(h3Hist);

    if (enc.historial.length === 0) {
      const p = item('p');
      p.textContent = 'Aún no hay avances registrados.';
      detalle.append(p);
    } else {
      const ulHist = item('ul');
      ulHist.className = 'historial-encargo-admin';
      enc.historial.forEach(h => {
        const li = item('li');
        const strong = item('strong');
        strong.textContent = `${h.etapa}: `;
        li.append(strong, new Date(h.fecha).toLocaleString('es-MX'));
        ulHist.append(li);
      });
      detalle.append(ulHist);
    }

    container.replaceChildren(detalle);
  }

  renderContenido(container, casa) {
    if (!this.subSeccion) this.subSeccion = 'tecnicas';

    const header = item('div');
    header.className = 'admin-header-seccion';

    const h2 = item('h2');
    h2.textContent = 'Gestión de Contenido';

    const tabs = item('div');
    tabs.className = 'admin-tabs';
    [
      { id: 'tecnicas', txt: 'Técnicas' },
      { id: 'eventos', txt: 'Eventos' },
      { id: 'articulos', txt: 'Artículos' }
    ].forEach(t => {
      const btn = item('button');
      btn.textContent = t.txt;
      btn.className = 'tab-btn' + (this.subSeccion === t.id ? ' activo' : '');
      btn.addEventListener('click', () => {
        this.subSeccion = t.id;
        this.renderContenido(container, casa);
      });
      tabs.append(btn);
    });

    header.append(h2, tabs);

    const body = item('div');
    if (this.subSeccion === 'tecnicas') this.renderTecnicasAdmin(body, casa);
    if (this.subSeccion === 'eventos') this.renderEventosAdmin(body, casa);
    if (this.subSeccion === 'articulos') this.renderArticulosAdmin(body, casa);

    container.replaceChildren(header, body);
  }

  renderTecnicasAdmin(container, casa) {
    const barra = item('div');
    barra.className = 'admin-barra';

    const btnNuevo = item('button');
    btnNuevo.textContent = '+ Nueva Técnica';
    btnNuevo.className = 'btn-primario btn-sm';
    btnNuevo.addEventListener('click', () => this.mostrarFormularioTecnica(container, casa, null));
    barra.append(btnNuevo);

    const table = item('table');
    table.className = 'tabla-admin';
    const thead = item('thead');
    const trHead = item('tr');
    ['ID', 'Nombre', 'Categoría', 'Descripción', 'Acciones'].forEach(txt => {
      const th = item('th'); th.textContent = txt; trHead.append(th);
    });
    thead.append(trHead);

    const tbody = item('tbody');
    casa.tecnicas.forEach(t => {
      const tr = item('tr');
      const tdId = item('td'); tdId.textContent = t.id;
      const tdNom = item('td'); tdNom.textContent = t.nombre;
      const tdCat = item('td'); tdCat.textContent = t.categoria || '—';
      const tdDesc = item('td'); tdDesc.textContent = t.descripcion;

      const tdAcc = item('td');
      const btnEdit = item('button');
      btnEdit.className = 'btn-exito btn-sm';
      btnEdit.textContent = 'Editar';
      btnEdit.addEventListener('click', () => this.mostrarFormularioTecnica(container, casa, t.id));

      const btnBorr = item('button');
      btnBorr.className = 'btn-peligro btn-sm';
      btnBorr.textContent = 'Borrar';
      btnBorr.style.marginLeft = '5px';
      btnBorr.addEventListener('click', () => {
        if (confirm(`¿Borrar la técnica "${t.nombre}"?`)) {
          casa.eliminarTecnica(t.id);
          EstadoAplicacion.guardar();
          this.renderTecnicasAdmin(container, casa);
        }
      });
      tdAcc.append(btnEdit, btnBorr);

      tr.append(tdId, tdNom, tdCat, tdDesc, tdAcc);
      tbody.append(tr);
    });

    table.append(thead, tbody);
    container.replaceChildren(barra, table);
  }

  mostrarFormularioTecnica(container, casa, idTec) {
    const esEdicion = idTec !== null;
    const t = esEdicion ? casa.obtenerTecnica(idTec) : null;

    const form = item('form');
    form.className = 'form-admin';

    const h2 = item('h2');
    h2.textContent = esEdicion ? `Editar Técnica: ${t.nombre}` : 'Nueva Técnica';
    form.append(h2);

    const crearCampo = (labelTxt, input) => {
      const div = item('div'); div.className = 'campo';
      const lbl = item('label'); lbl.textContent = labelTxt;
      div.append(lbl, input);
      return div;
    };

    const inputId = item('input');
    inputId.name = 'id'; inputId.required = true; inputId.value = t ? t.id : '';
    if (esEdicion) inputId.readOnly = true;
    form.append(crearCampo('ID (Ej: tec-7)', inputId));

    const inputNom = item('input');
    inputNom.name = 'nombre'; inputNom.required = true; inputNom.value = t ? t.nombre : '';
    form.append(crearCampo('Nombre', inputNom));

    const inputCat = item('input');
    inputCat.name = 'categoria'; inputCat.value = t ? t.categoria : '';
    form.append(crearCampo('Categoría', inputCat));

    const inputImg = item('input');
    inputImg.name = 'imagen'; inputImg.value = t ? t.imagen : 'recursos/imagenes/articulos/placeholder.jpg';
    form.append(crearCampo('Ruta de imagen', inputImg));

    const inputDesc = item('textarea');
    inputDesc.name = 'descripcion'; inputDesc.rows = 3; inputDesc.value = t ? t.descripcion : '';
    form.append(crearCampo('Descripción', inputDesc));

    const btnDiv = item('div'); btnDiv.className = 'form-botones';
    const btnGuardar = item('button'); 
    btnGuardar.type = 'submit'; 
    btnGuardar.className = 'btn-primario';
     btnGuardar.textContent = 'Guardar';
    const btnCancelar = item('button'); 
    btnCancelar.type = 'button'; 
    btnCancelar.className = 'btn-cancelar'; 
    btnCancelar.textContent = 'Cancelar';
    btnCancelar.addEventListener('click', () => this.renderTecnicasAdmin(container, casa));
    btnDiv.append(btnGuardar, btnCancelar);
    form.append(btnDiv);

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(form);
      try {
        if (esEdicion) {
          t.nombre = fd.get('nombre');
          t.categoria = fd.get('categoria');
          t.imagen = fd.get('imagen');
          t.descripcion = fd.get('descripcion');
        } else {
          const nueva = new Tecnica({
            id: fd.get('id'),
            nombre: fd.get('nombre'),
            categoria: fd.get('categoria'),
            imagen: fd.get('imagen'),
            descripcion: fd.get('descripcion')
          });
          casa.agregarTecnica(nueva);
        }
        EstadoAplicacion.guardar();
        alert('Técnica guardada.');
        this.renderTecnicasAdmin(container, casa);
      } catch (error) {
        alert(`Error: ${error.message}`);
      }
    });

    container.replaceChildren(form);
  }

  // ── EVENTOS ──
  renderEventosAdmin(container, casa) {
    const barra = item('div'); barra.className = 'admin-barra';
    const btnNuevo = item('button'); btnNuevo.textContent = '+ Nuevo Evento'; btnNuevo.className = 'btn-primario btn-sm';
    btnNuevo.addEventListener('click', () => this.mostrarFormularioEvento(container, casa, null));
    barra.append(btnNuevo);

    const table = item('table'); table.className = 'tabla-admin';
    const thead = item('thead'); const trHead = item('tr');
    ['ID', 'Título', 'Fecha', 'Lugar', 'Estado', 'Acciones'].forEach(txt => {
      const th = item('th'); th.textContent = txt; trHead.append(th);
    });
    thead.append(trHead);

    const tbody = item('tbody');
    casa.eventos.forEach(ev => {
      const tr = item('tr');
      const tdId = item('td'); tdId.textContent = ev.id;
      const tdTit = item('td'); tdTit.textContent = ev.titulo;
      const tdFec = item('td'); tdFec.textContent = ev.fecha;
      const tdLug = item('td'); tdLug.textContent = ev.lugar;
      const tdEst = item('td');
      const span = item('span');
      span.textContent = ev.esPasado ? 'Realizado' : 'Próximo';
      span.className = ev.esPasado ? 'status-realizada' : 'status-confirmada';
      tdEst.append(span);

      const tdAcc = item('td');
      const btnEdit = item('button'); btnEdit.className = 'btn-exito btn-sm'; btnEdit.textContent = 'Editar';
      btnEdit.addEventListener('click', () => this.mostrarFormularioEvento(container, casa, ev.id));
      const btnBorr = item('button'); btnBorr.className = 'btn-peligro btn-sm'; btnBorr.textContent = 'Borrar'; btnBorr.style.marginLeft = '5px';
      btnBorr.addEventListener('click', () => {
        if (confirm(`¿Borrar el evento "${ev.titulo}"?`)) {
          casa.eliminarEvento(ev.id);
          EstadoAplicacion.guardar();
          this.renderEventosAdmin(container, casa);
        }
      });
      tdAcc.append(btnEdit, btnBorr);

      tr.append(tdId, tdTit, tdFec, tdLug, tdEst, tdAcc);
      tbody.append(tr);
    });

    table.append(thead, tbody);
    container.replaceChildren(barra, table);
  }

  mostrarFormularioEvento(container, casa, idEvt) {
    const esEdicion = idEvt !== null;
    const ev = esEdicion ? casa.obtenerEvento(idEvt) : null;

    const form = item('form'); form.className = 'form-admin';
    const h2 = item('h2');
    h2.textContent = esEdicion ? `Editar Evento: ${ev.titulo}` : 'Nuevo Evento';
    form.append(h2);

    const crearCampo = (labelTxt, input) => {
      const div = item('div'); div.className = 'campo';
      const lbl = item('label'); lbl.textContent = labelTxt;
      div.append(lbl, input);
      return div;
    };

    const inputId = item('input'); inputId.name = 'id'; inputId.required = true; inputId.value = ev ? ev.id : '';
    if (esEdicion) inputId.readOnly = true;
    form.append(crearCampo('ID (Ej: evt-5)', inputId));

    const inputTit = item('input'); inputTit.name = 'titulo'; inputTit.required = true; inputTit.value = ev ? ev.titulo : '';
    form.append(crearCampo('Título', inputTit));

    const inputFec = item('input'); inputFec.type = 'date'; inputFec.name = 'fecha'; inputFec.required = true; inputFec.value = ev ? ev.fecha : '';
    form.append(crearCampo('Fecha', inputFec));

    const inputLug = item('input'); inputLug.name = 'lugar'; inputLug.value = ev ? ev.lugar : '';
    form.append(crearCampo('Lugar', inputLug));

    const inputImg = item('input'); inputImg.name = 'imagen'; inputImg.value = ev ? ev.imagen : 'recursos/imagenes/articulos/placeholder.jpg';
    form.append(crearCampo('Ruta de imagen', inputImg));

    const inputDesc = item('textarea'); inputDesc.name = 'descripcion'; inputDesc.rows = 3; inputDesc.value = ev ? ev.descripcion : '';
    form.append(crearCampo('Descripción', inputDesc));

    const btnDiv = item('div'); btnDiv.className = 'form-botones';
    const btnGuardar = item('button'); btnGuardar.type = 'submit'; btnGuardar.className = 'btn-primario'; btnGuardar.textContent = 'Guardar';
    const btnCancelar = item('button'); btnCancelar.type = 'button'; btnCancelar.className = 'btn-cancelar'; btnCancelar.textContent = 'Cancelar';
    btnCancelar.addEventListener('click', () => this.renderEventosAdmin(container, casa));
    btnDiv.append(btnGuardar, btnCancelar);
    form.append(btnDiv);

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(form);
      try {
        if (esEdicion) {
          ev.titulo = fd.get('titulo');
          ev.fecha = fd.get('fecha');
          ev.lugar = fd.get('lugar');
          ev.imagen = fd.get('imagen');
          ev.descripcion = fd.get('descripcion');
        } else {
          const nuevo = new Evento({
            id: fd.get('id'),
            titulo: fd.get('titulo'),
            fecha: fd.get('fecha'),
            lugar: fd.get('lugar'),
            imagen: fd.get('imagen'),
            descripcion: fd.get('descripcion')
          });
          casa.agregarEvento(nuevo);
        }
        EstadoAplicacion.guardar();
        alert('Evento guardado.');
        this.renderEventosAdmin(container, casa);
      } catch (error) {
        alert(`Error: ${error.message}`);
      }
    });

    container.replaceChildren(form);
  }

  // ── ARTÍCULOS ──
  renderArticulosAdmin(container, casa) {
    const barra = item('div'); barra.className = 'admin-barra';
    const btnNuevo = item('button'); btnNuevo.textContent = '+ Nuevo Artículo'; btnNuevo.className = 'btn-primario btn-sm';
    btnNuevo.addEventListener('click', () => this.mostrarFormularioArticulo(container, casa, null));
    barra.append(btnNuevo);

    const table = item('table'); table.className = 'tabla-admin';
    const thead = item('thead'); const trHead = item('tr');
    ['ID', 'Título', 'Autor', 'Categoría', 'Fecha', 'Acciones'].forEach(txt => {
      const th = item('th'); th.textContent = txt; trHead.append(th);
    });
    thead.append(trHead);

    const tbody = item('tbody');
    casa.articulos.forEach(a => {
      const tr = item('tr');
      const tdId = item('td'); tdId.textContent = a.id;
      const tdTit = item('td'); tdTit.textContent = a.titulo;
      const tdAut = item('td'); tdAut.textContent = a.autor;
      const tdCat = item('td'); tdCat.textContent = a.categoria || '—';
      const tdFec = item('td'); tdFec.textContent = new Date(a.fecha).toLocaleDateString('es-MX');

      const tdAcc = item('td');
      const btnEdit = item('button'); btnEdit.className = 'btn-exito btn-sm'; btnEdit.textContent = 'Editar';
      btnEdit.addEventListener('click', () => this.mostrarFormularioArticulo(container, casa, a.id));
      const btnBorr = item('button'); btnBorr.className = 'btn-peligro btn-sm'; btnBorr.textContent = 'Borrar'; btnBorr.style.marginLeft = '5px';
      btnBorr.addEventListener('click', () => {
        if (confirm(`¿Borrar el artículo "${a.titulo}"?`)) {
          casa.eliminarArticulo(a.id);
          EstadoAplicacion.guardar();
          this.renderArticulosAdmin(container, casa);
        }
      });
      tdAcc.append(btnEdit, btnBorr);

      tr.append(tdId, tdTit, tdAut, tdCat, tdFec, tdAcc);
      tbody.append(tr);
    });

    table.append(thead, tbody);
    container.replaceChildren(barra, table);
  }

  mostrarFormularioArticulo(container, casa, idArt) {
    const esEdicion = idArt !== null;
    const a = esEdicion ? casa.obtenerArticulo(idArt) : null;

    const form = item('form'); form.className = 'form-admin';
    const h2 = item('h2');
    h2.textContent = esEdicion ? `Editar Artículo: ${a.titulo}` : 'Nuevo Artículo';
    form.append(h2);

    const crearCampo = (labelTxt, input) => {
      const div = item('div'); div.className = 'campo';
      const lbl = item('label'); lbl.textContent = labelTxt;
      div.append(lbl, input);
      return div;
    };

    const inputId = item('input'); inputId.name = 'id'; inputId.required = true; inputId.value = a ? a.id : '';
    if (esEdicion) inputId.readOnly = true;
    form.append(crearCampo('ID (Ej: art-7)', inputId));

    const inputTit = item('input'); inputTit.name = 'titulo'; inputTit.required = true; inputTit.value = a ? a.titulo : '';
    form.append(crearCampo('Título', inputTit));

    const inputAut = item('input'); inputAut.name = 'autor'; inputAut.value = a ? a.autor : '';
    form.append(crearCampo('Autor', inputAut));

    const inputCat = item('input'); inputCat.name = 'categoria'; inputCat.value = a ? a.categoria : '';
    form.append(crearCampo('Categoría', inputCat));

    const inputImg = item('input'); inputImg.name = 'imagen'; inputImg.value = a ? a.imagen : 'recursos/imagenes/articulos/placeholder.jpg';
    form.append(crearCampo('Ruta de imagen', inputImg));

    const inputFec = item('input'); inputFec.type = 'date'; inputFec.name = 'fecha'; inputFec.required = true;
    inputFec.value = a ? new Date(a.fecha).toISOString().slice(0, 10) : new Date().toISOString().slice(0, 10);
    form.append(crearCampo('Fecha', inputFec));

    const inputRes = item('textarea'); inputRes.name = 'resumen'; inputRes.rows = 2; inputRes.value = a ? a.resumen : '';
    form.append(crearCampo('Resumen', inputRes));

    const inputCont = item('textarea'); inputCont.name = 'contenido'; inputCont.rows = 4; inputCont.value = a ? a.contenido : '';
    form.append(crearCampo('Contenido', inputCont));

    const inputFuen = item('input'); inputFuen.name = 'fuente'; inputFuen.value = a && a.fuente ? a.fuente : '';
    form.append(crearCampo('Fuente (URL, opcional)', inputFuen));

    const btnDiv = item('div'); btnDiv.className = 'form-botones';
    const btnGuardar = item('button'); btnGuardar.type = 'submit'; btnGuardar.className = 'btn-primario'; btnGuardar.textContent = 'Guardar';
    const btnCancelar = item('button'); btnCancelar.type = 'button'; btnCancelar.className = 'btn-cancelar'; btnCancelar.textContent = 'Cancelar';
    btnCancelar.addEventListener('click', () => this.renderArticulosAdmin(container, casa));
    btnDiv.append(btnGuardar, btnCancelar);
    form.append(btnDiv);

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(form);
      try {
        if (esEdicion) {
          a.titulo = fd.get('titulo');
          a.autor = fd.get('autor');
          a.categoria = fd.get('categoria');
          a.imagen = fd.get('imagen');
          a.fecha = new Date(fd.get('fecha')).toISOString();
          a.resumen = fd.get('resumen');
          a.contenido = fd.get('contenido');
          a.fuente = fd.get('fuente') || null;
        } else {
          const nuevo = new Articulo({
            id: fd.get('id'),
            titulo: fd.get('titulo'),
            autor: fd.get('autor'),
            categoria: fd.get('categoria'),
            imagen: fd.get('imagen'),
            fecha: new Date(fd.get('fecha')).toISOString(),
            resumen: fd.get('resumen'),
            contenido: fd.get('contenido'),
            fuente: fd.get('fuente') || null
          });
          casa.agregarArticulo(nuevo);
        }
        EstadoAplicacion.guardar();
        alert('Artículo guardado.');
        this.renderArticulosAdmin(container, casa);
      } catch (error) {
        alert(`Error: ${error.message}`);
      }
    });

    container.replaceChildren(form);
  }
}