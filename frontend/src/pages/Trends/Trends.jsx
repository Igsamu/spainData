import { useState, useEffect, useRef } from "react";
import { useTendenciasMundo } from "../../hooks/useTendencias";
import * as d3 from "d3";
import * as topojson from "topojson-client";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  BarChart,
  Bar,
  Cell,
  LabelList,
} from "recharts";

const GEO_URL = "https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json";

const METRICAS = [
  { key: "esperanza", label: "Esperanza de vida", unidad: "años", domain: [40, 60, 75, 85], colors: ["#ef4444", "#f97316", "#60a5fa", "#34d399"], legend: "Más alto = mejor" },
  { key: "mortalidad", label: "Mortalidad infantil", unidad: "por cada 1.000 nacimientos", domain: [5, 15, 35, 70], colors: ["#22c55e", "#84cc16", "#f59e0b", "#dc2626"], legend: "Más bajo = mejor" },
  { key: "natalidad", label: "Natalidad", unidad: "por cada 1.000 hab.", domain: [5, 15, 30, 50], colors: ["#34d399", "#60a5fa", "#f97316", "#ef4444"], legend: "Más alto = más nacimientos" },
  { key: "pib", label: "PIB per cápita", unidad: "USD", domain: [0, 5000, 20000, 60000], colors: ["#ef4444", "#f97316", "#60a5fa", "#34d399"], legend: "Más alto = mayor riqueza" },
  { key: "mortalidadMaterna", label: "Mortalidad materna", unidad: "por cada 100.000 nacimientos", domain: [5, 50, 200, 500], colors: ["#34d399", "#60a5fa", "#f97316", "#ef4444"], legend: "Más bajo = mejor" },
  { key: "obesidad", label: "Obesidad", unidad: "% adultos", domain: [2, 10, 25, 40], colors: ["#34d399", "#60a5fa", "#f97316", "#ef4444"], legend: "Más alto = mayor prevalencia" },
  { key: "pobreza", label: "Pobreza extrema", unidad: "% población", domain: [0, 5, 20, 50], colors: ["#34d399", "#60a5fa", "#f97316", "#ef4444"], legend: "Más alto = mayor pobreza" },
  { key: "desempleo", label: "Desempleo", unidad: "% población activa", domain: [0, 5, 15, 30], colors: ["#34d399", "#60a5fa", "#f97316", "#ef4444"], legend: "Más alto = mayor desempleo" },
  { key: "co2", label: "CO₂ per cápita", unidad: "toneladas", domain: [0, 2, 8, 20], colors: ["#34d399", "#60a5fa", "#f97316", "#ef4444"], legend: "Más alto = más emisiones" },
  { key: "renovables", label: "Energía renovable", unidad: "% electricidad", domain: [0, 10, 30, 60], colors: ["#ef4444", "#f97316", "#60a5fa", "#34d399"], legend: "Más alto = más renovables" },
]

const CATEGORIAS = [
  { label: "🏥 Salud", keys: ["esperanza", "mortalidad", "mortalidadMaterna", "obesidad"] },
  { label: "👥 Demografía", keys: ["natalidad"] },
  { label: "💰 Economía", keys: ["pib", "pobreza", "desempleo"] },
  { label: "🌱 Medio ambiente", keys: ["co2", "renovables"] },
]

