import { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface MetricCardProps {
  title: string;
  value: string | number;
  icon: ReactNode;
  trend?: string;
  className?: string;
}

export function MetricCard({ title, value, icon, trend, className }: MetricCardProps) {
  return (
    <div className={cn("glass-panel rounded-2xl p-6 relative overflow-hidden group", className)}>
      <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity duration-500 transform group-hover:scale-110">
        {icon}
      </div>
      <div className="flex flex-col h-full justify-between relative z-10">
        <div className="flex items-center justify-between mb-4">
          <span className="text-muted-foreground font-medium text-sm">{title}</span>
          <div className="bg-primary/10 p-2 rounded-lg text-primary">
            {icon}
          </div>
        </div>
        <div>
          <h3 className="text-3xl font-display font-bold text-white mb-1">{value}</h3>
          {trend && (
            <p className="text-xs text-green-400 font-medium flex items-center gap-1">
              {trend}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
