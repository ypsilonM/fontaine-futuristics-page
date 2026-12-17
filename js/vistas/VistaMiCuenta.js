import { EstadoAplicacion } from '../core/EstadoAplicacion.js';
import { item } from '../utils.js';
import { ETAPAS_ENCARGO } from '../modelo/encargo.js';

export class VistaMiCuenta {
  constructor(contenedor) {
    this.contenedor = contenedor;
    this.pestanaActiva = 'favoritos';
    this.detalleCotizacion = null;
    this.detalleEncargo = null;
  }

  render() {
    const casa = EstadoAplicacion.casa;
    const perfil = casa.perfilActivo;
    
    const section = item('section');
    section.className = 'vista-cuenta';
    
    const h2 = item('h2');
    h2.textContent = 'Mi Maison';

    const selectContainer = item('div');
    selectContainer.className = 'selector-perfil';
    
    const label = item('label');
    label.textContent = 'Perfil activo: ';
    
    const select = item('select');
    const defaultOpt = item('option'); 
    defaultOpt.value = ''; 
    defaultOpt.textContent = '— Selecciona un cliente —';
    select.append(defaultOpt);

    casa.clientes.forEach(c => {
      const opt = item('option');
      opt.value = c.id;
      opt.textContent = c.nombre;
      if (perfil && perfil.id === c.id) opt.selected = true;
      select.append(opt);
    });
    
    select.addEventListener('change', (e) => {
      const idSeleccionado = e.target.value || null;
      casa.perfilActivoId = idSeleccionado;
      EstadoAplicacion.guardar();
      this.detalleCotizacion = null;
      this.detalleEncargo = null;
      this.render();
    });

    label.append(select);
    selectContainer.append(label);
    section.append(h2, selectContainer);

    if (!perfil) {
      const p = item('p');
      p.textContent = 'Selecciona un perfil para ver sus favoritos, citas y encargos.';
      p.className = 'estado-vacio';
      section.append(p);
      this.contenedor.replaceChildren(section);
      return;
    }

    if (this.detalleCotizacion) {
      const cot = casa.cotizaciones.find(c => c.id === this.detalleCotizacion && c.clienteId === perfil.id);
      if (cot) {
        section.append(this.crearDetalleCotizacion(cot, casa, perfil));
        this.contenedor.replaceChildren(section);
        return;
      }
      this.detalleCotizacion = null;
    }

    if (this.detalleEncargo) {
      const enc = casa.encargos.find(e => e.id === this.detalleEncargo && e.clienteId === perfil.id);
      if (enc) {
        section.append(this.crearDetalleEncargo(enc, casa, perfil));
        this.contenedor.replaceChildren(section);
        return;
      }
      this.detalleEncargo = null;
    }
    
    const tabs = item('div');
      tabs.className = 'tabs-cuenta';

      const favoritosVisibles = perfil.favoritos
        .map(id => casa.obtenerPrenda(id))
        .filter(p => p && p.activo).length;

      const opcionesTabs = [
        { id: 'favoritos', texto: `Favoritos (${favoritosVisibles})` },
        { id: 'citas', texto: 'Citas' },
        { id: 'cotizaciones', texto: 'Cotizaciones' },
        { id: 'encargos', texto: 'Encargos' }
      ];

    opcionesTabs.forEach(tab => {
      const btn = item('button');
      btn.textContent = tab.texto;
      btn.className = this.pestanaActiva === tab.id ? 'tab-btn activo' : 'tab-btn';
      btn.addEventListener('click', () => {
        this.pestanaActiva = tab.id;
        this.render();
      });
      tabs.append(btn);
    });

    const contenido = item('div');
    contenido.className = 'tab-contenido';

    if (this.pestanaActiva === 'favoritos') this.renderFavoritos(contenido, casa, perfil);
    if (this.pestanaActiva === 'citas') this.renderCitas(contenido, casa, perfil);
    if (this.pestanaActiva === 'cotizaciones') this.renderCotizaciones(contenido, casa, perfil);
    if (this.pestanaActiva === 'encargos') this.renderEncargos(contenido, casa, perfil);

    section.append(tabs, contenido);
    this.contenedor.replaceChildren(section);
  }