function MapaMundo({ data, metrica }) {
  const svgRef = useRef(null);
  const tooltipRef = useRef(null);

  // compute dynamic thresholds and colors using the available data for the selected year
  useEffect(() => {
    if (!data.length) return;

    const svg = d3.select(svgRef.current);
    svg.selectAll("*").remove();
    const width = svgRef.current.clientWidth;
    const height = 450;
    svg.attr("viewBox", `0 0 ${width} ${height}`);
    const projection = d3.geoNaturalEarth1().scale(width / 6.5).translate([width / 2, height / 2]);
    const path = d3.geoPath().projection(projection);

    const m = METRICAS.find((m) => m.key === metrica);

    // prepare numeric values for this metric
    const values = data.map((d) => d.value).filter((v) => Number.isFinite(v));
    // fallback: use static domain if not enough data
    let thresholds = m.domain.slice(1);
    if (values.length > 8) {
      values.sort((a, b) => a - b);
      const q25 = d3.quantile(values, 0.25);
      const q50 = d3.quantile(values, 0.5);
      const q75 = d3.quantile(values, 0.75);
      thresholds = [q25 || thresholds[0], q50 || thresholds[1], q75 || thresholds[2]];
      // round thresholds to friendly numbers
      const nice = (v) => {
        if (!Number.isFinite(v)) return v;
        const a = Math.abs(v);
        const step = a < 10 ? 1 : a < 50 ? 5 : a < 200 ? 10 : a < 1000 ? 50 : 100;
        return Math.round(v / step) * step;
      };
      thresholds = thresholds.map((t) => nice(t));
      for (let i = 1; i < thresholds.length; i++) {
        if (thresholds[i] <= thresholds[i - 1]) thresholds[i] = thresholds[i - 1] + 1;
      }
    }

    const colorRange = m.colors;
    const colorScale = d3.scaleThreshold().domain(thresholds).range(colorRange);

    const getColor = (id) => {
      const numericId = String(id).padStart(3, "0");
      const pais = data.find((d) => d.numericCode === numericId);
      if (!pais) return "#374151";
      return colorScale(pais.value);
    };

    const getInfo = (id) => {
      const numericId = String(id).padStart(3, "0");
      const pais = data.find((d) => d.numericCode === numericId);
      if (!pais) return null;
      return `${pais.entity}: ${pais.value} ${m.unidad}`;
    };

    d3.json(GEO_URL).then((world) => {
      const countries = topojson.feature(world, world.objects.countries);
      svg.selectAll("path")
        .data(countries.features)
        .enter()
        .append("path")
        .attr("d", path)
        .attr("fill", (d) => getColor(d.id))
        .attr("stroke", "#1f2937")
        .attr("stroke-width", 0.5)
        .on("mouseover", function (event, d) {
          const info = getInfo(d.id);
          if (info && tooltipRef.current) {
            d3.select(this).attr("opacity", 0.75);
            tooltipRef.current.style.display = "block";
            tooltipRef.current.textContent = info;
          }
        })
        .on("mousemove", function (event) {
          if (tooltipRef.current) {
            const rect = svgRef.current.getBoundingClientRect();
            tooltipRef.current.style.left = event.clientX - rect.left + 10 + "px";
            tooltipRef.current.style.top = event.clientY - rect.top - 30 + "px";
          }
        })
        .on("mouseout", function () {
          d3.select(this).attr("opacity", 1);
          if (tooltipRef.current) tooltipRef.current.style.display = "none";
        });
    });
  }, [data, metrica]);

  return (
    <div className="relative w-full">
      <svg ref={svgRef} className="w-full" style={{ height: "450px" }} />
      <div
        ref={tooltipRef}
        className="absolute bg-gray-800 text-white text-sm px-3 py-1 rounded-lg pointer-events-none border border-gray-700"
        style={{ display: "none" }}
      />
    </div>
  );
}

