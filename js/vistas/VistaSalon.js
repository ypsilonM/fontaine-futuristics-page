import { EstadoAplicacion } from '../core/EstadoAplicacion.js';
import { Cita } from '../modelo/cita.js';
import { Cliente } from '../modelo/cliente.js';
import { item } from '../utils.js';

export class VistaSalon {
  constructor(contenedor, param) {
    this.contenedor = contenedor;
    this.prendaIdRef = param || null;
  }

  render() {
    const casa = EstadoAplicacion.casa;
    const perfil = casa.perfilActivo;
    
    let prenda = null;
    if (this.prendaIdRef) {
      prenda = casa.obtenerPrenda(this.prendaIdRef);
    }

    const section = item('section');
    section.className = 'vista-salon';

    const h2 = item('h2');
    h2.textContent = 'Salon Privado';

    const aviso = item('p');
    aviso.className = 'aviso-demo';
    aviso.textContent = 'Solicitud local.';

    const form = item('form');
    form.id = 'form-cita';
    form.className = 'form-salon';
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      this.procesarFormulario(form);
    });

    const crearCampo = (labelTxt, inputElement) => {
      const div = item('div'); div.className = 'form-group';
      const lbl = item('label'); lbl.textContent = labelTxt;
      div.append(lbl, inputElement);
      return div;
    };

    const inputNombre = item('input');
    inputNombre.type = 'text';
    inputNombre.name = 'nombre';
    inputNombre.required = true;
    inputNombre.maxLength = 100;
    inputNombre.value = perfil ? perfil.nombre : '';
    form.append(crearCampo('Nombre completo *', inputNombre));

    const inputCorreo = item('input');
    inputCorreo.type = 'email';
    inputCorreo.name = 'correo';
    inputCorreo.required = true;
    inputCorreo.value = perfil ? perfil.correo : '';
    form.append(crearCampo('Correo electrónico *', inputCorreo));

    const inputTel = item('input');
    inputTel.type = 'tel';
    inputTel.name = 'telefono';
    inputTel.value = perfil ? perfil.telefono : '';
    form.append(crearCampo('Teléfono (opcional)', inputTel));

    const selectServicio = item('select');
    selectServicio.name = 'servicio';
    selectServicio.required = true;
    const optServicioDefault = item('option'); optServicioDefault.value = ''; optServicioDefault.textContent = 'Selecciona...'; selectServicio.append(optServicioDefault);
    ['Asesoría', 'Consulta de diseño', 'Toma de medidas', 'Prueba', 'Presentación privada'].forEach(s => {
      const opt = item('option'); opt.value = s; opt.textContent = s; selectServicio.append(opt);
    });
    form.append(crearCampo('Servicio *', selectServicio));

    const inputFecha = item('input');
    inputFecha.type = 'date';
    inputFecha.name = 'fecha';
    inputFecha.required = true;
    form.append(crearCampo('Fecha *', inputFecha));

    const selectHora = item('select');
    selectHora.name = 'hora';
    selectHora.required = true;
    const optHoraDefault = item('option'); optHoraDefault.value = ''; optHoraDefault.textContent = 'Selecciona...'; selectHora.append(optHoraDefault);
    ['10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00'].forEach(h => {
      const opt = item('option'); opt.value = h; opt.textContent = h; selectHora.append(opt);
    });
    form.append(crearCampo('Hora * (Lunes a Sábado, 10:00 a 17:00)', selectHora));

    const selectDivision = item('select');
    selectDivision.name = 'division';
    const optDivDefault = item('option'); optDivDefault.value = ''; optDivDefault.textContent = 'Ninguna en específico'; selectDivision.append(optDivDefault);
    ['gala', 'novia', 'xv'].forEach(d => {
      const opt = item('option'); opt.value = d; opt.textContent = d;
      if (prenda && prenda.division === d) opt.selected = true;
      selectDivision.append(opt);
    });
    form.append(crearCampo('División', selectDivision));

    const inputRef = item('input');
    inputRef.type = 'text';
    inputRef.name = 'referencia';
    inputRef.readOnly = true;
    inputRef.className = 'input-readonly';
    inputRef.value = prenda ? prenda.id : '';
    form.append(crearCampo('Diseño de referencia (opcional)', inputRef));

    const textObs = item('textarea');
    textObs.name = 'observaciones';
    textObs.maxLength = 500;
    textObs.rows = 3;
    form.append(crearCampo('Observaciones (máx. 500 caracteres)', textObs));

    const errorDiv = item('div');
    errorDiv.id = 'mensaje-error';
    errorDiv.className = 'mensaje-error';
    errorDiv.style.display = 'none';
    form.append(errorDiv);

    const btnSubmit = item('button');
    btnSubmit.type = 'submit';
    btnSubmit.className = 'btn-salon';
    btnSubmit.textContent = 'Solicitar Cita';
    form.append(btnSubmit);

    section.append(h2, aviso, form);
    this.contenedor.replaceChildren(section);
  }

  procesarFormulario(form) {
    const errorDiv = form.querySelector('#mensaje-error');
    errorDiv.style.display = 'none';

    const formData = new FormData(form);
    const nombre = formData.get('nombre').trim();
    const correo = formData.get('correo').trim().toLowerCase();
    const telefono = formData.get('telefono').trim();
    const servicio = formData.get('servicio');
    const fecha = formData.get('fecha');
    const hora = formData.get('hora');
    const division = formData.get('division');
    const prendaId = formData.get('referencia') || null;
    const observaciones = formData.get('observaciones').trim();

    const fechaHoy = new Date();
    fechaHoy.setHours(0, 0, 0, 0);
    const fechaCita = new Date(fecha + 'T00:00:00');

    if (fechaCita < fechaHoy) {
      return this.mostrarError(errorDiv, 'La fecha no puede ser en el pasado.');
    }

    const diaSemana = fechaCita.getDay();
    if (diaSemana === 0) {
      return this.mostrarError(errorDiv, 'No atendemos los domingos. Por favor elige otro día.');
    }

    if (fechaCita.getTime() === fechaHoy.getTime()) {
      const horaActual = new Date().getHours();
      const horaSeleccionada = parseInt(hora.split(':')[0], 10);
      if (horaSeleccionada <= horaActual) {
        return this.mostrarError(errorDiv, 'La hora seleccionada ya pasó para el día de hoy.');
      }
    }

    const casa = EstadoAplicacion.casa;
    const ocupada = casa.citas.some(c => 
      c.activa && c.fecha === fecha && c.hora === hora
    );

    if (ocupada) {
      return this.mostrarError(errorDiv, 'Ese horario ya está ocupado. Por favor elige otro.');
    }

    try {
      let cliente = casa.clientes.find(c => c.correo === correo);
      if (!cliente) {
        cliente = new Cliente({ nombre, correo, telefono });
        casa.agregarCliente(cliente);
      }

      const nuevaCita = new Cita({
        clienteId: cliente.id,
        servicio,
        fecha,
        hora,
        division,
        prendaId: prendaId || null,
        observaciones
      });

      casa.agregarCita(nuevaCita);
      EstadoAplicacion.guardar();

      alert('Solicitud registrada con éxito. Puedes verla en Mi Maison.');
      form.reset();
      
      location.hash = '#/micuenta';

    } catch (error) {
      this.mostrarError(errorDiv, `Error al guardar: ${error.message}`);
    }
  }

  mostrarError(div, mensaje) {
    div.textContent = mensaje;
    div.style.display = 'block';
  }
}