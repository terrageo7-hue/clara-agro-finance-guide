// Snapshot local e fictício (Plaid Sandbox, normalizado fora da aplicação).
// Valores em centavos de dólar para que as somas sejam exatas.

export type GroupId = "disponivel" | "investimentos" | "dividas";

export interface Account {
  id: string;
  name: string;
  group: GroupId;
  /** Saldo atual; no grupo "dividas" é o valor devido. */
  balanceCents: number;
  /** Saldo disponível informado pela fonte (depósitos). */
  availableCents?: number;
  /** Crédito ainda disponível informado pela fonte (dívidas). */
  creditAvailableCents?: number;
}

export type CategoryId =
  | "alimentacao"
  | "viagem"
  | "pagamento_divida"
  | "transferencia"
  | "nao_classificada";

export interface Transaction {
  id: string;
  /** ISO yyyy-mm-dd */
  date: string;
  description: string;
  category: CategoryId;
  /** Sempre positivo; a direção diz se saiu ou entrou. */
  amountCents: number;
  /** Na Plaid, valor positivo é saída e negativo é entrada; aqui já traduzido. */
  direction: "saida" | "entrada";
}

export const GROUPS: Record<
  GroupId,
  { label: string; description: string; balanceLabel: string }
> = {
  disponivel: {
    label: "Disponível",
    description: "Depósitos, pelo saldo atual",
    balanceLabel: "Saldo atual",
  },
  investimentos: {
    label: "Investimentos",
    description: "Aplicações de longo prazo",
    balanceLabel: "Saldo atual",
  },
  dividas: {
    label: "Dívidas",
    description: "Saldo é o valor devido",
    balanceLabel: "Valor devido",
  },
};

export const GROUP_ORDER: GroupId[] = ["disponivel", "investimentos", "dividas"];

export const CATEGORIES: Record<CategoryId, { label: string; consumption: boolean }> = {
  nao_classificada: { label: "Não classificada", consumption: true },
  pagamento_divida: { label: "Pagamento de dívida", consumption: false },
  transferencia: { label: "Transferência", consumption: false },
  alimentacao: { label: "Alimentação", consumption: true },
  viagem: { label: "Viagem", consumption: true },
};

export const CATEGORY_ORDER: CategoryId[] = [
  "nao_classificada",
  "pagamento_divida",
  "transferencia",
  "alimentacao",
  "viagem",
];

export const ACCOUNTS: Account[] = [
  { id: "checking", name: "Plaid Checking", group: "disponivel", balanceCents: 11000, availableCents: 10000 },
  { id: "saving", name: "Plaid Saving", group: "disponivel", balanceCents: 21000, availableCents: 20000 },
  { id: "cd", name: "Plaid CD", group: "disponivel", balanceCents: 100000 },
  { id: "money-market", name: "Plaid Money Market", group: "disponivel", balanceCents: 4320000, availableCents: 4320000 },
  { id: "hsa", name: "Plaid HSA", group: "disponivel", balanceCents: 600900, availableCents: 600900 },
  { id: "cash-management", name: "Plaid Cash Management", group: "disponivel", balanceCents: 1206000, availableCents: 1206000 },
  { id: "ira", name: "Plaid IRA", group: "investimentos", balanceCents: 32076 },
  { id: "401k", name: "Plaid 401k", group: "investimentos", balanceCents: 2363198 },
  { id: "credit-card", name: "Plaid Credit Card", group: "dividas", balanceCents: 41000 },
  { id: "student-loan", name: "Plaid Student Loan", group: "dividas", balanceCents: 6526200 },
  { id: "mortgage", name: "Plaid Mortgage", group: "dividas", balanceCents: 5630206 },
  { id: "auto-loan", name: "Plaid Auto Loan", group: "dividas", balanceCents: 2321133 },
  { id: "heloc", name: "Plaid Home Equity Line of Credit", group: "dividas", balanceCents: 1350050, creditAvailableCents: 4764750 },
  { id: "business-credit-card", name: "Plaid Business Credit Card", group: "dividas", balanceCents: 502000, creditAvailableCents: 498000 },
];

export const TRANSACTIONS: Transaction[] = [
  { id: "t01", date: "2026-12-23", description: "Uber 072515 SF**POOL**", category: "nao_classificada", amountCents: 633, direction: "saida" },
  { id: "t02", date: "2026-12-20", description: "Tectra Inc", category: "nao_classificada", amountCents: 50000, direction: "saida" },
  { id: "t03", date: "2026-12-16", description: "Madison Bicycle Shop", category: "nao_classificada", amountCents: 50000, direction: "saida" },
  { id: "t04", date: "2026-12-10", description: "KFC", category: "alimentacao", amountCents: 50000, direction: "saida" },
  { id: "t05", date: "2026-12-10", description: "AUTOMATIC PAYMENT - THANK", category: "pagamento_divida", amountCents: 207850, direction: "saida" },
  { id: "t06", date: "2026-12-10", description: "Uber 063015 SF**POOL**", category: "nao_classificada", amountCents: 540, direction: "saida" },
  { id: "t07", date: "2026-12-10", description: "CREDIT CARD 3333 PAYMENT", category: "pagamento_divida", amountCents: 2500, direction: "saida" },
  { id: "t08", date: "2026-12-09", description: "CD DEPOSIT INITIAL", category: "transferencia", amountCents: 100000, direction: "saida" },
  { id: "t09", date: "2026-12-09", description: "ACH Electronic CreditGUSTO PAY 123456", category: "nao_classificada", amountCents: 585000, direction: "saida" },
  { id: "t10", date: "2026-12-08", description: "United Airlines", category: "viagem", amountCents: 50000, direction: "entrada" },
  { id: "t11", date: "2026-12-08", description: "Touchstone Climbing", category: "nao_classificada", amountCents: 7850, direction: "saida" },
  { id: "t12", date: "2026-12-07", description: "Starbucks", category: "alimentacao", amountCents: 433, direction: "saida" },
  { id: "t13", date: "2026-12-07", description: "McDonald's", category: "alimentacao", amountCents: 1200, direction: "saida" },
  { id: "t14", date: "2026-12-06", description: "SparkFun", category: "nao_classificada", amountCents: 8940, direction: "saida" },
  { id: "t15", date: "2026-12-05", description: "INTRAST PYMNT", category: "nao_classificada", amountCents: 422, direction: "entrada" },
  { id: "t16", date: "2026-11-20", description: "United Airlines", category: "viagem", amountCents: 50000, direction: "saida" },
];

/** Janela pedida na coleta. */
export const WINDOW_DAYS = 90;
