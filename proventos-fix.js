(function () {
  const MESES_ORD = ["jan.", "fev.", "mar.", "abr.", "mai.", "jun.", "jul.", "ago.", "set.", "out.", "nov.", "dez."];

  function getUrlApi_() {
    return (typeof API_URL !== "undefined" ? API_URL : "") ||
           (typeof WEB_APP_URL !== "undefined" ? WEB_APP_URL : "") ||
           (typeof SCRIPT_URL !== "undefined" ? SCRIPT_URL : "") ||
           localStorage.getItem("central360_radar_api") || "";
  }

  async function postProv_(payload) {
    const url = getUrlApi_();
    if (!url) throw new Error("URL da API não encontrada.");
    const resp = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(payload)
    });
    const j = await resp.json();
    if (!j || j.ok === false) throw new Error((j && j.error) || "Erro ao atualizar provento.");
    if (typeof DATA !== "undefined") Object.assign(DATA, j.data || j);
    if (typeof renderAll === "function") renderAll();
  }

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

  function formatarNomeExibicaoProv_(ticker, classe) {
    const tk = String(ticker || "").trim();
    const low = tk.toLowerCase();
    if (low === "cofrinho 130% cdi (a)") return "MP • Virada 130% (A)";
    if (low === "cofrinho 130% cdi (b)") return "MP • Virada 130% (B)";
    if (low === "cofrinho 120% cdi") return "MP • Liberdade 120%";
    if (low === "cofrinho 115% cdi") return "MP • Invest 115%";
    if (low === "conta corrente" && /renda fixa/i.test(classe)) return "MP • Conta Corrente";
    if (low.includes("cdb 114% cdi (lote principal)")) return "Paulista • CDB 114% (L1)";
    if (low.includes("cdb 114% cdi (lote 2)")) return "Paulista • CDB 114% (L2)";
    if (low === "cdb 115% cdi") return "Paulista • CDB 115%";
    if (low === "cdb 116% cdi") return "Paulista • CDB 116%";
    if (low === "lci 98% cdi") return "Paulista • LCI 98%";
    if (low === "conta corrente remunerada") return "AstroPay • Conta 110%";
    if (low === "cofrinho picpay") return "PicPay • Cofrinho";
    if (low === "cdb 110% cdi") return "BV • CDB 110%";
    if (low === "caixinha 115% cdi") return "Nubank • Caixinha 115%";
    if (low === "cofrinho 140% cdi") return "99Pay • Cofrinho 140%";
    return tk;
  }

  // Encontra o capital base individual de cada lote de Renda Fixa para calcular o DY Mês real
  function obterBaseIndividualRF_(apelidoOuTicker, listaRF) {
    const norm = String(apelidoOuTicker || "").toLowerCase();
    for (let i = 0; i < listaRF.length; i++) {
      const r = listaRF[i];
      const inst = String(r.instituicao || "").toLowerCase();
      const prod = String(r.produto || "").toLowerCase();
      const valBase = Math.max(Number(r.investido || 0), Number(r.atual || 0));
      if (valBase <= 0) continue;

      if (norm.includes("virada 130% (a)") && inst.includes("mercado pago") && prod.includes("130") && prod.includes("(a)")) return valBase;
      if (norm.includes("virada 130% (b)") && inst.includes("mercado pago") && prod.includes("130") && prod.includes("(b)")) return valBase;
      if (norm.includes("liberdade 120%") && inst.includes("mercado pago") && prod.includes("120")) return valBase;
      if (norm.includes("invest 115%") && inst.includes("mercado pago") && prod.includes("115")) return valBase;
      if (norm.includes("mp • conta") && inst.includes("mercado pago") && prod.includes("conta")) return valBase;

      if (norm.includes("cdb 114% (l1)") && inst.includes("paulista") && prod.includes("principal")) return valBase;
      if (norm.includes("cdb 114% (l2)") && inst.includes("paulista") && prod.includes("lote 2")) return valBase;
      if (norm.includes("cdb 115%") && inst.includes("paulista") && prod.includes("115")) return valBase;
      if (norm.includes("cdb 116%") && inst.includes("paulista") && prod.includes("116")) return valBase;
      if (norm.includes("lci 98%") && inst.includes("paulista") && prod.includes("98")) return valBase;

      if (norm.includes("astropay") && inst.includes("astropay")) return valBase;
      if (norm.includes("picpay") && inst.includes("picpay")) return valBase;
      if ((norm.startsWith("bv") || norm.includes("banco bv")) && inst.includes("bv")) return valBase;
      if (norm.includes("nubank") && inst.includes("nubank")) return valBase;
      if (norm.includes("binance rende") && inst.includes("binance rende")) return valBase;
      if (norm.includes("99pay") && inst.includes("99pay")) return valBase;

      // Match direto por produto ou instituição única
      if (prod && norm.includes(prod)) return valBase;
    }

    // Fallback para lançamentos antigos agrupados por banco (ex: "Banco Paulista" em nov/26)
    const porBanco = listaRF.filter(r => String(r.instituicao || "").toLowerCase() === norm);
    if (porBanco.length > 0) {
      return porBanco.reduce((s, r) => s + Math.max(Number(r.investido || 0), Number(r.atual || 0)), 0);
    }
    return 0;
  }

  function chaveBancoRF_(nome) {
    const low = String(nome || "").toLowerCase();
    if (low.startsWith("mp ") || low.includes("mercado pago")) return "BANCO_MP";
    if (low.startsWith("paulista") || low.includes("banco paulista")) return "BANCO_PAULISTA";
    if (low.includes("astropay")) return "BANCO_ASTROPAY";
    if (low.includes("picpay")) return "BANCO_PICPAY";
    if (low.startsWith("bv ") || low.includes("banco bv")) return "BANCO_BV";
    if (low.includes("nubank")) return "BANCO_NUBANK";
    if (low.includes("99pay")) return "BANCO_99PAY";
    if (low.includes("binance")) return "BANCO_BINANCE";
    return "";
  }

  function montarTabelaEstavelProventos_() {
    const sec = document.getElementById("sec-proventos");
    if (!sec || typeof DATA === "undefined" || !DATA) return;

    const card = Array.from(sec.querySelectorAll(".card")).find(c => /proventos por ativo/i.test(c.textContent || ""));
    if (!card) return;

    const tblOriginal = Array.from(card.querySelectorAll("table")).find(t => t.id !== "pf-tabela-limpa");
    if (tblOriginal) {
      const wrapOrig = tblOriginal.closest(".table-wrap") || tblOriginal;
      if (wrapOrig.style.display !== "none") wrapOrig.style.display = "none";
    }

    let wrapNovo = document.getElementById("pf-wrap-limpo");
    if (!wrapNovo) {
      wrapNovo = document.createElement("div");
      wrapNovo.id = "pf-wrap-limpo";
      wrapNovo.className = "table-wrap";
      wrapNovo.innerHTML = [
        "<table id='pf-tabela-limpa' style='font-size:12px;'>",
          "<thead><tr>",
            "<th>ATIVO</th><th>DATA</th><th>CLASSE</th><th>COTAS</th><th>POR COTA</th><th>TOTAL PAGO</th><th>DY MÊS</th><th>VS. ANT.</th><th style='text-align:right;'>AÇÕES</th>",
          "</tr></thead>",
          "<tbody id='pf-tbody-limpo'></tbody>",
        "</table>"
      ].join("");
      card.appendChild(wrapNovo);
    }

    const tbody = document.getElementById("pf-tbody-limpo");
    const selMes = card.querySelector("select");
    const mesSel = String(selMes && selMes.value ? selMes.value : (typeof getMesAtualStr === "function" ? getMesAtualStr() : "")).trim().toLowerCase();
    const mesAntStr = obterMesAnterior_(mesSel);

    const listaProv = Array.isArray(DATA.proventos) ? DATA.proventos : [];
    const listaRV = Array.isArray(DATA.ativosRV) ? DATA.ativosRV : [];
    const listaRF = Array.isArray(DATA.ativosRF) ? DATA.ativosRF : [];
    const mapaAtivos = {};
    listaRV.forEach(a => {
      const tk = String(a.ticker || "").trim().toUpperCase();
      if (tk) mapaAtivos[tk] = a;
    });

    const somaMesAtualPorTk = {};
    const somaMesAntPorTk = {};
    const somaMesAtualPorBanco = {};
    const somaMesAntPorBanco = {};

    listaProv.forEach(p => {
      const mRef = String(p.mesRef || "").trim().toLowerCase();
      const tkExib = formatarNomeExibicaoProv_(p.ticker, p.classe).toUpperCase();
      const chBanco = chaveBancoRF_(tkExib);
      const val = Number(p.valor || 0);
      if (!tkExib) return;

      if (mRef === mesSel) {
        somaMesAtualPorTk[tkExib] = (somaMesAtualPorTk[tkExib] || 0) + val;
        if (chBanco) somaMesAtualPorBanco[chBanco] = (somaMesAtualPorBanco[chBanco] || 0) + val;
      }
      if (mesAntStr && mRef === mesAntStr) {
        somaMesAntPorTk[tkExib] = (somaMesAntPorTk[tkExib] || 0) + val;
        if (chBanco) somaMesAntPorBanco[chBanco] = (somaMesAntPorBanco[chBanco] || 0) + val;
      }
    });

    const doMes = listaProv.filter(p => String(p.mesRef || "").trim().toLowerCase() === mesSel);
    const totalMes = doMes.reduce((s, p) => s + Number(p.valor || 0), 0);

    const sig = mesSel + "|" + mesAntStr + "|" + doMes.map(x => x.row + ":" + x.valor + ":" + x.obs).join(",");
    if (tbody.dataset.pfSig === sig) return;
    tbody.dataset.pfSig = sig;

    const badgeTot = Array.from(card.querySelectorAll("span, div")).find(el => /total recebido:/i.test(el.textContent || ""));
    if (badgeTot) badgeTot.textContent = "Total Recebido: " + fmtBRL(totalMes);

    if (doMes.length === 0) {
      tbody.innerHTML = "<tr><td colspan='9' style='text-align:center;padding:16px;color:var(--text-muted);'>Nenhum lançamento neste mês.</td></tr>";
      return;
    }

    window._pfItensMes = doMes;
    tbody.innerHTML = doMes.map((p, idx) => {
      const tkRaw = String(p.ticker || "").trim();
      const tkUp = tkRaw.toUpperCase();
      const nomeExib = formatarNomeExibicaoProv_(tkRaw, p.classe);
      const nomeExibUp = nomeExib.toUpperCase();
      const ativo = mapaAtivos[tkUp];
      const ehExtra = /extra|uber|99(?!pay)|salário|salario|promo/i.test(String(p.classe || "") + " " + tkUp);
      const ehRF = /renda\s*fixa/i.test(String(p.classe || ""));

      const cotas = (ehExtra || ehRF) ? "—" : (ativo && Number(ativo.qtde) > 0 ? Number(ativo.qtde) : (Number(p.qtde) > 0 ? Number(p.qtde) : 1));
      const porCota = (!ehExtra && !ehRF && typeof cotas === "number" && cotas > 0) ? (Number(p.valor || 0) / cotas) : Number(p.valor || 0);

      // Base para DY Mês: RV usa valor atual/investido; RF usa o capital base individual daquele lote!
      let baseValor = 0;
      if (!ehExtra && !ehRF && ativo) {
        baseValor = Math.max(Number(ativo.investido || 0), Number(ativo.atual || 0));
      } else if (ehRF) {
        baseValor = obterBaseIndividualRF_(nomeExib, listaRF);
      }
      const dyMes = (!ehExtra && baseValor > 0) ? ((Number(p.valor || 0) / baseValor) * 100) : null;

      // Comparação VS. ANT.: tenta primeiro pelo lote exato; se não existir, compara pelo banco no mês anterior
      let atualComp = somaMesAtualPorTk[nomeExibUp] || Number(p.valor || 0);
      let antVal = somaMesAntPorTk[nomeExibUp] || 0;
      if (antVal <= 0 && ehRF) {
        const chB = chaveBancoRF_(nomeExib);
        if (chB && somaMesAntPorBanco[chB] > 0) {
          atualComp = somaMesAtualPorBanco[chB];
          antVal = somaMesAntPorBanco[chB];
        }
      }

      let vsHtml = "<span style='color:#94a3b8;font-weight:700;font-size:11px;'>BASE</span>";
      if (antVal > 0) {
        const diffPct = ((atualComp - antVal) / antVal) * 100;
        const cor = diffPct > 0.05 ? "#10b981" : (diffPct < -0.05 ? "#f43f5e" : "var(--text-muted)");
        const seta = diffPct > 0.05 ? "▲ +" : (diffPct < -0.05 ? "▼ " : "• ");
        vsHtml = "<span style='color:" + cor + ";font-weight:700;font-size:11px;'>" + seta + diffPct.toFixed(1).replace(".", ",") + "%</span>";
      }

      const obsLimpa = String(p.obs || "").replace(/^fechamento rf$/i, "").trim();
      const obsTag = obsLimpa ? (" <span style='font-size:10.5px;color:var(--text-muted);'>(" + obsLimpa + ")</span>") : "";
      const dataCurta = String(p.data || "—").replace(/\/20(\d{2})$/, "/$1");

      return [
        "<tr>",
          "<td style='white-space:nowrap;'><strong>" + nomeExib + "</strong>" + obsTag + "</td>",
          "<td style='white-space:nowrap;'>" + dataCurta + "</td>",
          "<td style='white-space:nowrap;'><span class='badge badge-green'>" + (p.classe || "—") + "</span></td>",
          "<td>" + cotas + "</td>",
          "<td class='sensitive-val' style='white-space:nowrap;'>" + fmtBRL(porCota) + "</td>",
          "<td class='sensitive-val' style='white-space:nowrap;'><strong>" + fmtBRL(p.valor) + "</strong></td>",
          "<td>" + (dyMes !== null ? ("<span style='color:#10b981;font-weight:700;'>" + dyMes.toFixed(2).replace(".", ",") + "%</span>") : "—") + "</td>",
          "<td style='white-space:nowrap;'>" + vsHtml + "</td>",
          "<td style='text-align:right;white-space:nowrap;'>",
            "<button type='button' class='pf-btn-ed' data-idx='" + idx + "' title='Editar' style='border:1px solid rgba(56,189,248,0.4);background:rgba(56,189,248,0.14);color:#0284c7;border-radius:6px;min-width:25px;height:25px;padding:0;cursor:pointer;font-size:12px;margin-right:3px;'>✏️</button>",
            p.row ? ("<button type='button' onclick='excluirProvento(" + p.row + ")' title='Excluir' style='border:1px solid rgba(244,63,94,0.4);background:rgba(244,63,94,0.14);color:#e11d48;border-radius:6px;min-width:25px;height:25px;padding:0;cursor:pointer;font-size:12px;'>🗑️</button>") : "",
          "</td>",
        "</tr>"
      ].join("");
    }).join("");

    tbody.querySelectorAll(".pf-btn-ed").forEach(btn => {
      btn.onclick = async function () {
        const it = (window._pfItensMes || [])[Number(this.dataset.idx)];
        if (!it || !it.row) return;
        const novoValStr = prompt("Editar valor recebido de " + formatarNomeExibicaoProv_(it.ticker, it.classe) + " (R$):", Number(it.valor || 0).toFixed(2).replace(".", ","));
        if (novoValStr === null) return;
        const novoVal = parseFloat(novoValStr.replace(/\./g, "").replace(",", "."));
        if (!Number.isFinite(novoVal) || novoVal <= 0) return alert("Informe um valor válido.");
        const novaObs = prompt("Editar observação (opcional):", it.obs || "");
        if (novaObs === null) return;
        try {
          if (typeof showToast === "function") showToast("Atualizando provento...");
          await postProv_({ action: "editar_provento", row: it.row, valor: novoVal, obs: novaObs });
          tbody.dataset.pfSig = "";
          if (typeof showToast === "function") showToast("Provento atualizado na planilha!");
        } catch (e) { alert(e.message); }
      };
    });
  }

  setInterval(montarTabelaEstavelProventos_, 600);
})();
