import type { Discipline } from "@/types/domain"

export const number = (value: number | string) =>
  new Intl.NumberFormat("pl-PL", { maximumFractionDigits: 1 }).format(
    Number(value),
  )

export const distance = (value: number | string) => `${number(value)} km`
export const elevation = (value: number | string) => `+${number(value)} m`
export const duration = (seconds: number | null) =>
  seconds == null
    ? "—"
    : `${Math.floor(seconds / 3600)}h ${Math.floor((seconds % 3600) / 60)}m`
export const discipline = (value: Discipline) =>
  value === "bike" ? "Rower" : "Pieszo"
export const date = (value: string | null) =>
  value
    ? new Intl.DateTimeFormat("pl-PL", {
        day: "numeric",
        month: "short",
        year: "numeric",
      }).format(new Date(`${value}T12:00:00`))
    : "Bez terminu"
