import React, { Fragment } from "react"
import { Badge } from "@chakra-ui/react"

// Represent string as 32-bit integer
const hashCode = (string) => {
  let hash = 0
  for (const char of string) {
    const code = char.charCodeAt(0)
    hash = (hash << 5) - hash + code
    hash |= 0
  }
  return Math.abs(hash)
}

// Theme variables from Theme.js
const colors = ["tag1", "tag2", "tag3"] as const

export interface IProps {
  tags: Array<string>
}

const TutorialTags: React.FC<IProps> = ({ tags }) => {
  return (
    <>
      {tags.map((tag, idx) => {
        const tagColorIdx = hashCode(tag) % colors.length
        const tagColor = colors[tagColorIdx]
        return (
          // The space keeps neighbouring tags apart in search results
          <Fragment key={idx}>
            <Badge me={2} mb={2} background={tagColor}>
              {tag}
            </Badge>{" "}
          </Fragment>
        )
      })}
    </>
  )
}

export default TutorialTags
