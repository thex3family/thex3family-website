import type { DocSearchHit } from "@docsearch/react"

import { sanitizeHitTitle } from "./sanitizeHitTitle"

// Pagefind indexes the finished pages at the end of `yarn build`. This turns
// its results into the shape the DocSearch window expects from Algolia.
type PagefindSection = {
  url: string
  title: string
  excerpt: string
  locations: number[]
}
type PagefindPage = {
  url: string
  excerpt: string
  meta: { title?: string; description?: string }
  sub_results: PagefindSection[]
}
type Pagefind = {
  options: (options: { excerptLength: number }) => Promise<void>
  init: () => Promise<void>
  destroy: () => Promise<void>
  search: (query: string) => Promise<{
    results: { id: string; data: () => Promise<PagefindPage> }[]
  }>
}

const MAX_PAGES = 8
const MAX_SECTIONS_PER_PAGE = 2
const EXCERPT_WORDS = 22

let loadedLocale: string | undefined

// Pagefind picks one language's index when it starts, from <html lang>
const loadPagefind = async (locale: string): Promise<Pagefind> => {
  const path = "/pagefind/pagefind.js"
  const pagefind: Pagefind = await import(/* webpackIgnore: true */ path)
  if (loadedLocale !== locale) {
    if (loadedLocale) await pagefind.destroy()
    await pagefind.options({ excerptLength: EXCERPT_WORDS })
    await pagefind.init()
    loadedLocale = locale
  }
  return pagefind
}

const escapeHtml = (text: string): string =>
  text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")

const escapeRegExp = (text: string): string =>
  text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")

// "/zh/about.html#why" -> "/zh/about#why"
const toPageUrl = (url: string): string =>
  url.replace(/(?:\/index)?\.html(?=#|$)/, "") || "/"

// Matches `words` at the start of an excerpt, whichever of them are in <mark>
const startsWithWords = (words: string[]): RegExp =>
  new RegExp(
    `^(?:<mark>)?${words.join(
      "(?:</?mark>|\\s)+"
    )}(?:</mark>)?[.:?!。：？！]+(?:</mark>)?\\s*`,
    "i"
  )

/**
 * Makes an excerpt read as a quote from the page: drops the section heading, or
 * the tail of it, that it may open with (already shown above it) and marks where
 * the text was cut. `excerpt` is HTML, with matches in <mark>.
 */
const tidyExcerpt = (excerpt: string, heading: string): string => {
  const text = excerpt
    .replace(/\u200B/g, "")
    .replace(/\s+([.,;:!?])/g, "$1")
    .trim()
    .replace(/^[.,;:!?。，；：！？\s]+/, "")
  const words = escapeHtml(heading)
    .replace(/[.:?!。：？！]+$/, "")
    .trim()
    .split(/\s+/)
    .map(escapeRegExp)
  const openingHeading = words
    .map((_, index) => startsWithWords(words.slice(index)))
    .find((pattern) => pattern.test(text))

  const body = openingHeading ? text.replace(openingHeading, "") : text
  const start = openingHeading ? "" : "…"
  const isEnd = /[.!?。！？](?:<\/mark>)?$/.test(body)
  return start + (isEnd ? body : `${body.replace(/[\s,;:(–—-]+$/, "")}…`)
}

const toHits = (
  page: PagefindPage,
  getSiteSection: (url: string) => string
): DocSearchHit[] => {
  const pageUrl = toPageUrl(page.url)
  const title = sanitizeHitTitle(page.meta.title ?? "")
  // DocSearch shows lvl0 as text and everything else as HTML. Pagefind has
  // already escaped the excerpts, but not the titles or the description.
  const lvl0 = getSiteSection(pageUrl)
  const lvl1 = escapeHtml(title)
  const summary = page.meta.description
    ? escapeHtml(page.meta.description)
    : tidyExcerpt(page.excerpt, title)

  const pageHit = {
    objectID: pageUrl,
    url: pageUrl,
    type: "lvl1",
    content: summary,
    hierarchy: { lvl0, lvl1 },
  }
  const sectionHits = page.sub_results
    .filter(({ url, title: heading }) => url.includes("#") && heading !== title)
    .sort((a, b) => b.locations.length - a.locations.length)
    .slice(0, MAX_SECTIONS_PER_PAGE)
    .map(({ url, title: heading, excerpt }) => ({
      objectID: toPageUrl(url),
      url: toPageUrl(url),
      type: "lvl2",
      content: null,
      hierarchy: { lvl0, lvl1, lvl2: escapeHtml(heading) },
      // The line under a section is its lvl1. In results that is the excerpt;
      // a saved recent search has no snippet and falls back to the page title.
      _snippetResult: {
        hierarchy: { lvl1: { value: tidyExcerpt(excerpt, heading) } },
      },
    }))

  return [pageHit, ...sectionHits] as unknown as DocSearchHit[]
}

export const searchPages = async (
  query: string,
  locale: string,
  getSiteSection: (url: string) => string
): Promise<DocSearchHit[]> => {
  const pagefind = await loadPagefind(locale)
  const { results } = await pagefind.search(query)
  const pages = await Promise.all(
    results.slice(0, MAX_PAGES).map((result) => result.data())
  )
  return pages.flatMap((page) => toHits(page, getSiteSection))
}
