import { useState } from "react";

import { Checkbox } from "@/components/ui/checkbox";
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

const invoices = [
  { id: "INV-001", status: "Paid", amount: 250 },
  { id: "INV-002", status: "Pending", amount: 150 },
  { id: "INV-003", status: "Paid", amount: 350 },
];

export default function TableDemo() {
  const [selected, setSelected] = useState<string[]>([]);
  const total = invoices.reduce((sum, invoice) => sum + invoice.amount, 0);

  return (
    <Table>
      <TableCaption>Recent invoices ({selected.length} selected)</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead>Select</TableHead>
          <TableHead>Invoice</TableHead>
          <TableHead>Status</TableHead>
          <TableHead>Amount</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {invoices.map((invoice) => (
          <TableRow
            key={invoice.id}
            data-state={selected.includes(invoice.id) ? "selected" : undefined}
          >
            <TableCell>
              <Checkbox
                aria-label={`Select ${invoice.id}`}
                checked={selected.includes(invoice.id)}
                onCheckedChange={(checked) =>
                  setSelected((current) =>
                    checked ? [...current, invoice.id] : current.filter((id) => id !== invoice.id),
                  )
                }
              />
            </TableCell>
            <TableCell>{invoice.id}</TableCell>
            <TableCell>{invoice.status}</TableCell>
            <TableCell>${invoice.amount}</TableCell>
          </TableRow>
        ))}
      </TableBody>
      <TableFooter>
        <TableRow>
          <TableCell colSpan={3}>Total</TableCell>
          <TableCell>${total}</TableCell>
        </TableRow>
      </TableFooter>
    </Table>
  );
}
