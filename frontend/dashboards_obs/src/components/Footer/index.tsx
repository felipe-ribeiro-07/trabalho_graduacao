import { Link2Icon, Mail } from 'lucide-react';
import { cadasturItems } from '../pillNave';

// Troque pelos seus dados
const EMAIL = 'felipefranciscoribeiro04@gmail.com';
const LINKEDIN_URL = 'https://www.linkedin.com/in/felipe-ribeiro-079966315?utm_source=share_via&utm_content=profile&utm_medium=member_ios';

export function Footer() {
  const ano = new Date().getFullYear();

  return (
    <footer className="mx-2 my-2 rounded-xl border border-gray-100 color p-6 shadow-sm text-white">
      <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
        {/* Sobre o projeto */}
        <div>
          <h2 className="bricolage-grotesque-teste mb-2 text-2xl font-bold text-white">
            Observatório de <span className="text-green-900">Turismo</span>
          </h2>
          <p className="text-sm leading-relaxed text-white">
            Projeto desenvolvido no Observatório da Fatec SR, como parte de um
            Trabalho de Conclusão de Curso (TCC).
          </p>
        </div>

        {/* Links */}
        <div className="md:col-span-1">
          <h3 className="mb-3 text-sm font-bold uppercase tracking-wider text-white">
            Painéis
          </h3>
          <div className="grid grid-cols-2 gap-1">
            <a
              href="/"
              className="rounded-lg px-3 py-2 text-sm font-medium text-white transition-colors duration-150 hover:bg-green-50 hover:text-green-700"
            >
              Início
            </a>
            <a
              href="/simei-cnae"
              className="rounded-lg px-3 py-2 text-sm font-medium text-white transition-colors duration-150 hover:bg-green-50 hover:text-green-700"
            >
              SIMEI
            </a>
            {cadasturItems.map((item) => (
              <a
                key={item.label}
                href={item.href}
                className="rounded-lg px-3 py-2 text-sm font-medium text-white transition-colors duration-150 hover:bg-green-50 hover:text-green-700"
              >
                {item.label}
              </a>
            ))}
          </div>
        </div>

        {/* Contato / divulgação */}
        <div className="rounded-lg bg-green-50 p-4">
          <h3 className="mb-1 text-base font-bold text-gray-900">
            Fale com o autor
          </h3>
          <p className="mb-4 text-sm leading-relaxed text-gray-600">
            Gostou do projeto? Vamos conversar.
          </p>

          <div className="flex flex-col gap-2">
            <a
              href={`mailto:${EMAIL}`}
              className="inline-flex items-center gap-2 text-sm font-medium text-green-900 transition-colors duration-150 hover:text-green-700"
            >
              <Mail className="h-4 w-4" />
              {EMAIL}
            </a>
            <a
              href={LINKEDIN_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-sm font-medium text-green-900 transition-colors duration-150 hover:text-green-700"
            >
              <Link2Icon className="h-4 w-4" />
              LinkedIn
            </a>
          </div>
        </div>
      </div>

      {/* Rodapé final */}
      <div className="mt-8 border-t border-gray-100 pt-4 text-center text-xs text-white">
        © {ano} Observatório da Fatec SR. Todos os direitos reservados.
      </div>
    </footer>
  );
}