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

const Applications = [
  {
    id: 1,
    ApplicationID: "INV001",
    ApplicationName: "Paid",
    Stage: "$250.00",
    Status: "Credit Card",
  },
  {
    id: 2,
    ApplicationID: "INV002",
    ApplicationName: "Pending",
    Stage: "$150.00",
    Status: "PayPal",
  },
  {
    id: 3,
    ApplicationID: "INV003",
    ApplicationName: "Unpaid",
    Stage: "$350.00",
    Status: "Bank Transfer",
  },
  {
    id: 4,
    ApplicationID: "INV004",
    ApplicationName: "Paid",
    Stage: "$450.00",
    Status: "Credit Card",
  },
  {
    id: 5,
    ApplicationID: "INV005",
    ApplicationName: "Paid",
    Stage: "$550.00",
    Status: "PayPal",
  },
  {
    id: 6,
    ApplicationID: "INV006",
    ApplicationName: "Pending",
    Stage: "$200.00",
    Status: "Bank Transfer",
  },
  {
    id: 7,
    ApplicationID: "INV007",
    ApplicationName: "Unpaid",
    Stage: "$300.00",
    Status: "Credit Card",
  },
];

export default function PaymentPage() {
  return (
    <>
      <h1 className="text-2xl text-center font-bold text-gray-700 mb-4">
        Payment History
      </h1>

      <Table className="">
        <TableCaption>Payment History.</TableCaption>
        <TableHeader className="bg-gray-700 ">
          <TableRow>
            <TableHead className="text-xl text-white">ApplicationID</TableHead>
            <TableHead className="text-xl text-white">
              Application Name
            </TableHead>
            <TableHead className="text-xl text-white">Stage</TableHead>
            <TableHead className="text-xl text-white">Status</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {Applications.map((application) => (
            <TableRow key={application.id} className=" ">
              <TableCell className="font-medium ">
                {application.ApplicationID}
              </TableCell>
              <TableCell>{application.ApplicationName}</TableCell>
              <TableCell className="">{application.Stage}</TableCell>
              <TableCell>{application.Status}</TableCell>
            </TableRow>
          ))}
        </TableBody>
        <TableFooter>
          <TableRow>
            <TableCell className="" colSpan={3}>
              Total Application
            </TableCell>
            <TableCell className="font-bold">{Applications.length}</TableCell>
          </TableRow>
        </TableFooter>
      </Table>
    </>
  );
}