    renderFavoritos(container, casa, perfil) {
    const activos = perfil.favoritos
      .map(id => casa.obtenerPrenda(id))
      .filter(p => p && p.activo);
      
    const contador = item('p');
    contador.className = 'contador-favoritos';
    contador.textContent = activos.length === 0
      ? 'Sin favoritos visibles.'
      : `${activos.length} favorito${activos.length === 1 ? '' : 's'} visible${activos.length === 1 ? '' : 's'}.`;
    container.append(contador);

    if (activos.length === 0) {
      const p = item('p');
      p.className = 'estado-vacio';
      p.textContent = 'No tienes favoritos guardados. ';
      const a = item('a');
      a.href = '#/catalogo';
      a.textContent = 'Explorar catálogo';
      a.className = 'enlace-dorado';
      p.append(a);
      container.append(p);
      return;
    }

    const ul = item('ul');
    ul.className = 'lista-simple';

    activos.forEach(p => {
      const li = item('li');

      const a = item('a');
      a.href = '#/catalogo';
      a.textContent = `${p.nombre} (${p.id})`;
      a.className = 'enlace-prenda';
      a.addEventListener('click', (e) => {
        e.preventDefault();
        EstadoAplicacion.prendaPendiente = p.id;
        window.location.hash = '#/catalogo';
      });

      const btnQuitar = item('button');
      btnQuitar.textContent = 'Quitar';
      btnQuitar.className = 'btn-peligro btn-sm';
      btnQuitar.addEventListener('click', () => {
        perfil.quitarFavorito(p.id);
        EstadoAplicacion.guardar();
        this.render();
      });

      li.append(a, btnQuitar);
      ul.append(li);
    });
    container.append(ul);
  }

  renderCitas(container, casa, perfil) {
    const citas = casa.citas.filter(c => c.clienteId === perfil.id);
    
    if (citas.length === 0) {
      const p = item('p');
      p.textContent = 'No tienes citas registradas. ';
      const a = item('a');
      a.href = '#/salon';
      a.textContent = 'Agendar una cita';
      a.className = 'enlace-dorado';
      p.append(a);
      container.append(p);
      return;
    }
    
    const ul = item('ul');
    ul.className = 'lista-simple';
    
    citas.forEach(c => {
      const li = item('li');
      li.className = 'item-cita';
      
      const divInfo = item('div');
      divInfo.className = 'info-detalle-lista';
      
      const strong = item('strong');
      strong.textContent = `${c.fecha} - ${c.hora}`;
      
      const spanServ = item('span');
      spanServ.textContent = ` | Servicio: ${c.servicio} | `;
      
      const spanEstado = item('span');
      spanEstado.className = `badge badge-${c.estado}`;
      spanEstado.textContent = c.estado;
      
      divInfo.append(strong, spanServ, spanEstado);
      
      if (c.prendaId) {
        const br = item('br');
        const small = item('small');
        small.textContent = `Referencia: ${c.prendaId}`;
        divInfo.append(br, small);
      }
      
      li.append(divInfo);

      if (c.activa) {
        const btnCancelar = item('button');
        btnCancelar.textContent = 'Cancelar Cita';
        btnCancelar.className = 'btn-peligro btn-sm';
        btnCancelar.addEventListener('click', () => {
          if (confirm('¿Estás seguro de que deseas cancelar esta cita?')) {
            c.cancelar();
            EstadoAplicacion.guardar();
            this.render();
          }
        });
        li.append(btnCancelar);
      }
      ul.append(li);
    });
    container.append(ul);
  }

  renderCotizaciones(container, casa, perfil) {
    const cots = casa.cotizaciones.filter(c => c.clienteId === perfil.id);
    
    if (cots.length === 0) {
      const p = item('p');
      p.textContent = 'No tienes cotizaciones guardadas.';
      p.className = 'estado-vacio';
      container.append(p);
      return;
    }
    
    const ul = item('ul');
    ul.className = 'lista-simple';
    
    cots.forEach(c => {
      const li = item('li');

      const divInfo = item('div');
      divInfo.className = 'info-detalle-lista';

      const strong = item('strong');
      strong.textContent = `Folio: ${c.id}`;

      const spanTotal = item('span');
      spanTotal.textContent = ` - Total: $${c.totalMXN.toLocaleString()} MXN`;

      const br = item('br');
      const small = item('small');
      small.textContent = `Fecha: ${new Date(c.fecha).toLocaleString('es-MX')}`;

      divInfo.append(strong, spanTotal, br, small);
      li.append(divInfo);

      const btnDetalle = item('button');
      btnDetalle.textContent = 'Ver detalles';
      btnDetalle.className = 'btn-info btn-sm';
      btnDetalle.addEventListener('click', () => {
        this.detalleCotizacion = c.id;
        this.render();
      });
      li.append(btnDetalle);

      ul.append(li);
    });
    container.append(ul);
  }

