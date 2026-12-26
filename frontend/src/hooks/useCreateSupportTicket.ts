import { useAuth } from "@clerk/react";
import { useMutation } from "@tanstack/react-query";
import { isAxiosError } from "axios";
import toast from "react-hot-toast";
import api from "../config/api";
import type { SupportTicketInput } from "../types/support";

export function useCreateSupportTicket() {
  const { getToken } = useAuth();

  return useMutation({
    mutationFn: async (input: SupportTicketInput) => {
      const token = await getToken();
      const { data } = await api.post("/api/support", input, {
        headers: { Authorization: `Bearer ${token}` },
      });
      return data;
    },
    onMutate: () => ({ toastId: toast.loading("Sending your message...") }),
    onSuccess: (_data, _input, context) => {
      toast.success("Message sent to support", { id: context?.toastId });
    },
    onError: (error, _input, context) => {
      const message = isAxiosError(error)
        ? (error.response?.data?.message ?? error.message)
        : error.message;
      toast.error(message, { id: context?.toastId });
    },
  });
}