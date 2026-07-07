import { NavLink } from 'react-router-dom'

const links = [
  { to: '/', label: 'Inicio' },
  { to: '/spain', label: 'España' },
  { to: '/compare', label: 'Comparador' },
  { to: '/trends', label: 'Tendencias' },
]

function Navbar() {
  return (
    <nav className="border-b border-gray-800 bg-gray-950/95 backdrop-blur text-white px-8 py-4">
      <div className="mx-auto flex max-w-7xl items-center justify-between">
        <span className="font-bold text-lg tracking-wide">🌍 SpainData</span>
        <ul className="flex gap-6">
        {links.map(link => (
          <li key={link.to}>
            <NavLink
              to={link.to}
              end
              className={({ isActive }) =>
                isActive
                  ? 'text-blue-400 font-semibold'
                  : 'text-gray-300 hover:text-white transition-colors'
              }
            >
              {link.label}
            </NavLink>
          </li>
        ))}
        </ul>
      </div>
    </nav>
  )
}

export default Navbar