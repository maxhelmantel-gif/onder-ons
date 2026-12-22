import { STATUS_KINDS } from '../data/types'
import { isLit } from '../data/rules'
import { store } from '../data/store'
import { useData, useMe, useNow, useText, useUi } from '../lib/hooks'
import { STATUS_EMOJI } from '../lib/i18n'
import { Raam } from './Raam'
import { Button } from './ui'

/** Je eigen raam: één tik en je licht is aan. */
export function MyLight() {
  const data = useData()
  const me = useMe()
  const now = useNow()
  const { t, say } = useText()
  const ui = useUi()
  const found = data.statuses[me.id]
  const status = isLit(found, now) ? found : undefined
  return (
    <section className="flex items-center gap-5 rounded-2xl bg-sky p-4 md:gap-7 md:p-6">
      <Raam resident={me} status={status} className="mr-1 w-[4.75rem] shrink-0 md:w-24" />
      <div className="min-w-0 flex-1" aria-live="polite">
        {status ? (
          <>
            <h2 className="text-head">{t.light.on}</h2>
            <p className="mt-0.5">
              {status.coming ? t.coming : t.status[status.kind]}, {t.time.left(status.expiresAt - now)}
              {status.note && <span className="block text-soft">“{say(status.note)}”</span>}
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <Button kind="primary" onClick={() => void store.clearStatus().then(() => ui.toast(t.light.toastOff))}>{t.light.turnOff}</Button>
              <Button kind="outline" onClick={() => void store.extendStatus(60).then(() => ui.toast(t.light.toastMore))}>{t.light.more}</Button>
            </div>
          </>
        ) : (
          <>
            <h2 className="text-head">{t.light.off}</h2>
            <p className="mt-0.5 text-[0.9375rem] text-soft">{t.light.offText}</p>
            <div className="-ml-1.5 mt-2.5 grid grid-cols-3 gap-1 sm:grid-cols-5">
              {STATUS_KINDS.map((kind) => (
                <button
                  key={kind}
                  type="button"
                  onClick={() => void store.setStatus({ kind, minutes: 120 }).then(() => ui.toast(t.light.toastOn))}
                  className="flex min-h-14 flex-col items-center justify-center gap-1 rounded-xl px-1 text-[0.8125rem] font-medium transition-colors duration-200 hover:bg-white md:text-[0.9375rem]"
                >
                  <span className="text-[1.5rem] leading-none" aria-hidden="true">{STATUS_EMOJI[kind]}</span>
                  {t.status[kind]}
                </button>
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  )
}
