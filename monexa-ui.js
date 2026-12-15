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

    function carregarMetasClasse_(classes) {
    try {
      const salvo = JSON.parse(localStorage.getItem("central360_metas_classe") || "{}");
      if (salvo && typeof salvo === "object" && Object.keys(salvo).length > 0) return salvo;
    } catch (e) {}
    const padrao = {};
    const cota = classes.length > 0 ? Math.round(100 / classes.length) : 0;
    classes.forEach((cls, idx) => {
      padrao[cls] = idx === classes.length - 1 ? Math.max(0, 100 - cota * (classes.length - 1)) : cota;
    });
    return padrao;
  }

  function montarDesvioPorClasse_() {
    const secInv = document.getElementById("sec-investimentos");
    const wrap = document.getElementById("mx-cards-wrap");
    if (!secInv || !wrap || typeof DATA === "undefined" || !DATA) return;

    const totais = {};
    let totalGeral = 0;

    (Array.isArray(DATA.ativosRV) ? DATA.ativosRV : new Array()).forEach(a => {
      const v = Number(a.atual || 0);
      if (v <= 0) return;
      const cls = String(a.classe || "Outros").trim();
      totais[cls] = (totais[cls] || 0) + v;
      totalGeral += v;
    });

    (Array.isArray(DATA.ativosRF) ? DATA.ativosRF : new Array()).forEach(r => {
      const v = Number(r.atual || 0);
      if (v <= 0) return;
      const cls = String(r.classe || "Renda Fixa").trim();
      totais[cls] = (totais[cls] || 0) + v;
      totalGeral += v;
    });

    const classes = Object.keys(totais).sort((a, b) => totais[b] - totais[a]);
    if (classes.length === 0 || totalGeral <= 0) return;

    let card = document.getElementById("mx-desvio-card");
    if (!card) {
      card = document.createElement("div");
      card.id = "mx-desvio-card";
      card.className = "card";
      card.style.marginTop = "14px";
      wrap.insertAdjacentElement("afterend", card);
    }

    const assinatura = classes.join("|") + ":" + totalGeral.toFixed(0);
    if (card.dataset.sig === assinatura) return;
    card.dataset.sig = assinatura;

    const metas = carregarMetasClasse_(classes);
    card.innerHTML =
      '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px;">' +
        '<div><h3 style="margin:0;">Alocação por classe</h3>' +
        '<span id="mx-soma-ideal" style="font-size:12px;color:var(--text-muted);"></span></div>' +
        '<button type="button" id="mx-salvar-metas" class="btn btn-primary" style="padding:6px 12px;font-size:12px;">Salvar metas</button>' +
      '</div>' +
      '<div id="mx-desvio-lista" style="display:grid;gap:10px;"></div>' +
      '<div id="mx-desvio-rodape" style="margin-top:10px;padding-top:8px;border-top:1px solid var(--border);font-size:12px;display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px;"></div>';

    const listaEl = document.getElementById("mx-desvio-lista");
    const atualizarCalculo = () => {
      let somaIdeal = 0;
      let desvioAbs = 0;
      classes.forEach(cls => {
        const inp = listaEl.querySelector('input[data-cls="' + cls + '"]');
        const ideal = inp ? Number(inp.value || 0) : 0;
        const atualPct = (totais[cls] / totalGeral) * 100;
        const dif = atualPct - ideal;
        somaIdeal += ideal;
        desvioAbs += Math.abs(dif);
        const lbl = listaEl.querySelector('span[data-lbl="' + cls + '"]');
        if (lbl) {
          const sinal = dif >= 0 ? "+" : "";
          const corDif = Math.abs(dif) < 0.5 ? "#10b981" : (dif < 0 ? "#38bdf8" : "#f59e0b");
          lbl.innerHTML = '<strong>' + ideal + '%</strong> · ' + atualPct.toFixed(1).replace(".", ",") + '% <strong style="color:' + corDif + ';">(' + sinal + dif.toFixed(1).replace(".", ",") + 'pp)</strong>';
        }
      });
      const somaEl = document.getElementById("mx-soma-ideal");
      if (somaEl) {
        somaEl.textContent = "Total ideal: " + somaIdeal + "%" + (somaIdeal === 100 ? "" : " (ajuste para somar 100%)");
        somaEl.style.color = somaIdeal === 100 ? "#10b981" : "#f59e0b";
      }
      const rodEl = document.getElementById("mx-desvio-rodape");
      if (rodEl) {
        rodEl.innerHTML = '<span>Arraste para definir a meta ideal de cada classe</span><strong>Desvio total: ' + (desvioAbs / 2).toFixed(1).replace(".", ",") + 'pp</strong>';
      }
    };

    listaEl.innerHTML = classes.map(cls => {
      const cor = corDaClasse_(cls);
      const atualPct = (totais[cls] / totalGeral) * 100;
      const ideal = metas[cls] !== undefined ? Number(metas[cls]) : 0;
      return '<div style="padding:8px 10px;border-radius:10px;background:rgba(148,163,184,0.06);border:1px solid var(--border);">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;font-size:12px;margin-bottom:6px;gap:8px;">' +
          '<span><span style="display:inline-block;width:8px;height:8px;border-radius:50%;background:' + cor + ';margin-right:6px;"></span><strong>' + cls + '</strong></span>' +
          '<span data-lbl="' + cls + '"></span>' +
        '</div>' +
        '<div style="position:relative;display:flex;align-items:center;">' +
          '<input type="range" min="0" max="100" step="1" value="' + ideal + '" data-cls="' + cls + '" style="width:100%;accent-color:' + cor + ';cursor:pointer;" />' +
          '<span title="Posição atual: ' + atualPct.toFixed(1) + '%" style="position:absolute;left:' + Math.min(99, Math.max(1, atualPct)).toFixed(1) + '%;width:2px;height:14px;background:#ffffff;pointer-events:none;opacity:0.85;"></span>' +
        '</div>' +
      '</div>';
    }).join("");

    listaEl.querySelectorAll('input[type="range"]').forEach(inp => {
      inp.oninput = atualizarCalculo;
    });

    document.getElementById("mx-salvar-metas").onclick = function () {
      const novas = {};
      listaEl.querySelectorAll('input[type="range"]').forEach(inp => {
        novas[inp.dataset.cls] = Number(inp.value || 0);
      });
      localStorage.setItem("central360_metas_classe", JSON.stringify(novas));
      if (typeof showToast === "function") showToast("Metas por classe salvas!");
    };

    atualizarCalculo();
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

      const hist = Array.isArray(p.historico) ? p.historico : new Array();
      let soma12m = 0;
      hist.forEach(h => {
        const partes = String(h.data || "").split("/");
        if (partes.length === 3) {
          const dt = new Date(Number(partes.at(2)), Number(partes.at(1)) - 1, Number(partes.at(0)));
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
      return '<div style="margin-bottom:9px;">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;font-size:12.5px;margin-bottom:4px;">' +
          '<span><span style="display:inline-block;width:8px;height:8px;border-radius:50%;background:' + cor + ';margin-right:7px;"></span><strong>' + item.ticker + '</strong></span>' +
          '<strong class="sensitive-val">' + fmtBRL(item.total) + '</strong>' +
        '</div>' +
        '<div style="width:100%;height:7px;border-radius:999px;background:rgba(148,163,184,0.16);overflow:hidden;">' +
          '<div style="height:100%;width:' + largura + '%;background:linear-gradient(90deg,' + cor + ',#10b981);border-radius:999px;"></div>' +
        '</div>' +
      '</div>';
    }).join("");

    card.innerHTML =
      '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">' +
        '<h3 style="margin:0;">Top pagadores (12M)</h3>' +
        '<span style="font-size:11px;color:var(--text-muted);">Somente ativos da carteira</span>' +
      '</div>' + linhasHtml;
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
    montarCardsAtivos_();
    montarDesvioPorClasse_();
    montarTopPagadores12M_();
    aplicarFiletesCards_();
  }

  loopMonexa_();
  setInterval(loopMonexa_, 1500);
})();
