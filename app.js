// CONFIGURAÇÃO ÚNICA DA API DO GOOGLE APPS SCRIPT (Web App URL /exec)
const API_URL = "https://script.google.com/macros/s/AKfycbxmO-KEG0cSfYWi7BpWao0ot76NnZ_02Is0QreqsFMW3jE-cMM5tfzpWZZ3f7OOFn2g/exec";

let DATA = null;
let charts = {};
let isSubmitting = false;
let MES_COBERTURA = null;
const countUpFrames = new WeakMap();

const MESES_ABREV = ["jan.", "fev.", "mar.", "abr.", "mai.", "jun.", "jul.", "ago.", "set.", "out.", "nov.", "dez."];
const fmtBRL = (v) => "R$ " + Number(v || 0).toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const fmtPct = (v) => (Number(v || 0) * 100).toFixed(2).replace(".", ",") + "%";

function obterMesAnterior(ano, mes) {
  const dt = new Date(Number(ano), Number(mes) - 2, 1);
  const anoAnt = dt.getFullYear();
  const mesAnt = dt.getMonth() + 1;
  return {
    ano: anoAnt,
    mes: mesAnt,
    label: `${MESES_ABREV[mesAnt - 1]}/${String(anoAnt).slice(-2)}`,
    chave: `${anoAnt}-${String(mesAnt).padStart(2, "0")}`
  };
}

function parseAnoMesLabel_(labelStr) {
  const s = String(labelStr || "").replace(/^'+/, "").trim().toLowerCase();
  const m = s.match(/^([a-z]{3}\.)\/(\d{2})$/);
  if (!m) return null;
  const idx = MESES_ABREV.indexOf(m[1]);
  if (idx === -1) return null;
  const ano = 2000 + parseInt(m[2], 10);
  const mes = idx + 1;
  return { ano, mes, label: `${MESES_ABREV[idx]}/${m[2]}`, chave: `${ano}-${String(mes).padStart(2, "0")}` };
}

function parseDataBR_(str) {
  const m = String(str || "").trim().match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (!m) return 0;
  return new Date(Number(m[3]), Number(m[2]) - 1, Number(m[1])).getTime();
}

function getMesAtualStr() {
  const d = new Date();
  return `${MESES_ABREV[d.getMonth()]}/${String(d.getFullYear()).slice(-2)}`;
}

if (typeof Chart !== "undefined" && Chart.defaults) {
  Chart.defaults.devicePixelRatio = Math.min(window.devicePixelRatio || 1, 2);
  Chart.defaults.animation = false;
}

function destruirGrafico_(chave) {
  try {
    if (charts[chave]) {
      charts[chave].destroy();
      delete charts[chave];
    }
  } catch (e) {}
}

function temaPorHorario() {
  const hora = new Date().getHours();
  return (hora >= 6 && hora < 18) ? "light" : "dark";
}

function aplicarTemaInicial() {
  const salvoManual = localStorage.getItem("theme_manual");
  const temaSalvo = localStorage.getItem("theme");
  const tema = (salvoManual === "1" && (temaSalvo === "light" || temaSalvo === "dark"))
    ? temaSalvo
    : temaPorHorario();
  document.documentElement.setAttribute("data-theme", tema);
  if (salvoManual !== "1") localStorage.setItem("theme", tema);
}

function dispararAnimacaoDinheiro(direcao, origemEl) {
  const ehEntrada = direcao === "in";
  const mainEl = document.querySelector(".main");
  if (mainEl) {
    mainEl.classList.remove("money-pulse-in", "money-pulse-out");
    void mainEl.offsetWidth;
    mainEl.classList.add(ehEntrada ? "money-pulse-in" : "money-pulse-out");
  }

  const layer = document.getElementById("money-fx-layer");
  if (!layer) return;

  const rect = origemEl && origemEl.getBoundingClientRect
    ? origemEl.getBoundingClientRect()
    : { left: window.innerWidth * 0.5, top: window.innerHeight * 0.5, width: 120, height: 40 };

  const baseX = rect.left + rect.width * 0.5;
  const baseY = rect.top + rect.height * 0.5;
  const qtd = 5;

  for (let i = 0; i < qtd; i++) {
    const p = document.createElement("span");
    p.className = `rs-particle ${ehEntrada ? "in" : "out"}`;
    p.textContent = ehEntrada ? "+R$" : "-R$";
    const offsetX = (i - (qtd - 1) / 2) * 24 + ((Math.random() - 0.5) * 14);
    const driftX = (Math.random() - 0.5) * 34;
    p.style.left = `${Math.max(12, Math.min(window.innerWidth - 64, baseX + offsetX))}px`;
    p.style.top = `${Math.max(24, Math.min(window.innerHeight - 44, baseY + (Math.random() - 0.5) * 12))}px`;
    p.style.setProperty("--dx", `${driftX.toFixed(1)}px`);
    p.style.animationDelay = `${(i * 0.05).toFixed(2)}s`;
    layer.appendChild(p);
    setTimeout(() => p.remove(), 1300);
  }
}

function animateCountUp(el, targetValue, formatter, duration = 350) {
  if (!el) return;
  const prevRaf = countUpFrames.get(el);
  if (prevRaf) cancelAnimationFrame(prevRaf);

  const destino = Number(targetValue || 0);
  if (!Number.isFinite(destino)) { el.textContent = formatter(0); return; }

  const inicio = performance.now();
  const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);

  function tick(agora) {
    const progresso = Math.min(1, (agora - inicio) / duration);
    const atual = destino * easeOutCubic(progresso);
    el.textContent = formatter(progresso >= 1 ? destino : atual);
    if (progresso < 1) countUpFrames.set(el, requestAnimationFrame(tick));
    else countUpFrames.delete(el);
  }

  countUpFrames.set(el, requestAnimationFrame(tick));
}

function initVanillaTilt() {
  if (window.matchMedia && window.matchMedia("(max-width: 720px)").matches) return;
  if (typeof VanillaTilt === "undefined") return;
  const targets = Array.from(document.querySelectorAll(".tilt-card"))
    .filter((el) => !el.querySelector("canvas"));
  targets.forEach((el) => { if (el.vanillaTilt) el.vanillaTilt.destroy(); });
  VanillaTilt.init(targets, { max: 5, speed: 350, glare: true, "max-glare": 0.14 });
}

function showToast(msg) {
  const t = document.getElementById("toast");
  if (!t) return;
  t.textContent = msg;
  t.style.display = "block";
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => { t.style.display = "none"; }, 3500);
}

async function apiGet(action = "dashboard", extraParams = {}) {
  const query = new URLSearchParams(Object.assign({ action }, extraParams)).toString();
  const sep = API_URL.includes("?") ? "&" : "?";
  const resp = await fetch(`${API_URL}${sep}${query}`, { method: "GET", redirect: "follow" });
  if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
  const json = await resp.json();
  if (!json.ok) throw new Error(json.error || "Erro na resposta da API.");
  return json;
}

async function apiPost(payload) {
  const resp = await fetch(API_URL, {
    method: "POST", redirect: "follow",
    headers: { "Content-Type": "text/plain;charset=utf-8" },
    body: JSON.stringify(payload)
  });
  if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
  const json = await resp.json();
  if (!json.ok) throw new Error(json.error || "Erro ao executar ação.");
  return json;
}

function nav(id, btn) {
  document.querySelectorAll(".section").forEach(s => s.classList.remove("active"));
  document.querySelectorAll(".nav-item").forEach(b => b.classList.remove("active"));
  const targetSec = document.getElementById("sec-" + id);
  if (targetSec) targetSec.classList.add("active");
  const navBtn = btn || document.querySelector(`.nav-item[data-nav="${id}"]`);
  if (navBtn) {
    navBtn.classList.add("active");
    document.getElementById("header-title").textContent = navBtn.textContent.replace(/^[^\s]+\s/, "");
  }
  if (DATA) {
    setTimeout(() => {
      if (id === "visao") {
        renderGraficoEvolucao_(DATA.evolucaoPatrimonio || []);
        renderGraficoAlocacao_(DATA.alocacao || []);
      } else if (id === "despesas") {
        renderDespesasMes();
      } else if (id === "proventos") {
        renderGraficoProventos_(DATA.matrizProv || []);
      }
    }, 80);
  }
  if (id === "simulador") atualizarRegrasSimulador();
  if (id === "aporte") simularAporteCarteira();
}

function abrirAbaViaKpi(id, opts = {}) {
  const btn = document.querySelector(`.nav-item[data-nav="${id}"]`);
  nav(id, btn);
  if (id === "despesas" && opts.mes === "ATUAL") voltarMesAtual("desp");
  else if (id === "proventos" && opts.mes === "ATUAL") {
    const selProv = document.getElementById("filtro-mes-prov");
    if (selProv) {
      const mesAtual = getMesAtualStr();
      selProv.value = Array.from(selProv.options).some(o => o.value === mesAtual) ? mesAtual : "TODOS";
      renderProventosMes();
    }
  }
}

function toggleTheme() {
  const isLight = document.documentElement.getAttribute("data-theme") === "light";
  const proximo = isLight ? "dark" : "light";
  document.documentElement.setAttribute("data-theme", proximo);
  localStorage.setItem("theme", proximo);
  localStorage.setItem("theme_manual", "1");
  if (DATA) renderAll();
}

function togglePrivacy() {
  const ativo = document.body.classList.toggle("privacy-on");
  const btnPriv = document.getElementById("btn-privacy");
  if (btnPriv) btnPriv.textContent = ativo ? "🙈 Mostrar" : "👁️ Ocultar";
  localStorage.setItem("privacy_mode", ativo ? "1" : "0");
}

function fecharModal() {
  const modal = document.getElementById("modal-overlay");
  if (modal) modal.classList.remove("open");
}

async function carregarDados() {
  let res;
  try {
    showToast("Carregando dados...");
    res = await apiGet("dashboard");
  } catch (err) {
    console.error("Erro na API:", err);
    showToast("Sem conexão com a planilha no momento. Tente atualizar.");
    return;
  }
  try {
    DATA = res.data;
    renderAll();
    showToast("Dados atualizados!");
  } catch (err) {
    console.error("Erro ao renderizar painel:", err);
    showToast("Erro ao renderizar dados: " + (err.message || err));
  }
}

