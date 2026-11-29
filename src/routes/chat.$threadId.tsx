import { createFileRoute } from "@tanstack/react-router";
import { FinanceApp } from "@/components/finance/finance-app";
export const Route = createFileRoute("/chat/$threadId")({
  head: () => ({
    meta: [
      { title: "Sua conversa com Caio — Caellum Finance" },
      {
        name: "description",
        content:
          "Histórico da sua conversa com Caio sobre contas, saldos e gastos da amostra fictícia.",
      },
      { property: "og:title", content: "Sua conversa com Caio — Caellum Finance" },
      {
        property: "og:description",
        content:
          "Consultas financeiras simuladas em português, com dados fictícios da Plaid Sandbox.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ThreadPage,
});
function ThreadPage() {
  const { threadId } = Route.useParams();
  return <FinanceApp threadId={threadId} />;
}
