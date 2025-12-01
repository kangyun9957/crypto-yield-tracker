import { useState } from 'react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, Area, AreaChart } from 'recharts';
import { usePriceHistory } from '../../hooks/useCrypto';
import { Loading } from '../common/Loading';

interface PriceChartProps {
  coinId: string;
}

const timeframes = [
  { label: '7일', days: 7 },
  { label: '30일', days: 30 },
  { label: '90일', days: 90 },
  { label: '1년', days: 365 },
];

export function PriceChart({ coinId }: PriceChartProps) {
  const [days, setDays] = useState(30);
  const { data: history, isLoading, error } = usePriceHistory(coinId, days);

  if (isLoading) {
    return (
      <div className="card h-80">
        <Loading />
      </div>
    );
  }

  if (error || !history) {
    return (
      <div className="card h-80 flex items-center justify-center text-gray-400">
        차트 데이터를 불러올 수 없습니다.
      </div>
    );
  }

  const chartData = history.prices.map(([timestamp, price]) => ({
    date: new Date(timestamp),
    price,
  }));

  const isUp = chartData.length > 1 && chartData[chartData.length - 1].price >= chartData[0].price;
  const color = isUp ? '#3fb950' : '#f85149';

  const formatDate = (date: Date) => {
    if (days <= 7) {
      return date.toLocaleDateString('ko-KR', { month: 'short', day: 'numeric', hour: '2-digit' });
    }
    return date.toLocaleDateString('ko-KR', { month: 'short', day: 'numeric' });
  };

  const formatPrice = (price: number) => {
    if (price >= 1) return `$${price.toLocaleString('en-US', { maximumFractionDigits: 2 })}`;
    return `$${price.toPrecision(4)}`;
  };

  return (
    <div className="card">
      {/* 기간 선택 */}
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold">가격 차트</h3>
        <div className="flex space-x-1">
          {timeframes.map(tf => (
            <button
              key={tf.days}
              onClick={() => setDays(tf.days)}
              className={`px-3 py-1 text-sm rounded transition-colors ${
                days === tf.days
                  ? 'bg-crypto-primary text-white'
                  : 'bg-crypto-card text-gray-400 hover:text-white'
              }`}
            >
              {tf.label}
            </button>
          ))}
        </div>
      </div>

      {/* 차트 */}
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData}>
            <defs>
              <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={color} stopOpacity={0.3} />
                <stop offset="95%" stopColor={color} stopOpacity={0} />
              </linearGradient>
            </defs>
            <XAxis
              dataKey="date"
              tickFormatter={formatDate}
              tick={{ fill: '#6b7280', fontSize: 12 }}
              axisLine={{ stroke: '#30363d' }}
              tickLine={false}
              interval="preserveStartEnd"
            />
            <YAxis
              domain={['auto', 'auto']}
              tickFormatter={formatPrice}
              tick={{ fill: '#6b7280', fontSize: 12 }}
              axisLine={false}
              tickLine={false}
              width={80}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: '#161b22',
                border: '1px solid #30363d',
                borderRadius: '8px',
              }}
              labelFormatter={(date: Date) => date.toLocaleString('ko-KR')}
              formatter={(value: number) => [formatPrice(value), '가격']}
            />
            <Area
              type="monotone"
              dataKey="price"
              stroke={color}
              strokeWidth={2}
              fill="url(#colorPrice)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
