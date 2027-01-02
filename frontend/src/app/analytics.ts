import { track } from '@vercel/analytics'

const UTM_KEY = 'prg_utm'
const FIRST_SEEN_KEY = 'prg_first_seen_at'
const FIRST_COMPLETION_KEY = 'prg_first_completion_sent'

function getUtmProps(): Record<string, string> {
  if (typeof window === 'undefined') return {}
  try {
    const params = new URLSearchParams(window.location.search)
    const source = params.get('utm_source')
    const medium = params.get('utm_medium')
    const campaign = params.get('utm_campaign')
    if (source || medium || campaign) {
      const data = {
        ...(source ? { utm_source: source } : {}),
        ...(medium ? { utm_medium: medium } : {}),
        ...(campaign ? { utm_campaign: campaign } : {}),
      }
      sessionStorage.setItem(UTM_KEY, JSON.stringify(data))
      return data
    }
    const saved = sessionStorage.getItem(UTM_KEY)
    return saved ? (JSON.parse(saved) as Record<string, string>) : {}
  } catch {
    return {}
  }
}

export function trackEvent(name: string, props: Record<string, string | number | boolean> = {}): void {
  try {
    track(name, { ...getUtmProps(), ...props })
  } catch {
    // Never break app flow if analytics is blocked
  }
}

export function trackCompletion(itemType: 'video' | 'assignment'): void {
  if (typeof window === 'undefined') return
  try {
    const now = Date.now()
    const firstSeenRaw = localStorage.getItem(FIRST_SEEN_KEY)
    const firstSeen = firstSeenRaw ? Number(firstSeenRaw) : now
    if (!firstSeenRaw) {
      localStorage.setItem(FIRST_SEEN_KEY, String(now))
    }

    if (!localStorage.getItem(FIRST_COMPLETION_KEY)) {
      localStorage.setItem(FIRST_SEEN_KEY, String(firstSeen))
      localStorage.setItem(FIRST_COMPLETION_KEY, '1')
      trackEvent('first_completion', { item_type: itemType })
      return
    }

    const daysSinceFirst = Math.floor((now - firstSeen) / (1000 * 60 * 60 * 24))
    if (daysSinceFirst >= 7) {
      trackEvent('day7_return', { days_since_first: daysSinceFirst })
    }
  } catch {
    // Ignore storage errors
  }
}
