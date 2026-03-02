import { useState, useEffect, useMemo } from 'react';
import type { Post, Platform, Metric } from '../types';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from './ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableRow,
} from './ui/table';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from './ui/dialog';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from './ui/select';
import {
  type ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartLegend,
  ChartLegendContent,
} from "./ui/chart";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "./ui/popover";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "./ui/command";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, BarChart, Bar } from 'recharts';
import { PlusCircle, BarChart3, TrendingUp, Search, Check, ChevronLeft, ChevronRight, Eye, Heart, Share2, Award, Tag } from 'lucide-react';
import { cn } from "@/lib/utils";

const API_BASE = '';

export default function Dashboard() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [platforms, setPlatforms] = useState<Platform[]>([]);
  const [allMetrics, setAllMetrics] = useState<Metric[]>([]);
  const [selectedPost, setSelectedPost] = useState<Post | null>(null);
  const [postMetrics, setPostMetrics] = useState<Metric[]>([]);
  const [isPostDialogOpen, setIsPostDialogOpen] = useState(false);
  const [isMetricDialogOpen, setIsMetricDialogOpen] = useState(false);

  // Pagination for posts list
  const [currentPage, setCurrentPage] = useState(1);
  const postsPerPage = 6;
  const totalPages = Math.ceil(posts.length / postsPerPage);
  const currentPosts = posts.slice((currentPage - 1) * postsPerPage, currentPage * postsPerPage);

  // Filters
  const [platformFilter, setPlatformFilter] = useState<string>("all");
  const [isComboboxOpen, setIsComboboxOpen] = useState(false);

  // Form states
  const [newPost, setNewPost] = useState({ nombre_publicacion: '', formato: 'video', categoria: '' });
  const [newMetric, setNewMetric] = useState({
    id_post: 0, id_plataforma: 0, likes: 0, visualizaciones: 0, comentarios: 0, compartidos: 0, guardados: 0, horas_reproduccion: 0, tasa_clic_ctr: 0,
  });

  useEffect(() => {
    fetchPosts();
    fetchPlatforms();
    fetchAllMetrics();
  }, []);

  useEffect(() => {
    if (selectedPost) {
      fetchPostMetrics(selectedPost.id_post);
    }
  }, [selectedPost]);

  const fetchPosts = async () => {
    try {
      const res = await fetch(`${API_BASE}/posts`);
      const data = await res.json();
      setPosts(data || []);
      if (data?.length > 0 && !selectedPost) setSelectedPost(data[0]);
    } catch (e) { console.error(e); }
  };

  const fetchPlatforms = async () => {
    try {
      const res = await fetch(`${API_BASE}/platforms`);
      const data = await res.json();
      setPlatforms(data || []);
    } catch (e) { console.error(e); }
  };

  const fetchAllMetrics = async () => {
    try {
      const res = await fetch(`${API_BASE}/metrics`);
      const data = await res.json();
      setAllMetrics(data || []);
    } catch (e) { console.error(e); }
  };

  const fetchPostMetrics = async (postId: number) => {
    try {
      const res = await fetch(`${API_BASE}/posts/${postId}/metrics`);
      const data = await res.json();
      setPostMetrics(data || []);
    } catch (e) { console.error(e); }
  };

  // KPIs Globales
  const globalKPIs = useMemo(() => {
    const totalViews = allMetrics.reduce((acc, m) => acc + m.visualizaciones, 0);
    const totalInteractions = allMetrics.reduce((acc, m) => acc + m.likes + m.comentarios + m.compartidos + m.guardados, 0);
    const avgER = totalViews > 0 ? (totalInteractions / totalViews) * 100 : 0;

    // Find best platform
    const platformStats: Record<number, number> = {};
    allMetrics.forEach(m => {
      platformStats[m.id_plataforma] = (platformStats[m.id_plataforma] || 0) + m.visualizaciones;
    });
    const bestPlatformId = Object.entries(platformStats).sort((a, b) => b[1] - a[1])[0]?.[0];
    const bestPlatformName = platforms.find(p => p.id_plataforma === Number(bestPlatformId))?.nombre_red || "-";

    return { totalViews, totalInteractions, avgER, bestPlatformName };
  }, [allMetrics, platforms]);

  // Data for Platform Bar Chart
  const platformChartData = useMemo(() => {
    return platforms.map(p => {
      const views = allMetrics.filter(m => m.id_plataforma === p.id_plataforma).reduce((acc, m) => acc + m.visualizaciones, 0);
      return { name: p.nombre_red, views };
    }).filter(d => d.views > 0).sort((a, b) => b.views - a.views);
  }, [allMetrics, platforms]);

  // Data for Global Timeline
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

  // Data for Individual Post Chart
  const postChartData = useMemo(() => {
    if (!postMetrics.length) return [];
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

  const handleCreatePost = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch(`${API_BASE}/posts`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(newPost),
    });
    if (res.ok) { 
      setIsPostDialogOpen(false); 
      fetchPosts(); 
      setNewPost({ nombre_publicacion: '', formato: 'video', categoria: '' }); 
    }
  };

  const handleAddMetric = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch(`${API_BASE}/metrics`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(newMetric),
    });
    if (res.ok) {
      setIsMetricDialogOpen(false);
      fetchAllMetrics();
      if (selectedPost && newMetric.id_post === selectedPost.id_post) fetchPostMetrics(selectedPost.id_post);
    }
  };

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
        <div className="flex gap-3">
          <Button onClick={() => setIsPostDialogOpen(true)} className="shadow-lg"><PlusCircle className="mr-2 h-4 w-4" /> Nuevo Post</Button>
          <Button variant="secondary" onClick={() => setIsMetricDialogOpen(true)} className="shadow-md"><TrendingUp className="mr-2 h-4 w-4" /> Registrar Datos</Button>
        </div>
      </header>

      {/* KPI Cards Section */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard title="Alcance Global" value={globalKPIs.totalViews.toLocaleString()} icon={<Eye className="h-5 w-5 text-blue-500" />} description="Vistas totales acumuladas" />
        <KPICard title="Interacciones" value={globalKPIs.totalInteractions.toLocaleString()} icon={<Heart className="h-5 w-5 text-rose-500" />} description="Likes, comentarios, compartidos" />
        <KPICard title="Engagement" value={`${globalKPIs.avgER.toFixed(2)}%`} icon={<Award className="h-5 w-5 text-amber-500" />} description="Promedio de interacción" />
        <KPICard title="Top Red" value={globalKPIs.bestPlatformName} icon={<Share2 className="h-5 w-5 text-emerald-500" />} description="Mejor plataforma por alcance" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Sidebar: Posts List */}
        <Card className="lg:col-span-1 border-none shadow-xl bg-card/60 backdrop-blur-md overflow-hidden">
          <CardHeader className="pb-3 border-b bg-muted/20">
            <CardTitle className="text-lg flex items-center justify-between">
              Catálogo
              <span className="text-xs font-normal text-muted-foreground">{posts.length} posts</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="min-h-[480px]">
              <Table>
                <TableBody>
                  {currentPosts.map((post) => (
                    <TableRow 
                      key={post.id_post} 
                      className={cn("cursor-pointer transition-all border-l-4", selectedPost?.id_post === post.id_post ? "bg-primary/5 border-l-primary" : "border-l-transparent hover:bg-muted/30")}
                      onClick={() => setSelectedPost(post)}
                    >
                      <TableCell className="py-4 px-6">
                        <div className="font-bold truncate text-sm mb-1">{post.nombre_publicacion}</div>
                        <div className="flex flex-wrap gap-2">
                          <span className="text-[10px] uppercase font-bold px-1.5 py-0.5 rounded-full bg-primary/10 text-primary">{post.formato}</span>
                          {post.categoria && (
                            <span className="text-[10px] flex items-center gap-1 font-bold px-1.5 py-0.5 rounded-full bg-muted text-muted-foreground">
                              <Tag className="h-2 w-2" /> {post.categoria}
                            </span>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
            <div className="flex items-center justify-between p-4 border-t bg-muted/10">
              <Button variant="ghost" size="sm" disabled={currentPage === 1} onClick={() => setCurrentPage(p => p - 1)}><ChevronLeft className="h-4 w-4" /></Button>
              <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">{currentPage} de {totalPages}</span>
              <Button variant="ghost" size="sm" disabled={currentPage === totalPages} onClick={() => setCurrentPage(p => p + 1)}><ChevronRight className="h-4 w-4" /></Button>
            </div>
          </CardContent>
        </Card>

        {/* Main Content: Tabs */}
        <div className="lg:col-span-3 space-y-6">
          <Tabs defaultValue="overview" className="w-full">
            <div className="flex items-center justify-between mb-6">
              <TabsList className="bg-muted/50 p-1 border">
                <TabsTrigger value="overview" className="px-6">Resumen Global</TabsTrigger>
                <TabsTrigger value="individual" className="px-6">Análisis por Post</TabsTrigger>
              </TabsList>
            </div>

            <TabsContent value="overview" className="mt-0 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card className="border-none shadow-xl">
                  <CardHeader><CardTitle className="text-md font-bold">Distribución por Red</CardTitle></CardHeader>
                  <CardContent>
                    <ChartContainer config={chartConfig} className="h-[300px] w-full">
                      <BarChart data={platformChartData}>
                        <CartesianGrid vertical={false} strokeOpacity={0.1} />
                        <XAxis dataKey="name" fontSize={12} tickLine={false} axisLine={false} />
                        <YAxis hide />
                        <ChartTooltip content={<ChartTooltipContent />} />
                        <Bar dataKey="views" fill="var(--color-visualizaciones)" radius={[4, 4, 0, 0]} barSize={40} />
                      </BarChart>
                    </ChartContainer>
                  </CardContent>
                </Card>
                <Card className="border-none shadow-xl">
                  <CardHeader><CardTitle className="text-md font-bold">Evolución del Alcance</CardTitle></CardHeader>
                  <CardContent>
                    <ChartContainer config={chartConfig} className="h-[300px] w-full">
                      <LineChart data={globalTimelineData}>
                        <CartesianGrid vertical={false} strokeOpacity={0.1} />
                        <XAxis dataKey="date" fontSize={11} tickLine={false} axisLine={false} dy={10} />
                        <YAxis hide />
                        <ChartTooltip content={<ChartTooltipContent />} />
                        <Line type="monotone" dataKey="views" name="Vistas Globales" stroke="var(--color-views)" strokeWidth={3} dot={{ r: 3 }} />
                      </LineChart>
                    </ChartContainer>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="individual" className="mt-0">
              <Card className="border-none shadow-xl">
                <CardHeader>
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <div>
                      <CardTitle className="text-xl font-black">{selectedPost?.nombre_publicacion}</CardTitle>
                      <CardDescription>Crecimiento temporal de interacciones.</CardDescription>
                    </div>
                    <Select value={platformFilter} onValueChange={setPlatformFilter}>
                      <SelectTrigger className="w-[180px] h-10 shadow-sm border-muted"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">Todas las plataformas</SelectItem>
                        {platforms.map(pl => <SelectItem key={pl.id_plataforma} value={pl.id_plataforma.toString()}>{pl.nombre_red}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="h-[400px] w-full">
                    {postChartData.length > 0 ? (
                      <ChartContainer config={chartConfig} className="h-full w-full">
                        <LineChart data={postChartData} margin={{ top: 10, right: 10, left: 10, bottom: 10 }}>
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
            </TabsContent>
          </Tabs>
        </div>
      </div>

      {/* Forms: Dialogs */}
      <Dialog open={isPostDialogOpen} onOpenChange={setIsPostDialogOpen}>
        <DialogContent>
          <form onSubmit={handleCreatePost}>
            <DialogHeader><DialogTitle>Nueva Publicación</DialogTitle></DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2"><Label>Nombre</Label><Input value={newPost.nombre_publicacion} onChange={e => setNewPost({...newPost, nombre_publicacion: e.target.value})} placeholder="Título del video/post" required /></div>
              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label>Formato</Label>
                  <Select value={newPost.formato} onValueChange={val => setNewPost({...newPost, formato: val})}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent><SelectItem value="video">Video</SelectItem><SelectItem value="imagen">Imagen</SelectItem><SelectItem value="carrusel">Carrusel</SelectItem></SelectContent>
                  </Select>
                </div>
                <div className="grid gap-2"><Label>Categoría</Label><Input value={newPost.categoria} onChange={e => setNewPost({...newPost, categoria: e.target.value})} placeholder="Tech, Vlog..." /></div>
              </div>
            </div>
            <DialogFooter><Button type="submit">Guardar Post</Button></DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={isMetricDialogOpen} onOpenChange={setIsMetricDialogOpen}>
        <DialogContent>
          <form onSubmit={handleAddMetric}>
            <DialogHeader><DialogTitle>Registrar Interacción</DialogTitle></DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label>Buscar Publicación</Label>
                <Popover open={isComboboxOpen} onOpenChange={setIsComboboxOpen}>
                  <PopoverTrigger asChild><Button variant="outline" className="w-full justify-between h-10">{newMetric.id_post ? posts.find(p => p.id_post === newMetric.id_post)?.nombre_publicacion : "Seleccionar post..."}<Search className="h-4 w-4 opacity-50" /></Button></PopoverTrigger>
                  <PopoverContent className="w-[300px] p-0" align="start">
                    <Command>
                      <CommandInput placeholder="Filtrar por nombre..." />
                      <CommandList>
                        <CommandEmpty>No hay resultados.</CommandEmpty>
                        <CommandGroup>{posts.map(p => <CommandItem key={p.id_post} value={p.nombre_publicacion} onSelect={() => {setNewMetric({...newMetric, id_post: p.id_post}); setIsComboboxOpen(false);}}><Check className={cn("mr-2 h-4 w-4", newMetric.id_post === p.id_post ? "opacity-100" : "opacity-0")} />{p.nombre_publicacion}</CommandItem>)}</CommandGroup>
                      </CommandList>
                    </Command>
                  </PopoverContent>
                </Popover>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label>Plataforma</Label>
                  <Select onValueChange={val => setNewMetric({...newMetric, id_plataforma: Number(val)})}>
                    <SelectTrigger><SelectValue placeholder="Elegir..." /></SelectTrigger>
                    <SelectContent>{platforms.map(pl => <SelectItem key={pl.id_plataforma} value={pl.id_plataforma.toString()}>{pl.nombre_red}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <div className="grid gap-2"><Label>Vistas</Label><Input type="number" onChange={e => setNewMetric({...newMetric, visualizaciones: Number(e.target.value)})} required /></div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2"><Label>Likes</Label><Input type="number" onChange={e => setNewMetric({...newMetric, likes: Number(e.target.value)})} /></div>
                <div className="grid gap-2"><Label>Comentarios</Label><Input type="number" onChange={e => setNewMetric({...newMetric, comentarios: Number(e.target.value)})} /></div>
              </div>
            </div>
            <DialogFooter><Button type="submit" disabled={!newMetric.id_post || !newMetric.id_plataforma}>Añadir Datos</Button></DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function KPICard({ title, value, icon, description }: any) {
  return (
    <Card className="border-none shadow-lg bg-card/40 backdrop-blur-md border border-white/5">
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">{title}</CardTitle>
        <div className="p-2 bg-muted/50 rounded-lg">{icon}</div>
      </CardHeader>
      <CardContent>
        <div className="text-3xl font-black tracking-tighter">{value}</div>
        <p className="text-[10px] text-muted-foreground mt-1 font-bold uppercase">{description}</p>
      </CardContent>
    </Card>
  );
}
