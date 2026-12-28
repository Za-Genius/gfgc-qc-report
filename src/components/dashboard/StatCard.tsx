interface StatCardProps {
  label: string
  value: string | number
}

/** Large KPI card — "Reports received: 4" / "Sub-units reported: 4 of 11". */
export function StatCard({ label, value }: StatCardProps) {
  return (
    <div className="rounded-xl border border-line bg-white p-6">
      <p className="text-[15px] text-muted">{label}</p>
      <p className="mt-2 text-5xl font-bold tracking-tight text-ink">{value}</p>
    </div>
  )
}
