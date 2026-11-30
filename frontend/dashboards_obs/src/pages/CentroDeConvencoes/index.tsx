import CentroDeConcoesService from '../../services/centro_convencoes.ts';
import { PainelTurismo, type TextosPainel } from '../../components/painel/PainelTurismo.tsx';
import { adaptarServicoLegado } from '../../lib/adaptarServicoLegado.ts';

const servico = adaptarServicoLegado(CentroDeConcoesService);
const servicoRms = CentroDeConcoesService; // classe original, nível do módulo: referência estável

const textos: TextosPainel = {
  titulo: 'Panorama de centros de convenções',
  plural: 'centros de convenções',
  prefixoCache: 'centro-convencoes',
  segmentoCadastur: 'Centro de Convenções',
};

// Nome exportado original mantido (com o typo) para não quebrar suas rotas.
export function CentroDeConvencoesDeTursimo() {
  
  return <PainelTurismo servico={servico} textos={textos} servicoRms = { servicoRms } />;
}