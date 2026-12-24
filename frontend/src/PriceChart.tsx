import {
  Area, Bar, CartesianGrid, Cell, ComposedChart, ReferenceDot, ReferenceLine, ResponsiveContainer,
  Tooltip, XAxis, YAxis,
} from 'recharts'
import { useReducedMotion } from 'framer-motion'
import { money, money2 } from './data'

type Point = { price: number, win: number, profit: number }

export default function PriceChart({ points, price }: { points: Point[], price: number }) {
  const reduced = useReducedMotion()
  const selection = points.find(p => p.price === price)
  return (
    <ResponsiveContainer width="100%" height="100%">
      <ComposedChart data={points} margin={{ top: 18, left: 0, right: 0, bottom: 0 }}>
        <defs>
          <linearGradient id="winFill" x1="0" y1="0" x2="0" y2="1">
            <stop stopColor="#7652ff" stopOpacity=".22" />
            <stop offset="1" stopColor="#7652ff" stopOpacity="0" />
          </linearGradient>
        </defs>
        <CartesianGrid vertical={false} stroke="#e8ecf3" />
        <XAxis type="number" domain={['dataMin','dataMax']} tickFormatter={money} dataKey="price" axisLine={false} tickLine={false} tickMargin={10} minTickGap={18} />
        <YAxis yAxisId="rate" domain={[0, 100]} width={40} axisLine={false} tickLine={false} tickFormatter={v => v + '%'} />
        <YAxis yAxisId="gain" orientation="right" width={35} axisLine={false} tickLine={false} />
        <Tooltip contentStyle={{ borderRadius: 10, borderColor: '#dce3ee' }} labelFormatter={value => 'Chào ' + value + ' triệu ₫'}
          formatter={(value, name) => [money2(Number(value)) + (name === 'Tỷ lệ thắng' ? '%' : ' triệu ₫'), name]} />
        <Area dataKey="win" yAxisId="rate" name="Tỷ lệ thắng" type="monotone" stroke="#603bea" strokeWidth={3} fill="url(#winFill)" zIndex={400} isAnimationActive={!reduced} animationDuration={420} />
        <Bar dataKey="profit" yAxisId="gain" name="Lãi kỳ vọng" fill="#10a889" radius={[4, 4, 0, 0]} maxBarSize={24} isAnimationActive={!reduced} animationDuration={420}>
          {points.map(point => <Cell key={point.price} fill={point.profit < 0 ? '#fa5377' : '#0abfa1'}
            fillOpacity={point.price === price ? 1 : .72} />)}
        </Bar>
        <ReferenceLine yAxisId="gain" y={0} stroke="#9cadc4" />
        <ReferenceLine x={price} yAxisId="rate" stroke="#37258a" strokeWidth={2} strokeDasharray="4 3" label={{ value: price, position: 'top', fill: '#163577', fontWeight: 700 }} />
        {selection && <ReferenceDot className="movingMarker" x={price} y={selection.win} yAxisId="rate" r={6}
          fill="#603bea" stroke="#fff" strokeWidth={2.5} zIndex={500} />}
      </ComposedChart>
    </ResponsiveContainer>
  )
}
