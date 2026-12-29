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
        "@media (max-width: 767px) {",
        "  #sec-visao .grid-4 { display: grid !important; grid-template-columns: repeat(2, minmax(0, 1fr)) !important; gap: 10px !important; }",
        "  #sec-visao .grid-4 > .card:first-child { grid-column: 1 / -1 !important; text-align: center !important; }",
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
        "  margin: 0 0 6px 0 !important;",
        "}",
        "@media (min-width: 768px) {",
        "  #sec-visao .kpi-grid, #sec-visao .grid-4, #sec-visao > div:first-child { gap: 10px !important; margin-bottom: 10px !important; }",
        "  #sec-visao .kpi-lbl, #sec-visao .kpi-label { font-size: 11px !important; margin-bottom: 2px !important; }",
        "  #sec-visao .kpi-val, #sec-visao .kpi-value { font-size: 20px !important; line-height: 1.15 !important; margin: 2px 0 !important; }",
        "  #sec-visao .kpi-sub { font-size: 11px !important; margin-top: 2px !important; }",
        "  #grid-termometro { gap: 8px !important; }",
        "  .term-pill { padding: 7px 11px !important; }",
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

  function montarBarraAlocacaoPatrimonio_() {
    const secVisao = document.getElementById("sec-visao");
    const grid = secVisao ? secVisao.querySelector(".grid-4") : null;
    if (!secVisao || !grid || typeof DATA === "undefined" || !DATA) return;

    const rv = Array.isArray(DATA.ativosRV) ? DATA.ativosRV : [];
    const rf = Array.isArray(DATA.ativosRF) ? DATA.ativosRF : [];

    let valRF = 0;
    let valFIIsTodos = 0;
    let valAcoes = 0;
    let valEtfCriptoRico = 0;
    let valBtcBinance = 0;

    rv.forEach(a => {
      const v = Number(a.atual || 0);
      if (v <= 0) return;
      const tk = String(a.ticker || "").toUpperCase();
      const cls = String(a.classe || "").toLowerCase();
      if (/cripto|etf/.test(cls) || /qbtc|hash|bith|ethe/.test(tk.toLowerCase())) {
        valEtfCriptoRico += v;
      } else if (/fii|fiagro|infra|cetipado/.test(cls)) {
        valFIIsTodos += v;
      } else {
        valAcoes += v;
      }
    });

    rf.forEach(r => {
      const v = Number(r.atual || 0);
      if (v <= 0) return;
      const cls = String(r.classe || "").toLowerCase();
      if (/cripto/.test(cls)) {
        valBtcBinance += v;
      } else {
        valRF += v;
      }
    });

    const total = valRF + valFIIsTodos + valAcoes + valEtfCriptoRico + valBtcBinance;
    if (total <= 0) return;

    const oculto = document.body.classList.contains("privacy-on") || document.body.classList.contains("mx-privado");
    const fmtV = (v) => oculto ? "••••" : ("R$ " + Number(v || 0).toLocaleString("pt-BR", { minimumFractionDigits: 0, maximumFractionDigits: 0 }));

    // Ordena do MAIOR para o MENOR
    const blocos = [
      { nome: "Renda Fixa", val: valRF, cor: "#0284c7" },
      { nome: "FIIs & Fundos", val: valFIIsTodos, cor: "#10b981" },
      { nome: "Ações", val: valAcoes, cor: "#8b5cf6" },
      { nome: "Bitcoin (Binance)", val: valBtcBinance, cor: "#ea580c" },
      { nome: "ETF Cripto (Rico)", val: valEtfCriptoRico, cor: "#f59e0b" }
    ].filter(b => b.val > 0).sort((a, b) => b.val - a.val);

    let cardAloc = document.getElementById("card-barra-alocacao-visao");
    if (!cardAloc) {
      cardAloc = document.createElement("div");
      cardAloc.id = "card-barra-alocacao-visao";
      cardAloc.className = "card";
      grid.insertAdjacentElement("afterend", cardAloc);
    }

    const sig = oculto + "|" + blocos.map(b => b.nome + ":" + b.val.toFixed(0)).join("|");
    if (cardAloc.dataset.sig === sig) return;
    cardAloc.dataset.sig = sig;

    const segsHtml = blocos.map(b => {
      const pct = (b.val / total) * 100;
      return "<div title='" + b.nome + ": " + pct.toFixed(1) + "%' style='width:" + pct.toFixed(2) + "%;height:100%;background:" + b.cor + ";border-radius:3px;transition:width 0.4s ease;'></div>";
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
      "<div style='display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;'>",
        "<h3 style='margin:0;font-size:12px !important;font-weight:800 !important;'>📊 DISTRIBUIÇÃO DO PATRIMÔNIO POR CLASSE</h3>",
        "<span style='font-size:11px;color:var(--text-muted);'>Maior → Menor</span>",
      "</div>",
      "<div style='width:100%;height:10px;border-radius:999px;background:rgba(148,163,184,0.16);overflow:hidden;display:flex;gap:3px;padding:1px;margin-bottom:8px;'>",
        segsHtml,
      "</div>",
      "<div style='display:flex;flex-wrap:wrap;gap:8px 16px;align-items:center;'>",
        legHtml,
      "</div>"
    ].join("");
  }

  function padronizarCardsBarrasVisao_() {
    const secVisao = document.getElementById("sec-visao");
    if (!secVisao || typeof DATA === "undefined" || !DATA) return;

    const oculto = document.body.classList.contains("privacy-on") || document.body.classList.contains("mx-privado");
    const fmtV = (v) => oculto ? "••••" : fmtBRL(v);

    // 1. Garante a 3ª barra: ORIGEM DA RENDA & PROVENTOS NO MÊS (idêntica às outras 2)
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

      const mesAtual = typeof getMesAtualStr === "function" ? getMesAtualStr() : "dez./26";
      const itemMes = DATA.matrizProv.find(m => String(m.mes || "").replace(".", "").toLowerCase() === mesAtual.replace(".", "").toLowerCase()) || { fiis: 0, acoes: 0, rf: 0, extra: 0, total: 0 };

      const partes = [
        { nome: "FIIs & Fundos", val: Number(itemMes.fiis || 0), cor: "#10b981" },
        { nome: "Ações", val: Number(itemMes.acoes || 0), cor: "#8b5cf6" },
        { nome: "Renda Fixa", val: Number(itemMes.rf || 0), cor: "#0284c7" },
        { nome: "Renda Extra", val: Number(itemMes.extra || 0), cor: "#f59e0b" }
      ].filter(p => p.val > 0);

      const totProv = partes.reduce((s, p) => s + p.val, 0);
      const sigOrig = oculto + "|" + mesAtual + "|" + partes.map(p => p.nome + ":" + p.val.toFixed(2)).join("|");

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
          : "<span style='font-size:11.5px;color:var(--text-muted);'>Sem rendimentos lançados no mês.</span>";

        cardOrigem.innerHTML = [
          "<div style='display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;'>",
            "<h3 style='margin:0;font-size:12px !important;font-weight:800 !important;'>💰 ORIGEM DA RENDA & PROVENTOS NO MÊS</h3>",
            "<span style='font-size:11px;font-weight:700;color:#10b981;'>Total: " + fmtV(totProv) + "</span>",
          "</div>",
          "<div style='width:100%;height:10px;border-radius:999px;background:rgba(148,163,184,0.16);overflow:hidden;display:flex;gap:3px;padding:1px;margin-bottom:8px;'>",
            segsHtml,
          "</div>",
          "<div style='display:flex;flex-wrap:wrap;gap:8px 16px;align-items:center;'>",
            legHtml,
          "</div>"
        ].join("");
      }
    }

    // 2. Padroniza e faz funcionar o seletor de mês em COBERTURA DE GASTOS PELA RENDA PASSIVA
    secVisao.querySelectorAll(".card").forEach(card => {
      if (card.id === "card-kpi-hoje") return;
      const txt = card.textContent || "";

      if (card.id === "card-barra-alocacao-visao" || card.id === "card-barra-origem-renda" || /cobertura de gastos/i.test(txt)) {
        card.style.padding = "10px 14px";
        card.style.marginBottom = "10px";

        const hdr = card.firstElementChild;
        if (hdr) {
          const tituloEl = hdr.querySelector("h3, h4, strong, span, div") || hdr;
          tituloEl.style.fontFamily = "'Plus Jakarta Sans', sans-serif";
          tituloEl.style.fontSize = "12px";
          tituloEl.style.fontWeight = "800";
          tituloEl.style.textTransform = "uppercase";
          tituloEl.style.letterSpacing = "0.02em";
          tituloEl.style.color = "var(--text, #0f172a)";
          tituloEl.style.margin = "0";
        }

               if (/cobertura de gastos/i.test(txt) && DATA.despesas) {
          const normMes = (s) => {
            const raw = String(s || "").trim().toLowerCase().replace(/\./g, "");
            const mIso = raw.match(/^(\d{4})-(\d{2})/);
            if (mIso) {
              const mm = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
              return (mm[Number(mIso[2]) - 1] || "") + "/" + mIso[1].slice(-2);
            }
            return raw;
          };

          const mesAtualDef = normMes(typeof getMesAtualStr === "function" ? getMesAtualStr() : "dez/26");
          const mesEscolhido = card.dataset.mesCobAtivo || mesAtualDef;

          const btnsMes = Array.from(card.querySelectorAll("button")).filter(b => /^[a-z]{3}\.?\/\d{2}$/i.test((b.textContent || "").trim()));
          btnsMes.forEach(b => {
            const mBtn = normMes(b.textContent);
            const ativo = mBtn === mesEscolhido;
            b.style.background = ativo ? "#0284c7" : "rgba(148,163,184,0.16)";
            b.style.color = ativo ? "#ffffff" : "var(--text)";
            b.style.fontWeight = "700";

            if (!b.dataset.cobHook) {
              b.dataset.cobHook = "1";
              b.onclick = function (ev) {
                ev.preventDefault();
                ev.stopPropagation();
                card.dataset.mesCobAtivo = mBtn;
                padronizarCardsBarrasVisao_();
              };
            }
          });

          const hist = Array.isArray(DATA.despesas.historico) ? DATA.despesas.historico : [];
          const rowHist = hist.find(h => normMes(h.mes) === mesEscolhido);

          // Busca também nos detalhes de despesas e na matriz de proventos caso o histórico mensal não tenha a linha
          const detDesp = Array.isArray(DATA.detalhesDespesas) ? DATA.detalhesDespesas : [];
          const somaDet = detDesp.filter(d => normMes(d.mesRef) === mesEscolhido).reduce((s, d) => s + Number(d.valor || 0), 0);

          const matProv = Array.isArray(DATA.matrizProv) ? DATA.matrizProv : [];
          const rowProv = matProv.find(m => normMes(m.mes) === mesEscolhido);
          const entrProv = rowProv ? Number(rowProv.total || 0) : 0;

          const gasto = rowHist && Number(rowHist.gastos) > 0
            ? Number(rowHist.gastos)
            : (somaDet > 0 ? somaDet : (mesEscolhido === mesAtualDef ? Number(DATA.despesas.gastoMes || 0) : 0));

          const base = rowHist && Number(rowHist.entradas) > 0
            ? Number(rowHist.entradas)
            : (entrProv > 0 ? entrProv : (mesEscolhido === mesAtualDef ? (gasto + Number(DATA.despesas.saldoMes || 0)) : 0));

          const sobra = Math.max(0, base - gasto);
          const pctGastoNum = base > 0 ? Math.min(100, (gasto / base) * 100) : 0;
          const pctGasto = base > 0 ? ((gasto / base) * 100).toFixed(1).replace(".", ",") : "0,0";
          const pctSobra = base > 0 ? ((sobra / base) * 100).toFixed(1).replace(".", ",") : "0,0";

          const pillUsado = Array.from(card.querySelectorAll("span")).find(s => /%\s*usado/i.test(s.textContent || ""));
          if (pillUsado) pillUsado.textContent = pctGasto + "% Usado";

          const divs = Array.from(card.children);
          const trilha = divs[1];
          if (trilha && trilha !== hdr) {
            trilha.style.cssText = "width:100%;height:10px;border-radius:999px;background:rgba(148,163,184,0.16);overflow:hidden;display:flex;gap:3px;padding:1px;margin:6px 0 8px;";
            trilha.innerHTML = [
              "<div style='width:" + pctGastoNum.toFixed(2) + "%;height:100%;background:#f59e0b;border-radius:3px;transition:width 0.35s ease;'></div>",
              "<div style='width:" + Math.max(0, 100 - pctGastoNum).toFixed(2) + "%;height:100%;background:#10b981;border-radius:3px;transition:width 0.35s ease;'></div>"
            ].join("");
          }

          const labelMes = btnsMes.find(b => normMes(b.textContent) === mesEscolhido)?.textContent.trim() || mesEscolhido;
          const rodape = divs[divs.length - 1];
          if (rodape && rodape !== hdr && rodape !== trilha) {
            const sig = oculto + ":" + mesEscolhido + ":" + gasto.toFixed(2) + ":" + base.toFixed(2);
            if (rodape.dataset.padraoSig !== sig) {
              rodape.dataset.padraoSig = sig;
              rodape.style.cssText = "display:flex;flex-wrap:wrap;gap:8px 16px;align-items:center;margin-top:6px;";
              rodape.innerHTML = [
                "<div style='display:inline-flex;align-items:center;gap:5px;font-size:11.5px;'>",
                  "<span style='width:8px;height:8px;border-radius:50%;background:#f59e0b;flex-shrink:0;'></span>",
                  "<span style='color:var(--text-muted);'>Gasto (" + labelMes + "):</span>",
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
                  "<span style='color:var(--text-muted);'>Base Total:</span>",
                  "<strong>" + fmtV(base) + "</strong>",
                "</div>"
              ].join("");
            }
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
      btnOp.onclick = function () { if (typeof nav === "function") nav("operar", btnOp); };
      refBtnInv.insertAdjacentElement("afterend", btnOp);
    }

    let secOp = document.getElementById("sec-operar");
    if (!secOp) {
      secOp = document.createElement("section");
      secOp.id = "sec-operar";
      secOp.className = "section";
      mainArea.appendChild(secOp);
    }

    // Ordem intuitiva na aba Operar & Fechar:
    // 1º: Fechamento da Conta / Renda Fixa (topo)
    // 2º: Registrar Ordem Compra/Venda (meio)
    // 3º: Histórico de Encerrados + Importar Nota em Lote (embaixo)
    const cardFech = document.getElementById("card-fechamento-rf");
    if (cardFech && secOp.firstElementChild !== cardFech) {
      secOp.insertBefore(cardFech, secOp.firstChild);
    }

    const inpOrdem = document.getElementById("ord-ticker");
    const cardOrdem = inpOrdem ? inpOrdem.closest(".card") : null;
    if (cardOrdem && cardFech && cardFech.nextElementSibling !== cardOrdem) {
      cardFech.insertAdjacentElement("afterend", cardOrdem);
    }

    const cardNota = document.getElementById("card-nota-lote");
    if (cardNota && secOp.lastElementChild !== cardNota) {
      secOp.appendChild(cardNota);
    }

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

  function atualizarCardsKpiVisao_() {
    if (typeof DATA === "undefined" || !DATA || !DATA.kpis) return;
    const oculto = document.body.classList.contains("privacy-on") || document.body.classList.contains("mx-privado");

    const grid = document.querySelector("#sec-visao .grid-4");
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
      const setaPeqDia = posDia
        ? "<span class='seta-anim-up'>▲</span> "
        : (negDia ? "<span class='seta-anim-down'>▼</span> " : "");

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
    const setaPeqMes = negMes
      ? "<span class='seta-anim-down'>▼</span> "
      : (posMes ? "<span class='seta-anim-up'>▲</span> " : "");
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

  function loopLayoutClean_() {
    injetarCssCompacto_();
    reorganizarAbasEMenu_();
    atualizarCardsKpiVisao_();
    montarBarraAlocacaoPatrimonio_();
    padronizarCardsBarrasVisao_();
    atualizarDueloDuplo_();
  }

  loopLayoutClean_();
  setInterval(loopLayoutClean_, 800);
})();

