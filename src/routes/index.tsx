import { createFileRoute } from "@tanstack/react-router";
import { AssistantScreen } from "@/components/assistant-screen";

export const Route = createFileRoute("/")({
  component: Home,
});

function Home() {
  return <AssistantScreen />;
}
