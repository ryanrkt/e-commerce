export default function KpiCard({ label, value, suffix = '', accent = 'brand' }) {
  const colors = {
    brand: 'bg-brand-50 text-brand-700',
    green: 'bg-green-50 text-green-700',
    orange: 'bg-orange-50 text-orange-700',
    red: 'bg-red-50 text-red-700',
  };
  return (
    <div className="bg-white rounded-xl shadow-sm p-5">
      <p className="text-sm text-slate-500">{label}</p>
      <p className="text-2xl font-bold mt-1 text-slate-900">
        {value}
        {suffix && <span className="text-base font-medium text-slate-500"> {suffix}</span>}
      </p>
      <div className={`mt-3 h-1 rounded ${colors[accent]}`} />
    </div>
  );
}