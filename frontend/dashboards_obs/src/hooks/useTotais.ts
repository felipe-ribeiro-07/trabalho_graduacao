// hooks/useTotaisPorSegmento.ts
import { useCallback, useEffect, useMemo, useState } from 'react';
import TotaisService, { type TotaisPorSegmentoResponse } from '../services/totais';

export interface PontoSerie {
  segmento: string;
  ano: number;
  total: number;
}

export function useTotaisPorSegmento() {
  const [data, setData] = useState<TotaisPorSegmentoResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const carregar = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const resposta = await TotaisService.totaisSeguimentos();
      setData(resposta);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao buscar os totais');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    carregar();
  }, [carregar]);

  const serie = useMemo<PontoSerie[]>(() => {
    if (!data) return [];
    return Object.entries(data).flatMap(([segmento, anos]) =>
      Object.entries(anos).map(([ano, total]) => ({
        segmento,
        ano: Number(ano),
        total,
      }))
    );
  }, [data]);

  // anos presentes, ordenados
  const anos = useMemo(
    () => [...new Set(serie.map(p => p.ano))].sort((a, b) => a - b),
    [serie]
  );

  return { data, serie, anos, loading, error, recarregar: carregar };
}