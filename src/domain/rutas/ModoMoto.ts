import { EstrategiaTransporte } from './EstrategiaTransporte';

/** Motocicleta: ágil en el tráfico, pero muy sensible a caídas por agua. */
export class ModoMoto extends EstrategiaTransporte {
  constructor() {
    super({
      id: 'moto',
      etiqueta: 'Moto',
      descripcion: 'Perfil ágil en tráfico, con baja tolerancia a encharcamientos.',
      perfilOSRM: 'driving',
      velocidadPromedioKmh: 29,
      tiranteMaximoCm: 8,
      color: '#f59e0b',
      factorTransito: 1.16,
      minutosPorEvento: 3,
      priorizaTroncales: false,
    });
  }
}
