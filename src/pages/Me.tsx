import { ChevronDown, ChevronRight, RefreshCw } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { Person } from '../components/Person'
import { RoomField } from '../components/RoomField'
import { TagPicker } from '../components/TagPicker'
import { Button, Choice, Field, Sheet, Switch } from '../components/ui'
import { parseRoom, type RoomId } from '../data/building'
import { store } from '../data/store'
import { go, useData, useMe, useText, useUi } from '../lib/hooks'
import { LOOK_SIZE, type LookPart } from '../lib/look'

const Section = ({ title, children }: { title: string; children: ReactNode }) => (
  <section className="border-t border-line pt-7">
    <h2 className="mb-5 text-head">{title}</h2>
    {children}
  </section>
)

export function Me() {
  const data = useData()
  const me = useMe()
  const { t, say, lang } = useText()
  const ui = useUi()
  const [name, setName] = useState(me.name)
  const [help, setHelp] = useState(say(me.help))
  const [moving, setMoving] = useState(false)
  const [resetting, setResetting] = useState(false)
  const { settings } = data
  const saved = () => ui.toast(t.me.saved)

  const saveText = () => {
    const next = { name: name.trim() || me.name, help: help.trim() }
    setName(next.name)
    if (next.name === me.name && next.help === say(me.help)) return
    void store.updateProfile(next).then(saved)
  }

  return (
    <div className="grid gap-x-16 gap-y-10 lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)] xl:gap-x-24">
      <div>
        <h1 className="text-title md:text-[2.5rem]">{t.me.title}</h1>
        <div className="mt-6 rounded-2xl border-[1.5px] border-navy p-5 lg:sticky lg:top-10"><Person resident={me} /></div>
      </div>

      <div className="space-y-9 lg:pt-3">
        <section>
          <h2 className="mb-5 text-head">{t.me.profile}</h2>
          <div className="space-y-7">
            <Field label={t.me.name}>
              {(p) => <input {...p} className="field" value={name} maxLength={16} onChange={(e) => setName(e.target.value)} onBlur={saveText} />}
            </Field>
            <div role="group" aria-label={t.me.portrait}>
              <p className="mb-2 font-semibold">{t.me.portrait}</p>
              <div className="flex flex-wrap gap-2">
                {(['hair', 'hairColor', 'skin', 'shirt'] as LookPart[]).map((part) => (
                  <Button key={part} kind="outline" aria-label={t.me.nextLook(t.me[part])} onClick={() => void store.updateProfile({ portrait: { ...me.portrait, [part]: (me.portrait[part] + 1) % LOOK_SIZE[part] } })}>
                    {t.me[part]}<RefreshCw size={16} strokeWidth={1.75} aria-hidden="true" />
                  </Button>
                ))}
                <Button kind="outline" aria-pressed={!!me.portrait.glasses} className={me.portrait.glasses ? 'border-navy! bg-sky' : ''} onClick={() => void store.updateProfile({ portrait: { ...me.portrait, glasses: !me.portrait.glasses } })}>{t.me.glasses}</Button>
              </div>
            </div>
            <div className="flex items-center justify-between gap-4">
              <p><span className="block font-semibold">{t.me.room}</span>{me.room}</p>
              <Button kind="outline" onClick={() => setMoving(true)}>{t.me.move}</Button>
            </div>
            <div>
              <p className="mb-2 font-semibold">{t.me.tags}</p>
              <TagPicker label={t.me.tags} value={me.tags} onChange={(tags) => void store.updateProfile({ tags })} />
            </div>
            <Field label={t.me.help}>
              {(p) => <input {...p} className="field" value={help} maxLength={50} placeholder={t.me.helpPlaceholder} onChange={(e) => setHelp(e.target.value)} onBlur={saveText} />}
            </Field>
          </div>
        </section>

        <Section title={t.me.privacy}>
          <Choice label={t.me.seeLight} value={settings.visibility} onChange={(visibility) => void store.updateSettings({ visibility })} options={[{ value: 'building', label: t.me.building }, { value: 'hall', label: t.me.hall }]} />
          <div className="mt-4"><Switch label={t.me.showRoom} note={t.me.showRoomNote} checked={settings.showRoom} onChange={(showRoom) => void store.updateSettings({ showRoom })} /></div>
          <p className="mt-2 text-small text-soft">{t.me.privacyNote}</p>
        </Section>

        <Section title={t.me.notify}>
          <div className="divide-y divide-line">
            {([['lights', t.me.notifyLights], ['invites', t.me.notifyInvites], ['festus', t.me.notifyFestus]] as const).map(([key, label]) => (
              <Switch key={key} label={label} checked={settings.notify[key]} onChange={(on) => void store.updateSettings({ notify: { ...settings.notify, [key]: on } })} />
            ))}
          </div>
          <p className="mt-2 text-small text-soft">{t.me.notifyNote}</p>
        </Section>

        <Section title={t.me.lang}>
          <Choice hideLabel label={t.me.lang} value={lang} onChange={(l) => void store.updateSettings({ lang: l })} options={[{ value: 'nl', label: 'Nederlands' }, { value: 'en', label: 'English' }]} />
        </Section>

        <Section title={t.me.rules}>
          <div className="-mt-2 divide-y divide-line">
            {t.me.ruleList.map(([title, text]) => (
              <details key={title} className="group">
                <summary className="flex min-h-13 cursor-pointer list-none items-center justify-between gap-4 rounded-lg py-2 font-medium [&::-webkit-details-marker]:hidden">{title}<ChevronDown size={20} strokeWidth={1.75} className="shrink-0 transition-transform duration-200 group-open:rotate-180" aria-hidden="true" /></summary>
                <p className="max-w-prose pb-4 text-soft">{text}</p>
              </details>
            ))}
          </div>
        </Section>

        <Section title={t.me.admin}>
          <button type="button" onClick={() => go('/beheer')} className="flex min-h-14 w-full items-center justify-between gap-4 rounded-xl bg-sky px-4 py-2.5 text-left hover:bg-sky-2">
            <span><span className="block font-semibold">{t.nav.admin}</span><span className="text-[0.9375rem] text-soft">{t.me.adminText}</span></span>
            <ChevronRight size={20} strokeWidth={1.75} aria-hidden="true" />
          </button>
        </Section>

        <div className="flex flex-wrap items-center gap-3 border-t border-line pt-7">
          <Button kind="outline" onClick={() => void store.signOut().then(() => go('/'))}>{t.me.signOut}</Button>
          <Button kind="quiet" onClick={() => setResetting(true)}>{t.me.reset}</Button>
        </div>
      </div>

      {moving && <MoveSheet current={me.room} onClose={() => setMoving(false)} />}
      {resetting && (
        <Sheet title={t.me.reset} onClose={() => setResetting(false)}>
          <p className="mt-2">{t.me.resetText}</p>
          <div className="mt-6 flex flex-wrap gap-2">
            <Button onClick={() => void store.reset().then(() => go('/'))}>{t.me.resetConfirm}</Button>
            <Button kind="outline" onClick={() => setResetting(false)}>{t.cancel}</Button>
          </div>
        </Sheet>
      )}
    </div>
  )
}

function MoveSheet({ current, onClose }: { current: RoomId; onClose: () => void }) {
  const { t } = useText()
  const ui = useUi()
  const [value, setValue] = useState('')
  const [error, setError] = useState(false)
  const room = parseRoom(value)
  return (
    <Sheet title={t.me.moveTitle} onClose={onClose} wide>
      <div className="mt-4"><RoomField value={value} error={error} onChange={(v) => { setValue(v); setError(false) }} /></div>
      <Button className="mt-6 w-full" disabled={room === current} onClick={() => (room ? void store.updateProfile({ room }).then(() => { ui.toast(t.me.moved(room)); onClose() }) : setError(true))}>{t.me.move}</Button>
    </Sheet>
  )
}
