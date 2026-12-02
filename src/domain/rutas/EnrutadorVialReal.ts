import { Coordenada } from '../geodesia/Coordenada';
import { TransformadorGeodesico } from '../geodesia/TransformadorGeodesico';
import type { EventoHidrico } from '../eventos/EventoHidrico';
import type { EstrategiaTransporte } from './EstrategiaTransporte';
import {
  RutaReal,
  PasoRutaReal,
  type ConflictoHidrico,
} from './RutaReal';

const OSRM_BASE = 'https://router.project-osrm.org';
const TIEMPO_MAXIMO_RESPUESTA_MS = 14_000;
const RADIO_SEGURIDAD_DESVIO_METROS = 65;

interface RutaOsrm {
  readonly distanciaMetros: number;
  readonly duracionSegundos: number;
  readonly geometria: Coordenada[];
  readonly pasos: PasoRutaReal[];
}

interface CandidataEvaluada extends RutaOsrm {
  readonly conflictos: ConflictoHidrico[];
  readonly puntajePreferencia: number;
}

export interface ParRutasReales {
  readonly tradicional: RutaReal;
  readonly segura: RutaReal;
}

type ResolverCota = (latitud: number, longitud: number) => number;

function esObjeto(valor: unknown): valor is Record<string, unknown> {
  return typeof valor === 'object' && valor !== null;
}

function leerNumero(valor: unknown): number | null {
  const numero = typeof valor === 'number' ? valor : Number(valor);
  return Number.isFinite(numero) ? numero : null;
}

function leerTexto(valor: unknown): string {
  return typeof valor === 'string' ? valor : '';
}

function leerArreglo(valor: unknown): readonly unknown[] {
  return Array.isArray(valor) ? valor : [];
}

/**
 * Enrutador sobre la malla vial real de OpenStreetMap usando OSRM.
 *
 * - Consulta `/route/v1/{perfil}` con `overview=full&geometries=geojson`.
 * - Convierte cada vértice a `Coordenada` y lo proyecta con
 *   `TransformadorGeodesico` para medir distancias reales en EPSG:9377.
 * - Revisa la cercanía a cada `EventoHidrico` activo y usa sus radios de
 *   afectación para descartar alternativas inseguras.
 * - Si todas las alternativas cruzan un evento, busca un punto de desvío con
 *   `/nearest/v1/` y recalcula la ruta por calles reales.
 */
export class EnrutadorVialReal {
  private readonly _transformador: TransformadorGeodesico;
  private readonly _resolverCota: ResolverCota | undefined;

  constructor(
    transformador: TransformadorGeodesico = new TransformadorGeodesico(),
    resolverCota?: ResolverCota,
  ) {
    this._transformador = transformador;
    this._resolverCota = resolverCota;
  }

