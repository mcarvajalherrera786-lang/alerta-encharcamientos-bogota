import { useEffect, useId, useState } from 'react';
import { MapPin, Search, X } from 'lucide-react';
import { Coordenada } from '../domain/geodesia/Coordenada';
import { geocodificadorNominatim } from '../domain/rutas';
import type { PuntoRutaGeo } from '../data/catalogoPuntos';

export interface BuscadorUbicacionProps {
  readonly etiqueta: string;
  readonly placeholder: string;
  readonly onSeleccion: (punto: PuntoRutaGeo) => void;
}

function aPuntoRuta(
  resultado: {
    id: string;
    nombre: string;
    direccion: string;
    latitud: number;
    longitud: number;
  },
): PuntoRutaGeo | null {
  try {
    return {
      id: `nominatim-${resultado.id}`,
      nombre: resultado.nombre,
      detalle: resultado.direccion,
      categoria: 'Búsqueda',
      coordenada: new Coordenada(resultado.latitud, resultado.longitud),
    };
  } catch {
    return null;
  }
}

/**
 * Buscador con autocompletado sobre Nominatim. Permite escribir una dirección,
 * un barrio o un edificio de Bogotá y seleccionar un resultado real.
 */
export function BuscadorUbicacion({
  etiqueta,
  placeholder,
  onSeleccion,
}: BuscadorUbicacionProps) {
  const [texto, setTexto] = useState('');
  const [resultados, setResultados] = useState<PuntoRutaGeo[]>([]);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [abierto, setAbierto] = useState(false);
  const idLista = useId();

  useEffect(() => {
    const consulta = texto.trim();

    if (consulta.length < 3) {
      return;
    }

    let activo = true;

    const temporizador = window.setTimeout(() => {
      geocodificadorNominatim
        .buscar(consulta)
        .then((respuesta) => {
          if (!activo) {
            return;
          }
          const puntos = respuesta
            .map(aPuntoRuta)
            .filter((punto): punto is PuntoRutaGeo => punto !== null);
          setResultados(puntos);
        })
        .catch((fallo: unknown) => {
          if (!activo) {
            return;
          }
          setResultados([]);
          setError(
            fallo instanceof Error
              ? fallo.message
              : 'No fue posible buscar direcciones.',
          );
        })
        .finally(() => {
          if (activo) {
            setCargando(false);
          }
        });
    }, 480);

    return () => {
      activo = false;
      window.clearTimeout(temporizador);
    };
  }, [texto]);

  const cambiarTexto = (valor: string) => {
    setTexto(valor);
    setAbierto(true);

    if (valor.trim().length < 3) {
      setResultados([]);
      setError(null);
      setCargando(false);
      return;
    }

    setError(null);
    setCargando(true);
  };

  const seleccionar = (punto: PuntoRutaGeo) => {
    onSeleccion(punto);
    setTexto('');
    setResultados([]);
    setAbierto(false);
    setCargando(false);
    setError(null);
  };

  const mostrarPanel =
    abierto && (texto.trim().length >= 3 || cargando || error !== null);

  return (
    <div className="place-search">
      <div className="place-search__field">
        <Search aria-hidden="true" />
        <input
          type="search"
          value={texto}
          placeholder={placeholder}
          aria-label={etiqueta}
          role="combobox"
          aria-autocomplete="list"
          aria-expanded={mostrarPanel}
          aria-controls={idLista}
          onChange={(event) => cambiarTexto(event.target.value)}
          onFocus={() => setAbierto(true)}
          onBlur={() => {
            window.setTimeout(() => setAbierto(false), 180);
          }}
          onKeyDown={(event) => {
            if (event.key === 'Escape') {
              setAbierto(false);
            }
            if (event.key === 'Enter' && resultados.length > 0) {
              event.preventDefault();
              seleccionar(resultados[0]);
            }
          }}
        />
        {texto.length > 0 && (
          <button
            type="button"
            className="place-search__clear"
            onClick={() => {
              setTexto('');
              setResultados([]);
              setCargando(false);
              setError(null);
            }}
            aria-label="Limpiar búsqueda"
            title="Limpiar búsqueda"
          >
            <X aria-hidden="true" />
          </button>
        )}
      </div>

      {mostrarPanel && (
        <div className="place-search__panel" id={idLista} role="listbox">
          {cargando && (
            <p className="place-search__status">
              <span className="place-search__spinner" />
              Buscando direcciones en Bogotá...
            </p>
          )}

          {!cargando && error && (
            <p className="place-search__status place-search__status--error">
              {error}
            </p>
          )}

          {!cargando && !error && resultados.length === 0 && (
            <p className="place-search__status">
              No encontramos direcciones con ese texto. Prueba con “Calle 45”
              o “Parque Simón Bolívar”.
            </p>
          )}

          {!cargando &&
            !error &&
            resultados.map((punto) => (
              <button
                key={punto.id}
                type="button"
                role="option"
                aria-selected={false}
                className="place-search__result"
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => seleccionar(punto)}
              >
                <MapPin aria-hidden="true" />
                <span>
                  <strong>{punto.nombre}</strong>
                  <small>{punto.detalle}</small>
                </span>
              </button>
            ))}
        </div>
      )}
    </div>
  );
}
