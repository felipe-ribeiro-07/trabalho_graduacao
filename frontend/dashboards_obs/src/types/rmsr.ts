export type TotaisPorAno = Record<number, number>;

/** Um ponto da linha do tempo: { ano: 2021, Sorocaba: 120, Votorantim: 35, ... } */
export type PontoLinhaDoTempo = { ano: number } & Record<string, number>;

export interface TotaisRmsPorCidadeResponse {
  anos: number[];
  serie: PontoLinhaDoTempo[];
  cidades: Record<string, TotaisPorAno>;
}

export interface ServicoTotaisRms {
  TotaisRmsPorCidade(params?: TotaisRmsPorCidadeParams): Promise<TotaisRmsPorCidadeResponse>;
}


export interface TotaisRmsPorCidadeParams {
  segmentos?: string[];
}