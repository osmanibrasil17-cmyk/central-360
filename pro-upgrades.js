(function () {
  // 1. TIPOGRAFIA WISE (TÍTULOS/KPIS) + APPLE (CORPO/TABELAS)
  function aplicarTipografiaWiseApple_() {
    if (document.getElementById("style-wise-apple")) return;

    const fontLink = document.createElement("link");
    fontLink.rel = "stylesheet";
    fontLink.href = "https://googleapis.com" + "/css2?family=Space+Grotesk:wght@700;800&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap";
    document.head.appendChild(fontLink);

    const st = document.createElement("style");
    st.id = "style-wise-apple";
    st.textContent = `
      /* Estilo Wise nos Títulos Grandes e Valores Principais */
      h1, h2, .page-title, .kpi-val, .hero-val, .modal-stat-val {
        font-family: 'Space Grotesk', -apple-system, BlinkMacSystemFont, sans-serif !important;
        font-weight: 800 !important;
        letter-spacing: -0.03em !important;
      }
      /* Estilo Apple no Corpo, Menus, Botões e Tabelas */
      body, p, span, td, th, button, input, select {
        font-family: -apple-system, BlinkMacSystemFont, 'Plus Jakarta Sans', 'Segoe UI', sans-serif !important;
        -webkit-font-smoothing: antialiased;
      }
      th.sortable-hdr {
        cursor: pointer !important;
        user-select: none !important;
        transition: color 0.15s ease;
      }
      th.sortable-hdr:hover {
        color: #38bdf8 !important;
      }
            h1, h2, h3, b, strong, th, .kpi-lbl, .modal-stat-lbl, .nav-item {
        text-transform: uppercase !important;
      }
    `;
    document.head.appendChild(st);
  }

    // 2. MODO PRIVACIDADE ("OCULTAR") NOS GRÁFICOS (TOOLTIPS + EIXOS)
  function protegerGraficosPrivacidade_() {
    if (typeof Chart === "undefined" || !Chart.instances) return;
        const btnPriv = Array.from(document.querySelectorAll("button")).find(b => /ocultar|mostrar/i.test(b.textContent || ""));
    const oculto = btnPriv ? /mostrar/i.test(btnPriv.textContent || "") : false;

    Object.values(Chart.instances).forEach(ch => {
      if (!ch || !ch.options) return;
      ch._isOcultoAtual = oculto;

      if (!ch._privHooked) {
        ch._privHooked = true;

        if (ch.options.plugins && ch.options.plugins.tooltip) {
          const origLbl = ch.options.plugins.tooltip.callbacks && ch.options.plugins.tooltip.callbacks.label;
          ch.options.plugins.tooltip.callbacks = ch.options.plugins.tooltip.callbacks || {};
          ch.options.plugins.tooltip.callbacks.label = function (ctx) {
            if (ch._isOcultoAtual) {
              const lbl = ctx.label || (ctx.dataset && ctx.dataset.label) || "Valor";
              return " " + lbl + ": R$ •••••";
            }
            if (typeof origLbl === "function") return origLbl.call(this, ctx);
            const v = ctx.parsed && typeof ctx.parsed === "object" ? (ctx.parsed.y ?? ctx.parsed.x) : ctx.parsed;
            return " " + (ctx.label || "") + ": " + (typeof fmtBRL === "function" ? fmtBRL(v) : v);
          };
        }

        if (ch.options.scales && ch.options.scales.y && ch.options.scales.y.ticks) {
          const origTick = ch.options.scales.y.ticks.callback;
          ch.options.scales.y.ticks.callback = function (val) {
            if (ch._isOcultoAtual) return "R$ •••";
            if (typeof origTick === "function") return origTick.apply(this, arguments);
            return typeof fmtBRL === "function" ? fmtBRL(val) : val;
          };
        }
      }

      if (ch._ultimoEstadoOculto !== oculto) {
        ch._ultimoEstadoOculto = oculto;
        ch.update("none");
      }
    });
  }
  
  // 3. TRAVA ESTRITA NO "TESTAR APORTE" (SÓ RECOMENDA COMPRAR (SEGURO))
  function aplicarTravaEstritaAporte_() {
    const secAporte = document.getElementById("sec-aporte") || document.getElementById("sec-testar-aporte");
    if (!secAporte) return;
    const chkTrava = secAporte.querySelector('input[type="checkbox"]');
    if (!chkTrava || !chkTrava.checked) return;

    const tbl = secAporte.querySelector("table");
    if (!tbl) return;
    let totalAlocado = 0;

    tbl.querySelectorAll("tbody tr").forEach(tr => {
      const txt = tr.textContent || "";
      if (!txt.includes("COMPRAR")) {
        tr.style.display = "none";
      } else {
        tr.style.display = "";
        const tds = tr.querySelectorAll("td");
        if (tds.length) {
          const valStr = tds[tds.length - 1].textContent || "";
          const num = parseFloat(valStr.replace(/[^\d,-]/g, "").replace(",", ".")) || 0;
          totalAlocado += num;
        }
      }
    });

    // Atualiza o badge de Total Alocado se houver
    const badgeAloc = secAporte.querySelector(".badge-green, .badge");
    const inpValor = secAporte.querySelector('input[type="number"], input[type="text"]');
    if (badgeAloc && inpValor && typeof fmtBRL === "function") {
      const valSim = parseFloat(String(inpValor.value || "0").replace(/\./g, "").replace(",", ".")) || 0;
      if (valSim > 0 && totalAlocado > 0) {
        const sobra = Math.max(0, valSim - totalAlocado);
        badgeAloc.textContent = "Total alocado: " + fmtBRL(totalAlocado) + " | Sobra: " + fmtBRL(sobra);
      }
    }
  }

  // 4. CABEÇALHOS CLICÁVEIS EM TODAS AS TABELAS DE DADOS DO APP
  function parseCelulaOrdenacao_(txt) {
    const limpo = String(txt || "").trim();
    // Data dd/mm/yyyy
    const mData = limpo.match(/^(\d{2})\/(\d{2})\/(\d{4})/);
    if (mData) return new Date(Number(mData[3]), Number(mData[2]) - 1, Number(mData[1])).getTime();
    // Número (R$, %, un., decimal)
    if (/^[-+]?\s*(R\$)?\s*[\d.,]+\s*(%|un\.)?$/i.test(limpo)) {
      const n = parseFloat(limpo.replace(/[^\d,-]/g, "").replace(",", "."));
      if (!isNaN(n)) return n;
    }
    return limpo.toLowerCase();
  }

  function ativarOrdenacaoTabelas_() {
    document.querySelectorAll("table").forEach(tbl => {
      const tbody = tbl.querySelector("tbody");
      const ths = tbl.querySelectorAll("thead th");
      if (!tbody || ths.length < 2) return;
      if (tbody.querySelectorAll("tr").length < 2) return;

      ths.forEach((th, colIdx) => {
        if (th.dataset.sortReady === "1") return;
        th.dataset.sortReady = "1";
        th.classList.add("sortable-hdr");
        th.title = "Clique para ordenar";

        th.addEventListener("click", function () {
          const asc = th.dataset.sortDir !== "asc";
          ths.forEach(h => {
            delete h.dataset.sortDir;
            h.textContent = h.textContent.replace(/\s*[▲▼]$/, "");
          });
          th.dataset.sortDir = asc ? "asc" : "desc";
          th.textContent = th.textContent.trim() + (asc ? " ▲" : " ▼");

          const linhas = Array.from(tbody.querySelectorAll("tr"));
          linhas.sort((a, b) => {
            const tdA = a.querySelectorAll("td")[colIdx];
            const tdB = b.querySelectorAll("td")[colIdx];
            const vA = parseCelulaOrdenacao_(tdA ? tdA.textContent : "");
            const vB = parseCelulaOrdenacao_(tdB ? tdB.textContent : "");
            if (typeof vA === "number" && typeof vB === "number") {
              return asc ? vA - vB : vB - vA;
            }
            return asc
              ? String(vA).localeCompare(String(vB), "pt-BR")
              : String(vB).localeCompare(String(vA), "pt-BR");
          });
          linhas.forEach(tr => tbody.appendChild(tr));
        });
      });
    });
  }

  function loopProUpgrades_() {
    aplicarTipografiaWiseApple_();
    protegerGraficosPrivacidade_();
    aplicarTravaEstritaAporte_();
    ativarOrdenacaoTabelas_();
  }

  loopProUpgrades_();
  setInterval(loopProUpgrades_, 1000);
})();
