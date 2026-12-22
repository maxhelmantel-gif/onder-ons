import { TAGS, type Tag } from '../data/types'
import { useText } from '../lib/hooks'
import { Chip } from './ui'

export function TagPicker({ value, onChange, label }: { value: Tag[]; onChange: (tags: Tag[]) => void; label: string }) {
  const { t } = useText()
  return (
    <div className="flex flex-wrap gap-2" role="group" aria-label={label}>
      {TAGS.map((tag) => {
        const on = value.includes(tag)
        return <Chip key={tag} on={on} onClick={() => onChange(on ? value.filter((x) => x !== tag) : [...value, tag])}>{t.tags[tag]}</Chip>
      })}
    </div>
  )
}
