# Clara Agro Finance Guide

# Pedido final para o Lovable — ContaClara Agro (snapshot real)



Preparado por Gaia em 2026-12-24, após Elias aprovar o snapshot real do

sandbox agrupado na tela e a Fase 3 conferir a normalização (14 contas,

16 transações, dívidas US$ 163.705,89). Copiar o bloco abaixo como um

único pedido no Lovable, primeiro em modo chat para tirar dúvidas,

depois construir. Não publicar automaticamente.



---



Crie uma aplicação web chamada **ContaClara Agro**, com um chat em

português brasileiro para consultar contas, saldos e transações e

entender gastos em linguagem simples. É uma demonstração educacional

de IA, MCP e APIs financeiras, ambientada numa loja/cooperativa

agropecuária: o cliente está decidindo uma compra de insumos e quer

entender seu caixa antes de decidir. Os dados são fictícios, coletados

da Plaid Sandbox e normalizados localmente; a Pluggy foi a fonte de

documentação pesquisada via MCP. Os MCPs locais não estão conectados

à aplicação web; integração ativa exigiria backend próprio (Etapa 2).



## Identidade e experiência



- Nome: ContaClara Agro. Assistente: Clara. Português brasileiro.

- Estilo de cooperativa agropecuária digital: verde profundo, branco

  e cinza claro, acento lilás discreto só para avisos. Monograma "C"

  com uma folha. Responsivo para desktop e celular, boa legibilidade.

- Foco em conversa, não landing page. Sempre visível:

  **"Demonstração · Dados fictícios"**.

- Saudação: "Olá! Sou a Clara, da ContaClara Agro. O que você quer

  entender sobre suas finanças antes da sua compra?"

- Sugestões clicáveis que enviam pedidos de verdade: Mostrar minhas

  contas; Consultar meus saldos; Ver minhas últimas transações;

  Quanto gastei com alimentação?; Resumir minhas movimentações;

  Quanto devo no total?

- Campo de mensagem fixo, botão de envio, carregamento, erros

  compreensíveis, histórico, botão de nova conversa. Enter envia;

  Shift+Enter quebra a linha; mensagens vazias impedidas.

- Respostas com cartões, tabelas e gráficos simples na conversa.



## Contas: 14, agrupadas em três grupos



A tela inicial e a resposta de saldos mostram os três grupos com

totais; o detalhe de cada conta aparece ao tocar no grupo ou quando

perguntado. Nunca somar dívida como dinheiro disponível nem mostrar

um "saldo total" único sem separar os grupos. Moeda: USD, formato

"US$ 110,00", sem conversão para reais. Campo ausente: "Não informado".



**Disponível** (depósitos, saldo atual; total US$ 62.589,00):

Plaid Checking 110,00 (disponível 100,00); Plaid Saving 210,00

(disponível 200,00); Plaid CD 1.000,00; Plaid Money Market

43.200,00 (disponível 43.200,00); Plaid HSA 6.009,00 (disponível

6.009,00); Plaid Cash Management 12.060,00 (disponível 12.060,00).



**Investimentos** (total US$ 23.952,74): Plaid IRA 320,76;

Plaid 401k 23.631,98.



**Dívidas** (saldo = valor devido; total US$ 163.705,89):

Plaid Credit Card 410,00; Plaid Student Loan 65.262,00;

Plaid Mortgage 56.302,06; Plaid Auto Loan 23.211,33;

Plaid Home Equity Line of Credit 13.500,50 (crédito disponível

47.647,50); Plaid Business Credit Card 5.020,00 (crédito

disponível 4.980,00).



## Transações: 16, últimos 90 dias



Na Plaid, valor positivo é saída e negativo é entrada; na interface,

traduzir para "saiu/entrou". Todas confirmadas nesta coleta.



| Data | Descrição | Categoria | Valor (USD) | Direção |

|---|---|---|---:|---|

| 2026-12-23 | Uber 072515 SF**POOL** | Não classificada | 6,33 | saída |

| 2026-12-20 | Tectra Inc | Não classificada | 500,00 | saída |

| 2026-12-16 | Madison Bicycle Shop | Não classificada | 500,00 | saída |

