import { statusComponent } from './utils.js';
import { store } from './api.js';
import { isAdmin } from './auth.js';

// Cargo destacado em azul dentro do texto da apresentação
const CARGO_DESTAQUE = 'Desenvolvedor Full Stack';

const CATEGORIA_ICONS = {
    'Front-End': 'bi bi-code-slash',
    'Back-End': 'bi bi-server',
    'Ferramentas': 'bi bi-tools',
};

export function renderApresentacao() {
    const container = document.getElementById('apresentacao-container');
    if (!container) return;

    const { titulo, texto_negrito, texto_completo } = store.apresentacao;
    let textoRenderizado = texto_completo;
    if (texto_negrito && texto_completo.includes(texto_negrito)) {
        textoRenderizado = textoRenderizado.replace(texto_negrito, `<b>${texto_negrito}</b>`);
    }
    textoRenderizado = textoRenderizado.replace(CARGO_DESTAQUE, `<span class="destaque-cargo">${CARGO_DESTAQUE}</span>`);

    container.innerHTML = `
        <div class="card p-6" style="position: relative;">
            <button class="admin-edit-icon habilidades-edit-btn ${isAdmin ? '' : 'd-none'}" onclick="window.abrirEdicao('apresentacao')" title="Editar Apresentação">
                <i class="bi bi-pencil"></i>
            </button>
            <h2 class="text-3xl font-bold mb-4">${titulo}</h2>
            <p class="text-lg mb-0">${textoRenderizado}</p>
        </div>
    `;
}

export function renderFormacao() {
    const containerFormacao = document.getElementById('formacao-container');
    if (!containerFormacao) return;

    containerFormacao.innerHTML = store.formacao.map((curso, index) => `
         <div class="w-full">
            <div class="card p-4">
                <button class="admin-edit-icon habilidades-edit-btn ${isAdmin ? '' : 'd-none'}" onclick="window.abrirEdicao('formacao', ${index})" title="Editar Formação">
                    <i class="bi bi-pencil"></i>
                </button>
                <h5 class="text-xl font-semibold mb-2"><i class="bi bi-mortarboard-fill text-primary"></i>
                    ${curso.nome} ${curso.status ? (statusComponent('Cursando','green')): ''}</h5>
                <p class="m-0">${curso.local} | ${curso.inicio} - ${curso.fim}</p>
            </div>
        </div>
    `).join('');
}

export function renderExperiencias() {
    const containerExperiencia = document.getElementById('experiencia-container');
    if (!containerExperiencia) return;

    containerExperiencia.innerHTML = store.experiencias.map((card, i) => `
        <div class="w-full">
            <div class="card p-4">
                ${card.trabalhos.map((trabalho, j) => `
                    <div style="position: relative;">
                        <button class="admin-edit-icon habilidades-edit-btn ${isAdmin ? '' : 'd-none'}" onclick="window.abrirEdicao('experiencia', ${i}, ${j})" title="Editar Experiência">
                            <i class="bi bi-pencil"></i>
                        </button>
                        <h5 class="text-xl font-semibold mb-2">
                            ${trabalho.nome} - ${trabalho.local}
                            ${trabalho.atual ? statusComponent('Atual', 'green') : ''}
                        </h5>
                        <p class="text-sm mb-2">${trabalho.inicio} - ${trabalho.fim}</p>
                        <p class="m-0 mb-2">${trabalho.descricao}</p>
                        <p class="mb-0"><strong>Tecnologias:</strong> ${trabalho.tecnologias.join(', ')}</p>
                    </div>
                `).join('<hr class="my-4 border-gray-600" />')} 
            </div>
        </div>
    `).join('');
}

