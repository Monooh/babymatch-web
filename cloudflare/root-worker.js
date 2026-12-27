// The only code that runs on Cloudflare. Every page is a static file; this script is reached only when no file
// matches, which in practice means "/", www and unknown URLs.
export default {
  async fetch(request, env) {
    const url = new URL(request.url)
    // www is not a second copy of the site: send it to the bare domain.
    if (url.hostname.startsWith('www.')) {
      url.hostname = url.hostname.slice(4)
      return Response.redirect(url.toString(), 301)
    }
    // One language since 27-12-2026 (LOCALES in src/i18n/config.ts), so "/" has one answer. What the link carried
    // (?utm_source=…) goes along.
    if (url.pathname === '/') {
      return new Response(null, { status: 301, headers: { Location: `${url.origin}/en${url.search}`, 'Cache-Control': 'public, max-age=3600' } })
    }
    // Nothing matched. The assets are configured without a not-found page on purpose: with one, Cloudflare answers
    // browser navigations (Sec-Fetch-Mode: navigate) itself and this script never sees "/" or www.
    const page = await env.ASSETS.fetch(new URL('/404', url))
    return new Response(page.body, {
      status: 404,
      headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'public, max-age=0, must-revalidate' },
    })
  },
}
