(function () {
  function iniciarBussola_() {
       const refBtn = document.querySelector('.nav-item[data-nav="simulador"]') || document.querySelector(".nav-item");
    const navMenu = refBtn ? refBtn.parentElement : null;
    const refSec = document.getElementById("sec-simulador") || document.querySelector(".section");
    const mainArea = refSec ? refSec.parentElement : null;

    if (!navMenu || !mainArea) return;

    if (!document.querySelector('.nav-item[data-nav="bussola"]')) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "nav-item";
      btn.setAttribute("data-nav", "bussola");
      btn.innerHTML = "🧭 Bússola";
      btn.onclick = function () {
        if (typeof nav === "function") nav("bussola", btn);
        atualizarBussola_();
      };
      navMenu.appendChild(btn);
    }

    if (!document.getElementById("sec-bussola")) {
      const sec = document.createElement("section");
      sec.id = "sec-bussola";
      sec.className = "section";
      sec.innerHTML = `
        <div class="card" style="margin-bottom:16px;">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:12px;">
            <div>
              <h3 style="margin:0;">🚦 Semáforo da Selic & Blindagem de Juros</h3>
              <span style="font-size:12px;color:var(--text-muted);">Impacto na sua renda caso a Selic caia e meta de migração para IPCA+ / Tijolo</span>
            </div>
            <span id="bus-badge-selic" class="badge badge-cyan">Analisando...</span>
          </div>
          <div id="bus-selic-body" style="display:grid;gap:14px;"></div>
        </div>

        <div class="card" style="margin-bottom:16px;">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:12px;">
            <div>
              <h3 style="margin:0;">🛡️ Escudo Fiscal (Isenção Mensal R$ 20.000,00)</h3>
              <span style="font-size:12px;color:var(--text-muted);">Controle automático das vendas de Ações e FIIs no mês atual</span>
            </div>
            <span id="bus-badge-ir" class="badge badge-green">Isento</span>
          </div>
          <div id="bus-ir-body" style="display:grid;gap:12px;"></div>
        </div>

        <div class="card">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:12px;">
            <div>
              <h3 style="margin:0;">📅 Calendário de Liberdade no Mês</h3>
              <span style="font-size:12px;color:var(--text-muted);">Quantos dias do mês seus dividendos já pagam sozinhos</span>
            </div>
            <span id="bus-badge-dias" class="badge badge-purple">Calculando...</span>
          </div>
          <div id="bus-dias-body" style="display:grid;gap:12px;"></div>
        </div>
      `;
      mainArea.appendChild(sec);
    }
  }

  function atualizarBussola_() {
    if (typeof DATA === "undefined" || !DATA || !DATA.kpis) return;

    const rfLista = Array.isArray(DATA.ativosRF) ? DATA.ativosRF : new Array();
    const rvLista = Array.isArray(DATA.ativosRV) ? DATA.ativosRV : new Array();
    const ordens = Array.isArray(DATA.historicoOrdens) ? DATA.historicoOrdens : new Array();

    let selicAtual = 0.1375;
    if (Array.isArray(DATA.termometro)) {
      const sObj = DATA.termometro.find(t => String(t.nome || "").toUpperCase().includes("SELIC"));
      if (sObj && Number(sObj.valor) > 0) selicAtual = Number(sObj.valor);
    }

    let expCDI = 0;
    let expBlindada = 0;

    rfLista.forEach(item => {
      const val = Number(item.atual || 0);
      if (val <= 0) return;
      const cls = String(item.classe || "").toUpperCase();
      const prod = String(item.produto || "").toUpperCase();
      if (cls.includes("CRIPTO") || prod.includes("BTC") || prod.includes("ETH") || prod.includes("SOL")) return;
      const taxa = String(item.taxa || "").toUpperCase();
      if (taxa.includes("IPCA") || taxa.includes("IGP")) expBlindada += val;
      else expCDI += val;
    });

    const tickersCDI = new Array("KNCR11", "VGIR11", "SNAG11", "SNME11");
    const tickersIPCA = new Array("IFRA11", "KNHY11", "XPCI11", "BTCI11");

    rvLista.forEach(a => {
      const tk = String(a.ticker || "").toUpperCase();
      const cls = String(a.classe || "").toUpperCase();
      const val = Number(a.atual || 0);
      if (val <= 0) return;
      if (tickersCDI.includes(tk)) expCDI += val;
      else if (tickersIPCA.includes(tk)) expBlindada += val;
      else if (tk === "MXRF11") {
        expCDI += val * 0.5;
        expBlindada += val * 0.5;
      } else if (cls.includes("FII") || cls.includes("TIJOLO")) {
        expBlindada += val;
      }
    });
    const baseJuros = Math.max(1, expCDI + expBlindada);
    const pctBlindada = (expBlindada / baseJuros) * 100;
    const metaBlindadaPct = 30;
    const valorMetaBlindada = baseJuros * (metaBlindadaPct / 100);
    const faltaMigrar = Math.max(0, valorMetaBlindada - expBlindada);

    const perdaAnualQueda3 = expCDI * 0.03;
    const perdaMensalQueda3 = perdaAnualQueda3 / 12;

    const badgeSelic = document.getElementById("bus-badge-selic");
    if (badgeSelic) {
      badgeSelic.textContent = `Selic ${fmtPct(selicAtual)} • Blindagem ${pctBlindada.toFixed(1).replace(".", ",")}%`;
      badgeSelic.className = `badge ${pctBlindada >= 25 ? "badge-green" : "badge-amber"}`;
    }

    const bodySelic = document.getElementById("bus-selic-body");
    if (bodySelic) {
      bodySelic.innerHTML = `
        <div class="modal-grid">
          <div class="modal-stat">
            <div class="modal-stat-lbl">⚠️ Risco de Queda de 3% na Selic</div>
            <div class="modal-stat-val" style="color:#fb7185;">-${fmtBRL(perdaMensalQueda3)}/mês</div>
            <div style="font-size:12px;color:var(--text-muted);">Sobre <span class="sensitive-val">${fmtBRL(expCDI)}</span> atrelados ao CDI</div>
          </div>
          <div class="modal-stat">
            <div class="modal-stat-lbl">🎯 Meta de Blindagem (IPCA+ & Tijolo)</div>
            <div class="modal-stat-val" style="color:#34d399;">${faltaMigrar > 0 ? "Migrar " + fmtBRL(faltaMigrar) : "Meta Atingida!"}</div>
            <div style="font-size:12px;color:var(--text-muted);">Atual: ${pctBlindada.toFixed(1).replace(".", ",")}% • Ideal: ${metaBlindadaPct}%</div>
          </div>
        </div>
        <div>
          <div style="display:flex;justify-content:space-between;font-size:13px;margin-bottom:6px;">
            <span>Blindado (IPCA+ / Tijolo): <b class="sensitive-val">${fmtBRL(expBlindada)}</b></span>
            <span>Alvo (${metaBlindadaPct}%): <b class="sensitive-val">${fmtBRL(valorMetaBlindada)}</b></span>
          </div>
          <div class="prog-track">
            <div class="prog-fill ${pctBlindada >= metaBlindadaPct ? "neon-green" : "neon-amber"}" style="width:${Math.min(100, (pctBlindada / metaBlindadaPct) * 100).toFixed(1)}%"></div>
          </div>
        </div>
      `;
    }

    const agora = new Date();
    const mesStr = String(agora.getMonth() + 1).padStart(2, "0") + "/" + String(agora.getFullYear());
    let vendasAcoesMes = 0;
    let vendasFiisMes = 0;

    ordens.forEach(o => {
      if (String(o.tipo || "").toUpperCase() !== "VENDA") return;
      const dt = String(o.data || "");
      if (!dt.endsWith(mesStr)) return;
      const tk = String(o.ticker || "").toUpperCase();
      const tot = Number(o.total || 0);
      const isUnit = new Array("KLBN11", "TAEE11", "SANB11", "ENGI11").includes(tk);
      if (tk.endsWith("11") && !isUnit) vendasFiisMes += tot;
      else vendasAcoesMes += tot;
    });

    const tetoIsencao = 20000;
    const pctIsencao = (vendasAcoesMes / tetoIsencao) * 100;
    const saldoIsentoRestante = Math.max(0, tetoIsencao - vendasAcoesMes);

    const badgeIr = document.getElementById("bus-badge-ir");
    if (badgeIr) {
      if (vendasAcoesMes > tetoIsencao) {
        badgeIr.textContent = "Acima de R$ 20k (Verificar DARF)";
        badgeIr.className = "badge badge-red";
      } else if (vendasFiisMes > 0) {
        badgeIr.textContent = "Venda de FII no Mês";
        badgeIr.className = "badge badge-amber";
      } else {
        badgeIr.textContent = "100% Isento no Mês";
        badgeIr.className = "badge badge-green";
      }
    }

    const bodyIr = document.getElementById("bus-ir-body");
    if (bodyIr) {
      bodyIr.innerHTML = `
        <div>
          <div style="display:flex;justify-content:space-between;font-size:13px;margin-bottom:6px;">
            <span>Vendas de Ações (${mesStr}): <b class="sensitive-val">${fmtBRL(vendasAcoesMes)}</b></span>
            <span>Folga Isenta: <b class="sensitive-val" style="color:#34d399;">${fmtBRL(saldoIsentoRestante)}</b></span>
          </div>
          <div class="prog-track">
            <div class="prog-fill ${pctIsencao > 100 ? "neon-red" : (pctIsencao >= 75 ? "neon-amber" : "neon-green")}" style="width:${Math.min(100, pctIsencao).toFixed(1)}%"></div>
          </div>
        </div>
        <div style="font-size:12px;color:var(--text-muted);display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px;">
          <span>• Vendas de FIIs/Fiagros/Infras no mês: <b class="sensitive-val">${fmtBRL(vendasFiisMes)}</b> (IR de 20% apenas se houver lucro)</span>
          <span>• Dividendos e Rendimentos FIIs: <b>Isentos de IR</b></span>
        </div>
      `;
    }

    const histDesp = (DATA.despesas && DATA.despesas.historico) ? DATA.despesas.historico : new Array();
    const mediaGastos = histDesp.length
      ? histDesp.reduce((s, x) => s + Number(x.gastos || 0), 0) / histDesp.length
      : Number((DATA.despesas && DATA.despesas.gastoMes) || 2300);

    const histProv = Array.isArray(DATA.matrizProv) ? DATA.matrizProv : new Array();
    const fechados = histProv.slice(1);
    const mediaProv = fechados.length
      ? fechados.reduce((s, x) => s + Number(x.total || 0), 0) / fechados.length
      : Number(DATA.kpis.proventosMesAtual || 0);

    const diasPagos = mediaGastos > 0 ? Math.min(30, Math.round((mediaProv / mediaGastos) * 30)) : 0;
    const diasFaltam = Math.max(0, 30 - diasPagos);

    const badgeDias = document.getElementById("bus-badge-dias");
    if (badgeDias) badgeDias.textContent = `${diasPagos} de 30 dias pagos`;

    let celulas = "";
    for (let d = 1; d <= 30; d++) {
      const pago = d <= diasPagos;
      celulas += `<div style="padding:6px 0;text-align:center;border-radius:6px;font-size:12px;font-weight:700;background:${pago ? "rgba(16,185,129,0.22)" : "rgba(148,163,184,0.12)"};color:${pago ? "#34d399" : "var(--text-muted)"};border:1px solid ${pago ? "rgba(16,185,129,0.45)" : "transparent"};">${d}</div>`;
    }

    const bodyDias = document.getElementById("bus-dias-body");
    if (bodyDias) {
      bodyDias.innerHTML = `
        <div style="font-size:13px;line-height:1.5;">
          Com sua média de <b class="sensitive-val">${fmtBRL(mediaProv)}/mês</b> de renda passiva frente ao custo médio de <b class="sensitive-val">${fmtBRL(mediaGastos)}/mês</b>, seus investimentos já pagam integralmente do <b>Dia 1 ao Dia ${diasPagos}</b> de todo mês (${diasFaltam > 0 ? "faltam apenas " + diasFaltam + " dias para o mês 100% livre" : "Mês 100% coberto!"}).
        </div>
        <div style="display:grid;grid-template-columns:repeat(10, 1fr);gap:6px;">
          ${celulas}
        </div>
      `;
    }
  }

  function loopBussola_() {
    iniciarBussola_();
    atualizarBussola_();
  }

  loopBussola_();
  setInterval(loopBussola_, 2000);
})();
