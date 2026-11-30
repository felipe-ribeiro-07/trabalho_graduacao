// ports/TotaisRmsPorCidadePort.ts

/** Quantidade por ano: { 2021: 120, 2022: 131 } */
export type TotaisPorAno = Record<number, number>;

/** Resultado bruto vindo do repositório */
export interface TotaisRmsPorCidade {
  /** anos encontrados, em ordem crescente */
  anos: number[];
  /** todas as cidades da RMS, com 0 nos anos sem registro */
  cidades: Record<string, TotaisPorAno>;
}

export interface FiltroTotaisRms {
  /**
   * Nomes exibidos dos segmentos (chaves da whitelist SEGMENTOS no repositório).
   * Se omitido ou vazio, soma todos os segmentos.
   */
  segmentos?: string[];
}

/** Porta de saída: o que o caso de uso precisa do mundo externo (banco de dados) */
export interface TotaisRmsPorCidadePort {
  buscarRmsPorCidade(filtro?: FiltroTotaisRms): Promise<TotaisRmsPorCidade>;
}