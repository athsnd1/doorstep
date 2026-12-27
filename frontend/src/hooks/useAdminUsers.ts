import { useAuth } from "@clerk/react";
import { useQuery } from "@tanstack/react-query";
import api from "@/config/api";
import type { AdminUser } from "@/types/user";

export function useAdminUsers() {
  const { getToken } = useAuth();

  return useQuery({
    queryKey: ["admin-users"],
    queryFn: async () => {
      const token = await getToken();
      const { data } = await api.get<AdminUser[]>("/api/admin/users", {
        headers: { Authorization: `Bearer ${token}` },
      });
      return data;
    },
  });
}