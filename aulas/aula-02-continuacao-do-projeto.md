# Aula 02 — Continuação do projeto

A área do empresário fica completa e começa a área do investidor.

## O que foi feito

**Listagem e página da empresa**

- View `listar_empresas`, que mostra só as empresas do usuário logado, em uma tabela com barra de progresso e status.
- `@property status` no model: mostra **"Em captação"** ou **"Captação finalizada"** comparando a data final com `date.today()`, com `mark_safe` para devolver o HTML do badge.
- URL dinâmica `empresa/<int:id>` e a página `empresa.html` com logo, valuation, documentos e o painel de solicitações de investimento.
- Configuração das URLs de mídia (`static(settings.MEDIA_URL, ...)`) para exibir a logo enviada.
- `@property valuation`: `(100 * valor) / percentual_equity`.

**Documentos e métricas**

- Model **`Documento`** e view `add_doc`, que só aceita arquivos **PDF**.
- View `excluir_dc`, com verificação de que o documento pertence ao usuário.
- Model **`Metricas`** (por exemplo CAC e LTV) e view `add_metrica`.

**Sugestões para o investidor**

- App `investidores` e página `sugestao.html`.
- View `sugestao`: o investidor escolhe o perfil (**conservador** ou **despojado**), as áreas de interesse e o valor que quer investir.
  - Conservador: empresas com mais de 5 anos e prontas para escalar.
  - Despojado: empresas mais novas e que ainda não estão prontas para escalar.
  - Só aparecem empresas em que o valor dá pelo menos **1%** do valuation.
- Filtros do ORM: `filter`, `exclude`, `__in` e `request.POST.getlist`.

## Arquivos principais

| Arquivo | O que tem |
|---|---|
| [`empresarios/models.py`](../empresarios/models.py) | `status`, `valuation`, `Documento` e `Metricas` |
| [`empresarios/views.py`](../empresarios/views.py) | `listar_empresas`, `empresa`, `add_doc`, `excluir_dc`, `add_metrica` |
| [`empresarios/templates/`](../empresarios/templates/) | `listar_empresas.html` e `empresa.html` |
| [`investidores/views.py`](../investidores/views.py) | View `sugestao` |
| [`investidores/templates/sugestao.html`](../investidores/templates/sugestao.html) | Formulário de perfil e cards das empresas sugeridas |
