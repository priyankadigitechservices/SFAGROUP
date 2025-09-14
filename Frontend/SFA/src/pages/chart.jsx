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
    <Card className="w-full">
      <CardHeader className="flex flex-col md:flex-row md:justify-between md:items-center gap-4">
        <div>
          <CardTitle>Payments Per Month</CardTitle>
          <CardDescription>Year: {selectedYear}</CardDescription>
        </div>

        {/* Year selector dropdown */}
        <div className="flex gap-2 items-center">
          <label htmlFor="year" className="text-sm font-medium text-gray-600">
            Select Year:
          </label>
          <select
            id="year"
            value={selectedYear}
            onChange={(e) => setSelectedYear(Number(e.target.value))}
            className="border rounded px-2 py-1 text-sm"
          >
            {availableYears.map((year) => (
              <option key={year} value={year}>{year}</option>
            ))}
          </select>
        </div>
      </CardHeader>

      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={monthlyData} margin={{ top: 20, right: 20, left: 20, bottom: 20 }}>
            <CartesianGrid vertical={false} strokeDasharray="3 3" />
            <XAxis
              dataKey="month"
              tickLine={false}
              axisLine={false}
              tickFormatter={(value) => value.slice(0, 3)} // Jan, Feb, etc.
            />
            <YAxis allowDecimals={false} />
            <Tooltip
              formatter={(value, name) => [value, name === "totalAmount" ? "Total Amount" : "Count"]}
            />
            <Bar dataKey="totalAmount" fill="var(--color-desktop)" radius={[8, 8, 0, 0]}>
              <LabelList position="top" formatter={(val) => `₹${val}`} />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </CardContent>

      <CardFooter className="flex-col items-start gap-2 text-sm">
        <div className="flex gap-2 font-medium leading-none">
          Trending up by 5.2% this month <TrendingUp className="h-4 w-4" />
        </div>
        <div className="leading-none text-muted-foreground">
          Based on total amount collected per month.
        </div>
      </CardFooter>
    </Card>
  );
}
