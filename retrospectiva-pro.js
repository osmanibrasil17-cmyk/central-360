(function () {
  const MESES_NUM = {
    "jan": 1, "fev": 2, "mar": 3, "abr": 4, "mai": 5, "jun": 6,
    "jul": 7, "ago": 8, "set": 9, "out": 10, "nov": 11, "dez": 12
  };
  const NOMES_MESES = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"];

  function parseMesAno_(str) {
    const s = String(str || "").trim().toLowerCase();
    const m1 = s.match(/^([a-z]{3})\.?\/(\d{2})$/);
    if (m1 && MESES_NUM[m1[1]]) {
      return { mes: MESES_NUM[m1[1]], ano: 2000 + Number(m1[2]) };
    }
    const m2 = s.match(/^(\d{4})-(\d{2})/);
    if (m2) {
      return { mes: Number(m2[2]), ano: Number(m2[1]) };
    }
    return null;
  }

  function renderizarRetrospectiva_(anoSel) {
    const modalTitle = document.getElementById("modal-title");
    const modalBody = document.getElementById("modal-body");
    const modalOverlay = document.getElementById("modal-overlay");
    if (!modalTitle || !modalBody || !modalOverlay || typeof DATA === "undefined" || !DATA) return;

    const ano = Number(anoSel || 2026);
    const oculto = document.body.classList.contains("privacy-on") || document.body.classList.contains("mx-privado");
    const valFmt = (v) => oculto ? "R$ •••••" : fmtBRL(v);

    // 1. Evolução patrimonial nos 12 meses do ano selecionado
    const evPat = Array.isArray(DATA.evolucaoPatrimonio) ? DATA.evolucaoPatrimonio : [];
    const porMes = {};
    evPat.forEach(item => {
      const p = parseMesAno_(item.mes);
      if (p && p.ano === ano) {
        porMes[p.mes] = Number(item.total || 0);
      }
    });

    // Pega dezembro do ano anterior como base de janeiro (se existir)
    let baseDezAnt = 0;
    evPat.forEach(item => {
      const p = parseMesAno_(item.mes);
      if (p && p.ano === (ano - 1) && p.mes === 12) baseDezAnt = Number(item.total || 0);
    });

    const mesesPresentes = Object.keys(porMes).map(Number).sort((a, b) => a - b);
    const patInicial = baseDezAnt > 0 ? baseDezAnt : (mesesPresentes.length ? porMes[mesesPresentes[0]] : Number(DATA.kpis?.patrimonioAtual || 0));
    const patFinal = mesesPresentes.length ? porMes[mesesPresentes[mesesPresentes.length - 1]] : Number(DATA.kpis?.patrimonioAtual || 0);
    const varPatRS = patFinal - patInicial;
    const varPatPct = patInicial > 0 ? (varPatRS / patInicial) * 100 : 0;

    // 2. Proventos e Renda Extra do ano selecionado
    const listaProv = Array.isArray(DATA.proventos) ? DATA.proventos : [];
    let provInvest = 0;
    let rendaExtra = 0;
    const mapaPagadores = {};

    listaProv.forEach(p => {
      const pMes = parseMesAno_(p.mesRef) || parseMesAno_(String(p.data || "").split("/").reverse().join("-"));
      if (!pMes || pMes.ano !== ano) return;
      const v = Number(p.valor || 0);
      const cls = String(p.classe || "");
      const tk = String(p.ticker || "").trim().toUpperCase();
      const ehExtra = /extra|uber|99|salário|salario|promo/i.test(cls + " " + tk);

      if (ehExtra) {
        rendaExtra += v;
      } else {
        provInvest += v;
        if (tk) {
          if (!mapaPagadores[tk]) mapaPagadores[tk] = { ticker: tk, classe: cls, total: 0 };
          mapaPagadores[tk].total += v;
        }
      }
    });

    const top5 = Object.values(mapaPagadores).sort((a, b) => b.total - a.total).slice(0, 5);
    const totalColhidoAno = provInvest + rendaExtra;
    const valorizacaoCotaRS = varPatRS - totalColhidoAno;

    // 3. Benchmarks acumulados
    const b = DATA.benchmarks || {};
    const fmtBench = (v) => {
      const n = Number(v || 0) * 100;
      const cor = n > 0 ? "#10b981" : (n < 0 ? "#f43f5e" : "#94a3b8");
      const seta = n > 0 ? "▲ +" : (n < 0 ? "▼ " : "• ");
      return "<strong style='color:" + cor + ";'>" + seta + n.toFixed(2).replace(".", ",") + "%</strong>";
    };

    // 4. Barras Mês a Mês (Jan a Dez)
    const diffsMes = [];
    for (let m = 1; m <= 12; m++) {
      const atualM = porMes[m];
      if (!atualM) {
        diffsMes.push({ mes: NOMES_MESES[m - 1], diff: null });
        continue;
      }
      const antM = m === 1 ? baseDezAnt : porMes[m - 1];
      const diff = antM > 0 ? (atualM - antM) : 0;
      diffsMes.push({ mes: NOMES_MESES[m - 1], diff });
    }
    const maxAbs = Math.max(1, ...diffsMes.map(d => Math.abs(d.diff || 0)));

    const barrasHtml = diffsMes.map(d => {
      if (d.diff === null) {
        return "<div style='display:flex;flex-direction:column;align-items:center;gap:4px;flex:1;'>" +
          "<div style='height:54px;display:flex;align-items:flex-end;'><div style='width:14px;height:4px;border-radius:4px;background:rgba(148,163,184,0.2);'></div></div>" +
          "<span style='font-size:10px;color:var(--text-muted);'>" + d.mes + "</span></div>";
      }
      const pos = d.diff >= 0;
      const cor = pos ? "#10b981" : "#f43f5e";
      const alt = Math.max(8, Math.round((Math.abs(d.diff) / maxAbs) * 52));
      return "<div title='" + d.mes + ": " + (oculto ? "••••" : ((pos ? "+" : "") + fmtBRL(d.diff))) + "' style='display:flex;flex-direction:column;align-items:center;gap:4px;flex:1;'>" +
        "<div style='height:54px;display:flex;align-items:flex-end;'>" +
          "<div style='width:14px;height:" + alt + "px;border-radius:5px 5px 2px 2px;background:" + cor + ";'></div>" +
        "</div>" +
        "<span style='font-size:10px;font-weight:700;color:" + cor + ";'>" + d.mes + "</span></div>";
    }).join("");

    const top5Html = top5.length > 0
      ? top5.map((it, i) => [
          "<div style='display:flex;justify-content:space-between;align-items:center;padding:7px 10px;border-radius:9px;background:rgba(148,163,184,0.08);margin-bottom:6px;font-size:12.5px;'>",
            "<span><strong style='color:#0284c7;margin-right:6px;'>#" + (i + 1) + "</strong> <strong>" + it.ticker + "</strong> <span style='font-size:11px;color:var(--text-muted);'>(" + it.classe + ")</span></span>",
            "<strong style='color:#10b981;'>" + valFmt(it.total) + "</strong>",
          "</div>"
        ].join("")).join("")
      : "<div style='font-size:12px;color:var(--text-muted);padding:8px 0;'>Sem proventos registrados neste ano ainda.</div>";

    modalTitle.innerHTML = "📅 RETROSPECTIVA " + ano +
      " <select id='retro-sel-ano' style='margin-left:8px;height:28px !important;font-size:12px !important;padding:0 8px !important;border-radius:8px !important;'>" +
        "<option value='2026'" + (ano === 2026 ? " selected" : "") + ">2026</option>" +
        "<option value='2027'" + (ano === 2027 ? " selected" : "") + ">2027</option>" +
      "</select>";

    modalBody.innerHTML = [
      "<div class='modal-grid' style='grid-template-columns:repeat(auto-fit,minmax(145px,1fr));margin-bottom:12px;'>",
        "<div class='modal-stat'><div class='modal-stat-lbl'>Patrimônio Início</div><div class='modal-stat-val'>" + valFmt(patInicial) + "</div></div>",
        "<div class='modal-stat'><div class='modal-stat-lbl'>Patrimônio Final</div><div class='modal-stat-val'>" + valFmt(patFinal) + "</div></div>",
        "<div class='modal-stat'><div class='modal-stat-lbl'>Variação no Ano</div><div class='modal-stat-val' style='color:" + (varPatRS >= 0 ? "#10b981" : "#f43f5e") + ";'>" + (oculto ? "••••" : ((varPatRS >= 0 ? "+" : "") + fmtBRL(varPatRS))) + "</div></div>",
        "<div class='modal-stat'><div class='modal-stat-lbl'>Total Colhido (" + ano + ")</div><div class='modal-stat-val' style='color:#10b981;'>" + valFmt(totalColhidoAno) + "</div></div>",
      "</div>",

      "<div style='padding:11px 13px;border-radius:12px;background:rgba(56,189,248,0.08);border:1px solid rgba(56,189,248,0.25);margin-bottom:12px;'>",
        "<div style='font-size:11px;font-weight:800;color:#0284c7;margin-bottom:8px;'>💡 DE ONDE VEIO O RESULTADO EM " + ano + "</div>",
        "<div style='display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:8px;font-size:12px;'>",
          "<div><span style='color:var(--text-muted);display:block;'>Proventos (Ativos/RF)</span><strong style='color:#10b981;'>+" + valFmt(provInvest) + "</strong></div>",
          "<div><span style='color:var(--text-muted);display:block;'>Renda Extra (Uber/Promos)</span><strong style='color:#38bdf8;'>+" + valFmt(rendaExtra) + "</strong></div>",
          "<div><span style='color:var(--text-muted);display:block;'>Oscilação de Mercado</span><strong style='color:" + (valorizacaoCotaRS >= 0 ? "#10b981" : "#f43f5e") + ";'>" + (oculto ? "••••" : ((valorizacaoCotaRS >= 0 ? "+" : "") + fmtBRL(valorizacaoCotaRS))) + "</strong></div>",
        "</div>",
      "</div>",

      "<div style='padding:11px 13px;border-radius:12px;background:rgba(148,163,184,0.07);border:1px solid var(--border);margin-bottom:12px;'>",
        "<div style='font-size:11px;font-weight:800;margin-bottom:8px;'>📊 MÊS A MÊS NO ANO (VERDE = ALTA | VERMELHO = QUEDA)</div>",
        "<div style='display:flex;align-items:flex-end;gap:4px;padding-top:4px;'>" + barrasHtml + "</div>",
      "</div>",

      "<div style='display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:12px;'>",
        "<div>",
          "<div style='font-size:11px;font-weight:800;margin-bottom:8px;'>🏆 QUEM MAIS TE PAGOU EM " + ano + "</div>",
          top5Html,
        "</div>",
        "<div style='padding:11px 13px;border-radius:12px;background:rgba(148,163,184,0.07);border:1px solid var(--border);'>",
          "<div style='font-size:11px;font-weight:800;margin-bottom:8px;'>⚖️ CARTEIRA VS. BENCHMARKS</div>",
          "<div style='display:flex;justify-content:space-between;font-size:12.5px;margin-bottom:6px;'><span>Sua Carteira (Série):</span>" + fmtBench(b.carteira) + "</div>",
          "<div style='display:flex;justify-content:space-between;font-size:12.5px;margin-bottom:6px;'><span>CDI Acumulado:</span>" + fmtBench(b.cdi) + "</div>",
          "<div style='display:flex;justify-content:space-between;font-size:12.5px;margin-bottom:6px;'><span>IFIX Acumulado:</span>" + fmtBench(b.ifix) + "</div>",
          "<div style='display:flex;justify-content:space-between;font-size:12.5px;'><span>Ibovespa Acumulado:</span>" + fmtBench(b.ibov) + "</div>",
        "</div>",
      "</div>"
    ].join("");

    modalOverlay.classList.add("open");
    const sel = document.getElementById("retro-sel-ano");
    if (sel) sel.onchange = () => renderizarRetrospectiva_(sel.value);
  }

  function montarBotaoRetrospectiva_() {
  if (document.getElementById("btn-retrospectiva-anual")) return;
  const btnAt = Array.from(document.querySelectorAll("button")).find(b => /atualizar/i.test(b.textContent || ""));
  const topBar = btnAt ? btnAt.parentElement : null;
  if (!topBar) return;

  const btn = document.createElement("button");
  btn.id = "btn-retrospectiva-anual";
  btn.type = "button";
  btn.className = "btn";
  btn.style.cssText = "background:rgba(139,92,246,0.14);color:#7c3aed;border:1px solid rgba(139,92,246,0.35);";
  btn.textContent = "📅 Retrospectiva 2026";
  btn.onclick = () => renderizarRetrospectiva_(2026);
      topBar.insertBefore(btn, topBar.firstChild);
  }

  setInterval(montarBotaoRetrospectiva_, 1000);
})();
