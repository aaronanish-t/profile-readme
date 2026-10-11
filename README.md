# profile-readme

Build the README that sits at the top of your GitHub profile. Enter a username and it fills in your bio, socials, tech stack and best repos from GitHub. Then you edit anything, reorder the sections, watch a live preview and copy the markdown.

## What it does

- **Reads your real profile.** Your name, bio, X handle, website (it recognizes a LinkedIn URL there), and your public repos.
- **Detects your tech stack** from your own repos' languages and topics, ordered by how often each one shows up. Forks don't count. You can switch between shields.io badges and skillicons.dev icons.
- **Picks featured projects**: your own non-archived repos, ranked by stars and then by most recent push. You can show them as a list or as repo cards.
- **Draws its own stats cards.** The stats, most-used-languages and repo cards are SVGs served by this app from `/api/card/*`, so your profile doesn't break when a third-party card service goes down. The contribution streak comes from streak-stats.demolab.com, which uses the same theme names.
- **Contribution snake** (optional). The snake eating your contribution graph, plus a "N contributions this year" line above it. It's drawn by a GitHub Action ([Platane/snk](https://github.com/Platane/snk)) in your profile repo, so the editor gives you the workflow file, checks whether your snake is already published, and the README points at the SVGs the Action publishes to an `output` branch.
- **Saves your edits** in the browser, one draft per username. **Reset** starts over from GitHub.
- **Shareable links**: `/?u=octocat` opens straight into that profile.

## Running it

```bash
npm install
npm run dev
```

Anonymous GitHub API calls are limited to 60 an hour per IP, and each profile load or card render uses two. Set a token to raise that to 5,000:

```bash
# .env.local
GITHUB_TOKEN=github_pat_...            # fine-grained token, no scopes needed for public data
NEXT_PUBLIC_SITE_URL=https://your-deployment.example.com
```

`NEXT_PUBLIC_SITE_URL` is the address card images point at in the generated markdown. It defaults to the address you opened the app on, which is wrong when that's `localhost`: GitHub can't reach your machine. The app shows a warning when that's the case.

## Putting it on your profile

1. Create a public repo named exactly the same as your username (`octocat/octocat`).
2. Copy the markdown, or download `README.md`, and commit it to that repo.
3. It shows at the top of `github.com/<you>`.

## Layout

| Path | What's there |
| --- | --- |
| `lib/github.ts` | Fetches and validates a user and their repos from the GitHub REST API |
| `lib/tech.ts` | Tech catalog (badge colors, logos, skillicons ids) and stack detection |
| `lib/defaults.ts` | First draft of the options from a profile |
| `lib/generate.ts` | Options → markdown. Pure, and escapes everything that comes from GitHub |
| `lib/cards.ts` | SVG stats, languages and repo cards |
| `lib/snake.ts` | Contribution snake markdown and the GitHub Action that draws it |
| `app/api/github/[username]` | Profile JSON for the editor |
| `app/api/card/[kind]` | `stats`, `langs` and `repo` card images |
| `components/` | Editor, live preview (sanitized, GitHub-style) and the page shell |

```bash
npm test
```
