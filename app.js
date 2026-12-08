const TOKEN = "8758601257:AAHKVE-ebzy_ldaiU77bAGoIehRUoNxpypE";
const CHAT_ID = "394134903";
const NOME_PLANILHA_GASTOS = "PAINEL_GASTOS_OSMANI_2026-v3";

// Configuração da ponte gratuita com o seu WhatsApp pessoal (CallMeBot)
const WHATSAPP_TELEFONE = "558788571924";
const WHATSAPP_APIKEY   = "7870249";

// Token da API Brapi para dados fundamentalistas e cotações
const BRAPI_TOKEN = "tuyKwxLEre3BiP8cNbi1Ef";

// Token da API Bolsai (lê da aba CONFIG se existir, com fallback na constante)
const BOLSAI_TOKEN = "sk_01efdc1552ed953f3c2d5eb437ca1521a391446f90bda3e2";

const MESES_ABREV = ["jan.", "fev.", "mar.", "abr.", "mai.", "jun.", "jul.", "ago.", "set.", "out.", "nov.", "dez."];

/**
- Calcula o mês anterior real (1 a 12) usando new Date(ano, mes - 2, 1).
- Ex: (2026, 11) -> out./26 | (2026, 12) -> nov./26 | (2027, 1) -> dez./26.
 */
function obterMesAnterior(ano, mes) {
  const dt = new Date(Number(ano), Number(mes) - 2, 1);
  const anoAnt = dt.getFullYear();
  const mesAnt = dt.getMonth() + 1;
  return {
    ano: anoAnt,
    mes: mesAnt,
    label: `${MESES_ABREV[mesAnt - 1]}/${String(anoAnt).slice(-2)}`,
    chave: `${anoAnt}-${String(mesAnt).padStart(2, "0")}`
  };
}

function parseAnoMesRef_(val) {
  if (val instanceof Date && !isNaN(val.getTime())) {
    const ano = val.getFullYear();
    const mes = val.getMonth() + 1;
    return { ano, mes, label: `${MESES_ABREV[mes - 1]}/${String(ano).slice(-2)}`, chave: `${ano}-${String(mes).padStart(2, "0")}` };
  }
  const limpo = String(val || "").replace(/^'+/, "").trim().toLowerCase();
  const mAbrev = limpo.match(/^([a-z]{3}\.)\/(\d{2})$/);
  if (mAbrev) {
    const idx = MESES_ABREV.indexOf(mAbrev[1]);
    if (idx !== -1) {
      const ano = 2000 + parseInt(mAbrev[2], 10);
      const mes = idx + 1;
      return { ano, mes, label: `${MESES_ABREV[idx]}/${mAbrev[2]}`, chave: `${ano}-${String(mes).padStart(2, "0")}` };
    }
  }
  const mIso = limpo.match(/^(\d{4})[-/](\d{1,2})$/);
  if (mIso) {
    const ano = parseInt(mIso[1], 10);
    const mes = parseInt(mIso[2], 10);
    if (mes >= 1 && mes <= 12) {
      return { ano, mes, label: `${MESES_ABREV[mes - 1]}/${String(ano).slice(-2)}`, chave: `${ano}-${String(mes).padStart(2, "0")}` };
    }
  }
  return null;
}

function obterBolsaiToken_() {
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const cfg = ss ? ss.getSheetByName("CONFIG") : null;
    if (cfg && cfg.getLastRow() >= 1) {
      const vals = cfg.getRange(1, 1, cfg.getLastRow(), 2).getValues();
      for (let i = 0; i < vals.length; i++) {
        const chave = String(vals[i][0] || "").trim().toUpperCase();
        const valor = String(vals[i][1] || "").trim();
        if ((chave === "BOLSAI_TOKEN" || chave === "BOLSAI_API_KEY") && valor) {
          return valor;
        }
      }
    }
  } catch (e) {
    Logger.log("[CONFIG] Erro ao ler BOLSAI_TOKEN: " + e);
  }
  return String(BOLSAI_TOKEN || "").trim();
}

const PERFIS_ACOES = {
  BBSE3: "PERFIL_A",
  BBAS3: "PERFIL_A",
  ABCB4: "PERFIL_A",
  ISAE4: "PERFIL_A",
  SAPR4: "PERFIL_A",
  AXIA3: "PERFIL_A",
  B3SA3: "PERFIL_B",
  WEGE3: "PERFIL_B",
  VALE3: "PERFIL_C",
  SUZB3: "PERFIL_C",
  PETR4: "PERFIL_C"
};

const TIPOS_FIIS_MAP = {
  KNCR11: "PAPEL",
  VGIR11: "PAPEL",
  MXRF11: "PAPEL",
  KNSC11: "PAPEL",
  HGLG11: "TIJOLO",
  XPML11: "TIJOLO",
  SNME11: "TIJOLO",
  RZTR11: "TIJOLO"
};

function jsonResponse_(payloadObj) {
  return ContentService
    .createTextOutput(JSON.stringify(payloadObj))
    .setMimeType(ContentService.MimeType.JSON);
}

function normalizarPerfilInput_(perfilRaw, ticker, classeOuTipoPlanilha) {
  const p = String(perfilRaw || "").trim().toUpperCase();
  if (p === "PERFIL_A" || p === "PERFIL A" || p === "A") return "PERFIL_A";
  if (p === "PERFIL_B" || p === "PERFIL B" || p === "B") return "PERFIL_B";
  if (p === "PERFIL_C" || p === "PERFIL C" || p === "C") return "PERFIL_C";
  if (p === "PAPEL" || p === "FII PAPEL" || p === "FII_PAPEL") return "PAPEL";
  if (p === "TIJOLO" || p === "FII TIJOLO" || p === "FII_TIJOLO" || p === "TIJOLO/HÍBRIDO" || p === "TIJOLO/HIBRIDO") return "TIJOLO";

  const t = String(ticker || "").trim().toUpperCase();
  if (t.endsWith("11") && !["KLBN11", "TAEE11", "SANB11", "ENGI11"].includes(t)) {
    return obterTipoFII_(t, classeOuTipoPlanilha);
  }
  return obterPerfilAcao_(t, classeOuTipoPlanilha);
}

function obterPerfilAcao_(ticker, classePlanilha) {
  const t = String(ticker || "").trim().toUpperCase();
  if (PERFIS_ACOES[t]) return PERFIS_ACOES[t];
  const c = String(classePlanilha || "").toUpperCase();
  if (c.includes("COMMODIT") || c.includes("MINER") || c.includes("PETROL") || c.includes("PAPEL E CELULOSE") || c.includes("PERFIL_C") || c.includes("PERFIL C")) {
    return "PERFIL_C";
  }
  if (c.includes("ASSET") || c.includes("BOLSA") || c.includes("TECH") || c.includes("SERVIÇ") || c.includes("SERVIC") || c.includes("PERFIL_B") || c.includes("PERFIL B")) {
    return "PERFIL_B";
  }
  return "PERFIL_A";
}

function obterTipoFII_(ticker, tipoPlanilha) {
  const t = String(ticker || "").trim().toUpperCase();
  if (TIPOS_FIIS_MAP[t]) return TIPOS_FIIS_MAP[t];
  const tp = String(tipoPlanilha || "").toUpperCase();
  if (tp.includes("PAPEL") || tp.includes("CRI") || tp.includes("RECEB")) return "PAPEL";
  return "TIJOLO";
}

function executarComLock_(fn) {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(15000)) {
    throw new Error("Sistema ocupado. Tente novamente em alguns segundos.");
  }
  try {
    return fn();
  } finally {
    lock.releaseLock();
  }
}

