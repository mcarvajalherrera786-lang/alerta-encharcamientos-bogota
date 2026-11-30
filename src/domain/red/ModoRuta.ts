/**
 * Estrategias de enrutamiento disponibles. Se modelan como unión de strings
 * (en lugar de enum) para que el código sea compatible con `erasableSyntaxOnly`.
 */
export type ModoRuta = 'RUTA_MAS_CORTA' | 'RUTA_SEGURA_LLUVIA';

export const ModoRuta = {
  RUTA_MAS_CORTA: 'RUTA_MAS_CORTA',
  RUTA_SEGURA_LLUVIA: 'RUTA_SEGURA_LLUVIA',
} as const satisfies Record<string, ModoRuta>;

export const ETIQUETAS_MODO: Readonly<Record<ModoRuta, string>> = {
  RUTA_MAS_CORTA: 'Ruta más corta',
  RUTA_SEGURA_LLUVIA: 'Ruta segura de lluvia',
};
