import React, { useMemo, useState } from "react";
import ProductCard from "./components/ProductCard.jsx";
import DetailedPanel from "./components/DetailedPanel.jsx";

export default function App() {
  const [mode, setMode] = useState("name"); // 'name' | 'barcode'
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [results, setResults] = useState([]); // array of simplified products
  const [selected, setSelected] = useState(null); // chosen product details
  const [hasSearched, setHasSearched] = useState(false);

  // Heuristic risk dictionary (expandable)
  const RISK_DB = useMemo(
    () => ({
      paraben: { level: "high", note: "Preservatives linked to endocrine disruption (class)." },
      methylparaben: { level: "high", note: "Paraben family." },
      propylparaben: { level: "high", note: "Paraben family." },
      butylparaben: { level: "high", note: "Paraben family." },
      phthalate: { level: "high", note: "Plasticizers (e.g., DEP) – often hidden under fragrance." },
      fragrance: { level: "medium", note: "Umbrella term; can mask sensitizers/phthalates." },
      parfum: { level: "medium", note: "Same as fragrance." },
      sls: { level: "medium", note: "Sodium lauryl sulfate – potential irritant." },
      sles: { level: "low", note: "Sodium laureth sulfate – milder than SLS but still a potential irritant." },
      triclosan: { level: "high", note: "Antibacterial, largely phased out; persistence concerns." },
      oxybenzone: { level: "high", note: "UV filter; allergy + reef impact concerns." },
      octinoxate: { level: "medium", note: "UV filter; restricted in some regions for reef impact." },
      bht: { level: "medium", note: "Antioxidant; potential sensitizer." },
      bha: { level: "medium", note: "Butylated hydroxyanisole; similar concerns to BHT." },
      formaldehyde: { level: "high", note: "Known irritant/sensitizer; sometimes released from donors." },
      "imidiazolidinyl urea": { level: "high", note: "Formaldehyde releaser." },
      "diazolidinyl urea": { level: "high", note: "Formaldehyde releaser." },
      "quaternium-15": { level: "high", note: "Formaldehyde releaser." },
    }),
    []
  );

  const levelRank = { low: 1, medium: 2, high: 3 };

  function normalizeIngredientName(s) {
    return (s || "").toLowerCase().replace(/[^a-z0-9\- ]/g, "").trim();
  }

  function parseIngredients(raw) {
    if (!raw) return [];
    const tokens = raw
      .replace(/\n/g, " ")
      .split(/[,;•·]/)
      .map((x) => normalizeIngredientName(x))
      .filter(Boolean);
    return Array.from(new Set(tokens));
  }

  function scoreIngredient(ing) {
    for (const key of Object.keys(RISK_DB)) {
      if (ing.includes(key)) return { level: RISK_DB[key].level, note: RISK_DB[key].note, match: key };
    }
    return { level: "ok", note: "No flags matched.", match: null };
  }

  function summarizeRisk(ingredients) {
    const scored = ingredients.map((i) => ({ name: i, ...scoreIngredient(i) }));
    const counts = scored.reduce(
      (acc, s) => {
        acc[s.level] = (acc[s.level] || 0) + 1;
        return acc;
      },
      { ok: 0, low: 0, medium: 0, high: 0 }
    );
    const worst = scored.reduce((m, s) => (levelRank[s.level] > levelRank[m.level] ? s : m), { level: "ok" });
    return { scored, counts, worst };
  }

  async function searchByName(term) {
    const url = new URL("https://world.openbeautyfacts.org/cgi/search.pl");
    url.searchParams.set("search_terms", term);
    url.searchParams.set("search_simple", "1");
    url.searchParams.set("action", "process");
    url.searchParams.set("json", "1");

    const res = await fetch(url.toString());
    if (!res.ok) throw new Error("Network error while searching");
    const data = await res.json();
    const products = (data?.products || []).slice(0, 10).map(simplifyProduct);
    return products;
  }

  async function fetchByBarcode(code) {
    const res = await fetch(`https://world.openbeautyfacts.org/api/v0/product/${encodeURIComponent(code)}.json`);
    if (!res.ok) throw new Error("Network error while fetching barcode");
    const data = await res.json();
    const p = data?.product ? simplifyProduct(data.product) : null;
    return p ? [p] : [];
  }

  function simplifyProduct(p) {
    const name = p.product_name || p.generic_name || p.brands || "Unnamed product";
    const brand = p.brands || "Unknown brand";
    const image = p.image_front_small_url || p.image_url || p.image_front_url || "";
    const barcode = p.code || p._id || p.id || "";
    const ingredientsString = p.ingredients_text_en || p.ingredients_text || "";
    const ingredients = parseIngredients(ingredientsString);
    const summary = summarizeRisk(ingredients);
    return { name, brand, image, barcode, ingredientsString, ingredients, summary };
  }

  async function onSearch(e) {
    e?.preventDefault?.();
    setError("");
    setSelected(null);
    setResults([]);
    if (!query.trim()) return;

    setHasSearched(true);
    setLoading(true);
    try {
      const products = mode === "barcode" ? await fetchByBarcode(query.trim()) : await searchByName(query.trim());
      setResults(products);
      if (products.length === 1) setSelected(products[0]);
    } catch (err) {
      setError(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-100 p-6">
      <header className="max-w-5xl mx-auto">
        <h1 className="text-3xl md:text-4xl font-semibold tracking-tight">Beauty Ingredient Checker</h1>
        <p className="mt-2 text-neutral-300">
          Search a cosmetic by name or barcode. We flag potential concerns and summarize the ingredient list.
        </p>
      </header>

      <main className="max-w-5xl mx-auto mt-6">
        <form onSubmit={onSearch} className="flex flex-col md:flex-row gap-3 items-stretch md:items-end">
          <div className="flex gap-2">
            <ModeButton label="By Name" active={mode === "name"} onClick={() => setMode("name")} />
            <ModeButton label="By Barcode" active={mode === "barcode"} onClick={() => setMode("barcode")} />
          </div>
          <div className="flex-1">
            <label className="block text-sm mb-1">{mode === "name" ? "Product name" : "Barcode (EAN/UPC)"}</label>
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={mode === "name" ? "e.g., CeraVe foaming cleanser" : "e.g., 3337875598790"}
              className="w-full rounded-xl bg-neutral-900 border border-neutral-800 px-4 py-3 outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>
          <button
            type="submit"
            className="rounded-xl px-5 py-3 bg-emerald-500 text-neutral-900 font-semibold hover:bg-emerald-400 transition"
            disabled={loading}
          >
            {loading ? "Searching…" : "Search"}
          </button>
        </form>

        {error && (
          <div className="mt-4 p-4 rounded-xl border border-red-700/40 bg-red-900/20 text-red-200">{error}</div>
        )}

        {!loading && !error && hasSearched && results.length === 0 && (
          <div className="mt-6 p-4 rounded-xl border border-neutral-800 bg-neutral-950 text-neutral-300">
            No products found for <span className="font-semibold">{query}</span>. Try a different name or a barcode.
          </div>
        )}

        {!loading && !error && results.length > 0 && (
          <section className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
            {results.map((p, i) => (
              <ProductCard
                key={p.barcode + i}
                product={p}
                onSelect={() => setSelected(p)}
                selected={selected?.barcode === p.barcode}
              />
            ))}
          </section>
        )}

        {selected && (
          <section className="mt-8">
            <DetailedPanel product={selected} />
          </section>
        )}
      </main>

      <footer className="max-w-5xl mx-auto mt-12 text-sm text-neutral-400">
        <p>
          Data from Open Beauty Facts (community-sourced). Heuristic flags are for educational purposes and not medical
          advice.
        </p>
      </footer>
    </div>
  );
}

function ModeButton({ label, active, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={
        "rounded-xl px-3 py-2 border " +
        (active
          ? "bg-neutral-800 border-neutral-700 text-emerald-300"
          : "bg-neutral-950 border-neutral-800 hover:bg-neutral-900 text-neutral-300")
      }
    >
      {label}
    </button>
  );
}
