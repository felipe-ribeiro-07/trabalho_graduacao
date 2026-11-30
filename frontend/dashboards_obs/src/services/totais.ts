import { api } from "../services/api";

export interface TotaisPorAno {
  [ano: string]: number;
}

export interface TotaisPorSegmentoResponse {
  [segmento: string]: TotaisPorAno;
}

/** Resposta de /totais/sp: estado de São Paulo inteiro, por segmento e ano */
export interface TotaisSpPorSegmentoResponse {
  /** anos encontrados, em ordem crescente */
  anos: number[];
  /** todos os segmentos, com 0 nos anos sem registro */
  segmentos: Record<string, TotaisPorAno>;
  /** soma de todos os segmentos por ano */
  totalGeral: TotaisPorAno;
}

class TotaisService {
  static async totaisSeguimentos(): Promise<TotaisPorSegmentoResponse> {
    const response = await api.get<TotaisPorSegmentoResponse>('/totais');
    return response.data;
  }

  static async totaisSpPorSegmento(
    signal?: AbortSignal
  ): Promise<TotaisSpPorSegmentoResponse> {
    const response = await api.get<TotaisSpPorSegmentoResponse>('/totais/sp', { signal });
    return response.data;
  }
}

export default TotaisService;