import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { TransformadorGeodesico } from '../domain/geodesia/TransformadorGeodesico';
import type { Coordenada } from '../domain/geodesia/Coordenada';
import type { EventoHidrico } from '../domain/eventos/EventoHidrico';
import {
  DesbordamientoCanal,
  EncharcamientoVia,
  SumideroObstruido,
} from '../domain/eventos';
import type { TramoVial } from '../domain/red/TramoVial';
import type { ResultadoRuta } from '../domain/red/GrafoVialBogota';

export interface VistaMapa {
  readonly id: string;
  readonly latitud: number;
  readonly longitud: number;
  readonly zoom: number;
}

export interface MapViewProps {
  readonly tramos: TramoVial[];
  readonly eventos: EventoHidrico[];
  readonly rutaTradicional: ResultadoRuta | null;
  readonly rutaSegura: ResultadoRuta | null;
  readonly origen: Coordenada;
  readonly destino: Coordenada;
  readonly puntoReporte?: Coordenada | null;
  readonly vistaMapa?: VistaMapa | null;
  readonly solicitudEncuadreRuta?: number;
  readonly onMapClick?: (latitud: number, longitud: number) => void;
}

const TILE_URL = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';
const TILE_ATRIBUTION =
  '&copy; <a href="https://www.openstreetmap.org/copyright">' +
  'Colaboradores de OpenStreetMap</a>';

