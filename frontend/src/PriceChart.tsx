import {
  Area, Bar, CartesianGrid, ComposedChart, ReferenceLine, ResponsiveContainer,
  Tooltip, XAxis, YAxis,
} from 'recharts'
import { money } from './data'

type Point = { price: number, win: number, profit: number }

export default function PriceChart({ points, price }: { points: Point[], price: number }) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <ComposedChart data={points} margin={{ top: 18, left: 0, right: 0, bottom: 0 }}>
        <CartesianGrid vertical={false} stroke="#e8ecf3" />
        <XAxis dataKey="price" axisLine={false} tickLine={false} tickMargin={10} minTickGap={18} />
        <YAxis yAxisId="rate" domain={[0, 100]} width={40} axisLine={false} tickLine={false} tickFormatter={v => v + '%'} />
        <YAxis yAxisId="gain" orientation="right" width={35} axisLine={false} tickLine={false} />
        <Tooltip labelFormatter={value => 'Chào ' + value + ' triệu ₫'}
          formatter={(value, name) => [money(Number(value)) + (name === 'Tỷ lệ thắng' ? '%' : ' triệu ₫'), name]} />
        <Area dataKey="win" yAxisId="rate" name="Tỷ lệ thắng" type="monotone" stroke="#2a68e8" strokeWidth={3} fill="#dbeafe" fillOpacity={0.35} zIndex={400} isAnimationActive={false} />
        <Bar dataKey="profit" yAxisId="gain" name="Lãi kỳ vọng" fill="#18b698" radius={[4, 4, 0, 0]} maxBarSize={22} isAnimationActive={false} />
        <ReferenceLine yAxisId="gain" y={0} stroke="#9cadc4" />
        <ReferenceLine x={price} yAxisId="rate" stroke="#34405c" strokeDasharray="4 3" label={{ value: price, position: 'top' }} />
      </ComposedChart>
    </ResponsiveContainer>
  )
}
