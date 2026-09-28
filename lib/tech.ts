import type { Repo } from "./types";

export type Tech = {
  id: string;
  label: string;
  /** Simple Icons slug, used by shields.io badges. */
  logo: string;
  color: string;
  /** skillicons.dev id, when that set has an icon for it. */
  skill?: string;
  /** GitHub language names and repo topics that mean this tech. */
  match: string[];
};

export const TECH: Tech[] = [
  { id: "javascript", label: "JavaScript", logo: "javascript", color: "F7DF1E", skill: "js", match: ["JavaScript", "javascript"] },
  { id: "typescript", label: "TypeScript", logo: "typescript", color: "3178C6", skill: "ts", match: ["TypeScript", "typescript"] },
  { id: "python", label: "Python", logo: "python", color: "3776AB", skill: "py", match: ["Python", "python", "python3"] },
  { id: "java", label: "Java", logo: "openjdk", color: "ED8B00", skill: "java", match: ["Java", "java"] },
  { id: "c", label: "C", logo: "c", color: "A8B9CC", skill: "c", match: ["C"] },
  { id: "cpp", label: "C++", logo: "cplusplus", color: "00599C", skill: "cpp", match: ["C++", "cpp"] },
  { id: "csharp", label: "C#", logo: "dotnet", color: "512BD4", skill: "cs", match: ["C#", "csharp"] },
  { id: "go", label: "Go", logo: "go", color: "00ADD8", skill: "go", match: ["Go", "golang"] },
  { id: "rust", label: "Rust", logo: "rust", color: "000000", skill: "rust", match: ["Rust", "rust"] },
  { id: "kotlin", label: "Kotlin", logo: "kotlin", color: "7F52FF", skill: "kotlin", match: ["Kotlin", "kotlin"] },
  { id: "swift", label: "Swift", logo: "swift", color: "F05138", skill: "swift", match: ["Swift", "swift"] },
  { id: "dart", label: "Dart", logo: "dart", color: "0175C2", skill: "dart", match: ["Dart", "dart"] },
  { id: "ruby", label: "Ruby", logo: "ruby", color: "CC342D", skill: "ruby", match: ["Ruby", "ruby"] },
  { id: "php", label: "PHP", logo: "php", color: "777BB4", skill: "php", match: ["PHP", "php"] },
  { id: "html", label: "HTML", logo: "html5", color: "E34F26", skill: "html", match: ["HTML", "html"] },
  { id: "css", label: "CSS", logo: "css", color: "663399", skill: "css", match: ["CSS", "SCSS", "css"] },
  { id: "bash", label: "Bash", logo: "gnubash", color: "4EAA25", skill: "bash", match: ["Shell", "bash", "shell"] },
  { id: "jupyter", label: "Jupyter", logo: "jupyter", color: "F37626", match: ["Jupyter Notebook", "jupyter", "jupyter-notebook"] },
  { id: "react", label: "React", logo: "react", color: "20232A", skill: "react", match: ["react", "reactjs", "react-native"] },
  { id: "nextjs", label: "Next.js", logo: "nextdotjs", color: "000000", skill: "nextjs", match: ["nextjs", "next-js", "next"] },
  { id: "nodejs", label: "Node.js", logo: "nodedotjs", color: "5FA04E", skill: "nodejs", match: ["nodejs", "node", "node-js"] },
  { id: "express", label: "Express", logo: "express", color: "000000", skill: "express", match: ["express", "expressjs"] },
  { id: "tailwind", label: "Tailwind CSS", logo: "tailwindcss", color: "06B6D4", skill: "tailwind", match: ["tailwindcss", "tailwind", "tailwind-css"] },
  { id: "vue", label: "Vue", logo: "vuedotjs", color: "4FC08D", skill: "vue", match: ["Vue", "vue", "vuejs"] },
  { id: "svelte", label: "Svelte", logo: "svelte", color: "FF3E00", skill: "svelte", match: ["Svelte", "svelte", "sveltekit"] },
  { id: "angular", label: "Angular", logo: "angular", color: "DD0031", skill: "angular", match: ["angular"] },
  { id: "flutter", label: "Flutter", logo: "flutter", color: "02569B", skill: "flutter", match: ["flutter"] },
  { id: "django", label: "Django", logo: "django", color: "092E20", skill: "django", match: ["django"] },
  { id: "flask", label: "Flask", logo: "flask", color: "000000", skill: "flask", match: ["flask"] },
  { id: "fastapi", label: "FastAPI", logo: "fastapi", color: "009688", skill: "fastapi", match: ["fastapi"] },
  { id: "spring", label: "Spring", logo: "spring", color: "6DB33F", skill: "spring", match: ["spring", "spring-boot", "springboot"] },
  { id: "pytorch", label: "PyTorch", logo: "pytorch", color: "EE4C2C", skill: "pytorch", match: ["pytorch", "torch"] },
  { id: "tensorflow", label: "TensorFlow", logo: "tensorflow", color: "FF6F00", skill: "tensorflow", match: ["tensorflow", "keras"] },
  { id: "numpy", label: "NumPy", logo: "numpy", color: "013243", match: ["numpy"] },
  { id: "pandas", label: "pandas", logo: "pandas", color: "150458", match: ["pandas"] },
  { id: "sklearn", label: "scikit-learn", logo: "scikitlearn", color: "F7931E", skill: "sklearn", match: ["scikit-learn", "sklearn"] },
  { id: "postgres", label: "PostgreSQL", logo: "postgresql", color: "4169E1", skill: "postgres", match: ["postgresql", "postgres"] },
  { id: "mysql", label: "MySQL", logo: "mysql", color: "4479A1", skill: "mysql", match: ["mysql"] },
  { id: "mongodb", label: "MongoDB", logo: "mongodb", color: "47A248", skill: "mongodb", match: ["mongodb", "mongo", "mongoose"] },
  { id: "redis", label: "Redis", logo: "redis", color: "FF4438", skill: "redis", match: ["redis"] },
  { id: "sqlite", label: "SQLite", logo: "sqlite", color: "003B57", skill: "sqlite", match: ["sqlite", "sqlite3"] },
  { id: "prisma", label: "Prisma", logo: "prisma", color: "2D3748", skill: "prisma", match: ["prisma"] },
  { id: "docker", label: "Docker", logo: "docker", color: "2496ED", skill: "docker", match: ["Dockerfile", "docker"] },
  { id: "kubernetes", label: "Kubernetes", logo: "kubernetes", color: "326CE5", skill: "kubernetes", match: ["kubernetes", "k8s"] },
  { id: "aws", label: "AWS", logo: "amazonwebservices", color: "232F3E", skill: "aws", match: ["aws", "amazon-web-services"] },
  { id: "gcp", label: "Google Cloud", logo: "googlecloud", color: "4285F4", skill: "gcp", match: ["gcp", "google-cloud"] },
  { id: "vercel", label: "Vercel", logo: "vercel", color: "000000", skill: "vercel", match: ["vercel"] },
  { id: "firebase", label: "Firebase", logo: "firebase", color: "DD2C00", skill: "firebase", match: ["firebase"] },
  { id: "supabase", label: "Supabase", logo: "supabase", color: "3FCF8E", skill: "supabase", match: ["supabase"] },
  { id: "graphql", label: "GraphQL", logo: "graphql", color: "E10098", skill: "graphql", match: ["graphql"] },
  { id: "git", label: "Git", logo: "git", color: "F05032", skill: "git", match: ["git"] },
  { id: "linux", label: "Linux", logo: "linux", color: "FCC624", skill: "linux", match: ["linux"] },
  { id: "figma", label: "Figma", logo: "figma", color: "F24E1E", skill: "figma", match: ["figma"] },
];

const BY_ID = new Map(TECH.map((t) => [t.id, t]));
const BY_MATCH = new Map<string, Tech>();
for (const t of TECH) for (const m of t.match) BY_MATCH.set(m.toLowerCase(), t);

export function techById(id: string): Tech | undefined {
  return BY_ID.get(id);
}

/**
 * Tech ids found in the user's own (non-fork) repos, most used first.
 * A repo counts once per tech whether it shows up as the primary language or a topic.
 */
export function detectTech(repos: Repo[]): string[] {
  const counts = new Map<string, number>();
  for (const repo of repos) {
    if (repo.fork) continue;
    const found = new Set<string>();
    for (const key of [repo.language, ...repo.topics]) {
      const tech = key ? BY_MATCH.get(key.toLowerCase()) : undefined;
      if (tech) found.add(tech.id);
    }
    for (const id of found) counts.set(id, (counts.get(id) ?? 0) + 1);
  }
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1] || TECH.indexOf(BY_ID.get(a[0])!) - TECH.indexOf(BY_ID.get(b[0])!))
    .map(([id]) => id);
}
