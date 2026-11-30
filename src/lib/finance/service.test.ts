import { describe, expect, it } from "vitest";
import { accounts, transactions } from "./data";
import { answerLocally, balanceTotals, filterTransactions, money, totals } from "./service";
describe("exact educational sample", () => {
  it("uses four accounts and five transactions", () => {
    expect(accounts).toHaveLength(4);
    expect(transactions).toHaveLength(5);
  });
  it("keeps 300 available cash separate from 5430 debt and 4980 credit", () => {
    expect(balanceTotals()).toEqual({
      currentCash: 320,
      availableCash: 300,
      debt: 5430,
      creditAvailable: 4980,
    });
  });
  it("preserves USD formatting and missing values", () => {
    expect(money(110)).toBe("US$ 110,00");
    expect(money(null)).toBe("Não informado");
    expect(money(-0)).toBe("US$ 0,00");
    expect(money(-0.001)).toBe("US$ 0,00");
    expect(totals(transactions).inflow).toBe(0);
    expect(answerLocally("Resumo dos meus gastos").text).not.toContain("-0,00");
  });
  it("separates 2078.50 debt payments from 1506.33 other outflows", () => {
    const t = totals(transactions);
    expect(t.outflow).toBeCloseTo(3584.83);
    expect(t.debtPayments).toBe(2078.5);
    expect(t.consumption).toBeCloseTo(1506.33);
  });
  it("counts negative values as inflows and excludes pending from confirmed totals", () => {
    const template = transactions[0];
    if (!template) throw new Error("Missing sample");
    const t = totals([
      { ...template, amount: -100 },
      { ...template, amount: 50, pending: true },
    ]);
    expect(t.inflow).toBe(100);
    expect(t.outflow).toBe(0);
    expect(t.pendingOutflow).toBe(50);
  });
  it("does not classify transfers as consumption", () => {
    const template = transactions[0];
    if (!template) throw new Error("Missing sample");
    expect(totals([{ ...template, category: "Transferências", amount: 100 }]).consumption).toBe(0);
  });
  it("returns the 500 food transaction without inventing more records", () => {
    const r = answerLocally("Quanto gastei com alimentação?");
    expect(r.records.map((t) => t.description)).toEqual(["KFC"]);
    expect(totals(r.records).outflow).toBe(500);
    expect(r.count).toBe(1);
  });
  it("filters account and inclusive dates", () => {
    expect(
      filterTransactions(transactions, {
        accountId: "checking",
        start: "2026-11-23",
        end: "2026-11-23",
      }).map((t) => t.amount),
    ).toEqual([6.33]);
  });
  it("has no transactions on reference date", () => {
    expect(answerLocally("transações de hoje").records).toHaveLength(0);
  });
  it("returns all five latest records ordered by date", () => {
    expect(answerLocally("Ver minhas últimas transações").records.map((t) => t.date)).toEqual([
      "2026-11-25",
      "2026-11-23",
      "2026-11-20",
      "2026-11-19",
      "2026-11-19",
    ]);
  });
});
