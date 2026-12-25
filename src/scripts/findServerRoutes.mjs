// Lists everything in a `next build` output that needs a running server, and so
// would break or silently go stale when the site is hosted as plain files.
import { existsSync, readFileSync } from "fs"
import { join } from "path"

const readJson = (path) => JSON.parse(readFileSync(path, "utf8"))

export const findServerRoutes = (nextDir, locales) => {
  const pagesDir = join(nextDir, "server/pages")
  const pages = readJson(join(nextDir, "server/pages-manifest.json"))
  const { routes, dynamicRoutes } = readJson(
    join(nextDir, "prerender-manifest.json")
  )
  const { middleware } = readJson(
    join(nextDir, "server/middleware-manifest.json")
  )

  const hasFile = (route, locale) =>
    existsSync(
      join(
        pagesDir,
        route === "/" ? `${locale}.html` : `${locale}${route}.html`
      )
    )

  return [
    ...Object.keys(pages)
      .filter((route) => pages[route].endsWith(".js"))
      .filter((route) => !["/_app", "/_document", "/_error"].includes(route))
      .filter((route) => !(route in dynamicRoutes))
      .filter((route) => !locales.every((locale) => hasFile(route, locale)))
      .map((route) => `${route} (rendered per request)`),
    ...Object.keys(dynamicRoutes)
      .filter((route) => dynamicRoutes[route].fallback !== false)
      .map((route) => `${route} (fallback)`),
    ...Object.keys(routes)
      .filter((route) => routes[route].initialRevalidateSeconds !== false)
      .map((route) => `${route} (revalidate)`),
    ...Object.keys(middleware).map((route) => `${route} (middleware)`),
  ]
}
