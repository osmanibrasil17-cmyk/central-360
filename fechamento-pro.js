(function () {
  let _chaveCapturada = "";

  const _origFetch = window.fetch;
  if (_origFetch && !window._mxFetchHooked) {
    window._mxFetchHooked = true;
    window.fetch = function (input, init) {
      try {
        const urlStr = typeof input === "string" ? input : (input && input.url ? input.url : "");
        const mKey = urlStr.match(/[?&]key=([^&]+)/);
        if (mKey && mKey[1]) {
          _chaveCapturada = decodeURIComponent(mKey[1]);
          localStorage.setItem("mx_captured_app_key", _chaveCapturada);
        }
        if (init && typeof init.body === "string" && init.body.includes('"key"')) {
          const parsed = JSON.parse(init.body);
          if (parsed && parsed.key) {
            _chaveCapturada = String(parsed.key);
            localStorage.setItem("mx_captured_app_key", _chaveCapturada);
          }
        }
      } catch (e) {}
      return _origFetch.apply(this, arguments);
    };
  }

  function getUrlPro_() {
    const urlFixa = ["https:/", "script" + "." + "google" + "." + "com", "macros", "s", "AKfycbxmO-KEG0cSfYWi7BpWao0ot76NnZ_02Is0QreqsFMW3jE-cMM5tfzpWZZ3f7OOFn2g", "exec"].join("/");
    return (typeof API_URL !== "undefined" ? API_URL : "") ||
           (typeof WEB_APP_URL !== "undefined" ? WEB_APP_URL : "") ||
           (typeof SCRIPT_URL !== "undefined" ? SCRIPT_URL : "") ||
           localStorage.getItem("central360_radar_api") ||
           urlFixa;
  }
  function getKeyPro_() {
    if (_chaveCapturada) return _chaveCapturada;
    const salva = localStorage.getItem("mx_captured_app_key");
    if (salva) return salva;
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i) || "";
      if (/key|chave|senha|pass|token/i.test(k) && !/brapi|telegram/i.test(k)) {
        const v = localStorage.getItem(k);
        if (v && v.length >= 3 && v.length <= 80 && !v.startsWith("{") && !v.startsWith("[")) return v;
      }
    }
    return "";
  }

  async function postAcaoPro_(payload) {
    const url = getUrlPro_();
    let key = getKeyPro_();
    if (!key) {
      key = prompt("Digite a sua Chave de Acesso (APP_KEY) do Central 360°:") || "";
      if (key) {
        _chaveCapturada = key.trim();
        localStorage.setItem("mx_captured_app_key", _chaveCapturada);
      }
    }
    const bodyFinal = Object.assign({}, payload, { key: key });

    const resp = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(bodyFinal)
    });
    const json = await resp.json();
    if (!json || json.ok === false) {
      if (json && json.authError) localStorage.removeItem("mx_captured_app_key");
      throw new Error((json && json.error) || "Erro ao salvar na planilha.");
    }
    if (typeof DATA !== "undefined") Object.assign(DATA, json.data || json);
    if (typeof renderAll === "function") renderAll();
  }

  function jaFechadoNesteMes_(dataStr) {
    const m = String(dataStr || "").trim().match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
    if (!m) return false;
    const hoje = new Date();
    const mesAtual = String(hoje.getMonth() + 1).padStart(2, "0");
    const anoAtual = String(hoje.getFullYear());
    return m[2] === mesAtual && m[3] === anoAtual;
  }

  function apelidoCurtoAtivoRF_(inst, prod) {
    const i = String(inst || "").trim();
    const p = String(prod || "").trim();
    const mix = (i + " " + p).toLowerCase();

    if (mix.includes("mercado pago")) {
      if (mix.includes("130") && mix.includes("(a)")) return "MP • Virada 130% (A)";
      if (mix.includes("130") && mix.includes("(b)")) return "MP • Virada 130% (B)";
      if (mix.includes("130")) return "MP • Virada 130%";
      if (mix.includes("120")) return "MP • Liberdade 120%";
      if (mix.includes("115")) return "MP • Invest 115%";
      return "MP • Conta Corrente";
    }
    if (mix.includes("paulista")) {
      const curto = p.replace(/\s*CDI/i, "").replace(/\(Lote Principal\)/i, "(L1)").replace(/\(Lote 2\)/i, "(L2)").trim();
      return "Paulista • " + curto;
    }
    if (mix.includes("astropay")) return "AstroPay • Conta 110%";
    if (mix.includes("picpay")) return "PicPay • Cofrinho";
    if (mix.includes("bv")) return "BV • CDB 110%";
    if (mix.includes("nubank")) return "Nubank • Caixinha 115%";
    if (mix.includes("99pay")) return "99Pay • Cofrinho 140%";
    if (mix.includes("binance rende")) return "Binance Rende+";
    if (mix.includes("binance")) return "Binance • Cripto Spot";
    return i && p && i.toLowerCase() !== p.toLowerCase() ? (i + " • " + p) : (p || i);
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
              "<td><strong>" + apelidoCurtoAtivoRF_(e.instituicao, e.produto) + "</strong></td>",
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
            "<span id='sub-status-fechamento' style='font-size:12.5px;color:var(--text-muted);'>Agrupado por banco • ⏳ Pendentes primeiro • ✅ Fechados no final</span>",
          "</div>",
          "<div style='display:inline-flex;align-items:center;gap:6px;flex-wrap:wrap;'>",
            "<button type='button' id='btn-abrir-transf-rf' class='btn' style='background:rgba(139,92,246,0.14);color:#7c3aed;border:1px solid rgba(139,92,246,0.4);font-size:12px;'>🔄 Transferir</button>",
            "<button type='button' id='btn-abrir-aporte-rf' class='btn' style='background:rgba(16,185,129,0.14);color:#059669;border:1px solid rgba(16,185,129,0.4);font-size:12px;'>➕ Aportar</button>",
            "<button type='button' id='btn-abrir-novo-rf' class='btn' style='background:rgba(56,189,248,0.14);color:#0284c7;border:1px solid rgba(56,189,248,0.4);font-size:12px;'>✨ Novo Lote</button>",
            "<button type='button' id='btn-toggle-fech-rf' class='btn' style='background:rgba(148,163,184,0.14);color:var(--text);font-size:12px;'>▴ Recolher</button>",
          "</div>",
        "</div>",

        "<div id='form-transf-rf-box' style='display:none;padding:14px;margin-bottom:14px;border-radius:14px;background:rgba(139,92,246,0.06);border:1px solid rgba(139,92,246,0.35);'>",
          "<div style='display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;'>",
            "<strong style='font-size:13.5px;color:#7c3aed;'>🔄 Transferir Saldo Entre Contas (Rebalanceamento sem gerar juros)</strong>",
            "<button type='button' id='btn-fechar-transf-rf' class='btn' style='padding:5px 11px;font-size:11.5px;background:rgba(148,163,184,0.18);color:var(--text);'>✕ Fechar</button>",
          "</div>",
          "<div style='display:grid;grid-template-columns:repeat(auto-fit,minmax(175px,1fr));gap:10px;align-items:end;'>",
            "<div><label style='font-size:12px;display:block;margin-bottom:4px;color:var(--text-muted);'>Sai de (Origem)</label><select id='sel-transf-origem' class='inp' style='width:100%;font-size:13px;'></select></div>",
            "<div><label style='font-size:12px;display:block;margin-bottom:4px;color:var(--text-muted);'>Vai para (Destino)</label><select id='sel-transf-destino' class='inp' style='width:100%;font-size:13px;'></select></div>",
            "<div><label style='font-size:12px;display:block;margin-bottom:4px;color:var(--text-muted);'>Valor Transferido (R$)</label><input type='number' step='0.01' id='inp-valor-transf-rf' placeholder='Ex: 20000,00' class='inp' style='width:100%;font-size:13px;' /></div>",
            "<div><button type='button' id='btn-salvar-transf-rf' class='btn' style='width:100%;background:#7c3aed !important;color:#fff !important;border:none !important;'>🔄 Confirmar Transferência</button></div>",
          "</div>",
        "</div>",

        "<div id='form-aporte-rf-box' style='display:none;padding:14px;margin-bottom:14px;border-radius:14px;background:rgba(16,185,129,0.06);border:1px solid rgba(16,185,129,0.35);'>",
          "<div style='display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;'>",
            "<strong style='font-size:13.5px;color:#059669;'>💰 Somar Novo Aporte em Investimento Existente (Não duplica)</strong>",
            "<button type='button' id='btn-fechar-aporte-rf' class='btn' style='padding:5px 11px;font-size:11.5px;background:rgba(148,163,184,0.18);color:var(--text);'>✕ Fechar</button>",
          "</div>",
          "<div style='display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:10px;align-items:end;'>",
            "<div><label style='font-size:12px;display:block;margin-bottom:4px;color:var(--text-muted);'>Escolha o Investimento</label><select id='sel-aporte-rf-existente' class='inp' style='width:100%;font-size:13px;'></select></div>",
            "<div><label style='font-size:12px;display:block;margin-bottom:4px;color:var(--text-muted);'>Valor do Novo Aporte (R$)</label><input type='number' step='0.01' id='inp-valor-aporte-rf' placeholder='Ex: 10000,00' class='inp' style='width:100%;font-size:13px;' /></div>",
            "<div><button type='button' id='btn-salvar-aporte-rf' class='btn' style='width:100%;background:#059669 !important;color:#fff !important;border:none !important;'>✅ Somar Aporte no Ativo</button></div>",
          "</div>",
        "</div>",

        "<div id='form-novo-rf-box' style='display:none;padding:14px;margin-bottom:14px;border-radius:14px;background:rgba(56,189,248,0.06);border:1px solid rgba(56,189,248,0.35);'>",
          "<div style='display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;'>",
            "<strong style='font-size:13.5px;color:#0284c7;'>✨ Cadastrar Novo Lote / Novo Banco</strong>",
            "<button type='button' id='btn-fechar-novo-rf' class='btn' style='padding:5px 11px;font-size:11.5px;background:rgba(148,163,184,0.18);color:var(--text);'>✕ Fechar</button>",
          "</div>",
          "<div style='display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:10px;margin-bottom:10px;'>",
            "<div><label style='font-size:12px;display:block;margin-bottom:4px;color:var(--text-muted);'>Banco / Instituição</label>",
              "<select id='novo-rf-inst-sel' class='inp' style='width:100%;font-size:13px;'>",
                "<option value='Banco Paulista'>Banco Paulista</option>",
                "<option value='AstroPay'>AstroPay</option>",
                "<option value='Mercado Pago'>Mercado Pago</option>",
                "<option value='Binance Rende+'>Binance Rende+</option>",
                "<option value='PicPay'>PicPay</option>",
                "<option value='Banco BV'>Banco BV</option>",
                "<option value='Nubank'>Nubank</option>",
                "<option value='99Pay'>99Pay</option>",
                "<option value='OUTRO'>Outro banco (digitar)...</option>",
              "</select>",
              "<input type='text' id='novo-rf-inst' placeholder='Digite o nome do banco' class='inp' style='display:none;width:100%;font-size:13px;margin-top:6px;' />",
            "</div>",
            "<div><label style='font-size:12px;display:block;margin-bottom:4px;color:var(--text-muted);'>Produto / Descrição</label><input type='text' id='novo-rf-prod' placeholder='Ex: CDB 115% CDI' class='inp' style='width:100%;font-size:13px;' /></div>",
            "<div><label style='font-size:12px;display:block;margin-bottom:4px;color:var(--text-muted);'>Tipo de Investimento</label><select id='novo-rf-classe' class='inp' style='width:100%;font-size:13px;'><option value='Renda Fixa'>CDB / Renda Fixa</option><option value='Cetipado'>Cetipado</option><option value='Tesouro Direto'>Tesouro Direto</option><option value='Cripto'>Cripto</option></select></div>",
            "<div><label style='font-size:12px;display:block;margin-bottom:4px;color:var(--text-muted);'>Taxa (% do CDI)</label><input type='text' id='novo-rf-taxa' placeholder='Ex: 115% CDI' class='inp' style='width:100%;font-size:13px;' /></div>",
          "</div>",
          "<div style='display:flex;justify-content:space-between;align-items:flex-end;flex-wrap:wrap;gap:10px;'>",
            "<div style='display:flex;align-items:flex-end;flex-wrap:wrap;gap:8px;'>",
              "<div style='min-width:170px;'><label style='font-size:12px;display:block;margin-bottom:4px;color:var(--text-muted);'>Valor Inicial (R$)</label><input type='number' step='0.01' id='novo-rf-val' placeholder='0,00' class='inp' style='width:100%;font-size:13px;' /></div>",
              "<div style='display:inline-flex;gap:5px;padding-bottom:2px;'>",
                "<button type='button' class='btn mx-taxa-preset' data-taxa='100% CDI' style='padding:6px 10px;font-size:11.5px;background:rgba(148,163,184,0.16);color:var(--text);'>100%</button>",
                "<button type='button' class='btn mx-taxa-preset' data-taxa='110% CDI' style='padding:6px 10px;font-size:11.5px;background:rgba(148,163,184,0.16);color:var(--text);'>110%</button>",
                "<button type='button' class='btn mx-taxa-preset' data-taxa='115% CDI' style='padding:6px 10px;font-size:11.5px;background:rgba(148,163,184,0.16);color:var(--text);'>115%</button>",
                "<button type='button' class='btn mx-taxa-preset' data-taxa='120% CDI' style='padding:6px 10px;font-size:11.5px;background:rgba(148,163,184,0.16);color:var(--text);'>120%</button>",
              "</div>",
            "</div>",
            "<button type='button' id='btn-salvar-novo-rf' class='btn btn-primary' style='padding:8px 16px;font-size:12.5px;'>✅ Criar Lote Novo</button>",
          "</div>",
        "</div>",

        "<div id='corpo-fechamento-rf'>",
          "<div style='display:grid;grid-template-columns:repeat(auto-fit,minmax(185px,1fr));gap:12px;align-items:end;'>",
            "<div>",
              "<label style='font-size:12px;display:block;margin-bottom:5px;color:var(--text-muted);'>Conta / Ativo <span id='lbl-saldo-atual-rf' style='color:#0284c7;font-weight:700;'></span></label>",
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

      const fecharPaineisAux_ = () => {
        document.getElementById("form-transf-rf-box").style.display = "none";
        document.getElementById("form-aporte-rf-box").style.display = "none";
        document.getElementById("form-novo-rf-box").style.display = "none";
      };

      document.getElementById("btn-toggle-fech-rf").onclick = function () {
        const corpo = document.getElementById("corpo-fechamento-rf");
        const oculto = corpo.style.display === "none";
        corpo.style.display = oculto ? "" : "none";
        if (!oculto) fecharPaineisAux_();
        this.textContent = oculto ? "▴ Recolher" : "▾ Expandir";
      };

      document.getElementById("btn-abrir-transf-rf").onclick = function () {
        const ft = document.getElementById("form-transf-rf-box");
        const vis = ft.style.display === "block";
        fecharPaineisAux_();
        if (!vis) ft.style.display = "block";
      };
      document.getElementById("btn-fechar-transf-rf").onclick = fecharPaineisAux_;

      document.getElementById("btn-abrir-aporte-rf").onclick = function () {
        const fa = document.getElementById("form-aporte-rf-box");
        const vis = fa.style.display === "block";
        fecharPaineisAux_();
        if (!vis) fa.style.display = "block";
      };
      document.getElementById("btn-fechar-aporte-rf").onclick = fecharPaineisAux_;

      document.getElementById("btn-abrir-novo-rf").onclick = function () {
        const fn = document.getElementById("form-novo-rf-box");
        const vis = fn.style.display === "block";
        fecharPaineisAux_();
        if (!vis) fn.style.display = "block";
      };
      document.getElementById("btn-fechar-novo-rf").onclick = fecharPaineisAux_;

      document.getElementById("novo-rf-inst-sel").onchange = function () {
        const inpOutro = document.getElementById("novo-rf-inst");
        inpOutro.style.display = this.value === "OUTRO" ? "block" : "none";
      };

      box.querySelectorAll(".mx-taxa-preset").forEach(bt => {
        bt.onclick = function () {
          document.getElementById("novo-rf-taxa").value = this.getAttribute("data-taxa") || "";
        };
      });

      document.getElementById("sel-fechar-rf").onchange = function () {
        const opt = this.options[this.selectedIndex];
        const atual = opt ? Number(opt.dataset.atual || 0) : 0;
        const dtUlt = opt ? (opt.dataset.dt || "") : "";
        document.getElementById("lbl-saldo-atual-rf").textContent = opt ? "(Atual: " + fmtBRL(atual) + (dtUlt ? " • Últ: " + dtUlt : "") + ")" : "";
        document.getElementById("inp-saldo-final-rf").value = atual > 0 ? atual.toFixed(2) : "";
      };

      document.getElementById("chk-mostrar-zeradas").onchange = filtrarLinhasZeradas_;

      document.getElementById("btn-salvar-transf-rf").onclick = async function () {
        const btn = this;
        const linhaOrigem = document.getElementById("sel-transf-origem").value;
        const linhaDestino = document.getElementById("sel-transf-destino").value;
        const valor = parseFloat(document.getElementById("inp-valor-transf-rf").value || "0");
        if (!linhaOrigem || !linhaDestino || linhaOrigem === linhaDestino) return alert("Escolha contas diferentes para origem e destino.");
        if (valor <= 0) return alert("Informe um valor maior que zero.");
        btn.disabled = true; btn.textContent = "Transferindo...";
        try {
          await postAcaoPro_({ action: "transferir_rf", linhaOrigem, linhaDestino, valor });
          document.getElementById("inp-valor-transf-rf").value = "";
          fecharPaineisAux_();
          if (typeof showToast === "function") showToast("🔄 Transferência concluída e planilha reordenada!");
        } catch (e) { alert(e.message); }
        finally { btn.disabled = false; btn.textContent = "🔄 Confirmar Transferência"; }
      };

      document.getElementById("btn-salvar-aporte-rf").onclick = async function () {
        const btn = this;
        const linha = document.getElementById("sel-aporte-rf-existente").value;
        const valorAporte = parseFloat(document.getElementById("inp-valor-aporte-rf").value || "0");
        if (!linha || valorAporte <= 0) return alert("Selecione o ativo e informe um valor maior que zero.");
        btn.disabled = true; btn.textContent = "Somando aporte...";
        try {
          await postAcaoPro_({ action: "aportar_rf", linha, valorAporte });
          document.getElementById("inp-valor-aporte-rf").value = "";
          fecharPaineisAux_();
          if (typeof showToast === "function") showToast("✅ Aporte somado ao investimento!");
        } catch (e) { alert(e.message); }
        finally { btn.disabled = false; btn.textContent = "✅ Somar Aporte no Ativo"; }
      };

      document.getElementById("btn-salvar-novo-rf").onclick = async function () {
        const btn = this;
        const selBanco = document.getElementById("novo-rf-inst-sel").value;
        const inst = selBanco === "OUTRO" ? document.getElementById("novo-rf-inst").value.trim() : selBanco;
        const prod = document.getElementById("novo-rf-prod").value.trim();
        const classe = document.getElementById("novo-rf-classe").value;
        const taxa = document.getElementById("novo-rf-taxa").value.trim() || "100% CDI";
        const val = parseFloat(document.getElementById("novo-rf-val").value || "0");
        if (!inst || val <= 0) return alert("Informe o Banco e o Valor Inicial.");
        btn.disabled = true; btn.textContent = "Salvando...";
        try {
          await postAcaoPro_({ action: "novo_rf", instituicao: inst, produto: prod || inst, classe, taxa, valorInicial: val });
          fecharPaineisAux_();
          document.getElementById("novo-rf-prod").value = "";
          document.getElementById("novo-rf-val").value = "";
          if (typeof showToast === "function") showToast("✅ Novo lote cadastrado!");
        } catch (e) { alert(e.message); }
        finally { btn.disabled = false; btn.textContent = "✅ Criar Lote Novo"; }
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
          const msg = "O saldo subiu mais de 15% (" + fmtBRL(diferenca) + "). Isso parece aporte novo ou transferência. Use '🔄 Transferir' ou '➕ Aportar'. Lançar como juros mesmo assim?";
          if (!confirm(msg)) return;
        }
        btn.disabled = true; btn.textContent = "Salvando...";
        try {
          await postAcaoPro_({ action: "fechar_rf", linha, saldoFinal, lucroColhido, somarAumento });
          document.getElementById("inp-lucro-rf").value = "";
          if (typeof showToast === "function") showToast("✅ Fechamento salvo!");
        } catch (e) { alert(e.message); }
        finally { btn.disabled = false; btn.textContent = "💾 Salvar Fechamento"; }
      };
    }

    const sel = document.getElementById("sel-fechar-rf");
    const selAp = document.getElementById("sel-aporte-rf-existente");
    const selTrOrig = document.getElementById("sel-transf-origem");
    const selTrDest = document.getElementById("sel-transf-destino");

    if (sel && typeof DATA !== "undefined" && DATA && Array.isArray(DATA.ativosRF)) {
      const valAntes = sel.value;

      const todosParaDestino = DATA.ativosRF
        .map((a, idx) => ({
          ...a,
          linhaReal: a.linha || (idx + 6),
          apelido: apelidoCurtoAtivoRF_(a.instituicao, a.produto),
          ehCriptoSpot: /cripto/i.test(String(a.classe || ""))
        }))
        .sort((a, b) => {
          const cmpBanco = String(a.instituicao || "").localeCompare(String(b.instituicao || ""), "pt-BR");
          if (cmpBanco !== 0) return cmpBanco;
          return Number(b.atual || 0) - Number(a.atual || 0);
        });

      const todosAtivos = todosParaDestino.filter(a => Number(a.atual || 0) > 0 || Number(a.investido || 0) > 0);

      const paraFechamento = todosAtivos
        .filter(a => !a.ehCriptoSpot)
        .map(a => ({ ...a, fechado: jaFechadoNesteMes_(a.dataAtualizacao) }))
        .sort((a, b) => {
          if (Number(a.fechado) !== Number(b.fechado)) return Number(a.fechado) - Number(b.fechado);
          const cmpBanco = String(a.instituicao || "").localeCompare(String(b.instituicao || ""), "pt-BR");
          if (cmpBanco !== 0) return cmpBanco;
          return Number(b.atual || 0) - Number(a.atual || 0);
        });

      const qtdPend = paraFechamento.filter(x => !x.fechado).length;
      const qtdFech = paraFechamento.filter(x => x.fechado).length;
      const subSt = document.getElementById("sub-status-fechamento");
      if (subSt) {
        subSt.innerHTML = "Agrupado por banco • <strong style='color:#f59e0b;'>⏳ " + qtdPend + " pendente(s)</strong> • <strong style='color:#10b981;'>✅ " + qtdFech + " fechado(s)</strong>";
      }

      const htmlOptsFech = paraFechamento.map(a => {
        const selo = a.fechado ? "✅ " : "⏳ ";
        const valCurto = "R$ " + Number(a.atual || 0).toLocaleString("pt-BR", { minimumFractionDigits: 0, maximumFractionDigits: 0 });
        return "<option value='" + a.linhaReal + "' data-atual='" + Number(a.atual || 0) + "' data-inv='" + Number(a.investido || 0) + "' data-dt='" + (a.dataAtualizacao || "") + "'>" + selo + a.apelido + " (" + valCurto + ")</option>";
      }).join("");

      const htmlOptsAtivos = todosAtivos.map(a => {
        const valCurto = "R$ " + Number(a.atual || 0).toLocaleString("pt-BR", { minimumFractionDigits: 0, maximumFractionDigits: 0 });
        return "<option value='" + a.linhaReal + "'>" + a.apelido + " (" + valCurto + ")</option>";
      }).join("");

      const htmlOptsDestino = todosParaDestino.map(a => {
        const valCurto = "R$ " + Number(a.atual || 0).toLocaleString("pt-BR", { minimumFractionDigits: 0, maximumFractionDigits: 0 });
        return "<option value='" + a.linhaReal + "'>" + a.apelido + " (" + valCurto + ")</option>";
      }).join("");

      if (sel.dataset.lastHash !== htmlOptsFech) {
        sel.dataset.lastHash = htmlOptsFech;
        sel.innerHTML = htmlOptsFech;
        if (valAntes && Array.from(sel.options).some(o => o.value === valAntes)) sel.value = valAntes;
        sel.onchange();
      }
      if (selAp && selAp.dataset.lastHash !== htmlOptsDestino) {
        selAp.dataset.lastHash = htmlOptsDestino;
        selAp.innerHTML = htmlOptsDestino;
      }
      if (selTrOrig && selTrOrig.dataset.lastHash !== htmlOptsAtivos) {
        selTrOrig.dataset.lastHash = htmlOptsAtivos;
        selTrOrig.innerHTML = htmlOptsAtivos;
      }
      if (selTrDest && selTrDest.dataset.lastHash !== htmlOptsDestino) {
        selTrDest.dataset.lastHash = htmlOptsDestino;
        selTrDest.innerHTML = htmlOptsDestino;
      }
    }

    const tblRf = document.getElementById("tbl-rf");
    if (tblRf) filtrarLinhasZeradas_();

    const encList = (typeof DATA !== "undefined" && DATA && Array.isArray(DATA.encerradosRF)) ? DATA.encerradosRF : [];
    if (encList.length > 0) {
      const oculto = document.body.classList.contains("privacy-on") || document.body.classList.contains("mx-privado");
      const sigEnc = oculto + "|" + encList.map(e => e.instituicao + e.produto + e.lucro + e.dataEncerramento).join("|");
      const htmlEnc = gerarHtmlTabelaEncerrados_(encList);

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

