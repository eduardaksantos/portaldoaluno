// [FLUXO] Estado da página: dados vindos da API e filtros escolhidos
let cursos = [];
let matriculas = [];
const graficos = {};
const filtro = { cursoId: '', status: '', busca: '' };

// Paleta moderna (Índigo, Violeta, Esmeralda, Âmbar, Rosa, Ciano)
const CORES = ['#4f46e5', '#8b5cf6', '#10b981', '#f59e0b', '#ec4899', '#06b6d4'];
const STATUS = ['ATIVA', 'CONCLUIDA', 'CANCELADA'];

const $ = (id) => document.getElementById(id);
const esc = (t) => String(t ?? '').replace(/[&<>"']/g, (c) =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function nomeCurso(id) {
  const c = cursos.find((x) => x.id === id);
  return c ? c.nome : 'Curso ' + id;
}

// [FLUXO] Busca cursos e matrículas direto da API
async function carregar() {
  try {
    const [rc, rm] = await Promise.all([fetch('/cursos'), fetch('/matriculas')]);
    cursos = await rc.json();
    matriculas = await rm.json();
    $('erro').hidden = true;
    desenhar();
  } catch (e) {
    $('erro').hidden = false;
  }
}

// [TRANSF] Calcula e mostra os indicadores
function desenharKpis() {
  const total = matriculas.length;
  const concl = matriculas.filter((m) => m.status === 'CONCLUIDA').length;
  const taxa = total ? Math.round((concl / total) * 100) : 0;
  const carga = cursos.reduce((s, c) => s + Number(c.cargaHoraria || 0), 0);
  const media = cursos.length ? Math.round(carga / cursos.length) : 0;
  const itens = [['Cursos', cursos.length], ['Matrículas', total], ['Carga média', media + 'h'], ['Taxa de conclusão', taxa + '%']];
  $('kpis').innerHTML = itens.map(([t, v]) => `<div class="kpi"><span>${t}</span><strong>${v}</strong></div>`).join('');
}

function grafico(id, config) {
  if (graficos[id]) graficos[id].destroy();
  graficos[id] = new Chart($(id), config);
}

// [FLUXO] Clique num gráfico aplica o filtro na tabela
function filtrarPor(campo, valor) {
  filtro[campo] = String(valor);
  $(campo === 'cursoId' ? 'fCurso' : 'fStatus').value = filtro[campo];
  desenharTabela();
  $('tabela').scrollIntoView({ behavior: 'smooth' });
}

// [TRANSF] Agrupa os dados e desenha os 4 gráficos
function desenharGraficos() {
  const nomes = cursos.map((c) => c.nome);
  const porCurso = cursos.map((c) => matriculas.filter((m) => m.cursoId === c.id).length);
  const porStatus = STATUS.map((s) => matriculas.filter((m) => m.status === s).length);
  const ativos = cursos.filter((c) => c.status === 'ATIVO').length;
  const encerrados = cursos.filter((c) => c.status === 'ENCERRADO').length;
  const base = { maintainAspectRatio: false };
  const gradeSuave = { color: '#f1f5f9' };

  grafico('gMatCurso', {
    type: 'bar',
    data: { labels: nomes, datasets: [{ label: 'Matrículas', data: porCurso, backgroundColor: CORES, borderRadius: 6 }] },
    options: {
      ...base,
      plugins: { legend: { display: false } },
      scales: { x: { grid: { display: false } }, y: { beginAtZero: true, grid: gradeSuave, ticks: { precision: 0 } } },
      onClick: (e, el) => { if (el.length) filtrarPor('cursoId', cursos[el[0].index].id); }
    }
  });

  grafico('gStatus', {
    type: 'doughnut',
    data: { labels: STATUS, datasets: [{ data: porStatus, backgroundColor: ['#10b981', '#6366f1', '#f43f5e'], borderWidth: 2, borderColor: '#ffffff' }] },
    options: { ...base, cutout: '65%', onClick: (e, el) => { if (el.length) filtrarPor('status', STATUS[el[0].index]); } }
  });

  grafico('gCarga', {
    type: 'bar',
    data: { labels: nomes, datasets: [{ label: 'Horas', data: cursos.map((c) => Number(c.cargaHoraria)), backgroundColor: '#6366f1', borderRadius: 6 }] },
    options: {
      ...base,
      indexAxis: 'y',
      plugins: { legend: { display: false } },
      scales: { x: { grid: gradeSuave }, y: { grid: { display: false } } }
    }
  });

  grafico('gCursos', {
    type: 'pie',
    data: { labels: ['ATIVO', 'ENCERRADO'], datasets: [{ data: [ativos, encerrados], backgroundColor: ['#10b981', '#cbd5e1'], borderWidth: 2, borderColor: '#ffffff' }] },
    options: base
  });
}

function montarFiltros() {
  $('fCurso').innerHTML = '<option value="">Todos os cursos</option>' +
    cursos.map((c) => `<option value="${c.id}">${esc(c.nome)}</option>`).join('');
  $('fStatus').innerHTML = '<option value="">Todos os status</option>' +
    STATUS.map((s) => `<option>${s}</option>`).join('');
  $('fCurso').value = filtro.cursoId;
  $('fStatus').value = filtro.status;
}

// [TRANSF] Filtra as matrículas e monta as linhas da tabela
function desenharTabela() {
  const b = filtro.busca.toLowerCase();
  const lista = matriculas.filter((m) =>
    (!filtro.cursoId || m.cursoId === Number(filtro.cursoId)) &&
    (!filtro.status || m.status === filtro.status) &&
    (!b || m.aluno.toLowerCase().includes(b) || m.email.toLowerCase().includes(b)));
  $('contagem').textContent = '(' + lista.length + ' de ' + matriculas.length + ')';
  $('corpo').innerHTML = lista.length
    ? lista.map((m) => `<tr><td>${m.id}</td><td>${esc(m.aluno)}</td><td>${esc(m.email)}</td><td>${esc(nomeCurso(m.cursoId))}</td><td><span class="tag ${esc(m.status)}">${esc(m.status)}</span></td></tr>`).join('')
    : '<tr><td colspan="5">Nenhuma matrícula encontrada</td></tr>';
}

function desenhar() {
  desenharKpis();
  desenharGraficos();
  montarFiltros();
  desenharTabela();
}

$('fCurso').addEventListener('change', (e) => { filtro.cursoId = e.target.value; desenharTabela(); });
$('fStatus').addEventListener('change', (e) => { filtro.status = e.target.value; desenharTabela(); });
$('fBusca').addEventListener('input', (e) => { filtro.busca = e.target.value; desenharTabela(); });
$('limpar').addEventListener('click', () => {
  filtro.cursoId = ''; filtro.status = ''; filtro.busca = '';
  $('fBusca').value = '';
  montarFiltros();
  desenharTabela();
});
$('atualizar').addEventListener('click', carregar);

let timer = null;
$('auto').addEventListener('change', (e) => {
  clearInterval(timer);
  if (e.target.checked) timer = setInterval(carregar, 5000);
});

carregar();

// Inicia o modo ao vivo (5s) automaticamente e configura o botão de copiar link
timer = setInterval(carregar, 5000);

$('copiarLink').addEventListener('click', () => {
  const url = window.location.origin + '/painel/matricular.html';
  navigator.clipboard.writeText(url).then(() => {
    const btn = $('copiarLink');
    btn.textContent = 'Link copiado!';
    setTimeout(() => btn.textContent = 'Copiar link de matrícula', 2500);
  }).catch(() => {
    prompt('Copie o link abaixo para enviar:', url);
  });
});
