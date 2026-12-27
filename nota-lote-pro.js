(function () {
  function getUrlApi_() {
    return (typeof API_URL !== "undefined" ? API_URL : "") ||
           (typeof WEB_APP_URL !== "undefined" ? WEB_APP_URL : "") ||
           (typeof SCRIPT_URL !== "undefined" ? SCRIPT_URL : "") ||
           localStorage.getItem("central360_radar_api") || "";
  }

  async function postLote_(payload) {
    const url = getUrlApi_();
    if (!url) throw new Error("URL da API não encontrada.");
    const resp = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(payload)
    });
    const j = await resp.json();
    if (!j || j.ok === false) throw new Error((j && j.error) || "Erro ao registrar ordens.");
    if (typeof DATA !== "undefined") Object.assign(DATA, j.data || j);
    if (typeof renderAll === "function") renderAll();
  }

  function parseNumeroLinha_(str) {
    const limpo = String(str || "").replace(/[R$\s]/g, "").replace(/\./g, "").replace(",", ".");
    return parseFloat(limpo) || 0;
  }

  function interpretarTextoNota_(texto, dataPadrao) {
    const linhas = String(texto || "").split(/\r?\n/).map(l => l.trim()).filter(Boolean);
    const ordens = [];

    linhas.forEach(linha => {
      const up = linha.toUpperCase();
      const matchTk = up.match(/\b([A-Z]{4}[0-9]{1,2})\b/);
      if (!matchTk) return;
      const ticker = matchTk[1];

      // Detecta COMPRA ou VENDA (aceita C / V isolados da nota da Rico/B3 ou palavras COMPRA/VENDA)
      let tipo = "COMPRA";
      if (/\bVENDA\b|\bV\b/.test(up) && !/\bCOMPRA\b/.test(up)) {
        tipo = "VENDA";
      }

      // Detecta data na linha se houver (dd/mm/aaaa)
      const matchDt = linha.match(/\b(\d{2}\/\d{2}\/\d{4})\b/);
      const dataOrdem = matchDt ? matchDt[1] : dataPadrao;

      // Remove ticker e data para extrair números (quantidade e preço unitário)
      const semTkDt = linha
        .replace(new RegExp(ticker, "ig"), " ")
        .replace(/\b\d{2}\/\d{2}\/\d{4}\b/g, " ");

      const nums = (semTkDt.match(/\d[\d.,]*/g) || [])
        .map(parseNumeroLinha_)
        .filter(n => n > 0);

      if (nums.length >= 2) {
        const qtde = nums[0];
        const preco = nums[1];
        const taxas = nums.length >= 4 ? nums[3] : 0;
        if (qtde > 0 && preco > 0) {
          ordens.push({
            data: dataOrdem,
            tipo: tipo,
            ticker: ticker,
            qtde: qtde,
            preco: preco,
            taxas: taxas,
            total: qtde * preco
          });
        }
      }
    });

    return ordens;
  }

  function montarCardNotaLote_() {
    const secOp = document.getElementById("sec-operar");
    if (!secOp || document.getElementById("card-nota-lote")) return;

    const card = document.createElement("div");
    card.id = "card-nota-lote";
    card.className = "card";
    card.style.marginTop = "14px";

    const hojeIso = new Date().toISOString().slice(0, 10);
    card.innerHTML = [
      "<div style='display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px;'>",
        "<div>",
          "<h3 style='margin:0;font-size:14.5px;'>📋 Importar Nota / Extrato B3 em Lote</h3>",
          "<span style='font-size:12px;color:var(--text-muted);'>Cole várias compras ou vendas da Rico/B3 de uma vez (1 por linha)</span>",
        "</div>",
        "<button type='button' id='btn-toggle-nota-lote' class='btn' style='background:rgba(56,189,248,0.14);color:#0284c7;border:1px solid rgba(56,189,248,0.35);'>📋 Abrir Importador</button>",
      "</div>",

      "<div id='corpo-nota-lote' style='display:none;padding-top:8px;border-top:1px solid var(--border);'>",
        "<div style='display:flex;flex-wrap:wrap;gap:10px;align-items:flex-end;margin-bottom:8px;'>",
          "<div style='min-width:160px;'>",
            "<label style='font-size:11.5px;display:block;margin-bottom:4px;color:var(--text-muted);'>Data padrão das ordens</label>",
            "<input type='date' id='nl-data-padrao' class='inp' value='" + hojeIso + "' />",
          "</div>",
          "<div style='font-size:11.5px;color:var(--text-muted);padding-bottom:6px;'>",
            "Formatos aceitos: <strong>COMPRA MXRF11 50 8,74</strong> ou linhas copiadas direto da Nota Rico / B3",
          "</div>",
        "</div>",

        "<textarea id='nl-texto-nota' rows='5' placeholder='Exemplos:\nCOMPRA VGIR11 100 8,02\nC MXRF11 50 8,74\nVENDA BBAS3 20 15,10' style='width:100%;border-radius:10px;padding:10px 12px;font-size:12.5px;border:1px solid var(--border,rgba(148,163,184,0.35));background:var(--card,var(--surface,#fff));color:var(--text,#0f172a);box-sizing:border-box;resize:vertical;margin-bottom:10px;'></textarea>",

        "<div style='display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;'>",
          "<span id='nl-resumo-preview' style='font-size:12px;font-weight:700;color:var(--text-muted);'>Cole as linhas acima para ver a prévia.</span>",
          "<button type='button' id='nl-btn-enviar-lote' class='btn btn-primary' disabled style='background:#0284c7;color:#fff;border:none;'>✅ Lançar Ordens na Planilha</button>",
        "</div>",

        "<div id='nl-tabela-preview' style='margin-top:10px;'></div>",
      "</div>"
    ].join("");

    secOp.appendChild(card);

    const btnToggle = document.getElementById("btn-toggle-nota-lote");
    const corpo = document.getElementById("corpo-nota-lote");
    const txtArea = document.getElementById("nl-texto-nota");
    const inpData = document.getElementById("nl-data-padrao");
    const resPrev = document.getElementById("nl-resumo-preview");
    const tabPrev = document.getElementById("nl-tabela-preview");
    const btnEnviar = document.getElementById("nl-btn-enviar-lote");

    let ordensDetectadas = [];

    btnToggle.onclick = function () {
      const aberto = corpo.style.display !== "none";
      corpo.style.display = aberto ? "none" : "block";
      btnToggle.textContent = aberto ? "📋 Abrir Importador" : "✕ Fechar Importador";
    };

    function atualizarPrevia_() {
      ordensDetectadas = interpretarTextoNota_(txtArea.value, inpData.value);
      if (ordensDetectadas.length === 0) {
        resPrev.textContent = "Nenhuma ordem reconhecida ainda.";
        tabPrev.innerHTML = "";
        btnEnviar.disabled = true;
        return;
      }
      const soma = ordensDetectadas.reduce((s, o) => s + o.total, 0);
      resPrev.textContent = ordensDetectadas.length + (ordensDetectadas.length === 1 ? " ordem detectada" : " ordens detectadas") + " • Total: " + fmtBRL(soma);
      btnEnviar.disabled = false;

      tabPrev.innerHTML = "<div class='table-wrap'><table><thead><tr><th>Data</th><th>Tipo</th><th>Ticker</th><th>Qtde</th><th>Preço</th><th style='text-align:right;'>Total</th></tr></thead><tbody>" +
        ordensDetectadas.map(o => [
          "<tr>",
            "<td>" + o.data + "</td>",
            "<td><span class='badge " + (o.tipo === "COMPRA" ? "badge-green" : "badge-amber") + "'>" + o.tipo + "</span></td>",
            "<td><strong>" + o.ticker + "</strong></td>",
            "<td>" + o.qtde + "</td>",
            "<td>" + fmtBRL(o.preco) + "</td>",
            "<td style='text-align:right;'><strong>" + fmtBRL(o.total) + "</strong></td>",
          "</tr>"
        ].join("")).join("") +
        "</tbody></table></div>";
    }

    txtArea.oninput = atualizarPrevia_;
    inpData.onchange = atualizarPrevia_;

    btnEnviar.onclick = async function () {
      if (ordensDetectadas.length === 0) return;
      btnEnviar.disabled = true;
      btnEnviar.textContent = "Enviando " + ordensDetectadas.length + " ordens...";
      try {
        await postLote_({ action: "ordens_lote", ordens: ordensDetectadas });
        txtArea.value = "";
        atualizarPrevia_();
        corpo.style.display = "none";
        btnToggle.textContent = "📋 Abrir Importador";
        if (typeof showToast === "function") showToast("✅ Ordens registradas em lote na planilha!");
      } catch (e) {
        alert(e.message);
      } finally {
        btnEnviar.textContent = "✅ Lançar Ordens na Planilha";
      }
    };
  }

  setInterval(montarCardNotaLote_, 1000);
})();
