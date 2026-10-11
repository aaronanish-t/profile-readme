"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import { featurableRepos, rankRepos } from "@/lib/defaults";
import { SNAKE_WORKFLOW_PATH, snakeUrl, snakeWorkflow } from "@/lib/snake";
import { detectTech, TECH } from "@/lib/tech";
import {
  SECTION_LABELS,
  STATS_THEMES,
  type Profile,
  type ReadmeOptions,
  type SectionId,
  type StatsTheme,
} from "@/lib/types";

type Props = {
  profile: Profile;
  options: ReadmeOptions;
  onChange: (next: ReadmeOptions) => void;
};

export function Editor({ profile, options, onChange }: Props) {
  const [open, setOpen] = useState<SectionId | null>("header");
  const set = <K extends keyof ReadmeOptions>(key: K, value: Partial<ReadmeOptions[K]>) =>
    onChange({ ...options, [key]: { ...(options[key] as object), ...value } });

  const move = (index: number, delta: -1 | 1) => {
    const sections = [...options.sections];
    const target = index + delta;
    if (target < 0 || target >= sections.length) return;
    [sections[index], sections[target]] = [sections[target], sections[index]];
    onChange({ ...options, sections });
  };
  const toggle = (id: SectionId) =>
    onChange({
      ...options,
      sections: options.sections.map((s) => (s.id === id ? { ...s, enabled: !s.enabled } : s)),
    });

  const body: Record<SectionId, ReactNode> = {
    header: <HeaderFields options={options} set={set} />,
    about: <AboutFields options={options} set={set} />,
    socials: <SocialFields options={options} set={set} />,
    tech: <TechFields profile={profile} options={options} set={set} />,
    projects: <ProjectFields profile={profile} options={options} set={set} />,
    stats: <StatsFields options={options} set={set} />,
  };

  return (
    <div className="flex flex-col gap-2">
      {options.sections.map((s, i) => {
        const isOpen = open === s.id;
        return (
          <section
            key={s.id}
            className={`rounded-lg border bg-panel transition-colors ${isOpen ? "border-accent/60" : "border-line"}`}
          >
            <div className="flex items-center gap-2 px-3 py-2">
              <input
                type="checkbox"
                checked={s.enabled}
                onChange={() => toggle(s.id)}
                aria-label={`Include ${SECTION_LABELS[s.id]}`}
                className="size-4 accent-[var(--accent)]"
              />
              <button
                type="button"
                onClick={() => setOpen(isOpen ? null : s.id)}
                aria-expanded={isOpen}
                className={`flex-1 py-1 text-left text-sm font-medium ${s.enabled ? "" : "text-muted line-through"}`}
              >
                {SECTION_LABELS[s.id]}
              </button>
              <IconButton label="Move up" disabled={i === 0} onClick={() => move(i, -1)}>
                ↑
              </IconButton>
              <IconButton label="Move down" disabled={i === options.sections.length - 1} onClick={() => move(i, 1)}>
                ↓
              </IconButton>
              <span aria-hidden className={`w-4 text-center text-muted transition-transform ${isOpen ? "rotate-90" : ""}`}>
                ›
              </span>
            </div>
            {isOpen && <div className="flex flex-col gap-3 border-t border-line-muted px-3 py-3">{body[s.id]}</div>}
          </section>
        );
      })}
    </div>
  );
}

type SetFn = <K extends keyof ReadmeOptions>(key: K, value: Partial<ReadmeOptions[K]>) => void;

function HeaderFields({ options, set }: { options: ReadmeOptions; set: SetFn }) {
  const h = options.header;
  return (
    <>
      <Text label="Name" value={h.name} onChange={(name) => set("header", { name })} placeholder="Aaron" />
      <Text
        label="Headline"
        value={h.headline}
        onChange={(headline) => set("header", { headline })}
        placeholder="CS student building full-stack apps and ML projects"
      />
      <Check label="Center the header" checked={h.centered} onChange={(centered) => set("header", { centered })} />
      <Check label="Animated typing line" checked={h.typing} onChange={(typing) => set("header", { typing })} />
      {h.typing && (
        <Area
          label="Typing lines (one per line)"
          value={h.typingLines.join("\n")}
          onChange={(v) => set("header", { typingLines: v.split("\n") })}
          rows={3}
        />
      )}
    </>
  );
}

