// Trilhas da Serra do Cipó — listagem de trilhas
// Busca os dados em GET /api/trails e monta os cards na página.

const lista = document.getElementById('lista-trilhas');
const contagem = document.getElementById('contagem-trilhas');
const carregando = document.getElementById('estado-carregando');
const erro = document.getElementById('estado-erro');
const vazio = document.getElementById('estado-vazio');
const botaoTentar = document.getElementById('botao-tentar');

// Formata números como no Brasil (ex.: 2,5)
const formatadorNumero = new Intl.NumberFormat('pt-BR', {
  maximumFractionDigits: 1
});

function formatarDistancia(valor) {
  const numero = Number(valor);
  if (!Number.isFinite(numero)) return '—';
  return `${formatadorNumero.format(numero)} km`;
}

function formatarTempo(valor) {
  if (!valor) return '—';
  return String(valor);
}

function formatarAvaliacao(valor) {
  const numero = Number(valor);
  if (valor === null || valor === undefined || !Number.isFinite(numero)) return null;
  return formatadorNumero.format(numero);
}

function classeDificuldade(dificuldade) {
  const normalizada = String(dificuldade || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

  if (normalizada.includes('facil')) return 'trilha--facil';
  if (normalizada.includes('dificil')) return 'trilha--dificil';
  if (normalizada.includes('moderad')) return 'trilha--moderada';
  return '';
}

// Cria um item de dado (ex.: "Distância: 8 km")
function criarDado(rotulo, valor, classe) {
  const item = document.createElement('li');
  item.className = 'trilha__dado';

  const texto = document.createElement('span');
  texto.className = 'trilha__rotulo';
  texto.textContent = rotulo;

  const destaque = document.createElement('strong');
  destaque.className = 'trilha__valor';
  destaque.textContent = valor;
  if (classe) destaque.classList.add(classe);

  item.append(texto, destaque);
  return item;
}

function criarCard(trilha) {
  const item = document.createElement('li');
  item.className = 'trilha';

  const dificuldade = classeDificuldade(trilha.difficulty);
  if (dificuldade) item.classList.add(dificuldade);

  // Cabeçalho: nome + avaliação (quando existir)
  const topo = document.createElement('div');
  topo.className = 'trilha__topo';

  const nome = document.createElement('h3');
  nome.className = 'trilha__nome';
  nome.textContent = trilha.name || 'Trilha sem nome';
  topo.appendChild(nome);

  const avaliacao = formatarAvaliacao(trilha.rating);
  if (avaliacao) {
    const selo = document.createElement('span');
    selo.className = 'trilha__avaliacao';
    selo.title = `Avaliação: ${avaliacao} de 5`;

    const estrela = document.createElement('span');
    estrela.className = 'trilha__estrela';
    estrela.setAttribute('aria-hidden', 'true');
    estrela.textContent = '★';

    const valor = document.createElement('span');
    valor.textContent = `${avaliacao} / 5`;

    selo.append(estrela, valor);
    topo.appendChild(selo);
  }

  // Informações: dificuldade, distância e tempo estimado
  const dados = document.createElement('ul');
  dados.className = 'trilha__dados';

  dados.appendChild(
    criarDado('Dificuldade', String(trilha.difficulty || 'Não informada'), 'dificuldade')
  );
  dados.appendChild(criarDado('Distância', formatarDistancia(trilha.distance_km)));
  dados.appendChild(criarDado('Duração estimada', formatarTempo(trilha.estimated_time)));

  item.append(topo, dados);
  return item;
}

function mostrarEstado({ lista: mostrarLista, carregando: mostrarCarregando, erro: mostrarErro, vazio: mostrarVazio }) {
  carregando.hidden = !mostrarCarregando;
  erro.hidden = !mostrarErro;
  vazio.hidden = !mostrarVazio;
  lista.hidden = !mostrarLista;
}

async function carregarTrilhas() {
  mostrarEstado({ lista: false, carregando: true, erro: false, vazio: false });
  contagem.textContent = '';
  lista.replaceChildren();

  try {
    const resposta = await fetch('/api/trails', {
      headers: { Accept: 'application/json' }
    });

    if (!resposta.ok) {
      throw new Error(`Resposta HTTP ${resposta.status}`);
    }

    const trilhas = await resposta.json();

    if (!Array.isArray(trilhas) || trilhas.length === 0) {
      mostrarEstado({ lista: false, carregando: false, erro: false, vazio: true });
      contagem.textContent = 'Nenhuma trilha encontrada';
      return;
    }

    const fragmento = document.createDocumentFragment();
    trilhas.forEach((trilha) => fragmento.appendChild(criarCard(trilha)));
    lista.appendChild(fragmento);

    contagem.textContent = trilhas.length === 1
      ? '1 trilha encontrada'
      : `${trilhas.length} trilhas encontradas`;

    mostrarEstado({ lista: true, carregando: false, erro: false, vazio: false });
  } catch (falha) {
    console.error('Falha ao carregar as trilhas:', falha);
    mostrarEstado({ lista: false, carregando: false, erro: true, vazio: false });
    contagem.textContent = '';
  }
}

botaoTentar.addEventListener('click', carregarTrilhas);
carregarTrilhas();

// Rodapé: ano atual + data do último commit no GitHub (com fallback para hoje)
const GITHUB_USUARIO = 'jpedrooliveira-dl';
const GITHUB_REPOSITORIO = 'trilhasjaboserra'; // troque aqui se o nome do repositório mudar
const GITHUB_COMMITS_URL =
  `https://api.github.com/repos/${GITHUB_USUARIO}/${GITHUB_REPOSITORIO}/commits?per_page=1`;


  const CACHE_CHAVE = 'ultimoCommitCache';
const CACHE_DURACAO_MS = 12 * 60 * 60 * 1000; // 12 horas

async function obterDataUltimoCommit() {
  // 1. Tenta usar o cache
  try {
    const salvo = JSON.parse(localStorage.getItem(CACHE_CHAVE));
    if (salvo && Date.now() - salvo.salvoEm < CACHE_DURACAO_MS) {
      return new Date(salvo.data);
    }
  } catch {
    // cache corrompido ou indisponível: ignora e busca de novo
  }

  // 2. Cache vencido ou inexistente: busca no GitHub
  try {
    const resposta = await fetch(GITHUB_COMMITS_URL);
    if (!resposta.ok) throw new Error(`HTTP ${resposta.status}`);
    const commits = await resposta.json();
    const data = commits[0].commit.committer.date;

    try {
      localStorage.setItem(
        CACHE_CHAVE,
        JSON.stringify({ data, salvoEm: Date.now() })
      );
    } catch {}

    return new Date(data);
  } catch (falha) {
    console.error('Falha ao buscar o último commit:', falha);
    return null; // quem chamou usa a data de hoje como fallback
  }
}
  //teste
  console.log(GITHUB_COMMITS_URL)

function formatarDataExtenso(data) {
  const valor = data instanceof Date ? data : new Date(data);
  if (Number.isNaN(valor.getTime())) return null;
  return valor.toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: 'long',
    year: 'numeric'
  });
}

