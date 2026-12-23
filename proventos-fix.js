(function () {
  function corrigirTabelaProventos_() {
    const sec = document.getElementById("sec-proventos");
    if (!sec || typeof DATA === "undefined" || !DATA) return;

    const card = Array.from(sec.querySelectorAll(".card")).find(c => /proventos por ativo/i.test(c.textContent || ""));
    if (!card) return;
    const tbody = card.querySelector("tbody");
    if (!tbody) return;

    const selMes = card.querySelector("select");
    const mesSel = String(selMes && selMes.value ? selMes.value : (typeof getMesAtualStr === "function" ? getMesAtualStr() : "")).trim().toLowerCase();

    const listaProv = Array.isArray(DATA.proventos) ? DATA.proventos : [];
    const listaRV = Array.isArray(DATA.ativosRV) ? DATA.ativosRV : [];
    const mapaAtivos = {};
    listaRV.forEach(a => {
      const tk = String(a.ticker || "").trim().toUpperCase();
      if (tk) mapaAtivos[tk] = a;
    });

    // Descobre o mês anterior no histórico para comparar corretamente
    const matriz = Array.isArray(DATA.matrizProv) ? DATA.matrizProv : [];
    const idxMes = matriz.findIndex(m => String(m.mes || "").trim().toLowerCase() === mesSel);
    const mesAntStr = (idxMes > 0 && matriz[idxMes - 1]) ? String(matriz[idxMes - 1].mes || "").trim().toLowerCase() : "";

    const somaMesAntPorTk = {};
    if (mesAntStr) {
      listaProv.forEach(p => {
        if (String(p.mesRef || "").trim().toLowerCase() === mesAntStr) {
          const tk = String(p.ticker || "").trim().toUpperCase();
          somaMesAntPorTk[tk] = (somaMesAntPorTk[tk] || 0) + Number(p.valor || 0);
        }
      });
    }

    // Filtra lançamentos do mês selecionado (mostra cada entrada individualmente, ex: 2x Uber)
    const doMes = listaProv.filter(p => String(p.mesRef || "").trim().toLowerCase() === mesSel);
    const totalMes = doMes.reduce((s, p) => s + Number(p.valor || 0), 0);

    const sig = mesSel + "|" + doMes.length + "|" + totalMes.toFixed(2);
    if (tbody.dataset.pfSig === sig && tbody.querySelector(".pf-row-ok")) return;
    tbody.dataset.pfSig = sig;

    const badgeTot = Array.from(card.querySelectorAll("span, div")).find(el => /total recebido:/i.test(el.textContent || ""));
    if (badgeTot) badgeTot.textContent = "Total Recebido: " + fmtBRL(totalMes);

    if (doMes.length === 0) {
      tbody.innerHTML = "<tr><td colspan='9' style='text-align:center;padding:16px;color:var(--text-muted);'>Nenhum lançamento neste mês.</td></tr>";
      return;
    }

    tbody.innerHTML = doMes.map(p => {
      const tk = String(p.ticker || "").trim().toUpperCase();
      const ativo = mapaAtivos[tk];
      const ehExtra = /extra|uber|99|salário|salario/i.test(String(p.classe || "") + " " + tk);

      const cotas = ehExtra ? "—" : (ativo && Number(ativo.qtde) > 0 ? Number(ativo.qtde) : (Number(p.qtde) > 0 ? Number(p.qtde) : 1));
      const porCota = (!ehExtra && typeof cotas === "number" && cotas > 0) ? (Number(p.valor || 0) / cotas) : Number(p.valor || 0);

      // DY Mês (%) = Valor recebido / Posição atual (ou investido) do ativo
      const baseValor = ativo ? Math.max(Number(ativo.atual || 0), Number(ativo.investido || 0)) : 0;
      const dyMes = (!ehExtra && baseValor > 0) ? ((Number(p.valor || 0) / baseValor) * 100) : null;

      // Vs. Mês Anterior comparado pelo total do ativo no mês anterior
      const antVal = somaMesAntPorTk[tk] || 0;
      let vsHtml = "<span style='color:var(--text-muted);font-size:11px;'>• 0,0%</span>";
      if (antVal > 0) {
        const diffPct = ((Number(p.valor || 0) - antVal) / antVal) * 100;
        const cor = diffPct > 0 ? "#10b981" : (diffPct < 0 ? "#f43f5e" : "var(--text-muted)");
        const seta = diffPct > 0 ? "▲ +" : (diffPct < 0 ? "▼ " : "• ");
        vsHtml = "<span style='color:" + cor + ";font-weight:700;font-size:11px;'>" + seta + diffPct.toFixed(1).replace(".", ",") + "%</span>";
      } else {
        vsHtml = "<span style='color:#38bdf8;font-weight:700;font-size:11px;'>NOVO</span>";
      }

      const obsTag = p.obs ? (" <span style='font-size:11px;color:var(--text-muted);'>(" + p.obs + ")</span>") : "";

      return [
        "<tr class='pf-row-ok'>",
          "<td><strong>" + tk + "</strong>" + obsTag + "</td>",
          "<td style='white-space:nowrap;'>" + (p.data || "—") + "</td>",
          "<td><span class='badge badge-green'>" + (p.classe || "—") + "</span></td>",
          "<td>" + cotas + "</td>",
          "<td class='sensitive-val'>" + fmtBRL(porCota) + "</td>",
          "<td class='sensitive-val'><strong>" + fmtBRL(p.valor) + "</strong></td>",
          "<td>" + (dyMes !== null ? ("<span style='color:#10b981;font-weight:700;'>" + dyMes.toFixed(2).replace(".", ",") + "%</span>") : "—") + "</td>",
          "<td>" + vsHtml + "</td>",
          "<td style='text-align:right;'>",
            p.row ? ("<button type='button' onclick='excluirProvento(" + p.row + ")' title='Excluir' style='border:none;background:rgba(244,63,94,0.14);color:#e11d48;border-radius:6px;padding:4px 8px;cursor:pointer;'>🗑️</button>") : "",
          "</td>",
        "</tr>"
      ].join("");
    }).join("");
  }

  setInterval(corrigirTabelaProventos_, 600);
})();
