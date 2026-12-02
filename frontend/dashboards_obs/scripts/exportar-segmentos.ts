import { mkdir, readdir, readFile, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import {
  CATALOGO_SEGMENTOS,
  type DefinicaoSegmento,
} from '../src/constants/catalogoSegmentos.ts';
import { LISTA_UFS, regiaoDaUF, type UF } from '../src/constants/regioes.ts';
import {
  AUTOR_PADRAO,
  gerarHtmlSegmento,
  type DadosExportacaoSegmento,
  type DadosUFExportacao,
} from '../src/lib/exportadorSegmentoHtml.ts';
import type { PontoLinhaDoTempo } from '../src/types/rmsr.ts';
import type { RankingUF, Serie } from '../src/types/servicoPainel.ts';

interface OpcoesCli {
  apiUrl: string;
  outDir: string;
  fromJson?: string;
  segmentosFiltro: string[];
  ufsFiltro: UF[];
  salvarJson: boolean;
  ajuda: boolean;
}

const TAMANHO_LOTE_UFS = 6;

function parseArgs(argv: string[]): OpcoesCli {
  const opcoes: OpcoesCli = {
    apiUrl: (process.env.VITE_API_URL || 'http://localhost:3000').replace(/\/$/, ''),
    outDir: path.resolve(process.cwd(), 'exports', 'segmentos'),
    segmentosFiltro: [],
    ufsFiltro: [...LISTA_UFS],
    salvarJson: true,
    ajuda: false,
  };

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--help' || arg === '-h') {
      opcoes.ajuda = true;
    } else if (arg === '--api-url' && argv[i + 1]) {
      opcoes.apiUrl = argv[++i].replace(/\/$/, '');
    } else if (arg === '--out' && argv[i + 1]) {
      opcoes.outDir = path.resolve(process.cwd(), argv[++i]);
    } else if (arg === '--from-json' && argv[i + 1]) {
      opcoes.fromJson = path.resolve(process.cwd(), argv[++i]);
    } else if (arg === '--segmento' && argv[i + 1]) {
      opcoes.segmentosFiltro = argv[++i]
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
    } else if (arg === '--uf' && argv[i + 1]) {
      const candidatas = argv[++i]
        .split(',')
        .map((s) => s.trim().toUpperCase())
        .filter((s): s is UF => (LISTA_UFS as readonly string[]).includes(s));
      if (candidatas.length > 0) opcoes.ufsFiltro = candidatas;
    } else if (arg === '--sem-json') {
      opcoes.salvarJson = false;
    }
  }

  return opcoes;
}

function imprimirAjuda(): void {
  console.log(`
Exportador em lote de páginas de segmentos (HTML autocontido + JSON)

Uso:
  node scripts/exportar-segmentos.ts [opções]

Opções:
  --api-url <url>      URL base da API (padrão: VITE_API_URL ou http://localhost:3000)
  --out <pasta>        Pasta de saída dos arquivos (padrão: ./exports/segmentos)
  --from-json <path>   Gera os HTMLs a partir de um arquivo ou pasta de arquivos .json locais
  --segmento <slugs>   Slugs separados por vírgula para exportar apenas alguns segmentos
  --uf <ufs>           UFs separadas por vírgula (padrão: todas as 27 UFs)
  --sem-json           Salva apenas os arquivos .html (ainda com o JSON embutido dentro deles)
  -h, --help           Exibe esta ajuda
`);
}

async function fetchJson<T>(url: string): Promise<T> {
  const resposta = await fetch(url, {
    headers: { Accept: 'application/json' },
    signal: AbortSignal.timeout(15000),
  });
  if (!resposta.ok) {
    throw new Error(`HTTP ${resposta.status} ao buscar ${url}`);
  }
  return (await resposta.json()) as T;
}

