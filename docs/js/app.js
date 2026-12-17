// Versão web do START.SE (PSW 11 - Pythonando)
// Reproduz no navegador as views do projeto Django. Os dados ficam no
// localStorage e os arquivos enviados (logo, pitch, PDFs, selfie e RG) no IndexedDB.

const DB_KEY = 'startse_db';
const USER_KEY = 'startse_user';
const MSG_KEY = 'startse_msgs';

const TEMPO_EXISTENCIA = [['-6', 'Menos de 6 meses'], ['+6', 'Mais de 6 meses'], ['+1', 'Mais de 1 ano'], ['+5', 'Mais de 5 anos']];
const AREAS = [['ED', 'Ed-tech'], ['FT', 'Fintech'], ['AT', 'Agrotech']];
const MESSAGE_TAGS = { error: 'alert-danger', success: 'alert-success', warning: 'alert-warning', info: 'alert-info' };

// ---------- utilidades ----------

function esc(s) {
    return String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function hash(s) {
    let h = 5381;
    for (const c of String(s)) h = ((h << 5) + h + c.charCodeAt(0)) >>> 0;
    return 'h' + h.toString(16);
}

// Formata como o Django em pt-br: Decimal com 2 casas e vírgula
function decimal(n) { return Number(n).toFixed(2).replace('.', ','); }
// str() de um float do Python (5 -> "5.0")
function pyFloat(n) { n = Number(n); return Number.isInteger(n) ? n + '.0' : String(n); }
function float(n) { return pyFloat(n).replace('.', ','); }

function param(nome) { return new URLSearchParams(location.search).get(nome); }
function ir(url) { location.href = url; }
function hoje() { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), d.getDate()); }
function dataISO(dias) { const d = hoje(); d.setDate(d.getDate() + dias); return d.toISOString().slice(0, 10); }

// ---------- banco de dados ----------

function carregar() {
    let db = null;
    try { db = JSON.parse(localStorage.getItem(DB_KEY)); } catch (e) { db = null; }
    if (!db) { db = dadosExemplo(); salvar(db); }
    return db;
}
function salvar(db) { localStorage.setItem(DB_KEY, JSON.stringify(db)); }
function novoId(db, tabela) { db.seq[tabela] = (db.seq[tabela] || 0) + 1; return db.seq[tabela]; }

function usuarioLogado(db) {
    const id = Number(localStorage.getItem(USER_KEY));
    return db.users.find(u => u.id === id) || null;
}
function nomeUsuario(db, id) { return (db.users.find(u => u.id === id) || {}).username || ''; }

function valuation(empresa) { return (100 * Number(empresa.valor)) / Number(empresa.percentual_equity); }
function valuationProposta(pi) { return (100 * Number(pi.valor)) / Number(pi.percentual); }
function nomeArea(sigla) { return (AREAS.find(a => a[0] === sigla) || [sigla, sigla])[1]; }

function statusEmpresa(empresa) {
    const [a, m, d] = empresa.data_final_captacao.split('-').map(Number);
    if (hoje() > new Date(a, m - 1, d)) return '<span class="badge bg-success">Captação finalizada</span>';
    return '<span class="badge bg-primary">Em captação</span>';
}

// ---------- mensagens (como o django.contrib.messages) ----------

function mensagem(tipo, texto) {
    const lista = JSON.parse(sessionStorage.getItem(MSG_KEY) || '[]');
    lista.push({ tipo, texto });
    sessionStorage.setItem(MSG_KEY, JSON.stringify(lista));
}
function mostrarMensagens(el, comBr) {
    if (!el) return;
    const lista = JSON.parse(sessionStorage.getItem(MSG_KEY) || '[]');
    sessionStorage.removeItem(MSG_KEY);
    if (!lista.length) return;
    el.innerHTML = (comBr ? '<br>' : '') + lista.map(m => `<section class="alert ${MESSAGE_TAGS[m.tipo]}">${esc(m.texto)}</section>`).join('');
}

// ---------- arquivos (IndexedDB) ----------

