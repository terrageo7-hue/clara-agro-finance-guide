import { createFileRoute } from "@tanstack/react-router";
import { ChatApp } from "@/components/chat/ChatApp";

const description =
  "Converse com a Clara para entender contas, saldos e gastos antes de uma compra de insumos. Demonstração com dados fictícios.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "ContaClara Agro · Demonstração com dados fictícios" },
      { name: "description", content: description },
      { property: "og:title", content: "ContaClara Agro" },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Index,
});

function Index() {
  return <ChatApp />;
}
