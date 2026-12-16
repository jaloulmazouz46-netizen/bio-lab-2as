import LessonsView from "@/components/lessons/LessonsView";

export default async function LessonsPage({ searchParams }: { searchParams: Promise<{ view?: string; tab?: string }> }) {
  const { view, tab } = await searchParams;
  return <LessonsView initialView={view === "atlas" ? "atlas" : "lessons"} initialAtlasTab={tab === "synapse" ? "synapse" : "neuron"} />;
}
