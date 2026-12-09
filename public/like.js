// Hearts on the list pages: a name goes onto the visitor's list without leaving the page. Plain script on purpose:
// name and list pages ship no framework code.
//
// The list lives on the device, in the same place and shape the app keeps it (src/lib/store.ts): a like is written
// there with its time and marked as not yet sent, and the app saves it to the server the next time it is opened.
// The free plan's daily limit counts here as it does in the app (src/lib/premium.ts). Hearts are buttons, not links,
// and only a real tap counts: a crawler has nothing to follow and nothing is ever sent to the server from here
// except one anonymous tick the first time a heart is used.
(function () {
  var bar = document.querySelector('[data-like-bar]')
  if (!bar) return
  var KEY = 'babymatch:v1'
  var FREE = Number(bar.getAttribute('data-free')) || 5
  var text = bar.querySelector('[data-like-text]')
  var open = bar.querySelector('[data-like-open]')
  var more = bar.querySelector('[data-like-more]')
  var atLimit = false // the day's likes ran out on this page: the bar says so until the page is left
  var ticked = false

  function read() {
    try {
      var s = JSON.parse(localStorage.getItem(KEY) || 'null')
      if (!s || s.v !== 1) return null
      s.likes = s.likes || {}; s.nopes = s.nopes || {}; s.gone = s.gone || {}; s.dirty = s.dirty || {}; s.stars = s.stars || []
      return s
    } catch (e) { return null }
  }
  function write(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); return true } catch (e) { return false } }
  function blank() { return { v: 1, likes: {}, nopes: {}, stars: [], gone: {}, dirty: {} } }

  function today() { var d = new Date(); d.setHours(0, 0, 0, 0); return d.getTime() }
  function quota(s) { return FREE * (s.bonusAt >= today() ? 2 : 1) }
  /** Likes left today. A device that has spoken to the server knows whether there is anything to pay for; one that
   *  has not is treated as the app treats it a moment after it opens: on the free plan. */
  function left(s) {
    if (s.plan === 'premium' || (s.uid && !s.pay)) return Infinity
    var from = today(), n = 0
    for (var id in s.likes) if (s.likes[id] >= from) n++
    return Math.max(0, quota(s) - n)
  }

  function toggle(id) {
    var s = read() || blank(), at = Date.now()
    if (s.likes[id]) {
      // Taken back, the way "remove" does in the app: the answer is cleared, and that reaches the other devices too.
      delete s.likes[id]
      s.gone[id] = at
      s.stars = s.stars.filter(function (x) { return x !== id })
    } else {
      if (left(s) <= 0) return 'limit'
      s.likes[id] = at
      delete s.nopes[id]; delete s.gone[id]
      if (left(s) <= 0) atLimit = true
    }
    s.dirty[id] = 1
    return write(s) ? 'ok' : 'fail'
  }

  function render() {
    var s = read() || blank()
    var buttons = document.querySelectorAll('[data-like]')
    for (var i = 0; i < buttons.length; i++) buttons[i].setAttribute('aria-pressed', s.likes[buttons[i].getAttribute('data-like')] ? 'true' : 'false')
    var total = Object.keys(s.likes).length
    var out = atLimit && left(s) <= 0
    bar.hidden = !total
    text.textContent = out ? bar.getAttribute('data-limit').replace('{n}', quota(s))
      : total === 1 ? bar.getAttribute('data-one') : bar.getAttribute('data-many').replace('{n}', total)
    open.hidden = out
    more.hidden = !out
  }

  function tick(s) {
    if (ticked) return
    ticked = true
    try { if (localStorage.getItem('babymatch:nosync') === '1') return } catch (e) {} // the screenshot script's made-up taps
    var ev = { list_like: 1 }
    // The app counts a person's first like once; a first like given here is that same first like.
    if (!(s.once && s.once.first_like)) { s.once = s.once || {}; s.once.first_like = 1; write(s); ev.first_like = 1 }
    var lang = location.pathname.split('/')[1] || ''
    var body = JSON.stringify({ lang: /^[a-z]{2}$/.test(lang) ? lang : 'xx', ev: ev })
    try {
      if (!(navigator.sendBeacon && navigator.sendBeacon('/api/e', body))) {
        fetch('/api/e', { method: 'POST', body: body, keepalive: true, credentials: 'omit', headers: { 'Content-Type': 'text/plain' } }).catch(function () {})
      }
    } catch (e) {}
    if (window.gtag) window.gtag('event', 'list_like', { app_lang: lang })
  }

  document.addEventListener('click', function (e) {
    var b = e.target && e.target.closest ? e.target.closest('[data-like]') : null
    if (!b) return
    e.preventDefault()
    if (!e.isTrusted) return
    var id = Number(b.getAttribute('data-like'))
    if (!id) return
    var was = b.getAttribute('aria-pressed') === 'true'
    var result = toggle(id)
    if (result === 'limit') atLimit = true
    render()
    if (result === 'limit') {
      // Nothing was saved: the bar says why, and moves so it is seen.
      bar.classList.remove('saved-bar--nudge')
      void bar.offsetWidth
      bar.classList.add('saved-bar--nudge')
    } else if (result === 'ok' && !was) {
      b.classList.remove('heart--pop')
      void b.offsetWidth
      b.classList.add('heart--pop')
      tick(read() || blank())
    }
  })
  // The app open in another tab, or this page shown again from the back button: the hearts follow the list.
  window.addEventListener('storage', function (e) { if (e.key === KEY) render() })
  window.addEventListener('pageshow', render)
  render()
})()
