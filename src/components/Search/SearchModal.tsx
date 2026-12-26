import { useCallback, useState } from "react"
import Router, { useRouter } from "next/router"
import { useTranslation } from "next-i18next"
import { chakra } from "@chakra-ui/react"
import { DocSearchModal, type DocSearchModalProps } from "@docsearch/react"

import { trackEvent } from "@/lib/utils/analytics"
import { searchPages } from "@/lib/utils/pagefind"

import { getSearchModalStyles } from "./utils"

const DocSearchModalWithChakra = chakra(
  ({ className, ...props }: DocSearchModalProps & { className?: string }) => (
    <div className={className}>
      <DocSearchModal {...props} />
    </div>
  )
)

// Results already carry their language in the URL, so the router must not add one
const openPage = (url: string) => {
  // What was typed is left out: people search for personal things
  trackEvent("search result opened", { page: url })
  Router.push(url, undefined, { locale: false })
}

const Hit: DocSearchModalProps["hitComponent"] = ({ hit, children }) => (
  <a
    href={hit.url}
    onClick={(event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey) return
      event.preventDefault()
      openPage(hit.url)
    }}
  >
    {children}
  </a>
)

const navigator: DocSearchModalProps["navigator"] = {
  navigate: ({ itemUrl }) => openPage(itemUrl),
}

// Folders whose title is stored under another name
const SECTION_TITLES: Record<string, string> = { principles: "docs-title" }

const SearchModal = ({ onClose }: { onClose: () => void }) => {
  const { locale } = useRouter()
  const { t, i18n } = useTranslation("common")
  // DocSearch scrolls back here when it closes
  const [initialScrollY] = useState(() => window.scrollY)

  // Names the part of the site a page sits in, from the closest parent folder
  // that has a title: "/zh/unlock-your-potential/programs/x" -> "我们的项目"
  const getSiteSection = useCallback(
    (url: string) => {
      const parents = url.split("/").filter((part) => part && part !== locale)
      parents.pop()
      const titleKey = parents
        .reverse()
        .map((part) => SECTION_TITLES[part] ?? `${part}-title`)
        .find((key) => i18n.exists(`common:${key}`))
      return t(titleKey ?? "site-title")
    },
    [i18n, locale, t]
  )

  // DocSearch only knows how to ask Algolia, so its client is swapped for one
  // that searches our own index. "RetryError" is what makes it show its error
  // screen instead of an endless spinner.
  const transformSearchClient = useCallback(
    (client) => ({
      ...client,
      search: async ({
        requests: [{ query }],
      }: {
        requests: { query: string }[]
      }) => {
        try {
          const hits = await searchPages(query, locale!, getSiteSection)
          return { results: [{ hits, nbHits: hits.length, query }] }
        } catch (error) {
          console.error("Search failed:", error)
          throw Object.assign(new Error("Search failed"), {
            name: "RetryError",
          })
        }
      },
    }),
    [getSiteSection, locale]
  )

  return (
    <DocSearchModalWithChakra
      // Required by DocSearch, unused: nothing is sent to Algolia
      appId="local"
      apiKey="local"
      // Names the saved recent searches, so each language keeps its own
      indexName={`thex3family-website-${locale}`}
      initialScrollY={initialScrollY}
      sx={getSearchModalStyles()}
      onClose={onClose}
      transformSearchClient={transformSearchClient}
      navigator={navigator}
      // searchPages already limits the results
      maxResultsPerGroup={Infinity}
      hitComponent={Hit}
      placeholder={t("search-thex3family")}
      translations={{
        searchBox: {
          resetButtonTitle: t("clear"),
          resetButtonAriaLabel: t("clear"),
          cancelButtonText: t("close"),
          cancelButtonAriaLabel: t("close"),
        },
        footer: {
          selectText: t("docsearch-to-select"),
          selectKeyAriaLabel: t("docsearch-to-select"),
          navigateText: t("docsearch-to-navigate"),
          navigateUpKeyAriaLabel: t("up"),
          navigateDownKeyAriaLabel: t("down"),
          closeText: t("docsearch-to-close"),
          closeKeyAriaLabel: t("docsearch-to-close"),
        },
        errorScreen: {
          titleText: t("docsearch-error-title"),
          helpText: t("docsearch-error-help"),
        },
        startScreen: {
          recentSearchesTitle: t("docsearch-start-recent-searches-title"),
          noRecentSearchesText: t("docsearch-start-no-recent-searches"),
          saveRecentSearchButtonTitle: t("docsearch-start-save-recent-search"),
          removeRecentSearchButtonTitle: t(
            "docsearch-start-remove-recent-search"
          ),
          favoriteSearchesTitle: t("docsearch-start-favorite-searches"),
          removeFavoriteSearchButtonTitle: t(
            "docsearch-start-remove-favorite-search"
          ),
        },
        noResultsScreen: {
          noResultsText: t("docsearch-no-results-text"),
          suggestedQueryText: t("docsearch-no-results-suggested-query"),
        },
      }}
    />
  )
}

export default SearchModal
