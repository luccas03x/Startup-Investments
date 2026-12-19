<h1 align="center">Startup Investments</h1>

<p align="center">
  Plataforma em Django que conecta startups que querem captar investimento a investidores, feita acompanhando a PSW 11 do Pythonando.
</p>

<p align="center">
  <a href="https://luccas03x.github.io/Startup-Investments/"><strong>🔗 Acesse a versão web</strong></a>
</p>

<p align="center">
  <img src="docs/img/readme/banner.jpg" alt="Prévia do site: o painel da empresa no computador e as páginas da empresa e das sugestões no celular" width="100%">
</p>

## 📌 Sobre

Fiz esse projeto acompanhando as três aulas da **PSW 11**, evento do **Pythonando**. Nele uma startup se cadastra, informa quanto quer captar e quanto do equity está disposta a vender, e anexa documentos e métricas. Do outro lado, o investidor informa o próprio perfil, recebe sugestões de empresas, faz propostas e assina o contrato. Por fim, o empresário aceita ou recusa cada proposta.

| Aula | Tema | O que entra no projeto |
|---|---|---|
| 1 | [**Início do projeto**](aulas/aula-01-inicio-do-projeto.md) | Configuração do Django, cadastro e login de usuários, cadastro de empresas |
| 2 | [**Continuação do projeto**](aulas/aula-02-continuacao-do-projeto.md) | Listagem e página da empresa, documentos, métricas e sugestões para o investidor |
| 3 | [**Finalizando o projeto**](aulas/aula-03-finalizando-o-projeto.md) | Propostas de investimento, assinatura de contrato e painel do empresário |

## ✨ Funcionalidades

**Empresário**

- Cadastro e login de usuários
- Cadastro da startup com logo, vídeo de pitch, área, estágio, valor a captar e percentual de equity
- Lista das empresas com status de captação
- Envio e exclusão de documentos em PDF e cadastro de métricas
- Painel com total captado, valuation atual e esperado e percentual de equity vendido
- Aceitar ou recusar propostas de investimento

**Investidor**

- Sugestões de empresas a partir do perfil (conservador ou despojado), das áreas de interesse e do valor disponível
- Página da empresa com pitch, documentos, percentual disponível e aviso de investimento concretizado
- Proposta de investimento com validação do percentual e do valuation mínimo
- Assinatura do contrato com envio de selfie e RG

<p align="center">
  <img src="docs/img/readme/login.png" alt="Tela de login" width="49%">
  <img src="docs/img/readme/ver-empresa.png" alt="Página da empresa para o investidor" width="49%">
</p>

## 🛠️ Tecnologias

- Python
- Django 4.2
- SQLite
- HTML, CSS e Bootstrap 5
- JavaScript (versão web)
- Pillow

## 🌐 Versão web

Como o GitHub Pages não roda Python, fiz uma versão do projeto que funciona só no navegador, na pasta [`docs/`](docs/). As telas são as mesmas do Django, e as regras das views foram passadas para JavaScript. Os dados ficam salvos no próprio navegador (`localStorage` e `IndexedDB`), então cada pessoa vê os seus.

Ela já vem com algumas startups e propostas de exemplo. Para ver o painel do empresário, entre com **demo** / **123456**. Para fazer propostas como investidor, crie outra conta em "Não possuo uma conta".

## ▶️ Como executar

```bash
# criar e ativar o ambiente virtual
python -m venv venv
venv\Scripts\activate          # Windows
source venv/bin/activate       # Linux/Mac

# instalar as dependências e criar o banco
pip install -r requirements.txt
python manage.py migrate

# (opcional) criar um usuário para o admin
python manage.py createsuperuser

python manage.py runserver
```

Depois acesse `http://127.0.0.1:8000/usuarios/cadastro/`.

## 🔧 O que eu mudei nesta revisão

Revisei o projeto antes de publicar e fiz estas mudanças em relação ao código das aulas:

- **Corrigi a exclusão de documentos.** A view `excluir_dc` usava uma variável `empresa` que não existia e dava erro.
- **Corrigi o envio de documentos sem arquivo.** A `add_doc` lia a extensão antes de checar se tinha arquivo e quebrava. Também passei a olhar a última parte do nome, para arquivos como `relatorio.final.pdf`.
- **Arrumei o HTML de três formulários** (cadastro de empresa, métricas e proposta), que abriam numa `div` e fechavam em outra.
- **Ajustei a barra de navegação.** O link "Marketplace" agora leva às sugestões de investimento, e acrescentei "Minhas empresas", porque não tinha como chegar na lista de empresas pelo menu.
- **Refiz as imagens** do fundo do login e da foto de perfil, porque as originais não estão mais disponíveis.
- **Criei a versão web** para o GitHub Pages, com dados de exemplo.

Mantive como na aula os indicadores fixos (CAC) na página do investidor e o filtro da lista de empresas, que ficaram como `TODO`.

## 🧠 O que eu aprendi

- Estruturar um projeto Django em vários apps
- Criar models com `choices`, `ForeignKey`, `FileField` e `@property`
- Fazer migrações e usar o Django Admin
- Autenticar usuários com `auth.authenticate` e `auth.login`
- Enviar arquivos com `request.FILES` e servir mídia em desenvolvimento
- Mostrar avisos com o sistema de mensagens do Django
- Usar herança de templates, `include`, `url` e `static`
- Filtrar dados no ORM com `filter`, `exclude`, `__in` e `values_list`
- Criar URLs dinâmicas e checar se o usuário pode acessar cada página
- Aplicar regras de negócio de investimento: valuation, equity vendido e percentual disponível

## 🙏 Créditos

Esse é um projeto de estudo feito acompanhando as aulas da **PSW 11** do [**Pythonando**](https://pythonando.com.br/). A ideia, o layout, o CSS e o código são do material das aulas. As imagens de fundo e de perfil foram recriadas, porque as originais não estão mais disponíveis. As startups de exemplo da versão web são fictícias.
