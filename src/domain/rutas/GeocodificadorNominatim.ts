const NOMINATIM_BASE = 'https://nominatim.openstreetmap.org';
const TIEMPO_MAXIMO_RESPUESTA_MS = 12_000;
const ESPERA_MINIMA_ENTRE_CONSULTAS_MS = 1_100;
const LIMITE_BUSQUEDA = 6;
const VISTA_BOGOTA = '-74.25,4.85,-73.98,4.45';

export interface ResultadoGeocodificacion {
  readonly id: string;
  readonly nombre: string;
  readonly direccion: string;
  readonly latitud: number;
  readonly longitud: number;
}

function esObjeto(valor: unknown): valor is Record<string, unknown> {
  return typeof valor === 'object' && valor !== null;
}

function leerTexto(valor: unknown): string {
  return typeof valor === 'string' ? valor : '';
}

function leerNumero(valor: unknown): number | null {
  const numero = typeof valor === 'number' ? valor : Number(valor);
  return Number.isFinite(numero) ? numero : null;
}

function construirNombre(direccion: string): string {
  const primeraParte = direccion.split(',')[0]?.trim();
  return primeraParte && primeraParte.length > 0
    ? primeraParte
    : 'Punto en Bogotá';
}

/**
 * Cliente POO de Nominatim para geocodificación y geocodificación inversa.
 * Aplica una pausa mínima entre consultas para respetar la política de uso
 * del servicio público y evitar ráfagas de peticiones.
 */
export class GeocodificadorNominatim {
  private _ultimaConsulta = 0;

  public async buscar(
    texto: string,
    limite: number = LIMITE_BUSQUEDA,
  ): Promise<ResultadoGeocodificacion[]> {
    const consulta = texto.trim();
    if (consulta.length < 3) {
      return [];
    }

    const parametros = new URLSearchParams({
      format: 'json',
      q: consulta,
      viewbox: VISTA_BOGOTA,
      bounded: '1',
      addressdetails: '1',
      limit: String(Math.min(10, Math.max(1, limite))),
      'accept-language': 'es',
      countrycodes: 'co',
    });
    const respuesta = await this._solicitar(
      `${NOMINATIM_BASE}/search?${parametros.toString()}`,
    );

    if (!Array.isArray(respuesta)) {
      return [];
    }

    const resultados: ResultadoGeocodificacion[] = [];
    for (const item of respuesta) {
      if (!esObjeto(item)) {
        continue;
      }

      const latitud = leerNumero(item.lat);
      const longitud = leerNumero(item.lon);
      const direccion = leerTexto(item.display_name);

      if (latitud === null || longitud === null || direccion.length === 0) {
        continue;
      }

      resultados.push({
        id: String(item.place_id ?? `${latitud}-${longitud}`),
        nombre: construirNombre(direccion),
        direccion,
        latitud,
        longitud,
      });
    }

    return resultados;
  }

  public async reversa(
    latitud: number,
    longitud: number,
  ): Promise<ResultadoGeocodificacion | null> {
    const parametros = new URLSearchParams({
      format: 'json',
      lat: latitud.toFixed(6),
      lon: longitud.toFixed(6),
      zoom: '18',
      addressdetails: '1',
      'accept-language': 'es',
    });
    const respuesta = await this._solicitar(
      `${NOMINATIM_BASE}/reverse?${parametros.toString()}`,
    );

    if (!esObjeto(respuesta)) {
      return null;
    }

    const direccion = leerTexto(respuesta.display_name);
    const latitudRespuesta = leerNumero(respuesta.lat) ?? latitud;
    const longitudRespuesta = leerNumero(respuesta.lon) ?? longitud;

    if (direccion.length === 0) {
      return null;
    }

    return {
      id: String(respuesta.place_id ?? `${latitud}-${longitud}`),
      nombre: construirNombre(direccion),
      direccion,
      latitud: latitudRespuesta,
      longitud: longitudRespuesta,
    };
  }

  private async _solicitar(url: string): Promise<unknown> {
    const ahora = Date.now();
    const espera = Math.max(
      0,
      ESPERA_MINIMA_ENTRE_CONSULTAS_MS - (ahora - this._ultimaConsulta),
    );

    if (espera > 0) {
      await new Promise<void>((resolver) => {
        setTimeout(resolver, espera);
      });
    }
    this._ultimaConsulta = Date.now();

    const controlador = new AbortController();
    const temporizador = setTimeout(
      () => controlador.abort(),
      TIEMPO_MAXIMO_RESPUESTA_MS,
    );

    try {
      const respuesta = await fetch(url, {
        signal: controlador.signal,
        headers: { Accept: 'application/json' },
      });

      if (!respuesta.ok) {
        throw new Error(
          `El buscador de direcciones respondió con estado ${respuesta.status}.`,
        );
      }

      return await respuesta.json();
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') {
        throw new Error(
          'La búsqueda de direcciones tardó demasiado. Inténtalo de nuevo.',
        );
      }
      if (error instanceof Error) {
        throw error;
      }
      throw new Error('No fue posible consultar el buscador de direcciones.');
    } finally {
      clearTimeout(temporizador);
    }
  }
}

/** Instancia compartida para no duplicar el control de frecuencia. */
export const geocodificadorNominatim = new GeocodificadorNominatim();
