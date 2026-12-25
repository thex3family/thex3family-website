// Writes the job board's data to public/data/jobs/<locale>.json.
// Runs before `next dev` and `next build`; JobBoard.tsx fetches the result.
import {
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  writeFileSync,
} from "fs"
import { createRequire } from "module"
import { join } from "path"

import matter from "gray-matter"

const locales = createRequire(import.meta.url)("../../i18n.config.json")

const CONTENT_DIR = "public/content"
const JOBS_PATH = "make-positive-impact/collaborate"
const OUTPUT_DIR = "public/data/jobs"

const getJobs = (locale) => {
  const jobsDir = join(
    CONTENT_DIR,
    locale === "en" ? "" : `translations/${locale}`,
    JOBS_PATH
  )
  if (!existsSync(jobsDir)) return []

  return readdirSync(jobsDir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map(({ name }) => {
      const { data } = matter(
        readFileSync(join(jobsDir, name, "index.md"), "utf8")
      )
      return {
        to: `/${locale}/${JOBS_PATH}/${name}`,
        title: data.title,
        emoji: data.emoji,
        location: data.location,
        compensation: data.compensation,
        isExternal: false,
      }
    })
}

mkdirSync(OUTPUT_DIR, { recursive: true })
for (const { code } of locales) {
  const jobs = getJobs(code)
  writeFileSync(join(OUTPUT_DIR, `${code}.json`), JSON.stringify(jobs))
  console.log(`jobs/${code}.json: ${jobs.length} jobs`)
}
