// components/ScanMap.tsx
"use client";
import { useEffect, useRef } from "react";

type Point = { idx: number; lat: number; lng: number; rank: number | null };
type Props = {
  center: { lat: number; lng: number };
  points: Point[];
};

let mapsLoader: Promise<void> | null = null;
function loadGoogleMaps(): Promise<void> {
  if (typeof window === "undefined") return Promise.resolve();
  if (window.google?.maps?.importLibrary) return Promise.resolve();
  if (mapsLoader) return mapsLoader;
  mapsLoader = new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src =
      "https://maps.googleapis.com/maps/api/js" +
      `?key=${process.env.NEXT_PUBLIC_GOOGLE_MAPS_BROWSER_KEY}` +
      "&v=weekly&language=ar&region=SA&loading=async";
    s.async = true;
    s.onload = () => resolve();
    s.onerror = () => reject(new Error("Failed to load Google Maps"));
    document.head.appendChild(s);
  });
  return mapsLoader;
}

function colorFor(rank: number | null) {
  if (rank === null) return "#6b7280"; // not found
  if (rank <= 3) return "#16a34a"; // green
  if (rank <= 10) return "#f59e0b"; // amber
  return "#dc2626"; // red
}

function pinEl(rank: number | null) {
  const d = document.createElement("div");
  d.textContent = rank === null ? "20+" : String(rank);
  Object.assign(d.style, {
    width: "38px",
    height: "38px",
    borderRadius: "50%",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontWeight: "700",
    fontSize: "13px",
    color: "#fff",
    background: colorFor(rank),
    border: "2px solid #fff",
    boxShadow: "0 1px 4px rgba(0,0,0,.4)",
  });
  return d;
}

export default function ScanMap({ center, points }: Props) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let cancelled = false;
    const markers: google.maps.marker.AdvancedMarkerElement[] = [];

    (async () => {
      await loadGoogleMaps();
      if (cancelled || !ref.current) return;

      const { Map: GMap } = (await google.maps.importLibrary("maps")) as google.maps.MapsLibrary;
      const { AdvancedMarkerElement } = (await google.maps.importLibrary(
        "marker"
      )) as google.maps.MarkerLibrary;
      if (cancelled || !ref.current) return;

      const map = new GMap(ref.current, {
        center,
        zoom: 14,
        mapId: process.env.NEXT_PUBLIC_GOOGLE_MAP_ID || "DEMO_MAP_ID",
        disableDefaultUI: true,
        zoomControl: true,
      });

      const bounds = new google.maps.LatLngBounds();
      points.forEach((p) => {
        const pos = { lat: p.lat, lng: p.lng };
        bounds.extend(pos);
        markers.push(new AdvancedMarkerElement({ map, position: pos, content: pinEl(p.rank) }));
      });
      if (!bounds.isEmpty()) map.fitBounds(bounds, 60);
    })().catch(console.error);

    return () => {
      cancelled = true;
      markers.forEach((m) => (m.map = null));
    };
  }, [center.lat, center.lng, points]);

  return <div ref={ref} style={{ width: "100%", height: 420, borderRadius: 12 }} />;
}
