import { LISTA_UFS, regiaoDaUF } from '../constants/regioes.ts';
import type { ServicoTotaisRms } from '../types/rmsr.ts';
import type { RankingUF, Serie, ServicoPainel } from '../types/servicoPainel.ts';
import {
  AUTOR_PADRAO,
  type BuscaMunicipioExportacao,
  type DadosExportacaoSegmento,
  type DadosUFExportacao,
} from './exportadorSegmentoHtml.ts';

export interface ParametrosColetaSegmento {
  servico: ServicoPainel;
  servicoRms?: ServicoTotaisRms;
  slug: string;
  titulo: string;
  plural: string;
  segmentoCadastur?: string;
  anoRanking: number;
  ufAtiva: string;
  evolucao: Serie[];
  rankingCompleto: RankingUF[];
  rankingEstados: RankingUF[];
  cidadesAtivas: Serie[];
  ultimosCincoAnosAtivos: Serie[];
  estado1?: string;
  estado2?: string;
  dadosE1?: Serie[];
  dadosE2?: Serie[];
  buscaMunicipio?: BuscaMunicipioExportacao | null;
}

const TAMANHO_LOTE_UFS = 6;

/**
 * Coleta o pacote JSON completo de um segmento a partir do estado já carregado
 * na tela e busca os dados das demais UFs e da RMS em lotes para que o HTML
 * exportado funcione 100% offline.
 */
export async function coletarDadosSegmento(
  params: ParametrosColetaSegmento
): Promise<DadosExportacaoSegmento> {
  const dadosPorUF: Record<string, DadosUFExportacao> = {};

  if (params.ufAtiva) {
    dadosPorUF[params.ufAtiva] = {
      cidades: params.cidadesAtivas ?? [],
      ultimosCincoAnos: params.ultimosCincoAnosAtivos ?? [],
      todosAnos: params.estado1 === params.ufAtiva ? (params.dadosE1 ?? []) : [],
    };
  }

  for (let i = 0; i < LISTA_UFS.length; i += TAMANHO_LOTE_UFS) {
    const lote = LISTA_UFS.slice(i, i + TAMANHO_LOTE_UFS);
    const resultados = await Promise.allSettled(
      lote.map(async (uf) => {
        const [cidades, ultimosCincoAnos, todosAnos] = await Promise.all([
          params.servico.RankingMunicipal({ uf }),
          params.servico.UltimosCincoAnos({ uf }),
          params.servico.TodosAnosUF({ uf }),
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

  if (params.estado1 && dadosPorUF[params.estado1]?.todosAnos.length === 0 && params.dadosE1?.length) {
    dadosPorUF[params.estado1].todosAnos = params.dadosE1;
  }
  if (params.estado2 && dadosPorUF[params.estado2]?.todosAnos.length === 0 && params.dadosE2?.length) {
    dadosPorUF[params.estado2].todosAnos = params.dadosE2;
  }

  let rmsSerie = null;
  if (params.servicoRms && params.segmentoCadastur) {
    try {
      const resp = await params.servicoRms.TotaisRmsPorCidade({
        segmentos: [params.segmentoCadastur],
      });
      if (resp && Array.isArray(resp.serie)) {
        rmsSerie = { serie: resp.serie };
      }
    } catch (erro) {
      console.warn('Não foi possível incluir os dados da RMS na exportação:', erro);
    }
  }

  const rankingEstadosComRegiao = (params.rankingEstados ?? []).map((item) => ({
    ...item,
    regiao: item.regiao ?? regiaoDaUF(item.uf),
  }));

  return {
    versao: 1,
    geradoEm: new Date().toISOString(),
    slug: params.slug,
    titulo: params.titulo,
    plural: params.plural,
    segmentoCadastur: params.segmentoCadastur,
    anoRanking: params.anoRanking,
    ufInicial: params.ufAtiva,
    estadoComparativo1: params.estado1 || undefined,
    estadoComparativo2: params.estado2 || undefined,
    evolucao: params.evolucao ?? [],
    rankingCompleto: params.rankingCompleto ?? [],
    rankingEstados: rankingEstadosComRegiao,
    dadosPorUF,
    buscaMunicipio: params.buscaMunicipio ?? null,
    rms: rmsSerie,
    autor: { ...AUTOR_PADRAO },
  };
}

/** Dispara o download de um arquivo de texto (HTML ou JSON) no navegador. */
export function baixarArquivoTexto(nomeArquivo: string, conteudo: string, mimeType: string): void {
  const blob = new Blob([conteudo], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = nomeArquivo;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
