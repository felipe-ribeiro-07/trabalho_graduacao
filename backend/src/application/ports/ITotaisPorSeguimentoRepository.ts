// ports/totais-por-segmento.port.ts
export type TotaisPorSegmento = Record<string, Record<number, number>>;

export interface TotaisPorSegmentoPort {
  buscar(): Promise<TotaisPorSegmento>;
}