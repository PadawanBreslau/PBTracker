import { Head, Link, router } from "@inertiajs/react"
import { CalendarDays, MapPinned, Plus, Trash2 } from "lucide-react"
import { type FormEvent, useState } from "react"

import { AppLayout } from "@/components/app-layout"
import { Filters } from "@/components/filters"
import { api } from "@/lib/api"
import { date, discipline, distance, elevation } from "@/lib/format"
import type { Discipline, Plan } from "@/types/domain"

function PlanCard({
  plan,
  onDelete,
  onDate,
}: {
  plan: Plan
  onDelete: (plan: Plan) => void
  onDate: (plan: Plan, date: string) => void
}) {
  return (
    <article className="plan-card">
      <div className="plan-info">
        <h3>{plan.name}</h3>
        <div className="plan-metrics">
          <span>{discipline(plan.discipline)}</span>
          <span>
            <strong>{distance(plan.distance)}</strong>
          </span>
          <span>{elevation(plan.elevation_gain)}</span>
          <span>{plan.route_name ?? "Bez pliku GPS"}</span>
        </div>
        <p className="detail-meta">
          <CalendarDays
            size={15}
            style={{ display: "inline", verticalAlign: "middle" }}
          />{" "}
          {date(plan.start_date)}
          {plan.finish_date && ` – ${date(plan.finish_date)}`}
        </p>
      </div>
      <div className="plan-actions">
        {!plan.start_date && (
          <label className="field">
            Ustaw datę
            <input
              type="date"
              aria-label={`Ustaw datę: ${plan.name}`}
              onChange={(event) => {
                if (event.target.value) onDate(plan, event.target.value)
              }}
            />
          </label>
        )}
        <Link href={`/plans/${plan.id}`} className="button secondary">
          <MapPinned size={16} /> Zobacz mapę
        </Link>
        <button
          type="button"
          className="icon-button"
          aria-label={`Usuń ${plan.name}`}
          onClick={() => onDelete(plan)}
        >
          <Trash2 size={18} />
        </button>
      </div>
    </article>
  )
}

