import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '../ui/dialog';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '../ui/select';

interface PostDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (data: any) => Promise<void>;
}

export function PostDialog({ open, onOpenChange, onSave }: PostDialogProps) {
  const [form, setForm] = useState({ nombre_publicacion: '', formato: 'video', categoria: '' });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSave(form);
    setForm({ nombre_publicacion: '', formato: 'video', categoria: '' });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <form onSubmit={handleSubmit}>
          <DialogHeader><DialogTitle>Nueva Publicación</DialogTitle></DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="post-name">Nombre</Label>
              <Input 
                id="post-name"
                value={form.nombre_publicacion} 
                onChange={e => setForm({...form, nombre_publicacion: e.target.value})} 
                placeholder="Título del video/post" 
                required 
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label>Formato</Label>
                <Select value={form.formato} onValueChange={val => setForm({...form, formato: val})}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="video">Video</SelectItem>
                    <SelectItem value="imagen">Imagen</SelectItem>
                    <SelectItem value="carrusel">Carrusel</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="post-category">Categoría</Label>
                <Input 
                  id="post-category"
                  value={form.categoria} 
                  onChange={e => setForm({...form, categoria: e.target.value})} 
                  placeholder="Tech, Vlog..." 
                />
              </div>
            </div>
          </div>
          <DialogFooter><Button type="submit">Guardar Post</Button></DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