function AboutFields({ options, set }: { options: ReadmeOptions; set: SetFn }) {
  const a = options.about;
  return (
    <>
      <Area
        label="Intro"
        value={a.intro}
        onChange={(intro) => set("about", { intro })}
        placeholder="A couple of sentences about you. Markdown works."
        rows={3}
      />
      <Text label="🔭 Currently working on" value={a.working} onChange={(working) => set("about", { working })} />
      <Text label="🌱 Currently learning" value={a.learning} onChange={(learning) => set("about", { learning })} />
      <Text
        label="👯 Looking to collaborate on"
        value={a.collaborate}
        onChange={(collaborate) => set("about", { collaborate })}
      />
      <Text label="💬 Ask me about" value={a.askMe} onChange={(askMe) => set("about", { askMe })} />
      <Text label="⚡ Fun fact" value={a.funFact} onChange={(funFact) => set("about", { funFact })} />
    </>
  );
}

function SocialFields({ options, set }: { options: ReadmeOptions; set: SetFn }) {
  const s = options.socials;
  return (
    <>
      <Text label="LinkedIn" value={s.linkedin} onChange={(linkedin) => set("socials", { linkedin })} placeholder="handle or URL" />
      <Text label="X / Twitter" value={s.x} onChange={(x) => set("socials", { x })} placeholder="handle or URL" />
      <Text label="LeetCode" value={s.leetcode} onChange={(leetcode) => set("socials", { leetcode })} placeholder="handle or URL" />
      <Text label="Website" value={s.website} onChange={(website) => set("socials", { website })} placeholder="example.com" />
      <Text label="Email" value={s.email} onChange={(email) => set("socials", { email })} placeholder="you@example.com" />
    </>
  );
}

