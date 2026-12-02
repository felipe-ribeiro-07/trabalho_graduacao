import { MAPA_REGIOES, NOMES_UF, ORDEM_REGIOES } from '../constants/regioes.ts';
import type { PontoLinhaDoTempo } from '../types/rmsr.ts';
import type { RankingUF, Serie } from '../types/servicoPainel.ts';

export const AUTOR_PADRAO = {
  nome: 'Felipe Ribeiro',
  linkedinUrl:
    'https://www.linkedin.com/in/felipe-ribeiro-079966315?utm_source=share_via&utm_content=profile&utm_medium=member_ios',
} as const;

export interface DadosUFExportacao {
  cidades: Serie[];
  ultimosCincoAnos: Serie[];
  todosAnos: Serie[];
}

export interface BuscaMunicipioExportacao {
  nome1: string;
  nome2?: string;
  dados1: Serie[];
  dados2?: Serie[];
}

export interface DadosExportacaoSegmento {
  versao: 1;
  geradoEm: string;
  slug: string;
  titulo: string;
  plural: string;
  segmentoCadastur?: string;
  anoRanking: number;
  ufInicial: string;
  estadoComparativo1?: string;
  estadoComparativo2?: string;
  evolucao: Serie[];
  rankingCompleto: RankingUF[];
  rankingEstados: RankingUF[];
  dadosPorUF: Record<string, DadosUFExportacao>;
  buscaMunicipio?: BuscaMunicipioExportacao | null;
  rms?: {
    serie: PontoLinhaDoTempo[];
  } | null;
  autor?: {
    nome: string;
    linkedinUrl: string;
  };
}

