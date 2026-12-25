// Turns the output of `next build` into a folder of plain files (`out/`) that
// Cloudflare serves as static assets. `output: "export"` can't do this because
// it doesn't support the built-in locale routing this site uses.
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync } from "fs"
import { createRequire } from "module"
import { dirname, extname, join, relative } from "path"

import sharp from "sharp"

const require = createRequire(import.meta.url)
const { PHASE_PRODUCTION_BUILD } = require("next/constants")
const nextConfig = require("../../next.config.js")(PHASE_PRODUCTION_BUILD, {
  defaultConfig: {},
})

const OUT = "out"
const PAGES = ".next/server/pages"
const DEFAULT_LOCALE = nextConfig.i18n.defaultLocale
const LOCALES = nextConfig.i18n.locales
const buildId = readFileSync(".next/BUILD_ID", "utf8").trim()

const toPosix = (path) => path.replaceAll("\\", "/")
const listFiles = (dir) =>
  readdirSync(dir, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => toPosix(relative(dir, join(entry.parentPath, entry.name))))

const copy = (from, to) => {
  mkdirSync(dirname(to), { recursive: true })
  cpSync(from, to)
}

rmSync(OUT, { recursive: true, force: true })
cpSync("public", OUT, { recursive: true })
cpSync(".next/static", join(OUT, "_next/static"), { recursive: true })

// Pages: the default locale lives at the root, the others under /<locale>.
// Each page's JSON is what next/link loads on in-site navigation.
let pageCount = 0
for (const file of listFiles(PAGES)) {
  const extension = extname(file)
  const route = file.slice(0, -extension.length)
  if (!LOCALES.includes(route.split("/")[0])) continue

  if (extension === ".json") {
    copy(join(PAGES, file), join(OUT, "_next/data", buildId, file))
  } else if (extension === ".html") {
    const publicRoute =
      route === DEFAULT_LOCALE
        ? "index"
        : route.startsWith(`${DEFAULT_LOCALE}/`)
          ? route.slice(DEFAULT_LOCALE.length + 1)
          : route
    copy(join(PAGES, file), join(OUT, `${publicRoute}.html`))
    pageCount++
  }
}

// A route the build left for a server to render would silently 404 here.
const manifest = JSON.parse(readFileSync(join(PAGES, "../pages-manifest.json"), "utf8"))
const serverRoutes = Object.entries(manifest)
  .filter(([route, file]) => file.endsWith(".js") && !/^\/(_app|_document|_error)$/.test(route))
  .map(([route]) => route)
const prerendered = JSON.parse(readFileSync(".next/prerender-manifest.json", "utf8"))
const unserved = serverRoutes.filter(
  (route) =>
    prerendered.dynamicRoutes[route]?.fallback !== false &&
    !LOCALES.every((locale) =>
      existsSync(join(PAGES, locale, route === "/" ? "../" + locale + ".html" : `${route}.html`))
    )
)
if (unserved.length) {
  throw new Error(`These routes need a server and can't be hosted as files: ${unserved.join(", ")}`)
}

// Images: every width next/image can ask for, at the paths imageLoader.ts returns.
const { deviceSizes, imageSizes } = nextConfig.images
const widths = [...imageSizes, ...deviceSizes]
const images = listFiles(OUT).filter((file) => /\.(png|jpe?g|webp|avif)$/i.test(file))
let imageCount = 0
for (const image of images) {
  const input = readFileSync(join(OUT, image))
  await Promise.all(
    widths.map(async (width) => {
      const target = join(OUT, "_img", String(width), `${image}.webp`)
      mkdirSync(dirname(target), { recursive: true })
      await sharp(input)
        .rotate()
        .resize({ width, withoutEnlargement: true })
        .webp({ quality: 75 })
        .toFile(target)
      imageCount++
    })
  )
}

console.log(`${OUT}/: ${pageCount} pages, ${imageCount} resized images from ${images.length} originals`)