export function renderHabilidades() {
    const containerHabilidades = document.getElementById('habilidades-container');
    if (!containerHabilidades) return;
    
    const getIcon = (cat) => {
        if(cat === 'Front-End') return 'bi-code-slash';
        if(cat === 'Back-End') return 'bi-server';
        return 'bi-tools';
    };

    containerHabilidades.innerHTML = store.habilidades.map((categoria, i) => `
        <div class="col-md-4">
            <div class="card p-6 h-100">
                <h5 class="text-center text-xl font-semibold mb-4">
                    <i class="bi ${getIcon(categoria.categoria)}"></i> ${categoria.categoria}
                </h5>
                <div class="grid grid-cols-3 gap-3">
                    ${categoria.items.map((item, j) => `
                        <div class="tech-card" style="position: relative;">
                            <button class="admin-edit-icon habilidades-edit-btn ${isAdmin ? '' : 'd-none'}" style="top: 2px; right: 2px; width: 22px; height: 22px; font-size: 0.75rem; border-radius: 4px;" onclick="window.abrirEdicao('habilidade', ${i}, ${j})" title="Editar Habilidade">
                                <i class="bi bi-pencil"></i>
                            </button>
                            <img src="${item.img}" alt="${item.nome}" class="tech-icon">
                            <span class="tech-name">${item.nome}</span>
                        </div>
                    `).join('')} 
                </div>
            </div>
        </div>
    `).join('');
}

const BADGE_COLORS = [
    'bg-blue-500', 'bg-green-500', 'bg-red-500',
    'bg-purple-500', 'bg-pink-500', 'bg-indigo-500',
    'bg-teal-500', 'bg-orange-500', 'bg-cyan-500'
];

// Cores sorteadas por projeto, reaproveitadas no modal de detalhes para o card e o modal baterem
let coresProjetos = [];

function statusProjeto(projeto) {
    return projeto.finalizado
        ? statusComponent('Concluído', 'green')
        : statusComponent('Em Desenvolvimento', 'yellow');
}

function badgesTecnologias(tecnologias, cores) {
    return tecnologias.map((tech, i) => `
        <span class="badge ${cores[i % cores.length]} text-white border-0">${tech}</span>
    `).join('');
}

// No card aparecem no máximo LIMITE_TECS_CARD chips; passando disso, o último vira "+N" e a lista completa fica no modal
const LIMITE_TECS_CARD = 6;

function badgesTecnologiasCard(tecnologias, cores, index) {
    if (tecnologias.length <= LIMITE_TECS_CARD) return badgesTecnologias(tecnologias, cores);

    const visiveis = tecnologias.slice(0, LIMITE_TECS_CARD - 1);
    const ocultas = tecnologias.slice(LIMITE_TECS_CARD - 1);
    return `
        ${badgesTecnologias(visiveis, cores)}
        <button type="button" class="badge badge-mais-tecs" onclick="window.abrirDetalhesProjeto(${index})"
                title="${ocultas.join(', ')}" aria-label="Ver mais ${ocultas.length} tecnologias">
            +${ocultas.length}
        </button>
    `;
}

export function renderProjetos() {
    const containerProjetos = document.getElementById('projetos-container');
    if (!containerProjetos) return;

    coresProjetos = store.projetos.map(() => [...BADGE_COLORS].sort(() => 0.5 - Math.random()));

    containerProjetos.innerHTML = store.projetos.map((projeto, index) => `
        <div class="col-md-6">
            <div class="card h-100">
                <button class="admin-edit-icon habilidades-edit-btn ${isAdmin ? '' : 'd-none'}" onclick="window.abrirEdicao('projeto', ${index})" title="Editar Projeto">
                    <i class="bi bi-pencil"></i>
                </button>
                <div class="card-body flex flex-col">
                    <h5 class="text-xl font-semibold mb-3 text-center">
                        ${projeto.titulo}
                        ${statusProjeto(projeto)}
                    </h5>

                    <img src="${projeto.img}" alt="${projeto.titulo}" class="w-full h-64 object-cover rounded mb-4">

                    <p class="mb-3 flex-grow line-clamp-3">${projeto.descricao}</p>
                    <div class="flex flex-wrap gap-2 mb-4 items-center justify-center mt-auto">
                        ${badgesTecnologiasCard(projeto.tecnologias, coresProjetos[index], index)}
                    </div>

                    <div class="text-center mt-2">
                        <button type="button" onclick="window.abrirDetalhesProjeto(${index})"
                           class="btn-ver-detalhes cursor-pointer inline-block px-8 py-2.5 bg-blue-500 hover:bg-blue-400 text-white rounded-lg font-semibold border-2 border-blue-400 shadow-md hover:-translate-y-0.5 hover:shadow-lg transition-all duration-300">
                           Ver detalhes <i class="bi bi-arrow-right ms-1"></i>
                        </button>
                    </div>
                </div>
            </div>
        </div>
    `).join('');
}

