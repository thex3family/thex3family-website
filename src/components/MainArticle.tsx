import { Box, type BoxProps } from "@chakra-ui/react"

import { MAIN_CONTENT_ID } from "@/lib/constants"

// Search indexes only what is inside `data-pagefind-body`, which leaves out the
// nav and footer
const MainArticle = (props: BoxProps) => (
  <Box
    as="article"
    id={MAIN_CONTENT_ID}
    scrollMarginTop={24}
    data-pagefind-body
    {...props}
  />
)

export default MainArticle
