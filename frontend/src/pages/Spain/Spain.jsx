import {
  usePoblacionEspana,
  useEsperanzaVida,
  useNatalidadMortalidad,
  useMortalidadMaterna,
  useObesidad,
  useDiabetes,
  usePobreza,
  useDesempleo,
  useCO2,
  useRenovables,
  useEscolarizacion,
} from '../../hooks/useApi'
import LineChart from '../../components/charts/LineChart'
import MultiLineChart from '../../components/charts/MultiLineChart'
import * as Flags from 'country-flag-icons/react/3x2'

function KpiCard({ label, value, unit, color = '#60a5fa' }) {
  return (
    <div className="flex flex-col gap-2 rounded-2xl border border-slate-700/70 bg-slate-800/80 p-5 shadow-sm shadow-slate-950/20">
      <span className="text-sm text-slate-400">{label}</span>
      <span className="text-3xl font-semibold" style={{ color }}>
        {value ?? '—'}
      </span>
      <span className="text-xs text-slate-500">{unit}</span>
    </div>
  )
}

function ChartSection({ title, subtitle, loading, error, children }) {
  return (
    <section className="rounded-2xl border border-slate-700/70 bg-slate-800/80 p-6 shadow-sm shadow-slate-950/20">
      <h2 className="mb-1 text-xl font-semibold">{title}</h2>
      <p className="mb-6 text-sm text-slate-400">{subtitle}</p>
      {loading && (
        <div className="flex h-64 items-center justify-center rounded-xl border border-dashed border-slate-800 bg-slate-950/50 text-sm text-slate-400">
          Cargando datos...
        </div>
      )}
      {error && (
        <div className="flex h-64 items-center justify-center rounded-xl border border-red-900/40 bg-red-950/20 text-sm text-red-400">
          Error al cargar los datos.
        </div>
      )}
      {!loading && !error && children}
    </section>
  )
}

function SectionTitle({ emoji, title }) {
  return (
    <div className="mt-4 flex items-center gap-3">
      <span className="text-2xl">{emoji}</span>
      <h2 className="text-2xl font-bold text-white">{title}</h2>
      <div className="h-px flex-1 bg-gray-800" />
    </div>
  )
}

function SpainFlag({ size = 36 }) {
  const Flag = Flags.ES
  if (!Flag) return null

  return (
    <div className="rounded-2xl border border-slate-700/70 bg-slate-950/70 p-2 shadow-sm shadow-slate-950/20">
      <Flag style={{ width: size, height: 'auto', borderRadius: 6 }} />
    </div>
  )
}

