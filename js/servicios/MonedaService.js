const CACHE_KEY = 'fontaine_moneda_cache_v1';

export class MonedaService {
  static async obtenerTasa(destino = 'USD') {
    const moneda = destino.toUpperCase();
    const url = `https://api.frankfurter.dev/v2/rate/mxn/${moneda}`;
    const ahora = new Date();

    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(15000) });

      if (!res.ok) throw new Error(`HTTP ${res.status}: No se pudo obtener la tasa.`);

      const data = await res.json();
      if (typeof data.rate !== 'number' || !isFinite(data.rate) || data.rate <= 0) {
        throw new Error('La tasa recibida no es válida.');
      }
      this.guardarCache(moneda, data.rate, data.date, ahora.toISOString());

      return {
        exito: true,
        tasa: data.rate,
        fechaReferencia: data.date,
        fuente: 'Frankfurter (BCE)',
        origen: 'api',
        aviso: ''
      };

    } catch (error) {
      console.error('Error al consultar Frankfurter:', error);
      
      const cache = this.leerCache(moneda);
      if (cache) {
        return {
          exito: true,
          tasa: cache.tasa,
          fechaReferencia: cache.fechaReferencia,
          fuente: 'Frankfurter (respaldo)',
          origen: 'cache',
          aviso: `Usando tasa guardada el ${new Date(cache.fechaConsulta).toLocaleString()}. ${error.message}`
        };
      }
      return {
        exito: false,
        error: error.name === 'TimeoutError' 
          ? 'La consulta tardó demasiado. Intenta de nuevo.' 
          : 'No se pudo conectar con el servicio de monedas. Revisa tu conexión.'
      };
    }
  }

  static guardarCache(moneda, tasa, fechaReferencia, fechaConsulta) {
    try {
      const cache = JSON.parse(localStorage.getItem(CACHE_KEY) || '{}');
      cache[moneda] = { tasa, fechaReferencia, fechaConsulta };
      localStorage.setItem(CACHE_KEY, JSON.stringify(cache));
    } catch (e) {
      console.warn('No se pudo guardar la caché de moneda.', e);
    }
  }

  static leerCache(moneda) {
    try {
      const cache = JSON.parse(localStorage.getItem(CACHE_KEY) || '{}');
      return cache[moneda] || null;
    } catch {
      return null;
    }
  }
}