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
      box.style.cssText = "display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin:10px 0 12px;";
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
      "<div style='background:rgba(244,63,94,0.10);border:1px solid rgba(244,63,94,0.25);border-radius:10px;padding:9px 10px;'>",
        "<div style='font-size:10.5px;font-weight:700;color:var(--text-muted);'>TOTAL GASTO</div>",
        "<div class='sensitive-val' style='font-size:15px;font-weight:800;color:#e11d48;margin-top:2px;'>" + fmtBRL(gasto) + "</div>",
      "</div>",
      "<div style='background:rgba(16,185,129,0.10);border:1px solid rgba(16,185,129,0.25);border-radius:10px;padding:9px 10px;'>",
        "<div style='font-size:10.5px;font-weight:700;color:var(--text-muted);'>SALDO LIVRE</div>",
        "<div class='sensitive-val' style='font-size:15px;font-weight:800;color:" + corSaldo + ";margin-top:2px;'>" + fmtBRL(saldo) + "</div>",
      "</div>"
    ].join("");
  }

  function atualizarBuscaEAcoes_() {
    const sec = document.getElementById("sec-despesas");
    if (!sec || typeof DATA === "undefined" || !DATA) return;

    const cardLanc = Array.from(sec.querySelectorAll(".card")).find(c => /lançamentos diários/i.test(c.textContent || ""));
    if (!cardLanc) return;
    const tbl = cardLanc.querySelector("table");
    if (!tbl) return;

    let barra = document.getElementById("dp-barra-busca");
    if (!barra) {
      barra = document.createElement("div");
      barra.id = "dp-barra-busca";
      barra.style.cssText = "display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:10px 0 12px;";
      barra.innerHTML = [
        "<input type='text' id='dp-busca-txt' class='inp' placeholder='🔍 Buscar gasto (ex: Carrefour, Atacadão, Uber...)' style='flex:1;min-width:210px;' />",
        "<select id='dp-busca-escopo' class='inp' style='min-width:145px;'>",
          "<option value='mes'>Mês selecionado</option>",
          "<option value='todos'>Todos os meses</option>",
        "</select>",
        "<span id='dp-busca-resumo' style='font-size:12px;font-weight:700;color:var(--text-muted);'></span>"
      ].join("");
      const wrap = tbl.closest(".table-wrap") || tbl;
      wrap.parentElement.insertBefore(barra, wrap);

      document.getElementById("dp-busca-txt").oninput = renderTabelaFiltrada_;
      document.getElementById("dp-busca-escopo").onchange = renderTabelaFiltrada_;
    }

    const trHead = tbl.querySelector("thead tr");
    if (trHead && !trHead.querySelector(".dp-th-acoes")) {
      const th = document.createElement("th");
      th.className = "dp-th-acoes";
      th.textContent = "AÇÕES";
      th.style.textAlign = "right";
      trHead.appendChild(th);
    }

    renderTabelaFiltrada_();
  }

  function renderTabelaFiltrada_() {
    const sec = document.getElementById("sec-despesas");
    if (!sec || typeof DATA === "undefined" || !DATA) return;
    const cardLanc = Array.from(sec.querySelectorAll(".card")).find(c => /lançamentos diários/i.test(c.textContent || ""));
    if (!cardLanc) return;
    const tbody = cardLanc.querySelector("tbody");
    if (!tbody) return;

    const lista = Array.isArray(DATA.detalhesDespesas) ? DATA.detalhesDespesas : [];
    const termo = String(document.getElementById("dp-busca-txt")?.value || "").trim().toLowerCase();
    const escopo = document.getElementById("dp-busca-escopo")?.value || "mes";
    const selMes = document.getElementById("filtro-mes-desp");
    const mesSel = String(selMes && selMes.value ? selMes.value : (typeof getMesAtualStr === "function" ? getMesAtualStr() : "")).trim().toLowerCase();

    const filtrados = lista.filter(item => {
      const okMes = escopo === "todos" || !mesSel || String(item.mesRef || "").trim().toLowerCase() === mesSel;
      const txt = `${item.data || ""} ${item.mesRef || ""} ${item.categoria || ""} ${item.obs || ""}`.toLowerCase();
      return okMes && (!termo || txt.includes(termo));
    });

    const soma = filtrados.reduce((s, x) => s + Number(x.valor || 0), 0);
    const sig = escopo + "|" + mesSel + "|" + termo + "|" + filtrados.length + "|" + soma.toFixed(2);
    if (tbody.dataset.dpSig === sig) return;
    tbody.dataset.dpSig = sig;

    const resEl = document.getElementById("dp-busca-resumo");
    if (resEl) {
      resEl.textContent = `${filtrados.length} ${filtrados.length === 1 ? "vez" : "vezes"} • Total: ${fmtBRL(soma)}`;
    }

    if (filtrados.length === 0) {
      tbody.innerHTML = "<tr><td colspan='5' style='text-align:center;padding:14px;color:var(--text-muted);'>Nenhum lançamento encontrado.</td></tr>";
      return;
    }

    window._dpItensAtuais = filtrados;
    tbody.innerHTML = filtrados.map((it, idx) => [
      "<tr>",
        "<td style='white-space:nowrap;'>" + (it.data || "") + "</td>",
        "<td><span class='badge badge-blue'>" + (it.categoria || "") + "</span></td>",
        "<td class='sensitive-val' style='white-space:nowrap;'><strong>" + fmtBRL(it.valor) + "</strong></td>",
        "<td>" + (it.obs || "—") + "</td>",
        "<td style='white-space:nowrap;text-align:right;'>",
          "<button type='button' class='dp-btn-ed' data-idx='" + idx + "' title='Editar' style='border:none;background:rgba(56,189,248,0.16);border-radius:7px;padding:4px 8px;cursor:pointer;margin-right:4px;'>✏️</button>",
          "<button type='button' class='dp-btn-del' data-idx='" + idx + "' title='Excluir' style='border:none;background:rgba(244,63,94,0.16);border-radius:7px;padding:4px 8px;cursor:pointer;'>🗑️</button>",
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
          tbody.dataset.dpSig = "";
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
          tbody.dataset.dpSig = "";
          if (typeof showToast === "function") showToast("Lançamento excluído da planilha!");
        } catch (e) { alert(e.message); }
      };
    });
  }

  setInterval(() => {
    atualizarCardsDisponivel_();
    atualizarBuscaEAcoes_();
  }, 900);
})();
