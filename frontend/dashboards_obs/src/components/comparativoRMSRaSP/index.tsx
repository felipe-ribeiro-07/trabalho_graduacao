import { useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ReferenceArea,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useTotaisRmsPorCidade } from '../../hooks/useRMS.ts';
import { useTotaisSp } from '../../hooks/useTotaisSP.ts';
import type { ServicoTotaisRms } from '../../types/rmsr.ts';

interface Props {
  servico: ServicoTotaisRms;
  /** ano com dados parciais (sombreado nos gráficos) */
  anoParcial?: number;
  segmentosIniciais?: string[];
}

interface Ponto {
  ano: number;
  rmsr: number;
  sp: number;
  participacao: number | null;
  indiceRmsr: number | null;
  indiceSp: number | null;
}

const COR_RMSR = '#16a34a';
const COR_SP = '#2563eb';
const COR_EIXO = '#6b7280';
const FOCO =
  'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-700';

const fmt = (n: number) => n.toLocaleString('pt-BR');
const fmtPct = (n: number) => `${n.toLocaleString('pt-BR', { maximumFractionDigits: 2 })}%`;

/** Grupos conforme o art. 21 da Lei 11.771/2008 (nomes iguais aos da whitelist do backend). */
const GRUPOS: Record<string, { rotulo: string; ajuda: string; segmentos: string[] }> = {
  obrigatorios: {
    rotulo: 'Obrigatórios',
    ajuda: 'Cadastro obrigatório (caput do art. 21 da Lei 11.771/2008).',
    segmentos: [
      'Agência de Turismo',
      'Meio de Hospedagem',
      'Transportadora Turística',
      'Organizadora de Eventos',
      'Parque Temático',
      'Empreendimento de Entretenimento e Lazer',
      'Acampamento Turístico',
    ],
  },
  facultativos: {
    rotulo: 'Facultativos',
    ajuda: 'Cadastro facultativo (§ 1º do art. 21 da Lei 11.771/2008).',
    segmentos: [
      'Restaurante, Cafeteria, Bar e Similares',
      'Prestadores de Serviço Especializados',
      'Locadora de Veículos para Turistas',
      'Prestador de Infraestrutura para Eventos',
      'Casa de Espetáculos e Equipamento de Animação Turística',
      'Centro de Convenções',
      'Empreendimento de Apoio ao Turismo Náutico ou à Pesca Desportiva',
    ],
  },
  guias: {
    rotulo: 'Guias',
    ajuda: 'Guias de turismo (Lei 8.623/1993).',
    segmentos: ['Guia de Turismo'],
  },
};

const mesmosItens = (a: string[], b: string[]) =>
  a.length === b.length && a.every((x) => b.includes(x));

