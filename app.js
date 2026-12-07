// CONFIGURAÇÃO ÚNICA DA API DO GOOGLE APPS SCRIPT (Web App URL /exec)
const API_URL = "https://script.google.com/macros/s/AKfycbxmO-KEG0cSfYWi7BpWao0ot76NnZ_02Is0QreqsFMW3jE-cMM5tfzpWZZ3f7OOFn2g/exec";

let DATA = null;
let charts = {};
let isSubmitting = false;
const countUpFrames = new WeakMap();

const fmtBRL = (v) => "R$ " + Number(v || 0).toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const fmtPct = (v) => (Number(v || 0) * 100).toFixed(2).replace(".", ",") + "%";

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
  if (salvoManual !== "1") {
    localStorage.setItem("theme", tema);
  }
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
  const qtd = 7;

  for (let i = 0; i < qtd; i++) {
    const p = document.createElement("span");
    p.className = `rs-particle ${ehEntrada ? "in" : "out"}`;
    p.textContent = ehEntrada ? "+R$" : "-R$";
    const offsetX = (i - (qtd - 1) / 2) * 26 + ((Math.random() - 0.5) * 18);
    const driftX = (Math.random() - 0.5) * 44;
    p.style.left = `${Math.max(12, Math.min(window.innerWidth - 64, baseX + offsetX))}px`;
    p.style.top = `${Math.max(24, Math.min(window.innerHeight - 44, baseY + (Math.random() - 0.5) * 14))}px`;
    p.style.setProperty("--dx", `${driftX.toFixed(1)}px`);
    p.style.animationDelay = `${(i * 0.055).toFixed(2)}s`;
    layer.appendChild(p);
    setTimeout(() => p.remove(), 1450);
  }
}

function animateCountUp(el, targetValue, formatter, duration = 650) {
  if (!el) return;
  const prevRaf = countUpFrames.get(el);
  if (prevRaf) cancelAnimationFrame(prevRaf);

  const destino = Number(targetValue || 0);
  if (!Number.isFinite(destino)) {
    el.textContent = formatter(0);
    return;
  }

  const inicio = performance.now();
  const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);

  function tick(agora) {
    const progresso = Math.min(1, (agora - inicio) / duration);
    const atual = destino * easeOutCubic(progresso);
    el.textContent = formatter(progresso >= 1 ? destino : atual);
    if (progresso < 1) {
      countUpFrames.set(el, requestAnimationFrame(tick));
    } else {
      countUpFrames.delete(el);
    }
  }

  countUpFrames.set(el, requestAnimationFrame(tick));
}

function initVanillaTilt() {
  if (typeof VanillaTilt === "undefined") return;
  const targets = document.querySelectorAll(".tilt-card");
  targets.forEach((el) => {
    if (el.vanillaTilt) el.vanillaTilt.destroy();
  });
  VanillaTilt.init(targets, {
    max: 6,
    speed: 400,
    glare: true,
    "max-glare": 0.18
  });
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
  const resp = await fetch(`${API_URL}${sep}${query}`, {
    method: "GET",
    redirect: "follow"
  });
  if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
  const json = await resp.json();
  if (!json.ok) throw new Error(json.error || "Erro na resposta da API.");
  return json;
}

