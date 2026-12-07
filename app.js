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

const CHART_EVENTS = ["mousemove", "mouseout", "click", "touchstart", "touchmove"];
const CHART_INTERACTION = { mode: "nearest", intersect: true };
const CHART_TOOLTIP_OPTS = { enabled: true };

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

function getMesAtualStr() {
  const d = new Date();
  return `${MESES_ABREV[d.getMonth()]}/${String(d.getFullYear()).slice(-2)}`;
}

if (typeof Chart !== "undefined" && Chart.defaults) {
  Chart.defaults.devicePixelRatio = Math.min(window.devicePixelRatio || 1, 2);
  Chart.defaults.animation = { duration: 450, easing: "easeOutQuart" };
  Chart.defaults.events = CHART_EVENTS;
  Chart.defaults.interaction = CHART_INTERACTION;
  if (Chart.defaults.plugins && Chart.defaults.plugins.tooltip) {
    Chart.defaults.plugins.tooltip.enabled = true;
  }
}

function destruirGrafico_(chave) {
  try {
    if (charts[chave]) {
      charts[chave].destroy();
      delete charts[chave];
    }
  } catch (e) {
    console.error(`Erro ao destruir gráfico ${chave}:`, e);
  }
}

function atualizarGraficosVisiveis_(abaId) {
  requestAnimationFrame(() => {
    const mapa = abaId === "despesas"
      ? ["gastos"]
      : (abaId === "proventos" ? ["prov"] : ["evol", "aloc"]);
    mapa.forEach((k) => {
      try {
        if (charts[k]) {
          charts[k].resize();
          charts[k].update();
        }
      } catch (e) {
        console.error(`Erro ao redimensionar gráfico ${k}:`, e);
      }
    });
  });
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
  const qtd = 6;

  for (let i = 0; i < qtd; i++) {
    const p = document.createElement("span");
    p.className = `rs-particle ${ehEntrada ? "in" : "out"}`;
    p.textContent = ehEntrada ? "+R$" : "-R$";
    const offsetX = (i - (qtd - 1) / 2) * 24 + ((Math.random() - 0.5) * 16);
    const driftX = (Math.random() - 0.5) * 38;
    p.style.left = `${Math.max(12, Math.min(window.innerWidth - 64, baseX + offsetX))}px`;
    p.style.top = `${Math.max(24, Math.min(window.innerHeight - 44, baseY + (Math.random() - 0.5) * 12))}px`;
    p.style.setProperty("--dx", `${driftX.toFixed(1)}px`);
    p.style.animationDelay = `${(i * 0.05).toFixed(2)}s`;
    layer.appendChild(p);
    setTimeout(() => p.remove(), 1350);
  }
}

function animateCountUp(el, targetValue, formatter, duration = 450) {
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
  const targets = document.querySelectorAll(".tilt-card");
  targets.forEach((el) => { if (el.vanillaTilt) el.vanillaTilt.destroy(); });
  VanillaTilt.init(targets, { max: 5, speed: 350, glare: true, "max-glare": 0.14 });
}