  public async calcularRutas(
    origen: Coordenada,
    destino: Coordenada,
    estrategia: EstrategiaTransporte,
    eventos: readonly EventoHidrico[],
  ): Promise<ParRutasReales> {
    const base = await this._consultarRutas([origen, destino], estrategia);
    const tradicionalBase = [...base].sort(
      (a, b) => a.distanciaMetros - b.distanciaMetros,
    )[0];

    if (!tradicionalBase) {
      throw new Error('OSRM no devolvió una ruta transitable para esos puntos.');
    }

    const candidatas = base.map((ruta) =>
      this._evaluarCandidata(ruta, estrategia, eventos),
    );
    const tradicional = this._crearRuta(
      this._evaluarCandidata(tradicionalBase, estrategia, eventos),
      estrategia,
      'tradicional',
      [],
      [],
    );

    let elegida: CandidataEvaluada | null = null;
    let waypoints: Coordenada[] = [];
    const advertencias: string[] = [];

    const sinConflictos = candidatas.filter(
      (candidata) => candidata.conflictos.length === 0,
    );
    if (sinConflictos.length > 0) {
      elegida = this._elegirSegura(sinConflictos, estrategia);
    } else {
      const toleradas = candidatas.filter((candidata) =>
        candidata.conflictos.every((conflicto) => !conflicto.bloqueada),
      );

      if (toleradas.length > 0) {
        elegida = this._elegirSegura(toleradas, estrategia);
        advertencias.push(
          'La ruta cruza eventos por debajo del tirante tolerado por este modo.',
        );
      } else {
        const eventosConBloqueo = new Set<EventoHidrico>();
        for (const candidata of candidatas) {
          for (const conflicto of candidata.conflictos) {
            if (conflicto.bloqueada) {
              eventosConBloqueo.add(conflicto.evento);
            }
          }
        }

        for (const evento of [...eventosConBloqueo].slice(0, 2)) {
          const desvio = await this._buscarPuntoDesvio(
            evento,
            estrategia,
            eventos,
            origen,
            destino,
          );
          if (!desvio) {
            continue;
          }

          const rutasDesvio = await this._consultarRutas(
            [origen, desvio, destino],
            estrategia,
          );
          const evaluadasDesvio = rutasDesvio.map((ruta) =>
            this._evaluarCandidata(ruta, estrategia, eventos),
          );
          const libresDesvio = evaluadasDesvio.filter(
            (candidata) => candidata.conflictos.length === 0,
          );
          const toleradasDesvio = evaluadasDesvio.filter((candidata) =>
            candidata.conflictos.every((conflicto) => !conflicto.bloqueada),
          );
          const seleccionDesvio =
            libresDesvio.length > 0
              ? this._elegirSegura(libresDesvio, estrategia)
              : toleradasDesvio.length > 0
                ? this._elegirSegura(toleradasDesvio, estrategia)
                : null;

          if (seleccionDesvio) {
            elegida = seleccionDesvio;
            waypoints = [desvio];
            advertencias.push(
              `La ruta rodea el evento ${evento.id} mediante un punto de desvío sobre una calle segura.`,
            );
            break;
          }
        }
      }
    }

    if (!elegida) {
      const ordenadas = [...candidatas].sort((a, b) => {
        const bloqueosA = a.conflictos.filter(
          (conflicto) => conflicto.bloqueada,
        ).length;
        const bloqueosB = b.conflictos.filter(
          (conflicto) => conflicto.bloqueada,
        ).length;
        return (
          bloqueosA - bloqueosB ||
          a.conflictos.length - b.conflictos.length ||
          a.distanciaMetros - b.distanciaMetros
        );
      });
      elegida = ordenadas[0] ?? null;
      if (elegida) {
        advertencias.push(
          'No fue posible esquivar todos los eventos activos con una calle real; se muestra la alternativa menos afectada.',
        );
      }
    }

    if (!elegida) {
      throw new Error('No fue posible construir una ruta segura con OSRM.');
    }

    const segura = this._crearRuta(
      elegida,
      estrategia,
      'segura',
      waypoints,
      advertencias,
    );

    return { tradicional, segura };
  }

  private _elegirSegura(
    candidatas: readonly CandidataEvaluada[],
    estrategia: EstrategiaTransporte,
  ): CandidataEvaluada {
    return [...candidatas].sort((a, b) => {
      const puntajeA = estrategia.priorizaTroncales
        ? a.puntajePreferencia * 3_000
        : 0;
      const puntajeB = estrategia.priorizaTroncales
        ? b.puntajePreferencia * 3_000
        : 0;
      const costoA =
        a.conflictos.length * 100_000 + a.distanciaMetros - puntajeA;
      const costoB =
        b.conflictos.length * 100_000 + b.distanciaMetros - puntajeB;
      return costoA - costoB;
    })[0];
  }

  private _evaluarCandidata(
    ruta: RutaOsrm,
    estrategia: EstrategiaTransporte,
    eventos: readonly EventoHidrico[],
  ): CandidataEvaluada {
    const proyectadas = ruta.geometria.map((coordenada) =>
      this._transformador.aOrigenNacional(coordenada),
    );
    const conflictos: ConflictoHidrico[] = [];

    for (const evento of eventos) {
      if (!evento.activo) {
        continue;
      }

      const puntoEvento = this._transformador.aOrigenNacional(evento.ubicacion);
      const radio = evento.calcularRadioAfectacionMetros();
      let distanciaMinima = Number.POSITIVE_INFINITY;

      for (const punto of proyectadas) {
        const distancia = Math.hypot(
          punto.x - puntoEvento.x,
          punto.y - puntoEvento.y,
        );
        if (distancia < distanciaMinima) {
          distanciaMinima = distancia;
          if (distanciaMinima <= radio) {
            break;
          }
        }
      }

      if (distanciaMinima <= radio) {
        conflictos.push({
          evento,
          distanciaMetros: distanciaMinima,
          bloqueada: !estrategia.puedeTransitarEvento(evento),
        });
      }
    }

    return {
      ...ruta,
      conflictos,
      puntajePreferencia: estrategia.puntajePreferencia(
        ruta.geometria,
        this._transformador,
      ),
    };
  }

