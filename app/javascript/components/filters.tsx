import type { Discipline } from "@/types/domain"

type Selection = Discipline | "all"

export function Filters({
  value,
  onChange,
  allLabel = "Wszystkie",
}: {
  value: Selection
  onChange: (value: Selection) => void
  allLabel?: string
}) {
  const options: { label: string; value: Selection }[] = [
    { label: allLabel, value: "all" },
    { label: "Rower", value: "bike" },
    { label: "Pieszo", value: "foot" },
  ]

  return (
    <div className="chips" role="group" aria-label="Filtruj według dyscypliny">
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          className={option.value === value ? "chip selected" : "chip"}
          aria-pressed={option.value === value}
          onClick={() => onChange(option.value)}
        >
          {option.label}
        </button>
      ))}
    </div>
  )
}
