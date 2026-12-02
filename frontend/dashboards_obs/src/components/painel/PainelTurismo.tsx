import { lazy, Suspense, useCallback, useId, useMemo, useState, type FormEvent } from 'react';
import { Download } from 'lucide-react';
import { GraficoBarrasEvolucao } from '../barChart/index.tsx';
import { GraficoEvolucaoAnual } from '../lineChart/index.tsx';
import { StateSelect } from '../select/index.tsx';
import { TextInput } from '../TextInput/index.tsx';
import GraficoRegioesRanking from '../pieChartRegioes/index.tsx';
import { CardsResumo } from './cardResumo.tsx';
import { AlertaErro, Card, Esqueleto, OverlayCarregando } from './UI.tsx';
import { PainelEstado } from './PainelEstado.tsx';
import {
  evolucaoUltimoAno,
  calcularDiferencaMaiorMenor,
  calcularDiferencaPrimeiroSegundo,
} from '../../utils/evolucao.ts';
import type { UF } from '../../constants/regioes.ts';
import { usePainelGeral } from '../../hooks/usePainelGeral.ts';
import { useDadosUF } from '../../hooks/useDadosUF.ts';
import { useComparativoEstados } from '../../hooks/useComparativoUF.ts';
import { useBuscaMunicipios } from '../../hooks/useBuscaMunicipios.ts';
import type { ServicoPainel } from '../../types/servicoPainel.ts';
import type { ServicoTotaisRms } from '../../types/rmsr.ts';
import { CATALOGO_SEGMENTOS } from '../../constants/catalogoSegmentos.ts';
import { baixarArquivoTexto, coletarDadosSegmento } from '../../lib/coletarDadosSegmento.ts';
import { gerarHtmlSegmento } from '../../lib/exportadorSegmentoHtml.ts';

// Code-splitting: blocos abaixo da dobra só são baixados quando necessários.
const GraficoComparativoEstados = lazy(() =>
  import('../lineChartComparacaoEstados/index.tsx').then((m) => ({
    default: m.GraficoComparativoEstados,
  }))
);
const ListaCategorias = lazy(() =>
  import('../listRodaPe/index.tsx').then((m) => ({ default: m.ListaCategorias }))
);
const SecaoRms = lazy(() => import('./PainelRMSR.tsx').then((m) => ({ default: m.SecaoRms })));

const ANO_ATUAL = new Date().getFullYear();
const FOCO =
  'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-800';

export interface TextosPainel {
  /** Título da página, ex.: "Panorama de agências de turismo". */
  titulo: string;
  /** Plural em minúsculas usado nas frases, ex.: "agências de turismo". */
  plural: string;
  /** Prefixo único do cache em localStorage, ex.: "agencias". */
  prefixoCache: string;
  /**
   * Nome do segmento exatamente como na whitelist SEGMENTOS do backend
   * (ex.: "Agência de Turismo"). Habilita o bloco da Região Metropolitana de Sorocaba.
   */
  segmentoCadastur?: string;
}

interface Props {
  /** Objeto ESTÁVEL: defina fora do componente (senão os efeitos re-executam a cada render). */
  servico: ServicoPainel;
  textos: TextosPainel;
  /** Ano do ranking por UF. Padrão: ano atual. Use quando os dados terminam em um ano anterior. */
  anoRanking?: number;
  /** Objeto ESTÁVEL (nível do módulo). Se omitido, o bloco da RMS não aparece. */
  servicoRms?: ServicoTotaisRms;
}

