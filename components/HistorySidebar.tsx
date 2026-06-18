'use client';

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import { getHistory } from "@/lib/history";

export default function HistorySidebar({
  onSelect,
}: {
  onSelect: (item: any) => void;
}) {
  const [history, setHistory] = useState<any[]>([]);
  const [loadingId, setLoadingId] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      const { data: userData } = await supabase.auth.getUser();
      if (!userData.user) return;
      const data = await getHistory(userData.user.id);
      setHistory(data || []);
    };
    load();
  }, []);

  const handleDelete = async (id: string) => {
    const confirmDelete = window.confirm("Delete this item?");
    if (!confirmDelete) return;
    const { error } = await supabase
      .from("generations")
      .delete()
      .eq("id", id)
      .select();
    if (error) { console.log("Delete error:", error); return; }
    setHistory((prev) => prev.filter((item) => item.id !== id));
  };

  return (
    <div className="w-72 border-r border-gray-200 h-screen p-4 overflow-y-auto bg-white text-black">
      <h2 className="text-sm font-semibold text-gray-800 mb-4">History</h2>

      {history.length === 0 && (
        <p className="text-sm text-gray-400">No history yet.</p>
      )}

      <div className="space-y-3">
        {history.map((item) => (
          <div
            key={item.id}
            className="group rounded-xl border border-gray-200 bg-gray-50 p-3 hover:border-black transition"
          >
            <div onClick={() => onSelect(item)} className="cursor-pointer">
              <p className="text-xs text-gray-400 uppercase tracking-wide">
                {item.format}
              </p>
              <p className="text-sm text-gray-800 truncate mt-1">
                {item.input_text}
              </p>
            </div>

            <div className="mt-3 flex gap-2 opacity-80 group-hover:opacity-100 transition">
              <button
                onClick={() => onSelect(item)}
                className="px-2 py-1 text-xs rounded-md border border-gray-300 text-blue-600 hover:bg-blue-600 hover:text-white hover:border-blue-600 transition"
              >
                Edit
              </button>
              <button
                onClick={() => handleDelete(item.id)}
                disabled={loadingId === item.id}
                className="px-2 py-1 text-xs rounded-md border border-gray-300 text-red-500 hover:bg-red-500 hover:text-white hover:border-red-500 transition disabled:opacity-50"
              >
                {loadingId === item.id ? "..." : "Delete"}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}