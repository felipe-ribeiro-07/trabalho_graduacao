// repositories/TotaisPorSeguimentoRepositoryImpl.js
const { QueryTypes } = require('sequelize');

const sequelize = require('../../config/supabase');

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

// ajuste para os nomes reais das colunas nas tabelas *_acumulado
const COLUNA_MUNICIPIO = 'municipio';
const COLUNA_UF = 'uf';

// 27 municípios da Região Metropolitana de Sorocaba (RMS)
const RMS = [
  'Alambari', 'Alumínio', 'Araçariguama', 'Araçoiaba da Serra', 'Boituva',
  'Capela do Alto', 'Cerquilho', 'Cesário Lange', 'Ibiúna', 'Iperó', 'Itu',
  'Jumirim', 'Mairinque', 'Piedade', 'Pilar do Sul', 'Porto Feliz', 'Quadra',
  'Salto', 'Salto de Pirapora', 'São Miguel Arcanjo', 'São Roque', 'Sarapuí',
  'Sorocaba', 'Tapiraí', 'Tatuí', 'Tietê', 'Votorantim',
];

class TotaisPorSegmentoRepository {
  /**
   * Total de registros por segmento e ano.
   * @returns {Promise<Record<string, Record<number, number>>>}
   */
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

  /**
   * Quantidade por cidade da RMS (Sorocaba) ao longo dos anos.
   * @param {Object}   [opcoes]
   * @param {string[]} [opcoes.segmentos] nomes exibidos (chaves de SEGMENTOS).
   *                                      Se omitido, soma todos os segmentos.
   * @returns {Promise<{ anos: number[], cidades: Record<string, Record<number, number>> }>}
   */
  async buscarRmsPorCidade({ segmentos } = {}) {
    const selecionados = Object.entries(SEGMENTOS).filter(
      ([nome]) => !segmentos?.length || segmentos.includes(nome)
    );
    if (!selecionados.length) return { anos: [], cidades: {} };

    const union = selecionados
      .map(
        ([, tabela]) =>
          `SELECT \`${COLUNA_MUNICIPIO}\` AS municipio, ano
             FROM \`${tabela}\`
            WHERE \`${COLUNA_UF}\` = 'SP'
              AND \`${COLUNA_MUNICIPIO}\` IN (:cidades)`
      )
      .join(' UNION ALL ');

    const linhas = await sequelize.query(
      `SELECT municipio, ano, COUNT(*) AS total
         FROM (${union}) t
        GROUP BY municipio, ano
        ORDER BY ano, municipio`,
      { type: QueryTypes.SELECT, replacements: { cidades: RMS } }
    );

    const anos = [...new Set(linhas.map((l) => Number(l.ano)))].sort((a, b) => a - b);

    // todas as cidades da RMS, com 0 nos anos sem registro (linha do tempo sem buracos)
    const cidades = Object.fromEntries(
      RMS.map((c) => [c, Object.fromEntries(anos.map((a) => [a, 0]))])
    );

    for (const { municipio, ano, total } of linhas) {
      // o collation ignora acento/caixa, então casa de volta com a grafia da lista
      const chave = RMS.find(
        (c) => c.localeCompare(municipio, 'pt-BR', { sensitivity: 'base' }) === 0
      );
      if (chave) cidades[chave][Number(ano)] = Number(total);
    }

    return { anos, cidades };
  }

  /**
 * Total por segmento e ano, considerando só os municípios da RMS.
 * @returns {Promise<{ anos: number[], segmentos: Record<string, Record<number, number>>, totalGeral: Record<number, number> }>}
 */
  async buscarRmsTotaisPorSegmento() {
    const sql = Object.entries(SEGMENTOS)
      .map(([nome, tabela]) => {
        const nomeSeguro = nome.replace(/'/g, "''");
        return `SELECT '${nomeSeguro}' AS segmento, ano, COUNT(*) AS total
                  FROM \`${tabela}\`
                 WHERE \`${COLUNA_UF}\` = 'SP'
                   AND \`${COLUNA_MUNICIPIO}\` IN (:cidades)
                 GROUP BY ano`;
      })
      .join(' UNION ALL ');

    const linhas = await sequelize.query(`${sql} ORDER BY segmento, ano`, {
      type: QueryTypes.SELECT,
      replacements: { cidades: RMS },
    });

    const anos = [...new Set(linhas.map((l) => Number(l.ano)))].sort((a, b) => a - b);

    // todos os segmentos, com 0 nos anos sem registro
    const segmentos = Object.fromEntries(
      Object.keys(SEGMENTOS).map((s) => [s, Object.fromEntries(anos.map((a) => [a, 0]))])
    );
    const totalGeral = Object.fromEntries(anos.map((a) => [a, 0]));

    for (const { segmento, ano, total } of linhas) {
      segmentos[segmento][Number(ano)] = Number(total);
      totalGeral[Number(ano)] += Number(total);
    }

    return { anos, segmentos, totalGeral };
  }

  /**
 * Total por segmento e ano, considerando todo o estado de São Paulo.
 * Mesmo formato de buscarRmsTotaisPorSegmento, para comparar RMS e SP
 * (participação e quociente locacional) sem converter nada.
 * @returns {Promise<{ anos: number[], segmentos: Record<string, Record<number, number>>, totalGeral: Record<number, number> }>}
 */
  async buscarSpTotaisPorSegmento() {
    const sql = Object.entries(SEGMENTOS)
      .map(([nome, tabela]) => {
        const nomeSeguro = nome.replace(/'/g, "''");
        return `SELECT '${nomeSeguro}' AS segmento, ano, COUNT(*) AS total
                  FROM \`${tabela}\`
                 WHERE \`${COLUNA_UF}\` = 'SP'
                 GROUP BY ano`;
      })
      .join(' UNION ALL ');

    const linhas = await sequelize.query(`${sql} ORDER BY segmento, ano`, {
      type: QueryTypes.SELECT,
    });

    const anos = [...new Set(linhas.map((l) => Number(l.ano)))].sort((a, b) => a - b);

    // todos os segmentos, com 0 nos anos sem registro
    const segmentos = Object.fromEntries(
      Object.keys(SEGMENTOS).map((s) => [s, Object.fromEntries(anos.map((a) => [a, 0]))])
    );
    const totalGeral = Object.fromEntries(anos.map((a) => [a, 0]));

    for (const { segmento, ano, total } of linhas) {
      segmentos[segmento][Number(ano)] = Number(total);
      totalGeral[Number(ano)] += Number(total);
    }

    return { anos, segmentos, totalGeral };
  }
}

module.exports = TotaisPorSegmentoRepository;