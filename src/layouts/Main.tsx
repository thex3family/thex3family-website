import { useRouter } from "next/router"
import { useTranslation } from "next-i18next"
import { FaGithub } from "react-icons/fa"
import { MdExpandMore } from "react-icons/md"
import {
  Box,
  Flex,
  type FlexProps,
  Icon,
  List,
  ListItem,
  SimpleGrid,
  Text,
  useToken} from "@chakra-ui/react"

import type { ChildOnlyProp, Lang } from "@/lib/types"
import type { MainFrontmatter,MdPageContent } from "@/lib/interfaces"

import BasicActionCard from "@/components/ActionCard/BasicActionCard"
import RichActionCard from "@/components/ActionCard/RichActionCard"
import Breadcrumbs from "@/components/Breadcrumbs"
import type { List as ButtonDropdownList } from "@/components/ButtonDropdown"
import { ButtonLink } from "@/components/Buttons"
import ExpandableCard from "@/components/ExpandableCard"
import FeedbackCard from "@/components/FeedbackCard"
import { Image } from "@/components/Image"
import InfoBanner from "@/components/InfoBanner"
import JobBoard from "@/components/JobBoard"
import LeftNavBar from "@/components/LeftNavBar"
import { BaseLink } from "@/components/Link"
import {
  ContentContainer,
  MobileButton,
  MobileButtonDropdown,
  Page
} from "@/components/MdComponents"
import OldHeading from "@/components/OldHeading"

import { getEditPath } from "@/lib/utils/editPath"
import { getSummaryPoints } from "@/lib/utils/getSummaryPoints"
import { getLocaleTimestamp } from "@/lib/utils/time"

import { MAIN_CONTENT_ID } from "@/lib/constants"

const CardGrid = (props: ChildOnlyProp) => (
  <SimpleGrid columns={{ base: 1, sm: 2, md: 3 }} spacing={8} {...props} />
)

// const Page = (props: FlexProps) => <MdPage sx={{}} {...props} />

export const Title = (props: ChildOnlyProp) => (
  <OldHeading
    as="h1"
    fontSize="2.5rem"
    fontWeight="bold"
    lineHeight={1.4}
    mt={0}
    {...props}
  />
)

export const SummaryPoint = (props: ChildOnlyProp) => (
  <ListItem color="text300" mb={0} {...props} />
)

export const Container = (props: ChildOnlyProp) => (
  <Box position="relative" w="full" {...props} />
)

export const HeroContainer = (props: ChildOnlyProp) => (
  <Flex
    justify="flex-end"
    direction={{ base: "column-reverse", lg: "row" }}
    bg="mainGradient"
    boxShadow="inset 0px -1px 0px rgba(0, 0, 0, 0.1)"
    h={{ base: "full" }}
    w="full"
    overflow="hidden"
    {...props}
  />
)

export const MoreContent = (props: ChildOnlyProp & { to: string }) => (
  <Flex
    hideBelow="lg"
    as={BaseLink}
    bg="ednBackground"
    justify="center"
    p={4}
    w="full"
    _hover={{
      bg: "background.base",
    }}
    {...props}
  />
)

export const TitleCard = (props: ChildOnlyProp) => {
  const cardBoxShadow = useToken("colors", "cardBoxShadow")

  return (
    <Flex
      direction="column"
      justify="flex-start"
      position={{ base: "relative", lg: "absolute" }}
      bg={{ base: "ednBackground", lg: "background.base" }}
      border="1px"
      borderColor="border"
      borderRadius="sm"
      boxShadow={{ lg: cardBoxShadow }}
      maxW={{ base: "full", lg: "640px" }}
      p={8}
      top={{ lg: 24 }}
      insetInlineStart={{ lg: 24 }}
      zIndex={10}
      {...props}
    />
  )
}

export const LastUpdated = (props: ChildOnlyProp) => (
  <Text
    color="text200"
    fontStyle="italic"
    pt={4}
    mb={0}
    borderTop="1px"
    borderColor="border"
    {...props}
  />
)

// Main layout components
export const mainComponents = {
  CardGrid,
  JobBoard,
  BasicActionCard,
  RichActionCard,
  ExpandableCard,
  InfoBanner
}

