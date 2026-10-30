// services/TotaisService.ts
import { api } from "./api";

export interface TotaisPorAno {
  [ano: string]: number;
}

export interface TotaisPorSegmentoResponse {
  [segmento: string]: TotaisPorAno;
}

class TotaisService {
  static async totaisSeguimentos(): Promise<TotaisPorSegmentoResponse> {
    const response = await api.get<TotaisPorSegmentoResponse>('/totais');
    return response.data;
  }
}

export default TotaisService;