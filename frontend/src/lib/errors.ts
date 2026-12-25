import { isAxiosError } from "axios";

export function getErrorMessage(err: unknown, fallback: string) {
  if (isAxiosError(err)) {
    if (typeof err.response?.data?.message === "string") {
      return err.response.data.message;
    }
    // No response at all: the change may still have been saved
    if (!err.response) {
      return "Network error. Your last action may have gone through, so refresh before trying again.";
    }
  }
  return fallback;
}