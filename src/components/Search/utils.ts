import { ButtonProps, SystemStyleObject } from "@chakra-ui/react"

const commonBtnStateStyles: SystemStyleObject = {
  boxShadow: "none",
  bg: "none",
  outline: "1px solid",
  outlineColor: "primary.hover",
  outlineOffset: "-2px",
}

export const getSearchButtonStyles = (): ButtonProps => ({
  alignItems: "center",
  borderRadius: "base",
  border: "1px",
  borderColor: "disabled",
  height: "42px",
  bg: "none",
  gap: 4,
  m: 0,
  ps: 3,
  _hover: {
    ...commonBtnStateStyles,
    ".DocSearch-Button-Keys kbd": {
      color: "disabled",
      borderColor: "disabled",
    },
  },
  _focus: commonBtnStateStyles,
  _active: commonBtnStateStyles,
  sx: {
    "--docsearch-searchbox-shadow": `inset 0 0 0 1px var(--x3-colors-primary-highContrast)`,
    ".DocSearch-Button-Container svg": {
      boxSize: 3.5,
    },
    ".DocSearch-Search-Icon, .DocSearch-Button-Placeholder": {
      color: "body.base",
    },
    ".DocSearch-Button-Placeholder": {
      fontWeight: "normal",
    },
    ".DocSearch-Button-Keys": {
      alignItems: "center",
      display: "flex",
      gap: 1,
      height: "full",
      mt: 0.5,
      minW: "44px",
      p: 0,
      kbd: {
        bg: "none",
        border: "1px",
        borderColor: "disabled",
        boxSize: 5,
        boxShadow: "none",
        color: "disabled",
        fontSize: "sm",
        m: 0,
        p: 0.5,
        textTransform: "lowercase",
        _first: {
          fontSize: "md",
          pt: 1,
        },
      },
    },
  },
})

export const getSearchModalStyles = (): SystemStyleObject => ({
  "--docsearch-modal-background": "var(--x3-colors-background-base)",
  "--docsearch-searchbox-height": "fit-content",
  "--docsearch-highlight-color": "var(--x3-colors-primary-highContrast)",
  "--docsearch-modal-width": "650px",
  "--docsearch-hit-height": "fit-content",

  // Above the sticky nav
  ".DocSearch-Container": { zIndex: "modal" },

  ".DocSearch-SearchBar": {
    p: { base: 4, md: 8 },
    pb: 4,
    form: {
      "--docsearch-searchbox-shadow": `inset 0 0 0 1px var(--x3-colors-primary-highContrast)`,
      bg: "neutral",
      py: 3,
    },
    "label, input": {
      color: "primary.highContrast",
    },

    label: {
      boxSize: 4,
    },
    input: {
      fontSize: { base: "md", md: "xl" },
    },
  },

  ".DocSearch-Cancel": {
    color: { base: "primary.base", md: "primary.highContrast" },
    _hover: {
      color: "primary.base",
    },
  },

  ".DocSearch-Container--Stalled .DocSearch-MagnifierLabel, .DocSearch-Container--Stalled .DocSearch-LoadingIndicator":
    {
      color: "primary.highContrast",
    },

  ".DocSearch-Dropdown": {
    ps: { base: 4, md: 8 },
    pe: { base: 2, md: 4 },
    maxH: {
      base: "calc(100vh - 75px - var(--docsearch-footer-height) - 2 * var(--inset))",
      md: "calc(100vh - 16rem)",
    },
    overflowY: { base: "scroll", md: "auto" },
  },

  ".DocSearch-Hit-source": {
    color: "body.base",
    lineHeight: 6,
    pb: 0.5,
  },

  ".DocSearch-Hit": {
    pb: 0,
    a: {
      "--docsearch-hit-shadow": "none",
      borderRadius: 0,
      borderBottom: "1px",
      borderColor: "disabled",
      bg: "none",
      py: 3,
    },
    '&[aria-selected="true"] a': {
      "--docsearch-hit-active-color": "colors.background.base",
      bg: "primary.highContrast",
      _dark: { bg: "primary.hover" },
      boxShadow: `4px 4px 0 0 var(--x3-colors-primary-light)`,
      borderColor: "transparent",
    },
  },

  // A page and the sections under it read as one group
  ".DocSearch-Hit:has(+ .DocSearch-Hit--Child) a": {
    borderColor: "transparent",
  },

  ".DocSearch-Hit-content-wrapper": {
    whiteSpace: "normal",
  },

  ".DocSearch-Hit-title": {
    fontSize: "md",
    fontWeight: "semibold",
    lineHeight: "short",
  },

  ".DocSearch-Hit-path": {
    display: "-webkit-box",
    WebkitBoxOrient: "vertical",
    WebkitLineClamp: 3,
    fontSize: "sm",
    lineHeight: "short",
    mt: 1,
    overflow: "hidden",
  },

  '.DocSearch-Hit[aria-selected="false"] .DocSearch-Hit-path': {
    color: "body.medium",
  },

  ".DocSearch-Hit-icon": {
    color: "body.base",
  },

  ".DocSearch-Hit-Select-Icon:focus, .DocSearch-Hit-Select-Icon:hover": {
    color: "switchBackground",
  },

  ".DocSearch-Footer": {
    "--docsearch-footer-height": "space.10",
    "--docsearch-logo-color": "colors.body.light",
    "--docsearch-footer-shadow": "none",
    bg: "primary.lowContrast",
    borderTop: "2px",
    borderColor: "primary.base",
  },

  ".DocSearch-Commands": {
    gap: 4,
    li: {
      margin: 0,
    },
  },

  ".DocSearch-Label": {
    color: "body.base",
    textTransform: "lowercase",
  },

  ".DocSearch-Commands-Key": {
    bg: "background.base",
    border: "1px",
    borderColor: "primary.base",
    color: "primary.base",
    boxShadow: "none",
    boxSize: 4,
    padding: 0,
    display: "grid",
    placeItems: "center",
    borderRadius: "base",
  },

  // Results come from our own index, so crediting Algolia would be wrong
  ".DocSearch-Logo": { display: "none" },

  "@media (max-width: 768px)": {
    ".DocSearch-Modal": {
      "--inset": "space.4",
      borderRadius: "base",
      inset: "var(--inset)",
      maxWidth: "calc(100vw - 2 * var(--inset))",
      maxHeight: "calc(100vh - 2 * var(--inset))",
      overflow: "hidden",
      position: "fixed",
    },
  },
})
