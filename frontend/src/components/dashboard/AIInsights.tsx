import type { Insight } from '../../types';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/card';
import { Button } from '../ui/button';
import { Sparkles, Loader2, Target, FlaskConical, TrendingDown, Star } from 'lucide-react';
import { cn } from "@/lib/utils";

interface AIInsightsProps {
  insights: Insight[];
  isGenerating: boolean;
  onGenerate: () => void;
}

export function AIInsights({ insights, isGenerating, onGenerate }: AIInsightsProps) {
  const insightList = JSON.parse(insights.find(i => i.tipo === 'insight')?.contenido || '[]');
  const conclusion = JSON.parse(insights.find(i => i.tipo === 'conclusion')?.contenido || '{}');
  const ranking = JSON.parse(insights.find(i => i.tipo === 'ranking')?.contenido || '[]');

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-black uppercase tracking-tight flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-primary" /> Inteligencia Estratégica
        </h2>
        <Button 
          onClick={onGenerate} 
          disabled={isGenerating} 
          size="sm"
          className="bg-primary text-primary-foreground font-bold uppercase text-[10px] tracking-widest"
        >
          {isGenerating ? <Loader2 className="mr-2 h-3 w-3 animate-spin" /> : <Sparkles className="mr-2 h-3 w-3" />}
          Generar Reporte IA
        </Button>
      </div>

      {insights.length === 0 && !isGenerating ? (
        <Card className="border-dashed border-2 bg-transparent flex flex-col items-center justify-center p-12 text-muted-foreground">
          <Sparkles className="h-12 w-12 mb-4 opacity-10" />
          <p className="text-sm font-bold uppercase tracking-wider">No hay reportes generados aún</p>
          <Button variant="link" onClick={onGenerate} className="mt-2 text-primary">Haz clic para analizar tus métricas</Button>
        </Card>
      ) : (
        <div className={cn("grid grid-cols-1 lg:grid-cols-2 gap-6", isGenerating && "opacity-50 pointer-events-none")}>
          <div className="space-y-6">
            {/* Insights List */}
            <div className="space-y-4">
              {insightList.map((item: any, idx: number) => (
                <div 
                  key={idx} 
                  className={cn(
                    "p-5 border-l-4 bg-surface flex gap-4 items-start shadow-lg",
                    item.nivel === 'warn' ? "border-l-accent2" : 
                    item.nivel === 'success' ? "border-l-primary" : "border-l-accent3"
                  )}
                >
                  <span className="text-2xl">{item.icono}</span>
                  <div className="space-y-1">
                    <div className={cn(
                      "text-[10px] font-black uppercase tracking-widest",
                      item.nivel === 'warn' ? "text-accent2" : 
                      item.nivel === 'success' ? "text-primary" : "text-accent3"
                    )}>{item.titulo}</div>
                    <p className="text-xs leading-relaxed text-text/80">{item.texto}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Strategic Conclusion - Refactored to flex-col */}
            {conclusion.doblar && (
              <Card className="border-none bg-surface/50 shadow-xl overflow-hidden border-t-2 border-primary/20">
                <CardHeader className="border-b border-border/50 py-3 bg-white/5">
                  <CardTitle className="text-xs font-black uppercase tracking-widest text-primary">Hoja de Ruta Estratégica</CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                  <div className="flex flex-col">
                    <div className="p-6 border-b border-border/50 hover:bg-white/5 transition-colors">
                      <div className="flex items-center gap-2 text-primary text-[10px] font-black uppercase tracking-tighter mb-2">
                        <Target className="h-3 w-3" /> Doblar apuesta (Escalar)
                      </div>
                      <p className="text-sm leading-relaxed">{conclusion.doblar}</p>
                    </div>
                    <div className="p-6 border-b border-border/50 hover:bg-white/5 transition-colors">
                      <div className="flex items-center gap-2 text-accent3 text-[10px] font-black uppercase tracking-tighter mb-2">
                        <FlaskConical className="h-3 w-3" /> Experimentar (I+D)
                      </div>
                      <p className="text-sm leading-relaxed">{conclusion.experimentar}</p>
                    </div>
                    <div className="p-6 hover:bg-white/5 transition-colors">
                      <div className="flex items-center gap-2 text-accent2 text-[10px] font-black uppercase tracking-tighter mb-2">
                        <TrendingDown className="h-3 w-3" /> Reducir / Pivotar
                      </div>
                      <p className="text-sm leading-relaxed">{conclusion.reducir}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Ranking Card */}
          <Card className="border-none bg-surface shadow-2xl h-fit">
            <CardHeader className="pb-4 border-b border-border/50">
              <CardTitle className="text-xs font-black uppercase tracking-widest text-muted-foreground">Top 5 Rendimiento IA</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              {ranking.map((post: any, idx: number) => {
                // Limit stars to 5 max to prevent overflow
                const starCount = Math.min(5, Math.max(1, Math.round(post.score / 20)));
                
                return (
                  <div key={idx} className="flex items-center justify-between p-5 border-b border-border/50 last:border-0 hover:bg-white/5 transition-colors group">
                    <div className="flex items-center gap-4 overflow-hidden">
                      <span className="text-2xl font-black text-muted/20 italic group-hover:text-primary/20 transition-colors">0{idx + 1}</span>
                      <div className="overflow-hidden">
                        <div className="text-sm font-bold truncate max-w-[200px]">{post.titulo}</div>
                        <div className="text-[9px] text-muted-foreground uppercase font-black tracking-wider mt-0.5">{post.formato}</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-0.5 text-primary shrink-0 ml-4">
                      {Array.from({ length: starCount }).map((_, i) => (
                        <Star key={i} className="h-3 w-3 fill-current" />
                      ))}
                    </div>
                  </div>
                );
              })}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
