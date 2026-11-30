import type {
  TotaisSpPorSegmento,
  TotaisSpPorSegmentoPort,
} from '../ports/TotaisSeguimentosSP';

export class BuscarTotaisSpPorSegmentoUseCase {
  constructor(private readonly repositorio: TotaisSpPorSegmentoPort) {}

  /** Total por segmento e ano, considerando o estado de São Paulo inteiro. */
  async execute(): Promise<TotaisSpPorSegmento> {
    return this.repositorio.buscarSpTotaisPorSegmento();
  }
}