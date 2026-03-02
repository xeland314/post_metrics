import type { Post } from '../../types';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/card';
import { Table, TableBody, TableCell, TableRow } from '../ui/table';
import { Button } from '../ui/button';
import { Tag, ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from "@/lib/utils";

interface PostsSidebarProps {
  posts: Post[];
  selectedId?: number;
  onSelect: (post: Post) => void;
  total: number;
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

export function PostsSidebar({ posts, selectedId, onSelect, total, currentPage, totalPages, onPageChange }: PostsSidebarProps) {
  return (
    <Card className="border-none shadow-xl bg-card/60 backdrop-blur-md overflow-hidden">
      <CardHeader className="pb-3 border-b bg-muted/20">
        <CardTitle className="text-lg flex items-center justify-between">
          Catálogo <span className="text-xs font-normal text-muted-foreground">{total} posts</span>
        </CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <div className="min-h-[480px]">
          <Table>
            <TableBody>
              {posts.map((post: Post) => (
                <TableRow 
                  key={post.id_post} 
                  className={cn("cursor-pointer transition-all border-l-4", selectedId === post.id_post ? "bg-primary/5 border-l-primary" : "border-l-transparent hover:bg-muted/30")}
                  onClick={() => onSelect(post)}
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
        {totalPages > 1 && (
          <div className="flex items-center justify-between p-4 border-t bg-muted/10">
            <Button variant="ghost" size="sm" disabled={currentPage === 1} onClick={() => onPageChange(currentPage - 1)}><ChevronLeft className="h-4 w-4" /></Button>
            <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">{currentPage} de {totalPages}</span>
            <Button variant="ghost" size="sm" disabled={currentPage === totalPages} onClick={() => onPageChange(currentPage + 1)}><ChevronRight className="h-4 w-4" /></Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
