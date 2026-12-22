import { Check, Clock, X } from 'lucide-react'
import type { RequestStatus } from '../data/types'
import { useText } from '../lib/hooks'

const look = {
  pending: { icon: Clock, className: 'bg-sky text-navy' },
  approved: { icon: Check, className: 'bg-sage text-sage-ink' },
  rejected: { icon: X, className: 'bg-rose text-rose-ink' },
}

export function RequestBadge({ status }: { status: RequestStatus }) {
  const { t } = useText()
  const { icon: Icon, className } = look[status]
  return <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-small font-semibold ${className}`}><Icon size={15} strokeWidth={2} aria-hidden="true" />{t.requestStatus[status]}</span>
}