function escHtml(texto) {
  return String(texto || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function parseNumBR(str) {
  if (!str) return NaN;
  const limpo = String(str).trim().replace(/\./g, "").replace(",", ".");
  return parseFloat(limpo);
}

function normalizarTaxaDecimal_(val) {
  if (val === null || val === undefined || val === "") return 0;
  if (typeof val === "number") {
    return Math.abs(val) > 1.5 ? val / 100 : val;
  }
  const limpo = String(val).replace("%", "").trim().replace(/\./g, "").replace(",", ".");
  const num = parseFloat(limpo);
  if (isNaN(num)) return 0;
  return Math.abs(num) > 1.5 ? num / 100 : num;
}

function formatarMesRef_(val) {
  const parsed = parseAnoMesRef_(val);
  if (parsed) return parsed.label;
  return String(val || "").replace(/^'+/, "").trim().toLowerCase();
}

function obterLinhaTotalRF(rfSheet) {
  const ultima = Math.max(rfSheet.getLastRow(), 30);
  const colA = rfSheet.getRange(1, 1, ultima, 1).getValues();
  const formulasF = rfSheet.getRange(1, 6, ultima, 1).getFormulas();
  for (let i = 4; i < ultima; i++) {
    const txtA = String(colA[i][0] || "").toUpperCase();
    const formF = String(formulasF[i][0] || "").toUpperCase();
    if (txtA.includes("TOTAL") || formF.startsWith("=SUM(")) {
      return i + 1;
    }
  }
  return 24;
}

function abrirPlanilhaGastos() {
  const arquivos = DriveApp.getFilesByName(NOME_PLANILHA_GASTOS);
  if (!arquivos.hasNext()) throw new Error("Planilha de gastos não encontrada.");
  return SpreadsheetApp.open(arquivos.next());
}

function sincronizarProventosComOrcamentoSeguinte(provSheet, mesColheitaRef) {
  try {
    const parsed = parseAnoMesRef_(mesColheitaRef);
    if (!parsed) return;
    const dtProx = new Date(parsed.ano, parsed.mes, 1);
    const mesOrcamentoSeguinte = `${MESES_ABREV[dtProx.getMonth()]}/${String(dtProx.getFullYear()).slice(-2)}`;

    const matriz = provSheet.getRange("J24:Q35").getValues();
    let totalSemUber = 0;
    let encontrouMes = false;

    for (let i = 0; i < matriz.length; i++) {
      if (formatarMesRef_(matriz[i][0]) === parsed.label) {
        const uberMes = Number(matriz[i][4] || 0);
        const totalMes = Number(matriz[i][5] || 0);
        totalSemUber = Math.max(0, totalMes - uberMes);
        encontrouMes = true;
        break;
      }
    }
    if (!encontrouMes) return;

    const ssG = abrirPlanilhaGastos();
    const histSheet = ssG.getSheetByName("HISTORICO_MENSAL");
    if (!histSheet) return;
    const colB = histSheet.getRange("B6:B20").getValues();
    for (let i = 0; i < colB.length; i++) {
      if (formatarMesRef_(colB[i][0]) === mesOrcamentoSeguinte) {
        const linhaHist = 6 + i;
        histSheet.getRange(linhaHist, 3).setFormula(
          `=${totalSemUber.toFixed(2).replace(".", ",")} + SUMIFS(INDIRECT("ENTRADAS_EXTRAS!D6:D1000"); INDIRECT("ENTRADAS_EXTRAS!B6:B1000"); $B${linhaHist})`
        );
        break;
      }
    }
  } catch (err) {
    Logger.log("Erro ao sincronizar proventos com orçamento seguinte: " + err);
  }
}

function inserirLinhaNoBlocoProventos(provSheet, novaLinhaValores) {
  const ultimaPlanilha = Math.max(provSheet.getLastRow(), 25);
  const colC = provSheet.getRange(6, 3, ultimaPlanilha - 5, 1).getValues();
  let qtdLinhas = 0;
  for (let i = 0; i < colC.length; i++) {
    if (String(colC[i][0] || "").trim() !== "") qtdLinhas = i + 1;
  }

  if (qtdLinhas > 0) {
    const origem = provSheet.getRange(6, 1, qtdLinhas, 8);
    const vals = origem.getValues();
    const forms = origem.getFormulas();
    provSheet.getRange(7, 1, qtdLinhas, 8).setValues(vals);

    for (let r = 0; r < qtdLinhas; r++) {
      for (let c = 0; c < 8; c++) {
        if (forms[r][c]) {
          const linhaAntiga = 6 + r;
          const linhaNova = 7 + r;
          const regexLinha = new RegExp(`([A-Z])${linhaAntiga}(?!\\d)`, "g");
          provSheet.getRange(linhaNova, c + 1).setFormula(forms[r][c].replace(regexLinha, `$1${linhaNova}`));
        }
      }
    }
  }

  provSheet.getRange(6, 1, 1, 8).setValues([novaLinhaValores]);
  provSheet.getRange(6, 1).setNumberFormat("dd/MM/yyyy").setFontWeight("bold").setHorizontalAlignment("center");
  provSheet.getRange(6, 2).setNumberFormat("@").setHorizontalAlignment("center");
  provSheet.getRange(6, 3, 1, 4).setHorizontalAlignment("center");
  provSheet.getRange(6, 3).setFontWeight("bold");
  provSheet.getRange(6, 7).setNumberFormat("R$ #,##0.00").setFontWeight("bold").setHorizontalAlignment("right");
  provSheet.getRange(6, 8).setHorizontalAlignment("left");
  provSheet.getRange(6, 1, 1, 8).setFontSize(9).setBorder(true, true, true, true, true, true, "#CBD5E1", SpreadsheetApp.BorderStyle.SOLID);
}

function aplicarFormulasMatrizProventos_(provSheet, r) {
  provSheet.getRange(r, 11).setFormula(
    `=SUMIFS(INDIRECT("G6:G1000"); INDIRECT("B6:B1000"); J${r}; INDIRECT("D6:D1000"); "FII") + ` +
    `SUMIFS(INDIRECT("G6:G1000"); INDIRECT("B6:B1000"); J${r}; INDIRECT("D6:D1000"); "Fiagro") + ` +
    `SUMIFS(INDIRECT("G6:G1000"); INDIRECT("B6:B1000"); J${r}; INDIRECT("D6:D1000"); "FI-Infra") + ` +
    `SUMIFS(INDIRECT("G6:G1000"); INDIRECT("B6:B1000"); J${r}; INDIRECT("D6:D1000"); "Cetipado") + ` +
    `SUMIFS(INDIRECT("G6:G1000"); INDIRECT("B6:B1000"); J${r}; INDIRECT("D6:D1000"); "FII/Fiagro")`
  );
  provSheet.getRange(r, 12).setFormula(`=SUMIFS(INDIRECT("G6:G1000"); INDIRECT("B6:B1000"); J${r}; INDIRECT("D6:D1000"); "Ação")`);
  provSheet.getRange(r, 13).setFormula(
    `=SUMIFS(INDIRECT("G6:G1000"); INDIRECT("B6:B1000"); J${r}; INDIRECT("D6:D1000"); "Renda Fixa"; INDIRECT("E6:E1000"); "<>Uber / 99"; INDIRECT("E6:E1000"); "<>Renda Extra")`
  );
  provSheet.getRange(r, 14).setFormula(
    `=SUMIFS(INDIRECT("G6:G1000"); INDIRECT("B6:B1000"); J${r}; INDIRECT("E6:E1000"); "Uber / 99") + ` +
    `SUMIFS(INDIRECT("G6:G1000"); INDIRECT("B6:B1000"); J${r}; INDIRECT("E6:E1000"); "Renda Extra") + ` +
    `SUMIFS(INDIRECT("G6:G1000"); INDIRECT("B6:B1000"); J${r}; INDIRECT("D6:D1000"); "Renda Extra"; INDIRECT("E6:E1000"); "<>Uber / 99"; INDIRECT("E6:E1000"); "<>Renda Extra")`
  );
  provSheet.getRange(r, 15).setFormula(`=SUM(K${r}:N${r})`);
  provSheet.getRange(r, 16).setFormula(`=IF(O${r}=0; 0; IFERROR(INDEX(PATRIMONIO_CONTAS_OSMANI!$C$6:$C$500; MATCH(J${r}; PATRIMONIO_CONTAS_OSMANI!$B$6:$B$500; 0)); DASHBOARD_CARTEIRA!$D$5))`);
  provSheet.getRange(r, 17).setFormula(`=IF(P${r}=0; 0; O${r}/P${r})`);
}

function garantirMesMatrizProventos(provSheet, mesRef) {
  const alvo = formatarMesRef_(mesRef);
  const mesTopo = formatarMesRef_(provSheet.getRange("J24").getValue());
  const mesTopoDisp = formatarMesRef_(provSheet.getRange("J24").getDisplayValue());
  if (mesTopo === alvo || mesTopoDisp === alvo) return;

  const colJ = provSheet.getRange("J24:J60").getValues();
  let linhaTotAtual = -1;
  for (let i = 0; i < colJ.length; i++) {
    if (String(colJ[i][0] || "").toUpperCase().includes("TOTAL ACUMULADO")) {
      linhaTotAtual = 24 + i;
      break;
    }
  }
  if (linhaTotAtual === -1) linhaTotAtual = 26;

  const qtdMesesAntigos = Math.max(1, linhaTotAtual - 24);
  const mesesAntigos = provSheet.getRange(24, 10, qtdMesesAntigos, 1).getValues()
    .map(r => [`'${formatarMesRef_(r[0]) || r[0]}`]);
  provSheet.getRange(25, 10, qtdMesesAntigos, 1).setValues(mesesAntigos);
  provSheet.getRange(24, 10).setNumberFormat("@").setValue(`'${alvo}`);

  const novaLinhaTot = linhaTotAtual + 1;
  const ultMes = novaLinhaTot - 1;

  for (let r = 24; r <= ultMes; r++) {
    aplicarFormulasMatrizProventos_(provSheet, r);
  }

  provSheet.getRange(novaLinhaTot, 10).setValue("TOTAL ACUMULADO").setFontWeight("bold");
  provSheet.getRange(novaLinhaTot, 11).setFormula(`=SUM(K24:K${ultMes})`);
  provSheet.getRange(novaLinhaTot, 12).setFormula(`=SUM(L24:L${ultMes})`);
  provSheet.getRange(novaLinhaTot, 13).setFormula(`=SUM(M24:M${ultMes})`);
  provSheet.getRange(novaLinhaTot, 14).setFormula(`=SUM(N24:N${ultMes})`);
  provSheet.getRange(novaLinhaTot, 15).setFormula(`=SUM(O24:O${ultMes})`);
  provSheet.getRange(novaLinhaTot, 16).setFormula(`=IFERROR(AVERAGEIF(P24:P${ultMes}; ">0"); 0)`);
  provSheet.getRange(novaLinhaTot, 17).setFormula(`=IFERROR(AVERAGEIF(Q24:Q${ultMes}; ">0"); 0)`);
}

function corrigirDezembroDuplicado() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const provSheet = ss.getSheetByName("PROVENTOS");
  if (!provSheet) return;

  const colJ = provSheet.getRange("J24:J45").getValues();
  const vistos = new Set();
  const mesesUnicos = [];

  for (let i = 0; i < colJ.length; i++) {
    const val = colJ[i][0];
    if (String(val || "").toUpperCase().includes("TOTAL ACUMULADO")) break;
    const mStr = formatarMesRef_(val);
    if (mStr && !vistos.has(mStr)) {
      vistos.add(mStr);
      mesesUnicos.push(mStr);
    }
  }
  if (mesesUnicos.length === 0) return;

  provSheet.getRange("J24:Q45").clearContent();
  for (let i = 0; i < mesesUnicos.length; i++) {
    const r = 24 + i;
    provSheet.getRange(r, 10).setNumberFormat("@").setValue(`'${mesesUnicos[i]}`);
    aplicarFormulasMatrizProventos_(provSheet, r);
  }

  const rTot = 24 + mesesUnicos.length;
  const ultM = rTot - 1;
  provSheet.getRange(rTot, 10).setValue("TOTAL ACUMULADO").setFontWeight("bold");
  provSheet.getRange(rTot, 11).setFormula(`=SUM(K24:K${ultM})`);
  provSheet.getRange(rTot, 12).setFormula(`=SUM(L24:L${ultM})`);
  provSheet.getRange(rTot, 13).setFormula(`=SUM(M24:M${ultM})`);
  provSheet.getRange(rTot, 14).setFormula(`=SUM(N24:N${ultM})`);
  provSheet.getRange(rTot, 15).setFormula(`=SUM(O24:O${ultM})`);
  provSheet.getRange(rTot, 16).setFormula(`=IFERROR(AVERAGEIF(P24:P${ultM}; ">0"); 0)`);
  provSheet.getRange(rTot, 17).setFormula(`=IFERROR(AVERAGEIF(Q24:Q${ultM}; ">0"); 0)`);
  SpreadsheetApp.flush();
}

function contarDiasUteis_(dataInicio, dataFim) {
  let uteis = 0;
  const cur = new Date(dataInicio.getFullYear(), dataInicio.getMonth(), dataInicio.getDate());
  const fim = new Date(dataFim.getFullYear(), dataFim.getMonth(), dataFim.getDate());
  while (cur <= fim) {
    const dow = cur.getDay();
    if (dow !== 0 && dow !== 6) uteis++;
    cur.setDate(cur.getDate() + 1);
  }
  return uteis;
}

function buscarCdiProporcionalMesAtual_(ss) {
  try {
    const hoje = new Date();
    const inicioMes = new Date(hoje.getFullYear(), hoje.getMonth(), 1);
    const fmtBCB = (d) => Utilities.formatDate(d, "America/Recife", "dd/MM/yyyy");
    const url = `https://api.bcb.gov.br/dados/serie/bcdata.sgs.12/dados?formato=json&dataInicial=${fmtBCB(inicioMes)}&dataFinal=${fmtBCB(hoje)}`;
    const resp = UrlFetchApp.fetch(url, { muteHttpExceptions: true });
    if (resp.getResponseCode() === 200) {
      const lista = JSON.parse(resp.getContentText());
      if (Array.isArray(lista) && lista.length > 0) {
        let fator = 1;
        lista.forEach(item => {
          const taxaDia = parseFloat(String(item.valor).replace(",", ".")) / 100;
          if (!isNaN(taxaDia) && taxaDia > 0) fator *= (1 + taxaDia);
        });
        return fator - 1;
      }
    }
  } catch (e) {
    Logger.log("Fallback CDI proporcional BCB: " + e);
  }

  const dash = ss.getSheetByName("DASHBOARD_CARTEIRA");
  const selicMeta = dash ? (normalizarTaxaDecimal_(dash.getRange("J10").getValue()) || 0.1375) : 0.1375;
  const cdiAnual = Math.max(0, selicMeta - 0.001);
  const cdiDiario = Math.pow(1 + cdiAnual, 1 / 252) - 1;
  const hoje = new Date();
  const diasUteis = Math.max(1, contarDiasUteis_(new Date(hoje.getFullYear(), hoje.getMonth(), 1), hoje));
  return Math.pow(1 + cdiDiario, diasUteis) - 1;
}

function calcularBenchmarksDesdeInicio_(ss) {
  const fallback = { mes: "Base: Nov/2026", carteira: 0, cdi: 0, ifix: 0, ibov: 0, sp500: 0, ipca: 0 };
  try {
    const benchSheet = ss.getSheetByName("BENCHMARKS_EVOLUCAO");
    if (!benchSheet || benchSheet.getLastRow() < 11) return fallback;

    const parseDataCorte_ = (v) => {
      const p = parseAnoMesRef_(v);
      return p ? new Date(p.ano, p.mes - 1, 1).getTime() : 0;
    };

    const corteNov26 = new Date(2026, 10, 1).getTime();
    const ultLinha = benchSheet.getLastRow();
    const rows = benchSheet.getRange(11, 2, Math.max(1, ultLinha - 10), 13).getValues()
      .filter(r => {
        const lbl = String(r[0] || "").trim().toUpperCase();
        if (!lbl || lbl.includes("RESUMO") || lbl.includes("TOTAL")) return false;
        const t = parseDataCorte_(r[0]);
        return t > 0 && t >= corteNov26;
      });

    if (rows.length === 0) return fallback;
    rows.sort((a, b) => parseDataCorte_(b[0]) - parseDataCorte_(a[0]));

    const linhaMaisRecente = rows[0];
    const rotuloAtual = formatarMesRef_(linhaMaisRecente[0]);
    const mesVigente = formatarMesRef_(new Date());

    let carteiraAcum = normalizarTaxaDecimal_(linhaMaisRecente[4]);
    let cdiAcum = normalizarTaxaDecimal_(linhaMaisRecente[6]);
    let ipcaAcum = normalizarTaxaDecimal_(linhaMaisRecente[8]);
    let ibovAcum = normalizarTaxaDecimal_(linhaMaisRecente[9]);
    let sp500Acum = normalizarTaxaDecimal_(linhaMaisRecente[10]);
    let ifixAcum = normalizarTaxaDecimal_(linhaMaisRecente[11]);

    if (rotuloAtual === mesVigente && cdiAcum === 0) {
      const cdiMesProp = buscarCdiProporcionalMesAtual_(ss);
      const rowsCron = rows.slice().reverse();
      let fatCDI = 1;
      rowsCron.forEach(r => {
        const mRot = formatarMesRef_(r[0]);
        if (mRot === "nov./26") { fatCDI = 1; return; }
        if (mRot === mesVigente) {
          fatCDI *= (1 + cdiMesProp);
        } else {
          const cdiM = normalizarTaxaDecimal_(r[5]);
          if (cdiM > 0) fatCDI *= (1 + cdiM);
        }
      });
      cdiAcum = fatCDI - 1;
    }

    if (rotuloAtual === "nov./26") {
      carteiraAcum = 0; cdiAcum = 0; ipcaAcum = 0; ibovAcum = 0; sp500Acum = 0; ifixAcum = 0;
    }

    return {
      mes: `Base: Nov/2026 (${rotuloAtual})`,
      carteira: carteiraAcum,
      cdi: cdiAcum,
      ifix: ifixAcum,
      ibov: ibovAcum,
      sp500: sp500Acum,
      ipca: ipcaAcum
    };
  } catch (e) {
    Logger.log("Erro ao calcular benchmarks: " + e);
    return fallback;
  }
}

function configurarGatilhoAutomatico() {
  const gatilhos = ScriptApp.getProjectTriggers();
  gatilhos.forEach(g => {
    const fn = g.getHandlerFunction();
    if (fn === "executarAtualizacaoDiariaCompleta" || fn === "fechamentoMensalAutomatico" || fn === "verificarProventosDoDia" || fn === "enviarMenuInterativo") {
      ScriptApp.deleteTrigger(g);
    }
  });
  ScriptApp.newTrigger("executarAtualizacaoDiariaCompleta")
    .timeBased().everyDays(1).atHour(18).nearMinute(30).inTimezone("America/Recife").create();
  ScriptApp.newTrigger("fechamentoMensalAutomatico")
    .timeBased().onMonthDay(1).atHour(0).nearMinute(5).inTimezone("America/Recife").create();
  ScriptApp.newTrigger("verificarProventosDoDia")
    .timeBased().everyDays(1).atHour(8).nearMinute(15).inTimezone("America/Recife").create();
}

function executarAtualizacaoDiariaCompleta() {
  executarComLock_(() => {
    try { atualizarDadosFundamentalistas(); } catch (e1) { Logger.log("Erro atualizarDadosFundamentalistas: " + e1); }
    SpreadsheetApp.flush();
    try { rodarRadarDiarioCompleto(); } catch (e2) { Logger.log("Erro rodarRadarDiarioCompleto: " + e2); }
  });
}

function doGet(e) {
  try {
    const action = (e && e.parameter && e.parameter.action) ? String(e.parameter.action).toLowerCase() : "dashboard";
    if (action === "ping") {
      return jsonResponse_({ ok: true, service: "Central Financeira 360° API", timestamp: new Date().toISOString() });
    }
    if (action === "analisar_avulso") {
      const tk = (e && e.parameter && e.parameter.ticker) ? e.parameter.ticker : "";
      const pf = (e && e.parameter && e.parameter.perfil) ? e.parameter.perfil : "AUTO";
      return jsonResponse_({ ok: true, analise: analisarAtivoAvulso(tk, pf) });
    }
    return jsonResponse_({ ok: true, data: getDashboardData() });
  } catch (err) {
    Logger.log("Erro no doGet: " + err);
    return jsonResponse_({ ok: false, error: err.message || String(err) });
  }
}

function doPost(e) {
  try {
    if (!e || !e.postData || !e.postData.contents) {
      return jsonResponse_({ ok: false, error: "Payload vazio." });
    }
    const body = JSON.parse(e.postData.contents);

    if (body && body.action) {
      const act = String(body.action).toLowerCase();
      if (act === "gasto") return jsonResponse_({ ok: true, data: webRegistrarGasto(body.cat, body.valor, body.desc, body.dataStr) });
      if (act === "provento") return jsonResponse_({ ok: true, data: webRegistrarProvento(body.ticker, body.valor, body.dataStr, body.categoria || "") });
      if (act === "ordem") return jsonResponse_({ ok: true, data: webRegistrarOrdem(body.tipo, body.ticker, body.qtde, body.preco, body.taxas || 0, body.dataStr) });
      if (act === "brapi") return jsonResponse_({ ok: true, data: webRodarBrapi() });
      if (act === "analisar_avulso") return jsonResponse_({ ok: true, analise: analisarAtivoAvulso(body.ticker, body.perfil || "AUTO") });
      if (act === "telegram") { webEnviarResumoTelegram(); return jsonResponse_({ ok: true, sent: true }); }
      return jsonResponse_({ ok: false, error: "Ação desconhecida." });
    }

    return jsonResponse_({ ok: true });
  } catch (err) {
    Logger.log("Erro geral no doPost: " + err);
    return jsonResponse_({ ok: false, error: err.message || String(err) });
  }
}

function enviarRelatorioMensalPatrimonio(espelharZap) {
  const dados = getDashboardData();
  const fmtMoeda = (v) => "R$ " + Number(v || 0).toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const fmtP = (v) => (Number(v || 0) * 100).toFixed(2).replace(".", ",") + "%";
  enviarMensagemTelegram(
    `📊 <b>RESUMO PATRIMONIAL</b>\n━━━━━━━━━━━━━━━━━━━━\n` +
    `Patrimônio Atual: <b>${fmtMoeda(dados.kpis.patrimonioAtual)}</b>\n` +
    `Total Investido: <b>${fmtMoeda(dados.kpis.totalInvestido)}</b>\n` +
    `Variação Mês: <b>${fmtMoeda(dados.kpis.resultadoValor)}</b> (${fmtP(dados.kpis.resultadoPct)})\n` +
    `Proventos (Mês): <b>${fmtMoeda(dados.kpis.proventosMesAtual ?? dados.kpis.proventosMesCard)}</b>`,
    null,
    Boolean(espelharZap)
  );
}

function registrarProventoViaBot(ticker, valorLiquido, dataOpcionalStr, categoriaOpcional) {
  executarComLock_(() => {
    const ss = SpreadsheetApp.getActiveSpreadsheet(), provSheet = ss.getSheetByName("PROVENTOS");
    const tz = "America/Recife";
    const hoje = new Date();
    let diaR = hoje.getDate(), mesR = hoje.getMonth() + 1, anoR = hoje.getFullYear();

    if (dataOpcionalStr) {
      const s = String(dataOpcionalStr).trim();
      if (/^\d{4}-\d{2}-\d{2}$/.test(s)) {
        const p = s.split("-").map(Number);
        anoR = p[0]; mesR = p[1]; diaR = p[2];
      } else if (/^\d{1,2}\/\d{1,2}(\/\d{2,4})?$/.test(s)) {
        const p = s.split("/").map(Number);
        diaR = p[0]; mesR = p[1];
        if (p[2]) anoR = p[2] < 100 ? 2000 + p[2] : p[2];
      }
    }

    const dataObj = new Date(anoR, mesR - 1, diaR, 12, 0, 0);
    const dataStr = Utilities.formatDate(dataObj, tz, "dd/MM/yyyy");
    const mesRef = `${MESES_ABREV[mesR - 1]}/${String(anoR).slice(-2)}`;
    const mesRefTexto = `'${mesRef}`;

    let classe = "FII", qtde = 0;
    ss.getSheetByName("CARTEIRA_ATIVA").getRange("A6:E29").getValues().forEach(r => {
      if (String(r[0]).toUpperCase() === ticker) { classe = r[2]; qtde = r[4]; }
    });
    let tipoProv = classe === "Ação" ? "Dividendo" : `Rendimento ${classe}`;

    const cat = String(categoriaOpcional || "").trim();
    if (cat === "FII") { classe = "FII"; tipoProv = "Rendimento FII"; }
    else if (cat === "FI-Infra") { classe = "FI-Infra"; tipoProv = "Rendimento FI-Infra"; }
    else if (cat === "Fiagro") { classe = "Fiagro"; tipoProv = "Rendimento Fiagro"; }
    else if (cat === "Cetipado") { classe = "Cetipado"; tipoProv = "Rendimento Cetipado"; }
    else if (cat === "Dividendo") { classe = "Ação"; tipoProv = "Dividendo"; }
    else if (cat === "JCP") { classe = "Ação"; tipoProv = "JCP"; }
    else if (cat === "Renda Fixa") { classe = "Renda Fixa"; tipoProv = "Rendimento Líquido RF"; qtde = qtde || 1; }
    else if (cat === "Uber / 99") { classe = "Renda Extra"; tipoProv = "Uber / 99"; qtde = 1; }
    else if (cat === "Renda Extra") { classe = "Renda Extra"; tipoProv = "Renda Extra"; qtde = 1; }

    garantirMesMatrizProventos(provSheet, mesRef);
    inserirLinhaNoBlocoProventos(provSheet, [dataStr, mesRefTexto, ticker, classe, tipoProv, qtde, valorLiquido, "Lançado via Central 360°"]);
    SpreadsheetApp.flush();
    sincronizarProventosComOrcamentoSeguinte(provSheet, mesRef);
    const fmtMoeda = (v) => "R$ " + Number(v || 0).toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    enviarMensagemTelegram(`🎉 <b>Provento Registrado (${dataStr}):</b> <b>${escHtml(ticker)}</b> (${escHtml(tipoProv)}) — <b>${fmtMoeda(valorLiquido)}</b>`);
  });
}

function registrarGastoViaBot(categoriaInput, valor, descricao, dataOpcionalStr) {
  executarComLock_(() => {
    const mapa = { aluguel: 3, energia: 4, luz: 4, agua: 5, "água": 5, internet: 6, comida: 7, mercado: 7, fora: 8, comidafora: 8, lanche: 8, transporte: 9, gasolina: 9, moto: 9, outros: 10 };
    const nomes = { 3: "Aluguel", 4: "Energia", 5: "Água", 6: "Internet", 7: "Comida", 8: "Comida Fora", 9: "Transporte", 10: "Outros" };
    const colAlvo = mapa[categoriaInput];
    if (!colAlvo) { enviarMensagemTelegram("⚠️ Categoria inválida."); return; }

    const tz = "America/Recife";
    const hoje = new Date();
    let diaR = hoje.getDate(), mesR = hoje.getMonth() + 1, anoR = hoje.getFullYear();

    if (dataOpcionalStr) {
      const s = String(dataOpcionalStr).trim();
      if (/^\d{4}-\d{2}-\d{2}$/.test(s)) {
        const p = s.split("-").map(Number);
        anoR = p[0]; mesR = p[1]; diaR = p[2];
      } else if (/^\d{1,2}\/\d{1,2}(\/\d{2,4})?$/.test(s)) {
        const p = s.split("/").map(Number);
        diaR = p[0]; mesR = p[1];
        if (p[2]) anoR = p[2] < 100 ? 2000 + p[2] : p[2];
      }
    }

    const dataObj = new Date(anoR, mesR - 1, diaR, 12, 0, 0);
    const dataAlvoStr = Utilities.formatDate(dataObj, tz, "dd/MM/yyyy");
    const mesRefTexto = `'${MESES_ABREV[mesR - 1]}/${String(anoR).slice(-2)}`;

    const ssG = abrirPlanilhaGastos(), sheet = ssG.getSheetByName("LANCAMENTOS_DIARIOS"), dash = ssG.getSheetByName("DASHBOARD_GASTOS");
    const ultLinha = Math.max(6, sheet.getLastRow());
    let linhaAlvo = -1;

    const rangeDatas = sheet.getRange(6, 1, ultLinha - 5, 1);
    const valsDatas = rangeDatas.getValues();
    const dispDatas = rangeDatas.getDisplayValues();

    for (let i = 0; i < dispDatas.length; i++) {
      const txtDisp = String(dispDatas[i][0] || "").trim();
      if (txtDisp === dataAlvoStr) { linhaAlvo = 6 + i; break; }
      if (!(valsDatas[i][0] instanceof Date) && /^\d{1,2}\/\d{1,2}\/\d{4}$/.test(txtDisp)) {
        const dp = txtDisp.split("/").map(Number);
        sheet.getRange(6 + i, 1).setValue(new Date(dp[2], dp[1] - 1, dp[0], 12, 0, 0));
      }
    }

    if (linhaAlvo === -1) {
      sheet.insertRowBefore(6);
      sheet.getRange(6, 1, 1, 10).setValues([[dataObj, mesRefTexto, 0, 0, 0, 0, 0, 0, 0, 0]]);
      sheet.getRange(6, 2).setNumberFormat("@");
      sheet.getRange(6, 11).setFormula("=SUM(C6:J6)");
      sheet.getRange(6, 12).setValue("");
      linhaAlvo = 6;
    }

    sheet.getRange(linhaAlvo, colAlvo).setValue(Number(sheet.getRange(linhaAlvo, colAlvo).getValue() || 0) + valor);
    const obsFormatada = `[${nomes[colAlvo]}] ${descricao}`;
    const obsAtual = String(sheet.getRange(linhaAlvo, 12).getValue() || "").trim();
    sheet.getRange(linhaAlvo, 12).setValue(obsAtual ? `${obsAtual} + ${obsFormatada}` : obsFormatada);
    sheet.getRange(linhaAlvo, 1).setNumberFormat("dd/MM/yyyy");
    sheet.getRange(linhaAlvo, 2).setNumberFormat("@");
    sheet.getRange(linhaAlvo, 3, 1, 8).setNumberFormat("#,##0.00");
    sheet.getRange(linhaAlvo, 11).setNumberFormat("R$ #,##0.00");

    const novaUlt = Math.max(6, sheet.getLastRow());
    const colApos = sheet.getRange(6, 1, novaUlt - 5, 1).getValues();
    let ultimaLinhaDados = 5;
    for (let i = colApos.length - 1; i >= 0; i--) {
      if (colApos[i][0] instanceof Date || /^\d{1,2}\/\d{1,2}\/\d{4}$/.test(String(colApos[i][0] || "").trim())) {
        ultimaLinhaDados = 6 + i;
        break;
      }
    }
    if (ultimaLinhaDados > 6) sheet.getRange(6, 1, ultimaLinhaDados - 5, 12).sort({ column: 1, ascending: false });
    SpreadsheetApp.flush();

    const fmt = (v) => "R$ " + Number(v || 0).toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    enviarMensagemTelegram(`✅ <b>Gasto (${dataAlvoStr}):</b> ${escHtml(nomes[colAlvo])} — <b>${fmt(valor)}</b> | Saldo Mês: <b>${fmt(dash.getRange("D6").getValue())}</b>`);
  });
}

function registrarOrdemViaBot(tipoOp, ticker, qtde, precoUnit, taxas, dataOpcionalStr) {
  executarComLock_(() => {
    const ss = SpreadsheetApp.getActiveSpreadsheet(), lancSheet = ss.getSheetByName("LANCAMENTOS"), cartSheet = ss.getSheetByName("CARTEIRA_ATIVA");
    const cartDados = cartSheet.getRange("A6:I29").getValues();
    let linhaAtivo = -1, qtdeAntes = 0;
    for (let i = 0; i < cartDados.length; i++) {
      if (String(cartDados[i][0]).trim().toUpperCase() === ticker) {
        linhaAtivo = i + 6;
        qtdeAntes = Number(cartDados[i][4] || 0);
        break;
      }
    }
    if (linhaAtivo === -1) { enviarMensagemTelegram(`⚠️ Ativo <code>${escHtml(ticker)}</code> não encontrado.`); return; }
    if (tipoOp === "VENDA" && qtde > qtdeAntes) { enviarMensagemTelegram(`🚫 Saldo insuficiente (${qtdeAntes} cotas).`); return; }

    const tz = "America/Recife";
    const hoje = new Date();
    let diaR = hoje.getDate(), mesR = hoje.getMonth() + 1, anoR = hoje.getFullYear();

    if (dataOpcionalStr) {
      const s = String(dataOpcionalStr).trim();
      if (/^\d{4}-\d{2}-\d{2}$/.test(s)) {
        const p = s.split("-").map(Number);
        anoR = p[0]; mesR = p[1]; diaR = p[2];
      } else if (/^\d{1,2}\/\d{1,2}(\/\d{2,4})?$/.test(s)) {
        const p = s.split("/").map(Number);
        diaR = p[0]; mesR = p[1];
        if (p[2]) anoR = p[2] < 100 ? 2000 + p[2] : p[2];
      }
    }

    const dataObj = new Date(anoR, mesR - 1, diaR, 12, 0, 0);
    const dataAlvoStr = Utilities.formatDate(dataObj, tz, "dd/MM/yyyy");

    lancSheet.insertRowBefore(6);
    lancSheet.getRange(6, 1, 1, 6).setValues([[dataObj, tipoOp, ticker, qtde, precoUnit, taxas]]);
    lancSheet.getRange(6, 7).setFormula("=(D6*E6)+F6");
    lancSheet.getRange(6, 8).setValue("Lançado via Central 360°");
    lancSheet.getRange(6, 1).setNumberFormat("dd/MM/yyyy");
    lancSheet.getRange(6, 4).setNumberFormat("#,##0");
    lancSheet.getRange(6, 5, 1, 3).setNumberFormat("R$ #,##0.00");

    const novaUlt = Math.max(6, lancSheet.getLastRow());
    if (novaUlt > 6) lancSheet.getRange(6, 1, novaUlt - 5, 8).sort({ column: 1, ascending: false });

    SpreadsheetApp.flush();
    enviarMensagemTelegram(`${tipoOp === "COMPRA" ? "🟢" : "🔴"} <b>${tipoOp} (${dataAlvoStr}): ${escHtml(ticker)}</b> (${qtde} × R$ ${precoUnit.toFixed(2)})`);
  });
}

function enviarMensagemTelegram(texto, replyMarkup, espelharNoWhatsApp) {
  try {
    const payloadObj = { chat_id: String(CHAT_ID).trim(), text: texto, parse_mode: "HTML" };
    if (replyMarkup) payloadObj.reply_markup = replyMarkup;
    UrlFetchApp.fetch(`https://api.telegram.org/bot${TOKEN.trim()}/sendMessage`, {
      method: "post", contentType: "application/json",
      payload: JSON.stringify(payloadObj), muteHttpExceptions: true
    });
  } catch (err) {
    Logger.log("Erro ao enviar mensagem Telegram: " + err);
  }
  if (espelharNoWhatsApp && WHATSAPP_TELEFONE && WHATSAPP_APIKEY) {
    try {
      const txtZap = String(texto || "").replace(/<[^>]+>/g, "").trim().slice(0, 900);
      UrlFetchApp.fetch(`https://api.callmebot.com/whatsapp.php?phone=${encodeURIComponent(WHATSAPP_TELEFONE.trim())}&text=${encodeURIComponent(txtZap)}&apikey=${encodeURIComponent(WHATSAPP_APIKEY.trim())}`, { muteHttpExceptions: true });
    } catch (eZap) {}
  }
}

function buscarCotacaoBrapiSegura_(ticker) {
  const tk = String(ticker || "").trim().toUpperCase();
  if (!tk) return null;
  const cache = CacheService.getScriptCache();
  const chave = "BRAPI_FULL_V2_" + tk;
  const cached = cache.get(chave);
  if (cached) {
    try { return JSON.parse(cached); } catch (e) {}
  }
  try {
    const resp1 = UrlFetchApp.fetch(
      `https://brapi.dev/api/quote/${encodeURIComponent(tk)}?fundamental=true&dividends=true&token=${BRAPI_TOKEN}`,
      { muteHttpExceptions: true }
    );
    if (resp1.getResponseCode() === 200) {
      const j1 = JSON.parse(resp1.getContentText());
      if (j1.results && j1.results.length > 0) {
        cache.put(chave, JSON.stringify(j1.results[0]), 900);
        return j1.results[0];
      }
    }
  } catch (e) {}
  return null;
}

function buscarDadosYahooFallback_(ticker) {
  const tk = String(ticker || "").trim().toUpperCase();
  if (!tk) return null;
  const symbol = tk.includes(".") ? tk : `${tk}.SA`;
  try {
    const url = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(symbol)}?range=1y&interval=1mo&events=div`;
    const resp = UrlFetchApp.fetch(url, {
      muteHttpExceptions: true,
      headers: { "User-Agent": "Mozilla/5.0" }
    });
    if (resp.getResponseCode() !== 200) return null;
    const json = JSON.parse(resp.getContentText());
    const result = json && json.chart && json.chart.result && json.chart.result[0];
    if (!result) return null;

    const meta = result.meta || {};
    const cotacao = Number(meta.regularMarketPrice || meta.chartPreviousClose || 0);
    let dpa12m = 0;
    const divs = result.events && result.events.dividends;
    if (divs && typeof divs === "object") {
      const limite12m = Math.floor((Date.now() - 365 * 24 * 60 * 60 * 1000) / 1000);
      Object.keys(divs).forEach(k => {
        const d = divs[k];
        if (d && Number(d.date) >= limite12m && Number(d.amount) > 0) {
          dpa12m += Number(d.amount);
        }
      });
    }
    return { cotacao, dpa12m };
  } catch (e) {
    Logger.log("Fallback Yahoo erro (" + tk + "): " + e);
    return null;
  }
}

function calcularAvaliacaoAcaoCalibrada_(params) {
  const ticker = String(params.ticker || "").trim().toUpperCase();
  const perfil = normalizarPerfilInput_(params.perfil, ticker, "");
  const cotacao = Number(params.cotacao || 0);
  const lpa = Number(params.lpa || 0);
  const vpa = Number(params.vpa || 0);
  const dpa12m = Number(params.dpa12m || 0);
  const precoJustoPlan = Number(params.precoJustoPlan || 0);
  const fonte = params.fonte || "Brapi";

  const pvp = (vpa > 0 && cotacao > 0) ? (cotacao / vpa) : Number(params.pvp || 0);
  const dy = (cotacao > 0 && dpa12m > 0) ? (dpa12m / cotacao) : Number(params.dy || 0);
  const roe = (lpa > 0 && vpa > 0) ? (lpa / vpa) : Number(params.roe || 0);

  const temFundamentos = (lpa > 0 || vpa > 0 || dpa12m > 0 || dy > 0 || pvp > 0 || precoJustoPlan > 0);
  if (params.avulso && !temFundamentos) {
    return { modo: "ACAO", ticker, perfil, cotacao, lpa, vpa, dpa12m, precoJusto: null, margem: null, pvp: 0, dy: 0, status: "SEM DADOS SUFICIENTES", dadosIncompletos: true, fonte };
  }

  const dpaEfetivo = dpa12m > 0 ? dpa12m : (dy > 0 && cotacao > 0 ? dy * cotacao : 0);
  const bazin = dpaEfetivo > 0 ? (dpaEfetivo / 0.06) : 0;

  let precoJusto = 0;
  if (perfil === "PERFIL_B") {
    precoJusto = lpa > 0 ? (lpa * 15) : (precoJustoPlan > 0 ? precoJustoPlan : cotacao);
  } else if (perfil === "PERFIL_C") {
    const baseCiclo = dpa12m > 0 ? (dpa12m / 0.08) : (lpa > 0 ? lpa * 8 : precoJustoPlan);
    precoJusto = baseCiclo > 0 ? baseCiclo : cotacao;
  } else {
    const graham = (lpa > 0 && vpa > 0 && lpa * vpa > 0) ? Math.sqrt(22.5 * lpa * vpa) : 0;
    if (roe > 0.20 && bazin > 0) precoJusto = bazin;
    else if (bazin > 0 && graham > 0) precoJusto = (bazin + graham) / 2;
    else if (bazin > 0) precoJusto = bazin;
    else if (graham > 0) precoJusto = graham;
    else precoJusto = precoJustoPlan > 0 ? precoJustoPlan : cotacao;
  }

  let margem = cotacao > 0 ? ((precoJusto - cotacao) / cotacao) : 0;

  if ((pvp > 0 && pvp < 0.25) || margem > 1.20) {
    if (bazin > 0) {
      precoJusto = bazin;
      margem = cotacao > 0 ? ((precoJusto - cotacao) / cotacao) : 0;
    }
  }

  let status = "AGUARDAR";
  if (perfil === "PERFIL_C") {
    if (margem >= 0.22 && (pvp <= 0 || pvp <= 1.6)) status = "COMPRAR (Seguro)";
    else if (margem >= 0.05) status = "AGUARDAR";
    else status = "CARO";
  } else if (perfil === "PERFIL_B") {
    if (margem >= 0.12) status = "COMPRAR (Seguro)";
    else if (margem >= -0.05) status = "AGUARDAR";
    else status = "CARO";
  } else {
    if (margem >= 0.12 && (pvp <= 0 || pvp <= 6.5)) status = "COMPRAR (Seguro)";
    else if (margem >= 0) status = "AGUARDAR";
    else status = "CARO";
  }

  return { modo: "ACAO", ticker, perfil, cotacao, lpa, vpa, dpa12m, precoJusto, margem, pvp, dy, status, dadosIncompletos: false, fonte };
}

function calcularAvaliacaoFIICalibrada_(params) {
  const ticker = String(params.ticker || "").trim().toUpperCase();
  const tipo = normalizarPerfilInput_(params.tipo, ticker, "");
  const cotacao = Number(params.cotacao || 0);
  const vpaInformado = Number(params.vpa || 0);
  const pvpInformado = Number(params.pvp || 0);
  const dy = Number(params.dy || 0);
  const fonte = params.fonte || "Brapi";

  let vpa = vpaInformado;
  let pvp = pvpInformado;
  if (vpa <= 0 && pvp > 0 && cotacao > 0) vpa = cotacao / pvp;
  else if (pvp <= 0 && vpa > 0 && cotacao > 0) pvp = cotacao / vpa;

  const temFundamentos = (vpa > 0 || pvp > 0 || dy > 0);
  if (params.avulso && !temFundamentos) {
    return { modo: "FII", ticker, tipo, cotacao, vpa: null, precoJusto: null, margem: null, pvp: 0, dy: 0, status: "SEM DADOS SUFICIENTES", dadosIncompletos: true, fonte };
  }

  const margem = (vpa > 0 && cotacao > 0) ? ((vpa - cotacao) / cotacao) : Number(params.margem || 0);
  let status = "AGUARDAR";
  if (tipo === "PAPEL") {
    if (dy > 0.15 || (pvp > 1.05 && dy > 0.145)) status = "ATENÇÃO (Risco Embutido)";
    else if (pvp > 0 && pvp <= 1.02 && dy >= 0.11 && dy <= 0.145) status = "COMPRAR (Seguro)";
    else if (pvp > 1.06 || margem < -0.06) status = "CARO";
    else status = "AGUARDAR";
  } else {
    if (dy > 0.13) status = "ATENÇÃO (Risco Embutido)";
    else if (pvp > 0 && pvp <= 0.95 && dy >= 0.085 && dy <= 0.12) status = "COMPRAR (Seguro)";
    else if (pvp > 1.03 || margem < -0.05) status = "CARO";
    else status = "AGUARDAR";
  }

  return { modo: "FII", ticker, tipo, cotacao, vpa: vpa > 0 ? vpa : null, precoJusto: vpa > 0 ? vpa : null, margem, pvp, dy, status, dadosIncompletos: false, fonte };
}

function analisarAtivoAvulso(tickerInput, perfilInput) {
  const ticker = String(tickerInput || "").trim().toUpperCase();
  if (!ticker) throw new Error("Informe um ticker válido.");
  const perfilResolvido = normalizarPerfilInput_(perfilInput, ticker, "");
  const dados = buscarCotacaoBrapiSegura_(ticker);

  let cotacao = dados && Number(dados.regularMarketPrice) > 0 ? Number(dados.regularMarketPrice) : 0;
  let lpa = dados && dados.earningsPerShare != null ? Number(dados.earningsPerShare) : 0;
  let vpa = dados && dados.bookValue != null ? Number(dados.bookValue) : 0;
  let pvpBrapi = dados && dados.priceToBook != null ? Number(dados.priceToBook) : 0;
  let dpa12m = 0;
  let fonte = "Brapi";

  if (dados && dados.dividendsData && Array.isArray(dados.dividendsData.cashDividends)) {
    const limite12m = new Date();
    limite12m.setFullYear(limite12m.getFullYear() - 1);
    dados.dividendsData.cashDividends.forEach(d => {
      const dt = d.paymentDate ? new Date(d.paymentDate) : (d.approvedOn ? new Date(d.approvedOn) : null);
      if (dt && dt >= limite12m && Number(d.rate) > 0) dpa12m += Number(d.rate);
    });
  }

  if (cotacao <= 0 || dpa12m <= 0) {
    const yh = buscarDadosYahooFallback_(ticker);
    if (yh) {
      if (cotacao <= 0 && yh.cotacao > 0) {
        cotacao = yh.cotacao;
        fonte = "Yahoo Finance";
      }
      if (dpa12m <= 0 && yh.dpa12m > 0) {
        dpa12m = yh.dpa12m;
        if (fonte === "Brapi") fonte = "Brapi + Yahoo";
      }
    }
  }

  if (cotacao <= 0) throw new Error(`Não foi possível obter cotação para ${ticker}.`);
  const dyCalc = cotacao > 0 && dpa12m > 0 ? (dpa12m / cotacao) : (dados && dados.dividendYield ? normalizarTaxaDecimal_(dados.dividendYield) : 0);
  const pvpCalc = (vpa > 0 && cotacao > 0) ? (cotacao / vpa) : pvpBrapi;

  if (perfilResolvido === "PAPEL" || perfilResolvido === "TIJOLO") {
    return calcularAvaliacaoFIICalibrada_({ ticker, tipo: perfilResolvido, cotacao, vpa, pvp: pvpCalc, dy: dyCalc, avulso: true, fonte });
  }
  return calcularAvaliacaoAcaoCalibrada_({ ticker, perfil: perfilResolvido, cotacao, lpa, vpa, dpa12m, pvp: pvpCalc, dy: dyCalc, avulso: true, fonte });
}

function atualizarDadosFundamentalistas() {
  const ss = SpreadsheetApp.getActiveSpreadsheet(), hoje12m = new Date();
  hoje12m.setFullYear(hoje12m.getFullYear() - 1);

  const buscarBrapi = (ticker) => {
    try {
      const resp = UrlFetchApp.fetch(`https://brapi.dev/api/quote/${encodeURIComponent(ticker)}?fundamental=true&dividends=true&token=${BRAPI_TOKEN}`, { muteHttpExceptions: true });
      if (resp.getResponseCode() !== 200) return null;
      const json = JSON.parse(resp.getContentText());
      return (json.results && json.results.length > 0) ? json.results[0] : null;
    } catch (e) { return null; }
  };

  const abaAcoes = ss.getSheetByName("VALUATION_ACOES");
  if (abaAcoes && abaAcoes.getLastRow() >= 6) {
    abaAcoes.getRange(6, 1, abaAcoes.getLastRow() - 5, 1).getValues().forEach((row, idx) => {
      const ticker = String(row[0] || "").trim().toUpperCase();
      if (!ticker) return;
      const linha = 6 + idx, dados = buscarBrapi(ticker);
      const cotacaoAtual = dados && Number(dados.regularMarketPrice) > 0 ? Number(dados.regularMarketPrice) : 0;
      if (cotacaoAtual > 0) abaAcoes.getRange(linha, 2).setValue(cotacaoAtual);
      if (dados && dados.earningsPerShare != null && Number(dados.earningsPerShare) !== 0) abaAcoes.getRange(linha, 3).setValue(Number(dados.earningsPerShare));
      if (dados && dados.bookValue != null && Number(dados.bookValue) !== 0) abaAcoes.getRange(linha, 4).setValue(Number(dados.bookValue));
      let dpa12m = 0;
      if (dados && dados.dividendsData && Array.isArray(dados.dividendsData.cashDividends)) {
        dados.dividendsData.cashDividends.forEach(d => {
          const dt = d.paymentDate ? new Date(d.paymentDate) : (d.approvedOn ? new Date(d.approvedOn) : null);
          if (dt && dt >= hoje12m && Number(d.rate) > 0) dpa12m += Number(d.rate);
        });
      }
      if (dpa12m > 0) abaAcoes.getRange(linha, 5).setValue(dpa12m);
      Utilities.sleep(200);
    });
  }

  const abaFiis = ss.getSheetByName("VALUATION_FIIS");
  if (abaFiis && abaFiis.getLastRow() >= 6) {
    abaFiis.getRange(6, 1, abaFiis.getLastRow() - 5, 1).getValues().forEach((row, idx) => {
      const ticker = String(row[0] || "").trim().toUpperCase();
      if (!ticker) return;
      const linha = 6 + idx, dados = buscarBrapi(ticker);
      if (dados && Number(dados.regularMarketPrice) > 0) abaFiis.getRange(linha, 3).setValue(Number(dados.regularMarketPrice));
      if (dados && dados.bookValue != null && Number(dados.bookValue) !== 0) abaFiis.getRange(linha, 5).setValue(Number(dados.bookValue));
      if (dados && dados.dividendsData && Array.isArray(dados.dividendsData.cashDividends) && dados.dividendsData.cashDividends.length > 0 && Number(dados.dividendsData.cashDividends[0].rate) > 0) {
        abaFiis.getRange(linha, 4).setValue(Number(dados.dividendsData.cashDividends[0].rate));
      }
      Utilities.sleep(200);
    });
  }

  PropertiesService.getScriptProperties().setProperty("ULTIMA_BRAPI", Utilities.formatDate(new Date(), "America/Recife", "dd/MM/yyyy 'às' HH:mm"));
}

