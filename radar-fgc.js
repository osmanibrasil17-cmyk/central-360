(function () {
  const TETO_FGC_INSTITUICAO = 250000;

  function iniciarRadarFGC_() {
    const secInv = document.getElementById("sec-investimentos");
    if (!secInv || document.getElementById("card-radar-fgc")) return;

    const card = document.createElement("div");
    card.id = "card-radar-fgc";
    card.className = "card";
    card.style.marginTop = "16px";
    card.innerHTML = `
      <div id="hdr-radar-fgc" style="display:flex;justify-content:space-between;align-items:center;cursor:pointer;user-select:none;">
        <div>
          <h3 style="margin:0;">🛡️ Radar FGC & Exposição por Indexador</h3>
          <span style="font-size:12px;color:var(--text-muted);">Limite R$ 250 mil por banco • Divisão CDI vs. IPCA+</span>
        </div>
        <div style="display:flex;align-items:center;gap:8px;">
          <span id="badge-fgc-status" class="badge badge-green">Seguro</span>
          <span id="toggle-fgc-icon" style="font-size:14px;color:var(--text-muted);">▼</span>
        </div>
      </div>
      <div id="body-radar-fgc" style="display:none;margin-top:16px;border-top:1px solid var(--border);padding-top:14px;">
        <div id="conteudo-radar-fgc" style="display:grid;gap:16px;"></div>
      </div>
    `;
    secInv.appendChild(card);

    document.getElementById("hdr-radar-fgc").addEventListener("click", function () {
      const body = document.getElementById("body-radar-fgc");
      const icon = document.getElementById("toggle-fgc-icon");
      const aberto = body.style.display !== "none";
      body.style.display = aberto ? "none" : "block";
      icon.textContent = aberto ? "▼" : "▲";
    });
  }

  function atualizarRadarFGC_() {
    const box = document.getElementById("conteudo-radar-fgc");
    const badge = document.getElementById("badge-fgc-status");
    if (!box || typeof DATA === "undefined" || !DATA) return;

    const rfLista = Array.isArray(DATA.ativosRF) ? DATA.ativosRF : [];
    const rvLista = Array.isArray(DATA.ativosRV) ? DATA.ativosRV : [];

    // 1. Agrupamento FGC por Instituição
    const porBanco = {};
    let foraFgcTesouro = 0;
    let foraFgcCripto = 0;

    rfLista.forEach(item => {
      const val = Number(item.atual || 0);
      if (val <= 0) return;
      const cls = String(item.classe || "").toUpperCase();
      const prod = String(item.produto || "").toUpperCase();
      const instRaw = String(item.instituicao || "Outros").trim();

      if (cls.includes("CRIPTO") || prod.includes("BTC") || prod.includes("ETH") || prod.includes("SOL")) {
        foraFgcCripto += val;
        return;
      }
      if (prod.includes("TESOURO") || cls.includes("TESOURO")) {
        foraFgcTesouro += val;
        return;
      }

      // Agrupa XP e Rico no mesmo conglomerado Prudencial (regra oficial FGC)
      const instUpper = instRaw.toUpperCase();
      const chaveBanco = (instUpper.includes("XP") || instUpper.includes("RICO"))
        ? "XP / Rico (Conglomerado)"
        : instRaw;

      porBanco[chaveBanco] = (porBanco[chaveBanco] || 0) + val;
    });

    const bancosOrdenados = Object.keys(porBanco)
      .map(nome => ({ nome, valor: porBanco[nome], pct: (porBanco[nome] / TETO_FGC_INSTITUICAO) * 100 }))
      .sort((a, b) => b.valor - a.valor);

    const maxPct = bancosOrdenados.length ? bancosOrdenados[0].pct : 0;
    if (badge) {
      if (maxPct >= 100) {
        badge.textContent = "Acima do Teto FGC";
        badge.className = "badge badge-red";
      } else if (maxPct >= 80) {
        badge.textContent = "Atenção (>80% FGC)";
        badge.className = "badge badge-amber";
      } else {
        badge.textContent = `Máx. ${maxPct.toFixed(0)}% do Teto`;
        badge.className = "badge badge-green";
      }
    }

    const htmlBancos = bancosOrdenados.length
      ? bancosOrdenados.map(b => {
          const cor = b.pct >= 100 ? "neon-red" : (b.pct >= 80 ? "neon-amber" : "neon-green");
          return `
            <div style="margin-bottom:10px;">
              <div style="display:flex;justify-content:space-between;font-size:13px;margin-bottom:4px;">
                <span><b>${b.nome}</b></span>
                <span class="sensitive-val"><b>${fmtBRL(b.valor)}</b> / R$ 250 mil (${b.pct.toFixed(1).replace(".", ",")}%)</span>
              </div>
              <div class="prog-track" style="height:8px;">
                <div class="prog-fill ${cor}" style="width:${Math.min(100, b.pct).toFixed(1)}%"></div>
              </div>
            </div>`;
        }).join("")
      : `<div style="font-size:13px;color:var(--text-muted);">Nenhum título bancário elegível ao FGC identificado.</div>`;

    // 2. Exposição por Indexador (RF + FIIs de Papel/Infra/Fiagro)
    let expCDI = 0;
    let expIPCA = 0;
    let expPRE = 0;

    rfLista.forEach(item => {
      const val = Number(item.atual || 0);
      if (val <= 0) return;
      const cls = String(item.classe || "").toUpperCase();
      const prod = String(item.produto || "").toUpperCase();
      if (cls.includes("CRIPTO") || prod.includes("BTC") || prod.includes("ETH") || prod.includes("SOL")) return;

      const taxa = String(item.taxa || "").toUpperCase();
      if (taxa.includes("IPCA") || taxa.includes("IGP")) expIPCA += val;
      else if (taxa.includes("CDI") || taxa.includes("SELIC")) expCDI += val;
      else if (taxa.includes("%")) expPRE += val;
      else expCDI += val;
    });

    const tickersCDI = ["KNCR11", "VGIR11", "SNAG11", "SNME11"];
    const tickersIPCA = ["IFRA11", "KNHY11", "XPCI11", "BTCI11"];

    rvLista.forEach(a => {
      const tk = String(a.ticker || "").toUpperCase();
      const val = Number(a.atual || 0);
      if (val <= 0) return;
      if (tickersCDI.includes(tk)) expCDI += val;
      else if (tickersIPCA.includes(tk)) expIPCA += val;
      else if (tk === "MXRF11") {
        expCDI += val * 0.5;
        expIPCA += val * 0.5;
      }
    });

    const totalIndexadores = Math.max(1, expCDI + expIPCA + expPRE);
    const listaIdx = [
      { nome: "Pós-Fixado (CDI / Selic)", valor: expCDI, cor: "neon-cyan" },
      { nome: "Inflação (IPCA+)", valor: expIPCA, cor: "neon-green" },
      { nome: "Prefixado", valor: expPRE, cor: "neon-amber" }
    ].filter(x => x.valor > 0);

    const htmlIdx = listaIdx.map(x => {
      const pct = (x.valor / totalIndexadores) * 100;
      return `
        <div style="margin-bottom:10px;">
          <div style="display:flex;justify-content:space-between;font-size:13px;margin-bottom:4px;">
            <span><b>${x.nome}</b></span>
            <span class="sensitive-val"><b>${fmtBRL(x.valor)}</b> (${pct.toFixed(1).replace(".", ",")}%)</span>
          </div>
          <div class="prog-track" style="height:8px;">
            <div class="prog-fill ${x.cor}" style="width:${pct.toFixed(1)}%"></div>
          </div>
        </div>`;
    }).join("");

    box.innerHTML = `
      <div>
        <div style="font-size:13px;font-weight:700;margin-bottom:8px;color:var(--primary);">🏦 Cobertura FGC por Instituição (Limite R$ 250.000,00)</div>
        ${htmlBancos}
        <div style="font-size:12px;color:var(--text-muted);margin-top:6px;">
          Fora do FGC: Tesouro Direto (<b class="sensitive-val">${fmtBRL(foraFgcTesouro)}</b>) • Cripto (<b class="sensitive-val">${fmtBRL(foraFgcCripto)}</b>)
        </div>
      </div>
      <div>
        <div style="font-size:13px;font-weight:700;margin-bottom:8px;color:var(--primary);">⚖️ Equilíbrio de Juros (Renda Fixa + FIIs de Crédito)</div>
        ${htmlIdx}
      </div>
    `;
  }

  function loopRadarFGC_() {
    iniciarRadarFGC_();
    atualizarRadarFGC_();
  }

  loopRadarFGC_();
  setInterval(loopRadarFGC_, 2000);
})();
