export class EstadoAplicacion {
  static casa = null;
  static prendaPendiente = null;

  static async inicializar() {
    const { StorageService } = await import('../servicios/StorageService.js');
    const { casa } = await StorageService.cargar();
    this.casa = casa;
  }

  static guardar() {
    if (this.casa) {
      import('../servicios/StorageService.js').then(({ StorageService }) => {
        StorageService.guardar(this.casa);
      });
    }
  }
}