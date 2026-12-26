import Button, { type ButtonProps } from "@/components/Buttons/Button"
import { BaseLink, type LinkProps } from "@/components/Link"

import { type AnalyticsEvent, trackCustomEvent } from "@/lib/utils/analytics"

export type ButtonLinkProps = LinkProps &
  Omit<ButtonProps, "toId" | "onClick"> & {
    customEventOptions?: AnalyticsEvent
  }

const ButtonLink = ({ customEventOptions, ...props }: ButtonLinkProps) => {
  const handleClick = () => {
    customEventOptions && trackCustomEvent(customEventOptions)
  }
  return (
    <Button as={BaseLink} activeStyle={{}} {...props} onClick={handleClick} />
  )
}

export default ButtonLink
