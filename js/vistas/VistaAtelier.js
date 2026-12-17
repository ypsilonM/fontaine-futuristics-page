import { EstadoAplicacion } from '../core/EstadoAplicacion.js';
import { Configuracion } from '../modelo/configuracion.js';
import { Cotizacion } from '../modelo/cotizacion.js';
import { item, PRECIOS } from '../utils.js';

export class VistaAtelier {
  constructor(contenedor, param) {
    this.contenedor = contenedor;
    this.paso = 1;
    this.prendaBase = null;

    const casa = EstadoAplicacion.casa;
    const prenda = param ? casa.obtenerPrenda(param) : null;

    if (prenda) {
      this.prendaBase = prenda;
      this.config = Configuracion.desdePrenda(prenda);
    } else {
      this.config = new Configuracion({ 
        tipo: 'gala', 
        precioBase: PRECIOS.base.gala,
        silueta: 'princesa',
        color: 'negro',
        tejido: 'seda'
      });
    }
  }

  render() {
    const layout = item('section');
    layout.className = 'vista-atelier';

    const header = item('div');
    header.className = 'atelier-header';
    const h2 = item('h2');
    h2.textContent = 'Atelier Prive';
    const ph = item('p');
    ph.textContent = `Paso ${this.paso} de 7: ${this.getNombrePaso()}`;
    header.replaceChildren(h2, ph);

    if (this.prendaBase) {
      const ctx = item('p');
      ctx.className = 'atelier-contexto';
      ctx.textContent = `Basado en: ${this.prendaBase.nombre} (${this.prendaBase.id})`;
      header.append(ctx);
    }

    const content = item('div');
    content.className = 'atelier-content';

    const formContainer = item('div');
    formContainer.className = 'atelier-formulario';

    const asideContainer = item('aside');
    asideContainer.className = 'atelier-resumen';

    this.renderPaso(formContainer);
    this.renderResumen(asideContainer);

    content.append(formContainer, asideContainer);
    layout.append(header, content);
    this.contenedor.replaceChildren(layout);
  }

  getNombrePaso() {
    const pasos = ['Tipo de prenda', 'Silueta', 'Tejido', 'Color', 'Detalles', 'Confección y Medidas', 'Resumen Final'];
    return pasos[this.paso - 1];
  }

