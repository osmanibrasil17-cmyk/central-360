(function () {
  function injetarCssCompacto_() {
    if (!document.getElementById("style-kpi-anim")) {
      const stAnim = document.createElement("style");
      stAnim.id = "style-kpi-anim";
      stAnim.textContent = [
        "@keyframes kpiFadeUp { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }",
        "@keyframes setaSobe { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-3px); } }",
        "@keyframes setaDesce { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(3px); } }",
        ".seta-anim-up { display: inline-block; font-size: 10px; line-height: 1; animation: setaSobe 1s ease-in-out infinite; }",
        ".seta-anim-down { display: inline-block; font-size: 10px; line-height: 1; animation: setaDesce 1s ease-in-out infinite; }",
        "#sec-visao .grid-4 > .card, #sec-visao .kpi-card {",
        "  animation: kpiFadeUp 0.45s cubic-bezier(0.16, 1, 0.3, 1) both;",
        "  transition: transform 0.22s ease, box-shadow 0.22s ease !important;",
        "}",
        "#sec-visao .grid-4 > .card:nth-child(2) { animation-delay: 0.05s; }",
        "#sec-visao .grid-4 > .card:nth-child(3) { animation-delay: 0.10s; }",
        "#sec-visao .grid-4 > .card:nth-child(4) { animation-delay: 0.15s; }",
        "#sec-visao .grid-4 > .card:nth-child(5) { animation-delay: 0.20s; }",
        "#sec-visao .grid-4 > .card:hover, #sec-visao .kpi-card:hover {",
        "  transform: translateY(-3px) !important;",
        "  box-shadow: 0 10px 24px rgba(15, 23, 42, 0.10) !important;",
        "}",
        ".mx-mes-sel option { background: #ffffff !important; color: #0f172a !important; font-weight: 600 !important; }",
        "body:not([data-theme='light']) .mx-mes-sel option, [data-theme='dark'] .mx-mes-sel option { background: #1e293b !important; color: #f8fafc !important; }",
        "@media (max-width: 767px) {",
        "  #sec-visao .grid-4 { display: grid !important; grid-template-columns: repeat(2, minmax(0, 1fr)) !important; gap: 10px !important; }",
        "  #sec-visao .grid-4 > .card:first-child { grid-column: 1 / -1 !important; text-align: center !important; }",
        "  body { padding-bottom: 66px !important; }",
        "  aside, .sidebar, .nav-rail, nav:has(.nav-item) {",
        "    position: fixed !important; left: 0 !important; right: 0 !important; bottom: 0 !important; top: auto !important;",
        "    width: 100% !important; height: 58px !important; min-height: 58px !important;",
        "    display: grid !important; grid-template-columns: repeat(6, 1fr) !important;",
        "    padding: 4px 4px !important; gap: 2px !important; overflow: hidden !important;",
        "    background: var(--surface, #0f172a) !important; border-top: 1px solid var(--border, rgba(148,163,184,0.25)) !important;",
        "    z-index: 999 !important;",
        "  }",
        "  .nav-item {",
        "    display: flex !important; flex-direction: column !important; align-items: center !important; justify-content: center !important;",
        "    height: 48px !important; padding: 2px 1px !important; border-radius: 10px !important;",
        "    font-size: 9px !important; line-height: 1.15 !important; gap: 2px !important; text-align: center !important;",
        "    white-space: nowrap !important; overflow: hidden !important;",
        "  }",
        "  .nav-item .mx-nav-ico { font-size: 16px !important; line-height: 1 !important; }",
        "  .brand, .sidebar-header, .logo-box { display: none !important; }",
        "}",
        "@media (min-width: 768px) {",
        "  aside, .sidebar, .nav-rail {",
        "    width: 168px !important;",
        "    min-width: 168px !important;",
        "    max-width: 168px !important;",
        "    padding: 14px 10px !important;",
        "  }",
        "  main, .main, .content, .app-main {",
        "    margin-left: 168px !important;",
        "    max-width: calc(100vw - 168px) !important;",
        "  }",
        "  .nav-item {",
        "    padding: 0 10px !important;",
        "    font-size: 11.5px !important;",
        "    height: 36px !important;",
        "    justify-content: flex-start !important;",
        "  }",
        "  #sec-visao .kpi-grid, #sec-visao .grid-4, #sec-visao > div:first-child { gap: 10px !important; margin-bottom: 10px !important; }",
        "  #sec-visao .kpi-lbl, #sec-visao .kpi-label { font-size: 11px !important; margin-bottom: 2px !important; }",
        "  #sec-visao .kpi-val, #sec-visao .kpi-value { font-size: 20px !important; line-height: 1.15 !important; margin: 2px 0 !important; }",
        "  #sec-visao .kpi-sub { font-size: 11px !important; margin-top: 2px !important; }",
        "  #grid-termometro { gap: 8px !important; }",
        "  .term-pill { padding: 7px 11px !important; }",
        "}",
        "@media (min-width: 1024px) {",
        "  #sec-visao .grid-4 { grid-template-columns: repeat(5, minmax(0, 1fr)) !important; }",
        "}"
      ].join("\n");
      document.head.appendChild(stAnim);
    }

    if (!document.getElementById("style-layout-clean")) {
      const st = document.createElement("style");
      st.id = "style-layout-clean";
      st.textContent = [
        "#sec-visao .card {",
        "  padding: 10px 14px !important;",
        "  margin-bottom: 10px !important;",
        "  border-radius: 14px !important;",
        "}",
        "#sec-visao h3, #sec-visao .card-title, #sec-visao .bar-title, #sec-visao .prog-title {",
        "  font-size: 12px !important;",
        "  font-weight: 800 !important;",
        "  text-transform: uppercase !important;",
        "  letter-spacing: 0.02em !important;",
        "  line-height: 1.25 !important;",
        "  margin: 0 !important;",
        "}"
      ].join("\n");
      document.head.appendChild(st);
    }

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
        "h1, h2, h3, .card-title, .kpi-val, .kpi-value {",
        "  font-weight: 800 !important;",
        "  text-transform: uppercase !important;",
        "  letter-spacing: -0.02em !important;",
        "}",
        ".kpi-lbl, .kpi-label, th, .nav-item, .btn {",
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

  const MESES_LISTA = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];

  function normMesBarra_(s) {
    const raw = String(s || "").trim().toLowerCase().replace(/\./g, "");
    const mIso = raw.match(/^(\d{4})-(\d{2})/);
    if (mIso) {
      return (MESES_LISTA[Number(mIso[2]) - 1] || "") + "/" + mIso[1].slice(-2);
    }
    return raw;
  }

  function formatarMesBonito_(norm) {
    const p = String(norm || "").split("/");
    return p.length === 2 ? (p[0] + "./" + p[1]) : norm;
  }

  function mesAnteriorDe_(norm) {
    const p = String(norm || "").split("/");
    if (p.length !== 2) return "";
    const idx = MESES_LISTA.indexOf(p[0]);
    let ano = Number(p[1]);
    if (idx === -1) return "";
    let idxAnt = idx - 1;
    if (idxAnt < 0) {
      idxAnt = 11;
      ano = ano - 1;
    }
    return MESES_LISTA[idxAnt] + "/" + String(ano).padStart(2, "0");
  }

  function criarSeletorMesesBarra_(listaMesesNorm, mesAtivoNorm, onChangeMes) {
    const unicos = Array.from(new Set(listaMesesNorm.filter(Boolean)));
    const mesPrincipal = unicos[0] || mesAtivoNorm;
    const anteriores = unicos.slice(1);

    const wrap = document.createElement("div");
    wrap.style.cssText = "display:inline-flex;align-items:center;gap:5px;position:relative;z-index:10;";
    wrap.onclick = (e) => e.stopPropagation();
    wrap.onpointerdown = (e) => e.stopPropagation();

    const btnAtual = document.createElement("button");
    btnAtual.type = "button";
    const isAtualAtivo = mesAtivoNorm === mesPrincipal;
    btnAtual.textContent = formatarMesBonito_(mesPrincipal);
    btnAtual.style.cssText = "height:24px !important;padding:0 10px !important;font-size:11px !important;border-radius:999px !important;border:none;cursor:pointer;font-weight:700;" +
      (isAtualAtivo ? "background:#0284c7;color:#ffffff;" : "background:rgba(148,163,184,0.18);color:var(--text);");
    btnAtual.onclick = (e) => { e.preventDefault(); e.stopPropagation(); onChangeMes(mesPrincipal); };
    wrap.appendChild(btnAtual);

    if (anteriores.length > 0) {
      const sel = document.createElement("select");
      sel.className = "mx-mes-sel";
      const isAntAtivo = anteriores.includes(mesAtivoNorm);
      sel.title = "Escolher mês anterior";
      sel.style.cssText = "height:24px !important;padding:0 9px !important;font-size:11px !important;border-radius:999px !important;cursor:pointer;font-weight:700;" +
        (isAntAtivo ? "background:#0284c7 !important;color:#ffffff !important;border:none !important;" : "background:rgba(148,163,184,0.18) !important;color:var(--text) !important;");

      // Primeira opção neutra faz com que clicar em nov./26 já dispare onchange no primeiro toque
      const placeholderTxt = formatarMesBonito_(anteriores[0]) + " ▾";
      sel.innerHTML = "<option value=''" + (!isAntAtivo ? " selected" : "") + ">" + placeholderTxt + "</option>" +
        anteriores.map(mNorm =>
          "<option value='" + mNorm + "'" + (mNorm === mesAtivoNorm ? " selected" : "") + ">" + formatarMesBonito_(mNorm) + "</option>"
        ).join("");

      sel.onclick = (e) => e.stopPropagation();
      sel.onpointerdown = (e) => e.stopPropagation();
      sel.onchange = (e) => {
        e.stopPropagation();
        if (e.target.value) onChangeMes(e.target.value);
      };
      wrap.appendChild(sel);
    }
    return wrap;
  }

  function reorganizarAbasEMenu_() {
    const refBtnVisao = document.querySelector('.nav-item[data-nav="visao"]');
    const refBtnInv = document.querySelector('.nav-item[data-nav="investimentos"]');
    const refBtnDesp = document.querySelector('.nav-item[data-nav="despesas"]');
    const refBtnProv = document.querySelector('.nav-item[data-nav="proventos"]');
    const navMenu = refBtnInv ? refBtnInv.parentElement : null;
    const secInv = document.getElementById("sec-investimentos");
    const mainArea = secInv ? secInv.parentElement : null;
    if (!navMenu || !mainArea || !secInv) return;

    const setMenuLabel = (btn, ico, txt) => {
      if (!btn || btn.dataset.mxLabel === txt) return;
      btn.dataset.mxLabel = txt;
      btn.innerHTML = "<span class='mx-nav-ico'>" + ico + "</span> <span>" + txt + "</span>";
    };

    setMenuLabel(refBtnVisao, "🏠", "Início");
    setMenuLabel(refBtnInv, "💼", "Carteira");

    let btnOp = document.querySelector('.nav-item[data-nav="operar"]');
    if (!btnOp) {
      btnOp = document.createElement("button");
      btnOp.type = "button";
      btnOp.className = "nav-item";
      btnOp.setAttribute("data-nav", "operar");
      btnOp.onclick = function () { if (typeof nav === "function") nav("operar", btnOp); };
      refBtnInv.insertAdjacentElement("afterend", btnOp);
    }
    setMenuLabel(btnOp, "⚡", "Operar");

    setMenuLabel(refBtnDesp, "💸", "Gastos");
    setMenuLabel(refBtnProv, "💰", "Proventos");

    let btnAna = document.querySelector('.nav-item[data-nav="analises"]');
    if (!btnAna) {
      btnAna = document.createElement("button");
      btnAna.type = "button";
      btnAna.className = "nav-item";
      btnAna.setAttribute("data-nav", "analises");
      btnAna.onclick = function () { if (typeof nav === "function") nav("analises", btnAna); };
      if (refBtnProv) refBtnProv.insertAdjacentElement("afterend", btnAna);
      else navMenu.appendChild(btnAna);
    }
    setMenuLabel(btnAna, "📊", "Análises");

    Array.from(navMenu.querySelectorAll(".nav-item")).forEach(b => {
      const nv = b.getAttribute("data-nav") || "";
      if (!["visao", "investimentos", "operar", "despesas", "proventos", "analises"].includes(nv)) {
        b.style.display = "none";
      }
    });

    let secOp = document.getElementById("sec-operar");
    if (!secOp) {
      secOp = document.createElement("section");
      secOp.id = "sec-operar";
      secOp.className = "section";
      mainArea.appendChild(secOp);
    }
    const cardFech = document.getElementById("card-fechamento-rf");
    if (cardFech && secOp.firstElementChild !== cardFech) secOp.insertBefore(cardFech, secOp.firstChild);
    const inpOrdem = document.getElementById("ord-ticker");
    const cardOrdem = inpOrdem ? inpOrdem.closest(".card") : null;
    if (cardOrdem && cardFech && cardFech.nextElementSibling !== cardOrdem) cardFech.insertAdjacentElement("afterend", cardOrdem);
    const cardNota = document.getElementById("card-nota-lote");
    if (cardNota && secOp.lastElementChild !== cardNota) secOp.appendChild(cardNota);

    let secAna = document.getElementById("sec-analises");
    if (!secAna) {
      secAna = document.createElement("section");
      secAna.id = "sec-analises";
      secAna.className = "section";
      mainArea.appendChild(secAna);
    }

    ["sec-valuation", "sec-aporte", "sec-bussola", "sec-simulador", "sec-radar"].forEach(idOld => {
      const sOld = document.getElementById(idOld);
      if (sOld) {
        Array.from(sOld.children).forEach(ch => {
          ch.style.display = "";
          secAna.appendChild(ch);
        });
      }
    });

    // Procura qualquer card/bloco do Radar IA em toda a página e garante ele visível em 📊 Análises
    const radarCandidatos = Array.from(document.querySelectorAll("#card-radar-ia, #radar-ia-box, #radar-ia-card, .card")).filter(c => {
      if (c.id === "sec-analises") return false;
      const t = c.textContent || "";
      return /radar ia|diagn[oó]stico ia|intelig[eê]ncia artificial/i.test(t) && c.querySelector("button, select, input, textarea, p");
    });
    radarCandidatos.forEach(rc => {
      rc.style.display = "";
      if (rc.parentElement !== secAna) secAna.insertBefore(rc, secAna.firstChild);
    });

    const secProv = document.getElementById("sec-proventos");
    if (secProv) {
      Array.from(secProv.querySelectorAll(".card")).forEach(c => {
        const txt = c.textContent || "";
        if (/liberdade financeira|bola de neve|meta fiis/i.test(txt)) {
          secAna.insertBefore(c, secAna.firstChild);
        }
      });
    }
  }

  function atualizarCardsKpiVisao_() {
    if (typeof DATA === "undefined" || !DATA || !DATA.kpis) return;
    const oculto = document.body.classList.contains("privacy-on") || document.body.classList.contains("mx-privado");

    const grid = document.querySelector("#sec-visao .grid-4");
    if (grid && grid.children[0]) {
      const cardPat = grid.children[0];
      if (!cardPat.dataset.mxClickGuarded) {
        cardPat.dataset.mxClickGuarded = "1";
        cardPat.removeAttribute("onclick");
      }

      const evPat = Array.isArray(DATA.evolucaoPatrimonio) ? DATA.evolucaoPatrimonio : [];
      const listaMeses = evPat.slice().reverse().map(x => normMesBarra_(x.mes));
      const mesAtualDef = normMesBarra_(typeof getMesAtualStr === "function" ? getMesAtualStr() : (listaMeses[0] || "dez/26"));
      if (!listaMeses.includes(mesAtualDef)) listaMeses.unshift(mesAtualDef);

      const mesPatSel = cardPat.dataset.mesPatAtivo || mesAtualDef;

      let ctrlPat = document.getElementById("ctrl-kpi-pat-mes");
      if (!ctrlPat) {
        ctrlPat = document.createElement("div");
        ctrlPat.id = "ctrl-kpi-pat-mes";
        ctrlPat.style.cssText = "margin-top:6px;display:flex;justify-content:center;";
        ctrlPat.onclick = (e) => e.stopPropagation();
        cardPat.appendChild(ctrlPat);
      }

      const sigSelPat = mesPatSel + "|" + listaMeses.length;
      if (ctrlPat.dataset.sig !== sigSelPat) {
        ctrlPat.dataset.sig = sigSelPat;
        ctrlPat.innerHTML = "";
        ctrlPat.appendChild(criarSeletorMesesBarra_(listaMeses, mesPatSel, (novoM) => {
          cardPat.dataset.mesPatAtivo = novoM;
          ctrlPat.dataset.sig = "";
          atualizarCardsKpiVisao_();
        }));
      }

      const valEl = cardPat.querySelector(".kpi-val, .kpi-value");
      const subEl = cardPat.querySelector(".kpi-sub");
      const lblEl = cardPat.querySelector(".kpi-lbl, .kpi-label");

      if (mesPatSel === mesAtualDef) {
        if (lblEl) lblEl.textContent = "PATRIMÔNIO ATUAL";
        if (valEl) valEl.textContent = oculto ? "R$ •••••" : fmtBRL(DATA.kpis.patrimonioAtual);
        if (subEl) subEl.textContent = oculto ? "Investido: •••••" : ("Investido: " + fmtBRL(DATA.kpis.totalInvestido));
      } else {
        const idxReg = evPat.findIndex(x => normMesBarra_(x.mes) === mesPatSel);
        const reg = idxReg >= 0 ? evPat[idxReg] : null;
        const regAnt = idxReg > 0 ? evPat[idxReg - 1] : null;
        if (reg) {
          if (lblEl) lblEl.textContent = "PATRIMÔNIO (" + formatarMesBonito_(mesPatSel).toUpperCase() + ")";
          if (valEl) valEl.textContent = oculto ? "R$ •••••" : fmtBRL(reg.total);
          if (subEl) {
            if (regAnt && Number(regAnt.total) > 0) {
              const diff = Number(reg.total) - Number(regAnt.total);
              const pct = (diff / Number(regAnt.total)) * 100;
              const cor = diff >= 0 ? "#10b981" : "#f43f5e";
              subEl.innerHTML = oculto ? "Vs ant.: ••••" : ("Vs ant.: <strong style='color:" + cor + ";'>" + (diff >= 0 ? "+" : "") + fmtBRL(diff) + " (" + (pct >= 0 ? "+" : "") + pct.toFixed(2).replace(".", ",") + "%)</strong>");
            } else {
              subEl.textContent = "Fechamento histórico";
            }
          }
        }
      }
    }

    if (grid) {
      let cardHoje = document.getElementById("card-kpi-hoje");
      if (!cardHoje) {
        cardHoje = document.createElement("div");
        cardHoje.id = "card-kpi-hoje";
        cardHoje.className = "card";
        cardHoje.style.borderTop = "3px solid #38bdf8";
        cardHoje.innerHTML = [
          "<div class='kpi-label kpi-lbl'>Carteira Hoje</div>",
          "<div class='kpi-value kpi-val sensitive-val' id='kpi-hoje-val'>R$ 0,00</div>",
          "<div class='kpi-sub' id='kpi-hoje-pct'>Pregão hoje: 0,00%</div>"
        ].join("");
        const primeiro = grid.children[0];
        if (primeiro) primeiro.insertAdjacentElement("afterend", cardHoje);
        else grid.appendChild(cardHoje);
      }

      const valDia = Number(DATA.kpis.variacaoDiaValor || 0);
      const pctDia = Number(DATA.kpis.variacaoDiaPct || 0) * 100;
      const posDia = valDia > 0.009;
      const negDia = valDia < -0.009;
      const corDia = posDia ? "#10b981" : (negDia ? "#f43f5e" : "inherit");
      const setaPeqDia = posDia ? "<span class='seta-anim-up'>▲</span> " : (negDia ? "<span class='seta-anim-down'>▼</span> " : "");

      cardHoje.style.borderTopColor = posDia ? "#10b981" : (negDia ? "#f43f5e" : "#38bdf8");
      const elHojeVal = document.getElementById("kpi-hoje-val");
      const elHojePct = document.getElementById("kpi-hoje-pct");
      if (elHojeVal) {
        elHojeVal.textContent = oculto ? "R$ •••••" : ((posDia ? "+" : "") + fmtBRL(valDia));
        elHojeVal.style.color = oculto ? "inherit" : corDia;
      }
      if (elHojePct) {
        elHojePct.innerHTML = oculto
          ? "Pregão hoje: ••••"
          : "Pregão hoje: <strong style='color:" + corDia + ";'>" + setaPeqDia + (posDia ? "+" : "") + pctDia.toFixed(2).replace(".", ",") + "%</strong>";
      }
    }

    const pctMes = Number(DATA.kpis.resultadoPct || 0);
    const valMes = Number(DATA.kpis.resultadoValor || 0);
    const posMes = pctMes > 0 || valMes > 0;
    const negMes = pctMes < 0 || valMes < 0;
    const corMes = negMes ? "#f43f5e" : (posMes ? "#10b981" : "inherit");
    const setaPeqMes = negMes ? "<span class='seta-anim-down'>▼</span> " : (posMes ? "<span class='seta-anim-up'>▲</span> " : "");
    const pctMesFmt = (pctMes > 0 ? "+" : "") + (pctMes * 100).toFixed(2).replace(".", ",") + "%";

    const elResVal = document.getElementById("kpi-resultado");
    if (elResVal) {
      elResVal.textContent = oculto ? "R$ •••••" : ((posMes && valMes > 0 ? "+" : "") + fmtBRL(valMes));
      elResVal.style.color = oculto ? "inherit" : corMes;
    }
    const elResSub = document.getElementById("kpi-resultado-pct");
    if (elResSub) {
      elResSub.innerHTML = oculto
        ? "Vs mês anterior: ••••"
        : "Vs mês anterior: <strong style='color:" + corMes + ";'>" + setaPeqMes + pctMesFmt + "</strong>";
    }

    const kpiProv = document.getElementById("kpi-proventos");
    if (kpiProv && kpiProv.parentElement) {
      const subProv = kpiProv.parentElement.querySelector(".kpi-sub");
      if (subProv) {
        const mesAtual = typeof getMesAtualStr === "function" ? getMesAtualStr() : "";
        const matriz = Array.isArray(DATA.matrizProv) ? DATA.matrizProv : [];
        const itemMes = matriz.find(m => String(m.mes || "").replace(".", "").toLowerCase() === mesAtual.replace(".", "").toLowerCase());
        if (!itemMes) {
          subProv.textContent = "Sem lançamentos no mês";
        } else {
          const fmtCurto = (v) => oculto ? "••••" : ("R$ " + Number(v || 0).toLocaleString("pt-BR", { minimumFractionDigits: 0, maximumFractionDigits: 0 }));
          const partes = [];
          if (Number(itemMes.fiis || 0) > 0) partes.push("FIIs: " + fmtCurto(itemMes.fiis));
          if (Number(itemMes.acoes || 0) > 0) partes.push("Ações: " + fmtCurto(itemMes.acoes));
          if (Number(itemMes.rf || 0) > 0) partes.push("RF: " + fmtCurto(itemMes.rf));
          if (Number(itemMes.extra || 0) > 0) partes.push("Extra: " + fmtCurto(itemMes.extra));
          subProv.textContent = partes.length ? partes.join(" • ") : "Sem detalhamento no mês";
        }
      }
    }
  }

  function ativarMedidorArrastarGrafico_() {
    const secVisao = document.getElementById("sec-visao");
    if (!secVisao || typeof Chart === "undefined") return;

    const canvases = Array.from(secVisao.querySelectorAll("canvas"));
    canvases.forEach(cv => {
      if (cv.dataset.googleDragBound) return;
      const chart = Chart.getChart(cv);
      if (!chart || chart.config.type !== "line" || !Array.isArray(chart.data?.labels) || chart.data.labels.length < 2) return;

      cv.dataset.googleDragBound = "1";
      cv.style.cursor = "crosshair";
      cv.style.touchAction = "pan-y";

      const wrap = cv.parentElement;
      if (wrap) wrap.style.position = "relative";

      let banner = wrap.querySelector(".mx-drag-banner");
      if (!banner) {
        banner = document.createElement("div");
        banner.className = "mx-drag-banner";
        banner.style.cssText = "display:none;position:absolute;top:4px;right:8px;padding:4px 10px;border-radius:999px;font-size:11.5px;font-weight:800;z-index:20;pointer-events:none;box-shadow:0 4px 12px rgba(0,0,0,0.18);";
        wrap.appendChild(banner);
      }

      let idxInicio = null;
      let idxFim = null;

      const getIndiceX = (clientX) => {
        const rect = cv.getBoundingClientRect();
        const x = clientX - rect.left;
        const area = chart.chartArea;
        if (!area) return 0;
        const total = chart.data.labels.length;
        const ratio = Math.max(0, Math.min(1, (x - area.left) / Math.max(1, area.right - area.left)));
        return Math.round(ratio * (total - 1));
      };

      const atualizarMedicao = () => {
        if (idxInicio === null || idxFim === null || idxInicio === idxFim) {
          banner.style.display = "none";
          return;
        }
        const i1 = Math.min(idxInicio, idxFim);
        const i2 = Math.max(idxInicio, idxFim);
        const labels = chart.data.labels;
        const valores = chart.data.datasets[0]?.data || [];
        const v1 = Number(valores[i1] || 0);
        const v2 = Number(valores[i2] || 0);
        if (v1 <= 0) return;

        const diff = v2 - v1;
        const pct = (diff / v1) * 100;
        const pos = diff >= 0;
        const oculto = document.body.classList.contains("privacy-on") || document.body.classList.contains("mx-privado");

        banner.style.display = "inline-block";
        banner.style.background = pos ? "rgba(16,185,129,0.95)" : "rgba(244,63,94,0.95)";
        banner.style.color = "#ffffff";
        banner.textContent = labels[i1] + " → " + labels[i2] + ": " +
          (oculto ? "••••" : ((pos ? "+" : "") + fmtBRL(diff))) +
          " (" + (pos ? "+" : "") + pct.toFixed(2).replace(".", ",") + "%)";
      };

      cv.addEventListener("pointerdown", (e) => {
        idxInicio = getIndiceX(e.clientX);
        idxFim = idxInicio;
      });
      cv.addEventListener("pointermove", (e) => {
        if (idxInicio === null) return;
        idxFim = getIndiceX(e.clientX);
        atualizarMedicao();
      });
      const encerrar = () => {
        if (idxInicio !== null && idxInicio === idxFim) banner.style.display = "none";
        idxInicio = null;
      };
      cv.addEventListener("pointerup", encerrar);
      cv.addEventListener("pointercancel", encerrar);
    });
  }

  function montarBarraAlocacaoPatrimonio_() {
    const secVisao = document.getElementById("sec-visao");
    const grid = secVisao ? secVisao.querySelector(".grid-4") : null;
    if (!secVisao || !grid || typeof DATA === "undefined" || !DATA) return;

    let cardAloc = document.getElementById("card-barra-alocacao-visao");
    if (!cardAloc) {
      cardAloc = document.createElement("div");
      cardAloc.id = "card-barra-alocacao-visao";
      cardAloc.className = "card";
      grid.insertAdjacentElement("afterend", cardAloc);
    }

    const evPat = Array.isArray(DATA.evolucaoPatrimonio) ? DATA.evolucaoPatrimonio : [];
    const listaMeses = evPat.slice().reverse().map(x => normMesBarra_(x.mes));
    const mesAtualDef = normMesBarra_(typeof getMesAtualStr === "function" ? getMesAtualStr() : (listaMeses[0] || "dez/26"));
    if (!listaMeses.includes(mesAtualDef)) listaMeses.unshift(mesAtualDef);

    const mesSel = cardAloc.dataset.mesAtivo || mesAtualDef;
    const oculto = document.body.classList.contains("privacy-on") || document.body.classList.contains("mx-privado");
    const fmtV = (v) => oculto ? "••••" : ("R$ " + Number(v || 0).toLocaleString("pt-BR", { minimumFractionDigits: 0, maximumFractionDigits: 0 }));

    let blocos = [];
    if (mesSel === mesAtualDef) {
      const rv = Array.isArray(DATA.ativosRV) ? DATA.ativosRV : [];
      const rf = Array.isArray(DATA.ativosRF) ? DATA.ativosRF : [];
      let valRF = 0, valFIIsTodos = 0, valAcoes = 0, valEtfCriptoRico = 0, valBtcBinance = 0;

      rv.forEach(a => {
        const v = Number(a.atual || 0);
        if (v <= 0) return;
        const tk = String(a.ticker || "").toUpperCase();
        const cls = String(a.classe || "").toLowerCase();
        if (/cripto|etf/.test(cls) || /qbtc|hash|bith|ethe/.test(tk.toLowerCase())) valEtfCriptoRico += v;
        else if (/fii|fiagro|infra|cetipado/.test(cls)) valFIIsTodos += v;
        else valAcoes += v;
      });
      rf.forEach(r => {
        const v = Number(r.atual || 0);
        if (v <= 0) return;
        if (/cripto/.test(String(r.classe || "").toLowerCase())) valBtcBinance += v;
        else valRF += v;
      });

      blocos = [
        { nome: "Renda Fixa", val: valRF, cor: "#0284c7" },
        { nome: "FIIs & Fundos", val: valFIIsTodos, cor: "#10b981" },
        { nome: "Ações", val: valAcoes, cor: "#8b5cf6" },
        { nome: "Bitcoin (Binance)", val: valBtcBinance, cor: "#ea580c" },
        { nome: "ETF Cripto (Rico)", val: valEtfCriptoRico, cor: "#f59e0b" }
      ];
    } else {
      const reg = evPat.find(x => normMesBarra_(x.mes) === mesSel);
      if (reg) {
        const rfH = Number(reg.rfPura !== undefined ? reg.rfPura : (Number(reg.investido || 0) - Number(reg.binance || 0)));
        const ricoH = Number(reg.rico || (Number(reg.total || 0) - Number(reg.investido || 0)));
        const btcH = Number(reg.binance || 0);
        blocos = [
          { nome: "Renda Fixa", val: Math.max(0, rfH), cor: "#0284c7" },
          { nome: "Bolsa & Fundos (Rico)", val: Math.max(0, ricoH), cor: "#10b981" },
          { nome: "Bitcoin (Binance)", val: Math.max(0, btcH), cor: "#ea580c" }
        ];
      }
    }

    blocos = blocos.filter(b => b.val > 0).sort((a, b) => b.val - a.val);
    const total = blocos.reduce((s, b) => s + b.val, 0);
    if (total <= 0) return;

    const sig = oculto + "|" + mesSel + "|" + listaMeses.length + "|" + blocos.map(b => b.nome + ":" + b.val.toFixed(0)).join("|");
    if (cardAloc.dataset.sig === sig) return;
    cardAloc.dataset.sig = sig;

    const segsHtml = blocos.map(b => {
      const pct = (b.val / total) * 100;
      return "<div style='width:" + pct.toFixed(2) + "%;height:100%;background:" + b.cor + ";border-radius:3px;'></div>";
    }).join("");

    const legHtml = blocos.map(b => {
      const pct = ((b.val / total) * 100).toFixed(1).replace(".", ",");
      return "<div style='display:inline-flex;align-items:center;gap:5px;font-size:11.5px;'>" +
        "<span style='width:8px;height:8px;border-radius:50%;background:" + b.cor + ";flex-shrink:0;'></span>" +
        "<span style='color:var(--text-muted);'>" + b.nome + ":</span>" +
        "<strong>" + fmtV(b.val) + "</strong>" +
        "<span style='color:" + b.cor + ";font-weight:700;'>(" + pct + "%)</span>" +
      "</div>";
    }).join("");

    cardAloc.innerHTML = [
      "<div id='hdr-aloc-pat' style='display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;margin-bottom:6px;'>",
        "<h3 style='margin:0;font-size:12px !important;font-weight:800 !important;'>📊 DISTRIBUIÇÃO DO PATRIMÔNIO POR CLASSE</h3>",
      "</div>",
      "<div style='width:100%;height:10px;border-radius:999px;background:rgba(148,163,184,0.16);overflow:hidden;display:flex;gap:3px;padding:1px;margin-bottom:8px;'>",
        segsHtml,
      "</div>",
      "<div style='display:flex;flex-wrap:wrap;gap:8px 16px;align-items:center;'>",
        legHtml,
      "</div>"
    ].join("");

    const hdrEl = document.getElementById("hdr-aloc-pat");
    if (hdrEl) {
      hdrEl.appendChild(criarSeletorMesesBarra_(listaMeses, mesSel, (novoMes) => {
        cardAloc.dataset.mesAtivo = novoMes;
        cardAloc.dataset.sig = "";
        montarBarraAlocacaoPatrimonio_();
      }));
    }
  }

  function padronizarCardsBarrasVisao_() {
    const secVisao = document.getElementById("sec-visao");
    if (!secVisao || typeof DATA === "undefined" || !DATA) return;

    const oculto = document.body.classList.contains("privacy-on") || document.body.classList.contains("mx-privado");
    const fmtV = (v) => oculto ? "••••" : fmtBRL(v);

    const cardAloc = document.getElementById("card-barra-alocacao-visao");
    const cardCob = Array.from(secVisao.querySelectorAll(".card")).find(c => /cobertura de gastos/i.test(c.textContent || ""));
    const ancora = cardCob || cardAloc;

    if (ancora && Array.isArray(DATA.matrizProv)) {
      let cardOrigem = document.getElementById("card-barra-origem-renda");
      if (!cardOrigem) {
        cardOrigem = document.createElement("div");
        cardOrigem.id = "card-barra-origem-renda";
        cardOrigem.className = "card";
        ancora.insertAdjacentElement("afterend", cardOrigem);
      }

      const listaMesesProv = DATA.matrizProv.map(m => normMesBarra_(m.mes)).filter(Boolean);
      const mesAtualDef = normMesBarra_(typeof getMesAtualStr === "function" ? getMesAtualStr() : (listaMesesProv[0] || "dez/26"));
      if (!listaMesesProv.includes(mesAtualDef)) listaMesesProv.unshift(mesAtualDef);

      const mesSel = cardOrigem.dataset.mesAtivo || mesAtualDef;
      const itemMes = DATA.matrizProv.find(m => normMesBarra_(m.mes) === mesSel) || { fiis: 0, acoes: 0, rf: 0, extra: 0, total: 0 };

      const partes = [
        { nome: "FIIs & Fundos", val: Number(itemMes.fiis || 0), cor: "#10b981" },
        { nome: "Ações", val: Number(itemMes.acoes || 0), cor: "#8b5cf6" },
        { nome: "Renda Fixa", val: Number(itemMes.rf || 0), cor: "#0284c7" },
        { nome: "Renda Extra", val: Number(itemMes.extra || 0), cor: "#f59e0b" }
      ].filter(p => p.val > 0).sort((a, b) => b.val - a.val);

      const totProv = partes.reduce((s, p) => s + p.val, 0);
      const sigOrig = oculto + "|" + mesSel + "|" + listaMesesProv.length + "|" + partes.map(p => p.nome + ":" + p.val.toFixed(2)).join("|");

      if (cardOrigem.dataset.sig !== sigOrig) {
        cardOrigem.dataset.sig = sigOrig;
        const segsHtml = totProv > 0
          ? partes.map(p => "<div style='width:" + ((p.val / totProv) * 100).toFixed(2) + "%;height:100%;background:" + p.cor + ";border-radius:3px;'></div>").join("")
          : "<div style='width:100%;height:100%;background:rgba(148,163,184,0.25);border-radius:3px;'></div>";

        const legHtml = totProv > 0
          ? partes.map(p => {
              const pct = ((p.val / totProv) * 100).toFixed(1).replace(".", ",");
              return "<div style='display:inline-flex;align-items:center;gap:5px;font-size:11.5px;'>" +
                "<span style='width:8px;height:8px;border-radius:50%;background:" + p.cor + ";flex-shrink:0;'></span>" +
                "<span style='color:var(--text-muted);'>" + p.nome + ":</span>" +
                "<strong>" + fmtV(p.val) + "</strong>" +
                "<span style='color:" + p.cor + ";font-weight:700;'>(" + pct + "%)</span>" +
              "</div>";
            }).join("")
          : "<span style='font-size:11.5px;color:var(--text-muted);'>Sem rendimentos lançados em " + formatarMesBonito_(mesSel) + ".</span>";

        cardOrigem.innerHTML = [
          "<div id='hdr-origem-renda' style='display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;margin-bottom:6px;'>",
            "<h3 style='margin:0;font-size:12px !important;font-weight:800 !important;'>💰 ORIGEM DA RENDA & PROVENTOS NO MÊS</h3>",
            "<div id='ctrl-origem-renda' style='display:inline-flex;align-items:center;gap:8px;'>",
              "<span style='font-size:11px;font-weight:700;color:#10b981;'>Total: " + fmtV(totProv) + "</span>",
            "</div>",
          "</div>",
          "<div style='width:100%;height:10px;border-radius:999px;background:rgba(148,163,184,0.16);overflow:hidden;display:flex;gap:3px;padding:1px;margin-bottom:8px;'>",
            segsHtml,
          "</div>",
          "<div style='display:flex;flex-wrap:wrap;gap:8px 16px;align-items:center;'>",
            legHtml,
          "</div>"
        ].join("");

        const ctrlOrig = document.getElementById("ctrl-origem-renda");
        if (ctrlOrig) {
          ctrlOrig.appendChild(criarSeletorMesesBarra_(listaMesesProv, mesSel, (novoMes) => {
            cardOrigem.dataset.mesAtivo = novoMes;
            cardOrigem.dataset.sig = "";
            padronizarCardsBarrasVisao_();
          }));
        }
      }
    }

    if (cardCob && DATA.despesas) {
      const hist = Array.isArray(DATA.despesas.historico) ? DATA.despesas.historico : [];
      const listaMesesCob = hist.map(h => normMesBarra_(h.mes)).filter(Boolean);
      const mesAtualDef = normMesBarra_(typeof getMesAtualStr === "function" ? getMesAtualStr() : (listaMesesCob[0] || "dez/26"));
      if (!listaMesesCob.includes(mesAtualDef)) listaMesesCob.unshift(mesAtualDef);

      const mesEscolhido = cardCob.dataset.mesCobAtivo || mesAtualDef;
      const rowHist = hist.find(h => normMesBarra_(h.mes) === mesEscolhido);
      const detDesp = Array.isArray(DATA.detalhesDespesas) ? DATA.detalhesDespesas : [];
      const somaDet = detDesp.filter(d => normMesBarra_(d.mesRef) === mesEscolhido).reduce((s, d) => s + Number(d.valor || 0), 0);

      const mesAntDoEscolhido = mesAnteriorDe_(mesEscolhido);
      const matProv = Array.isArray(DATA.matrizProv) ? DATA.matrizProv : [];
      const rowProvAnt = matProv.find(m => normMesBarra_(m.mes) === mesAntDoEscolhido);
      const colhidoAntCompleto = rowProvAnt ? Number(rowProvAnt.total || 0) : 0;

      const gasto = rowHist && Number(rowHist.gastos) > 0
        ? Number(rowHist.gastos)
        : (somaDet > 0 ? somaDet : (mesEscolhido === mesAtualDef ? Number(DATA.despesas.gastoMes || 0) : 0));

      const base = colhidoAntCompleto > 0
        ? colhidoAntCompleto
        : (rowHist && Number(rowHist.entradas) > 0 ? Number(rowHist.entradas) : (mesEscolhido === mesAtualDef ? (gasto + Number(DATA.despesas.saldoMes || 0)) : 0));

      const sobra = Math.max(0, base - gasto);
      const pctGastoNum = base > 0 ? Math.min(100, (gasto / base) * 100) : 0;
      const pctGasto = base > 0 ? ((gasto / base) * 100).toFixed(1).replace(".", ",") : "0,0";
      const pctSobra = base > 0 ? ((sobra / base) * 100).toFixed(1).replace(".", ",") : "0,0";

      const sigCob = oculto + "|" + mesEscolhido + "|" + listaMesesCob.length + "|" + gasto.toFixed(2) + "|" + base.toFixed(2);
      if (cardCob.dataset.padraoSig !== sigCob) {
        cardCob.dataset.padraoSig = sigCob;
        cardCob.innerHTML = [
          "<div id='hdr-cob-gastos' style='display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;margin-bottom:6px;'>",
            "<h3 style='margin:0;font-size:12px !important;font-weight:800 !important;'>🛡️ COBERTURA DE GASTOS PELA RENDA PASSIVA</h3>",
            "<div id='ctrl-cob-gastos' style='display:inline-flex;align-items:center;gap:8px;'>",
              "<span style='background:rgba(245,158,11,0.16);color:#d97706;padding:2px 8px;border-radius:999px;font-size:11px;font-weight:700;'>" + pctGasto + "% Usado</span>",
            "</div>",
          "</div>",
          "<div style='width:100%;height:10px;border-radius:999px;background:rgba(148,163,184,0.16);overflow:hidden;display:flex;gap:3px;padding:1px;margin-bottom:8px;'>",
            "<div style='width:" + pctGastoNum.toFixed(2) + "%;height:100%;background:#f59e0b;border-radius:3px;'></div>",
            "<div style='width:" + Math.max(0, 100 - pctGastoNum).toFixed(2) + "%;height:100%;background:#10b981;border-radius:3px;'></div>",
          "</div>",
          "<div style='display:flex;flex-wrap:wrap;gap:8px 16px;align-items:center;'>",
            "<div style='display:inline-flex;align-items:center;gap:5px;font-size:11.5px;'>",
              "<span style='width:8px;height:8px;border-radius:50%;background:#f59e0b;flex-shrink:0;'></span>",
              "<span style='color:var(--text-muted);'>Gasto (" + formatarMesBonito_(mesEscolhido) + "):</span>",
              "<strong>" + fmtV(gasto) + "</strong>",
              "<span style='color:#f59e0b;font-weight:700;'>(" + pctGasto + "%)</span>",
            "</div>",
            "<div style='display:inline-flex;align-items:center;gap:5px;font-size:11.5px;'>",
              "<span style='width:8px;height:8px;border-radius:50%;background:#10b981;flex-shrink:0;'></span>",
              "<span style='color:var(--text-muted);'>Sobra Livre:</span>",
              "<strong>" + fmtV(sobra) + "</strong>",
              "<span style='color:#10b981;font-weight:700;'>(" + pctSobra + "%)</span>",
            "</div>",
            "<div style='display:inline-flex;align-items:center;gap:5px;font-size:11.5px;'>",
              "<span style='width:8px;height:8px;border-radius:50%;background:#0284c7;flex-shrink:0;'></span>",
              "<span style='color:var(--text-muted);'>Base (" + formatarMesBonito_(mesAntDoEscolhido) + "):</span>",
              "<strong>" + fmtV(base) + "</strong>",
            "</div>",
          "</div>"
        ].join("");

        const ctrlCob = document.getElementById("ctrl-cob-gastos");
        if (ctrlCob) {
          ctrlCob.appendChild(criarSeletorMesesBarra_(listaMesesCob, mesEscolhido, (novoMes) => {
            cardCob.dataset.mesCobAtivo = novoMes;
            cardCob.dataset.padraoSig = "";
            padronizarCardsBarrasVisao_();
          }));
        }
      }
    }
  }

  function atualizarDueloDuplo_() {
    if (typeof DATA === "undefined" || !DATA || !DATA.benchmarks) return;
    const bAcum = DATA.benchmarks;
    const ev = Array.isArray(DATA.evolucao) ? DATA.evolucao : [];
    const ant = ev.length >= 2 ? ev[ev.length - 2] : null;

    const mesCart = bAcum.carteiraMes !== undefined ? Number(bAcum.carteiraMes) : Number(bAcum.carteira || 0);
    const mesCdi = bAcum.cdiMes !== undefined ? Number(bAcum.cdiMes) : Number(bAcum.cdi || 0);
    const mesIfix = ant ? (((1 + Number(bAcum.ifix || 0)) / (1 + Number(ant.ifixPct || 0))) - 1) : Number(bAcum.ifix || 0);
    const mesIbov = ant ? (((1 + Number(bAcum.ibov || 0)) / (1 + Number(ant.ibovPct || 0))) - 1) : Number(bAcum.ibov || 0);

    const fmtP = v => {
      const n = Number(v || 0) * 100;
      const seta = n > 0 ? "<span class='seta-anim-up'>▲</span> +" : (n < 0 ? "<span class='seta-anim-down'>▼</span> " : "• ");
      const cor = n > 0 ? "#10b981" : (n < 0 ? "#f43f5e" : "#94a3b8");
      return "<span style='color:" + cor + ";font-weight:800;'>" + seta + n.toFixed(2).replace(".", ",") + "%</span>";
    };

    const tituloBench = Array.from(document.querySelectorAll("#sec-visao h3, #sec-visao .card-title")).find(el => /duelo de benchmarks/i.test(el.textContent || ""));
    const cardBench = tituloBench ? tituloBench.closest(".card") : null;
    if (!cardBench) return;

    let boxDuplo = document.getElementById("duelo-duplo-box");
    if (!boxDuplo) {
      Array.from(cardBench.children).forEach((ch, idx) => { if (idx > 0) ch.style.display = "none"; });
      boxDuplo = document.createElement("div");
      boxDuplo.id = "duelo-duplo-box";
      boxDuplo.style.cssText = "display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:12px;margin-top:8px;";
      cardBench.appendChild(boxDuplo);
    }

    const mesLabel = typeof getMesAtualStr === "function" ? getMesAtualStr() : "dez./26";
    boxDuplo.innerHTML = [
      "<div style='padding:12px 14px;border-radius:14px;background:rgba(148,163,184,0.07);border:1px solid var(--border);'>",
        "<div style='font-size:11px;font-weight:800;color:#10b981;margin-bottom:8px;letter-spacing:0.5px;'>📅 MÊS ATUAL (" + mesLabel.toUpperCase() + ")</div>",
        "<div style='display:grid;grid-template-columns:1fr 1fr;gap:6px 12px;font-size:12.5px;'>",
          "<div style='display:flex;justify-content:space-between;'><span>Sua Carteira:</span>" + fmtP(mesCart) + "</div>",
          "<div style='display:flex;justify-content:space-between;'><span>CDI:</span>" + fmtP(mesCdi) + "</div>",
          "<div style='display:flex;justify-content:space-between;'><span>IFIX:</span>" + fmtP(mesIfix) + "</div>",
          "<div style='display:flex;justify-content:space-between;'><span>Ibovespa:</span>" + fmtP(mesIbov) + "</div>",
        "</div>",
      "</div>",
      "<div style='padding:12px 14px;border-radius:14px;background:rgba(148,163,184,0.07);border:1px solid var(--border);'>",
        "<div style='font-size:11px;font-weight:800;color:#38bdf8;margin-bottom:8px;letter-spacing:0.5px;'>📈 SÉRIE HISTÓRICA (ACUMULADO)</div>",
        "<div style='display:grid;grid-template-columns:1fr 1fr;gap:6px 12px;font-size:12.5px;'>",
          "<div style='display:flex;justify-content:space-between;'><span>Sua Carteira:</span>" + fmtP(bAcum.carteira) + "</div>",
          "<div style='display:flex;justify-content:space-between;'><span>CDI:</span>" + fmtP(bAcum.cdi) + "</div>",
          "<div style='display:flex;justify-content:space-between;'><span>IFIX:</span>" + fmtP(bAcum.ifix) + "</div>",
          "<div style='display:flex;justify-content:space-between;'><span>Ibovespa:</span>" + fmtP(bAcum.ibov) + "</div>",
        "</div>",
      "</div>"
    ].join("");
  }

  function montarRadarIADireto_() {
    const secAna = document.getElementById("sec-analises");
    if (!secAna || typeof DATA === "undefined" || !DATA || !DATA.kpis) return;

    let cardRadar = document.getElementById("card-radar-ia-direto");
    if (!cardRadar) {
      cardRadar = document.createElement("div");
      cardRadar.id = "card-radar-ia-direto";
      cardRadar.className = "card";
      cardRadar.style.marginBottom = "14px";
      secAna.insertBefore(cardRadar, secAna.firstChild);
    } else if (secAna.firstElementChild !== cardRadar) {
      secAna.insertBefore(cardRadar, secAna.firstChild);
    }

    const pat = Math.max(1, Number(DATA.kpis.patrimonioAtual || 1));
    const rv = Array.isArray(DATA.ativosRV) ? DATA.ativosRV : [];
    const rf = Array.isArray(DATA.ativosRF) ? DATA.ativosRF : [];
    const oculto = document.body.classList.contains("privacy-on") || document.body.classList.contains("mx-privado");
    const fmtV = (v) => oculto ? "••••" : fmtBRL(v);

    // 1. Maior concentração individual
    const todos = [
      ...rv.map(a => ({ nome: a.ticker, val: Number(a.atual || 0), tipo: a.classe || "Bolsa" })),
      ...rf.map(r => ({ nome: (r.instituicao + " • " + r.produto), val: Number(r.atual || 0), tipo: r.classe || "Renda Fixa" }))
    ].filter(x => x.val > 0).sort((a, b) => b.val - a.val);

    const maior = todos[0] || { nome: "—", val: 0, tipo: "" };
    const pctMaior = (maior.val / pat) * 100;

    // 2. Concentração por instituição RF (alerta FGC > R$ 250k)
    const porBanco = {};
    rf.forEach(r => {
      const b = String(r.instituicao || "").trim();
      const v = Number(r.atual || 0);
      if (b && v > 0 && !/cripto/i.test(String(r.classe || ""))) {
        porBanco[b] = (porBanco[b] || 0) + v;
      }
    });
    const bancosOrd = Object.entries(porBanco).sort((a, b) => b[1] - a[1]);
    const topBanco = bancosOrd[0] || ["—", 0];

    // 3. Liquidez RF vs Bolsa
    const totRF = rf.filter(r => !/cripto/i.test(String(r.classe || ""))).reduce((s, r) => s + Number(r.atual || 0), 0);
    const pctRF = (totRF / pat) * 100;

    // 4. Alertas inteligentes automáticos
    const alertas = [];
    if (topBanco[1] > 200000) {
      alertas.push("⚠️ <strong>Teto FGC:</strong> " + topBanco[0] + " está com " + fmtV(topBanco[1]) + " (próximo ao limite de R$ 250 mil por CPF/instituição).");
    } else {
      alertas.push("✅ <strong>Proteção FGC:</strong> Maior concentração bancária é " + topBanco[0] + " (" + fmtV(topBanco[1]) + "), dentro da faixa segura.");
    }
    if (pctMaior > 15) {
      alertas.push("⚠️ <strong>Concentração de Ativo:</strong> " + maior.nome + " representa " + pctMaior.toFixed(1).replace(".", ",") + "% do patrimônio total.");
    } else {
      alertas.push("✅ <strong>Diversificação Saudável:</strong> Maior posição individual (" + maior.nome + ") ocupa " + pctMaior.toFixed(1).replace(".", ",") + "% da carteira.");
    }
    alertas.push("📊 <strong>Equilíbrio Macro:</strong> " + pctRF.toFixed(1).replace(".", ",") + "% em Renda Fixa (" + fmtV(totRF) + ") e " + (100 - pctRF).toFixed(1).replace(".", ",") + "% em Bolsa & Cripto.");

    const sig = oculto + "|" + pat.toFixed(0) + "|" + todos.length;
    if (cardRadar.dataset.sig === sig) return;
    cardRadar.dataset.sig = sig;

    cardRadar.innerHTML = [
      "<div style='display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px;'>",
        "<div>",
          "<h3 style='margin:0;font-size:13.5px !important;font-weight:800 !important;'>📡 RADAR IA & DIAGNÓSTICO DA CARTEIRA</h3>",
          "<span style='font-size:11.5px;color:var(--text-muted);'>Auditoria automática de risco FGC, concentração e liquidez em tempo real</span>",
        "</div>",
        "<button type='button' id='btn-copiar-prompt-radar' class='btn' style='height:32px !important;font-size:11.5px !important;background:#0284c7 !important;color:#fff !important;border:none !important;'>📋 Copiar Diagnóstico para IA</button>",
      "</div>",
      "<div style='display:grid;grid-template-columns:repeat(auto-fit,minmax(175px,1fr));gap:8px;margin-bottom:10px;'>",
        "<div style='padding:9px 12px;border-radius:10px;background:rgba(148,163,184,0.08);border:1px solid var(--border);'>",
          "<div style='font-size:10.5px;color:var(--text-muted);'>MAIOR ATIVO</div>",
          "<div style='font-size:13px;font-weight:800;margin-top:2px;'>" + maior.nome + "</div>",
          "<div style='font-size:11.5px;color:#0284c7;font-weight:700;'>" + fmtV(maior.val) + " (" + pctMaior.toFixed(1).replace(".", ",") + "%)</div>",
        "</div>",
        "<div style='padding:9px 12px;border-radius:10px;background:rgba(148,163,184,0.08);border:1px solid var(--border);'>",
          "<div style='font-size:10.5px;color:var(--text-muted);'>MAIOR BANCO (FGC)</div>",
          "<div style='font-size:13px;font-weight:800;margin-top:2px;'>" + topBanco[0] + "</div>",
          "<div style='font-size:11.5px;color:#10b981;font-weight:700;'>" + fmtV(topBanco[1]) + "</div>",
        "</div>",
        "<div style='padding:9px 12px;border-radius:10px;background:rgba(148,163,184,0.08);border:1px solid var(--border);'>",
          "<div style='font-size:10.5px;color:var(--text-muted);'>COLCHÃO RENDA FIXA</div>",
          "<div style='font-size:13px;font-weight:800;margin-top:2px;'>" + pctRF.toFixed(1).replace(".", ",") + "%</div>",
          "<div style='font-size:11.5px;color:var(--text-muted);font-weight:700;'>" + fmtV(totRF) + "</div>",
        "</div>",
      "</div>",
      "<div style='display:flex;flex-direction:column;gap:6px;font-size:12px;'>",
        alertas.map(a => "<div style='padding:7px 10px;border-radius:8px;background:rgba(148,163,184,0.06);'>" + a + "</div>").join(""),
      "</div>"
    ].join("");

    const btnCopy = document.getElementById("btn-copiar-prompt-radar");
    if (btnCopy) {
      btnCopy.onclick = () => {
        const resumo = [
          "Analise minha carteira atualizada do Central 360°:",
          "- Patrimônio Total: " + fmtBRL(pat),
          "- Renda Fixa: " + fmtBRL(totRF) + " (" + pctRF.toFixed(1) + "%)",
          "- Maior Banco (FGC): " + topBanco[0] + " com " + fmtBRL(topBanco[1]),
          "- Maior Posição Individual: " + maior.nome + " (" + fmtBRL(maior.val) + " - " + pctMaior.toFixed(1) + "%)",
          "- Bancos RF: " + bancosOrd.map(([b, v]) => b + ": " + fmtBRL(v)).join(" | "),
          "Me dê recomendações práticas de rebalanceamento, proteção FGC e otimização de dividendos."
        ].join("\n");
        if (navigator.clipboard) navigator.clipboard.writeText(resumo);
        if (typeof showToast === "function") showToast("📋 Diagnóstico copiado! Cole no Gemini.");
      };
    }
  }

    function renderizarBannerVencimentos_() {
    const secVisao = document.getElementById("sec-visao");
    if (!secVisao || typeof DATA === "undefined" || !DATA) return;

    const rf = Array.isArray(DATA.ativosRF) ? DATA.ativosRF : [];
    const alertas = rf.filter(r => {
      if (Number(r.atual || 0) <= 0) return false;
      const st = String(r.statusAlerta || "").trim().toUpperCase();
      return st === "VENCIDO" || st === "VENCE EM BREVE" || (r.diasParaVencer !== null && r.diasParaVencer !== undefined && Number(r.diasParaVencer) <= 15);
    });

    let banner = document.getElementById("banner-alerta-vencimento-rf");
    if (alertas.length === 0) {
      if (banner) banner.remove();
      return;
    }

    if (!banner) {
      banner = document.createElement("div");
      banner.id = "banner-alerta-vencimento-rf";
      banner.className = "card";
      secVisao.insertBefore(banner, secVisao.firstChild);
    }

    const temVencido = alertas.some(a => String(a.statusAlerta || "").toUpperCase() === "VENCIDO" || Number(a.diasParaVencer) < 0);
    const corBorda = temVencido ? "#f43f5e" : "#f59e0b";
    const corFundo = temVencido ? "rgba(244,63,94,0.08)" : "rgba(245,158,11,0.08)";
    const oculto = document.body.classList.contains("privacy-on") || document.body.classList.contains("mx-privado");

    const itensHtml = alertas.map(a => {
      const d = a.diasParaVencer !== null && a.diasParaVencer !== undefined ? Number(a.diasParaVencer) : null;
      const tag = (d !== null && d < 0) || String(a.statusAlerta || "").toUpperCase() === "VENCIDO"
        ? "<strong style='color:#f43f5e;'>VENCIDO (" + a.vencimento + ")</strong>"
        : "<strong style='color:#d97706;'>Vence em " + d + "d (" + a.vencimento + ")</strong>";
      return "<span>• <strong>" + a.instituicao + " (" + a.produto + ")</strong> — " + (oculto ? "••••" : fmtBRL(a.atual)) + " • " + tag + "</span>";
    }).join(" &nbsp; ");

    banner.style.cssText = "padding:10px 14px !important;margin-bottom:10px !important;border-radius:12px !important;border:1px solid " + corBorda + " !important;background:" + corFundo + " !important;";
    banner.innerHTML = [
      "<div style='display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;font-size:12px;'>",
        "<div style='display:flex;align-items:center;gap:8px;flex-wrap:wrap;'>",
          "<span style='font-size:15px;'>" + (temVencido ? "🚨" : "⏳") + "</span>",
          "<strong>ALERTA DE VENCIMENTO RF:</strong>",
          itensHtml,
        "</div>",
        "<button type='button' class='btn' onclick=\"var b=document.querySelector('.nav-item[data-nav=operar]');if(b)b.click();\" style='height:26px !important;padding:0 10px !important;font-size:11px !important;background:" + corBorda + " !important;color:#fff !important;border:none !important;'>⚡ Gerenciar</button>",
      "</div>"
    ].join("");
  }

  function loopLayoutClean_() {
    injetarCssCompacto_();
    reorganizarAbasEMenu_();
    atualizarCardsKpiVisao_();
    renderizarBannerVencimentos_();
    montarBarraAlocacaoPatrimonio_();
    padronizarCardsBarrasVisao_();
    atualizarDueloDuplo_();
    ativarMedidorArrastarGrafico_();
    montarRadarIADireto_();
  }
  
  function loopLayoutClean_() {
    injetarCssCompacto_();
    reorganizarAbasEMenu_();
    atualizarCardsKpiVisao_();
    montarBarraAlocacaoPatrimonio_();
    padronizarCardsBarrasVisao_();
    atualizarDueloDuplo_();
    ativarMedidorArrastarGrafico_();
    montarRadarIADireto_();
  }

  loopLayoutClean_();
  setInterval(loopLayoutClean_, 800);
})();


