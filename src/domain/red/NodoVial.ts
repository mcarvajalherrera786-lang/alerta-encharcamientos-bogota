import type { Coordenada } from '../geodesia/Coordenada';

/** Nodo de la malla vial. Su identidad se deriva de la coordenada. */
export class NodoVial {
  private readonly _id: string;
  private readonly _coordenada: Coordenada;

  constructor(coordenada: Coordenada, id?: string) {
    this._coordenada = coordenada;
    this._id = id ?? NodoVial.generarId(coordenada);
  }

  public static generarId(coordenada: Coordenada): string {
    return `N-${coordenada.latitud.toFixed(6)}-${coordenada.longitud.toFixed(6)}`;
  }

  public get id(): string {
    return this._id;
  }

  public get coordenada(): Coordenada {
    return this._coordenada;
  }

  public get latitud(): number {
    return this._coordenada.latitud;
  }

  public get longitud(): number {
    return this._coordenada.longitud;
  }
}