function TopPaises({ data, metrica }) {
  const m = METRICAS.find((m) => m.key === metrica);
  const sorted = [...data].filter((d) => d.value).sort((a, b) => b.value - a.value);
  const top10 = sorted.slice(0, 10);
  const bottom10 = sorted.slice(-10).reverse();

  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6 shadow-sm shadow-slate-950/20">
        <h3 className="text-lg font-semibold mb-4 text-blue-400">🔝 Top 10 — Mayor valor</h3>
        <div className="w-full h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={top10} layout="vertical" margin={{ left: 80, right: 40 }}>
              <XAxis type="number" stroke="#9ca3af" tick={{ fontSize: 11 }} domain={[(dataMin) => Math.floor(dataMin * 0.95), "auto"]} />
              <YAxis type="category" dataKey="entity" stroke="#9ca3af" tick={{ fontSize: 11 }} width={80} />
              <Tooltip contentStyle={{ backgroundColor: "#111827", border: "1px solid #374151", borderRadius: "8px" }} labelStyle={{ color: "#f9fafb" }} itemStyle={{ color: "#60a5fa" }} formatter={(v) => [`${v} ${m.unidad}`, m.label]} />
              <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                {top10.map((_, i) => <Cell key={i} fill="#60a5fa" />)}
                <LabelList dataKey="value" position="right" style={{ fill: "#9ca3af", fontSize: 11 }} />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6 shadow-sm shadow-slate-950/20">
        <h3 className="mb-4 text-lg font-semibold text-orange-400">🔻 Top 10 — Menor valor</h3>
        <div className="w-full h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={bottom10} layout="vertical" margin={{ left: 80, right: 40 }}>
              <XAxis type="number" stroke="#9ca3af" tick={{ fontSize: 11 }} domain={[(dataMin) => Math.floor(dataMin * 0.95), "auto"]} />
              <YAxis type="category" dataKey="entity" stroke="#9ca3af" tick={{ fontSize: 11 }} width={80} />
              <Tooltip contentStyle={{ backgroundColor: "#111827", border: "1px solid #374151", borderRadius: "8px" }} labelStyle={{ color: "#f9fafb" }} itemStyle={{ color: "#fb923c" }} formatter={(v) => [`${v} ${m.unidad}`, m.label]} />
              <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                {bottom10.map((_, i) => <Cell key={i} fill="#fb923c" />)}
                <LabelList dataKey="value" position="right" style={{ fill: "#9ca3af", fontSize: 11 }} />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

function TablaRanking({ data, metrica }) {
  const m = METRICAS.find((m) => m.key === metrica);
  const [orden, setOrden] = useState("desc");
  const [busqueda, setBusqueda] = useState("");

  const sorted = [...data]
    .filter((d) => d.entity.toLowerCase().includes(busqueda.toLowerCase()))
    .sort((a, b) => (orden === "desc" ? b.value - a.value : a.value - b.value));

  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6 shadow-sm shadow-slate-950/20">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h3 className="text-lg font-semibold">📋 Ranking completo</h3>
        <div className="flex gap-3 items-center">
          <input
            type="text"
            placeholder="Buscar país..."
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            className="w-40 rounded-lg border border-slate-700 bg-slate-950/70 px-3 py-1.5 text-sm text-white focus:border-blue-500 focus:outline-none"
          />
          <button
            onClick={() => setOrden((o) => (o === "desc" ? "asc" : "desc"))}
            className="rounded-lg border border-slate-700 bg-slate-950/70 px-3 py-1.5 text-sm text-slate-300 transition-colors hover:text-white"
          >
            {orden === "desc" ? "↓ Mayor a menor" : "↑ Menor a mayor"}
          </button>
        </div>
      </div>
      <div className="overflow-y-auto" style={{ maxHeight: "400px" }}>
        <table className="w-full text-sm">
          <thead className="sticky top-0 bg-gray-900">
            <tr className="text-gray-400 border-b border-gray-800">
              <th className="text-left py-2 px-3 w-10">#</th>
              <th className="text-left py-2 px-3">País</th>
              <th className="text-right py-2 px-3">{m.label}</th>
            </tr>
          </thead>
          <tbody>
            {sorted.map((pais, i) => (
              <tr key={pais.code} className="border-b border-gray-800 hover:bg-gray-800 transition-colors">
                <td className="py-2 px-3 text-gray-500">{i + 1}</td>
                <td className="py-2 px-3 text-white">{pais.entity}</td>
                <td className="py-2 px-3 text-right font-medium text-blue-400">
                  {pais.value} <span className="text-gray-500 font-normal">{m.unidad}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function Trends() {
  const [anyo, setAnyo] = useState(2020);
  const [metrica, setMetrica] = useState("esperanza");
  const { data, mediaAnual, anyosDisponibles, loading, error } = useTendenciasMundo(metrica, anyo);
  const m = METRICAS.find((m) => m.key === metrica);
  const ticks = mediaAnual.map((d) => d.year).filter((_, i) => i % 10 === 0);

  // compute legend entries (color + label) based on actual data distribution
  // round to a friendly step depending on magnitude
  function niceRound(v) {
    if (!Number.isFinite(v)) return v;
    const abs = Math.abs(v);
    const step = abs < 10 ? 1 : abs < 50 ? 5 : abs < 200 ? 10 : abs < 1000 ? 50 : 100;
    return Math.round(v / step) * step;
  }

  function computeLegendEntries(metric, dataForYear) {
    const values = dataForYear.map((d) => d.value).filter((v) => Number.isFinite(v));
    let thresholds = metric.domain.slice(1); // fallback
    if (values.length > 8) {
      values.sort((a, b) => a - b);
      const q1 = d3.quantile(values, 0.25);
      const q2 = d3.quantile(values, 0.5);
      const q3 = d3.quantile(values, 0.75);
      thresholds = [q1, q2, q3];
    }

    // round thresholds to friendly numbers and ensure increasing
    thresholds = thresholds.map((t) => niceRound(t));
    for (let i = 1; i < thresholds.length; i++) {
      if (thresholds[i] <= thresholds[i - 1]) thresholds[i] = thresholds[i - 1] + 1;
    }

    const colors = metric.colors;
    const entries = [];
    for (let i = 0; i < colors.length; i++) {
      let label;
      if (i === 0) label = `< ${thresholds[0]}`;
      else if (i === colors.length - 1) label = `> ${thresholds[thresholds.length - 1]}`;
      else label = `${thresholds[i - 1]}-${thresholds[i]}`;
      entries.push({ color: colors[i], label });
    }
    return entries;
  }

  const legendEntries = computeLegendEntries(m, data);

  return (
    <div className="flex flex-col gap-10">
      <section className="rounded-2xl border border-slate-700/70 bg-slate-800/80 p-6 shadow-lg shadow-slate-950/20">
        <h1 className="mb-2 text-3xl font-bold">📈 Tendencias mundiales</h1>
        <p className="text-sm text-slate-400">Indicadores globales de salud, economía y medio ambiente.</p>
      </section>

      {/* Selector de métrica por categorías */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-700/70 bg-slate-800/80 p-4 shadow-sm shadow-slate-950/20">
        {CATEGORIAS.map(cat => (
          <div key={cat.label} className="flex items-center gap-2 flex-wrap">
            <span className="text-gray-500 text-xs w-40 shrink-0">{cat.label}</span>
            <div className="flex gap-2 flex-wrap">
              {cat.keys.map(key => {
                const m = METRICAS.find(m => m.key === key)
                return (
                  <button
                    key={key}
                    onClick={() => setMetrica(key)}
                    className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                      metrica === key ? "bg-blue-600 text-white" : "bg-gray-800 text-gray-400 hover:text-white"
                    }`}
                  >
                    {m.label}
                  </button>
                )
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Mapa */}
      <section className="rounded-2xl border border-slate-700/70 bg-slate-800/80 p-6 shadow-sm shadow-slate-950/20">
        <h2 className="mb-1 text-xl font-semibold">Mapa mundial — {m.label}</h2>
        <p className="mb-4 text-sm text-slate-400">{m.unidad}</p>

        <div className="flex items-center gap-4 mb-4">
          <span className="text-gray-400 text-sm">Año:</span>
          <select
            value={anyo}
            onChange={(e) => setAnyo(parseInt(e.target.value))}
            className="bg-gray-800 border border-gray-700 text-white rounded-lg px-4 py-2 text-sm focus:outline-none focus:border-blue-500"
            disabled={anyosDisponibles.length === 0}
          >
            {anyosDisponibles.length === 0
              ? <option value={2020}>2020</option>
              : anyosDisponibles.map((y) => <option key={y} value={y}>{y}</option>)
            }
          </select>
        </div>

        {/* Leyenda */}
        <div className="mb-4 flex flex-wrap items-center gap-3 rounded-xl border border-gray-800 bg-slate-950/50 px-4 py-3">
          <span className="text-sm text-gray-300">{m.legend}</span>
          {legendEntries.map((entry, i) => (
            <span key={i} className="flex items-center gap-1 text-sm text-gray-400">
              <span className="inline-block h-3 w-3 rounded-sm" style={{ backgroundColor: entry.color }}></span>
              {entry.label}
            </span>
          ))}
          <span className="flex items-center gap-1 text-sm text-gray-400">
            <span className="inline-block h-3 w-3 rounded-sm bg-gray-700"></span>
            Sin datos
          </span>
        </div>

        {loading && <div className="flex items-center justify-center h-96 text-gray-500">Cargando datos...</div>}
        {error && <div className="flex items-center justify-center h-96 text-red-400">Error al cargar los datos.</div>}
        {!loading && !error && <MapaMundo data={data} metrica={metrica} />}
      </section>

      {/* Media mundial */}
      {!loading && mediaAnual.length > 0 && (
        <section className="rounded-2xl border border-slate-700/70 bg-slate-800/80 p-6 shadow-lg shadow-slate-950/10">
          <h2 className="text-xl font-semibold mb-1">Evolución media mundial</h2>
          <p className="text-gray-400 text-sm mb-6">{m.unidad}. Media de todos los países disponibles.</p>
          <div className="w-full h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={mediaAnual}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" vertical={false} />
                <XAxis dataKey="year" stroke="#94a3b8" tick={{ fontSize: 12 }} ticks={ticks} />
                <YAxis stroke="#94a3b8" tick={{ fontSize: 12 }} width={70} domain={["auto", "auto"]} />
                <Tooltip
                  contentStyle={{ backgroundColor: "#020617", border: "1px solid #1e293b", borderRadius: "10px" }}
                  labelStyle={{ color: "#f8fafc" }}
                  itemStyle={{ color: "#60a5fa" }}
                  formatter={(v) => [`${v} ${m.unidad}`, "Media mundial"]}
                />
                <Line type="monotone" dataKey="value" stroke="#60a5fa" strokeWidth={2} dot={false} name="Media mundial" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </section>
      )}

      {/* Top 10 */}
      {!loading && data.length > 0 && <TopPaises data={data} metrica={metrica} />}

      {/* Tabla */}
      {!loading && data.length > 0 && <TablaRanking data={data} metrica={metrica} />}
    </div>
  );
}

export default Trends;