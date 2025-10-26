function RiskDot({ level = "ok" }) {
    const color =
      level === "high" ? "bg-red-400" :
      level === "medium" ? "bg-amber-400" :
      level === "low" ? "bg-yellow-300" : "bg-emerald-400";
    return <span className={`inline-block w-2.5 h-2.5 rounded-full ${color}`} />;
  }
  
  function RiskBadge({ level = "ok" }) {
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
      <span className={`text-xs px-2 py-1 rounded-full border inline-flex items-center gap-2 ${cls}`}>
        <RiskDot level={level} />
        {text}
      </span>
    );
  }
  
  export default function ProductCard({ product, onSelect, selected }) {
    const { name, brand, image, summary } = product;
    const worst = summary?.worst?.level || "ok";
  
    return (
      <button
        onClick={onSelect}
        className={
          "text-left rounded-2xl p-4 border transition shadow-sm " +
          (selected ? "border-emerald-400/60 bg-neutral-900" : "border-neutral-800 bg-neutral-950 hover:bg-neutral-900")
        }
      >
        <div className="flex gap-4">
          {image ? (
            <img src={image} alt={name} className="w-16 h-16 object-cover rounded-lg" />
          ) : (
            <div className="w-16 h-16 rounded-lg bg-neutral-800" />
          )}
          <div className="flex-1">
            <h3 className="font-semibold leading-snug">{name}</h3>
            <p className="text-neutral-400 text-sm">{brand}</p>
            <div className="mt-2">
              <RiskBadge level={worst} />
            </div>
          </div>
        </div>
      </button>
    );
  }
  