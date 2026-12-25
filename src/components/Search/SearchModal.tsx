import { useCallback, useState } from "react"
import Router, { useRouter } from "next/router"
import { useTranslation } from "next-i18next"
import { chakra } from "@chakra-ui/react"
import { DocSearchModal, type DocSearchModalProps } from "@docsearch/react"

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
const openPage = (url: string) => Router.push(url, undefined, { locale: false })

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

const SearchModal = ({ onClose }: { onClose: () => void }) => {
  const { locale } = useRouter()
  const { t } = useTranslation("common")
  // DocSearch scrolls back here when it closes
  const [initialScrollY] = useState(() => window.scrollY)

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
          const hits = await searchPages(query, locale!)
          return { results: [{ hits, nbHits: hits.length, query }] }
        } catch (error) {
          console.error("Search failed:", error)
          throw Object.assign(new Error("Search failed"), {
            name: "RetryError",
          })
        }
      },
    }),
    [locale]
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
