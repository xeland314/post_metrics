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
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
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
import { LineChart, Line, XAxis, YAxis, CartesianGrid, ResponsiveContainer } from 'recharts';
import { PlusCircle, BarChart3, TrendingUp, Search, Check, ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from "@/lib/utils";

const API_BASE = '';

export default function Dashboard() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [platforms, setPlatforms] = useState<Platform[]>([]);
  const [selectedPost, setSelectedPost] = useState<Post | null>(null);
  const [metrics, setMetrics] = useState<Metric[]>([]);
  const [isPostDialogOpen, setIsPostDialogOpen] = useState(false);
  const [isMetricDialogOpen, setIsMetricDialogOpen] = useState(false);

  // Pagination for posts list
  const [currentPage, setCurrentPage] = useState(1);
  const postsPerPage = 8;
  const totalPages = Math.ceil(posts.length / postsPerPage);
  const currentPosts = posts.slice((currentPage - 1) * postsPerPage, currentPage * postsPerPage);

  // Filter for chart
  const [platformFilter, setPlatformFilter] = useState<string>("all");

  // Combobox state for metric form
  const [isComboboxOpen, setIsComboboxOpen] = useState(false);

  // Form states
  const [newPost, setNewPost] = useState({ nombre_publicacion: '', formato: 'video', categoria: '' });
  const [newMetric, setNewMetric] = useState({
    id_post: 0,
    id_plataforma: 0,
    likes: 0,
    visualizaciones: 0,
    comentarios: 0,
    compartidos: 0,
    guardados: 0,
    horas_reproduccion: 0,
    tasa_clic_ctr: 0,
  });

  useEffect(() => {
    fetchPosts();
    fetchPlatforms();
  }, []);

  useEffect(() => {
    if (selectedPost) {
      fetchMetrics(selectedPost.id_post);
    }
  }, [selectedPost]);

  const fetchPosts = async () => {
    try {
      const res = await fetch(`${API_BASE}/posts`);
      const data = await res.json();
      setPosts(data || []);
      if (data && data.length > 0 && !selectedPost) {
        setSelectedPost(data[0]);
      }
    } catch (err) {
      console.error('Error fetching posts:', err);
    }
  };

  const fetchPlatforms = async () => {
    try {
      const res = await fetch(`${API_BASE}/platforms`);
      const data = await res.json();
      setPlatforms(data || []);
    } catch (err) {
      console.error('Error fetching platforms:', err);
    }
  };

  const fetchMetrics = async (postId: number) => {
    try {
      const res = await fetch(`${API_BASE}/posts/${postId}/metrics`);
      const data = await res.json();
      setMetrics(data || []);
    } catch (err) {
      console.error('Error fetching metrics:', err);
    }
  };

  // Process data for chart
  const chartData = useMemo(() => {
    if (!metrics.length) return [];

    // Filter by platform if needed
    const filtered = platformFilter === "all" 
      ? metrics 
      : metrics.filter(m => m.id_plataforma === Number(platformFilter));

    // Group by date (ignoring time)
    const grouped: Record<string, any> = {};
    
    // Process chronologically (original data is desc)
    const sorted = [...filtered].sort((a, b) => 
      new Date(a.fecha_captura).getTime() - new Date(b.fecha_captura).getTime()
    );

    sorted.forEach(m => {
      const date = new Date(m.fecha_captura).toLocaleDateString();
      if (!grouped[date]) {
        grouped[date] = { date, likes: 0, visualizaciones: 0 };
      }
      // If same date, aggregate (sum) for the "All" view or take specific for platform
      grouped[date].likes += m.likes;
      grouped[date].visualizaciones += m.visualizaciones;
    });

    return Object.values(grouped);
  }, [metrics, platformFilter]);

  const handleCreatePost = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch(`${API_BASE}/posts`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newPost),
      });
      if (res.ok) {
        setIsPostDialogOpen(false);
        fetchPosts();
        setNewPost({ nombre_publicacion: '', formato: 'video', categoria: '' });
      }
    } catch (err) {
      console.error('Error creating post:', err);
    }
  };

  const handleAddMetric = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMetric.id_post || !newMetric.id_plataforma) return;
    try {
      const res = await fetch(`${API_BASE}/metrics`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...newMetric,
          id_post: Number(newMetric.id_post),
          id_plataforma: Number(newMetric.id_plataforma)
        }),
      });
      if (res.ok) {
        setIsMetricDialogOpen(false);
        if (selectedPost && Number(newMetric.id_post) === selectedPost.id_post) {
          fetchMetrics(selectedPost.id_post);
        }
        setNewMetric({
          id_post: 0,
          id_plataforma: 0,
          likes: 0,
          visualizaciones: 0,
          comentarios: 0,
          compartidos: 0,
          guardados: 0,
          horas_reproduccion: 0,
          tasa_clic_ctr: 0,
        });
      }
    } catch (err) {
      console.error('Error adding metric:', err);
    }
  };

  const chartConfig = {
    likes: { label: "Likes", color: "var(--chart-1)" },
    visualizaciones: { label: "Vistas", color: "var(--chart-2)" },
  } satisfies ChartConfig;

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto w-full animate-in fade-in duration-500">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Social Metrics Dashboard</h1>
          <p className="text-muted-foreground">Monitorea tu impacto en redes sociales.</p>
        </div>
        <div className="flex gap-2 w-full md:w-auto">
          <Dialog open={isPostDialogOpen} onOpenChange={setIsPostDialogOpen}>
            <DialogTrigger asChild>
              <Button className="flex-1 md:flex-none">
                <PlusCircle className="mr-2 h-4 w-4" /> Nuevo Post
              </Button>
            </DialogTrigger>
            <DialogContent>
              <form onSubmit={handleCreatePost}>
                <DialogHeader>
                  <DialogTitle>Crear Nueva Publicación</DialogTitle>
                  <DialogDescription>Añade los detalles de tu nuevo post.</DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="grid gap-2">
                    <Label>Nombre</Label>
                    <Input value={newPost.nombre_publicacion} onChange={e => setNewPost({...newPost, nombre_publicacion: e.target.value})} placeholder="Ej: Tutorial de TypeScript" required />
                  </div>
                  <div className="grid gap-2">
                    <Label>Formato</Label>
                    <Select value={newPost.formato} onValueChange={val => setNewPost({...newPost, formato: val})}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="video">Video</SelectItem>
                        <SelectItem value="imagen">Imagen</SelectItem>
                        <SelectItem value="carrusel">Carrusel</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <DialogFooter><Button type="submit">Guardar</Button></DialogFooter>
              </form>
            </DialogContent>
          </Dialog>

          <Dialog open={isMetricDialogOpen} onOpenChange={setIsMetricDialogOpen}>
            <DialogTrigger asChild>
              <Button variant="outline" className="flex-1 md:flex-none">
                <TrendingUp className="mr-2 h-4 w-4" /> Registrar Datos
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
              <form onSubmit={handleAddMetric}>
                <DialogHeader>
                  <DialogTitle>Añadir Nueva Métrica</DialogTitle>
                  <DialogDescription>Selecciona un post y la red social.</DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="grid gap-2">
                    <Label>Publicación (Buscar)</Label>
                    <Popover open={isComboboxOpen} onOpenChange={setIsComboboxOpen}>
                      <PopoverTrigger asChild>
                        <Button variant="outline" role="combobox" aria-expanded={isComboboxOpen} className="w-full justify-between">
                          {newMetric.id_post ? posts.find(p => p.id_post === newMetric.id_post)?.nombre_publicacion : "Buscar publicación..."}
                          <Search className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-[300px] p-0">
                        <Command>
                          <CommandInput placeholder="Filtrar por nombre..." />
                          <CommandList>
                            <CommandEmpty>No se encontró ningún post.</CommandEmpty>
                            <CommandGroup>
                              {posts.map((p) => (
                                <CommandItem
                                  key={p.id_post}
                                  value={p.nombre_publicacion}
                                  onSelect={() => {
                                    setNewMetric({ ...newMetric, id_post: p.id_post });
                                    setIsComboboxOpen(false);
                                  }}
                                >
                                  <Check className={cn("mr-2 h-4 w-4", newMetric.id_post === p.id_post ? "opacity-100" : "opacity-0")} />
                                  {p.nombre_publicacion}
                                </CommandItem>
                              ))}
                            </CommandGroup>
                          </CommandList>
                        </Command>
                      </PopoverContent>
                    </Popover>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="grid gap-2">
                      <Label>Red Social</Label>
                      <Select onValueChange={val => setNewMetric({...newMetric, id_plataforma: Number(val)})}>
                        <SelectTrigger><SelectValue placeholder="Elegir..." /></SelectTrigger>
                        <SelectContent>
                          {platforms.map(pl => <SelectItem key={pl.id_plataforma} value={pl.id_plataforma.toString()}>{pl.nombre_red}</SelectItem>)}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="grid gap-2">
                      <Label>Vistas</Label>
                      <Input type="number" onChange={e => setNewMetric({...newMetric, visualizaciones: Number(e.target.value)})} />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="grid gap-2">
                      <Label>Likes</Label>
                      <Input type="number" onChange={e => setNewMetric({...newMetric, likes: Number(e.target.value)})} />
                    </div>
                    <div className="grid gap-2">
                      <Label>Comentarios</Label>
                      <Input type="number" onChange={e => setNewMetric({...newMetric, comentarios: Number(e.target.value)})} />
                    </div>
                  </div>
                </div>
                <DialogFooter><Button type="submit" disabled={!newMetric.id_post || !newMetric.id_plataforma}>Guardar Métricas</Button></DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <Card className="lg:col-span-1 border-none shadow-md bg-card/50 backdrop-blur">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg">Publicaciones</CardTitle>
            <CardDescription>Selecciona un post.</CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            <div className="min-h-[480px]">
              <Table>
                <TableBody>
                  {currentPosts.map((post) => (
                    <TableRow 
                      key={post.id_post} 
                      className={cn("cursor-pointer transition-colors", selectedPost?.id_post === post.id_post ? "bg-primary/10 border-l-4 border-l-primary" : "hover:bg-muted/50")}
                      onClick={() => setSelectedPost(post)}
                    >
                      <TableCell className="py-4">
                        <div className="font-semibold truncate max-w-[180px]">{post.nombre_publicacion}</div>
                        <div className="text-xs text-muted-foreground capitalize">{post.formato}</div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
            
            {totalPages > 1 && (
              <div className="flex items-center justify-between p-4 border-t">
                <Button variant="outline" size="icon" disabled={currentPage === 1} onClick={() => setCurrentPage(p => p - 1)}>
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <span className="text-xs font-medium">{currentPage} / {totalPages}</span>
                <Button variant="outline" size="icon" disabled={currentPage === totalPages} onClick={() => setCurrentPage(p => p + 1)}>
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="lg:col-span-3 border-none shadow-md">
          <CardHeader>
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <CardTitle>{selectedPost?.nombre_publicacion || 'Selecciona un post'}</CardTitle>
                <CardDescription>Análisis de crecimiento temporal.</CardDescription>
              </div>
              <div className="flex items-center gap-2">
                <Label className="text-xs">Red:</Label>
                <Select value={platformFilter} onValueChange={setPlatformFilter}>
                  <SelectTrigger className="w-[140px] h-8 text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Todas (Total)</SelectItem>
                    {platforms.map(pl => <SelectItem key={pl.id_plataforma} value={pl.id_plataforma.toString()}>{pl.nombre_red}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {chartData.length > 0 ? (
              <div className="h-[450px] w-full mt-2">
                <ChartContainer config={chartConfig} className="h-full w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={chartData} margin={{ top: 20, right: 30, left: 10, bottom: 20 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} strokeOpacity={0.2} />
                      <XAxis 
                        dataKey="date" 
                        fontSize={11}
                        tickLine={false}
                        axisLine={false}
                        dy={10}
                      />
                      <YAxis 
                        fontSize={11}
                        tickLine={false}
                        axisLine={false}
                        tickFormatter={(v) => v >= 1000 ? `${(v/1000).toFixed(1)}k` : v}
                      />
                      <ChartTooltip content={<ChartTooltipContent indicator="line" />} />
                      <ChartLegend content={<ChartLegendContent />} />
                      <Line 
                        type="monotone" 
                        dataKey="visualizaciones" 
                        name="Vistas"
                        stroke="var(--color-visualizaciones)" 
                        strokeWidth={3}
                        dot={{ r: 4, fill: "var(--color-visualizaciones)" }}
                        activeDot={{ r: 6, strokeWidth: 0 }}
                      />
                      <Line 
                        type="monotone" 
                        dataKey="likes" 
                        name="Likes"
                        stroke="var(--color-likes)" 
                        strokeWidth={3}
                        dot={{ r: 4, fill: "var(--color-likes)" }}
                        activeDot={{ r: 6, strokeWidth: 0 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </ChartContainer>
              </div>
            ) : (
              <div className="h-[450px] flex flex-col items-center justify-center text-muted-foreground border-2 border-dashed rounded-xl">
                <BarChart3 className="h-12 w-12 mb-4 opacity-10" />
                <p>No hay datos suficientes para graficar.</p>
                <p className="text-sm">Registra métricas para empezar a ver resultados.</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
