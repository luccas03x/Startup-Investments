# Aula 01 — Início do projeto

Criação do projeto Django, do sistema de usuários e do cadastro de empresas.

## O que foi feito

**Configurações iniciais**

- Ambiente virtual (`venv`), instalação do **Django** e do **Pillow**.
- Projeto `core` com `django-admin startproject core .` e o app `usuarios`.
- Em `settings.py`: idioma `pt-br`, fuso `America/Sao_Paulo`, pasta `templates`, arquivos estáticos em `templates/static` e arquivos de mídia em `media/`.
- Fluxo de uma requisição no Django: URL → view → template → resposta.

**Cadastro e login**

- `base.html` com **Bootstrap 5** e os blocos `title`, `head` e `body`.
- Página `cadastro.html` com username, senha e confirmação de senha.
- CSS geral (`geral/css/base.css`) com as cores do projeto e o CSS das telas de login (`usuarios/css/usuarios.css`).
- View `cadastro`: confere se as senhas batem, se têm pelo menos 6 caracteres e se o username já existe. Depois cria o usuário com `User.objects.create_user`.
- **Mensagens do Django** (`messages`) com as classes de alerta do Bootstrap em `MESSAGE_TAGS`.
- View `logar` com `auth.authenticate` e `auth.login`.

**Cadastro de empresas**

- App `empresarios` com o model **`Empresas`**: nome, CNPJ, site, tempo de existência, estágio, área, público-alvo, valor a captar, percentual de equity, data final, pitch e logo. Os campos de opção usam `choices`.
- Model registrado no **Django Admin** e criação de superusuário.
- Formulário `cadastrar_empresa.html` com os `<select>` montados a partir dos `choices` e envio de arquivos com `enctype="multipart/form-data"`.
- Bloqueio da página para quem não está logado (`request.user.is_authenticated`).
- Barra de navegação como parcial (`partials/barra_navegacao.html`) incluída com `{% include %}`.

## Arquivos principais

| Arquivo | O que tem |
|---|---|
| [`core/settings.py`](../core/settings.py) | Apps instalados, templates, estáticos, mídia e mensagens |
| [`usuarios/views.py`](../usuarios/views.py) | Views `cadastro` e `logar` |
| [`usuarios/templates/`](../usuarios/templates/) | `cadastro.html` e `logar.html` |
| [`empresarios/models.py`](../empresarios/models.py) | Model `Empresas` |
| [`empresarios/templates/cadastrar_empresa.html`](../empresarios/templates/cadastrar_empresa.html) | Formulário de cadastro da startup |
| [`templates/base.html`](../templates/base.html) | Layout base com Bootstrap |
