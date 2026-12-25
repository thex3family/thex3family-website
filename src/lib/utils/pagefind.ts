import type { DocSearchHit } from "@docsearch/react"

// Pagefind indexes the finished pages at the end of `yarn build`. This turns
// its results into the shape the DocSearch window expects from Algolia.
type PagefindPage = {
  url: string
  excerpt: string
  meta: { title?: string }
  sub_results: { url: string; title: string; excerpt: string }[]
}
type Pagefind = {
  init: () => Promise<void>
  destroy: () => Promise<void>
  search: (query: string) => Promise<{
    results: { id: string; data: () => Promise<PagefindPage> }[]
  }>
}

const MAX_PAGES = 8
const MAX_HITS_PER_PAGE = 3

let loadedLocale: string | undefined

// Pagefind picks one language's index when it starts, from <html lang>
const loadPagefind = async (locale: string): Promise<Pagefind> => {
  const path = "/pagefind/pagefind.js"
  const pagefind: Pagefind = await import(/* webpackIgnore: true */ path)
  if (loadedLocale !== locale) {
    if (loadedLocale) await pagefind.destroy()
    await pagefind.init()
    loadedLocale = locale
  }
  return pagefind
}

const escapeHtml = (text: string): string =>
  text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")

// Pagefind marks matches with <mark> but leaves the page's own "<" as it is
const escapeExcerpt = (excerpt: string): string =>
  escapeHtml(excerpt).replace(/&lt;(\/?mark)&gt;/g, "<$1>")

// "/zh/about.html#why" -> "/zh/about#why"
const toPageUrl = (url: string): string =>
  url.replace(/(?:\/index)?\.html(?=#|$)/, "") || "/"

const toHits = (page: PagefindPage): DocSearchHit[] => {
  // DocSearch shows lvl0 as text and lvl1 as HTML
  const title = page.meta.title ?? ""
  const matches = page.sub_results.length
    ? page.sub_results
    : [{ url: page.url, title, excerpt: page.excerpt }]

  return matches
    .slice(0, MAX_HITS_PER_PAGE)
    .map(({ url, title: heading, excerpt }) => {
      const pageUrl = toPageUrl(url)
      const safeExcerpt = escapeExcerpt(excerpt)
      const hierarchy = { lvl0: title, lvl1: escapeHtml(heading || title) }
      return {
        objectID: pageUrl,
        url: pageUrl,
        type: "lvl1",
        content: safeExcerpt,
        hierarchy,
        _highlightResult: { hierarchy: { lvl0: { value: title } } },
        _snippetResult: {
          content: { value: safeExcerpt },
          hierarchy: { lvl1: { value: hierarchy.lvl1 } },
        },
      } as unknown as DocSearchHit
    })
}

export const searchPages = async (
  query: string,
  locale: string
): Promise<DocSearchHit[]> => {
  const pagefind = await loadPagefind(locale)
  const { results } = await pagefind.search(query)
  const pages = await Promise.all(
    results.slice(0, MAX_PAGES).map((result) => result.data())
  )
  return pages.flatMap(toHits)
}
