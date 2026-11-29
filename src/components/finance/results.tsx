import { useState } from "react";
import {
  CreditCard,
  Wallet,
  Landmark,
  Plane,
  Car,
  Utensils,
  ArrowDownLeft,
  ReceiptText,
} from "lucide-react";
import { accounts, type Transaction } from "@/lib/finance/data";
import {
  money,
  dateLabel,
  totals,
  filterTransactions,
  type FinanceReply,
} from "@/lib/finance/service";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
export function AccountResults({
  balances = false,
  accountIds,
}: {
  balances?: boolean;
  accountIds?: string[];
}) {
  return (
    <div className="result-grid">
      {accounts
        .filter((a) => !accountIds || accountIds.includes(a.id))
        .map((a) => (
          <article className="account-card" key={a.id}>
            <div className="flex items-center justify-between text-lavender-foreground">
              {a.type === "credit" ? <CreditCard size={19} /> : <Landmark size={19} />}
              <span className="text-[10px] text-muted-foreground">USD</span>
            </div>
            <h3>{a.name}</h3>
            <p className="m-0 text-[10px] text-muted-foreground">
              {a.type === "checking"
                ? "Conta corrente"
                : a.type === "saving"
                  ? "Poupança"
                  : "Cartão de crédito"}
            </p>
            {balances && (
              <dl>
                <dt>{a.type === "credit" ? "Dívida" : "Saldo atual"}</dt>
                <dd>{money(a.current)}</dd>
                <dt>Dinheiro disponível</dt>
                <dd>{money(a.available)}</dd>
                {a.type === "credit" && (
                  <>
                    <dt>Crédito disponível</dt>
                    <dd>{money(a.creditAvailable)}</dd>
                    <dt>Limite total</dt>
                    <dd>Não informado</dd>
                  </>
                )}
              </dl>
            )}
          </article>
        ))}
    </div>
  );
}
const icons: Record<string, typeof Wallet> = {
  Viagens: Plane,
  Transporte: Car,
  "Alimentação e bebidas": Utensils,
  "Pagamentos de dívida": CreditCard,
};
function TransactionRows({ records }: { records: Transaction[] }) {
  return (
    <div className="transaction-list">
      {records.length ? (
        records.map((t) => {
          const Icon = icons[t.category] ?? ReceiptText;
          return (
            <div className="transaction-row" key={t.id}>
              <div className="transaction-icon">
                <Icon size={16} />
              </div>
              <div className="transaction-copy">
                <strong>{t.description}</strong>
                <small>
                  {dateLabel(t.date)} · {t.category}
                </small>
                <small>
                  {accounts.find((a) => a.id === t.accountId)?.name} ·{" "}
                  {t.pending ? "Pendente" : "Confirmada"}
                </small>
              </div>
              <span className="transaction-amount">{money(t.amount)}</span>
            </div>
          );
        })
      ) : (
        <p className="py-4 text-xs text-muted-foreground">
          Nenhum registro corresponde aos filtros nesta amostra.
        </p>
      )}
    </div>
  );
}
export function ReplyResults({ reply }: { reply: FinanceReply }) {
  const [accountId, setAccountId] = useState("all");
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");
  const records = filterTransactions(reply.records, {
    ...(accountId === "all" ? {} : { accountId }),
    ...(start ? { start } : {}),
    ...(end ? { end } : {}),
  });
  const categories = [...new Set(records.map((t) => t.category))]
    .map((category) => ({
      category,
      value: totals(records.filter((t) => t.category === category)).outflow,
    }))
    .sort((a, b) => b.value - a.value);
  return (
    <>
      {(reply.view === "accounts" || reply.view === "balances") && (
        <AccountResults
          balances={reply.view === "balances"}
          {...(reply.accountIds ? { accountIds: reply.accountIds } : {})}
        />
      )}
      {reply.view === "transactions" && (
        <>
          <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-3">
            <Select value={accountId} onValueChange={setAccountId}>
              <SelectTrigger aria-label="Filtrar por conta" className="text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todas as contas</SelectItem>
                {accounts.map((a) => (
                  <SelectItem key={a.id} value={a.id}>
                    {a.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Input
              type="date"
              aria-label="Data inicial"
              value={start}
              onChange={(e) => setStart(e.target.value)}
              className="text-xs"
            />
            <Input
              type="date"
              aria-label="Data final"
              value={end}
              onChange={(e) => setEnd(e.target.value)}
              className="text-xs"
            />
          </div>
          <TransactionRows records={records} />
        </>
      )}
      {reply.view === "summary" && (
        <div className="mt-4 rounded-lg border border-border bg-card p-4">
          <div className="flex items-center gap-2 text-xs font-semibold">
            <ArrowDownLeft size={16} /> Saídas por categoria
          </div>
          {categories.map((c) => (
            <div className="category-row" key={c.category}>
              <span>{c.category}</span>
              <strong className="font-medium">{money(c.value)}</strong>
              <div className="category-track">
                <progress
                  value={c.value}
                  max={Math.max(...categories.map((x) => x.value), 1)}
                  aria-label={c.category}
                />
              </div>
            </div>
          ))}
        </div>
      )}
      <div className="result-footnote">
        {reply.view === "transactions"
          ? `${start ? dateLabel(start) : reply.period}${end ? ` até ${dateLabel(end)}` : ""} · ${records.length} registros analisados`
          : `${reply.period} · ${reply.count} ${reply.view === "accounts" || reply.view === "balances" ? "contas" : "registros"} analisados`}
        <br />
        Fonte: amostra local fictícia da Plaid Sandbox · Sem atualização em tempo real.
      </div>
    </>
  );
}
