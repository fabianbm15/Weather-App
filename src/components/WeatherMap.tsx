import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { API_BASE, type Place } from "../lib/weatherData";
import { LAYERS, type LayerId } from "../lib/view";
import Icon from "./Icon";

// Base gris oscuro de Esri (sin API key) + capa de OpenWeather Maps 1.0 servida por el proxy
// + nombres de lugares de Esri encima de la capa del clima.
const ESRI = "https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/";
const ZOOM = 7;
const overlayUrl = (layer: LayerId) => `${API_BASE}/map/${layer}/{z}/{x}/{y}.png`;

const escapeHtml = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const pinIcon = (name: string) =>
  L.divIcon({
    className: "map-pin",
    iconSize: [0, 0],
    html: `<span class="map-dot ping"></span><span class="map-label">${escapeHtml(name)}</span>`,
  });

interface Props {
  place: Place | null;
  layer: LayerId;
  onLayer: (id: LayerId) => void;
}

export default function WeatherMap({ place, layer, onLayer }: Props) {
  const current = LAYERS.find((l) => l.id === layer) || LAYERS[0];
  const el = useRef<HTMLDivElement>(null);
  const map = useRef<L.Map | null>(null);
  const overlay = useRef<L.TileLayer | null>(null);
  const pin = useRef<L.Marker | null>(null);
  const ready = !!place;

  // Crea el mapa una sola vez, cuando ya hay un lugar.
  useEffect(() => {
    if (!ready || !el.current || !place) return;
    const m = L.map(el.current, {
      center: [place.lat, place.lon],
      zoom: ZOOM,
      minZoom: 3,
      maxZoom: 12,
      scrollWheelZoom: false, // no secuestra el scroll de la página; se activa al hacer clic en el mapa
      worldCopyJump: true,
      attributionControl: false,
      zoomControl: false,
    });
    L.control.zoom({ position: "bottomright", zoomInTitle: "Acercar", zoomOutTitle: "Alejar" }).addTo(m);
    L.control.attribution({ position: "topright", prefix: false }).addTo(m); // abajo taparía la leyenda
    L.tileLayer(ESRI + "World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}", {
      maxZoom: 16,
      attribution: "© Esri, HERE, Garmin, © OpenStreetMap",
    }).addTo(m);
    overlay.current = L.tileLayer(overlayUrl(layer), { opacity: 0.9, attribution: "OpenWeather" }).addTo(m);
    m.createPane("labels");
    const labels = m.getPane("labels");
    if (labels) {
      labels.style.zIndex = "450";
      labels.style.pointerEvents = "none";
    }
    L.tileLayer(ESRI + "World_Dark_Gray_Reference/MapServer/tile/{z}/{y}/{x}", { maxZoom: 16, pane: "labels" }).addTo(m);
    pin.current = L.marker([place.lat, place.lon], { icon: pinIcon(place.name), interactive: false, keyboard: false }).addTo(m);

    m.on("click focus", () => m.scrollWheelZoom.enable());
    m.on("mouseout blur", () => m.scrollWheelZoom.disable());
    map.current = m;
    return () => {
      m.remove();
      map.current = overlay.current = pin.current = null;
    };
    // Solo al montar: los cambios de lugar y capa se aplican en los efectos de abajo.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready]);

  const lat = place?.lat,
    lon = place?.lon,
    name = place?.name || "";
  useEffect(() => {
    if (!map.current || lat == null || lon == null) return;
    map.current.setView([lat, lon], ZOOM);
    pin.current?.setLatLng([lat, lon]).setIcon(pinIcon(name));
  }, [lat, lon, name]);

  useEffect(() => {
    overlay.current?.setUrl(overlayUrl(layer));
  }, [layer]);

  return (
    <section className="glass card" aria-label="Mapa del clima">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
        <h2 className="cap">
          <Icon name="map" />
          Mapa del clima
        </h2>
        <div role="group" aria-label="Capa del mapa" style={{ display: "flex", flexWrap: "wrap", gap: 6, padding: 2 }}>
          {LAYERS.map((l) => {
            const on = l.id === current.id;
            return (
              <button
                key={l.id}
                onClick={() => onLayer(l.id)}
                aria-pressed={on}
                style={{
                  minHeight: 32,
                  padding: "0 12px",
                  borderRadius: 999,
                  border: "1px solid rgba(255,255,255,.22)",
                  cursor: "pointer",
                  fontSize: 13,
                  fontWeight: 600,
                  whiteSpace: "nowrap",
                  background: on ? "#fff" : "rgba(255,255,255,.1)",
                  color: on ? "#14233d" : "#fff",
                  textShadow: "none",
                }}
              >
                {l.name}
              </button>
            );
          })}
        </div>
      </div>
      <div style={{ position: "relative", height: 340, borderRadius: 18, overflow: "hidden", marginTop: 14, background: "#15223a" }}>
        <div ref={el} className="weather-map" aria-label={"Mapa de " + name} style={{ position: "absolute", inset: 0 }} />
        <div
          style={{
            position: "absolute",
            left: 12,
            bottom: 12,
            zIndex: 1000,
            pointerEvents: "none",
            padding: "8px 12px",
            borderRadius: 12,
            background: "rgba(10,18,32,.74)",
            fontSize: 12,
            display: "flex",
            flexDirection: "column",
            gap: 6,
            minWidth: 150,
          }}
        >
          <span style={{ fontWeight: 600 }}>{current.name}</span>
          <span style={{ height: 6, borderRadius: 3, background: current.legend }} />
          <span style={{ display: "flex", justifyContent: "space-between", color: "rgba(255,255,255,.85)" }}>
            <span>{current.lo}</span>
            <span>{current.hi}</span>
          </span>
        </div>
      </div>
      <p style={{ margin: "8px 2px 0", fontSize: 12, color: "rgba(255,255,255,.8)" }}>
        Arrastra para moverte; usa + / − o haz clic en el mapa para acercar con la rueda del mouse.
      </p>
    </section>
  );
}
