(function () {
  function modoOculto_() {
    const btn = Array.from(document.querySelectorAll("button")).find(b => /ocultar|mostrar/i.test(b.textContent || ""));
    return btn ? /mostrar/i.test(btn.textContent || "") : false;
  }

  function val_(v) {
    if (modoOculto_()) return "R$ •••••";
    return typeof fmtBRL === "function" ? fmtBRL(Number(v || 0)) : "R$ " + Number(v || 0).toFixed(2).replace(".", ",");
  }

  function pct_(v) {
    const n = Number(v || 0);
    return (n >= 0 ? "+" : "") + n.toFixed(2).replace(".", ",") + "%";
  }

  function mapaProv12M_() {
    const mapa = {};
    const lim = new Date();
    lim.setFullYear(lim.getFullYear() - 1);
    const lista = (typeof DATA !== "undefined" && DATA && Array.isArray(DATA.proventosPorAtivo)) ? DATA.proventosPorAtivo : new Array();
    lista.forEach(p => {
      const tk = String(p.ticker || "").trim().toUpperCase();
      if (!tk) return;
      let soma = 0;
      (Array.isArray(p.historico) ? p.historico : new Array()).forEach(h => {
        const pt = String(h.data || "").split("/");
        if (pt.length === 3) {
          const dt = new Date(Number(pt.at(2)), Number(pt.at(1)) - 1, Number(pt.at(0)));
          if (!isNaN(dt.getTime()) && dt >= lim) soma += Number(h.valor || 0);
        } else {
          soma += Number(h.valor || 0);
        }
      });
      mapa[tk] = soma;
    });
    return mapa;
  }

  function buscarProv_(mapa, nome) {
    const alvo = String(nome || "").trim().toUpperCase();
    if (!alvo) return 0;
    if (mapa[alvo]) return mapa[alvo];
    const k = Object.keys(mapa).find(x => alvo.includes(x) || x.includes(alvo));
    return k ? mapa[k] : 0;
  }

  function baixarFotoPainelPNG_() {
    if (typeof DATA === "undefined" || !DATA) return;
    const k = DATA.kpis || {};
    const b = DATA.benchmarks || {};
    const cv = document.createElement("canvas");
    cv.width = 1080;
    cv.height = 640;
    const ctx = cv.getContext("2d");

    const bg = ctx.createLinearGradient(0, 0, 1080, 640);
    bg.addColorStop(0, "#0f172a");
    bg.addColorStop(1, "#1e293b");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 1080, 640);

    ctx.fillStyle = "#10b981";
    ctx.fillRect(0, 0, 1080, 8);
    ctx.fillStyle = "#f8fafc";
    ctx.font = "bold 30px sans-serif";
    ctx.fillText("CENTRAL 360° • RESUMO DO PAINEL", 48, 66);
    ctx.fillStyle = "#94a3b8";
    ctx.font = "18px sans-serif";
    ctx.fillText("Emitido em " + new Date().toLocaleString("pt-BR"), 48, 98);

    const cards = new Array(
      { lbl: "PATRIMÔNIO ATUAL", txt: val_(k.patrimonioAtual), cor: "#10b981" },
      { lbl: "TOTAL APLICADO", txt: val_(k.totalInvestido), cor: "#38bdf8" },
      { lbl: "PROVENTOS NO MÊS", txt: val_(k.proventosMesAtual), cor: "#06b6d4" },
      { lbl: "RESULTADO ACUMULADO", txt: val_(k.resultadoValor), cor: "#f59e0b" }
    );
    cards.forEach((c, idx) => {
      const x = 48 + idx * 250;
      ctx.fillStyle = "rgba(255,255,255,0.06)";
      ctx.fillRect(x, 130, 232, 112);
      ctx.fillStyle = c.cor;
      ctx.fillRect(x, 130, 232, 4);
      ctx.fillStyle = "#94a3b8";
      ctx.font = "bold 13px sans-serif";
      ctx.fillText(c.lbl, x + 16, 165);
      ctx.fillStyle = "#f8fafc";
      ctx.font = "bold 24px sans-serif";
      ctx.fillText(c.txt, x + 16, 210);
    });

    ctx.fillStyle = "#cbd5e1";
    ctx.font = "bold 18px sans-serif";
    ctx.fillText("ALOCAÇÃO POR CLASSE", 48, 295);
    const aloc = (Array.isArray(DATA.alocacao) ? DATA.alocacao : new Array()).slice().sort((x, y) => Number(y.atual || 0) - Number(x.atual || 0));
    const totAloc = Math.max(0.01, aloc.reduce((s, x) => s + Number(x.atual || 0), 0));
    aloc.slice(0, 6).forEach((a, i) => {
      const y = 330 + i * 38;
      const p = (Number(a.atual || 0) / totAloc) * 100;
      ctx.fillStyle = "#e2e8f0";
      ctx.font = "16px sans-serif";
      ctx.fillText(String(a.classe || ""), 48, y);
      ctx.fillStyle = "rgba(148,163,184,0.22)";
      ctx.fillRect(240, y - 14, 340, 14);
      ctx.fillStyle = "#06b6d4";
      ctx.fillRect(240, y - 14, Math.max(4, 3.4 * p), 14);
      ctx.fillStyle = "#f8fafc";
      ctx.fillText(p.toFixed(1).replace(".", ",") + "%", 595, y);
    });

    ctx.fillStyle = "rgba(255,255,255,0.05)";
    ctx.fillRect(685, 275, 347, 260);
    ctx.fillStyle = "#38bdf8";
    ctx.font = "bold 16px sans-serif";
    ctx.fillText("BENCHMARKS ACUMULADOS", 710, 312);
    const benchs = new Array(
      new Array("Sua Carteira", pct_(Number(b.carteira || 0) * 100)),
      new Array("CDI", pct_(Number(b.cdi || 0) * 100)),
      new Array("IFIX", pct_(Number(b.ifix || 0) * 100)),
      new Array("Ibovespa", pct_(Number(b.ibov || 0) * 100))
    );
    benchs.forEach((row, i) => {
      const y = 360 + i * 44;
      ctx.fillStyle = "#cbd5e1";
      ctx.font = "17px sans-serif";
      ctx.fillText(row.at(0), 710, y);
      ctx.fillStyle = "#f8fafc";
      ctx.font = "bold 18px sans-serif";
      ctx.fillText(row.at(1), 895, y);
    });

    const link = document.createElement("a");
    link.download = "resumo-central360-" + new Date().toISOString().slice(0, 10) + ".png";
    link.href = cv.toDataURL("image/png");
    link.click();
  }
  function criarEl_(tag, texto, css) {
    const el = document.createElement(tag);
    if (texto !== undefined && texto !== null) el.textContent = String(texto);
    if (css) el.style.cssText = css;
    return el;
  }

  function criarTabela_(cabecalhos, linhas) {
    const tb = criarEl_("table", null, "width:100%;border-collapse:collapse;font-size:11px;margin:8px 0 14px;");
    const thead = document.createElement("thead");
    const trH = document.createElement("tr");
    cabecalhos.forEach((h, i) => {
      const align = i === 0 ? "left" : "right";
      trH.appendChild(criarEl_("th", h, "text-align:" + align + ";padding:6px 5px;border-bottom:1.5px solid #0f172a;background:#f1f5f9;"));
    });
    thead.appendChild(trH);
    tb.appendChild(thead);

    const tbody = document.createElement("tbody");
    linhas.forEach(cols => {
      const tr = document.createElement("tr");
      cols.forEach((c, i) => {
        const align = i === 0 ? "left" : "right";
        tr.appendChild(criarEl_("td", c, "text-align:" + align + ";padding:5px;border-bottom:1px solid #e2e8f0;"));
      });
      tbody.appendChild(tr);
    });
    tb.appendChild(tbody);
    return tb;
  }

  function montarSecaoInvestimentos_() {
    const sec = document.createElement("section");
    sec.appendChild(criarEl_("h2", "1. Relatório de Investimentos", "margin:0 0 6px;font-size:16px;color:#0f172a;border-bottom:2px solid #10b981;padding-bottom:4px;"));
    const provMap = mapaProv12M_();
    const grupos = {};
    let totInv = 0;
    let totAtu = 0;
    let totProv = 0;

    (Array.isArray(DATA.ativosRV) ? DATA.ativosRV : new Array()).forEach(a => {
      const atu = Number(a.atual || 0);
      if (atu <= 0) return;
      const cls = String(a.classe || "Outros").trim();
      if (!grupos[cls]) grupos[cls] = { total: 0, itens: new Array() };
      const inv = Number(a.investido || 0);
      const pv = buscarProv_(provMap, a.ticker);
      grupos[cls].total += atu;
      totInv += inv;
      totAtu += atu;
      totProv += pv;
      grupos[cls].itens.push({ nome: a.ticker, qtd: String(a.qtde || 0), pm: val_(a.pm), preco: val_(a.cotacao), inv, atu, pv });
    });

    (Array.isArray(DATA.ativosRF) ? DATA.ativosRF : new Array()).forEach(r => {
      const atu = Number(r.atual || 0);
      if (atu <= 0) return;
      const cls = String(r.classe || "Renda Fixa").trim();
      if (!grupos[cls]) grupos[cls] = { total: 0, itens: new Array() };
      const inv = Number(r.investido || 0);
      const nome = r.produto || r.instituicao || "Renda Fixa";
      const pv = buscarProv_(provMap, nome);
      grupos[cls].total += atu;
      totInv += inv;
      totAtu += atu;
      totProv += pv;
      grupos[cls].itens.push({ nome, qtd: "-", pm: "-", preco: "-", inv, atu, pv });
    });

    const varTot = totInv > 0 ? ((totAtu - totInv) / totInv) * 100 : 0;
    const dyTot = totInv > 0 ? (totProv / totInv) * 100 : 0;
    sec.appendChild(criarEl_(
      "p",
      "Aplicado: " + val_(totInv) + " | Atual: " + val_(totAtu) + " | Variação: " + pct_(varTot) + " | Proventos 12M: " + val_(totProv) + " | DY 12M: " + dyTot.toFixed(2).replace(".", ",") + "%",
      "font-size:12px;margin:4px 0 10px;color:#334155;"
    ));

    Object.keys(grupos).sort((a, b) => grupos[b].total - grupos[a].total).forEach(cls => {
      const g = grupos[cls];
      g.itens.sort((a, b) => b.inv - a.inv);
      sec.appendChild(criarEl_("h3", cls + " — Total: " + val_(g.total), "font-size:13px;margin:10px 0 2px;color:#0f172a;"));
      const rows = g.itens.map(it => {
        const vp = it.inv > 0 ? ((it.atu - it.inv) / it.inv) * 100 : 0;
        const dy = it.inv > 0 ? ((it.pv / it.inv) * 100).toFixed(2).replace(".", ",") + "%" : "0,00%";
        return new Array(it.nome, it.qtd, it.pm, it.preco, val_(it.inv), val_(it.atu), pct_(vp), val_(it.pv), dy);
      });
      sec.appendChild(criarTabela_(new Array("Ativo", "Qtd", "PM", "Preço", "Aplicado", "Atual", "Var.", "Prov. 12M", "DY 12M"), rows));
    });
    return sec;
  }

  function montarSecaoDespesas_(anoFiltro) {
    const sec = document.createElement("section");
    const rotAno = anoFiltro === "todos" ? "Todos os períodos" : "Ano " + anoFiltro;
    sec.appendChild(criarEl_("h2", "2. Relatório de Despesas (" + rotAno + ")", "margin:0 0 6px;font-size:16px;color:#0f172a;border-bottom:2px solid #06b6d4;padding-bottom:4px;"));

    const desp = DATA.despesas || {};
    const suf = anoFiltro === "todos" ? "" : "/" + String(anoFiltro).slice(-2);
    const hist = (Array.isArray(desp.historico) ? desp.historico : new Array()).filter(h => !suf || String(h.mes || "").endsWith(suf));
    const sEnt = hist.reduce((s, x) => s + Number(x.entradas || 0), 0);
    const sGas = hist.reduce((s, x) => s + Number(x.gastos || 0), 0);
    const med = hist.length > 0 ? sGas / hist.length : Number(desp.mediaGastos || 0);
    sec.appendChild(criarEl_(
      "p",
      "Entradas: " + val_(sEnt) + " | Gastos: " + val_(sGas) + " | Saldo: " + val_(sEnt - sGas) + " | Média mensal: " + val_(med),
      "font-size:12px;margin:4px 0 10px;color:#334155;"
    ));

    if (hist.length > 0) {
      sec.appendChild(criarEl_("h3", "Resumo mês a mês", "font-size:13px;margin:8px 0 2px;"));
      sec.appendChild(criarTabela_(
        new Array("Mês", "Entradas", "Gastos", "Saldo"),
        hist.map(h => new Array(String(h.mes || ""), val_(h.entradas), val_(h.gastos), val_(h.saldo)))
      ));
    }

    const cats = Array.isArray(desp.categorias) ? desp.categorias : new Array();
    if (cats.length > 0) {
      sec.appendChild(criarEl_("h3", "Categorias (mês atual vs. média 12M)", "font-size:13px;margin:8px 0 2px;"));
      sec.appendChild(criarTabela_(
        new Array("Categoria", "Mês atual", "Média 12M"),
        cats.map(c => new Array(String(c.nome || ""), val_(c.atual), val_(c.media12m)))
      ));
    }

    const det = (Array.isArray(DATA.detalhesDespesas) ? DATA.detalhesDespesas : new Array()).filter(d => !suf || String(d.mesRef || "").endsWith(suf) || String(d.data || "").endsWith("/" + anoFiltro));
    if (det.length > 0) {
      sec.appendChild(criarEl_("h3", "Lançamentos registrados (" + det.length + ")", "font-size:13px;margin:8px 0 2px;"));
      sec.appendChild(criarTabela_(
        new Array("Data", "Mês", "Categoria", "Observação", "Valor"),
        det.map(d => new Array(String(d.data || ""), String(d.mesRef || ""), String(d.categoria || ""), String(d.obs || ""), val_(d.valor)))
      ));
    }
    return sec;
  }

  function abrirPDF_(modo, anoFiltro) {
    if (typeof DATA === "undefined" || !DATA) return;
    const jan = window.open("", "_blank");
    if (!jan) return alert("Libere pop-ups no navegador para gerar o PDF.");
    const doc = jan.document;
    doc.title = "Central 360 - Relatório";
    doc.body.style.cssText = "font-family:Arial,sans-serif;color:#0f172a;padding:18px;max-width:960px;margin:0 auto;";
    doc.body.appendChild(criarEl_("h1", "Central 360° — Relatório Consolidado", "font-size:20px;margin:0 0 2px;"));
    doc.body.appendChild(criarEl_("p", "Emitido em " + new Date().toLocaleString("pt-BR"), "font-size:11px;color:#64748b;margin:0 0 14px;"));

    if (modo === "inv" || modo === "tudo") doc.body.appendChild(montarSecaoInvestimentos_());
    if (modo === "tudo") {
      const quebra = document.createElement("div");
      quebra.style.pageBreakBefore = "always";
      doc.body.appendChild(quebra);
    }
    if (modo === "desp" || modo === "tudo") doc.body.appendChild(montarSecaoDespesas_(anoFiltro));
    setTimeout(() => { jan.focus(); jan.print(); }, 250);
  }

  function montarBarraExportacao_() {
    const secInv = document.getElementById("sec-investimentos");
    if (!secInv || document.getElementById("rel-barra-export")) return;

    Array.from(secInv.querySelectorAll("button")).forEach(b => {
      if (/resumo carteira png/i.test(b.textContent || "")) b.style.display = "none";
    });

    const box = criarEl_("div", null, "display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:12px 0;padding:10px 12px;border-radius:12px;background:var(--card, var(--surface, #ffffff));border:1px solid var(--border, rgba(148,163,184,0.28));");
    box.id = "rel-barra-export";
    box.appendChild(criarEl_("strong", "Exportar:", "font-size:12px;margin-right:4px;"));

    const selAno = document.createElement("select");
    selAno.id = "rel-ano-desp";
    selAno.style.cssText = "padding:5px 8px;border-radius:8px;border:1px solid var(--border, rgba(148,163,184,0.35));background:transparent;color:inherit;font-size:12px;";
    new Array("2026", "2025", "todos").forEach(a => {
      const opt = criarEl_("option", a === "todos" ? "Todos os anos" : a);
      opt.value = a;
      selAno.appendChild(opt);
    });

    const mkBtn = (rotulo, cor, acao) => {
      const b = criarEl_("button", rotulo, "border:none;border-radius:8px;padding:6px 11px;font-size:12px;font-weight:700;cursor:pointer;color:#ffffff;background:" + cor + ";");
      b.type = "button";
      b.onclick = acao;
      return b;
    };

    box.appendChild(mkBtn("Foto Painel (PNG)", "#0284c7", baixarFotoPainelPNG_));
    box.appendChild(mkBtn("PDF Investimentos", "#059669", () => abrirPDF_("inv", selAno.value)));
    box.appendChild(selAno);
    box.appendChild(mkBtn("PDF Despesas", "#0891b2", () => abrirPDF_("desp", selAno.value)));
    box.appendChild(mkBtn("PDF Completo", "#4f46e5", () => abrirPDF_("tudo", selAno.value)));

    const wrap = document.getElementById("mx-cards-wrap");
    if (wrap) wrap.insertAdjacentElement("afterend", box);
    else secInv.appendChild(box);
  }

  montarBarraExportacao_();
  setInterval(montarBarraExportacao_, 1500);
})();
