(function () {
  const MESES_ORD = ["jan.", "fev.", "mar.", "abr.", "mai.", "jun.", "jul.", "ago.", "set.", "out.", "nov.", "dez."];

  function obterMesAnterior_(mesStr) {
    const m = String(mesStr || "").trim().toLowerCase().match(/^([a-z]{3}\.?)\/(\d{2})$/);
    if (!m) return "";
    const nome = m[1].endsWith(".") ? m[1] : (m[1] + ".");
    const idx = MESES_ORD.indexOf(nome);
    let ano = Number(m[2]);
    if (idx === -1) return "";
    let idxAnt = idx - 1;
    if (idxAnt < 0) {
      idxAnt = 11;
      ano = ano - 1;
    }
    return MESES_ORD[idxAnt] + "/" + String(ano).padStart(2, "0");
  }

  function injetarCssProventosFix_() {
    if (document.getElementById("style-proventos-fix")) return;
    const st = document.createElement("style");
    st.id = "style-proventos-fix";
    st.textContent = [
      "#sec-proventos table th:nth-child(n+10),",
      "#sec-proventos table td:nth-child(n+10) { display: none !important; }"
    ].join("\n");
    document.head.appendChild(st);
  }

  function corrigirTabelaProventos_() {
    injetarCssProventosFix_();
    const sec = document.getElementById("sec-proventos");
    if (!sec || typeof DATA === "undefined" || !DATA) return;

    const card = Array.from(sec.querySelectorAll(".card")).find(c => /proventos por ativo/i.test(c.textContent || ""));
    if (!card) return;
    const tbody = card.querySelector("tbody");
    if (!tbody) return;

    const selMes = card.querySelector("select");
    const mesSel = String(selMes && selMes.value ? selMes.value : (typeof getMesAtualStr === "function" ? getMesAtualStr() : "")).trim().toLowerCase();
    const mesAntStr = obterMesAnterior_(mesSel);

    const listaProv = Array.isArray(DATA.proventos) ? DATA.proventos : [];
    const listaRV = Array.isArray(DATA.ativosRV) ? DATA.ativosRV : [];
    const mapaAtivos = {};
    listaRV.forEach(a => {
      const tk = String(a.ticker || "").trim().toUpperCase();
      if (tk) mapaAtivos[tk] = a;
    });

    const somaMesAtualPorTk = {};
    const somaMesAntPorTk = {};
    listaProv.forEach(p => {
      const mRef = String(p.mesRef || "").trim().toLowerCase();
      const tk = String(p.ticker || "").trim().toUpperCase();
      if (!tk) return;
      if (mRef === mesSel) somaMesAtualPorTk[tk] = (somaMesAtualPorTk[tk] || 0) + Number(p.valor || 0);
      if (mesAntStr && mRef === mesAntStr) somaMesAntPorTk[tk] = (somaMesAntPorTk[tk] || 0) + Number(p.valor || 0);
    });

    const doMes = listaProv.filter(p => String(p.mesRef || "").trim().toLowerCase() === mesSel);
    const totalMes = doMes.reduce((s, p) => s + Number(p.valor || 0), 0);

    const sig = mesSel + "|" + mesAntStr + "|" + doMes.length + "|" + totalMes.toFixed(2);
    if (tbody.dataset.pfSig === sig && tbody.querySelector(".pf-row-ok") && !tbody.querySelector("td:nth-child(10)")) return;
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

      const baseValor = ativo ? Math.max(Number(ativo.atual || 0), Number(ativo.investido || 0)) : 0;
      const dyMes = (!ehExtra && baseValor > 0) ? ((Number(p.valor || 0) / baseValor) * 100) : null;

      const atualTk = somaMesAtualPorTk[tk] || Number(p.valor || 0);
      const antVal = somaMesAntPorTk[tk] || 0;
      let vsHtml = "<span style='color:#38bdf8;font-weight:700;font-size:11px;'>NOVO</span>";
      if (antVal > 0) {
        const diffPct = ((atualTk - antVal) / antVal) * 100;
        const cor = diffPct > 0.05 ? "#10b981" : (diffPct < -0.05 ? "#f43f5e" : "var(--text-muted)");
        const seta = diffPct > 0.05 ? "▲ +" : (diffPct < -0.05 ? "▼ " : "• ");
        vsHtml = "<span style='color:" + cor + ";font-weight:700;font-size:11px;'>" + seta + diffPct.toFixed(1).replace(".", ",") + "%</span>";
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
          "<td class='pf-td-del' style='text-align:right;white-space:nowrap;'>",
            p.row ? ("<button type='button' onclick='excluirProvento(" + p.row + ")' title='Excluir' style='border:none;background:rgba(244,63,94,0.14);color:#e11d48;border-radius:6px;padding:4px 8px;cursor:pointer;'>🗑️</button>") : "",
          "</td>",
        "</tr>"
      ].join("");
    }).join("");
  }

  setInterval(corrigirTabelaProventos_, 600);
})();