function abrirArquivos() {
    return new Promise((res, rej) => {
        const r = indexedDB.open('startse_arquivos', 1);
        r.onupgradeneeded = () => r.result.createObjectStore('arquivos');
        r.onsuccess = () => res(r.result);
        r.onerror = () => rej(r.error);
    });
}
async function guardarArquivo(arquivo) {
    if (!arquivo || !arquivo.size) return null;
    const chave = 'f' + Date.now() + Math.random().toString(36).slice(2);
    const banco = await abrirArquivos();
    await new Promise((res, rej) => {
        const t = banco.transaction('arquivos', 'readwrite');
        t.objectStore('arquivos').put(arquivo, chave);
        t.oncomplete = res;
        t.onerror = () => rej(t.error);
    });
    return { ref: 'idb:' + chave, nome: arquivo.name };
}
async function apagarArquivo(arq) {
    if (!arq || !arq.ref.startsWith('idb:')) return;
    const banco = await abrirArquivos();
    banco.transaction('arquivos', 'readwrite').objectStore('arquivos').delete(arq.ref.slice(4));
}
async function urlArquivo(arq) {
    if (!arq) return '';
    if (!arq.ref.startsWith('idb:')) return arq.ref;
    const banco = await abrirArquivos();
    const blob = await new Promise(res => {
        const r = banco.transaction('arquivos').objectStore('arquivos').get(arq.ref.slice(4));
        r.onsuccess = () => res(r.result);
        r.onerror = () => res(null);
    });
    return blob ? URL.createObjectURL(blob) : '';
}

function pagina404() {
    document.title = 'Not Found';
    document.body.innerHTML = '<div class="container"><br><h1>Not Found</h1><p>The requested resource was not found on this server.</p></div>';
}

// ---------- dados de exemplo ----------

function logoSVG(sigla, fundo, cor) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="300" height="300"><rect width="300" height="300" rx="30" fill="${fundo}"/><text x="150" y="185" font-family="Arial, sans-serif" font-size="110" font-weight="bold" fill="${cor}" text-anchor="middle">${sigla}</text></svg>`;
    return { ref: 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg), nome: 'logo.svg' };
}

function pdfExemplo(titulo) {
    const texto = titulo.replace(/[()\\]/g, '');
    const conteudo = `BT /F1 24 Tf 72 720 Td (${texto}) Tj ET`;
    const objs = [
        '<< /Type /Catalog /Pages 2 0 R >>',
        '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
        '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>',
        `<< /Length ${conteudo.length} >>\nstream\n${conteudo}\nendstream`,
        '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>'
    ];
    let pdf = '%PDF-1.4\n';
    const pos = [];
    objs.forEach((o, i) => { pos.push(pdf.length); pdf += `${i + 1} 0 obj\n${o}\nendobj\n`; });
    const xref = pdf.length;
    pdf += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n` + pos.map(p => String(p).padStart(10, '0') + ' 00000 n \n').join('');
    pdf += `trailer\n<< /Size ${objs.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`;
    return { ref: 'data:application/pdf;base64,' + btoa(pdf), nome: titulo.toLowerCase().replace(/\s+/g, '_') + '.pdf' };
}

