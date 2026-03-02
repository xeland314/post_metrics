import { Card, CardHeader, CardTitle, CardContent } from '../ui/card';
import {
  type ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "../ui/chart";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, BarChart, Bar } from 'recharts';

interface OverviewChartProps {
  title: string;
  data: any[];
  config: ChartConfig;
  type: 'bar' | 'line';
}

export function OverviewChart({ title, data, config, type }: OverviewChartProps) {
  return (
    <Card className="border-none shadow-xl">
      <CardHeader><CardTitle className="text-md font-bold">{title}</CardTitle></CardHeader>
      <CardContent>
        <ChartContainer config={config} className="h-[300px] w-full">
          {type === 'bar' ? (
            <BarChart data={data}>
              <CartesianGrid vertical={false} strokeOpacity={0.1} />
              <XAxis dataKey="name" fontSize={12} tickLine={false} axisLine={false} />
              <YAxis hide />
              <ChartTooltip content={<ChartTooltipContent />} />
              <Bar dataKey="views" fill="var(--color-visualizaciones)" radius={[4, 4, 0, 0]} barSize={40} />
            </BarChart>
          ) : (
            <LineChart data={data}>
              <CartesianGrid vertical={false} strokeOpacity={0.1} />
              <XAxis dataKey="date" fontSize={11} tickLine={false} axisLine={false} dy={10} />
              <YAxis hide />
              <ChartTooltip content={<ChartTooltipContent />} />
              <Line type="monotone" dataKey="views" name="Vistas Globales" stroke="var(--color-views)" strokeWidth={3} dot={{ r: 3 }} />
            </LineChart>
          )}
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
