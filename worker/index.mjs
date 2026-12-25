// Runs only for "/" (see run_worker_first in wrangler.jsonc). It sends a
// first-time visitor to their own language, as Next.js did on Vercel. Every
// other request is a static file and never reaches this code.
import languages from "../i18n.config.json"

const DEFAULT_LOCALE = "en"
const LOCALES = languages.map(({ code }) => code)

const fromCookie = (header) =>
  LOCALES.find(
    (code) => code === /(?:^|;\s*)NEXT_LOCALE=([^;]+)/.exec(header ?? "")?.[1]
  )

const fromAcceptLanguage = (header) =>
  (header ?? "")
    .split(",")
    .map((part) => {
      const [tag, ...params] = part.trim().toLowerCase().split(";")
      const q = params.find((param) => param.trim().startsWith("q="))
      return { code: tag.split("-")[0], q: q ? Number(q.split("=")[1]) : 1 }
    })
    .filter(({ q }) => q > 0)
    .sort((a, b) => b.q - a.q)
    .map(({ code }) => code)
    .find((code) => LOCALES.includes(code))

export const pickLocale = (headers) =>
  fromCookie(headers.get("cookie")) ??
  fromAcceptLanguage(headers.get("accept-language")) ??
  DEFAULT_LOCALE

export default {
  async fetch(request, env) {
    const url = new URL(request.url)
    const locale =
      url.pathname === "/" ? pickLocale(request.headers) : DEFAULT_LOCALE
    if (locale === DEFAULT_LOCALE) return env.ASSETS.fetch(request)

    return new Response(null, {
      status: 307,
      headers: {
        Location: `/${locale}${url.search}`,
        "Cache-Control": "private, no-store",
        Vary: "Accept-Language, Cookie",
      },
    })
  },
}
