import type { ModoRuta } from '../ModoRuta';
import type { TramoVial } from '../TramoVial';

/**
 * Patrón Strategy: cada modo de enrutamiento encapsula su propia forma de
 * valorar una arista del grafo. Dijkstra sólo consume el costo resultante.
 */
export interface EstrategiaCostoRuta {
  readonly modo: ModoRuta;
  calcularCosto(tramo: TramoVial): number;
}

/** Minimiza estrictamente la longitud geométrica. */
export class EstrategiaRutaMasCorta implements EstrategiaCostoRuta {
  public readonly modo: ModoRuta = 'RUTA_MAS_CORTA';

  public calcularCosto(tramo: TramoVial): number {
    return tramo.longitudMetros;
  }
}

/**
 * Penaliza tramos con pendiente baja (< 0.5 %) y suma la penalización
 * polimórfica de cada evento hídrico activo.
 */
export class EstrategiaRutaSeguraLluvia implements EstrategiaCostoRuta {
  public readonly modo: ModoRuta = 'RUTA_SEGURA_LLUVIA';

  public calcularCosto(tramo: TramoVial): number {
    const pendienteAbsoluta = Math.abs(tramo.pendientePorcentaje);

    let factorPendiente = 1;
    if (pendienteAbsoluta < 0.5) {
      factorPendiente = 1.8;
    } else if (pendienteAbsoluta < 1) {
      factorPendiente = 1.2;
    }

    let penalizacionEventos = 0;
    for (const evento of tramo.eventosActivos) {
      penalizacionEventos += evento.calcularPenalizacionRuta();
    }

    return tramo.longitudMetros * factorPendiente + penalizacionEventos;
  }
}

export function obtenerEstrategia(modo: ModoRuta): EstrategiaCostoRuta {
  return modo === 'RUTA_MAS_CORTA'
    ? new EstrategiaRutaMasCorta()
    : new EstrategiaRutaSeguraLluvia();
}
