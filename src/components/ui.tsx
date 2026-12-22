import { X } from 'lucide-react'
import { useEffect, useId, useRef, type ButtonHTMLAttributes, type ReactNode } from 'react'
import { useText } from '../lib/hooks'

const kinds = {
  primary: 'bg-navy text-white hover:bg-navy-2',
  light: 'bg-sun text-navy hover:bg-[#f3b51a]',
  outline: 'border-[1.5px] border-edge text-navy hover:border-navy hover:bg-sky',
  quiet: 'text-navy underline decoration-edge underline-offset-4 hover:decoration-navy',
}

export function Button({ kind = 'primary', className = '', ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { kind?: keyof typeof kinds }) {
  return (
    <button
      type="button"
      className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-4 py-2 font-semibold transition-colors duration-200 disabled:opacity-45 ${kinds[kind]} ${className}`}
      {...rest}
    />
  )
}

/** Keuzeknop: gevuld donkerblauw als hij aanstaat. */
export function Chip({ on, className = '', ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { on: boolean }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      className={`inline-flex min-h-11 items-center gap-1.5 rounded-full border-[1.5px] px-4 text-[0.9375rem] font-medium transition-colors duration-200 ${on ? 'border-navy bg-navy text-white' : 'border-line text-navy hover:border-navy'} ${className}`}
      {...rest}
    />
  )
}

/** Een groep keuzes waarvan er precies één aanstaat. */
export function Choice<T extends string | number>({ label, value, options, onChange, hideLabel }: {
  label: string
  value: T | null
  options: { value: T; label: string }[]
  onChange: (value: T) => void
  hideLabel?: boolean
}) {
  const id = useId()
  return (
    <div role="group" aria-labelledby={id}>
      <p id={id} className={hideLabel ? 'sr-only' : 'mb-2 font-semibold'}>{label}</p>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => (
          <Chip key={o.value} on={o.value === value} onClick={() => onChange(o.value)}>{o.label}</Chip>
        ))}
      </div>
    </div>
  )
}

export function Switch({ label, note, checked, onChange }: { label: string; note?: string; checked: boolean; onChange: (on: boolean) => void }) {
  return (
    <label className="flex min-h-12 cursor-pointer items-center justify-between gap-6 py-2.5">
      <span>
        {label}
        {note && <span className="block text-small text-soft">{note}</span>}
      </span>
      <input type="checkbox" role="switch" checked={checked} onChange={(e) => onChange(e.target.checked)} className="peer sr-only" />
      <span
        aria-hidden="true"
        className="relative h-7 w-12 shrink-0 rounded-full border-[1.5px] border-edge bg-white transition-colors duration-200 after:absolute after:top-1 after:left-1 after:size-[1.0625rem] after:rounded-full after:bg-edge after:transition-transform after:duration-200 peer-checked:border-navy peer-checked:bg-navy peer-checked:after:translate-x-5 peer-checked:after:bg-white peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-navy"
      />
    </label>
  )
}

export function Field({ label, error, children }: { label: string; error?: string | null; children: (props: { id: string; 'aria-invalid': boolean; 'aria-describedby'?: string }) => ReactNode }) {
  const id = useId()
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block font-semibold">{label}</label>
      {children({ id, 'aria-invalid': !!error, 'aria-describedby': error ? `${id}-e` : undefined })}
      {error && <FormError id={`${id}-e`}>{error}</FormError>}
    </div>
  )
}

export function FormError({ id, children }: { id?: string; children: ReactNode }) {
  return <p id={id} role="alert" className="mt-2 rounded-lg bg-rose px-3 py-2 text-[0.9375rem] text-rose-ink">{children}</p>
}

/** Onderblad op mobiel, dialoog op grotere schermen. */
export function Sheet({ title, onClose, children, hideTitle, wide }: { title: string; onClose: () => void; children: ReactNode; hideTitle?: boolean; wide?: boolean }) {
  const { t } = useText()
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = ref.current
    dialog?.showModal()
    return () => dialog?.close()
  }, [])
  return (
    <dialog
      ref={ref}
      aria-label={title}
      onCancel={(e) => { e.preventDefault(); onClose() }}
      onPointerDown={(e) => { if (e.target === ref.current) onClose() }}
      className={`sheet fixed inset-x-0 top-auto bottom-0 m-0 max-h-[92dvh] w-full max-w-none overflow-y-auto overscroll-contain rounded-t-[1.75rem] bg-white text-navy md:inset-0 md:m-auto md:h-fit md:rounded-[1.75rem] ${wide ? 'md:max-w-2xl' : 'md:max-w-lg'}`}
    >
      <div className="px-4 pt-4 pb-[max(1.5rem,env(safe-area-inset-bottom))] md:px-8 md:pt-6 md:pb-8">
        <div className="flex items-center justify-between gap-4">
          <h2 className={hideTitle ? 'sr-only' : 'text-head'}>{title}</h2>
          <button type="button" onClick={onClose} aria-label={t.close} className="-mr-2 ml-auto grid size-11 shrink-0 place-items-center rounded-full hover:bg-sky">
            <X size={22} strokeWidth={1.75} />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  )
}

export function Wordmark({ className = '' }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2.5 font-round text-[1.375rem] leading-none font-bold tracking-tight ${className}`}>
      {/* Twee buren in een verlicht raam. Gemaakt door ChatGPT, zie public/logo.svg. */}
      <svg viewBox="-136 -136 272 272" className="h-9 shrink-0" aria-hidden="true">
        <path fill="#efae12" d="M-98-136H-8v88h-128v-50a38 38 0 0 1 38-38ZM8-136h90a38 38 0 0 1 38 38v50H8ZM-136-32H-8v168h-90a38 38 0 0 1-38-38ZM8-32h128V98a38 38 0 0 1-38 38H8Z" />
        <circle cx="-56" cy="31" r="42" fill="currentColor" />
        <circle cx="56" cy="48" r="39" fill="currentColor" />
        <path fill="currentColor" d="M-124 136A68 77 0 0 1 12 136ZM-5 136A64 61 0 0 1 123 136Z" />
      </svg>
      Onder Ons
    </span>
  )
}

export function LangSwitch({ onChange }: { onChange: (lang: 'nl' | 'en') => void }) {
  const { lang, t } = useText()
  return (
    <button
      type="button"
      onClick={() => onChange(lang === 'nl' ? 'en' : 'nl')}
      aria-label={t.switchLang}
      className="inline-flex min-h-11 items-center gap-1 rounded-xl px-2.5 text-[0.9375rem] font-medium"
    >
      {(['nl', 'en'] as const).map((l) => (
        <span key={l} className={`rounded-md px-1.5 py-0.5 ${l === lang ? 'bg-navy text-white [.night_&]:bg-white [.night_&]:text-navy' : 'text-soft [.night_&]:text-[#c3cdf2]'}`}>
          {l.toUpperCase()}
        </span>
      ))}
    </button>
  )
}
