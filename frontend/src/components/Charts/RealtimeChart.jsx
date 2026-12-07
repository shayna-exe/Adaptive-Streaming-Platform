import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

/**
 * RealtimeChart - a dark-themed live line chart.
 * Props:
 *   data     - array of data points from metricsHistory
 *   dataKey  - string key to plot (e.g. 'bandwidth', 'latency')
 *   color    - hex color for the line
 *   title    - optional chart subtitle
 *   yAxisLabel - string label for y-axis
 *   height   - number, px height of chart
 */
export function RealtimeChart({ data = [], dataKey, color = '#5fd47a', title, yAxisLabel = '', height = 250 }) {
  return (
    <div className="w-full" style={{ height }}>
      {title && <p className="text-xs text-gray-400 mb-2 font-medium">{title}</p>}
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 5, right: 10, left: -10, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#2a2d2b" vertical={false} />
          <XAxis
            dataKey="time"
            stroke="#6a6f6b"
            fontSize={10}
            tickFormatter={(val) => `${val}s`}
            interval="preserveStartEnd"
          />
          <YAxis
            stroke="#6a6f6b"
            fontSize={10}
            tickFormatter={(val) => `${Number(val).toFixed(1)}`}
            width={40}
            label={yAxisLabel ? { value: yAxisLabel, angle: -90, position: 'insideLeft', fill: '#8b908c', fontSize: 10 } : undefined}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: '#1d1f1e',
              border: '1px solid #363a37',
              borderRadius: '8px',
              color: '#f1f2f1',
              fontSize: 12,
            }}
            itemStyle={{ color }}
            labelFormatter={(val) => `t = ${val}s`}
            formatter={(val) => [`${Number(val).toFixed(2)} ${yAxisLabel}`, dataKey]}
          />
          <Line
            type="monotone"
            dataKey={dataKey}
            stroke={color}
            strokeWidth={2}
            dot={false}
            isAnimationActive={false}
            connectNulls
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

export default RealtimeChart;