  renderPaso(container) {
    const form = item('form');
    form.id = 'form-paso';
    form.addEventListener('submit', (e) => e.preventDefault());

    if (this.paso === 1) {
      const lbl1 = item('label'); lbl1.textContent = 'Tipo de prenda';
      const select1 = item('select'); select1.name = 'tipo';

      ['gala', 'novia', 'xv', 'coctel', 'traje'].forEach(t => {
        const opt = item('option');
        opt.value = t;
        opt.textContent = t;
        opt.selected = this.config.tipo === t;
        select1.append(opt);
      });

      if (this.prendaBase) {
        select1.disabled = true;
        const hidden = item('input');
        hidden.type = 'hidden';
        hidden.name = 'tipo';
        hidden.value = this.config.tipo;
        form.append(lbl1, select1, hidden);

        const aviso = item('p');
        aviso.className = 'atelier-aviso';
        aviso.textContent = `Tipo fijado por "${this.prendaBase.nombre}". Si quieres cambiarlo, inicia un diseño desde cero.`;
        form.append(aviso);
      } else {
        form.append(lbl1, select1);
      }
    }
    else if (this.paso === 2) {
      const opciones = this.config.tipo === 'traje' ? ['recta', 'entallada'] : ['princesa', 'linea-a', 'sirena'];
      const lbl1 = item('label'); lbl1.textContent = 'Silueta';
      const select1 = item('select'); select1.name = 'silueta';
      opciones.forEach(op => {
        const opt = item('option'); 
        opt.value = op; 
        opt.textContent = op; 
        opt.selected = this.config.silueta === op;
        select1.append(opt);
      });
      form.append(lbl1, select1);
    }
    else if (this.paso === 3) {
      const lbl1 = item('label'); lbl1.textContent = 'Tejido';
      const select1 = item('select'); select1.name = 'tejido';
      Object.keys(PRECIOS.tejidos).forEach(t => {
        const opt = item('option'); 
        opt.value = t; 
        opt.textContent = `${t} (+$${PRECIOS.tejidos[t]})`; 
        opt.selected = this.config.tejido === t;
        select1.append(opt);
      });
      form.append(lbl1, select1);
    }
    else if (this.paso === 4) {
      const lbl1 = item('label'); 
      lbl1.textContent = 'Color';
      const select1 = item('select'); 
      select1.name = 'color';
      ['negro', 'marfil', 'champagne', 'borgoña', 'esmeralda', 'azul_royal', 'rosa', 'lila'].forEach(c => {
        const opt = item('option'); 
        opt.value = c; 
        opt.textContent = c;
         opt.selected = this.config.color === c;
        select1.append(opt);
      });
      form.append(lbl1, select1);
    }
    else if (this.paso === 5) {
      const detallesDisponibles = Object.keys(PRECIOS.detalles);
      const checkboxes = detallesDisponibles.map(d => {
        const isChecked = this.config.detalles.includes(d);
        let disabled = false;
        if (['tiara', 'sobrefalda'].includes(d) && this.config.tipo !== 'xv') disabled = true;
        if (d === 'velo' && this.config.tipo !== 'novia') disabled = true;
        if (['capa', 'cristales'].includes(d) && this.config.tipo === 'traje') disabled = true;

        const div = item('div'); 
        div.className = 'checkbox-item';
        const lbl = item('label');
        const input = item('input');
        input.type = 'checkbox'; 
        input.name = 'detalles'; 
        input.value = d; 
        input.checked = isChecked; 
        input.disabled = disabled;
        lbl.append(input, ` ${d} (+$${PRECIOS.detalles[d]})`);
        div.append(lbl);
        return div;
      });

      const p = item('p'); p.textContent = 'Selecciona los extras:';
      const div = item('div'); div.className = 'grupo-checkboxes';
      div.append(p, ...checkboxes);
      form.append(div);
    }
    else if (this.paso === 6) {
      const lbl = item('label'); 
      lbl.textContent = 'Confección';
      const select1 = item('select'); 
      select1.name = 'confeccion';
      const opt1 = item('option'); 
      opt1.value = 'estandar'; 
      opt1.textContent = 'Estándar (+$0)'; 
      opt1.selected = this.config.confeccion === 'estandar';
      const opt2 = item('option'); 
      opt2.value = 'medida'; 
      opt2.textContent = `A medida (+$${PRECIOS.confeccion.medida})`; 
      opt2.selected = this.config.confeccion === 'medida';
      select1.append(opt1, opt2);
      
      const div = item('div');
      div.id = 'medidas-container';

      const deshabilitar = this.config.confeccion !== 'medida';
      if (deshabilitar) div.classList.add('deshabilitado');

      const p = item('p'); 
      p.textContent = 'Ingresa tus medidas (cm):';

      const lblb = item('label'); const lblc = item('label'); const lbla = item('label'); const lble = item('label');
      const input1 = item('input'); 
      input1.type = 'number'; input1.name = 'busto';    
      input1.min = 30; 
      input1.max = 250; 
      input1.value = this.config.medidas?.busto    || '';
      const input2 = item('input'); 
      input2.type = 'number'; 
      input2.name = 'cintura';  
      input2.min = 30; 
      input2.max = 250; 
      input2.value = this.config.medidas?.cintura  || '';
      const input3 = item('input'); 
      input3.type = 'number'; 
      input3.name = 'cadera';   
      input3.min = 30; 
      input3.max = 250; 
      input3.value = this.config.medidas?.cadera   || '';
      const input4 = item('input'); 
      input4.type = 'number'; 
      input4.name = 'estatura'; 
      input4.min = 80; 
      input4.max = 230; 
      input4.value = this.config.medidas?.estatura || '';

      [input1, input2, input3, input4].forEach(i => i.disabled = deshabilitar);

      lblb.append('Busto: ', input1);
      lblc.append('Cintura: ', input2);
      lbla.append('Cadera: ', input3);
      lble.append('Estatura: ', input4);

      div.append(p, lblb, lblc, lbla, lble);
      form.append(lbl, select1, div);
    }
    else if (this.paso === 7) {
      const desglose = this.config.desglose();

      const h3 = item('h3'); 
      h3.textContent = 'Resumen de tu diseño';
      const p1 = item('p'); 
      p1.append(item('strong'), `Tipo: ${this.config.tipo}`);
      const p2 = item('p'); 
      p2.append(item('strong'), `Silueta: ${this.config.silueta}`);
      const p3 = item('p'); 
      p3.append(item('strong'), `Tejido: ${this.config.tejido}`);
      const p4 = item('p'); 
      p4.append(item('strong'), `Color: ${this.config.color}`);
      const p5 = item('p'); 
      p5.append(item('strong'), `Detalles: ${this.config.detalles.join(', ') || 'Ninguno'}`);
      const p6 = item('p'); 
      p6.append(item('strong'), `Confección: ${this.config.confeccion}`);

      const hr = item('hr');
      const h4 = item('h4'); 
      h4.textContent = 'Desglose de Precios';
      const p7 = item('p'); 
      p7.textContent = `Base: $${desglose.base.toLocaleString()}`;
      const p8 = item('p'); 
      p8.textContent = `Tejido: $${desglose.tejido.toLocaleString()}`;
      const p9 = item('p'); 
      p9.textContent = `Detalles: ${desglose.detalles.map(d => `${d.id} ($${d.precio})`).join(', ') || '$0'}`;
      const p10 = item('p'); 
      p10.textContent = `Confección: $${desglose.confeccion.toLocaleString()}`;

      const hr2 = item('hr');
      const divConversion = item('div');
      divConversion.className = 'atelier-conversion';
      
      const h4Conv = item('h4'); 
      h4Conv.textContent = 'Convertir Moneda';
      const selectDiv = item('div'); 
      selectDiv.className = 'conversion-controls';

      const selectMoneda = item('select'); 
      selectMoneda.id = 'select-moneda';
      const optUSD = item('option'); 
      optUSD.value = 'USD'; optUSD.textContent = 'USD - Dólar';
      const optEUR = item('option'); 
      optEUR.value = 'EUR'; optEUR.textContent = 'EUR - Euro';
      selectMoneda.append(optUSD, optEUR);

      const btnConvertir = item('button');
      btnConvertir.id = 'btn-convertir'; 
      btnConvertir.type = 'button'; 
      btnConvertir.className = 'btn-primario btn-sm'; 
      btnConvertir.textContent = 'Convertir';

      selectDiv.append(selectMoneda, btnConvertir);

      const resultadoDiv = item('div');
      resultadoDiv.id = 'resultado-conversion';
      resultadoDiv.className = 'conversion-resultado oculto';

      divConversion.append(h4Conv, selectDiv, resultadoDiv);
      form.replaceChildren(h3, p1, p2, p3, p4, p5, p6, hr, h4, p7, p8, p9, p10, hr2, divConversion);
    }
    
    const navBtns = item('div');
    navBtns.className = 'atelier-nav-btns';

    if (this.paso > 1) {
      const btnPrev = item('button');
      btnPrev.type = 'button'; 
      btnPrev.textContent = 'Anterior'; 
      btnPrev.className = 'btn-secundario btn-marco';
      btnPrev.addEventListener('click', () => { this.guardarPasoActual(form); this.paso--; this.render(); });
      navBtns.append(btnPrev);
    }

    if (this.paso < 7) {
      const btnNext = item('button');
      btnNext.type = 'button'; 
      btnNext.textContent = 'Siguiente'; 
      btnNext.className = 'btn-secundario btn-marco';
      btnNext.addEventListener('click', () => {
        if (this.paso === 6 && form.querySelector('[name="confeccion"]').value === 'medida') {
          const busto = Number(form.querySelector('[name="busto"]').value);
          if (!busto || busto < 30 || busto > 250) { 
            alert('Por favor, ingresa una medida de busto válida (30-250).'); 
            return; 
          }
        }
        this.guardarPasoActual(form); 
        this.paso++; 
        this.render();
      });
      navBtns.append(btnNext);
    } else {
      const btnGuardar = item('button');
      btnGuardar.type = 'button'; 
      btnGuardar.textContent = 'Guardar Cotización'; 
      btnGuardar.className = 'btn-exito';
      btnGuardar.addEventListener('click', () => this.guardarCotizacion());

      const btnReiniciar = item('button');
      btnReiniciar.type = 'button'; 
      btnReiniciar.textContent = 'Reiniciar'; 
      btnReiniciar.className = 'btn-peligro';
      btnReiniciar.addEventListener('click', () => {
        if (confirm('¿Seguro que quieres descartar este diseño y empezar de nuevo?')) {
          this.config = new Configuracion({ tipo: 'gala', precioBase: PRECIOS.base.gala });
          this.paso = 1; this.render();
        }
      });
      navBtns.append(btnReiniciar, btnGuardar);
    }

    form.append(navBtns);
    container.append(form);

    form.addEventListener('change', (e) => {
      this.guardarPasoActual(form);
      this.renderResumen(this.contenedor.querySelector('.atelier-resumen'));
      if (e.target.name === 'confeccion') {
      const containerMedidas = form.querySelector('#medidas-container');
      if (containerMedidas) {
        const deshabilitar = e.target.value !== 'medida';
        containerMedidas.classList.toggle('deshabilitado', deshabilitar);
        containerMedidas.querySelectorAll('input, select, textarea').forEach(el => {
          el.disabled = deshabilitar;
        });
      }
    }
    });

    const btnConvertir = form.querySelector('#btn-convertir');
    if (btnConvertir) {
      btnConvertir.addEventListener('click', async () => {
        const moneda = form.querySelector('#select-moneda').value;
        const resultadoDiv = form.querySelector('#resultado-conversion');
        const totalMXN = this.config.calcularTotal();

        btnConvertir.disabled = true;
        btnConvertir.textContent = 'Cargando...';
        resultadoDiv.classList.remove('oculto');
        resultadoDiv.textContent = 'Consultando...';

        const { MonedaService } = await import('../servicios/MonedaService.js');
        const respuesta = await MonedaService.obtenerTasa(moneda);

        btnConvertir.disabled = false;
        btnConvertir.textContent = 'Convertir';

        if (respuesta.exito) {
          const totalConvertido = (totalMXN * respuesta.tasa).toFixed(2);
          const formatoMoneda = new Intl.NumberFormat('es-MX', { style: 'currency', currency: moneda }).format(totalConvertido);

          const pTotal = item('p'); 
          const strongTotal = item('strong'); 
          strongTotal.textContent = 'Total Convertido: ';
          pTotal.append(strongTotal, formatoMoneda);

          const pDetalles = item('p'); 
          pDetalles.className = 'detalle-tasa';
          pDetalles.append(`Tasa: 1 MXN = ${respuesta.tasa.toFixed(4)} ${moneda}`, item('br'), `Fecha ref: ${respuesta.fechaReferencia}`, item('br'), `Fuente: ${respuesta.fuente}`);

          const elementos = [pTotal, pDetalles];
          if (respuesta.aviso) {
            const pAviso = item('p'); 
            pAviso.className = 'aviso-tasa'; 
            pAviso.textContent = respuesta.aviso;
            elementos.push(pAviso);
          }

          resultadoDiv.replaceChildren(...elementos);
        } else {
          resultadoDiv.textContent = respuesta.error;
          resultadoDiv.classList.add('error');
        }
      });
    }
  }

