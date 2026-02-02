import { Sidebar } from "@/components/Sidebar";
import { MetricCard } from "@/components/MetricCard";
import { useTrainingData } from "@/hooks/use-training-data";
import { useIntegrations } from "@/hooks/use-integrations";
import { Brain, Database, Share2, Activity } from "lucide-react";
import { motion } from "framer-motion";

export default function Dashboard() {
  const { data: trainingData } = useTrainingData();
  const { data: integrations } = useIntegrations();

  const stats = [
    {
      title: "Обучающие данные",
      value: trainingData?.length || 0,
      icon: <Database className="w-5 h-5" />,
      trend: "+12% за неделю"
    },
    {
      title: "Активные интеграции",
      value: integrations?.length || 0,
      icon: <Share2 className="w-5 h-5" />,
      trend: "Стабильно"
    },
    {
      title: "Точность модели",
      value: "94.2%",
      icon: <Brain className="w-5 h-5" />,
      trend: "+2.4% после обучения"
    },
    {
      title: "Запросов API",
      value: "1,245",
      icon: <Activity className="w-5 h-5" />,
      trend: "В реальном времени"
    }
  ];

  return (
    <div className="flex min-h-screen bg-background text-foreground font-sans">
      <Sidebar />
      <main className="flex-1 p-8 overflow-y-auto">
        <header className="mb-10">
          <h1 className="text-3xl font-display font-bold mb-2">Панель управления</h1>
          <p className="text-muted-foreground">Обзор состояния вашей нейронной сети</p>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
          {stats.map((stat, i) => (
            <motion.div
              key={stat.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
            >
              <MetricCard {...stat} />
            </motion.div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="glass-panel rounded-2xl p-6 lg:col-span-2">
            <h3 className="text-lg font-bold mb-6">История активности</h3>
            <div className="h-64 flex items-center justify-center border border-dashed border-white/10 rounded-xl bg-black/20">
              <span className="text-muted-foreground">График активности (mock)</span>
              {/* Here you would integrate Recharts with real historical data */}
            </div>
          </div>

          <div className="glass-panel rounded-2xl p-6">
            <h3 className="text-lg font-bold mb-6">Статус системы</h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-3 rounded-xl bg-black/20 border border-white/5">
                <div className="flex items-center gap-3">
                  <div className="w-2 h-2 rounded-full bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.5)]" />
                  <span className="font-medium">API Сервер</span>
                </div>
                <span className="text-xs text-green-400 bg-green-500/10 px-2 py-1 rounded">Онлайн</span>
              </div>
              <div className="flex items-center justify-between p-3 rounded-xl bg-black/20 border border-white/5">
                <div className="flex items-center gap-3">
                  <div className="w-2 h-2 rounded-full bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.5)]" />
                  <span className="font-medium">База данных</span>
                </div>
                <span className="text-xs text-green-400 bg-green-500/10 px-2 py-1 rounded">Подключено</span>
              </div>
              <div className="flex items-center justify-between p-3 rounded-xl bg-black/20 border border-white/5">
                <div className="flex items-center gap-3">
                  <div className="w-2 h-2 rounded-full bg-purple-500 shadow-[0_0_8px_rgba(168,85,247,0.5)]" />
                  <span className="font-medium">Нейросеть</span>
                </div>
                <span className="text-xs text-purple-400 bg-purple-500/10 px-2 py-1 rounded">Готова</span>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
