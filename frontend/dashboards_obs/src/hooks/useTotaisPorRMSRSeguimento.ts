// hooks/useTotaisRmsPorSegmento.ts
import { useCallback, useEffect, useRef, useState } from 'react';
import type { TotaisRmsPorSegmentoResponse } from '../types/rmsr_seguimento';

/** O que o hook precisa do serviço (qualquer service que tenha esse método serve). */
interface ServicoTotaisRmsPorSegmento {
  TotaisRmsPorSegmento(): Promise<TotaisRmsPorSegmentoResponse>;
}

// referência fixa, para não criar um array novo a cada render enquanto não há dados
const SEM_ANOS: number[] = [];

export function useTotaisRmsPorSegmento(servico: ServicoTotaisRmsPorSegmento) {
  const [resposta, setResposta] = useState<TotaisRmsPorSegmentoResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const idRequisicao = useRef(0);

  // Invalida requisições em andamento ao desmontar.
  useEffect(() => () => void (idRequisicao.current += 1), []);

  const carregar = useCallback(async () => {
    const id = ++idRequisicao.current;
    setLoading(true);
    setError(null);

    try {
      const dados = await servico.TotaisRmsPorSegmento();
      if (id !== idRequisicao.current) return;
      setResposta(dados);
    } catch (e) {
      console.error('Erro ao buscar totais da RMS por segmento:', e);
      if (id !== idRequisicao.current) return;
      setResposta(null);
      setError('Não foi possível carregar os totais da RMS por segmento. Tente novamente.');
    } finally {
      if (id === idRequisicao.current) setLoading(false);
    }
  }, [servico]);

  useEffect(() => {
    void carregar();
  }, [carregar]);

  return {
    data: resposta?.segmentos ?? null,
    anos: resposta?.anos ?? SEM_ANOS,
    totalGeral: resposta?.totalGeral ?? null,
    loading,
    error,
    recarregar: carregar,
  };
}