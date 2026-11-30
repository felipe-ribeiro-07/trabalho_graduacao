// hooks/useTotaisRmsPorCidade.ts
import { useCallback, useEffect, useRef, useState } from 'react';
import type { ServicoTotaisRms, TotaisRmsPorCidadeResponse } from '../types/rmsr.ts';

const MAX_SEGMENTOS = 30;
const TAMANHO_MAXIMO = 120;
// Letras (com acentos), números, espaço, vírgula, apóstrofo, ponto, hífen, parênteses e barra.
// Atenção: há segmentos com vírgula no nome (ex.: "Restaurante, Cafeteria, Bar e Similares").
const PADRAO_VALIDO = /^[\p{L}\p{M}\d\s,'’.()/-]+$/u;

const normalizar = (v: string) => v.normalize('NFC').replace(/\s+/g, ' ').trim();

/** Validação no cliente (a validação definitiva deve existir também no backend). */
export function validarSegmentos(segmentos: string[]): string | null {
  if (segmentos.length > MAX_SEGMENTOS) return `Selecione no máximo ${MAX_SEGMENTOS} segmentos.`;
  for (const s of segmentos) {
    if (s.length > TAMANHO_MAXIMO) return `Use no máximo ${TAMANHO_MAXIMO} caracteres por segmento.`;
    if (!PADRAO_VALIDO.test(s)) return 'Um dos segmentos contém caracteres inválidos.';
  }
  return null;
}

interface Resultado {
  /** segmentos usados na busca: o gráfico não muda enquanto o usuário altera a seleção */
  segmentos: string[];
  dados: TotaisRmsPorCidadeResponse;
}

interface Opcoes {
  segmentosIniciais?: string[];
  /** busca automaticamente ao montar (padrão: true). Sem segmentos, soma todos. */
  buscarAoMontar?: boolean;
}

export function useTotaisRmsPorCidade(
  servico: ServicoTotaisRms,
  { segmentosIniciais = [], buscarAoMontar = true }: Opcoes = {}
) {
  const [segmentos, setSegmentos] = useState<string[]>(segmentosIniciais);
  const [resultado, setResultado] = useState<Resultado | null>(null);
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const idRequisicao = useRef(0);

  // Invalida requisições em andamento ao desmontar.
  useEffect(() => () => void (idRequisicao.current += 1), []);

  const buscar = useCallback(async () => {
    const lista = [...new Set(segmentos.map(normalizar).filter(Boolean))];

    const invalido = validarSegmentos(lista);
    if (invalido) {
      setErro(invalido);
      return;
    }

    const id = ++idRequisicao.current;
    setCarregando(true);
    setErro(null);

    try {
      const dados = await servico.TotaisRmsPorCidade({ segmentos: lista });
      console.log(dados)
      if (id !== idRequisicao.current) return;
      setResultado({ segmentos: lista, dados });
    } catch (e) {
      console.error('Erro ao buscar totais da RMS por cidade:', e);
      if (id !== idRequisicao.current) return;
      setResultado(null);
      setErro('Não foi possível buscar os dados da região. Tente novamente.');
    } finally {
      if (id === idRequisicao.current) setCarregando(false);
    }
  }, [servico, segmentos]);

  const alternarSegmento = useCallback((nome: string) => {
    setSegmentos((atual) =>
      atual.includes(nome) ? atual.filter((s) => s !== nome) : [...atual, nome]
    );
  }, []);

  const limparSegmentos = useCallback(() => setSegmentos([]), []);

  // Busca inicial (só na montagem; depois a busca é disparada por buscar()).
  useEffect(() => {
    if (buscarAoMontar) void buscar();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return {
    segmentos,
    setSegmentos,
    alternarSegmento,
    limparSegmentos,
    resultado,
    carregando,
    erro,
    buscar,
  };
}