export type Account = {
  id: string;
  name: string;
  type: "checking" | "saving" | "credit";
  currency: "USD";
  current: number;
  available: number | null;
  creditAvailable: number | null;
};
export type Transaction = {
  id: string;
  date: string;
  description: string;
  amount: number;
  accountId: string;
  category: string;
  pending: boolean;
};
export const accounts: Account[] = [
  {
    id: "checking",
    name: "Plaid Checking",
    type: "checking",
    currency: "USD",
    current: 110,
    available: 100,
    creditAvailable: null,
  },
  {
    id: "saving",
    name: "Plaid Saving",
    type: "saving",
    currency: "USD",
    current: 210,
    available: 200,
    creditAvailable: null,
  },
  {
    id: "credit",
    name: "Plaid Credit Card",
    type: "credit",
    currency: "USD",
    current: 410,
    available: null,
    creditAvailable: null,
  },
  {
    id: "business",
    name: "Plaid Business Credit Card",
    type: "credit",
    currency: "USD",
    current: 5020,
    available: null,
    creditAvailable: 4980,
  },
];
export const transactions: Transaction[] = [
  {
    id: "t1",
    date: "2026-11-25",
    description: "United Airlines",
    amount: 500,
    accountId: "credit",
    category: "Viagens",
    pending: false,
  },
  {
    id: "t2",
    date: "2026-11-23",
    description: "Uber 072515 SF**POOL**",
    amount: 6.33,
    accountId: "checking",
    category: "Transporte",
    pending: false,
  },
  {
    id: "t3",
    date: "2026-11-20",
    description: "Tectra Inc",
    amount: 500,
    accountId: "credit",
    category: "Outros",
    pending: false,
  },
  {
    id: "t4",
    date: "2026-11-19",
    description: "AUTOMATIC PAYMENT - THANK",
    amount: 2078.5,
    accountId: "credit",
    category: "Pagamentos de dívida",
    pending: false,
  },
  {
    id: "t5",
    date: "2026-11-19",
    description: "KFC",
    amount: 500,
    accountId: "credit",
    category: "Alimentação e bebidas",
    pending: false,
  },
];
export const REFERENCE_DATE = "29/11/2026";
export const GREETING =
  "Olá, tudo bem? Eu sou o Caio, seu assistente pessoal da Caellum. Estou aqui para ajudar com suas contas, saldos e gastos. O que você gostaria de entender sobre suas finanças hoje?";