function escaparHtml(valor: string): string {
  return valor
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function serializarJsonSeguro(dados: unknown): string {
  return JSON.stringify(dados, null, 2)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026');
}

function formatarDataPtBr(iso: string): string {
  const data = new Date(iso);
  if (Number.isNaN(data.getTime())) return iso;
  return new Intl.DateTimeFormat('pt-BR', {
    dateStyle: 'short',
    timeStyle: 'short',
  }).format(data);
}

/**
 * Gera um documento HTML autocontido com os dados JSON do segmento embutidos
 * e gráficos SVG interativos renderizados no navegador sem depender de backend,
 * sem header/footer do site e com assinatura + LinkedIn do autor ao final.
 */
export function gerarHtmlSegmento(entrada: DadosExportacaoSegmento): string {
  const autor = entrada.autor ?? AUTOR_PADRAO;
  const payload: DadosExportacaoSegmento = {
    ...entrada,
    versao: 1,
    autor,
  };

  const tituloEscapado = escaparHtml(payload.titulo);
  const segmentoBadge = payload.segmentoCadastur ? escaparHtml(payload.segmentoCadastur) : '';
  const dataFormatada = escaparHtml(formatarDataPtBr(payload.geradoEm));
  const autorNome = escaparHtml(autor.nome);
  const autorLinkedin = escaparHtml(autor.linkedinUrl);

  const constantesRegioesJson = serializarJsonSeguro({
    MAPA_REGIOES,
    NOMES_UF,
    ORDEM_REGIOES,
  });
  const dadosJson = serializarJsonSeguro(payload);

  return `<!doctype html>
<html lang="pt-BR">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${tituloEscapado}</title>
    <style>
      :root {
        --bg: #f9fafb;
        --surface: #ffffff;
        --surface-muted: #fafafa;
        --border: #e5e7eb;
        --border-soft: rgba(0, 0, 0, 0.06);
        --text: #111827;
        --text-secondary: #4b5563;
        --text-muted: #6b7280;
        --blue: #2563eb;
        --blue-dark: #1013b9;
        --apple-blue: #0071e3;
        --green: #15803d;
        --green-soft: #f0fdf4;
        --radius-card: 20px;
        --radius-sm: 12px;
      }

      * { box-sizing: border-box; }

      body {
        margin: 0;
        background: var(--bg);
        color: var(--text);
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
        -webkit-font-smoothing: antialiased;
        line-height: 1.5;
      }

      .container {
        max-width: 1320px;
        margin: 0 auto;
        padding: 24px 20px 40px;
      }

      .page-top {
        display: flex;
        flex-wrap: wrap;
        align-items: flex-end;
        justify-content: space-between;
        gap: 16px;
        padding-bottom: 16px;
        border-bottom: 2px solid #052e16;
      }

      .page-top h1 {
        margin: 0;
        font-size: 1.65rem;
        font-weight: 700;
        letter-spacing: -0.02em;
        color: var(--text);
      }

      .meta-row {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 10px;
        margin-top: 8px;
        font-size: 0.85rem;
        color: var(--text-secondary);
      }

      .badge {
        display: inline-flex;
        align-items: center;
        padding: 3px 10px;
        border-radius: 999px;
        background: var(--green-soft);
        color: var(--green);
        font-weight: 600;
        font-size: 0.78rem;
        border: 1px solid #bbf7d0;
      }

      .actions-bar {
        display: flex;
        align-items: center;
        gap: 10px;
      }

      .btn {
        appearance: none;
        border: 1px solid var(--border);
        background: var(--surface);
        color: var(--text);
        padding: 9px 14px;
        border-radius: 10px;
        font-size: 0.85rem;
        font-weight: 600;
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        gap: 8px;
        transition: background-color 0.15s, border-color 0.15s, transform 0.1s;
      }

      .btn:hover {
        background: #f3f4f6;
        border-color: #d1d5db;
      }

      .btn:active { transform: scale(0.98); }

      .btn-primary {
        background: var(--apple-blue);
        color: #fff;
        border-color: var(--apple-blue);
      }

      .btn-primary:hover {
        background: #005bb5;
        border-color: #005bb5;
      }

      .grid-2 {
        display: grid;
        grid-template-columns: 1fr;
        gap: 24px;
        margin-top: 24px;
      }

      .grid-12 {
        display: grid;
        grid-template-columns: 1fr;
        gap: 24px;
        margin-top: 24px;
      }

      @media (min-width: 1024px) {
        .grid-2 { grid-template-columns: repeat(2, minmax(0, 1fr)); }
        .grid-12 { grid-template-columns: 4fr 8fr; }
      }

      .card {
        background: var(--surface);
        border: 1px solid var(--border);
        border-radius: 16px;
        padding: 20px;
        box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
      }

      .card-apple {
        background: var(--surface);
        border: 1px solid var(--border-soft);
        border-radius: 24px;
        padding: 28px;
        box-shadow: 0 2px 12px rgba(0, 0, 0, 0.03);
      }

      .card-title {
        margin: 0 0 14px;
        font-size: 1rem;
        font-weight: 600;
        text-align: center;
        color: #1f2937;
      }

      .card-title-left {
        margin: 0 0 6px;
        font-size: 1.05rem;
        font-weight: 600;
        color: #171717;
        letter-spacing: -0.01em;
      }

      .card-subtitle {
        margin: 0 0 16px;
        font-size: 0.85rem;
        color: var(--text-secondary);
      }

      .summary-list {
        display: flex;
        flex-direction: column;
        gap: 16px;
        height: 100%;
      }

      .summary-card {
        flex: 1;
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        background: var(--surface);
        border: 1px solid var(--border-soft);
        border-radius: 22px;
        padding: 22px;
        box-shadow: 0 2px 10px rgba(0, 0, 0, 0.04);
      }

      .summary-card h3 {
        margin: 0;
        font-size: 0.94rem;
        font-weight: 600;
        color: #6b7280;
      }

      .summary-card .sub {
        margin: 2px 0 0;
        font-size: 0.8rem;
        color: #9ca3af;
        font-weight: 500;
      }

      .summary-card .pct {
        margin-top: 18px;
        font-size: 2rem;
        font-weight: 700;
        letter-spacing: -0.04em;
        line-height: 1.05;
        color: var(--text);
      }

      .summary-card .desc {
        margin: 6px 0 0;
        font-size: 0.82rem;
        color: #6b7280;
        font-weight: 500;
      }

      .estado-panel {
        margin-top: 32px;
        background: var(--surface);
        border: 1px solid var(--border-soft);
        border-radius: 24px;
        overflow: hidden;
      }

      .estado-header {
        background: var(--surface-muted);
        border-bottom: 1px solid var(--border-soft);
        padding: 24px 28px;
      }

      .estado-header h2 {
        margin: 0;
        font-size: 1.25rem;
        font-weight: 600;
        letter-spacing: -0.01em;
      }

      .estado-header p {
        margin: 4px 0 0;
        font-size: 0.88rem;
        color: var(--text-secondary);
      }

      .uf-groups {
        margin-top: 18px;
        display: flex;
        flex-direction: column;
        gap: 10px;
      }

      .uf-group-row {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 8px;
      }

      .uf-region-label {
        width: 96px;
        font-size: 0.78rem;
        font-weight: 600;
        color: var(--text-muted);
      }

      .uf-pills {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
      }

      .uf-pill {
        border: 1px solid var(--border);
        background: var(--surface);
        color: #374151;
        border-radius: 999px;
        padding: 4px 11px;
        font-size: 0.78rem;
        font-weight: 600;
        cursor: pointer;
        transition: all 0.15s;
      }

      .uf-pill:hover:not(:disabled) {
        border-color: var(--apple-blue);
        color: var(--apple-blue);
      }

      .uf-pill.active {
        background: var(--apple-blue);
        border-color: var(--apple-blue);
        color: #fff;
      }

      .uf-pill:disabled {
        opacity: 0.35;
        cursor: not-allowed;
      }

      .estado-body {
        padding: 24px 28px 28px;
      }

      .estado-top {
        display: flex;
        flex-wrap: wrap;
        justify-content: space-between;
        align-items: flex-end;
        gap: 20px;
        margin-bottom: 24px;
      }

      .estado-top h3 {
        margin: 0;
        font-size: 1.85rem;
        font-weight: 600;
        letter-spacing: -0.02em;
      }

      .estado-top .regiao-sub {
        margin: 2px 0 0;
        font-size: 0.88rem;
        color: var(--text-secondary);
      }

      .kpis {
        display: flex;
        flex-wrap: wrap;
        gap: 28px;
      }

      .kpi-val {
        font-size: 1.5rem;
        font-weight: 600;
        font-variant-numeric: tabular-nums;
        letter-spacing: -0.02em;
      }

      .kpi-lbl {
        font-size: 0.76rem;
        color: var(--text-secondary);
      }

      .tile {
        border: 1px solid var(--border-soft);
        border-radius: 16px;
        background: var(--surface);
        padding: 20px;
      }

      .part-bar {
        display: flex;
        height: 8px;
        gap: 2px;
        border-radius: 999px;
        overflow: hidden;
        margin-top: 10px;
      }

      .part-legend {
        display: flex;
        flex-wrap: wrap;
        gap: 6px 16px;
        list-style: none;
        padding: 0;
        margin: 10px 0 0;
        font-size: 0.78rem;
        color: var(--text-secondary);
      }

      .part-legend .active-uf {
        font-weight: 700;
        color: #0062c4;
      }

      table.ranking-table {
        width: 100%;
        border-collapse: collapse;
        font-size: 0.88rem;
      }

      table.ranking-table thead {
        background: #eff6ff;
        color: #172554;
        text-transform: uppercase;
        font-size: 0.74rem;
      }

      table.ranking-table th,
      table.ranking-table td {
        padding: 11px 14px;
        border-bottom: 1px solid #f3f4f6;
      }

      table.ranking-table th:last-child,
      table.ranking-table td:last-child {
        text-align: right;
      }

      table.ranking-table td:last-child {
        font-weight: 700;
        font-variant-numeric: tabular-nums;
      }

      .select-row {
        display: flex;
        flex-wrap: wrap;
        gap: 16px;
        align-items: flex-end;
        margin-bottom: 20px;
      }

      .select-group {
        flex: 1;
        min-width: 200px;
      }

      .select-group label {
        display: block;
        font-size: 0.82rem;
        font-weight: 600;
        color: #374151;
        margin-bottom: 6px;
      }

      .select-group select {
        width: 100%;
        padding: 9px 12px;
        border-radius: 10px;
        border: 1px solid #d1d5db;
        background: #fff;
        font-size: 0.9rem;
        color: var(--text);
      }

      .chart-box {
        width: 100%;
        position: relative;
      }

      .empty-box {
        display: flex;
        align-items: center;
        justify-content: center;
        min-height: 220px;
        border: 1px dashed #d1d5db;
        border-radius: 12px;
        background: #f9fafb;
        color: var(--text-muted);
        font-size: 0.88rem;
        text-align: center;
        padding: 16px;
      }

      .donut-wrap {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: center;
        gap: 24px;
        min-height: 320px;
      }

      .donut-legend {
        list-style: none;
        padding: 0;
        margin: 0;
        display: flex;
        flex-direction: column;
        gap: 12px;
      }

      .donut-legend li {
        display: flex;
        align-items: center;
        gap: 10px;
        font-size: 0.9rem;
        color: #374151;
        font-weight: 500;
      }

      .dot {
        width: 10px;
        height: 10px;
        border-radius: 999px;
        flex-shrink: 0;
      }

      .rms-legend {
        display: flex;
        flex-wrap: wrap;
        justify-content: center;
        gap: 8px 16px;
        margin-top: 12px;
        font-size: 0.8rem;
        color: #374151;
      }

      .rms-legend-item {
        display: inline-flex;
        align-items: center;
        gap: 6px;
      }

      .tooltip-flutuante {
        position: fixed;
        pointer-events: none;
        z-index: 1000;
        background: rgba(255, 255, 255, 0.96);
        backdrop-filter: blur(8px);
        border: 1px solid #e5e7eb;
        border-radius: 12px;
        padding: 8px 12px;
        box-shadow: 0 10px 25px rgba(0, 0, 0, 0.1);
        font-size: 0.82rem;
        color: var(--text);
        display: none;
        max-width: 280px;
      }

      .autor-rodape {
        margin-top: 40px;
        padding: 20px 24px;
        background: var(--surface);
        border: 1px solid var(--border);
        border-radius: 16px;
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
      }

      .autor-nome {
        font-size: 0.95rem;
        color: var(--text);
      }

      .autor-nome span {
        color: var(--text-muted);
        font-weight: 500;
        margin-right: 6px;
      }

      .linkedin-link {
        display: inline-flex;
        align-items: center;
        gap: 8px;
        padding: 8px 14px;
        border-radius: 10px;
        background: #0a66c2;
        color: #ffffff;
        text-decoration: none;
        font-size: 0.86rem;
        font-weight: 600;
        transition: background-color 0.15s;
      }

      .linkedin-link:hover {
        background: #004182;
      }

      @media print {
        body { background: #fff; }
        .actions-bar { display: none; }
      }
    </style>
  </head>
  <body>
    <main class="container">
      <div class="page-top">
        <div>
          <h1>${tituloEscapado}</h1>
          <div class="meta-row">
            ${segmentoBadge ? `<span class="badge">${segmentoBadge}</span>` : ''}
            <span>Relatório exportado em ${dataFormatada}</span>
          </div>
        </div>
        <div class="actions-bar">
          <button type="button" id="btn-baixar-json" class="btn btn-primary">
            Baixar JSON
          </button>
        </div>
      </div>

      <section class="grid-2" aria-label="Evolução e Ranking por UF">
        <div class="card">
          <h2 class="card-title">Evolução histórica (geral)</h2>
          <div id="grafico-evolucao-geral" class="chart-box"></div>
        </div>
        <div class="card">
          <h2 class="card-title" id="titulo-ranking-uf">Ranking por UF</h2>
          <div id="grafico-ranking-uf" class="chart-box"></div>
        </div>
      </section>

      <section class="grid-12" aria-label="Resumo e Distribuição por Região">
        <div id="cards-resumo" class="summary-list"></div>
        <div class="card-apple">
          <h2 class="card-title-left">Distribuição por Região</h2>
          <div id="grafico-regioes" class="chart-box"></div>
        </div>
      </section>

      <section class="estado-panel" aria-label="Panorama por estado">
        <div class="estado-header">
          <h2>Panorama por estado</h2>
          <p>Escolha um estado para ver a distribuição por município, o ranking e o histórico.</p>
          <div id="seletor-uf" class="uf-groups"></div>
        </div>
        <div class="estado-body">
          <div class="estado-top">
            <div>
              <h3 id="estado-nome"></h3>
              <p id="estado-regiao" class="regiao-sub"></p>
            </div>
            <div id="estado-kpis" class="kpis"></div>
          </div>

          <div class="grid-2" style="margin-top: 0;">
            <div class="tile">
              <h4 class="card-title-left">Municípios com mais registros</h4>
              <p id="estado-top-sub" class="card-subtitle"></p>
              <div id="grafico-top-municipios" class="chart-box"></div>
              <div id="participacao-regiao" style="margin-top: 20px; padding-top: 16px; border-top: 1px solid rgba(0,0,0,0.06);"></div>
            </div>
            <div class="tile">
              <h4 id="tabela-titulo" class="card-title-left" style="margin-bottom: 14px;">Ranking de Municípios</h4>
              <div style="overflow-x: auto;">
                <table class="ranking-table">
                  <thead>
                    <tr>
                      <th>Município</th>
                      <th>Total</th>
                    </tr>
                  </thead>
                  <tbody id="tabela-municipios-body"></tbody>
                </table>
              </div>
              <div id="tabela-carregar-mais-wrap" style="margin-top: 16px; text-align: center;"></div>
            </div>
          </div>

          <div class="grid-2">
            <div class="tile">
              <h4 id="titulo-estados-regiao" class="card-title-left" style="margin-bottom: 12px;">Estados da região</h4>
              <div id="grafico-estados-regiao" class="chart-box"></div>
            </div>
            <div class="tile">
              <h4 id="titulo-cinco-anos" class="card-title-left" style="margin-bottom: 12px;">Últimos cinco anos</h4>
              <div id="grafico-cinco-anos" class="chart-box"></div>
            </div>
          </div>
        </div>
      </section>

      <section id="secao-comparativo" class="card" style="margin-top: 28px;" aria-label="Comparativo histórico entre estados">
        <h2 class="card-title">Comparativo histórico entre estados</h2>
        <div class="select-row">
          <div class="select-group">
            <label for="select-estado-1">Localidade principal</label>
            <select id="select-estado-1"></select>
          </div>
          <div class="select-group">
            <label for="select-estado-2">Comparar com (opcional)</label>
            <select id="select-estado-2"></select>
          </div>
        </div>
        <div id="grafico-comparativo-estados" class="chart-box"></div>
      </section>

      <section id="secao-municipio" class="card" style="margin-top: 28px; display: none;" aria-label="Evolução histórica por município">
        <h2 id="titulo-municipio" class="card-title">Evolução histórica por município</h2>
        <div id="grafico-municipio" class="chart-box"></div>
      </section>

      <section id="secao-rms" class="card" style="margin-top: 28px; display: none;" aria-label="Região Metropolitana de Sorocaba">
        <h2 id="titulo-rms" class="card-title"></h2>
        <div id="grafico-rms" class="chart-box"></div>
        <div id="legenda-rms" class="rms-legend"></div>
        <p id="nota-rms" style="margin: 10px 0 0; text-align: center; font-size: 0.85rem; color: var(--text-secondary);"></p>
      </section>

      <section class="autor-rodape" aria-label="Autor">
        <div class="autor-nome">
          <span>Desenvolvido por</span>
          <strong>${autorNome}</strong>
        </div>
        <a class="linkedin-link" href="${autorLinkedin}" target="_blank" rel="noopener noreferrer">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z"/>
          </svg>
          LinkedIn
        </a>
      </section>
    </main>

    <div id="tooltip" class="tooltip-flutuante" role="status" aria-live="polite"></div>

    <script id="regioes-constantes" type="application/json">${constantesRegioesJson}</script>
    <script id="dados-segmento-json" type="application/json">${dadosJson}</script>

    <script>
      (function () {
        const SVG_NS = 'http://www.w3.org/2000/svg';
        const fmtInt = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 0 });
        const fmtPct = new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
        const fmtSinal = new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2, signDisplay: 'exceptZero' });
        const CORES_REGIAO = ['#007AFF', '#34C759', '#FF9500', '#AF52DE', '#FF3B30'];
        const CORES_RMS = ['#1013b9', '#e11d48', '#059669', '#d97706', '#7c3aed', '#0891b2', '#475569', '#db2777', '#0d9488', '#ea580c'];

        const regioesConst = JSON.parse(document.getElementById('regioes-constantes').textContent);
        const dados = JSON.parse(document.getElementById('dados-segmento-json').textContent);

        const MAPA_REGIOES = regioesConst.MAPA_REGIOES;
        const NOMES_UF = regioesConst.NOMES_UF;
        const ORDEM_REGIOES = regioesConst.ORDEM_REGIOES;

        const tooltipEl = document.getElementById('tooltip');
        function mostrarTooltip(evt, linhas) {
          tooltipEl.innerHTML = '';
          linhas.forEach(function (l, idx) {
            const p = document.createElement('div');
            p.textContent = l;
            if (idx === 0) p.style.fontWeight = '700';
            else p.style.color = '#4b5563';
            tooltipEl.appendChild(p);
          });
          tooltipEl.style.display = 'block';
          const x = Math.min(window.innerWidth - 260, evt.clientX + 14);
          const y = Math.min(window.innerHeight - 90, evt.clientY + 14);
          tooltipEl.style.left = Math.max(8, x) + 'px';
          tooltipEl.style.top = Math.max(8, y) + 'px';
        }
        function esconderTooltip() {
          tooltipEl.style.display = 'none';
        }

        function elSvg(tag, attrs, parent) {
          const node = document.createElementNS(SVG_NS, tag);
          if (attrs) {
            Object.keys(attrs).forEach(function (k) {
              node.setAttribute(k, String(attrs[k]));
            });
          }
          if (parent) parent.appendChild(node);
          return node;
        }

        function renderVazio(container, texto) {
          container.innerHTML = '';
          const div = document.createElement('div');
          div.className = 'empty-box';
          div.textContent = texto;
          container.appendChild(div);
        }

        function desenharGraficoLinha(container, seriesList, options) {
          const opts = options || {};
          const altura = opts.altura || 340;
          const largura = 720;
          const pad = { top: 24, right: 28, bottom: 38, left: 64 };
          const w = largura - pad.left - pad.right;
          const h = altura - pad.top - pad.bottom;

          const pontosPorAno = new Map();
          seriesList.forEach(function (s) {
            (s.dados || []).forEach(function (item) {
              const ano = Number(item.ano);
              const val = Number(item.total);
              if (!Number.isFinite(ano) || !Number.isFinite(val)) return;
              if (!pontosPorAno.has(ano)) pontosPorAno.set(ano, {});
              pontosPorAno.get(ano)[s.nome] = val;
            });
          });

          const anos = Array.from(pontosPorAno.keys()).sort(function (a, b) { return a - b; });
          if (anos.length === 0) {
            renderVazio(container, opts.vazioTexto || 'Nenhum dado disponível.');
            return;
          }

          let maxVal = 0;
          anos.forEach(function (a) {
            const obj = pontosPorAno.get(a);
            seriesList.forEach(function (s) {
              const v = obj[s.nome];
              if (typeof v === 'number' && v > maxVal) maxVal = v;
            });
          });
          if (maxVal === 0) maxVal = 1;

          container.innerHTML = '';
          const svg = elSvg('svg', {
            viewBox: '0 0 ' + largura + ' ' + altura,
            style: 'width:100%;height:auto;display:block;'
          }, container);

          const ticksY = 5;
          for (let i = 0; i <= ticksY; i++) {
            const ratio = i / ticksY;
            const y = pad.top + h - ratio * h;
            const val = Math.round(ratio * maxVal);
            elSvg('line', {
              x1: pad.left, y1: y, x2: pad.left + w, y2: y,
              stroke: '#e5e7eb', 'stroke-dasharray': i === 0 ? 'none' : '3 3'
            }, svg);
            const txt = elSvg('text', {
              x: pad.left - 10, y: y + 4,
              'text-anchor': 'end', 'font-size': '11', fill: '#6b7280'
            }, svg);
            txt.textContent = fmtInt.format(val);
          }

          const passoX = anos.length > 1 ? w / (anos.length - 1) : w / 2;
          const passoLabel = Math.max(1, Math.ceil(anos.length / 10));
          anos.forEach(function (ano, idx) {
            const x = anos.length > 1 ? pad.left + idx * passoX : pad.left + w / 2;
            if (idx % passoLabel === 0 || idx === anos.length - 1) {
              const txt = elSvg('text', {
                x: x, y: pad.top + h + 22,
                'text-anchor': 'middle', 'font-size': '11', fill: '#6b7280'
              }, svg);
              txt.textContent = String(ano);
            }
          });

          seriesList.forEach(function (serie) {
            const coords = [];
            anos.forEach(function (ano, idx) {
              const val = pontosPorAno.get(ano)[serie.nome];
              if (typeof val !== 'number') return;
              const x = anos.length > 1 ? pad.left + idx * passoX : pad.left + w / 2;
              const y = pad.top + h - (val / maxVal) * h;
              coords.push({ x: x, y: y, ano: ano, val: val });
            });
            if (coords.length === 0) return;

            if (coords.length > 1) {
              const d = coords.map(function (c, i) {
                return (i === 0 ? 'M ' : ' L ') + c.x.toFixed(1) + ' ' + c.y.toFixed(1);
              }).join('');
              elSvg('path', {
                d: d, fill: 'none', stroke: serie.cor,
                'stroke-width': serie.largura || 2.8,
                'stroke-linecap': 'round', 'stroke-linejoin': 'round'
              }, svg);
            }

            coords.forEach(function (c) {
              const dot = elSvg('circle', {
                cx: c.x, cy: c.y, r: 4.5,
                fill: serie.cor, stroke: '#ffffff', 'stroke-width': 1.5,
                style: 'cursor:pointer;'
              }, svg);
              dot.addEventListener('mousemove', function (evt) {
                const label = serie.rotulo ? serie.rotulo + ' (' + c.ano + ')' : String(c.ano);
                mostrarTooltip(evt, [label, fmtInt.format(c.val) + ' registros']);
              });
              dot.addEventListener('mouseleave', esconderTooltip);
            });
          });
        }

        function desenharBarrasHorizontais(container, itens, options) {
          const opts = options || {};
          if (!itens || itens.length === 0) {
            renderVazio(container, opts.vazioTexto || 'Nenhum dado disponível.');
            return;
          }

          const rowH = opts.rowH || 30;
          const pad = { top: 8, right: 64, bottom: 16, left: opts.labelWidth || 110 };
          const largura = 660;
          const altura = Math.max(200, itens.length * rowH + pad.top + pad.bottom);
          const w = largura - pad.left - pad.right;
          const maxVal = Math.max.apply(null, itens.map(function (i) { return Number(i.valor) || 0; })) || 1;

          container.innerHTML = '';
          const svg = elSvg('svg', {
            viewBox: '0 0 ' + largura + ' ' + altura,
            style: 'width:100%;height:auto;display:block;'
          }, container);

          itens.forEach(function (item, idx) {
            const val = Number(item.valor) || 0;
            const y = pad.top + idx * rowH;
            const barH = Math.min(18, rowH - 10);
            const barY = y + (rowH - barH) / 2;
            const barW = Math.max(2, (val / maxVal) * w);

            const nomeCurto = String(item.label).length > 18
              ? String(item.label).slice(0, 17) + '…'
              : String(item.label);

            const lbl = elSvg('text', {
              x: pad.left - 8, y: barY + barH / 2 + 4,
              'text-anchor': 'end', 'font-size': '12', fill: '#374151'
            }, svg);
            lbl.textContent = nomeCurto;

            const rect = elSvg('rect', {
              x: pad.left, y: barY, width: barW, height: barH,
              rx: 5, ry: 5, fill: opts.cor || '#1013b9',
              style: 'cursor:pointer;'
            }, svg);

            rect.addEventListener('mousemove', function (evt) {
              const extra = item.extra ? ' (' + item.extra + ')' : '';
              mostrarTooltip(evt, [String(item.label), fmtInt.format(val) + extra]);
            });
            rect.addEventListener('mouseleave', esconderTooltip);

            const valTxt = elSvg('text', {
              x: pad.left + barW + 8, y: barY + barH / 2 + 4,
              'font-size': '12', 'font-weight': '600', fill: '#111827'
            }, svg);
            valTxt.textContent = fmtInt.format(val);
          });
        }

        function desenharDonutRegioes(container, rankingCompleto) {
          const totais = {};
          (rankingCompleto || []).forEach(function (item) {
            const reg = MAPA_REGIOES[item.uf] || 'Desconhecida';
            totais[reg] = (totais[reg] || 0) + (Number(item.total) || 0);
          });

          const totalGeral = Object.values(totais).reduce(function (a, b) { return a + b; }, 0);
          const fatias = Object.entries(totais)
            .sort(function (a, b) { return b[1] - a[1]; })
            .map(function (par, idx) {
              return {
                nome: par[0],
                valor: par[1],
                pct: totalGeral ? (par[1] / totalGeral) * 100 : 0,
                cor: CORES_REGIAO[idx % CORES_REGIAO.length],
              };
            });

          if (fatias.length === 0 || totalGeral === 0) {
            renderVazio(container, 'Sem dados suficientes.');
            return;
          }

          container.innerHTML = '';
          const wrap = document.createElement('div');
          wrap.className = 'donut-wrap';
          container.appendChild(wrap);

          const size = 280;
          const cx = size / 2;
          const cy = size / 2;
          const rOuter = 120;
          const rInner = 84;
          const svg = elSvg('svg', { width: size, height: size, viewBox: '0 0 ' + size + ' ' + size }, wrap);

          let anguloAtual = -Math.PI / 2;
          fatias.forEach(function (f) {
            const anguloFatia = (f.valor / totalGeral) * Math.PI * 2;
            const a1 = anguloAtual;
            const a2 = anguloAtual + anguloFatia;
            anguloAtual = a2;

            if (anguloFatia >= Math.PI * 2 - 0.001) {
              const c = elSvg('circle', {
                cx: cx, cy: cy, r: (rOuter + rInner) / 2,
                fill: 'none', stroke: f.cor, 'stroke-width': rOuter - rInner
              }, svg);
              c.addEventListener('mousemove', function (evt) {
                mostrarTooltip(evt, [f.nome, fmtInt.format(f.valor) + ' (' + fmtPct.format(f.pct) + '%)']);
              });
              c.addEventListener('mouseleave', esconderTooltip);
              return;
            }

            const largeArc = anguloFatia > Math.PI ? 1 : 0;
            const x1o = cx + rOuter * Math.cos(a1);
            const y1o = cy + rOuter * Math.sin(a1);
            const x2o = cx + rOuter * Math.cos(a2);
            const y2o = cy + rOuter * Math.sin(a2);
            const x1i = cx + rInner * Math.cos(a2);
            const y1i = cy + rInner * Math.sin(a2);
            const x2i = cx + rInner * Math.cos(a1);
            const y2i = cy + rInner * Math.sin(a1);

            const pathData = [
              'M', x1o.toFixed(2), y1o.toFixed(2),
              'A', rOuter, rOuter, 0, largeArc, 1, x2o.toFixed(2), y2o.toFixed(2),
              'L', x1i.toFixed(2), y1i.toFixed(2),
              'A', rInner, rInner, 0, largeArc, 0, x2i.toFixed(2), y2i.toFixed(2),
              'Z'
            ].join(' ');

            const path = elSvg('path', {
              d: pathData, fill: f.cor, stroke: '#ffffff', 'stroke-width': 3,
              style: 'cursor:pointer;transition:opacity 0.2s;'
            }, svg);

            path.addEventListener('mousemove', function (evt) {
              mostrarTooltip(evt, [f.nome, fmtInt.format(f.valor) + ' (' + fmtPct.format(f.pct) + '%)']);
            });
            path.addEventListener('mouseleave', esconderTooltip);
          });

          const ul = document.createElement('ul');
          ul.className = 'donut-legend';
          fatias.forEach(function (f) {
            const li = document.createElement('li');
            const dot = document.createElement('span');
            dot.className = 'dot';
            dot.style.backgroundColor = f.cor;
            const txt = document.createElement('span');
            txt.textContent = f.nome + ' — ' + fmtPct.format(f.pct) + '%';
            li.appendChild(dot);
            li.appendChild(txt);
            ul.appendChild(li);
          });
          wrap.appendChild(ul);
        }

        function renderCardsResumo() {
          const el = document.getElementById('cards-resumo');
          el.innerHTML = '';

          const cards = [];
          const evo = (dados.evolucao || []).slice().sort(function (a, b) { return a.ano - b.ano; });
          if (evo.length >= 2) {
            const ult = evo[evo.length - 1];
            const pen = evo[evo.length - 2];
            if (pen.total) {
              const pct = ((ult.total - pen.total) / pen.total) * 100;
              cards.push({
                titulo: 'Crescimento anual',
                sub: '(' + ult.ano + ' x ' + pen.ano + ')',
                pct: fmtSinal.format(pct) + '%',
                desc: 'De ' + fmtInt.format(pen.total) + ' para ' + fmtInt.format(ult.total) + ' em ' + ult.ano + '.'
              });
            }
          }

          const top14 = (dados.rankingCompleto || []).slice(0, 14).slice().sort(function (a, b) { return b.total - a.total; });
          if (top14.length >= 2) {
            const maior = top14[0];
            const menor = top14[top14.length - 1];
            if (menor.total) {
              const dif = maior.total - menor.total;
              const pct = (dif / menor.total) * 100;
              cards.push({
                titulo: 'Maior x menor',
                sub: '(' + maior.uf + ' x ' + menor.uf + ')',
                pct: fmtSinal.format(pct) + '%',
                desc: maior.uf + ' tem ' + fmtInt.format(dif) + ' ' + dados.plural + ' a mais que ' + menor.uf + '.'
              });
            }
            const seg = top14[1];
            if (seg.total) {
              const dif12 = maior.total - seg.total;
              const pct12 = (dif12 / seg.total) * 100;
              cards.push({
                titulo: '1º x 2º colocado',
                sub: '(' + maior.uf + ' x ' + seg.uf + ')',
                pct: fmtSinal.format(pct12) + '%',
                desc: maior.uf + ' lidera com ' + fmtInt.format(dif12) + ' ' + dados.plural + ' a mais que ' + seg.uf + '.'
              });
            }
          }

          cards.forEach(function (c) {
            const art = document.createElement('article');
            art.className = 'summary-card';
            const h3 = document.createElement('h3');
            h3.textContent = c.titulo;
            const sub = document.createElement('p');
            sub.className = 'sub';
            sub.textContent = c.sub;
            const pct = document.createElement('div');
            pct.className = 'pct';
            pct.textContent = c.pct;
            const desc = document.createElement('p');
            desc.className = 'desc';
            desc.textContent = c.desc;
            art.appendChild(h3);
            art.appendChild(sub);
            art.appendChild(pct);
            art.appendChild(desc);
            el.appendChild(art);
          });
        }

        // Panorama geral
        document.getElementById('titulo-ranking-uf').textContent = 'Ranking por UF (' + dados.anoRanking + ')';
        desenharGraficoLinha(
          document.getElementById('grafico-evolucao-geral'),
          [{ nome: 'geral', rotulo: 'Geral', cor: '#2563eb', dados: dados.evolucao || [] }],
          { altura: 380 }
        );
        desenharBarrasHorizontais(
          document.getElementById('grafico-ranking-uf'),
          (dados.rankingCompleto || []).slice(0, 14).map(function (r) {
            return { label: r.uf, valor: r.total };
          }),
          { cor: '#1013b9', labelWidth: 55 }
        );
        renderCardsResumo();
        desenharDonutRegioes(document.getElementById('grafico-regioes'), dados.rankingCompleto || []);

        // Panorama por Estado
        const dadosPorUF = dados.dadosPorUF || {};
        const ufsDisponiveis = Object.keys(dadosPorUF);
        let ufAtiva = dadosPorUF[dados.ufInicial] ? dados.ufInicial : (ufsDisponiveis[0] || 'SP');
        let linhasVisiveisTabela = 10;

        function renderSeletorUF() {
          const cont = document.getElementById('seletor-uf');
          cont.innerHTML = '';
          ORDEM_REGIOES.forEach(function (regiao) {
            const row = document.createElement('div');
            row.className = 'uf-group-row';

            const lbl = document.createElement('span');
            lbl.className = 'uf-region-label';
            lbl.textContent = regiao;
            row.appendChild(lbl);

            const pills = document.createElement('div');
            pills.className = 'uf-pills';

            Object.keys(MAPA_REGIOES).filter(function (uf) {
              return MAPA_REGIOES[uf] === regiao;
            }).forEach(function (uf) {
              const btn = document.createElement('button');
              btn.type = 'button';
              btn.className = 'uf-pill' + (uf === ufAtiva ? ' active' : '');
              btn.textContent = uf;
              btn.disabled = !dadosPorUF[uf];
              if (btn.disabled) btn.title = 'Dados não incluídos nesta exportação';
              btn.addEventListener('click', function () {
                ufAtiva = uf;
                linhasVisiveisTabela = 10;
                renderSeletorUF();
                renderEstadoAtivo();
              });
              pills.appendChild(btn);
            });

            row.appendChild(pills);
            cont.appendChild(row);
          });
        }

        function renderTabelaMunicipios(cidades) {
          const tbody = document.getElementById('tabela-municipios-body');
          const wrapBtn = document.getElementById('tabela-carregar-mais-wrap');
          tbody.innerHTML = '';
          wrapBtn.innerHTML = '';

          if (!cidades || cidades.length === 0) {
            const tr = document.createElement('tr');
            const td = document.createElement('td');
            td.colSpan = 2;
            td.textContent = 'Nenhum município encontrado.';
            td.style.textAlign = 'center';
            td.style.color = '#6b7280';
            tr.appendChild(td);
            tbody.appendChild(tr);
            return;
          }

          cidades.slice(0, linhasVisiveisTabela).forEach(function (item) {
            const tr = document.createElement('tr');
            const tdMun = document.createElement('td');
            tdMun.textContent = item.municipio;
            const tdTot = document.createElement('td');
            tdTot.textContent = fmtInt.format(Number(item.total) || 0);
            tr.appendChild(tdMun);
            tr.appendChild(tdTot);
            tbody.appendChild(tr);
          });

          if (linhasVisiveisTabela < cidades.length) {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'btn btn-primary';
            btn.textContent = 'Carregar mais municípios';
            btn.addEventListener('click', function () {
              linhasVisiveisTabela += 15;
              renderTabelaMunicipios(cidades);
            });
            wrapBtn.appendChild(btn);
          }
        }

        function renderEstadoAtivo() {
          const infoUF = dadosPorUF[ufAtiva] || { cidades: [], ultimosCincoAnos: [], todosAnos: [] };
          const regiao = MAPA_REGIOES[ufAtiva] || 'Desconhecida';
          const nome = NOMES_UF[ufAtiva] || ufAtiva;

          document.getElementById('estado-nome').textContent = nome;
          document.getElementById('estado-regiao').textContent = 'Região ' + regiao;
          document.getElementById('estado-top-sub').textContent = 'Os 10 maiores de ' + ufAtiva;
          document.getElementById('tabela-titulo').textContent = 'Ranking de Municípios - ' + ufAtiva;
          document.getElementById('titulo-estados-regiao').textContent = 'Estados da região ' + regiao;
          document.getElementById('titulo-cinco-anos').textContent = 'Últimos cinco anos em ' + ufAtiva;

          const estadosDaRegiao = (dados.rankingEstados || [])
            .map(function (e) { return { uf: e.uf, total: Number(e.total) || 0, regiao: MAPA_REGIOES[e.uf] || e.regiao }; })
            .filter(function (e) { return e.regiao === regiao; })
            .sort(function (a, b) { return b.total - a.total; });

          const cidades = infoUF.cidades || [];
          const achadoUF = estadosDaRegiao.find(function (e) { return e.uf === ufAtiva; });
          const totalUF = achadoUF ? achadoUF.total : cidades.reduce(function (s, c) { return s + (Number(c.total) || 0); }, 0);
          const totalRegiao = estadosDaRegiao.reduce(function (s, e) { return s + e.total; }, 0);
          const participacao = totalRegiao ? (totalUF / totalRegiao) * 100 : null;

          const kpisEl = document.getElementById('estado-kpis');
          kpisEl.innerHTML = '';
          [
            { rotulo: 'Total no estado', valor: totalUF ? fmtInt.format(totalUF) : '—' },
            { rotulo: 'Municípios', valor: cidades.length ? fmtInt.format(cidades.length) : '—' },
            { rotulo: 'Na região ' + regiao, valor: participacao !== null ? fmtPct.format(participacao) + '%' : '—' },
          ].forEach(function (kpi) {
            const box = document.createElement('div');
            const v = document.createElement('div');
            v.className = 'kpi-val';
            v.textContent = kpi.valor;
            const l = document.createElement('div');
            l.className = 'kpi-lbl';
            l.textContent = kpi.rotulo;
            box.appendChild(v);
            box.appendChild(l);
            kpisEl.appendChild(box);
          });

          const cidadesOrd = cidades.slice().sort(function (a, b) { return b.total - a.total; });
          const somaCidades = cidadesOrd.reduce(function (s, i) { return s + (Number(i.total) || 0); }, 0);
          desenharBarrasHorizontais(
            document.getElementById('grafico-top-municipios'),
            cidadesOrd.slice(0, 10).map(function (c) {
              const pct = somaCidades ? (c.total / somaCidades) * 100 : 0;
              return { label: c.municipio, valor: c.total, extra: fmtPct.format(pct) + '% do estado' };
            }),
            { cor: '#0071E3', labelWidth: 135, vazioTexto: 'Sem dados de municípios para ' + ufAtiva + '.' }
          );

          const partEl = document.getElementById('participacao-regiao');
          partEl.innerHTML = '';
          if (totalRegiao > 0) {
            const ativa = estadosDaRegiao.find(function (e) { return e.uf === ufAtiva; });
            const p = document.createElement('p');
            p.style.margin = '0';
            p.style.fontSize = '0.88rem';
            p.style.color = '#374151';
            if (ativa) {
              const pctAtiva = (ativa.total / totalRegiao) * 100;
              const strong = document.createElement('strong');
              strong.textContent = ufAtiva;
              p.appendChild(strong);
              p.appendChild(
                document.createTextNode(
                  ' concentra ' + fmtPct.format(pctAtiva) + '% do total da região ' + regiao + '.'
                )
              );
            } else {
              p.textContent = 'Participação dos estados na região ' + regiao + '.';
            }
            partEl.appendChild(p);

            const bar = document.createElement('div');
            bar.className = 'part-bar';
            estadosDaRegiao.forEach(function (e) {
              const seg = document.createElement('span');
              seg.style.flexGrow = String(e.total);
              seg.style.flexBasis = '0';
              seg.style.minWidth = '2px';
              seg.style.background = e.uf === ufAtiva ? '#0071E3' : '#d4d4d4';
              bar.appendChild(seg);
            });
            partEl.appendChild(bar);

            const ul = document.createElement('ul');
            ul.className = 'part-legend';
            estadosDaRegiao.forEach(function (e) {
              const li = document.createElement('li');
              if (e.uf === ufAtiva) li.className = 'active-uf';
              li.textContent = e.uf + ' ' + fmtPct.format((e.total / totalRegiao) * 100) + '%';
              ul.appendChild(li);
            });
            partEl.appendChild(ul);
          }

          renderTabelaMunicipios(cidadesOrd);

          desenharBarrasHorizontais(
            document.getElementById('grafico-estados-regiao'),
            estadosDaRegiao.map(function (e) { return { label: e.uf, valor: e.total }; }),
            { cor: '#1013b9', labelWidth: 55 }
          );

          desenharGraficoLinha(
            document.getElementById('grafico-cinco-anos'),
            [{ nome: ufAtiva, rotulo: ufAtiva, cor: '#2563eb', dados: infoUF.ultimosCincoAnos || [] }],
            { altura: 300, vazioTexto: 'Sem série histórica para ' + ufAtiva + '.' }
          );
        }

        renderSeletorUF();
        renderEstadoAtivo();

        // Comparativo entre estados
        const sel1 = document.getElementById('select-estado-1');
        const sel2 = document.getElementById('select-estado-2');
        const ufsComparaveis = Object.keys(dadosPorUF).filter(function (uf) {
          return (dadosPorUF[uf].todosAnos || []).length > 0;
        }).sort();

        function preencherSelect(selectEl, placeholder) {
          selectEl.innerHTML = '';
          const optVazio = document.createElement('option');
          optVazio.value = '';
          optVazio.textContent = placeholder;
          selectEl.appendChild(optVazio);
          ufsComparaveis.forEach(function (uf) {
            const opt = document.createElement('option');
            opt.value = uf;
            opt.textContent = uf + ' — ' + (NOMES_UF[uf] || uf);
            selectEl.appendChild(opt);
          });
        }

        preencherSelect(sel1, 'Selecione um estado...');
        preencherSelect(sel2, 'Nenhum (apenas principal)');

        if (dados.estadoComparativo1 && ufsComparaveis.includes(dados.estadoComparativo1)) {
          sel1.value = dados.estadoComparativo1;
        } else if (ufsComparaveis.includes(ufAtiva)) {
          sel1.value = ufAtiva;
        } else if (ufsComparaveis.length > 0) {
          sel1.value = ufsComparaveis[0];
        }
        if (dados.estadoComparativo2 && ufsComparaveis.includes(dados.estadoComparativo2)) {
          sel2.value = dados.estadoComparativo2;
        }

        function renderComparativo() {
          const e1 = sel1.value;
          const e2 = sel2.value;
          sel2.disabled = !e1;
          const cont = document.getElementById('grafico-comparativo-estados');
          if (!e1) {
            renderVazio(cont, 'Selecione uma localidade principal para visualizar o comparativo.');
            return;
          }
          const series = [
            { nome: e1, rotulo: e1, cor: '#3b82f6', dados: (dadosPorUF[e1] && dadosPorUF[e1].todosAnos) || [] }
          ];
          if (e2 && dadosPorUF[e2]) {
            series.push({ nome: e2, rotulo: e2, cor: '#10b981', dados: dadosPorUF[e2].todosAnos || [] });
          }
          desenharGraficoLinha(cont, series, { altura: 340 });
        }

        sel1.addEventListener('change', renderComparativo);
        sel2.addEventListener('change', renderComparativo);
        renderComparativo();

        // Busca por município (se incluída)
        if (dados.buscaMunicipio && (dados.buscaMunicipio.dados1 || []).length > 0) {
          const secMun = document.getElementById('secao-municipio');
          secMun.style.display = 'block';
          const bm = dados.buscaMunicipio;
          const tituloMun = bm.nome2 && (bm.dados2 || []).length > 0
            ? 'Evolução histórica por município (' + bm.nome1 + ' vs ' + bm.nome2 + ')'
            : 'Evolução histórica por município (' + bm.nome1 + ')';
          document.getElementById('titulo-municipio').textContent = tituloMun;
          const seriesMun = [{ nome: bm.nome1, rotulo: bm.nome1, cor: '#3b82f6', dados: bm.dados1 }];
          if (bm.nome2 && (bm.dados2 || []).length > 0) {
            seriesMun.push({ nome: bm.nome2, rotulo: bm.nome2, cor: '#10b981', dados: bm.dados2 });
          }
          desenharGraficoLinha(document.getElementById('grafico-municipio'), seriesMun, { altura: 340 });
        }

        // RMS
        if (dados.rms && Array.isArray(dados.rms.serie) && dados.rms.serie.length > 0) {
          const secRms = document.getElementById('secao-rms');
          secRms.style.display = 'block';
          document.getElementById('titulo-rms').textContent =
            'Evolução histórica de ' + dados.plural + ' por cidade (Região Metropolitana de Sorocaba)';

          const totaisCidades = {};
          dados.rms.serie.forEach(function (ponto) {
            Object.keys(ponto).forEach(function (chave) {
              if (chave === 'ano') return;
              totaisCidades[chave] = (totaisCidades[chave] || 0) + Number(ponto[chave] || 0);
            });
          });

          const topCidades = Object.entries(totaisCidades)
            .filter(function (par) { return par[1] > 0; })
            .sort(function (a, b) { return b[1] - a[1]; })
            .slice(0, 10)
            .map(function (par) { return par[0]; });

          const seriesRms = topCidades.map(function (cidade, idx) {
            return {
              nome: cidade,
              rotulo: cidade,
              cor: CORES_RMS[idx % CORES_RMS.length],
              largura: 2.2,
              dados: dados.rms.serie.map(function (ponto) {
                return { ano: ponto.ano, total: Number(ponto[cidade] || 0) };
              })
            };
          });

          desenharGraficoLinha(document.getElementById('grafico-rms'), seriesRms, { altura: 380 });

          const legendaRms = document.getElementById('legenda-rms');
          legendaRms.innerHTML = '';
          seriesRms.forEach(function (s) {
            const span = document.createElement('span');
            span.className = 'rms-legend-item';
            const dot = document.createElement('span');
            dot.className = 'dot';
            dot.style.backgroundColor = s.cor;
            const txt = document.createElement('span');
            txt.textContent = s.nome;
            span.appendChild(dot);
            span.appendChild(txt);
            legendaRms.appendChild(span);
          });
          document.getElementById('nota-rms').textContent =
            'Exibindo as ' + Math.min(10, topCidades.length) + ' cidades com maior total no período.';
        }

        // Botão de download do JSON embutido
        document.getElementById('btn-baixar-json').addEventListener('click', function () {
          const jsonTexto = JSON.stringify(dados, null, 2);
          const blob = new Blob([jsonTexto], { type: 'application/json;charset=utf-8' });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = (dados.slug || 'segmento') + '.json';
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
        });
      })();
    </script>
  </body>
</html>`;
}
