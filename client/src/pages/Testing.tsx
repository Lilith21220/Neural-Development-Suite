import { useState } from "react";
import { Sidebar } from "@/components/Sidebar";
import { useRunNetwork } from "@/hooks/use-network";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Sparkles, Terminal, ArrowRight, Loader2 } from "lucide-react";
import { motion } from "framer-motion";

export default function Testing() {
  const [input, setInput] = useState("");
  const [result, setResult] = useState<any>(null);
  const runMutation = useRunNetwork();

  const handleRun = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input) return;
    
    const data = await runMutation.mutateAsync(input);
    setResult(data);
  };

  return (
    <div className="flex min-h-screen bg-background text-foreground font-sans">
      <Sidebar />
      <main className="flex-1 p-8 overflow-y-auto">
        <header className="mb-10">
          <h1 className="text-3xl font-display font-bold mb-2">Тестирование</h1>
          <p className="text-muted-foreground">Проверьте работу нейросети на реальных данных</p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Input Section */}
          <div className="space-y-6">
            <div className="glass-panel p-6 rounded-2xl">
              <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                <Terminal className="w-5 h-5 text-primary" />
                Ввод данных
              </h3>
              <form onSubmit={handleRun} className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-muted-foreground block mb-2">
                    Текст для анализа
                  </label>
                  <Input 
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="Введите текст здесь..."
                    className="bg-black/20 border-white/10 h-12 text-lg font-medium"
                    autoFocus
                  />
                </div>
                <Button 
                  type="submit" 
                  className="w-full h-12 text-lg bg-gradient-to-r from-primary to-purple-600 hover:opacity-90 transition-opacity"
                  disabled={runMutation.isPending || !input}
                >
                  {runMutation.isPending ? (
                    <>
                      <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                      Обработка...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-5 h-5 mr-2" />
                      Запустить анализ
                    </>
                  )}
                </Button>
              </form>
            </div>
          </div>

          {/* Result Section */}
          <div className="space-y-6">
            <div className="glass-panel p-6 rounded-2xl h-full min-h-[300px] flex flex-col">
              <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                <ArrowRight className="w-5 h-5 text-green-500" />
                Результат
              </h3>
              
              <div className="flex-1 bg-black/40 rounded-xl border border-white/5 p-6 relative overflow-hidden">
                {runMutation.isPending && (
                  <div className="absolute inset-0 flex items-center justify-center bg-black/60 backdrop-blur-sm z-10">
                    <Loader2 className="w-8 h-8 text-primary animate-spin" />
                  </div>
                )}
                
                {result ? (
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="flex flex-col h-full items-center justify-center text-center"
                  >
                    <span className="text-sm text-muted-foreground mb-2">Классификация</span>
                    <div className="text-4xl font-display font-bold text-transparent bg-clip-text bg-gradient-to-br from-white to-white/60 mb-6">
                      {result.result}
                    </div>
                    
                    {result.source && (
                       <div className="px-3 py-1 rounded-full bg-white/5 text-xs text-muted-foreground">
                         Источник: {result.source}
                       </div>
                    )}
                  </motion.div>
                ) : (
                  <div className="flex flex-col items-center justify-center h-full text-muted-foreground/50">
                    <div className="w-12 h-12 border-2 border-dashed border-current rounded-full mb-3 opacity-20" />
                    <p>Ожидание ввода...</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
