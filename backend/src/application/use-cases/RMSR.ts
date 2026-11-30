// use-cases/BuscarTotaisRmsPorCidadeUseCase.ts
import type {
  TotaisPorAno,
  TotaisRmsPorCidadePort,
} from '../ports/TotaisRmsPorCidadePort';

export interface BuscarTotaisRmsPorCidadeInput {
  segmentos?: string[];
}

/** Um ponto da linha do tempo: { ano: 2021, Sorocaba: 120, Votorantim: 35, ... } */
export type PontoLinhaDoTempo = { ano: number } & Record<string, number>;

export interface BuscarTotaisRmsPorCidadeOutput {
  anos: number[];
  /** formato "largo": uma linha por ano, uma chave por cidade (ideal para gráfico de linhas/corrida) */
  serie: PontoLinhaDoTempo[];
  /** formato por cidade: { Sorocaba: { 2021: 120, ... } } */
  cidades: Record<string, TotaisPorAno>;
}

export class ArgumentoInvalidoError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ArgumentoInvalidoError';
  }
}

export class BuscarTotaisRmsPorCidadeUseCase {
  constructor(private readonly totaisPort: TotaisRmsPorCidadePort) {}

  async execute(
    input: BuscarTotaisRmsPorCidadeInput = {}
  ): Promise<BuscarTotaisRmsPorCidadeOutput> {
    const segmentos = this.normalizarSegmentos(input.segmentos);

    const { anos, cidades } = await this.totaisPort.buscarRmsPorCidade({ segmentos });

    const serie: PontoLinhaDoTempo[] = anos.map((ano) => {
      const ponto = { ano } as PontoLinhaDoTempo;
      for (const [cidade, totais] of Object.entries(cidades)) {
        ponto[cidade] = totais[ano] ?? 0;
      }
      return ponto;
    });

    return { anos, serie, cidades };
  }

  private normalizarSegmentos(segmentos?: string[]): string[] | undefined {
    if (segmentos === undefined) return undefined;

    if (!Array.isArray(segmentos) || segmentos.some((s) => typeof s !== 'string')) {
      throw new ArgumentoInvalidoError('segmentos deve ser uma lista de textos');
    }

    const limpos = [...new Set(segmentos.map((s) => s.trim()).filter(Boolean))];
    return limpos.length ? limpos : undefined;
  }
}