function Spain() {
  const poblacion = usePoblacionEspana()
  const esperanza = useEsperanzaVida()
  const natalidad = useNatalidadMortalidad()
  const mortalidadMaterna = useMortalidadMaterna()
  const obesidad = useObesidad()
  const diabetes = useDiabetes()
  const pobreza = usePobreza()
  const desempleo = useDesempleo()
  const co2 = useCO2()
  const renovables = useRenovables()
  const escolarizacion = useEscolarizacion()

  const lastPoblacion = poblacion.data.at(-1)
  const lastEsperanza = esperanza.data.at(-1)
  const lastNatalidad = natalidad.data.at(-1)
  const lastDesempleo = desempleo.data.at(-1)
  const lastCO2 = co2.data.at(-1)
  const lastRenovables = renovables.data.at(-1)
  const lastObesidad = obesidad.data.at(-1)
  const lastPobreza = pobreza.data.at(-1)

  return (
    <div className="flex flex-col gap-8">

      <section className="rounded-2xl border border-slate-700/70 bg-slate-800/80 p-6 shadow-lg shadow-slate-950/20">
        <div className="flex flex-wrap items-center gap-4">
          <SpainFlag size={44} />
          <div>
            <h1 className="mb-2 text-3xl font-bold">España en detalle</h1>
            <p className="text-sm text-slate-400">Datos demográficos, de salud, economía y medio ambiente.</p>
          </div>
        </div>
      </section>

      {/* KPIs principales */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          label="Población"
          value={lastPoblacion?.value}
          unit={`millones de hab. (${lastPoblacion?.year ?? ''})`}
          color="#60a5fa"
        />
        <KpiCard
          label="Esperanza de vida"
          value={lastEsperanza?.value}
          unit={`años (${lastEsperanza?.year ?? ''})`}
          color="#34d399"
        />
        <KpiCard
          label="Desempleo"
          value={lastDesempleo?.value}
          unit={`% de la población activa (${lastDesempleo?.year ?? ''})`}
          color="#fbbf24"
        />
        <KpiCard
          label="CO₂ per cápita"
          value={lastCO2?.value}
          unit={`toneladas (${lastCO2?.year ?? ''})`}
          color="#f87171"
        />
        <KpiCard
          label="Energía renovable"
          value={lastRenovables?.value}
          unit={`% de la electricidad (${lastRenovables?.year ?? ''})`}
          color="#34d399"
        />
        <KpiCard
          label="Obesidad"
          value={lastObesidad?.value}
          unit={`% adultos (${lastObesidad?.year ?? ''})`}
          color="#fb923c"
        />
        <KpiCard
          label="Pobreza extrema"
          value={lastPobreza?.value}
          unit={`% de la población (${lastPobreza?.year ?? ''})`}
          color="#a78bfa"
        />
        <KpiCard
          label="Natalidad"
          value={lastNatalidad?.natalidad}
          unit={`por cada 1.000 hab. (${lastNatalidad?.year ?? ''})`}
          color="#38bdf8"
        />
      </section>

      {/* DEMOGRAFÍA */}
      <SectionTitle emoji="👥" title="Demografía" />

      <ChartSection
        title="Evolución de la población"
        subtitle="En millones de habitantes"
        loading={poblacion.loading}
        error={poblacion.error}
      >
        <LineChart data={poblacion.data} xKey="year" yKey="value" color="#60a5fa" label="Población" tickEvery={5} />
      </ChartSection>

      <ChartSection
        title="Natalidad vs Mortalidad"
        subtitle="Por cada 1.000 habitantes"
        loading={natalidad.loading}
        error={natalidad.error}
      >
        <MultiLineChart
          data={natalidad.data}
          xKey="year"
          lines={[
            { key: 'natalidad', color: '#60a5fa', label: 'Natalidad' },
            { key: 'mortalidad', color: '#f87171', label: 'Mortalidad' },
          ]}
          tickEvery={5}
        />
      </ChartSection>

      {/* SALUD */}
      <SectionTitle emoji="🏥" title="Salud" />

      <ChartSection
        title="Esperanza de vida"
        subtitle="En años"
        loading={esperanza.loading}
        error={esperanza.error}
      >
        <LineChart data={esperanza.data} xKey="year" yKey="value" color="#34d399" label="Esperanza de vida" tickEvery={5} />
      </ChartSection>

      <ChartSection
        title="Mortalidad materna"
        subtitle="Muertes por cada 100.000 nacimientos"
        loading={mortalidadMaterna.loading}
        error={mortalidadMaterna.error}
      >
        <LineChart data={mortalidadMaterna.data} xKey="year" yKey="value" color="#f87171" label="Mortalidad materna" tickEvery={5} />
      </ChartSection>

      <ChartSection
        title="Obesidad en adultos"
        subtitle="% de la población adulta"
        loading={obesidad.loading}
        error={obesidad.error}
      >
        {obesidad.data.length > 0 ? (
          <LineChart data={obesidad.data} xKey="year" yKey="value" color="#fb923c" label="Obesidad" tickEvery={5} showArea />
        ) : (
          <div className="flex h-64 items-center justify-center rounded-xl border border-dashed border-gray-700 bg-slate-950/50 text-sm text-gray-400">
            No hay datos disponibles para este indicador en la fuente actual.
          </div>
        )}
      </ChartSection>

      <ChartSection
        title="Diabetes"
        subtitle="% de la población"
        loading={diabetes.loading}
        error={diabetes.error}
      >
        {diabetes.data.length > 0 ? (
          <LineChart data={diabetes.data} xKey="year" yKey="value" color="#fbbf24" label="Diabetes" tickEvery={5} showArea />
        ) : (
          <div className="flex h-64 items-center justify-center rounded-xl border border-dashed border-gray-700 bg-slate-950/50 text-sm text-gray-400">
            El dataset de diabetes ya no está disponible en la fuente pública.
          </div>
        )}
      </ChartSection>

      {/* ECONOMÍA */}
      <SectionTitle emoji="💰" title="Economía" />

      <ChartSection
        title="Desempleo"
        subtitle="% de la población activa"
        loading={desempleo.loading}
        error={desempleo.error}
      >
        <LineChart data={desempleo.data} xKey="year" yKey="value" color="#fbbf24" label="Desempleo" tickEvery={5} />
      </ChartSection>

      <ChartSection
        title="Pobreza extrema"
        subtitle="% de la población por debajo del umbral de pobreza extrema"
        loading={pobreza.loading}
        error={pobreza.error}
      >
        <LineChart data={pobreza.data} xKey="year" yKey="value" color="#a78bfa" label="Pobreza extrema" tickEvery={5} />
      </ChartSection>

      {/* MEDIO AMBIENTE */}
      <SectionTitle emoji="🌱" title="Medio ambiente" />

      <ChartSection
        title="Emisiones de CO₂ per cápita"
        subtitle="Toneladas por persona"
        loading={co2.loading}
        error={co2.error}
      >
        <LineChart data={co2.data} xKey="year" yKey="value" color="#f87171" label="CO₂ per cápita" tickEvery={5} />
      </ChartSection>

      <ChartSection
        title="Energía renovable"
        subtitle="% del total de electricidad generada"
        loading={renovables.loading}
        error={renovables.error}
      >
        <LineChart data={renovables.data} xKey="year" yKey="value" color="#34d399" label="Renovables" tickEvery={5} />
      </ChartSection>

      {/* EDUCACIÓN */}
      <SectionTitle emoji="📚" title="Educación" />

      <ChartSection
        title="Años de escolarización"
        subtitle="Media de años de educación por persona"
        loading={escolarizacion.loading}
        error={escolarizacion.error}
      >
        <LineChart data={escolarizacion.data} xKey="year" yKey="value" color="#a78bfa" label="Escolarización" tickEvery={5} />
      </ChartSection>

    </div>
  )
}

export default Spain