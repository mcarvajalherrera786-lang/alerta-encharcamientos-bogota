import { useEffect, useMemo, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowLeftRight,
  BookOpen,
  Box,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  CloudRain,
  Compass,
  Download,
  Droplets,
  GitBranch,
  Info,
  Layers,
  Lock,
  MapPin,
  Navigation,
  Plus,
  Radio,
  RotateCcw,
  Route,
  Search,
  ShieldAlert,
  Shuffle,
  TrendingUp,
  Waves,
  X,
} from 'lucide-react';
import { MapView, type VistaMapa } from './components/MapView';
import {
  LOCALIDADES_BOGOTA,
  LOCALIDAD_TODAS,
  obtenerRepositorioGeoespacial,
  type NuevoReporteCiudadano,
  type PuntoInteresGeo,
} from './data/bogotaGeoData';
import { GLOSARIO_CIUDADANO } from './data/glosario';
import { Coordenada } from './domain/geodesia/Coordenada';
import {
  DesbordamientoCanal,
  EncharcamientoVia,
  EventoHidrico,
  SumideroObstruido,
} from './domain/eventos';
import type { SeveridadEvento } from './domain/eventos';
import type { ResultadoRuta } from './domain/red/GrafoVialBogota';
import type { TramoVial } from './domain/red/TramoVial';
import './App.css';

type TipoEventoFormulario = 'encharcamiento' | 'sumidero' | 'desbordamiento';
type VistaModal = 'reporte' | 'arquitectura' | 'diccionario' | null;
type DetalleRuta = 'segura' | 'tradicional';
type FiltroEventos = 'todos' | 'activos' | 'resueltos';
type LocalidadMapa = string;

const VELOCIDAD_PROMEDIO_KMH = 22;
const MINUTOS_POR_EVENTO_ACTIVO = 2;

const COMPONENTES_POR_TIPO: Readonly<
  Record<TipoEventoFormulario, { titulo: string; descripcion: string }>
> = {
  encharcamiento: {
    titulo: 'Encharcamiento',
    descripcion: 'Agua acumulada en la calzada',
  },
  sumidero: {
    titulo: 'Sumidero',
    descripcion: 'Obstrucción del drenaje',
  },
  desbordamiento: {
    titulo: 'Desbordamiento',
    descripcion: 'Canal o río desbordado',
  },
};

const formatoEntero = new Intl.NumberFormat('es-CO', {
  maximumFractionDigits: 0,
});
const formatoDecimal = new Intl.NumberFormat('es-CO', {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});
const UBICACION_POR_DEFECTO = new Coordenada(4.648, -74.09, 2555);

function formatearDistancia(metros: number): string {
  return `${formatoEntero.format(Math.round(metros))} m`;
}

function formatearTiempo(minutos: number): string {
  const total = Math.max(0, Math.round(minutos));
  if (total < 60) {
    return `${total} min`;
  }
  const horas = Math.floor(total / 60);
  const resto = total % 60;
  return `${horas} h ${resto} min`;
}

function normalizarTexto(texto: string): string {
  return texto
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLocaleLowerCase('es-CO');
}

function AyudaTermino({ texto }: { readonly texto: string }) {
  return (
    <span
      className="help-icon"
      role="img"
      aria-label={texto}
      title={texto}
    >
      ?
    </span>
  );
}

function desnivelAcumulado(ruta: ResultadoRuta | null): number {
  if (!ruta || ruta.nodosRuta.length < 2) {
    return 0;
  }

  let acumulado = 0;
  for (let indice = 1; indice < ruta.nodosRuta.length; indice += 1) {
    const diferencia =
      ruta.nodosRuta[indice].cotaOrto - ruta.nodosRuta[indice - 1].cotaOrto;
    if (diferencia > 0) {
      acumulado += diferencia;
    }
  }
  return acumulado;
}

interface MetricasRuta {
  readonly distanciaMetros: number;
  readonly desnivelMetros: number;
  readonly eventosActivos: number;
  readonly tiempoMinutos: number;
  readonly tramos: number;
}

function calcularMetricas(ruta: ResultadoRuta | null): MetricasRuta | null {
  if (!ruta) {
    return null;
  }

  const minutosBase =
    ruta.distanciaTotalMetros / ((VELOCIDAD_PROMEDIO_KMH * 1000) / 60);

  return {
    distanciaMetros: ruta.distanciaTotalMetros,
    desnivelMetros: desnivelAcumulado(ruta),
    eventosActivos: ruta.eventosActivos.length,
    tiempoMinutos:
      minutosBase + ruta.eventosActivos.length * MINUTOS_POR_EVENTO_ACTIVO,
    tramos: ruta.tramos.length,
  };
}

function iconoEvento(evento: EventoHidrico) {
  if (evento instanceof EncharcamientoVia) {
    return <Droplets aria-hidden="true" />;
  }
  if (evento instanceof SumideroObstruido) {
    return <Waves aria-hidden="true" />;
  }
  if (evento instanceof DesbordamientoCanal) {
    return <AlertTriangle aria-hidden="true" />;
  }
  return <Activity aria-hidden="true" />;
}

function claseEvento(evento: EventoHidrico): string {
  if (evento instanceof EncharcamientoVia) {
    return 'encharcamiento';
  }
  if (evento instanceof SumideroObstruido) {
    return 'sumidero';
  }
  if (evento instanceof DesbordamientoCanal) {
    return 'desbordamiento';
  }
  return 'base';
}

function detalleEvento(evento: EventoHidrico): string {
  if (evento instanceof EncharcamientoVia) {
    return `Tirante de ${evento.tiranteAguaCm.toFixed(0)} cm sobre la calzada`;
  }
  if (evento instanceof SumideroObstruido) {
    return `${evento.porcentajeObstruccion.toFixed(0)} % de obstrucción · ${evento.codigoSumideroIDECA}`;
  }
  if (evento instanceof DesbordamientoCanal) {
    return `Desborde de ${evento.cuerpoAgua}`;
  }
  return evento.obtenerTipo();
}

function formatearHora(fecha: Date): string {
  return new Intl.DateTimeFormat('es-CO', {
    hour: '2-digit',
    minute: '2-digit',
  }).format(fecha);
}

function claseVulnerabilidad(indice: number): string {
  if (indice >= 60) {
    return 'alta';
  }
  if (indice >= 30) {
    return 'media';
  }
  return 'baja';
}

function estimarCota(
  latitud: number,
  longitud: number,
  tramos: readonly TramoVial[],
): number {
  let menorDistancia = Number.POSITIVE_INFINITY;
  let cota = UBICACION_POR_DEFECTO.cotaOrto;

  for (const tramo of tramos) {
    for (const coordenada of [tramo.nodoInicio, tramo.nodoFin]) {
      const dLat = coordenada.latitud - latitud;
      const dLon = coordenada.longitud - longitud;
      const distancia = dLat * dLat + dLon * dLon;

      if (distancia < menorDistancia) {
        menorDistancia = distancia;
        cota = coordenada.cotaOrto;
      }
    }
  }

  return Math.round(cota);
}