function dadosExemplo() {
    const db = { users: [], empresas: [], documentos: [], metricas: [], propostas: [], seq: {} };
    const usuario = (username) => { const id = novoId(db, 'users'); db.users.push({ id, username, senha: hash('123456') }); return id; };
    const demo = usuario('demo'), ana = usuario('ana'), joao = usuario('joao'), marina = usuario('marina'), rafael = usuario('rafael');

    const empresa = (dados) => { const id = novoId(db, 'empresas'); db.empresas.push({ id, pitch: null, ...dados }); return id; };
    const py = empresa({
        user: demo, nome: 'Pythonando For School', cnpj: '12.345.678/0001-90', site: 'https://pythonando.com.br',
        tempo_existencia: '+1', descricao: 'Ed-tech focada no ensino de programação para escolas, com trilhas de Python e acompanhamento dos alunos.',
        data_final_captacao: dataISO(120), percentual_equity: 10, estagio: 'MVPP', area: 'ED', publico_alvo: 'B2B',
        valor: 100000, logo: logoSVG('PY', '#2b1f6b', '#5eead4')
    });
    empresa({
        user: demo, nome: 'Pythonando Labs', cnpj: '98.765.432/0001-10', site: 'https://pythonando.com.br',
        tempo_existencia: '+6', descricao: 'Laboratório de projetos práticos com Django para quem está começando.',
        data_final_captacao: dataISO(-30), percentual_equity: 8, estagio: 'MVP', area: 'ED', publico_alvo: 'BTC',
        valor: 40000, logo: logoSVG('PL', '#1e1b4b', '#a5b4fc')
    });
    empresa({
        user: rafael, nome: 'AgroData', cnpj: '11.222.333/0001-44', site: 'https://agrodata.com.br',
        tempo_existencia: '+5', descricao: 'Sensores e painéis que ajudam pequenos produtores a acompanhar o solo e a irrigação.',
        data_final_captacao: dataISO(90), percentual_equity: 12, estagio: 'E', area: 'AT', publico_alvo: 'B2B',
        valor: 600000, logo: logoSVG('AD', '#14532d', '#bbf7d0')
    });
    empresa({
        user: rafael, nome: 'PayFácil', cnpj: '22.333.444/0001-55', site: 'https://payfacil.com.br',
        tempo_existencia: '+6', descricao: 'Maquininha e conta digital para microempreendedores, com taxas menores no Pix.',
        data_final_captacao: dataISO(60), percentual_equity: 15, estagio: 'MVPP', area: 'FT', publico_alvo: 'BTC',
        valor: 150000, logo: logoSVG('PF', '#7c2d12', '#fed7aa')
    });
    empresa({
        user: marina, nome: 'CodeKids', cnpj: '33.444.555/0001-66', site: 'https://codekids.com.br',
        tempo_existencia: '-6', descricao: 'Aulas de lógica de programação com jogos para crianças de 8 a 12 anos.',
        data_final_captacao: dataISO(45), percentual_equity: 20, estagio: 'I', area: 'ED', publico_alvo: 'BTC',
        valor: 50000, logo: logoSVG('CK', '#831843', '#fbcfe8')
    });
    empresa({
        user: marina, nome: 'Fintrack', cnpj: '44.555.666/0001-77', site: 'https://fintrack.com.br',
        tempo_existencia: '+5', descricao: 'Gestão financeira para pequenas empresas, com conciliação bancária automática.',
        data_final_captacao: dataISO(75), percentual_equity: 10, estagio: 'E', area: 'FT', publico_alvo: 'B2B',
        valor: 300000, logo: logoSVG('FT', '#0c4a6e', '#bae6fd')
    });

    for (const [titulo, empresaId] of [['Contrato social', py], ['Apresentação', py], ['Contrato social', 3], ['Plano de negócios', 4]]) {
        db.documentos.push({ id: novoId(db, 'documentos'), empresa: empresaId, titulo, arquivo: pdfExemplo(titulo) });
    }
    for (const [titulo, valor] of [['CAC', 200], ['LTV', 950]]) {
        db.metricas.push({ id: novoId(db, 'metricas'), empresa: py, titulo, valor });
    }
    const proposta = (dados) => db.propostas.push({ id: novoId(db, 'propostas'), selfie: null, rg: null, ...dados });
    proposta({ valor: 45000, percentual: 5, empresa: py, investidor: ana, status: 'PA' });
    proposta({ valor: 30000, percentual: 2, empresa: py, investidor: joao, status: 'PE' });
    proposta({ valor: 8000, percentual: 1, empresa: py, investidor: marina, status: 'PE' });
    proposta({ valor: 90000, percentual: 3, empresa: 3, investidor: ana, status: 'PA' });
    return db;
}

// ---------- usuários ----------

