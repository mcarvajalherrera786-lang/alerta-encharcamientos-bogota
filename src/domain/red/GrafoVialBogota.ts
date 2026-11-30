import type { Coordenada } from '../geodesia/Coordenada';
import { TransformadorGeodesico } from '../geodesia/TransformadorGeodesico';
import type { EventoHidrico } from '../eventos/EventoHidrico';
import type { ModoRuta } from './ModoRuta';
import { NodoVial } from './NodoVial';
import type { TramoVial } from './TramoVial';
import { obtenerEstrategia } from './estrategias/EstrategiaCostoRuta';

interface Arista {
  readonly nodoId: string;
  readonly tramo: TramoVial;
}

interface PasoRuta {
  readonly nodoId: string;
  readonly tramo: TramoVial;
}

export interface ResultadoRuta {
  readonly tramos: TramoVial[];
  readonly nodosRuta: Coordenada[];
  readonly distanciaTotalMetros: number;
  readonly costoTotal: number;
  readonly modo: ModoRuta;
  readonly eventosActivos: EventoHidrico[];
}

/**
 * Grafo no dirigido de la malla vial. Administra nodos y tramos, y resuelve
 * rutas con Dijkstra delegando el peso de cada arista a una estrategia.
 */
export class GrafoVialBogota {
  private readonly _nodos = new Map<string, NodoVial>();
  private readonly _tramos = new Map<string, TramoVial>();
  private readonly _adyacencias = new Map<string, Arista[]>();
  private readonly _transformador: TransformadorGeodesico;

  constructor(
    tramosIniciales: TramoVial[] = [],
    transformador: TransformadorGeodesico = new TransformadorGeodesico(),
  ) {
    this._transformador = transformador;

    for (const tramo of tramosIniciales) {
      this.agregarTramo(tramo);
    }
  }

  public agregarTramo(tramo: TramoVial): void {
    if (this._tramos.has(tramo.id)) {
      throw new Error(`Ya existe un tramo con id ${tramo.id}.`);
    }

    this._tramos.set(tramo.id, tramo);

    const nodoInicio = this.registrarNodo(tramo.nodoInicio);
    const nodoFin = this.registrarNodo(tramo.nodoFin);

    this.obtenerAdyacencia(nodoInicio.id).push({
      nodoId: nodoFin.id,
      tramo,
    });
    this.obtenerAdyacencia(nodoFin.id).push({
      nodoId: nodoInicio.id,
      tramo,
    });
  }

  public obtenerNodos(): NodoVial[] {
    return [...this._nodos.values()];
  }

  public obtenerTramos(): TramoVial[] {
    return [...this._tramos.values()];
  }

  public obtenerTramo(id: string): TramoVial | undefined {
    return this._tramos.get(id);
  }

  public encontrarNodoCercano(coordenada: Coordenada): NodoVial | null {
    let mejorNodo: NodoVial | null = null;
    let menorDistancia = Number.POSITIVE_INFINITY;

    for (const nodo of this._nodos.values()) {
      const distancia = this._transformador.calcularDistanciaPlanaMetros(
        coordenada,
        nodo.coordenada,
      );

      if (distancia < menorDistancia) {
        menorDistancia = distancia;
        mejorNodo = nodo;
      }
    }

    return mejorNodo;
  }

  /**
   * Asocia un evento al tramo más cercano (distancia punto–segmento).
   * Devuelve null si el grafo está vacío.
   */
  public asociarEventoAlTramoMasCercano(
    evento: EventoHidrico,
  ): TramoVial | null {
    let mejorTramo: TramoVial | null = null;
    let menorDistancia = Number.POSITIVE_INFINITY;

    for (const tramo of this._tramos.values()) {
      const distancia = tramo.distanciaAPuntoMetros(evento.ubicacion);

      if (distancia < menorDistancia) {
        menorDistancia = distancia;
        mejorTramo = tramo;
      }
    }

    if (mejorTramo) {
      mejorTramo.agregarEvento(evento);
    }

    return mejorTramo;
  }

