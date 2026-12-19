import { Lightbulb } from "lucide-react";
import { useEffect, useState } from "react";

// List of property tips that will rotate automatically
const TIPS = [
  "Keep your property details up to date for better inquiries.",
  "Add clear, well-lit photos to attract more renters.",
  "Respond quickly to messages to build trust with tenants.",
  "Set a competitive price by checking similar listings nearby.",
];

export default function PropertyTip() {
  // Current tip being displayed; starts with the first tip
  const [tip, setTip] = useState(TIPS[0]);

  // Set up an interval to cycle through tips every 5 seconds
  useEffect(() => {
    let index = 0;
    const interval = setInterval(() => {
      index = (index + 1) % TIPS.length;
      setTip(TIPS[index]);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex w-[400px] items-center gap-4 rounded-xl border border-rose-100 bg-rose-50 px-5 py-4">
      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-rose-100">
        <Lightbulb size={28} strokeWidth={1.8} className="text-rose-700" />
      </div>

      <div className="min-w-0">
        <h3 className="text-sm font-bold text-gray-900">Tip:</h3>
        <p className="text-sm leading-6 text-gray-700">{tip}</p>
      </div>
    </div>
  );
}