function paginaCadastro() {
    mostrarMensagens(document.getElementById('mensagens'), true);
    document.getElementById('form').addEventListener('submit', e => {
        e.preventDefault();
        const db = carregar();
        const f = new FormData(e.target);
        const username = f.get('username').trim();
        const senha = f.get('senha');
        const confirmar_senha = f.get('confirmar_senha');

        if (senha !== confirmar_senha) {
            mensagem('error', 'As senhas não coincidem');
            return ir('cadastro.html');
        }
        if (senha.length < 6) {
            mensagem('error', 'A senha deve possuir pelo menos 6 caracteres');
            return ir('cadastro.html');
        }
        if (!username || db.users.some(u => u.username === username)) {
            mensagem('error', 'Já existe um usuário com esse username');
            return ir('cadastro.html');
        }
        db.users.push({ id: novoId(db, 'users'), username, senha: hash(senha) });
        salvar(db);
        ir('logar.html');
    });
}

function paginaLogar() {
    mostrarMensagens(document.getElementById('mensagens'));
    document.getElementById('form').addEventListener('submit', e => {
        e.preventDefault();
        const db = carregar();
        const f = new FormData(e.target);
        const user = db.users.find(u => u.username === f.get('username').trim() && u.senha === hash(f.get('senha')));
        if (user) {
            localStorage.setItem(USER_KEY, user.id);
            return ir('cadastrar_empresa.html');
        }
        mensagem('error', 'Usuario ou senha inválidos');
        ir('logar.html');
    });
}

// ---------- empresários ----------

function exigirLogin(db) {
    const user = usuarioLogado(db);
    if (!user) { ir('logar.html'); return null; }
    return user;
}

function opcoes(lista) { return lista.map(([v, t]) => `<option value="${v}">${t}</option>`).join(''); }

function paginaCadastrarEmpresa() {
    const db = carregar();
    const user = exigirLogin(db);
    if (!user) return;
    mostrarMensagens(document.getElementById('mensagens'));
    document.getElementById('tempo_existencia').innerHTML = opcoes(TEMPO_EXISTENCIA);
    document.getElementById('area').innerHTML = opcoes(AREAS);

    document.getElementById('form').addEventListener('submit', async e => {
        e.preventDefault();
        const f = new FormData(e.target);
        const estagios = f.getAll('estagio');
        const dados = {
            user: user.id,
            nome: f.get('nome').trim(),
            cnpj: f.get('cnpj').trim(),
            site: f.get('site').trim(),
            tempo_existencia: f.get('tempo_existencia'),
            descricao: f.get('descricao'),
            data_final_captacao: f.get('data_final'),
            percentual_equity: parseInt(f.get('percentual_equity'), 10),
            estagio: estagios[estagios.length - 1],
            area: f.get('area'),
            publico_alvo: f.get('publico_alvo'),
            valor: Number(f.get('valor'))
        };
        // No Django esses casos caem no except e mostram "Erro interno do servidor."
        if (!dados.nome || !dados.data_final_captacao || !dados.estagio || !(dados.percentual_equity > 0) || !(dados.valor > 0) || dados.valor >= 1e7) {
            mensagem('error', 'Erro interno do servidor.');
            return ir('cadastrar_empresa.html');
        }
        try {
            dados.pitch = await guardarArquivo(f.get('pitch'));
            dados.logo = await guardarArquivo(f.get('logo'));
            const db2 = carregar();
            db2.empresas.push({ id: novoId(db2, 'empresas'), ...dados });
            salvar(db2);
        } catch (erro) {
            mensagem('error', 'Erro interno do servidor.');
            return ir('cadastrar_empresa.html');
        }
        mensagem('success', 'Empresa criada com sucesso.');
        ir('cadastrar_empresa.html');
    });
}

function paginaListarEmpresas() {
    const db = carregar();
    const user = exigirLogin(db);
    if (!user) return;
    mostrarMensagens(document.getElementById('mensagens'));
    // TODO: Realizar os filtros das empresas
    const empresas = db.empresas.filter(e => e.user === user.id);
    document.getElementById('empresas').innerHTML = empresas.map(e => `
                    <tr class="linha">
                        <td class="linha">${esc(e.nome)}</td>
                        <td class="linha">
                            <div class="progress">
                                <div class="progress-bar bg-success" role="progressbar" style="width: 25%" aria-valuenow="25" aria-valuemin="0" aria-valuemax="100"></div>
                            </div>
                        </td>
                        <td class="linha">${statusEmpresa(e)}</td>
                        <td class="linha"><a href="empresa.html?id=${e.id}" class="btn btn-indigo-normal">Abrir</a></td>
                    </tr>`).join('');
}

