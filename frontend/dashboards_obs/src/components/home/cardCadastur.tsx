import { BadgeCheck, Building2, ShieldCheck } from 'lucide-react';

const destaques = [
  {
    icon: BadgeCheck,
    titulo: 'Cadastro oficial',
    texto:
      'Sistema do Ministério do Turismo que registra pessoas físicas e jurídicas que atuam no setor.',
  },
  {
    icon: Building2,
    titulo: 'Diversos segmentos',
    texto:
      'Reúne hospedagem, agências, guias, transportadoras, parques, organizadoras de eventos e outros serviços turísticos.',
  },
  {
    icon: ShieldCheck,
    titulo: 'Formalização do setor',
    texto:
      'Para algumas atividades o cadastro é obrigatório por lei, e ele dá mais visibilidade e credibilidade ao prestador.',
  },
];

export function CardSobreCadastur() {
  return (
    <section className="mx-2 my-2 rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
      <h2 className="bricolage-grotesque-teste mb-1 text-2xl font-bold text-black">
        O que é o <span className="text-green-900">CADASTUR</span>?
      </h2>
      <p className="mb-6 max-w-3xl text-sm leading-relaxed text-gray-600">
        O CADASTUR é o Sistema de Cadastro de Pessoas Físicas e Jurídicas que atuam
        no setor de turismo. Ele é executado pelo Ministério do Turismo em parceria
        com os órgãos oficiais de turismo dos estados. Os dados dele mostram como os
        serviços turísticos do país se formalizaram ao longo dos anos.
      </p>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {destaques.map(({ icon: Icon, titulo, texto }) => (
          <div key={titulo} className="rounded-lg bg-green-50 p-4">
            <Icon className="mb-3 h-6 w-6 text-green-700" />
            <h3 className="mb-1 text-base font-bold text-gray-900">{titulo}</h3>
            <p className="text-sm leading-relaxed text-gray-600">{texto}</p>
          </div>
        ))}
      </div>
    </section>
  );
}