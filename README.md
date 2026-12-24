# ContaClara Agro — assistente financeiro com MCP



Chat em português brasileiro que responde sobre contas, saldos e transações fictícias, ambientado numa loja/cooperativa agropecuária: o cliente quer entender seu caixa antes de decidir uma compra de insumos. A assistente se chama Clara.



> **Demonstração · Dados fictícios.** Nenhum dado real é usado.

> App publicado: https://clara-agro-finance-guide.lovable.app



## O que a Clara responde



- Contas agrupadas em Disponível, Investimentos e Dívidas, com detalhe por conta (14 contas).

- Saldos por grupo e por conta, com dívida separada de disponível.

- Últimas transações e resumo de movimentações (16 transações, 20/11/2026 a 23/12/2026).

- Gasto por categoria, com padrões explicados com números.

- Recusas honestas: não recomenda crédito nem parcela, não converte USD para reais sem cotação nos dados, não inventa categorias.



Totais de conferência: disponível US$ 62.589,00; investimentos US$ 23.952,74; dívidas US$ 163.705,89. Saídas no período US$ 11.149,46; entradas US$ 504,22; gastos sem pagamento de dívida e transferência US$ 8.045,96.



## Origem de cada dado



- **Pluggy (documentação, via MCP):** servidor MCP de documentação conectado ao Codex; conceito de Item, consentimento, contas e transações explicado com fontes da documentação oficial.

- **Plaid Sandbox (dados fictícios):** servidor MCP mcp-server-plaid conectado ao Codex (4 ferramentas). A ferramenta de criação de token não confirmou a criação do Item, então contas e transações foram coletadas pela API sandbox (/accounts/get, /transactions/get) com script próprio, e normalizadas localmente (sinal da Plaid traduzido: positivo = saída; dívidas marcadas; ids internos removidos).

- **App publicado:** usa o snapshot normalizado local (Etapa 1). Integração ativa exigiria backend próprio com segredos só no servidor (Etapa 2, não ativada).



## Configuração dos MCPs



Ambiente: Termux no Android, Codex como cliente MCP.



- **Pluggy Docs:** servidor MCP Streamable HTTP https://mcp.pluggy.ai/mcp, conectado ao Codex; usado apenas para documentação.

- **Plaid:** mcp-server-plaid via uvx, rodando em Debian 12 dentro do Termux (proot-distro), porque compilar dependências Rust no Android é inviável. Correção necessária: uvx --with 'plaid-python<48' mcp-server-plaid (a v48 removeu o módulo plaid.api). O Codex chama um script que entrega PLAID_CLIENT_ID e PLAID_SECRET do ambiente ao Debian. Chaves apenas em variáveis de ambiente da sessão: nenhuma chave, token ou senha neste repositório ou em prints.



## Construção no Lovable



Especificação em formato OpenSpec colada como pedido único: marca ContaClara Agro, chat em pt-BR, três grupos de contas, 16 transações, regras de honestidade (dívida separada, sem conversão, sem recomendação de crédito, aviso de dados fictícios) e critérios de aceite. Depois da primeira versão, pedido de revisão (P09) executado: 12 testes automáticos aprovados e um problema de troca de conversa durante carregamento corrigido.



## Melhoria escolhida



Snapshot real do sandbox agrupado na tela, com padrões de gasto explicados com números (alimentação concentrada num evento; pagamento de dívida e transferência fora do consumo) e recusas honestas para crédito e conversão de moeda.
