import {
  CATEGORIES,
  CATEGORY_ORDER,
  GROUPS,
  GROUP_ORDER,
  WINDOW_DAYS,
  type Account,
  type CategoryId,
  type GroupId,
  type Transaction,
} from "./data";
import { dateBR, pct, usd } from "./format";
import { financeSource } from "./source";

export type Block =
  | { type: "groups"; open?: GroupId }
  | { type: "accounts"; group: GroupId }
  | { type: "account"; id: string }
  | { type: "transactions"; ids: string[] }
  | { type: "bars"; title: string; items: { label: string; cents: number; note?: string }[] }
  | { type: "stats"; items: { label: string; value: string; hint?: string }[] }
  | { type: "notice"; text: string };

export interface Reply {
  /** Parágrafos separados por linha em branco; **negrito** simples. */
  text: string;
  blocks: Block[];
  /** Período e quantidade de registros analisados. */
  basis: string;
  followUps: string[];
}

export const SUGGESTIONS = [
  "Mostrar minhas contas",
  "Consultar meus saldos",
  "Ver minhas últimas transações",
  "Quanto gastei com alimentação?",
  "Resumir minhas movimentações",
  "Quanto devo no total?",
];

export const GREETING =
  "Olá! Sou a Clara, da ContaClara Agro. O que você quer entender sobre suas finanças antes da sua compra?";

// ---------- cálculos sobre os dados locais ----------

const accounts = () => financeSource.accounts();
const transactions = () => financeSource.transactions();

const sum = (list: { amountCents: number }[]) => list.reduce((s, t) => s + t.amountCents, 0);

export function groupAccounts(group: GroupId): Account[] {
  return accounts().filter((a) => a.group === group);
}

export function groupTotal(group: GroupId): number {
  return groupAccounts(group).reduce((s, a) => s + a.balanceCents, 0);
}

export function outflows(category?: CategoryId): Transaction[] {
  return transactions().filter(
    (t) => t.direction === "saida" && (category === undefined || t.category === category),
  );
}

export function inflows(category?: CategoryId): Transaction[] {
  return transactions().filter(
    (t) => t.direction === "entrada" && (category === undefined || t.category === category),
  );
}

export function outflowTotal(category?: CategoryId): number {
  return sum(outflows(category));
}

/** Saídas que não são pagamento de dívida nem transferência. */
export function spendingTotal(): number {
  return sum(outflows().filter((t) => CATEGORIES[t.category].consumption));
}

export function period(): { from: string; to: string } {
  const dates = transactions()
    .map((t) => t.date)
    .sort();
  return { from: dates[0] ?? "", to: dates[dates.length - 1] ?? "" };
}

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

function txBasis(n: number): string {
  const p = period();
  const total = transactions().length;
  return `Período: ${dateBR(p.from)} a ${dateBR(p.to)} (coleta dos últimos ${WINDOW_DAYS} dias) · ${n} de ${total} transações analisadas · dados fictícios`;
}

function accBasis(n: number): string {
  return `Posição das contas no snapshot coletado · ${n} de ${accounts().length} contas analisadas · dados fictícios`;
}

function bothBasis(): string {
  const p = period();
  return `${accounts().length} contas e ${transactions().length} transações analisadas · período ${dateBR(p.from)} a ${dateBR(p.to)} · dados fictícios`;
}

// ---------- entendimento da pergunta ----------

