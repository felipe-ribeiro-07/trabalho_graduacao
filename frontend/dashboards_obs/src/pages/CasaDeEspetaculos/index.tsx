import CasaDeEspetaculosService from '../../services/casa_espetaculos.ts';
import { PainelTurismo, type TextosPainel } from '../../components/painel/PainelTurismo.tsx';
import { adaptarServicoLegado } from '../../lib/adaptarServicoLegado.ts';

const servico = adaptarServicoLegado(CasaDeEspetaculosService);
const servicoRms = CasaDeEspetaculosService; // classe original, nível do módulo: referência estável

const textos: TextosPainel = {
  titulo: 'Panorama de casas de espetáculos',
  plural: 'casas de espetáculos',
  prefixoCache: 'casa-espetaculos',
  segmentoCadastur: 'Casa de Espetáculos e Equipamento de Animação Turística',
};

// Nome exportado original mantido (com o typo) para não quebrar suas rotas.
export function CasaDeEspetaculosDeTursimo() {
  return <PainelTurismo servico={servico} textos={textos}  servicoRms={servicoRms}/>;
}