const ICONE_DOWNLOAD = `<svg xmlns="http://www.w3.org/2000/svg" width="30" height="30" style="color: white;" fill="currentColor" class="bi bi-download" viewBox="0 0 16 16"><path d="M.5 9.9a.5.5 0 0 1 .5.5v2.5a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-2.5a.5.5 0 0 1 1 0v2.5a2 2 0 0 1-2 2H2a2 2 0 0 1-2-2v-2.5a.5.5 0 0 1 .5-.5"/><path d="M7.646 11.854a.5.5 0 0 0 .708 0l3-3a.5.5 0 0 0-.708-.708L8.5 10.293V1.5a.5.5 0 0 0-1 0v8.793L5.354 8.146a.5.5 0 1 0-.708.708z"/></svg>`;
const ICONE_X = `<svg xmlns="http://www.w3.org/2000/svg" width="30" height="30" style="color: white;" fill="currentColor" class="bi bi-x-lg" viewBox="0 0 16 16"><path d="M2.146 2.854a.5.5 0 1 1 .708-.708L8 7.293l5.146-5.147a.5.5 0 0 1 .708.708L8.707 8l5.147 5.146a.5.5 0 0 1-.708.708L8 8.707l-5.146 5.147a.5.5 0 0 1-.708-.708L7.293 8z"/></svg>`;
const SETA_CIMA = `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="bi bi-caret-up-fill" style="color: #00ff00;" viewBox="0 0 16 16"><path d="m7.247 4.86-4.796 5.481c-.566.647-.106 1.659.753 1.659h9.592a1 1 0 0 0 .753-1.659l-4.796-5.48a1 1 0 0 0-1.506 0z"/></svg>`;
const SETA_BAIXO = `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" style="color: #ff0000;" class="bi bi-caret-down-fill" viewBox="0 0 16 16"><path d="M7.247 11.14 2.451 5.658C1.885 5.013 2.345 4 3.204 4h9.592a1 1 0 0 1 .753 1.659l-4.796 5.48a1 1 0 0 1-1.506 0z"/></svg>`;

async function listaDocumentos(documentos, comExcluir) {
    const itens = [];
    for (const doc of documentos) {
        const url = await urlArquivo(doc.arquivo);
        itens.push(`
            <div class="list_documentos">
                <div class="row">
                    <div class="col-md-2" style="text-align: center">
                        <a href="${url}" download="${esc(doc.arquivo ? doc.arquivo.nome : '')}">${ICONE_DOWNLOAD}</a>
                    </div>
                    <div class="col-md-6">${esc(doc.titulo)}</div>
                    <div class="col-md-4" style="text-align: right;">
                        ${comExcluir ? `<a href="#" data-excluir="${doc.id}">${ICONE_X}</a>` : ''}
                    </div>
                </div>
            </div>
            <br>`);
    }
    return itens.join('');
}

