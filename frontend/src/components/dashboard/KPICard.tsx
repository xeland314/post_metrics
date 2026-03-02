import { Card, CardHeader, CardTitle, CardContent } from '../ui/card';

interface KPICardProps {
  title: string;
  value: string;
  icon: React.ReactNode;
  description: string;
}

export function KPICard({ title, value, icon, description }: KPICardProps) {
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
