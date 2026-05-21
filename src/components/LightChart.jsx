import React from 'react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip } from 'recharts';

export default function LightChart({ data = [] }) {
  return (
    <div className="mono-card p-6 flex flex-col justify-between h-full min-h-[280px]">
      <div className="flex items-center justify-between mb-4">
        <div>
          <span className="text-xs uppercase tracking-widest text-zinc-400 font-semibold block">
            Lịch sử cảm biến
          </span>
          <span className="text-sm font-bold text-zinc-950 mt-1 block">
            Biến động ánh sáng thời gian thực
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-mono-data text-zinc-400 uppercase">Live stream</span>
          <span className="flex h-1.5 w-1.5 relative">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-black opacity-75"></span>
            <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-black"></span>
          </span>
        </div>
      </div>

      <div className="w-full h-44 mt-2">
        {data.length === 0 ? (
          <div className="w-full h-full flex items-center justify-center border border-dashed border-zinc-200 rounded-lg bg-zinc-50/50">
            <span className="text-xs text-zinc-450 font-mono-data">Đang thu thập dữ liệu cảm biến...</span>
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={data}
              margin={{ top: 5, right: 5, left: 5, bottom: 5 }}
            >
              <defs>
                <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#09090b" stopOpacity={0.08}/>
                  <stop offset="95%" stopColor="#09090b" stopOpacity={0.0}/>
                </linearGradient>
              </defs>
              <XAxis 
                dataKey="time" 
                hide={true} 
              />
              <YAxis 
                domain={[0, 4095]} 
                hide={true} 
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#ffffff',
                  border: '1px solid #e4e4e7',
                  borderRadius: '4px',
                  color: '#09090b',
                  fontFamily: 'Geist Mono, Roboto Mono, monospace',
                  fontSize: '11px',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.05)'
                }}
                labelStyle={{ color: '#71717a', marginBottom: '2px' }}
                itemStyle={{ color: '#09090b', padding: '0px' }}
                formatter={(value) => [`LDR: ${value}`, 'Cường độ']}
              />
              <Area
                type="monotone"
                dataKey="value"
                stroke="#09090b"
                strokeWidth={1.5}
                fillOpacity={1}
                fill="url(#chartGradient)"
                dot={false}
                activeDot={{ r: 4, stroke: '#09090b', strokeWidth: 1, fill: '#ffffff' }}
              />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>
      
      <div className="flex justify-between items-center text-[9px] font-mono-data text-zinc-400 border-t border-zinc-100 pt-3 mt-4">
        <span>GẦN ĐÂY</span>
        <span>MỚI NHẤT ({data.length > 0 ? data[data.length - 1].time : '--:--:--'})</span>
      </div>
    </div>
  );
}
