import { useState, useEffect } from 'react';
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
  TableHead,
  TableHeader,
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
} from "./ui/chart";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Legend } from 'recharts';
import { PlusCircle, BarChart3, TrendingUp } from 'lucide-react';

const API_BASE = 'http://localhost:8080';

export default function Dashboard() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [platforms, setPlatforms] = useState<Platform[]>([]);
  const [selectedPost, setSelectedPost] = useState<Post | null>(null);
  const [metrics, setMetrics] = useState<Metric[]>([]);
  const [isPostDialogOpen, setIsPostDialogOpen] = useState(false);
  const [isMetricDialogOpen, setIsMetricDialogOpen] = useState(false);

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
      // Reverse to show chronological order in chart
      setMetrics((data || []).reverse());
    } catch (err) {
      console.error('Error fetching metrics:', err);
    }
  };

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
    likes: {
      label: "Likes",
      color: "var(--chart-1)",
    },
    visualizaciones: {
      label: "Vistas",
      color: "var(--chart-2)",
    },
  } satisfies ChartConfig

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto w-full">
      <header className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Social Metrics Dashboard</h1>
          <p className="text-muted-foreground">Analiza el rendimiento de tus publicaciones en tiempo real.</p>
        </div>
        <div className="flex gap-2">
          <Dialog open={isPostDialogOpen} onOpenChange={setIsPostDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <PlusCircle className="mr-2 h-4 w-4" /> Nuevo Post
              </Button>
            </DialogTrigger>
            <DialogContent>
              <form onSubmit={handleCreatePost}>
                <DialogHeader>
                  <DialogTitle>Crear Nueva Publicación</DialogTitle>
                  <DialogDescription>Añade los detalles de tu nuevo post para empezar a trackearlo.</DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="grid gap-2">
                    <Label htmlFor="name">Nombre</Label>
                    <Input id="name" value={newPost.nombre_publicacion} onChange={e => setNewPost({...newPost, nombre_publicacion: e.target.value})} placeholder="Ej: Tutorial de Go" required />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="format">Formato</Label>
                    <Select value={newPost.formato} onValueChange={val => setNewPost({...newPost, formato: val})}>
                      <SelectTrigger>
                        <SelectValue placeholder="Selecciona formato" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="video">Video</SelectItem>
                        <SelectItem value="imagen">Imagen</SelectItem>
                        <SelectItem value="carrusel">Carrusel</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="category">Categoría</Label>
                    <Input id="category" value={newPost.categoria} onChange={e => setNewPost({...newPost, categoria: e.target.value})} placeholder="Ej: Tech, Vlog..." />
                  </div>
                </div>
                <DialogFooter>
                  <Button type="submit">Guardar Post</Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>

          <Dialog open={isMetricDialogOpen} onOpenChange={setIsMetricDialogOpen}>
            <DialogTrigger asChild>
              <Button variant="outline">
                <TrendingUp className="mr-2 h-4 w-4" /> Añadir Métrica
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <form onSubmit={handleAddMetric}>
                <DialogHeader>
                  <DialogTitle>Registrar Interacción</DialogTitle>
                  <DialogDescription>Introduce los números actuales de tu publicación.</DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="grid gap-2">
                      <Label>Publicación</Label>
                      <Select onValueChange={val => setNewMetric({...newMetric, id_post: Number(val)})}>
                        <SelectTrigger>
                          <SelectValue placeholder="Post" />
                        </SelectTrigger>
                        <SelectContent>
                          {posts.map(p => <SelectItem key={p.id_post} value={p.id_post.toString()}>{p.nombre_publicacion}</SelectItem>)}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="grid gap-2">
                      <Label>Plataforma</Label>
                      <Select onValueChange={val => setNewMetric({...newMetric, id_plataforma: Number(val)})}>
                        <SelectTrigger>
                          <SelectValue placeholder="Red Social" />
                        </SelectTrigger>
                        <SelectContent>
                          {platforms.map(pl => <SelectItem key={pl.id_plataforma} value={pl.id_plataforma.toString()}>{pl.nombre_red}</SelectItem>)}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="grid gap-2">
                      <Label>Vistas</Label>
                      <Input type="number" value={newMetric.visualizaciones} onChange={e => setNewMetric({...newMetric, visualizaciones: Number(e.target.value)})} />
                    </div>
                    <div className="grid gap-2">
                      <Label>Likes</Label>
                      <Input type="number" value={newMetric.likes} onChange={e => setNewMetric({...newMetric, likes: Number(e.target.value)})} />
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-4">
                    <div className="grid gap-2">
                      <Label>Coment.</Label>
                      <Input type="number" value={newMetric.comentarios} onChange={e => setNewMetric({...newMetric, comentarios: Number(e.target.value)})} />
                    </div>
                    <div className="grid gap-2">
                      <Label>Compart.</Label>
                      <Input type="number" value={newMetric.compartidos} onChange={e => setNewMetric({...newMetric, compartidos: Number(e.target.value)})} />
                    </div>
                    <div className="grid gap-2">
                      <Label>Guardados</Label>
                      <Input type="number" value={newMetric.guardados} onChange={e => setNewMetric({...newMetric, guardados: Number(e.target.value)})} />
                    </div>
                  </div>
                </div>
                <DialogFooter>
                  <Button type="submit">Registrar</Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle>Publicaciones</CardTitle>
            <CardDescription>Selecciona un post para ver sus métricas detalladas.</CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nombre</TableHead>
                  <TableHead>Formato</TableHead>
                  <TableHead className="text-right"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {posts.map((post) => (
                  <TableRow 
                    key={post.id_post} 
                    className={`cursor-pointer ${selectedPost?.id_post === post.id_post ? 'bg-muted' : ''}`}
                    onClick={() => setSelectedPost(post)}
                  >
                    <TableCell className="font-medium">{post.nombre_publicacion}</TableCell>
                    <TableCell className="capitalize">{post.formato}</TableCell>
                    <TableCell className="text-right">
                      <BarChart3 className={`h-4 w-4 ${selectedPost?.id_post === post.id_post ? 'text-primary' : 'text-muted-foreground'}`} />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <div className="flex justify-between items-start">
              <div>
                <CardTitle>{selectedPost ? selectedPost.nombre_publicacion : 'Selecciona un post'}</CardTitle>
                <CardDescription>Crecimiento de interacciones a lo largo del tiempo.</CardDescription>
              </div>
              {selectedPost && (
                <div className="text-right">
                  <span className="inline-flex items-center rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-medium text-primary capitalize">
                    {selectedPost.formato}
                  </span>
                </div>
              )}
            </div>
          </CardHeader>
          <CardContent>
            {metrics.length > 0 ? (
              <div className="h-[400px] w-full mt-4">
                <ChartContainer config={chartConfig} className="h-full w-full">
                  <LineChart data={metrics} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                    <XAxis 
                      dataKey="fecha_captura" 
                      tickFormatter={(str) => new Date(str).toLocaleDateString()}
                      fontSize={12}
                      tickLine={false}
                      axisLine={false}
                    />
                    <YAxis 
                      fontSize={12}
                      tickLine={false}
                      axisLine={false}
                      tickFormatter={(value) => `${value}`}
                    />
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <Legend />
                    <Line 
                      type="monotone" 
                      dataKey="likes" 
                      name="Likes"
                      stroke="var(--color-likes)" 
                      strokeWidth={2}
                      dot={{ r: 4 }}
                      activeDot={{ r: 6 }}
                    />
                    <Line 
                      type="monotone" 
                      dataKey="visualizaciones" 
                      name="Vistas"
                      stroke="var(--color-visualizaciones)" 
                      strokeWidth={2}
                      dot={{ r: 4 }}
                      activeDot={{ r: 6 }}
                    />
                  </LineChart>
                </ChartContainer>
              </div>
            ) : (
              <div className="h-[400px] flex flex-col items-center justify-center text-muted-foreground border-2 border-dashed rounded-lg mt-4">
                <BarChart3 className="h-12 w-12 mb-2 opacity-20" />
                <p>No hay métricas registradas para este post.</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
