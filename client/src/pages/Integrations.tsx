import { useState } from "react";
import { Sidebar } from "@/components/Sidebar";
import { useIntegrations, useCreateIntegration, useDeleteIntegration } from "@/hooks/use-integrations";
import { useRunExternal } from "@/hooks/use-network";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { 
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Plus, Trash2, Globe, Play, Loader2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "@/hooks/use-toast";

export default function Integrations() {
  const { data: integrations, isLoading } = useIntegrations();
  const createMutation = useCreateIntegration();
  const deleteMutation = useDeleteIntegration();
  const runExternalMutation = useRunExternal();
  
  const [isOpen, setIsOpen] = useState(false);
  const [name, setName] = useState("");
  const [url, setUrl] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !url) return;
    
    await createMutation.mutateAsync({ name, url, enabled: true });
    setName("");
    setUrl("");
    setIsOpen(false);
  };

  const handleTest = async (id: number) => {
    try {
      const result = await runExternalMutation.mutateAsync(id);
      toast({
        title: "Успешный тест",
        description: (
          <div className="mt-2 space-y-1">
            <p className="text-xs text-muted-foreground">Получено: {result.fetchedData.substring(0, 50)}...</p>
            <p className="font-bold text-primary">Результат: {result.result}</p>
          </div>
        ),
      });
    } catch (e) {
      // Error handled in hook
    }
  };

  return (
    <div className="flex min-h-screen bg-background text-foreground font-sans">
      <Sidebar />
      <main className="flex-1 p-8 overflow-y-auto">
        <header className="mb-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-display font-bold mb-2">Интеграции</h1>
            <p className="text-muted-foreground">Подключите внешние API для анализа данных в реальном времени</p>
          </div>
          
          <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
              <Button className="gap-2 bg-primary hover:bg-primary/90">
                <Plus className="w-4 h-4" />
                Добавить API
              </Button>
            </DialogTrigger>
            <DialogContent className="glass-panel border-white/10 text-foreground sm:max-w-[425px]">
              <DialogHeader>
                <DialogTitle>Новая интеграция</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4 mt-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Название</label>
                  <Input 
                    value={name} 
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Например: News API" 
                    className="bg-black/20 border-white/10"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">URL адрес</label>
                  <Input 
                    value={url} 
                    onChange={(e) => setUrl(e.target.value)}
                    placeholder="https://api.example.com/data" 
                    className="bg-black/20 border-white/10"
                  />
                  <p className="text-xs text-muted-foreground">API должен возвращать JSON с полем 'text' или 'content'.</p>
                </div>
                <div className="flex justify-end pt-4">
                  <Button type="submit" disabled={createMutation.isPending}>
                    {createMutation.isPending ? "Подключение..." : "Подключить"}
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {isLoading ? (
            <div className="col-span-full p-12 text-center text-muted-foreground">Загрузка...</div>
          ) : integrations?.length === 0 ? (
            <div className="col-span-full glass-panel rounded-2xl p-16 text-center border-dashed border-white/10">
              <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center mx-auto mb-4">
                <Globe className="w-8 h-8 text-muted-foreground" />
              </div>
              <h3 className="text-lg font-bold mb-2">Нет подключенных API</h3>
              <p className="text-muted-foreground mb-6">Подключите внешний источник данных, чтобы нейросеть могла анализировать интернет.</p>
              <Button variant="outline" onClick={() => setIsOpen(true)}>Добавить первый API</Button>
            </div>
          ) : (
            <AnimatePresence>
              {integrations?.map((item) => (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="glass-panel p-6 rounded-2xl border border-white/10 hover:border-primary/50 transition-colors group"
                >
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-blue-500/10 flex items-center justify-center text-blue-400">
                        <Globe className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="font-bold text-lg">{item.name}</h3>
                        <div className="flex items-center gap-2">
                          <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                          <span className="text-xs text-muted-foreground">Активно</span>
                        </div>
                      </div>
                    </div>
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="text-muted-foreground hover:text-destructive"
                      onClick={() => deleteMutation.mutate(item.id)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                  
                  <div className="bg-black/30 p-3 rounded-lg mb-6 border border-white/5">
                    <p className="text-xs font-mono text-muted-foreground truncate">{item.url}</p>
                  </div>

                  <Button 
                    className="w-full bg-white/5 hover:bg-white/10 text-white border border-white/10"
                    onClick={() => handleTest(item.id)}
                    disabled={runExternalMutation.isPending}
                  >
                    {runExternalMutation.isPending && runExternalMutation.variables === item.id ? (
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    ) : (
                      <Play className="w-4 h-4 mr-2" />
                    )}
                    Тестировать
                  </Button>
                </motion.div>
              ))}
            </AnimatePresence>
          )}
        </div>
      </main>
    </div>
  );
}