async function carregarUltimaAtualizacao() {
  const alvo = document.querySelector('.date-atualizacao');
  if (!alvo) return;

  // Fallback imediato: a data de hoje aparece mesmo se o GitHub demorar ou falhar
  const hoje = formatarDataExtenso(new Date());
  alvo.textContent = hoje;

  try {
    const resposta = await fetch(GITHUB_COMMITS_URL, {
      headers: { Accept: 'application/vnd.github+json' }
    });

    if (!resposta.ok) {
      throw new Error(`Resposta HTTP ${resposta.status}`);
    }

    const commits = await resposta.json();
    if (!Array.isArray(commits) || commits.length === 0) {
      throw new Error('Nenhum commit encontrado');
    }

    const commit = commits[0];
    const dataCommit = commit?.commit?.committer?.date || commit?.commit?.author?.date;
    const formatada = formatarDataExtenso(dataCommit);
    if (!formatada) {
      throw new Error('Data do commit inválida');
    }

    alvo.textContent = formatada;
  } catch (falha) {
    console.warn('Não foi possível buscar o último commit no GitHub; usando a data de hoje.', falha);
    alvo.textContent = hoje;
  }
}

(function () {
  var ano = document.getElementById("ano-atual");
  if (ano) ano.textContent = new Date().getFullYear();
})();

carregarUltimaAtualizacao();
