import { useState } from "react";
import { useUpdatePhone } from "../../hooks/useProfile";
import { getErrorMessage } from "../../lib/errors";

type Props = {
  phone: string | null;
  isOptional: boolean;
  showListingNote: boolean;
};

export default function PhoneForm({ phone, isOptional, showListingNote }: Props) {
  const [value, setValue] = useState(phone ?? "");
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const { mutate, isPending } = useUpdatePhone();

  const unchanged = value.trim() === (phone ?? "");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSaved(false);

    if (!value.trim()) {
      return setError("Enter your phone number");
    }

    mutate(value, {
      onSuccess: (data) => {
        setValue(data.phone ?? "");
        setSaved(true);
      },
      onError: (err) => setError(getErrorMessage(err, "Could not save phone number")),
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-2">
      <label className="block text-sm font-medium text-ink">
        Phone number{isOptional ? " (optional)" : ""}
      </label>

      <div className="flex gap-2">
        <input
          type="tel"
          inputMode="tel"
          value={value}
          onChange={(e) => {
            setValue(e.target.value);
            setSaved(false);
            setError("");
          }}
          placeholder="0803 123 4567"
          className="min-w-0 flex-1 rounded-xl border border-ink/20 bg-white p-3 text-sm text-ink outline-none focus:border-red"
        />
        <button
          type="submit"
          disabled={isPending || unchanged}
          className="shrink-0 rounded-xl border-2 border-ink bg-red px-4 py-2 text-sm font-medium text-white shadow-pop disabled:opacity-50 cursor-pointer hover:scale-98 hover:shadow-none transition-all"
        >
          {isPending ? "Saving..." : "Save"}
        </button>
      </div>

      {error && <p className="text-sm text-red">{error}</p>}
      {saved && <p className="text-sm text-ink/70">Phone number saved.</p>}

      {showListingNote && (
        <p className="text-xs text-ink/50">
          Students will see this number on your listings so they can contact you.
        </p>
      )}
    </form>
  );
}