function popularSeletoresMes() {
  if (!DATA) return;
  const mesAtual = getMesAtualStr();
  const mesesHist = (DATA.despesas && DATA.despesas.historico) ? DATA.despesas.historico.map(h => h.mes) : [];
  const mesesDesp = [...new Set([mesAtual, ...mesesHist, ...((DATA.detalhesDespesas || []).map(d => d.mesRef).filter(Boolean))])];
  const mesesMatriz = (DATA.matrizProv || []).map(m => m.mes).filter(Boolean);
  const mesesProv = ["TODOS", ...new Set([mesAtual, ...mesesMatriz, ...((DATA.proventosPorAtivo || []).flatMap(p => (p.historico || []).map(h => h.mesRef)).filter(Boolean))])];

  const selDesp = document.getElementById("filtro-mes-desp");
  if (selDesp) {
    selDesp.innerHTML = mesesDesp.map(m => `<option value="${m}">${m}</option>`).join("");
    selDesp.value = mesAtual;
  }

  const selProv = document.getElementById("filtro-mes-prov");
  if (selProv) {
    selProv.innerHTML = mesesProv.map(m => `<option value="${m}">${m === "TODOS" ? "Todos os meses" : m}</option>`).join("");
    selProv.value = Array.from(selProv.options).some(o => o.value === mesAtual) ? mesAtual : "TODOS";
  }

  const selYocTotal = document.getElementById("filtro-mes-yoc-total");
  if (selYocTotal) {
    const opcoesMes = [...new Set([mesAtual, ...mesesMatriz])];
    selYocTotal.innerHTML = opcoesMes.map(m => `<option value="${m}">${m}</option>`).join("");
    selYocTotal.value = mesAtual;
  }
}

function voltarMesAtual(tipo) {
  const mesAtual = getMesAtualStr();
  if (tipo === "desp") {
    const el = document.getElementById("filtro-mes-desp");
    if (el) el.value = mesAtual;
    renderDespesasMes();
  } else {
    const el = document.getElementById("filtro-mes-prov");
    if (el) el.value = mesAtual;
    renderProventosMes();
  }
}

function alternarMesCobertura(mesAlvo) {
  const mesAtual = getMesAtualStr();
  const parsedAtual = parseAnoMesLabel_(mesAtual);
  const antInfo = parsedAtual ? obterMesAnterior(parsedAtual.ano, parsedAtual.mes) : { label: "nov./26" };

  if (mesAlvo === "dez" || mesAlvo === "atual") {
    MES_COBERTURA = mesAtual;
  } else if (mesAlvo === "nov" || mesAlvo === "anterior") {
    MES_COBERTURA = antInfo.label;
  } else {
    MES_COBERTURA = mesAlvo;
  }

  document.getElementById("btn-cob-dez")?.classList.toggle("active", MES_COBERTURA === mesAtual);
  document.getElementById("btn-cob-nov")?.classList.toggle("active", MES_COBERTURA !== mesAtual);
  renderCoberturaGastos();
}

function obterGastoDoMes_(mesLabel) {
  if (!DATA || !DATA.despesas) return 0;
  const mesAtual = getMesAtualStr();
  const hist = (DATA.despesas.historico || []).find(h => h.mes === mesLabel);
  if (hist && Number(hist.gastos) > 0) return Number(hist.gastos);
  const somaDiaria = (DATA.detalhesDespesas || [])
    .filter(d => d.mesRef === mesLabel)
    .reduce((acc, d) => acc + Number(d.valor || 0), 0);
  if (somaDiaria > 0) return somaDiaria;
  return mesLabel === mesAtual ? Number(DATA.despesas.gastoMes || 0) : 0;
}

function obterProventosDoMes_(mesLabel) {
  if (!DATA) return 0;
  const itemMatriz = (DATA.matrizProv || []).find(m => m.mes === mesLabel);
  if (itemMatriz) return Number(itemMatriz.total || 0);
  const somaPorAtivo = (DATA.proventosPorAtivo || []).reduce((acc, p) => {
    const itens = (p.historico || []).filter(h => h.mesRef === mesLabel);
    return acc + itens.reduce((s, x) => s + Number(x.valor || 0), 0);
  }, 0);
  return somaPorAtivo;
}

function renderCoberturaGastos() {
  if (!DATA) return;
  const mesAtual = getMesAtualStr();
  const parsedAtual = parseAnoMesLabel_(mesAtual);
  const antInfo = parsedAtual ? obterMesAnterior(parsedAtual.ano, parsedAtual.mes) : { label: "nov./26" };

  if (!MES_COBERTURA) MES_COBERTURA = mesAtual;

  const mesSelecionado = (MES_COBERTURA === "dez" || MES_COBERTURA === "atual")
    ? mesAtual
    : (MES_COBERTURA === "nov" ? antInfo.label : MES_COBERTURA);

  const parsedSel = parseAnoMesLabel_(mesSelecionado);
  const mesBaseAnteriorLabel = parsedSel ? obterMesAnterior(parsedSel.ano, parsedSel.mes).label : antInfo.label;

  const btnAtual = document.getElementById("btn-cob-dez");
  const btnAnt = document.getElementById("btn-cob-nov");
  if (btnAtual) {
    btnAtual.textContent = mesAtual.replace(".", "");
    btnAtual.classList.toggle("active", mesSelecionado === mesAtual);
  }
  if (btnAnt) {
    btnAnt.textContent = mesBaseAnteriorLabel.replace(".", "");
    btnAnt.classList.toggle("active", mesSelecionado !== mesAtual);
  }

  const gastoAlvo = Math.max(0, Number(obterGastoDoMes_(mesSelecionado) || 0));
  const baseRealPlanilha = (mesSelecionado === mesAtual && DATA.despesas)
    ? Math.max(0, Number(DATA.despesas.gastoMes || 0) + Number(DATA.despesas.saldoMes || 0))
    : 0;
  const baseOrcamento = baseRealPlanilha > 0
    ? baseRealPlanilha
    : Math.max(0, Number(obterProventosDoMes_(mesBaseAnteriorLabel) || 0));

  const badgeEl = document.getElementById("cob-badge");
  const barEl = document.getElementById("cob-bar");
  const baseGastoEl = document.getElementById("cob-base-gasto");
  const sobraEl = document.getElementById("cob-sobra");
  if (!badgeEl || !barEl || !baseGastoEl || !sobraEl) return;

  if (baseOrcamento <= 0) {
    badgeEl.textContent = "0% Usado";
    badgeEl.className = "badge badge-blue";
    barEl.style.width = "0%";
    barEl.className = "prog-fill neon-cyan";
    baseGastoEl.textContent = `Base ${mesBaseAnteriorLabel.replace(".", "")}: R$ 0,00 • Gasto ${mesSelecionado.replace(".", "")}: ${fmtBRL(gastoAlvo)}`;
    sobraEl.textContent = gastoAlvo > 0 ? `Falta cobrir: ${fmtBRL(gastoAlvo)}` : "Sobra: R$ 0,00";
    sobraEl.style.color = gastoAlvo > 0 ? "#fb7185" : "var(--text-muted)";
    return;
  }

  const pctUsado = gastoAlvo <= 0 ? 0 : (gastoAlvo / baseOrcamento) * 100;
  const sobra = baseOrcamento - gastoAlvo;

  badgeEl.textContent = `${pctUsado.toFixed(1).replace(".", ",")}% Usado`;
  let clsBar = "neon-green", clsBadge = "badge-green";
  if (pctUsado >= 90) { clsBar = "neon-red"; clsBadge = "badge-red"; }
  else if (pctUsado >= 60) { clsBar = "neon-amber"; clsBadge = "badge-amber"; }
  badgeEl.className = `badge ${clsBadge}`;

  barEl.style.width = `${Math.min(100, Math.max(0, pctUsado)).toFixed(1)}%`;
  barEl.className = `prog-fill ${clsBar}`;

  baseGastoEl.textContent = `Base ${mesBaseAnteriorLabel.replace(".", "")}: ${fmtBRL(baseOrcamento)} • Gasto ${mesSelecionado.replace(".", "")}: ${fmtBRL(gastoAlvo)}`;
  sobraEl.textContent = sobra >= 0 ? `Sobra: ${fmtBRL(sobra)}` : `Estouro: ${fmtBRL(Math.abs(sobra))}`;
  sobraEl.style.color = sobra >= 0 ? "#34d399" : "#fb7185";
}

function renderBarrasRendaPassiva() {
  if (!DATA) return;
  const { kpis, matrizProv } = DATA;
  const mesAtual = getMesAtualStr();
  const mesSel = document.getElementById("filtro-mes-yoc-total")?.value || mesAtual;
  const objMes = (matrizProv || []).find(m => m.mes === mesSel);

  const invFIIs = kpis.valorInvestidoFIIs || 0;
  const provFIIs = objMes ? objMes.fiis : (kpis.proventosFIIsMesAtual || 0);
  const yocFIIsPct = invFIIs > 0 ? (provFIIs / invFIIs) * 100 : 0;

  const yocBadge = document.getElementById("yoc-badge");
  const yocValor = document.getElementById("yoc-valor");
  const yocBar = document.getElementById("yoc-bar");
  if (yocBadge && yocValor && yocBar) {
    yocBadge.textContent = `${yocFIIsPct.toFixed(2).replace(".", ",")}% a.m.`;
    yocValor.textContent = fmtBRL(provFIIs);
    yocBar.style.width = `${Math.min(100, (yocFIIsPct / 1.0) * 100).toFixed(1)}%`;
    yocBar.className = `prog-fill ${yocFIIsPct >= 1.0 ? "neon-green" : "neon-cyan"}`;
  }

  const totalInvGeral = kpis.totalInvestido || 0;
  const totalRecebidoMes = objMes ? objMes.total : (kpis.proventosMesAtual ?? kpis.proventosMesCard ?? 0);
  const yocTotalPct = totalInvGeral > 0 ? (totalRecebidoMes / totalInvGeral) * 100 : 0;
  const metaTotalPct = 0.85;

  const yocTotalBadge = document.getElementById("yoc-total-badge");
  const yocTotalValor = document.getElementById("yoc-total-valor");
  const yocTotalBar = document.getElementById("yoc-total-bar");
  if (yocTotalBadge && yocTotalValor && yocTotalBar) {
    yocTotalBadge.textContent = `${yocTotalPct.toFixed(2).replace(".", ",")}% a.m.`;
    yocTotalValor.textContent = fmtBRL(totalRecebidoMes);
    yocTotalBar.style.width = `${Math.min(100, (yocTotalPct / metaTotalPct) * 100).toFixed(1)}%`;
    yocTotalBar.className = `prog-fill ${yocTotalPct >= metaTotalPct ? "neon-green" : "neon-cyan"}`;
  }
}

