(function () {
  const MESES_NUM = {
    "jan": 1, "fev": 2, "mar": 3, "abr": 4, "mai": 5, "jun": 6,
    "jul": 7, "ago": 8, "set": 9, "out": 10, "nov": 11, "dez": 12
  };

  function anoDoRegistro_(p) {
    const s = String(p.mesRef || "").trim().toLowerCase();
    const m1 = s.match(/^([a-z]{3})\.?\/(\d{2})$/);
    if (m1 && MESES_NUM[m1[1]]) return 2000 + Number(m1[2]);
    const m2 = s.match(/^(\d{4})-(\d{2})/);
    if (m2) return Number(m2[1]);
    const d = String(p.data || "").trim();
    const m3 = d.match(/\/(\d{4})$/);
    if (m3) return Number(m3[1]);
    return 0;
  }

  function copiarTextoIR_(texto, btn) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(texto).then(() => {
        const orig = btn.textContent;
        btn.textContent = "✅ Copiado";
        setTimeout(() => { btn.textContent = orig; }, 1400);
      }).catch(() => {});
    }
  }

  function abrirModalIR_(anoSel) {
    const modalTitle = document.getElementById("modal-title");
    const modalBody = document.getElementById("modal-body");
    const modalOverlay = document.getElementById("modal-overlay");
    if (!modalTitle || !modalBody || !modalOverlay || typeof DATA === "undefined" || !DATA) return;

    const ano = Number(anoSel || 2026);
    const oculto = document.body.classList.contains("privacy-on") || document.body.classList.contains("mx-privado");
    const valFmt = (v) => oculto ? "R$ •••••" : fmtBRL(v);

    // 1. Bens e Direitos (Custo de Aquisição Puro)
    const bensRV = (Array.isArray(DATA.ativosRV) ? DATA.ativosRV : [])
      .filter(a => Number(a.investido || 0) > 0)
      .map(a => ({
        grupo: /fii|fiagro|infra|cetipado/i.test(String(a.classe || "")) ? "07 - Fundos (FII/Infra/Fiagro)" : (/cripto/i.test(String(a.classe || "")) ? "08 - Criptoativos" : "03 - Participações (Ações/ETF)"),
        nome: a.ticker + (a.nome ? " — " + a.nome : ""),
        detalhe: Number(a.qtde || 0) + " cotas • PM " + fmtBRL(a.pm || 0),
        custo: Number(a.investido || 0),
        descReceita: a.ticker + " (" + (a.nome || a.classe) + ") - " + Number(a.qtde || 0) + " cotas ao custo médio de " + fmtBRL(a.pm || 0) + ". Custo total: " + fmtBRL(a.investido || 0)
      }));

    const bensRF = (Array.isArray(DATA.ativosRF) ? DATA.ativosRF : [])
      .filter(r => Number(r.investido || 0) > 0 || Number(r.atual || 0) > 0)
      .map(r => {
        const custoBase = Number(r.investido || 0) > 0 ? Number(r.investido || 0) : Number(r.atual || 0);
        return {
          grupo: /cripto/i.test(String(r.classe || "")) ? "08 - Criptoativos" : "04 - Aplicações e Investimentos (RF)",
          nome: r.instituicao + (r.produto ? " — " + r.produto : ""),
          detalhe: r.taxa || r.classe || "Renda Fixa",
          custo: custoBase,
          descReceita: r.instituicao + " - " + (r.produto || r.classe) + " (" + (r.taxa || "") + "). Saldo/Custo em 31/12/" + ano + ": " + fmtBRL(custoBase)
        };
      });

    const todosBens = [...bensRV, ...bensRF];
    const totalCustoBens = todosBens.reduce((s, x) => s + x.custo, 0);

    // 2. Proventos do Ano (Isentos vs. Tributação Exclusiva)
    const listaProv = Array.isArray(DATA.proventos) ? DATA.proventos : [];
    const mapaIsentos = {};
    const mapaExclusiva = {};

    listaProv.forEach(p => {
      if (anoDoRegistro_(p) !== ano) return;
      const tk = String(p.ticker || "").trim().toUpperCase();
      const cls = String(p.classe || "").trim();
      const tipo = String(p.tipo || "").trim();
      const val = Number(p.valor || 0);
      if (!tk || val <= 0) return;

      const mix = (cls + " " + tipo + " " + tk).toLowerCase();
      if (/extra|uber|99|motorista|promo|sal[aá]rio/.test(mix)) return;

      if (/jcp|renda\s*fixa|cetipado|cdb|lci|lca|caixinha|cofrinho/.test(mix)) {
        if (!mapaExclusiva[tk]) mapaExclusiva[tk] = { ticker: tk, origem: tipo || cls, total: 0 };
        mapaExclusiva[tk].total += val;
      } else {
        if (!mapaIsentos[tk]) mapaIsentos[tk] = { ticker: tk, origem: cls || "FII / Dividendo", total: 0 };
        mapaIsentos[tk].total += val;
      }
    });

    const listaIsentos = Object.values(mapaIsentos).sort((a, b) => b.total - a.total);
    const listaExclusiva = Object.values(mapaExclusiva).sort((a, b) => b.total - a.total);
    const totIsentos = listaIsentos.reduce((s, x) => s + x.total, 0);
    const totExclusiva = listaExclusiva.reduce((s, x) => s + x.total, 0);

    window._irBensCache = todosBens;

    modalTitle.innerHTML = "🧾 INFORME IR " + ano +
      " <select id='ir-sel-ano' style='margin-left:8px;height:28px !important;font-size:12px !important;padding:0 8px !important;border-radius:8px !important;'>" +
        "<option value='2026'" + (ano === 2026 ? " selected" : "") + ">2026</option>" +
        "<option value='2027'" + (ano === 2027 ? " selected" : "") + ">2027</option>" +
      "</select>";

    const renderTabelaProv = (arr) => arr.length === 0
      ? "<div style='font-size:12px;color:var(--text-muted);padding:8px 0;'>Nenhum rendimento registrado nesta ficha em " + ano + ".</div>"
      : "<div class='table-wrap'><table><thead><tr><th>Ativo / Fonte</th><th>Natureza</th><th style='text-align:right;'>Total " + ano + "</th></tr></thead><tbody>" +
        arr.map(x => "<tr><td><strong>" + x.ticker + "</strong></td><td><span class='badge badge-blue'>" + x.origem + "</span></td><td style='text-align:right;'><strong>" + valFmt(x.total) + "</strong></td></tr>").join("") +
        "</tbody></table></div>";

    modalBody.innerHTML = [
      "<div class='modal-grid' style='grid-template-columns:repeat(auto-fit,minmax(160px,1fr));margin-bottom:14px;'>",
        "<div class='modal-stat'><div class='modal-stat-lbl'>Bens e Direitos (Custo)</div><div class='modal-stat-val'>" + valFmt(totalCustoBens) + "</div></div>",
        "<div class='modal-stat'><div class='modal-stat-lbl'>Rendimentos Isentos</div><div class='modal-stat-val' style='color:#10b981;'>" + valFmt(totIsentos) + "</div></div>",
        "<div class='modal-stat'><div class='modal-stat-lbl'>Tributação Exclusiva</div><div class='modal-stat-val' style='color:#0284c7;'>" + valFmt(totExclusiva) + "</div></div>",
      "</div>",

      "<div style='margin-bottom:14px;'>",
        "<div style='font-size:11.5px;font-weight:800;color:#10b981;margin-bottom:6px;'>1. RENDIMENTOS ISENTOS E NÃO TRIBUTÁVEIS (FIIs + DIVIDENDOS)</div>",
        renderTabelaProv(listaIsentos),
      "</div>",

      "<div style='margin-bottom:14px;'>",
        "<div style='font-size:11.5px;font-weight:800;color:#0284c7;margin-bottom:6px;'>2. RENDIMENTOS SUJEITOS À TRIBUTAÇÃO EXCLUSIVA (JCP + RENDA FIXA)</div>",
        renderTabelaProv(listaExclusiva),
      "</div>",

      "<div>",
        "<div style='font-size:11.5px;font-weight:800;margin-bottom:6px;'>3. BENS E DIREITOS EM 31/12/" + ano + " (CUSTO DE AQUISIÇÃO PURO)</div>",
        "<div class='table-wrap'><table><thead><tr><th>Ativo / Instituição</th><th>Grupo IR</th><th style='text-align:right;'>Custo (R$)</th><th style='text-align:right;'>Discriminação</th></tr></thead><tbody>",
          todosBens.map((b, idx) => [
            "<tr>",
              "<td><strong>" + b.nome + "</strong><div style='font-size:11px;color:var(--text-muted);'>" + b.detalhe + "</div></td>",
              "<td style='font-size:11px;'>" + b.grupo + "</td>",
              "<td style='text-align:right;white-space:nowrap;'><strong>" + valFmt(b.custo) + "</strong></td>",
              "<td style='text-align:right;white-space:nowrap;'><button type='button' class='ir-btn-copy' data-idx='" + idx + "' style='border:1px solid rgba(56,189,248,0.4);background:rgba(56,189,248,0.12);color:#0284c7;border-radius:6px;padding:3px 8px;font-size:11px;font-weight:700;cursor:pointer;'>📋 Copiar</button></td>",
            "</tr>"
          ].join("")).join(""),
        "</tbody></table></div>",
      "</div>"
    ].join("");

    modalOverlay.classList.add("open");

    const sel = document.getElementById("ir-sel-ano");
    if (sel) sel.onchange = () => abrirModalIR_(sel.value);

    modalBody.querySelectorAll(".ir-btn-copy").forEach(btn => {
      btn.onclick = function () {
        const item = (window._irBensCache || [])[Number(this.dataset.idx)];
        if (item) copiarTextoIR_(item.descReceita, this);
      };
    });
  }

function montarBotaoIR_() {
  if (document.getElementById("btn-informe-ir")) return;
  const btnAt = Array.from(document.querySelectorAll("button")).find(b => /atualizar/i.test(b.textContent || ""));
  const topBar = btnAt ? btnAt.parentElement : null;
  if (!topBar) return;

  const btn = document.createElement("button");
  btn.id = "btn-informe-ir";
  btn.type = "button";
  btn.className = "btn";
  btn.style.cssText = "background:rgba(16,185,129,0.14);color:#059669;border:1px solid rgba(16,185,129,0.35);";
  btn.textContent = "🧾 Informe IR";
  btn.onclick = () => abrirModalIR_(2026);

  const btnRetro = document.getElementById("btn-retrospectiva-anual");
  if (btnRetro) btnRetro.insertAdjacentElement("afterend", btn);
      else topBar.insertBefore(btn, topBar.firstChild);
  }

  setInterval(montarBotaoIR_, 1000);
})();
