import { useState } from "react";
import { Sidebar } from "@/components/Sidebar";
import { useTrainingData, useCreateTrainingData, useDeleteTrainingData } from "@/hooks/use-training-data";
import { useTrainNetwork } from "@/hooks/use-network";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { 
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Plus, Trash2, BrainCircuit, Loader2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function Training() {
  const { data: trainingData, isLoading } = useTrainingData();
  const createMutation = useCreateTrainingData();
  const deleteMutation = useDeleteTrainingData();
  const trainMutation = useTrainNetwork();
  
  const [isOpen, setIsOpen] = useState(false);
  const [newInput, setNewInput] = useState("");
  const [newOutput, setNewOutput] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newInput || !newOutput) return;
    
    await createMutation.mutateAsync({ input: newInput, output: newOutput });
    setNewInput("");
    setNewOutput("");
    setIsOpen(false);
  };

  return (
    <div className="flex min-h-screen bg-background text-foreground font-sans">
      <Sidebar />
      <main className="flex-1 p-8 overflow-y-auto">
        <header className="mb-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-display font-bold mb-2">Обучение сети</h1>
            <p className="text-muted-foreground">Управляйте данными для обучения вашей модели</p>
          </div>
          <div className="flex gap-3">
             <Button 
              onClick={() => trainMutation.mutate()} 
              disabled={trainMutation.isPending}
              className="bg-purple-600 hover:bg-purple-700 text-white shadow-lg shadow-purple-900/20"
            >
              {trainMutation.isPending ? (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              ) : (
                <BrainCircuit className="w-4 h-4 mr-2" />
              )}
              {trainMutation.isPending ? "Обучение..." : "Обучить модель"}
            </Button>
            
            <Dialog open={isOpen} onOpenChange={setIsOpen}>
              <DialogTrigger asChild>
                <Button className="gap-2">
                  <Plus className="w-4 h-4" />
                  Добавить пример
                </Button>
              </DialogTrigger>
              <DialogContent className="glass-panel border-white/10 text-foreground sm:max-w-[425px]">
                <DialogHeader>
                  <DialogTitle>Новый пример</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4 mt-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Входные данные (Текст)</label>
                    <Input 
                      value={newInput} 
                      onChange={(e) => setNewInput(e.target.value)}
                      placeholder="Например: Я счастлив" 
                      className="bg-black/20 border-white/10 focus:border-primary"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Выход (Категория/Результат)</label>
                    <Input 
                      value={newOutput} 
                      onChange={(e) => setNewOutput(e.target.value)}
                      placeholder="Например: positive" 
                      className="bg-black/20 border-white/10 focus:border-primary"
                    />
                  </div>
                  <div className="flex justify-end pt-4">
                    <Button type="submit" disabled={createMutation.isPending}>
                      {createMutation.isPending ? "Сохранение..." : "Сохранить"}
                    </Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        </header>

        <div className="glass-panel rounded-2xl overflow-hidden border border-white/10">
          {isLoading ? (
            <div className="p-12 text-center text-muted-foreground">Загрузка данных...</div>
          ) : trainingData?.length === 0 ? (
            <div className="p-16 text-center">
              <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center mx-auto mb-4">
                <Database className="w-8 h-8 text-muted-foreground" />
              </div>
              <h3 className="text-lg font-bold mb-2">Нет данных для обучения</h3>
              <p className="text-muted-foreground max-w-sm mx-auto mb-6">
                Добавьте примеры входных и выходных данных, чтобы нейросеть могла научиться классифицировать информацию.
              </p>
              <Button onClick={() => setIsOpen(true)}>Добавить первый пример</Button>
            </div>
          ) : (
            <Table>
              <TableHeader className="bg-white/5">
                <TableRow className="border-white/5 hover:bg-transparent">
                  <TableHead className="w-[100px]">ID</TableHead>
                  <TableHead>Входные данные</TableHead>
                  <TableHead>Ожидаемый результат</TableHead>
                  <TableHead className="text-right">Действия</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <AnimatePresence>
                  {trainingData?.map((item) => (
                    <TableRow key={item.id} className="border-white/5 hover:bg-white/5 transition-colors">
                      <TableCell className="font-mono text-xs text-muted-foreground">#{item.id}</TableCell>
                      <TableCell className="font-medium">{item.input}</TableCell>
                      <TableCell>
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-primary/10 text-primary border border-primary/20">
                          {item.output}
                        </span>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button 
                          variant="ghost" 
                          size="icon"
                          className="h-8 w-8 text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                          onClick={() => deleteMutation.mutate(item.id)}
                          disabled={deleteMutation.isPending}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </AnimatePresence>
              </TableBody>
            </Table>
          )}
        </div>
      </main>
    </div>
  );
}

// Just for icon
function Database(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/></svg>
  );
}
