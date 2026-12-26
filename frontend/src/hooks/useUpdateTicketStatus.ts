import { useAuth } from "@clerk/react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { isAxiosError } from "axios";
import toast from "react-hot-toast";
import api from "../config/api";
import type { TicketStatus } from "../types/support";

export function useUpdateTicketStatus() {
  const { getToken } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: { id: string; status: TicketStatus }) => {
      const token = await getToken();
      await api.patch(
        `/api/support/admin/${input.id}`,
        { status: input.status },
        { headers: { Authorization: `Bearer ${token}` } },
      );
    },
    onMutate: () => ({ toastId: toast.loading("Updating ticket...") }),
    onSuccess: (_data, _input, context) => {
      toast.success("Ticket updated", { id: context?.toastId });
    },
    onError: (error, _input, context) => {
      const message = isAxiosError(error)
        ? (error.response?.data?.message ?? error.message)
        : error.message;
      toast.error(message, { id: context?.toastId });
    },
    onSettled: () =>
      queryClient.invalidateQueries({ queryKey: ["support-tickets"] }),
  });
}