import { useEffect, useState } from "react";
import { TrendingUp } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  LabelList,
  ResponsiveContainer,
  XAxis,
  YAxis,
  Tooltip,
  Area,
  AreaChart,
  Line,
  LineChart,
  Pie,
  PieChart,
  Cell,
} from "recharts";

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import axiosInstance from "@/services/api/api";

const monthNames = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December"
];

export function PaymentsChart() {
  const [payments, setPayments] = useState([]);
  const [monthlyData, setMonthlyData] = useState([]);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [availableYears, setAvailableYears] = useState([]);
  const [chartType, setChartType] = useState("bar"); // bar, line, area

  // Fetch payment data once
  useEffect(() => {
    const fetchPayments = async () => {
      try {
        const response = await axiosInstance.get("/payment");
        const data = response.data.payments || [];
        setPayments(data);

        // Extract unique years from payment data
        const years = Array.from(
          new Set(data.map((p) => p.collectionYear))
        ).sort((a, b) => b - a); // Sort in descending
        setAvailableYears(years);

      } catch (err) {
        console.error("Error fetching payment data:", err);
      }
    };

    fetchPayments();
  }, []);

  // Filter and aggregate by selected year
  useEffect(() => {
    if (!payments.length) return;

    const map = {};

    payments.forEach((p) => {
      const { collectionMonth: month, collectionYear: year, amount } = p;

      if (year !== selectedYear) return;

      const key = `${year}-${month}`;

      if (!map[key]) {
        map[key] = {
          month,
          year,
          totalAmount: 0,
          count: 0,
        };
      }

      map[key].totalAmount += amount;
      map[key].count += 1;
    });

    const result = monthNames.map((month) => {
      const key = `${selectedYear}-${month}`;
      return map[key] || {
        month,
        year: selectedYear,
        totalAmount: 0,
        count: 0,
      };
    });

    setMonthlyData(result);
  }, [payments, selectedYear]);

  return (
    <div className="w-full space-y-8">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 bg-slate-50/50 p-6 rounded-[2rem] border border-slate-100">
        <div className="space-y-1">
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em]">Payment Overview</p>
          <h3 className="text-2xl font-black text-[#1a3a6b] tracking-tight">
            Financial <span className="text-orange-500">Pulse</span>
          </h3>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          {/* Chart Type Toggle */}
          <div className="flex bg-white p-1.5 rounded-2xl border border-slate-100 shadow-sm">
            {['bar', 'line', 'area', 'pie'].map((type) => (
              <button
                key={type}
                onClick={() => setChartType(type)}
                className={`px-5 py-2 rounded-xl text-[10px] font-bold tracking-widest transition-all ${
                  chartType === type 
                    ? "bg-[#1a3a6b] text-white shadow-lg" 
                    : "text-slate-400 hover:text-[#1a3a6b] hover:bg-slate-50"
                }`}
              >
                {type.charAt(0).toUpperCase() + type.slice(1)}
              </button>
            ))}
          </div>

          <div className="h-8 w-px bg-slate-200 mx-2 hidden lg:block" />

          {/* Year selector dropdown */}
          <div className="flex gap-3 items-center bg-white px-5 py-2.5 rounded-2xl border border-slate-100 shadow-sm">
            <label htmlFor="year" className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
              Year
            </label>
            <select
              id="year"
              value={selectedYear}
              onChange={(e) => setSelectedYear(Number(e.target.value))}
              className="bg-transparent font-black text-[#1a3a6b] text-sm focus:outline-none cursor-pointer"
            >
              {availableYears.length > 0 ? availableYears.map((year) => (
                <option key={year} value={year}>{year}</option>
              )) : (
                <option value={new Date().getFullYear()}>{new Date().getFullYear()}</option>
              )}
            </select>
          </div>
        </div>
      </div>

      <div className="w-full h-[400px] mt-4">
        <ResponsiveContainer width="100%" height="100%">
          {chartType === 'bar' ? (
            <BarChart data={monthlyData} margin={{ top: 40, right: 20, left: 0, bottom: 20 }}>
              <defs>
                <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#f97316" />
                  <stop offset="100%" stopColor="#ea580c" />
                </linearGradient>
              </defs>
              <CartesianGrid vertical={false} strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis
                dataKey="month"
                tickLine={false}
                axisLine={false}
                tick={{ fontSize: 10, fontWeight: 800, fill: '#94a3b8' }}
                tickFormatter={(value) => value.slice(0, 3).toUpperCase()}
                dy={10}
              />
              <YAxis 
                tick={{ fontSize: 10, fill: '#94a3b8', fontWeight: 600 }} 
                axisLine={false}
                tickLine={false}
                allowDecimals={false}
                tickFormatter={(val) => `₹${(val / 1000).toFixed(0)}k`}
              />
              <Tooltip
                cursor={{ fill: '#f8fafc' }}
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    return (
                      <div className="bg-white p-4 rounded-2xl shadow-2xl border border-slate-100">
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{payload[0].payload.month}</p>
                        <p className="text-xl font-black text-[#1a3a6b]">₹{payload[0].value.toLocaleString()}</p>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Bar dataKey="totalAmount" fill="url(#barGradient)" radius={[6, 6, 0, 0]} barSize={40}>
                <LabelList 
                  position="top" 
                  formatter={(val) => val === 0 ? "" : `₹${val.toLocaleString()}`} 
                  style={{ fontSize: 10, fontWeight: 900, fill: '#1a3a6b' }}
                  offset={15}
                />
              </Bar>
            </BarChart>
          ) : chartType === 'line' ? (
            <LineChart data={monthlyData} margin={{ top: 40, right: 20, left: 0, bottom: 20 }}>
              <CartesianGrid vertical={false} strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis
                dataKey="month"
                tickLine={false}
                axisLine={false}
                tick={{ fontSize: 10, fontWeight: 800, fill: '#94a3b8' }}
                tickFormatter={(value) => value.slice(0, 3).toUpperCase()}
                dy={10}
              />
              <YAxis 
                tick={{ fontSize: 10, fill: '#94a3b8', fontWeight: 600 }} 
                axisLine={false}
                tickLine={false}
                allowDecimals={false}
                tickFormatter={(val) => `₹${(val / 1000).toFixed(0)}k`}
              />
              <Tooltip
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    return (
                      <div className="bg-white p-4 rounded-2xl shadow-2xl border border-slate-100">
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{payload[0].payload.month}</p>
                        <p className="text-xl font-black text-[#1a3a6b]">₹{payload[0].value.toLocaleString()}</p>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Line 
                type="monotone" 
                dataKey="totalAmount" 
                stroke="#f97316" 
                strokeWidth={4} 
                dot={{ r: 6, fill: "#f97316", strokeWidth: 2, stroke: "#fff" }}
                activeDot={{ r: 8, strokeWidth: 0 }}
              />
            </LineChart>
          ) : chartType === 'area' ? (
            <AreaChart data={monthlyData} margin={{ top: 40, right: 20, left: 0, bottom: 20 }}>
              <defs>
                <linearGradient id="areaGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#f97316" stopOpacity={0.3} />
                  <stop offset="100%" stopColor="#f97316" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid vertical={false} strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis
                dataKey="month"
                tickLine={false}
                axisLine={false}
                tick={{ fontSize: 10, fontWeight: 800, fill: '#94a3b8' }}
                tickFormatter={(value) => value.slice(0, 3).toUpperCase()}
                dy={10}
              />
              <YAxis 
                tick={{ fontSize: 10, fill: '#94a3b8', fontWeight: 600 }} 
                axisLine={false}
                tickLine={false}
                allowDecimals={false}
                tickFormatter={(val) => `₹${(val / 1000).toFixed(0)}k`}
              />
              <Tooltip
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    return (
                      <div className="bg-white p-4 rounded-2xl shadow-2xl border border-slate-100">
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{payload[0].payload.month}</p>
                        <p className="text-xl font-black text-[#1a3a6b]">₹{payload[0].value.toLocaleString()}</p>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Area 
                type="monotone" 
                dataKey="totalAmount" 
                stroke="#f97316" 
                strokeWidth={3} 
                fill="url(#areaGradient)" 
              />
            </AreaChart>
          ) : (
            <PieChart margin={{ top: 0, right: 0, left: 0, bottom: 0 }}>
              <Pie
                data={monthlyData.filter(d => d.totalAmount > 0)}
                cx="50%"
                cy="50%"
                innerRadius={80}
                outerRadius={140}
                paddingAngle={5}
                dataKey="totalAmount"
                nameKey="month"
                label={({ month, percent }) => `${month.slice(0,3)} (${(percent * 100).toFixed(0)}%)`}
              >
                {monthlyData.map((entry, index) => (
                  <Cell 
                    key={`cell-${index}`} 
                    fill={[
                      '#1a3a6b', '#f97316', '#334155', '#ea580c', 
                      '#475569', '#fb923c', '#64748b', '#fdba74'
                    ][index % 8]} 
                    stroke="none"
                  />
                ))}
              </Pie>
              <Tooltip
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    return (
                      <div className="bg-white p-4 rounded-2xl shadow-2xl border border-slate-100">
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{payload[0].name}</p>
                        <p className="text-xl font-black text-[#1a3a6b]">₹{payload[0].value.toLocaleString()}</p>
                      </div>
                    );
                  }
                  return null;
                }}
              />
            </PieChart>
          )}
        </ResponsiveContainer>
      </div>

      <div className="flex flex-col md:flex-row items-center justify-between gap-4 p-6 bg-slate-50/50 rounded-[2rem] border border-slate-100">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-emerald-50 rounded-xl">
             <TrendingUp className="h-5 w-5 text-emerald-600" />
          </div>
          <div>
            <p className="text-[10px] font-bold text-slate-400 leading-none mb-1">Contribution Trend</p>
            <p className="text-sm font-bold text-[#1a3a6b] tracking-tight">Trending up by 5.2% this month</p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-[10px] font-bold text-slate-400 tracking-wider">Data Status</p>
          <p className="text-[10px] font-medium text-slate-400">Updated in real-time</p>
        </div>
      </div>
    </div>
  );
}
