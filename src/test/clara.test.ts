import { describe, expect, it } from "vitest";
import { answer, groupTotal, outflowTotal, SUGGESTIONS } from "@/lib/finance/clara";
import { ACCOUNTS, TRANSACTIONS } from "@/lib/finance/data";
import { usd } from "@/lib/finance/format";

describe("dados do snapshot", () => {
  it("tem 14 contas e 16 transações", () => {
    expect(ACCOUNTS).toHaveLength(14);
    expect(TRANSACTIONS).toHaveLength(16);
  });

  it("totais dos três grupos batem com a conferência", () => {
    expect(usd(groupTotal("disponivel"))).toBe("US$ 62.589,00");
    expect(usd(groupTotal("investimentos"))).toBe("US$ 23.952,74");
    expect(usd(groupTotal("dividas"))).toBe("US$ 163.705,89");
  });

  it("saídas por categoria batem com a conferência", () => {
    expect(usd(outflowTotal("nao_classificada"))).toBe("US$ 7.029,63");
    expect(usd(outflowTotal("pagamento_divida"))).toBe("US$ 2.103,50");
    expect(usd(outflowTotal("transferencia"))).toBe("US$ 1.000,00");
    expect(usd(outflowTotal("alimentacao"))).toBe("US$ 516,33");
    expect(usd(outflowTotal("viagem"))).toBe("US$ 500,00");
  });
});

describe("respostas da Clara", () => {
  it("toda sugestão recebe uma resposta com período ou registros analisados", () => {
    for (const s of SUGGESTIONS) {
      const r = answer(s);
      expect(r.basis).toMatch(/analisad/);
      expect(r.blocks.length).toBeGreaterThan(0);
    }
  });

  it("alimentação: US$ 516,33, com 96,8% num evento de US$ 500,00", () => {
    const r = answer("Quanto gastei com alimentação?");
    expect(r.text).toContain("US$ 516,33");
    expect(r.text).toContain("96,8%");
    expect(r.text).toContain("US$ 500,00");
  });

  it("dívida fica separada do disponível", () => {
    const r = answer("Quanto devo no total?");
    expect(r.text).toContain("US$ 163.705,89");
    expect(r.blocks[0]).toEqual({ type: "accounts", group: "dividas" });
    const saldos = answer("Consultar meus saldos");
    expect(saldos.blocks[0]?.type).toBe("groups");
    // nenhum total único somando grupos
    expect(saldos.text).not.toContain(usd(6258900 + 2395274));
    expect(saldos.text).not.toContain(usd(6258900 - 16370589));
  });

  it("resumo separa pagamento de dívida e transferência do consumo", () => {
    const r = answer("Resumir minhas movimentações");
    expect(r.text).toContain("US$ 2.103,50");
    expect(r.text).toContain("US$ 1.000,00");
    expect(r.text).toContain("US$ 8.045,96");
    expect(r.text).toContain("não presumo");
  });

  it("parcela: só números, decisão é da cooperativa", () => {
    const r = answer("Posso assumir uma parcela de US$ 800 por mês?");
    expect(JSON.stringify(r.blocks)).toContain("análise de crédito são da cooperativa");
  });

  it("não executa operações nem recomenda", () => {
    expect(answer("Faça um pix de 100").text).toContain("não faço");
    expect(answer("Onde investir meu dinheiro?").text).toContain("não faço");
  });

  it("pergunta sem suporte não traz números", () => {
    const r = answer("Qual a previsão do tempo para a safra?");
    expect(r.blocks).toHaveLength(0);
    expect(r.text).not.toMatch(/US\$/);
  });

  it("não converte para reais", () => {
    expect(answer("Quanto é isso em reais?").text).toContain("não converto");
  });
});
