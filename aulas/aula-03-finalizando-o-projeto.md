# Aula 03 — Finalizando o projeto

O investidor faz propostas, assina o contrato, e o empresário aceita ou recusa.

## O que foi feito

**Página da empresa para o investidor**

- View `ver_empresa` e página `ver_empresa.html` com logo, área (`get_area_display`), descrição, valuation, público-alvo, vídeo do pitch e documentos para download.
- Cálculo do **percentual já vendido** (propostas aceitas) e do **percentual disponível**.
- Aviso de investimento **concretizado** quando a empresa já vendeu pelo menos 80% do equity oferecido.

**Propostas de investimento**

- Model **`PropostaInvestimento`** com valor, percentual, investidor, status (aguardando assinatura, enviada, aceita, recusada), selfie e RG.
- View `realizar_proposta`, que recusa a proposta se:
  - o percentual pedido passar do que a empresa ainda tem à venda;
  - o valuation da proposta for menor que **metade** do valuation da empresa.
- View `assinar_contrato`: envio da selfie e do RG. Depois disso a proposta muda para **"Proposta enviada"**. Se ela não estiver aguardando assinatura, a página devolve **404** (`Http404`).

**Painel do empresário**

- Lista das propostas enviadas, com seta verde ou vermelha comparando o valuation da proposta com o da empresa.
- View `gerenciar_proposta`, que aceita ou recusa pela query string (`?acao=aceitar` / `?acao=recusar`).
- **Total captado** com `sum(...values_list('valor', flat=True))`, **valuation atual** e barra de equity vendido.
- Bloqueio para que um usuário não abra a empresa de outro.

## Arquivos principais

| Arquivo | O que tem |
|---|---|
| [`investidores/models.py`](../investidores/models.py) | Model `PropostaInvestimento` |
| [`investidores/views.py`](../investidores/views.py) | `ver_empresa`, `realizar_proposta`, `assinar_contrato` |
| [`investidores/templates/`](../investidores/templates/) | `ver_empresa.html` e `assinar_contrato.html` |
| [`empresarios/views.py`](../empresarios/views.py) | `empresa` com os cálculos e `gerenciar_proposta` |
| [`empresarios/templates/empresa.html`](../empresarios/templates/empresa.html) | Painel com as solicitações de investimento |

> Na aula os indicadores da página do investidor (CAC, LTV...) ficaram fixos no HTML, com um `# TODO: Listar as métricas dinamicamente` na view. Mantive assim.
