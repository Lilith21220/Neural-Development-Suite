import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";
import { 
  LayoutDashboard, 
  BrainCircuit, 
  PlayCircle, 
  Network, 
  LogOut,
  Cpu
} from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "./ui/button";

export function Sidebar() {
  const [location] = useLocation();
  const { user, logout } = useAuth();

  const navItems = [
    { href: "/dashboard", icon: LayoutDashboard, label: "Панель управления" },
    { href: "/training", icon: BrainCircuit, label: "Обучение" },
    { href: "/testing", icon: PlayCircle, label: "Тестирование" },
    { href: "/integrations", icon: Network, label: "Интеграции" },
  ];

  return (
    <div className="w-64 border-r border-white/10 bg-card h-screen flex flex-col sticky top-0">
      <div className="p-6">
        <div className="flex items-center gap-3 mb-8">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-primary to-purple-600 flex items-center justify-center shadow-lg shadow-primary/20">
            <Cpu className="text-white w-6 h-6" />
          </div>
          <div>
            <h1 className="font-display font-bold text-lg leading-none">NEURO<span className="text-primary">NET</span></h1>
            <span className="text-xs text-muted-foreground font-mono">v1.0.0-beta</span>
          </div>
        </div>

        <nav className="space-y-2">
          {navItems.map((item) => {
            const isActive = location === item.href;
            return (
              <Link key={item.href} href={item.href}>
                <div
                  className={cn(
                    "flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group cursor-pointer",
                    isActive 
                      ? "bg-primary text-white shadow-md shadow-primary/25" 
                      : "text-muted-foreground hover:bg-white/5 hover:text-white"
                  )}
                >
                  <item.icon className={cn("w-5 h-5", isActive ? "text-white" : "text-muted-foreground group-hover:text-white")} />
                  <span className="font-medium">{item.label}</span>
                </div>
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="mt-auto p-6 border-t border-white/5">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center overflow-hidden border border-white/10">
            {user?.profileImageUrl ? (
               <img src={user.profileImageUrl} alt="Profile" className="w-full h-full object-cover" />
            ) : (
               <span className="font-bold text-lg text-primary">{user?.firstName?.[0] || "U"}</span>
            )}
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-medium text-sm truncate text-white">{user?.firstName || "Пользователь"}</p>
            <p className="text-xs text-muted-foreground truncate">{user?.email}</p>
          </div>
        </div>
        <Button 
          variant="outline" 
          className="w-full justify-start gap-2 border-white/10 hover:bg-red-500/10 hover:text-red-500 hover:border-red-500/50"
          onClick={() => logout()}
        >
          <LogOut className="w-4 h-4" />
          Выйти
        </Button>
      </div>
    </div>
  );
}
