import { EstrategiaTransporte } from './EstrategiaTransporte';

/** Vehículo particular: perfil vial, velocidad urbana media y tolerancia media. */
export class ModoCarro extends EstrategiaTransporte {
  constructor() {
    super({
      id: 'carro',
      etiqueta: 'Carro',
      descripcion: 'Calles vehiculares, velocidad urbana y tolerancia media al agua.',
      perfilOSRM: 'driving',
      velocidadPromedioKmh: 24,
      tiranteMaximoCm: 18,
      color: '#38bdf8',
      factorTransito: 1.35,
      minutosPorEvento: 2,
      priorizaTroncales: false,
    });
  }
}
