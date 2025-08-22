import { useEffect, useState } from "react";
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
import { Link } from "react-router-dom";

export default function MyApplication() {
  const [forms, setForms] = useState([]);

  useEffect(() => {
    const fetchForms = async () => {
      try {
        const response = await axiosInstance.get("/all-forms");
        console.log(response.data, )
        setForms(response.data.forms || []);
      } catch (err) {
        console.error("Error fetching forms", err);
      }
    };
    fetchForms();
  }, []);

  return (
    <>
      <h1 className="text-2xl text-center font-bold text-gray-700 mb-4">
        Submitted Forms
      </h1>

      <Table className={""}>
        <TableCaption>All Submitted Applications</TableCaption>
        <TableHeader className="bg-black">
          <TableRow>
            <TableHead className="text-white text-xl">
              Application Number
            </TableHead>
            <TableHead className="text-white text-xl">
              Application Name
            </TableHead>
            <TableHead className="text-white text-xl">Created At</TableHead>
            <TableHead className="text-white text-xl">Stage</TableHead>
            <TableHead className="text-white text-xl">Status</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {forms.map((form,index) => (
            <TableRow key={index}>
              <TableCell>
                <Link
                  to={`/dashboard/form-details/${form.formId}`}
                  // href={`/form/details/${form.id}`}
                  target="_blank"
                  className="text-blue-600 hover:underline"
                  rel="noopener noreferrer"
                >
                  {form.formId}
                </Link>
              </TableCell>
              <TableCell>{form.formName ? form.formName : "unknown"}</TableCell>
              <TableCell>
                {new Date(form.createdAt).toLocaleDateString()}
              </TableCell>
              <TableCell>{form.formName ? form.formName : "-"}</TableCell>
              <TableCell>{form.formStatus}</TableCell>
            </TableRow>
          ))}
        </TableBody>
        <TableFooter>
          <TableRow>
            <TableCell colSpan={3}>Total Applications</TableCell>
            <TableCell className="font-bold">{forms.length}</TableCell>
          </TableRow>
        </TableFooter>
      </Table>
    </>
  );
}
