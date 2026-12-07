import { renderApresentacao, renderFormacao, renderExperiencias, renderHabilidades, renderProjetos, renderCertificacoes } from './render.js';
import { initAdmin } from './admin.js';
import { initAuth } from './auth.js';
import { loadAll } from './api.js';

// Ainda não há PDF do currículo: o botão "nega" com um chacoalhão e mostra um aviso
function initCurriculo() {
    const btn = document.getElementById('curriculo-btn');
    const aviso = document.getElementById('curriculo-aviso');
    if (!btn || !aviso) return;

    let timer;
    btn.addEventListener('click', () => {
        btn.classList.remove('shake');
        void btn.offsetWidth; // reinicia a animação em cliques seguidos
        btn.classList.add('shake');

        aviso.classList.add('visivel');
        clearTimeout(timer);
        timer = setTimeout(() => aviso.classList.remove('visivel'), 2500);
    });
    btn.addEventListener('animationend', () => btn.classList.remove('shake'));
}

initCurriculo();

async function init() {
    await loadAll();

    renderApresentacao();
    renderFormacao();
    renderExperiencias();
    renderHabilidades();
    renderProjetos();
    renderCertificacoes();

    initAdmin();
    initAuth();
}

init();
