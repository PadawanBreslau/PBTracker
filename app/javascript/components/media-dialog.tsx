import { router } from "@inertiajs/react"
import { ImagePlus, Trash2, X } from "lucide-react"
import { type FormEvent, useState } from "react"

import { api } from "@/lib/api"
import type { Adventure, Media } from "@/types/domain"

export function MediaDialog({
  adventure,
  onClose,
}: {
  adventure: Adventure
  onClose: () => void
}) {
  const [error, setError] = useState("")
  const [busy, setBusy] = useState(false)
  const media = [...(adventure.photos ?? []), ...(adventure.movies ?? [])]

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError("")
    const body = new FormData()
    const form = new FormData(event.currentTarget)
    form.forEach((value, key) => {
      if (value instanceof File && value.size) body.append(key, value)
    })
    if (!body.has("photos[]") && !body.has("movies[]")) {
      setError("Wybierz zdjęcia lub filmy.")
      return
    }
    setBusy(true)
    try {
      await api<Adventure>(
        `/api/v1/adventures/${adventure.id}/media`,
        "POST",
        body,
      )
      router.reload({ only: ["adventures"] })
      onClose()
    } catch (reason) {
      setError(
        reason instanceof Error
          ? reason.message
          : "Nie udało się dodać mediów.",
      )
    } finally {
      setBusy(false)
    }
  }

  async function remove(item: Media) {
    if (!window.confirm(`Usunąć plik ${item.filename}?`)) return
    try {
      await api<void>(item.url, "DELETE")
      router.reload({ only: ["adventures"] })
    } catch (reason) {
      setError(
        reason instanceof Error
          ? reason.message
          : "Nie udało się usunąć pliku.",
      )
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
        aria-labelledby="media-heading"
      >
        <div className="dialog-header">
          <div>
            <span className="eyebrow">ALBUM PRZYGODY</span>
            <h2 id="media-heading">Dodaj media</h2>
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
          {adventure.name} · Prywatne zdjęcia i filmy z trasy.
        </p>
        {!!media.length && (
          <div className="media-list">
            {media.map((item) => (
              <div className="media-item" key={item.id}>
                {item.content_type.startsWith("image/") ? (
                  <img src={item.url} alt={item.filename} />
                ) : (
                  <video
                    src={item.url}
                    controls
                    preload="metadata"
                    aria-label={item.filename}
                  />
                )}
                <span>{item.filename}</span>
                <button
                  className="icon-button"
                  type="button"
                  aria-label={`Usuń ${item.filename}`}
                  onClick={() => void remove(item)}
                >
                  <Trash2 size={16} />
                </button>
              </div>
            ))}
          </div>
        )}
        <form className="form-stack" onSubmit={(event) => void submit(event)}>
          <label className="file-field">
            <ImagePlus size={20} /> Dodaj zdjęcia (JPG, PNG, WebP, GIF)
            <input
              type="file"
              name="photos[]"
              accept="image/jpeg,image/png,image/webp,image/gif"
              multiple
            />
          </label>
          <label className="file-field">
            Dodaj filmy (MP4, WebM, MOV)
            <input
              type="file"
              name="movies[]"
              accept="video/mp4,video/webm,video/quicktime"
              multiple
            />
          </label>
          {error && (
            <p role="alert" className="form-error">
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
              {busy ? "Zapisywanie…" : "Zapisz media"}
            </button>
          </div>
        </form>
      </section>
    </div>
  )
}
