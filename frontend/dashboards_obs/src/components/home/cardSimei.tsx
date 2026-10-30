import { ArrowRight, Store } from 'lucide-react';

export function CardSimei() {
  return (
    <a
      href="/simei-cnae"
      className="group relative mx-2 my-2 flex h-[calc(100%-1rem)] flex-col justify-center overflow-hidden rounded-xl bg-green-900 p-8 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-green-900"
    >
      {/* Círculo decorativo que cresce no hover */}
      <div
        aria-hidden
        className="absolute -right-16 -top-16 h-56 w-56 rounded-full bg-green-700/40 transition-transform duration-500 group-hover:scale-150"
      />

      <div className="relative">
        <span className="mb-4 inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-green-100">
          <Store className="h-4 w-4" />
          Painel SIMEI
        </span>

        <h2 className="bricolage-grotesque-teste mb-2 text-2xl font-bold leading-tight text-white xl:text-3xl">
          Quantos microempreendedores atuam no turismo?
        </h2>

        <p className="mb-6 text-sm leading-relaxed text-green-100">
          Explore os dados do SIMEI por atividade (CNAE) e descubra como o
          microempreendedor individual aparece nos serviços turísticos.
        </p>

        <span className="inline-flex items-center gap-2 rounded-lg bg-white px-5 py-3 text-sm font-bold text-green-900 transition-colors duration-200 group-hover:bg-green-100">
          Ver os dados do SIMEI
          <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
        </span>
      </div>
    </a>
  );
}