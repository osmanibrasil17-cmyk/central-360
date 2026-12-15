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

  function renderizarItens_(container, dados) {
    container.innerHTML = "";
    const status = el_(
      "p",
      dados && dados.temChave
        ? "Modo IA ativo (Gemini + Google Notícias)."
        : "Modo manchetes ativo (adicione GEMINI_API_KEY nas Propriedades do Script para ativar o resumo por IA).",
      "font-size:11.5px;color:var(--muted, var(--text-muted, #64748b));margin:0 0 12px;"
    );
    container.appendChild(status);

    const itens = dados && Array.isArray(dados.itens) ? dados.itens : new Array();
    if (itens.length === 0) {
      container.appendChild(el_(
        "div",
        "Nenhuma análise salva ainda. Digite um ticker (ex.: XPML11) ou clique em Atualizar Radar para buscar os ativos que oscilaram 2% ou mais.",
        "padding:14px;border-radius:12px;border:1px solid var(--border, rgba(148,163,184,0.28));font-size:12.5px;"
      ));
      return;
    }

    itens.forEach(it => {
      const varNum = Number(it.varPct || 0);
      const corBorda = varNum > 0 ? "#10b981" : (varNum < 0 ? "#f43f5e" : "#38bdf8");
      const card = el_(
        "div",
        null,
        "background:var(--card, var(--surface, #ffffff));color:var(--text, #0f172a);border:1px solid var(--border, rgba(148,163,184,0.28));border-top:3px solid " + corBorda + ";border-radius:12px;padding:12px 14px;margin-bottom:10px;"
      );

      const topo = el_("div", null, "display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;flex-wrap:wrap;");
      topo.appendChild(el_("strong", String(it.ticker || ""), "font-size:14px;"));
      const txtVar = varNum === 0 ? "Consulta manual" : ((varNum > 0 ? "+" : "") + varNum.toFixed(2).replace(".", ",") + "%");
      topo.appendChild(el_("span", txtVar + " · " + String(it.data || ""), "font-size:11.5px;color:" + corBorda + ";font-weight:700;"));
      card.appendChild(topo);

      card.appendChild(el_("div", String(it.resumo || ""), "font-size:12.5px;line-height:1.45;white-space:pre-line;margin-bottom:8px;"));

      const links = Array.isArray(it.links) ? it.links : new Array();
      if (links.length > 0) {
        const boxLinks = el_("div", null, "display:flex;flex-direction:column;gap:4px;border-top:1px solid var(--border, rgba(148,163,184,0.2));padding-top:6px;");
        links.forEach(lk => {
          const url = String(lk.link || "");
          if (!/^https?:\/\//i.test(url)) return;
          const a = el_("a", String(lk.titulo || "Abrir matéria"), "font-size:11.5px;color:#0284c7;text-decoration:none;");
          a.href = url;
          a.target = "_blank";
          a.rel = "noopener noreferrer";
          boxLinks.appendChild(a);
        });
        card.appendChild(boxLinks);
      }
      container.appendChild(card);
    });
  }

  async function chamarRadar_(action, ticker, listaEl, btn) {
    let base = obterUrlApi_();
    if (!base) {
      const informada = prompt("Cole a URL /exec do seu Web App do Google Apps Script:");
      if (!informada) return;
      base = informada.trim();
      localStorage.setItem("central360_radar_api", base);
    }
    const sep = base.includes("?") ? "&" : "?";
    const url = base + sep + "action=" + encodeURIComponent(action) + (ticker ? "&ticker=" + encodeURIComponent(ticker) : "");
    if (btn) {
      btn.disabled = true;
      btn.textContent = "Buscando...";
    }
    try {
      const resp = await fetch(url, { cache: "no-store" });
      const json = await resp.json();
      if (json && json.ok) renderizarItens_(listaEl, json);
    } catch (e) {
      listaEl.textContent = "Não foi possível consultar o Radar agora. Confira se a Nova versão do Apps Script foi publicada.";
    } finally {
      if (btn) {
        btn.disabled = false;
        btn.textContent = "Atualizar Radar";
      }
    }
  }

  function montarAbaRadar_() {
    const refBtn = document.querySelector('.nav-item[data-nav="bussola"]') || document.querySelector(".nav-item:last-of-type");
    const secInv = document.getElementById("sec-investimentos");
    const mainArea = secInv ? secInv.parentElement : null;
    if (!refBtn || !mainArea || document.querySelector('.nav-item[data-nav="radar-ia"]')) return;

    const btnNav = el_("button", "Radar IA", null);
    btnNav.type = "button";
    btnNav.className = "nav-item";
    btnNav.setAttribute("data-nav", "radar-ia");
    btnNav.onclick = function () {
      if (typeof nav === "function") nav("radar-ia", btnNav);
      const lista = document.getElementById("radar-ia-lista");
      if (lista && !lista.dataset.carregado) {
        lista.dataset.carregado = "1";
        chamarRadar_("radar", "", lista, document.getElementById("radar-ia-btn"));
      }
    };
    refBtn.insertAdjacentElement("afterend", btnNav);

    const sec = el_("section", null, null);
    sec.id = "sec-radar-ia";
    sec.className = "section";

    const barra = el_("div", null, "display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin-bottom:12px;");
    const inp = document.createElement("input");
    inp.id = "radar-ia-ticker";
    inp.type = "text";
    inp.placeholder = "Ticker opcional (ex.: XPML11)";
    inp.style.cssText = "padding:7px 10px;border-radius:8px;border:1px solid var(--border, rgba(148,163,184,0.35));background:var(--card, var(--surface, #ffffff));color:var(--text, #0f172a);font-size:12.5px;min-width:210px;";

    const btnAtualizar = el_("button", "Atualizar Radar", "border:none;border-radius:8px;padding:7px 14px;background:#0284c7;color:#ffffff;font-size:12.5px;font-weight:700;cursor:pointer;");
    btnAtualizar.id = "radar-ia-btn";
    btnAtualizar.type = "button";

    const lista = el_("div", null, null);
    lista.id = "radar-ia-lista";

    btnAtualizar.onclick = function () {
      const tk = String(inp.value || "").trim().toUpperCase();
      chamarRadar_("radarRun", tk, lista, btnAtualizar);
    };

    barra.appendChild(inp);
    barra.appendChild(btnAtualizar);
    sec.appendChild(barra);
    sec.appendChild(lista);
    mainArea.appendChild(sec);
  }

  montarAbaRadar_();
  setInterval(montarAbaRadar_, 1500);
})();
