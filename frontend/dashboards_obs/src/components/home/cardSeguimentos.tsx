import { ArrowUpRight } from 'lucide-react';
import { cadasturItems } from '../pillNave';

export function CardSegmentos() {
  return (
    <section className="mx-2 my-2 rounded-xl border border-gray-100 bg-white p-6 shadow-sm ">
      <h2 className="bricolage-grotesque-teste mb-1 text-2xl font-bold text-black">
        Explore por segmento
      </h2>
      <p className="mb-6 text-sm text-gray-600">
        Escolha um segmento do Cadastur para ver o painel completo.
      </p>

      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {cadasturItems.map((item) => (
          <a
            key={item.label}
            href={item.href}
            className="group flex items-center justify-between rounded-lg px-3 py-3 text-sm font-medium text-gray-600 transition-colors duration-150 hover:bg-green-50 hover:text-green-700"
          >
            {item.label}
            <ArrowUpRight className="h-4 w-4 text-gray-400 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-green-700" />
          </a>
        ))}
      </div>
    </section>
  );
}