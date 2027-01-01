(function () {
  function injetarCssMonexa_() {
    if (document.getElementById("style-monexa-ui")) return;
    const st = document.createElement("style");
    st.id = "style-monexa-ui";
    st.textContent = [
      ".mx-inv-toolbar { display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; margin-bottom:12px; }",
      ".mx-seg-group { display:inline-flex; background:rgba(148,163,184,0.14); border-radius:10px; padding:3px; gap:3px; }",
      ".mx-seg-btn { border:none; background:transparent; color:var(--text-muted); padding:6px 12px; border-radius:8px; font-size:11.5px; font-weight:700; cursor:pointer; transition:all 0.2s; }",
      ".mx-seg-btn.active { background:#0284c7; color:#ffffff; }",
      ".mx-acc-item { background:var(--card, var(--surface, #fff)); border:1px solid var(--border, rgba(148,163,184,0.28)); border-radius:14px; margin-bottom:10px; overflow:hidden; }",
      ".mx-acc-hdr { display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; padding:12px 16px; cursor:pointer; user-select:none; }",
      ".mx-acc-hdr:hover { background:rgba(148,163,184,0.06); }",
      ".mx-acc-left { display:flex; align-items:center; gap:8px; min-width:160px; }",
      ".mx-acc-dot { width:9px; height:9px; border-radius:50%; flex-shrink:0; }",
      ".mx-acc-metrics { display:flex; align-items:center; gap:18px; flex-wrap:wrap; font-size:12px; }",
      ".mx-acc-m-lbl { display:block; font-size:10px; color:var(--text-muted); font-weight:600; text-transform:none !important; }",
      ".mx-acc-body { padding:0 14px 14px; border-top:1px solid var(--border, rgba(148,163,184,0.18)); }",
      ".mx-cards-grid { display:grid; grid-template-columns:repeat(auto-fill, minmax(235px, 1fr)); gap:10px; padding-top:12px; }",
      ".mx-asset-card { background:rgba(148,163,184,0.06); border:1px solid var(--border, rgba(148,163,184,0.24)); border-radius:12px; padding:11px 13px; transition:transform 0.18s ease, border-color 0.18s ease; }",
      ".mx-asset-card:hover { transform:translateY(-2px); border-color:#38bdf8; }",
      ".mx-asset-top { display:flex; justify-content:space-between; align-items:flex-start; gap:6px; margin-bottom:4px; }",
      ".mx-asset-title { font-size:13px; font-weight:800; line-height:1.25; }",
      ".mx-asset-sub { font-size:11px; color:var(--text-muted); margin-bottom:8px; line-height:1.3; }",
      ".mx-asset-grid { display:grid; grid-template-columns:1fr 1fr; gap:5px 10px; font-size:11.5px; }",
      ".mx-asset-row { display:flex; justify-content:space-between; gap:4px; }",
      ".mx-asset-k { color:var(--text-muted); font-size:10.5px; }",
      ".mx-venc-pill { display:inline-block; padding:2px 7px; border-radius:999px; font-size:10px; font-weight:700; margin-top:4px; }"
    ].join("\n");
    document.head.appendChild(st);
  }

  function gerarBadgeVencimento_(r) {
    const st = String(r.statusAlerta || "").trim().toUpperCase();
    const dias = r.diasParaVencer;
    const venc = String(r.vencimento || "").trim();
    if (!st || st === "SEM VENCIMENTO" || venc.toLowerCase() === "indeterminado") return "";

    if (st === "VENCIDO" || (dias !== null && Number(dias) < 0)) {
      return "<span class='mx-venc-pill' style='background:rgba(244,63,94,0.16);color:#f43f5e;border:1px solid rgba(244,63,94,0.35);'>🚨 VENCIDO</span>";
    }
    if (st === "VENCE EM BREVE" || (dias !== null && Number(dias) <= 15)) {
      const txtD = dias !== null ? ("Vence em " + Number(dias) + "d") : "Vence em breve";
      return "<span class='mx-venc-pill' style='background:rgba(245,158,11,0.16);color:#d97706;border:1px solid rgba(245,158,11,0.35);'>⏳ " + txtD + "</span>";
    }
    const labelOk = dias !== null ? (venc + " • " + Number(dias) + "d") : venc;
    return "<span class='mx-venc-pill' style='background:rgba(16,185,129,0.12);color:#10b981;border:1px solid rgba(16,185,129,0.28);'>📅 " + labelOk + "</span>";
  }

  let modoVisao = "cards";
  let gruposAbertos = {};

  function garantirResetAoClicarMenu_() {
    const btnNavInv = document.querySelector('.nav-item[data-nav="investimentos"]');
    if (btnNavInv && !btnNavInv.dataset.mxResetHook) {
      btnNavInv.dataset.mxResetHook = "1";
      btnNavInv.addEventListener("click", () => {
        modoVisao = "cards";
        gruposAbertos = {};
        const root = document.getElementById("mx-investimentos-root");
        if (root) root.dataset.sig = "";
        renderizarInvestimentosMonexa_();
      });
    }
  }

  function ocultarElementosAntigos_() {
    const secInv = document.getElementById("sec-investimentos");
    if (!secInv) return;
    Array.from(secInv.children).forEach(el => {
      if (el.id === "mx-investimentos-root" || el.id === "card-fechamento-rf") return;
      if (el.style.display !== "none") el.style.display = "none";
    });
  }

  function renderizarInvestimentosMonexa_() {
    injetarCssMonexa_();
    garantirResetAoClicarMenu_();
    const secInv = document.getElementById("sec-investimentos");
    if (!secInv || typeof DATA === "undefined" || !DATA) return;

    const rv = Array.isArray(DATA.ativosRV) ? DATA.ativosRV : [];
    const rf = Array.isArray(DATA.ativosRF) ? DATA.ativosRF : [];
    const provAtivos = Array.isArray(DATA.proventosPorAtivo) ? DATA.proventosPorAtivo : [];
    const mapaProv12m = {};
    provAtivos.forEach(p => {
      const k = String(p.ticker || "").trim().toUpperCase();
      if (k) mapaProv12m[k] = Number(p.totalRecebido || 0);
    });

    const patTotal = Math.max(1, Number(DATA.kpis?.patrimonioAtual || 1));
    const oculto = document.body.classList.contains("privacy-on") || document.body.classList.contains("mx-privado");
    const fmtV = (v) => oculto ? "R$ ••••" : fmtBRL(v);

    const grupos = [
      { nome: "RENDA FIXA", cor: "#0284c7", itens: [] },
      { nome: "FIIs & FUNDOS", cor: "#10b981", itens: [] },
      { nome: "AÇÕES", cor: "#8b5cf6", itens: [] },
      { nome: "CRIPTO", cor: "#ea580c", itens: [] },
      { nome: "ETFs", cor: "#f59e0b", itens: [] }
    ];

    const aliasAntigos = {
      "COFRINHO DA VIRADA 1": "COFRINHO 130% CDI (A)",
      "COFRINHO DA VIRADA 2": "COFRINHO 130% CDI (B)",
      "COFRINHO LIBERDADE": "COFRINHO 120% CDI",
      "COFRINHO INVEST": "COFRINHO 115% CDI",
      "CONTA CORRENTE": "CONTA CORRENTE",
      "CONTA CORRENTE REMUNERADA": "CONTA CORRENTE REMUNERADA",
      "COFRINHO PICPAY": "COFRINHO PICPAY",
      "COFRINHO 140% CDI": "COFRINHO 140% CDI",
      "CAIXINHA 115% CDI": "CAIXINHA 115% CDI"
    };

    const listaRFAtiva = [];
    rf.forEach(r => {
      const atu = Number(r.atual || 0);
      const inv = Number(r.investido || 0);
      if (atu <= 0 && inv <= 0) return;
      const cls = String(r.classe || "").toLowerCase();
      const inst = String(r.instituicao || "Banco").trim();
      const prod = String(r.produto || "").trim();
      const prodUp = prod.toUpperCase();
      const taxa = String(r.taxa || "").trim();
      const apelidoLote = (inst.replace(/^Banco\s+/i, "").replace(/^Mercado Pago$/i, "MP") + " • " + prod).toUpperCase();
      const keyAntiga = aliasAntigos[prodUp] || "";
      const prov12 = mapaProv12m[apelidoLote] || mapaProv12m[prodUp] || (keyAntiga ? (mapaProv12m[keyAntiga] || 0) : 0);
      const dy12 = inv > 0 ? (prov12 / inv) * 100 : 0;
      const badgeVenc = gerarBadgeVencimento_(r);

      const cardObj = {
        titulo: inst,
        subtitulo: prod + (taxa && prod.toLowerCase().indexOf(taxa.toLowerCase()) === -1 ? " • " + taxa : ""),
        badgeVenc,
        instituicao: inst,
        produto: prod,
        taxa: taxa || r.classe || "RF",
        classe: r.classe || "Renda Fixa",
        investido: inv,
        atual: atu,
        lucro: (atu - inv) + prov12,
        varPct: inv > 0 ? (((atu - inv) / inv) * 100) : 0,
        prov12: prov12,
        dy12: dy12,
        ehRF: true
      };

      listaRFAtiva.push(cardObj);
      if (/cripto/.test(cls)) grupos[3].itens.push(cardObj);
      else grupos[0].itens.push(cardObj);
    });

    const listaRVAtiva = [];
    rv.forEach(a => {
      const atu = Number(a.atual || 0);
      const inv = Number(a.investido || 0);
      if (atu <= 0 && inv <= 0) return;
      const tk = String(a.ticker || "").toUpperCase();
      const cls = String(a.classe || "").toLowerCase();
      const prov12 = mapaProv12m[tk] || 0;
      const dy12 = inv > 0 ? (prov12 / inv) * 100 : 0;

      const cardObj = {
        titulo: tk,
        subtitulo: String(a.nome || a.setor || a.classe || ""),
        badgeVenc: "",
        classe: String(a.classe || ""),
        qtde: Number(a.qtde || 0),
        pm: Number(a.pm || 0),
        cotacao: Number(a.cotacao || 0),
        investido: inv,
        atual: atu,
        lucro: Number(a.retorno || ((atu - inv) + prov12)),
        varPct: inv > 0 ? (((atu - inv) / inv) * 100) : 0,
        prov12: prov12,
        dy12: dy12,
        ehRF: false
      };

      listaRVAtiva.push(cardObj);
      if (/cripto/.test(cls) || /qbtc11|hash11/.test(tk.toLowerCase())) grupos[3].itens.push(cardObj);
      else if (/fii|fiagro|infra|cetipado/.test(cls)) grupos[1].itens.push(cardObj);
      else if (/etf/.test(cls)) grupos[4].itens.push(cardObj);
      else grupos[2].itens.push(cardObj);
    });

    const gruposAtivos = grupos.filter(g => g.itens.length > 0);
    const totalAtivos = listaRVAtiva.length + listaRFAtiva.length;

    let root = document.getElementById("mx-investimentos-root");
    if (!root) {
      root = document.createElement("div");
      root.id = "mx-investimentos-root";
      secInv.insertBefore(root, secInv.firstChild);
    }

    ocultarElementosAntigos_();

    const sig = modoVisao + "|" + oculto + "|" + totalAtivos + "|" +
      gruposAtivos.map(g => g.nome + ":" + Boolean(gruposAbertos[g.nome]) + ":" + g.itens.reduce((s, x) => s + x.atual, 0).toFixed(0)).join("|");
    if (root.dataset.sig === sig) return;
    root.dataset.sig = sig;

    const toolbarHtml = [
      "<div class='mx-inv-toolbar'>",
        "<strong style='font-size:13.5px;'>MEUS ATIVOS (" + totalAtivos + ")</strong>",
        "<div style='display:flex;align-items:center;gap:8px;'>",
          "<div class='mx-seg-group'>",
            "<button type='button' id='mx-btn-modo-cards' class='mx-seg-btn " + (modoVisao === "cards" ? "active" : "") + "'>Cards</button>",
            "<button type='button' id='mx-btn-modo-tabela' class='mx-seg-btn " + (modoVisao === "tabela" ? "active" : "") + "'>Tabela</button>",
          "</div>",
          modoVisao === "cards" ? "<button type='button' id='mx-btn-abrir-todas' class='btn' style='height:32px !important;font-size:11px !important;background:rgba(148,163,184,0.14);color:var(--text);'>Abrir todas</button>" : "",
        "</div>",
      "</div>"
    ].join("");

    if (modoVisao === "tabela") {
      const totRV = listaRVAtiva.reduce((s, x) => s + x.atual, 0);
      const totRF = listaRFAtiva.reduce((s, x) => s + x.atual, 0);

      const tblRVHtml = [
        "<div class='card' style='margin-bottom:14px;'>",
          "<div style='display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;'>",
            "<h3 style='margin:0;font-size:13.5px;'>📈 BOLSA & CETIPADOS (" + listaRVAtiva.length + " ATIVOS)</h3>",
            "<span class='badge badge-blue'>Total: " + fmtV(totRV) + "</span>",
          "</div>",
          "<div class='table-wrap'><table><thead><tr>",
            "<th>Ativo</th><th>Classe</th><th>Qtde</th><th>PM</th><th>Cotação</th><th>Posição Atual</th><th>Var. %</th><th>% Cart.</th>",
          "</tr></thead><tbody>",
            listaRVAtiva.map(a => {
              const corV = a.varPct >= 0 ? "#10b981" : "#f43f5e";
              const pctC = ((a.atual / patTotal) * 100).toFixed(1).replace(".", ",") + "%";
              return [
                "<tr>",
                  "<td><strong>" + a.titulo + "</strong><div style='font-size:11px;color:var(--text-muted);'>" + a.subtitulo + "</div></td>",
                  "<td><span class='badge badge-green'>" + a.classe + "</span></td>",
                  "<td>" + a.qtde + "</td>",
                  "<td class='sensitive-val'>" + fmtV(a.pm) + "</td>",
                  "<td class='sensitive-val'>" + fmtV(a.cotacao) + "</td>",
                  "<td class='sensitive-val'><strong>" + fmtV(a.atual) + "</strong></td>",
                  "<td style='color:" + corV + ";font-weight:700;'>" + (a.varPct > 0 ? "+" : "") + a.varPct.toFixed(1).replace(".", ",") + "%</td>",
                  "<td>" + pctC + "</td>",
                "</tr>"
              ].join("");
            }).join(""),
          "</tbody></table></div>",
        "</div>"
      ].join("");

      const tblRFHtml = [
        "<div class='card'>",
          "<div style='display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;'>",
            "<h3 style='margin:0;font-size:13.5px;'>🏦 RENDA FIXA & CRIPTO EXTERNA (" + listaRFAtiva.length + " ATIVOS)</h3>",
            "<span class='badge badge-green'>Total: " + fmtV(totRF) + "</span>",
          "</div>",
          "<div class='table-wrap'><table><thead><tr>",
            "<th>Instituição</th><th>Produto / Vencimento</th><th>Taxa</th><th>Investido</th><th>Saldo Atual</th><th>% Cart.</th>",
          "</tr></thead><tbody>",
            listaRFAtiva.map(r => {
              const pctC = ((r.atual / patTotal) * 100).toFixed(1).replace(".", ",") + "%";
              return [
                "<tr>",
                  "<td><strong>" + r.instituicao + "</strong></td>",
                  "<td><div>" + r.produto + "</div>" + (r.badgeVenc ? ("<div>" + r.badgeVenc + "</div>") : "") + "</td>",
                  "<td><span class='badge badge-blue'>" + r.taxa + "</span></td>",
                  "<td class='sensitive-val'>" + fmtV(r.investido) + "</td>",
                  "<td class='sensitive-val'><strong>" + fmtV(r.atual) + "</strong></td>",
                  "<td>" + pctC + "</td>",
                "</tr>"
              ].join("");
            }).join(""),
          "</tbody></table></div>",
        "</div>"
      ].join("");

      root.innerHTML = toolbarHtml + tblRVHtml + tblRFHtml;
    } else {
      const accHtml = gruposAtivos.map(g => {
        const aberto = Boolean(gruposAbertos[g.nome]);
        const totAtual = g.itens.reduce((s, x) => s + x.atual, 0);
        const totInv = g.itens.reduce((s, x) => s + x.investido, 0);
        const totLucro = g.itens.reduce((s, x) => s + x.lucro, 0);
        const varPct = totInv > 0 ? (((totAtual - totInv) / totInv) * 100) : 0;
        const rentPct = totInv > 0 ? ((totLucro / totInv) * 100) : 0;
        const pctCart = (totAtual / patTotal) * 100;

        const cardsHtml = aberto ? ("<div class='mx-acc-body'><div class='mx-cards-grid'>" + g.itens.map(it => {
          const corVar = it.varPct > 0.01 ? "#10b981" : (it.varPct < -0.01 ? "#f43f5e" : "#94a3b8");
          const linhasInfo = it.ehRF
            ? [
                "<div class='mx-asset-row'><span class='mx-asset-k'>Aplicado</span><strong>" + fmtV(it.investido) + "</strong></div>",
                "<div class='mx-asset-row'><span class='mx-asset-k'>Atual</span><strong>" + fmtV(it.atual) + "</strong></div>",
                "<div class='mx-asset-row'><span class='mx-asset-k'>Prov. 12M</span><strong>" + fmtV(it.prov12) + "</strong></div>",
                "<div class='mx-asset-row'><span class='mx-asset-k'>DY 12M</span><strong>" + it.dy12.toFixed(2).replace(".", ",") + "%</strong></div>"
              ].join("")
            : [
                "<div class='mx-asset-row'><span class='mx-asset-k'>Qtd</span><strong>" + it.qtde + "</strong></div>",
                "<div class='mx-asset-row'><span class='mx-asset-k'>PM</span><strong>" + fmtV(it.pm) + "</strong></div>",
                "<div class='mx-asset-row'><span class='mx-asset-k'>Preço</span><strong>" + fmtV(it.cotacao) + "</strong></div>",
                "<div class='mx-asset-row'><span class='mx-asset-k'>Posição</span><strong>" + fmtV(it.atual) + "</strong></div>",
                "<div class='mx-asset-row'><span class='mx-asset-k'>Prov. 12M</span><strong>" + fmtV(it.prov12) + "</strong></div>",
                "<div class='mx-asset-row'><span class='mx-asset-k'>DY 12M</span><strong>" + it.dy12.toFixed(2).replace(".", ",") + "%</strong></div>"
              ].join("");

          return [
            "<div class='mx-asset-card'>",
              "<div class='mx-asset-top'>",
                "<span class='mx-asset-title'>" + it.titulo + "</span>",
                "<span style='color:" + corVar + ";font-weight:800;font-size:11.5px;white-space:nowrap;'>" + (it.varPct > 0 ? "+" : "") + it.varPct.toFixed(1).replace(".", ",") + "%</span>",
              "</div>",
              "<div class='mx-asset-sub'>" + it.subtitulo + (it.badgeVenc ? ("<br>" + it.badgeVenc) : "") + "</div>",
              "<div class='mx-asset-grid'>" + linhasInfo + "</div>",
            "</div>"
          ].join("");
        }).join("") + "</div></div>") : "";

        return [
          "<div class='mx-acc-item'>",
            "<div class='mx-acc-hdr' data-grupo='" + g.nome + "'>",
              "<div class='mx-acc-left'>",
                "<span class='mx-acc-dot' style='background:" + g.cor + ";'></span>",
                "<strong>" + g.nome + "</strong>",
              "</div>",
              "<div class='mx-acc-metrics'>",
                "<div><span class='mx-acc-m-lbl'>Ativos</span><strong>" + g.itens.length + "</strong></div>",
                "<div><span class='mx-acc-m-lbl'>Valor total</span><strong>" + fmtV(totAtual) + "</strong></div>",
                "<div><span class='mx-acc-m-lbl'>Variação</span><strong style='color:" + (varPct >= 0 ? "#10b981" : "#f43f5e") + ";'>" + (varPct >= 0 ? "+" : "") + varPct.toFixed(2).replace(".", ",") + "%</strong></div>",
                "<div><span class='mx-acc-m-lbl'>Rentabilidade</span><strong style='color:" + (rentPct >= 0 ? "#10b981" : "#f43f5e") + ";'>" + (rentPct >= 0 ? "+" : "") + rentPct.toFixed(2).replace(".", ",") + "%</strong></div>",
                "<div><span class='mx-acc-m-lbl'>% na carteira</span><strong>" + pctCart.toFixed(1).replace(".", ",") + "%</strong></div>",
                "<span style='font-size:12px;opacity:0.7;'>" + (aberto ? "▴" : "▾") + "</span>",
              "</div>",
            "</div>",
            cardsHtml,
          "</div>"
        ].join("");
      }).join("");

      root.innerHTML = toolbarHtml + accHtml;
    }

    const btnCards = document.getElementById("mx-btn-modo-cards");
    const btnTab = document.getElementById("mx-btn-modo-tabela");
    const btnTodas = document.getElementById("mx-btn-abrir-todas");

    if (btnCards) btnCards.onclick = () => { modoVisao = "cards"; root.dataset.sig = ""; renderizarInvestimentosMonexa_(); };
    if (btnTab) btnTab.onclick = () => { modoVisao = "tabela"; root.dataset.sig = ""; renderizarInvestimentosMonexa_(); };
    if (btnTodas) {
      const todosAbertos = gruposAtivos.every(g => gruposAbertos[g.nome]);
      btnTodas.textContent = todosAbertos ? "Fechar todas" : "Abrir todas";
      btnTodas.onclick = () => {
        gruposAtivos.forEach(g => { gruposAbertos[g.nome] = !todosAbertos; });
        root.dataset.sig = "";
        renderizarInvestimentosMonexa_();
      };
    }

    root.querySelectorAll(".mx-acc-hdr").forEach(hdr => {
      hdr.onclick = () => {
        const gNome = hdr.getAttribute("data-grupo");
        gruposAbertos[gNome] = !gruposAbertos[gNome];
        root.dataset.sig = "";
        renderizarInvestimentosMonexa_();
      };
    });
  }

  setInterval(renderizarInvestimentosMonexa_, 900);
})();
