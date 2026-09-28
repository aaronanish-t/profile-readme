import { z } from "zod";
import type { Profile } from "./types";

export const USERNAME_RE = /^[a-z\d](?:[a-z\d]|-(?=[a-z\d])){0,38}$/i;

const userSchema = z.object({
  login: z.string(),
  name: z.string().nullable(),
  bio: z.string().nullable(),
  avatar_url: z.string(),
  company: z.string().nullable(),
  location: z.string().nullable(),
  blog: z.string().nullable(),
  email: z.string().nullable(),
  twitter_username: z.string().nullable().optional(),
  followers: z.number(),
  public_repos: z.number(),
});

const repoSchema = z.object({
  name: z.string(),
  description: z.string().nullable(),
  html_url: z.string(),
  homepage: z.string().nullable(),
  language: z.string().nullable(),
  topics: z.array(z.string()).optional(),
  stargazers_count: z.number(),
  forks_count: z.number(),
  size: z.number(),
  fork: z.boolean(),
  archived: z.boolean(),
  pushed_at: z.string().nullable(),
});

export class GitHubError extends Error {
  constructor(
    message: string,
    public status: number,
  ) {
    super(message);
  }
}

async function gh(path: string): Promise<unknown> {
  const headers: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "User-Agent": "profile-readme",
    "X-GitHub-Api-Version": "2022-11-28",
  };
  if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;

  const res = await fetch(`https://api.github.com${path}`, { headers, next: { revalidate: 600 } });
  if (res.status === 404) throw new GitHubError("No GitHub user with that name.", 404);
  if (res.status === 403 || res.status === 429) {
    throw new GitHubError("GitHub's rate limit was hit. Try again in a few minutes.", 429);
  }
  if (!res.ok) throw new GitHubError(`GitHub returned ${res.status}.`, 502);
  return res.json();
}

export async function fetchProfile(username: string): Promise<Profile> {
  if (!USERNAME_RE.test(username)) throw new GitHubError("That isn't a valid GitHub username.", 400);
  const [rawUser, rawRepos] = await Promise.all([
    gh(`/users/${username}`),
    gh(`/users/${username}/repos?per_page=100&sort=pushed&type=owner`),
  ]);
  const user = userSchema.parse(rawUser);
  const repos = z.array(repoSchema).parse(rawRepos);

  return {
    login: user.login,
    name: user.name,
    bio: user.bio,
    avatarUrl: user.avatar_url,
    company: user.company,
    location: user.location,
    blog: user.blog || null,
    email: user.email,
    twitter: user.twitter_username ?? null,
    followers: user.followers,
    publicRepos: user.public_repos,
    repos: repos.map((r) => ({
      name: r.name,
      description: r.description,
      url: r.html_url,
      homepage: r.homepage || null,
      language: r.language,
      topics: r.topics ?? [],
      stars: r.stargazers_count,
      forks: r.forks_count,
      size: r.size,
      fork: r.fork,
      archived: r.archived,
      pushedAt: r.pushed_at ?? "",
    })),
  };
}
