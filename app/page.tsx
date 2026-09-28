import { Generator } from "@/components/Generator";

export default async function Home({ searchParams }: PageProps<"/">) {
  const { u } = await searchParams;
  return <Generator initialUser={typeof u === "string" ? u : undefined} />;
}
