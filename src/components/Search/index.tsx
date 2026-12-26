import { useRef } from "react"
import dynamic from "next/dynamic"
import { useTranslation } from "next-i18next"
import { MdSearch } from "react-icons/md"
import { Box, Portal, useDisclosure } from "@chakra-ui/react"
import { useDocSearchKeyboardEvents } from "@docsearch/react"

import { IconButton } from "@/components/Buttons"

import { trackCustomEvent } from "@/lib/utils/matomo"

import SearchButton from "./SearchButton"

import "@docsearch/css"

const SearchModal = dynamic(() => import("./SearchModal"), { ssr: false })

const Search = () => {
  const { isOpen, onOpen, onClose } = useDisclosure()
  const searchButtonRef = useRef<HTMLButtonElement>(null)
  const { t } = useTranslation("common")

  useDocSearchKeyboardEvents({ isOpen, onOpen, onClose, searchButtonRef })

  const openSearch = () => {
    onOpen()
    trackCustomEvent({
      eventCategory: "nav bar",
      eventAction: "click",
      eventName: "search open",
    })
  }

  return (
    <>
      <Box hideBelow="lg">
        <SearchButton
          ref={searchButtonRef}
          onClick={openSearch}
          translations={{
            buttonText: t("search"),
            buttonAriaLabel: t("search"),
          }}
        />
      </Box>
      <IconButton
        hideFrom="lg"
        icon={<MdSearch />}
        aria-label={t("aria-toggle-search-button")}
        variant="ghost"
        isSecondary
        px={1.5}
        onClick={openSearch}
      />
      <Portal>{isOpen && <SearchModal onClose={onClose} />}</Portal>
    </>
  )
}

export default Search
