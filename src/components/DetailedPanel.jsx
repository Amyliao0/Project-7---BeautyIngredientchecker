function RiskDot({ level = "ok" }) {
    const color =
      level === "high" ? "bg-red-400" :
      level === "medium" ? "bg-amber-400" :
      level === "low" ? "bg-yellow-300" : "bg-emerald-400";
    return <span className={`inline-block w-2.5 h-2.5 rounded-full ${color}`} />;
  }
  
  function RiskBadge({ level = "ok", large = false }) {
    const text =
      level === "high" ? "High Risk" :
      level === "medium" ? "Moderate Risk" :
      level === "low" ? "Low Risk" : "No Flags";
    const cls =
      level === "high"   ? "border-red-400/40 bg-red-900/30 text-red-200" :
      level === "medium" ? "border-amber-400/40 bg-amber-900/30 text-amber-200" :
      level === "low"    ? "border-yellow-300/40 bg-yellow-900/30 text-yellow-100" :
                           "border-emerald-400/40 bg-emerald-900/20 text-emerald-200";
    return (
      <span className={(large ? "text-sm px-3 py-1.5 " : "text-xs px-2 py-1 ") + `rounded-full border inline-flex items-center gap-2 ${cls}`}>
        <RiskDot level={level} />
        {text}
      </span>
    );
  }
  
  function Stat({ label, value, chip = false }) {
    if (chip)
      return (
        <span className="text-xs px-2 py-1 rounded-full border border-neutral-700 text-neutral-300">
          {label}: {value}
        </span>
      );
    return (
      <div className="text-sm text-neutral-300">
        <span className="text-neutral-500 mr-1">{label}</span>
        <span className="font-semibold">{value}</span>
      </div>
    );
  }
  
  export default function DetailedPanel({ product }) {
    const { name, brand, barcode, image, ingredientsString, summary } = product;
    const { scored, counts, worst } = summary;
  
    return (
      <div className="rounded-2xl border border-neutral-800 bg-neutral-950 p-6">
        <div className="flex flex-col md:flex-row gap-4">
          {image ? (
            <img src={image} alt={name} className="w-28 h-28 object-cover rounded-xl" />
          ) : (
            <div className="w-28 h-28 rounded-xl bg-neutral-800" />
          )}
          <div className="flex-1">
            <h2 className="text-xl font-semibold">{name}</h2>
            <p className="text-neutral-400">{brand} · {barcode || "no barcode"}</p>
            <div className="mt-2 flex flex-wrap gap-2">
              <RiskBadge level={worst.level} large />
              <Stat chip label="High" value={counts.high} />
              <Stat chip label="Med" value={counts.medium} />
              <Stat chip label="Low" value={counts.low} />
              <Stat chip label="OK" value={counts.ok} />
            </div>
          </div>
        </div>
  
        <div className="mt-6">
          <h3 className="font-semibold mb-2">Ingredients</h3>
          {ingredientsString ? (
            <p className="text-neutral-300 text-sm mb-3 italic">{ingredientsString}</p>
          ) : (
            <p className="text-neutral-500 text-sm mb-3">No raw ingredients text available.</p>
          )}
  
          <ul className="grid grid-cols-1 md:grid-cols-2 gap-2">
            {scored.map((s, i) => (
              <li key={i} className="flex items-start gap-2 p-3 rounded-xl border border-neutral-800 bg-neutral-900">
                <RiskDot level={s.level} />
                <div>
                  <div className="font-medium">{s.name}</div>
                  <div className="text-xs text-neutral-400">
                    {s.level === "ok" ? "No flags" : `${s.level.toUpperCase()} · ${s.note}`}
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>
  
        <div className="mt-6">
          <h3 className="font-semibold mb-2">Tips & Safer Alternatives</h3>
          <ul className="list-disc ml-5 text-neutral-300 text-sm space-y-1">
            <li>Look for products labeled "fragrance-free" rather than "unscented".</li>
            <li>Avoid parabens and formaldehyde-releasing preservatives if sensitive.</li>
            <li>Prefer gentle surfactants (e.g., cocamidopropyl betaine) over SLS/SLES.</li>
            <li>For UV filters, check local guidance; mineral options are alternatives.</li>
          </ul>
        </div>
      </div>
    );
  }
  