export default function Plans({ plans }: { plans: Plan[] }) {
  const [formOpen, setFormOpen] = useState(false)
  const [filter, setFilter] = useState<"all" | "scheduled" | "wishlist">("all")
  const [sport, setSport] = useState<Discipline | "all">("all")
  const [error, setError] = useState("")
  const [busy, setBusy] = useState(false)
  const visible = plans.filter(
    (plan) =>
      (filter === "all" ||
        (filter === "scheduled" ? !!plan.start_date : !plan.start_date)) &&
      (sport === "all" || plan.discipline === sport),
  )
  const scheduled = visible
    .filter((plan) => plan.start_date)
    .sort((a, b) => (a.start_date ?? "").localeCompare(b.start_date ?? ""))
  const wishlist = visible.filter((plan) => !plan.start_date)

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const body = new FormData()
    new FormData(form).forEach((value, key) => {
      if (value && (!(value instanceof File) || value.size))
        body.append(`plan[${key}]`, value)
    })
    setBusy(true)
    setError("")
    try {
      await api<Plan>("/api/v1/plans", "POST", body)
      form.reset()
      setFormOpen(false)
      router.reload({ only: ["plans"] })
    } catch (reason) {
      setError(
        reason instanceof Error
          ? reason.message
          : "Nie udało się zapisać planu.",
      )
    } finally {
      setBusy(false)
    }
  }

  async function remove(plan: Plan) {
    if (!window.confirm(`Usunąć plan „${plan.name}”?`)) return
    try {
      await api<void>(`/api/v1/plans/${plan.id}`, "DELETE")
      router.reload({ only: ["plans"] })
    } catch (reason) {
      setError(
        reason instanceof Error
          ? reason.message
          : "Nie udało się usunąć planu.",
      )
    }
  }

  async function setDate(plan: Plan, startDate: string) {
    const body = new FormData()
    body.append("plan[start_date]", startDate)
    try {
      await api<Plan>(`/api/v1/plans/${plan.id}`, "PATCH", body)
      router.reload({ only: ["plans"] })
    } catch (reason) {
      setError(
        reason instanceof Error
          ? reason.message
          : "Nie udało się ustawić daty.",
      )
    }
  }

  return (
    <AppLayout active="plans">
      <Head title="Planowane trasy · Waymark" />
      <header className="page-heading">
        <div>
          <span className="eyebrow">OSOBISTY ATLAS / PRZYSZŁE TRASY</span>
          <h1>Planowane trasy</h1>
          <p>
            Zaplanuj kolejne przejazdy i wędrówki — z terminem lub na liście
            życzeń.
          </p>
        </div>
        <button
          type="button"
          className="button primary"
          onClick={() => setFormOpen(!formOpen)}
        >
          <Plus size={18} /> Dodaj plan trasy
        </button>
      </header>
      {formOpen && (
        <section className="panel plan-form">
          <div className="section-heading" style={{ margin: "0 0 14px" }}>
            <h2>Nowy plan trasy</h2>
            <span className="muted">Bez daty plan trafi na listę życzeń</span>
          </div>
          <form className="form-stack" onSubmit={(event) => void submit(event)}>
            <div className="form-grid">
              <label>
                Nazwa trasy
                <input
                  name="name"
                  required
                  maxLength={255}
                  placeholder="np. Pętla wokół Warszawy"
                />
              </label>
              <label>
                Dyscyplina
                <select name="discipline">
                  <option value="bike">Rower</option>
                  <option value="foot">Pieszo</option>
                </select>
              </label>
              <label>
                Dystans (km)
                <input
                  name="distance"
                  type="number"
                  min="0"
                  step="0.001"
                  placeholder="Z pliku GPS"
                />
              </label>
            </div>
            <div className="form-grid">
              <label>
                Data startu
                <input type="date" name="start_date" />
              </label>
              <label>
                Data końca
                <input type="date" name="finish_date" />
              </label>
              <label>
                Plik GPX / FIT
                <input type="file" name="route" accept=".gpx,.fit" />
              </label>
            </div>
            {error && (
              <p className="form-error" role="alert">
                {error}
              </p>
            )}
            <div className="dialog-actions">
              <button
                type="button"
                className="button secondary"
                onClick={() => setFormOpen(false)}
              >
                Anuluj
              </button>
              <button type="submit" className="button primary" disabled={busy}>
                {busy ? "Zapisywanie…" : "Zapisz plan"}
              </button>
            </div>
          </form>
        </section>
      )}
      <div className="section-heading">
        <div className="chips" role="group" aria-label="Filtruj plany">
          <button
            className={filter === "all" ? "chip selected" : "chip"}
            onClick={() => setFilter("all")}
          >
            Wszystkie plany
          </button>
          <button
            className={filter === "scheduled" ? "chip selected" : "chip"}
            onClick={() => setFilter("scheduled")}
          >
            Zaplanowane
          </button>
          <button
            className={filter === "wishlist" ? "chip selected" : "chip"}
            onClick={() => setFilter("wishlist")}
          >
            Lista życzeń
          </button>
        </div>
        <Filters value={sport} onChange={setSport} />
      </div>
      {scheduled.length > 0 && (
        <section>
          <div className="section-heading">
            <h2>Zaplanowane</h2>
            <span className="muted">{scheduled.length} tras</span>
          </div>
          <div className="plan-list">
            {scheduled.map((plan) => (
              <PlanCard
                key={plan.id}
                plan={plan}
                onDelete={(item) => void remove(item)}
                onDate={(item, value) => void setDate(item, value)}
              />
            ))}
          </div>
        </section>
      )}
      {wishlist.length > 0 && (
        <section>
          <div className="section-heading">
            <h2>Lista życzeń</h2>
            <span className="muted">{wishlist.length} tras</span>
          </div>
          <div className="plan-list">
            {wishlist.map((plan) => (
              <PlanCard
                key={plan.id}
                plan={plan}
                onDelete={(item) => void remove(item)}
                onDate={(item, value) => void setDate(item, value)}
              />
            ))}
          </div>
        </section>
      )}
      {!visible.length && (
        <div className="empty-state">
          <MapPinned size={32} />
          <h2>Brak planów w tej kategorii</h2>
          <p className="muted">
            Dodaj trasę, którą chcesz przejechać lub przejść.
          </p>
          <button className="button primary" onClick={() => setFormOpen(true)}>
            Dodaj pierwszy plan
          </button>
        </div>
      )}
      {error && !formOpen && (
        <p className="form-error" role="alert" style={{ marginTop: 16 }}>
          {error}
        </p>
      )}
    </AppLayout>
  )
}
