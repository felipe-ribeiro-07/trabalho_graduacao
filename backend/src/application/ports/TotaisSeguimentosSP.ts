import type { TotaisPorAno } from './TotaisRmsPorCidadePort';

/** Resultado bruto vindo do repositório (estado de São Paulo inteiro) */
export interface TotaisSpPorSegmento {
  /** anos encontrados, em ordem crescente */
  anos: number[];
  /** todos os segmentos da whitelist, com 0 nos anos sem registro */
  segmentos: Record<string, TotaisPorAno>;
  /** soma de todos os segmentos por ano */
  totalGeral: TotaisPorAno;
}

/** Porta de saída: o que o caso de uso precisa do mundo externo (banco de dados) */
export interface TotaisSpPorSegmentoPort {
  buscarSpTotaisPorSegmento(): Promise<TotaisSpPorSegmento>;
}