function prepararCanvas_(idCanvas, chave, alturaPx = 260) {
  destruirGrafico_(chave);
  const canvas = document.getElementById(idCanvas);
  if (!canvas) return null;
  try {
    const existente = (typeof Chart !== "undefined" && Chart.getChart) ? Chart.getChart(canvas) : null;
    if (existente) existente.destroy();
  } catch (e) {}
  if (canvas.parentElement) {
    canvas.parentElement.style.position = "relative";
    canvas.parentElement.style.minHeight = alturaPx + "px";
    canvas.parentElement.style.height = alturaPx + "px";
    canvas.parentElement.style.width = "100%";
  }
  canvas.style.pointerEvents = "auto";
  canvas.style.touchAction = "manipulation";
  return canvas;
}

function renderGraficoGastos_(valoresGrafico) {
  try {
    const canvasG = prepararCanvas_("chartGastos", "gastos", 260);
    if (!canvasG) return;
    const ativas = (valoresGrafico || []).filter(c => Number(c.atual) > 0);
    const labels = ativas.length ? ativas.map(c => c.nome) : ["Sem gastos"];
    const dados = ativas.length ? ativas.map(c => Number(c.atual)) : [1];

    charts.gastos = new Chart(canvasG, {
      type: "doughnut",
      data: {
        labels,
        datasets: [{
          data: dados,
          backgroundColor: ativas.length
            ? ["#f43f5e", "#f97316", "#22d3ee", "#3b82f6", "#10b981", "#f59e0b", "#8b5cf6", "#64748b"]
            : ["#475569"]
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: false,
        plugins: { legend: { position: "top" }, tooltip: { enabled: true } }
      }
    });
  } catch (e) {}
}

function renderGraficoEvolucao_(evol) {
  try {
    const canvasE = prepararCanvas_("chartEvolucao", "evol", 260);
    if (!canvasE) return;
    const lista = Array.isArray(evol) ? evol : [];
    charts.evol = new Chart(canvasE, {
      type: "line",
      data: {
        labels: lista.map(e => e.mes),
        datasets: [{
          label: "Patrimônio (R$)",
          data: lista.map(e => Number(e.total || 0)),
          borderColor: "#22d3ee",
          backgroundColor: "rgba(34, 211, 238, 0.22)",
          fill: true,
          tension: 0.3
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: false,
        plugins: { tooltip: { enabled: true } }
      }
    });
  } catch (e) {}
}

function renderGraficoAlocacao_(aloc) {
  try {
    const canvasA = prepararCanvas_("chartAlocacao", "aloc", 260);
    if (!canvasA) return;
    const lista = Array.isArray(aloc) ? aloc : [];
    charts.aloc = new Chart(canvasA, {
      type: "doughnut",
      data: {
        labels: lista.map(a => a.classe),
        datasets: [{
          data: lista.map(a => Number(a.atual || 0)),
          backgroundColor: ["#22d3ee", "#10b981", "#f59e0b", "#8b5cf6", "#f43f5e", "#6366f1"]
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: false,
        plugins: { legend: { position: "top" }, tooltip: { enabled: true } }
      }
    });
  } catch (e) {}
}

function renderGraficoProventos_(provs) {
  try {
    const canvasP = prepararCanvas_("chartProventos", "prov", 260);
    if (!canvasP) return;
    const lista = Array.isArray(provs) ? provs : [];
    charts.prov = new Chart(canvasP, {
      type: "bar",
      data: {
        labels: lista.map(p => p.mes),
        datasets: [
          { label: "FIIs/Infra", data: lista.map(p => Number(p.fiis || 0)), backgroundColor: "#22d3ee" },
          { label: "Ações", data: lista.map(p => Number(p.acoes || 0)), backgroundColor: "#10b981" },
          { label: "Renda Fixa", data: lista.map(p => Number(p.rf || 0)), backgroundColor: "#f59e0b" },
          { label: "Uber/Extra", data: lista.map(p => Number(p.extra || 0)), backgroundColor: "#8b5cf6" }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: false,
        plugins: { tooltip: { enabled: true } },
        scales: { x: { stacked: true }, y: { stacked: true } }
      }
    });
  } catch (e) {}
}

function renderDespesasMes() {
  if (!DATA || !DATA.despesas) return;
  const mesSel = document.getElementById("filtro-mes-desp")?.value || getMesAtualStr();
  const cats = DATA.despesas.categorias || [];
  const histItem = (DATA.despesas.historico || []).find(h => h.mes === mesSel);
  const detalhes = (DATA.detalhesDespesas || []).filter(d => d.mesRef === mesSel);

  let totalMes = 0;
  const valoresGrafico = [];

  const tbodyCats = document.querySelector("#tbl-cats tbody");
  if (tbodyCats) {
    tbodyCats.innerHTML = cats.map((c, idx) => {
      const nomeCat = String(c.nome || "");
      const valHist = (histItem && histItem.porCategoria) ? Number(histItem.porCategoria[idx] || 0) : 0;
      const valDiario = detalhes
        .filter(d => String(d.categoria || "").toLowerCase() === nomeCat.toLowerCase())
        .reduce((acc, x) => acc + Number(x.valor || 0), 0);
      const valFinal = valHist > 0 ? valHist : valDiario;
      totalMes += valFinal;
      valoresGrafico.push({ nome: nomeCat, atual: valFinal });

      const media12m = Number(c.media12m || 0);
      const ratio = media12m > 0 ? (valFinal / media12m) * 100 : 0;
      const clsBar = ratio > 100 ? "neon-red" : (ratio >= 80 ? "neon-amber" : "neon-green");
      const iconeSem = ratio > 100 ? "🔴" : (ratio >= 80 ? "🟡" : "🟢");

      return `<tr class="clickable-row" onclick="abrirModalCategoria('${nomeCat.replace(/'/g, "\\'")}', '${mesSel}')">
        <td>
          <div><b>${iconeSem} ${nomeCat}</b> 🔍</div>
          <div class="prog-track" style="height:6px;margin-top:4px;"><div class="prog-fill ${clsBar}" style="width:${Math.min(100, ratio).toFixed(0)}%"></div></div>
        </td>
        <td class="sensitive-val"><b>${fmtBRL(valFinal)}</b></td>
        <td class="sensitive-val subtle-col">${fmtBRL(media12m)}</td>
      </tr>`;
    }).join("");
  }

  const totalExibido = histItem && Number(histItem.gastos) > 0 ? Number(histItem.gastos) : totalMes;
  const lblTotal = document.getElementById("lbl-total-desp-mes");
  if (lblTotal) lblTotal.textContent = `Total Gasto (${mesSel})`;
  animateCountUp(document.getElementById("val-total-desp-mes"), totalExibido, fmtBRL, 350);
  const tituloGraf = document.getElementById("titulo-graf-gastos");
  if (tituloGraf) tituloGraf.textContent = `Gastos por Categoria (${mesSel})`;
  renderGraficoGastos_(valoresGrafico);

  const detalhesOrdenados = [...detalhes]
    .map((d, idx) => ({ ...d, _ts: parseDataBR_(d.data), _idx: idx }))
    .sort((a, b) => (b._ts - a._ts) || (a._idx - b._idx));

  const somaDiariosMes = detalhesOrdenados.reduce((acc, d) => acc + Number(d.valor || 0), 0);
  const badgeDiario = document.getElementById("badge-total-diario");
  if (badgeDiario) {
    const qtd = detalhesOrdenados.length;
    badgeDiario.textContent = `${qtd} ${qtd === 1 ? "lançamento" : "lançamentos"} • ${fmtBRL(somaDiariosMes)}`;
    badgeDiario.className = `badge ${qtd > 0 ? "badge-green" : "badge-cyan"} sensitive-val`;
  }

  const badgeCatMap = {
    "aluguel": "badge-purple",
    "energia": "badge-amber",
    "água": "badge-cyan",
    "agua": "badge-cyan",
    "internet": "badge-blue",
    "comida": "badge-green",
    "comida fora": "badge-amber",
    "fora": "badge-amber",
    "transporte": "badge-blue",
    "outros": "badge-purple"
  };

  const tbodyDiario = document.querySelector("#tbl-desp-diarias tbody");
  if (tbodyDiario) {
    tbodyDiario.innerHTML = detalhesOrdenados.length
      ? detalhesOrdenados.map(d => {
          const catStr = String(d.categoria || "Outros");
          const clsBadge = badgeCatMap[catStr.trim().toLowerCase()] || "badge-blue";
          return `<tr>
            <td class="subtle-col" style="white-space: nowrap;">${d.data || "—"}</td>
            <td style="white-space: nowrap;"><span class="badge ${clsBadge}">${catStr}</span></td>
            <td class="sensitive-val" style="white-space: nowrap;"><b>${fmtBRL(d.valor)}</b></td>
            <td style="white-space: normal; word-break: break-word; width: 100%;">${d.obs || "—"}</td>
          </tr>`;
        }).join("")
      : `<tr><td colspan="4" style="color:var(--text-muted)">Nenhum lançamento diário registrado neste mês.</td></tr>`;
  }
}

function renderProventosMes() {
  if (!DATA) return;
  const mesSel = document.getElementById("filtro-mes-prov")?.value || getMesAtualStr();
  const cotMap = {};
  (DATA.ativosRV || []).forEach(a => { cotMap[a.ticker] = Number(a.cotacao || 0); });

  const theadRow = document.querySelector("#tbl-prov-ativos thead tr");
  if (theadRow) {
    theadRow.innerHTML = `<th>Ativo</th><th>Data</th><th>Classe</th><th>Cotas</th><th>Por Cota</th><th>Total Pago</th><th>DY Mês (%)</th><th>Vs. Mês Ant.</th>`;
  }

  let totalGeral = 0;
  const lista = (DATA.proventosPorAtivo || []).map(p => {
    const itens = mesSel === "TODOS" ? (p.historico || []) : (p.historico || []).filter(h => h.mesRef === mesSel);
    if (itens.length === 0) return null;
    const itensOrdenados = [...itens].sort((a, b) => parseDataBR_(b.data) - parseDataBR_(a.data));
    const total = itensOrdenados.reduce((acc, x) => acc + Number(x.valor || 0), 0);
    totalGeral += total;
    const ult = itensOrdenados[0];

    const cotAtual = cotMap[p.ticker] || 0;
    const provPorCota = ult.porCota > 0 ? ult.porCota : (ult.qtde > 0 ? ult.valor / ult.qtde : 0);
    const dyMesPct = (cotAtual > 0 && provPorCota > 0) ? (provPorCota / cotAtual) * 100 : 0;

    const todosHist = [...(p.historico || [])].sort((a, b) => parseDataBR_(b.data) - parseDataBR_(a.data));
    const idxNoTodos = todosHist.findIndex(x => x.data === ult.data && x.mesRef === ult.mesRef && x.valor === ult.valor);
    const antItem = idxNoTodos >= 0 && idxNoTodos + 1 < todosHist.length ? todosHist[idxNoTodos + 1] : null;
    const antPorCota = antItem ? (antItem.porCota > 0 ? antItem.porCota : (antItem.qtde > 0 ? antItem.valor / antItem.qtde : 0)) : 0;

    let vsAntHtml = `<span class="badge badge-blue">• 0,0%</span>`;
    if (antItem && antPorCota > 0 && provPorCota > 0) {
      const diffPct = ((provPorCota - antPorCota) / antPorCota) * 100;
      if (diffPct > 0.05) {
        vsAntHtml = `<span class="badge badge-green">▲ +${diffPct.toFixed(1).replace(".", ",")}%</span>`;
      } else if (diffPct < -0.05) {
        vsAntHtml = `<span class="badge badge-red">▼ ${diffPct.toFixed(1).replace(".", ",")}%</span>`;
      }
    }

    const dyHtml = dyMesPct > 0
      ? `<span class="badge ${dyMesPct >= 1.0 ? "badge-green" : "badge-cyan"}">${dyMesPct.toFixed(2).replace(".", ",")}%</span>`
      : `<span class="subtle-col">—</span>`;

    return {
      ticker: p.ticker,
      data: ult.data || "—",
      dataTs: parseDataBR_(ult.data),
      classe: p.classe,
      qtde: ult.qtde,
      porCota: provPorCota,
      total,
      dyHtml,
      vsAntHtml
    };
  }).filter(Boolean).sort((a, b) => b.dataTs - a.dataTs);

  const lblProv = document.getElementById("lbl-total-prov-mes");
  const valProv = document.getElementById("val-total-prov-mes");
  if (lblProv) lblProv.textContent = mesSel === "TODOS" ? "Acumulado Total" : `Mês: ${mesSel}`;
  if (valProv) valProv.textContent = `Total Recebido: ${fmtBRL(totalGeral)}`;

  const tbodyProv = document.querySelector("#tbl-prov-ativos tbody");
  if (tbodyProv) {
    tbodyProv.innerHTML = lista.length
      ? lista.map(p => `<tr class="clickable-row" onclick="abrirModalProventoAtivo('${p.ticker}')">
          <td><b>${p.ticker}</b> 🔍</td>
          <td class="subtle-col">${p.data}</td>
          <td>${badgeClasse(p.classe)}</td>
          <td>${p.qtde || "—"}</td>
          <td class="sensitive-val">${p.porCota > 0 ? fmtBRL(p.porCota) : "—"}</td>
          <td class="sensitive-val"><b>${fmtBRL(p.total)}</b></td>
          <td>${p.dyHtml}</td>
          <td>${p.vsAntHtml}</td>
        </tr>`).join("")
      : `<tr><td colspan="8" style="color:var(--text-muted)">Nenhum provento registrado neste mês.</td></tr>`;
  }
}

function badgeClasse(classe) {
  const c = String(classe || "").toLowerCase();
  if (c.includes("fii") || c.includes("infra") || c.includes("fiagro")) return `<span class="badge badge-cyan">${classe}</span>`;
  if (c.includes("ação") || c.includes("acao")) return `<span class="badge badge-green">${classe}</span>`;
  if (c.includes("renda fixa") || c.includes("cetipado")) return `<span class="badge badge-amber">${classe}</span>`;
  if (c.includes("extra") || c.includes("uber")) return `<span class="badge badge-purple">${classe}</span>`;
  return `<span class="badge badge-blue">${classe || "Ativo"}</span>`;
}

function renderAll() {
  if (!DATA) return;
  const { kpis, termometro, alocacao, ativosRV, ativosRF, evolucaoPatrimonio, matrizProv, radarProv, valuationAcoes, valuationFiis, despesas } = DATA;

  const provAtual = kpis.proventosMesAtual ?? kpis.proventosMesCard;
  const previstoMes = kpis.proventosPrevistoMes || 0;
  const pctRecebido = previstoMes > 0 ? (provAtual / previstoMes) * 100 : 0;

  animateCountUp(document.getElementById("kpi-patrimonio"), kpis.patrimonioAtual, fmtBRL);
  const kpiInv = document.getElementById("kpi-investido");
  if (kpiInv) kpiInv.textContent = "Investido: " + fmtBRL(kpis.totalInvestido);
  animateCountUp(document.getElementById("kpi-resultado"), kpis.resultadoValor, fmtBRL);
  const kpiResPct = document.getElementById("kpi-resultado-pct");
  if (kpiResPct) kpiResPct.textContent = "Vs mês anterior: " + fmtPct(kpis.resultadoPct);
  animateCountUp(document.getElementById("kpi-proventos"), provAtual, fmtBRL);
  if (document.getElementById("kpi-proventos-sub")) {
    document.getElementById("kpi-proventos-sub").textContent =
      `Previsto mês: ${fmtBRL(previstoMes)} (${pctRecebido.toFixed(1).replace(".", ",")}% recebido)`;
  }
  animateCountUp(document.getElementById("kpi-gastos"), despesas?.gastoMes || 0, fmtBRL);
  const kpiSaldo = document.getElementById("kpi-saldo-mes");
  if (kpiSaldo) kpiSaldo.textContent = "Saldo livre: " + fmtBRL(despesas?.saldoMes || 0);

  popularSeletoresMes();
  renderCoberturaGastos();
  renderBarrasRendaPassiva();

  if (DATA.benchmarks) {
    const bMes = document.getElementById("bench-mes");
    if (bMes) bMes.textContent = DATA.benchmarks.mes || "Base: Nov/2026";
    animateCountUp(document.getElementById("bench-carteira"), DATA.benchmarks.carteira, fmtPct);
    animateCountUp(document.getElementById("bench-cdi"), DATA.benchmarks.cdi, fmtPct);
    animateCountUp(document.getElementById("bench-ifix"), DATA.benchmarks.ifix, fmtPct);
    animateCountUp(document.getElementById("bench-ibov"), DATA.benchmarks.ibov, fmtPct);
  }
  if (document.getElementById("lbl-ultima-brapi")) {
    document.getElementById("lbl-ultima-brapi").textContent = "Última atualização Brapi/Bolsai: " + (DATA.ultimaBrapi || "—");
  }

  const gridTerm = document.getElementById("grid-termometro");
  if (gridTerm) {
    gridTerm.innerHTML = (termometro || []).map(t => {
      const nomeT = String(t.nome || "");
      const valFmt = (nomeT.includes("SELIC") || nomeT.includes("IPCA"))
        ? fmtPct(t.valor)
        : (nomeT.includes("PTS") || nomeT.includes("SMLL") ? Number(t.valor || 0).toLocaleString("pt-BR") : fmtBRL(t.valor));
      let varHtml = "—", clsVar = "";
      if (typeof t.variacao === "number") {
        const pctStr = (t.variacao > 0 ? "+" : "") + fmtPct(t.variacao);
        if (t.variacao > 0) {
          clsVar = "up";
          varHtml = `<span class="arrow-up">▲</span> ${pctStr}`;
        } else if (t.variacao < 0) {
          clsVar = "down";
          varHtml = `<span class="arrow-down">▼</span> ${pctStr}`;
        } else {
          varHtml = pctStr;
        }
      } else if (t.variacao) {
        varHtml = String(t.variacao);
      }
      return `<div class="term-pill"><span class="term-name" title="${nomeT}">${nomeT}</span><span class="term-val">${valFmt}</span><span class="term-var ${clsVar}">${varHtml}</span></div>`;
    }).join("");
  }

  const tbodyRv = document.querySelector("#tbl-rv tbody");
  if (tbodyRv) {
    tbodyRv.innerHTML = (ativosRV || []).map(a =>
      `<tr class="clickable-row" onclick="abrirModalAtivo('${a.ticker}')"><td><b>${a.ticker}</b> 🔍</td><td>${badgeClasse(a.classe)}</td><td>${a.qtde || 0}</td><td class="sensitive-val">${fmtBRL(a.pm)}</td><td class="sensitive-val">${fmtBRL(a.cotacao)}</td><td class="sensitive-val"><b>${fmtBRL(a.atual)}</b></td><td>${Number(a.pvp || 0).toFixed(2)}</td><td class="sensitive-val">${fmtBRL(a.retorno)}</td></tr>`
    ).join("");
  }

  const tbodyRf = document.querySelector("#tbl-rf tbody");
  if (tbodyRf) {
    tbodyRf.innerHTML = (ativosRF || []).map(r =>
      `<tr><td><b>${r.instituicao}</b></td><td>${r.produto}</td><td>${r.taxa}</td><td class="sensitive-val">${fmtBRL(r.investido)}</td><td class="sensitive-val"><b>${fmtBRL(r.atual)}</b></td><td class="sensitive-val">${fmtBRL(r.lucro)}</td></tr>`
    ).join("");
  }

  const totalItensRadar = (radarProv || []).length;
  const pagosRadar = (radarProv || []).filter(p => String(p.status || "").toUpperCase().includes("PAGO")).length;
  const faltaReceber = (radarProv || [])
    .filter(p => !String(p.status || "").toUpperCase().includes("PAGO"))
    .reduce((acc, p) => acc + Number(p.valor || 0), 0);
  const radarResumoEl = document.getElementById("radar-prov-resumo");
  if (radarResumoEl) {
    radarResumoEl.textContent = `${pagosRadar} de ${totalItensRadar} pagos • Faltam ${fmtBRL(faltaReceber)} a receber este mês`;
    radarResumoEl.className = `badge ${faltaReceber <= 0 ? "badge-green" : "badge-amber"}`;
  }

  const tbodyRadar = document.querySelector("#tbl-radar-prov tbody");
  if (tbodyRadar) {
    tbodyRadar.innerHTML = (radarProv || []).map(p =>
      `<tr><td><b>${p.ticker}</b></td><td>${p.data}</td><td class="sensitive-val">${fmtBRL(p.valor)}</td><td><span class="badge ${String(p.status || "").toUpperCase().includes("PAGO") ? "badge-green" : "badge-cyan"}">${p.status}</span></td></tr>`
    ).join("");
  }

  const badgeStatus = (s) => {
    const up = String(s || "").toUpperCase();
    if (up.includes("COMPRAR")) return `<span class="badge badge-green">${s}</span>`;
    if (up.includes("ATENÇÃO") || up.includes("AGUARDAR")) return `<span class="badge badge-amber">${s}</span>`;
    return `<span class="badge badge-red">${s || "CARO"}</span>`;
  };
  const tbodyValAcoes = document.querySelector("#tbl-val-acoes tbody");
  if (tbodyValAcoes) {
    tbodyValAcoes.innerHTML = (valuationAcoes || []).map(a =>
      `<tr class="clickable-row" onclick="abrirModalValuation('${a.ticker}', 'ACAO')"><td><b>${a.ticker}</b> 🔍</td><td><span class="badge badge-purple">${a.perfil || "PERFIL_A"}</span></td><td>${fmtBRL(a.cotacao)}</td><td><b>${fmtBRL(a.precoJusto)}</b></td><td>${fmtPct(a.margem)}</td><td>${Number(a.pvp || 0).toFixed(2)}</td><td>${fmtPct(a.dy)}</td><td>${badgeStatus(a.status)}</td></tr>`
    ).join("");
  }
  const tbodyValFiis = document.querySelector("#tbl-val-fiis tbody");
  if (tbodyValFiis) {
    tbodyValFiis.innerHTML = (valuationFiis || []).map(f =>
      `<tr class="clickable-row" onclick="abrirModalValuation('${f.ticker}', 'FII')"><td><b>${f.ticker}</b> 🔍</td><td><span class="badge badge-cyan">${f.tipo}</span></td><td>${fmtBRL(f.cotacao)}</td><td><b>${fmtBRL(f.vpa || f.precoJusto)}</b></td><td>${fmtPct(f.margem)}</td><td>${Number(f.pvp || 0).toFixed(2)}</td><td>${fmtPct(f.dy)}</td><td>${badgeStatus(f.status)}</td></tr>`
    ).join("");
  }

  renderGraficoEvolucao_(evolucaoPatrimonio || []);
  renderGraficoAlocacao_(alocacao || []);
  renderGraficoProventos_(matrizProv || []);
  renderDespesasMes();
  renderProventosMes();
  atualizarRegrasSimulador();
  simularAporteCarteira();
  atualizarCardBolaDeNeve_();
  calcularEstresse_();
  initVanillaTilt();
}

function simularAporteCarteira() {
  if (!DATA || !DATA.ativosRV) return;
  const aporte = Math.max(0, Number(document.getElementById("ap-valor")?.value || 0));
  const estrategia = document.getElementById("ap-estrategia")?.value || "BARATOS";
  const travaSegura = document.getElementById("ap-filtro-seguro")?.checked !== false;

  const valMap = {};
  (DATA.valuationAcoes || []).forEach(a => valMap[a.ticker] = { temVal: true, pvp: a.pvp, margem: a.margem, dy: a.dy, status: a.status });
  (DATA.valuationFiis || []).forEach(f => valMap[f.ticker] = { temVal: true, pvp: f.pvp, margem: f.margem, dy: f.dy, status: f.status });

  let candidatos = (DATA.ativosRV || [])
    .filter(a => a.cotacao > 0 && a.classe !== "Cetipado")
    .map(a => {
      const v = valMap[a.ticker] || { temVal: false, pvp: a.pvp || 0, margem: 0, dy: 0, status: a.status || "AGUARDAR" };
      const statusUpper = String(v.status || "").toUpperCase();
      const bloqueado = statusUpper.includes("CARO") || statusUpper.includes("ATENÇÃO") || statusUpper.includes("RISCO EMBUTIDO");
      return { ...a, margem: Number(v.margem || 0), dy: Number(v.dy || 0), valStatus: v.status, reprovado: !v.temVal || bloqueado };
    });

  if (travaSegura) candidatos = candidatos.filter(c => !c.reprovado);
  if (estrategia === "BARATOS" || estrategia === "VALORIZACAO") candidatos.sort((a, b) => b.margem - a.margem);
  else if (estrategia === "PROVENTOS") candidatos.sort((a, b) => b.dy - a.dy);
  else candidatos.sort((a, b) => a.atual - b.atual);

  const selecionados = candidatos.slice(0, 6);
  const tbodyAp = document.querySelector("#tbl-aporte tbody");
  const resumoAp = document.getElementById("ap-resumo-sobra");
  if (selecionados.length === 0 || aporte <= 0) {
    if (tbodyAp) tbodyAp.innerHTML = `<tr><td colspan="7" style="color:var(--text-muted)">Nenhum ativo aprovado pela Trava de Segurança no momento.</td></tr>`;
    if (resumoAp) resumoAp.textContent = "Total alocado: R$ 0,00 | Sobra: " + fmtBRL(aporte);
    return;
  }

  const pesos = selecionados.map(c => estrategia === "PROVENTOS" ? Math.max(0.02, c.dy) : Math.max(0.05, c.margem + 0.25));
  const somaPesos = pesos.reduce((acc, p) => acc + p, 0);

  const tetoPorAtivo = aporte * 0.25;
  let alvos = pesos.map(p => aporte * (p / somaPesos));
  let excedente = 0;
  const livres = [];

  alvos = alvos.map((v, i) => {
    if (v > tetoPorAtivo) { excedente += (v - tetoPorAtivo); return tetoPorAtivo; }
    livres.push(i);
    return v;
  });

  if (excedente > 0 && livres.length > 0) {
    const extraPorLivre = excedente / livres.length;
    livres.forEach(idx => { alvos[idx] = Math.min(tetoPorAtivo, alvos[idx] + extraPorLivre); });
  }

  let totalGasto = 0;
  if (tbodyAp) {
    tbodyAp.innerHTML = selecionados.map((c, idx) => {
      const alvoRS = alvos[idx];
      const cotas = Math.floor(alvoRS / c.cotacao);
      const gasto = cotas * c.cotacao;
      totalGasto += gasto;
      const sUpper = String(c.valStatus || "").toUpperCase();
      const badge = sUpper.includes("COMPRAR") ? "badge-green" : "badge-amber";
      return `<tr>
        <td><b>${c.ticker}</b></td>
        <td>${badgeClasse(c.classe)}</td>
        <td>${fmtBRL(c.cotacao)}</td>
        <td><span class="badge ${badge}">${c.valStatus || "CARTEIRA"}</span></td>
        <td class="sensitive-val">${fmtBRL(alvoRS)}</td>
        <td><b style="color:var(--primary);font-size:15px;">${cotas} un.</b></td>
        <td class="sensitive-val"><b>${fmtBRL(gasto)}</b></td>
      </tr>`;
    }).join("");
  }

  if (resumoAp) resumoAp.textContent = `Total alocado: ${fmtBRL(totalGasto)} | Sobra: ${fmtBRL(Math.max(0, aporte - totalGasto))}`;
}

function atualizarRegrasSimulador() {
  const prodEl = document.getElementById("sim-produto");
  const mesesEl = document.getElementById("sim-meses");
  const lblTaxa = document.getElementById("lbl-sim-taxa");
  const inpTaxa = document.getElementById("sim-taxa");
  const inpIR = document.getElementById("sim-ir-display");
  if (!prodEl || !mesesEl || !lblTaxa || !inpTaxa || !inpIR) return;

  const prod = prodEl.value;
  const meses = Number(mesesEl.value || 12);

  if (prod === "CDB") { lblTaxa.textContent = "Rentabilidade (% do CDI)"; if (inpTaxa.value < 50) inpTaxa.value = 100; }
  else if (prod === "LCI") { lblTaxa.textContent = "Rentabilidade (% do CDI)"; if (inpTaxa.value < 50) inpTaxa.value = 95; }
  else if (prod === "SELIC") { lblTaxa.textContent = "Taxa (% da Selic)"; inpTaxa.value = 100; }
  else if (prod === "IPCA") { lblTaxa.textContent = "Taxa Real (+ % ao ano)"; if (inpTaxa.value > 20) inpTaxa.value = 6.5; }
  else { lblTaxa.textContent = "Taxa Anual (%)"; if (inpTaxa.value > 30) inpTaxa.value = 12; }

  if (prod === "LCI") inpIR.value = "Isento (0%)";
  else {
    let aliq = meses <= 6 ? 22.5 : (meses <= 12 ? 20.0 : (meses <= 24 ? 17.5 : 15));
    inpIR.value = `${aliq.toFixed(1).replace(".", ",")}% (Tabela Regressiva)`;
  }
  simularFuturo();
}

function simularFuturo() {
  const prodEl = document.getElementById("sim-produto");
  if (!prodEl) return;

  let selic = 0.1375, ipca = 0.0463;
  if (DATA && DATA.termometro) {
    const sObj = DATA.termometro.find(t => String(t.nome || "").includes("SELIC"));
    const iObj = DATA.termometro.find(t => String(t.nome || "").includes("IPCA"));
    if (sObj && sObj.valor > 0) selic = sObj.valor;
    if (iObj && iObj.valor > 0) ipca = iObj.valor;
  }
  const cdi = Math.max(0, selic - 0.001);
  const bcEl = document.getElementById("sim-taxas-bc");
  if (bcEl) bcEl.textContent = `Selic: ${fmtPct(selic)} | CDI: ${fmtPct(cdi)} | IPCA: ${fmtPct(ipca)}`;

  const prod = prodEl.value;
  const taxaInput = Number(document.getElementById("sim-taxa")?.value || 0);
  const meses = Math.max(1, Number(document.getElementById("sim-meses")?.value || 12));
  const p0 = Number(document.getElementById("sim-inicial")?.value || 0);
  const aporte = Number(document.getElementById("sim-aporte")?.value || 0);

  let taxaAnual = prod === "CDB" || prod === "LCI" ? cdi * (taxaInput / 100)
    : prod === "SELIC" ? selic * (taxaInput / 100)
    : prod === "IPCA" ? (1 + ipca) * (1 + taxaInput / 100) - 1
    : taxaInput / 100;

  const taxaMes = Math.pow(1 + taxaAnual, 1 / 12) - 1;
  let saldoBruto = p0;
  for (let i = 0; i < meses; i++) saldoBruto = saldoBruto * (1 + taxaMes) + aporte;

  const totalAportado = p0 + (aporte * meses);
  const lucroBruto = Math.max(0, saldoBruto - totalAportado);
  const aliqIR = prod === "LCI" ? 0 : (meses <= 6 ? 0.225 : (meses <= 12 ? 0.20 : (meses <= 24 ? 0.175 : 0.15)));
  const valorIR = lucroBruto * aliqIR;

  const resEl = document.getElementById("sim-resultado");
  if (resEl) {
    resEl.innerHTML = `
      <div class="modal-stat"><div class="modal-stat-lbl">Total Aportado</div><div class="modal-stat-val">${fmtBRL(totalAportado)}</div></div>
      <div class="modal-stat"><div class="modal-stat-lbl">Taxa Efetiva Anual</div><div class="modal-stat-val" style="color:var(--primary)">${fmtPct(taxaAnual)}</div></div>
      <div class="modal-stat"><div class="modal-stat-lbl">Rendimento Bruto</div><div class="modal-stat-val">${fmtBRL(lucroBruto)}</div></div>
      <div class="modal-stat"><div class="modal-stat-lbl">Imposto de Renda (${(aliqIR * 100).toFixed(1).replace(".", ",")}%)</div><div class="modal-stat-val" style="color:var(--red)">-${fmtBRL(valorIR)}</div></div>
      <div class="modal-stat"><div class="modal-stat-lbl">Lucro Líquido</div><div class="modal-stat-val" style="color:var(--green)">+${fmtBRL(lucroBruto - valorIR)}</div></div>
      <div class="modal-stat"><div class="modal-stat-lbl">Saldo Líquido Final</div><div class="modal-stat-val" style="color:var(--green);font-size:20px;">${fmtBRL(saldoBruto - valorIR)}</div></div>
    `;
  }
}

function renderizarModalRaioXCritico(item) {
  const tipo = item.modo === "FII" ? "FII" : "ACAO";
  const margemNum = Number(item.margem || 0);
  const margemAbs = Math.abs(margemNum * 100).toFixed(1).replace(".", ",");
  const valRef = item.precoJusto != null && Number(item.precoJusto) > 0 ? fmtBRL(item.precoJusto) : "—";
  const dyPct = Number(item.dy || 0) > 0 ? (Number(item.dy) * 100).toFixed(1).replace(".", ",") + "%" : "N/D";
  const pvp = Number(item.pvp || 0).toFixed(2).replace(".", ",");

  document.getElementById("modal-title").textContent = `Raio-X Crítico: ${item.ticker}`;
  document.getElementById("modal-body").innerHTML = `
    <div class="modal-grid">
      <div class="modal-stat"><div class="modal-stat-lbl">Cotação Atual</div><div class="modal-stat-val">${fmtBRL(item.cotacao)}</div></div>
      <div class="modal-stat"><div class="modal-stat-lbl">${tipo === "FII" ? "VPA (Preço Justo)" : "Preço Justo"}</div><div class="modal-stat-val" style="color:var(--primary)">${valRef}</div></div>
      <div class="modal-stat"><div class="modal-stat-lbl">P/VP</div><div class="modal-stat-val">${pvp}</div></div>
      <div class="modal-stat"><div class="modal-stat-lbl">Dividend Yield (12M)</div><div class="modal-stat-val" style="color:var(--green)">${dyPct}</div></div>
    </div>
    <div style="background:var(--bg);border:1px solid var(--border);border-radius:12px;padding:16px;font-size:14px;line-height:1.6;">
      Margem vs referência: <b>${margemNum >= 0 ? "+" : "-"}${margemAbs}%</b> • Status: <b>${item.status || "—"}</b>
    </div>
  `;
  document.getElementById("modal-overlay").classList.add("open");
}

async function executarLupaAtivo() {
  if (isSubmitting) return;
  const ticker = document.getElementById("lupa-ticker").value.trim().toUpperCase();
  const perfil = document.getElementById("lupa-perfil").value;
  if (!ticker) return showToast("Digite um ticker para analisar.");
  isSubmitting = true;
  try {
    showToast(`Analisando ${ticker}...`);
    const res = await apiPost({ action: "analisar_avulso", ticker, perfil });
    const analise = res.analise || res.data;
    if (!analise) throw new Error("Resposta inválida da API.");
    renderizarModalRaioXCritico(analise);
  } catch (err) {
    showToast("Erro na lupa: " + err.message);
  } finally {
    isSubmitting = false;
  }
}

function abrirModalValuation(ticker, tipo) {
  if (!DATA) return;
  const item = tipo === "ACAO" ? (DATA.valuationAcoes || []).find(x => x.ticker === ticker) : (DATA.valuationFiis || []).find(x => x.ticker === ticker);
  if (item) renderizarModalRaioXCritico(Object.assign({}, item, { modo: tipo }));
}

function abrirModalAtivo(ticker) {
  if (!DATA) return;
  const a = DATA.ativosRV.find(x => x.ticker === ticker);
  if (!a) return;
  const ordens = (DATA.historicoOrdens || []).filter(o => o.ticker === ticker);
  document.getElementById("modal-title").textContent = `${a.ticker} — ${a.nome || a.classe}`;
  document.getElementById("modal-body").innerHTML = `
    <div class="modal-grid">
      <div class="modal-stat"><div class="modal-stat-lbl">Preço Médio</div><div class="modal-stat-val sensitive-val">${fmtBRL(a.pm)}</div></div>
      <div class="modal-stat"><div class="modal-stat-lbl">Cotação Atual</div><div class="modal-stat-val sensitive-val">${fmtBRL(a.cotacao)}</div></div>
      <div class="modal-stat"><div class="modal-stat-lbl">Posição Atual (${a.qtde} cotas)</div><div class="modal-stat-val sensitive-val">${fmtBRL(a.atual)}</div></div>
      <div class="modal-stat"><div class="modal-stat-lbl">Retorno Total</div><div class="modal-stat-val sensitive-val">${fmtBRL(a.retorno)}</div></div>
    </div>
    <div class="table-wrap"><table><thead><tr><th>Data</th><th>Operação</th><th>Qtde</th><th>Preço</th><th>Total</th></tr></thead><tbody>${ordens.map(o => `<tr><td>${o.data}</td><td>${o.tipo}</td><td>${o.qtde}</td><td>${fmtBRL(o.preco)}</td><td>${fmtBRL(o.total)}</td></tr>`).join("")}</tbody></table></div>
  `;
  document.getElementById("modal-overlay").classList.add("open");
}

function abrirModalCategoria(catNome, mesSel) {
  if (!DATA) return;
  const mesFiltro = mesSel || document.getElementById("filtro-mes-desp")?.value || getMesAtualStr();
  const itens = (DATA.detalhesDespesas || []).filter(d => String(d.categoria || "").toLowerCase() === String(catNome || "").toLowerCase() && d.mesRef === mesFiltro);
  document.getElementById("modal-title").textContent = `Despesas: ${catNome} (${mesFiltro})`;
  document.getElementById("modal-body").innerHTML = `
    <div class="table-wrap"><table><thead><tr><th>Data</th><th>Valor</th><th>Observação</th></tr></thead><tbody>${itens.length ? itens.map(d => `<tr><td>${d.data}</td><td>${fmtBRL(d.valor)}</td><td>${d.obs || "—"}</td></tr>`).join("") : `<tr><td colspan="3">Sem detalhes diários neste mês.</td></tr>`}</tbody></table></div>
  `;
  document.getElementById("modal-overlay").classList.add("open");
}

function abrirModalProventoAtivo(ticker) {
  if (!DATA) return;
  const p = (DATA.proventosPorAtivo || []).find(x => x.ticker === ticker);
  if (!p) return;
  const histOrd = [...(p.historico || [])].sort((a, b) => parseDataBR_(b.data) - parseDataBR_(a.data));
  document.getElementById("modal-title").textContent = `Proventos: ${p.ticker} (${p.classe})`;
  document.getElementById("modal-body").innerHTML = `
    <div class="modal-grid">
      <div class="modal-stat"><div class="modal-stat-lbl">Total Recebido</div><div class="modal-stat-val" style="color:var(--green)">${fmtBRL(p.totalRecebido)}</div></div>
      <div class="modal-stat"><div class="modal-stat-lbl">Pagamentos</div><div class="modal-stat-val">${p.qtdPagamentos}x</div></div>
    </div>
    <div class="table-wrap"><table><thead><tr><th>Data</th><th>Mês</th><th>Cotas</th><th>Valor</th></tr></thead><tbody>${histOrd.map(h => `<tr><td>${h.data}</td><td>${h.mesRef}</td><td>${h.qtde || "—"}</td><td>${fmtBRL(h.valor)}</td></tr>`).join("")}</tbody></table></div>
  `;
  document.getElementById("modal-overlay").classList.add("open");
}

async function enviarGasto() {
  if (isSubmitting) return;
  const btn = document.querySelector("#sec-despesas .btn-primary");
  const dataStr = document.getElementById("gasto-data").value;
  const cat = document.getElementById("gasto-cat").value;
  const val = Number(document.getElementById("gasto-val").value);
  const desc = document.getElementById("gasto-desc").value;
  if (!Number.isFinite(val) || val <= 0) return showToast("Informe um valor válido.");
  isSubmitting = true;
  try {
    showToast("Registrando gasto...");
    const res = await apiPost({ action: "gasto", cat, valor: val, desc, dataStr });
    DATA = res.data; renderAll(); dispararAnimacaoDinheiro("out", btn);
    document.getElementById("gasto-val").value = ""; document.getElementById("gasto-desc").value = "";
    showToast("Gasto registrado!");
  } catch (err) { showToast("Erro: " + err.message); } finally { isSubmitting = false; }
}

async function enviarProvento() {
  if (isSubmitting) return;
  const btn = document.querySelector("#sec-proventos .btn-primary");
  const dataStr = document.getElementById("prov-data").value;
  const ticker = document.getElementById("prov-ticker").value.trim().toUpperCase();
  const categoria = document.getElementById("prov-cat") ? document.getElementById("prov-cat").value : "";
  const val = Number(document.getElementById("prov-val").value);
  if (!ticker || !Number.isFinite(val) || val <= 0) return showToast("Preencha ticker e valor válidos.");
  isSubmitting = true;
  try {
    showToast("Registrando provento...");
    const res = await apiPost({ action: "provento", ticker, valor: val, dataStr, categoria });
    DATA = res.data; renderAll(); dispararAnimacaoDinheiro("in", btn);
    document.getElementById("prov-ticker").value = ""; document.getElementById("prov-val").value = "";
    showToast("Provento registrado!");
  } catch (err) { showToast("Erro: " + err.message); } finally { isSubmitting = false; }
}

async function enviarOrdem() {
  if (isSubmitting) return;
  const btn = document.querySelector("#sec-investimentos .btn-primary");
  const dataStr = document.getElementById("ord-data").value;
  const tipo = document.getElementById("ord-tipo").value;
  const ticker = document.getElementById("ord-ticker").value.trim().toUpperCase();
  const qtde = Number(document.getElementById("ord-qtde").value);
  const preco = Number(document.getElementById("ord-preco").value);
  if (!ticker || !Number.isFinite(qtde) || qtde <= 0 || !Number.isFinite(preco) || preco <= 0) return showToast("Preencha todos os campos corretamente.");
  isSubmitting = true;
  try {
    showToast("Registrando ordem...");
    const res = await apiPost({ action: "ordem", tipo, ticker, qtde, preco, taxas: 0, dataStr });
    DATA = res.data; renderAll(); dispararAnimacaoDinheiro(tipo === "VENDA" ? "out" : "in", btn);
    showToast("Ordem registrada!");
  } catch (err) { showToast("Erro: " + err.message); } finally { isSubmitting = false; }
}

async function atualizarBrapiWeb() {
  if (isSubmitting) return;
  isSubmitting = true;
  try {
    showToast("Atualizando Brapi...");
    const res = await apiPost({ action: "brapi" });
    DATA = res.data; renderAll();
    showToast("Dados fundamentalistas atualizados!");
  } catch (err) { showToast("Erro: " + err.message); } finally { isSubmitting = false; }
}

async function enviarTelegramWeb() {
  try {
    await apiPost({ action: "telegram" });
    showToast("Resumo enviado no Telegram!");
  } catch (err) { showToast("Erro: " + err.message); }
}

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => { navigator.serviceWorker.register("./sw.js").catch(() => {}); });
}

aplicarTemaInicial();
if (localStorage.getItem("privacy_mode") === "1") togglePrivacy();
const hojeISO = new Date().toISOString().split("T")[0];
if (document.getElementById("gasto-data")) document.getElementById("gasto-data").value = hojeISO;
if (document.getElementById("ord-data")) document.getElementById("ord-data").value = hojeISO;
if (document.getElementById("prov-data")) document.getElementById("prov-data").value = hojeISO;
window.onload = carregarDados;

/* === EXTRAS 360: FOTO CARTEIRA PRIVATE BANK + BOLA DE NEVE + ESTRESSE === */
function iniciarExtras360() {
  const secInv = document.getElementById("sec-investimentos");
  if (secInv && !document.getElementById("btn-foto-carteira")) {
    const c1 = secInv.querySelector(".card");
    if (c1) {
      const div = document.createElement("div");
      div.style.cssText = "display:flex;justify-content:flex-end;margin-bottom:12px;";
      div.innerHTML = `<button id="btn-foto-carteira" type="button" class="btn-primary" style="background:linear-gradient(135deg,#06b6d4,#3b82f6);border:none;padding:10px 16px;border-radius:10px;font-weight:700;cursor:pointer;">📸 Resumo Carteira PNG</button>`;
      secInv.insertBefore(div, c1);
      document.getElementById("btn-foto-carteira").onclick = gerarImagemResumoCarteira_;
    }
  }

  const secProv = document.getElementById("sec-proventos");
  if (secProv && !document.getElementById("card-bola-neve")) {
    const card = document.createElement("div");
    card.id = "card-bola-neve";
    card.className = "card";
    card.style.marginTop = "16px";
    card.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
        <h3 style="margin:0;">❄️ Bola de Neve</h3>
        <span id="bn-badge-liberdade" class="badge badge-green">0,0% Liberdade</span>
      </div>
      <div id="bn-conteudo" style="display:grid;gap:14px;"></div>
    `;
    secProv.appendChild(card);
    if (typeof DATA !== "undefined" && DATA && DATA.kpis) {
      atualizarCardBolaDeNeve_();
    }
  }

  const secSim = document.getElementById("sec-simulador");
  if (secSim && !document.getElementById("card-estresse")) {
    const card = document.createElement("div");
    card.id = "card-estresse";
    card.className = "card";
    card.style.marginTop = "16px";
    card.innerHTML = `<h3 style="margin-top:0;">🌪️ Teste de Estresse / Simulador de Crise</h3><div style="display:grid;gap:14px;margin-bottom:14px;"><div><div style="display:flex;justify-content:space-between;font-size:13px;"><span>Variação Selic</span><b id="lbl-stress-selic" style="color:#38bdf8;">0,0%</b></div><input id="inp-stress-selic" type="range" min="-4" max="2" step="0.5" value="0" style="width:100%;"></div><div><div style="display:flex;justify-content:space-between;font-size:13px;"><span>Queda Bolsa & FIIs</span><b id="lbl-stress-bolsa" style="color:#fb7185;">0%</b></div><input id="inp-stress-bolsa" type="range" min="-30" max="0" step="5" value="0" style="width:100%;"></div></div><div id="stress-resultado" class="modal-grid"></div>`;
    secSim.appendChild(card);
    document.getElementById("inp-stress-selic").oninput = calcularEstresse_;
    document.getElementById("inp-stress-bolsa").oninput = calcularEstresse_;
    if (typeof DATA !== "undefined" && DATA && DATA.kpis) {
      calcularEstresse_();
    }
  }
}

function atualizarMetaBolaDeNeve_(mediaProv, patrimonioAtual) {
  const inp = document.getElementById("bn-meta-renda");
  const out = document.getElementById("bn-meta-resultado");
  if (!inp || !out) return;
  const meta = Math.max(0, Number(inp.value || 0));
  localStorage.setItem("bn_meta_renda", String(meta));
  const yieldMensal = patrimonioAtual > 0 && mediaProv > 0 ? (mediaProv / patrimonioAtual) : 0;
  if (meta <= 0 || yieldMensal <= 0) {
    out.textContent = "Informe uma meta mensal válida.";
    return;
  }
  const patrimonioAlvo = meta / yieldMensal;
  const falta = Math.max(0, patrimonioAlvo - patrimonioAtual);
  out.innerHTML = falta > 0
    ? `Falta <b style="color:#38bdf8;">${fmtBRL(falta)}</b> de patrimônio (yield atual de ${(yieldMensal * 100).toFixed(2).replace(".", ",")}% a.m.)`
    : `<b style="color:#34d399;">Meta atingida no yield atual!</b>`;
}

function atualizarCardBolaDeNeve_() {
  const box = document.getElementById("bn-conteudo");
  const badge = document.getElementById("bn-badge-liberdade");
  if (!box || !DATA) return;

  const histDesp = (DATA.despesas && DATA.despesas.historico) || [];
  const mediaGastos = histDesp.length
    ? histDesp.reduce((s, x) => s + Number(x.gastos || 0), 0) / histDesp.length
    : Number((DATA.despesas && DATA.despesas.mediaGastos) || (DATA.despesas && DATA.despesas.gastoMes) || 2000);

  const histProv = DATA.matrizProv || [];
  const fechados = histProv.slice(1);
  const mediaProv = fechados.length
    ? fechados.reduce((s, x) => s + Number(x.total || 0), 0) / fechados.length
    : Number(DATA.kpis.proventosMesAtual || DATA.kpis.proventosMesCard || 0);

  const pct = mediaGastos > 0 ? (mediaProv / mediaGastos) * 100 : 0;
  if (badge) badge.textContent = `${pct.toFixed(1).replace(".", ",")}% Liberdade`;

  const cotMap = {};
  const fiiSet = new Set();
  (DATA.ativosRV || []).forEach(a => {
    cotMap[a.ticker] = Number(a.cotacao || 0);
    if (["FII", "Fiagro", "FI-Infra"].includes(a.classe)) fiiSet.add(a.ticker);
  });

  let melhorFii = { ticker: "—", cotas: 0, valor: 0 };
  (DATA.proventosPorAtivo || []).forEach(p => {
    if (!fiiSet.has(p.ticker) && !String(p.classe || "").toLowerCase().includes("fii")) return;
    const histOrd = [...(p.historico || [])].sort((a, b) => parseDataBR_(b.data) - parseDataBR_(a.data));
    const v = histOrd.length ? Number(histOrd[0].valor || 0) : 0;
    const c = cotMap[p.ticker] || 0;
    const cotasGratis = (c > 0 && v > 0) ? (v / c) : 0;
    if (cotasGratis > melhorFii.cotas) {
      melhorFii = { ticker: p.ticker, cotas: cotasGratis, valor: v };
    }
  });

  const metaSalva = localStorage.getItem("bn_meta_renda") || "3000";
  const patAtual = Number((DATA.kpis && DATA.kpis.patrimonioAtual) || 0);

  box.innerHTML = `
    <div class="modal-grid" style="margin-bottom:0;">
      <div class="modal-stat">
        <div class="modal-stat-lbl">⚡ Ritmo Passivo</div>
        <div class="modal-stat-val sensitive-val" style="color:#22d3ee;">${fmtBRL(mediaProv / 30)}/dia</div>
        <div style="font-size:12px;color:var(--text-muted);" class="sensitive-val">${fmtBRL(mediaProv / 720)}/hora</div>
      </div>
      <div class="modal-stat">
        <div class="modal-stat-lbl">🏆 Destaque Cota Mágica</div>
        <div class="modal-stat-val" style="color:#34d399;">${melhorFii.ticker} • +${melhorFii.cotas.toFixed(2).replace(".", ",")} cotas</div>
        <div style="font-size:12px;color:var(--text-muted);" class="sensitive-val">Último div.: ${fmtBRL(melhorFii.valor)}</div>
      </div>
    </div>
    <div>
      <div style="display:flex;justify-content:space-between;font-size:13px;margin-bottom:6px;">
        <span>Liberdade Financeira (${pct.toFixed(1).replace(".", ",")}% dos gastos médios)</span>
        <span class="sensitive-val"><b>${fmtBRL(mediaProv)}</b> / ${fmtBRL(mediaGastos)}</span>
      </div>
      <div class="prog-track"><div class="prog-fill neon-green" style="width:${Math.min(100, pct).toFixed(1)}%"></div></div>
    </div>
    <div style="display:flex;flex-wrap:wrap;gap:10px;align-items:center;padding-top:6px;border-top:1px solid var(--border);">
      <div class="form-group" style="max-width:220px;min-width:160px;">
        <label>Meta de Renda Mensal (R$)</label>
        <input id="bn-meta-renda" type="number" step="100" value="${metaSalva}">
      </div>
      <div id="bn-meta-resultado" style="font-size:13px;color:var(--text-muted);flex:1;min-width:200px;"></div>
    </div>
  `;

  const inpMeta = document.getElementById("bn-meta-renda");
  if (inpMeta) {
    inpMeta.oninput = () => atualizarMetaBolaDeNeve_(mediaProv, patAtual);
    atualizarMetaBolaDeNeve_(mediaProv, patAtual);
  }
}

function calcularEstresse_() {
  if (!DATA || !DATA.kpis) return;
  const dSelic = Number(document.getElementById("inp-stress-selic")?.value || 0);
  const qBolsa = Number(document.getElementById("inp-stress-bolsa")?.value || 0);
  const lblSelic = document.getElementById("lbl-stress-selic");
  const lblBolsa = document.getElementById("lbl-stress-bolsa");
  if (lblSelic) lblSelic.textContent = `${dSelic > 0 ? "+" : ""}${dSelic.toFixed(1).replace(".", ",")}%`;
  if (lblBolsa) lblBolsa.textContent = `${qBolsa}%`;
  const pat = Number(DATA.kpis.patrimonioAtual || 0);
  const rv = (DATA.ativosRV || []).reduce((s, a) => s + Number(a.atual || 0), 0);
  const novoPat = Math.max(0, pat - rv) + rv * (1 + qBolsa / 100);
  const renda = Number(DATA.kpis.proventosMesAtual || DATA.kpis.proventosMesCard || 0) * (0.45 * (Math.max(2, 13.75 + dSelic) / 13.75) + 0.55);
  const out = document.getElementById("stress-resultado");
  if (out) out.innerHTML = `<div class="modal-stat"><div class="modal-stat-lbl">Patrimônio no Cenário</div><div class="modal-stat-val">${fmtBRL(novoPat)}</div><div style="font-size:12px;color:${novoPat < pat ? "#fb7185" : "#34d399"};">${novoPat >= pat ? "+" : ""}${fmtBRL(novoPat - pat)}</div></div><div class="modal-stat"><div class="modal-stat-lbl">Renda Mensal Estimada</div><div class="modal-stat-val" style="color:#fbbf24;">${fmtBRL(renda)}/mês</div></div>`;
}

function roundRectPath_(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function gerarImagemResumoCarteira_() {
  if (!DATA || !DATA.kpis) return showToast("Aguarde carregar os dados.");
  const w = 1080, h = 1350, canvas = document.createElement("canvas");
  canvas.width = w; canvas.height = h;
  const ctx = canvas.getContext("2d");

  const gradBg = ctx.createLinearGradient(0, 0, w, h);
  gradBg.addColorStop(0, "#050914");
  gradBg.addColorStop(0.5, "#0a1224");
  gradBg.addColorStop(1, "#060b16");
  ctx.fillStyle = gradBg;
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = "rgba(56, 189, 248, 0.25)";
  ctx.lineWidth = 2;
  roundRectPath_(ctx, 28, 28, w - 56, h - 56, 28);
  ctx.stroke();

  ctx.fillStyle = "#38bdf8";
  ctx.font = "bold 18px sans-serif";
  ctx.fillText("CENTRAL 360°  •  PRIVATE BANKING REPORT", 64, 86);
  ctx.fillStyle = "#f8fafc";
  ctx.font = "bold 36px sans-serif";
  ctx.fillText("Resumo Executivo da Carteira", 64, 132);
  ctx.fillStyle = "#94a3b8";
  ctx.font = "18px sans-serif";
  ctx.fillText(`Atualizado em ${new Date().toLocaleString("pt-BR")}`, 64, 164);

  const k = DATA.kpis;
  const b = DATA.benchmarks || {};
  const cards = [
    { t: "PATRIMÔNIO ATUAL", v: fmtBRL(k.patrimonioAtual), sub: "Posição Consolidada", c: "#34d399" },
    { t: "TOTAL INVESTIDO", v: fmtBRL(k.totalInvestido), sub: "Custo de Aquisição", c: "#38bdf8" },
    { t: "CARTEIRA VS. CDI", v: `${fmtPct(b.carteira || 0)}`, sub: `CDI: ${fmtPct(b.cdi || 0)}`, c: "#fbbf24" }
  ];

  cards.forEach((item, i) => {
    const x = 64 + i * 324;
    ctx.fillStyle = "rgba(15, 23, 42, 0.85)";
    roundRectPath_(ctx, x, 200, 304, 134, 18);
    ctx.fill();
    ctx.strokeStyle = "rgba(148, 163, 184, 0.2)";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = "#94a3b8";
    ctx.font = "bold 14px sans-serif";
    ctx.fillText(item.t, x + 22, 234);

    ctx.fillStyle = item.c;
    ctx.font = "bold 28px sans-serif";
    ctx.fillText(item.v, x + 22, 278);

    ctx.fillStyle = "#cbd5e1";
    ctx.font = "15px sans-serif";
    ctx.fillText(item.sub, x + 22, 310);
  });

  ctx.fillStyle = "rgba(15, 23, 42, 0.72)";
  roundRectPath_(ctx, 64, 366, w - 128, 370, 22);
  ctx.fill();
  ctx.strokeStyle = "rgba(56, 189, 248, 0.18)";
  ctx.stroke();

  ctx.fillStyle = "#f8fafc";
  ctx.font = "bold 22px sans-serif";
  ctx.fillText("ALOCAÇÃO POR CLASSE", 96, 412);

  const aloc = (DATA.alocacao || []).filter(a => Number(a.atual || 0) > 0);
  const totalAloc = Math.max(1, aloc.reduce((s, a) => s + Number(a.atual || 0), 0));
  const pal = ["#22d3ee", "#10b981", "#f59e0b", "#8b5cf6", "#f43f5e", "#6366f1"];

  const cx = 250, cy = 572, rOut = 122, rIn = 72;
  let ang = -Math.PI / 2;
  aloc.forEach((a, i) => {
    const val = Number(a.atual || 0);
    const slice = (val / totalAloc) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(cx, cy, rOut, ang, ang + slice);
    ctx.arc(cx, cy, rIn, ang + slice, ang, true);
    ctx.closePath();
    ctx.fillStyle = pal[i % pal.length];
    ctx.fill();
    ang += slice;
  });

  ctx.fillStyle = "#94a3b8";
  ctx.font = "bold 13px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("CLASSES", cx, cy - 4);
  ctx.fillStyle = "#f8fafc";
  ctx.font = "bold 22px sans-serif";
  ctx.fillText(String(aloc.length), cx, cy + 22);
  ctx.textAlign = "left";

  aloc.slice(0, 6).forEach((a, i) => {
    const y = 468 + i * 42;
    const val = Number(a.atual || 0);
    const pct = (val / totalAloc) * 100;
    ctx.fillStyle = pal[i % pal.length];
    roundRectPath_(ctx, 430, y - 14, 16, 16, 4);
    ctx.fill();

    ctx.fillStyle = "#e2e8f0";
    ctx.font = "bold 17px sans-serif";
    ctx.fillText(a.classe, 460, y);

    ctx.fillStyle = "#94a3b8";
    ctx.font = "17px sans-serif";
    ctx.fillText(`${pct.toFixed(1).replace(".", ",")}%`, 680, y);

    ctx.fillStyle = "#f8fafc";
    ctx.font = "bold 17px sans-serif";
    ctx.fillText(fmtBRL(val), 780, y);
  });

  ctx.fillStyle = "rgba(15, 23, 42, 0.72)";
  roundRectPath_(ctx, 64, 764, w - 128, 514, 22);
  ctx.fill();
  ctx.strokeStyle = "rgba(56, 189, 248, 0.18)";
  ctx.stroke();

  ctx.fillStyle = "#f8fafc";
  ctx.font = "bold 22px sans-serif";
  ctx.fillText("TOP 8 POSIÇÕES DA CARTEIRA", 96, 812);

  const top8 = [...(DATA.ativosRV || [])]
    .sort((a, b) => Number(b.atual || 0) - Number(a.atual || 0))
    .slice(0, 8);

  top8.forEach((at, i) => {
    const y = 864 + i * 50;
    ctx.fillStyle = "rgba(255, 255, 255, 0.04)";
    roundRectPath_(ctx, 92, y - 28, w - 184, 40, 10);
    ctx.fill();

    ctx.fillStyle = "#38bdf8";
    ctx.font = "bold 18px sans-serif";
    ctx.fillText(`${i + 1}. ${at.ticker}`, 112, y - 2);

    ctx.fillStyle = "#94a3b8";
    ctx.font = "16px sans-serif";
    ctx.fillText(`${at.classe || "Ativo"}  •  ${at.qtde} cotas`, 310, y - 2);

    ctx.fillStyle = "#34d399";
    ctx.font = "bold 18px sans-serif";
    ctx.fillText(fmtBRL(at.atual), 810, y - 2);
  });

  const a = document.createElement("a");
  a.download = "Resumo-Carteira-Private-360.png";
  a.href = canvas.toDataURL("image/png");
  a.click();
  showToast("Resumo Private Bank PNG salvo!");
}

iniciarExtras360();
setInterval(iniciarExtras360, 1500);
