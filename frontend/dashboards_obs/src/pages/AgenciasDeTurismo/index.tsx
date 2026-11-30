import AgenciasDeTursimoService from '../../services/agencias_turismo.ts';
import { PainelTurismo, type TextosPainel } from '../../components/painel/PainelTurismo.tsx';
import { adaptarServicoLegado } from '../../lib/adaptarServicoLegado.ts';

const servico = adaptarServicoLegado(AgenciasDeTursimoService);
const servicoRms = AgenciasDeTursimoService; // classe original, nível do módulo: referência estável

const textos: TextosPainel = {
  titulo: 'Panorama de agências de turismo',
  plural: 'agências de turismo',
  prefixoCache: 'agencias',
  segmentoCadastur: 'Agência de Turismo', // idêntico à chave da whitelist SEGMENTOS do backend
};

// Nome exportado original mantido (com o typo) para não quebrar suas rotas.
export function AgenciasDeTursimo() {
  return <PainelTurismo servico={servico} textos={textos} servicoRms={servicoRms} />;
}