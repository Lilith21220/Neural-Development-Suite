import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { BrainCircuit, ArrowRight, ShieldCheck, Zap, Database } from "lucide-react";

export default function Landing() {
  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col font-sans">
      <nav className="border-b border-white/10 backdrop-blur-md sticky top-0 z-50">
        <div className="container mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
              <BrainCircuit className="text-white w-5 h-5" />
            </div>
            <span className="font-display font-bold text-xl tracking-tight">NEURO<span className="text-primary">NET</span></span>
          </div>
          <div className="flex items-center gap-4">
            <a href="/api/login">
              <Button variant="ghost" className="hidden sm:inline-flex">Войти</Button>
            </a>
            <a href="/api/login">
              <Button>Начать бесплатно</Button>
            </a>
          </div>
        </div>
      </nav>

      <main className="flex-1 flex flex-col">
        {/* Hero Section */}
        <section className="py-24 sm:py-32 relative overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-primary/20 via-background to-background opacity-50 pointer-events-none" />
          
          <div className="container mx-auto px-6 relative z-10 text-center">
            <h1 className="text-5xl sm:text-7xl font-display font-bold tracking-tight mb-8 text-gradient">
              Ваша личная нейросеть <br/>
              <span className="text-primary">уже здесь</span>
            </h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto mb-10 leading-relaxed">
              Создавайте, обучайте и интегрируйте настоящую нейронную сеть в свои проекты за считанные минуты. 
              Без сложного кода, с полным контролем.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <a href="/api/login">
                <Button size="lg" className="h-14 px-8 text-lg rounded-full shadow-xl shadow-primary/25 hover:scale-105 transition-transform">
                  Запустить Dashboard
                  <ArrowRight className="ml-2 w-5 h-5" />
                </Button>
              </a>
              <Button size="lg" variant="outline" className="h-14 px-8 text-lg rounded-full border-white/10 bg-white/5 hover:bg-white/10">
                Документация
              </Button>
            </div>
          </div>
        </section>

        {/* Features Grid */}
        <section className="py-24 bg-black/20 border-t border-white/5">
          <div className="container mx-auto px-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <FeatureCard 
                icon={<Database className="w-8 h-8 text-blue-400" />}
                title="Обучение данными"
                description="Загружайте свои примеры данных и смотрите, как сеть учится в реальном времени."
              />
              <FeatureCard 
                icon={<Zap className="w-8 h-8 text-yellow-400" />}
                title="Мгновенные API"
                description="Подключайте внешние источники информации для анализа актуальных данных."
              />
              <FeatureCard 
                icon={<ShieldCheck className="w-8 h-8 text-green-400" />}
                title="Полный контроль"
                description="Управляйте процессом обучения и тестирования через удобную панель управления."
              />
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-white/10 py-12 bg-black/40">
        <div className="container mx-auto px-6 text-center text-muted-foreground text-sm">
          <p>&copy; 2024 NeuroNet Project. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}

function FeatureCard({ icon, title, description }: { icon: React.ReactNode, title: string, description: string }) {
  return (
    <div className="p-8 rounded-2xl bg-white/5 border border-white/10 hover:border-primary/30 transition-colors">
      <div className="mb-6 p-4 rounded-xl bg-black/30 w-fit">{icon}</div>
      <h3 className="text-xl font-bold mb-3 font-display">{title}</h3>
      <p className="text-muted-foreground leading-relaxed">{description}</p>
    </div>
  );
}