export function PainelTurismo({ servico, textos, anoRanking = ANO_ATUAL, servicoRms }: Props) {
  const ids = { comparativo: useId(), municipio: useId(), erroMunicipio: useId() };

  const painel = usePainelGeral(servico, anoRanking, textos.prefixoCache);
  const [ufAtiva, setUfAtiva] = useState<UF>('SP');
  const dadosUF = useDadosUF(servico, ufAtiva);

  const [estado1, setEstado1] = useState('');
  const [estado2, setEstado2] = useState('');
  const comparativo = useComparativoEstados(servico, estado1, estado2);

  const busca = useBuscaMunicipios(servico);
  const [exportando, setExportando] = useState<'html' | 'json' | null>(null);
  const [erroExportacao, setErroExportacao] = useState<string | null>(null);

  const slugSegmento = useMemo(
    () =>
      CATALOGO_SEGMENTOS.find((s) => s.prefixoCache === textos.prefixoCache)?.slug ??
      textos.prefixoCache,
    [textos.prefixoCache]
  );

  const exportarSegmento = useCallback(
    async (formato: 'html' | 'json') => {
      if (exportando || painel.carregando) return;
      setExportando(formato);
      setErroExportacao(null);

      try {
        const dados = await coletarDadosSegmento({
          servico,
          servicoRms,
          slug: slugSegmento,
          titulo: textos.titulo,
          plural: textos.plural,
          segmentoCadastur: textos.segmentoCadastur,
          anoRanking,
          ufAtiva,
          evolucao: painel.evolucao,
          rankingCompleto: painel.rankingCompleto,
          rankingEstados: painel.rankingEstados,
          cidadesAtivas: dadosUF.cidades,
          ultimosCincoAnosAtivos: dadosUF.ultimosCincoAnos,
          estado1,
          estado2,
          dadosE1: comparativo.dadosE1,
          dadosE2: comparativo.dadosE2,
          buscaMunicipio:
            busca.resultado && busca.resultado.dados1.length > 0 ?
              {
                nome1: busca.resultado.nome1,
                nome2: busca.resultado.nome2 || undefined,
                dados1: busca.resultado.dados1,
                dados2:
                  busca.resultado.dados2.length > 0 ? busca.resultado.dados2 : undefined,
              }
            : null,
        });

        if (formato === 'json') {
          baixarArquivoTexto(
            `${slugSegmento}.json`,
            JSON.stringify(dados, null, 2),
            'application/json;charset=utf-8'
          );
        } else {
          const html = gerarHtmlSegmento(dados);
          baixarArquivoTexto(`${slugSegmento}.html`, html, 'text/html;charset=utf-8');
        }
      } catch (e) {
        console.error('Erro ao exportar segmento:', e);
        setErroExportacao('Não foi possível exportar o segmento. Tente novamente.');
      } finally {
        setExportando(null);
      }
    },
    [
      anoRanking,
      busca.resultado,
      comparativo.dadosE1,
      comparativo.dadosE2,
      dadosUF.cidades,
      dadosUF.ultimosCincoAnos,
      estado1,
      estado2,
      exportando,
      painel.carregando,
      painel.evolucao,
      painel.rankingCompleto,
      painel.rankingEstados,
      servico,
      servicoRms,
      slugSegmento,
      textos.plural,
      textos.segmentoCadastur,
      textos.titulo,
      ufAtiva,
    ]
  );

  const selecionarUF = useCallback((uf: UF) => setUfAtiva(uf), []);

  const crescimento = useMemo(() => evolucaoUltimoAno(painel.evolucao), [painel.evolucao]);
  const maiorMenor = useMemo(
    () => calcularDiferencaMaiorMenor(painel.rankingTop14, 'uf'),
    [painel.rankingTop14]
  );
  const primeiroSegundo = useMemo(
    () => calcularDiferencaPrimeiroSegundo(painel.rankingTop14, 'uf'),
    [painel.rankingTop14]
  );

  const aoBuscarMunicipio = (e: FormEvent) => {
    e.preventDefault();
    void busca.buscar();
  };

  const r = busca.resultado;
  const municipioSemDados = r && r.dados1.length === 0;
  const comparadoSemDados = r && r.nome2 && r.dados2.length === 0;

  return (
    <main className="p-4 sm:p-6" aria-busy={painel.carregando}>
      <header>
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h1 className="text-2xl font-bold text-gray-900">{textos.titulo}</h1>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => void exportarSegmento('html')}
              disabled={painel.carregando || exportando !== null}
              className={`inline-flex items-center gap-2 rounded-lg bg-green-800 px-3.5 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-green-900 disabled:cursor-not-allowed disabled:opacity-60 ${FOCO}`}>
              <Download className="h-4 w-4" aria-hidden="true" />
              {exportando === 'html' ? 'Exportando HTML…' : 'Exportar HTML'}
            </button>
            <button
              type="button"
              onClick={() => void exportarSegmento('json')}
              disabled={painel.carregando || exportando !== null}
              className={`inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-3.5 py-2 text-sm font-semibold text-gray-800 shadow-sm transition-colors hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-60 ${FOCO}`}>
              <Download className="h-4 w-4" aria-hidden="true" />
              {exportando === 'json' ? 'Exportando JSON…' : 'Exportar JSON'}
            </button>
          </div>
        </div>
        <hr className="border-green-950" />
      </header>

      {erroExportacao && (
        <div className="mt-4">
          <AlertaErro mensagem={erroExportacao} />
        </div>
      )}

      {painel.erro && (
        <div className="mt-4">
          <AlertaErro mensagem={painel.erro} onTentarNovamente={painel.recarregar} />
        </div>
      )}

      {painel.carregando ?
        <div
          className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2"
          role="status"
          aria-label="Carregando painel de análise">
          <Esqueleto />
          <Esqueleto />
        </div>
      : <>
          <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
            <Card>
              <h2 className="mb-4 text-center font-medium text-gray-800">
                Evolução histórica (geral)
              </h2>
              <GraficoEvolucaoAnual dados={painel.evolucao} />
            </Card>
            <Card>
              <h2 className="mb-4 text-center font-medium text-gray-800">
                Ranking por UF ({anoRanking})
              </h2>
              <GraficoBarrasEvolucao dados={painel.rankingTop14} />
            </Card>
          </div>

          <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6 w-full">
            {/* Coluna Esquerda: Cards */}
            <div className="lg:col-span-4 flex flex-col h-full min-h-[450px]">
              <CardsResumo
                crescimento={crescimento}
                maiorMenor={maiorMenor}
                primeiroSegundo={primeiroSegundo}
                rotuloPlural={textos.plural}
              />
            </div>

            {/* Coluna Direita: Gráfico (Estilo Apple - Clean) */}
            <div className="lg:col-span-8 bg-white rounded-[24px] shadow-[0_2px_12px_rgba(0,0,0,0.03)] border border-gray-100 p-8 flex flex-col h-full min-h-[450px]">
              <h2 className="text-[17px] font-semibold text-gray-800 mb-6 tracking-tight">
                Distribuição por Região
              </h2>
              <div className="flex-1 w-full h-full relative">
                <GraficoRegioesRanking dadosRanking={painel.rankingCompleto} />
              </div>
            </div>
          </div>
        </>
      }

      {/* Dados por estado: seletor + distribuição + ranking + histórico num só cartão */}
      <PainelEstado
        ufAtiva={ufAtiva}
        onSelecionarUF={selecionarUF}
        dadosEstados={painel.dadosRegioes}
        cidades={dadosUF.cidades}
        ultimosCincoAnos={dadosUF.ultimosCincoAnos}
        carregando={dadosUF.carregando}
        erro={dadosUF.erro}
        rotuloPlural={textos.plural}
      />

      {/* Comparativo entre estados */}
      <section className="mt-8" aria-labelledby={ids.comparativo}>
        <Card className="p-6">
          <h2 id={ids.comparativo} className="pb-4 text-center font-medium text-gray-800">
            Comparativo histórico entre estados
          </h2>
          <OverlayCarregando
            visivel={comparativo.carregando}
            texto="Buscando dados comparativos..."
          />

          <div className="mb-6 flex flex-col gap-6 sm:flex-row">
            <div className="flex-1">
              <StateSelect label="Localidade principal" value={estado1} onChange={setEstado1} />
            </div>
            <div
              className="hidden items-center justify-center pt-6 font-medium text-gray-600 sm:flex"
              aria-hidden="true">
              VS
            </div>
            <div className="flex-1">
              <StateSelect
                label="Comparar com (opcional)"
                value={estado2}
                onChange={setEstado2}
                disabled={!estado1}
              />
            </div>
          </div>

          {comparativo.erro && <AlertaErro mensagem={comparativo.erro} />}

          {estado1 ?
            <Suspense fallback={<Esqueleto altura="h-48" />}>
              <GraficoComparativoEstados
                dadosEstado1={comparativo.dadosE1}
                dadosEstado2={comparativo.dadosE2}
                nomeEstado1={estado1}
                nomeEstado2={estado2}
              />
            </Suspense>
          : <div className="flex h-48 items-center justify-center rounded-lg border-2 border-dashed border-gray-300 bg-gray-50 px-4 text-center text-gray-700">
              Selecione uma localidade principal para iniciar a comparação.
            </div>
          }
        </Card>
      </section>

      {/* Busca por município */}
      <section className="mt-8" aria-labelledby={ids.municipio}>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <Card className="flex min-h-[450px] flex-col lg:col-span-2">
            <h2 id={ids.municipio} className="pb-4 text-center font-medium text-gray-800">
              Evolução histórica por município
            </h2>

            <form
              onSubmit={aoBuscarMunicipio}
              noValidate
              className="flex flex-col items-start gap-4 sm:flex-row sm:items-end">
              <div className="w-full flex-1">
                <TextInput
                  label="Município principal"
                  placeholder="Ex: Ibiúna"
                  value={busca.municipio1}
                  onChange={(e) => busca.setMunicipio1(e.target.value)}
                  maxLength={80}
                  autoComplete="off"
                  aria-describedby={busca.erro ? ids.erroMunicipio : undefined}
                />
              </div>
              <div className="w-full flex-1">
                <TextInput
                  label="Comparar com (opcional)"
                  placeholder="Ex: São Roque"
                  value={busca.municipio2}
                  onChange={(e) => busca.setMunicipio2(e.target.value)}
                  maxLength={80}
                  autoComplete="off"
                  disabled={!busca.municipio1}
                />
              </div>
              <button
                type="submit"
                disabled={busca.carregando || !busca.municipio1.trim()}
                className={`rounded-lg bg-blue-700 px-4 py-2 text-white transition-colors hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-60 ${FOCO}`}>
                {busca.carregando ? 'Buscando…' : 'Buscar'}
              </button>
            </form>

            <div className="mt-3 min-h-6" role="status" aria-live="polite">
              {busca.carregando && <p className="text-sm text-gray-700">Buscando dados…</p>}
              {!busca.carregando && municipioSemDados && (
                <p className="text-sm text-gray-700">
                  Nenhum dado encontrado para “{r.nome1}”. Verifique a grafia.
                </p>
              )}
              {!busca.carregando && !municipioSemDados && comparadoSemDados && (
                <p className="text-sm text-gray-700">
                  Nenhum dado encontrado para “{r.nome2}”. Exibindo só “{r.nome1}”.
                </p>
              )}
            </div>
            {busca.erro && (
              <div id={ids.erroMunicipio}>
                <AlertaErro mensagem={busca.erro} />
              </div>
            )}

            <div className="mt-4 flex-1">
              {r && !municipioSemDados && (
                <Suspense fallback={<Esqueleto />}>
                  {r.nome2 && r.dados2.length > 0 ?
                    <GraficoComparativoEstados
                      dadosEstado1={r.dados1}
                      dadosEstado2={r.dados2}
                      nomeEstado1={r.nome1}
                      nomeEstado2={r.nome2}
                    />
                  : <GraficoEvolucaoAnual dados={r.dados1} />}
                </Suspense>
              )}
            </div>
          </Card>

          <div className="h-full">
            <Suspense fallback={<Esqueleto altura="h-full min-h-48" />}>
              <ListaCategorias />
            </Suspense>
          </div>
        </div>
      </section>

      {/* Região Metropolitana de Sorocaba: evolução por cidade, filtrada pelo segmento da página */}
      {servicoRms && textos.segmentoCadastur && (
        <Suspense
          fallback={
            <div className="mt-8">
              <Esqueleto />
            </div>
          }>
          <SecaoRms
            key={textos.segmentoCadastur}
            servico={servicoRms}
            segmento={textos.segmentoCadastur}
            rotuloPlural={textos.plural}
          />
        </Suspense>
      )}
    </main>
  );
}