async function coletarSegmentoDaApi(
  segmento: DefinicaoSegmento,
  apiUrl: string,
  ufs: UF[]
): Promise<DadosExportacaoSegmento> {
  const anoRanking = segmento.anoRanking ?? new Date().getFullYear();
  const base = `${apiUrl}${segmento.apiPrefix}`;

  const [evolucao, rankingCompleto, rankingEstados] = await Promise.all([
    fetchJson<Serie[]>(`${base}/evolucao-anual`),
    fetchJson<RankingUF[]>(`${base}/ranking-uf?ano=${encodeURIComponent(String(anoRanking))}`),
    fetchJson<RankingUF[]>(`${base}/ranking-uf`),
  ]);

  const dadosPorUF: Record<string, DadosUFExportacao> = {};

  for (let i = 0; i < ufs.length; i += TAMANHO_LOTE_UFS) {
    const lote = ufs.slice(i, i + TAMANHO_LOTE_UFS);
    const resultados = await Promise.allSettled(
      lote.map(async (uf) => {
        const [cidades, ultimosCincoAnos, todosAnos] = await Promise.all([
          fetchJson<Serie[]>(`${base}/ranking-municipio?uf=${encodeURIComponent(uf)}`),
          fetchJson<Serie[]>(`${base}/ultimos-cinco-anos?uf=${encodeURIComponent(uf)}`),
          fetchJson<Serie[]>(`${base}/evolucao-anual-uf?uf=${encodeURIComponent(uf)}`),
        ]);
        return { uf, cidades, ultimosCincoAnos, todosAnos };
      })
    );

    for (const res of resultados) {
      if (res.status === 'fulfilled') {
        dadosPorUF[res.value.uf] = {
          cidades: Array.isArray(res.value.cidades) ? res.value.cidades : [],
          ultimosCincoAnos: Array.isArray(res.value.ultimosCincoAnos)
            ? res.value.ultimosCincoAnos
            : [],
          todosAnos: Array.isArray(res.value.todosAnos) ? res.value.todosAnos : [],
        };
      }
    }
  }

  let rms: { serie: PontoLinhaDoTempo[] } | null = null;
  try {
    const respRms = await fetchJson<{ serie?: PontoLinhaDoTempo[] }>(
      `${base}/totais-rms-por-cidade?segmentos=${encodeURIComponent(segmento.segmentoCadastur)}`
    );
    if (respRms && Array.isArray(respRms.serie)) {
      rms = { serie: respRms.serie };
    }
  } catch {
    // Segue sem RMS caso o endpoint não retorne dados para esse segmento
  }

  const rankingEstadosComRegiao = (Array.isArray(rankingEstados) ? rankingEstados : []).map(
    (item) => ({
      ...item,
      regiao: item.regiao ?? regiaoDaUF(item.uf),
    })
  );

  return {
    versao: 1,
    geradoEm: new Date().toISOString(),
    slug: segmento.slug,
    titulo: segmento.titulo,
    plural: segmento.plural,
    segmentoCadastur: segmento.segmentoCadastur,
    anoRanking,
    ufInicial: ufs.includes('SP') ? 'SP' : ufs[0],
    evolucao: Array.isArray(evolucao) ? evolucao : [],
    rankingCompleto: Array.isArray(rankingCompleto) ? rankingCompleto : [],
    rankingEstados: rankingEstadosComRegiao,
    dadosPorUF,
    buscaMunicipio: null,
    rms,
    autor: { ...AUTOR_PADRAO },
  };
}

async function exportarAPartirDeJsonLocal(origem: string, outDir: string): Promise<void> {
  const info = await stat(origem);
  const arquivosJson = info.isDirectory()
    ? (await readdir(origem))
        .filter((f) => f.toLowerCase().endsWith('.json'))
        .map((f) => path.join(origem, f))
    : [origem];

  if (arquivosJson.length === 0) {
    throw new Error(`Nenhum arquivo .json encontrado em ${origem}`);
  }

  await mkdir(outDir, { recursive: true });

  for (const arquivo of arquivosJson) {
    const conteudo = await readFile(arquivo, 'utf8');
    const dados = JSON.parse(conteudo) as DadosExportacaoSegmento;
    const slug = dados.slug || path.basename(arquivo, path.extname(arquivo));
    const html = gerarHtmlSegmento({
      ...dados,
      slug,
      autor: dados.autor ?? { ...AUTOR_PADRAO },
    });
    const destinoHtml = path.join(outDir, `${slug}.html`);
    await writeFile(destinoHtml, html, 'utf8');
    console.log(`✔ Gerado ${destinoHtml}`);
  }
}

async function main(): Promise<void> {
  const opcoes = parseArgs(process.argv.slice(2));
  if (opcoes.ajuda) {
    imprimirAjuda();
    return;
  }

  if (opcoes.fromJson) {
    await exportarAPartirDeJsonLocal(opcoes.fromJson, opcoes.outDir);
    return;
  }

  const segmentos =
    opcoes.segmentosFiltro.length > 0
      ? CATALOGO_SEGMENTOS.filter((s) => opcoes.segmentosFiltro.includes(s.slug))
      : [...CATALOGO_SEGMENTOS];

  if (segmentos.length === 0) {
    throw new Error('Nenhum segmento corresponde ao filtro informado.');
  }

  await mkdir(opcoes.outDir, { recursive: true });
  console.log(`Exportando ${segmentos.length} segmento(s) de ${opcoes.apiUrl} para ${opcoes.outDir}...`);

  let falhas = 0;
  for (const segmento of segmentos) {
    try {
      const dados = await coletarSegmentoDaApi(segmento, opcoes.apiUrl, opcoes.ufsFiltro);
      const html = gerarHtmlSegmento(dados);
      const htmlPath = path.join(opcoes.outDir, `${segmento.slug}.html`);
      await writeFile(htmlPath, html, 'utf8');

      if (opcoes.salvarJson) {
        const jsonPath = path.join(opcoes.outDir, `${segmento.slug}.json`);
        await writeFile(jsonPath, JSON.stringify(dados, null, 2), 'utf8');
      }
      console.log(`✔ ${segmento.slug} exportado`);
    } catch (erro) {
      falhas += 1;
      const msg = erro instanceof Error ? erro.message : String(erro);
      console.error(`✖ Falha ao exportar ${segmento.slug}: ${msg}`);
    }
  }

  if (falhas > 0) {
    process.exitCode = 1;
  }
}

void main();
