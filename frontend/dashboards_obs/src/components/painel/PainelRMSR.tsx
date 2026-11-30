// src/components/painel/PainelRMSR.tsx
import { useId } from 'react';
import { GraficoLinhaTempoRms } from './GraficoLinhaTempoRms.tsx';
import { AlertaErro, Card, Esqueleto, OverlayCarregando } from './UI.tsx';
import { useTotaisRmsPorCidade } from '../../hooks/useRMS.ts';
import type { ServicoTotaisRms } from '../../types/rmsr.ts';

interface Props {
  servico: ServicoTotaisRms;
  segmento: string;
  rotuloPlural: string;
  maxCidades?: number;
}

export function SecaoRms({ servico, segmento, rotuloPlural, maxCidades = 10 }: Props) {
  const idTitulo = useId();

  const rms = useTotaisRmsPorCidade(servico, { segmentosIniciais: [segmento] });
  const atualizando = rms.carregando && rms.resultado !== null;

  return (
    <section className="mt-8" aria-labelledby={idTitulo}>
      <Card className="p-6">
        <h2 id={idTitulo} className="pb-4 text-center font-medium text-gray-800">
          Evolução histórica de {rotuloPlural} por cidade (Região Metropolitana de Sorocaba)
        </h2>
        <OverlayCarregando visivel={atualizando} texto="Atualizando dados..." />

        <div className="min-h-6" role="status" aria-live="polite">
          {rms.carregando && <p className="text-sm text-gray-700">Buscando dados…</p>}
        </div>

        {rms.erro && (
          <div className="mb-4">
            <AlertaErro mensagem={rms.erro} onTentarNovamente={() => void rms.buscar()} />
          </div>
        )}

        {rms.carregando && !rms.resultado ?
          <Esqueleto />
        : <>
            <GraficoLinhaTempoRms dados={rms.resultado?.dados.serie ?? []} maxCidades={maxCidades} />
            {rms.resultado && (
              <p className="mt-3 text-center text-sm text-gray-700">
                Exibindo as {maxCidades} cidades com maior total no período.
              </p>
            )}
          </>
        }
      </Card>
    </section>
  );
}