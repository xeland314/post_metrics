import { useState, useMemo, useEffect } from 'react';
import { useDashboardData } from '../hooks/useDashboardData';
import { api } from '../api';

// UI Components
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { Button } from './ui/button';
import { type ChartConfig } from "./ui/chart";

// Icons
import { PlusCircle, TrendingUp, Eye, Heart, Share2, Award, Sparkles, Sun, Moon } from 'lucide-react';

// Dashboard Components
import { KPICard } from './dashboard/KPICard';
import { PostsSidebar } from './dashboard/PostsSidebar';
import { OverviewChart } from './dashboard/OverviewChart';
import { IndividualAnalysis } from './dashboard/IndividualAnalysis';
import { PostDialog } from './dashboard/PostDialog';
import { MetricDialog } from './dashboard/MetricDialog';
import { AIInsights } from './dashboard/AIInsights';

export default function Dashboard() {
  const { 
    posts, platforms, allMetrics, selectedPost, setSelectedPost, postMetrics, globalKPIs, 
    insights, isGeneratingAI, generateAIReport, refreshPosts, refreshMetrics 
  } = useDashboardData();

  const [isDarkMode, setIsDarkMode] = useState(() => {
    const saved = localStorage.getItem('theme');
    return saved ? saved === 'dark' : true;
  });

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.remove('light');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.add('light');
      localStorage.setItem('theme', 'light');
    }
  }, [isDarkMode]);

  const toggleTheme = () => setIsDarkMode(!isDarkMode);

  const [isPostDialogOpen, setIsPostDialogOpen] = useState(false);
  const [isMetricDialogOpen, setIsMetricDialogOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const postsPerPage = 6;
  const totalPages = Math.ceil(posts.length / postsPerPage);
  const currentPosts = posts.slice((currentPage - 1) * postsPerPage, currentPage * postsPerPage);

  const [platformFilter, setPlatformFilter] = useState<string>("all");

  const platformChartData = useMemo(() => {
    return platforms.map(p => {
      const views = allMetrics.filter(m => m.id_plataforma === p.id_plataforma).reduce((acc, m) => acc + m.visualizaciones, 0);
      return { name: p.nombre_red, views };
    }).filter(d => d.views > 0).sort((a, b) => b.views - a.views);
  }, [allMetrics, platforms]);

  const globalTimelineData = useMemo(() => {
    const grouped: Record<string, any> = {};
    const sorted = [...allMetrics].sort((a, b) => new Date(a.fecha_captura).getTime() - new Date(b.fecha_captura).getTime());
    sorted.forEach(m => {
      const date = new Date(m.fecha_captura).toLocaleDateString();
      if (!grouped[date]) grouped[date] = { date, views: 0 };
      grouped[date].views += m.visualizaciones;
    });
    return Object.values(grouped);
  }, [allMetrics]);

  const postChartData = useMemo(() => {
    const filtered = platformFilter === "all" ? postMetrics : postMetrics.filter(m => m.id_plataforma === Number(platformFilter));
    const grouped: Record<string, any> = {};
    const sorted = [...filtered].sort((a, b) => new Date(a.fecha_captura).getTime() - new Date(b.fecha_captura).getTime());
    sorted.forEach(m => {
      const date = new Date(m.fecha_captura).toLocaleDateString();
      if (!grouped[date]) grouped[date] = { date, likes: 0, visualizaciones: 0 };
      grouped[date].likes += m.likes;
      grouped[date].visualizaciones += m.visualizaciones;
    });
    return Object.values(grouped);
  }, [postMetrics, platformFilter]);

  const chartConfig = {
    likes: { label: "Likes", color: "var(--chart-1)" },
    visualizaciones: { label: "Vistas", color: "var(--chart-2)" },
    views: { label: "Vistas Totales", color: "var(--chart-3)" },
  } satisfies ChartConfig;

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto w-full animate-in fade-in duration-700">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b pb-6">
        <div>
          <h1 className="text-4xl font-extrabold tracking-tight bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">PostMetrics Pro</h1>
          <p className="text-muted-foreground font-medium">Control total de tu rendimiento digital.</p>
        </div>
        <div className="flex gap-3 items-center">
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={toggleTheme}
            className="rounded-full hover:bg-primary/10 text-muted-foreground hover:text-primary transition-colors"
          >
            {isDarkMode ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </Button>
          <Button onClick={() => setIsPostDialogOpen(true)} className="shadow-lg"><PlusCircle className="mr-2 h-4 w-4" /> Nuevo Post</Button>
          <Button variant="secondary" onClick={() => setIsMetricDialogOpen(true)} className="shadow-md"><TrendingUp className="mr-2 h-4 w-4" /> Registrar Datos</Button>
        </div>
      </header>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard title="Alcance Global" value={globalKPIs.totalViews.toLocaleString()} icon={<Eye className="h-5 w-5 text-blue-500" />} description="Vistas totales acumuladas" />
        <KPICard title="Interacciones" value={globalKPIs.totalInteractions.toLocaleString()} icon={<Heart className="h-5 w-5 text-rose-500" />} description="Likes, comentarios, compartidos" />
        <KPICard title="Engagement" value={`${globalKPIs.avgER.toFixed(2)}%`} icon={<Award className="h-5 w-5 text-amber-500" />} description="Promedio de interacción" />
        <KPICard title="Top Red" value={globalKPIs.bestPlatformName} icon={<Share2 className="h-5 w-5 text-emerald-500" />} description="Mejor plataforma por alcance" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <aside className="lg:col-span-1">
          <PostsSidebar 
            posts={currentPosts} 
            selectedId={selectedPost?.id_post} 
            onSelect={setSelectedPost} 
            total={posts.length}
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
          />
        </aside>

        <main className="lg:col-span-3 space-y-6">
          <Tabs defaultValue="overview" className="w-full">
            <TabsList className="mb-6 bg-muted/50 p-1 border">
              <TabsTrigger value="overview" className="px-6">Resumen Global</TabsTrigger>
              <TabsTrigger value="individual" className="px-6">Análisis por Post</TabsTrigger>
              <TabsTrigger value="ai" className="px-6 flex gap-2">
                <Sparkles className="h-3 w-3 text-primary" /> IA Estratégica
              </TabsTrigger>
            </TabsList>

            <TabsContent value="overview" className="mt-0 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <OverviewChart title="Distribución por Red" data={platformChartData} config={chartConfig} type="bar" />
                <OverviewChart title="Evolución del Alcance" data={globalTimelineData} config={chartConfig} type="line" />
              </div>
            </TabsContent>

            <TabsContent value="individual" className="mt-0">
              <IndividualAnalysis 
                post={selectedPost} 
                data={postChartData} 
                config={chartConfig} 
                platforms={platforms} 
                filter={platformFilter} 
                onFilterChange={setPlatformFilter} 
              />
            </TabsContent>

            <TabsContent value="ai" className="mt-0">
              <AIInsights 
                insights={insights} 
                isGenerating={isGeneratingAI} 
                onGenerate={generateAIReport} 
              />
            </TabsContent>
          </Tabs>
        </main>
      </div>

      <PostDialog 
        open={isPostDialogOpen} 
        onOpenChange={setIsPostDialogOpen} 
        onSave={async (data) => {
          await api.posts.create(data);
          refreshPosts();
        }}
      />

      <MetricDialog 
        open={isMetricDialogOpen} 
        onOpenChange={setIsMetricDialogOpen}
        posts={posts}
        platforms={platforms}
        onSave={async (data) => {
          await api.metrics.create(data);
          refreshMetrics();
        }}
      />
    </div>
  );
}
