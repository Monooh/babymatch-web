import type { ReactNode } from 'react'
import { SITE_URL } from '@/i18n/config'

/** **bold**, [links](url) and `code`. Links to this site become paths, so they also work on a preview address. */
export function inline(text: string): ReactNode[] {
  const out: ReactNode[] = []
  const re = /\*\*(.+?)\*\*|\[([^\]]+)\]\(([^)]+)\)|`([^`]+)`/g
  let last = 0, m: RegExpExecArray | null, k = 0
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index))
    if (m[1] != null) out.push(<strong key={k++}>{m[1]}</strong>)
    else if (m[2] != null) {
      const own = m[3].startsWith(SITE_URL) || m[3].startsWith('https://babymatch.app')
      const href = own ? m[3].replace(/^https:\/\/babymatch\.app/, '') || '/' : m[3]
      out.push(own ? <a key={k++} href={href}>{m[2]}</a> : <a key={k++} href={href} rel="noopener">{m[2]}</a>)
    } else out.push(<code key={k++}>{m[4]}</code>)
    last = m.index + m[0].length
  }
  if (last < text.length) out.push(text.slice(last))
  return out
}
export const plain = (text: string) => text.replace(/\*\*(.+?)\*\*/g, '$1').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/`/g, '')
