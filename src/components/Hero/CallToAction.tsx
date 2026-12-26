import type { ReactNode } from "react"

import { Button, type ButtonProps } from "@/components/Buttons"

import { type AnalyticsEvent, trackCustomEvent } from "@/lib/utils/analytics"

export type CallToActionProps = Omit<ButtonProps, "children" | "content"> & {
  content: ReactNode
  trackingEvent: AnalyticsEvent
}

export function CallToAction({
  content,
  trackingEvent,
  key: index,
  ...props
}: CallToActionProps) {
  const handleClick = () => trackCustomEvent(trackingEvent)

  const buttonProps: ButtonProps = {
    variant: index === 0 ? "solid" : "outline",
    isSecondary: index !== 0,
    flex: { base: 1, md: "initial" },
  }

  return (
    <Button onClick={handleClick} {...buttonProps} {...props}>
      {content}
    </Button>
  )
}
