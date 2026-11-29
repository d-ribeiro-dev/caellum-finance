import { createFileRoute } from "@tanstack/react-router";
import { FinanceApp } from "@/components/finance/finance-app";
export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Caellum Finance — Converse com suas finanças" },
      {
        name: "description",
        content:
          "Consulte contas, saldos e transações com Caio em uma demonstração educacional com dados fictícios.",
      },
      { property: "og:title", content: "Caellum Finance — Inteligência que agrega valor." },
      {
        property: "og:description",
        content:
          "Entenda suas contas e gastos em linguagem simples. Demonstração com dados locais fictícios.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => <FinanceApp />,
});