  renderEncargos(container, casa, perfil) {
    const encargos = casa.encargos.filter(e => e.clienteId === perfil.id);

    if (encargos.length === 0) {
      const p = item('p');
      p.className = 'estado-vacio';
      p.textContent = 'No tienes encargos activos. ';
      const a = item('a');
      a.href = '#/atelier';
      a.textContent = 'Crear una cotización';
      a.className = 'enlace-dorado';
      p.append(a);
      container.append(p);
      return;
    }

    const ul = item('ul');
    ul.className = 'lista-simple';

    encargos.forEach(e => {
      const li = item('li');

      const divInfo = item('div');
      divInfo.className = 'info-detalle-lista';

      const strong = item('strong');
      strong.textContent = `Encargo ${e.id}`;

      const br1 = item('br');
      const smallFecha = item('small');
      smallFecha.textContent = `Entrega estimada: ${e.fechaEstimada}`;

      const br2 = item('br');
      const spanEstado = item('span');
      spanEstado.className = e.entregado ? 'badge badge-realizada' : 'badge badge-pendiente';
      spanEstado.textContent = e.entregado ? 'Entregado' : `Etapa: ${e.etapaActual}`;

      divInfo.append(strong, br1, smallFecha, br2, spanEstado);

      const progressContainer = item('div');
      progressContainer.className = 'progress-container';
      const progressBar = item('div');
      progressBar.className = 'progress-bar';
      progressBar.style.width = `${e.progreso}%`;
      progressBar.textContent = `${e.progreso}%`;
      progressContainer.append(progressBar);
      divInfo.append(progressContainer);

      li.append(divInfo);

      const btnDetalle = item('button');
      btnDetalle.textContent = 'Ver detalles';
      btnDetalle.className = 'btn-info btn-sm';
      btnDetalle.addEventListener('click', () => {
        this.detalleEncargo = e.id;
        this.render();
      });
      li.append(btnDetalle);

      ul.append(li);
    });

    container.append(ul);
  }

  crearDetalleCotizacion(cot, casa, perfil) {
    const container = item('div');
    container.className = 'detalle-mi-cuenta';

    const volver = item('button');
    volver.textContent = '← Volver';
    volver.className = 'btn-volver';
    volver.addEventListener('click', () => {
      this.detalleCotizacion = null;
      this.render();
    });
    container.append(volver);

    const h3 = item('h3');
    h3.textContent = `Cotización ${cot.id}`;
    container.append(h3);

    const pFecha = item('p');
    pFecha.textContent = `Fecha: ${new Date(cot.fecha).toLocaleString('es-MX')}`;
    container.append(pFecha);

    const config = cot.configuracion;
    const h4Config = item('h4');
    h4Config.textContent = 'Configuración';
    container.append(h4Config);

    const ulConfig = item('ul');
    ulConfig.className = 'atributos';

    const addRow = (ul, label, valor) => {
      const li = item('li');
      const strong = item('strong');
      strong.textContent = `${label}: `;
      li.append(strong, valor);
      ul.append(li);
    };

    addRow(ulConfig, 'Tipo', config.tipo);
    addRow(ulConfig, 'Silueta', config.silueta || '-');
    addRow(ulConfig, 'Tejido', config.tejido || '-');
    addRow(ulConfig, 'Color', config.color || '-');
    addRow(ulConfig, 'Confección', config.confeccion);
    addRow(ulConfig, 'Detalles', config.detalles.length > 0 ? config.detalles.join(', ') : 'Ninguno');

    if (config.medidas) {
      const m = config.medidas;
      addRow(ulConfig, 'Medidas',
        `Busto ${m.busto}cm · Cintura ${m.cintura}cm · Cadera ${m.cadera}cm · Estatura ${m.estatura}cm`);
    }

    if (config.prendaBaseId) {
      const prenda = casa.obtenerPrenda(config.prendaBaseId);
      if (prenda) {
        addRow(ulConfig, 'Basada en', `${prenda.nombre} (${prenda.id})`);
      }
    }

    container.append(ulConfig);

    const h4Desg = item('h4');
    h4Desg.textContent = 'Desglose de precios';
    container.append(h4Desg);

    const d = cot.desglose;
    const ulDesg = item('ul');
    ulDesg.className = 'atributos';

    addRow(ulDesg, 'Base', `$${d.base.toLocaleString()} MXN`);
    addRow(ulDesg, 'Tejido extra', `$${d.tejido.toLocaleString()} MXN`);

    if (d.detalles.length > 0) {
      const li = item('li');
      const strong = item('strong');
      strong.textContent = 'Detalles extra: ';
      const detalleStr = d.detalles.map(x => `${x.id} ($${x.precio.toLocaleString()})`).join(', ');
      li.append(strong, detalleStr);
      ulDesg.append(li);
    } else {
      addRow(ulDesg, 'Detalles extra', '$0 MXN');
    }

    addRow(ulDesg, 'Confección', `$${d.confeccion.toLocaleString()} MXN`);
    container.append(ulDesg);

    const pTotal = item('p');
    pTotal.className = 'precio-grande';
    pTotal.textContent = `Total: $${cot.totalMXN.toLocaleString()} MXN`;
    container.append(pTotal);

    if (cot.conversion && cot.conversion.tasa) {
      const conv = cot.conversion;
      const moneda = conv.moneda || 'USD';
      const totalConv = (cot.totalMXN * conv.tasa).toFixed(2);

      const h4Conv = item('h4');
      h4Conv.textContent = 'Conversión guardada';
      container.append(h4Conv);

      const pConv = item('p');
      pConv.textContent = `Total convertido: ${totalConv} ${moneda}`;
      container.append(pConv);

      const pTasa = item('p');
      pTasa.className = 'detalle-tasa';
      pTasa.textContent = `Tasa: 1 MXN = ${conv.tasa.toFixed(4)} ${moneda}`;
      container.append(pTasa);

      if (conv.fuente) {
        const pFuente = item('p');
        pFuente.className = 'detalle-tasa';
        pFuente.textContent = `Fuente: ${conv.fuente}`;
        container.append(pFuente);
      }
    }

    return container;
  }

