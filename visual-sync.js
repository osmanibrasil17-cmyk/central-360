(function () {
  const CORES_DESPESAS = {
    "aluguel": "#f43f5e",
    "agua": "#f97316",
    "água": "#f97316",
    "comida": "#06b6d4",
    "comida fora": "#3b82f6",
    "outros": "#10b981",
    "energia": "#8b5cf6",
    "transporte": "#eab308",
    "saude": "#ec4899",
    "saúde": "#ec4899",
    "lazer": "#14b8a6"
  };

  const CORES_CLASSES = {
    "renda fixa": "#38bdf8",
    "fii papel": "#10b981",
    "papel": "#10b981",
    "fii tijolo": "#f59e0b",
    "tijolo": "#f59e0b",
    "fii": "#10b981",
    "acoes": "#8b5cf6",
    "ações": "#8b5cf6",
    "cetipado": "#06b6d4",
    "cetipados": "#06b6d4",
    "cripto": "#f97316",
    "etf": "#ec4899",
    "extra": "#22c55e",
    "uber": "#22c55e"
  };

  function injetarEstiloAppleWise_() {
    if (document.getElementById("style-apple-wise")) return;

    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = "https://googleapis.com";
    document.head.appendChild(link);

    const st = document.createElement("style");
    st.id = "style-apple-wise";
    st.textContent = `
      body, button, input, select, table {
        font-family: -apple-system, BlinkMacSystemFont, 'Plus Jakarta Sans', 'Segoe UI', sans-serif !important;
        -webkit-font-smoothing: antialiased;
        letter-spacing: -0.01em;
      }
      .kpi-val, .modal-stat-val, td, .sensitive-val {
        font-variant-numeric: tabular-nums !important;
      }
      .card {
        border-radius: 20px !important;
        box-shadow: 0 8px 28px rgba(15, 23, 42, 0.06) !important;
      }
      /* Corrige coluna Descrição espremida no celular */
      #tbl-desp-diarias {
        min-width: 520px !important;
        width: 100% !important;
      }
      #tbl-desp-diarias td:last-child, #tbl-desp-diarias th:last-child {
        min-width: 190px !important;
        white-space: normal !important;
        line-height: 1.35;
      }
      .pill-sync {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 4px 11px;
        border-radius: 999px;
        font-size: 12px;
        font-weight: 700;
        white-space: nowrap;
      }
    `;
    document.head.appendChild(st);
  }

  function normTxt_(s) {
    return String(s || "").trim().toLowerCase();
  }

  function corPorMapa_(texto, mapa) {
    const k = normTxt_(texto);
    if (mapa[k]) return mapa[k];
    for (const chave in mapa) {
      if (k.includes(chave)) return mapa[chave];
    }
    return null;
  }
  
  function estilizarPill_(el, hex) {
    if (!el || !hex) return;
    el.classList.add("pill-sync");
    el.style.backgroundColor = hex + "22";
    el.style.color = hex;
    el.style.border = "1px solid " + hex + "55";
  }

    function atualizarTermometroCategorias_() {
    const tbl = document.getElementById("tbl-cats");
    if (!tbl) return;
    const parseVal = s => parseFloat(String(s || "").replace(/[^\d,-]/g, "").replace(",", ".")) || 0;

    tbl.querySelectorAll("tbody tr").forEach(tr => {
      const tds = tr.querySelectorAll("td");
      if (tds.length < 3) return;
      const gasto = parseVal(tds[1].textContent);
      const media = parseVal(tds[2].textContent);
      const pct = media > 0 ? (gasto / media) * 100 : (gasto > 0 ? 100 : 0);

      let cor = "#3b82f6"; // Azul (< 80%: gasto baixo / folgado)
      let bg = "rgba(59,130,246,0.16)";
      if (pct > 120) {
        cor = "#ef4444"; // Vermelho (> 120%: estourou)
        bg = "rgba(239,68,68,0.16)";
      } else if (pct > 102) {
        cor = "#eab308"; // Amarelo (102% a 120%: passou um pouco)
        bg = "rgba(234,179,8,0.18)";
      } else if (pct >= 80) {
        cor = "#10b981"; // Verde (80% a 102%: valor exato / dentro do previsto)
        bg = "rgba(16,185,129,0.16)";
      }

      // Troca emojis (🟢🟡🔴🔵) por 1 bolinha CSS real e preserva a lupa 🔍
      const htmlCel = tds[0].innerHTML;
      if (/🟢|🟡|🔴|🔵/.test(htmlCel)) {
        tds[0].innerHTML = htmlCel.replace(/(?:🟢|🟡|🔴|🔵)/gu, '<span class="cat-dot-real" style="display:inline-block;width:10px;height:10px;border-radius:50%;margin-right:6px;vertical-align:middle;"></span>');
      }
      tds[0].querySelectorAll(".cat-dot-real").forEach(dot => {
        dot.style.setProperty("background-color", cor, "important");
        dot.style.setProperty("box-shadow", "0 0 8px " + cor + "88", "important");
      });

      // Pinta a barra de progresso interna da primeira célula
      tds[0].querySelectorAll("div > div, span > span").forEach(bar => {
        if (bar.offsetWidth > 18 && bar.offsetHeight <= 10) {
          bar.style.setProperty("background", cor, "important");
        }
      });

      // Pinta pílula de % se existir na última coluna
      const lastTd = tds[tds.length - 1];
      if (lastTd && lastTd.textContent.includes("%")) {
        const target = lastTd.querySelector("span") || lastTd;
        target.style.setProperty("background-color", bg, "important");
        target.style.setProperty("color", cor, "important");
      }
    });
  }

  function sincronizarCoresTabelasECharts_() {
    // 1. Lançamentos Diários (mesma cor do gráfico de rosca de Despesas)
    const tblDiarias = document.getElementById("tbl-desp-diarias");
    if (tblDiarias) {
      tblDiarias.querySelectorAll("tbody tr").forEach(tr => {
        const tdCat = tr.querySelectorAll("td")[1];
        if (!tdCat) return;
        const alvo = tdCat.querySelector("span") || tdCat;
        const cor = corPorMapa_(alvo.textContent, CORES_DESPESAS);
        if (cor) {
          if (alvo === tdCat) {
            const txt = tdCat.textContent.trim();
            tdCat.innerHTML = '<span class="pill-sync">' + txt + '</span>';
            estilizarPill_(tdCat.querySelector("span"), cor);
          } else {
            estilizarPill_(alvo, cor);
          }
        }
      });
    }

    // 2. Demais tabelas (Investimentos, Proventos, Valuation)
    document.querySelectorAll("table tbody tr").forEach(tr => {
      if (tr.closest("#tbl-desp-diarias") || tr.closest("#tbl-cats")) return;
      tr.querySelectorAll("td").forEach(td => {
        const sp = td.querySelector(".badge, span");
        if (!sp) return;
        const cor = corPorMapa_(sp.textContent, CORES_CLASSES);
        if (cor) estilizarPill_(sp, cor);
      });
    });

    // 3. Sincroniza cores do Gráfico de Rosca de Despesas (Chart.js)
    if (typeof Chart !== "undefined" && Chart.instances) {
      Object.values(Chart.instances).forEach(ch => {
        if (!ch || !ch.data || !Array.isArray(ch.data.labels)) return;
        const labels = ch.data.labels;
        const ehDespesa = labels.some(l => corPorMapa_(l, CORES_DESPESAS));
        if (ehDespesa && ch.data.datasets && ch.data.datasets[0]) {
          const novasCores = labels.map((l, i) => corPorMapa_(l, CORES_DESPESAS) || ch.data.datasets[0].backgroundColor[i]);
          const atual = JSON.stringify(ch.data.datasets[0].backgroundColor);
          if (atual !== JSON.stringify(novasCores)) {
            ch.data.datasets[0].backgroundColor = novasCores;
            ch.update("none");
          }
        }
      });
    }
  }

  function atualizarFaltaReceberProventos_() {
    const secProv = document.getElementById("sec-proventos");
    if (!secProv || typeof DATA === "undefined" || !DATA || !DATA.kpis) return;
    let pill = document.getElementById("pill-falta-receber");
    if (!pill) {
      const hdr = secProv.querySelector(".card h3, .card .card-hdr");
      if (hdr && hdr.parentElement) {
        pill = document.createElement("div");
        pill.id = "pill-falta-receber";
        pill.style.cssText = "margin:8px 0 12px 0;padding:10px 14px;border-radius:12px;background:rgba(16,185,129,0.1);border:1px solid rgba(16,185,129,0.28);font-size:13px;display:flex;justify-content:space-between;align-items:center;";
        hdr.parentElement.insertBefore(pill, hdr.nextSibling);
      }
    }
    if (pill && typeof fmtBRL === "function") {
      const rec = Number(DATA.kpis.proventosMesAtual ?? DATA.kpis.proventosMesCard ?? 0);
      const prev = Number(DATA.kpis.proventosPrevistoMes || 0);
      const falta = Math.max(0, prev - rec);
      pill.innerHTML = '<span>💰 <b>A Receber até o fim do mês:</b> <span class="sensitive-val" style="color:#10b981;font-weight:800;">' + fmtBRL(falta) + '</span></span><span style="font-size:12px;color:var(--text-muted);">Previsto: <b class="sensitive-val">' + fmtBRL(prev) + '</b></span>';
    }
  }

  function rodarVisualSync_() {
    injetarEstiloAppleWise_();
    atualizarTermometroCategorias_();
    sincronizarCoresTabelasECharts_();
    atualizarFaltaReceberProventos_();
  }

  rodarVisualSync_();
  setInterval(rodarVisualSync_, 1200);
})();
