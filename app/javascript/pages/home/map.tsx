import { Head, router } from "@inertiajs/react"
import { ImagePlus, MapPinned, Upload } from "lucide-react"
import { useState } from "react"

import { AppLayout } from "@/components/app-layout"
import { Filters } from "@/components/filters"
import { MediaDialog } from "@/components/media-dialog"
import { RouteMap } from "@/components/route-map"
import { UploadAdventure } from "@/components/upload-adventure"
import { api } from "@/lib/api"
import { date, discipline, distance, duration, elevation } from "@/lib/format"
import type { Adventure, Discipline, Stats } from "@/types/domain"

export default function MapPage({
  adventures,
  stats,
}: {
  adventures: Adventure[]
  stats: Stats
}) {
  const [filter, setFilter] = useState<Discipline | "all">("all")
  const [selectedId, setSelectedId] = useState<number | undefined>(
    adventures[0]?.id,
  )
  const [upload, setUpload] = useState(false)
  const [mediaOpen, setMediaOpen] = useState(false)
  const [error, setError] = useState("")
  const filtered = adventures.filter(
    (item) => filter === "all" || item.discipline === filter,
  )
  const selected =
    filtered.find((item) => item.id === selectedId) ?? filtered[0]

  async function replaceRoute(file: File) {
    const body = new FormData()
    body.append("adventure[route]", file)
    try {
      await api<Adventure>(`/api/v1/adventures/${selected.id}`, "PATCH", body)
      router.reload({ only: ["adventures", "stats"] })
      setError("")
    } catch (reason) {
      setError(
        reason instanceof Error
          ? reason.message
          : "Nie udało się podmienić śladu.",
      )
    }
  }

  return (
    <AppLayout active="map" onUpload={() => setUpload(true)} wide>
      <Head title="Mapa przygód · Waymark" />
      <div className="map-workspace">
        <RouteMap
          routes={filtered}
          selectedId={selected?.id}
          onSelect={setSelectedId}
        />
        <div className="map-stats">
          <div className="panel metric-grid">
            <div className="metric">
              <span className="metric-label">Dystans łącznie</span>
              <strong className="metric-value">
                {distance(stats.summary.distance)}
              </strong>
            </div>
            <div className="metric">
              <span className="metric-label">Przewyższenie</span>
              <strong className="metric-value">
                {elevation(stats.summary.elevation_gain)}
              </strong>
            </div>
            <div className="metric">
              <span className="metric-label">Czas w trasie</span>
              <strong className="metric-value">
                {duration(stats.summary.duration_seconds)}
              </strong>
            </div>
            <div className="metric">
              <span className="metric-label">Przygody</span>
              <strong className="metric-value blue">
                {stats.summary.count}
              </strong>
            </div>
          </div>
          <Filters value={filter} onChange={setFilter} />
        </div>
        <aside className="map-drawer" aria-label="Lista przygód">
          <header className="drawer-heading">
            <span className="eyebrow">TWÓJ ATLAS</span>
            <h2>Ostatnie przygody</h2>
            <p>Wybierz trasę, aby zobaczyć ją na mapie</p>
          </header>
          <div className="drawer-list">
            {filtered.length ? (
              filtered.map((item) => (
                <button
                  key={item.id}
                  className={
                    selected?.id === item.id
                      ? "route-tile selected"
                      : "route-tile"
                  }
                  onClick={() => setSelectedId(item.id)}
                >
                  <strong>{item.name}</strong>
                  <span>
                    {discipline(item.discipline)} · {date(item.start_date)}
                  </span>
                  <span className="mono">
                    {distance(item.distance)} · {elevation(item.elevation_gain)}{" "}
                    · {duration(item.duration_seconds)}
                  </span>
                </button>
              ))
            ) : (
              <div className="map-empty">
                <MapPinned size={26} />
                <p>Brak przygód w tej kategorii.</p>
                <button className="text-link" onClick={() => setUpload(true)}>
                  Wgraj pierwszą trasę →
                </button>
              </div>
            )}
          </div>
          {selected && (
            <div className="selected-route">
              <h3>{selected.name}</h3>
              <p>
                {selected.route_name ?? "Bez pliku trasy"} ·{" "}
                {date(selected.start_date)}
              </p>
              <div className="media-strip">
                {(selected.photos ?? []).slice(0, 3).map((item) => (
                  <img
                    key={item.id}
                    src={item.url}
                    alt={item.filename}
                    loading="lazy"
                  />
                ))}
              </div>
              {error && (
                <p className="form-error" role="alert">
                  {error}
                </p>
              )}
              <button
                className="button secondary"
                onClick={() => setMediaOpen(true)}
              >
                <ImagePlus size={17} /> Dodaj media{" "}
                {(selected.photos?.length ?? 0) +
                  (selected.movies?.length ?? 0) >
                  0 &&
                  `(${(selected.photos?.length ?? 0) + (selected.movies?.length ?? 0)})`}
              </button>
              <label className="button secondary">
                <Upload size={17} /> Podmień GPX / FIT
                <input
                  className="sr-only"
                  type="file"
                  accept=".gpx,.fit"
                  onChange={(event) => {
                    const file = event.target.files?.[0]
                    if (file) void replaceRoute(file)
                  }}
                />
              </label>
            </div>
          )}
        </aside>
      </div>
      {upload && <UploadAdventure onClose={() => setUpload(false)} />}
      {mediaOpen && selected && (
        <MediaDialog adventure={selected} onClose={() => setMediaOpen(false)} />
      )}
    </AppLayout>
  )
}
