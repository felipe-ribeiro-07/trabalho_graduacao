// repositories/TotaisPorSeguimentoRepositoryImpl.js
const { QueryTypes } = require('sequelize');

const sequelize = require('../../config/supabase'); 
console.log(typeof sequelize.query); // deve imprimir "function"
// whitelist fixa: nome exibido -> nome da tabela
const SEGMENTOS = {
  'Acampamento Turístico': 'tb_acampamentos_turisticos_acumulado',
  'Agência de Turismo': 'tb_agencias_turismo_acumulado',
  'Casa de Espetáculos e Equipamento de Animação Turística': 'tb_casadeespetaculosequipamentosdeanimacao_acumulado',
  'Centro de Convenções': 'tb_centros_convencoes_acumulado',
  'Empreendimento de Apoio ao Turismo Náutico ou à Pesca Desportiva': 'tb_empreendimentodeapoioaoturismonauticoou_acumulado',
  'Guia de Turismo': 'tb_guiasturisticos_acumulado',
  'Locadora de Veículos para Turistas': 'tb_locadoras_veiculos_acumulado',
  'Meio de Hospedagem': 'tb_meios_hospedagem_acumulado',
  'Organizadora de Eventos': 'tb_organizadoras_eventos_acumulado',
  'Parque Temático': 'tb_parques_tematicos_acumulado',
  'Prestador de Infraestrutura para Eventos': 'tb_prestadores_infraestrutura_acumulado',
  'Restaurante, Cafeteria, Bar e Similares': 'tb_restaurantescafesbaresesimilares_acumulado',
  'Transportadora Turística': 'tb_transportadoras_turisticas_acumulado',
  'Prestadores de Serviço Especializados': 'tb_prestadorespecializadoemsegmentostu_acumulado',
  'Empreendimento de Entretenimento e Lazer': 'tb_empreendimentodeentretenimentolazerpar_acumulado',
};

class TotaisPorSegmentoRepository {
  async buscar() {
    const sql = Object.entries(SEGMENTOS)
      .map(([nome, tabela]) => {
        const nomeSeguro = nome.replace(/'/g, "''");
        return `SELECT '${nomeSeguro}' AS segmento, ano, COUNT(*) AS total
                  FROM \`${tabela}\` GROUP BY ano`;
      })
      .join(' UNION ALL ');

    const linhas = await sequelize.query(`${sql} ORDER BY segmento, ano`, {
      type: QueryTypes.SELECT,
    });

    const resultado = {};
    for (const { segmento, ano, total } of linhas) {
      (resultado[segmento] ??= {})[ano] = Number(total);
    }
    return resultado;
  }
}

module.exports = TotaisPorSegmentoRepository;