import { join } from "path"

import { useEffect, useState } from "react"

import type { Author, Commit, FileContributorsState } from "@/lib/types"

import {
  CONTENT_DIR,
  GITHUB_COMMITS_URL,
} from "@/lib/constants"

const gitHubToken = process.env.NEXT_PUBLIC_GITHUB_TOKEN_READ_ONLY

// The repo is public, so GitHub answers without a token, at a lower rate limit.
// A token set here ends up in the site's JavaScript, where anyone can read it.
export const gitHubAuthHeaders = {
  headers: new Headers(
    gitHubToken ? { Authorization: "Token " + gitHubToken } : undefined
  ),
}

const fetchGitHubCommits = async (filePath: string): Promise<Commit[]> => {
  const url = new URL(GITHUB_COMMITS_URL)
  url.searchParams.set("path", filePath)

  try {
    const response = await fetch(url, gitHubAuthHeaders)
    if (!response.ok) throw new Error(response.statusText)
    return (await response.json()) as Commit[]
  } catch (error: unknown) {
    if (error instanceof Error) {
      console.error(filePath, error.message)
    }
    throw error
  }
}
/**
 * Client-side hook to fetch GitHub contributors for a given file
 * @param relativePath Relative path of the file being queried
 * @returns `state` comprise of { loading, data, error } where
 * data is an array of Author objects if successful
 */
export const useClientSideGitHubContributors = (
  relativePath: string
): FileContributorsState => {
  const [state, setState] = useState<FileContributorsState>({ loading: true })
  useEffect(() => {
    ;(async () => {
      const filePath = join(CONTENT_DIR, relativePath, "index.md")

      try {
        const commits = await fetchGitHubCommits(filePath)

        console.log(commits);

        const authorSet = new Set<string>()

        ;[...commits]
        .filter(({ author }) => author)
        .forEach(({ author, commit }) => {
          const entry: Author = {
            name: commit.author.name,
            email: commit.author.email,
            avatarUrl: author.avatar_url,
            user: {
              login: author.login,
              url: author.html_url,
            },
          }
          // Unique authors only
          authorSet.add(JSON.stringify(entry))
        })
        const authors = Array.from(authorSet).map(
          JSON.parse as (entry: string) => Author
        )

        setState({
          loading: false,
          data: authors,
        })
      } catch (error: unknown) {
        setState({ loading: false, error })
      }
    })()
  }, [relativePath])
  return state
}