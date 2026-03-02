import type { Post, Platform } from '../../types';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../ui/card';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '../ui/select';
import {
  type ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartLegend,
  ChartLegendContent,
} from "../ui/chart";
import { LineChart, Line, XAxis, YAxis, CartesianGrid } from 'recharts';
import { BarChart3 } from 'lucide-react';

interface IndividualAnalysisProps {
  post: Post | null;
  data: any[];
  config: ChartConfig;
  platforms: Platform[];
  filter: string;
  onFilterChange: (value: string) => void;
}

export function IndividualAnalysis({ post, data, config, platforms, filter, onFilterChange }: IndividualAnalysisProps) {
  return (
    <Card className="border-none shadow-xl">
      <CardHeader>
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <CardTitle className="text-xl font-black">{post?.nombre_publicacion}</CardTitle>
            <CardDescription>Crecimiento temporal de interacciones.</CardDescription>
          </div>
          <Select value={filter} onValueChange={onFilterChange}>
            <SelectTrigger className="w-[180px] h-10 shadow-sm border-muted"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todas las plataformas</SelectItem>
              {platforms.map((pl: Platform) => <SelectItem key={pl.id_plataforma} value={pl.id_plataforma.toString()}>{pl.nombre_red}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
      </CardHeader>
      <CardContent>
        <div className="h-[400px] w-full">
          {data.length > 0 ? (
            <ChartContainer config={config} className="h-full w-full">
              <LineChart data={data} margin={{ top: 10, right: 10, left: 10, bottom: 10 }}>
                <CartesianGrid vertical={false} strokeOpacity={0.1} />
                <XAxis dataKey="date" fontSize={11} tickLine={false} axisLine={false} dy={10} />
                <YAxis fontSize={11} tickLine={false} axisLine={false} tickFormatter={(v) => v >= 1000 ? `${(v/1000).toFixed(1)}k` : v} />
                <ChartTooltip content={<ChartTooltipContent indicator="line" />} />
                <ChartLegend content={<ChartLegendContent />} />
                <Line type="monotone" dataKey="visualizaciones" name="Vistas" stroke="var(--color-visualizaciones)" strokeWidth={4} dot={{ r: 4, fill: "var(--color-visualizaciones)" }} activeDot={{ r: 6 }} />
                <Line type="monotone" dataKey="likes" name="Likes" stroke="var(--color-likes)" strokeWidth={4} dot={{ r: 4, fill: "var(--color-likes)" }} activeDot={{ r: 6 }} />
              </LineChart>
            </ChartContainer>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-muted-foreground border-2 border-dashed rounded-xl">
              <BarChart3 className="h-10 w-10 mb-4 opacity-10" />
              <p>No hay datos registrados.</p>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
