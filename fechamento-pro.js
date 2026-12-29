(function () {
  function getUrlPro_() {
    return (typeof API_URL !== "undefined" ? API_URL : "") ||
           (typeof WEB_APP_URL !== "undefined" ? WEB_APP_URL : "") ||
           (typeof SCRIPT_URL !== "undefined" ? SCRIPT_URL : "") ||
           localStorage.getItem("central360_radar_api") || "";
  }

  async function postAcaoPro_(payload) {
    const url = getUrlPro_();
    if (!url) throw new Error("URL da API não encontrada.");
    const resp = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(payload)
    });
    const json = await resp.json();
    if (!json || json.ok === false) throw new Error((json && json.error) || "Erro ao salvar na planilha.");
    if (typeof DATA !== "undefined") Object.assign(DATA, json.data || json);
    if (typeof renderAll === "function") renderAll();
  }

  function filtrarLinhasZeradas_() {
    const chk = document.getElementById("chk-mostrar-zeradas");
    const mostrar = chk ? chk.checked : false;
    const tblRf = document.getElementById("tbl-rf");
    if (!tblRf) return;
    tblRf.querySelectorAll("tbody tr").forEach(tr => {
      const txt = tr.textContent || "";
      const ehZerado = /R\$\s*0,00/.test(txt) && !/TOTAL/i.test(txt);
      tr.style.display = (!mostrar && ehZerado) ? "none" : "";
    });
  }

  function gerarHtmlTabelaEncerrados_(encList) {
    const oculto = document.body.classList.contains("privacy-on") || document.body.classList.contains("mx-privado");
    const valFmt = (v) => oculto ? "••••" : fmtBRL(v);

    return [
      "<div style='display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;'>",
        "<div>",
          "<h3 style='margin:0;font-size:13.5px;'>📜 HISTÓRICO DE APLICAÇÕES ENCERRADAS & JUROS COLHIDOS</h3>",
          "<span style='font-size:11.5px;color:var(--text-muted);'>Investimentos finalizados, saldo anterior resgatado e rendimento líquido</span>",
        "</div>",
        "<span class='badge badge-blue'>" + encList.length + (encList.length === 1 ? " encerrada" : " encerradas") + "</span>",
      "</div>",
      "<div class='table-wrap'><table><thead><tr>",
        "<th>Instituição / Produto</th><th>Taxa</th><th>Data Encerr.</th><th>Base Aplicada</th><th>Resgatado</th><th>Lucro Colhido</th><th>Rentab.</th><th>Status</th>",
      "</tr></thead><tbody>",
        encList.map(e => {
          const rentPct = (Number(e.rentabilidade || 0) * 100).toFixed(2).replace(".", ",") + "%";
          return [
            "<tr>",
              "<td><strong>" + e.instituicao + "</strong> <span style='color:var(--text-muted);font-size:11.5px;'>• " + e.produto + "</span></td>",
              "<td>" + (e.taxa || "—") + "</td>",
              "<td style='white-space:nowrap;'>" + (e.dataEncerramento || "—") + "</td>",
              "<td class='sensitive-val'>" + valFmt(e.investido) + "</td>",
              "<td class='sensitive-val'>" + valFmt(e.resgatado || (Number(e.investido || 0) + Number(e.lucro || 0))) + "</td>",
              "<td class='sensitive-val' style='color:#10b981;font-weight:800;'>+" + valFmt(e.lucro) + "</td>",
              "<td style='color:#0284c7;font-weight:700;'>" + rentPct + "</td>",
              "<td><span class='badge badge-amber'>" + (e.status || "ENCERRADO") + "</span></td>",
            "</tr>"
          ].join("");
        }).join(""),
      "</tbody></table></div>"
    ].join("");
  }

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

        if (saldoFinal <= 0) {
          if (!confirm("⚠️ Deixar o Saldo Final em R$ 0,00 vai ENCERRAR este investimento e movê-lo para o histórico de encerrados. Confirmar encerramento?")) return;
        }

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
      const ativosValidos = DATA.ativosRF.filter(a => Number(a.atual || 0) > 0 || Number(a.investido || 0) > 0);
      const htmlOpts = ativosValidos.map((a, idx) => {
        const linha = a.linha || (idx + 6);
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
      filtrarLinhasZeradas_();
    }

    const encList = (typeof DATA !== "undefined" && DATA && Array.isArray(DATA.encerradosRF)) ? DATA.encerradosRF : [];
    if (encList.length > 0) {
      const oculto = document.body.classList.contains("privacy-on") || document.body.classList.contains("mx-privado");
      const sigEnc = oculto + "|" + encList.map(e => e.instituicao + e.produto + e.lucro + e.dataEncerramento).join("|");
      const htmlEnc = gerarHtmlTabelaEncerrados_(encList);

      // 1. Exibe na aba Investimentos (logo abaixo da tabela de Renda Fixa)
      const tblRfWrap = tblRf ? (tblRf.closest(".card") || tblRf.parentElement) : null;
      if (tblRfWrap) {
        let cardEnc = document.getElementById("card-rf-encerrados");
        if (!cardEnc) {
          cardEnc = document.createElement("div");
          cardEnc.id = "card-rf-encerrados";
          cardEnc.className = "card";
          cardEnc.style.marginTop = "14px";
          tblRfWrap.insertAdjacentElement("afterend", cardEnc);
        }
        if (cardEnc.dataset.sig !== sigEnc) {
          cardEnc.dataset.sig = sigEnc;
          cardEnc.innerHTML = htmlEnc;
        }
      }

      // 2. Exibe também na aba Operar & Fechar (logo abaixo de Registrar Ordem)
      const secOp = document.getElementById("sec-operar");
      if (secOp) {
        let cardEncOp = document.getElementById("card-rf-encerrados-op");
        if (!cardEncOp) {
          cardEncOp = document.createElement("div");
          cardEncOp.id = "card-rf-encerrados-op";
          cardEncOp.className = "card";
          cardEncOp.style.marginTop = "14px";
          const cardNota = document.getElementById("card-nota-lote");
          if (cardNota) secOp.insertBefore(cardEncOp, cardNota);
          else secOp.appendChild(cardEncOp);
        }
        if (cardEncOp.dataset.sig !== sigEnc) {
          cardEncOp.dataset.sig = sigEnc;
          cardEncOp.innerHTML = htmlEnc;
        }
      }
    }
  }

  setInterval(montarFechamentoInvestimentos_, 900);
})();
