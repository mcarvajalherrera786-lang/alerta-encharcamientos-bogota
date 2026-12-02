import { Coordenada } from '../geodesia/Coordenada';
import type { TransformadorGeodesico } from '../geodesia/TransformadorGeodesico';
import {
  EstrategiaTransporte,
  type CorredorTroncal,
} from './EstrategiaTransporte';

const CORREDORES_TRONCALES: readonly CorredorTroncal[] = [
  { nombre: 'Av. Caracas', latitud: 4.5975, longitud: -74.0745 },
  { nombre: 'Av. Caracas · Calle 45', latitud: 4.6338, longitud: -74.0655 },
  { nombre: 'Av. Caracas · Calle 72', latitud: 4.6585, longitud: -74.0587 },
  { nombre: 'NQS · Calle 26', latitud: 4.6175, longitud: -74.0825 },
  { nombre: 'NQS · Calle 13', latitud: 4.6115, longitud: -74.0845 },
  { nombre: 'Calle 80 · Av. 68', latitud: 4.6815, longitud: -74.0895 },
  { nombre: 'Calle 80 · Av. Boyacá', latitud: 4.7005, longitud: -74.1145 },
  { nombre: 'Av. Américas · Cra 50', latitud: 4.6215, longitud: -74.0975 },
  { nombre: 'Av. Américas · Portal', latitud: 4.6280, longitud: -74.1530 },
  { nombre: 'Av. Suba · Calle 100', latitud: 4.6860, longitud: -74.0580 },
  { nombre: 'Av. Suba · Calle 127', latitud: 4.7040, longitud: -74.0720 },
  { nombre: 'Calle 26 · Av. 68', latitud: 4.6500, longitud: -74.1030 },
  { nombre: 'Calle 26 · Corferias', latitud: 4.6320, longitud: -74.0890 },
  { nombre: 'Autopista Norte · Héroes', latitud: 4.6675, longitud: -74.0565 },
];

/**
 * Transporte público: representa el componente troncal de TransMilenio y los
 * corredores alimentadores del SITP. OSRM entrega la geometría real y esta
 * estrategia puntúa las alternativas que pasan cerca de una troncal.
 */
export class ModoTransportePublico extends EstrategiaTransporte {
  private readonly _puntosTroncales: readonly Coordenada[];

  constructor() {
    super({
      id: 'transporte-publico',
      etiqueta: 'TransMilenio / SITP',
      descripcion: 'Prioriza corredores troncales e indica estaciones cercanas.',
      perfilOSRM: 'driving',
      velocidadPromedioKmh: 21,
      tiranteMaximoCm: 15,
      color: '#a78bfa',
      factorTransito: 1.5,
      minutosPorEvento: 3,
      priorizaTroncales: true,
    });

    this._puntosTroncales = CORREDORES_TRONCALES.map(
      (corredor) =>
        new Coordenada(corredor.latitud, corredor.longitud, 2600),
    );
  }

  public override get corredoresTroncales(): readonly CorredorTroncal[] {
    return CORREDORES_TRONCALES;
  }

  public override puntajePreferencia(
    geometria: readonly Coordenada[],
    transformador: TransformadorGeodesico,
  ): number {
    if (geometria.length === 0) {
      return 0;
    }

    let verticesCercanos = 0;
    for (const coordenada of geometria) {
      const cerca = this._puntosTroncales.some(
        (troncal) =>
          transformador.calcularDistanciaPlanaMetros(coordenada, troncal) <=
          380,
      );
      if (cerca) {
        verticesCercanos += 1;
      }
    }

    return verticesCercanos / geometria.length;
  }
}
