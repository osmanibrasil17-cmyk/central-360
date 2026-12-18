(function () {
  function getUrl_() {
    return (typeof API_URL !== "undefined" ? API_URL : "") ||
           (typeof WEB_APP_URL !== "undefined" ? WEB_APP_URL : "") ||
           (typeof SCRIPT_URL !== "undefined" ? SCRIPT_URL : "") ||
           localStorage.getItem("central360_radar_api") || "";
  }

  async function postDespesa_(payload) {
    const url = getUrl_();
    if (!url) throw new Error("URL da API não encontrada.");
    const resp = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(payload)
    });
    const json = await resp.json();
    if (!json || json.ok === false) throw new Error((json && json.error) || "Falha ao salvar na planilha.");
    if (typeof DATA !== "undefined") Object.assign(DATA, json.data || json);
    if (typeof renderAll === "function") renderAll();
  }

  function atualizarCardsDisponivel_() {
    const sec = document.getElementById("sec-despesas");
    if (!sec || typeof DATA === "undefined" || !DATA || !DATA.despesas) return;

    const lblAntigo = document.getElementById("lbl-total-desp-mes");
    if (lblAntigo && lblAntigo.parentElement && lblAntigo.parentElement.id !== "dp-card-gasto") {
      lblAntigo.parentElement.style.display = "none";
    }

    const selMes = document.getElementById("filtro-mes-desp");
    const mesSel = String(selMes && selMes.value ? selMes.value : (typeof getMesAtualStr === "function" ? getMesAtualStr() : "")).trim().toLowerCase();
    const hist = Array.isArray(DATA.despesas.historico) ? DATA.despesas.historico : [];
    const rowMes = hist.find(h => String(h.mes || "").trim().toLowerCase() === mesSel);

    const gasto = rowMes ? Number(rowMes.gastos || 0) : Number(DATA.despesas.gastoMes || 0);
    const disponivel = rowMes ? Number(rowMes.entradas || 0) : (gasto + Number(DATA.despesas.saldoMes || 0));
    const saldo = rowMes ? Number(rowMes.saldo !== undefined ? rowMes.saldo : (disponivel - gasto)) : (disponivel - gasto);

    let box = document.getElementById("dp-cards-mes");
    if (!box) {
      box = document.createElement("div");
      box.id = "dp-cards-mes";
      box.style.cssText = "display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin:8px 0 12px;";
      const tblCats = document.getElementById("tbl-cats");
      const alvo = tblCats ? tblCats.closest(".table-wrap") || tblCats : null;
      if (alvo && alvo.parentElement) alvo.parentElement.insertBefore(box, alvo);
    }

    const sig = mesSel + ":" + disponivel + ":" + gasto + ":" + saldo;
    if (box.dataset.sig === sig) return;
    box.dataset.sig = sig;

    const corSaldo = saldo >= 0 ? "#10b981" : "#f43f5e";
    box.innerHTML = [
      "<div style='background:rgba(56,189,248,0.10);border:1px solid rgba(56,189,248,0.25);border-radius:10px;padding:9px 10px;'>",
        "<div style='font-size:10.5px;font-weight:700;color:var(--text-muted);'>DISPONÍVEL NO MÊS</div>",
        "<div class='sensitive-val' style='font-size:15px;font-weight:800;color:#0284c7;margin-top:2px;'>" + fmtBRL(disponivel) + "</div>",
      "</div>",
      "<div id='dp-card-gasto' style='background:rgba(244,63,94,0.10);border:1px solid rgba(244,63,94,0.25);border-radius:10px;padding:9px 10px;'>",
        "<div style='font-size:10.5px;font-weight:700;color:var(--text-muted);'>TOTAL GASTO (" + (mesSel || "MÊS") + ")</div>",
        "<div class='sensitive-val' style='font-size:15px;font-weight:800;color:#e11d48;margin-top:2px;'>" + fmtBRL(gasto) + "</div>",
      "</div>",
      "<div style='background:rgba(16,185,129,0.10);border:1px solid rgba(16,185,129,0.25);border-radius:10px;padding:9px 10px;'>",
        "<div style='font-size:10.5px;font-weight:700;color:var(--text-muted);'>SALDO LIVRE</div>",
        "<div class='sensitive-val' style='font-size:15px;font-weight:800;color:" + corSaldo + ";margin-top:2px;'>" + fmtBRL(saldo) + "</div>",
      "</div>"
    ].join("");
  }

  function localizarTabelaLancamentos_() {
    const sec = document.getElementById("sec-despesas");
    if (!sec) return null;
    const direta = document.getElementById("tbl-lanc-diarios");
    if (direta) return direta;
    const tabelas = Array.from(sec.querySelectorAll("table"));
    return tabelas.find(t => t.id !== "tbl-cats" && /descrição|data/i.test(t.textContent || "")) || tabelas[tabelas.length - 1] || null;
  }

  function abrirResultadoBuscaDetalhado_() {
    const inp = document.getElementById("dp-busca-txt");
    const termo = String(inp?.value || "").trim();
    if (!termo) {
      if (typeof showToast === "function") showToast("Digite um nome (ex: Atacadão) para procurar.");
      if (inp) inp.focus();
      return;
    }

    const lista = Array.isArray(DATA?.detalhesDespesas) ? DATA.detalhesDespesas : [];
    const termoLow = termo.toLowerCase();
    const encontrados = lista.filter(item => {
      const txt = `${item.data || ""} ${item.mesRef || ""} ${item.categoria || ""} ${item.obs || ""}`.toLowerCase();
      return txt.includes(termoLow);
    });

    const soma = encontrados.reduce((s, x) => s + Number(x.valor || 0), 0);
    const modalTitle = document.getElementById("modal-title");
    const modalBody = document.getElementById("modal-body");
    const modalOverlay = document.getElementById("modal-overlay");

    if (modalTitle && modalBody && modalOverlay) {
      modalTitle.textContent = `Histórico: "${termo.toUpperCase()}"`;
      modalBody.innerHTML = [
        "<div class='modal-grid' style='grid-template-columns:1fr 1fr;margin-bottom:14px;'>",
          "<div class='modal-stat'><div class='modal-stat-lbl'>Ocorrências (Todos os Meses)</div><div class='modal-stat-val'>" + encontrados.length + (encontrados.length === 1 ? " vez" : " vezes") + "</div></div>",
          "<div class='modal-stat'><div class='modal-stat-lbl'>Total Gasto</div><div class='modal-stat-val sensitive-val' style='color:#e11d48;'>" + fmtBRL(soma) + "</div></div>",
        "</div>",
        "<div class='table-wrap'>",
          "<table>",
            "<thead><tr><th>Data</th><th>Mês</th><th>Categoria</th><th>O que foi comprado / Descrição</th><th style='text-align:right;'>Valor</th></tr></thead>",
            "<tbody>",
              encontrados.length
                ? encontrados.map(it => [
                    "<tr>",
                      "<td style='white-space:nowrap;'><b>" + (it.data || "—") + "</b></td>",
                      "<td style='white-space:nowrap;'><span class='badge badge-amber'>" + (it.mesRef || "—") + "</span></td>",
                      "<td style='white-space:nowrap;'><span class='badge badge-blue'>" + (it.categoria || "—") + "</span></td>",
                      "<td style='word-break:break-word;'>" + (it.obs || "—") + "</td>",
                      "<td class='sensitive-val' style='text-align:right;white-space:nowrap;'><b>" + fmtBRL(it.valor) + "</b></td>",
                    "</tr>"
                  ].join("")).join("")
                : "<tr><td colspan='5' style='text-align:center;padding:16px;color:var(--text-muted);'>Nenhum registro encontrado com \"" + termo + "\".</td></tr>",
            "</tbody>",
          "</table>",
        "</div>"
      ].join("");
      modalOverlay.classList.add("open");
    }
  }

  function injetarBotoesNasLinhas_() {
    const tbl = localizarTabelaLancamentos_();
    if (!tbl || typeof DATA === "undefined" || !DATA) return;
    const tbody = tbl.querySelector("tbody");
    if (!tbody) return;

    let barra = document.getElementById("dp-barra-busca");
    if (!barra) {
      barra = document.createElement("div");
      barra.id = "dp-barra-busca";
      barra.style.cssText = "display:flex;gap:8px;align-items:center;margin:10px 0 12px;";
      barra.innerHTML = [
        "<input type='text' id='dp-busca-txt' class='inp' placeholder='🔍 Buscar gasto (ex: Atacadão, Cabeleireiro, Uber...)' style='flex:1;' />",
        "<button type='button' id='dp-btn-procurar' class='btn btn-primary' style='white-space:nowrap;'>🔍 Procurar</button>"
      ].join("");
      const wrap = tbl.closest(".table-wrap") || tbl;
      wrap.parentElement.insertBefore(barra, wrap);

      const inp = document.getElementById("dp-busca-txt");
      const btnProc = document.getElementById("dp-btn-procurar");
      inp.oninput = () => {
        tbody.dataset.dpDone = "";
        injetarBotoesNasLinhas_();
      };
      inp.onkeydown = (e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          abrirResultadoBuscaDetalhado_();
        }
      };
      btnProc.onclick = abrirResultadoBuscaDetalhado_;
    }

    const lista = Array.isArray(DATA.detalhesDespesas) ? DATA.detalhesDespesas : [];
    const termo = String(document.getElementById("dp-busca-txt")?.value || "").trim().toLowerCase();
    const selMes = document.getElementById("filtro-mes-desp");
    const mesSel = String(selMes && selMes.value ? selMes.value : (typeof getMesAtualStr === "function" ? getMesAtualStr() : "")).trim().toLowerCase();

    const filtrados = lista.filter(item => {
      const okMes = termo ? true : (!mesSel || String(item.mesRef || "").trim().toLowerCase() === mesSel);
      const txt = `${item.data || ""} ${item.mesRef || ""} ${item.categoria || ""} ${item.obs || ""}`.toLowerCase();
      return okMes && (!termo || txt.includes(termo));
    });

    const soma = filtrados.reduce((s, x) => s + Number(x.valor || 0), 0);
    const cardLanc = tbl.closest(".card");
    if (cardLanc) {
      const badge = Array.from(cardLanc.querySelectorAll("span, div")).find(el => /lançamentos\s*•/i.test(el.textContent || ""));
      if (badge) badge.textContent = `${filtrados.length} ${filtrados.length === 1 ? "lançamento" : "lançamentos"} • ${fmtBRL(soma)}`;
    }

    if (tbody.querySelector(".dp-btn-ed")) return;

    if (filtrados.length === 0) {
      tbody.innerHTML = "<tr><td colspan='4' style='text-align:center;padding:14px;color:var(--text-muted);'>Nenhum lançamento encontrado.</td></tr>";
      return;
    }

    window._dpItensAtuais = filtrados;
    tbody.innerHTML = filtrados.map((it, idx) => [
      "<tr>",
        "<td style='white-space:nowrap;'>" + (it.data || "") + "</td>",
        "<td><span class='badge badge-blue'>" + (it.categoria || "") + "</span></td>",
        "<td class='sensitive-val' style='white-space:nowrap;'><strong>" + fmtBRL(it.valor) + "</strong></td>",
        "<td>",
          "<div style='display:flex;align-items:center;justify-content:space-between;gap:8px;'>",
            "<span style='word-break:break-word;'>" + (it.obs || "—") + "</span>",
            "<span style='display:inline-flex;align-items:center;gap:6px;flex-shrink:0;'>",
              "<button type='button' class='dp-btn-ed' data-idx='" + idx + "' title='Editar' style='border:1px solid rgba(56,189,248,0.4);background:rgba(56,189,248,0.14);color:#0284c7;border-radius:6px;min-width:26px;height:26px;padding:0;cursor:pointer;font-size:13px;'>✏️</button>",
              "<button type='button' class='dp-btn-del' data-idx='" + idx + "' title='Excluir' style='border:1px solid rgba(244,63,94,0.4);background:rgba(244,63,94,0.14);color:#e11d48;border-radius:6px;min-width:26px;height:26px;padding:0;cursor:pointer;font-size:13px;'>🗑️</button>",
            "</span>",
          "</div>",
        "</td>",
      "</tr>"
    ].join("")).join("");

    tbody.querySelectorAll(".dp-btn-ed").forEach(btn => {
      btn.onclick = async function () {
        const it = (window._dpItensAtuais || [])[Number(this.dataset.idx)];
        if (!it) return;
        const novaObs = prompt("Editar descrição do gasto:", it.obs || "");
        if (novaObs === null) return;
        const novoValStr = prompt("Editar valor (R$):", Number(it.valor || 0).toFixed(2).replace(".", ","));
        if (novoValStr === null) return;
        const novoVal = parseFloat(novoValStr.replace(/\./g, "").replace(",", "."));
        if (!Number.isFinite(novoVal) || novoVal <= 0) return alert("Informe um valor válido.");
        try {
          if (typeof showToast === "function") showToast("Atualizando gasto...");
          await postDespesa_({ action: "editar_gasto", original: it, novo: { obs: novaObs.trim(), valor: novoVal } });
          injetarBotoesNasLinhas_();
          if (typeof showToast === "function") showToast("Gasto atualizado na planilha!");
        } catch (e) { alert(e.message); }
      };
    });

    tbody.querySelectorAll(".dp-btn-del").forEach(btn => {
      btn.onclick = async function () {
        const it = (window._dpItensAtuais || [])[Number(this.dataset.idx)];
        if (!it) return;
        if (!confirm(`Apagar "${it.obs || it.categoria}" (${it.data} • ${fmtBRL(it.valor)}) da planilha?`)) return;
        try {
          if (typeof showToast === "function") showToast("Excluindo lançamento...");
          await postDespesa_({ action: "excluir_gasto", original: it });
          injetarBotoesNasLinhas_();
          if (typeof showToast === "function") showToast("Lançamento excluído da planilha!");
        } catch (e) { alert(e.message); }
      };
    });
  }

  setInterval(() => {
    atualizarCardsDisponivel_();
    injetarBotoesNasLinhas_();
  }, 500);
})();
