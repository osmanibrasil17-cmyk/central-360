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
      .mx-bar { display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:12px; }
      .mx-switch { display:inline-flex; gap:4px; padding:3px; border-radius:10px; background:rgba(148,163,184,0.14); }
      .mx-switch button { border:none; background:transparent; color:var(--text-muted); padding:6px 12px; border-radius:8px; font-size:12px; font-weight:700; cursor:pointer; }
      .mx-switch button.ativo { background:#10b981; color:#052e16; }
      .mx-grupo { margin-bottom:14px; }
      .mx-grupo-hdr { display:flex; justify-content:space-between; align-items:center; padding:8px 12px; border-radius:10px; background:rgba(148,163,184,0.09); margin-bottom:8px; font-size:12.5px; cursor:pointer; }
      .mx-grid { display:grid; grid-template-columns:repeat(auto-fill,minmax(255px,1fr)); gap:10px; }
      .mx-card { background:var(--card-bg, rgba(15,23,42,0.72)); border:1px solid var(--border); border-top:3px solid #06b6d4; border-radius:14px; padding:12px 14px; }
      .mx-top { display:flex; justify-content:space-between; align-items:flex-start; gap:8px; margin-bottom:8px; }
      .mx-badge { display:inline-block; font-size:10px; padding:2px 7px; border-radius:999px; background:rgba(56,189,248,0.14); color:#38bdf8; margin-top:2px; }
      .mx-rows { display:grid; grid-template-columns:1fr 1fr; gap:4px 10px; font-size:12px; margin-bottom:8px; }
      .mx-rows div { display:flex; justify-content:space-between; gap:6px; }
      .mx-rows span { color:var(--text-muted); }
      .mx-selo { font-size:11px; padding:5px 8px; border-radius:8px; background:rgba(148,163,184,0.1); }
      .mx-selo.comprar { background:rgba(16,185,129,0.14); color:#10b981; }
      .mx-selo.aguardar { background:rgba(245,158,11,0.13); color:#f59e0b; }
    `;
    document.head.appendChild(st);
  }

  function aplicarVisibilidadeTabelas_(secInv, wrapCards) {
    Array.from(secInv.children).forEach(el => {
      if (el.id === "mx-barra-vista" || el.id === "mx-cards-wrap" || el.id === "mx-desvio-card") return;
      if (el.querySelector && el.querySelector("table")) {
        el.style.display = modoVista === "tabela" ? "" : "none";
      }
    });
    wrapCards.style.display = modoVista === "cards" ? "block" : "none";
  }

  function montarCardsAtivos_() {
    const secInv = document.getElementById("sec-investimentos");
    if (!secInv || typeof DATA === "undefined" || !DATA) return;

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
        pesoAtual: 0,
        pesoAlvo: 0,
        isRF: true
      });
    });

    const base = Math.max(0.01, totalGeral);
    const htmlGrupos = Object.keys(grupos).map(cls => {
      const g = grupos[cls];
      const cor = corDaClasse_(cls);
      const pctGrupo = ((g.total / base) * 100).toFixed(1).replace(".", ",");
      const cardsHtml = g.itens.map(it => {
        const ret = it.inv > 0 ? ((it.atual - it.inv) / it.inv) * 100 : 0;
        const corRet = ret >= 0 ? "#10b981" : "#f43f5e";
        const sinalRet = (ret >= 0 ? "+" : "") + ret.toFixed(1).replace(".", ",") + "%";
        const pesoCard = ((it.atual / base) * 100).toFixed(1).replace(".", ",");

        let seloHtml = "";
        if (!it.isRF && it.pesoAlvo > 0) {
          const difVal = (it.pesoAlvo - it.pesoAtual) * base;
          if (difVal > 20) {
            seloHtml = '<div class="mx-selo comprar">+ Aportar ~' + fmtBRL(difVal) + " para atingir a meta</div>";
          } else {
            seloHtml = '<div class="mx-selo aguardar">⏸ Aguardar (acima do alvo)</div>';
          }
        }

        const linhas = it.isRF
          ? '<div><span>Aplicado</span><strong class="sensitive-val">' + fmtBRL(it.inv) + '</strong></div>' +
            '<div><span>Atual</span><strong class="sensitive-val">' + fmtBRL(it.atual) + '</strong></div>' +
            '<div><span>Juros</span><strong class="sensitive-val">' + fmtBRL(Math.max(0, it.atual - it.inv)) + '</strong></div>' +
            '<div><span>% Carteira</span><strong>' + pesoCard + '%</strong></div>'
          : '<div><span>Qtd</span><strong>' + it.qtd + '</strong></div>' +
            '<div><span>PM</span><strong class="sensitive-val">' + fmtBRL(it.pm) + '</strong></div>' +
            '<div><span>Preço</span><strong class="sensitive-val">' + fmtBRL(it.preco) + '</strong></div>' +
            '<div><span>Posição</span><strong class="sensitive-val">' + fmtBRL(it.atual) + '</strong></div>';

        return '<div class="mx-card" style="border-top-color:' + cor + ';">' +
          '<div class="mx-top"><div><strong>' + it.titulo + '</strong><br><span class="mx-badge">' + it.sub + '</span></div>' +
          '<strong style="color:' + corRet + ';font-size:13px;">' + sinalRet + '</strong></div>' +
          '<div class="mx-rows">' + linhas + '</div>' +
          seloHtml + '</div>';
      }).join("");

      return '<div class="mx-grupo">' +
        '<div class="mx-grupo-hdr" style="border-left:3px solid ' + cor + ';">' +
        '<strong>' + cls + ' (' + g.itens.length + ')</strong>' +
        '<span class="sensitive-val"><strong>' + fmtBRL(g.total) + '</strong> • ' + pctGrupo + '%</span></div>' +
        '<div class="mx-grid">' + cardsHtml + '</div></div>';
    }).join("");

    wrap.innerHTML = htmlGrupos;
  }

  function loopMonexa_() {
    injetarCssMonexa_();
    montarCardsAtivos_();
  }

  loopMonexa_();
  setInterval(loopMonexa_, 1500);
})();
