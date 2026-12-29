import { Head, Link } from "@inertiajs/react"
import { Chart } from "chart.js/auto"
import { MapPinned, Trophy } from "lucide-react"
import { useEffect, useRef, useState } from "react"

import { AppLayout } from "@/components/app-layout"
import { Filters } from "@/components/filters"
import { UploadAdventure } from "@/components/upload-adventure"
import { api } from "@/lib/api"
import { date, discipline, distance, duration, elevation } from "@/lib/format"
import type { Adventure, Discipline, Stats } from "@/types/domain"

function RecordCard({
  title,
  adventure,
  value,
}: {
  title: string
  adventure: Adventure | null
  value: string
}) {
  return (
    <article className="record-card">
      <header>
        <div>
          <h3>{title}</h3>
          <p>{adventure?.name ?? "Brak aktywności"}</p>
        </div>
        <span className="badge">REKORD</span>
      </header>
      <div>
        <div className="record-value">{adventure ? value : "—"}</div>
        <p className="muted mono">
          {adventure ? date(adventure.start_date) : "Wgraj pierwszą trasę"}
        </p>
      </div>
      <footer className="card-footer">
        <span>
          {adventure ? discipline(adventure.discipline) : "Twój dziennik"}
        </span>
        {adventure && (
          <Link href="/map" className="text-link">
            Zobacz trasę →
          </Link>
        )}
      </footer>
    </article>
  )
}

function MonthlyChart({ months }: { months: Stats["monthly"] }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const [mode, setMode] = useState<"distance" | "elevation_gain">("distance")

  useEffect(() => {
    if (!canvas.current) return
    const chart = new Chart(canvas.current, {
      type: "bar",
      data: {
        labels: months.map(({ month }) =>
          new Intl.DateTimeFormat("pl-PL", { month: "short" }).format(
            new Date(`${month}-01T12:00:00`),
          ),
        ),
        datasets: [
          {
            data: months.map((entry) => entry[mode]),
            backgroundColor: "#014AE5",
            hoverBackgroundColor: "#0EA5E9",
            borderRadius: 4,
            maxBarThickness: 45,
          },
        ],
      },
      options: {
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              label: (item) =>
                mode === "distance"
                  ? distance(item.parsed.y ?? 0)
                  : elevation(item.parsed.y ?? 0),
            },
          },
        },
        scales: {
          x: { grid: { display: false } },
          y: {
            beginAtZero: true,
            grid: { color: "#E6EEFF" },
            title: { display: true, text: mode === "distance" ? "km" : "m" },
          },
        },
      },
    })
    return () => chart.destroy()
  }, [months, mode])

  return (
    <section className="panel">
      <div className="section-heading" style={{ margin: 0 }}>
        <div>
          <h2>Wolumen miesięczny {new Date().getFullYear()}</h2>
          <p className="muted">Twoja aktywność z zapisanych śladów GPS</p>
        </div>
        <div className="chips">
          <button
            className={mode === "distance" ? "chip selected" : "chip"}
            onClick={() => setMode("distance")}
          >
            Dystans
          </button>
          <button
            className={mode === "elevation_gain" ? "chip selected" : "chip"}
            onClick={() => setMode("elevation_gain")}
          >
            Przewyższenie
          </button>
        </div>
      </div>
      <div className="chart-wrap">
        <canvas
          ref={canvas}
          role="img"
          aria-label="Miesięczny wykres aktywności"
        />
      </div>
    </section>
  )
}