async function paginaEmpresa() {
    const db = carregar();
    const empresa = db.empresas.find(e => e.id === Number(param('id')));
    if (!empresa) return pagina404();
    const user = usuarioLogado(db);
    if (!user || empresa.user !== user.id) {
        mensagem('error', 'Essa empresa não é sua');
        return ir('listar_empresas.html');
    }
    mostrarMensagens(document.getElementById('mensagens'));

    const documentos = db.documentos.filter(d => d.empresa === empresa.id);
    const propostas = db.propostas.filter(p => p.empresa === empresa.id);

    let percentual_vendido = 0;
    for (const pi of propostas) {
        if (pi.status === 'PA') percentual_vendido += Number(pi.percentual);
    }
    const aceitas = propostas.filter(p => p.status === 'PA');
    const total_captado = aceitas.reduce((s, p) => s + Number(p.valor), 0);
    const valuation_atual = percentual_vendido !== 0 ? (100 * total_captado) / percentual_vendido : 0;
    const enviadas = propostas.filter(p => p.status === 'PE');

    document.getElementById('logo').src = await urlArquivo(empresa.logo);
    document.getElementById('nome').textContent = empresa.nome;
    document.getElementById('total_captado').textContent = aceitas.length ? decimal(total_captado) : '0';
    document.getElementById('barra_vendido').style.width = Math.trunc(percentual_vendido) + '%';
    document.getElementById('barra_venda').style.width = empresa.percentual_equity + '%';
    document.getElementById('valuation_atual').textContent = float(valuation_atual);
    document.getElementById('valuation').textContent = decimal(valuation(empresa));
    document.getElementById('documentos').innerHTML = await listaDocumentos(documentos, true);

    document.getElementById('propostas').innerHTML = enviadas.map(pi => `
                    <div class="bg-color-dark card-investimento">
                        <div class="row">
                            <div class="col-md">
                                <img src="img/foto_perfil.webp" class="foto-perfil" alt="">
                            </div>
                            <div class="col-md-5" style="text-align: left">
                                <span class="sub-fonte">${esc(nomeUsuario(db, pi.investidor))}</span>
                                <br>
                                <span class="sub-fonte2">R$ ${decimal(pi.valor)}</span>
                                <br>
                                <span class="sub-fonte2">${float(pi.percentual)}%
                                    ${valuationProposta(pi) >= valuation(empresa) ? SETA_CIMA : SETA_BAIXO}
                                </span>
                            </div>
                            <div class="col-md">
                                <a href="#" data-proposta="${pi.id}" data-acao="aceitar" class="btn btn-indigo-normal">Aceitar</a>
                                <br>
                                <a href="#" data-proposta="${pi.id}" data-acao="recusar" style="margin-top: 5px;" class="btn btn-danger">Negar</a>
                            </div>
                        </div>
                    </div>
                    <br>`).join('');

    document.body.addEventListener('click', async e => {
        const excluir = e.target.closest('[data-excluir]');
        const proposta = e.target.closest('[data-proposta]');
        if (excluir) {
            e.preventDefault();
            excluirDocumento(Number(excluir.dataset.excluir));
        } else if (proposta) {
            e.preventDefault();
            gerenciarProposta(Number(proposta.dataset.proposta), proposta.dataset.acao);
        }
    });

    document.getElementById('form_doc').addEventListener('submit', async e => {
        e.preventDefault();
        const f = new FormData(e.target);
        const arquivo = f.get('arquivo');
        const volta = `empresa.html?id=${empresa.id}`;
        if (!arquivo || !arquivo.size) {
            mensagem('error', 'Envie um arquivo');
            return ir(volta);
        }
        const extensao = arquivo.name.split('.');
        if (extensao[extensao.length - 1] !== 'pdf') {
            mensagem('error', "Envie apenas PDF's");
            return ir(volta);
        }
        const salvo = await guardarArquivo(arquivo);
        const db2 = carregar();
        db2.documentos.push({ id: novoId(db2, 'documentos'), empresa: empresa.id, titulo: f.get('titulo'), arquivo: salvo });
        salvar(db2);
        mensagem('success', 'Arquivo cadastrado com sucesso');
        ir(volta);
    });

    document.getElementById('form_metrica').addEventListener('submit', e => {
        e.preventDefault();
        const f = new FormData(e.target);
        const valor = Number(String(f.get('valor')).replace(',', '.'));
        const volta = `empresa.html?id=${empresa.id}`;
        if (!f.get('valor') || isNaN(valor)) {
            mensagem('error', 'Informe um valor numérico para a métrica');
            return ir(volta);
        }
        const db2 = carregar();
        db2.metricas.push({ id: novoId(db2, 'metricas'), empresa: empresa.id, titulo: f.get('titulo'), valor });
        salvar(db2);
        mensagem('success', 'Métrica cadastrada com sucesso');
        ir(volta);
    });
}

