import { ACCOUNTS, TRANSACTIONS, type Account, type Transaction } from "./data";

/**
 * Ponto único de leitura dos dados financeiros.
 * Etapa 1: snapshot local embutido. Etapa 2 (não ativada): trocar por uma
 * implementação que chama uma função de servidor, com segredos só no servidor.
 */
export interface FinanceSource {
  kind: "snapshot-local" | "integracao-ativa";
  accounts(): Account[];
  transactions(): Transaction[];
}

export const financeSource: FinanceSource = {
  kind: "snapshot-local",
  accounts: () => ACCOUNTS,
  transactions: () => TRANSACTIONS,
};
