import { useState } from 'react';
import type { Post, Platform } from '../../types';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '../ui/dialog';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '../ui/select';
import { Popover, PopoverContent, PopoverTrigger } from "../ui/popover";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "../ui/command";
import { Search, Check, Save, X } from 'lucide-react';
import { cn } from "@/lib/utils";

interface MetricDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  posts: Post[];
  platforms: Platform[];
  onSave: (data: any) => Promise<void>;
}

export function MetricDialog({ open, onOpenChange, posts, platforms, onSave }: MetricDialogProps) {
  const [isComboboxOpen, setIsComboboxOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);

  const [form, setForm] = useState({
    id_post: 0,
    id_plataforma: 0,
    likes: 0,
    visualizaciones: 0,
    comentarios: 0,
    compartidos: 0,
    guardados: 0
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSaving) return;

    setIsSaving(true);
    try {
      await onSave(form);
      setSavedSuccess(true);
      setForm(prev => ({
        ...prev,
        likes: 0,
        visualizaciones: 0,
        comentarios: 0,
        compartidos: 0,
        guardados: 0
      }));
      setTimeout(() => setSavedSuccess(false), 2000);
    } catch (err) {
      console.error("Error saving metric:", err);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>Registrar Interacción</DialogTitle>
            <DialogDescription>
              Añade los datos de interacción para tu publicación.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label>Publicación</Label>
              <Popover open={isComboboxOpen} onOpenChange={setIsComboboxOpen}>
                <PopoverTrigger asChild>
                  <Button variant="outline" className="w-full justify-between h-10 font-normal">
                    {form.id_post ? posts.find((p: Post) => p.id_post === form.id_post)?.nombre_publicacion : "Seleccionar post..."}
                    <Search className="h-4 w-4 opacity-50" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-[300px] p-0" align="start">
                  <Command>
                    <CommandInput placeholder="Filtrar por nombre..." />
                    <CommandList>
                      <CommandEmpty>No hay resultados.</CommandEmpty>
                      <CommandGroup>
                        {posts.map((p: Post) => (
                          <CommandItem
                            key={p.id_post}
                            value={p.nombre_publicacion}
                            onSelect={() => {
                              setForm({ ...form, id_post: p.id_post });
                              setIsComboboxOpen(false);
                            }}
                          >
                            <Check className={cn("mr-2 h-4 w-4", form.id_post === p.id_post ? "opacity-100" : "opacity-0")} />
                            {p.nombre_publicacion}
                          </CommandItem>
                        ))}
                      </CommandGroup>
                    </CommandList>
                  </Command>
                </PopoverContent>
              </Popover>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label>Plataforma</Label>
                <Select
                  value={form.id_plataforma ? form.id_plataforma.toString() : undefined}
                  onValueChange={val => setForm({ ...form, id_plataforma: Number(val) })}
                >
                  <SelectTrigger><SelectValue placeholder="Elegir..." /></SelectTrigger>
                  <SelectContent>
                    {platforms.map((pl: Platform) => <SelectItem key={pl.id_plataforma} value={pl.id_plataforma.toString()}>{pl.nombre_red}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="metric-views">Vistas</Label>
                <Input
                  id="metric-views"
                  type="number"
                  value={form.visualizaciones || ''}
                  onChange={e => setForm({ ...form, visualizaciones: Number(e.target.value) })}
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 border-t pt-4">
              <div className="grid gap-2">
                <Label htmlFor="metric-likes">Likes</Label>
                <Input id="metric-likes" type="number" value={form.likes || ''} onChange={e => setForm({ ...form, likes: Number(e.target.value) })} />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="metric-comments">Comentarios</Label>
                <Input id="metric-comments" type="number" value={form.comentarios || ''} onChange={e => setForm({ ...form, comentarios: Number(e.target.value) })} />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="metric-shares">Compartidos</Label>
                <Input id="metric-shares" type="number" value={form.compartidos || ''} onChange={e => setForm({ ...form, compartidos: Number(e.target.value) })} />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="metric-saved">Guardados</Label>
                <Input id="metric-saved" type="number" value={form.guardados || ''} onChange={e => setForm({ ...form, guardados: Number(e.target.value) })} />
              </div>
            </div>
          </div>
          <DialogFooter className="flex flex-row justify-between sm:justify-between items-center gap-2">
            <Button type="button" variant="ghost" size="sm" onClick={() => onOpenChange(false)} className="text-muted-foreground">
              <X className="h-4 w-4 mr-1" /> Finalizar
            </Button>
            <Button
              type="submit"
              disabled={!form.id_post || !form.id_plataforma || isSaving}
              className={cn("transition-all", savedSuccess && "bg-emerald-600 hover:bg-emerald-600")}
            >
              {savedSuccess ? (
                <><Check className="mr-2 h-4 w-4" /> ¡Guardado!</>
              ) : isSaving ? (
                "Guardando..."
              ) : (
                <><Save className="mr-2 h-4 w-4" /> Guardar y seguir</>
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