async function apiPost(payload) {
  const resp = await fetch(API_URL, {
    method: "POST",
    redirect: "follow",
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
    animateCountUp(document.getElementById("kpi-proventos"), DATA.kpis.proventosMesCard, fmtBRL);
    animateCountUp(document.getElementById("kpi-gastos"), DATA.despesas.gastoMes, fmtBRL);
    if (DATA.benchmarks) {
      animateCountUp(document.getElementById("bench-carteira"), DATA.benchmarks.carteira, fmtPct);
      animateCountUp(document.getElementById("bench-cdi"), DATA.benchmarks.cdi, fmtPct);
      animateCountUp(document.getElementById("bench-ifix"), DATA.benchmarks.ifix, fmtPct);
      animateCountUp(document.getElementById("bench-ibov"), DATA.benchmarks.ibov, fmtPct);
    }
  }
  if (id === "simulador") atualizarRegrasSimulador();
  if (id === "aporte") simularAporteCarteira();
}

function abrirAbaViaKpi(id, opts = {}) {
  const btn = document.querySelector(`.nav-item[data-nav="${id}"]`);
  nav(id, btn);
  if (id === "despesas" && opts.mes === "ATUAL") {
    voltarMesAtual("desp");
  } else if (id === "proventos" && opts.mes === "ATUAL") {
    const selProv = document.getElementById("filtro-mes-prov");
    if (selProv) {
      const mesAtual = getMesAtualStr();
      const temMes = Array.from(selProv.options).some(o => o.value === mesAtual);
      selProv.value = temMes ? mesAtual : "TODOS";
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

function fecharModal() {
  document.getElementById("modal-overlay").classList.remove("open");
}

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

function getMesAtualStr() {
  const meses = ["jan.", "fev.", "mar.", "abr.", "mai.", "jun.", "jul.", "ago.", "set.", "out.", "nov.", "dez."];
  const d = new Date();
  return `${meses[d.getMonth()]}/${String(d.getFullYear()).slice(-2)}`;
}

function popularSeletoresMes() {
  if (!DATA) return;
  const mesAtual = getMesAtualStr();
  const mesesHist = (DATA.despesas && DATA.despesas.historico) ? DATA.despesas.historico.map(h => h.mes) : [];
  const mesesDesp = [...new Set([mesAtual, ...mesesHist, ...((DATA.detalhesDespesas || []).map(d => d.mesRef).filter(Boolean))])];
  const mesesProv = ["TODOS", ...new Set([mesAtual, ...((DATA.proventosPorAtivo || []).flatMap(p => (p.historico || []).map(h => h.mesRef)).filter(Boolean))])];

  const selDesp = document.getElementById("filtro-mes-desp");
  if (selDesp) {
    selDesp.innerHTML = mesesDesp.map(m => `<option value="${m}">${m}</option>`).join("");
    selDesp.value = mesAtual;
  }

  const selProv = document.getElementById("filtro-mes-prov");
  if (selProv) {
    selProv.innerHTML = mesesProv.map(m => `<option value="${m}">${m === "TODOS" ? "Todos os meses" : m}</option>`).join("");
    selProv.value = "TODOS";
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
    return `<tr class="clickable-row" onclick="abrirModalCategoria('${c.nome}', '${mesSel}')"><td><b>${c.nome}</b> 🔍</td><td class="sensitive-val"><b>${fmtBRL(valFinal)}</b></td><td class="sensitive-val subtle-col">${fmtBRL(c.media12m)}</td></tr>`;
  }).join("");

  document.getElementById("lbl-total-desp-mes").textContent = `Total Gasto (${mesSel})`;
  animateCountUp(document.getElementById("val-total-desp-mes"), histItem && histItem.gastos > 0 ? histItem.gastos : totalMes, fmtBRL, 500);
  document.getElementById("titulo-graf-gastos").textContent = `Gastos por Categoria (${mesSel})`;

  try {
    if (charts.gastos) charts.gastos.destroy();
    const catsAtivas = valoresGrafico.filter(c => c.atual > 0);
    charts.gastos = new Chart(document.getElementById("chartGastos"), {
      type: "doughnut",
      data: { labels: catsAtivas.map(c => c.nome), datasets: [{ data: catsAtivas.map(c => c.atual), backgroundColor: ["#ef4444", "#f97316", "#06b6d4", "#3b82f6", "#10b981", "#f59e0b", "#8b5cf6", "#64748b"] }] },
      options: { responsive: true, maintainAspectRatio: false }
    });
  } catch (e) {}
}

function renderProventosMes() {
  if (!DATA) return;
  const mesSel = document.getElementById("filtro-mes-prov")?.value || "TODOS";
  let totalGeral = 0;
  const lista = (DATA.proventosPorAtivo || []).map(p => {
    const itens = mesSel === "TODOS" ? (p.historico || []) : (p.historico || []).filter(h => h.mesRef === mesSel);
    if (itens.length === 0) return null;
    const total = itens.reduce((acc, x) => acc + x.valor, 0);
    totalGeral += total;
    const ult = itens[0];
    return { ticker: p.ticker, classe: p.classe, qtde: ult.qtde, ultValor: ult.valor, porCota: ult.porCota, total };
  }).filter(Boolean);

  document.getElementById("lbl-total-prov-mes").textContent = mesSel === "TODOS" ? "Total Acumulado" : `Total Recebido (${mesSel})`;
  animateCountUp(document.getElementById("val-total-prov-mes"), totalGeral, fmtBRL, 500);

  document.querySelector("#tbl-prov-ativos tbody").innerHTML = lista.length
    ? lista.map(p => `<tr class="clickable-row" onclick="abrirModalProventoAtivo('${p.ticker}')"><td><b>${p.ticker}</b> 🔍</td><td>${p.classe}</td><td>${p.qtde || "—"}</td><td class="sensitive-val">${fmtBRL(p.ultValor)}</td><td class="sensitive-val">${p.porCota > 0 ? fmtBRL(p.porCota) : "—"}</td><td class="sensitive-val"><b>${fmtBRL(p.total)}</b></td></tr>`).join("")
    : `<tr><td colspan="6" style="color:var(--text-muted)">Nenhum provento registrado neste mês.</td></tr>`;
}

function renderAll() {
  if (!DATA) return;
  const { kpis, termometro, alocacao, ativosRV, ativosRF, evolucaoPatrimonio, matrizProv, radarProv, valuationAcoes, valuationFiis, despesas } = DATA;

  animateCountUp(document.getElementById("kpi-patrimonio"), kpis.patrimonioAtual, fmtBRL);
  document.getElementById("kpi-investido").textContent = "Investido: " + fmtBRL(kpis.totalInvestido);
  animateCountUp(document.getElementById("kpi-resultado"), kpis.resultadoValor, fmtBRL);
  document.getElementById("kpi-resultado-pct").textContent = "Vs mês anterior: " + fmtPct(kpis.resultadoPct);
  animateCountUp(document.getElementById("kpi-proventos"), kpis.proventosMesCard, fmtBRL);
  animateCountUp(document.getElementById("kpi-gastos"), despesas.gastoMes, fmtBRL);
  document.getElementById("kpi-saldo-mes").textContent = "Saldo livre: " + fmtBRL(despesas.saldoMes);

  if (DATA.benchmarks) {
    document.getElementById("bench-mes").textContent = DATA.benchmarks.mes || "Desde nov./26";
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
        : (t.nome.includes("PTS") || t.nome.includes("SMLL")
          ? Number(t.valor).toLocaleString("pt-BR")
          : fmtBRL(t.valor));
      let varFmt = "—";
      let clsVar = "";
      if (typeof t.variacao === "number") {
        varFmt = (t.variacao > 0 ? "+" : "") + fmtPct(t.variacao);
        clsVar = t.variacao > 0 ? "up" : (t.variacao < 0 ? "down" : "");
      } else if (t.variacao) {
        varFmt = String(t.variacao);
      }
      return `<div class="term-pill">
        <span class="term-name" title="${t.nome}">${t.nome}</span>
        <span class="term-val">${valFmt}</span>
        <span class="term-var ${clsVar}">${varFmt}</span>
      </div>`;
    }).join("");
  }

  document.querySelector("#tbl-rv tbody").innerHTML = (ativosRV || []).map(a =>
    `<tr class="clickable-row" onclick="abrirModalAtivo('${a.ticker}')"><td><b>${a.ticker}</b> 🔍</td><td>${a.classe}</td><td>${a.qtde}</td><td class="sensitive-val">${fmtBRL(a.pm)}</td><td class="sensitive-val">${fmtBRL(a.cotacao)}</td><td class="sensitive-val"><b>${fmtBRL(a.atual)}</b></td><td>${a.pvp.toFixed(2)}</td><td class="sensitive-val">${fmtBRL(a.retorno)}</td></tr>`
  ).join("");

  document.querySelector("#tbl-rf tbody").innerHTML = (ativosRF || []).map(r =>
    `<tr><td><b>${r.instituicao}</b></td><td>${r.produto}</td><td>${r.taxa}</td><td class="sensitive-val">${fmtBRL(r.investido)}</td><td class="sensitive-val"><b>${fmtBRL(r.atual)}</b></td><td class="sensitive-val">${fmtBRL(r.lucro)}</td></tr>`
  ).join("");

  document.querySelector("#tbl-radar-prov tbody").innerHTML = (radarProv || []).map(p =>
    `<tr><td><b>${p.ticker}</b></td><td>${p.data}</td><td class="sensitive-val">${fmtBRL(p.valor)}</td><td><span class="badge badge-blue">${p.status}</span></td></tr>`
  ).join("");

  const badgeStatus = (s) => {
    const up = String(s || "").toUpperCase();
    if (up.includes("COMPRAR")) return `<span class="badge badge-green">${s}</span>`;
    if (up.includes("ATENÇÃO") || up.includes("AGUARDAR")) return `<span class="badge badge-amber">${s}</span>`;
    return `<span class="badge badge-red">${s || "CARO"}</span>`;
  };
  document.querySelector("#tbl-val-acoes tbody").innerHTML = (valuationAcoes || []).map(a =>
    `<tr class="clickable-row" onclick="abrirModalValuation('${a.ticker}', 'ACAO')"><td><b>${a.ticker}</b> 🔍</td><td><span class="badge badge-blue">${a.perfil || "PERFIL_A"}</span></td><td>${fmtBRL(a.cotacao)}</td><td><b>${fmtBRL(a.precoJusto)}</b></td><td>${fmtPct(a.margem)}</td><td>${a.pvp.toFixed(2)}</td><td>${fmtPct(a.dy)}</td><td>${badgeStatus(a.status)}</td></tr>`
  ).join("");
  document.querySelector("#tbl-val-fiis tbody").innerHTML = (valuationFiis || []).map(f =>
    `<tr class="clickable-row" onclick="abrirModalValuation('${f.ticker}', 'FII')"><td><b>${f.ticker}</b> 🔍</td><td>${f.tipo}</td><td>${fmtBRL(f.cotacao)}</td><td><b>${fmtBRL(f.vpa || f.precoJusto)}</b></td><td>${fmtPct(f.margem)}</td><td>${f.pvp.toFixed(2)}</td><td>${fmtPct(f.dy)}</td><td>${badgeStatus(f.status)}</td></tr>`
  ).join("");

  renderCharts(evolucaoPatrimonio || [], alocacao || [], matrizProv || []);
  popularSeletoresMes();
  renderDespesasMes();
  renderProventosMes();
  atualizarRegrasSimulador();
  simularAporteCarteira();
  initVanillaTilt();
}

function renderCharts(evol, aloc, provs) {
  ["evol", "aloc", "prov"].forEach(k => { if (charts[k]) try { charts[k].destroy(); } catch (e) {} });

  try {
    const canvasEvol = document.getElementById("chartEvolucao");
    const ctxEvol = canvasEvol.getContext("2d");
    const gradEvol = ctxEvol.createLinearGradient(0, 0, 0, 260);
    gradEvol.addColorStop(0, "rgba(56, 189, 248, 0.42)");
    gradEvol.addColorStop(0.55, "rgba(139, 92, 246, 0.16)");
    gradEvol.addColorStop(1, "rgba(56, 189, 248, 0.0)");

    const neonLinePlugin = {
      id: "neonLineGlow",
      beforeDatasetsDraw(chart) {
        if (chart.config.type !== "line") return;
        const { ctx } = chart;
        ctx.save();
        ctx.shadowColor = "rgba(56, 189, 248, 0.78)";
        ctx.shadowBlur = 14;
        ctx.shadowOffsetX = 0;
        ctx.shadowOffsetY = 0;
      },
      afterDatasetsDraw(chart) {
        if (chart.config.type !== "line") return;
        chart.ctx.restore();
      }
    };

    charts.evol = new Chart(ctxEvol, {
      type: "line",
      data: {
        labels: evol.map(e => e.mes),
        datasets: [{
          label: "Patrimônio (R$)",
          data: evol.map(e => e.total),
          borderColor: "#38bdf8",
          borderWidth: 2.6,
          pointBackgroundColor: "#38bdf8",
          pointBorderColor: "#0f172a",
          pointBorderWidth: 2,
          pointRadius: 3.5,
          pointHoverRadius: 6,
          backgroundColor: gradEvol,
          fill: true,
          tension: 0.36
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: { duration: 900, easing: "easeOutQuart" }
      },
      plugins: [neonLinePlugin]
    });
  } catch (e) {}

  try {
    charts.aloc = new Chart(document.getElementById("chartAlocacao"), {
      type: "doughnut",
      data: {
        labels: aloc.map(a => a.classe),
        datasets: [{
          data: aloc.map(a => a.atual),
          backgroundColor: ["#38bdf8", "#10b981", "#f59e0b", "#8b5cf6", "#ec4899", "#64748b"],
          borderColor: "rgba(15, 23, 42, 0.45)",
          borderWidth: 2,
          hoverOffset: 14
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: {
          duration: 1050,
          easing: "easeOutElastic",
          animateRotate: true,
          animateScale: true
        }
      }
    });
  } catch (e) {}

  try {
    charts.prov = new Chart(document.getElementById("chartProventos"), {
      type: "bar",
      data: {
        labels: provs.map(p => p.mes),
        datasets: [
          { label: "FIIs/Infra", data: provs.map(p => p.fiis), backgroundColor: "#38bdf8" },
          { label: "Ações", data: provs.map(p => p.acoes), backgroundColor: "#10b981" },
          { label: "Renda Fixa", data: provs.map(p => p.rf), backgroundColor: "#f59e0b" },
          { label: "Uber/Extra", data: provs.map(p => p.extra), backgroundColor: "#8b5cf6" }
        ]
      },
      options: { responsive: true, maintainAspectRatio: false, scales: { x: { stacked: true }, y: { stacked: true } } }
    });
  } catch (e) {}
}

function simularAporteCarteira() {
  if (!DATA || !DATA.ativosRV) return;
  const aporte = Math.max(0, Number(document.getElementById("ap-valor")?.value || 0));
  const estrategia = document.getElementById("ap-estrategia")?.value || "BARATOS";
  const travaSegura = document.getElementById("ap-filtro-seguro")?.checked !== false;

  const valMap = {};
  (DATA.valuationAcoes || []).forEach(a => valMap[a.ticker] = { temVal: true, tipo: a.perfil || "PERFIL_A", pvp: a.pvp, margem: a.margem, dy: a.dy, status: a.status });
  (DATA.valuationFiis || []).forEach(f => valMap[f.ticker] = { temVal: true, tipo: f.tipo || "TIJOLO", pvp: f.pvp, margem: f.margem, dy: f.dy, status: f.status });

  let candidatos = (DATA.ativosRV || [])
    .filter(a => a.cotacao > 0 && a.classe !== "Cetipado")
    .map(a => {
      const v = valMap[a.ticker] || { temVal: false, tipo: a.classe, pvp: a.pvp || 0, margem: 0, dy: 0, status: a.status || "AGUARDAR" };
      const statusUpper = String(v.status || "").toUpperCase();
      const bloqueadoStatus = statusUpper.includes("CARO") || statusUpper.includes("ATENÇÃO") || statusUpper.includes("RISCO EMBUTIDO");
      const reprovado = !v.temVal || bloqueadoStatus;

      return { ...a, pvpVal: v.pvp, margem: v.margem, dy: v.dy, valStatus: v.status, reprovado };
    });

  if (travaSegura) {
    candidatos = candidatos.filter(c => !c.reprovado);
  }

  if (estrategia === "BARATOS" || estrategia === "VALORIZACAO") candidatos.sort((a, b) => b.margem - a.margem);
  else if (estrategia === "PROVENTOS") candidatos.sort((a, b) => b.dy - a.dy);
  else if (estrategia === "REBALANCEAR") candidatos.sort((a, b) => a.atual - b.atual);
  else candidatos.sort((a, b) => b.atual - a.atual);

  const selecionados = candidatos.slice(0, 6);
  if (selecionados.length === 0 || aporte <= 0) {
    document.querySelector("#tbl-aporte tbody").innerHTML = `<tr><td colspan="7" style="color:var(--text-muted)">Nenhum ativo aprovado pela Trava de Segurança no momento. Desmarque a trava para simular livremente.</td></tr>`;
    document.getElementById("ap-resumo-sobra").textContent = "Total alocado: R$ 0,00 | Sobra: " + fmtBRL(aporte);
    return;
  }

  let pesos = selecionados.map(c => {
    if (estrategia === "PROVENTOS") return Math.max(0.02, c.dy);
    if (estrategia === "BARATOS" || estrategia === "VALORIZACAO") return Math.max(0.05, c.margem + 0.25);
    if (estrategia === "REBALANCEAR") return 1 / Math.max(1, c.atual);
    return c.atual;
  });
  const somaPesos = pesos.reduce((acc, p) => acc + p, 0);

  let totalGasto = 0;
  const linhas = selecionados.map((c, idx) => {
    const alvoRS = aporte * (pesos[idx] / somaPesos);
    const cotas = Math.floor(alvoRS / c.cotacao);
    const gasto = cotas * c.cotacao;
    totalGasto += gasto;

    const sUpper = String(c.valStatus || "").toUpperCase();
    const badge = sUpper.includes("COMPRAR") ? "badge-green" : (sUpper.includes("CARO") || sUpper.includes("ATENÇÃO") ? "badge-red" : "badge-amber");
    const infoExtra = estrategia === "PROVENTOS" ? `DY ${fmtPct(c.dy)}` : `Margem ${fmtPct(c.margem)}`;

    return `<tr>
      <td><b>${c.ticker}</b></td>
      <td>${c.classe}</td>
      <td>${fmtBRL(c.cotacao)}</td>
      <td><span class="badge ${badge}">${c.valStatus || "CARTEIRA"} • ${infoExtra}</span></td>
      <td class="sensitive-val">${fmtBRL(alvoRS)}</td>
      <td><b style="color:var(--primary);font-size:15px;">${cotas} un.</b></td>
      <td class="sensitive-val"><b>${fmtBRL(gasto)}</b></td>
    </tr>`;
  }).join("");

  document.querySelector("#tbl-aporte tbody").innerHTML = linhas;
  const sobra = Math.max(0, aporte - totalGasto);
  document.getElementById("ap-resumo-sobra").textContent = `Total alocado: ${fmtBRL(totalGasto)} | Sobra: ${fmtBRL(sobra)}`;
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

  if (prod === "LCI") {
    inpIR.value = "Isento (0%)";
  } else {
    let aliq = 15;
    if (meses <= 6) aliq = 22.5;
    else if (meses <= 12) aliq = 20.0;
    else if (meses <= 24) aliq = 17.5;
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

  let taxaAnual = 0.11;
  if (prod === "CDB" || prod === "LCI") taxaAnual = cdi * (taxaInput / 100);
  else if (prod === "SELIC") taxaAnual = selic * (taxaInput / 100);
  else if (prod === "IPCA") taxaAnual = (1 + ipca) * (1 + taxaInput / 100) - 1;
  else taxaAnual = taxaInput / 100;

  const taxaMes = Math.pow(1 + taxaAnual, 1 / 12) - 1;
  let saldoBruto = p0;
  for (let i = 0; i < meses; i++) saldoBruto = saldoBruto * (1 + taxaMes) + aporte;

  const totalAportado = p0 + (aporte * meses);
  const lucroBruto = Math.max(0, saldoBruto - totalAportado);

  let aliqIR = 0;
  if (prod !== "LCI") {
    if (meses <= 6) aliqIR = 0.225;
    else if (meses <= 12) aliqIR = 0.20;
    else if (meses <= 24) aliqIR = 0.175;
    else aliqIR = 0.15;
  }

  const valorIR = lucroBruto * aliqIR;
  const saldoLiquido = saldoBruto - valorIR;
  const lucroLiquido = lucroBruto - valorIR;

  document.getElementById("sim-resultado").innerHTML = `
    <div class="modal-stat"><div class="modal-stat-lbl">Total Aportado</div><div class="modal-stat-val">${fmtBRL(totalAportado)}</div></div>
    <div class="modal-stat"><div class="modal-stat-lbl">Taxa Efetiva Anual</div><div class="modal-stat-val" style="color:var(--primary)">${fmtPct(taxaAnual)}</div></div>
    <div class="modal-stat"><div class="modal-stat-lbl">Rendimento Bruto</div><div class="modal-stat-val">${fmtBRL(lucroBruto)}</div></div>
    <div class="modal-stat"><div class="modal-stat-lbl">Imposto de Renda (${(aliqIR * 100).toFixed(1).replace(".", ",")}%)</div><div class="modal-stat-val" style="color:var(--red)">-${fmtBRL(valorIR)}</div></div>
    <div class="modal-stat"><div class="modal-stat-lbl">Lucro Líquido</div><div class="modal-stat-val" style="color:var(--green)">+${fmtBRL(lucroLiquido)}</div></div>
    <div class="modal-stat"><div class="modal-stat-lbl">Saldo Líquido Final</div><div class="modal-stat-val" style="color:var(--green);font-size:20px;">${fmtBRL(saldoLiquido)}</div></div>
  `;
}

function renderizarModalRaioXCritico(item) {
  const tipo = item.modo === "FII" ? "FII" : "ACAO";
  const statusUpper = String(item.status || "").toUpperCase();
  const semDados = Boolean(item.dadosIncompletos) || statusUpper.includes("SEM DADOS SUFICIENTES");
  const fonteTxt = item.fonte || (item.avulso ? "Brapi / Bolsai" : "Planilha");
  const rodapeFonte = `<div style="margin-top:12px;padding-top:10px;border-top:1px solid var(--border);font-size:12px;color:var(--text-muted);">Fonte dos fundamentos: <b>${fonteTxt}</b></div>`;

  const temDyValido = Number(item.dy || 0) > 0;
  const dyPct = temDyValido ? (Number(item.dy) * 100).toFixed(1).replace(".", ",") + "%" : "N/D";
  const pvp = Number(item.pvp || 0).toFixed(2).replace(".", ",");
  const labelRef = tipo === "FII"
    ? "VPA (Preço Justo)"
    : (item.perfil === "PERFIL_B" ? "Preço Justo (LPA × 15)" : "Preço Justo");

  if (semDados) {
    const valRefIndisp = "Indisponível";
    const diagnosticoSemDados =
      `Cotação atual de <b>${fmtBRL(item.cotacao)}</b> obtida para <b>${item.ticker}</b>, mas não há LPA, VPA ou DY válidos (> 0) retornados pela fonte gratuita nesta consulta.<br><br>` +
      `⚠️ <b>Dados fundamentalistas indisponíveis na fonte gratuita para este ticker:</b> não assumimos Preço Justo igual à cotação para evitar falso sinal de margem zero ou compra.<br><br>` +
      `⚪ <b>Veredito (SEM DADOS SUFICIENTES):</b> Consulte os indicadores oficiais do ativo antes de tomar qualquer decisão.` +
      rodapeFonte;

    document.getElementById("modal-title").textContent = `Raio-X Crítico: ${item.ticker}${item.avulso ? " (Consulta Avulsa)" : ""}`;
    document.getElementById("modal-body").innerHTML = `
      <div class="modal-grid">
        <div class="modal-stat"><div class="modal-stat-lbl">Cotação Atual</div><div class="modal-stat-val">${fmtBRL(item.cotacao)}</div></div>
        <div class="modal-stat"><div class="modal-stat-lbl">${labelRef}</div><div class="modal-stat-val" style="color:var(--text-muted)">${valRefIndisp}</div></div>
        <div class="modal-stat"><div class="modal-stat-lbl">P/VP</div><div class="modal-stat-val" style="color:var(--text-muted)">N/D</div></div>
        <div class="modal-stat"><div class="modal-stat-lbl">Dividend Yield (12M)</div><div class="modal-stat-val" style="color:var(--text-muted)">N/D</div></div>
      </div>
      <div style="background:var(--bg);border:1px solid var(--border);border-radius:12px;padding:16px;font-size:14px;line-height:1.65;color:var(--text);">
        ${diagnosticoSemDados}
      </div>
    `;
    document.getElementById("modal-overlay").classList.add("open");
    return;
  }

  const margemNum = Number(item.margem || 0);
  const margemAbs = Math.abs(margemNum * 100).toFixed(1).replace(".", ",");
  const valRef = item.precoJusto != null && Number(item.precoJusto) > 0 ? fmtBRL(item.precoJusto) : "—";

  let diagnostico = "";
  if (margemNum >= 0) {
    diagnostico = `Cotação atual de <b>${fmtBRL(item.cotacao)}</b> frente ao preço justo/referência de <b>${valRef}</b> (margem de <b>+${margemAbs}%</b>).<br><br>`;
  } else {
    diagnostico = `Cotação atual de <b>${fmtBRL(item.cotacao)}</b> está <b>${margemAbs}% acima</b> do preço justo/referência de <b>${valRef}</b> — atenção ao risco de pagar caro no topo.<br><br>`;
  }

  if (tipo === "ACAO") {
    if (item.perfil === "PERFIL_C") {
      diagnostico += `⚠️ <b>Alerta de Ciclicidade (Perfil C):</b> Em commodities, lucro ou dividendo alto em pico de ciclo pode não se repetir. Exige margem de segurança ≥ 22% antes de comprar.<br>`;
    } else if (item.perfil === "PERFIL_B") {
      diagnostico += `📌 <b>Perfil B (Asset-Light / Serviços):</b> Calculado por múltiplo de lucro (LPA × 15), ignorando P/VP alto quando o retorno sobre o capital é consistente.<br>`;
    } else {
      diagnostico += `📌 <b>Perfil A (Perene / Bancos / Utilities):</b> Avaliado pela média entre Bazin (DPA ÷ 0,06) e Graham (ou Bazin puro quando ROE > 20%), exigindo margem ≥ 12%.<br>`;
    }
  } else {
    if (item.tipo === "PAPEL") {
      diagnostico += `⚠️ <b>Fundo de Papel (P/VP ${pvp} • DY ${dyPct}):</b> DY muito elevado ou P/VP esticado pode esconder risco de crédito/inadimplência ou <i>dividend trap</i>.<br>`;
    } else {
      diagnostico += `🏢 <b>Fundo de Tijolo/Híbrido (P/VP ${pvp} • DY ${dyPct}):</b> Compare o preço atual com o VPA (${valRef}) e cheque se o DY não está inflado por eventos pontuais.<br>`;
    }
  }

  if (Number(item.dy || 0) > 0.15) {
    diagnostico += `🚨 <b>Possível Dividend Trap:</b> DY de <b>${dyPct}</b> está muito elevado — verifique se há venda de ativos, pagamento extraordinário ou queda forte no preço da cota/ação.<br>`;
  }

  diagnostico += "<br>";
  if (statusUpper.includes("RISCO EMBUTIDO") || statusUpper.includes("ATENÇÃO")) {
    diagnostico += `🟡 <b>Veredito (${item.status}):</b> Há sinal de alerta no retorno ou no P/VP — evite comprar no impulso sem checar a qualidade do fluxo de caixa.`;
  } else if (statusUpper.includes("COMPRAR")) {
    diagnostico += `🟢 <b>Veredito (${item.status}):</b> Reúne margem e fundamentos dentro da faixa exigida para este perfil.`;
  } else if (statusUpper.includes("CARO")) {
    diagnostico += `🔴 <b>Veredito (${item.status}):</b> Preço esticado frente ao critério calibrado — aguarde ponto de entrada melhor.`;
  } else {
    diagnostico += `🟡 <b>Veredito (${item.status || "AGUARDAR"}):</b> Margem insuficiente para compra segura agora.`;
  }

  diagnostico += rodapeFonte;

  document.getElementById("modal-title").textContent = `Raio-X Crítico: ${item.ticker}${item.avulso ? " (Consulta Avulsa)" : ""}`;
  document.getElementById("modal-body").innerHTML = `
    <div class="modal-grid">
      <div class="modal-stat"><div class="modal-stat-lbl">Cotação Atual</div><div class="modal-stat-val">${fmtBRL(item.cotacao)}</div></div>
      <div class="modal-stat"><div class="modal-stat-lbl">${labelRef}</div><div class="modal-stat-val" style="color:var(--primary)">${valRef}</div></div>
      <div class="modal-stat"><div class="modal-stat-lbl">P/VP</div><div class="modal-stat-val">${pvp}</div></div>
      <div class="modal-stat"><div class="modal-stat-lbl">Dividend Yield (12M)</div><div class="modal-stat-val" style="color:${temDyValido ? 'var(--green)' : 'var(--text-muted)'}">${dyPct}</div></div>
    </div>
    <div style="background:var(--bg);border:1px solid var(--border);border-radius:12px;padding:16px;font-size:14px;line-height:1.65;color:var(--text);">
      ${diagnostico}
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
    showToast(`Analisando ${ticker} em tempo real...`);
    const res = await apiPost({ action: "analisar_avulso", ticker, perfil });
    renderizarModalRaioXCritico(Object.assign({}, res.analise, { avulso: true }));
  } catch (err) {
    showToast("Erro na lupa: " + err.message);
  } finally {
    isSubmitting = false;
  }
}

function abrirModalValuation(ticker, tipo) {
  if (!DATA) return;
  const item = tipo === "ACAO"
    ? (DATA.valuationAcoes || []).find(x => x.ticker === ticker)
    : (DATA.valuationFiis || []).find(x => x.ticker === ticker);
  if (!item) return;
  renderizarModalRaioXCritico(Object.assign({}, item, { modo: tipo, avulso: false }));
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
      <div class="modal-stat"><div class="modal-stat-lbl">Total Investido</div><div class="modal-stat-val sensitive-val">${fmtBRL(a.investido)}</div></div>
      <div class="modal-stat"><div class="modal-stat-lbl">Posição Atual (${a.qtde} cotas)</div><div class="modal-stat-val sensitive-val">${fmtBRL(a.atual)}</div></div>
      <div class="modal-stat"><div class="modal-stat-lbl">Proventos Recebidos</div><div class="modal-stat-val sensitive-val" style="color:var(--green)">${fmtBRL(a.proventos)}</div></div>
      <div class="modal-stat"><div class="modal-stat-lbl">Retorno Total</div><div class="modal-stat-val sensitive-val">${fmtBRL(a.retorno)}</div></div>
    </div>
    <div style="font-size:13px;font-weight:600;margin-bottom:8px;">Últimas Compras e Vendas</div>
    <div class="table-wrap">
      <table>
        <thead><tr><th>Data</th><th>Operação</th><th>Qtde</th><th>Preço</th><th>Total</th></tr></thead>
        <tbody>
          ${ordens.length ? ordens.map(o => `<tr><td>${o.data}</td><td><span class="badge ${o.tipo==='COMPRA'?'badge-green':'badge-red'}">${o.tipo}</span></td><td>${o.qtde}</td><td class="sensitive-val">${fmtBRL(o.preco)}</td><td class="sensitive-val">${fmtBRL(o.total)}</td></tr>`).join("") : `<tr><td colspan="5" style="color:var(--text-muted)">Nenhuma ordem registrada na aba LANCAMENTOS.</td></tr>`}
        </tbody>
      </table>
    </div>
  `;
  document.getElementById("modal-overlay").classList.add("open");
}

function abrirModalCategoria(catNome, mesSel) {
  if (!DATA) return;
  const mesFiltro = mesSel || document.getElementById("filtro-mes-desp")?.value || getMesAtualStr();
  const itens = (DATA.detalhesDespesas || []).filter(d => d.categoria.toLowerCase() === catNome.toLowerCase() && d.mesRef === mesFiltro);
  document.getElementById("modal-title").textContent = `Despesas: ${catNome} (${mesFiltro})`;
  document.getElementById("modal-body").innerHTML = `
    <div class="table-wrap">
      <table>
        <thead><tr><th>Data</th><th>Valor</th><th>Observação</th></tr></thead>
        <tbody>
          ${itens.length ? itens.map(d => `<tr><td><b>${d.data}</b></td><td class="sensitive-val"><b>${fmtBRL(d.valor)}</b></td><td>${d.obs || "—"}</td></tr>`).join("") : `<tr><td colspan="3" style="color:var(--text-muted)">Nenhum lançamento diário detalhado neste mês.</td></tr>`}
        </tbody>
      </table>
    </div>
  `;
  document.getElementById("modal-overlay").classList.add("open");
}

function abrirModalProventoAtivo(ticker) {
  if (!DATA) return;
  const p = (DATA.proventosPorAtivo || []).find(x => x.ticker === ticker);
  if (!p) return;
  const hist = [...(p.historico || [])].reverse();

  const linhas = hist.map((h, i) => {
    let varTxt = "—";
    if (i > 0 && hist[i - 1].valor > 0) {
      const diff = (h.valor - hist[i - 1].valor) / hist[i - 1].valor;
      varTxt = `<span class="badge ${diff >= 0 ? 'badge-green' : 'badge-red'}">${diff >= 0 ? '+' : ''}${fmtPct(diff)}</span>`;
    }
    return `<tr><td>${h.data}</td><td>${h.mesRef}</td><td>${h.qtde || "—"}</td><td class="sensitive-val"><b>${fmtBRL(h.valor)}</b></td><td class="sensitive-val">${h.porCota > 0 ? fmtBRL(h.porCota) : "—"}</td><td>${varTxt}</td></tr>`;
  }).reverse().join("");

  document.getElementById("modal-title").textContent = `Proventos: ${p.ticker} (${p.classe})`;
  document.getElementById("modal-body").innerHTML = `
    <div class="modal-grid">
      <div class="modal-stat"><div class="modal-stat-lbl">Total Recebido</div><div class="modal-stat-val sensitive-val" style="color:var(--green)">${fmtBRL(p.totalRecebido)}</div></div>
      <div class="modal-stat"><div class="modal-stat-lbl">Pagamentos</div><div class="modal-stat-val">${p.qtdPagamentos}x</div></div>
    </div>
    <div class="table-wrap">
      <table>
        <thead><tr><th>Data</th><th>Mês</th><th>Cotas</th><th>Valor</th><th>Por Cota</th><th>Vs Ant.</th></tr></thead>
        <tbody>${linhas}</tbody>
      </table>
    </div>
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
    DATA = res.data;
    renderAll();
    dispararAnimacaoDinheiro("out", btn);
    document.getElementById("gasto-val").value = "";
    document.getElementById("gasto-desc").value = "";
    document.getElementById("gasto-data").value = new Date().toISOString().split("T")[0];
    showToast("Gasto registrado!");
  } catch (err) {
    showToast("Erro: " + err.message);
  } finally {
    isSubmitting = false;
  }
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
    DATA = res.data;
    renderAll();
    dispararAnimacaoDinheiro("in", btn);
    document.getElementById("prov-ticker").value = "";
    document.getElementById("prov-val").value = "";
    document.getElementById("prov-data").value = new Date().toISOString().split("T")[0];
    showToast("Provento registrado!");
  } catch (err) {
    showToast("Erro: " + err.message);
  } finally {
    isSubmitting = false;
  }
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
    DATA = res.data;
    renderAll();
    dispararAnimacaoDinheiro(tipo === "VENDA" ? "out" : "in", btn);
    document.getElementById("ord-data").value = new Date().toISOString().split("T")[0];
    showToast("Ordem registrada!");
  } catch (err) {
    showToast("Erro: " + err.message);
  } finally {
    isSubmitting = false;
  }
}

async function atualizarBrapiWeb() {
  if (isSubmitting) return;
  isSubmitting = true;
  try {
    showToast("Atualizando Brapi/Bolsai (pode levar alguns segundos)...");
    const res = await apiPost({ action: "brapi" });
    DATA = res.data;
    renderAll();
    showToast("Dados fundamentalistas atualizados!");
  } catch (err) {
    showToast("Erro: " + err.message);
  } finally {
    isSubmitting = false;
  }
}

async function enviarTelegramWeb() {
  try {
    await apiPost({ action: "telegram" });
    showToast("Resumo enviado no Telegram!");
  } catch (err) {
    showToast("Erro: " + err.message);
  }
}

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch(() => {});
  });
}

aplicarTemaInicial();
if (localStorage.getItem("privacy_mode") === "1") togglePrivacy();
const hojeISO = new Date().toISOString().split("T")[0];
document.getElementById("gasto-data").value = hojeISO;
document.getElementById("ord-data").value = hojeISO;
document.getElementById("prov-data").value = hojeISO;
window.onload = carregarDados;
