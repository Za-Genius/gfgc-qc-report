interface WaitingOnCardProps {
  /** Sub-unit labels that have not reported yet */
  units: string[]
}

/** Dashed chips listing the sub-units still to file a report. */
export function WaitingOnCard({ units }: WaitingOnCardProps) {
  return (
    <section className="rounded-xl border border-line bg-white p-6">
      <h2 className="font-bold text-ink">Still waiting on</h2>
      <div className="mt-4 flex flex-wrap gap-3">
        {units.map((unit) => (
          <span
            key={unit}
            className="rounded-full border border-dashed border-[#c9c5cf] bg-white px-4 py-2 text-[15px] text-ink"
          >
            {unit}
          </span>
        ))}
        {units.length === 0 && (
          <span className="text-[15px] text-muted">Everyone has reported. 🎉</span>
        )}
      </div>
    </section>
  )
}
