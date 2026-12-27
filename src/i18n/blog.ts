// The words around an article of the blog. The articles themselves are in content/blog/en/.
import type { Locale } from './config'

export type BlogWords = {
  nav: string; name: string; metaTitle: string; metaDesc: string; h1: string; lead: string
  kinds: { dato: string; guia: string; comparativa: string }
  key: string; toc: string; minutes: string; by: string; updated: string; more: string; fromBlog: string; all: string
  video: string; names: string; table: string
  sourceH: string; sourceP: string; sourceLink: string; aboutH: string; aboutP: string
}

export const BLOG_WORDS: Partial<Record<Locale, BlogWords>> & { en: BlogWords } = {
  en: {
    nav: 'Blog', name: 'BabyMatch Blog',
    metaTitle: 'Baby name blog: US name trends and how to agree',
    metaDesc: 'What American parents are naming their babies, with official Social Security figures, and simple ways to agree on a baby name with your partner.',
    h1: 'Baby name trends, and how to agree on one',
    lead: 'What American parents are naming their babies, with official Social Security figures, and how to pick a name you both love.',
    kinds: { dato: 'Name data', guia: 'Guide', comparativa: 'Comparison' },
    key: 'Key takeaways', toc: 'In this article', minutes: '{n} min read', by: 'By BabyMatch', updated: 'Updated {date}',
    more: 'More articles', fromBlog: 'From the blog', all: 'All articles',
    video: 'Watch it on YouTube', names: 'The names in this article', table: 'Table',
    sourceH: 'Where the numbers come from',
    sourceP: 'From the Social Security Administration, which counts the first names on Social Security card applications for babies born in the United States. It leaves out names given to fewer than five babies in a year. BabyMatch sorts and compares them; it doesn’t estimate or round.',
    sourceLink: 'Social Security baby name data',
    aboutH: 'Who writes this',
    aboutP: 'BabyMatch is the baby name app for couples: you each swipe names on your own phone, and the ones you both like become matches. This blog covers name trends and how to agree on one.',
  },
}
