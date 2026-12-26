import type { PostHog } from "posthog-js"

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

export const isOptedOut = (): boolean =>
  localStorage.getItem(OPT_OUT_KEY) === "true"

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
        // purpose, and never record screens or every click
        autocapture: false,
        disable_session_recording: true,
        disable_surveys: true,
        before_send: (event) => {
          if (event) {
            event.properties.site_language = document.documentElement.lang
          }
          return event
        },
      })
      return posthog
    })
    .catch((error) => {
      console.error("Analytics failed to load:", error)
      return null
    })
}

export const setOptedOut = (optedOut: boolean): void => {
  localStorage.setItem(OPT_OUT_KEY, String(optedOut))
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
