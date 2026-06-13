export default function MetricCard({ label, value, hint, icon: Icon, tone = "bg-white" }) {
  return (
    <div className={`${tone} rounded-lg border border-slate-200 p-4 shadow-soft`}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm text-slate-500">{label}</p>
          <p className="mt-2 text-3xl font-semibold text-ink">{value}</p>
        </div>
        {Icon && <Icon className="h-5 w-5 text-brand" />}
      </div>
      {hint && <p className="mt-3 text-sm text-slate-500">{hint}</p>}
    </div>
  );
}
