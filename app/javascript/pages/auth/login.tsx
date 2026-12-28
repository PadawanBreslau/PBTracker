import { Head } from "@inertiajs/react"
import { Compass, Eye, EyeOff, LockKeyhole } from "lucide-react"
import { useState } from "react"

export default function Login({
  alert,
  csrf_token,
}: {
  alert?: string
  csrf_token: string
}) {
  const [visible, setVisible] = useState(false)

  return (
    <main className="auth-page">
      <Head title="Zaloguj się · Waymark" />
      <div className="auth-grid" aria-hidden="true" />
      <section className="auth-card">
        <header className="auth-header">
          <div className="brand">
            <span className="brand-mark">
              <Compass size={22} />
            </span>
            <strong>Waymark</strong>
          </div>
          <h1>Zaloguj się do dziennika</h1>
          <p className="muted">
            Prywatny atlas Twoich śladów GPS, map tras i rekordów życiowych.
          </p>
        </header>
        <form action="/login" method="post" className="form-stack">
          <input type="hidden" name="authenticity_token" value={csrf_token} />
          <label>
            Adres e-mail
            <input
              name="account[email]"
              type="email"
              autoComplete="username"
              placeholder="twoj@email.pl"
              required
            />
          </label>
          <label>
            Hasło
            <span className="password-field">
              <input
                name="account[password]"
                type={visible ? "text" : "password"}
                autoComplete="current-password"
                placeholder="Wpisz hasło"
                required
              />
              <button
                type="button"
                className="icon-button"
                onClick={() => setVisible(!visible)}
                aria-label={visible ? "Ukryj hasło" : "Pokaż hasło"}
              >
                {visible ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </span>
          </label>
          <label className="checkbox">
            <input
              type="checkbox"
              name="account[remember_me]"
              value="1"
              defaultChecked
            />{" "}
            Zapamiętaj tę przeglądarkę
          </label>
          {alert && (
            <p className="form-error" role="alert">
              {alert}
            </p>
          )}
          <button type="submit" className="button primary auth-submit">
            <LockKeyhole size={18} /> Odblokuj dziennik
          </button>
        </form>
        <footer className="auth-footer">
          <span>TRYB PRYWATNY</span>
          <span>Tylko Twoje trasy</span>
        </footer>
      </section>
    </main>
  )
}
