(function () {
  function getApiUrl_() {
    if (typeof API_URL !== "undefined" && API_URL) return API_URL;
    if (typeof WEBAPP_URL !== "undefined" && WEBAPP_URL) return WEBAPP_URL;
    return window.atob("aHR0cHM6Ly9zY3JpcHQuZ29vZ2xlLmNvbS9tYWNyb3Mvcy9BS2Z5Y2J4bU8tS0VHMGNUZllXaTdCcFdhbzBvdDc2Tm5aXzAySXMwUXJlcXNGTVczaktFLWNNTTV0ZnpwV1paM2Y3T09GbjJnL2V4ZWM=");
  }

  async function postAcaoPro_(payload) {
    const resp = await fetch(getApiUrl_(), {
      method: "POST",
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

  function montarFechamentoInvestimentos_() {
    const secInv = document.getElementById("sec-investimentos");
    if (!secInv) return;

    if (!document.getElementById("card-fechamento-rf")) {
      const box = document.createElement("div");
      box.id = "card-fechamento-rf";
      box.className = "card";
      box.style.marginBottom = "16px";
      box.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:14px;">
          <div>
            <h3 style="margin:0;">⚡ Fechamento Unificado (Saldo + Lucro em 1 Lugar)</h3>
            <span style="font-size:12px;color:var(--text-muted);">Atualize o saldo final da conta/CDB e já registre o lucro colhido na aba Proventos</span>
          </div>
          <div style="display:flex;gap:8px;align-items:center;">
            <button type="button" id="btn-abrir-novo-rf" class="btn" style="background:rgba(56,189,248,0.15);color:#0284c7;border:1px solid rgba(56,189,248,0.4);font-weight:700;">➕ Novo Investimento</button>
          </div>
        </div>

        <div id="form-novo-rf-box" style="display:none;padding:14px;margin-bottom:14px;border-radius:14px;background:rgba(56,189,248,0.07);border:1px dashed rgba(56,189,248,0.4);">
          <div style="font-size:13px;font-weight:700;margin-bottom:10px;color:#0284c7;">Cadastrar Novo Ativo / Conta de Renda Fixa ou Cripto</div>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;">
            <input type="text" id="novo-rf-inst" placeholder="Instituição (Ex: Nubank)" class="inp" />
            <input type="text" id="novo-rf-prod" placeholder="Produto (Ex: CDB Liquidez)" class="inp" />
            <select id="novo-rf-classe" class="inp">
              <option value="Renda Fixa">Renda Fixa</option>
              <option value="Cetipado">Cetipado</option>
              <option value="Cripto">Cripto</option>
              <option value="Tesouro Direto">Tesouro Direto</option>
            </select>
            <input type="text" id="novo-rf-taxa" placeholder="Taxa (Ex: 110% CDI)" class="inp" />
            <input type="number" step="0.01" id="novo-rf-val" placeholder="Valor Inicial (R$)" class="inp" />
            <button type="button" id="btn-salvar-novo-rf" class="btn btn-primary">Salvar Ativo</button>
          </div>
        </div>

        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:10px;align-items:end;">
          <div>
            <label style="font-size:11px;font-weight:700;display:block;margin-bottom:4px;">Conta / Ativo <span id="lbl-saldo-atual-rf" style="color:#e11d48;"></span></label>
            <select id="sel-fechar-rf" class="inp" style="width:100%;"></select>
          </div>
          <div>
            <label style="font-size:11px;font-weight:700;display:block;margin-bottom:4px;">Saldo Final (R$) <span style="color:var(--text-muted);">(0 encerra)</span></label>
            <input type="number" step="0.01" id="inp-saldo-final-rf" placeholder="0,00" class="inp" style="width:100%;" />
          </div>
          <div>
            <label style="font-size:11px;font-weight:700;display:block;margin-bottom:4px;">Lucro Colhido / Sacado (R$)</label>
            <input type="number" step="0.01" id="inp-lucro-rf" placeholder="0,00" class="inp" style="width:100%;" />
          </div>
          <div>
            <button type="button" id="btn-salvar-fechar-rf" class="btn btn-primary" style="width:100%;">💾 Salvar Fechamento</button>
          </div>
        </div>

        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-top:12px;padding-top:10px;border-top:1px solid var(--border);">
          <label style="font-size:12px;display:flex;align-items:center;gap:6px;cursor:pointer;">
            <input type="checkbox" id="chk-somar-aumento-rf" checked />
            <span>Somar automaticamente o aumento de saldo como rendimento puro (ideal para CDBs / contas sem saque)</span>
          </label>
          <label style="font-size:12px;display:flex;align-items:center;gap:6px;cursor:pointer;font-weight:600;">
            <input type="checkbox" id="chk-mostrar-zeradas" />
            <span>Mostrar encerradas / zeradas</span>
          </label>
        </div>
      `;
      secInv.insertBefore(box, secInv.firstChild);

      document.getElementById("btn-abrir-novo-rf").onclick = function () {
        const f = document.getElementById("form-novo-rf-box");
        f.style.display = f.style.display === "none" ? "block" : "none";
      };

      document.getElementById("sel-fechar-rf").onchange = function () {
        const opt = this.options[this.selectedIndex];
        const atual = opt ? Number(opt.dataset.atual || 0) : 0;
        document.getElementById("lbl-saldo-atual-rf").textContent = opt ? "(Atual: " + fmtBRL(atual) + ")" : "";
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
        btn.disabled = true;
        btn.textContent = "Salvando...";
        try {
          await postAcaoPro_({ action: "novo_rf", instituicao: inst, produto: prod || inst, classe, taxa, valorInicial: val });
          document.getElementById("form-novo-rf-box").style.display = "none";
          document.getElementById("novo-rf-inst").value = "";
          document.getElementById("novo-rf-prod").value = "";
          document.getElementById("novo-rf-val").value = "";
          if (typeof toast === "function") toast("Novo ativo cadastrado na planilha!");
        } catch (e) {
          alert(e.message);
        } finally {
          btn.disabled = false;
          btn.textContent = "Salvar Ativo";
        }
      };

      document.getElementById("btn-salvar-fechar-rf").onclick = async function () {
        const btn = this;
        const sel = document.getElementById("sel-fechar-rf");
        const linha = sel.value;
        const saldoFinal = parseFloat(document.getElementById("inp-saldo-final-rf").value || "0");
        const lucroColhido = parseFloat(document.getElementById("inp-lucro-rf").value || "0");
        const somarAumento = document.getElementById("chk-somar-aumento-rf").checked;
        if (!linha) return alert("Selecione uma conta ou ativo.");
        btn.disabled = true;
        btn.textContent = "Salvando...";
        try {
          await postAcaoPro_({ action: "fechar_rf", linha, saldoFinal, lucroColhido, somarAumento });
          document.getElementById("inp-lucro-rf").value = "";
          if (typeof toast === "function") toast("Fechamento salvo com sucesso!");
        } catch (e) {
          alert(e.message);
        } finally {
          btn.disabled = false;
          btn.textContent = "💾 Salvar Fechamento";
        }
      };
    }

    // Popula dropdown com os ativos da Renda Fixa & Cripto
    const sel = document.getElementById("sel-fechar-rf");
    if (sel && typeof DATA !== "undefined" && DATA && Array.isArray(DATA.ativosRF)) {
      const valAntes = sel.value;
      const htmlOpts = DATA.ativosRF.map((a, idx) => {
        const linha = a.linha || (idx + 5);
        const nome = (a.instituicao || "") + (a.produto ? " • " + a.produto : "");
        return '<option value="' + linha + '" data-atual="' + Number(a.atual || 0) + '">' + nome + ' (' + (a.taxa || a.classe || "") + ')</option>';
      }).join("");
      if (sel.dataset.lastHash !== htmlOpts) {
        sel.dataset.lastHash = htmlOpts;
        sel.innerHTML = htmlOpts;
        if (valAntes) sel.value = valAntes;
        sel.onchange();
      }
    }
  }
  
  function filtrarLinhasZeradas_() {
    const chk = document.getElementById("chk-mostrar-zeradas");
    const mostrar = chk ? chk.checked : false;
    const secInv = document.getElementById("sec-investimentos");
    if (!secInv) return;

    secInv.querySelectorAll("table tbody tr").forEach(tr => {
      const tds = tr.querySelectorAll("td");
      if (tds.length < 3) return;
      const txt = tr.textContent || "";
      const zerado = /R\$\s*0,00/.test(txt) && tds.length >= 4 && /^R\$\s*0,00$/.test(tds[tds.length - 2].textContent.trim());
      if (zerado && !mostrar) {
        tr.style.display = "none";
      } else if (tr.style.display === "none") {
        tr.style.display = "";
      }
    });
  }

  function montarResumoRendaPassiva_() {
    const secProv = document.getElementById("sec-proventos");
    if (!secProv || typeof DATA === "undefined" || !DATA || !DATA.kpis) return;

    if (!document.getElementById("card-resumo-puro")) {
      const card = document.createElement("div");
      card.id = "card-resumo-puro";
      card.className = "card";
      card.style.marginBottom = "16px";
      card.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:14px;">
          <div>
            <h3 style="margin:0;">✨ Resumo do Mês: Renda Passiva Pura vs. Renda Extra</h3>
            <span style="font-size:12px;color:var(--text-muted);">Separação automática entre rendimentos dos ativos, Uber/Extras e Salário CLT (opcional)</span>
          </div>
          <span id="badge-mes-puro" class="badge badge-cyan">Mês Atual</span>
        </div>

        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:12px;margin-bottom:14px;">
          <div class="modal-stat">
            <div class="modal-stat-lbl">💼 SALÁRIO CLT (OPCIONAL)</div>
            <div class="modal-stat-val" id="val-salario-clt">R$ 0,00</div>
            <div style="font-size:11px;color:var(--text-muted);">Sem vínculo CLT ativo</div>
          </div>
          <div class="modal-stat">
            <div class="modal-stat-lbl">🚗 RENDA EXTRA (UBER / 99)</div>
            <div class="modal-stat-val" style="color:#ec4899;" id="val-renda-extra">R$ 0,00</div>
            <div style="font-size:11px;color:var(--text-muted);">Esforço ativo no mês</div>
          </div>
          <div class="modal-stat">
            <div class="modal-stat-lbl">🌱 RENDA PASSIVA PURA</div>
            <div class="modal-stat-val" style="color:#10b981;" id="val-renda-pura">R$ 0,00</div>
            <div style="font-size:11px;color:var(--text-muted);">FIIs + Ações + Renda Fixa</div>
          </div>
          <div class="modal-stat">
            <div class="modal-stat-lbl">⚡ PODER DA RENDA PASSIVA</div>
            <div class="modal-stat-val" style="color:#38bdf8;" id="val-poder-passivo">0%</div>
            <div style="font-size:11px;color:var(--text-muted);">do total ganho veio sem trabalhar</div>
          </div>
        </div>

        <div style="display:flex;justify-content:space-between;font-size:12px;font-weight:700;margin-bottom:6px;">
          <span style="color:#ec4899;">🚗 Renda Extra / Salário</span>
          <span style="color:#10b981;">🌱 Renda Passiva Pura</span>
        </div>
        <div style="width:100%;height:12px;border-radius:999px;background:rgba(148,163,184,0.2);overflow:hidden;display:flex;">
          <div id="bar-extra-pct" style="height:100%;background:#ec4899;width:0%;transition:width 0.5s;"></div>
          <div id="bar-pura-pct" style="height:100%;background:#10b981;width:0%;transition:width 0.5s;"></div>
        </div>
      `;
      secProv.insertBefore(card, secProv.firstChild);
    }

    // Calcula Renda Passiva Pura vs Renda Extra no mês atual
    const listaProv = Array.isArray(DATA.proventosMesDetalhe) ? DATA.proventosMesDetalhe : (Array.isArray(DATA.ultimosProventos) ? DATA.ultimosProventos : new Array());
    const agora = new Date();
    const mesAno = String(agora.getMonth() + 1).padStart(2, "0") + "/" + String(agora.getFullYear());

    let extraMes = 0;
    let puraMes = 0;

    listaProv.forEach(p => {
      const dt = String(p.data || "");
      if (dt && !dt.endsWith(mesAno)) return;
      const tk = String(p.ticker || p.ativo || "").toUpperCase();
      const cat = String(p.categoria || p.classe || "").toUpperCase();
      const val = Number(p.valor || 0);
      if (tk === "EXTRA" || tk.includes("UBER") || cat.includes("EXTRA") || cat.includes("UBER")) {
        extraMes += val;
      } else {
        puraMes += val;
      }
    });

    if (puraMes === 0 && extraMes === 0) {
      puraMes = Number(DATA.kpis.proventosMesAtual ?? DATA.kpis.proventosMesCard ?? 0);
    }

    const totalMes = Math.max(0, extraMes + puraMes);
    const pctPura = totalMes > 0 ? (puraMes / totalMes) * 100 : 0;
    const pctExtra = totalMes > 0 ? (extraMes / totalMes) * 100 : 0;

    document.getElementById("val-renda-extra").textContent = fmtBRL(extraMes);
    document.getElementById("val-renda-pura").textContent = fmtBRL(puraMes);
    document.getElementById("val-poder-passivo").textContent = pctPura.toFixed(0) + "%";
    document.getElementById("bar-extra-pct").style.width = pctExtra.toFixed(1) + "%";
    document.getElementById("bar-pura-pct").style.width = pctPura.toFixed(1) + "%";

    // Adiciona botão 🗑️ Excluir nas linhas da tabela de Proventos
    secProv.querySelectorAll("table tbody tr").forEach(tr => {
      if (tr.dataset.delReady === "1") return;
      const tds = tr.querySelectorAll("td");
      if (tds.length < 3) return;
      tr.dataset.delReady = "1";

      const tdDel = document.createElement("td");
      tdDel.style.textAlign = "right";
      const btnDel = document.createElement("button");
      btnDel.type = "button";
      btnDel.innerHTML = "🗑️";
      btnDel.title = "Excluir lançamento da planilha";
      btnDel.style.cssText = "background:rgba(244,63,94,0.12);border:1px solid rgba(244,63,94,0.3);border-radius:8px;padding:4px 8px;cursor:pointer;font-size:13px;";

      btnDel.onclick = async function () {
        const dtTxt = tds[0].textContent.trim();
        const tkTxt = tds[1].textContent.trim().split(/\s+/)[0];
        const valCell = Array.from(tds).find(c => /R\$/.test(c.textContent));
        const valNum = valCell ? (parseFloat(valCell.textContent.replace(/[^\d,-]/g, "").replace(",", ".")) || 0) : 0;

        if (!confirm("Deseja realmente excluir este lançamento (" + tkTxt + " • " + fmtBRL(valNum) + ") da planilha?")) return;
        btnDel.disabled = true;
        btnDel.textContent = "⏳";
        try {
          await postAcaoPro_({ action: "excluir_provento", data: dtTxt, ticker: tkTxt, valor: valNum });
          if (typeof toast === "function") toast("Lançamento removido da planilha!");
        } catch (e) {
          alert(e.message);
          btnDel.disabled = false;
          btnDel.innerHTML = "🗑️";
        }
      };

      tdDel.appendChild(btnDel);
      tr.appendChild(tdDel);
    });
  }

  function loopFechamentoPro_() {
    montarFechamentoInvestimentos_();
    filtrarLinhasZeradas_();
    montarResumoRendaPassiva_();
  }

  loopFechamentoPro_();
  setInterval(loopFechamentoPro_, 1500);
})();
