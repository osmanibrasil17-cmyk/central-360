(function () {
  function injetarCssCompacto_() {
    if (document.getElementById("style-layout-clean")) return;
    const st = document.createElement("style");
    st.id = "style-layout-clean";
    st.textContent = `
      @media (min-width: 768px) {
        #sec-visao .kpi-grid, #sec-visao .grid-4, #sec-visao > div:first-child {
          gap: 10px !important;
          margin-bottom: 10px !important;
        }
        #sec-visao .kpi-card, #sec-visao .card {
          padding: 12px 16px !important;
          margin-bottom: 10px !important;
          border-radius: 16px !important;
        }
        #sec-visao .kpi-lbl { font-size: 11px !important; margin-bottom: 2px !important; }
        #sec-visao .kpi-val { font-size: 22px !important; line-height: 1.15 !important; margin: 2px 0 !important; }
        #sec-visao .kpi-sub { font-size: 11.5px !important; margin-top: 2px !important; }
        #sec-visao h3 { font-size: 14px !important; margin-bottom: 8px !important; }
        #grid-termometro { gap: 8px !important; }
        .term-pill { padding: 7px 11px !important; }
      }
    `;
    document.head.appendChild(st);
  }

  function reorganizarAbasEMenu_() {
    const refBtnInv = document.querySelector('.nav-item[data-nav="investimentos"]');
    const navMenu = refBtnInv ? refBtnInv.parentElement : null;
    const secInv = document.getElementById("sec-investimentos");
    const mainArea = secInv ? secInv.parentElement : null;
    if (!navMenu || !mainArea || !secInv) return;

    if (!document.querySelector('.nav-item[data-nav="operar"]')) {
      const btnOp = document.createElement("button");
      btnOp.type = "button";
      btnOp.className = "nav-item";
      btnOp.setAttribute("data-nav", "operar");
      btnOp.innerHTML = "⚡ Operar & Fechar";
      btnOp.onclick = function () {
        if (typeof nav === "function") nav("operar", btnOp);
      };
      refBtnInv.insertAdjacentElement("afterend", btnOp);
    }

    let secOp = document.getElementById("sec-operar");
    if (!secOp) {
      secOp = document.createElement("section");
      secOp.id = "sec-operar";
      secOp.className = "section";
      mainArea.appendChild(secOp);
    }

    const cardFech = document.getElementById("card-fechamento-rf");
    if (cardFech && cardFech.parentElement !== secOp) secOp.appendChild(cardFech);

    const inpOrdem = document.getElementById("ord-ticker");
    const cardOrdem = inpOrdem ? inpOrdem.closest(".card") : null;
    if (cardOrdem && cardOrdem.parentElement !== secOp) secOp.appendChild(cardOrdem);

    const btnVal = document.querySelector('.nav-item[data-nav="valuation"]');
    const btnAp = document.querySelector('.nav-item[data-nav="aporte"]');
    const secVal = document.getElementById("sec-valuation");
    const secAp = document.getElementById("sec-aporte");
    if (btnVal && !btnVal.dataset.merged) {
      btnVal.dataset.merged = "1";
      btnVal.innerHTML = "🎯 Valuation & Aporte";
    }
    if (btnAp) btnAp.style.display = "none";
    if (secVal && secAp) Array.from(secAp.children).forEach(el => secVal.appendChild(el));

    const btnBus = document.querySelector('.nav-item[data-nav="bussola"]');
    const btnSim = document.querySelector('.nav-item[data-nav="simulador"]');
    const secBus = document.getElementById("sec-bussola");
    const secSim = document.getElementById("sec-simulador");
    if (btnBus && !btnBus.dataset.merged) {
      btnBus.dataset.merged = "1";
      btnBus.innerHTML = "🧭 Bússola & Simuladores";
    }
    if (btnSim) btnSim.style.display = "none";
    if (secBus && secSim) Array.from(secSim.children).forEach(el => secBus.appendChild(el));
  }

  function blindarTooltipsGlobais_() {
    if (typeof Chart === "undefined") return;
    const btnPriv = Array.from(document.querySelectorAll("button")).find(b => /ocultar|mostrar/i.test(b.textContent || ""));
    const oculto = btnPriv ? /mostrar/i.test(btnPriv.textContent || "") : false;

    if (Chart.defaults && Chart.defaults.plugins && Chart.defaults.plugins.tooltip) {
      Chart.defaults.plugins.tooltip.callbacks = Chart.defaults.plugins.tooltip.callbacks || {};
      if (!Chart.defaults.plugins.tooltip.callbacks._blindado) {
        Chart.defaults.plugins.tooltip.callbacks._blindado = true;
        Chart.defaults.plugins.tooltip.callbacks.label = function (ctx) {
          const b = Array.from(document.querySelectorAll("button")).find(x => /ocultar|mostrar/i.test(x.textContent || ""));
          const isHid = b ? /mostrar/i.test(b.textContent || "") : false;
          const lbl = ctx.label || (ctx.dataset && ctx.dataset.label) || "Valor";
          if (isHid) return " " + lbl + ": R$ •••••";
          const v = ctx.parsed && typeof ctx.parsed === "object" ? (ctx.parsed.y ?? ctx.parsed.x) : ctx.parsed;
          return " " + lbl + ": " + (typeof fmtBRL === "function" ? fmtBRL(v) : v);
        };
      }
    }

    if (Chart.instances) {
      Object.values(Chart.instances).forEach(ch => {
        if (!ch || !ch.options || !ch.options.plugins || !ch.options.plugins.tooltip) return;
        ch.options.plugins.tooltip.callbacks = ch.options.plugins.tooltip.callbacks || {};
        ch.options.plugins.tooltip.callbacks.label = function (ctx) {
          const lbl = ctx.label || (ctx.dataset && ctx.dataset.label) || "Valor";
          if (oculto) return " " + lbl + ": R$ •••••";
          const v = ctx.parsed && typeof ctx.parsed === "object" ? (ctx.parsed.y ?? ctx.parsed.x) : ctx.parsed;
          return " " + lbl + ": " + (typeof fmtBRL === "function" ? fmtBRL(v) : v);
        };
      });
    }
  }

  function atualizarDueloDuplo_() {
    if (typeof DATA === "undefined" || !DATA || !DATA.benchmarks) return;
    const bAcum = DATA.benchmarks;
    const ev = Array.isArray(DATA.evolucao) ? DATA.evolucao : new Array();
    const ant = ev.length >= 2 ? ev.at(ev.length - 2) : null;

    const mesCart = ant ? (Number(bAcum.carteira || 0) - Number(ant.carteiraPct || 0)) : Number(bAcum.carteira || 0);
    const mesCdi = ant ? (Number(bAcum.cdi || 0) - Number(ant.cdiPct || 0)) : Number(bAcum.cdi || 0);
    const mesIfix = ant ? (Number(bAcum.ifix || 0) - Number(ant.ifixPct || 0)) : Number(bAcum.ifix || 0);
    const mesIbov = ant ? (Number(bAcum.ibov || 0) - Number(ant.ibovPct || 0)) : Number(bAcum.ibov || 0);

    const fmtP = v => {
      const n = Number(v || 0) * 100;
      const seta = n > 0 ? "▲ +" : (n < 0 ? "▼ " : "• ");
      const cor = n > 0 ? "#10b981" : (n < 0 ? "#f43f5e" : "#94a3b8");
      return '<span style="color:' + cor + ';font-weight:800;">' + seta + n.toFixed(2).replace(".", ",") + '%</span>';
    };

    const elBench = document.getElementById("bench-carteira");
    const cardBench = elBench ? elBench.closest(".card") : null;
    if (!cardBench) return;

    let boxDuplo = document.getElementById("duelo-duplo-box");
    if (!boxDuplo) {
      const gridAntigo = elBench.closest(".grid-4") || elBench.parentElement.parentElement;
      if (gridAntigo) gridAntigo.style.display = "none";
      boxDuplo = document.createElement("div");
      boxDuplo.id = "duelo-duplo-box";
      boxDuplo.style.cssText = "display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:12px;margin-top:6px;";
      cardBench.appendChild(boxDuplo);
    }

    const mesLabel = typeof getMesAtualStr === "function" ? getMesAtualStr() : "dez./26";
    boxDuplo.innerHTML = `
      <div style="padding:12px 14px;border-radius:14px;background:rgba(148,163,184,0.07);border:1px solid var(--border);">
        <div style="font-size:11px;font-weight:800;color:#38bdf8;margin-bottom:8px;letter-spacing:0.5px;">📈 SÉRIE HISTÓRICA (ACUMULADO)</div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px 12px;font-size:12.5px;">
          <div style="display:flex;justify-content:space-between;"><span>Sua Carteira:</span>${fmtP(bAcum.carteira)}</div>
          <div style="display:flex;justify-content:space-between;"><span>CDI:</span>${fmtP(bAcum.cdi)}</div>
          <div style="display:flex;justify-content:space-between;"><span>IFIX:</span>${fmtP(bAcum.ifix)}</div>
          <div style="display:flex;justify-content:space-between;"><span>Ibovespa:</span>${fmtP(bAcum.ibov)}</div>
        </div>
      </div>

      <div style="padding:12px 14px;border-radius:14px;background:rgba(148,163,184,0.07);border:1px solid var(--border);">
        <div style="font-size:11px;font-weight:800;color:#10b981;margin-bottom:8px;letter-spacing:0.5px;">📅 MÊS ATUAL (${mesLabel.toUpperCase()})</div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px 12px;font-size:12.5px;">
          <div style="display:flex;justify-content:space-between;"><span>Sua Carteira:</span>${fmtP(mesCart)}</div>
          <div style="display:flex;justify-content:space-between;"><span>CDI:</span>${fmtP(mesCdi)}</div>
          <div style="display:flex;justify-content:space-between;"><span>IFIX:</span>${fmtP(mesIfix)}</div>
          <div style="display:flex;justify-content:space-between;"><span>Ibovespa:</span>${fmtP(mesIbov)}</div>
        </div>
      </div>
    `;
  }

  function loopLayoutClean_() {
    injetarCssCompacto_();
    reorganizarAbasEMenu_();
    blindarTooltipsGlobais_();
    atualizarDueloDuplo_();
  }

  loopLayoutClean_();
  setInterval(loopLayoutClean_, 900);
})();
