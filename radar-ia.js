(function () {
  function el_(tag, texto, css) {
    const el = document.createElement(tag);
    if (texto !== undefined && texto !== null) el.textContent = String(texto);
    if (css) el.style.cssText = css;
    return el;
  }

  function obterUrlApi_() {
    const candidatos = new Array(
      typeof API_URL !== "undefined" ? API_URL : "",
      typeof WEB_APP_URL !== "undefined" ? WEB_APP_URL : "",
      typeof SCRIPT_URL !== "undefined" ? SCRIPT_URL : "",
      typeof ENDPOINT !== "undefined" ? ENDPOINT : "",
      localStorage.getItem("central360_radar_api") || ""
    );
    return candidatos.find(u => /^https:\/\/script\.google\.com\//i.test(String(u || ""))) || "";
  }

  function criarCardRadar_(it, destaquePergunta) {
    const varNum = it.varPct !== null && it.varPct !== undefined ? Number(it.varPct) : null;
    const corBorda = varNum === null ? "#38bdf8" : (varNum > 0 ? "#10b981" : (varNum < 0 ? "#f43f5e" : "#38bdf8"));
    const card = el_(
      "div",
      null,
      "background:var(--card, var(--surface, #ffffff));color:var(--text, #0f172a);border:1px solid var(--border, rgba(148,163,184,0.28));border-top:3px solid " + corBorda + ";border-radius:12px;padding:13px 15px;margin-bottom:12px;"
    );

    const topo = el_("div", null, "display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;flex-wrap:wrap;");
    topo.appendChild(el_("strong", String(it.ticker || ""), "font-size:14px;"));
    const txtVar = varNum !== null ? ((varNum >= 0 ? "+" : "") + varNum.toFixed(2).replace(".", ",") + "%") : "Consulta";
    topo.appendChild(el_("span", txtVar + " · " + String(it.data || ""), "font-size:11.5px;color:" + corBorda + ";font-weight:700;"));
    card.appendChild(topo);

    if (destaquePergunta) {
      card.appendChild(el_("div", "💬 \"" + destaquePergunta + "\"", "font-size:12px;font-weight:700;color:#0284c7;margin-bottom:6px;"));
    }

    card.appendChild(el_("div", String(it.resposta || it.resumo || ""), "font-size:13px;line-height:1.5;white-space:pre-line;margin-bottom:8px;"));

    const links = Array.isArray(it.links) ? it.links : new Array();
    if (links.length > 0) {
      const boxLinks = el_("div", null, "display:flex;flex-direction:column;gap:4px;border-top:1px solid var(--border, rgba(148,163,184,0.2));padding-top:6px;");
      links.forEach(lk => {
        const url = String(lk.link || "");
        if (!/^https?:\/\//i.test(url)) return;
        const a = el_("a", "🔗 " + String(lk.titulo || "Abrir matéria"), "font-size:11.5px;color:#0284c7;text-decoration:none;");
        a.href = url;
        a.target = "_blank";
        a.rel = "noopener noreferrer";
        boxLinks.appendChild(a);
      });
      card.appendChild(boxLinks);
    }
    return card;
  }

  function renderizarItens_(container, dados) {
    container.innerHTML = "";
    const status = el_(
      "p",
      dados && dados.temChave
        ? "Modo IA ativo (Brapi + Gemini + Google Notícias)."
        : "Modo manchetes ativo (adicione GEMINI_API_KEY nas Propriedades do Script para ativar o resumo por IA).",
      "font-size:11.5px;color:var(--muted, var(--text-muted, #64748b));margin:0 0 12px;"
    );
    container.appendChild(status);

    const itens = dados && Array.isArray(dados.itens) ? dados.itens : new Array();
    if (itens.length === 0) {
      container.appendChild(el_(
        "div",
        "Nenhuma análise salva ainda. Faça uma pergunta acima (ex.: 'Por que VGIR11 subiu hoje?') ou clique em Atualizar Radar.",
        "padding:14px;border-radius:12px;border:1px solid var(--border, rgba(148,163,184,0.28));font-size:12.5px;"
      ));
      return;
    }

    itens.forEach(it => container.appendChild(criarCardRadar_(it, "")));
  }

    async function chamarRadar_(action, paramNome, paramValor, alvoEl, btn, labelOriginal, isPergunta) {
    let base = obterUrlApi_();
    if (!base) {
      const informada = prompt("Cole a URL /exec do seu Web App do Google Apps Script:");
      if (!informada) return;
      base = informada.trim();
      localStorage.setItem("central360_radar_api", base);
    }

    if (!document.getElementById("style-radar-pulse")) {
      const stP = document.createElement("style");
      stP.id = "style-radar-pulse";
      stP.textContent = "@keyframes radarPulse { 0%,100%{opacity:1} 50%{opacity:0.45} } .radar-thinking { animation: radarPulse 1.2s ease-in-out infinite; }";
      document.head.appendChild(stP);
    }

    const sep = base.includes("?") ? "&" : "?";
    const url = base + sep + "action=" + encodeURIComponent(action) + (paramValor ? "&" + paramNome + "=" + encodeURIComponent(paramValor) : "");
    if (btn) {
      btn.disabled = true;
      btn.textContent = "⏳ Pensando...";
    }
    if (isPergunta && alvoEl) {
      alvoEl.innerHTML = "<div class='radar-thinking' style='padding:12px 14px;border-radius:10px;background:rgba(56,189,248,0.10);border:1px solid rgba(56,189,248,0.3);font-size:12.5px;font-weight:700;color:#0284c7;'>🔎 Consultando pregão na B3, notícias recentes e analisando com IA...</div>";
    }
    try {
      const resp = await fetch(url, { cache: "no-store" });
      const json = await resp.json();
      if (json && json.ok) {
        if (isPergunta) {
          alvoEl.innerHTML = "";
          alvoEl.appendChild(criarCardRadar_(json, json.pergunta));
        } else {
          renderizarItens_(alvoEl, json);
        }
      } else {
        alvoEl.innerHTML = "<div style='padding:10px;border-radius:8px;background:rgba(244,63,94,0.12);color:#e11d48;font-size:12px;'>⚠️ " + ((json && json.error) || "Sem resposta do servidor.") + "</div>";
      }
    } catch (e) {
      alvoEl.innerHTML = "<div style='padding:10px;border-radius:8px;background:rgba(244,63,94,0.12);color:#e11d48;font-size:12px;'>⚠️ Falha de conexão. Confira se a Nova versão do Apps Script foi publicada.</div>";
    } finally {
      if (btn) {
        btn.disabled = false;
        btn.textContent = labelOriginal;
      }
    }
  }
  
  function montarAbaRadar_() {
    const refBtn = document.querySelector('.nav-item[data-nav="bussola"]') || document.querySelector(".nav-item:last-of-type");
    const secInv = document.getElementById("sec-investimentos");
    const mainArea = secInv ? secInv.parentElement : null;
    if (!refBtn || !mainArea || document.querySelector('.nav-item[data-nav="radar-ia"]')) return;

    const btnNav = el_("button", "📡 Radar IA", null);
    btnNav.type = "button";
    btnNav.className = "nav-item";
    btnNav.setAttribute("data-nav", "radar-ia");
    btnNav.onclick = function () {
      if (typeof nav === "function") nav("radar-ia", btnNav);
      const lista = document.getElementById("radar-ia-lista");
      if (lista && !lista.dataset.carregado) {
        lista.dataset.carregado = "1";
        chamarRadar_("radar", "ticker", "", lista, document.getElementById("radar-ia-btn"), "Atualizar Carteira", false);
      }
    };
    refBtn.insertAdjacentElement("afterend", btnNav);

    const sec = el_("section", null, null);
    sec.id = "sec-radar-ia";
    sec.className = "section";

    const boxPergunta = el_("div", null, "background:var(--card, var(--surface, #ffffff));border:1px solid var(--border, rgba(148,163,184,0.28));border-radius:14px;padding:12px 14px;margin-bottom:14px;");
    boxPergunta.appendChild(el_("div", "✨ PERGUNTE AO RADAR IA (IGUAL GOOGLE FINANÇAS)", "font-size:11.5px;font-weight:800;color:#0284c7;margin-bottom:8px;"));

    const linhaPerg = el_("div", null, "display:flex;flex-wrap:wrap;gap:8px;align-items:center;");
    const inpPerg = document.createElement("input");
    inpPerg.id = "radar-ia-pergunta";
    inpPerg.type = "text";
    inpPerg.placeholder = "Ex: Qual ativo meu tem maior desconto? ou Por que VGIR11 subiu hoje?";

const barSug = el_("div", null, "display:flex;flex-wrap:wrap;gap:6px;margin-top:8px;");
[
  "Qual ativo meu tem maior desconto?",
  "Quanto falta para proventos cobrirem 100% dos gastos?",
  "Como está minha alocação hoje?"
].forEach(sugTxt => {
  const bSug = el_("button", sugTxt, "font-size:11px !important;height:26px !important;padding:0 10px !important;border-radius:999px !important;background:rgba(56,189,248,0.12);color:#0284c7;border:1px solid rgba(56,189,248,0.3);cursor:pointer;");
  bSug.type = "button";
  bSug.onclick = () => { inpPerg.value = sugTxt; btnPerg.click(); };
  barSug.appendChild(bSug);
});
boxPergunta.appendChild(barSug);
    inpPerg.style.cssText = "flex:1;min-width:230px;";

    const btnPerg = el_("button", "✨ Perguntar", "background:#0284c7;color:#ffffff;border:none;white-space:nowrap;");
    btnPerg.className = "btn btn-primary";
    btnPerg.type = "button";

    const respPerg = el_("div", null, "margin-top:10px;");
    respPerg.id = "radar-ia-resposta-pergunta";

    btnPerg.onclick = function () {
      const q = String(inpPerg.value || "").trim();
      if (!q) return inpPerg.focus();
      chamarRadar_("radarAsk", "q", q, respPerg, btnPerg, "✨ Perguntar", true);
    };
    inpPerg.onkeydown = function (e) {
      if (e.key === "Enter") {
        e.preventDefault();
        btnPerg.click();
      }
    };

    linhaPerg.appendChild(inpPerg);
    linhaPerg.appendChild(btnPerg);
    boxPergunta.appendChild(linhaPerg);
    boxPergunta.appendChild(respPerg);

    const barra = el_("div", null, "display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin-bottom:12px;");
    const inp = document.createElement("input");
    inp.id = "radar-ia-ticker";
    inp.type = "text";
    inp.placeholder = "Ticker rápido (ex.: XPML11)";
    inp.style.cssText = "min-width:190px;";

    const btnAtualizar = el_("button", "Atualizar Carteira", "background:rgba(148,163,184,0.18);color:var(--text, #0f172a);border:none;");
    btnAtualizar.id = "radar-ia-btn";
    btnAtualizar.className = "btn";
    btnAtualizar.type = "button";

    const lista = el_("div", null, null);
    lista.id = "radar-ia-lista";

    btnAtualizar.onclick = function () {
      const tk = String(inp.value || "").trim().toUpperCase();
      chamarRadar_("radarRun", "ticker", tk, lista, btnAtualizar, "Atualizar Carteira", false);
    };

    barra.appendChild(inp);
    barra.appendChild(btnAtualizar);
    sec.appendChild(boxPergunta);
    sec.appendChild(barra);
    sec.appendChild(lista);
    mainArea.appendChild(sec);
  }

  montarAbaRadar_();
  setInterval(montarAbaRadar_, 1500);
})();
