import { Head, Link, router } from "@inertiajs/react"
import { ArrowLeft, Check, Trash2, Upload } from "lucide-react"
import { useState } from "react"

import { AppLayout } from "@/components/app-layout"
import { ElevationChart } from "@/components/elevation-chart"
import { RouteMap } from "@/components/route-map"
import { api } from "@/lib/api"
import { date, discipline, distance, duration, elevation } from "@/lib/format"
import type { Adventure, Plan } from "@/types/domain"

export default function PlanDetail({ plan }: { plan: Plan }) {
  const [error, setError] = useState("")
  const [busy, setBusy] = useState(false)

  async function replaceRoute(file: File) {
    const body = new FormData()
    body.append("plan[route]", file)
    setBusy(true)
    try {
      await api<Plan>(`/api/v1/plans/${plan.id}`, "PATCH", body)
      router.reload({ only: ["plan"] })
      setError("")
    } catch (reason) {
      setError(
        reason instanceof Error
          ? reason.message
          : "Nie udało się podmienić trasy.",
      )
    } finally {
      setBusy(false)
    }
  }

  async function complete() {
    if (!window.confirm(`Zapisać „${plan.name}” jako ukończoną przygodę?`))
      return
    setBusy(true)
    try {
      await api<Adventure>(`/api/v1/plans/${plan.id}/complete`, "POST")
      router.visit("/map")
    } catch (reason) {
      setError(
        reason instanceof Error
          ? reason.message
          : "Nie udało się ukończyć planu.",
      )
      setBusy(false)
    }
  }

  async function remove() {
    if (!window.confirm(`Usunąć plan „${plan.name}”?`)) return
    setBusy(true)
    try {
      await api<void>(`/api/v1/plans/${plan.id}`, "DELETE")
      router.visit("/plans")
    } catch (reason) {
      setError(
        reason instanceof Error
          ? reason.message
          : "Nie udało się usunąć planu.",
      )
      setBusy(false)
    }
  }

  return (
    <AppLayout active="plans">
      <Head title={`${plan.name} · Waymark`} />
      <Link href="/plans" className="back-link">
        <ArrowLeft size={16} /> Wróć do planów
      </Link>
      <header className="page-heading">
        <div>
          <span className="eyebrow">PLANOWANA TRASA / SZCZEGÓŁY</span>
          <h1>{plan.name}</h1>
          <p>
            {discipline(plan.discipline)} · {date(plan.start_date)}
            {plan.finish_date && ` – ${date(plan.finish_date)}`}
          </p>
        </div>
        <div className="plan-actions">
          <label className="button secondary">
            <Upload size={17} />{" "}
            {plan.route_name ? "Podmień GPX / FIT" : "Dodaj GPX / FIT"}
            <input
              className="sr-only"
              type="file"
              accept=".gpx,.fit"
              disabled={busy}
              onChange={(event) => {
                const file = event.target.files?.[0]
                if (file) void replaceRoute(file)
              }}
            />
          </label>
          <button
            type="button"
            className="button primary"
            disabled={busy}
            onClick={() => void complete()}
          >
            <Check size={17} /> Zapisz jako ukończone
          </button>
          <button
            className="icon-button"
            aria-label="Usuń plan"
            onClick={() => void remove()}
          >
            <Trash2 size={18} />
          </button>
        </div>
      </header>
      {error && (
        <p className="form-error" role="alert" style={{ marginBottom: 18 }}>
          {error}
        </p>
      )}
      <section
        className="panel metric-grid"
        aria-label="Podsumowanie trasy"
        style={{ gridTemplateColumns: "repeat(3, minmax(0, 1fr))" }}
      >
        <div className="metric">
          <span className="metric-label">Szac. dystans</span>
          <strong className="metric-value blue">
            {distance(plan.distance)}
          </strong>
        </div>
        <div className="metric">
          <span className="metric-label">Przewyższenie</span>
          <strong className="metric-value">
            {elevation(plan.elevation_gain)}
          </strong>
        </div>
        <div className="metric">
          <span className="metric-label">Termin / czas</span>
          <strong className="metric-value">
            {plan.start_date
              ? date(plan.start_date)
              : duration(plan.duration_seconds)}
          </strong>
        </div>
      </section>
      <section className="panel map-panel" style={{ marginTop: 24 }}>
        <div className="detail-map">
          <RouteMap routes={[plan]} selectedId={plan.id} />
        </div>
        <ElevationChart segments={plan.track_points ?? []} />
      </section>
    </AppLayout>
  )
}
