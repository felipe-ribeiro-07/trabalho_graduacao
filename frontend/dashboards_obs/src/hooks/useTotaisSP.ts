import { useEffect, useState } from "react";
import TotaisService, {
  type TotaisSpPorSegmentoResponse,
} from "../services/totais";

interface UseTotaisSpResult {
  data: TotaisSpPorSegmentoResponse | null;
  loading: boolean;
  error: string | null;
}

export function useTotaisSp(): UseTotaisSpResult {
  const [data, setData] = useState<TotaisSpPorSegmentoResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    TotaisService.totaisSpPorSegmento(controller.signal)
      .then(setData)
      .catch((err) => {
        if (controller.signal.aborted) return; // componente desmontado
        setError(err instanceof Error ? err.message : "Erro ao carregar totais de SP");
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, []);

  return { data, loading, error };
}