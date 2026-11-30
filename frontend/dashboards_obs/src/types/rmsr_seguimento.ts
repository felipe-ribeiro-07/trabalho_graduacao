// types/rmsrSegmento.ts

/** Quantidade por ano. As chaves chegam como string no JSON: { "2021": 120 } */
export type TotaisPorAno = Record<string, number>;

export interface TotaisRmsPorSegmentoResponse {
  /** anos encontrados, em ordem crescente */
  anos: number[];
  /** todos os segmentos, com 0 nos anos sem registro */
  segmentos: Record<string, TotaisPorAno>;
  /** soma de todos os segmentos por ano */
  totalGeral: TotaisPorAno;
}