function showToast(msg) {
  const t = document.getElementById("toast");
  t.textContent = msg;
  t.style.display = "block";
  setTimeout(() => { t.style.display = "none"; }, 3500);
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
  void targetSec.offsetWidth;
  targetSec.classList.add("active");
  const navBtn = btn || document.querySelector(`.nav-item[data-nav="${id}"]`);
  if (navBtn) {
    navBtn.classList.add("active");
    document.getElementById("header-title").textContent = navBtn.textContent.replace(/^[^\s]+\s/, "");
  }
  if (id === "visao" && DATA) {
    animateCountUp(document.getElementById("kpi-patrimonio"), DATA.kpis.patrimonioAtual, fmtBRL);
    animateCountUp(document.getElementById("kpi-resultado"), DATA.kpis.resultadoValor, fmtBRL);
    animateCountUp(document.getElementById("kpi-proventos"), DATA.kpis.proventosMesAtual ?? DATA.kpis.proventosMesCard, fmtBRL);
    animateCountUp(document.getElementById("kpi-gastos"), DATA.despesas.gastoMes, fmtBRL);
    atualizarGraficosVisiveis_("visao");
  }
  if (id === "despesas" && DATA) {
    renderDespesasMes();
    atualizarGraficosVisiveis_("despesas");
  }
  if (id === "proventos" && DATA) {
    atualizarGraficosVisiveis_("proventos");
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
  document.getElementById("btn-privacy").textContent = ativo ? "🙈 Mostrar" : "👁️ Ocultar";
  localStorage.setItem("privacy_mode", ativo ? "1" : "0");
}

function fecharModal() { document.getElementById("modal-overlay").classList.remove("open"); }

async function carregarDados() {
  try {
    showToast("Carregando dados da planilha...");
    const res = await apiGet("dashboard");
    DATA = res.data;
    renderAll();
    showToast("Dados atualizados!");
  } catch (err) {
    showToast("Erro: " + err.message);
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
    document.getElementById("filtro-mes-desp").value = mesAtual;
    renderDespesasMes();
  } else {
    document.getElementById("filtro-mes-prov").value = mesAtual;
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

  const baseOrcamento = Math.max(0, Number(obterProventosDoMes_(mesBaseAnteriorLabel) || 0));
  const gastoAlvo = Math.max(0, Number(obterGastoDoMes_(mesSelecionado) || 0));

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

function renderDespesasMes() {
  if (!DATA || !DATA.despesas) return;
  const mesSel = document.getElementById("filtro-mes-desp")?.value || getMesAtualStr();
  const cats = DATA.despesas.categorias || [];
  const histItem = (DATA.despesas.historico || []).find(h => h.mes === mesSel);
  const detalhes = (DATA.detalhesDespesas || []).filter(d => d.mesRef === mesSel);

  let totalMes = 0;
  const valoresGrafico = [];

  document.querySelector("#tbl-cats tbody").innerHTML = cats.map((c, idx) => {
    const valHist = (histItem && histItem.porCategoria) ? Number(histItem.porCategoria[idx] || 0) : 0;
    const valDiario = detalhes.filter(d => d.categoria.toLowerCase() === c.nome.toLowerCase()).reduce((acc, x) => acc + x.valor, 0);
    const valFinal = valHist > 0 ? valHist : valDiario;
    totalMes += valFinal;
    valoresGrafico.push({ nome: c.nome, atual: valFinal });

    const ratio = c.media12m > 0 ? (valFinal / c.media12m) * 100 : 0;
    const clsBar = ratio > 100 ? "neon-red" : (ratio >= 80 ? "neon-amber" : "neon-green");
    const iconeSem = ratio > 100 ? "🔴" : (ratio >= 80 ? "🟡" : "🟢");

    return `<tr class="clickable-row" onclick="abrirModalCategoria('${c.nome}', '${mesSel}')">
      <td>
        <div><b>${iconeSem} ${c.nome}</b> 🔍</div>
        <div class="prog-track" style="height:6px;margin-top:4px;"><div class="prog-fill ${clsBar}" style="width:${Math.min(100, ratio).toFixed(0)}%"></div></div>
      </td>
      <td class="sensitive-val"><b>${fmtBRL(valFinal)}</b></td>
      <td class="sensitive-val subtle-col">${fmtBRL(c.media12m)}</td>
    </tr>`;
  }).join("");

  document.getElementById("lbl-total-desp-mes").textContent = `Total Gasto (${mesSel})`;
  animateCountUp(document.getElementById("val-total-desp-mes"), histItem && histItem.gastos > 0 ? histItem.gastos : totalMes, fmtBRL, 450);
  document.getElementById("titulo-graf-gastos").textContent = `Gastos por Categoria (${mesSel})`;

  try {
    destruirGrafico_("gastos");
    const canvasG = document.getElementById("chartGastos");
    if (canvasG) {
      const catsAtivas = valoresGrafico.filter(c => c.atual > 0);
      const labelsG = catsAtivas.length ? catsAtivas.map(c => c.nome) : ["Sem gastos"];
      const dataG = catsAtivas.length ? catsAtivas.map(c => c.atual) : [1];
      charts.gastos = new Chart(canvasG.getContext("2d"), {
        type: "doughnut",
        data: {
          labels: labelsG,
          datasets: [{
            data: dataG,
            backgroundColor: catsAtivas.length
              ? ["#f43f5e", "#f97316", "#22d3ee", "#3b82f6", "#10b981", "#f59e0b", "#8b5cf6", "#64748b"]
              : ["rgba(148, 163, 184, 0.25)"],
            borderWidth: 1.5,
            borderColor: "rgba(15, 23, 42, 0.5)"
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          cutout: "62%",
          animation: { duration: 450 },
          events: CHART_EVENTS,
          interaction: CHART_INTERACTION,
          plugins: { legend: { position: "top" }, tooltip: CHART_TOOLTIP_OPTS }
        }
      });
    }
  } catch (e) {
    console.error("Erro ao renderizar chartGastos:", e);
  }
}

function renderProventosMes() {
  if (!DATA) return;
  const mesSel = document.getElementById("filtro-mes-prov")?.value || getMesAtualStr();
  const cotMap = {};
  (DATA.ativosRV || []).forEach(a => { cotMap[a.ticker] = Number(a.cotacao || 0); });

  let totalGeral = 0;
  const lista = (DATA.proventosPorAtivo || []).map(p => {
    const itens = mesSel === "TODOS" ? (p.historico || []) : (p.historico || []).filter(h => h.mesRef === mesSel);
    if (itens.length === 0) return null;
    const total = itens.reduce((acc, x) => acc + x.valor, 0);
    totalGeral += total;
    const ult = itens[0];

    const cotAtual = cotMap[p.ticker] || 0;
    const provPorCota = ult.porCota > 0 ? ult.porCota : (ult.qtde > 0 ? ult.valor / ult.qtde : 0);
    const dyMesPct = (cotAtual > 0 && provPorCota > 0) ? (provPorCota / cotAtual) * 100 : 0;

    const todosHist = p.historico || [];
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

    return { ticker: p.ticker, classe: p.classe, qtde: ult.qtde, porCota: provPorCota, total, dyHtml, vsAntHtml };
  }).filter(Boolean);

  document.getElementById("lbl-total-prov-mes").textContent = mesSel === "TODOS" ? "Acumulado Total" : `Mês: ${mesSel}`;
  document.getElementById("val-total-prov-mes").textContent = `Total Recebido: ${fmtBRL(totalGeral)}`;

  document.querySelector("#tbl-prov-ativos tbody").innerHTML = lista.length
    ? lista.map(p => `<tr class="clickable-row" onclick="abrirModalProventoAtivo('${p.ticker}')">
        <td><b>${p.ticker}</b> 🔍</td>
        <td>${badgeClasse(p.classe)}</td>
        <td>${p.qtde || "—"}</td>
        <td class="sensitive-val">${p.porCota > 0 ? fmtBRL(p.porCota) : "—"}</td>
        <td class="sensitive-val"><b>${fmtBRL(p.total)}</b></td>
        <td>${p.dyHtml}</td>
        <td>${p.vsAntHtml}</td>
      </tr>`).join("")
    : `<tr><td colspan="7" style="color:var(--text-muted)">Nenhum provento registrado neste mês.</td></tr>`;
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
  document.getElementById("kpi-investido").textContent = "Investido: " + fmtBRL(kpis.totalInvestido);
  animateCountUp(document.getElementById("kpi-resultado"), kpis.resultadoValor, fmtBRL);
  document.getElementById("kpi-resultado-pct").textContent = "Vs mês anterior: " + fmtPct(kpis.resultadoPct);
  animateCountUp(document.getElementById("kpi-proventos"), provAtual, fmtBRL);
  if (document.getElementById("kpi-proventos-sub")) {
    document.getElementById("kpi-proventos-sub").textContent =
      `Previsto mês: ${fmtBRL(previstoMes)} (${pctRecebido.toFixed(1).replace(".", ",")}% recebido)`;
  }
  animateCountUp(document.getElementById("kpi-gastos"), despesas.gastoMes, fmtBRL);
  document.getElementById("kpi-saldo-mes").textContent = "Saldo livre: " + fmtBRL(despesas.saldoMes);

  popularSeletoresMes();
  renderCoberturaGastos();
  renderBarrasRendaPassiva();

  if (DATA.benchmarks) {
    document.getElementById("bench-mes").textContent = DATA.benchmarks.mes || "Base: Nov/2026";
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
      const valFmt = (t.nome.includes("SELIC") || t.nome.includes("IPCA"))
        ? fmtPct(t.valor)
        : (t.nome.includes("PTS") || t.nome.includes("SMLL") ? Number(t.valor).toLocaleString("pt-BR") : fmtBRL(t.valor));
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
      return `<div class="term-pill"><span class="term-name" title="${t.nome}">${t.nome}</span><span class="term-val">${valFmt}</span><span class="term-var ${clsVar}">${varHtml}</span></div>`;
    }).join("");
  }

  document.querySelector("#tbl-rv tbody").innerHTML = (ativosRV || []).map(a =>
    `<tr class="clickable-row" onclick="abrirModalAtivo('${a.ticker}')"><td><b>${a.ticker}</b> 🔍</td><td>${badgeClasse(a.classe)}</td><td>${a.qtde}</td><td class="sensitive-val">${fmtBRL(a.pm)}</td><td class="sensitive-val">${fmtBRL(a.cotacao)}</td><td class="sensitive-val"><b>${fmtBRL(a.atual)}</b></td><td>${a.pvp.toFixed(2)}</td><td class="sensitive-val">${fmtBRL(a.retorno)}</td></tr>`
  ).join("");

  document.querySelector("#tbl-rf tbody").innerHTML = (ativosRF || []).map(r =>
    `<tr><td><b>${r.instituicao}</b></td><td>${r.produto}</td><td>${r.taxa}</td><td class="sensitive-val">${fmtBRL(r.investido)}</td><td class="sensitive-val"><b>${fmtBRL(r.atual)}</b></td><td class="sensitive-val">${fmtBRL(r.lucro)}</td></tr>`
  ).join("");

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

  document.querySelector("#tbl-radar-prov tbody").innerHTML = (radarProv || []).map(p =>
    `<tr><td><b>${p.ticker}</b></td><td>${p.data}</td><td class="sensitive-val">${fmtBRL(p.valor)}</td><td><span class="badge ${String(p.status || "").toUpperCase().includes("PAGO") ? "badge-green" : "badge-cyan"}">${p.status}</span></td></tr>`
  ).join("");

  const badgeStatus = (s) => {
    const up = String(s || "").toUpperCase();
    if (up.includes("COMPRAR")) return `<span class="badge badge-green">${s}</span>`;
    if (up.includes("ATENÇÃO") || up.includes("AGUARDAR")) return `<span class="badge badge-amber">${s}</span>`;
    return `<span class="badge badge-red">${s || "CARO"}</span>`;
  };
  document.querySelector("#tbl-val-acoes tbody").innerHTML = (valuationAcoes || []).map(a =>
    `<tr class="clickable-row" onclick="abrirModalValuation('${a.ticker}', 'ACAO')"><td><b>${a.ticker}</b> 🔍</td><td><span class="badge badge-purple">${a.perfil || "PERFIL_A"}</span></td><td>${fmtBRL(a.cotacao)}</td><td><b>${fmtBRL(a.precoJusto)}</b></td><td>${fmtPct(a.margem)}</td><td>${a.pvp.toFixed(2)}</td><td>${fmtPct(a.dy)}</td><td>${badgeStatus(a.status)}</td></tr>`
  ).join("");
  document.querySelector("#tbl-val-fiis tbody").innerHTML = (valuationFiis || []).map(f =>
    `<tr class="clickable-row" onclick="abrirModalValuation('${f.ticker}', 'FII')"><td><b>${f.ticker}</b> 🔍</td><td><span class="badge badge-cyan">${f.tipo}</span></td><td>${fmtBRL(f.cotacao)}</td><td><b>${fmtBRL(f.vpa || f.precoJusto)}</b></td><td>${fmtPct(f.margem)}</td><td>${f.pvp.toFixed(2)}</td><td>${fmtPct(f.dy)}</td><td>${badgeStatus(f.status)}</td></tr>`
  ).join("");

  renderCharts(evolucaoPatrimonio || [], alocacao || [], matrizProv || []);
  renderDespesasMes();
  renderProventosMes();
  atualizarRegrasSimulador();
  simularAporteCarteira();
  initVanillaTilt();

  const secAtiva = document.querySelector(".section.active");
  if (secAtiva) atualizarGraficosVisiveis_(secAtiva.id.replace("sec-", ""));
}

function renderCharts(evol, aloc, provs) {
  const baseOpts = {
    responsive: true,
    maintainAspectRatio: false,
    animation: { duration: 450 },
    events: CHART_EVENTS,
    interaction: CHART_INTERACTION,
    plugins: { tooltip: CHART_TOOLTIP_OPTS }
  };

  try {
    destruirGrafico_("evol");
    const canvasEvol = document.getElementById("chartEvolucao");
    if (canvasEvol) {
      const ctxEvol = canvasEvol.getContext("2d");
      const gradEvol = ctxEvol.createLinearGradient(0, 0, 0, 260);
      gradEvol.addColorStop(0, "rgba(34, 211, 238, 0.45)");
      gradEvol.addColorStop(0.55, "rgba(99, 102, 241, 0.18)");
      gradEvol.addColorStop(1, "rgba(56, 189, 248, 0.0)");
      charts.evol = new Chart(ctxEvol, {
        type: "line",
        data: {
          labels: evol.map(e => e.mes),
          datasets: [{
            label: "Patrimônio (R$)",
            data: evol.map(e => e.total),
            borderColor: "#22d3ee",
            borderWidth: 2.8,
            pointBackgroundColor: "#38bdf8",
            pointRadius: 3.5,
            backgroundColor: gradEvol,
            fill: true,
            tension: 0.35
          }]
        },
        options: Object.assign({}, baseOpts, {
          scales: { x: { grid: { display: false } }, y: { beginAtZero: false } }
        })
      });
    }
  } catch (e) {
    console.error("Erro ao renderizar chartEvolucao:", e);
  }

  try {
    destruirGrafico_("aloc");
    const canvasAloc = document.getElementById("chartAlocacao");
    if (canvasAloc) {
      charts.aloc = new Chart(canvasAloc.getContext("2d"), {
        type: "doughnut",
        data: {
          labels: aloc.map(a => a.classe),
          datasets: [{
            data: aloc.map(a => a.atual),
            backgroundColor: ["#22d3ee", "#10b981", "#f59e0b", "#8b5cf6", "#f43f5e", "#6366f1"],
            borderWidth: 1.5,
            borderColor: "rgba(15, 23, 42, 0.5)"
          }]
        },
        options: Object.assign({}, baseOpts, {
          cutout: "62%",
          plugins: { legend: { position: "top" }, tooltip: CHART_TOOLTIP_OPTS }
        })
      });
    }
  } catch (e) {
    console.error("Erro ao renderizar chartAlocacao:", e);
  }

  try {
    destruirGrafico_("prov");
    const canvasProv = document.getElementById("chartProventos");
    if (canvasProv) {
      charts.prov = new Chart(canvasProv.getContext("2d"), {
        type: "bar",
        data: {
          labels: provs.map(p => p.mes),
          datasets: [
            { label: "FIIs/Infra", data: provs.map(p => p.fiis), backgroundColor: "#22d3ee" },
            { label: "Ações", data: provs.map(p => p.acoes), backgroundColor: "#10b981" },
            { label: "Renda Fixa", data: provs.map(p => p.rf), backgroundColor: "#f59e0b" },
            { label: "Uber/Extra", data: provs.map(p => p.extra), backgroundColor: "#8b5cf6" }
          ]
        },
        options: Object.assign({}, baseOpts, {
          scales: { x: { stacked: true }, y: { stacked: true } }
        })
      });
    }
  } catch (e) {
    console.error("Erro ao renderizar chartProventos:", e);
  }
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
      return { ...a, margem: v.margem, dy: v.dy, valStatus: v.status, reprovado: !v.temVal || bloqueado };
    });

  if (travaSegura) candidatos = candidatos.filter(c => !c.reprovado);
  if (estrategia === "BARATOS" || estrategia === "VALORIZACAO") candidatos.sort((a, b) => b.margem - a.margem);
  else if (estrategia === "PROVENTOS") candidatos.sort((a, b) => b.dy - a.dy);
  else candidatos.sort((a, b) => a.atual - b.atual);

  const selecionados = candidatos.slice(0, 6);
  if (selecionados.length === 0 || aporte <= 0) {
    document.querySelector("#tbl-aporte tbody").innerHTML = `<tr><td colspan="7" style="color:var(--text-muted)">Nenhum ativo aprovado pela Trava de Segurança no momento.</td></tr>`;
    document.getElementById("ap-resumo-sobra").textContent = "Total alocado: R$ 0,00 | Sobra: " + fmtBRL(aporte);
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
  document.querySelector("#tbl-aporte tbody").innerHTML = selecionados.map((c, idx) => {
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

  document.getElementById("ap-resumo-sobra").textContent = `Total alocado: ${fmtBRL(totalGasto)} | Sobra: ${fmtBRL(Math.max(0, aporte - totalGasto))}`;
}

function atualizarRegrasSimulador() {
  const prod = document.getElementById("sim-produto").value;
  const meses = Number(document.getElementById("sim-meses").value || 12);
  const lblTaxa = document.getElementById("lbl-sim-taxa");
  const inpTaxa = document.getElementById("sim-taxa");
  const inpIR = document.getElementById("sim-ir-display");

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
  let selic = 0.1375, ipca = 0.0463;
  if (DATA && DATA.termometro) {
    const sObj = DATA.termometro.find(t => t.nome.includes("SELIC"));
    const iObj = DATA.termometro.find(t => t.nome.includes("IPCA"));
    if (sObj && sObj.valor > 0) selic = sObj.valor;
    if (iObj && iObj.valor > 0) ipca = iObj.valor;
  }
  const cdi = Math.max(0, selic - 0.001);
  document.getElementById("sim-taxas-bc").textContent = `Selic: ${fmtPct(selic)} | CDI: ${fmtPct(cdi)} | IPCA: ${fmtPct(ipca)}`;

  const prod = document.getElementById("sim-produto").value;
  const taxaInput = Number(document.getElementById("sim-taxa").value || 0);
  const meses = Math.max(1, Number(document.getElementById("sim-meses").value || 12));
  const p0 = Number(document.getElementById("sim-inicial").value || 0);
  const aporte = Number(document.getElementById("sim-aporte").value || 0);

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

  document.getElementById("sim-resultado").innerHTML = `
    <div class="modal-stat"><div class="modal-stat-lbl">Total Aportado</div><div class="modal-stat-val">${fmtBRL(totalAportado)}</div></div>
    <div class="modal-stat"><div class="modal-stat-lbl">Taxa Efetiva Anual</div><div class="modal-stat-val" style="color:var(--primary)">${fmtPct(taxaAnual)}</div></div>
    <div class="modal-stat"><div class="modal-stat-lbl">Rendimento Bruto</div><div class="modal-stat-val">${fmtBRL(lucroBruto)}</div></div>
    <div class="modal-stat"><div class="modal-stat-lbl">Imposto de Renda (${(aliqIR * 100).toFixed(1).replace(".", ",")}%)</div><div class="modal-stat-val" style="color:var(--red)">-${fmtBRL(valorIR)}</div></div>
    <div class="modal-stat"><div class="modal-stat-lbl">Lucro Líquido</div><div class="modal-stat-val" style="color:var(--green)">+${fmtBRL(lucroBruto - valorIR)}</div></div>
    <div class="modal-stat"><div class="modal-stat-lbl">Saldo Líquido Final</div><div class="modal-stat-val" style="color:var(--green);font-size:20px;">${fmtBRL(saldoBruto - valorIR)}</div></div>
  `;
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
    renderizarModalRaioXCritico(res.analise);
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
  const itens = (DATA.detalhesDespesas || []).filter(d => d.categoria.toLowerCase() === catNome.toLowerCase() && d.mesRef === mesFiltro);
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
  document.getElementById("modal-title").textContent = `Proventos: ${p.ticker} (${p.classe})`;
  document.getElementById("modal-body").innerHTML = `
    <div class="modal-grid">
      <div class="modal-stat"><div class="modal-stat-lbl">Total Recebido</div><div class="modal-stat-val" style="color:var(--green)">${fmtBRL(p.totalRecebido)}</div></div>
      <div class="modal-stat"><div class="modal-stat-lbl">Pagamentos</div><div class="modal-stat-val">${p.qtdPagamentos}x</div></div>
    </div>
    <div class="table-wrap"><table><thead><tr><th>Data</th><th>Mês</th><th>Cotas</th><th>Valor</th></tr></thead><tbody>${(p.historico || []).map(h => `<tr><td>${h.data}</td><td>${h.mesRef}</td><td>${h.qtde || "—"}</td><td>${fmtBRL(h.valor)}</td></tr>`).join("")}</tbody></table></div>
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
document.getElementById("gasto-data").value = hojeISO;
document.getElementById("ord-data").value = hojeISO;
document.getElementById("prov-data").value = hojeISO;
window.onload = carregarDados;
