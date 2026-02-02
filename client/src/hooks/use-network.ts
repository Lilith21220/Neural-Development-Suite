import { useMutation } from "@tanstack/react-query";
import { api } from "@shared/routes";
import { useToast } from "@/hooks/use-toast";

export function useTrainNetwork() {
  const { toast } = useToast();

  return useMutation({
    mutationFn: async () => {
      const res = await fetch(api.network.train.path, {
        method: api.network.train.method,
        credentials: "include",
      });
      if (!res.ok) throw new Error("Ошибка обучения");
      return api.network.train.responses[200].parse(await res.json());
    },
    onSuccess: (data) => {
      if (data.status === 'success') {
        toast({
          title: "Обучение завершено",
          description: `Точность: ${data.error ? (1 - data.error).toFixed(4) : 'N/A'}, Итераций: ${data.iterations}`,
        });
      } else {
        toast({
          title: "Ошибка обучения",
          description: data.message,
          variant: "destructive",
        });
      }
    },
    onError: (error) => {
      toast({
        title: "Сбой сети",
        description: error.message,
        variant: "destructive",
      });
    },
  });
}

export function useRunNetwork() {
  return useMutation({
    mutationFn: async (input: string) => {
      const res = await fetch(api.network.run.path, {
        method: api.network.run.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ input }),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Ошибка выполнения");
      return api.network.run.responses[200].parse(await res.json());
    },
  });
}

export function useRunExternal() {
  const { toast } = useToast();
  
  return useMutation({
    mutationFn: async (integrationId: number) => {
      const res = await fetch(api.network.runExternal.path, {
        method: api.network.runExternal.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ integrationId }),
        credentials: "include",
      });
      
      if (!res.ok) {
        if (res.status === 404) throw new Error("Интеграция не найдена");
        if (res.status === 500) throw new Error("Ошибка сервера при обработке внешних данных");
        throw new Error("Неизвестная ошибка");
      }
      
      return api.network.runExternal.responses[200].parse(await res.json());
    },
    onError: (error) => {
      toast({
        title: "Ошибка внешнего запроса",
        description: error.message,
        variant: "destructive",
      });
    }
  });
}