// Linhas que começam com "- " viram itens de lista; o resto do texto (com <b>, <br/> etc.) passa como está
function textoComListas(texto) {
    const saida = [];
    let itens = [];
    const fecharLista = () => {
        if (itens.length) saida.push(`<ul>${itens.map(i => `<li>${i}</li>`).join('')}</ul>`);
        itens = [];
    };
    for (const linha of texto.split('\n')) {
        const item = linha.match(/^\s*-\s+(.*)$/);
        if (item) {
            itens.push(item[1]);
        } else {
            fecharLista();
            if (linha.trim()) saida.push(`<p>${linha}</p>`);
        }
    }
    fecharLista();
    return saida.join('');
}

window.abrirDetalhesProjeto = function(index) {
    const projeto = store.projetos[index];
    if (!projeto) return;

    const secao = (icone, titulo, texto) => texto ? `
        <section class="projeto-secao">
            <h6 class="projeto-secao-titulo"><i class="bi ${icone} me-2"></i>${titulo}</h6>
            <div class="projeto-secao-texto">${textoComListas(texto)}</div>
        </section>
    ` : '';

    document.getElementById('projeto-detalhes-titulo').innerHTML = `${projeto.titulo} ${statusProjeto(projeto)}`;

    document.getElementById('projeto-detalhes-corpo').innerHTML = `
        <img src="${projeto.img}" alt="${projeto.titulo}" class="projeto-detalhes-img mb-4">
        ${secao('bi-card-text', 'Descrição', projeto.descricao)}
        <section class="projeto-secao">
            <h6 class="projeto-secao-titulo"><i class="bi bi-cpu me-2"></i>Tecnologias</h6>
            <div class="flex flex-wrap gap-2">
                ${badgesTecnologias(projeto.tecnologias, coresProjetos[index] || BADGE_COLORS)}
            </div>
        </section>
        ${secao('bi-person-workspace', 'Minha Participação', projeto.participacao)}
        ${secao('bi-people', 'Soft-Skills Desenvolvidas', projeto.soft_skills)}
    `;

    document.getElementById('projeto-detalhes-rodape').innerHTML = projeto.link
        ? `<a href="${projeto.link}" target="_blank" rel="noopener noreferrer" style="text-decoration: none;"
              class="inline-block px-8 py-2.5 bg-blue-500 hover:bg-blue-400 text-white rounded-lg font-semibold border-2 border-blue-400 shadow-md hover:-translate-y-0.5 hover:shadow-lg transition-all duration-300">
              Acessar <i class="bi bi-box-arrow-up-right ms-1"></i>
           </a>`
        : `<span class="form-hint"><i class="bi bi-lock me-1"></i>Repositório não disponível publicamente</span>`;

    bootstrap.Modal.getOrCreateInstance(document.getElementById('projeto-detalhes-modal')).show();
};

export function renderCertificacoes() {
    const containerCertificacoes = document.getElementById('certificacoes-container');
    if (!containerCertificacoes) return;

    containerCertificacoes.innerHTML = store.certificacoes.map((cert, index) => {
        const isLink = !!cert.url;
        const icone = isLink ? 'bi-eye' : 'bi-filetype-pdf';
        const corBotao = isLink ? '!bg-blue-600' : '';
        const tooltip = isLink ? 'Acessar Certificado' : 'Ver PDF';

        return `
        <div class="col-md-6">
            <div class="card p-4">
                <button class="admin-edit-icon habilidades-edit-btn ${isAdmin ? '' : 'd-none'}" onclick="window.abrirEdicao('certificacao', ${index})" title="Editar Certificação">
                    <i class="bi bi-pencil"></i>
                </button>
                <div class="flex justify-between items-center">
                    <div>
                        <h6 class="text-lg font-semibold mb-2">
                            <i class="bi bi-award-fill text-warning"></i> ${cert.nome}
                        </h6>
                        <p class="m-0">${cert.instituicao} - ${cert.ano}</p>
                    </div>
                    
                    <a ${isLink ? `href="${cert.url}" target="_blank" rel="noopener noreferrer"` : ''} 
                       class="cert-pdf-btn cursor-pointer ${corBotao}" 
                       title="${tooltip}">
                        <i class="bi ${icone}"></i>
                    </a>
                </div>
            </div>
        </div>
        `;
    }).join('');
}
