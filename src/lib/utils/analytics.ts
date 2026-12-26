import type { CaptureResult, PostHog } from "posthog-js"

import { DEFAULT_LOCALE, LOCALES_CODES } from "@/lib/constants"

// A PostHog project key is public: it can only send events, not read them
const POSTHOG_KEY = "phc_teWMYSPT2o2PwguDWM84zV9Ckxc9uNdnvye5y88W5QSG"
const POSTHOG_HOST = "https://us.i.posthog.com"

// The live site, and its previews (PostHog filters those out of its reports).
// Local builds and forks send nothing.
const TRACKED_HOSTS = /(^|\.)(x3\.family|conrad\.workers\.dev)$/

// Keeps the name it had under Matomo, so nobody who opted out is opted back in
const OPT_OUT_KEY = "thex3family.matomo-opt-out"

export interface AnalyticsEvent {
  eventCategory: string
  eventAction: string
  eventName: string
  eventValue?: string
}

let client: Promise<PostHog | null> | undefined

// Storage throws in browsers that block site data. Someone who blocks it has
// nowhere to keep a choice, so they are not tracked.
export const isOptedOut = (): boolean => {
  try {
    return localStorage.getItem(OPT_OUT_KEY) === "true"
  } catch {
    return true
  }
}

// Page speed reports carry copies of the address inside nested objects
const trimAddresses = (properties: Record<string, unknown>): void => {
  for (const [key, value] of Object.entries(properties)) {
    if (typeof value === "string" && /url|referrer$/i.test(key)) {
      properties[key] = value.split(/[?#]/)[0]
    } else if (value && typeof value === "object") {
      trimAddresses(value as Record<string, unknown>)
    }
  }
}

const prepareEvent = (event: CaptureResult | null): CaptureResult | null => {
  if (!event) return null
  const { properties } = event
  const firstFolder = window.location.pathname.split("/")[1]
  properties.site_language = LOCALES_CODES.some((code) => code === firstFolder)
    ? firstFolder
    : DEFAULT_LOCALE
  // Queries and hashes can hold personal details. Campaign tags (utm_*) are
  // still counted, because PostHog keeps them as properties of their own.
  trimAddresses(properties)
  return event
}

/** Starts analytics once per visit, unless the visitor opted out. */
export const startAnalytics = (): void => {
  if (client || process.env.NODE_ENV !== "production") return
  if (!TRACKED_HOSTS.test(window.location.hostname) || isOptedOut()) return

  // Loaded on its own so it doesn't slow down the page
  client = import("posthog-js")
    .then(({ default: posthog }) => {
      posthog.init(POSTHOG_KEY, {
        api_host: POSTHOG_HOST,
        ui_host: "https://us.posthog.com",
        // Page views, including in-site navigation, and time on page
        defaults: "2025-05-24",
        // Visitors stay anonymous, and no cookie is set
        person_profiles: "identified_only",
        persistence: "localStorage",
        // Pages here cover personal topics: count what the site reports on
        // purpose, and nothing else. All set here so that a switch in PostHog's
        // own settings can't turn recording on.
        autocapture: false,
        capture_dead_clicks: false,
        capture_exceptions: false,
        capture_heatmaps: false,
        capture_performance: { web_vitals: true, network_timing: false },
        disable_conversations: true,
        disable_product_tours: true,
        disable_session_recording: true,
        disable_surveys: true,
        before_send: prepareEvent,
      })
      // PostHog remembers an opt-out by itself, so undo it for someone who
      // opted back in on a later visit
      if (posthog.has_opted_out_capturing()) {
        posthog.opt_in_capturing({ captureEventName: false })
      }
      return posthog
    })
    .catch((error) => {
      console.error("Analytics failed to load:", error)
      return null
    })
}

export const setOptedOut = (optedOut: boolean): void => {
  try {
    localStorage.setItem(OPT_OUT_KEY, String(optedOut))
  } catch {
    return
  }
  if (client) {
    client.then((posthog) =>
      optedOut
        ? posthog?.opt_out_capturing()
        : posthog?.opt_in_capturing({ captureEventName: false })
    )
  } else {
    startAnalytics()
  }
}

/** Sends one event. Name it for what the visitor did, e.g. "search result opened". */
export const trackEvent = (
  name: string,
  properties?: Record<string, string | number | boolean>
): void => {
  client?.then((posthog) => posthog?.capture(name, properties))
}

export const trackCustomEvent = ({
  eventCategory,
  eventAction,
  eventName,
  eventValue,
}: AnalyticsEvent): void => {
  trackEvent("site interaction", {
    category: eventCategory,
    action: eventAction,
    label: eventName,
    ...(eventValue !== undefined && { value: eventValue }),
  })
}
