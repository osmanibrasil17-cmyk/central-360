(function () {
  const COR_TIPO = {
    fiis: "#06b6d4",
    acoes: "#10b981",
    rf: "#f59e0b",
    extra: "#ec4899",
    salario: "#8b5cf6"
  };

  function getApiUrl_() {
    if (typeof API_URL !== "undefined" && API_URL) return API_URL;
    if (typeof WEBAPP_URL !== "undefined" && WEBAPP_URL) return WEBAPP_URL;
    return window.atob("aHR0cHM6Ly9zY3JpcHQuZ29vZ2xlLmNvbS9tYWNyb3Mvcy9BS2Z5Y2J4bU8tS0VHMGNUZllXaTdCcFdhbzBvdDc2Tm5aXzAySXMwUXJlcXNGTVczaktFLWNNTTV0ZnpwV1paM2Y3T09GbjJnL2V4ZWM=");
  }

  async function postAcaoPro_(payload) {
    const resp = await fetch(getApiUrl_(), {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(payload)
    });
    const json = await resp.json();
    if (!json || !json.ok) throw new Error((json && json.error) || "Erro ao salvar.");
    if (json.data && typeof DATA !== "undefined") {
      Object.assign(DATA, json.data);
      if (typeof renderAll === "function") renderAll();
    }
    return json;
  }

  function calcularDecomposicaoMes_() {
    const mesAtual = typeof getMesAtualStr === "function" ? getMesAtualStr() : "dez./26";
    let fiis = 0, acoes = 0, rf = 0, extra = 0, salario = 0;

    // 1. Puxa base oficial consolidada da matrizProv do mês atual
    const itemMatriz = (DATA && Array.isArray(DATA.matrizProv))
      ? DATA.matrizProv.find(m => String(m.mes || "").trim().toLowerCase() === mesAtual.toLowerCase())
      : null;

    if (itemMatriz) {
      fiis = Number(itemMatriz.fiis || 0);
      acoes = Number(itemMatriz.acoes || 0);
      rf = Number(itemMatriz.rf || 0);
      extra = Number(itemMatriz.extra || 0);
    }

    // 2. Varre proventosPorAtivo do mês atual para separar Salário e captar lançamentos recentes
    let somaDetalheExtra = 0;
    if (DATA && Array.isArray(DATA.proventosPorAtivo)) {
      DATA.proventosPorAtivo.forEach(p => {
        const tk = String(p.ticker || "").toUpperCase();
        const cls = String(p.classe || "").toUpperCase();
        const itensMes = (p.historico || []).filter(h => String(h.mesRef || "").trim().toLowerCase() === mesAtual.toLowerCase());
        const somaAtivo = itensMes.reduce((s, x) => s + Number(x.valor || 0), 0);
        if (somaAtivo <= 0) return;

        if (tk.includes("SALARIO") || tk.includes("SALÁRIO") || cls.includes("SALARIO") || cls.includes("SALÁRIO")) {
          salario += somaAtivo;
        } else if (tk === "EXTRA" || tk.includes("UBER") || tk.includes("99") || cls.includes("EXTRA") || cls.includes("UBER")) {
          somaDetalheExtra += somaAtivo;
        }
      });
    }

    if (somaDetalheExtra > extra) extra = somaDetalheExtra;
    if (salario > 0 && extra >= salario) extra = Math.max(0, extra - salario);

    const total = fiis + acoes + rf + extra + salario;
    return { mesAtual, fiis, acoes, rf, extra, salario, total };
  }

  // 1. BARRA DESMEMBRADA NA VISÃO GERAL
  function montarBarraComposicaoVisao_() {
    const secVisao = document.getElementById("sec-visao");
    if (!secVisao || typeof DATA === "undefined" || !DATA) return;

    if (!document.getElementById("card-composicao-visao")) {
      const cobCard = document.getElementById("cob-bar") ? document.getElementById("cob-bar").closest(".card") : null;
      const card = document.createElement("div");
      card.id = "card-composicao-visao";
      card.className = "card";
      card.style.marginTop = "12px";
      card.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;margin-bottom:8px;">
          <span style="font-size:13px;font-weight:700;">📊 Origem da Renda & Proventos no Mês</span>
          <span id="comp-visao-total" class="badge badge-cyan sensitive-val">R$ 0,00</span>
        </div>
        <div id="comp-visao-bar" style="width:100%;height:11px;border-radius:999px;background:rgba(148,163,184,0.18);overflow:hidden;display:flex;margin-bottom:10px;"></div>
        <div id="comp-visao-legenda" style="display:flex;flex-wrap:wrap;gap:10px 16px;font-size:12px;"></div>
      `;
      if (cobCard && cobCard.parentElement) {
        cobCard.parentElement.insertBefore(card, cobCard.nextSibling);
      } else {
        secVisao.insertBefore(card, secVisao.firstChild);
      }
    }

    const d = calcularDecomposicaoMes_();
    const totEl = document.getElementById("comp-visao-total");
    const barEl = document.getElementById("comp-visao-bar");
    const legEl = document.getElementById("comp-visao-legenda");
    if (!barEl || !legEl) return;

    if (totEl) totEl.textContent = "Total (" + d.mesAtual.replace(".", "") + "): " + fmtBRL(d.total);

    const fatias = [
      { nome: "Juros Renda Fixa", val: d.rf, cor: COR_TIPO.rf },
      { nome: "FIIs / Infra", val: d.fiis, cor: COR_TIPO.fiis },
      { nome: "Ações", val: d.acoes, cor: COR_TIPO.acoes },
      { nome: "Renda Extra", val: d.extra, cor: COR_TIPO.extra },
      { nome: "Salário", val: d.salario, cor: COR_TIPO.salario }
    ].filter(f => f.val > 0);

    const base = Math.max(0.01, d.total);
    barEl.innerHTML = fatias.map(f => {
      const pct = (f.val / base) * 100;
      return '<div title="' + f.nome + ': ' + fmtBRL(f.val) + ' (' + pct.toFixed(1) + '%)" style="height:100%;width:' + pct.toFixed(2) + '%;background:' + f.cor + ';transition:width 0.5s;"></div>';
    }).join("");

    legEl.innerHTML = fatias.length
      ? fatias.map(f => {
          const pct = ((f.val / base) * 100).toFixed(1).replace(".", ",");
          return '<div style="display:flex;align-items:center;gap:6px;"><span style="width:9px;height:9px;border-radius:50%;background:' + f.cor + ';display:inline-block;"></span><span style="color:var(--text-muted);">' + f.nome + ':</span><b class="sensitive-val">' + fmtBRL(f.val) + '</b><span style="color:' + f.cor + ';font-weight:700;">(' + pct + '%)</span></div>';
        }).join("")
      : '<span style="color:var(--text-muted);">Nenhum rendimento lançado neste mês ainda.</span>';
  }
  
  // 2. FECHAMENTO UNIFICADO RF + DELIMITAÇÃO CAPITAL VS JUROS (ESTILO PAINEL WILLYANE)
  function montarFechamentoInvestimentos_() {
    const secInv = document.getElementById("sec-investimentos");
    if (!secInv) return;

    if (!document.getElementById("card-fechamento-rf")) {
      const box = document.createElement("div");
      box.id = "card-fechamento-rf";
      box.className = "card";
      box.style.marginBottom = "14px";
      box.innerHTML = [
        "<div style='display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:14px;'>",
          "<div>",
            "<h3 style='margin:0;font-size:15px;'>⚡ Fechamento da Conta / Renda Fixa (Saldo + Juros)</h3>",
            "<span style='font-size:12.5px;color:var(--text-muted);'>Delimita o capital investido e lança os juros puros na aba Proventos</span>",
          "</div>",
          "<div style='display:inline-flex;align-items:center;gap:6px;'>",
            "<button type='button' id='btn-abrir-novo-rf' class='btn' style='background:rgba(56,189,248,0.14);color:#0284c7;border:1px solid rgba(56,189,248,0.4);font-size:12px;'>➕ Novo Investimento</button>",
            "<button type='button' id='btn-toggle-fech-rf' class='btn' style='background:rgba(148,163,184,0.14);color:var(--text);font-size:12px;'>▴ Recolher</button>",
          "</div>",
        "</div>",

        "<div id='form-novo-rf-box' style='display:none;padding:14px;margin-bottom:14px;border-radius:14px;background:rgba(56,189,248,0.06);border:1px solid rgba(56,189,248,0.35);'>",
          "<div style='display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;'>",
            "<strong style='font-size:13.5px;color:#0284c7;'>✨ Cadastrar Novo Investimento</strong>",
            "<button type='button' id='btn-fechar-novo-rf' class='btn' style='padding:5px 11px;font-size:11.5px;background:rgba(148,163,184,0.18);color:var(--text);'>✕ Fechar</button>",
          "</div>",
          "<div style='display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:10px;margin-bottom:10px;'>",
            "<div><label style='font-size:12px;display:block;margin-bottom:4px;color:var(--text-muted);'>Nome do Banco / Instituição</label><input type='text' id='novo-rf-inst' placeholder='Ex: BTG Pactual ou Nubank' class='inp' style='width:100%;font-size:13px;' /></div>",
            "<div><label style='font-size:12px;display:block;margin-bottom:4px;color:var(--text-muted);'>Produto / Descrição</label><input type='text' id='novo-rf-prod' placeholder='Ex: CDB Liquidez Diária' class='inp' style='width:100%;font-size:13px;' /></div>",
            "<div><label style='font-size:12px;display:block;margin-bottom:4px;color:var(--text-muted);'>Tipo de Investimento</label><select id='novo-rf-classe' class='inp' style='width:100%;font-size:13px;'><option value='Renda Fixa'>CDB / Renda Fixa</option><option value='Cetipado'>Cetipado</option><option value='Tesouro Direto'>Tesouro Direto</option><option value='Cripto'>Cripto</option></select></div>",
            "<div><label style='font-size:12px;display:block;margin-bottom:4px;color:var(--text-muted);'>Taxa (% do CDI)</label><input type='text' id='novo-rf-taxa' placeholder='Ex: 110% CDI' class='inp' style='width:100%;font-size:13px;' /></div>",
          "</div>",
          "<div style='display:flex;justify-content:space-between;align-items:flex-end;flex-wrap:wrap;gap:10px;'>",
            "<div style='display:flex;align-items:flex-end;flex-wrap:wrap;gap:8px;'>",
              "<div style='min-width:170px;'><label style='font-size:12px;display:block;margin-bottom:4px;color:var(--text-muted);'>Valor Aportado Agora (R$)</label><input type='number' step='0.01' id='novo-rf-val' placeholder='0,00' class='inp' style='width:100%;font-size:13px;' /></div>",
              "<div style='display:inline-flex;gap:5px;padding-bottom:2px;'>",
                "<button type='button' class='btn mx-taxa-preset' data-taxa='100% CDI' style='padding:6px 10px;font-size:11.5px;background:rgba(148,163,184,0.16);color:var(--text);'>100%</button>",
                "<button type='button' class='btn mx-taxa-preset' data-taxa='105% CDI' style='padding:6px 10px;font-size:11.5px;background:rgba(148,163,184,0.16);color:var(--text);'>105%</button>",
                "<button type='button' class='btn mx-taxa-preset' data-taxa='110% CDI' style='padding:6px 10px;font-size:11.5px;background:rgba(148,163,184,0.16);color:var(--text);'>110%</button>",
                "<button type='button' class='btn mx-taxa-preset' data-taxa='115% CDI' style='padding:6px 10px;font-size:11.5px;background:rgba(148,163,184,0.16);color:var(--text);'>115%</button>",
              "</div>",
            "</div>",
            "<button type='button' id='btn-salvar-novo-rf' class='btn btn-primary' style='padding:8px 16px;font-size:12.5px;'>✅ Criar Investimento</button>",
          "</div>",
        "</div>",

        "<div id='corpo-fechamento-rf'>",
          "<div style='display:grid;grid-template-columns:repeat(auto-fit,minmax(185px,1fr));gap:12px;align-items:end;'>",
            "<div>",
              "<label style='font-size:12px;display:block;margin-bottom:5px;color:var(--text-muted);'>Conta / Ativo <span id='lbl-saldo-atual-rf' style='color:#e11d48;'></span></label>",
              "<select id='sel-fechar-rf' class='inp' style='width:100%;font-size:13px;'></select>",
            "</div>",
            "<div>",
              "<label style='font-size:12px;display:block;margin-bottom:5px;color:var(--text-muted);'>Saldo Final (R$) <span style='opacity:0.75;'>(0 encerra)</span></label>",
              "<input type='number' step='0.01' id='inp-saldo-final-rf' placeholder='0,00' class='inp' style='width:100%;font-size:13px;' />",
            "</div>",
            "<div>",
              "<label style='font-size:12px;display:block;margin-bottom:5px;color:var(--text-muted);'>Juros / Lucro Colhido (R$)</label>",
              "<input type='number' step='0.01' id='inp-lucro-rf' placeholder='0,00' class='inp' style='width:100%;font-size:13px;' />",
            "</div>",
            "<div>",
              "<button type='button' id='btn-salvar-fechar-rf' class='btn btn-primary' style='width:100%;padding:9px 14px;font-size:12.5px;'>💾 Salvar Fechamento</button>",
            "</div>",
          "</div>",

          "<div style='display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-top:12px;padding-top:10px;border-top:1px solid var(--border);'>",
            "<label style='font-size:12.5px;display:flex;align-items:center;gap:6px;cursor:pointer;'>",
              "<input type='checkbox' id='chk-somar-aumento-rf' checked />",
              "<span>Somar automaticamente o aumento de saldo como juros puros</span>",
            "</label>",
            "<label style='font-size:12.5px;display:flex;align-items:center;gap:6px;cursor:pointer;'>",
              "<input type='checkbox' id='chk-mostrar-zeradas' />",
              "<span>Mostrar encerradas / zeradas</span>",
            "</label>",
          "</div>",
        "</div>"
      ].join("");
      secInv.insertBefore(box, secInv.firstChild);

      document.getElementById("btn-toggle-fech-rf").onclick = function () {
        const corpo = document.getElementById("corpo-fechamento-rf");
        const oculto = corpo.style.display === "none";
        corpo.style.display = oculto ? "" : "none";
        if (!oculto) document.getElementById("form-novo-rf-box").style.display = "none";
        this.textContent = oculto ? "▴ Recolher" : "▾ Expandir";
      };

      document.getElementById("btn-abrir-novo-rf").onclick = function () {
        const f = document.getElementById("form-novo-rf-box");
        f.style.display = f.style.display === "none" ? "block" : "none";
      };

      document.getElementById("btn-fechar-novo-rf").onclick = function () {
        document.getElementById("form-novo-rf-box").style.display = "none";
      };

      box.querySelectorAll(".mx-taxa-preset").forEach(bt => {
        bt.onclick = function () {
          document.getElementById("novo-rf-taxa").value = this.getAttribute("data-taxa") || "";
        };
      });

      document.getElementById("sel-fechar-rf").onchange = function () {
        const opt = this.options[this.selectedIndex];
        const atual = opt ? Number(opt.dataset.atual || 0) : 0;
        const inv = opt ? Number(opt.dataset.inv || 0) : 0;
        const jurosAcum = Math.max(0, atual - inv);
        document.getElementById("lbl-saldo-atual-rf").textContent = opt ? "(Atual: " + fmtBRL(atual) + " • Juros: +" + fmtBRL(jurosAcum) + ")" : "";
        document.getElementById("inp-saldo-final-rf").value = atual > 0 ? atual.toFixed(2) : "";
      };

      document.getElementById("chk-mostrar-zeradas").onchange = filtrarLinhasZeradas_;

      document.getElementById("btn-salvar-novo-rf").onclick = async function () {
        const btn = this;
        const inst = document.getElementById("novo-rf-inst").value.trim();
        const prod = document.getElementById("novo-rf-prod").value.trim();
        const classe = document.getElementById("novo-rf-classe").value;
        const taxa = document.getElementById("novo-rf-taxa").value.trim() || "100% CDI";
        const val = parseFloat(document.getElementById("novo-rf-val").value || "0");
        if (!inst || val <= 0) return alert("Preencha a Instituição e o Valor Inicial.");
        btn.disabled = true; btn.textContent = "Salvando...";
        try {
          await postAcaoPro_({ action: "novo_rf", instituicao: inst, produto: prod || inst, classe, taxa, valorInicial: val });
          document.getElementById("form-novo-rf-box").style.display = "none";
          document.getElementById("novo-rf-inst").value = "";
          document.getElementById("novo-rf-prod").value = "";
          document.getElementById("novo-rf-val").value = "";
          if (typeof showToast === "function") showToast("Novo ativo cadastrado!");
        } catch (e) { alert(e.message); }
        finally { btn.disabled = false; btn.textContent = "✅ Criar Investimento"; }
      };

      document.getElementById("btn-salvar-fechar-rf").onclick = async function () {
        const btn = this;
        const sel = document.getElementById("sel-fechar-rf");
        const linha = sel.value;
        const saldoFinal = parseFloat(document.getElementById("inp-saldo-final-rf").value || "0");
        const lucroColhido = parseFloat(document.getElementById("inp-lucro-rf").value || "0");
        const somarAumento = document.getElementById("chk-somar-aumento-rf").checked;
        if (!linha) return alert("Selecione uma conta ou ativo.");
        const optSel = sel.options.item(sel.selectedIndex);
        const saldoAnterior = optSel ? Number(optSel.dataset.atual || 0) : 0;
        const diferenca = saldoFinal - saldoAnterior;
        if (somarAumento && saldoAnterior > 0 && diferenca > saldoAnterior * 0.15) {
          const msg = "O saldo subiu mais de 15% (" + fmtBRL(diferenca) + "). Isso parece aporte novo, não juros. Lançar tudo como rendimento mesmo assim?";
          if (!confirm(msg)) return;
        }
        btn.disabled = true; btn.textContent = "Salvando...";
        try {
          await postAcaoPro_({ action: "fechar_rf", linha, saldoFinal, lucroColhido, somarAumento });
          document.getElementById("inp-lucro-rf").value = "";
          if (typeof showToast === "function") showToast("Fechamento salvo com sucesso!");
        } catch (e) { alert(e.message); }
        finally { btn.disabled = false; btn.textContent = "💾 Salvar Fechamento"; }
      };
    }

    const sel = document.getElementById("sel-fechar-rf");
    if (sel && typeof DATA !== "undefined" && DATA && Array.isArray(DATA.ativosRF)) {
      const valAntes = sel.value;
      const htmlOpts = DATA.ativosRF.map((a, idx) => {
        const linha = a.linha || (idx + 5);
        const nome = (a.instituicao || "") + (a.produto ? " • " + a.produto : "");
        return "<option value='" + linha + "' data-atual='" + Number(a.atual || 0) + "' data-inv='" + Number(a.investido || 0) + "'>" + nome + " (" + (a.taxa || a.classe || "") + ")</option>";
      }).join("");
      if (sel.dataset.lastHash !== htmlOpts) {
        sel.dataset.lastHash = htmlOpts;
        sel.innerHTML = htmlOpts;
        if (valAntes) sel.value = valAntes;
        sel.onchange();
      }
    }

    const tblRf = document.getElementById("tbl-rf");
    if (tblRf) {
      tblRf.querySelectorAll("tbody tr").forEach(tr => {
        const tds = tr.querySelectorAll("td");
        if (tds.length >= 6 && !tds[5].dataset.jurosStyled) {
          tds[5].dataset.jurosStyled = "1";
          tds[5].style.color = "#10b981";
          tds[5].style.fontWeight = "800";
        }
      });
    }
  }

  function filtrarLinhasZeradas_() {
    const chk = document.getElementById("chk-mostrar-zeradas");
    const mostrar = chk ? chk.checked : false;
    const secInv = document.getElementById("sec-investimentos");
    if (!secInv) return;

    secInv.querySelectorAll("table tbody tr").forEach(tr => {
      const tds = tr.querySelectorAll("td");
      if (tds.length < 4) return;
      const zerado = /^R\$\s*0,00$/.test(tds[tds.length - 2].textContent.trim());
      if (zerado && !mostrar) tr.style.display = "none";
      else if (tr.style.display === "none") tr.style.display = "";
    });
  }

   // 3. RESUMO RENDA PASSIVA COM CORES HARMONIZADAS + BOTÃO EXCLUIR
  function montarResumoRendaPassiva_() {
    const secProv = document.getElementById("sec-proventos");
    if (!secProv || typeof DATA === "undefined" || !DATA || !DATA.kpis) return;
    const btnMenuProv = document.querySelector('.nav-item[data-nav="proventos"]');
    if (btnMenuProv) btnMenuProv.innerHTML = "🌱 Entradas & Proventos";

    if (!document.getElementById("card-resumo-puro")) {
      const card = document.createElement("div");
      card.id = "card-resumo-puro";
      card.className = "card";
      card.style.marginBottom = "14px";
      card.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:12px;">
          <div>
            <h3 style="margin:0;">✨ Composição das Entradas no Mês</h3>
            <span style="font-size:12px;color:var(--text-muted);">Cada fonte com sua cor oficial sincronizada com a barra</span>
          </div>
          <span id="badge-mes-puro" class="badge badge-cyan">Mês Atual</span>
        </div>

        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(135px,1fr));gap:10px;margin-bottom:12px;">
          <div class="modal-stat" style="border-left:3px solid ${COR_TIPO.salario};">
            <div class="modal-stat-lbl">💼 SALÁRIO</div>
            <div class="modal-stat-val sensitive-val" style="color:${COR_TIPO.salario};" id="val-salario-clt">R$ 0,00</div>
            <div style="font-size:11px;color:var(--text-muted);" id="pct-salario-clt">0% do mês</div>
          </div>
          <div class="modal-stat" style="border-left:3px solid ${COR_TIPO.extra};">
            <div class="modal-stat-lbl">🚗 RENDA EXTRA</div>
            <div class="modal-stat-val sensitive-val" style="color:${COR_TIPO.extra};" id="val-renda-extra">R$ 0,00</div>
            <div style="font-size:11px;color:var(--text-muted);" id="pct-renda-extra">0% do mês</div>
          </div>
          <div class="modal-stat" style="border-left:3px solid ${COR_TIPO.fiis};">
            <div class="modal-stat-lbl">🏢 FIIs & AÇÕES</div>
            <div class="modal-stat-val sensitive-val" style="color:${COR_TIPO.fiis};" id="val-renda-rv">R$ 0,00</div>
            <div style="font-size:11px;color:var(--text-muted);" id="pct-renda-rv">0% do mês</div>
          </div>
          <div class="modal-stat" style="border-left:3px solid ${COR_TIPO.rf};">
            <div class="modal-stat-lbl">🏦 JUROS RENDA FIXA</div>
            <div class="modal-stat-val sensitive-val" style="color:${COR_TIPO.rf};" id="val-renda-rf">R$ 0,00</div>
            <div style="font-size:11px;color:var(--text-muted);" id="pct-renda-rf">0% do mês</div>
          </div>
          <div class="modal-stat">
            <div class="modal-stat-lbl">⚡ PODER PASSIVO</div>
            <div class="modal-stat-val" style="color:#38bdf8;" id="val-poder-passivo">0%</div>
            <div style="font-size:11px;color:var(--text-muted);">veio sem trabalhar</div>
          </div>
        </div>

        <div id="bar-multi-renda" style="width:100%;height:11px;border-radius:999px;background:rgba(148,163,184,0.2);overflow:hidden;display:flex;"></div>
      `;
      secProv.insertBefore(card, secProv.firstChild);
    }

    const d = calcularDecomposicaoMes_();
    const rvTotal = d.fiis + d.acoes;
    const puraTotal = rvTotal + d.rf;
    const base = Math.max(0.01, d.total);

    const pSal = (d.salario / base) * 100;
    const pExt = (d.extra / base) * 100;
    const pRv = (rvTotal / base) * 100;
    const pRf = (d.rf / base) * 100;
    const poderPassivo = d.total > 0 ? (puraTotal / d.total) * 100 : 0;

    document.getElementById("badge-mes-puro").textContent = d.mesAtual;
    document.getElementById("val-salario-clt").textContent = fmtBRL(d.salario);
    document.getElementById("pct-salario-clt").textContent = pSal.toFixed(1).replace(".", ",") + "% do mês";

    document.getElementById("val-renda-extra").textContent = fmtBRL(d.extra);
    document.getElementById("pct-renda-extra").textContent = pExt.toFixed(1).replace(".", ",") + "% do mês";

    document.getElementById("val-renda-rv").textContent = fmtBRL(rvTotal);
    document.getElementById("pct-renda-rv").textContent = pRv.toFixed(1).replace(".", ",") + "% do mês";

    document.getElementById("val-renda-rf").textContent = fmtBRL(d.rf);
    document.getElementById("pct-renda-rf").textContent = pRf.toFixed(1).replace(".", ",") + "% do mês";

    document.getElementById("val-poder-passivo").textContent = poderPassivo.toFixed(0) + "%";

    const segmentos = new Array(
      { w: pSal, c: COR_TIPO.salario },
      { w: pExt, c: COR_TIPO.extra },
      { w: pRv, c: COR_TIPO.fiis },
      { w: pRf, c: COR_TIPO.rf }
    ).filter(x => x.w > 0);

    document.getElementById("bar-multi-renda").innerHTML = segmentos
      .map(x => '<div style="height:100%;width:' + x.w.toFixed(2) + '%;background:' + x.c + ';transition:width 0.5s;"></div>')
      .join("");

    // Botão 🗑️ Excluir na tabela de proventos
    secProv.querySelectorAll("#tbl-prov-ativos tbody tr").forEach(tr => {
      if (tr.dataset.delReady === "1") return;
      const tds = tr.querySelectorAll("td");
      if (tds.length < 6) return;
      tr.dataset.delReady = "1";

      const tdDel = document.createElement("td");
      tdDel.style.textAlign = "right";
      const btnDel = document.createElement("button");
      btnDel.type = "button";
      btnDel.innerHTML = "🗑️";
      btnDel.title = "Excluir lançamento da planilha";
      btnDel.style.cssText = "background:rgba(244,63,94,0.12);border:1px solid rgba(244,63,94,0.3);border-radius:8px;padding:4px 8px;cursor:pointer;font-size:13px;";

      btnDel.onclick = async function (ev) {
        ev.stopPropagation();
        const tkTxt = tds.item(0).textContent.replace("🔍", "").trim();
        const dtTxt = tds.item(1).textContent.trim();
        const valNum = parseFloat(tds.item(5).textContent.replace(/[^\d,-]/g, "").replace(",", ".")) || 0;
        if (!confirm("Excluir lançamento (" + tkTxt + " • " + fmtBRL(valNum) + ")?")) return;
        btnDel.disabled = true; btnDel.textContent = "⏳";
        try {
          await postAcaoPro_({ action: "excluir_provento", data: dtTxt, ticker: tkTxt, valor: valNum });
          if (typeof showToast === "function") showToast("Lançamento removido!");
        } catch (e) {
          alert(e.message);
          btnDel.disabled = false; btnDel.innerHTML = "🗑️";
        }
      };

      tdDel.appendChild(btnDel);
      tr.appendChild(tdDel);
    });
  }

  // 4. NOVA ABA: SALÁRIO & ENTRADAS CLT (ESTILO WILLYANE)
  function montarAbaSalario_() {
    const refBtn = document.querySelector('.nav-item[data-nav="proventos"]');
    const navMenu = refBtn ? refBtn.parentElement : null;
    const refSec = document.getElementById("sec-proventos");
    const mainArea = refSec ? refSec.parentElement : null;
    if (!navMenu || !mainArea) return;

    if (!document.querySelector('.nav-item[data-nav="salario"]')) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "nav-item";
      btn.setAttribute("data-nav", "salario");
      btn.innerHTML = "💼 Salário";
      btn.onclick = function () {
        if (typeof nav === "function") nav("salario", btn);
        atualizarAbaSalario_();
      };
      refBtn.insertAdjacentElement("afterend", btn);
    }

    if (!document.getElementById("sec-salario")) {
      const sec = document.createElement("section");
      sec.id = "sec-salario";
      sec.className = "section";
      const hoje = new Date().toISOString().split("T").shift();
      sec.innerHTML = `
        <div class="card" style="margin-bottom:14px;">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
            <div>
              <h3 style="margin:0;">💼 Lançar Salário / Recebimento Fixo</h3>
              <span style="font-size:12px;color:var(--text-muted);">Data editável • Fica separado dos rendimentos puros dos seus investimentos</span>
            </div>
            <span id="sal-badge-total" class="badge badge-purple">Mês: R$ 0,00</span>
          </div>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;align-items:end;">
            <div>
              <label style="font-size:11px;font-weight:700;display:block;margin-bottom:4px;">Data do Pagamento</label>
              <input type="date" id="sal-data" class="inp" value="${hoje}" style="width:100%;" />
            </div>
            <div>
              <label style="font-size:11px;font-weight:700;display:block;margin-bottom:4px;">Origem / Empresa</label>
              <input type="text" id="sal-origem" placeholder="Ex: Empresa / CLT" class="inp" style="width:100%;" />
            </div>
            <div>
              <label style="font-size:11px;font-weight:700;display:block;margin-bottom:4px;">Valor Líquido (R$)</label>
              <input type="number" step="0.01" id="sal-valor" placeholder="0,00" class="inp" style="width:100%;" />
            </div>
            <div>
              <button type="button" id="btn-registrar-salario" class="btn btn-primary" style="width:100%;">💾 Registrar Salário</button>
            </div>
          </div>
        </div>

        <div class="card" style="margin-bottom:14px;">
          <h3 style="margin-top:0;">📈 Evolução Mensal de Salário</h3>
          <div style="height:220px;"><canvas id="chartSalario"></canvas></div>
        </div>

        <div class="card">
          <h3 style="margin-top:0;">📋 Histórico de Salários Lançados</h3>
          <div class="table-wrap">
            <table id="tbl-salarios">
              <thead><tr><th>Data</th><th>Mês Ref.</th><th>Origem</th><th>Valor</th></tr></thead>
              <tbody><tr><td colspan="4" style="color:var(--text-muted);">Nenhum salário lançado ainda.</td></tr></tbody>
            </table>
          </div>
        </div>
      `;
      mainArea.appendChild(sec);
      document.getElementById("btn-registrar-salario").onclick = async function () {
        const btn = this;
        const dataStr = document.getElementById("sal-data").value;
        const orig = document.getElementById("sal-origem").value.trim() || "Salário";
        const val = parseFloat(document.getElementById("sal-valor").value || "0");
        if (val <= 0) return alert("Informe um valor de salário válido.");
        btn.disabled = true;
        btn.textContent = "Salvando...";
        try {
          await postAcaoPro_({ action: "provento", ticker: "SALARIO (" + orig + ")", valor: val, dataStr, categoria: "Salário" });
          document.getElementById("sal-valor").value = "";
          document.getElementById("sal-origem").value = "";
          if (typeof showToast === "function") showToast("Salário registrado na planilha!");
          atualizarAbaSalario_();
        } catch (e) {
          alert(e.message);
        } finally {
          btn.disabled = false;
          btn.textContent = "💾 Registrar Salário";
        }
      };
    }
  }

  function atualizarAbaSalario_() {
    if (typeof DATA === "undefined" || !DATA) return;
    const d = calcularDecomposicaoMes_();
    const badge = document.getElementById("sal-badge-total");
    if (badge) badge.textContent = "Mês (" + d.mesAtual + "): " + fmtBRL(d.salario);

    const itensSal = new Array();
    const porMes = {};
    const listaAtivos = Array.isArray(DATA.proventosPorAtivo) ? DATA.proventosPorAtivo : new Array();

    listaAtivos.forEach(p => {
      const tk = String(p.ticker || "");
      const cls = String(p.classe || "");
      if (!/salario|salário/i.test(tk) && !/salario|salário/i.test(cls)) return;
      const hist = Array.isArray(p.historico) ? p.historico : new Array();
      hist.forEach(h => {
        const v = Number(h.valor || 0);
        itensSal.push({ data: h.data || "—", mesRef: h.mesRef || "—", origem: tk, valor: v });
        porMes[h.mesRef] = (porMes[h.mesRef] || 0) + v;
      });
    });

    const tbody = document.querySelector("#tbl-salarios tbody");
    if (tbody) {
      tbody.innerHTML = itensSal.length
        ? itensSal.map(s => "<tr><td>" + s.data + "</td><td>" + s.mesRef + "</td><td><b>" + s.origem + "</b></td><td class='sensitive-val'><b>" + fmtBRL(s.valor) + "</b></td></tr>").join("")
        : "<tr><td colspan='4' style='color:var(--text-muted);'>Nenhum salário lançado ainda — pronto para quando você iniciar no trabalho.</td></tr>";
    }

    const canvas = document.getElementById("chartSalario");
    if (canvas && typeof Chart !== "undefined") {
      const labels = Object.keys(porMes).length ? Object.keys(porMes) : new Array(d.mesAtual);
      const vals = Object.keys(porMes).length ? Object.values(porMes) : new Array(0);
      const ex = Chart.getChart(canvas);
      if (ex) ex.destroy();
      new Chart(canvas, {
        type: "bar",
        data: { labels, datasets: new Array({ label: "Salário Líquido (R$)", data: vals, backgroundColor: COR_TIPO.salario, borderRadius: 8 }) },
        options: { responsive: true, maintainAspectRatio: false, animation: false }
      });
    }
  }

  function loopFechamentoPro_() {
    montarBarraComposicaoVisao_();
    montarFechamentoInvestimentos_();
    filtrarLinhasZeradas_();
    montarResumoRendaPassiva_();
    montarAbaSalario_();
    atualizarAbaSalario_();
  }

  loopFechamentoPro_();
  setInterval(loopFechamentoPro_, 1800);
})();