export function normalize(s: string): string {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

const ACCOUNT_ALIASES: [RegExp, string][] = [
  [/business|empresarial/, "business-credit-card"],
  [/credit card|cartao de credito/, "credit-card"],
  [/student|estudantil/, "student-loan"],
  [/mortgage|hipoteca/, "mortgage"],
  [/auto loan|veiculo|carro/, "auto-loan"],
  [/home equity|heloc/, "heloc"],
  [/checking|conta corrente/, "checking"],
  [/saving|poupanca/, "saving"],
  [/money market/, "money-market"],
  [/\bhsa\b/, "hsa"],
  [/cash management/, "cash-management"],
  [/\bira\b/, "ira"],
  [/401k|401 k/, "401k"],
  [/\bcd\b/, "cd"],
];

const MERCHANT_STOP = new Set([
  "payment", "credit", "card", "deposit", "initial", "electronic", "automatic", "thank",
  "pool", "shop", "pymnt", "airlines", "creditgusto",
]);

function merchantMatches(q: string): Transaction[] {
  const words = new Set(q.split(/[^a-z0-9]+/).filter((w) => w.length >= 4));
  return transactions().filter((t) =>
    normalize(t.description)
      .split(/[^a-z0-9]+/)
      .some((w) => w.length >= 4 && !MERCHANT_STOP.has(w) && words.has(w)),
  );
}

// ---------- respostas ----------

function fallback(): Reply {
  return {
    text:
      "Não consigo responder a isso com os dados desta demonstração. Tenho apenas um retrato fictício de 14 contas e 16 transações, e prefiro não inventar números.\n\nPosso mostrar contas e saldos por grupo, listar as transações, somar gastos por categoria e dizer quanto você deve.",
    blocks: [],
    basis: "Nenhum registro analisado para esta pergunta",
    followUps: SUGGESTIONS.slice(0, 4),
  };
}

function help(): Reply {
  return {
    text:
      "Sou a Clara. Leio um retrato fictício das suas finanças e explico em linguagem simples, para você olhar o caixa antes de decidir uma compra de insumos.\n\nPosso mostrar as contas em três grupos (disponível, investimentos e dívidas), listar as transações, somar gastos por categoria e separar o que é consumo do que é pagamento de dívida ou transferência. Não faço pagamentos, transferências nem recomendo crédito ou investimento.",
    blocks: [],
    basis: bothBasis(),
    followUps: SUGGESTIONS,
  };
}

function groupsReply(intro: string, open?: GroupId): Reply {
  const block: Block = open ? { type: "groups", open } : { type: "groups" };
  return {
    text: intro,
    blocks: [
      block,
      {
        type: "notice",
        text: "Os três grupos não são somados num saldo único: dívida não é dinheiro disponível, e investimento não é caixa.",
      },
    ],
    basis: accBasis(accounts().length),
    followUps: ["Quanto devo no total?", "Resumir minhas movimentações"],
  };
}

function oneGroupReply(group: GroupId): Reply {
  const list = groupAccounts(group);
  const total = usd(groupTotal(group));
  const n = plural(list.length, "conta", "contas");
  const text =
    group === "dividas"
      ? `Você deve **${total}** no total, em ${n}. Aqui o saldo de cada conta é o valor devido, e ele fica separado do dinheiro disponível.`
      : group === "investimentos"
        ? `Seus investimentos somam **${total}**, em ${n}. Esse valor fica separado do dinheiro disponível.`
        : `Seu dinheiro disponível soma **${total}** pelo saldo atual, em ${n} de depósito. Dívidas e investimentos ficam fora dessa conta.`;
  const others = GROUP_ORDER.filter((g) => g !== group);
  return {
    text,
    blocks: [
      { type: "accounts", group },
      {
        type: "stats",
        items: others.map((g) => ({
          label: `${GROUPS[g].label} (à parte)`,
          value: usd(groupTotal(g)),
          hint: plural(groupAccounts(g).length, "conta", "contas"),
        })),
      },
    ],
    basis: accBasis(list.length),
    followUps: ["Consultar meus saldos", "Resumir minhas movimentações"],
  };
}

function accountReply(a: Account): Reply {
  const g = GROUPS[a.group];
  return {
    text: `**${a.name}** está no grupo ${g.label}. ${g.balanceLabel}: **${usd(a.balanceCents)}**.`,
    blocks: [{ type: "account", id: a.id }],
    basis: accBasis(1),
    followUps: ["Mostrar minhas contas", "Consultar meus saldos"],
  };
}

function categoryReply(cat: CategoryId): Reply {
  const outs = outflows(cat);
  const ins = inflows(cat);
  const total = sum(outs);
  const label = CATEGORIES[cat].label.toLowerCase();
  const ids = transactions()
    .filter((t) => t.category === cat)
    .map((t) => t.id);
  const nOut = plural(outs.length, "saída", "saídas");
  let text: string;

  if (cat === "alimentacao") {
    const top = [...outs].sort((a, b) => b.amountCents - a.amountCents)[0];
    text = `Você gastou **${usd(total)}** com alimentação, em ${nOut}.`;
    if (top && total > 0) {
      const rest = outs.length - 1;
      text += `\n\nQuase tudo veio de um único lançamento: ${top.description}, ${usd(top.amountCents)} em ${dateBR(top.date)}, que representa **${pct(top.amountCents / total)}** da categoria. ${rest === 1 ? "A outra saída soma" : `As outras ${rest} saídas somam`} ${usd(total - top.amountCents)}. Um evento só não mostra um hábito.`;
    }
  } else if (cat === "viagem") {
    text = `Em viagem há **${usd(total)}** de saída (${nOut}) e ${usd(sum(ins))} de entrada (${plural(ins.length, "registro", "registros")}), ambas da United Airlines.\n\nOs dados não dizem se a entrada é um estorno da saída, então não presumo isso: mostro os dois lançamentos separados.`;
  } else if (cat === "pagamento_divida") {
    text = `Você pagou **${usd(total)}** de dívida no período, em ${nOut}.\n\nIsso não é consumo: é dinheiro que saiu para quitar parte do que já era devido. Por isso fica separado dos seus gastos.`;
  } else if (cat === "transferencia") {
    text = `Há **${usd(total)}** em transferência, em ${nOut}: um depósito inicial em CD, ou seja, dinheiro guardado em poupança.\n\nIsso não é consumo, porque o dinheiro continua sendo seu. Fica fora dos gastos.`;
  } else {
    text = `Há **${usd(total)}** em ${nOut} sem categoria na fonte${ins.length ? `, além de ${usd(sum(ins))} de entrada` : ""}.\n\nElas continuam como "não classificada": não invento uma categoria para elas.`;
  }

  return {
    text,
    blocks: [{ type: "transactions", ids }],
    basis: txBasis(ids.length) + ` · categoria ${label}`,
    followUps: ["Resumir minhas movimentações", "Ver minhas últimas transações"],
  };
}

function summaryReply(): Reply {
  const outs = outflows();
  const ins = inflows();
  const food = outflows("alimentacao");
  const foodTotal = sum(food);
  const foodTop = [...food].sort((a, b) => b.amountCents - a.amountCents)[0];
  const nonSpending = outflowTotal("pagamento_divida") + outflowTotal("transferencia");
  const lines = [
    `No período saíram **${usd(sum(outs))}** em ${plural(outs.length, "registro", "registros")} e entraram ${usd(sum(ins))} em ${plural(ins.length, "registro", "registros")}.`,
    `Desse total, ${usd(nonSpending)} não é consumo: ${usd(outflowTotal("pagamento_divida"))} de pagamento de dívida e ${usd(outflowTotal("transferencia"))} de transferência para poupança. Tirando isso, os gastos somam **${usd(spendingTotal())}**.`,
    `A maior parte dos gastos (${usd(outflowTotal("nao_classificada"))}) veio sem categoria e continua "não classificada".${foodTop && foodTotal > 0 ? ` Em alimentação, ${usd(foodTop.amountCents)} de um único lançamento respondem por ${pct(foodTop.amountCents / foodTotal)} da categoria.` : ""}`,
    `Em viagem há uma saída e uma entrada de ${usd(outflowTotal("viagem"))} da United Airlines; não presumo que seja estorno.`,
  ];
  return {
    text: lines.join("\n\n"),
    blocks: [
      {
        type: "bars",
        title: "Saídas por categoria",
        items: CATEGORY_ORDER.map((c) => {
          const n = outflows(c).length;
          const base = plural(n, "saída", "saídas");
          return {
            label: CATEGORIES[c].label,
            cents: outflowTotal(c),
            note: CATEGORIES[c].consumption ? base : `${base} · não é consumo`,
          };
        }),
      },
      {
        type: "stats",
        items: [
          { label: "Gastos", value: usd(spendingTotal()), hint: "sem dívida e transferência" },
          { label: "Fora do consumo", value: usd(nonSpending), hint: "dívida e transferência" },
          { label: "Entradas", value: usd(sum(ins)), hint: plural(ins.length, "registro", "registros") },
        ],
      },
    ],
    basis: txBasis(transactions().length),
    followUps: ["Quanto gastei com alimentação?", "Ver minhas últimas transações", "Quanto devo no total?"],
  };
}

function transactionsReply(q: string): Reply {
  const all = transactions();
  const m = q.match(/\b(\d{1,3})\b/);
  const asked = m?.[1] ? Number(m[1]) : all.length;
  const n = Math.min(Math.max(asked, 1), all.length);
  const list = [...all].sort((a, b) => b.date.localeCompare(a.date)).slice(0, n);
  return {
    text:
      n === all.length
        ? `Estas são as ${all.length} transações da coleta, da mais recente para a mais antiga. Todas estão confirmadas.`
        : `Estas são as ${n} transações mais recentes, de ${all.length} na coleta.`,
    blocks: [{ type: "transactions", ids: list.map((t) => t.id) }],
    basis: txBasis(n),
    followUps: ["Resumir minhas movimentações", "Quanto gastei com alimentação?"],
  };
}

function installmentReply(): Reply {
  return {
    text:
      "Não posso dizer se você pode assumir uma parcela ou fazer a compra. O que posso fazer é colocar os números na mesa, cada grupo no seu lugar.",
    blocks: [
      {
        type: "stats",
        items: [
          { label: "Disponível", value: usd(groupTotal("disponivel")), hint: "saldo atual dos depósitos" },
          { label: "Investimentos", value: usd(groupTotal("investimentos")), hint: "à parte, não é caixa" },
          { label: "Dívidas", value: usd(groupTotal("dividas")), hint: "valor devido" },
          { label: "Gastos no período", value: usd(spendingTotal()), hint: "sem dívida e transferência" },
          { label: "Pagamentos de dívida", value: usd(outflowTotal("pagamento_divida")), hint: "no período" },
        ],
      },
      {
        type: "notice",
        text: "A decisão e a análise de crédito são da cooperativa. A Clara não aprova, não contrata e não recomenda crédito.",
      },
    ],
    basis: bothBasis(),
    followUps: ["Quanto devo no total?", "Resumir minhas movimentações"],
  };
}

function refusalReply(): Reply {
  return {
    text:
      "Isso eu não faço. Nesta demonstração só consulto e explico: não faço pagamentos, transferências, contratações nem recomendo crédito ou investimento.\n\nSe ajudar, posso mostrar seus saldos por grupo ou resumir suas movimentações.",
    blocks: [],
    basis: "Nenhum registro analisado para esta pergunta",
    followUps: ["Consultar meus saldos", "Resumir minhas movimentações"],
  };
}

function metaReply(): Reply {
  return {
    text:
      "Esta é uma demonstração local, sem integração ativa. Os dados são fictícios: foram coletados da Plaid Sandbox e normalizados antes de entrar aqui. A Pluggy foi a fonte de documentação pesquisada via MCP.\n\nNada é atualizado em tempo real e nenhum banco está conectado. Os MCPs locais não estão ligados a esta aplicação; uma integração ativa precisaria de um servidor próprio (Etapa 2), que ainda não foi ativado.",
    blocks: [],
    basis: bothBasis(),
    followUps: ["Mostrar minhas contas", "Resumir minhas movimentações"],
  };
}

function conversionReply(): Reply {
  return {
    text:
      "Todos os valores desta demonstração estão em dólar (US$) e eu não converto para reais: não tenho cotação nos dados e não vou inventar uma.",
    blocks: [],
    basis: "Nenhum registro analisado para esta pergunta",
    followUps: ["Consultar meus saldos", "Ver minhas últimas transações"],
  };
}

function listReply(list: Transaction[], text: string): Reply {
  return {
    text,
    blocks: [{ type: "transactions", ids: list.map((t) => t.id) }],
    basis: txBasis(list.length),
    followUps: ["Resumir minhas movimentações", "Ver minhas últimas transações"],
  };
}

export function answer(raw: string): Reply {
  const q = normalize(raw);
  if (!q) return help();

  if (/parcel|financi|credito rural|posso (assumir|comprar|pagar)|consigo (assumir|comprar|pagar)|cabe no|vale a pena|devo comprar|tenho condic|\blimite\b/.test(q))
    return installmentReply();
  if (/\b(pague|pagar|transferir|transfira|transfere|pix|contratar|contrate|aplicar|aplique|investir|invista|sacar|saque|quitar|boleto)\b|recomend|onde investir|melhor investimento|pegar emprestimo/.test(q))
    return refusalReply();
  if (/conectad|tempo real|ao vivo|\bapis?\b|sandbox|pluggy|\bmcps?\b|etapa 2|integra|de onde vem|dados reais|ficticio|backend|servidor|atualizad/.test(q))
    return metaReply();
  if (/\breais\b|\breal\b|\bbrl\b|r\$|convert|cotacao|cambio/.test(q)) return conversionReply();

  if (/united|estorno|reembolso/.test(q)) return categoryReply("viagem");
  if (/aliment|comida|restaurante|lanche|\bkfc\b|starbucks|mcdonald/.test(q)) return categoryReply("alimentacao");
  if (/viage|passagem|aerea/.test(q)) return categoryReply("viagem");
  if (/pagamentos? d[eao] (divida|cartao|fatura)|paguei/.test(q)) return categoryReply("pagamento_divida");
  if (/transferenc/.test(q)) return categoryReply("transferencia");
  if (/nao classificad|sem categoria|sem classific/.test(q)) return categoryReply("nao_classificada");

  if (/maior(es)? (gasto|saida|despesa|compra)/.test(q)) {
    const top = [...outflows()].sort((a, b) => b.amountCents - a.amountCents)[0];
    if (top)
      return listReply(
        [top],
        `A maior saída do período foi **${usd(top.amountCents)}**, em ${dateBR(top.date)}: ${top.description}. Categoria: ${CATEGORIES[top.category].label.toLowerCase()}.`,
      );
  }

  const merchants = merchantMatches(q);
  if (merchants.length) {
    const outs = merchants.filter((t) => t.direction === "saida");
    return listReply(
      merchants,
      `Encontrei ${plural(merchants.length, "transação", "transações")} com esse nome. Saídas: **${usd(sum(outs))}**.`,
    );
  }

  if (/entrad|recebi|entrou/.test(q)) {
    const ins = inflows();
    return listReply(
      ins,
      `Entraram **${usd(sum(ins))}** no período, em ${plural(ins.length, "registro", "registros")}.`,
    );
  }

  for (const [re, id] of ACCOUNT_ALIASES) {
    if (re.test(q)) {
      const a = accounts().find((x) => x.id === id);
      if (a) return accountReply(a);
    }
  }

  if (/\bdevo\b|divid|devendo|emprestimo|financiamento/.test(q)) return oneGroupReply("dividas");
  if (/investiment|aposentadoria/.test(q)) return oneGroupReply("investimentos");
  if (/saldo total|patrimonio|tudo somado|somando tudo/.test(q))
    return groupsReply(
      "Não mostro um saldo total único, porque somar dívida com dinheiro disponível daria um número enganoso. Aqui estão os três grupos, cada um com o seu total.",
    );
  if (/transac|extrato|lancamento|compras/.test(q)) return transactionsReply(q);
  if (/resum|moviment|gast|despes|categoria|consumo|saida/.test(q)) return summaryReply();
  if (/disponivel|quanto tenho|em caixa|\bcaixa\b|dinheiro/.test(q)) return oneGroupReply("disponivel");
  if (/saldo/.test(q))
    return groupsReply(
      `Seus saldos ficam em três grupos: **${usd(groupTotal("disponivel"))}** disponível, **${usd(groupTotal("investimentos"))}** em investimentos e **${usd(groupTotal("dividas"))}** em dívidas. Toque num grupo para ver cada conta.`,
    );
  if (/conta/.test(q))
    return groupsReply(
      `Você tem ${accounts().length} contas, em três grupos. Toque num grupo para ver o detalhe de cada conta.`,
      "disponivel",
    );
  if (/ajuda|o que voce|quem e voce|como funciona|\bola\b|\boi\b|bom dia|boa tarde|boa noite/.test(q)) return help();

  return fallback();
}
