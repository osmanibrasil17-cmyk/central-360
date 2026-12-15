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
    st.textContent = `
      .mx-bar { display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:10px; }
      .mx-switch { display:inline-flex; gap:4px; padding:3px; border-radius:10px; background:rgba(148,163,184,0.14); }
      .mx-switch button { border:none; background:transparent; color:var(--text-muted); padding:5px 11px; border-radius:8px; font-size:11.5px; font-weight:700; cursor:pointer; }
      .mx-switch button.ativo { background:#10b981; color:#052e16; }
      .mx-grupo { margin-bottom:12px; }
      .mx-grupo-hdr { display:flex; justify-content:space-between; align-items:center; padding:6px 11px; border-radius:9px; background:rgba(148,163,184,0.09); margin-bottom:6px; font-size:12px; }
      .mx-grid { display:grid; grid-template-columns:repeat(auto-fill,minmax(215px,1fr)); gap:8px; }
      .mx-card { background:var(--card-bg, rgba(15,23,42,0.72)); border:1px solid var(--border); border-top:2.5px solid #06b6d4; border-radius:12px; padding:9px 11px; }
      .mx-top { display:flex; justify-content:space-between; align-items:flex-start; gap:6px; margin-bottom:6px; }
      .mx-badge { display:inline-block; font-size:9.5px; padding:1px 6px; border-radius:999px; background:rgba(56,189,248,0.14); color:#38bdf8; }
      .mx-rows { display:grid; grid-template-columns:1fr 1fr; gap:2px 8px; font-size:11px; margin-bottom:4px; }
      .mx-rows div { display:flex; justify-content:space-between; gap:4px; }
      .mx-rows span { color:var(--text-muted); }
      .mx-selo { font-size:10.5px; padding:4px 7px; border-radius:7px; margin-top:4px; background:rgba(148,163,184,0.1); }
      .mx-selo.comprar { background:rgba(16,185,129,0.14); color:#10b981; }
      .mx-selo.aguardar { background:rgba(245,158,11,0.13); color:#f59e0b; }
            body.mx-privado canvas { pointer-events:none !important; }
    `;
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
      if (el.id === "mx-barra-vista" || el.id === "mx-cards-wrap") return;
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
      barra.innerHTML = `
        <span style="font-size:12px;color:var(--text-muted);">Visualização da carteira por classe</span>
        <div class="mx-switch">
          <button type="button" id="mx-btn-cards">Cards</button>
          <button type="button" id="mx-btn-tabela">Tabela</button>
        </div>
      `;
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
    wrap.innerHTML = Object.keys(grupos).map(cls => {
      const g = grupos[cls];
      const cor = corDaClasse_(cls);
      const pctGrupo = ((g.total / base) * 100).toFixed(1).replace(".", ",");
            g.itens.sort((a, b) => {
        const dyA = a.inv > 0 ? a.prov12m / a.inv : 0;
        const dyB = b.inv > 0 ? b.prov12m / b.inv : 0;
        return dyB - dyA;
      });
      const cardsHtml = g.itens.map(it => {
        const ret = it.inv > 0 ? ((it.atual - it.inv) / it.inv) * 100 : 0;
        const corRet = ret >= 0 ? "#10b981" : "#f43f5e";
        const sinalRet = (ret >= 0 ? "+" : "") + ret.toFixed(1).replace(".", ",") + "%";
        const dy12m = it.inv > 0 ? ((it.prov12m / it.inv) * 100).toFixed(2).replace(".", ",") + "%" : "0,00%";

        let seloHtml = "";
        if (!it.isRF && it.pesoAlvo > 0) {
          const difVal = (it.pesoAlvo - it.pesoAtual) * base;
          seloHtml = difVal > 20
            ? '<div class="mx-selo comprar">+ Aportar ~' + fmtBRL(difVal) + "</div>"
            : '<div class="mx-selo aguardar">⏸ Aguardar (acima do alvo)</div>';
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
          "<div class='mx-top'><div><strong>" + it.titulo + "</strong><br><span class='mx-badge'>" + it.sub + "</span></div>" +
          "<strong style='color:" + corRet + ";font-size:12.5px;'>" + sinalRet + "</strong></div>" +
          "<div class='mx-rows'>" + linhas + "</div>" +
          seloHtml + "</div>";
      }).join("");

      return "<div class='mx-grupo'>" +
        "<div class='mx-grupo-hdr' style='border-left:3px solid " + cor + ";'>" +
        "<strong>" + cls + " (" + g.itens.length + ")</strong>" +
        "<span class='sensitive-val'><strong>" + fmtBRL(g.total) + "</strong> • " + pctGrupo + "%</span></div>" +
        "<div class='mx-grid'>" + cardsHtml + "</div></div>";
    }).join("");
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
      return "<div style='margin-bottom:9px;'>" +
        "<div style='display:flex;justify-content:space-between;align-items:center;font-size:12.5px;margin-bottom:4px;'>" +
          "<span><span style='display:inline-block;width:8px;height:8px;border-radius:50%;background:" + cor + ";margin-right:7px;'></span><strong>" + item.ticker + "</strong></span>" +
          "<strong class='sensitive-val'>" + fmtBRL(item.total) + "</strong>" +
        "</div>" +
        "<div style='width:100%;height:7px;border-radius:999px;background:rgba(148,163,184,0.16);overflow:hidden;'>" +
          "<div style='height:100%;width:" + largura + "%;background:linear-gradient(90deg," + cor + ",#10b981);border-radius:999px;'></div>" +
        "</div>" +
      "</div>";
    }).join("");

    card.innerHTML =
      "<div style='display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;'>" +
        "<h3 style='margin:0;'>Top pagadores (12M)</h3>" +
        "<span style='font-size:11px;color:var(--text-muted);'>Somente ativos da carteira</span>" +
      "</div>" + linhasHtml;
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
