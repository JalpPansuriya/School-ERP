import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { SubjectMark } from '@/store/selectors';
import { SUBJECT_COLORS } from '@/data/constants';

function ChartTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: Array<{ payload?: SubjectMark }>;
}) {
  const point = payload?.[0]?.payload;
  if (!active || !point) return null;
  return (
    <div className="rounded-xl border border-ink-100 bg-white px-3 py-2 text-xs shadow-pop">
      <p className="font-bold text-ink-800">{point.subject}</p>
      <p className="mt-0.5 text-ink-500">
        Average <span className="font-semibold text-ink-800">{point.percent}%</span>
      </p>
    </div>
  );
}

export function SubjectBar({ data }: { data: SubjectMark[] }) {
  const height = Math.max(180, data.length * 46 + 36);
  return (
    <div className="w-full" style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          layout="vertical"
          margin={{ top: 4, right: 16, left: 0, bottom: 0 }}
          barCategoryGap="30%"
        >
          <CartesianGrid strokeDasharray="4 4" horizontal={false} stroke="#EDEAF4" />
          <XAxis
            type="number"
            domain={[0, 100]}
            ticks={[0, 25, 50, 75, 100]}
            axisLine={false}
            tickLine={false}
            tick={{ fill: '#98A2B3', fontSize: 11 }}
            tickFormatter={(value) => `${value}%`}
          />
          <YAxis
            type="category"
            dataKey="subject"
            axisLine={false}
            tickLine={false}
            width={96}
            tick={{ fill: '#475467', fontSize: 12, fontWeight: 500 }}
          />
          <Tooltip cursor={{ fill: 'rgba(124,58,237,0.05)' }} content={<ChartTooltip />} />
          <Bar dataKey="percent" radius={[0, 7, 7, 0]} maxBarSize={22}>
            {data.map((entry) => (
              <Cell key={entry.subject} fill={SUBJECT_COLORS[entry.subject] ?? '#7C3AED'} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
