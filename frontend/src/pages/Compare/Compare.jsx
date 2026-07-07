import { useState } from 'react'
import { useComparador } from '../../hooks/useComparator'
import { PAISES, COLORES } from '../../data/paises'
import * as Flags from 'country-flag-icons/react/3x2'
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts'

const METRICAS = [
  { key: 'esperanza', label: 'Esperanza de vida', unidad: 'años' },
  { key: 'poblacion', label: 'Población', unidad: 'millones de hab.' },
  { key: 'natalidad', label: 'Natalidad', unidad: 'por cada 1.000 hab.' },
  { key: 'pib', label: 'PIB per cápita', unidad: 'USD' },
  { key: 'mortalidadMaterna', label: 'Mortalidad materna', unidad: 'por cada 100.000 nacimientos' },
  { key: 'obesidad', label: 'Obesidad', unidad: '% adultos' },
  { key: 'co2', label: 'CO₂ per cápita', unidad: 'toneladas' },
  { key: 'renovables', label: 'Energía renovable', unidad: '% electricidad' },
  { key: 'desempleo', label: 'Desempleo', unidad: '% población activa' },
]

const CATEGORIAS = [
  { label: '🏥 Salud', keys: ['esperanza', 'mortalidadMaterna', 'obesidad'] },
  { label: '👥 Demografía', keys: ['poblacion', 'natalidad'] },
  { label: '💰 Economía', keys: ['pib', 'desempleo'] },
  { label: '🌱 Medio ambiente', keys: ['co2', 'renovables'] },
]

function mergeDatasets(datasets, metrica) {
  const yearMap = {}
  datasets.forEach(pais => {
    const serie = pais[metrica] || []
    serie.forEach(d => {
      if (!yearMap[d.year]) yearMap[d.year] = { year: d.year }
      yearMap[d.year][pais.code] = d.value
    })
  })
  return Object.values(yearMap).sort((a, b) => a.year - b.year)
}

function BanderaIcon({ code, size = 20 }) {
  const Flag = Flags[code]
  if (!Flag) return null
  return <Flag style={{ width: size, height: 'auto', borderRadius: 2 }} />
}

function Compare() {
  const { datasets, loading, addPais, removePais } = useComparador()
  const [selected, setSelected] = useState('')
  const [isOpen, setIsOpen] = useState(false)
  const [metrica, setMetrica] = useState('esperanza')

  const handleAdd = () => {
    const pais = PAISES.find(p => p.code === selected)
    if (pais) addPais(pais)
    setSelected('')
  }

  const metricaActual = METRICAS.find(m => m.key === metrica)
  const merged = mergeDatasets(datasets, metrica)
  const ticks = merged.map(d => d.year).filter((_, i) => i % 5 === 0)
  const paisSeleccionado = PAISES.find(p => p.code === selected)

  return (
    <div className="flex flex-col gap-10">

      <section className="rounded-2xl border border-gray-800 bg-gray-900/70 p-6 shadow-2xl shadow-blue-950/20">
        <h1 className="mb-2 text-3xl font-bold">🌍 Comparador de países</h1>
        <p className="text-gray-400">Compara indicadores clave entre distintos países desde 1950.</p>
      </section>

      <section className="rounded-2xl border border-gray-800 bg-gray-900/70 p-6 shadow-lg shadow-blue-950/10">

        {/* Selector de país */}
        <div className="flex gap-3 flex-wrap items-center mb-6">
          <div className="relative">
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="bg-gray-800 border border-gray-700 text-white rounded-lg px-4 py-2 text-sm hover:border-blue-500 flex items-center gap-2 min-w-48"
            >
              {paisSeleccionado
                ? <><BanderaIcon code={paisSeleccionado.flagCode} size={16} />{paisSeleccionado.label}</>
                : 'Selecciona un país...'
              }
              <span className="ml-auto">▾</span>
            </button>

            {isOpen && (
              <div
                className="absolute left-0 top-full z-10 mt-1 w-56 overflow-y-auto rounded-xl border border-slate-700 bg-slate-900 shadow-xl shadow-slate-950/30"
                style={{ maxHeight: '240px' }}
              >
                {PAISES.filter(p => !datasets.find(d => d.code === p.code)).map(p => (
                  <button
                    key={p.code}
                    onClick={() => { setSelected(p.code); setIsOpen(false) }}
                    className="flex w-full items-center gap-2 px-4 py-2 text-left text-sm text-slate-200 hover:bg-slate-800"
                  >
                    <BanderaIcon code={p.flagCode} size={16} />
                    {p.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          <button
            onClick={handleAdd}
            disabled={!selected || loading}
            className="bg-blue-600 hover:bg-blue-700 disabled:opacity-40 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
          >
            {loading ? 'Cargando...' : 'Añadir'}
          </button>
        </div>

        {/* Selector de métrica por categorías */}
        <div className="flex flex-col gap-3 mb-6">
          {CATEGORIAS.map(cat => (
            <div key={cat.label} className="flex items-center gap-2 flex-wrap">
              <span className="text-gray-500 text-xs w-36 shrink-0">{cat.label}</span>
              <div className="flex gap-2 flex-wrap">
                {cat.keys.map(key => {
                  const m = METRICAS.find(m => m.key === key)
                  return (
                    <button
                      key={key}
                      onClick={() => setMetrica(key)}
                      className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                        metrica === key
                          ? 'bg-blue-600 text-white'
                          : 'bg-gray-800 text-gray-400 hover:text-white'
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

        {/* Tags de países seleccionados */}
        {datasets.length > 0 && (
          <div className="flex gap-2 flex-wrap mb-6">
            {datasets.map((pais, i) => (
              <span
                key={pais.code}
                className="flex items-center gap-2 px-3 py-1 rounded-full text-sm font-medium"
                style={{ backgroundColor: COLORES[i] + '22', border: `1px solid ${COLORES[i]}`, color: COLORES[i] }}
              >
                <BanderaIcon code={pais.flagCode} size={16} />
                {pais.label}
                <button onClick={() => removePais(pais.code)} className="hover:opacity-70">✕</button>
              </span>
            ))}
          </div>
        )}

        {/* Gráfica */}
        {datasets.length === 0 ? (
          <div className="flex items-center justify-center h-64 text-gray-500">
            Añade países para empezar a comparar
          </div>
        ) : (
          <>
            <p className="mb-4 text-sm text-gray-400">{metricaActual.unidad}</p>
            <div className="w-full h-80">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={merged}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" vertical={false} />
                  <XAxis dataKey="year" stroke="#94a3b8" tick={{ fontSize: 12 }} ticks={ticks} />
                  <YAxis stroke="#94a3b8" tick={{ fontSize: 12 }} width={70} domain={['auto', 'auto']} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#020617', border: '1px solid #1e293b', borderRadius: '10px' }}
                    labelStyle={{ color: '#f8fafc' }}
                    itemStyle={{ color: '#60a5fa' }}
                  />
                  <Legend wrapperStyle={{ color: '#94a3b8', fontSize: '13px' }} />
                  {datasets.map((pais, i) => (
                    <Line
                      key={pais.code}
                      type="monotone"
                      dataKey={pais.code}
                      stroke={COLORES[i]}
                      strokeWidth={2}
                      dot={false}
                      name={pais.label}
                    />
                  ))}
                </LineChart>
              </ResponsiveContainer>
            </div>
          </>
        )}

      </section>

    </div>
  )
}

export default Compare