async function excluirDocumento(id) {
    const db = carregar();
    const documento = db.documentos.find(d => d.id === id);
    const empresa = db.empresas.find(e => e.id === documento.empresa);
    const user = usuarioLogado(db);
    if (!user || empresa.user !== user.id) {
        mensagem('error', 'Esse documento não é seu');
        return ir(`empresa.html?id=${empresa.id}`);
    }
    db.documentos = db.documentos.filter(d => d.id !== id);
    salvar(db);
    await apagarArquivo(documento.arquivo);
    mensagem('success', 'Documento excluído com sucesso');
    ir(`empresa.html?id=${empresa.id}`);
}

function gerenciarProposta(id, acao) {
    const db = carregar();
    const pi = db.propostas.find(p => p.id === id);
    if (acao === 'aceitar') {
        mensagem('success', 'Proposta aceita');
        pi.status = 'PA';
    } else if (acao === 'recusar') {
        mensagem('success', 'Proposta recusada');
        pi.status = 'PR';
    }
    salvar(db);
    ir(`empresa.html?id=${pi.empresa}`);
}

// ---------- investidores ----------

function paginaSugestao() {
    const db = carregar();
    const user = exigirLogin(db);
    if (!user) return;
    document.getElementById('areas').innerHTML = opcoes(AREAS);

    document.getElementById('form').addEventListener('submit', async e => {
        e.preventDefault();
        const f = new FormData(e.target);
        const tipo = f.get('tipo');
        const area = f.getAll('area');
        const valor = Number(f.get('valor')) || 0;

        let empresas = [];
        if (tipo === 'C') {
            empresas = db.empresas.filter(e => e.tempo_existencia === '+5' && e.estagio === 'E');
        } else if (tipo === 'D') {
            empresas = db.empresas.filter(e => ['-6', '+6', '+1'].includes(e.tempo_existencia) && e.estagio !== 'E');
        }
        empresas = empresas.filter(e => area.includes(e.area));

        const empresas_selecionadas = [];
        for (const empresa of empresas) {
            const percentual = (valor * 100) / valuation(empresa);
            if (percentual >= 1) empresas_selecionadas.push(empresa);
        }

        const cards = [];
        for (const empresa of empresas_selecionadas) {
            cards.push(`
                <div class="col-md">
                    <div class="card dark-color" style="width: 18rem; border: none;" >
                        <img class="card-img-top dark-color" src="${await urlArquivo(empresa.logo)}" alt="Card image cap">
                        <div class="card-body dark-color">
                        <h5 class="card-title">${esc(empresa.nome)}</h5>
                        <p class="card-text">${esc(empresa.descricao)}</p>
                        <a href="ver_empresa.html?id=${empresa.id}" class="btn btn-indigo">Acessar</a>
                        </div>
                    </div>
                </div>`);
        }
        document.getElementById('empresas').innerHTML = cards.join('');
    });
}

async function paginaVerEmpresa() {
    const db = carregar();
    const empresa = db.empresas.find(e => e.id === Number(param('id')));
    if (!empresa) return pagina404();
    mostrarMensagens(document.getElementById('mensagens'));

    const documentos = db.documentos.filter(d => d.empresa === empresa.id);
    const proposta_investimentos = db.propostas.filter(p => p.empresa === empresa.id && p.status === 'PA');
    let percentual_vendido = 0;
    for (const pi of proposta_investimentos) percentual_vendido += Number(pi.percentual);

    const limiar = (80 * empresa.percentual_equity) / 100;
    const concretizado = percentual_vendido >= limiar;
    const percentual_disponivel = empresa.percentual_equity - percentual_vendido;
    // TODO: Listar as métricas dinamicamente

    document.getElementById('logo').src = await urlArquivo(empresa.logo);
    document.getElementById('nome').textContent = empresa.nome;
    document.getElementById('area').textContent = nomeArea(empresa.area);
    document.getElementById('barra_vendido').style.width = Math.trunc(percentual_vendido) + '%';
    document.getElementById('barra_venda').style.width = empresa.percentual_equity + '%';
    document.getElementById(concretizado ? 'aviso_nao' : 'aviso_sim').remove();
    document.getElementById('descricao').textContent = empresa.descricao;
    document.getElementById('valuation').textContent = decimal(valuation(empresa));
    document.getElementById('percentual_equity').textContent = empresa.percentual_equity;
    document.getElementById('percentual_disponivel').textContent = float(percentual_disponivel);
    document.getElementById('publico_alvo').textContent = empresa.publico_alvo;
    const pitch = await urlArquivo(empresa.pitch);
    if (pitch) {
        const video = document.getElementById('pitch');
        video.innerHTML = `<source src="${pitch}" type="video/mp4">`;
        video.load();
    }
    document.getElementById('documentos').innerHTML = await listaDocumentos(documentos, false);

    document.getElementById('form').addEventListener('submit', e => {
        e.preventDefault();
        realizarProposta(empresa.id, new FormData(e.target));
    });
}

