// What Premium costs, in US dollars, as the site and the app write it. The server charges from cloudflare/api/pay.js,
// which holds the same figures: change them together.
export const PRICE_CENTS = 999
/** The launch price, until December 31, 2026 is over everywhere in the mainland United States (midnight, Pacific time). */
export const LAUNCH_CENTS = 499
export const CURRENCY = 'USD'
export const LAUNCH_ZONE = 'America/Los_Angeles'
export const LAUNCH_END = Date.UTC(2027, 0, 1, 8, 0, 0)

export const launchOn = (at = Date.now()) => at < LAUNCH_END
export const priceNow = (at = Date.now()) => (launchOn(at) ? LAUNCH_CENTS : PRICE_CENTS)
/** "$4.99" */
export const money = (cents: number): string => `$${(cents / 100).toFixed(2)}`
/** For the texts that say the price: {price}, and {launch}, a sentence that is empty once the launch is over. */
export const priceVars = (at = Date.now()) => ({
  price: money(PRICE_CENTS),
  launch: launchOn(at) ? ` Until December 31, 2026 there is a launch price of ${money(LAUNCH_CENTS)}.` : '',
})