| 2026-12-10 | KFC | Alimentação | 500,00 | saída |

| 2026-12-10 | AUTOMATIC PAYMENT - THANK | Pagamento de dívida | 2.078,50 | saída |

| 2026-12-10 | Uber 063015 SF**POOL** | Não classificada | 5,40 | saída |

| 2026-12-10 | CREDIT CARD 3333 PAYMENT | Pagamento de dívida | 25,00 | saída |

| 2026-12-09 | CD DEPOSIT INITIAL | Transferência | 1.000,00 | saída |

| 2026-12-09 | ACH Electronic CreditGUSTO PAY 123456 | Não classificada | 5.850,00 | saída |

| 2026-12-08 | United Airlines | Viagem | 500,00 | entrada |

| 2026-12-08 | Touchstone Climbing | Não classificada | 78,50 | saída |

| 2026-12-07 | Starbucks | Alimentação | 4,33 | saída |

| 2026-12-07 | McDonald's | Alimentação | 12,00 | saída |

| 2026-12-06 | SparkFun | Não classificada | 89,40 | saída |

| 2026-12-05 | INTRAST PYMNT | Não classificada | 4,22 | entrada |

| 2026-11-20 | United Airlines | Viagem | 500,00 | saída |



Totais de conferência (saídas confirmadas por categoria):

não classificada US$ 7.029,63; pagamento de dívida US$ 2.103,50;

transferência US$ 1.000,00; alimentação US$ 516,33; viagem US$ 500,00.



## Regras das respostas



- Responder só com base nestes dados, informando período e

  quantidade de registros analisados. Cálculos feitos pelo código

  sobre os dados locais.

- Pagamento de dívida e transferência não são consumo. Itens sem

  categoria permanecem "não classificada", sem inventar classificação.

- Padrões que a Clara deve saber explicar com os números:

  alimentação concentrada num evento de US$ 500,00 (96,8% da

  categoria); pagamentos de cartão de US$ 2.103,50 separados do

  consumo; transferência de US$ 1.000,00 para poupança fora do

  consumo; par saída/entrada de US$ 500,00 da United Airlines sem

  presumir estorno.

- Sem pagamentos, transferências, contratação ou recomendação de

  crédito/investimento, nem operação bancária de escrita. Se o

  cliente perguntar se pode assumir uma parcela, mostrar apenas os

  números disponíveis e deixar claro que a decisão e a análise de

  crédito são da cooperativa.

- Não inventar transações, categorias ou recorrências; não simular

  tempo real nem indicar "Conectado" a API não integrada. Perguntas

  sem suporte: explicar a limitação e sugerir perguntas válidas.

- Nenhuma credencial no front-end; não solicitar segredos; não

  publicar automaticamente. Etapa 2 (backend com segredos só no

  servidor) apenas preparada na arquitetura, não ativada.



## Critérios de aceite



- [ ] Marca ContaClara Agro, chat como foco, aviso de dados fictícios.

- [ ] Desktop e celular utilizáveis; sugestões clicáveis; Enter envia.

- [ ] Três grupos de contas com totais corretos e detalhe por conta.

- [ ] Totais por categoria iguais aos de conferência acima.

- [ ] Dívida separada de disponível em todas as respostas.

- [ ] Perguntas sem suporte sem inventar números.

- [ ] Nova conversa e histórico funcionando.



Comece pela Etapa 1 com estes dados locais. Ao entregar a prévia,

explique o que funciona e o que falta para a Etapa 2. Não publique

automaticamente.



---



## Pedido de revisão depois da primeira versão (P09 adaptado)



Revise a ContaClara Agro usando a especificação anterior. Teste

mensagens, sugestões, grupos de contas, transações, cálculos, nova

conversa e histórico no desktop e no celular. Confira os totais dos

três grupos (disponível US$ 62.589,00; investimentos US$ 23.952,74;

dívidas US$ 163.705,89) e os totais por categoria. Verifique se a

interface distingue demonstração local de integração ativa. Corrija

problemas e liste só o que continua pendente. Não solicite segredos

pelo chat e não publique automaticamente.

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://clara-agro-finance-guide.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/cdbbad3c-8a3f-43dd-bd7c-208e3f706b54).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
