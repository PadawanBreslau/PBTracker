import "maplibre-gl/dist/maplibre-gl.css"

import type { Map as MapLibreMap } from "maplibre-gl"
import workerUrl from "maplibre-gl/dist/maplibre-gl-worker.mjs?url"
import { useEffect, useRef } from "react"

import type { Discipline, TrackPoint } from "@/types/domain"

export interface MappedRoute {
  id: number
  name: string
  discipline: Discipline
  track_points?: TrackPoint[][]
}

export function RouteMap({
  routes,
  selectedId,
  onSelect,
}: {
  routes: MappedRoute[]
  selectedId?: number
  onSelect?: (id: number) => void
}) {
  const container = useRef<HTMLDivElement>(null)

  useEffect(() => {
    let cancelled = false
    let map: MapLibreMap | undefined

    void import("maplibre-gl").then((maplibregl) => {
      if (cancelled || !container.current) return
      maplibregl.setWorkerUrl(workerUrl)
      const instance = new maplibregl.Map({
        container: container.current,
        style: {
          version: 8,
          sources: {
            osm: {
              type: "raster",
              tiles: ["https://tile.openstreetmap.org/{z}/{x}/{y}.png"],
              tileSize: 256,
              attribution: "© OpenStreetMap contributors",
            },
          },
          layers: [
            {
              id: "paper",
              type: "background",
              paint: { "background-color": "#F7FAFF" },
            },
            { id: "osm", type: "raster", source: "osm" },
          ],
        },
        center: [21.0122, 52.2297],
        zoom: 10,
      })
      map = instance
      instance.addControl(new maplibregl.NavigationControl(), "bottom-left")
      instance.on("load", () => {
        const features = routes.flatMap((route) =>
          (route.track_points ?? [])
            .filter((segment) => segment.length > 1)
            .map((segment) => ({
              type: "Feature" as const,
              properties: {
                id: route.id,
                name: route.name,
                color: route.discipline === "bike" ? "#014AE5" : "#0F766E",
              },
              geometry: {
                type: "LineString" as const,
                coordinates: segment.map(({ lon, lat }) => [lon, lat]),
              },
            })),
        )
        instance.addSource("routes", {
          type: "geojson",
          data: { type: "FeatureCollection", features },
        })
        instance.addLayer({
          id: "routes",
          type: "line",
          source: "routes",
          paint: {
            "line-color": [
              "case",
              ["==", ["get", "id"], selectedId ?? -1],
              "#014AE5",
              ["get", "color"],
            ],
            "line-width": [
              "case",
              ["==", ["get", "id"], selectedId ?? -1],
              5,
              3,
            ],
            "line-opacity": 0.9,
          },
        })
        instance.on("click", "routes", (event) => {
          const id = Number(event.features?.[0]?.properties?.id)
          if (Number.isFinite(id)) onSelect?.(id)
        })
        instance.on("mouseenter", "routes", () => {
          instance.getCanvas().style.cursor = "pointer"
        })
        instance.on("mouseleave", "routes", () => {
          instance.getCanvas().style.cursor = ""
        })
        const visible = selectedId
          ? routes.filter((route) => route.id === selectedId)
          : routes
        const points = visible.flatMap((route) =>
          (route.track_points ?? []).flat(),
        )
        if (points.length) {
          const bounds = new maplibregl.LngLatBounds()
          points.forEach(({ lon, lat }) => bounds.extend([lon, lat]))
          instance.fitBounds(bounds, { padding: 80, maxZoom: 13, duration: 0 })
        }
      })
    })

    return () => {
      cancelled = true
      map?.remove()
    }
  }, [routes, selectedId, onSelect])

  return (
    <div
      ref={container}
      className="map-canvas"
      role="img"
      aria-label="Interaktywna mapa tras, domyślnie wyśrodkowana na Warszawie"
    />
  )
}
