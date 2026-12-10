// The day's writes, counted by the Worker itself.
//
// The free plan allows 100,000 rows written a day across the account; past that, every write fails until midnight
// UTC: nobody's list is saved, nobody can pay, the backup stops. It happened on 9-12-2026 (a crawler made thousands of
// empty people before five in the morning). The causes are fixed where they were, but the limit is still there, so
// the Worker keeps its own count and gives up what it can do without well before Cloudflare takes everything:
//
//   from half the limit    visits and events are no longer counted (the panel loses figures, nobody loses a name)
//   from 70 %              no new person is made from a plain sync, and the backup waits for tomorrow
//   always                 the lists of people already here, invitations, email, payments
//
// A burst of new people in one hour is cut the same way, long before it weighs on the day.
//
// Every D1 answer says how many rows it wrote (meta.rows_written). They are added up per isolate and written to the
// table `usage` ten seconds after the first one, in a single row, so the count costs next to nothing on a quiet day
// and next to nothing in a flood. Writes made by hand (wrangler) and by other projects' databases are not in it; the
// margins above are wide enough for them.
//
// On Workers Paid set the variable ROW_LIMIT to the day's share of the plan, or to "off".

const LIMIT = 100_000
const EASE = 0.5
const HOLD = 0.7
const HOUR_ACCOUNTS = 200   // new people in one clock hour; the busiest real hour so far had under thirty
const FRESH = 20_000        // how long an isolate trusts what it last read
const FLUSH = 10_000

const hourOf = t => new Date(t).toISOString().slice(0, 13)

let pending = { rows: 0, accounts: 0 }
let flushAt = 0
let seen = { at: 0, hour: '', rows: 0, accounts: 0 }

function wrap(stmt, tally) {
  const count = r => { tally.rows += (r && r.meta && r.meta.rows_written) || 0; return r }
  return {
    raw: stmt,
    bind: (...args) => wrap(stmt.bind(...args), tally),
    first: (...args) => stmt.first(...args),
    all: async () => count(await stmt.all()),
    run: async () => count(await stmt.run()),
  }
}

/** The same database, adding what each statement writes to `tally.rows`. */
export function metered(db, tally) {
  return {
    prepare: sql => wrap(db.prepare(sql), tally),
    batch: async list => {
      const out = await db.batch(list.map(s => s.raw || s))
      for (const r of out) tally.rows += (r && r.meta && r.meta.rows_written) || 0
      return out
    },
  }
}

const limitOf = env => {
  if (env.ROW_LIMIT === 'off') return 0
  const n = Number(env.ROW_LIMIT)
  return Number.isFinite(n) && n > 0 ? n : LIMIT
}

/** Where the day stands. `env.RAW` is the database without the meter. */
export async function budget(env, t = Date.now()) {
  const limit = limitOf(env), hour = hourOf(t)
  if (!limit) return { rows: 0, limit: 0, ease: false, hold: false, crowded: false }
  if (t - seen.at > FRESH || seen.hour !== hour) {
    try {
      const rows = (await env.RAW.prepare('SELECT hour, rows, accounts FROM usage WHERE hour >= ?').bind(hour.slice(0, 10) + 'T00').all()).results
      seen = { at: t, hour, rows: rows.reduce((n, r) => n + r.rows, 0), accounts: (rows.find(r => r.hour === hour) || { accounts: 0 }).accounts }
    } catch { seen = { at: t, hour, rows: 0, accounts: 0 } } // no table yet: nothing is held back
  }
  const rows = seen.rows + pending.rows
  return { rows, limit, ease: rows >= limit * EASE, hold: rows >= limit * HOLD, crowded: seen.accounts + pending.accounts >= HOUR_ACCOUNTS }
}

async function flush(db) {
  const { rows, accounts } = pending
  pending = { rows: 0, accounts: 0 }
  if (!rows && !accounts) return
  const hour = hourOf(Date.now())
  try {
    // One row more: this one.
    await db.prepare('INSERT INTO usage (hour, rows, accounts) VALUES (?, ?, ?) ON CONFLICT (hour) DO UPDATE SET rows = rows + excluded.rows, accounts = accounts + excluded.accounts')
      .bind(hour, rows + 1, accounts).run()
    if (seen.hour === hour) { seen.rows += rows + 1; seen.accounts += accounts }
  } catch { /* best effort: when writes are refused there is nothing left to count */ }
}

/** After a request: what it wrote joins the isolate's total, which is written down ten seconds after its first row. */
export function spend(env, ctx, tally) {
  if (!limitOf(env) || (!tally.rows && !tally.accounts)) return
  pending.rows += tally.rows
  pending.accounts += tally.accounts
  const t = Date.now()
  if (t < flushAt + 25_000) return // a write is already booked (or was, and never came back: then book another)
  flushAt = t
  ctx.waitUntil(new Promise(done => setTimeout(done, FLUSH)).then(() => flush(env.RAW)).finally(() => { flushAt = 0 }))
}

/** After the scheduled job: no later request to wait for. */
export function spendNow(env, tally) {
  if (!limitOf(env)) return null
  pending.rows += tally.rows
  pending.accounts += tally.accounts
  return flush(env.RAW)
}
