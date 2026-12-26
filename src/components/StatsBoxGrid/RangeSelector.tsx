import { Button } from "@chakra-ui/react"

import { AnalyticsEvent, trackCustomEvent } from "@/lib/utils/analytics"

import { RANGES } from "@/lib/constants"

interface IRangeSelectorProps {
  state: string
  setState: (state: string) => void
  trackingEvent: AnalyticsEvent
}

export const RangeSelector: React.FC<IRangeSelectorProps> = ({
  state,
  setState,
  trackingEvent,
}) => (
  <div>
    {/* {RANGES.map((range, idx) => (
      <Button
        onClick={() => {
          setState(RANGES[idx])
          trackCustomEvent(trackingEvent)
        }}
        key={idx}
        color={""}
        background="background.base"
        fontFamily="monospace"
        fontSize="xl"
        padding="2px 15px"
        borderRadius="1px"
        border="1px solid"
        cursor="pointer"
        _focus={{ outline: "none" }}
        _hover={{ color: "" }}
        _active={{ color: "" }}
        _disabled={{
          cursor: "default",
          opacity: "0.7",
        }}
        size="sm"
        backgroundColor={state === RANGES[idx] ? "homeBoxPurple" : ""}
      >
        {range}
      </Button>
    ))} */}
  </div>
)
