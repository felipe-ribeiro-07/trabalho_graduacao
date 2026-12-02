export interface DefinicaoSegmento {
  /** Slug da rota no frontend e nome base do arquivo exportado. */
  slug: string;
  /** Prefixo das rotas desse segmento no backend Express. */
  apiPrefix: string;
  titulo: string;
  plural: string;
  prefixoCache: string;
  segmentoCadastur: string;
  /** Quando definido, fixa o ano do ranking por UF (padrão: ano atual). */
  anoRanking?: number;
}

export const CATALOGO_SEGMENTOS: readonly DefinicaoSegmento[] = [
  {
    slug: 'acampamentos-turisticos',
    apiPrefix: '/acampamento-turistico',
    titulo: 'Panorama de acampamentos turísticos',
    plural: 'acampamentos turísticos',
    prefixoCache: 'acampamentos',
    segmentoCadastur: 'Acampamento Turístico',
  },
  {
    slug: 'guias-turisticos',
    apiPrefix: '/guias-turisticos',
    titulo: 'Panorama de guias de turismo',
    plural: 'guias de turismo',
    prefixoCache: 'guias',
    segmentoCadastur: 'Guia de Turismo',
  },
  {
    slug: 'locadora-de-veiculos',
    apiPrefix: '/locadora-de-veiculos',
    titulo: 'Panorama de locadoras de veículos',
    plural: 'locadoras de veículos',
    prefixoCache: 'locadoras',
    segmentoCadastur: 'Locadora de Veículos para Turistas',
  },
  {
    slug: 'agencias-de-turismo',
    apiPrefix: '/agencias-de-turismo',
    titulo: 'Panorama de agências de turismo',
    plural: 'agências de turismo',
    prefixoCache: 'agencias',
    segmentoCadastur: 'Agência de Turismo',
  },
  {
    slug: 'centro-convencoes',
    apiPrefix: '/centro-de-convencoes',
    titulo: 'Panorama de centros de convenções',
    plural: 'centros de convenções',
    prefixoCache: 'centro-convencoes',
    segmentoCadastur: 'Centro de Convenções',
  },
  {
    slug: 'casa-de-espetaculos',
    apiPrefix: '/casa-de-espetaculos',
    titulo: 'Panorama de casas de espetáculos',
    plural: 'casas de espetáculos',
    prefixoCache: 'casa-espetaculos',
    segmentoCadastur: 'Casa de Espetáculos e Equipamento de Animação Turística',
  },
  {
    slug: 'prestadores-de-servicos-turisticos',
    apiPrefix: '/prestadores-especializados-seguimento-turistico',
    titulo: 'Panorama de prestadores de serviço especializados no ramo de turismo',
    plural: 'prestadores de serviço especializados',
    prefixoCache: 'pres-esp-turismo',
    segmentoCadastur: 'Prestadores de Serviço Especializados',
  },
  {
    slug: 'organizadora-de-eventos',
    apiPrefix: '/organizadora-de-eventos',
    titulo: 'Panorama de organizadoras de eventos',
    plural: 'organizadoras de eventos',
    prefixoCache: 'organizadoras-eventos',
    segmentoCadastur: 'Organizadora de Eventos',
  },
  {
    slug: 'prestadores-de-servicos-infra',
    apiPrefix: '/prestadores-de-servicos-de-infra',
    titulo: 'Panorama de prestadores de serviço especializados em infraestrutura',
    plural: 'prestadores de serviço de infraestrutura',
    prefixoCache: 'pres-infra',
    segmentoCadastur: 'Prestador de Infraestrutura para Eventos',
  },
  {
    slug: 'transportadora-turistica',
    apiPrefix: '/transportadora-turisticas',
    titulo: 'Panorama de transportadoras turísticas',
    plural: 'transportadoras turísticas',
    prefixoCache: 'transportadoras',
    segmentoCadastur: 'Transportadora Turística',
  },
  {
    slug: 'parques-tematicos',
    apiPrefix: '/parques-tematicos',
    titulo: 'Panorama de parques temáticos',
    plural: 'parques temáticos',
    prefixoCache: 'parques-tematicos',
    segmentoCadastur: 'Parque Temático',
    anoRanking: 2024,
  },
  {
    slug: 'empreendimentos-parques-turisticos',
    apiPrefix: '/empreendimentos-de-entretenimento-lazer-parques-aquaticos',
    titulo: 'Panorama de empreendimentos de lazer e parques',
    plural: 'empreendimentos de lazer e parques',
    prefixoCache: 'emp-lazer-parques',
    segmentoCadastur: 'Empreendimento de Entretenimento e Lazer',
  },
  {
    slug: 'empreendimentos-pesca-nautico',
    apiPrefix: '/empreendimentos-de-apoio-ao-turismo-nautico-ou-pesca',
    titulo: 'Panorama de empreendimentos de apoio ao turismo náutico ou de pesca',
    plural: 'empreendimentos de apoio náutico ou de pesca',
    prefixoCache: 'emp-nautico-pesca',
    segmentoCadastur: 'Empreendimento de Apoio ao Turismo Náutico ou à Pesca Desportiva',
  },
  {
    slug: 'meios-hospedagem',
    apiPrefix: '/meios-de-hospedagem',
    titulo: 'Panorama de meios de hospedagem',
    plural: 'meios de hospedagem',
    prefixoCache: 'hospedagem',
    segmentoCadastur: 'Meio de Hospedagem',
  },
] as const;