function ProgressionCard({ points }: { points: Stats["progression"] }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const [mode, setMode] = useState<"distance" | "elevation_gain">("distance")
  const best = points.at(-1)?.[mode] ?? 0

  useEffect(() => {
    if (!canvas.current) return
    const milestones = points.filter(
      (point, index) => index === 0 || point[mode] > points[index - 1][mode],
    )
    const chart = new Chart(canvas.current, {
      type: "bar",
      data: {
        labels: milestones.map((point) => date(point.date)),
        datasets: [
          {
            data: milestones.map((point) => point[mode]),
            backgroundColor: "#014AE5",
            hoverBackgroundColor: "#0EA5E9",
            borderRadius: 4,
            maxBarThickness: 24,
          },
        ],
      },
      options: {
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              label: (item) =>
                mode === "distance"
                  ? distance(item.parsed.y ?? 0)
                  : elevation(item.parsed.y ?? 0),
            },
          },
        },
        scales: {
          x: { grid: { display: false }, ticks: { maxTicksLimit: 3 } },
          y: {
            beginAtZero: true,
            grid: { color: "#E6EEFF" },
            ticks: { maxTicksLimit: 4 },
          },
        },
      },
    })
    return () => chart.destroy()
  }, [points, mode])

  return (
    <article className="record-card progression-card">
      <header>
        <div>
          <h3>Postęp rekordów życiowych</h3>
          <p>Nowe rekordy na przestrzeni czasu</p>
        </div>
      </header>
      <div className="chips" role="group" aria-label="Rodzaj rekordu">
        <button
          className={mode === "distance" ? "chip selected" : "chip"}
          aria-pressed={mode === "distance"}
          onClick={() => setMode("distance")}
        >
          Dystans
        </button>
        <button
          className={mode === "elevation_gain" ? "chip selected" : "chip"}
          aria-pressed={mode === "elevation_gain"}
          onClick={() => setMode("elevation_gain")}
        >
          Podjazd
        </button>
      </div>
      <strong className="record-value">
        {mode === "distance" ? distance(best) : elevation(best)}
      </strong>
      <div className="progression-chart">
        <canvas
          ref={canvas}
          role="img"
          aria-label={`Postęp rekordu: ${mode === "distance" ? "dystans" : "podjazd"}`}
        />
      </div>
    </article>
  )
}

export default function Home({ stats }: { stats: Stats }) {
  const [filter, setFilter] = useState<Discipline | "all">("all")
  const [shown, setShown] = useState(stats)
  const [upload, setUpload] = useState(false)

  useEffect(() => {
    if (filter === "all") return
    let current = true
    void api<Stats>(`/api/v1/stats?discipline=${filter}`).then((data) => {
      if (current) setShown(data)
    })
    return () => {
      current = false
    }
  }, [filter, stats])

  const display = filter === "all" ? stats : shown
  const { longest, climbing } = display.records

  return (
    <AppLayout active="home" onUpload={() => setUpload(true)}>
      <Head title="Rekordy życiowe · Waymark" />
      <header className="page-heading">
        <div>
          <span className="eyebrow">OSOBISTY ATLAS / POSTĘPY</span>
          <h1>Rekordy życiowe i postępy</h1>
          <p>
            Najlepsze wyniki oraz miesięczny wolumen na podstawie Twoich tras.
            Bez rankingów — tylko Twoja historia.
          </p>
        </div>
        <Filters value={filter} onChange={setFilter} />
      </header>
      <section
        className="panel metric-grid"
        aria-label="Podsumowanie aktywności"
      >
        <div className="metric">
          <span className="metric-label">Pokonany dystans</span>
          <strong className="metric-value blue">
            {distance(display.summary.distance)}
          </strong>
        </div>
        <div className="metric">
          <span className="metric-label">Przewyższenie</span>
          <strong className="metric-value">
            {elevation(display.summary.elevation_gain)}
          </strong>
        </div>
        <div className="metric">
          <span className="metric-label">Czas w trasie</span>
          <strong className="metric-value">
            {duration(display.summary.duration_seconds)}
          </strong>
        </div>
        <div className="metric">
          <span className="metric-label">Przygody</span>
          <strong className="metric-value">{display.summary.count}</strong>
        </div>
      </section>
      <div className="section-heading">
        <h2>Rekordy wszech czasów</h2>
        <Link href="/map" className="text-link">
          Otwórz mapę przygód →
        </Link>
      </div>
      {display.summary.count ? (
        <div className="record-grid">
          <RecordCard
            title="Najdłuższa trasa"
            adventure={longest}
            value={distance(longest?.distance ?? 0)}
          />
          <RecordCard
            title="Największy podjazd"
            adventure={climbing}
            value={elevation(climbing?.elevation_gain ?? 0)}
          />
          <ProgressionCard points={display.progression} />
        </div>
      ) : (
        <div className="empty-state">
          <Trophy size={32} />
          <h2>Twoje rekordy zaczynają się tutaj</h2>
          <p className="muted">
            Dodaj pierwszy ślad GPX lub FIT, aby zobaczyć swoje osiągnięcia.
          </p>
          <button className="button primary" onClick={() => setUpload(true)}>
            Wgraj pierwszą trasę
          </button>
        </div>
      )}
      <div className="section-heading">
        <h2>Twoje tempo, Twój rytm</h2>
        <Link href="/plans" className="text-link">
          <MapPinned size={15} style={{ display: "inline" }} /> Zaplanuj kolejną
          trasę →
        </Link>
      </div>
      <MonthlyChart months={display.monthly} />
      {upload && <UploadAdventure onClose={() => setUpload(false)} />}
    </AppLayout>
  )
}
