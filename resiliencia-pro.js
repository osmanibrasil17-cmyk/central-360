(function () {
  const FILA_KEY = "central360_fila_pendente_v1";
  const AUTH_KEY = "central360_app_key";
  let estadoRede = "sync"; // sync | ok | cache | erro
  let ultimoErro = "";
  let enviandoFila = false;

  function lerFila_() {
    try { return JSON.parse(localStorage.getItem(FILA_KEY) || "[]"); } catch (e) { return []; }
  }

  function salvarFila_(lista) {
    localStorage.setItem(FILA_KEY, JSON.stringify(lista));
    atualizarBadgeStatus_();
  }

  function obterAppKey_() {
    return localStorage.getItem(AUTH_KEY) || "";
  }

  function pedirAppKey_() {
    const atual = obterAppKey_();
    const nova = prompt("🔐 Digite a Chave de Acesso (APP_KEY) do Central 360°:", atual);
    if (nova !== null) {
      localStorage.setItem(AUTH_KEY, nova.trim());
    }
    return obterAppKey_();
  }

  // Intercepta chamadas fetch para o Apps Script (injeta APP_KEY, atualiza status e salva fila offline)
  const fetchOriginal = window.fetch.bind(window);
  window.fetch = async function (input, init) {
    const urlStr = typeof input === "string" ? input : (input && input.url ? input.url : "");
    const ehAppsScript = /script\.google\.com\/macros\/s\//i.test(urlStr);
    if (!ehAppsScript) return fetchOriginal(input, init);

    const metodo = String((init && init.method) || "GET").toUpperCase();
    const key = obterAppKey_();

    if (metodo === "GET") {
      estadoRede = "sync";
      atualizarBadgeStatus_();
      let finalUrl = urlStr;
      if (key && !/[?&]key=/i.test(finalUrl)) {
        finalUrl += (finalUrl.includes("?") ? "&" : "?") + "key=" + encodeURIComponent(key);
      }
      try {
        const resp = await fetchOriginal(finalUrl, init);
        const clone = resp.clone();
        clone.json().then(j => {
          if (j && j.authError) {
            estadoRede = "erro";
            ultimoErro = "Chave inválida";
            atualizarBadgeStatus_();
            pedirAppKey_();
            if (typeof carregarDados === "function") carregarDados();
          } else if (j && j.ok !== false) {
            estadoRede = "ok";
            ultimoErro = "";
            atualizarBadgeStatus_();
          }
        }).catch(() => {});
        return resp;
      } catch (err) {
        estadoRede = typeof DATA !== "undefined" && DATA ? "cache" : "erro";
        ultimoErro = "Sem internet";
        atualizarBadgeStatus_();
        throw err;
      }
    }

    if (metodo === "POST") {
      let bodyObj = {};
      try { bodyObj = JSON.parse((init && init.body) || "{}"); } catch (e) {}
      if (key && !bodyObj.key) bodyObj.key = key;
      const novoInit = Object.assign({}, init, { body: JSON.stringify(bodyObj) });

      try {
        const resp = await fetchOriginal(urlStr, novoInit);
        const clone = resp.clone();
        const j = await clone.json().catch(() => null);
        if (j && j.authError) {
          pedirAppKey_();
          throw new Error("Chave de acesso inválida. Tente novamente.");
        }
        estadoRede = "ok";
        atualizarBadgeStatus_();
        return resp;
      } catch (err) {
        const acoesEnfileiraveis = ["gasto", "provento", "ordem", "fechar_rf", "editar_gasto", "excluir_gasto"];
        if (acoesEnfileiraveis.includes(bodyObj.action) && !bodyObj._retrying) {
          const fila = lerFila_();
          fila.push({
            id: Date.now(),
            criadoEm: new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }),
            url: urlStr,
            payload: bodyObj
          });
          salvarFila_(fila);
          if (typeof showToast === "function") {
            showToast("📡 Sem conexão: salvo na fila local (será enviado sozinho!).");
          }
          return new Response(JSON.stringify({ ok: true, queued: true, data: typeof DATA !== "undefined" ? DATA : {} }), {
            status: 200,
            headers: { "Content-Type": "application/json" }
          });
        }
        estadoRede = "erro";
        ultimoErro = err.message || "Falha no envio";
        atualizarBadgeStatus_();
        throw err;
      }
    }

    return fetchOriginal(input, init);
  };

  async function processarFilaPendente_() {
    if (enviandoFila || !navigator.onLine) return;
    const fila = lerFila_();
    if (fila.length === 0) return;

    enviandoFila = true;
    atualizarBadgeStatus_();
    const restantes = [];

    for (const item of fila) {
      try {
        const payloadRetry = Object.assign({}, item.payload, { _retrying: true, key: obterAppKey_() });
        const resp = await fetchOriginal(item.url, {
          method: "POST",
          headers: { "Content-Type": "text/plain;charset=utf-8" },
          body: JSON.stringify(payloadRetry)
        });
        const j = await resp.json();
        if (!j || j.ok === false) {
          if (!j || !j.authError) continue; // descarta erro definitivo de validação
          restantes.push(item);
        }
      } catch (e) {
        restantes.push(item);
      }
    }

    salvarFila_(restantes);
    enviandoFila = false;
    if (restantes.length === 0) {
      if (typeof showToast === "function") showToast("✅ Lançamentos pendentes sincronizados com a planilha!");
      if (typeof carregarDados === "function") carregarDados();
    }
  }

  function atualizarBadgeStatus_() {
    const sub = document.querySelector(".page-sub");
    if (!sub) return;

    const horaSync = (typeof DATA !== "undefined" && DATA && DATA.updatedAt) ? String(DATA.updatedAt) : "";
    const fila = lerFila_();

    let bolinha = "🟢";
    let texto = horaSync ? ("Ao vivo • Sync " + horaSync) : "Conectado ao Google Sheets";
    let cor = "#059669";

    if (estadoRede === "sync") {
      bolinha = "🟡";
      texto = horaSync ? ("Cache local (" + horaSync + ") • Sincronizando...") : "Sincronizando com planilha...";
      cor = "#d97706";
    } else if (estadoRede === "cache" || !navigator.onLine) {
      bolinha = "🟠";
      texto = "Offline • Exibindo cache local" + (horaSync ? " (" + horaSync + ")" : "");
      cor = "#ea580c";
    } else if (estadoRede === "erro") {
      bolinha = "🔴";
      texto = "Erro de conexão" + (ultimoErro ? " (" + ultimoErro + ")" : "");
      cor = "#e11d48";
    }

    let badge = document.getElementById("res-status-badge");
    if (!badge) {
      sub.textContent = "";
      badge = document.createElement("span");
      badge.id = "res-status-badge";
      badge.style.cssText = "display:inline-flex;align-items:center;gap:6px;flex-wrap:wrap;font-size:12px;font-weight:600;";
      sub.appendChild(badge);
    }

    const pendenteHtml = fila.length > 0
      ? " <span id='res-fila-pill' style='background:rgba(245,158,11,0.16);color:#b45309;border:1px solid rgba(245,158,11,0.4);padding:1px 8px;border-radius:999px;font-size:11px;cursor:pointer;' title='Clique para tentar enviar agora'>⏳ " + fila.length + " pendente(s)</span>"
      : "";

    badge.innerHTML = "<span style='color:" + cor + ";'>" + bolinha + " " + texto + "</span>" + pendenteHtml +
      " <button type='button' id='res-btn-key' title='Configurar Chave de Acesso (APP_KEY)' style='border:none;background:transparent;cursor:pointer;font-size:12px;opacity:0.7;padding:0 4px;'>🔐</button>";

    const btnKey = document.getElementById("res-btn-key");
    if (btnKey) btnKey.onclick = () => { pedirAppKey_(); if (typeof carregarDados === "function") carregarDados(); };

    const pill = document.getElementById("res-fila-pill");
    if (pill) pill.onclick = processarFilaPendente_;
  }

  window.addEventListener("online", () => {
    estadoRede = "sync";
    atualizarBadgeStatus_();
    processarFilaPendente_();
  });

  window.addEventListener("offline", () => {
    estadoRede = "cache";
    atualizarBadgeStatus_();
  });

  setInterval(() => {
    atualizarBadgeStatus_();
    if (lerFila_().length > 0 && navigator.onLine) processarFilaPendente_();
  }, 4000);

  atualizarBadgeStatus_();
})();