function realizarProposta(id, f) {
    const db = carregar();
    const user = exigirLogin(db);
    if (!user) return;
    const valor = f.get('valor');
    const percentual = f.get('percentual');
    const empresa = db.empresas.find(e => e.id === id);
    const volta = `ver_empresa.html?id=${id}`;

    if (!/^\d+$/.test(valor) || !/^\d+$/.test(percentual) || Number(percentual) === 0) {
        mensagem('warning', 'Informe o valor e o percentual em números inteiros.');
        return ir(volta);
    }

    const propostas_aceitas = db.propostas.filter(p => p.empresa === id && p.status === 'PA');
    let total = 0;
    for (const pa of propostas_aceitas) total = total + Number(pa.percentual);

    if (total + parseInt(percentual, 10) > empresa.percentual_equity) {
        mensagem('warning', 'O percentual solicitado ultrapassa o percentual máximo.');
        return ir(volta);
    }

    const valuation_proposta = (100 * parseInt(valor, 10)) / parseInt(percentual, 10);
    if (valuation_proposta < Math.trunc(valuation(empresa)) / 2) {
        mensagem('warning', `Seu valuation proposto foi R$${pyFloat(valuation_proposta)} e deve ser no mínimo R$${(valuation(empresa) / 2).toFixed(2)}`);
        return ir(volta);
    }

    const pi = { id: novoId(db, 'propostas'), valor: Number(valor), percentual: Number(percentual), empresa: id, investidor: user.id, status: 'AS', selfie: null, rg: null };
    db.propostas.push(pi);
    salvar(db);
    ir(`assinar_contrato.html?id=${pi.id}`);
}

function paginaAssinarContrato() {
    const db = carregar();
    const pi = db.propostas.find(p => p.id === Number(param('id')));
    if (!pi || pi.status !== 'AS') return pagina404();
    mostrarMensagens(document.getElementById('mensagens'));

    document.getElementById('form').addEventListener('submit', async e => {
        e.preventDefault();
        const f = new FormData(e.target);
        const selfie = await guardarArquivo(f.get('selfie'));
        const rg = await guardarArquivo(f.get('rg'));
        const db2 = carregar();
        const proposta = db2.propostas.find(p => p.id === pi.id);
        proposta.selfie = selfie;
        proposta.rg = rg;
        proposta.status = 'PE';
        salvar(db2);
        mensagem('success', 'Contrato assinado com sucesso, sua proposta foi enviada a empresa.');
        ir(`ver_empresa.html?id=${proposta.empresa}`);
    });
}

// ---------- início ----------

const PAGINAS = {
    cadastro: paginaCadastro,
    logar: paginaLogar,
    cadastrar_empresa: paginaCadastrarEmpresa,
    listar_empresas: paginaListarEmpresas,
    empresa: paginaEmpresa,
    sugestao: paginaSugestao,
    ver_empresa: paginaVerEmpresa,
    assinar_contrato: paginaAssinarContrato,
};

document.addEventListener('DOMContentLoaded', () => {
    const pagina = PAGINAS[document.body.dataset.page];
    if (pagina) pagina();
});
