(function () {
  function montarCardLiberdade_() {
    const secProv = document.getElementById("sec-proventos");
    if (!secProv || typeof DATA === "undefined" || !DATA || !DATA.kpis || !DATA.despesas) return;

    const k = DATA.kpis;
    const desp = DATA.despesas;

    // Proventos puros do mês atual (ou média dos últimos meses)
    const provMes = Number(k.proventosMesAtual || 0);
    const matriz = Array.isArray(DATA.matrizProv) ? DATA.matrizProv : [];
    const mesesComProv = matriz.filter(m => (Number(m.fiis || 0) + Number(m.acoes || 0) + Number(m.rf || 0)) > 0);
    const somaPassiva = mesesComProv.reduce((s, m) => s + Number(m.fiis || 0) + Number(m.acoes || 0) + Number(m.rf || 0), 0);
    const mediaPassiva = mesesComProv.length > 0 ? (somaPassiva / mesesComProv.length) : provMes;

    // Base de comparação: maior valor entre proventos passivos do mês e média passiva
    const baseProv = Math.max(provMes, mediaPassiva);
    const custoVida = Number(desp.mediaGastos || desp.gastoMes || 1);
    const pctCoberto = custoVida > 0 ? Math.min(999, (baseProv / custoVida) * 100) : 0;

    // Descobre quais contas fixas/categorias os proventos já cobrem 100%
    const cats = (Array.isArray(desp.categorias) ? desp.categorias : [])
      .map(c => ({ nome: String(c.nome || ""), val: Number(c.media12m || c.atual || 0) }))
      .filter(c => c.val > 0)
      .sort((a, b) => a.val - b.val);

    let saldoSimulado = baseProv;
    const contasPagas = [];
    cats.forEach(c => {
      if (saldoSimulado >= c.val) {
        saldoSimulado -= c.val;
        contasPagas.push(c.nome);
      }
    });

    let card = document.getElementById("liberdade-financeira-card");
    if (!card) {
      card = document.createElement("div");
      card.id = "liberdade-financeira-card";
      card.className = "card";
      card.style.cssText = "margin-bottom:16px;border-top:3px solid #10b981;";
      secProv.insertBefore(card, secProv.firstChild);
    }

    const sig = baseProv.toFixed(2) + ":" + custoVida.toFixed(2) + ":" + contasPagas.join(",");
    if (card.dataset.sig === sig) return;
    card.dataset.sig = sig;

    const barraPct = Math.min(100, pctCoberto).toFixed(1);
    const textoContas = contasPagas.length > 0
      ? ("✅ Já paga sozinho: <strong>" + contasPagas.join(" + ") + "</strong>")
      : "Continue aportando para cobrir sua primeira conta fixa!";

    card.innerHTML = [
      "<div style='display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px;'>",
        "<div>",
          "<h3 style='margin:0;font-size:14px;'>🌱 Liberdade Financeira (Custo de Vida Coberto)</h3>",
          "<span style='font-size:12px;color:var(--text-muted);'>Quanto os seus rendimentos já pagam das suas despesas mensais</span>",
        "</div>",
        "<div style='text-align:right;'>",
          "<span style='font-size:20px;font-weight:800;color:#10b981;'>" + pctCoberto.toFixed(1).replace(".", ",") + "%</span>",
          "<span style='display:block;font-size:11px;color:var(--text-muted);'>do custo médio (" + fmtBRL(custoVida) + ")</span>",
        "</div>",
      "</div>",

      "<div style='width:100%;height:10px;border-radius:999px;background:rgba(148,163,184,0.18);overflow:hidden;margin:8px 0 10px;'>",
        "<div style='height:100%;width:" + barraPct + "%;background:linear-gradient(90deg,#06b6d4,#10b981);border-radius:999px;transition:width 0.5s ease;'></div>",
      "</div>",

      "<div style='display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;font-size:12px;'>",
        "<span>" + textoContas + "</span>",
        "<span class='sensitive-val' style='color:var(--text-muted);'>Renda passiva ref.: <strong>" + fmtBRL(baseProv) + "/mês</strong></span>",
      "</div>"
    ].join("");
  }

  setInterval(montarCardLiberdade_, 1000);
})();
