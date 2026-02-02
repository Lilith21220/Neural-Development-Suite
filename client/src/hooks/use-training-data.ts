import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl, type InsertTrainingData } from "@shared/routes";
import { useToast } from "@/hooks/use-toast";

export function useTrainingData() {
  return useQuery({
    queryKey: [api.trainingData.list.path],
    queryFn: async () => {
      const res = await fetch(api.trainingData.list.path, { credentials: "include" });
      if (!res.ok) throw new Error("Не удалось загрузить данные");
      return api.trainingData.list.responses[200].parse(await res.json());
    },
  });
}

export function useCreateTrainingData() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (data: InsertTrainingData) => {
      const res = await fetch(api.trainingData.create.path, {
        method: api.trainingData.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });

      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || "Ошибка при создании");
      }
      return api.trainingData.create.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.trainingData.list.path] });
      toast({
        title: "Успешно",
        description: "Обучающий пример добавлен",
      });
    },
    onError: (error) => {
      toast({
        title: "Ошибка",
        description: error.message,
        variant: "destructive",
      });
    },
  });
}

export function useDeleteTrainingData() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (id: number) => {
      const url = buildUrl(api.trainingData.delete.path, { id });
      const res = await fetch(url, {
        method: api.trainingData.delete.method,
        credentials: "include",
      });
      if (!res.ok) throw new Error("Не удалось удалить");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.trainingData.list.path] });
      toast({
        title: "Удалено",
        description: "Обучающий пример удален из базы",
      });
    },
    onError: (error) => {
      toast({
        title: "Ошибка",
        description: error.message,
        variant: "destructive",
      });
    },
  });
}