  private _crearRuta(
    candidata: CandidataEvaluada,
    estrategia: EstrategiaTransporte,
    camino: 'tradicional' | 'segura',
    waypoints: Coordenada[],
    advertencias: string[],
  ): RutaReal {
    return new RutaReal({
      geometria: candidata.geometria,
      distanciaMetros: candidata.distanciaMetros,
      duracionSegundos: candidata.duracionSegundos,
      estrategia,
      pasos: candidata.pasos,
      conflictos: candidata.conflictos,
      camino,
      waypoints,
      advertencias,
      usadaAlternativa: waypoints.length > 0,
    });
  }

  private async _consultarRutas(
    puntos: readonly Coordenada[],
    estrategia: EstrategiaTransporte,
  ): Promise<RutaOsrm[]> {
    const coordenadas = puntos
      .map(
        (punto) =>
          `${punto.longitud.toFixed(6)},${punto.latitud.toFixed(6)}`,
      )
      .join(';');
    const url =
      `${OSRM_BASE}/route/v1/${estrategia.perfilOSRM}/${coordenadas}` +
      '?overview=full&geometries=geojson&alternatives=true&steps=true';
    const respuesta = await this._solicitarJson(url);

    if (!esObjeto(respuesta) || respuesta.code !== 'Ok') {
      throw new Error(
        'OSRM no encontró una ruta por calles para los puntos seleccionados.',
      );
    }

    const rutas = leerArreglo(respuesta.routes);
    const resultados: RutaOsrm[] = [];

    for (const item of rutas) {
      if (!esObjeto(item)) {
        continue;
      }

      const distancia = leerNumero(item.distance);
      const duracion = leerNumero(item.duration);
      const geometria = this._leerGeometria(item.geometry);
      const pasos = this._leerPasos(item.legs);

      if (
        distancia === null ||
        distancia <= 0 ||
        geometria.length < 2
      ) {
        continue;
      }

      resultados.push({
        distanciaMetros: distancia,
        duracionSegundos: duracion ?? 0,
        geometria,
        pasos,
      });
    }

    if (resultados.length === 0) {
      throw new Error(
        'OSRM no devolvió una geometría de ruta válida para esos puntos.',
      );
    }

    return resultados;
  }

  private _leerGeometria(valor: unknown): Coordenada[] {
    if (!esObjeto(valor) || valor.type !== 'LineString') {
      return [];
    }

    const coordenadas: Coordenada[] = [];
    for (const par of leerArreglo(valor.coordinates)) {
      if (!Array.isArray(par) || par.length < 2) {
        continue;
      }

      const longitud = leerNumero(par[0]);
      const latitud = leerNumero(par[1]);
      if (latitud === null || longitud === null) {
        continue;
      }

      try {
        const cota =
          this._resolverCota?.(latitud, longitud) ??
          Coordenada.COTA_POR_DEFECTO;
        coordenadas.push(new Coordenada(latitud, longitud, cota));
      } catch {
        // Un vértice fuera del área de Bogotá no se incorpora a la ruta.
      }
    }

    return coordenadas;
  }

  private _leerPasos(valor: unknown): PasoRutaReal[] {
    const pasos: PasoRutaReal[] = [];

    for (const pierna of leerArreglo(valor)) {
      if (!esObjeto(pierna)) {
        continue;
      }

      for (const paso of leerArreglo(pierna.steps)) {
        if (!esObjeto(paso)) {
          continue;
        }

        const maniobra = esObjeto(paso.maneuver) ? paso.maneuver : {};
        const nombre = leerTexto(paso.name);
        const distancia = leerNumero(paso.distance) ?? 0;
        const duracion = leerNumero(paso.duration) ?? 0;
        const tipo = leerTexto(maniobra.type);
        const modificador = leerTexto(maniobra.modifier);

        pasos.push(
          new PasoRutaReal(nombre, distancia, duracion, tipo, modificador),
        );
      }
    }

    return pasos;
  }

