// usecases/BuscarTotaisRmsPorSegmentoUseCase.ts
import type {
  TotaisRmsPorSegmento,
  TotaisRmsPorSegmentoPort,
} from '../ports/TotaisRMSPorSeguimento';

export class BuscarTotaisRmsPorSegmentoUseCase {
  constructor(private readonly repositorio: TotaisRmsPorSegmentoPort) {}

  async execute(): Promise<TotaisRmsPorSegmento> {
    return this.repositorio.buscarRmsTotaisPorSegmento();
  }
}