const transformador = new TransformadorGeodesico();
const formatoCoordenada = new Intl.NumberFormat('es-CO', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

function escaparHtml(valor: string): string {
  return valor
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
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

function colorEvento(evento: EventoHidrico): string {
  if (evento instanceof EncharcamientoVia) {
    return '#8b5cf6';
  }
  if (evento instanceof SumideroObstruido) {
    return '#f59e0b';
  }
  if (evento instanceof DesbordamientoCanal) {
    return '#ef4444';
  }
  return '#38bdf8';
}

function iconoSvgEvento(evento: EventoHidrico): string {
  if (evento instanceof SumideroObstruido) {
    return `
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
        <rect x="4" y="5" width="16" height="14" rx="2" />
        <path d="M8 5v14M12 5v14M16 5v14M4 9h16M4 15h16" />
      </svg>
    `;
  }

  if (evento instanceof DesbordamientoCanal) {
    return `
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
        <path d="M3 8c2.5 0 2.5 2 5 2s2.5-2 5-2 2.5 2 5 2 2.5-2 3-2" />
        <path d="M3 13c2.5 0 2.5 2 5 2s2.5-2 5-2 2.5 2 5 2 2.5-2 3-2" />
        <path d="M3 18c2.5 0 2.5 2 5 2s2.5-2 5-2 2.5 2 5 2 2.5-2 3-2" />
      </svg>
    `;
  }

  return `
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M12 2.7c3.2 4.2 5.8 7.2 5.8 10.1a5.8 5.8 0 0 1-11.6 0c0-2.9 2.6-5.9 5.8-10.1z" />
    </svg>
  `;
}

function detalleEvento(evento: EventoHidrico): string {
  if (evento instanceof EncharcamientoVia) {
    return `<b>Tirante:</b> ${evento.tiranteAguaCm.toFixed(0)} cm`;
  }
  if (evento instanceof SumideroObstruido) {
    return (
      `<b>IDECA:</b> ${escaparHtml(evento.codigoSumideroIDECA)} · ` +
      `<b>Obstrucción:</b> ${evento.porcentajeObstruccion.toFixed(0)} %`
    );
  }
  if (evento instanceof DesbordamientoCanal) {
    return `<b>Cuerpo de agua:</b> ${escaparHtml(evento.cuerpoAgua)}`;
  }
  return '';
}

function popupEvento(evento: EventoHidrico): string {
  const color = colorEvento(evento);
  const proyeccion = transformador.aOrigenNacional(evento.ubicacion);
  const { latitud, longitud, cotaOrto } = evento.ubicacion;

  return `
    <div class="hidrico-popup">
      <span class="hidrico-popup__tag" style="background:${color}">
        ${escaparHtml(evento.obtenerTipo())}
      </span>
      <h3>${escaparHtml(evento.id)} · Severidad ${evento.severidad}/3</h3>
      <p>${detalleEvento(evento)}</p>

      <div class="hidrico-popup__coords">
        <div>
          <span>WGS84 · EPSG:4326</span>
          <code>${latitud.toFixed(5)}, ${longitud.toFixed(5)}</code>
        </div>
        <div>
          <span>MAGNA-SIRGAS · EPSG:9377</span>
          <code>X ${formatoCoordenada.format(proyeccion.x)} · Y ${formatoCoordenada.format(proyeccion.y)}</code>
        </div>
      </div>

      <p><b>Cota ortométrica:</b> ${cotaOrto.toFixed(0)} m.s.n.m.</p>
      <p><b>Radio de afectación:</b> ${evento
        .calcularRadioAfectacionMetros()
        .toFixed(0)} m</p>
      <p><b>Penalización de ruta:</b> ${evento
        .calcularPenalizacionRuta()
        .toFixed(0)} pts</p>
      <p class="hidrico-popup__muted">Reportado: ${evento.fechaReporte.toLocaleString(
        'es-CO',
        {
          dateStyle: 'medium',
          timeStyle: 'short',
        },
      )}</p>
    </div>
  `;
}

function estadoTramo(tramo: TramoVial): {
  color: string;
  etiqueta: string;
} {
  if (tramo.tieneEventosActivos()) {
    return { color: '#fb7185', etiqueta: 'Afectado por evento hídrico' };
  }

  if (Math.abs(tramo.pendientePorcentaje) < 0.5) {
    return { color: '#fbbf24', etiqueta: 'Pendiente plana (< 0.5 %)' };
  }

  return { color: '#34d399', etiqueta: 'Pendiente adecuada / sin riesgo' };
}

function popupTramo(tramo: TramoVial): string {
  const { color, etiqueta } = estadoTramo(tramo);
  const vulnerabilidad = tramo.calcularIndiceVulnerabilidad();
  const inicio = tramo.nodoInicio;
  const fin = tramo.nodoFin;
  const inicioPlano = transformador.aOrigenNacional(inicio);
  const finPlano = transformador.aOrigenNacional(fin);

  return `
    <div class="hidrico-popup">
      <span class="hidrico-popup__tag" style="background:${color}">
        ${escaparHtml(tramo.tipoVia)}
      </span>
      <h3>${escaparHtml(tramo.nombreVia)}</h3>
      <p><b>Estado:</b> ${escaparHtml(etiqueta)}</p>

      <div class="hidrico-popup__coords">
        <div>
          <span>Inicio · WGS84 (EPSG:4326)</span>
          <code>${inicio.latitud.toFixed(5)}, ${inicio.longitud.toFixed(5)} · Cota ${inicio.cotaOrto.toFixed(0)} m.s.n.m.</code>
        </div>
        <div>
          <span>Inicio · MAGNA-SIRGAS (EPSG:9377)</span>
          <code>X ${formatoCoordenada.format(inicioPlano.x)} · Y ${formatoCoordenada.format(inicioPlano.y)}</code>
        </div>
        <div>
          <span>Fin · WGS84 (EPSG:4326)</span>
          <code>${fin.latitud.toFixed(5)}, ${fin.longitud.toFixed(5)} · Cota ${fin.cotaOrto.toFixed(0)} m.s.n.m.</code>
        </div>
        <div>
          <span>Fin · MAGNA-SIRGAS (EPSG:9377)</span>
          <code>X ${formatoCoordenada.format(finPlano.x)} · Y ${formatoCoordenada.format(finPlano.y)}</code>
        </div>
      </div>

      <p><b>Longitud plana:</b> ${tramo.longitudMetros.toFixed(0)} m</p>
      <p><b>Pendiente longitudinal:</b> ${tramo.pendientePorcentaje.toFixed(2)} %</p>
      <p><b>Vulnerabilidad:</b> ${vulnerabilidad} / 100</p>
      <p><b>Eventos activos:</b> ${tramo.eventosActivos.length}</p>
    </div>
  `;
}

function popupRuta(
  ruta: ResultadoRuta,
  tipo: 'tradicional' | 'segura',
): string {
  const color = tipo === 'segura' ? '#38bdf8' : '#94a3b8';
  const etiqueta =
    tipo === 'segura' ? 'Ruta segura en lluvias' : 'Ruta tradicional más corta';
  const distancia =
    ruta.distanciaTotalMetros < 1000
      ? `${ruta.distanciaTotalMetros.toFixed(0)} m`
      : `${(ruta.distanciaTotalMetros / 1000).toFixed(2)} km`;

  return `
    <div class="hidrico-popup">
      <span class="hidrico-popup__tag" style="background:${color}">
        ${escaparHtml(etiqueta)}
      </span>
      <h3>${distancia}</h3>
      <p><b>Tramos:</b> ${ruta.tramos.length}</p>
      <p><b>Eventos activos en ruta:</b> ${ruta.eventosActivos.length}</p>
      <p class="hidrico-popup__muted">
        Línea ${tipo === 'segura' ? 'continua' : 'gris punteada'} · Tipo de ruta: ${tipo === 'segura' ? 'segura' : 'tradicional'}
      </p>
    </div>
  `;
}

export function MapView({
  tramos,
  eventos,
  rutaTradicional,
  rutaSegura,
  origen,
  destino,
  puntoReporte = null,
  vistaMapa = null,
  solicitudEncuadreRuta = 0,
  onMapClick,
}: MapViewProps) {
  const contenedorRef = useRef<HTMLDivElement | null>(null);
  const mapaRef = useRef<L.Map | null>(null);
  const capaRef = useRef<L.LayerGroup | null>(null);
  const ajusteInicialHecho = useRef(false);
  const onMapClickRef = useRef(onMapClick);

  useEffect(() => {
    onMapClickRef.current = onMapClick;
  }, [onMapClick]);

  useEffect(() => {
    const contenedor = contenedorRef.current;
    if (!contenedor) {
      return;
    }

    const mapa = L.map(contenedor, {
      center: [4.59, -74.1],
      zoom: 11,
      zoomControl: false,
      attributionControl: false,
    });

    L.tileLayer(TILE_URL, {
      attribution: TILE_ATRIBUTION,
      maxZoom: 19,
      minZoom: 9,
    }).addTo(mapa);

    L.control
      .zoom({
        position: 'bottomright',
        zoomInTitle: 'Acercar el mapa',
        zoomOutTitle: 'Alejar el mapa',
      })
      .addTo(mapa);
    L.control
      .attribution({ position: 'bottomleft', prefix: false })
      .addTo(mapa);

    capaRef.current = L.layerGroup().addTo(mapa);
    mapaRef.current = mapa;
    ajusteInicialHecho.current = false;

    mapa.on('click', (evento: L.LeafletMouseEvent) => {
      onMapClickRef.current?.(evento.latlng.lat, evento.latlng.lng);
    });

    mapa.on('popupopen', () => {
      const cerrar = mapa
        .getContainer()
        .querySelector('.leaflet-popup-close-button');
      cerrar?.setAttribute('aria-label', 'Cerrar ventana emergente');
      cerrar?.setAttribute('title', 'Cerrar ventana emergente');
    });

    const observador = new ResizeObserver(() => {
      mapa.invalidateSize();
    });
    observador.observe(contenedor);

    return () => {
      observador.disconnect();
      mapa.remove();
      mapaRef.current = null;
      capaRef.current = null;
    };
  }, []);

  useEffect(() => {
    const mapa = mapaRef.current;

    if (!mapa || !vistaMapa) {
      return;
    }

    mapa.closePopup();
    mapa.flyTo([vistaMapa.latitud, vistaMapa.longitud], vistaMapa.zoom, {
      duration: 0.8,
    });
  }, [vistaMapa]);

  useEffect(() => {
    const mapa = mapaRef.current;

    if (!mapa || solicitudEncuadreRuta === 0) {
      return;
    }

    const puntos = [
      ...(rutaTradicional?.nodosRuta ?? []),
      ...(rutaSegura?.nodosRuta ?? []),
      origen,
      destino,
    ].map((coordenada) => coordenada.toLatLng());

    if (puntos.length === 0) {
      return;
    }

    const limites = L.latLngBounds(puntos);
    mapa.closePopup();
    mapa.fitBounds(limites, {
      padding: [56, 56],
      maxZoom: 15,
      animate: false,
    });
  }, [
    solicitudEncuadreRuta,
    rutaTradicional,
    rutaSegura,
    origen,
    destino,
  ]);

  useEffect(() => {
    const mapa = mapaRef.current;
    const capa = capaRef.current;

    if (!mapa || !capa) {
      return;
    }

    capa.clearLayers();

    const coordenadas = tramos.flatMap((tramo) => [
      tramo.nodoInicio.toLatLng(),
      tramo.nodoFin.toLatLng(),
    ]);
    const limites = L.latLngBounds(coordenadas);

    // 1. Malla vial: rojo si tiene eventos activos, ámbar si es plana,
    //    verde si la pendiente permite el drenaje.
    for (const tramo of tramos) {
      const { color, etiqueta } = estadoTramo(tramo);
      const grosorBase =
        tramo.tipoVia === 'Arterial'
          ? 6
          : tramo.tipoVia === 'Intermedia'
            ? 5
            : 4;
      const grosor = tramo.tieneEventosActivos() ? grosorBase + 1 : grosorBase;

      const linea = L.polyline(
        [tramo.nodoInicio.toLatLng(), tramo.nodoFin.toLatLng()],
        {
          color,
          weight: grosor,
          opacity: 0.78,
          lineCap: 'round',
          lineJoin: 'round',
          bubblingMouseEvents: false,
        },
      );

      linea.bindPopup(popupTramo(tramo), {
        className: 'hidrico-popup-contenedor',
        maxWidth: 340,
      });
      linea.bindTooltip(etiqueta, {
        sticky: true,
        className: 'tramo-tooltip',
        opacity: 0.9,
      });
      capa.addLayer(linea);
    }

    // 2. Ruta tradicional: gris punteada.
    if (rutaTradicional && rutaTradicional.nodosRuta.length > 1) {
      const puntos = rutaTradicional.nodosRuta.map((coordenada) =>
        coordenada.toLatLng(),
      );

      const tradicional = L.polyline(puntos, {
        color: '#94a3b8',
        weight: 5,
        opacity: 0.9,
        dashArray: '9 9',
        lineCap: 'round',
        lineJoin: 'round',
        bubblingMouseEvents: false,
      });

      tradicional.bindPopup(popupRuta(rutaTradicional, 'tradicional'), {
        className: 'hidrico-popup-contenedor',
      });
      capa.addLayer(tradicional);
    }

    // 3. Ruta segura: azul continua con halo.
    if (rutaSegura && rutaSegura.nodosRuta.length > 1) {
      const puntos = rutaSegura.nodosRuta.map((coordenada) =>
        coordenada.toLatLng(),
      );

      capa.addLayer(
        L.polyline(puntos, {
          color: '#38bdf8',
          weight: 17,
          opacity: 0.16,
          lineCap: 'round',
          lineJoin: 'round',
          interactive: false,
        }),
      );

      const segura = L.polyline(puntos, {
        color: '#38bdf8',
        weight: 6,
        opacity: 0.98,
        lineCap: 'round',
        lineJoin: 'round',
        bubblingMouseEvents: false,
      });

      segura.bindPopup(popupRuta(rutaSegura, 'segura'), {
        className: 'hidrico-popup-contenedor',
      });
      capa.addLayer(segura);
    }

    // 4. Eventos hídricos activos: radio de afectación + marcador.
    for (const evento of eventos) {
      if (!evento.activo) {
        continue;
      }

      const color = colorEvento(evento);
      const latLng = evento.ubicacion.toLatLng();

      capa.addLayer(
        L.circle(latLng, {
          radius: evento.calcularRadioAfectacionMetros(),
          color,
          weight: 1,
          opacity: 0.8,
          fillColor: color,
          fillOpacity: 0.14,
          dashArray: '3 6',
          interactive: false,
          bubblingMouseEvents: false,
        }),
      );

      const marcador = L.marker(latLng, {
        icon: L.divIcon({
          className: 'event-pin-wrapper',
          html: `
            <div class="event-pin event-pin--${claseEvento(evento)} event-pin--sev-${evento.severidad}">
              ${iconoSvgEvento(evento)}
            </div>
          `,
          iconSize: [32, 32],
          iconAnchor: [16, 16],
          popupAnchor: [0, -18],
        }),
        zIndexOffset: 600,
        riseOnHover: true,
      });

      marcador.bindPopup(popupEvento(evento), {
        className: 'hidrico-popup-contenedor',
        maxWidth: 320,
      });
      capa.addLayer(marcador);
    }

    // 5. Punto seleccionado para el nuevo reporte.
    if (puntoReporte) {
      capa.addLayer(
        L.marker(puntoReporte.toLatLng(), {
          icon: L.divIcon({
            className: 'report-pin-wrapper',
            html: '<div class="report-pin"><span>+</span></div>',
            iconSize: [34, 34],
            iconAnchor: [17, 17],
          }),
          zIndexOffset: 1500,
          interactive: false,
        }),
      );
    }

    // 6. Origen y destino de la ruta.
    capa.addLayer(
      L.marker(origen.toLatLng(), {
        icon: L.divIcon({
          className: 'route-pin-wrapper',
          html: '<div class="route-pin route-pin--origen">A</div>',
          iconSize: [34, 34],
          iconAnchor: [17, 17],
        }),
        zIndexOffset: 1000,
      }).bindPopup('<b>Nodo de origen</b>'),
    );

    capa.addLayer(
      L.marker(destino.toLatLng(), {
        icon: L.divIcon({
          className: 'route-pin-wrapper',
          html: '<div class="route-pin route-pin--destino">B</div>',
          iconSize: [34, 34],
          iconAnchor: [17, 17],
        }),
        zIndexOffset: 1000,
      }).bindPopup('<b>Nodo de destino</b>'),
    );

    if (!ajusteInicialHecho.current && limites.isValid()) {
      mapa.fitBounds(limites, { padding: [48, 48] });
      ajusteInicialHecho.current = true;
    } else if (!ajusteInicialHecho.current) {
      mapa.setView([4.64, -74.09], 12);
      ajusteInicialHecho.current = true;
    }
  }, [
    tramos,
    eventos,
    rutaTradicional,
    rutaSegura,
    origen,
    destino,
    puntoReporte,
  ]);

  return (
    <div
      ref={contenedorRef}
      className="map-canvas"
      aria-label="Mapa de la malla vial, rutas y eventos hídricos de Bogotá"
    />
  );
}