  guardarPasoActual(form) {
    const formData = new FormData(form);
    if (this.paso === 1) {
      const nuevoTipo = formData.get('tipo');
      if (nuevoTipo && this.config.tipo !== nuevoTipo) {
        this.prendaBase = null;
        this.config = new Configuracion({ 
          tipo: nuevoTipo, 
          precioBase: PRECIOS.base[nuevoTipo], 
          silueta: nuevoTipo === 'traje' ? 'recta' : 'princesa', 
          color: this.config.color, 
          tejido: this.config.tejido 
        });
      }
    }
    if (this.paso === 2) this.config.silueta = formData.get('silueta');
    if (this.paso === 3) this.config.tejido = formData.get('tejido');
    if (this.paso === 4) this.config.color = formData.get('color');
    if (this.paso === 5) {
      const seleccionados = formData.getAll('detalles');
      this.config.detalles.forEach(d => this.config.quitarDetalle(d));
      seleccionados.forEach(d => this.config.agregarDetalle(d));
    }
    if (this.paso === 6) {
      this.config.confeccion = formData.get('confeccion');
      if (this.config.confeccion === 'medida') {
        this.config.medidas = { busto: Number(formData.get('busto')), cintura: Number(formData.get('cintura')), cadera: Number(formData.get('cadera')), estatura: Number(formData.get('estatura')) };
      } else {
        this.config.medidas = null;
      }
    }
  }

  renderResumen(container) {
    if (!container) return;
    const total = this.config.calcularTotal();
    const h3 = item('h3'); h3.textContent = 'Resumen de Costos';
    const div = item('div'); div.className = 'total-container';
    const p = item('p'); p.textContent = 'Total Estimado: ';
    const h2 = item('h2'); h2.textContent = `$${total.toLocaleString()} MXN`;
    div.append(p, h2);
    container.replaceChildren(h3, div);
  }

  guardarCotizacion() {
    const casa = EstadoAplicacion.casa;
    const perfil = casa.perfilActivo;
    if (!perfil) { 
      alert('Debes seleccionar un perfil en "Mi Maison" antes de guardar una cotización.'); 
      return; 
    }
    try {
      const nuevaCotizacion = new Cotizacion({ clienteId: perfil.id, configuracion: this.config });
      casa.agregarCotizacion(nuevaCotizacion);
      EstadoAplicacion.guardar();
      alert('Cotización guardada con éxito.');
      location.hash = '#/micuenta';
    } catch (error) {
      console.error(error); alert('Hubo un error al guardar la cotización.');
    }
  }
}