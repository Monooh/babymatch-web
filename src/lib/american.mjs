// @ts-check
// American spelling for the short texts that were not written for this site's readers: the English meanings of
// data/raw (written in British English) and the one-line descriptions that come from Wikidata, where a soccer player
// is a "footballer". Whole words only, so a name is never touched; names of works and institutions are capitalized
// and left alone ("Internationalist Theatre").

/** @type {[RegExp, string][]} */
const WORDS = [
  [/\b(hon|col|fav|arm|harb|neighb|sav|val|splend|ard|vig|rum|hum|lab|behav|parl|cland|ranc|od)(i?)our/gi, '$1$2or'],
  [/\b(travel|model|laurel|label|jewel|counsel|cancel|marvel|quarrel)l(er|ers|ed|ing)\b/gi, '$1$2'],
  [/\bcentre(s?)\b/g, 'center$1'], [/\btheatre\b/g, 'theater'], [/\bdefence\b/gi, 'defense'], [/\bplough/gi, 'plow'],
  [/\bprogramme(s?)\b/gi, 'program$1'], [/\bmoustache/gi, 'mustache'], [/\bjewellery\b/gi, 'jewelry'],
  [/\b(organ|recogn|real|colon|civil|symbol|personif|harmon)is(e|es|ed|er|ers|ing|ation)\b/gi, '$1iz$2'],
  [/\bsurname(s?)\b/g, 'last name$1'],
]
const CAPITAL = /** @param {string} from @param {string} to */ (from, to) => (from[0] === from[0].toUpperCase() ? to[0].toUpperCase() + to.slice(1) : to)

/** @param {string} s */
export function american(s) {
  let out = s
  for (const [re, to] of WORDS) out = out.replace(re, to)
  return out
}
/** A meaning: gray is always the color. @param {string} s */
export const americanMeaning = s => american(s).replace(/\bgrey(?=\b|-|ish)/gi, m => CAPITAL(m, 'gray')).replace(/\bCentre\b/g, 'Center')
/** A description of a person. "American football player" and the footballers of other codes stay as they are. @param {string} s */
export const americanBio = s => american(s)
  .replace(/\bassociation football(?:er)?( (?:player|manager|coach|referee)s?)?/gi, (_, who) => 'soccer' + (who || ' player'))
  .replace(/(?<!\b(?:rules|gaelic|rugby|league|union|gridiron|canadian|american|australian rules) )\bfootballer(s?)\b/gi, 'soccer player$1')
  .replace(/(?<!\b(?:rules|gaelic|rugby|league|union|gridiron|canadian|american) )\bfootball (player|manager|coach|referee|goalkeeper|midfielder|defender|forward|striker)/gi, 'soccer $1')
