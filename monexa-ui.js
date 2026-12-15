(function () {
  const COR_CLASSE = {
    "Ação": "#10b981",
    "FII": "#06b6d4",
    "Fiagro": "#06b6d4",
    "FI-Infra": "#06b6d4",
    "Cetipado": "#38bdf8",
    "Renda Fixa": "#f59e0b",
    "Tesouro Direto": "#f59e0b",
    "Cripto": "#8b5cf6"
  };

  let modoVista = window.innerWidth < 820 ? "cards" : "tabela";
  let ultimoHash = "";
  let classeAberta = "";
  let todasAbertas = false;

  function corDaClasse_(cls) {
    const s = String(cls || "");
    if (/ação|acao/i.test(s)) return COR_CLASSE["Ação"];
    if (/fii|fiagro|infra/i.test(s)) return COR_CLASSE["FII"];
    if (/cetipado/i.test(s)) return COR_CLASSE["Cetipado"];
    if (/cripto/i.test(s)) return COR_CLASSE["Cripto"];
    return COR_CLASSE["Renda Fixa"];
  }

  function injetarCssMonexa_() {
    if (document.getElementById("style-monexa-ui")) return;
    const st = document.createElement("style");
    st.id = "style-monexa-ui";
    st.textContent = [
      ".mx-bar { display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:10px; }",
      ".mx-switch { display:inline-flex; gap:4px; padding:3px; border-radius:10px; background:rgba(148,163,184,0.16); }",
      ".mx-switch button { border:none; background:transparent; color:var(--text, #0f172a); opacity:0.75; padding:5px 11px; border-radius:8px; font-size:11.5px; font-weight:700; cursor:pointer; }",
      ".mx-switch button.ativo { background:#10b981; color:#052e16; opacity:1; }",
      ".mx-grupo { margin-bottom:10px; }",
      ".mx-grupo-hdr { position:relative; overflow:hidden; display:grid; grid-template-columns:minmax(135px,1.4fr) 64px minmax(110px,1fr) 92px 104px 92px 32px; align-items:center; gap:8px; padding:11px 14px; border-radius:12px; background:var(--card, var(--surface, #ffffff)); color:var(--text, #0f172a); border:1px solid var(--border, rgba(148,163,184,0.28)); box-shadow:0 2px 8px rgba(15,23,42,0.05); margin-bottom:8px; cursor:pointer; }",
      ".mx-col-lbl { display:block; font-size:10px; font-weight:600; color:var(--muted, var(--text-muted, #64748b)); text-transform:none !important; margin-bottom:2px; }",
      ".mx-col-val { font-size:12.5px; font-weight:700; }",
      ".mx-chev { width:26px; height:26px; border-radius:50%; background:rgba(148,163,184,0.16); display:inline-flex; align-items:center; justify-content:center; font-size:12px; }",
      ".mx-grupo-peso { position:absolute; left:0; bottom:0; height:2px; opacity:0.85; }",
      ".mx-btn-todas { border:1px solid var(--border, rgba(148,163,184,0.35)); background:var(--card, var(--surface, #ffffff)); color:var(--text, #0f172a); padding:5px 11px; border-radius:8px; font-size:11.5px; font-weight:700; cursor:pointer; }",
      "@media (max-width: 760px) { .mx-grupo-hdr { grid-template-columns:repeat(3, minmax(0, 1fr)); } }",
      ".mx-grid { display:grid; grid-template-columns:repeat(auto-fill,minmax(215px,1fr)); gap:8px; margin-bottom:8px; }",
      ".mx-card { background:var(--card, var(--surface, #ffffff)); color:var(--text, #0f172a); border:1px solid var(--border, rgba(148,163,184,0.28)); border-top:2.5px solid #06b6d4; border-radius:12px; padding:9px 11px; }",
      ".mx-top { display:flex; justify-content:space-between; align-items:flex-start; gap:6px; margin-bottom:6px; }",
      ".mx-badge { display:inline-block; font-size:9.5px; padding:1px 6px; border-radius:999px; background:rgba(56,189,248,0.14); color:#0284c7; }",
      ".mx-rows { display:grid; grid-template-columns:1fr 1fr; gap:2px 8px; font-size:11px; margin-bottom:4px; }",
      ".mx-rows div { display:flex; justify-content:space-between; gap:4px; }",
      ".mx-rows span { color:var(--muted, var(--text-muted, #64748b)); }",
      ".mx-selo { font-size:10.5px; padding:4px 7px; border-radius:7px; margin-top:4px; background:rgba(148,163,184,0.12); }",
      ".mx-selo.comprar { background:rgba(16,185,129,0.14); color:#059669; }",
      ".mx-selo.aguardar { background:rgba(245,158,11,0.14); color:#d97706; }",
      "body.mx-privado canvas { pointer-events:none !important; }"
    ].join("\n");
    document.head.appendChild(st);
  }

  function sincronizarPrivacidadeCanvas_() {
    const btnPriv = Array.from(document.querySelectorAll("button")).find(b => /ocultar|mostrar/i.test(b.textContent || ""));
    const oculto = btnPriv ? /mostrar/i.test(btnPriv.textContent || "") : false;
    document.body.classList.toggle("mx-privado", oculto);
  }

  function mapaProventos12M_() {
    const mapa = {};
    const limite = new Date();
    limite.setFullYear(limite.getFullYear() - 1);
    const lista = (typeof DATA !== "undefined" && DATA && Array.isArray(DATA.proventosPorAtivo)) ? DATA.proventosPorAtivo : new Array();
    lista.forEach(p => {
      const tk = String(p.ticker || "").trim().toUpperCase();
      if (!tk) return;
      let soma = 0;
      (Array.isArray(p.historico) ? p.historico : new Array()).forEach(h => {
        const pt = String(h.data || "").split("/");
        if (pt.length === 3) {
          const dt = new Date(Number(pt.at(2)), Number(pt.at(1)) - 1, Number(pt.at(0)));
          if (!isNaN(dt.getTime()) && dt >= limite) soma += Number(h.valor || 0);
        } else {
          soma += Number(h.valor || 0);
        }
      });
      mapa[tk] = soma;
    });
    return mapa;
  }

  function buscarProvAtivo_(mapa, nome) {
    const alvo = String(nome || "").trim().toUpperCase();
    if (!alvo) return 0;
    if (mapa[alvo]) return mapa[alvo];
    const chave = Object.keys(mapa).find(k => alvo.includes(k) || k.includes(alvo));
    return chave ? mapa[chave] : 0;
  }

  function aplicarVisibilidadeTabelas_(secInv, wrapCards) {
    Array.from(secInv.children).forEach(el => {
      if (el.id === "mx-barra-vista" || el.id === "mx-cards-wrap" || el.id === "rel-barra-export") return;
      if (el.querySelector && el.querySelector("table")) {
        el.style.display = modoVista === "tabela" ? "" : "none";
      }
    });
    wrapCards.style.display = modoVista === "cards" ? "block" : "none";
  }
  function montarCardsAtivos_() {
    const secInv = document.getElementById("sec-investimentos");
    if (!secInv || typeof DATA === "undefined" || !DATA) return;

    const antigoDesvio = document.getElementById("mx-desvio-card");
    if (antigoDesvio) antigoDesvio.remove();

    let barra = document.getElementById("mx-barra-vista");
    if (!barra) {
      barra = document.createElement("div");
      barra.id = "mx-barra-vista";
      barra.className = "mx-bar";
      barra.innerHTML = [
        "<strong id='mx-titulo-ativos' style='font-size:14px;'>Meus Ativos</strong>",
        "<div style='display:inline-flex;align-items:center;gap:6px;flex-wrap:wrap;'>",
          "<div class='mx-switch'>",
            "<button type='button' id='mx-btn-cards'>Cards</button>",
            "<button type='button' id='mx-btn-tabela'>Tabela</button>",
          "</div>",
          "<button type='button' id='mx-btn-todas' class='mx-btn-todas'>Abrir todas</button>",
        "</div>"
      ].join("");
      secInv.insertBefore(barra, secInv.firstChild);

      document.getElementById("mx-btn-cards").onclick = function () {
        modoVista = "cards";
        ultimoHash = "";
        montarCardsAtivos_();
      };
      document.getElementById("mx-btn-tabela").onclick = function () {
        modoVista = "tabela";
        ultimoHash = "";
        montarCardsAtivos_();
      };
      document.getElementById("mx-btn-todas").onclick = function () {
        todasAbertas = !todasAbertas;
        if (todasAbertas) classeAberta = "";
        this.textContent = todasAbertas ? "Recolher todas" : "Abrir todas";
        ultimoHash = "";
        montarCardsAtivos_();
      };
    }

    let wrap = document.getElementById("mx-cards-wrap");
    if (!wrap) {
      wrap = document.createElement("div");
      wrap.id = "mx-cards-wrap";
      barra.insertAdjacentElement("afterend", wrap);
    }

    document.getElementById("mx-btn-cards").className = modoVista === "cards" ? "ativo" : "";
    document.getElementById("mx-btn-tabela").className = modoVista === "tabela" ? "ativo" : "";
    aplicarVisibilidadeTabelas_(secInv, wrap);
    if (modoVista !== "cards") return;

    const chkZer = document.getElementById("chk-mostrar-zeradas");
    const mostrarZer = chkZer ? chkZer.checked : false;
    const listaRV = Array.isArray(DATA.ativosRV) ? DATA.ativosRV : new Array();
    const listaRF = Array.isArray(DATA.ativosRF) ? DATA.ativosRF : new Array();

    const hash = listaRV.length + ":" + listaRF.length + ":" + mostrarZer + ":" + Number((DATA.kpis && DATA.kpis.patrimonioAtual) || 0).toFixed(0);
    if (hash === ultimoHash && wrap.innerHTML) return;
    ultimoHash = hash;

    const provMap = mapaProventos12M_();
    const grupos = {};
    let totalGeral = 0;

    listaRV.forEach(a => {
      const atual = Number(a.atual || 0);
      if (atual <= 0 && !mostrarZer) return;
      const cls = String(a.classe || "Outros").trim();
      if (!grupos[cls]) grupos[cls] = { total: 0, itens: new Array() };
      grupos[cls].total += atual;
      totalGeral += atual;
      grupos[cls].itens.push({
        titulo: a.ticker,
        sub: cls,
        qtd: Number(a.qtde || 0),
        pm: Number(a.pm || 0),
        preco: Number(a.cotacao || 0),
        inv: Number(a.investido || 0),
        atual,
        prov12m: buscarProvAtivo_(provMap, a.ticker),
        pesoAtual: Number(a.pesoAtual || 0),
        pesoAlvo: Number(a.pesoAlvo || 0),
        isRF: false
      });
    });

    listaRF.forEach(r => {
      const atual = Number(r.atual || 0);
      if (atual <= 0 && !mostrarZer) return;
      const cls = String(r.classe || "Renda Fixa").trim();
      if (!grupos[cls]) grupos[cls] = { total: 0, itens: new Array() };
      grupos[cls].total += atual;
      totalGeral += atual;
      grupos[cls].itens.push({
        titulo: r.produto || r.instituicao,
        sub: r.taxa || r.instituicao || cls,
        qtd: 0,
        pm: 0,
        preco: 0,
        inv: Number(r.investido || 0),
        atual,
        prov12m: buscarProvAtivo_(provMap, r.produto || r.instituicao),
        pesoAtual: 0,
        pesoAlvo: 0,
        isRF: true
      });
    });

    const base = Math.max(0.01, totalGeral);
    const totalQtd = Object.values(grupos).reduce((s, g) => s + g.itens.length, 0);
    const elTit = document.getElementById("mx-titulo-ativos");
    if (elTit) elTit.textContent = "Meus Ativos (" + totalQtd + ")";

    const classesOrdenadas = Object.keys(grupos).sort((a, b) => grupos[b].total - grupos[a].total);
    wrap.innerHTML = classesOrdenadas.map(cls => {
      const g = grupos[cls];
      const cor = corDaClasse_(cls);
      const pctGrupo = ((g.total / base) * 100).toFixed(1).replace(".", ",");
      g.itens.sort((a, b) => Number(b.inv || 0) - Number(a.inv || 0));

      const cardsHtml = g.itens.map(it => {
        const ret = it.inv > 0 ? ((it.atual - it.inv) / it.inv) * 100 : 0;
        const corRet = ret >= 0 ? "#10b981" : "#f43f5e";
        const sinalRet = (ret >= 0 ? "+" : "") + ret.toFixed(1).replace(".", ",") + "%";
        const dy12m = it.inv > 0 ? ((it.prov12m / it.inv) * 100).toFixed(2).replace(".", ",") + "%" : "0,00%";

        let seloHtml = "";
        if (!it.isRF && it.pesoAlvo > 0) {
          const difVal = (it.pesoAlvo - it.pesoAtual) * base;
          seloHtml = difVal > 20
            ? "<div class='mx-selo comprar'>+ Aportar ~" + fmtBRL(difVal) + "</div>"
            : "<div class='mx-selo aguardar'>⏸ Aguardar (acima do alvo)</div>";
        }

        const linhas = it.isRF
          ? "<div><span>Aplicado</span><strong class='sensitive-val'>" + fmtBRL(it.inv) + "</strong></div>" +
            "<div><span>Atual</span><strong class='sensitive-val'>" + fmtBRL(it.atual) + "</strong></div>" +
            "<div><span>Prov. 12M</span><strong class='sensitive-val'>" + fmtBRL(it.prov12m) + "</strong></div>" +
            "<div><span>DY 12M</span><strong>" + dy12m + "</strong></div>"
          : "<div><span>Qtd</span><strong>" + it.qtd + "</strong></div>" +
            "<div><span>PM</span><strong class='sensitive-val'>" + fmtBRL(it.pm) + "</strong></div>" +
            "<div><span>Preço</span><strong class='sensitive-val'>" + fmtBRL(it.preco) + "</strong></div>" +
            "<div><span>Posição</span><strong class='sensitive-val'>" + fmtBRL(it.atual) + "</strong></div>" +
            "<div><span>Prov. 12M</span><strong class='sensitive-val'>" + fmtBRL(it.prov12m) + "</strong></div>" +
            "<div><span>DY 12M</span><strong>" + dy12m + "</strong></div>";

        return "<div class='mx-card' style='border-top-color:" + cor + ";'>" +
          "<div class='mx-top'><div><strong>" + it.titulo + "</strong> <span class='mx-badge'>" + it.sub + "</span></div>" +
          "<strong style='color:" + corRet + ";font-size:12px;'>" + sinalRet + "</strong></div>" +
          "<div class='mx-rows'>" + linhas + "</div>" +
          seloHtml + "</div>";
      }).join("");

      const invGrupo = g.itens.reduce((s, x) => s + Number(x.inv || 0), 0);
      const provGrupo = g.itens.reduce((s, x) => s + Number(x.prov12m || 0), 0);
      const varGrupo = invGrupo > 0 ? ((g.total - invGrupo) / invGrupo) * 100 : 0;
      const rentGrupo = invGrupo > 0 ? ((g.total + provGrupo - invGrupo) / invGrupo) * 100 : 0;
      const corVar = varGrupo >= 0 ? "#10b981" : "#f43f5e";
      const corRent = rentGrupo >= 0 ? "#10b981" : "#f43f5e";
      const txtVar = (varGrupo >= 0 ? "+" : "") + varGrupo.toFixed(2).replace(".", ",") + "% " + (varGrupo >= 0 ? "▲" : "▼");
      const txtRent = (rentGrupo >= 0 ? "+" : "") + rentGrupo.toFixed(2).replace(".", ",") + "% " + (rentGrupo >= 0 ? "↗" : "↘");
      const aberto = todasAbertas || classeAberta === cls;

      return "<div class='mx-grupo'>" +
        "<div class='mx-grupo-hdr' data-mx-cls='" + cls + "' style='border-left:3px solid " + cor + ";'>" +
          "<div style='display:flex;align-items:center;gap:8px;'>" +
            "<span style='width:10px;height:10px;border-radius:50%;background:" + cor + ";flex-shrink:0;'></span>" +
            "<strong>" + cls + "</strong>" +
          "</div>" +
          "<div><span class='mx-col-lbl'>Ativos</span><span class='mx-col-val'>" + g.itens.length + "</span></div>" +
          "<div><span class='mx-col-lbl'>Valor total</span><span class='mx-col-val sensitive-val'>" + fmtBRL(g.total) + "</span></div>" +
          "<div><span class='mx-col-lbl'>Variação</span><span class='mx-col-val' style='color:" + corVar + ";'>" + txtVar + "</span></div>" +
          "<div><span class='mx-col-lbl'>Rentabilidade</span><span class='mx-col-val' style='color:" + corRent + ";'>" + txtRent + "</span></div>" +
          "<div><span class='mx-col-lbl'>% na carteira</span><span class='mx-col-val'>" + pctGrupo + "%</span></div>" +
          "<span class='mx-chev'>" + (aberto ? "⌃" : "⌄") + "</span>" +
          "<span class='mx-grupo-peso' style='width:" + Math.min(100, Number((g.total / base) * 100)).toFixed(1) + "%;background:" + cor + ";'></span>" +
        "</div>" +
        "<div class='mx-grid' style='display:" + (aberto ? "grid" : "none") + ";'>" + cardsHtml + "</div>" +
      "</div>";
    }).join("");

    wrap.querySelectorAll(".mx-grupo-hdr").forEach(hdr => {
      hdr.onclick = function () {
        const alvo = this.getAttribute("data-mx-cls") || "";
        todasAbertas = false;
        classeAberta = classeAberta === alvo ? "" : alvo;
        const btTodas = document.getElementById("mx-btn-todas");
        if (btTodas) btTodas.textContent = "Abrir todas";
        ultimoHash = "";
        montarCardsAtivos_();
      };
    });
  }

  function montarTopPagadores12M_() {
    const secProv = document.getElementById("sec-proventos");
    if (!secProv || typeof DATA === "undefined" || !DATA) return;

    const lista = Array.isArray(DATA.proventosPorAtivo) ? DATA.proventosPorAtivo : new Array();
    if (lista.length === 0) return;

    const limite = new Date();
    limite.setFullYear(limite.getFullYear() - 1);

    const ranking = new Array();
    lista.forEach(p => {
      const tk = String(p.ticker || "").trim().toUpperCase();
      const cls = String(p.classe || "").trim();
      if (!tk || /EXTRA|UBER|99|SALARIO|SALÁRIO/i.test(tk) || /EXTRA|UBER|SALARIO|SALÁRIO/i.test(cls)) return;

      let soma12m = 0;
      (Array.isArray(p.historico) ? p.historico : new Array()).forEach(h => {
        const pt = String(h.data || "").split("/");
        if (pt.length === 3) {
          const dt = new Date(Number(pt.at(2)), Number(pt.at(1)) - 1, Number(pt.at(0)));
          if (!isNaN(dt.getTime()) && dt >= limite) soma12m += Number(h.valor || 0);
        } else {
          soma12m += Number(h.valor || 0);
        }
      });
      if (soma12m > 0) ranking.push({ ticker: tk, classe: cls, total: soma12m });
    });

    ranking.sort((a, b) => b.total - a.total);
    const top = ranking.slice(0, 8);
    if (top.length === 0) return;

    let card = document.getElementById("mx-top-pagadores");
    if (!card) {
      card = document.createElement("div");
      card.id = "mx-top-pagadores";
      card.className = "card";
      card.style.cssText = "margin-bottom:14px;border-top:3px solid #8b5cf6;";
      const resumo = document.getElementById("card-resumo-puro");
      if (resumo) resumo.insertAdjacentElement("afterend", card);
      else secProv.insertBefore(card, secProv.firstChild);
    }

    const sig = top.map(x => x.ticker + ":" + x.total.toFixed(2)).join("|");
    if (card.dataset.sig === sig) return;
    card.dataset.sig = sig;

    const maior = Math.max(0.01, top.at(0).total);
    const linhasHtml = top.map(item => {
      const cor = corDaClasse_(item.classe);
      const largura = Math.max(4, (item.total / maior) * 100).toFixed(1);
      const b = document.createElement("div");
      b.style.marginBottom = "9px";
      b.innerHTML = [
        "<div style='display:flex;justify-content:space-between;align-items:center;font-size:12.5px;margin-bottom:4px;'>",
        "<span><span style='display:inline-block;width:8px;height:8px;border-radius:50%;background:" + cor + ";margin-right:7px;'></span><strong>" + item.ticker + "</strong></span>",
        "<strong class='sensitive-val'>" + fmtBRL(item.total) + "</strong>",
        "</div>",
        "<div style='width:100%;height:7px;border-radius:999px;background:rgba(148,163,184,0.16);overflow:hidden;'>",
        "<div style='height:100%;width:" + largura + "%;background:linear-gradient(90deg," + cor + ",#10b981);border-radius:999px;'></div>",
        "</div>"
      ].join("");
      return b.outerHTML;
    }).join("");

    card.innerHTML = [
      "<div style='display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;'>",
      "<h3 style='margin:0;'>Top pagadores (12M)</h3>",
      "<span style='font-size:11px;color:var(--text-muted);'>Somente ativos da carteira</span>",
      "</div>"
    ].join("") + linhasHtml;
  }

  function aplicarFiletesCards_() {
    const cores = new Array("#10b981", "#38bdf8", "#06b6d4", "#f59e0b");
    document.querySelectorAll("#sec-visao .kpi-card").forEach((el, idx) => {
      if (el.dataset.mxFilete === "1") return;
      el.dataset.mxFilete = "1";
      el.style.borderTop = "3px solid " + cores.at(idx % cores.length);
    });
  }

  function loopMonexa_() {
    injetarCssMonexa_();
    sincronizarPrivacidadeCanvas_();
    montarCardsAtivos_();
    montarTopPagadores12M_();
    aplicarFiletesCards_();
  }

  loopMonexa_();
  setInterval(loopMonexa_, 900);
})();
