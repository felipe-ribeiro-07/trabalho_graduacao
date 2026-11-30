import AcampamentosTuristicosServices from '../../services/acampamentos_turisticos.ts';
import { PainelTurismo, type TextosPainel } from '../../components/painel/PainelTurismo.tsx';
import { adaptarServicoLegado } from '../../lib/adaptarServicoLegado.ts';

const servico = adaptarServicoLegado(AcampamentosTuristicosServices);
const servicoRms = AcampamentosTuristicosServices; // classe original, nível do módulo: referência estável

const textos: TextosPainel = {
  titulo: 'Panorama de acampamentos turísticos',
  plural: 'acampamentos turísticos',
  prefixoCache: 'acampamentos',
  segmentoCadastur: 'Acampamento Turístico',
};

export function EvolucaoAnualAcampamentos() {
  return <PainelTurismo servico={servico} textos={textos} servicoRms = { servicoRms } />;
}
