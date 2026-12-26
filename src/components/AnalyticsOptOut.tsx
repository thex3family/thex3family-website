import { useEffect, useState } from "react"
import { Checkbox, Flex } from "@chakra-ui/react"

import Text from "@/components/OldText"

import { isOptedOut as readOptedOut, setOptedOut } from "@/lib/utils/analytics"

const AnalyticsOptOut = () => {
  const [loading, setLoading] = useState<boolean>(true)
  const [isOptedOut, setIsOptedOut] = useState<boolean>(false)

  useEffect(() => {
    setIsOptedOut(readOptedOut())
    setLoading(false)
  }, [])

  const handleCheckbox = ({
    target: { checked },
  }: React.ChangeEvent<HTMLInputElement>): void => {
    // The box is ticked while the visitor is opted in
    setIsOptedOut(!checked)
    setOptedOut(!checked)
  }
  return (
    <Flex
      border="1px solid"
      borderColor="border"
      bgColor="background.base"
      borderRadius="base"
      p={6}
      direction="column"
      mb={4}
      mt={8}
      align="flex-start"
      justify="space-between"
    >
      <Text color="fail">
        You can opt out of being tracked by PostHog and prevent the website from
        analysing the actions you take using the website. This will prevent us
        from learning from your actions and creating a better website experience
        for you and other users.
      </Text>
      {loading ? (
        "Loading preferences..."
      ) : (
        <Checkbox
          id="analytics"
          isChecked={!isOptedOut}
          onChange={handleCheckbox}
          me={2}
        >
          {isOptedOut
            ? "You are opted out. Check this box to opt-in."
            : "You are not opted out. Uncheck this box to opt-out."}
        </Checkbox>
      )}
    </Flex>
  )
}

export default AnalyticsOptOut
