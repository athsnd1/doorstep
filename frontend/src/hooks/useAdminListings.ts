import { useAuth } from "@clerk/react";
import { useQuery } from "@tanstack/react-query";
import api from "@/config/api";
import type { AdminListing } from "@/types/listings";

export function useAdminListings() {
  const { getToken } = useAuth();

  return useQuery({
    queryKey: ["admin-listings"],
    queryFn: async () => {
      const token = await getToken();
      const { data } = await api.get<AdminListing[]>("/api/listings/admin/all", {
        headers: { Authorization: `Bearer ${token}` },
      });
      return data;
    },
  });
}