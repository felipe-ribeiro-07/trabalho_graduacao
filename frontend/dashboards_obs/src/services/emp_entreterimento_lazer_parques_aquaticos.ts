import type { TotaisRmsPorCidadeParams, TotaisRmsPorCidadeResponse } from '../types/rmsr.ts';
import { api } from './api.ts';

interface RankingMunicipioParams {
  uf?: string;
  ano?: string | number;
}

class EmpEntreterimentoLazerParquesService {
  static async EvolucaoAnualAcampamentos(): Promise<any> {
    const response = await api.get(
      '/empreendimentos-de-entretenimento-lazer-parques-aquaticos/evolucao-anual'
    );
    return response.data;
  }

  static async RankingAcampamentos(ano?: string | number): Promise<any> {
    const params = new URLSearchParams();
    if (ano !== undefined && ano !== '') params.append('ano', String(ano));

    const response = await api.get(
      `/empreendimentos-de-entretenimento-lazer-parques-aquaticos/ranking-uf?${params.toString()}`
    );
    return response.data;
  }

  static async RankingMunicipal({ uf, ano }: RankingMunicipioParams = {}): Promise<any> {
    const params = new URLSearchParams();
    if (uf) params.append('uf', uf);
    if (ano !== undefined && ano !== '') params.append('ano', String(ano));

    const response = await api.get(
      `/empreendimentos-de-entretenimento-lazer-parques-aquaticos/ranking-municipio?${params.toString()}`
    );
    return response.data;
  }

  static async CompararAnos(anos: (string | number)[]): Promise<any> {
    const anosParam = anos.join(',');
    const response = await api.get(
      `/empreendimentos-de-entretenimento-lazer-parques-aquaticos/comparar-anos?anos=${anosParam}`
    );
    return response.data;
  }

  static async RankingEstados({ uf, ano }: RankingMunicipioParams = {}): Promise<any> {
    const params = new URLSearchParams();
    if (uf) params.append('uf', uf);
    if (ano !== undefined && ano !== '') params.append('ano', String(ano));

    const response = await api.get(
      `/empreendimentos-de-entretenimento-lazer-parques-aquaticos/ranking-uf?${params.toString()}`
    );
    return response.data;
  }

  static async UltimosCincoAnos({
    uf,
    anos,
  }: {
    uf?: string;
    anos?: (string | number)[];
  }): Promise<any> {
    const params = new URLSearchParams();
    if (uf) params.append('uf', uf);
    if (anos && anos.length > 0) params.append('anos', anos.join(','));
    const response = await api.get(
      `/empreendimentos-de-entretenimento-lazer-parques-aquaticos/ultimos-cinco-anos?${params.toString()}`
    );
    return response.data;
  }

  static async TodosAnosUF({ uf }: { uf: string }): Promise<any> {
    const response = await api.get(
      `/empreendimentos-de-entretenimento-lazer-parques-aquaticos/evolucao-anual-uf?uf=${uf}`
    );
    return response.data;
  }

  static async AcumuladoAnualMunicipio(municipio: string): Promise<any> {
    const params = new URLSearchParams();
    params.append('municipio', municipio);

    const response = await api.get(
      `/empreendimentos-de-entretenimento-lazer-parques-aquaticos/acumulado-anual-municipio?${params.toString()}`
    );
    return response.data;
  }

  static async TotaisRmsPorCidade({
    segmentos,
  }: TotaisRmsPorCidadeParams = {}): Promise<TotaisRmsPorCidadeResponse> {
    const params = new URLSearchParams();
    if (segmentos && segmentos.length > 0) params.append('segmentos', segmentos.join(','));

    const response = await api.get<TotaisRmsPorCidadeResponse>(
      `/empreendimentos-de-entreterimento-lazer-parques-aquaticos/totais-rms-por-cidade?${params.toString()}`
    );
    return response.data;
  }
}

export default EmpEntreterimentoLazerParquesService;