  private async _buscarPuntoDesvio(
    evento: EventoHidrico,
    estrategia: EstrategiaTransporte,
    eventos: readonly EventoHidrico[],
    origen: Coordenada,
    destino: Coordenada,
  ): Promise<Coordenada | null> {
    const radio = evento.calcularRadioAfectacionMetros();
    const distanciaDesvio = radio + RADIO_SEGURIDAD_DESVIO_METROS;
    const latitudRad = (evento.ubicacion.latitud * Math.PI) / 180;
    const metrosPorGradoLatitud = 111_320;
    const metrosPorGradoLongitud = Math.max(
      1,
      metrosPorGradoLatitud * Math.cos(latitudRad),
    );

    // La dirección base mira desde el evento hacia el punto medio del viaje;
    // los cuatro rumbos cardinales y sus diagonales cubren la salida segura.
    const anguloBase = Math.atan2(
      (origen.latitud + destino.latitud) / 2 - evento.ubicacion.latitud,
      (origen.longitud + destino.longitud) / 2 - evento.ubicacion.longitud,
    );
    const angulos = [
      anguloBase,
      anguloBase + Math.PI / 2,
      anguloBase - Math.PI / 2,
      anguloBase + Math.PI,
      anguloBase + Math.PI / 4,
      anguloBase - Math.PI / 4,
      anguloBase + (3 * Math.PI) / 4,
      anguloBase - (3 * Math.PI) / 4,
    ];

    for (const angulo of angulos) {
      const latitud =
        evento.ubicacion.latitud +
        (Math.cos(angulo) * distanciaDesvio) / metrosPorGradoLatitud;
      const longitud =
        evento.ubicacion.longitud +
        (Math.sin(angulo) * distanciaDesvio) / metrosPorGradoLongitud;

      let candidato: Coordenada;
      try {
        candidato = new Coordenada(
          latitud,
          longitud,
          this._resolverCota?.(latitud, longitud) ??
            Coordenada.COTA_POR_DEFECTO,
        );
      } catch {
        continue;
      }

      if (
        !this._estaFueraDeRiesgo(candidato, evento, estrategia, eventos)
      ) {
        continue;
      }

      const puntoCalle = await this._consultarNearest(
        estrategia.perfilOSRM,
        candidato,
      );
      if (
        puntoCalle &&
        this._estaFueraDeRiesgo(
          puntoCalle,
          evento,
          estrategia,
          eventos,
        )
      ) {
        return puntoCalle;
      }
    }

    return null;
  }

  private _estaFueraDeRiesgo(
    punto: Coordenada,
    eventoEvitar: EventoHidrico,
    estrategia: EstrategiaTransporte,
    eventos: readonly EventoHidrico[],
  ): boolean {
    for (const evento of eventos) {
      if (!evento.activo) {
        continue;
      }

      const distancia = this._transformador.calcularDistanciaPlanaMetros(
        punto,
        evento.ubicacion,
      );
      const margen = evento.calcularRadioAfectacionMetros() + 25;

      if (distancia > margen) {
        continue;
      }

      if (
        evento.id === eventoEvitar.id ||
        !estrategia.puedeTransitarEvento(evento)
      ) {
        return false;
      }
    }

    return true;
  }

  private async _consultarNearest(
    perfil: string,
    punto: Coordenada,
  ): Promise<Coordenada | null> {
    const url =
      `${OSRM_BASE}/nearest/v1/${perfil}/` +
      `${punto.longitud.toFixed(6)},${punto.latitud.toFixed(6)}?number=1`;

    try {
      const respuesta = await this._solicitarJson(url);
      if (!esObjeto(respuesta) || respuesta.code !== 'Ok') {
        return null;
      }

      const waypoint = leerArreglo(respuesta.waypoints)[0];
      if (!esObjeto(waypoint)) {
        return null;
      }

      const ubicacion = leerArreglo(waypoint.location);
      const longitud = leerNumero(ubicacion[0]);
      const latitud = leerNumero(ubicacion[1]);
      if (latitud === null || longitud === null) {
        return null;
      }

      return new Coordenada(
        latitud,
        longitud,
        this._resolverCota?.(latitud, longitud) ??
          Coordenada.COTA_POR_DEFECTO,
      );
    } catch {
      return null;
    }
  }

  private async _solicitarJson(url: string): Promise<unknown> {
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
          `El servicio de rutas respondió con estado ${respuesta.status}.`,
        );
      }

      return await respuesta.json();
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') {
        throw new Error(
          'El servicio de rutas tardó demasiado. Revisa la conexión e inténtalo de nuevo.',
        );
      }
      if (error instanceof Error) {
        throw error;
      }
      throw new Error('No fue posible consultar el servicio de rutas OSRM.');
    } finally {
      clearTimeout(temporizador);
    }
  }
}
