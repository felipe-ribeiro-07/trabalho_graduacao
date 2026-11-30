// components/home/GraficoCorridaRms.tsx
import { useEffect, useMemo, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer } from 'recharts';
import { useTotaisRmsPorSegmento } from '../../hooks/useTotaisPorRMSRSeguimento';
// ajuste o caminho/nome conforme o arquivo do seu service
import AcampamentosTuristicosServices from '../../services/acampamentos_turisticos';

const TOP_N = 10;            // quantas barras aparecem
const ROW_H = 38;            // altura de cada linha
const BAR_H = 28;            // altura da barra dentro da linha
const INTERVALO_MS = 1100;   // tempo entre um ano e outro
const TRANSICAO_MS = 900;    // deve ser menor que o intervalo
const MARGIN = { top: 10, right: 90, bottom: 10, left: 220 };

const PALETA = [
  '#2563eb', '#16a34a', '#dc2626', '#d97706', '#7c3aed',
  '#0891b2', '#db2777', '#65a30d', '#ea580c', '#4f46e5',
  '#0d9488', '#c026d3', '#ca8a04', '#475569', '#e11d48',
];

interface Linha {
  segmento: string;
  total: number;
  rank: number;
  visivel: boolean;
  cor: string;
}

const fmt = (n: number) => n.toLocaleString('pt-BR');

// Barra customizada: a posição vertical vem do rank (com transição CSS),
// o comprimento vem da escala do recharts.
function BarraCorrida(props: any) {
  const x: number = props.x ?? 0;
  const largura = Math.max(props.width ?? 0, 0);
  const l: Linha = props.payload;

  const y = (l.visivel ? l.rank : TOP_N) * ROW_H + MARGIN.top;
  const nome = l.segmento.length > 30 ? `${l.segmento.slice(0, 29).trimEnd()}…` : l.segmento;

  return (
    <g
      style={{
        transform: `translateY(${y}px)`,
        opacity: l.visivel ? 1 : 0,
        transition: `transform ${TRANSICAO_MS}ms ease, opacity ${TRANSICAO_MS}ms ease`,
      }}
    >
      <title>{l.segmento}</title>
      <text
        x={x - 10}
        y={BAR_H / 2}
        textAnchor="end"
        dominantBaseline="central"
        fontSize={13}
        fill="currentColor"
        fontFamily="inherit"
      >
        {nome}
      </text>
      <rect
        x={x}
        y={0}
        height={BAR_H}
        rx={6}
        fill={l.cor}
        style={{ width: largura, transition: `width ${TRANSICAO_MS}ms linear` }}
      />
      <g
        style={{
          transform: `translateX(${largura}px)`,
          transition: `transform ${TRANSICAO_MS}ms linear`,
        }}
      >
        <text
          x={x + 8}
          y={BAR_H / 2}
          dominantBaseline="central"
          fontSize={13}
          fontWeight={600}
          fill="currentColor"
          fontFamily="inherit"
        >
          {fmt(l.total)}
        </text>
      </g>
    </g>
  );
}

export default function GraficoCorridaRms() {
  const { data, anos, totalGeral, loading, error, recarregar } = useTotaisRmsPorSegmento(
    AcampamentosTuristicosServices
  );
  const [idx, setIdx] = useState(0);
  const [tocando, setTocando] = useState(true);

  const ultimo = anos.length - 1;
  const anoAtual = anos[idx];

  // ordem estável (alfabética): o índice de cada barra no recharts nunca muda
  const segmentos = useMemo(
    () => (data ? Object.keys(data).sort((a, b) => a.localeCompare(b, 'pt-BR')) : []),
    [data]
  );

  const linhas = useMemo<Linha[]>(() => {
    if (!data || anoAtual === undefined) return [];

    const base = segmentos.map((segmento, i) => ({
      segmento,
      total: data[segmento]?.[String(anoAtual)] ?? 0,
      cor: PALETA[i % PALETA.length],
    }));

    const ranking = new Map(
      [...base].sort((a, b) => b.total - a.total).map((l, i) => [l.segmento, i])
    );

    return base.map(l => {
      const rank = ranking.get(l.segmento)!;
      return { ...l, rank, visivel: l.total > 0 && rank < TOP_N };
    });
  }, [data, segmentos, anoAtual]);

  const maxVisivel = useMemo(
    () => Math.max(1, ...linhas.filter(l => l.visivel).map(l => l.total)),
    [linhas]
  );

  const totalDoAno = anoAtual !== undefined ? totalGeral?.[String(anoAtual)] ?? 0 : 0;

  // avanço automático
  useEffect(() => {
    if (!tocando || ultimo < 0) return;
    const t = setInterval(() => setIdx(i => Math.min(i + 1, ultimo)), INTERVALO_MS);
    return () => clearInterval(t);
  }, [tocando, ultimo]);

  // para ao chegar no último ano
  useEffect(() => {
    if (ultimo >= 0 && idx >= ultimo) setTocando(false);
  }, [idx, ultimo]);

  const alternar = () => {
    if (idx >= ultimo) setIdx(0);
    setTocando(t => !t);
  };

  const reiniciar = () => {
    setIdx(0);
    setTocando(true);
  };

  if (loading) return <p>Carregando gráfico...</p>;
  if (error) {
    return (
      <div>
        <p>{error}</p>
        <button onClick={recarregar}>Tentar novamente</button>
      </div>
    );
  }
  if (anos.length === 0) return <p>Sem dados para exibir.</p>;

  return (
    <section
      aria-label="Corrida de segmentos do CADASTUR por ano na Região Metropolitana de Sorocaba"
      className="text-white"
    >
      <p style={{ marginBottom: 8 }}>
        Total da RMS em {anoAtual}: <strong>{fmt(totalDoAno)}</strong>
      </p>

      <div style={{ position: 'relative', width: '100%' }}>
        <ResponsiveContainer width="100%" height={TOP_N * ROW_H + MARGIN.top + MARGIN.bottom}>
          <BarChart data={linhas} layout="vertical" margin={MARGIN}>
            <XAxis type="number" domain={[0, maxVisivel * 1.08]} hide />
            <YAxis type="category" dataKey="segmento" hide />
            <Bar
              dataKey="total"
              isAnimationActive={false}
              shape={(props: any) => <BarraCorrida {...props} />}
            />
          </BarChart>
        </ResponsiveContainer>

        <div
          aria-hidden
          style={{
            position: 'absolute',
            right: 16,
            bottom: 8,
            fontSize: 96,
            fontWeight: 800,
            lineHeight: 1,
            opacity: 0.15,
            pointerEvents: 'none',
          }}
        >
          {anoAtual}
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 12 }}>
        <button onClick={alternar}>{tocando ? 'Pausar' : idx >= ultimo ? 'Repetir' : 'Play'}</button>
        <button onClick={reiniciar}>Reiniciar</button>
        <input
          type="range"
          min={0}
          max={ultimo}
          value={idx}
          onChange={e => {
            setTocando(false);
            setIdx(Number(e.target.value));
          }}
          aria-label="Ano"
          style={{ flex: 1 }}
        />
        <strong>{anoAtual}</strong>
      </div>
    </section>
  );
}