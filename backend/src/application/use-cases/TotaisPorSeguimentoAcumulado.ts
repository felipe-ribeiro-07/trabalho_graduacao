import { TotaisPorSegmentoPort } from "@application/ports/ITotaisPorSeguimentoRepository";

// use-cases/obter-totais-por-segmento.ts
export class ObterTotaisPorSegmento {
  constructor(private repo: TotaisPorSegmentoPort) {}
  execute() {
    return this.repo.buscar();
  }
}