interface IProps
  extends ChildOnlyProp,
  Pick<MdPageContent, "slug" | "tocItems" | "lastUpdatedDate"> {
  frontmatter: MainFrontmatter
}
export const MainLayout: React.FC<IProps> = ({
  children,
  frontmatter,
  slug,
  tocItems,
  lastUpdatedDate,
}) => {
  const { asPath: relativePath } = useRouter()
  const { t } = useTranslation("common")
  const { locale } = useRouter()

  const summaryPoints = getSummaryPoints(frontmatter)

  const absoluteEditPath = getEditPath(relativePath)

  // Assign different styling, default
  let root = "default"
  if (slug.includes("make-positive-impact")) {
    root = "make-positive-impact"
  }
  if (slug.includes("understand-yourself")) {
    root = "understand-yourself"
  }
  if (slug.includes("for")) {
    root = "for"
  }
  if (slug.includes("live-your-best-life")) {
    root = "live-your-best-life"
  }

  let dropdownLinks: ButtonDropdownList | null = null;
  if (root === "make-positive-impact") {
    dropdownLinks = {
      text: t("make-positive-impact-title"),
      ariaLabel: t("make-positive-impact-menu"),
      items: [
        {
          text: t("make-positive-impact-secondary-title"),
          to: "/make-positive-impact",
          trackingEvent: {
            eventCategory: "make positive impact menu",
            eventAction: "click",
            eventName: "make-positive-impact",
          },
        },
        {
          text: t("contribute-title"),
          to: "/make-positive-impact/contribute/",
          trackingEvent: {
            eventCategory: "make positive impact menu",
            eventAction: "click",
            eventName: "contribute",
          },
        },
        {
          text: t("collaborate-title"),
          to: "/make-positive-impact/collaborate/",
          trackingEvent: {
            eventCategory: "make positive impact menu",
            eventAction: "click",
            eventName: "collaborate",
          },
        },
        {
          text: t("co-create-title"),
          to: "/make-positive-impact/co-create/",
          trackingEvent: {
            eventCategory: "make positive impact menu",
            eventAction: "click",
            eventName: "co-create",
          },
        },
      ],
    };
  }
  if (root === "understand-yourself") {
    dropdownLinks = {
      text: t("understand-yourself-title"),
      ariaLabel: t("understand-yourself-menu"),
      items: [
        {
          text: t("understand-yourself-secondary-title"),
          to: "/understand-yourself/",
        },
        {
          text: t("better-life-framework-title"),
          to: "/understand-yourself/better-life-framework/",
        },
        {
          text: t("4a-model-of-understanding-title"),
          to: "/understand-yourself/4a-model-of-understanding/",
        },
        {
          text: t("evolution-of-wants-title"),
          to: "/understand-yourself/evolution-of-wants/",
        },
        {
          text: t("test-your-understanding-title"),
          to: "/understand-yourself/quizzes/",
        }
      ],
    }
  }
  if (root === "for") {
    dropdownLinks = {
      text: t("for-title"),
      ariaLabel: t("for-menu"),
      items: [
        {
          text: t("for-title"),
          to: "/for/",
        },
        {
          text: t("students-title"),
          to: "/for/students",
        },
        {
          text: t("creatives-title"),
          to: "/for/creatives",
        },
        {
          text: t("retirees-title"),
          to: "/for/retirees",
        },
      ],
    }
  }
  if (root === "live-your-best-life") {
    dropdownLinks = {
      text: t("live-your-best-life-title"),
      ariaLabel: t("live-your-best-life-menu"),
      items: [
        {
          text: t("live-your-best-life-secondary-title"),
          to: "/live-your-best-life/",
        },
        {
          text: t("about-us-secondary-title"),
          to: "/live-your-best-life/about-us",
        },
      ],
    }
  }

  const lgBreakpoint = useToken("breakpoints", "lg")

  return (
    <Container>
      <HeroContainer>
        <TitleCard>
          <Breadcrumbs slug={slug} startDepth={0} mt={2} mb="8" />
          <Title>{frontmatter.title}</Title>
          <Box>
            <List listStyleType="disc">
              {summaryPoints.map((point, idx) => (
                <SummaryPoint key={idx}>{point}</SummaryPoint>
              ))}
            </List>
          </Box>
          <LastUpdated>
            {t("common:page-last-updated")}:{" "}
            {getLocaleTimestamp(locale as Lang, lastUpdatedDate!)}
          </LastUpdated>
        </TitleCard>
        {frontmatter.image && (
          <Image
            src={frontmatter.image}
            // blurDataURL={frontmatter.blurDataURL}
            alt={frontmatter.alt}
            width={816}
            height={600}
            style={{ objectFit: "cover", overflow: "visible" }}
            priority
            flex={{ base: "1 1 100%", lg: "none" }}
            alignSelf={{ base: "center", md: "flex-end" }}
            maxH={{
              base: "340px",
              lg: "full",
            }}
          />
        )}
      </HeroContainer>
      <MoreContent to={"#" + MAIN_CONTENT_ID}>
        <Icon as={MdExpandMore} fontSize="2xl" color="secondary" />
      </MoreContent>
      <Page>
        {/* TODO: Switch to `above="lg"` after completion of Chakra Migration */}
        <LeftNavBar
          editPath={absoluteEditPath}
          hideBelow={lgBreakpoint}
          dropdownLinks={dropdownLinks}
          tocItems={tocItems}
          maxDepth={frontmatter.sidebarDepth!}
        />
        <ContentContainer>
          {children}
          <FeedbackCard />
        </ContentContainer>
        <MobileButton>
          <Flex align="center" gap={2} w="full">
            {dropdownLinks && <MobileButtonDropdown list={dropdownLinks} flex="1" />}
            <ButtonLink
              leftIcon={<Icon as={FaGithub} />}
              href={absoluteEditPath}
              variant="outline"
            >
              Edit
            </ButtonLink>
          </Flex>
        </MobileButton>
      </Page>
    </Container>
  )
}