function rutasCoinciden(
  rutaA: ResultadoRuta | null,
  rutaB: ResultadoRuta | null,
): boolean {
  if (!rutaA || !rutaB) {
    return false;
  }

  if (rutaA.tramos.length !== rutaB.tramos.length) {
    return false;
  }

  const ids = new Set(rutaA.tramos.map((tramo) => tramo.id));
  return rutaB.tramos.every((tramo) => ids.has(tramo.id));
}

export function App() {
  const [repositorio] = useState(() => obtenerRepositorioGeoespacial());
  const [versionRed, setVersionRed] = useState(0);

  const [origenId, setOrigenId] = useState('aeropuerto');
  const [destinoId, setDestinoId] = useState('calle26-100');
  const [detalleRuta, setDetalleRuta] = useState<DetalleRuta>('segura');
  const [filtroEventos, setFiltroEventos] = useState<FiltroEventos>('activos');
  const [localidadMapa, setLocalidadMapa] =
    useState<LocalidadMapa>('todas');
  const [vistaMapa, setVistaMapa] = useState<VistaMapa | null>(null);
  const [solicitudEncuadreRuta, setSolicitudEncuadreRuta] = useState(0);
  const listaLocalidadesRef = useRef<HTMLDivElement | null>(null);

  const [vistaModal, setVistaModal] = useState<VistaModal>(null);
  const [busquedaDiccionario, setBusquedaDiccionario] = useState('');
  const [toast, setToast] = useState<string | null>(null);

  const [tipoEvento, setTipoEvento] =
    useState<TipoEventoFormulario>('encharcamiento');
  const [latitud, setLatitud] = useState('4.64800');
  const [longitud, setLongitud] = useState('-74.09000');
  const [cota, setCota] = useState('2555');
  const [severidad, setSeveridad] = useState<SeveridadEvento>(2);
  const [tirante, setTirante] = useState('38');
  const [obstruccion, setObstruccion] = useState('85');
  const [codigoSumidero, setCodigoSumidero] = useState('SUM-BOG-9001');
  const [cuerpoAgua, setCuerpoAgua] = useState('Canal Salitre');
  const [errorFormulario, setErrorFormulario] = useState<string | null>(null);

  useEffect(() => {
    return repositorio.suscribir(() => {
      setVersionRed((version) => version + 1);
    });
  }, [repositorio]);

  useEffect(() => {
    if (!toast) {
      return;
    }

    const temporizador = window.setTimeout(() => setToast(null), 5200);
    return () => window.clearTimeout(temporizador);
  }, [toast]);

  useEffect(() => {
    document.body.classList.toggle('modal-open', vistaModal !== null);
    return () => document.body.classList.remove('modal-open');
  }, [vistaModal]);

  useEffect(() => {
    const contenedor = listaLocalidadesRef.current;
    if (!contenedor) {
      return;
    }

    const activa = contenedor.querySelector<HTMLButtonElement>(
      `[data-localidad-id="${localidadMapa}"]`,
    );
    activa?.scrollIntoView({
      behavior: 'smooth',
      block: 'nearest',
      inline: 'center',
    });
  }, [localidadMapa]);

  const red = useMemo(
    () => ({ ...repositorio.obtenerRed(), version: versionRed }),
    [repositorio, versionRed],
  );
  const { grafo, tramos, eventos, puntos } = red;

  const glosarioFiltrado = useMemo(() => {
    const consulta = normalizarTexto(busquedaDiccionario.trim());

    if (consulta.length === 0) {
      return GLOSARIO_CIUDADANO;
    }

    return GLOSARIO_CIUDADANO.filter((termino) =>
      normalizarTexto(
        `${termino.termino} ${termino.categoria} ${termino.definicion} ${termino.ejemplo}`,
      ).includes(consulta),
    );
  }, [busquedaDiccionario]);

  // Si una red importada no trae puntos de interés, se usan sus nodos.
  const puntosSeleccion = useMemo<PuntoInteresGeo[]>(() => {
    if (puntos.length > 0) {
      return puntos;
    }

    return grafo.obtenerNodos().map((nodo, indice) => ({
      id: nodo.id,
      nombre: `Nodo ${indice + 1}`,
      detalle: `${nodo.latitud.toFixed(4)}, ${nodo.longitud.toFixed(4)}`,
      coordenada: nodo.coordenada,
    }));
  }, [puntos, grafo]);

  const puntoOrigen =
    puntosSeleccion.find((punto) => punto.id === origenId) ?? puntosSeleccion[0];
  const puntoDestino =
    puntosSeleccion.find((punto) => punto.id === destinoId) ??
    puntosSeleccion.find((punto) => punto.id !== puntoOrigen?.id) ??
    puntosSeleccion[0];

  const origen = puntoOrigen?.coordenada ?? UBICACION_POR_DEFECTO;
  const destino = puntoDestino?.coordenada ?? UBICACION_POR_DEFECTO;

  const { rutaSegura, rutaCorta } = useMemo(
    () => ({
      version: versionRed,
      rutaSegura: grafo.calcularRutaOptima(
        origen,
        destino,
        'RUTA_SEGURA_LLUVIA',
      ),
      rutaCorta: grafo.calcularRutaOptima(origen, destino, 'RUTA_MAS_CORTA'),
    }),
    [grafo, origen, destino, versionRed],
  );

  const eventosActivos = useMemo(
    () => eventos.filter((evento) => evento.activo),
    [eventos],
  );
  const eventosResueltos = useMemo(
    () => eventos.filter((evento) => !evento.activo),
    [eventos],
  );
  const eventosVisibles = useMemo(() => {
    if (filtroEventos === 'activos') {
      return eventosActivos;
    }
    if (filtroEventos === 'resueltos') {
      return eventosResueltos;
    }
    return eventos;
  }, [eventos, eventosActivos, eventosResueltos, filtroEventos]);

  const mismoPunto = Boolean(
    puntoOrigen &&
      puntoDestino &&
      (puntoOrigen.id === puntoDestino.id ||
        (origen.latitud === destino.latitud &&
          origen.longitud === destino.longitud)),
  );

  const metricas = useMemo(() => {
    if (mismoPunto) {
      return null;
    }

    const segura = calcularMetricas(rutaSegura);
    const tradicional = calcularMetricas(rutaCorta);

    if (!segura || !tradicional || !rutaSegura || !rutaCorta) {
      return null;
    }

    const eventosSegura = new Set(
      rutaSegura.eventosActivos.map((evento) => evento.id),
    );
    const criticosEvitados = rutaCorta.eventosActivos.filter(
      (evento) => !eventosSegura.has(evento.id),
    ).length;
    const diferenciaDistancia =
      rutaSegura.distanciaTotalMetros - rutaCorta.distanciaTotalMetros;
    const coinciden = rutasCoinciden(rutaSegura, rutaCorta);

    return {
      segura,
      tradicional,
      criticosEvitados,
      diferenciaDistancia,
      coinciden,
    };
  }, [rutaSegura, rutaCorta, mismoPunto]);

  const rutaDetalle = detalleRuta === 'segura' ? rutaSegura : rutaCorta;

  const puntoReporte = useMemo(() => {
    if (vistaModal !== 'reporte') {
      return null;
    }

    const latitudNumero = Number.parseFloat(latitud);
    const longitudNumero = Number.parseFloat(longitud);
    const cotaNumero = Number.parseFloat(cota);

    if (
      !Number.isFinite(latitudNumero) ||
      !Number.isFinite(longitudNumero) ||
      !Number.isFinite(cotaNumero)
    ) {
      return null;
    }

    try {
      return new Coordenada(latitudNumero, longitudNumero, cotaNumero);
    } catch {
      return null;
    }
  }, [vistaModal, latitud, longitud, cota]);

  const intercambiarPuntos = () => {
    setOrigenId(puntoDestino?.id ?? '');
    setDestinoId(puntoOrigen?.id ?? '');
  };

  const desplazarLocalidades = (direccion: -1 | 1) => {
    const contenedor = listaLocalidadesRef.current;
    if (!contenedor) {
      return;
    }

    contenedor.scrollBy({
      left: direccion * Math.max(180, contenedor.clientWidth * 0.65),
      behavior: 'smooth',
    });
  };

  const seleccionarLocalidad = (id: LocalidadMapa) => {
    const localidad =
      LOCALIDADES_BOGOTA.find((item) => item.id === id) ?? LOCALIDAD_TODAS;

    setLocalidadMapa(localidad.id);
    setVistaMapa({
      id: `${localidad.id}-${Date.now()}`,
      latitud: localidad.latitud,
      longitud: localidad.longitud,
      zoom: localidad.zoom,
    });
  };

  const confirmarRutas = () => {
    if (mismoPunto) {
      setToast(
        'El origen y el destino son el mismo punto. Elige dos lugares distintos para calcular una ruta.',
      );
      return;
    }

    if (!metricas) {
      setToast(
        'No encontramos una ruta posible entre esos puntos. Prueba con otro origen y destino.',
      );
      return;
    }

    setSolicitudEncuadreRuta((solicitud) => solicitud + 1);
    setToast(
      `Rutas calculadas: ${formatearDistancia(metricas.tradicional.distanciaMetros)} por la tradicional y ${formatearDistancia(metricas.segura.distanciaMetros)} por la segura.`,
    );
  };

  const alternarEvento = (evento: EventoHidrico) => {
    const actualizado = repositorio.alternarEvento(evento.id);
    if (actualizado) {
      setToast(
        `${actualizado.id} ${actualizado.activo ? 'reactivado' : 'marcado como resuelto'}.`,
      );
    }
  };

  const abrirReporteManual = () => {
    setErrorFormulario(null);
    setVistaModal('reporte');
  };

  const abrirArquitectura = () => {
    setVistaModal('arquitectura');
  };

  const abrirDiccionario = () => {
    setBusquedaDiccionario('');
    setVistaModal('diccionario');
  };

  const manejarClicMapa = (latitudMapa: number, longitudMapa: number) => {
    setLatitud(latitudMapa.toFixed(5));
    setLongitud(longitudMapa.toFixed(5));
    setCota(estimarCota(latitudMapa, longitudMapa, tramos).toString());
    setErrorFormulario(null);
    setVistaModal('reporte');
  };

  const registrarEvento = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorFormulario(null);

    try {
      const latitudNumero = Number.parseFloat(latitud);
      const longitudNumero = Number.parseFloat(longitud);
      const cotaNumero = Number.parseFloat(cota);

      if (
        !Number.isFinite(latitudNumero) ||
        !Number.isFinite(longitudNumero) ||
        !Number.isFinite(cotaNumero)
      ) {
        throw new Error(
          'Latitud, longitud y cota deben ser números válidos.',
        );
      }

      const base = {
        latitud: latitudNumero,
        longitud: longitudNumero,
        cota: cotaNumero,
        severidad,
      };

      let reporte: NuevoReporteCiudadano;

      if (tipoEvento === 'encharcamiento') {
        const tiranteNumero = Number.parseFloat(tirante);
        if (!Number.isFinite(tiranteNumero) || tiranteNumero < 0) {
          throw new Error('El tirante de agua debe ser un número positivo.');
        }
        reporte = {
          ...base,
          tipo: 'encharcamiento',
          tiranteAguaCm: tiranteNumero,
        };
      } else if (tipoEvento === 'sumidero') {
        const obstruccionNumero = Number.parseFloat(obstruccion);
        if (
          !Number.isFinite(obstruccionNumero) ||
          obstruccionNumero < 0 ||
          obstruccionNumero > 100
        ) {
          throw new Error('La obstrucción debe estar entre 0 y 100 %.');
        }
        reporte = {
          ...base,
          tipo: 'sumidero',
          porcentajeObstruccion: obstruccionNumero,
          codigoSumideroIDECA: codigoSumidero,
        };
      } else {
        reporte = {
          ...base,
          tipo: 'desbordamiento',
          cuerpoAgua,
        };
      }

      const { evento, tramo } =
        repositorio.agregarReporteCiudadano(reporte);

      setVistaModal(null);
      setFiltroEventos('activos');
      setToast(
        `${evento.id} registrado en ${tramo.nombreVia} · ${evento.obtenerTipo()}.`,
      );
    } catch (error) {
      setErrorFormulario(
        error instanceof Error
          ? error.message
          : 'No fue posible registrar el evento.',
      );
    }
  };

  const descargarGeoJSON = () => {
    const contenido = repositorio.exportarGeoJSONTexto(2);
    const blob = new Blob([contenido], {
      type: 'application/geo+json;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const enlace = document.createElement('a');
    const fecha = new Date().toISOString().slice(0, 10);
    enlace.href = url;
    enlace.download = `encharcamientos-bogota-${fecha}.geojson`;
    document.body.appendChild(enlace);
    enlace.click();
    enlace.remove();
    URL.revokeObjectURL(url);
    setToast(
      `GeoJSON exportado: ${eventos.length} reportes y ${tramos.length} tramos.`,
    );
  };

  const reiniciarRed = () => {
    const confirmado = window.confirm(
      'Se borrarán los reportes y cambios guardados en este navegador y se restaurará la red inicial de Bogotá. ¿Deseas continuar?',
    );

    if (!confirmado) {
      return;
    }

    repositorio.reiniciar();
    setOrigenId('aeropuerto');
    setDestinoId('calle26-100');
    setFiltroEventos('activos');
    setLocalidadMapa(LOCALIDAD_TODAS.id);
    setVistaMapa({
      id: `${LOCALIDAD_TODAS.id}-${Date.now()}`,
      latitud: LOCALIDAD_TODAS.latitud,
      longitud: LOCALIDAD_TODAS.longitud,
      zoom: LOCALIDAD_TODAS.zoom,
    });
    setToast(
      'Datos iniciales de Bogotá restaurados: red vial, eventos y puntos de interés recuperados.',
    );
  };

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="brand">
          <div className="brand__mark">
            <CloudRain aria-hidden="true" />
          </div>
          <div className="brand__copy">
            <div className="brand__title-row">
              <h1>Alerta de Encharcamientos y Rutas Seguras</h1>
              <span className="city-badge">Bogotá D.C.</span>
            </div>
            <p>Geodesia MAGNA-SIRGAS · Dijkstra · Reportes ciudadanos</p>
          </div>
        </div>

        <div className="header-actions">
          <span className="status-pill">
            <span className="status-pill__dot" />
            {eventosActivos.length} alertas activas
          </span>
          <span className="epsg-pill">
            EPSG:4326 → 9377
            <AyudaTermino texto="MAGNA-SIRGAS EPSG:9377 es el sistema oficial de coordenadas planas de Colombia; permite medir distancias exactas en metros." />
          </span>
          <button
            type="button"
            className="btn btn--ghost"
            onClick={abrirDiccionario}
            aria-label="Abrir diccionario ciudadano"
            title="Abrir diccionario ciudadano"
          >
            <BookOpen aria-hidden="true" />
            <span>Diccionario</span>
          </button>
          <button
            type="button"
            className="btn btn--ghost"
            onClick={abrirArquitectura}
            aria-label="Abrir arquitectura POO y geodesia"
            title="Abrir arquitectura POO y geodesia"
          >
            <Layers aria-hidden="true" />
            <span>Arquitectura</span>
          </button>
          <button
            type="button"
            className="btn btn--primary"
            onClick={abrirReporteManual}
            aria-label="Reportar un evento hídrico"
            title="Reportar un evento hídrico"
          >
            <Plus aria-hidden="true" />
            <span>Reportar evento</span>
          </button>
        </div>
      </header>

      <div className="workspace">
        <aside className="sidebar">
          <details className="quick-guide" open>
            <summary>
              <span className="quick-guide__icon">
                <Compass aria-hidden="true" />
              </span>
              <span className="quick-guide__copy">
                <strong>Cómo usar este sistema</strong>
                <small>Guía rápida en 3 pasos</small>
              </span>
            </summary>
            <ol className="quick-guide__steps">
              <li>
                <b>Consulta puntos críticos</b>
                <span>
                  Revisa los tramos amarillos y rojos y los eventos activos del
                  mapa.
                </span>
              </li>
              <li>
                <b>Calcula tu ruta segura en lluvias</b>
                <span>
                  Elige origen y destino y compara la ruta tradicional con la
                  segura.
                </span>
              </li>
              <li>
                <b>Reporta un encharcamiento</b>
                <span>
                  Haz clic en el mapa, selecciona el tipo de evento y completa
                  los datos.
                </span>
              </li>
            </ol>
          </details>

          <section className="panel route-panel">
            <div className="panel__heading">
              <div>
                <span className="eyebrow">Calculador de rutas</span>
                <h2>Ruta tradicional y ruta segura</h2>
              </div>
              <span className="engine-badge">
                <Route aria-hidden="true" />
                Dijkstra
              </span>
            </div>

            <div className="route-fields">
              <label className="field">
                <span className="field__label">
                  <span className="field__dot field__dot--origen">A</span>
                  Nodo{' '}
                  <AyudaTermino texto="Un nodo es un punto o intersección clave de una vía donde se unen dos o más calles." />
                  {' '}de origen
                </span>
                <span className="select-wrap">
                  <MapPin aria-hidden="true" />
                  <select
                    value={puntoOrigen?.id ?? ''}
                    onChange={(event) => setOrigenId(event.target.value)}
                  >
                    {puntosSeleccion.map((punto) => (
                      <option key={punto.id} value={punto.id}>
                        {punto.nombre} — {punto.detalle}
                      </option>
                    ))}
                  </select>
                </span>
              </label>

              <button
                type="button"
                className="swap-button"
                onClick={intercambiarPuntos}
                aria-label="Intercambiar origen y destino"
                title="Intercambiar origen y destino"
              >
                <ArrowLeftRight aria-hidden="true" />
              </button>

              <label className="field">
                <span className="field__label">
                  <span className="field__dot field__dot--destino">B</span>
                  Nodo{' '}
                  <AyudaTermino texto="Un nodo es un punto o intersección clave de una vía donde se unen dos o más calles." />
                  {' '}de destino
                </span>
                <span className="select-wrap">
                  <Navigation aria-hidden="true" />
                  <select
                    value={puntoDestino?.id ?? ''}
                    onChange={(event) => setDestinoId(event.target.value)}
                  >
                    {puntosSeleccion.map((punto) => (
                      <option key={punto.id} value={punto.id}>
                        {punto.nombre} — {punto.detalle}
                      </option>
                    ))}
                  </select>
                </span>
              </label>
            </div>

            <div className="route-key" aria-label="Convenciones de ruta">
              <span>
                <i className="line-swatch line-swatch--tradicional" />
                Más corta
              </span>
              <span>
                <i className="line-swatch line-swatch--segura" />
                Segura en lluvias
              </span>
            </div>

            <p className="auto-note">
              <Radio aria-hidden="true" />
              Ambas rutas se dibujan a la vez y se recalculan con cada reporte.
            </p>

            <button
              type="button"
              className="btn btn--primary route-calc"
              onClick={confirmarRutas}
            >
              <Route aria-hidden="true" />
              Calcular ruta
            </button>
          </section>

          <section className="panel result-panel">
            <div className="panel__heading">
              <div>
                <span className="eyebrow">Comparador</span>
                <h2>Métricas del trayecto</h2>
              </div>
              <span className="result-pill">
                {puntoOrigen?.nombre ?? '—'} → {puntoDestino?.nombre ?? '—'}
              </span>
            </div>

            {mismoPunto ? (
              <div className="empty-state empty-state--info">
                <Info aria-hidden="true" />
                <p>
                  El origen y el destino son el mismo punto. Elige dos lugares
                  distintos para calcular una ruta.
                </p>
              </div>
            ) : metricas ? (
              <>
                <div className="route-compare" role="table" aria-label="Comparación de rutas">
                  <div className="route-compare__head" role="row">
                    <span role="columnheader">Métrica</span>
                    <span role="columnheader">Tradicional</span>
                    <span role="columnheader">Segura</span>
                  </div>

                  <div className="route-compare__row" role="row">
                    <span role="cell">
                      <Route aria-hidden="true" />
                      Distancia
                    </span>
                    <strong role="cell">
                      {formatearDistancia(metricas.tradicional.distanciaMetros)}
                    </strong>
                    <strong role="cell">
                      {formatearDistancia(metricas.segura.distanciaMetros)}
                    </strong>
                  </div>

                  <div className="route-compare__row" role="row">
                    <span role="cell">
                      <TrendingUp aria-hidden="true" />
                      Desnivel acum.
                    </span>
                    <strong role="cell">
                      +{formatoDecimal.format(metricas.tradicional.desnivelMetros)} m
                    </strong>
                    <strong role="cell">
                      +{formatoDecimal.format(metricas.segura.desnivelMetros)} m
                    </strong>
                  </div>

                  <div className="route-compare__row" role="row">
                    <span role="cell">
                      <ShieldAlert aria-hidden="true" />
                      Puntos críticos
                    </span>
                    <strong role="cell">
                      {metricas.tradicional.eventosActivos}
                    </strong>
                    <strong role="cell">
                      {metricas.segura.eventosActivos}
                    </strong>
                  </div>

                  <div className="route-compare__row" role="row">
                    <span role="cell">
                      <Clock aria-hidden="true" />
                      Tiempo estimado
                    </span>
                    <strong role="cell">
                      {formatearTiempo(metricas.tradicional.tiempoMinutos)}
                    </strong>
                    <strong role="cell">
                      {formatearTiempo(metricas.segura.tiempoMinutos)}
                    </strong>
                  </div>
                </div>

                <div className="compare-summary">
                  <ShieldAlert aria-hidden="true" />
                  <p>
                    {metricas.coinciden ? (
                      <>
                        Ambas estrategias usan el mismo corredor en este
                        trayecto. La ruta segura conserva{' '}
                        <b>{metricas.segura.eventosActivos}</b> punto
                        {metricas.segura.eventosActivos === 1 ? '' : 's'} crítico
                        {metricas.segura.eventosActivos === 1 ? '' : 's'}.
                      </>
                    ) : (
                      <>
                        La ruta segura recorre{' '}
                        <b>
                          {metricas.diferenciaDistancia >= 0 ? '+' : '−'}
                          {formatearDistancia(
                            Math.abs(metricas.diferenciaDistancia),
                          )}
                        </b>{' '}
                        y evita <b>{metricas.criticosEvitados}</b> punto
                        {metricas.criticosEvitados === 1 ? '' : 's'} crítico
                        {metricas.criticosEvitados === 1 ? '' : 's'} de la ruta
                        tradicional.
                      </>
                    )}
                  </p>
                </div>

                <p className="compare-footnote">
                  Tiempo estimado a {VELOCIDAD_PROMEDIO_KMH} km/h +{' '}
                  {MINUTOS_POR_EVENTO_ACTIVO} min por evento activo.
                </p>

                <div className="detail-tabs" role="tablist" aria-label="Detalle de ruta">
                  <button
                    type="button"
                    role="tab"
                    aria-selected={detalleRuta === 'segura'}
                    className={detalleRuta === 'segura' ? 'is-active' : ''}
                    onClick={() => setDetalleRuta('segura')}
                  >
                    Segura en lluvias
                    <small>{rutaSegura?.tramos.length ?? 0}</small>
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={detalleRuta === 'tradicional'}
                    className={detalleRuta === 'tradicional' ? 'is-active' : ''}
                    onClick={() => setDetalleRuta('tradicional')}
                  >
                    Tradicional
                    <small>{rutaCorta?.tramos.length ?? 0}</small>
                  </button>
                </div>

                <div className="route-steps">
                  {rutaDetalle && rutaDetalle.tramos.length > 0 ? (
                    rutaDetalle.tramos.map((tramo, indice) => {
                      const vulnerabilidad = tramo.calcularIndiceVulnerabilidad();
                      const eventosTramo = tramo.eventosActivos.length;
                      return (
                        <div className="route-step" key={tramo.id}>
                          <span className="route-step__index">{indice + 1}</span>
                          <div className="route-step__copy">
                            <strong>{tramo.nombreVia}</strong>
                            <small>
                              {tramo.tipoVia} · {formatearDistancia(tramo.longitudMetros)} ·{' '}
                              {tramo.pendientePorcentaje.toFixed(2)} %
                            </small>
                            {eventosTramo > 0 && (
                              <span className="route-step__alert">
                                <AlertTriangle aria-hidden="true" />
                                {eventosTramo} evento
                                {eventosTramo === 1 ? '' : 's'} activo
                                {eventosTramo === 1 ? '' : 's'}
                              </span>
                            )}
                          </div>
                          <span
                            className={`vuln-badge vuln-badge--${claseVulnerabilidad(vulnerabilidad)}`}
                            title="Índice de vulnerabilidad hídrica"
                          >
                            {vulnerabilidad}
                          </span>
                        </div>
                      );
                    })
                  ) : (
                    <div className="empty-state">
                      <Info aria-hidden="true" />
                      <p>
                        No hay tramos para mostrar en esta ruta. Prueba con otro
                        origen y destino.
                      </p>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div className="empty-state">
                <Info aria-hidden="true" />
                <p>
                  No encontramos una ruta posible entre esos dos puntos. Prueba
                  con otro origen y destino o restaura los datos iniciales de
                  Bogotá.
                </p>
              </div>
            )}
          </section>

          <section className="panel events-panel">
            <div className="panel__heading">
              <div>
                <span className="eyebrow">Monitoreo</span>
                <h2>Eventos hídricos</h2>
              </div>
              <span className="events-count">
                <span className="status-pill__dot" />
                {eventosActivos.length} activos
              </span>
            </div>

            <div className="event-filters" role="group" aria-label="Filtrar eventos">
              <button
                type="button"
                className={`event-filter ${filtroEventos === 'todos' ? 'is-active' : ''}`}
                onClick={() => setFiltroEventos('todos')}
              >
                Todos <b>{eventos.length}</b>
              </button>
              <button
                type="button"
                className={`event-filter ${filtroEventos === 'activos' ? 'is-active' : ''}`}
                onClick={() => setFiltroEventos('activos')}
              >
                Activos <b>{eventosActivos.length}</b>
              </button>
              <button
                type="button"
                className={`event-filter ${filtroEventos === 'resueltos' ? 'is-active' : ''}`}
                onClick={() => setFiltroEventos('resueltos')}
              >
                Resueltos <b>{eventosResueltos.length}</b>
              </button>
            </div>

            <div className="events-list">
              {eventosVisibles.length === 0 ? (
                <div className="empty-state">
                  <CheckCircle2 aria-hidden="true" />
                  <p>No hay eventos en este filtro.</p>
                </div>
              ) : (
                eventosVisibles.map((evento) => (
                  <article
                    key={evento.id}
                    className={`event-card event-card--${claseEvento(evento)} ${
                      evento.activo ? '' : 'is-inactive'
                    }`}
                  >
                    <div className="event-card__top">
                      <span className="event-type">
                        {iconoEvento(evento)}
                        {evento.obtenerTipo()}
                      </span>
                      <span className={`severity severity--${evento.severidad}`}>
                        S{evento.severidad}
                      </span>
                    </div>

                    <div className="event-card__body">
                      <div>
                        <strong>{evento.id}</strong>
                        <span className="event-card__time">
                          {formatearHora(evento.fechaReporte)}
                        </span>
                      </div>
                      <p>{detalleEvento(evento)}</p>
                    </div>

                    <div className="event-card__stats">
                      <span>
                        Radio{' '}
                        <b>{evento.calcularRadioAfectacionMetros().toFixed(0)} m</b>
                      </span>
                      <span>
                        Penalización{' '}
                        <b>{evento.calcularPenalizacionRuta().toFixed(0)}</b>
                      </span>
                    </div>

                    <button
                      type="button"
                      className="event-toggle"
                      onClick={() => alternarEvento(evento)}
                    >
                      {evento.activo ? 'Marcar como resuelto' : 'Reactivar evento'}
                    </button>
                  </article>
                ))
              )}
            </div>
          </section>

          <section className="panel data-panel">
            <div className="panel__heading">
              <div>
                <span className="eyebrow">Datos abiertos</span>
                <h2>Reportes y respaldo</h2>
              </div>
            </div>
            <p className="data-panel__note">
              Descarga el estado actual de la red o recupera los datos iniciales
              de Bogotá si el almacenamiento local se borró o quedó con pruebas.
            </p>
            <div className="data-panel__actions">
              <button
                type="button"
                className="btn btn--ghost"
                onClick={reiniciarRed}
              >
                <RotateCcw aria-hidden="true" />
                Restaurar datos iniciales de Bogotá
              </button>
              <button
                type="button"
                className="btn btn--primary"
                onClick={descargarGeoJSON}
              >
                <Download aria-hidden="true" />
                Exportar reportes .geojson
              </button>
            </div>
          </section>
        </aside>

        <main className="map-shell">
          <MapView
            tramos={tramos}
            eventos={eventos}
            rutaTradicional={rutaCorta}
            rutaSegura={rutaSegura}
            origen={origen}
            destino={destino}
            puntoReporte={puntoReporte}
            vistaMapa={vistaMapa}
            solicitudEncuadreRuta={solicitudEncuadreRuta}
            onMapClick={manejarClicMapa}
          />

          <div
            className="locality-filter"
            role="group"
            aria-label="Centrar el mapa por localidad"
          >
            <span className="locality-filter__label">
              <MapPin aria-hidden="true" />
              <span>Localidad</span>
            </span>

            <select
              className="locality-filter__select"
              aria-label="Ir a localidad"
              title="Ir a localidad"
              value=""
              onChange={(event) => {
                if (event.target.value) {
                  seleccionarLocalidad(event.target.value);
                }
              }}
            >
              <option value="" disabled>
                Ir a localidad...
              </option>
              {LOCALIDADES_BOGOTA.map((localidad) => (
                <option key={localidad.id} value={localidad.id}>
                  {localidad.nombre}
                </option>
              ))}
            </select>

            <button
              type="button"
              className="locality-filter__arrow"
              aria-label="Ver localidades anteriores"
              title="Ver localidades anteriores"
              onClick={() => desplazarLocalidades(-1)}
            >
              <ChevronLeft aria-hidden="true" />
            </button>

            <div
              className="locality-filter__options"
              ref={listaLocalidadesRef}
            >
              {LOCALIDADES_BOGOTA.map((localidad) => (
                <button
                  key={localidad.id}
                  type="button"
                  data-localidad-id={localidad.id}
                  className={
                    localidadMapa === localidad.id ? 'is-active' : ''
                  }
                  aria-pressed={localidadMapa === localidad.id}
                  title={`Centrar el mapa en ${localidad.nombre}`}
                  onClick={(event) => {
                    event.currentTarget.scrollIntoView({
                      behavior: 'smooth',
                      block: 'nearest',
                      inline: 'center',
                    });
                    seleccionarLocalidad(localidad.id);
                  }}
                >
                  {localidad.nombre}
                </button>
              ))}
            </div>

            <button
              type="button"
              className="locality-filter__arrow"
              aria-label="Ver más localidades"
              title="Ver más localidades"
              onClick={() => desplazarLocalidades(1)}
            >
              <ChevronRight aria-hidden="true" />
            </button>
          </div>

          <div className="map-hud">
            <div className="map-hud__item">
              <span>Red vial</span>
              <strong>{tramos.length}</strong>
              <small>tramos</small>
            </div>
            <div className="map-hud__divider" />
            <div className="map-hud__item">
              <span>
                Nodos
                <AyudaTermino texto="Un nodo es un punto o intersección clave de una vía donde se unen dos o más calles." />
              </span>
              <strong>{grafo.obtenerNodos().length}</strong>
              <small>conectados</small>
            </div>
            <div className="map-hud__divider" />
            <div className="map-hud__item map-hud__item--alerta">
              <span>Alertas</span>
              <strong>{eventosActivos.length}</strong>
              <small>activas</small>
            </div>
          </div>

          <div
            className="map-legend"
            role="group"
            aria-label="Convenciones del mapa"
          >
            <span className="map-legend__title">Convenciones</span>
            <span className="map-legend__caption">Tramos viales</span>
            <span className="map-legend__row">
              <i className="legend-dot legend-dot--safe" />
              Vía segura · pendiente adecuada
            </span>
            <span className="map-legend__row">
              <i className="legend-dot legend-dot--warn" />
              Pendiente plana · &lt; 0.5 %
              <AyudaTermino texto="La pendiente longitudinal es la inclinación de la vía. Si es menor al 0.5 %, el agua lluvia corre muy lento y tiende a empozarse." />
            </span>
            <span className="map-legend__row">
              <i className="legend-dot legend-dot--danger" />
              Tramo inundado o afectado
            </span>
            <span className="map-legend__caption">Eventos hídricos</span>
            <div className="map-legend__events">
              <span className="legend-event legend-event--encharcamiento">
                <i>
                  <Droplets aria-hidden="true" />
                </i>
                Encharcamiento
              </span>
              <span className="legend-event legend-event--sumidero">
                <i>
                  <Waves aria-hidden="true" />
                </i>
                Sumidero
              </span>
              <span className="legend-event legend-event--desbordamiento">
                <i>
                  <AlertTriangle aria-hidden="true" />
                </i>
                Desbordamiento
              </span>
            </div>
            <span className="map-legend__caption">Rutas calculadas</span>
            <span className="map-legend__row">
              <i className="legend-line legend-line--tradicional" />
              Ruta tradicional
            </span>
            <span className="map-legend__row">
              <i className="legend-line legend-line--segura" />
              Ruta segura
            </span>
          </div>

          <div className="map-hint">
            <MapPin aria-hidden="true" />
            Haz clic en el mapa para reportar un evento
          </div>

          <div className="map-coords">
            <MapPin aria-hidden="true" />
            <span>
              {origen.latitud.toFixed(4)}, {origen.longitud.toFixed(4)}
            </span>
            <span className="map-coords__arrow">→</span>
            <span>
              {destino.latitud.toFixed(4)}, {destino.longitud.toFixed(4)}
            </span>
          </div>
        </main>
      </div>

      {toast && (
        <div className="toast" role="status">
          <CheckCircle2 aria-hidden="true" />
          <span>{toast}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            aria-label="Cerrar notificación"
          >
            <X aria-hidden="true" />
          </button>
        </div>
      )}

      {vistaModal === 'reporte' && (
        <div className="modal-backdrop" role="presentation">
          <div
            className="modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="titulo-reporte"
          >
            <div className="modal__header">
              <div>
                <span className="eyebrow">Reporte ciudadano</span>
                <h2 id="titulo-reporte">Nuevo evento hídrico</h2>
              </div>
              <button
                type="button"
                className="icon-button"
                onClick={() => setVistaModal(null)}
                aria-label="Cerrar formulario"
              >
                <X aria-hidden="true" />
              </button>
            </div>

            <form className="report-form" onSubmit={registrarEvento}>
              <fieldset className="type-picker">
                <legend>Clase de evento</legend>
                <div className="type-picker__grid">
                  {(
                    Object.keys(COMPONENTES_POR_TIPO) as TipoEventoFormulario[]
                  ).map((tipo) => {
                    const meta = COMPONENTES_POR_TIPO[tipo];
                    return (
                      <button
                        key={tipo}
                        type="button"
                        className={`type-option ${
                          tipoEvento === tipo ? 'is-active' : ''
                        }`}
                        onClick={() => setTipoEvento(tipo)}
                      >
                        <span className="type-option__icon">
                          {tipo === 'encharcamiento' && (
                            <Droplets aria-hidden="true" />
                          )}
                          {tipo === 'sumidero' && <Waves aria-hidden="true" />}
                          {tipo === 'desbordamiento' && (
                            <AlertTriangle aria-hidden="true" />
                          )}
                        </span>
                        <span>
                          <strong>{meta.titulo}</strong>
                          <small>{meta.descripcion}</small>
                        </span>
                      </button>
                    );
                  })}
                </div>
              </fieldset>

              <div className="form-grid form-grid--three">
                <label className="field">
                  <span className="field__label">Latitud</span>
                  <input
                    type="number"
                    step="0.00001"
                    value={latitud}
                    onChange={(event) => setLatitud(event.target.value)}
                    required
                  />
                </label>
                <label className="field">
                  <span className="field__label">Longitud</span>
                  <input
                    type="number"
                    step="0.00001"
                    value={longitud}
                    onChange={(event) => setLongitud(event.target.value)}
                    required
                  />
                </label>
                <label className="field">
                  <span className="field__label">
                    Cota (m.s.n.m.)
                    <AyudaTermino texto="La cota ortométrica es la altura de un punto medida en metros sobre el nivel del mar. En Bogotá ronda entre 2.540 y 2.650 m en la zona urbana." />
                  </span>
                  <input
                    type="number"
                    step="1"
                    value={cota}
                    onChange={(event) => setCota(event.target.value)}
                    required
                  />
                </label>
              </div>

              <p className="coordinate-hint">
                <Info aria-hidden="true" />
                Puedes hacer clic en el mapa para ajustar el punto. Rango
                válido en Bogotá: lat 3.95–4.90 · lon -74.35 a -73.95.
              </p>

              <fieldset className="severity-picker">
                <legend>Severidad</legend>
                <div className="severity-picker__grid">
                  {([1, 2, 3] as SeveridadEvento[]).map((nivel) => (
                    <button
                      key={nivel}
                      type="button"
                      className={`severity-option severity-option--${nivel} ${
                        severidad === nivel ? 'is-active' : ''
                      }`}
                      onClick={() => setSeveridad(nivel)}
                    >
                      <span className="severity-dots">
                        {Array.from({ length: nivel }, (_, indice) => (
                          <i key={indice} />
                        ))}
                      </span>
                      {nivel === 1 && 'Baja'}
                      {nivel === 2 && 'Media'}
                      {nivel === 3 && 'Alta'}
                    </button>
                  ))}
                </div>
              </fieldset>

              {tipoEvento === 'encharcamiento' && (
                <label className="field">
                  <span className="field__label">
                    Tirante de agua (cm)
                    <AyudaTermino texto="El tirante de agua es la profundidad o altura que alcanza el agua empozada sobre el pavimento." />
                  </span>
                  <input
                    type="number"
                    step="1"
                    min="0"
                    value={tirante}
                    onChange={(event) => setTirante(event.target.value)}
                    required
                  />
                </label>
              )}

              {tipoEvento === 'sumidero' && (
                <div className="form-grid form-grid--two">
                  <label className="field">
                    <span className="field__label">Obstrucción (%)</span>
                    <input
                      type="number"
                      step="1"
                      min="0"
                      max="100"
                      value={obstruccion}
                      onChange={(event) => setObstruccion(event.target.value)}
                      required
                    />
                  </label>
                  <label className="field">
                    <span className="field__label">Código IDECA</span>
                    <input
                      type="text"
                      value={codigoSumidero}
                      onChange={(event) => setCodigoSumidero(event.target.value)}
                      required
                    />
                  </label>
                </div>
              )}

              {tipoEvento === 'desbordamiento' && (
                <label className="field">
                  <span className="field__label">Cuerpo de agua</span>
                  <input
                    type="text"
                    value={cuerpoAgua}
                    onChange={(event) => setCuerpoAgua(event.target.value)}
                    required
                  />
                </label>
              )}

              {errorFormulario && (
                <div className="form-error" role="alert">
                  <AlertTriangle aria-hidden="true" />
                  <span>{errorFormulario}</span>
                </div>
              )}

              <div className="modal__footer">
                <button
                  type="button"
                  className="btn btn--ghost"
                  onClick={() => setVistaModal(null)}
                >
                  Cancelar
                </button>
                <button type="submit" className="btn btn--primary">
                  <Plus aria-hidden="true" />
                  Registrar evento
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {vistaModal === 'diccionario' && (
        <div className="modal-backdrop" role="presentation">
          <div
            className="modal modal--glossary"
            role="dialog"
            aria-modal="true"
            aria-labelledby="titulo-diccionario"
          >
            <div className="modal__header">
              <div>
                <span className="eyebrow">Lenguaje claro</span>
                <h2 id="titulo-diccionario">Diccionario ciudadano</h2>
              </div>
              <button
                type="button"
                className="icon-button"
                onClick={() => setVistaModal(null)}
                aria-label="Cerrar diccionario"
              >
                <X aria-hidden="true" />
              </button>
            </div>

            <div className="glossary-body">
              <p className="glossary-intro">
                Todos los términos de la plataforma explicados sin lenguaje
                técnico, con un ejemplo práctico en Bogotá.
              </p>

              <div className="glossary-search">
                <Search aria-hidden="true" />
                <input
                  type="search"
                  value={busquedaDiccionario}
                  onChange={(event) =>
                    setBusquedaDiccionario(event.target.value)
                  }
                  placeholder="Buscar un término..."
                  aria-label="Buscar un término del diccionario"
                />
                {busquedaDiccionario.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setBusquedaDiccionario('')}
                    aria-label="Limpiar búsqueda"
                    title="Limpiar búsqueda"
                  >
                    <X aria-hidden="true" />
                  </button>
                )}
                <span>
                  {glosarioFiltrado.length}{' '}
                  {glosarioFiltrado.length === 1 ? 'término' : 'términos'}
                </span>
              </div>

              {glosarioFiltrado.length > 0 ? (
                <div className="glossary-grid">
                  {glosarioFiltrado.map((termino) => (
                    <article className="glossary-card" key={termino.id}>
                      <div className="glossary-card__head">
                        <span className="glossary-card__category">
                          {termino.categoria}
                        </span>
                        <h3>{termino.termino}</h3>
                      </div>
                      <p>{termino.definicion}</p>
                      <p className="glossary-card__example">
                        <b>Ejemplo en Bogotá:</b> {termino.ejemplo}
                      </p>
                    </article>
                  ))}
                </div>
              ) : (
                <div className="glossary-empty">
                  <Info aria-hidden="true" />
                  <p>
                    No encontramos un término relacionado con{' '}
                    <b>“{busquedaDiccionario}”</b>. Prueba con otra palabra,
                    como “nodo”, “pendiente” o “MAGNA-SIRGAS”.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {vistaModal === 'arquitectura' && (
        <div className="modal-backdrop" role="presentation">
          <div
            className="modal modal--arch"
            role="dialog"
            aria-modal="true"
            aria-labelledby="titulo-arquitectura"
          >
            <div className="modal__header">
              <div>
                <span className="eyebrow">Sustentación académica</span>
                <h2 id="titulo-arquitectura">Arquitectura POO y geodesia</h2>
              </div>
              <button
                type="button"
                className="icon-button"
                onClick={() => setVistaModal(null)}
                aria-label="Cerrar arquitectura"
              >
                <X aria-hidden="true" />
              </button>
            </div>

            <div className="arch-body">
              <section className="arch-hero">
                <div className="arch-hero__icon">
                  <Layers aria-hidden="true" />
                </div>
                <div>
                  <h3>Del dato geográfico a la decisión de ruta</h3>
                  <p>
                    Cada reporte se modela como un objeto de dominio, se
                    proyecta a un sistema plano en metros y se incorpora al
                    costo de Dijkstra mediante polimorfismo. La red completa se
                    puede exportar como GeoJSON estándar.
                  </p>
                </div>
                <div className="arch-stats">
                  <div className="arch-stat">
                    <strong>{tramos.length}</strong>
                    <span>tramos</span>
                  </div>
                  <div className="arch-stat">
                    <strong>{eventos.length}</strong>
                    <span>eventos</span>
                  </div>
                  <div className="arch-stat">
                    <strong>{eventosActivos.length}</strong>
                    <span>activos</span>
                  </div>
                </div>
              </section>

              <section>
                <h3 className="arch-section-title">
                  <Box aria-hidden="true" />
                  Principios de POO aplicados
                </h3>
                <div className="arch-grid">
                  <article className="arch-card">
                    <span className="arch-card__icon">
                      <Lock aria-hidden="true" />
                    </span>
                    <h4>Encapsulamiento</h4>
                    <p>
                      <b>Coordenada</b> protege latitud, longitud y cota como
                      atributos privados de solo lectura. El resto del sistema
                      usa métodos de consulta y valida los límites de Bogotá al
                      crear el objeto.
                    </p>
                    <code>private readonly _latitud</code>
                  </article>

                  <article className="arch-card">
                    <span className="arch-card__icon">
                      <Layers aria-hidden="true" />
                    </span>
                    <h4>Abstracción</h4>
                    <p>
                      <b>EventoHidrico</b> define las reglas comunes: radio de
                      afectación, penalización de ruta y tipo legible. El grafo
                      no necesita conocer detalles de cada fenómeno.
                    </p>
                    <code>abstract calcularRadioAfectacionMetros()</code>
                  </article>

                  <article className="arch-card">
                    <span className="arch-card__icon">
                      <GitBranch aria-hidden="true" />
                    </span>
                    <h4>Herencia</h4>
                    <p>
                      Encharcamiento, sumidero y desbordamiento heredan de la
                      clase abstracta y reutilizan id, ubicación, fecha,
                      severidad y estado activo.
                    </p>
                    <code>class EncharcamientoVia extends EventoHidrico</code>
                  </article>

                  <article className="arch-card">
                    <span className="arch-card__icon">
                      <Shuffle aria-hidden="true" />
                    </span>
                    <h4>Polimorfismo</h4>
                    <p>
                      Dijkstra suma la penalización de cada evento sin usar
                      condicionales por tipo. Cada subclase decide su propio
                      radio y costo según tirante, obstrucción o cuerpo de agua.
                    </p>
                    <code>evento.calcularPenalizacionRuta()</code>
                  </article>

                  <article className="arch-card arch-card--wide">
                    <span className="arch-card__icon">
                      <Box aria-hidden="true" />
                    </span>
                    <h4>Composición</h4>
                    <p>
                      <b>TramoVial</b> compone un TransformadorGeodesico para
                      calcular longitud y pendiente; <b>GrafoVialBogota</b>{' '}
                      compone tramos y aristas; <b>RepositorioGeoespacial</b>{' '}
                      compone el grafo, los eventos y la persistencia en el
                      almacenamiento local del navegador. El patrón de diseño
                      Estrategia separa el costo de cada modo de ruta.
                    </p>
                    <code>new GrafoVialBogota(tramos, transformador)</code>
                  </article>
                </div>
              </section>

              <section>
                <h3 className="arch-section-title">
                  <Compass aria-hidden="true" />
                  Fórmulas geodésicas y de enrutamiento
                </h3>
                <div className="formula-list">
                  <article className="formula-card">
                    <span>Transformación de datum · EPSG:4326 → EPSG:9377</span>
                    <code>
                      proj4('EPSG:4326', 'EPSG:9377', [longitud, latitud]);
                    </code>
                    <p>
                      MAGNA-SIRGAS / Origen Nacional usa una proyección
                      Transversa de Mercator (CTM12) con lat_0 = 4°, lon_0 =
                      -73°, k = 0.9992, x_0 = 5 000 000 y y_0 = 2 000 000. El
                      resultado (x, y) está en metros y permite medir distancias
                      planas euclidianas.
                    </p>
                  </article>

                  <article className="formula-card">
                    <span>Distancia plana entre nodos</span>
                    <code>d = √[(x₂ − x₁)² + (y₂ − y₁)²]</code>
                    <p>
                      Se calcula con las coordenadas proyectadas en EPSG:9377,
                      no con grados. Así la longitud del tramo y la penalización
                      de ruta quedan en metros comparables.
                    </p>
                  </article>

                  <article className="formula-card">
                    <span>Pendiente longitudinal</span>
                    <code>m (%) = ((h₂ − h₁) / d) × 100</code>
                    <p>
                      Δh es la diferencia de cota ortométrica y d la distancia
                      plana. Con |m| &lt; 0.5 % el tramo se considera plano y la
                      estrategia de lluvia lo penaliza con un factor 1.8.
                    </p>
                  </article>

                  <article className="formula-card">
                    <span>Costo de la ruta segura</span>
                    <code>
                      costo = longitud × factorPendiente + Σ
                      penalización(evento)
                    </code>
                    <p>
                      La ruta tradicional minimiza únicamente la longitud. La
                      ruta segura evita tramos planos y eventos activos; luego
                      Dijkstra reconstruye la secuencia de tramos de menor costo.
                    </p>
                  </article>
                </div>
              </section>

              <section className="arch-export">
                <div>
                  <h3>Datos abiertos de la sesión</h3>
                  <p>
                    El archivo incluye nodos, tramos, eventos y puntos de
                    interés con sus cotas y propiedades. Es una colección de
                    entidades GeoJSON compatible con EPSG:4326.
                  </p>
                </div>
                <div className="arch-export__actions">
                  <button
                    type="button"
                    className="btn btn--ghost"
                    onClick={reiniciarRed}
                  >
                    <RotateCcw aria-hidden="true" />
                    Restaurar datos iniciales de Bogotá
                  </button>
                  <button
                    type="button"
                    className="btn btn--primary"
                    onClick={descargarGeoJSON}
                  >
                    <Download aria-hidden="true" />
                    Exportar reportes .geojson
                  </button>
                </div>
              </section>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
