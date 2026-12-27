import { LOCALES, LOCALE_NAMES, SITE_NAME, SITE_URL, paths } from '@/i18n/config'
import { getDict } from '@/i18n/dict'
import { nameCount } from '@/lib/names'
import { monthCount } from '@/lib/saints'
import { allLists, listByKey } from '@/lib/lists'
import { priceVars } from '@/lib/price'
import { t } from '@/lib/t'
import { FREE_LIKES, FREE_SUPERS } from '@/lib/premium'
import { giftWords } from '@/i18n/gift'
import { blogPath, hasBlog, posts } from '@/lib/blog'

export const dynamic = 'force-static'

// A plain-text map of the site for AI assistants (llmstxt.org). It repeats what the pages say; it is not a
// ranking signal on its own, just the shortest route to the right page.
export function GET() {
  const total = nameCount()
  const { price, launch } = priceVars()
  const lines: string[] = [
    `# ${SITE_NAME}`,
    '',
    `> ${SITE_NAME} is a website for choosing a baby name as a couple, free to start. Each partner swipes through names on their own phone, liking or skipping them, and the names both chose become matches. It has ${total} girl, boy and unisex names with meaning and origin, ${allLists('en').length} themed lists, and runs in the browser with nothing to download and no sign-up needed to try it. It is made for parents in the United States.`,
    '',
    `- Price: free to start, with ${FREE_LIKES} likes and ${FREE_SUPERS} superlike a day. BabyMatch Premium removes those limits for a one-time payment of ${price} (no subscription) and covers both partners; through December 31, 2026 there is a launch price of ${launch}. No app-store download, and no sign-up needed to try it.`,
    '- Partners join by opening one invitation link; from then on matches appear on both phones as either of them swipes. A like and a superlike are the two positive answers.',
    '- A final round narrows the shared names down to one: head-to-head duels, the five finalists shown and read aloud next to the family’s last name, and a vote that family and friends answer from a link without installing anything.',
    '- Lists are saved without an account: in the browser and in a server copy tied to a random identifier, so they are not lost when changing phones. An optional account (an email address and a six-digit code, no password) opens the list on any device; buying Premium needs one.',
    '- Not to be confused with apps of a similar name in the app stores: BabyMatch here is the website babymatch.app, which runs in the browser.',
    '- Every name has its own page: meaning, origin, gender, popularity level, similar names, sibling and middle names that go with it, its name day and well-known people who bear it.',
    '- Name pages carry official figures: births per year in the United States since 1880 (Social Security Administration) and, where they are published, the figures of Spain (INE), France (INSEE) and Italy (ISTAT).',
    '- A name-day calendar has a page for every month and every day of the year, with the saints of the day and the names that celebrate it.',
    '- Meanings follow the most widely accepted etymology.',
    '- Popularity in the lists and in the app is popularity in the United States, from the latest Social Security ranking of newborn names.',
    '- Well-known people shown on name pages and on lists such as “names of actors” come from Wikidata.',
  ]
  for (const l of LOCALES) {
    const d = getDict(l)
    const url = (p: string) => SITE_URL + p
    lines.push('', `## ${LOCALE_NAMES[l]}`, '',
      `- [${d.meta.homeTitle}](${url(paths.home(l))}): ${t(d.home.lead, { count: total })}`,
      `- [${d.meta.appTitle}](${url(paths.app(l))}): ${d.meta.appDesc}`,
      `- [${d.meta.namesTitle}](${url(paths.names(l))}): ${t(d.meta.namesDesc, { count: total })}`,
      `- [${d.meta.listsTitle}](${url(paths.lists(l))}): ${t(d.meta.listsDesc, { count: allLists(l).length })}`,
      `- [${d.saints.title}](${url(paths.saints(l))}): ${t(d.saints.desc, { count: Array.from({ length: 12 }, (_, m) => monthCount(l, m + 1)).reduce((a, b) => a + b, 0) })}`)
    lines.push(`- [${giftWords(l).title}](${url(paths.gift(l))}): ${giftWords(l).desc}`)
    if (hasBlog(l)) for (const x of posts(l)) lines.push(`- [${x.title}](${url(blogPath(l, x.slug))}): ${x.description}`)
    for (const key of ['y:now:f', 'y:now:m', 'y:next', 'fame:actor', 'fame:singer', 'pop:top:f', 'pop:top:m', 'g:u', 'len:short', 'pop:rare', 't:biblical', 't:nature', 't:mythology']) {
      const x = listByKey(l, key)
      if (x) lines.push(`- [${x.title}](${url(paths.list(l, x.slug))}): ${x.count}`)
    }
  }
  return new Response(lines.join('\n') + '\n', { headers: { 'content-type': 'text/plain; charset=utf-8' } })
}