function baixarCsv(pontos: Ponto[]) {
  const linhas = [
    ['Ano', 'RMSR', 'SP', 'Participação (%)'].join(';'),
    ...pontos.map((p) =>
      [
        p.ano,
        p.rmsr,
        p.sp,
        p.participacao === null ? '' : p.participacao.toFixed(2).replace('.', ','),
      ].join(';')
    ),
  ];
  // BOM para o Excel abrir os acentos corretamente
  const blob = new Blob(['\uFEFF' + linhas.join('\n')], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'rmsr-sp-registros-por-ano.csv';
  a.click();
  URL.revokeObjectURL(url);
}

function Opcao({
  ativo,
  onClick,
  children,
  pequeno = false,
}: {
  ativo: boolean;
  onClick: () => void;
  children: ReactNode;
  pequeno?: boolean;
}) {
  return (
    <button
      type="button"
      aria-pressed={ativo}
      onClick={onClick}
      className={`${FOCO} rounded-full border transition-colors ${
        pequeno ? 'px-3 py-1 text-xs' : 'px-3.5 py-1.5 text-sm'
      } ${
        ativo
          ? 'border-green-700 bg-green-700 text-white'
          : 'border-gray-300 bg-white text-gray-700 hover:bg-gray-50'
      }`}
    >
      {children}
    </button>
  );
}

function TooltipAbsolutos({
  active,
  payload,
}: {
  active?: boolean;
  payload?: { payload: Ponto }[];
}) {
  if (!active || !payload?.length) return null;
  const p = payload[0].payload;
  return (
    <div className="rounded-lg border border-gray-200 bg-white p-2.5 text-xs shadow-md tabular-nums">
      <p className="font-semibold text-gray-900">{p.ano}</p>
      <p style={{ color: COR_RMSR }}>RMSR: {fmt(p.rmsr)} registros</p>
      <p style={{ color: COR_SP }}>SP: {fmt(p.sp)} registros</p>
      {p.participacao !== null && <p className="text-gray-700">Participação: {fmtPct(p.participacao)}</p>}
      {p.indiceRmsr !== null && p.indiceSp !== null && (
        <p className="text-gray-700">
          Índice: RMSR {fmt(Math.round(p.indiceRmsr))}, SP {fmt(Math.round(p.indiceSp))}
        </p>
      )}
    </div>
  );
}

export default function ComparativoRmsrSp({
  servico,
  anoParcial = 2026,
  segmentosIniciais = [],
}: Props) {
  const rms = useTotaisRmsPorCidade(servico, { segmentosIniciais, buscarAoMontar: false });
  const sp = useTotaisSp();
  const [anoBase, setAnoBase] = useState<number | null>(null);

  // Busca automática: na montagem e a cada mudança de seleção (com pequeno atraso).
  const { buscar } = rms;
  useEffect(() => {
    const t = setTimeout(() => void buscar(), 250);
    return () => clearTimeout(t);
  }, [buscar]);

  const nomesSegmentos = useMemo(() => Object.keys(sp.data?.segmentos ?? {}), [sp.data]);

  // Série anual: RMSR (soma das cidades) e SP, sempre para os mesmos segmentos.
  const serie = useMemo(() => {
    if (!rms.resultado || !sp.data) return null;
    const { segmentos: usados, dados } = rms.resultado;
    const spData = sp.data;

    const rmsPorAno = new Map<number, number>();
    for (const porAno of Object.values(dados.cidades)) {
      for (const [ano, total] of Object.entries(porAno)) {
        rmsPorAno.set(Number(ano), (rmsPorAno.get(Number(ano)) ?? 0) + Number(total));
      }
    }

    const spPorAno = new Map<number, number>();
    for (const ano of spData.anos) {
      const total = usados.length
        ? usados.reduce((acc, s) => acc + (spData.segmentos[s]?.[ano] ?? 0), 0)
        : spData.totalGeral[ano] ?? 0;
      spPorAno.set(ano, total);
    }

    const anos = [...new Set([...rmsPorAno.keys(), ...spPorAno.keys()])].sort((a, b) => a - b);
    return anos.map((ano) => ({
      ano,
      rmsr: rmsPorAno.get(ano) ?? 0,
      sp: spPorAno.get(ano) ?? 0,
    }));
  }, [rms.resultado, sp.data]);

  // Anos em que os dois têm dados (candidatos a ano-base do índice).
  const anosBase = useMemo(
    () => (serie ?? []).filter((p) => p.rmsr > 0 && p.sp > 0).map((p) => p.ano),
    [serie]
  );
  const anoBaseEfetivo = anoBase !== null && anosBase.includes(anoBase) ? anoBase : anosBase[0];

  const pontos: Ponto[] = useMemo(() => {
    if (!serie) return [];
    const base = serie.find((p) => p.ano === anoBaseEfetivo);
    return serie.map((p) => ({
      ...p,
      participacao: p.sp > 0 ? (p.rmsr / p.sp) * 100 : null,
      indiceRmsr: base && p.ano >= base.ano ? (p.rmsr / base.rmsr) * 100 : null,
      indiceSp: base && p.ano >= base.ano ? (p.sp / base.sp) * 100 : null,
    }));
  }, [serie, anoBaseEfetivo]);

  const carregando = rms.carregando || sp.loading;
  const mensagemErro = rms.erro
    ? rms.erro
    : sp.error
      ? 'Não foi possível carregar os totais de SP. Recarregue a página.'
      : null;

  const temDados = pontos.some((p) => p.sp > 0);
  const primeiraCarga = carregando && !temDados;
  const atualizando = carregando && temDados;

  const ultimo = [...pontos].reverse().find((p) => p.sp > 0);
  const primeiro = pontos.find((p) => p.participacao !== null && p.participacao > 0);

  // Seleção atual: qual opção rápida está ativa?
  const presetAtivo =
    rms.segmentos.length === 0
      ? 'todos'
      : (Object.entries(GRUPOS).find(([, g]) => mesmosItens(rms.segmentos, g.segmentos))?.[0] ??
        null);
  const n = rms.segmentos.length;
  const descricaoSelecao =
    presetAtivo === 'todos'
      ? 'Soma de todos os segmentos.'
      : presetAtivo
        ? GRUPOS[presetAtivo].ajuda
        : n === 1
          ? 'Um segmento selecionado.'
          : `${n} segmentos selecionados.`;

  // Sombreia o ano parcial (do ano anterior até ele, para a área ficar visível).
  const idxParcial = pontos.findIndex((p) => p.ano === anoParcial);
  const areaParcial =
    idxParcial > 0 ? (
      <ReferenceArea
        x1={pontos[idxParcial - 1].ano}
        x2={anoParcial}
        fill="#9ca3af"
        fillOpacity={0.14}
        label={{ value: 'parcial', fontSize: 10, fill: COR_EIXO, position: 'insideTop' }}
      />
    ) : null;

  const rotuloParticipacao =
    ultimo && primeiro
      ? `Participação da RMSR em SP: de ${fmtPct(primeiro.participacao ?? 0)} em ${primeiro.ano} para ${fmtPct(ultimo.participacao ?? 0)} em ${ultimo.ano}.`
      : 'Participação da RMSR em SP por ano.';
  const rotuloIndice =
    ultimo && ultimo.indiceRmsr !== null && ultimo.indiceSp !== null
      ? `Crescimento com ${anoBaseEfetivo} igual a 100: em ${ultimo.ano}, RMSR ${fmt(Math.round(ultimo.indiceRmsr))} e SP ${fmt(Math.round(ultimo.indiceSp))}.`
      : 'Crescimento relativo da RMSR e de SP.';

  const eixo = { tick: { fontSize: 11, fill: COR_EIXO }, axisLine: false, tickLine: false } as const;

  return (
    <section
      aria-labelledby="titulo-comparativo"
      className="rounded-2xl border border-gray-200 bg-white p-5 sm:p-6"
    >
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 id="titulo-comparativo" className="text-xl font-semibold text-gray-900">
            RMSR e estado de São Paulo
          </h2>
          <p className="mt-1 max-w-prose text-sm text-gray-600">
            Quanto dos registros do CADASTUR em SP está na região de Sorocaba, e como cada
            recorte cresce.
          </p>
        </div>
        <button
          type="button"
          onClick={() => baixarCsv(pontos.filter((p) => p.rmsr > 0 || p.sp > 0))}
          disabled={!temDados}
          className={`${FOCO} rounded-lg border border-gray-300 px-3.5 py-1.5 text-sm text-gray-800 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50`}
        >
          Baixar CSV
        </button>
      </header>

      {/* Seleção de segmentos */}
      <div className="mt-5">
        <div role="group" aria-label="Segmentos" className="flex flex-wrap items-center gap-2">
          <span className="mr-1 text-sm font-medium text-gray-700">Segmentos</span>
          <Opcao
            ativo={presetAtivo === 'todos'}
            onClick={() => presetAtivo !== 'todos' && rms.limparSegmentos()}
          >
            Todos
          </Opcao>
          {Object.entries(GRUPOS).map(([id, g]) => (
            <Opcao
              key={id}
              ativo={presetAtivo === id}
              onClick={() => presetAtivo !== id && rms.setSegmentos(g.segmentos)}
            >
              {g.rotulo}
            </Opcao>
          ))}
        </div>
        <p className="mt-2 text-xs text-gray-500" aria-live="polite">
          {descricaoSelecao}
        </p>

        {nomesSegmentos.length > 0 && (
          <details className="mt-2">
            <summary
              className={`${FOCO} w-fit cursor-pointer rounded text-sm text-green-800 hover:underline`}
            >
              Ajustar segmentos{n > 0 ? ` (${n} selecionados)` : ''}
            </summary>
            <div className="mt-3 flex flex-wrap gap-2">
              {nomesSegmentos.map((nome) => (
                <Opcao
                  key={nome}
                  pequeno
                  ativo={rms.segmentos.includes(nome)}
                  onClick={() => rms.alternarSegmento(nome)}
                >
                  {nome}
                </Opcao>
              ))}
            </div>
          </details>
        )}
      </div>

      {/* Erro */}
      {mensagemErro && (
        <div
          role="alert"
          className="mt-6 flex flex-wrap items-center gap-3 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800"
        >
          <span>{mensagemErro}</span>
          {rms.erro && (
            <button
              type="button"
              onClick={() => void rms.buscar()}
              className={`${FOCO} rounded-lg border border-red-300 bg-white px-3 py-1 text-red-800 hover:bg-red-100`}
            >
              Tentar novamente
            </button>
          )}
        </div>
      )}

      {/* Carregamento inicial */}
      {primeiraCarga && !mensagemErro && (
        <div role="status" className="mt-6 grid gap-8 xl:grid-cols-2">
          <span className="sr-only">Carregando comparativo…</span>
          <div className="h-72 rounded-lg bg-gray-100 motion-safe:animate-pulse" />
          <div className="h-72 rounded-lg bg-gray-100 motion-safe:animate-pulse" />
        </div>
      )}

      {/* Vazio */}
      {!carregando && !mensagemErro && !temDados && (
        <p className="mt-6 rounded-lg bg-gray-50 p-4 text-sm text-gray-600">
          Não há registros para esta seleção. Escolha outros segmentos para comparar.
        </p>
      )}

      {/* Resultado */}
      {temDados && ultimo && !mensagemErro && (
        <div
          aria-busy={carregando}
          className={`transition-opacity ${atualizando ? 'opacity-50' : 'opacity-100'}`}
        >
          <div className="mt-6 border-t border-gray-200 pt-5" aria-live="polite">
            <p className="text-2xl font-semibold text-gray-900 tabular-nums">
              Em {ultimo.ano}
              {ultimo.ano === anoParcial ? ' (parcial)' : ''}, a RMSR tem{' '}
              {fmtPct(ultimo.participacao ?? 0)} dos registros de SP.
            </p>
            <p className="mt-1 text-sm text-gray-600 tabular-nums">
              {fmt(ultimo.rmsr)} de {fmt(ultimo.sp)} registros
              {primeiro && primeiro.ano !== ultimo.ano
                ? `. Em ${primeiro.ano}, eram ${fmtPct(primeiro.participacao ?? 0)}.`
                : '.'}
            </p>
          </div>

          <div className="mt-6 grid gap-8 xl:grid-cols-2">
            <figure>
              <figcaption>
                <h3 className="text-sm font-semibold text-gray-900">Participação da RMSR em SP</h3>
                <p className="text-xs text-gray-500">
                  Percentual dos registros do estado que estão na região, ano a ano.
                </p>
              </figcaption>
              <div role="img" aria-label={rotuloParticipacao} className="mt-3">
                <ResponsiveContainer width="100%" height={260}>
                  <LineChart
                    data={pontos}
                    syncId="rmsr-sp"
                    margin={{ top: 16, right: 12, bottom: 0, left: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                    <XAxis dataKey="ano" {...eixo} />
                    <YAxis
                      {...eixo}
                      width={48}
                      domain={[0, 'auto']}
                      tickFormatter={(v: number) =>
                        `${v.toLocaleString('pt-BR', { maximumFractionDigits: 1 })}%`
                      }
                    />
                    <Tooltip content={<TooltipAbsolutos />} />
                    {areaParcial}
                    <Line
                      type="monotone"
                      dataKey="participacao"
                      name="Participação"
                      stroke={COR_RMSR}
                      strokeWidth={2.5}
                      dot={false}
                      activeDot={{ r: 4 }}
                      connectNulls
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </figure>

            <figure>
              <figcaption className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <h3 className="text-sm font-semibold text-gray-900">Crescimento relativo</h3>
                  <p className="text-xs text-gray-500">
                    100 equivale ao ano-base. Mostra quanto cada recorte cresceu desde então.
                  </p>
                </div>
                {anosBase.length > 0 && (
                  <label className="flex items-center gap-2 text-xs text-gray-600">
                    Ano-base
                    <select
                      value={anoBaseEfetivo}
                      onChange={(e) => setAnoBase(Number(e.target.value))}
                      className={`${FOCO} rounded-lg border border-gray-300 bg-white px-2 py-1 text-sm text-gray-800`}
                    >
                      {anosBase.map((a) => (
                        <option key={a} value={a}>
                          {a}
                        </option>
                      ))}
                    </select>
                  </label>
                )}
              </figcaption>
              <div role="img" aria-label={rotuloIndice} className="mt-3">
                <ResponsiveContainer width="100%" height={260}>
                  <LineChart
                    data={pontos}
                    syncId="rmsr-sp"
                    margin={{ top: 16, right: 12, bottom: 0, left: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                    <XAxis dataKey="ano" {...eixo} />
                    <YAxis {...eixo} width={48} />
                    <Tooltip content={<TooltipAbsolutos />} />
                    <Legend verticalAlign="top" height={28} iconType="plainline" />
                    {areaParcial}
                    <Line
                      type="monotone"
                      dataKey="indiceRmsr"
                      name="RMSR"
                      stroke={COR_RMSR}
                      strokeWidth={2.5}
                      dot={false}
                      activeDot={{ r: 4 }}
                      connectNulls
                    />
                    <Line
                      type="monotone"
                      dataKey="indiceSp"
                      name="SP"
                      stroke={COR_SP}
                      strokeWidth={2.5}
                      strokeDasharray="6 3"
                      dot={false}
                      activeDot={{ r: 4 }}
                      connectNulls
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </figure>
          </div>

          <details className="mt-6">
            <summary
              className={`${FOCO} w-fit cursor-pointer rounded text-sm text-green-800 hover:underline`}
            >
              Ver dados em tabela
            </summary>
            <div className="mt-3 max-h-80 overflow-auto rounded-lg border border-gray-200">
              <table className="w-full text-sm tabular-nums">
                <caption className="sr-only">Registros por ano na RMSR e em SP</caption>
                <thead className="sticky top-0 bg-gray-50 text-gray-600">
                  <tr>
                    <th scope="col" className="px-3 py-2 text-left font-medium">Ano</th>
                    <th scope="col" className="px-3 py-2 text-right font-medium">RMSR</th>
                    <th scope="col" className="px-3 py-2 text-right font-medium">SP</th>
                    <th scope="col" className="px-3 py-2 text-right font-medium">Participação</th>
                  </tr>
                </thead>
                <tbody>
                  {pontos
                    .filter((p) => p.rmsr > 0 || p.sp > 0)
                    .map((p) => (
                      <tr key={p.ano} className="border-t border-gray-100">
                        <th scope="row" className="px-3 py-1.5 text-left font-normal">
                          {p.ano}
                          {p.ano === anoParcial ? ' (parcial)' : ''}
                        </th>
                        <td className="px-3 py-1.5 text-right">{fmt(p.rmsr)}</td>
                        <td className="px-3 py-1.5 text-right">{fmt(p.sp)}</td>
                        <td className="px-3 py-1.5 text-right">
                          {p.participacao === null ? '-' : fmtPct(p.participacao)}
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </details>

          <p className="mt-4 max-w-prose text-xs text-gray-500">
            {idxParcial >= 0 ? `${anoParcial} tem apenas dados parciais. ` : ''}
            Os valores são contagens de registros do CADASTUR, e a participação compara contagens
            do mesmo ano.
          </p>
        </div>
      )}
    </section>
  );
}