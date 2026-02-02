import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl, type InsertIntegration } from "@shared/routes";
import { useToast } from "@/hooks/use-toast";

export function useIntegrations() {
  return useQuery({
    queryKey: [api.integrations.list.path],
    queryFn: async () => {
      const res = await fetch(api.integrations.list.path, { credentials: "include" });
      if (!res.ok) throw new Error("Не удалось загрузить интеграции");
      return api.integrations.list.responses[200].parse(await res.json());
    },
  });
}

export function useCreateIntegration() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (data: InsertIntegration) => {
      const res = await fetch(api.integrations.create.path, {
        method: api.integrations.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });

      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || "Ошибка при создании");
      }
      return api.integrations.create.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.integrations.list.path] });
      toast({
        title: "Успешно",
        description: "Интеграция добавлена",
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

export function useDeleteIntegration() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (id: number) => {
      const url = buildUrl(api.integrations.delete.path, { id });
      const res = await fetch(url, {
        method: api.integrations.delete.method,
        credentials: "include",
      });
      if (!res.ok) throw new Error("Не удалось удалить");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.integrations.list.path] });
      toast({
        title: "Удалено",
        description: "Интеграция отключена",
      });
    },
  });
}
