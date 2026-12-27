import { useAuth } from "@clerk/react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { isAxiosError } from "axios";
import toast from "react-hot-toast";
import api from "@/config/api";

export function useAdminDeleteListing() {
  const { getToken } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (listingId: string) => {
      const token = await getToken();
      await api.delete(`/api/listings/admin/${listingId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
    },
    onMutate: () => ({ toastId: toast.loading("Deleting listing...") }),
    onSuccess: (_d, _i, context) => {
      toast.success("Listing deleted", { id: context?.toastId });
      queryClient.invalidateQueries({ queryKey: ["admin-listings"] });
    },
    onError: (error, _i, context) => {
      const message = isAxiosError(error)
        ? (error.response?.data?.message ?? error.message)
        : error.message;
      toast.error(message, { id: context?.toastId });
    },
  });
}