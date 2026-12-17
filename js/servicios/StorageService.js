import { CasaDeModas } from '../modelo/casaModas.js';

const VERSION = 3;
const KEY = 'maison-elegance-v1';

export class StorageService {
  static async cargar() {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.version === VERSION && parsed.casa) {
          return { 
            casa: CasaDeModas.fromJSON(parsed.casa), 
            origen: 'localStorage', 
            aviso: '' 
          };
        }
      } catch (e) {
        console.warn("Datos corruptos en localStorage, usando seeds", e);
      }
    }
    return await this.cargarSeed();
  }

  static async cargarSeed() {
    try {
      const seed = await fetch('./seeds.json', { 
        cache: 'no-store',
        signal: AbortSignal.timeout(10000) 
      });
      
      if (!seed.ok) throw new Error(`HTTP ${seed.status}: No se pudo cargar seeds.json`);
      
      const data = await seed.json();
      const casa = CasaDeModas.fromJSON(data);
      this.guardar(casa);
      
      return { casa, origen: 'seeds', aviso: '' };
      
    } catch (error) {
      console.error('Error al cargar semillas:', error);
      const motivo = error.name === 'TimeoutError' 
        ? 'Tiempo de espera agotado al cargar semillas' 
        : error.message;
        
      throw new Error(`Fallo al inicializar datos: ${motivo}`, { cause: error });
    }
  }

  static guardar(casa) {
    try {
      const estado = { 
        version: VERSION, 
        casa: casa.toJSON(),
        fecha: new Date().toISOString()
      };
      localStorage.setItem(KEY, JSON.stringify(estado));
    } catch (e) {
      console.error("Error guardando localStorage (posiblemente lleno)", e);
    }
  }
}