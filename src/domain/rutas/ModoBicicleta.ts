import { EstrategiaTransporte } from './EstrategiaTransporte';

/** Bicicleta: perfil ciclista, prioriza vías calmadas y ciclorrutas. */
export class ModoBicicleta extends EstrategiaTransporte {
  constructor() {
    super({
      id: 'bicicleta',
      etiqueta: 'Bicicleta',
      descripcion: 'Perfil ciclista y vías calmadas, con tolerancia mínima al agua.',
      perfilOSRM: 'cycling',
      velocidadPromedioKmh: 15,
      tiranteMaximoCm: 3,
      color: '#34d399',
      factorTransito: 1.1,
      minutosPorEvento: 4,
      priorizaTroncales: false,
    });
  }
}
