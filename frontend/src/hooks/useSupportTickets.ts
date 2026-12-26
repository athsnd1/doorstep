import { useAuth } from "@clerk/react";
import { useQuery } from "@tanstack/react-query";
import api from "../config/api";
import type { SupportTicket } from "../types/support";

export function useSupportTickets() {
  const { getToken } = useAuth();

  return useQuery({
    queryKey: ["support-tickets"],
    queryFn: async () => {
      const token = await getToken();
      const { data } = await api.get<SupportTicket[]>("/api/support/admin", {
        headers: { Authorization: `Bearer ${token}` },
      });
      return data;
    },
  });
}