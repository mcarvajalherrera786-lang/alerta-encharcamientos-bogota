import type {
  EstrategiaTransporte,
  ModoTransporteId,
} from './EstrategiaTransporte';
import { ModoBicicleta } from './ModoBicicleta';
import { ModoCarro } from './ModoCarro';
import { ModoMoto } from './ModoMoto';
import { ModoPeaton } from './ModoPeaton';
import { ModoTransportePublico } from './ModoTransportePublico';

export { EstrategiaTransporte } from './EstrategiaTransporte';
export type {
  CorredorTroncal,
  ModoTransporteId,
  ParametrosEstrategia,
  PerfilOSRM,
} from './EstrategiaTransporte';
export { ModoCarro } from './ModoCarro';
export { ModoMoto } from './ModoMoto';
export { ModoBicicleta } from './ModoBicicleta';
export { ModoTransportePublico } from './ModoTransportePublico';
export { ModoPeaton } from './ModoPeaton';
export { RutaReal, PasoRutaReal } from './RutaReal';
export type { ConflictoHidrico, ParametrosRutaReal } from './RutaReal';
export { EnrutadorVialReal } from './EnrutadorVialReal';
export type { ParRutasReales } from './EnrutadorVialReal';
export {
  GeocodificadorNominatim,
  geocodificadorNominatim,
} from './GeocodificadorNominatim';
export type { ResultadoGeocodificacion } from './GeocodificadorNominatim';

const MODOS: readonly EstrategiaTransporte[] = [
  new ModoCarro(),
  new ModoMoto(),
  new ModoBicicleta(),
  new ModoTransportePublico(),
  new ModoPeaton(),
];

/** Catálogo disponible para la interfaz y la fábrica de estrategias. */
export const ESTRATEGIAS_TRANSPORTE = MODOS;

export function obtenerEstrategiaTransporte(
  id: ModoTransporteId,
): EstrategiaTransporte {
  const estrategia = ESTRATEGIAS_TRANSPORTE.find((modo) => modo.id === id);
  if (!estrategia) {
    throw new Error(`Modo de transporte no reconocido: ${id}.`);
  }
  return estrategia;
}
