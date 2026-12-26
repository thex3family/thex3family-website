<div align="center" style="margin-top: 1em; margin-bottom: 3em;">
  <a href="https://the.x3.family"><img alt="thex3family logo" src="./public/assets/main-logo(white).png" alt="the.x3.family" width="125"></a>
</div>


<hr style="margin-top: 3em; margin-bottom: 3em;">

This is the repository for [the.x3.family](https://the.x3.family) website, a resource for the Co-x3 Family Foundation. Our mission is to _“To equip students, creatives, and retirees with knowledge to level up every day, tools to put their learning into action, and a community to never struggle alone."_ - read more about what this means [here](https://the.x3.family/live-your-best-life/about-us).

[the.x3.family](https://the.x3.family) is being improved and changed over time through the contributions of community members who submit content, give feedback, or volunteer their time to manage its evolution. 

If you’re interested in supporting us, find out [how to contribute](https://the.x3.family/make-positive-impact/contribute/). We also host online spaces to have meaningful conversations – come share your ideas or just say hi over [in our community](https://our.x3.family/).

## How To Contribute

Contributions of any kind are welcome! We follow the [all-contributors](https://allcontributors.org/docs/en/overview) specification, which means we recognize contributors to an open-source project in a way that rewards every contribution, not just code.

### 1. Submit An Issue

- Create a [new issue](https://github.com/thex3family/thex3family-website/issues/new/choose).
- Comment on the issue (if you'd like to be assigned to it) - that way [our team can assign the issue to you](https://github.blog/2019-06-25-assign-issues-to-issue-commenters/).

More information on the issue creation process, and expectations around creating issues can be [found here](docs/github-issue-triage-process.md).

### 2. Fork The Repository (repo)

- If you're not sure, here's how to [fork the repo](https://help.github.com/en/articles/fork-a-repo).

### 3. Set Up Your Local Environment

If you're ready to contribute and create your PR, it will help to set up a [local environment](https://code.visualstudio.com/docs/sourcecontrol/intro-to-git) so you can see your changes. 

### 4. Make Awesome Changes!

1. Create new branch for your changes (download [Git](https://git-scm.com/downloads) if you haven't already)

```sh
git checkout -b new_branch_name
```

2. Start developing (download [Yarn](https://classic.yarnpkg.com/lang/en/docs/install) if you don't have it already)

```sh
yarn dev
```

3. Commit and prepare for pull request (PR). In your PR commit message, reference the issue it resolves (see [how to link a commit message to an issue using a keyword](https://docs.github.com/en/free-pro-team@latest/github/managing-your-work-on-github/linking-a-pull-request-to-an-issue#linking-a-pull-request-to-an-issue-using-a-keyword)).

```sh
git commit -m "brief description of changes [Fixes #1234]"
```

4. Push to your GitHub account

```sh
git push
```

### 5. Submit Your PR

- After your changes are committed to your GitHub fork, submit a pull request (PR) to the `dev` branch of the `thex3family/thex3family-website` repo
- In your PR description, reference the issue it resolves (see [linking a pull request to an issue using a keyword](https://docs.github.com/en/free-pro-team@latest/github/managing-your-work-on-github/linking-a-pull-request-to-an-issue#linking-a-pull-request-to-an-issue-using-a-keyword))
  - ex. `Updates out of date content [Fixes #1234]`
- Run `yarn build`, then `yarn preview:cloudflare`, and confirm your change looks and works as expected
- Why not say hi and draw attention to your PR in [our community](https://our.x3.family/)?

### 7. Wait for review

- The website team reviews every PR
- Acceptable PRs will be approved & merged into the `dev` branch

### 8. Release

- Merging to `dev` puts the change live on the.x3.family in about 15 minutes (see [Hosting](#hosting))
- You can [view the history of releases](https://github.com/thex3family/thex3family-website/releases), which include PR highlights

## Hosting

The site runs on Cloudflare Workers as plain files. Requests for files are free and unlimited, so crawler traffic can't take the site down.

- `yarn build` prerenders every page, then `src/scripts/buildStaticSite.mjs` lays the result out in `out/`: pages, the JSON that in-site navigation loads, and every image size `next/image` can ask for.
- **Nothing runs on a server.** API routes, `getServerSideProps`, `revalidate`, `fallback` pages and middleware won't work, and the build fails if it finds one. Redirects and headers in `next.config.js` are ignored; use the files below. Data has to be ready at build time, like the job board's (`src/scripts/generateJobsData.mjs`).
- **Search** is [Pagefind](https://pagefind.app). `yarn build` ends by indexing the text inside `MainArticle` on every page (except `aside`, `nav`, `thead` and anything marked `data-pagefind-ignore`), one index per language, and the search window (`src/components/Search/`) reads it in the visitor's browser. Search doesn't work in `yarn dev`, because there is no index.
- **Analytics** is PostHog (`src/lib/utils/analytics.ts`), set up to be anonymous: no cookies, no screen recording, no automatic click capture. It only runs on the.x3.family and its Cloudflare previews. Report something new with `trackEvent`, and never send what a visitor typed.
- `worker/index.mjs` is the only code that runs. It handles `/` and sends a first-time visitor to their browser's language.
- Headers and redirects live in `public/_headers` and `public/_redirects`.

### Deploying

`.github/workflows/deploy.yml` builds every pull request, and deploys on each push to `dev` and once a day. The daily run refreshes the community events, which are fetched during the build. If a build fails, nothing is deployed and the live site stays as it was.

It reads `GOOGLE_API_KEY`, `GOOGLE_CALENDAR_ID`, `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` from the `production` environment in the repository's settings, which only `dev` can use. GitHub pauses the daily run after 60 days without a commit; turn it back on in the Actions tab.

To deploy by hand, sign in once with `npx wrangler login`, put the values from `.env.example` in `.env.production.local` (never commit it), then run `yarn build` and `yarn deploy` from an up-to-date `dev`. To undo a deploy, run `npx wrangler rollback`.

## Languages And Translations

The site is available in English (`en`, the default), Simplified Chinese (`zh`), Japanese (`ja`) and Spanish (`es`). Each language lives under its own URL prefix (`/zh/...`, `/ja/...`, `/es/...`); English has no prefix. The language picker in the nav keeps the reader on the same page and remembers the choice in the `NEXT_LOCALE` cookie.

- **Interface text** (nav, buttons, page sections) lives in `src/intl/<locale>/<namespace>.json`. Every locale has the same keys as `src/intl/en/`. When you add or change an English string, add it to the other locales too; a missing key falls back to English.
- **Page content** (markdown) lives in `public/content/<path>/index.md`. A translated page goes in `public/content/translations/<locale>/<path>/index.md` with the same frontmatter and `lang: <locale>`. Until a translation exists, the page shows the English text with a "help us translate" notice.
- **Adding a language**: add an entry to `i18n.config.json`, copy `src/intl/en/` to `src/intl/<locale>/` and translate it.
- Links inside the site go through `BaseLink` (`src/components/Link.tsx`) or `localizePath` (`src/lib/utils/url.ts`), which add the locale prefix so prerendered pages link within the reader's language.
- **Search engines**: every page lists its languages as `hreflang` alternates. A markdown page lists only the languages it has a translation for, and a locale URL that shows English fallback text points its canonical at the English page (`src/lib/utils/seo.ts`).
- **Dates** are formatted for the reader's language with `getLocaleTimestamp` (`src/lib/utils/time.ts`). Don't write a date into a string.

### How a translation gets in

1. **Draft.** A person or an AI writes the translation in a branch: the JSON strings, a page under `public/content/translations/<locale>/`, or both. Reuse the terms the locale already uses in `src/intl/<locale>/common.json` (the nav and the page should say the same thing).
2. **Check.** Run `yarn translations:check`. It fails on a missing or extra key, a changed `{{placeholder}}` or HTML tag, a page with no English original, frontmatter keys that differ from English, or a wrong `lang`. The **Translations** workflow runs it on every pull request that touches translations.
3. **Native review.** Before merging, someone fluent in the language reads the page in a local preview of the pull request (`yarn build`, then `yarn preview:cloudflare`, at `/<locale>/...`) for meaning, tone and consistent terms. AI drafts always get this step. Note in the pull request who reviewed it.
4. **Merge.** Once checked and reviewed, it goes out with the next deploy of `dev`.

Readers who spot wording that is wrong or unnatural can file a **Translation Problem** issue, which asks for the page, the current wording and a suggestion.

<hr style="margin-top: 3em; margin-bottom: 3em;">

Shield: [![CC BY-NC-SA 4.0][cc-by-nc-sa-shield]][cc-by-nc-sa]

Co-x3 content, original material and additions in this repository are licensed under a
[Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International License][cc-by-nc-sa].

[![CC BY-NC-SA 4.0][cc-by-nc-sa-image]][cc-by-nc-sa]

[cc-by-nc-sa]: http://creativecommons.org/licenses/by-nc-sa/4.0/
[cc-by-nc-sa-image]: https://licensebuttons.net/l/by-nc-sa/4.0/88x31.png
[cc-by-nc-sa-shield]: https://img.shields.io/badge/License-CC%20BY--NC--SA%204.0-lightgrey.svg

Files derived from the open-source ethereum.org website remain under its MIT license. See [NOTICE.md](NOTICE.md) for what each license covers and the attribution that must stay with the code.