function TechFields({ profile, options, set }: { profile: Profile; options: ReadmeOptions; set: SetFn }) {
  const detected = useMemo(() => new Set(detectTech(profile.repos)), [profile]);
  const selected = options.tech.selected;
  // Techs found in the user's repos come first so the likely picks are at the top.
  const ordered = useMemo(
    () => [...TECH].sort((a, b) => Number(detected.has(b.id)) - Number(detected.has(a.id))),
    [detected],
  );
  const flip = (id: string) =>
    set("tech", { selected: selected.includes(id) ? selected.filter((x) => x !== id) : [...selected, id] });

  return (
    <>
      <Segmented
        label="Style"
        value={options.tech.style}
        options={[
          ["badges", "Badges"],
          ["icons", "Icons"],
        ]}
        onChange={(style) => set("tech", { style })}
      />
      <p className="text-xs text-muted">
        <span className="mr-1 inline-block size-1.5 rounded-full bg-accent align-middle" /> found in your repos · shown in
        the order you pick them
      </p>
      <div className="flex flex-wrap gap-1.5">
        {ordered.map((t) => {
          const on = selected.includes(t.id);
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => flip(t.id)}
              aria-pressed={on}
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs transition-colors ${
                on ? "border-accent bg-accent-soft text-fg" : "border-line text-muted hover:text-fg"
              }`}
            >
              {detected.has(t.id) && <span className="size-1.5 rounded-full bg-accent" />}
              {t.label}
            </button>
          );
        })}
      </div>
    </>
  );
}

function ProjectFields({ profile, options, set }: { profile: Profile; options: ReadmeOptions; set: SetFn }) {
  const repos = useMemo(() => rankRepos(featurableRepos(profile)), [profile]);
  const selected = options.projects.selected;
  const flip = (name: string) =>
    set("projects", {
      selected: selected.includes(name) ? selected.filter((x) => x !== name) : [...selected, name],
    });

  if (!repos.length) return <p className="text-sm text-muted">No public repos of your own to feature yet.</p>;
  return (
    <>
      <Segmented
        label="Style"
        value={options.projects.style}
        options={[
          ["list", "List"],
          ["cards", "Pinned cards"],
        ]}
        onChange={(style) => set("projects", { style })}
      />
      <ul className="flex max-h-72 flex-col overflow-y-auto rounded-md border border-line-muted">
        {repos.map((r) => (
          <li key={r.name} className="border-b border-line-muted last:border-b-0">
            <label className="flex cursor-pointer items-start gap-2 px-2.5 py-2 hover:bg-accent-soft/50">
              <input
                type="checkbox"
                checked={selected.includes(r.name)}
                onChange={() => flip(r.name)}
                className="mt-1 size-4 accent-[var(--accent)]"
              />
              <span className="min-w-0 flex-1">
                <span className="flex items-baseline gap-2">
                  <span className="truncate text-sm font-medium">{r.name}</span>
                  <span className="shrink-0 text-xs text-muted">
                    {[r.language, r.stars ? `★ ${r.stars}` : null].filter(Boolean).join(" · ")}
                  </span>
                </span>
                {r.description && <span className="line-clamp-1 block text-xs text-muted">{r.description}</span>}
              </span>
            </label>
          </li>
        ))}
      </ul>
    </>
  );
}

function StatsFields({ options, set }: { options: ReadmeOptions; set: SetFn }) {
  const s = options.stats;
  return (
    <>
      <Check label="Stats card" checked={s.card} onChange={(card) => set("stats", { card })} />
      <Check label="Top languages" checked={s.topLangs} onChange={(topLangs) => set("stats", { topLangs })} />
      <Check label="Contribution streak" checked={s.streak} onChange={(streak) => set("stats", { streak })} />
      <Check label="Profile views counter" checked={s.visitors} onChange={(visitors) => set("stats", { visitors })} />
      <Check label="Contribution snake" checked={s.snake} onChange={(snake) => set("stats", { snake })} />
      {s.snake && (
        <div className="ml-6 flex flex-col gap-3">
          <Check
            label="Show this year's contribution count above it"
            checked={s.snakeCount}
            onChange={(snakeCount) => set("stats", { snakeCount })}
          />
          <SnakeSetup key={options.login} login={options.login} withCount={s.snakeCount} />
        </div>
      )}
      <label className="flex flex-col gap-1 text-xs font-medium text-muted">
        Card theme
        <select
          value={s.theme}
          onChange={(e) => set("stats", { theme: e.target.value as StatsTheme })}
          className="rounded-md border border-line bg-panel px-2.5 py-1.5 text-sm text-fg"
        >
          {STATS_THEMES.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
      </label>
    </>
  );
}

type SnakeStatus = "checking" | "found" | "missing";

/** The snake is drawn by a GitHub Action in the profile repo, so check whether it exists yet and hand over the workflow. */
function SnakeSetup({ login, withCount }: { login: string; withCount: boolean }) {
  const [status, setStatus] = useState<SnakeStatus>("checking");
  const [copied, setCopied] = useState(false);
  const workflow = snakeWorkflow(withCount);

  useEffect(() => {
    fetch(snakeUrl(login), { method: "HEAD", cache: "no-store" }).then(
      (res) => setStatus(res.ok ? "found" : "missing"),
      () => setStatus("missing"),
    );
  }, [login]);

  async function copy() {
    await navigator.clipboard.writeText(workflow);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  function download() {
    const url = URL.createObjectURL(new Blob([workflow], { type: "text/yaml" }));
    Object.assign(document.createElement("a"), { href: url, download: "snake.yml" }).click();
    URL.revokeObjectURL(url);
  }

  const code = "rounded bg-code px-1 font-mono text-[11px] text-fg";
  return (
    <div className="flex flex-col gap-2 rounded-md border border-line-muted p-3 text-xs text-muted">
      {status === "found" ? (
        <p className="text-fg">
          <span className="text-accent">✓</span> Your snake is already published from{" "}
          <code className={code}>{login}/{login}</code>. Update the workflow only if you changed the count option.
        </p>
      ) : (
        <p>
          {status === "checking" ? "Checking your profile repo…" : "No snake found in your profile repo yet."} It&apos;s
          drawn by a GitHub Action, so it needs a one-time setup:
        </p>
      )}
      <ol className="list-decimal space-y-1 pl-4">
        <li>
          In <code className={code}>{login}/{login}</code>, add this file as <code className={code}>{SNAKE_WORKFLOW_PATH}</code>.
        </li>
        <li>
          Open the repo&apos;s <b className="font-medium text-fg">Actions</b> tab, pick <b className="font-medium text-fg">Generate snake</b>{" "}
          and click <b className="font-medium text-fg">Run workflow</b>. After that it refreshes every day.
        </li>
      </ol>
      <div className="flex gap-2">
        <button type="button" onClick={copy} className="rounded-md bg-accent px-2.5 py-1 font-medium text-white">
          {copied ? "Copied" : "Copy workflow"}
        </button>
        <button type="button" onClick={download} className="rounded-md border border-line px-2.5 py-1 text-fg hover:bg-accent-soft">
          Download snake.yml
        </button>
        <a
          href={`https://github.com/${login}/${login}/new/main?filename=${encodeURIComponent(SNAKE_WORKFLOW_PATH)}`}
          target="_blank"
          rel="noreferrer"
          className="self-center text-accent hover:underline"
        >
          Create it on GitHub ↗
        </a>
      </div>
    </div>
  );
}

const inputClass =
  "rounded-md border border-line bg-panel px-2.5 py-1.5 text-sm font-normal text-fg placeholder:text-muted/70 focus:border-accent focus:outline-none";

function Text(p: { label: string; value: string; onChange: (v: string) => void; placeholder?: string }) {
  return (
    <label className="flex flex-col gap-1 text-xs font-medium text-muted">
      {p.label}
      <input value={p.value} onChange={(e) => p.onChange(e.target.value)} placeholder={p.placeholder} className={inputClass} />
    </label>
  );
}

function Area(p: { label: string; value: string; onChange: (v: string) => void; placeholder?: string; rows: number }) {
  return (
    <label className="flex flex-col gap-1 text-xs font-medium text-muted">
      {p.label}
      <textarea
        value={p.value}
        onChange={(e) => p.onChange(e.target.value)}
        placeholder={p.placeholder}
        rows={p.rows}
        className={`${inputClass} resize-y`}
      />
    </label>
  );
}

function Check(p: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex cursor-pointer items-center gap-2 text-sm">
      <input
        type="checkbox"
        checked={p.checked}
        onChange={(e) => p.onChange(e.target.checked)}
        className="size-4 accent-[var(--accent)]"
      />
      {p.label}
    </label>
  );
}

function Segmented<T extends string>(p: {
  label: string;
  value: T;
  options: [T, string][];
  onChange: (v: T) => void;
}) {
  return (
    <div className="flex items-center gap-3">
      <span className="text-xs font-medium text-muted">{p.label}</span>
      <div role="radiogroup" aria-label={p.label} className="inline-flex rounded-md border border-line p-0.5">
        {p.options.map(([value, label]) => (
          <button
            key={value}
            type="button"
            role="radio"
            aria-checked={p.value === value}
            onClick={() => p.onChange(value)}
            className={`rounded px-2.5 py-1 text-xs ${p.value === value ? "bg-accent-soft font-medium text-fg" : "text-muted"}`}
          >
            {label}
          </button>
        ))}
      </div>
    </div>
  );
}

function IconButton(p: { label: string; disabled?: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-label={p.label}
      title={p.label}
      disabled={p.disabled}
      onClick={p.onClick}
      className="grid size-6 place-items-center rounded text-sm text-muted hover:bg-accent-soft hover:text-fg disabled:opacity-30 disabled:hover:bg-transparent"
    >
      {p.children}
    </button>
  );
}
