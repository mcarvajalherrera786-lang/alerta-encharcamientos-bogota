import { EstrategiaTransporte } from './EstrategiaTransporte';

/** Peatón: andenes y senderos, evitando cualquier lámina de agua o sumidero. */
export class ModoPeaton extends EstrategiaTransporte {
  constructor() {
    super({
      id: 'peaton',
      etiqueta: 'A pie',
      descripcion: 'Andenes y senderos, evitando encharcamientos y sumideros.',
      perfilOSRM: 'foot',
      velocidadPromedioKmh: 5,
      tiranteMaximoCm: 0,
      color: '#fb7185',
      factorTransito: 1.05,
      minutosPorEvento: 6,
      priorizaTroncales: false,
    });
  }
}
