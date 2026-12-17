export class GestorVistas {
  constructor(contenedorId) {
    this.contenedor = document.getElementById(contenedorId);
    this.vistaActual = null;
    this.rutas = {
      'inicio': () => import('../vistas/VistaInicio.js'),
      'catalogo': () => import('../vistas/VistaCatalogo.js'),
      'editorial': () => import('../vistas/VistaEditorial.js'),
      'atelier': () => import('../vistas/VistaAtelier.js'),
      'micuenta': () => import('../vistas/VistaMiCuenta.js'),
      'salon': () => import('../vistas/VistaSalon.js'),
      'admin': () => import('../vistas/VistaBackstage.js')
    };
  }

  async navegar(vista, param = '') {
    
    this.contenedor.replaceChildren();
    if (!this.rutas[vista]) {
      this.contenedor.textContent = 'Vista no encontrada';
      return;
    }

    const modulo = await this.rutas[vista]();
    const ClaseVista = Object.values(modulo)[0];
    this.vistaActual = new ClaseVista(this.contenedor, param);
    this.vistaActual.render();
    
  }

  
}