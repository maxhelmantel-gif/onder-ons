import type { Resident } from '../data/types'
import { useText } from '../lib/hooks'
import { Portrait } from './Portrait'

const SEATS = [250, 340, 430, 295, 385, 205, 475]

/** De Festus van binnen. Wie er is, zit aan de lange tafel. */
export function FestusScene({ people }: { people: Resident[] }) {
  const { t } = useText()
  const on = people.length > 0
  const seated = people.slice(0, SEATS.length).map((r, i) => ({ r, x: SEATS[i] })).sort((a, b) => a.x - b.x)
  return (
    <svg viewBox="0 0 640 270" className="block w-full rounded-2xl" role="img" aria-label={`${t.festus.scene}. ${people.map((p) => p.name).join(', ')}`}>
      <rect width="640" height="270" fill="var(--color-sky)" />
      <rect y="226" width="640" height="44" fill="var(--color-sky-2)" />
      <path d="M0 226h640" stroke="var(--color-navy)" strokeWidth="2" />
      {/* ramen naar buiten */}
      {[196, 308, 420].map((x) => (
        <g key={x} stroke="var(--color-navy)" strokeWidth="2">
          <path d={`M${x} 132V60a22 22 0 0 1 22-22h44a22 22 0 0 1 22 22v72Z`} fill="#fff" />
          <path d={`M${x + 44} 38v94M${x} 84h88`} strokeWidth="1.5" /><path d={`M${x - 5} 133h98`} strokeWidth="4" strokeLinecap="round" />
        </g>
      ))}
      {/* bank en plant */}
      <g stroke="var(--color-navy)" strokeWidth="2" strokeLinejoin="round">
        <path d="M34 226v-52a14 14 0 0 1 14-14h72a14 14 0 0 1 14 14v52Z" fill="#c3d0ea" />
        <path d="M24 226v-32a10 10 0 0 1 20 0v10h80v-10a10 10 0 0 1 20 0v32Z" fill="#dbe4f4" />
        <path d="M84 160v44" strokeWidth="1.5" />
      </g>
      <g stroke="var(--color-navy)" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round">
        <path d="M586 194c-22-6-26-30-24-46 16 6 24 22 24 46Zc0-28 8-44 26-52 4 20-4 44-26 52Zc-6-30-4-52 4-68 12 18 10 46-4 68Z" fill="#a9cbb1" />
        <path d="M570 194h32l-4 32h-24Z" fill="#fff" />
      </g>
      {/* lampen boven tafel */}
      {[274, 352, 430].map((x) => (
        <g key={x} stroke="var(--color-navy)" strokeWidth="2" strokeLinejoin="round">
          <path d={`M${x} 0v66`} /><path d={`M${x - 20} 88a20 22 0 0 1 40 0Z`} fill={on ? 'var(--color-sun)' : '#fff'} />
        </g>
      ))}
      {seated.map(({ r, x }) => <g key={r.id} className="light-on"><Portrait look={r.portrait} bare x={x - 36} y={114} width={72} height={72} /></g>)}
      {/* de lange tafel */}
      <g stroke="var(--color-navy)" strokeWidth="2" strokeLinejoin="round">
        <path d="M196 196v46M508 196v46" strokeWidth="5" strokeLinecap="round" />
        <rect x="172" y="182" width="360" height="15" rx="5" fill="#fff" />
        {on && <><path d="M322 182v-13h15v13Z" fill="#f0c9bf" /><path d="M337 172h4a3 3 0 0 1 0 6h-4" fill="none" /><path d="M392 182l3-19h12l3 19Z" fill="#7f9fd8" /></>}
      </g>
    </svg>
  )
}
