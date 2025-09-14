"use client";

import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import axiosInstance from "@/services/api/api";
import { useEffect, useState } from "react";

export default function PaymentPage() {
  const [payments, setPayments] = useState([]);

  useEffect(() => {
    const fetchPaymentData = async () => {
      try {
        const response = await axiosInstance.get("/payment");
        setPayments(response.data.payments);
      } catch (error) {
        console.error("Error fetching payment data:", error);
      }
    };

    fetchPaymentData();
  }, []);

  return (
    <>
      <h1 className="text-2xl text-center font-bold text-gray-700 mb-4">
        Payment History
      </h1>

      <Table>
        <TableCaption>List of your payment records</TableCaption>
        <TableHeader className="bg-black">
          <TableRow>
            <TableHead className="text-white">#</TableHead>
            <TableHead className="text-white">Date</TableHead>
            <TableHead className="text-white">Year</TableHead>
            <TableHead className="text-white">Month</TableHead>
            <TableHead className="text-white">Type</TableHead>
            <TableHead className="text-white">Beneficiary</TableHead>
            <TableHead className="text-white">Amount</TableHead>
            <TableHead className="text-white">Collected By</TableHead>
            <TableHead className="text-white">Mode</TableHead>
            <TableHead className="text-white">Remark</TableHead>
          </TableRow>
        </TableHeader>

        <TableBody>
          {payments.map((payment, idx) => (
            <TableRow key={idx}>
              <TableCell>{idx + 1}</TableCell>
              <TableCell>
                {new Date(payment.dateOfPay).toLocaleDateString("en-IN", {
                  year: "numeric",
                  month: "short",
                  day: "numeric",
                })}
              </TableCell>
              <TableCell>{payment.collectionYear}</TableCell>
              <TableCell>{payment.collectionMonth}</TableCell>
              <TableCell>{payment.collectionType}</TableCell>
              <TableCell>{payment.beneficiaries?.name || "-"}</TableCell>
              <TableCell>₹ {payment.amount}</TableCell>
              <TableCell>{payment.collectedBy?.name || "-"}</TableCell>
              <TableCell>{payment.modeOfPay}</TableCell>
              <TableCell>{payment.remark || "-"}</TableCell>
            </TableRow>
          ))}
        </TableBody>

        <TableFooter>
          <TableRow>
            <TableCell colSpan={6} className="text-right font-semibold">
              Total Payments
            </TableCell>
            <TableCell className="font-bold">{payments.length}</TableCell>
            <TableCell colSpan={3}></TableCell>
          </TableRow>
        </TableFooter>
      </Table>
    </>
  );
}
