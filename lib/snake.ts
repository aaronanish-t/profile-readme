/**
 * The contribution snake is drawn by Platane/snk running as a GitHub Action in the
 * profile repo, which publishes SVGs to an `output` branch. The README only points
 * at those files, so the generator has to hand over the workflow too.
 */

export const SNAKE_WORKFLOW_PATH = ".github/workflows/snake.yml";

const raw = (login: string, file: string) =>
  `https://raw.githubusercontent.com/${login}/${login}/output/${file}`;

export const snakeUrl = (login: string) => raw(login, "github-snake.svg");

function themed(login: string, light: string, dark: string, alt: string): string {
  return `  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="${raw(login, dark)}" />
    <source media="(prefers-color-scheme: light)" srcset="${raw(login, light)}" />
    <img alt="${alt}" src="${raw(login, light)}" />
  </picture>`;
}

export function snakeMarkdown(login: string, withCount: boolean): string {
  const parts = [];
  if (withCount) parts.push(themed(login, "contributions.svg", "contributions-dark.svg", "Contributions this year"));
  parts.push(themed(login, "github-snake.svg", "github-snake-dark.svg", "Contribution snake"));
  return `<p align="center">\n${parts.join("\n  <br />\n")}\n</p>`;
}

// The count step reads this year's total over GraphQL and writes it as a one-line SVG
// in GitHub's light and dark text colors, next to the snake files.
const COUNT_STEP = `
      - name: Generate contribution count
        env:
          GH_TOKEN: \${{ secrets.GITHUB_TOKEN }}
          LOGIN: \${{ github.repository_owner }}
        run: |
          sudo chown -R "$(id -u)" dist # snk writes dist/ as root
          year=$(date -u +%Y)
          count=$(gh api graphql \\
            -f query='query($login:String!,$from:DateTime!){user(login:$login){contributionsCollection(from:$from){contributionCalendar{totalContributions}}}}' \\
            -F login="$LOGIN" -F from="\${year}-01-01T00:00:00Z" \\
            -q '.data.user.contributionsCollection.contributionCalendar.totalContributions')
          write_svg() {
            printf '<svg xmlns="http://www.w3.org/2000/svg" width="880" height="32" viewBox="0 0 880 32"><text x="440" y="22" text-anchor="middle" font-family="-apple-system,BlinkMacSystemFont,Segoe UI,Noto Sans,Helvetica,Arial,sans-serif" font-size="16" fill="%s">%s contributions in %s</text></svg>\\n' "$2" "$count" "$year" > "dist/$1"
          }
          write_svg contributions.svg '#1f2328'
          write_svg contributions-dark.svg '#f0f6fc'
`;

export function snakeWorkflow(withCount: boolean): string {
  return `name: Generate snake

on:
  schedule:
    - cron: "0 0 * * *" # daily at midnight UTC
  workflow_dispatch:
  push:
    branches: [main]

permissions:
  contents: write

jobs:
  generate:
    runs-on: ubuntu-latest
    timeout-minutes: 5
    steps:
      - uses: Platane/snk@v3
        with:
          github_user_name: \${{ github.repository_owner }}
          outputs: |
            dist/github-snake.svg
            dist/github-snake-dark.svg?palette=github-dark
${withCount ? COUNT_STEP : ""}
      - uses: crazy-max/ghaction-github-pages@v4
        with:
          target_branch: output
          build_dir: dist
        env:
          GITHUB_TOKEN: \${{ secrets.GITHUB_TOKEN }}
`;
}
