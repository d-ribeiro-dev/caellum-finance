import { accounts, transactions, type Account, type Transaction } from "./data";
export const money = (value: number | null) =>
  value === null
    ? "Não informado"
    : `US$ ${(Math.round(value * 100) / 100 || 0).toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
export const dateLabel = (date: string) => date.split("-").reverse().join("/");
export type Filters = { start?: string; end?: string; accountId?: string };
export type FinanceReply = {
  text: string;
  view: "accounts" | "balances" | "transactions" | "summary" | "text";
  records: Transaction[];
  period: string;
  count: number;
  accountIds?: string[];
};
export interface FinanceService {
  getAccounts(): Promise<Account[]>;
  getTransactions(filters?: Filters): Promise<Transaction[]>;
  answer(question: string, history?: string[]): Promise<FinanceReply>;
}
export function filterTransactions(rows: Transaction[], filters: Filters = {}) {
  return rows
    .filter(
      (t) =>
        (!filters.start || t.date >= filters.start) &&
        (!filters.end || t.date <= filters.end) &&
        (!filters.accountId || t.accountId === filters.accountId),
    )
    .sort((a, b) => b.date.localeCompare(a.date));
}
export function totals(rows: Transaction[]) {
  const confirmed = rows.filter((t) => !t.pending);
  return {
    outflow: confirmed.filter((t) => t.amount > 0).reduce((n, t) => n + t.amount, 0),
    inflow: confirmed.filter((t) => t.amount < 0).reduce((n, t) => n - t.amount, 0),
    consumption: confirmed
      .filter(
        (t) => t.amount > 0 && !["Pagamentos de dívida", "Transferências"].includes(t.category),
      )
      .reduce((n, t) => n + t.amount, 0),
    debtPayments: confirmed
      .filter((t) => t.category === "Pagamentos de dívida")
      .reduce((n, t) => n + t.amount, 0),
    pendingOutflow: rows.filter((t) => t.pending && t.amount > 0).reduce((n, t) => n + t.amount, 0),
  };
}
export const balanceTotals = () => ({
  currentCash: accounts.filter((a) => a.type !== "credit").reduce((n, a) => n + a.current, 0),
  availableCash: accounts
    .filter((a) => a.type !== "credit")
    .reduce((n, a) => n + (a.available ?? 0), 0),
  debt: accounts.filter((a) => a.type === "credit").reduce((n, a) => n + a.current, 0),
  creditAvailable: accounts.reduce((n, a) => n + (a.creditAvailable ?? 0), 0),
});
const normalize = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
export function answerLocally(question: string, history: string[] = []): FinanceReply {
  const q = normalize(question);
  const filters: Filters = {};
  const matches = [...q.matchAll(/\b(\d{2})\/(\d{2})\/(\d{4})\b/g)].map(
    (m) => `${m[3]}-${m[2]}-${m[1]}`,
  );
  if (matches[0]) filters.start = matches[0];
  if (matches[1]) filters.end = matches[1];
  else if (matches[0]) filters.end = matches[0];
  if (/hoje/.test(q)) {
    filters.start = "2026-11-29";
    filters.end = "2026-11-29";
  }
  if (/ontem/.test(q)) {
    filters.start = "2026-11-28";
    filters.end = "2026-11-28";
  }
  if (/outubro/.test(q)) {
    filters.start = "2026-10-01";
    filters.end = "2026-10-31";
  }
  if (/dezembro/.test(q)) {
    filters.start = "2026-12-01";
    filters.end = "2026-12-31";
  }
  const account =
    accounts.find((a) => q.includes(normalize(a.name))) ??
    (/business|empresarial/.test(q)
      ? accounts.find((a) => a.id === "business")
      : /checking|corrente/.test(q)
        ? accounts.find((a) => a.id === "checking")
        : /saving|poupanca/.test(q)
          ? accounts.find((a) => a.id === "saving")
          : /cartao/.test(q)
            ? accounts.find((a) => a.id === "credit")
            : undefined);
  if (account) filters.accountId = account.id;
  let records = filterTransactions(transactions, filters);
  const period = filters.start
    ? `${dateLabel(filters.start)} a ${dateLabel(filters.end ?? filters.start)}`
    : "19/11/2026 a 25/11/2026";
  const reply = (text: string, view: FinanceReply["view"] = "text"): FinanceReply => ({
    text,
    view,
    records,
    period,
    count: records.length,
  });
  if (/pagar|transfira|transferir|contratar|empreste/.test(q))
    return reply(
      "Esta demonstração é somente de consulta. Não realizo pagamentos, transferências ou contratação de crédito. Posso mostrar suas contas, saldos ou movimentações.",
    );
  if (/saldo|disponivel|divida|limite/.test(q)) {
    if (account)
      return {
        ...reply(
          `**${account.name}** · USD\n\n${account.type === "credit" ? "Dívida" : "Saldo atual"}: **${money(account.current)}**.\n\nDinheiro disponível: **${money(account.available)}**.${account.type === "credit" ? ` Crédito disponível: **${money(account.creditAvailable)}**. Crédito não é dinheiro em conta.` : ""}`,
          "balances",
        ),
        count: 1,
        accountIds: [account.id],
        period: "Referência: 29/11/2026",
      };
    const b = balanceTotals();
    return {
      ...reply(
        `Você tem **${money(b.availableCash)} de dinheiro disponível** nas contas corrente e poupança. O saldo atual dessas contas é ${money(b.currentCash)}.\n\nAs dívidas nos cartões somam **${money(b.debt)}**. Há ${money(b.creditAvailable)} de crédito disponível informado no cartão empresarial — isso **não é dinheiro em conta**.`,
        "balances",
      ),
      count: 4,
      period: "Referência: 29/11/2026",
    };
  }
  if (/contas|tipo|moeda/.test(q) && !/transac|moviment|gastei|gasto/.test(q))
    return {
      ...reply(
        "Estas são as **4 contas da amostra**, todas em **USD**. Os cartões representam dívidas, não dinheiro disponível.",
        "accounts",
      ),
      count: 4,
      period: "Referência: 29/11/2026",
    };
  const category = /alimenta|comida|restaurante/.test(q)
    ? "Alimentação e bebidas"
    : /viage/.test(q)
      ? "Viagens"
      : /transporte|uber/.test(q)
        ? "Transporte"
        : /outros/.test(q)
          ? "Outros"
          : /pagamentos? de divida/.test(q)
            ? "Pagamentos de dívida"
        : undefined;
  if (category) {
    records = records.filter((t) => t.category === category);
    return reply(
      records.length
        ? `Em **${category}**, as saídas confirmadas somam **${money(totals(records).outflow)}**. A amostra contém ${records.length} registro(s) dessa categoria; não representa todo o seu mês.`
        : `Não há registros de **${category}** nesse período da amostra. Isso não significa que você não tenha gasto fora dela.`,
      "transactions",
    );
  }
  if (/resum|categoria|gastos|gastei|movimentac/.test(q)) {
    if (/\bcom\s+/.test(q))
      return reply(
        "Não há uma categoria identificável na amostra para esse pedido. Posso consultar Alimentação e bebidas, Transporte, Viagens, Outros e Pagamentos de dívida. Não vou atribuir um valor a uma categoria sem registros.",
      );
    const t = totals(records);
    return reply(
      records.length
        ? `As saídas confirmadas somam **${money(t.outflow)}**, com **${money(t.inflow)} de entradas**.\n\nDesse total, ${money(t.debtPayments)} são pagamentos de dívida, separados dos **${money(t.consumption)} nas demais categorias**. Não há transações pendentes nesta amostra.`
        : "Não há transações na amostra para esse período e conta. Não posso concluir que não houve movimentação fora da amostra.",
      records.length ? "summary" : "text",
    );
  }
  if (
    /transac|ultim|moviment|extrato|periodo|hoje|ontem/.test(q) ||
    (account && history.some((h) => /transa|movimenta/.test(normalize(h))))
  )
    return reply(
      records.length
        ? `Aqui estão ${records.length === 5 ? "as **5 transações mais recentes**" : `as **${records.length} transações**`} da amostra, todas confirmadas. Valores positivos são saídas; negativos são entradas.`
        : "Nenhuma transação encontrada na amostra para esse período e conta. Os dados são parciais, não um extrato completo.",
      records.length ? "transactions" : "text",
    );
  return reply(
    "Não tenho dados suficientes para responder a essa pergunta com segurança. Esta amostra tem somente **4 contas e 5 transações**. Posso consultar suas contas, separar saldos e dívidas, listar transações ou resumir gastos por categoria.",
  );
}
export const localFinanceService: FinanceService = {
  getAccounts: async () => accounts,
  getTransactions: async (filters) => filterTransactions(transactions, filters),
  answer: async (question, history = []) => answerLocally(question, history),
};
