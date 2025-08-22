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
import { Download } from "lucide-react";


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
        <TableCaption>Payment History</TableCaption>
        <TableHeader className="bg-black">
          <TableRow>
            <TableHead className="text-xl text-white">Invoice Number</TableHead>
            <TableHead className="text-xl text-white">Email</TableHead>
            <TableHead className="text-xl text-white">Amount</TableHead>
            <TableHead className="text-xl text-white">Status</TableHead>
            <TableHead className="text-xl text-white">Date</TableHead>
            <TableHead className="text-xl text-white">Method</TableHead>
            <TableHead className="text-xl text-white">Receipt</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          { payments.map((payment, idx) => (
            <TableRow key={idx}>
              <TableCell>{payment.InvoiceNumber}</TableCell>
              <TableCell>{payment.email}</TableCell>
              <TableCell>
                {payment.currency?.toUpperCase()} {payment.amount / 100}
              </TableCell>
              <TableCell>{payment.status}</TableCell>
              <TableCell>{new Date(payment.date).toLocaleString()}</TableCell>
              <TableCell>{payment.paymentMethodType}</TableCell>
              <TableCell>
                {payment.receiptUrl ? (
                  <a
                    href={payment.receiptUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Download className="h-5 w-5 text-blue-600 hover:text-blue-800 cursor-pointer" />
                  </a>
                ) : (
                  "-"
                )}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
        <TableFooter>
          <TableRow>
            <TableCell colSpan={6}>Total Payments</TableCell>
            <TableCell className="font-bold">{payments.length}</TableCell>
          </TableRow>
        </TableFooter>
      </Table>
     
    </>
  );
}
