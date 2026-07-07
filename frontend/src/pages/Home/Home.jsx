import { Link } from 'react-router-dom'

const sections = [
  {
    to: '/spain',
    emoji: '🇪🇸',
    title: 'España en detalle',
    description: 'Evolución demográfica, pirámide de población y datos por comunidad autónoma.',
    color: 'hover:border-red-500',
  },
  {
    to: '/compare',
    emoji: '🌍',
    title: 'Comparador de países',
    description: 'Compara esperanza de vida, mortalidad y natalidad entre distintos países.',
    color: 'hover:border-blue-500',
  },
  {
    to: '/trends',
    emoji: '📈',
    title: 'Tendencias',
    description: 'Evolución histórica de causas de muerte y principales indicadores de salud.',
    color: 'hover:border-green-500',
  },
]

function Home() {
  return (
    <div className="flex flex-col gap-10">
      <section className="rounded-2xl border border-gray-800 bg-gray-900/70 p-8 text-center shadow-2xl shadow-blue-950/20">
        <p className="mb-3 text-sm font-semibold uppercase tracking-[0.3em] text-blue-400">Panel de datos</p>
        <h1 className="mb-4 text-4xl font-bold">Dashboard de salud y demografía</h1>
        <p className="mx-auto max-w-2xl text-lg text-gray-400">
          Explora indicadores reales de población, salud, economía y medio ambiente con una vista coherente para España, comparaciones internacionales y tendencias globales.
        </p>
      </section>

      <section className="grid grid-cols-1 gap-6 md:grid-cols-3">
        {sections.map(section => (
          <Link
            key={section.to}
            to={section.to}
            className={`flex flex-col gap-3 rounded-2xl border border-gray-800 bg-gray-900/70 p-6 transition-all duration-200 ${section.color} hover:-translate-y-1 hover:shadow-lg hover:shadow-blue-950/20`}
          >
            <span className="text-4xl">{section.emoji}</span>
            <h2 className="text-xl font-semibold">{section.title}</h2>
            <p className="text-sm leading-relaxed text-gray-400">{section.description}</p>
            <span className="mt-auto text-sm text-blue-400">Explorar →</span>
          </Link>
        ))}
      </section>

      <section className="rounded-2xl border border-gray-800 bg-gray-900/70 p-6">
        <p className="mb-4 text-center text-sm text-gray-500">Fuentes de datos</p>
        <div className="flex flex-wrap justify-center gap-6">
          <a href="https://www.ine.es" target="_blank" rel="noreferrer" className="text-sm text-gray-400 transition-colors hover:text-white">
            INE
          </a>
          <a href="https://www.who.int" target="_blank" rel="noreferrer" className="text-sm text-gray-400 transition-colors hover:text-white">
            OMS / WHO
          </a>
          <a href="https://ourworldindata.org" target="_blank" rel="noreferrer" className="text-sm text-gray-400 transition-colors hover:text-white">
            Our World in Data
          </a>
        </div>
      </section>
    </div>
  )
}

export default Home