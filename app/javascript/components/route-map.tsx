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

function kilometersBetween(a: TrackPoint, b: TrackPoint) {
  const radians = Math.PI / 180
  const latitude = (b.lat - a.lat) * radians
  const longitude = (b.lon - a.lon) * radians
  const arc =
    Math.sin(latitude / 2) ** 2 +
    Math.cos(a.lat * radians) *
      Math.cos(b.lat * radians) *
      Math.sin(longitude / 2) ** 2
  return 12742 * Math.asin(Math.sqrt(arc))
}

function kilometerMarks(routes: MappedRoute[]) {
  return routes.flatMap((route) => {
    const features = []
    let traveled = 0
    let next = 1
    for (const segment of route.track_points ?? []) {
      for (let index = 1; index < segment.length; index++) {
        const start = segment[index - 1]
        const end = segment[index]
        const length = kilometersBetween(start, end)
        while (next <= traveled + length) {
          const fraction = (next - traveled) / length
          features.push({
            type: "Feature" as const,
            properties: { km: next, label: `${next} km` },
            geometry: {
              type: "Point" as const,
              coordinates: [
                start.lon + (end.lon - start.lon) * fraction,
                start.lat + (end.lat - start.lat) * fraction,
              ],
            },
          })
          next++
        }
        traveled += length
      }
    }
    return features
  })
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
        const markedRoutes = selectedId
          ? routes.filter((route) => route.id === selectedId)
          : routes
        const marks = kilometerMarks(markedRoutes)
        instance.addSource("kilometers", {
          type: "geojson",
          data: { type: "FeatureCollection", features: marks },
        })
        const badge = document.createElement("canvas")
        badge.width = 48
        badge.height = 36
        const context = badge.getContext("2d")
        if (context) {
          context.fillStyle = "#FFFFFF"
          context.strokeStyle = "#CBD5E1"
          context.lineWidth = 2
          context.beginPath()
          context.roundRect(1, 1, 46, 34, 9)
          context.fill()
          context.stroke()
          instance.addImage(
            "kilometer-badge",
            context.getImageData(0, 0, 48, 36),
            {
              pixelRatio: 2,
              stretchX: [[20, 28]],
              stretchY: [[14, 22]],
              content: [10, 8, 38, 28],
            },
          )
        }
        instance.addLayer({
          id: "kilometers",
          type: "symbol",
          source: "kilometers",
          layout: {
            "icon-image": "kilometer-badge",
            "icon-text-fit": "both",
            "icon-text-fit-padding": [4, 8, 4, 8],
            "text-field": ["get", "label"],
            "text-size": 11,
            "text-allow-overlap": false,
          },
          paint: {
            "text-color": "#003351",
          },
        })
        const updateMarks = () => {
          const spacing =
            instance.getZoom() >= 12 ? 1 : instance.getZoom() >= 10 ? 5 : 10
          instance.setFilter("kilometers", [
            "==",
            ["%", ["get", "km"], spacing],
            0,
          ])
        }
        instance.on("zoomend", updateMarks)
        updateMarks()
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