  public calcularRutaOptima(
    origen: Coordenada,
    destino: Coordenada,
    modo: ModoRuta = 'RUTA_SEGURA_LLUVIA',
  ): ResultadoRuta | null {
    const nodoOrigen = this.encontrarNodoCercano(origen);
    const nodoDestino = this.encontrarNodoCercano(destino);

    if (!nodoOrigen || !nodoDestino) {
      return null;
    }

    if (nodoOrigen.id === nodoDestino.id) {
      return {
        tramos: [],
        nodosRuta: [nodoOrigen.coordenada],
        distanciaTotalMetros: 0,
        costoTotal: 0,
        modo,
        eventosActivos: [],
      };
    }

    const estrategia = obtenerEstrategia(modo);

    const distancias = new Map<string, number>();
    const anteriores = new Map<string, PasoRuta>();
    const noVisitados = new Set(this._nodos.keys());

    for (const idNodo of this._nodos.keys()) {
      distancias.set(idNodo, Number.POSITIVE_INFINITY);
    }
    distancias.set(nodoOrigen.id, 0);

    while (noVisitados.size > 0) {
      const nodoActualId = this.obtenerNodoDeMenorCosto(noVisitados, distancias);

      if (nodoActualId === null) {
        break;
      }

      const costoActual = distancias.get(nodoActualId);
      if (costoActual === undefined || costoActual === Number.POSITIVE_INFINITY) {
        break;
      }

      noVisitados.delete(nodoActualId);

      if (nodoActualId === nodoDestino.id) {
        break;
      }

      for (const arista of this.obtenerAdyacencia(nodoActualId)) {
        if (!noVisitados.has(arista.nodoId)) {
          continue;
        }

        const costoArista = estrategia.calcularCosto(arista.tramo);
        const costoTentativo = costoActual + costoArista;
        const costoConocido =
          distancias.get(arista.nodoId) ?? Number.POSITIVE_INFINITY;

        if (costoTentativo < costoConocido) {
          distancias.set(arista.nodoId, costoTentativo);
          anteriores.set(arista.nodoId, {
            nodoId: nodoActualId,
            tramo: arista.tramo,
          });
        }
      }
    }

    if (!anteriores.has(nodoDestino.id)) {
      return null;
    }

    const tramosRuta: TramoVial[] = [];
    const nodosRuta: Coordenada[] = [nodoDestino.coordenada];
    let idActual = nodoDestino.id;

    while (idActual !== nodoOrigen.id) {
      const paso = anteriores.get(idActual);

      if (!paso) {
        return null;
      }

      tramosRuta.unshift(paso.tramo);
      const nodoAnterior = this._nodos.get(paso.nodoId);

      if (!nodoAnterior) {
        return null;
      }

      nodosRuta.unshift(nodoAnterior.coordenada);
      idActual = paso.nodoId;
    }

    let distanciaTotalMetros = 0;
    const eventosActivos = new Map<string, EventoHidrico>();

    for (const tramo of tramosRuta) {
      distanciaTotalMetros += tramo.longitudMetros;

      for (const evento of tramo.eventosActivos) {
        eventosActivos.set(evento.id, evento);
      }
    }

    return {
      tramos: tramosRuta,
      nodosRuta,
      distanciaTotalMetros,
      costoTotal: distancias.get(nodoDestino.id) ?? 0,
      modo,
      eventosActivos: [...eventosActivos.values()],
    };
  }

  private registrarNodo(coordenada: Coordenada): NodoVial {
    const nodo = new NodoVial(coordenada);
    const existente = this._nodos.get(nodo.id);

    if (existente) {
      return existente;
    }

    this._nodos.set(nodo.id, nodo);
    this._adyacencias.set(nodo.id, []);
    return nodo;
  }

  private obtenerAdyacencia(idNodo: string): Arista[] {
    const aristas = this._adyacencias.get(idNodo);
    if (!aristas) {
      throw new Error(`El nodo ${idNodo} no existe en el grafo.`);
    }
    return aristas;
  }

  private obtenerNodoDeMenorCosto(
    noVisitados: ReadonlySet<string>,
    distancias: ReadonlyMap<string, number>,
  ): string | null {
    let mejorId: string | null = null;
    let menorCosto = Number.POSITIVE_INFINITY;

    for (const idNodo of noVisitados) {
      const costo = distancias.get(idNodo) ?? Number.POSITIVE_INFINITY;

      if (costo < menorCosto) {
        menorCosto = costo;
        mejorId = idNodo;
      }
    }

    return mejorId;
  }
}
