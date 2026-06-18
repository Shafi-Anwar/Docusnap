"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";

type Format = "email" | "blog" | "linkedin" | "resume";

const COLORS = ["#5865f2", "#22c55e", "#f59e0b", "#ef4444"];

export default function DashboardPage() {
  const [user, setUser] = useState<any>(null);
  const [data, setData] = useState<any[]>([]);

  const [stats, setStats] = useState({
    totalDocs: 0,
    activeDays: 0,
  });

  useEffect(() => {
    const load = async () => {
      const { data: userData } = await supabase.auth.getUser();

      if (!userData.user) return;

      setUser(userData.user);

      const { data } = await supabase
        .from("generations")
        .select("*")
        .eq("user_id", userData.user.id)
        .order("created_at", { ascending: true });

      const rows = data || [];
      setData(rows);

      // TOTAL DOCS
      const totalDocs = rows.length;

      // ACTIVE DAYS
      const uniqueDays = new Set(
        rows.map((r) =>
          new Date(r.created_at).toDateString()
        )
      );

      setStats({
        totalDocs,
        activeDays: uniqueDays.size,
      });
    };

    load();
  }, []);

  // FORMAT DATA (PIE CHART)
  const formatCounts = data.reduce((acc: any, item) => {
    acc[item.format] = (acc[item.format] || 0) + 1;
    return acc;
  }, {});

  const pieData = Object.keys(formatCounts).map((key) => ({
    name: key,
    value: formatCounts[key],
  }));

  // DAILY ACTIVITY (BAR CHART)
  const dailyMap: Record<string, number> = {};

  data.forEach((item) => {
    const day = new Date(item.created_at).toDateString();
    dailyMap[day] = (dailyMap[day] || 0) + 1;
  });

  const barData = Object.keys(dailyMap).map((day) => ({
    day: day.slice(4, 10),
    docs: dailyMap[day],
  }));

  return (
    <div className="min-h-screen bg-[#0f1117] text-white p-6 space-y-8">

      {/* HEADER */}
      <div>
        <h1 className="text-2xl font-semibold">Dashboard</h1>
        <p className="text-sm text-zinc-500">
          Welcome back {user?.email}
        </p>
      </div>

      {/* STATS */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

        <div className="p-5 rounded-xl bg-[#161b22] border border-[#30363d]">
          <p className="text-zinc-400 text-sm">Total Documents</p>
          <h2 className="text-3xl font-bold mt-2">{stats.totalDocs}</h2>
        </div>

        <div className="p-5 rounded-xl bg-[#161b22] border border-[#30363d]">
          <p className="text-zinc-400 text-sm">Active Days</p>
          <h2 className="text-3xl font-bold mt-2">{stats.activeDays}</h2>
        </div>

      </div>

      {/* CHARTS GRID */}
      <div className="grid md:grid-cols-2 gap-6">

        {/* BAR CHART */}
        <div className="p-5 rounded-xl bg-[#161b22] border border-[#30363d]">
          <h3 className="text-sm text-zinc-400 mb-4">
            Daily Activity
          </h3>

          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={barData}>
              <XAxis dataKey="day" stroke="#888" />
              <YAxis stroke="#888" />
              <Tooltip />
              <Bar dataKey="docs" fill="#5865f2" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="p-5 rounded-xl bg-[#161b22] border border-[#30363d]">
          <h3 className="text-sm text-zinc-400 mb-4">
            Format Distribution
          </h3>

          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie
                data={pieData}
                dataKey="value"
                outerRadius={90}
                label
              >
                {pieData.map((_, index) => (
                  <Cell
                    key={index}
                    fill={COLORS[index % COLORS.length]}
                  />
                ))}
              </Pie>
            </PieChart>
          </ResponsiveContainer>
        </div>

      </div>

    </div>
  );
}