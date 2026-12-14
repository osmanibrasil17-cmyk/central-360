(function () {
  function injetarCssCompacto_() {
    if (document.getElementById("style-layout-clean")) return;
    const st = document.createElement("style");
    st.id = "style-layout-clean";
    st.textContent = `
      /* Compacta espaços grandes na Visão Geral e Cards */
      #sec-visao .card { padding: 14px 18px !important; margin-bottom: 12px !important; }
      #sec-visao .kpi-grid, #sec-visao .grid-4 { gap: 12px !important; margin-bottom: 12px !important; }
      #sec-visao .kpi-card { padding: 14px 16px !important; }
      #sec-visao .kpi-val { font-size: 24px !important; margin: 4px 0 !important; }
      #grid-termometro { gap: 8px !important; }
      .term-pill { padding: 8px 12px !important; }
    `;
    document.head.appendChild(st);
  }

  function reorganizarAbasEMenu_() {
    const refBtnInv = document.querySelector('.nav-item[data-nav="investimentos"]');
    const navMenu = refBtnInv ? refBtnInv.parentElement : null;
    const secInv = document.getElementById("sec-investimentos");
    const mainArea = secInv ? secInv.parentElement : null;
    if (!navMenu || !mainArea || !secInv) return;

    // 1. Cria aba "⚡ Operar & Fechar" e move formulários da Carteira para lá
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
    if (cardFech && cardFech.parentElement !== secOp) {
      secOp.appendChild(cardFech);
    }

    const inpOrdem = document.getElementById("ord-ticker");
    const cardOrdem = inpOrdem ? inpOrdem.closest(".card") : null;
    if (cardOrdem && cardOrdem.parentElement !== secOp) {
      secOp.appendChild(cardOrdem);
    }

    // 2. Une "Testar Aporte" dentro de "🎯 Valuation"
    const btnVal = document.querySelector('.nav-item[data-nav="valuation"]');
    const btnAp = document.querySelector('.nav-item[data-nav="aporte"]');
    const secVal = document.getElementById("sec-valuation");
    const secAp = document.getElementById("sec-aporte");
    if (btnVal && !btnVal.dataset.merged) {
      btnVal.dataset.merged = "1";
      btnVal.innerHTML = "🎯 Valuation & Aporte";
    }
    if (btnAp) btnAp.style.display = "none";
    if (secVal && secAp) {
      Array.from(secAp.children).forEach(el => secVal.appendChild(el));
    }

    // 3. Une "Simulador RF" dentro de "🧭 Bússola"
    const btnBus = document.querySelector('.nav-item[data-nav="bussola"]');
    const btnSim = document.querySelector('.nav-item[data-nav="simulador"]');
    const secBus = document.getElementById("sec-bussola");
    const secSim = document.getElementById("sec-simulador");
    if (btnBus && !btnBus.dataset.merged) {
      btnBus.dataset.merged = "1";
      btnBus.innerHTML = "🧭 Bússola & Simuladores";
    }
    if (btnSim) btnSim.style.display = "none";
    if (secBus && secSim) {
      Array.from(secSim.children).forEach(el => secBus.appendChild(el));
    }
  }

  // Blindagem global contra valores em R$ nos tooltips de QUALQUER gráfico (inclusive Despesas recriado)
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

  function loopLayoutClean_() {
    injetarCssCompacto_();
    reorganizarAbasEMenu_();
    blindarTooltipsGlobais_();
  }

  loopLayoutClean_();
  setInterval(loopLayoutClean_, 900);
})();
