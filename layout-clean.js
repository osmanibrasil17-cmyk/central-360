(function () {
  function injetarCssCompacto_() {
        if (!document.getElementById("style-kpi-anim")) {
      const stAnim = document.createElement("style");
      stAnim.id = "style-kpi-anim";
      stAnim.textContent = [
        "@keyframes kpiFadeUp { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }",
        "#sec-visao .grid-4 > .card, #sec-visao .kpi-card {",
        "  animation: kpiFadeUp 0.45s cubic-bezier(0.16, 1, 0.3, 1) both;",
        "  transition: transform 0.22s ease, box-shadow 0.22s ease !important;",
        "}",
        "#sec-visao .grid-4 > .card:nth-child(2) { animation-delay: 0.06s; }",
        "#sec-visao .grid-4 > .card:nth-child(3) { animation-delay: 0.12s; }",
        "#sec-visao .grid-4 > .card:nth-child(4) { animation-delay: 0.18s; }",
        "#sec-visao .grid-4 > .card:hover, #sec-visao .kpi-card:hover {",
        "  transform: translateY(-3px) !important;",
        "  box-shadow: 0 10px 24px rgba(15, 23, 42, 0.10) !important;",
        "}"
      ].join("\n");
      document.head.appendChild(stAnim);
    }
    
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

    if (!document.getElementById("font-wise-style")) {
      const lk = document.createElement("link");
      lk.id = "font-wise-style";
      lk.rel = "stylesheet";
      lk.href = ["https:/", "googleapis.com", "css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap"].join("/");
      document.head.appendChild(lk);
    }

    if (!document.getElementById("style-wise-caps")) {
      const swStyle = document.createElement("style");
      swStyle.id = "style-wise-caps";
      swStyle.textContent = [
        "body, button, input, select, textarea, label, span, p, td, th, div {",
        "  font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif !important;",
        "}",
        "h1, h2, h3, .card-title, .kpi-val {",
        "  font-weight: 800 !important;",
        "  text-transform: uppercase !important;",
        "  letter-spacing: -0.02em !important;",
        "}",
        ".kpi-lbl, th, .nav-item, .btn {",
        "  font-weight: 700 !important;",
        "  text-transform: uppercase !important;",
        "  letter-spacing: 0.02em !important;",
        "}",
        "label, input, select, textarea, .inp {",
        "  text-transform: none !important;",
        "  font-weight: 500 !important;",
        "}",
        "input:not([type='checkbox']):not([type='radio']), select, .inp {",
        "  height: 38px !important;",
        "  border-radius: 10px !important;",
        "  padding: 0 12px !important;",
        "  font-size: 13px !important;",
        "  border: 1px solid var(--border, rgba(148,163,184,0.35)) !important;",
        "  box-sizing: border-box !important;",
        "}",
        ".btn {",
        "  height: 38px !important;",
        "  border-radius: 10px !important;",
        "  padding: 0 14px !important;",
        "  font-size: 12px !important;",
        "  display: inline-flex !important;",
        "  align-items: center !important;",
        "  justify-content: center !important;",
        "  gap: 6px !important;",
        "}",
        "#btn-salvar-fechar-rf, #btn-salvar-novo-rf {",
        "  background: #0284c7 !important;",
        "  color: #ffffff !important;",
        "  border: none !important;",
        "}"
      ].join("\n");
      document.head.appendChild(swStyle);
    }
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

  function atualizarDueloDuplo_() {
    if (typeof DATA === "undefined" || !DATA || !DATA.benchmarks) return;
    const bAcum = DATA.benchmarks;
    const ev = Array.isArray(DATA.evolucao) ? DATA.evolucao : new Array();
    const ant = ev.length >= 2 ? ev.at(ev.length - 2) : null;

        const mesCart = bAcum.carteiraMes !== undefined ? Number(bAcum.carteiraMes) : Number(bAcum.carteira || 0);
    const mesCdi = bAcum.cdiMes !== undefined ? Number(bAcum.cdiMes) : Number(bAcum.cdi || 0);
    const mesIfix = ant ? (((1 + Number(bAcum.ifix || 0)) / (1 + Number(ant.ifixPct || 0))) - 1) : Number(bAcum.ifix || 0);
const mesIbov = ant ? (((1 + Number(bAcum.ibov || 0)) / (1 + Number(ant.ibovPct || 0))) - 1) : Number(bAcum.ibov || 0);

    const fmtP = v => {
      const n = Number(v || 0) * 100;
      const seta = n > 0 ? "▲ +" : (n < 0 ? "▼ " : "• ");
      const cor = n > 0 ? "#10b981" : (n < 0 ? "#f43f5e" : "#94a3b8");
      return '<span style="color:' + cor + ';font-weight:800;">' + seta + n.toFixed(2).replace(".", ",") + '%</span>';
    };

    const tituloBench = Array.from(document.querySelectorAll("#sec-visao h3, #sec-visao .card-title")).find(el => /duelo de benchmarks/i.test(el.textContent || ""));
    const cardBench = tituloBench ? tituloBench.closest(".card") : null;
    if (!cardBench) return;

    let boxDuplo = document.getElementById("duelo-duplo-box");
    if (!boxDuplo) {
      Array.from(cardBench.children).forEach((ch, idx) => {
        if (idx > 0) ch.style.display = "none";
      });
      boxDuplo = document.createElement("div");
      boxDuplo.id = "duelo-duplo-box";
      boxDuplo.style.cssText = "display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:12px;margin-top:8px;";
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
    atualizarDueloDuplo_();
  }

  loopLayoutClean_();
  setInterval(loopLayoutClean_, 900);

    function atualizarSubtituloProventosVisao_() {
    const kpiProv = document.getElementById("kpi-proventos");
    if (!kpiProv || typeof DATA === "undefined" || !DATA) return;
    const sub = kpiProv.parentElement ? kpiProv.parentElement.querySelector(".kpi-sub") : null;
    if (!sub) return;

    const mesAtual = typeof getMesAtualStr === "function" ? getMesAtualStr() : "";
    const matriz = Array.isArray(DATA.matrizProv) ? DATA.matrizProv : [];
    const itemMes = matriz.find(m => String(m.mes || "").replace(".", "").toLowerCase() === mesAtual.replace(".", "").toLowerCase());

    if (!itemMes) {
      sub.textContent = "Sem lançamentos no mês";
      return;
    }

    const oculto = document.body.classList.contains("privacy-on") || document.body.classList.contains("mx-privado");
    const fmtCurto = (v) => oculto ? "••••" : ("R$ " + Number(v || 0).toLocaleString("pt-BR", { minimumFractionDigits: 0, maximumFractionDigits: 0 }));

    const partes = [];
    if (Number(itemMes.fiis || 0) > 0) partes.push("FIIs: " + fmtCurto(itemMes.fiis));
    if (Number(itemMes.acoes || 0) > 0) partes.push("Ações: " + fmtCurto(itemMes.acoes));
    if (Number(itemMes.rf || 0) > 0) partes.push("RF: " + fmtCurto(itemMes.rf));
    if (Number(itemMes.extra || 0) > 0) partes.push("Extra: " + fmtCurto(itemMes.extra));

    sub.textContent = partes.length ? partes.join(" • ") : "Sem detalhamento no mês";
  }

  setInterval(atualizarSubtituloProventosVisao_, 800);
})();