  crearDetalleEncargo(enc, casa, perfil) {
    const container = item('div');
    container.className = 'detalle-mi-cuenta';

    const volver = item('button');
    volver.textContent = '← Volver';
    volver.className = 'btn-volver';
    volver.addEventListener('click', () => {
      this.detalleEncargo = null;
      this.render();
    });
    container.append(volver);

    const h3 = item('h3');
    h3.textContent = `Encargo ${enc.id}`;
    container.append(h3);

    const pEstado = item('p');
    pEstado.textContent = enc.entregado
      ? 'Estado: Completado'
      : `Etapa actual: ${enc.etapaActual}`;
    container.append(pEstado);

    const pFecha = item('p');
    pFecha.textContent = `Fecha estimada de entrega: ${enc.fechaEstimada}`;
    container.append(pFecha);

    const h4Prog = item('h4');
    h4Prog.textContent = `Progreso (${enc.completadas}/${ETAPAS_ENCARGO.length} etapas)`;
    container.append(h4Prog);

    const progressContainer = item('div');
    progressContainer.className = 'progress-container';
    const progressBar = item('div');
    progressBar.className = 'progress-bar';
    progressBar.style.width = `${enc.progreso}%`;
    progressBar.textContent = `${enc.progreso}%`;
    progressContainer.append(progressBar);
    container.append(progressContainer);

    const ulEtapas = item('ul');
    ulEtapas.className = 'etapas-encargo';
    ETAPAS_ENCARGO.forEach((etapa, idx) => {
      const li = item('li');
      let clase = 'etapa-pendiente';
      if (idx < enc.completadas) clase = 'etapa-completada';
      else if (idx === enc.completadas) clase = 'etapa-actual';
      li.className = clase;
      li.textContent = `${idx + 1}. ${etapa}`;
      ulEtapas.append(li);
    });
    container.append(ulEtapas);

    const cot = casa.cotizaciones.find(c => c.id === enc.cotizacionId);
    const h4Cot = item('h4');
    h4Cot.textContent = 'Cotización asociada';
    container.append(h4Cot);

    if (cot) {
      const pCot = item('p');
      pCot.textContent = `Folio: ${cot.id} — Total: $${cot.totalMXN.toLocaleString()} MXN`;
      container.append(pCot);

      const config = cot.configuracion;
      const pConfig = item('p');
      pConfig.textContent = `Diseño: ${config.tipo} · ${config.silueta || '—'} · ${config.tejido || '—'} · ${config.color || '—'}`;
      container.append(pConfig);

      if (config.detalles.length > 0) {
        const pDet = item('p');
        pDet.textContent = `Complementos: ${config.detalles.join(', ')}`;
        container.append(pDet);
      }
    } else {
      const pCot = item('p');
      pCot.textContent = `Folio: ${enc.cotizacionId} (no encontrada)`;
      container.append(pCot);
    }

    const h4Hist = item('h4');
    h4Hist.textContent = 'Historial de avances';
    container.append(h4Hist);

    if (enc.historial.length === 0) {
      const p = item('p');
      p.textContent = 'Aún no hay avances registrados.';
      container.append(p);
    } else {
      const ulHist = item('ul');
      ulHist.className = 'atributos';
      enc.historial.forEach(h => {
        const li = item('li');
        const strong = item('strong');
        strong.textContent = `${h.etapa}: `;
        li.append(strong, new Date(h.fecha).toLocaleString('es-MX'));
        ulHist.append(li);
      });
      container.append(ulHist);
    }

    return container;
  }
}