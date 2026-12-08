// What Premium costs, as the site and the app write it. The server charges from cloudflare/api/pay.js, which holds
// the same three figures: change them together.
export const PRICE_CENTS = 999
/** The launch price, until the end of 2026 in Spain (the last second of 31 December, Madrid time). */
export const LAUNCH_CENTS = 499
export const LAUNCH_END = Date.UTC(2026, 11, 31, 23, 0, 0)

export const launchOn = (at = Date.now()) => at < LAUNCH_END
export const priceNow = (at = Date.now()) => (launchOn(at) ? LAUNCH_CENTS : PRICE_CENTS)
/** "4,99 €" the way each language writes it. */
export function money(cents: number, lang: string): string {
  const v = (cents / 100).toFixed(2)
  return lang === 'en' ? `€${v}` : `${v.replace('.', ',')} €`
}
