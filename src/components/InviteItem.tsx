import { Check, MapPin } from 'lucide-react'
import { DAY, isoDate } from '../data/rules'
import { store } from '../data/store'
import type { Invite } from '../data/types'
import { useData, useNow, useText, useUi } from '../lib/hooks'
import { Avatar } from './Avatar'
import { Button } from './ui'

export function InviteItem({ invite }: { invite: Invite }) {
  const data = useData()
  const now = useNow()
  const { t, say, time } = useText()
  const ui = useUi()
  const host = data.residents.find((r) => r.id === invite.residentId)
  if (!host || !data.meId) return null
  const mine = host.id === data.meId
  const answer = invite.answers[data.meId]
  const people = data.residents.filter((r) => invite.answers[r.id] === 'yes')
  const others = people.filter((r) => r.id !== data.meId)
  const maybes = Object.values(invite.answers).filter((a) => a === 'maybe').length
  const when =
    invite.startsAt <= now ? t.time.now : isoDate(invite.startsAt) === isoDate(now) ? t.time.today(time(invite.startsAt)) : isoDate(invite.startsAt) === isoDate(now + DAY) ? t.time.tomorrow(time(invite.startsAt)) : time(invite.startsAt)
  const where = invite.place === 'festus' ? t.place.festus : invite.place === 'outside' ? t.place.outside : t.invite.at(host.room)
  const next = invite.place === 'festus' ? t.invite.toFestus : invite.place === 'outside' ? t.invite.toOutside(host.room) : t.invite.knock(host.room)

  return (
    <article className="flex gap-4 py-6">
      <button type="button" onClick={() => ui.openRoom(host.room)} aria-label={host.name} className="h-fit rounded-full"><Avatar resident={host} className="size-12" /></button>
      <div className="min-w-0 flex-1">
        <p className="flex flex-wrap justify-between gap-x-3 text-[0.9375rem]">
          <span className="font-semibold">{mine ? t.building.you : host.name}</span>
          <span className="text-small text-soft">{t.time.ago(now - invite.createdAt)}</span>
        </p>
        <p className="mt-0.5 font-round text-[1.25rem] leading-snug font-bold text-pretty break-words">{say(invite.text)}</p>
        <p className="mt-1.5 flex flex-wrap items-center gap-x-4 text-[0.9375rem]">
          <span className="font-medium">{when}</span>
          <span className="inline-flex items-center gap-1"><MapPin size={16} strokeWidth={1.75} aria-hidden="true" />{where}</span>
        </p>
        <div className="mt-3 flex min-h-7 flex-wrap items-center gap-x-2.5 gap-y-1 text-small text-soft">
          {others.length > 0 && (
            <span className="flex -space-x-1.5" aria-hidden="true">
              {others.slice(0, 4).map((r) => <span key={r.id} className="rounded-full ring-2 ring-white"><Avatar resident={{ ...r, newSince: undefined }} className="block size-7" /></span>)}
            </span>
          )}
          <span>{mine && !people.length ? t.invite.waiting : t.invite.going(others.slice(0, 2).map((r) => r.name), Math.max(0, others.length - 2))}</span>
          {maybes > 0 && <span>{t.invite.maybes(maybes)}</span>}
        </div>
        {mine ? (
          <Button kind="outline" className="mt-3" onClick={() => void store.removeInvite(invite.id).then(() => ui.toast(t.invite.removed))}>{t.invite.remove}</Button>
        ) : (
          <>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <Button
                aria-pressed={answer === 'yes'}
                className={answer === 'yes' ? 'bg-sage! text-sage-ink!' : ''}
                onClick={() => void store.answerInvite(invite.id, answer === 'yes' ? null : 'yes')}
              >
                {answer === 'yes' && <Check size={18} strokeWidth={2.25} aria-hidden="true" />}
                {answer === 'yes' ? t.invite.joined : t.invite.yes}
              </Button>
              <Button
                kind="outline"
                aria-pressed={answer === 'maybe'}
                className={answer === 'maybe' ? 'border-navy! bg-sky' : 'border-transparent!'}
                onClick={() => void store.answerInvite(invite.id, answer === 'maybe' ? null : 'maybe')}
              >
                {t.invite.maybe}
              </Button>
            </div>
            <p className="text-[0.9375rem]" aria-live="polite">
              {answer && <span className="mt-2.5 block">{answer === 'yes' ? next : t.invite.maybeNote}</span>}
            </p>
          </>
        )}
      </div>
    </article>
  )
}
