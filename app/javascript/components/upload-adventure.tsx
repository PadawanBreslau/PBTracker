import { router } from "@inertiajs/react"
import { Upload, X } from "lucide-react"
import { type FormEvent, useState } from "react"

import { api } from "@/lib/api"
import type { Adventure } from "@/types/domain"

export function UploadAdventure({ onClose }: { onClose: () => void }) {
  const [error, setError] = useState("")
  const [busy, setBusy] = useState(false)

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setBusy(true)
    setError("")
    const fields = new FormData(event.currentTarget)
    const body = new FormData()
    fields.forEach((value, key) => {
      if (value && (!(value instanceof File) || value.size))
        body.append(`adventure[${key}]`, value)
    })
    try {
      await api<Adventure>("/api/v1/adventures", "POST", body)
      onClose()
      router.reload()
    } catch (reason) {
      setError(
        reason instanceof Error ? reason.message : "Nie udało się wgrać trasy.",
      )
    } finally {
      setBusy(false)
    }
  }

  return (
    <div
      className="modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <section
        className="dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="upload-heading"
      >
        <div className="dialog-header">
          <div>
            <span className="eyebrow">DZIENNIK AKTYWNOŚCI</span>
            <h2 id="upload-heading">Dodaj przygodę</h2>
          </div>
          <button
            className="icon-button"
            onClick={onClose}
            aria-label="Zamknij"
          >
            <X size={20} />
          </button>
        </div>
        <p className="muted">
          Wgraj ślad GPX lub FIT — dystans, przewyższenie i czas obliczymy
          automatycznie.
        </p>
        <form onSubmit={(event) => void submit(event)} className="form-stack">
          <label>
            Nazwa przygody
            <input
              name="name"
              required
              maxLength={255}
              placeholder="np. Poranna pętla"
            />
          </label>
          <div className="form-grid">
            <label>
              Dyscyplina
              <select name="discipline">
                <option value="bike">Rower</option>
                <option value="foot">Pieszo</option>
              </select>
            </label>
            <label>
              Data startu
              <input name="start_date" type="date" />
            </label>
          </div>
          <label className="file-field">
            <Upload size={20} /> Ślad GPS (.gpx lub .fit)
            <input name="route" type="file" accept=".gpx,.fit" required />
          </label>
          {error && (
            <p className="form-error" role="alert">
              {error}
            </p>
          )}
          <div className="dialog-actions">
            <button
              type="button"
              className="button secondary"
              onClick={onClose}
            >
              Anuluj
            </button>
            <button type="submit" className="button primary" disabled={busy}>
              {busy ? "Wgrywanie…" : "Zapisz przygodę"}
            </button>
          </div>
        </form>
      </section>
    </div>
  )
}
