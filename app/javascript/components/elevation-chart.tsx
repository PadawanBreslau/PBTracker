import { Chart } from "chart.js/auto"
import { useEffect, useRef } from "react"

import type { TrackPoint } from "@/types/domain"

export function ElevationChart({ segments }: { segments: TrackPoint[][] }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const points = segments.flat().filter((point) => point.ele != null)
  const step = Math.max(1, Math.ceil(points.length / 300))
  const samples = points.filter(
    (_, index) => index % step === 0 || index === points.length - 1,
  )

  useEffect(() => {
    if (!canvas.current || !samples.length) return
    const chart = new Chart(canvas.current, {
      type: "line",
      data: {
        labels: samples.map((point, index) =>
          point.time
            ? new Date(point.time).toLocaleString("pl-PL")
            : `Punkt ${index * step + 1}`,
        ),
        datasets: [
          {
            data: samples.map((point) => point.ele),
            borderColor: "#014AE5",
            backgroundColor: "#CCE5FF",
            fill: true,
            pointRadius: 0,
            borderWidth: 2,
            tension: 0.2,
          },
        ],
      },
      options: {
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: { callbacks: { label: (item) => `${item.parsed.y} m` } },
        },
        scales: {
          x: { display: false },
          y: {
            grid: { color: "#E6EEFF" },
            ticks: { callback: (value) => `${value} m` },
          },
        },
      },
    })
    return () => chart.destroy()
  }, [samples, step])

  return (
    <div className="profile">
      <h2>Profil wysokości</h2>
      {points.length ? (
        <div className="chart-wrap">
          <canvas
            ref={canvas}
            role="img"
            aria-label="Wykres wysokości i czasu trasy"
          />
        </div>
      ) : (
        <p className="muted">Brak danych o wysokości w tym śladzie.</p>
      )}
    </div>
  )
}