function rodarRadarDiarioCompleto() {
  atualizarDadosFundamentalistas();
  SpreadsheetApp.flush();
}

function getDashboardData() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const dash = ss.getSheetByName("DASHBOARD_CARTEIRA");
  const cart = ss.getSheetByName("CARTEIRA_ATIVA");
  const rfSheet = ss.getSheetByName("RENDA_FIXA_CRIPTO");
  const provSheet = ss.getSheetByName("PROVENTOS");
  const patSheet = ss.getSheetByName("PATRIMONIO_CONTAS_OSMANI");
  const valAcoes = ss.getSheetByName("VALUATION_ACOES");
  const valFiis = ss.getSheetByName("VALUATION_FIIS");
  const lancSheet = ss.getSheetByName("LANCAMENTOS");

  const fmtMesRef = (val, anoFallback) => {
    const p = parseAnoMesRef_(val);
    if (p) return p.label;
    const s = String(val || "").replace(/^'+/, "").trim().toLowerCase();
    if (!s) return "";
    if (s.includes("/")) return s;
    return anoFallback ? `${s}/${String(anoFallback).slice(-2)}` : s;
  };

  const totalInvestido = Number(dash.getRange("B5").getValue() || 0);
  const patrimonioAtual = Number(dash.getRange("D5").getValue() || 0);
  const resultadoValor = Number(dash.getRange("F5").getValue() || 0);
  const resultadoPct = Number(dash.getRange("F6").getValue() || 0);
  const proventosMesCard = Number(dash.getRange("H5").getValue() || 0);

  const termLabels = dash.getRange("B9:K9").getValues()[0];
  const termVals = dash.getRange("B10:K10").getValues()[0];
  const termVars = dash.getRange("B11:K11").getValues()[0];
  const termometro = termLabels.map((lbl, i) => ({ nome: String(lbl || ""), valor: Number(termVals[i] || 0), variacao: termVars[i] }));

  const alocacao = dash.getRange("B15:F21").getValues()
    .filter(r => r[0] && !String(r[0]).toUpperCase().includes("TOTAL") && Number(r[2]) > 0)
    .map(r => ({ classe: String(r[0]), investido: Number(r[1] || 0), atual: Number(r[2] || 0), lucro: Number(r[3] || 0), pct: Number(r[4] || 0) }));

  const ativosRV = cart.getRange("A6:T29").getValues()
    .filter(r => r[0] && Number(r[4]) > 0)
    .map(r => ({
      ticker: String(r[0]), nome: String(r[1] || ""), classe: String(r[2] || ""),
      qtde: Number(r[4] || 0), pm: Number(r[5] || 0), cotacao: Number(r[6] || 0),
      investido: Number(r[7] || 0), atual: Number(r[8] || 0), pvp: Number(r[10] || 0),
      status: String(r[14] || ""), proventos: Number(r[18] || 0), retorno: Number(r[19] || 0)
    }));

  const linhaTotRF = obterLinhaTotalRF(rfSheet);
  const ativosRF = rfSheet.getRange(6, 1, Math.max(1, linhaTotRF - 6), 9).getValues()
    .filter(r => r[0] && Number(r[6]) > 0)
    .map(r => ({ instituicao: String(r[0]), produto: String(r[1] || ""), classe: String(r[2] || ""), taxa: String(r[3] || ""), investido: Number(r[5] || 0), atual: Number(r[6] || 0), lucro: Number(r[7] || 0) }));

  const evolucaoPatrimonio = patSheet.getRange(6, 1, Math.min(12, Math.max(1, patSheet.getLastRow() - 5)), 4).getValues()
    .filter(r => r[1] && Number(r[2]) > 0)
    .map(r => ({ mes: fmtMesRef(r[1]), total: Number(r[2] || 0), variacao: Number(r[3] || 0) }))
    .reverse();

  const matrizProvBruta = provSheet.getRange("J24:Q40").getValues()
    .filter(r => r[0] && !String(r[0]).toUpperCase().includes("TOTAL") && Number(r[5]) > 0)
    .map(r => {
      const parsed = parseAnoMesRef_(r[0]);
      return {
        mes: parsed ? parsed.label : fmtMesRef(r[0]),
        chave: parsed ? parsed.chave : "",
        fiis: Number(r[1] || 0),
        acoes: Number(r[2] || 0),
        rf: Number(r[3] || 0),
        extra: Number(r[4] || 0),
        total: Number(r[5] || 0),
        yieldMes: Number(r[7] || 0)
      };
    });

  const mapaMesProv = new Map();
  matrizProvBruta.forEach(item => {
    if (!item.mes) return;
    if (!mapaMesProv.has(item.mes)) {
      mapaMesProv.set(item.mes, Object.assign({}, item));
    } else {
      const atualM = mapaMesProv.get(item.mes);
      atualM.fiis += item.fiis;
      atualM.acoes += item.acoes;
      atualM.rf += item.rf;
      atualM.extra += item.extra;
      atualM.total += item.total;
      atualM.yieldMes = Math.max(atualM.yieldMes, item.yieldMes);
    }
  });
  const matrizProv = Array.from(mapaMesProv.values()).sort((a, b) => (b.chave || "").localeCompare(a.chave || ""));

  const radarProv = provSheet.getRange("J6:O18").getValues()
    .filter(r => r[0] && Number(r[1]) > 0 && Number(r[3]) > 0)
    .map(r => ({ ticker: String(r[0]), valor: Number(r[3] || 0), data: r[4] instanceof Date ? Utilities.formatDate(r[4], "America/Recife", "dd/MM/yyyy") : String(r[4] || ""), status: String(r[5] || "") }));

  const agora = new Date();
  const mesAtualStr = fmtMesRef(agora);
  const antCalendario = obterMesAnterior(agora.getFullYear(), agora.getMonth() + 1);
  const provMesAtualObj = matrizProv.find(m => m.mes === mesAtualStr);
  const provMesAntObj = matrizProv.find(m => m.mes === antCalendario.label) || null;
  const proventosMesAtual = provMesAtualObj ? provMesAtualObj.total : 0;
  const proventosFIIsMesAtual = provMesAtualObj ? provMesAtualObj.fiis : 0;
  const proventosMesAnterior = provMesAntObj ? provMesAntObj.total : 0;

  let proventosPrevistoMes = 0;
  const blocoPrev = provSheet.getRange("J18:P23").getValues();
  for (let i = 0; i < blocoPrev.length; i++) {
    const linhaTxt = blocoPrev[i].map(c => String(c || "").toUpperCase()).join(" ");
    if (linhaTxt.includes("TOTAL PREVISTO")) {
      for (let c = 0; c < blocoPrev[i].length; c++) {
        const v = Number(blocoPrev[i][c]);
        if (!isNaN(v) && v > 5) {
          proventosPrevistoMes = v;
          break;
        }
      }
      if (proventosPrevistoMes > 0) break;
    }
  }
  if (proventosPrevistoMes <= 0) {
    proventosPrevistoMes = radarProv.reduce((acc, r) => acc + Number(r.valor || 0), 0);
  }

  const valorInvestidoFIIs = ativosRV
    .filter(a => ["FII", "Fiagro", "FI-Infra", "Cetipado"].includes(a.classe))
    .reduce((acc, a) => acc + Number(a.investido || 0), 0);

  const mapaProvAtivos = {};
  if (provSheet.getLastRow() >= 6) {
    provSheet.getRange(6, 1, provSheet.getLastRow() - 5, 8).getValues().forEach(r => {
      const ticker = String(r[2] || "").trim().toUpperCase();
      const val = Number(r[6] || 0);
      if (!ticker || val <= 0) return;
      const dtStr = r[0] instanceof Date ? Utilities.formatDate(r[0], "America/Recife", "dd/MM/yyyy") : String(r[0] || "");
      const mesStr = fmtMesRef(r[1]) || (r[0] instanceof Date ? fmtMesRef(r[0]) : "");
      const qtde = Number(r[5] || 0);
      const porCota = qtde > 0 ? val / qtde : 0;

      if (!mapaProvAtivos[ticker]) {
        mapaProvAtivos[ticker] = { ticker, classe: String(r[3] || ""), totalRecebido: 0, qtdPagamentos: 0, ultimoValor: val, ultimoMes: mesStr, ultimaQtde: qtde, ultimoPorCota: porCota, historico: [] };
      }
      mapaProvAtivos[ticker].totalRecebido += val;
      mapaProvAtivos[ticker].qtdPagamentos += 1;
      mapaProvAtivos[ticker].historico.push({ data: dtStr, mesRef: mesStr, qtde, valor: val, porCota, obs: String(r[7] || "") });
    });
  }
  const proventosPorAtivo = Object.values(mapaProvAtivos).sort((a, b) => b.totalRecebido - a.totalRecebido);

  const valuationAcoes = (valAcoes && valAcoes.getLastRow() >= 6)
    ? valAcoes.getRange(6, 1, valAcoes.getLastRow() - 5, Math.max(19, valAcoes.getLastColumn())).getValues()
        .filter(r => r[0])
        .map(r => {
          const ticker = String(r[0]).trim().toUpperCase();
          const perfil = normalizarPerfilInput_(String(r[18] || r[1] || "").trim(), ticker, r[1]);
          const cotacao = Number(r[1] || 0), lpa = Number(r[2] || 0), vpa = Number(r[3] || 0), dpa12m = Number(r[4] || 0);
          const precoJustoPlan = Number(r[14] || 0), pvpPlan = Number(r[16] || 0), dyPlan = normalizarTaxaDecimal_(r[17]);
          const calc = calcularAvaliacaoAcaoCalibrada_({ ticker, perfil, cotacao, lpa, vpa, dpa12m, precoJustoPlan, pvp: pvpPlan, dy: dyPlan, avulso: false, fonte: (lpa > 0 || vpa > 0 || dpa12m > 0) ? "Brapi / Bolsai" : "Planilha" });
          return { ticker, perfil, cotacao, precoJusto: calc.precoJusto, margem: calc.margem, pvp: calc.pvp, dy: calc.dy, status: calc.status, fonte: calc.fonte };
        })
    : [];

  const valuationFiis = (valFiis && valFiis.getLastRow() >= 6)
    ? valFiis.getRange(6, 1, valFiis.getLastRow() - 5, 18).getValues()
        .filter(r => r[0])
        .map(r => {
          const ticker = String(r[0]).trim().toUpperCase();
          const tipo = normalizarPerfilInput_(r[1], ticker, r[1]);
          const cotacao = Number(r[2] || 0), pvpPlan = Number(r[15] || 0), dyPlan = normalizarTaxaDecimal_(r[16]);
          const calc = calcularAvaliacaoFIICalibrada_({ ticker, tipo, cotacao, vpa: Number(r[4] || 0), pvp: pvpPlan, dy: dyPlan, avulso: false, fonte: (Number(r[4] || 0) > 0 || pvpPlan > 0 || dyPlan > 0) ? "Brapi / Bolsai" : "Planilha" });
          return { ticker, tipo, cotacao, vpa: calc.vpa, precoJusto: calc.vpa, margem: calc.margem, pvp: calc.pvp, dy: calc.dy, status: calc.status, fonte: calc.fonte };
        })
    : [];

  const historicoOrdens = (lancSheet && lancSheet.getLastRow() >= 6)
    ? lancSheet.getRange(6, 1, Math.min(100, lancSheet.getLastRow() - 5), 7).getValues()
        .filter(r => r[1] && r[2])
        .map(r => ({ data: r[0] instanceof Date ? Utilities.formatDate(r[0], "America/Recife", "dd/MM/yyyy") : String(r[0] || ""), tipo: String(r[1]).toUpperCase(), ticker: String(r[2]).trim().toUpperCase(), qtde: Number(r[3] || 0), preco: Number(r[4] || 0), total: Number(r[6] || 0) }))
    : [];

  let despesas = { gastoMes: 0, saldoMes: 0, mediaGastos: 0, categorias: [], historico: [] };
  let detalhesDespesas = [];
  try {
    const ssG = abrirPlanilhaGastos();
    const dashG = ssG.getSheetByName("DASHBOARD_GASTOS");
    const lancG = ssG.getSheetByName("LANCAMENTOS_DIARIOS");
    const histG = ssG.getSheetByName("HISTORICO_MENSAL");
    despesas.gastoMes = Number(dashG.getRange("B6").getValue() || 0);
    despesas.saldoMes = Number(dashG.getRange("D6").getValue() || 0);
    despesas.mediaGastos = Number(dashG.getRange("G6").getValue() || 2314.17);
    const catsNomes = ["Aluguel", "Energia", "Água", "Internet", "Comida", "Comida Fora", "Transporte", "Outros"];
    const valsCat = lancG.getRange("C4:J4").getValues()[0];
    const medias12m = dashG.getRange("H11:K18").getValues();
    despesas.categorias = catsNomes.map((nome, i) => ({ nome, atual: Number(valsCat[i] || 0), media12m: Number(medias12m[i] ? medias12m[i][3] : 0) }));
    if (histG.getLastRow() >= 6) {
      despesas.historico = histG.getRange(6, 1, Math.min(24, histG.getLastRow() - 5), 14).getValues()
        .filter(r => r[1])
        .map(r => ({ mes: fmtMesRef(r[1], r[0]), entradas: Number(r[2] || 0), gastos: Number(r[3] || 0), sobra: Number(r[4] || 0), porCategoria: [Number(r[6] || 0), Number(r[7] || 0), Number(r[8] || 0), Number(r[9] || 0), Number(r[10] || 0), Number(r[11] || 0), Number(r[12] || 0), Number(r[13] || 0)] }));
    }
    if (lancG.getLastRow() >= 6) {
      lancG.getRange(6, 1, Math.min(250, lancG.getLastRow() - 5), 12).getValues().forEach(r => {
        if (!r[0]) return;
        const dtStr = r[0] instanceof Date ? Utilities.formatDate(r[0], "America/Recife", "dd/MM/yyyy") : String(r[0] || "");
        const mesRefStr = r[0] instanceof Date ? fmtMesRef(r[0]) : fmtMesRef(r[1]);
        const obsBruta = String(r[11] || "").trim();
        catsNomes.forEach((catNome, idx) => {
          const valCat = Number(r[idx + 2] || 0);
          if (valCat > 0) {
            const notas = [];
            obsBruta.split(/\s*\+\s*/).forEach(p => {
              const m = p.match(/^\[([^\]]+)\]\s*(.+)$/);
              if (m && m[1].trim().toLowerCase() === catNome.toLowerCase()) notas.push(m[2].trim());
            });
            detalhesDespesas.push({ data: dtStr, mesRef: mesRefStr, categoria: catNome, valor: valCat, obs: notas.length > 0 ? notas.join(" • ") : obsBruta.replace(/\[[^\]]+\]\s*/g, "") });
          }
        });
      });
    }
  } catch (e) {}

  return {
    kpis: {
      totalInvestido, patrimonioAtual, resultadoValor, resultadoPct,
      proventosMesCard, proventosMesAtual, proventosPrevistoMes,
      proventosMesAnterior, proventosFIIsMesAtual, valorInvestidoFIIs
    },
    termometro, alocacao, ativosRV, ativosRF, evolucaoPatrimonio,
    matrizProv, radarProv, proventosPorAtivo, valuationAcoes, valuationFiis, despesas,
    historicoOrdens, detalhesDespesas,
    benchmarks: calcularBenchmarksDesdeInicio_(ss),
    ultimaBrapi: PropertiesService.getScriptProperties().getProperty("ULTIMA_BRAPI") || "Ainda não atualizada via painel"
  };
}

function webRegistrarGasto(cat, valor, desc, dataStr) { registrarGastoViaBot(String(cat).toLowerCase(), Number(valor), String(desc || "Via PWA"), dataStr || ""); return getDashboardData(); }
function webRegistrarProvento(ticker, valor, dataStr, categoria) { registrarProventoViaBot(String(ticker).toUpperCase().trim(), Number(valor), dataStr || "", categoria || ""); return getDashboardData(); }
function webRegistrarOrdem(tipo, ticker, qtde, preco, taxas, dataStr) { registrarOrdemViaBot(String(tipo).toUpperCase(), String(ticker).toUpperCase().trim(), Number(qtde), Number(preco), Number(taxas || 0), dataStr || ""); return getDashboardData(); }
function webRodarBrapi() { atualizarDadosFundamentalistas(); SpreadsheetApp.flush(); return getDashboardData(); }
function webEnviarResumoTelegram() { enviarRelatorioMensalPatrimonio(false); return true; }
