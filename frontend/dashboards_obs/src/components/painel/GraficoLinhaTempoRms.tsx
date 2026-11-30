// components/GraficoLinhaTempoRms.tsx
import { useMemo } from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import type { PontoLinhaDoTempo } from '../../types/rmsr';

interface GraficoProps {
  /** `serie` retornada pelo endpoint: [{ ano: 2021, Sorocaba: 120, Itu: 28, ... }] */
  dados: PontoLinhaDoTempo[];
  /** quantas cidades desenhar (as de maior total no período); evita 27 linhas ilegíveis */
  maxCidades?: number;
}

// a primeira cor é a mesma do gráfico de barras
const CORES = ['#1013b9', '#e11d48', '#059669', '#d97706', '#7c3aed', '#0891b2', '#475569', '#db2777'];

export function GraficoLinhaTempoRms({ dados, maxCidades = 6 }: GraficoProps) {
  // cidades com maior total acumulado no período
  const cidades = useMemo(() => {
    const totais: Record<string, number> = {};
    for (const ponto of dados ?? []) {
      for (const [chave, valor] of Object.entries(ponto)) {
        if (chave === 'ano') continue;
        totais[chave] = (totais[chave] ?? 0) + Number(valor);
      }
    }
    return Object.entries(totais)
      .filter(([, total]) => total > 0)
      .sort((a, b) => b[1] - a[1])
      .slice(0, maxCidades)
      .map(([cidade]) => cidade);
  }, [dados, maxCidades]);

  if (!dados || dados.length === 0 || cidades.length === 0) {
    return (
      <div className="flex items-center justify-center h-[280px] sm:h-[350px] lg:h-[450px] bg-gray-50 border border-gray-200 rounded-lg text-gray-500 text-sm">
        Nenhum dado disponível para este filtro.
      </div>
    );
  }

  return (
    <div className="w-full h-[320px] sm:h-[380px] lg:h-[450px]">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={dados} margin={{ top: 10, right: 30, left: 10, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} />

          <XAxis dataKey="ano" tick={{ fontSize: 12 }} />
          <YAxis tick={{ fontSize: 12 }} allowDecimals={false} width={50} />

          <Tooltip cursor={{ stroke: '#d1d5db' }} />
          <Legend wrapperStyle={{ fontSize: 12 }} />

          {cidades.map((cidade, i) => (
            <Line
              key={cidade}
              type="monotone"
              dataKey={cidade}
              stroke={CORES[i % CORES.length]}
              strokeWidth={2}
              dot={{ r: 3 }}
              activeDot={{ r: 5 }}
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}