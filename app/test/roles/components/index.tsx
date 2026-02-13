"use client";

import React from "react";
import { columns } from "./columns";
import { DataTable } from "./data-table";
import {
  ColumnFiltersState,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  SortingState,
  useReactTable,
} from "@tanstack/react-table";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { DialogCreate } from "./dialog/create";
import { useRolesContext } from "@/contexts/RolesContext";

export default function Roles() {
  const { roles } = useRolesContext();

  const [sorting, setSorting] = React.useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>(
    [],
  );

  const table = useReactTable({
    data: roles,
    columns,
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    onColumnFiltersChange: setColumnFilters,
    getFilteredRowModel: getFilteredRowModel(),
    state: {
      sorting,
      columnFilters,
    },
  });

  return (
    <div>
      <div className="flex items-center justify-between py-4">
        <Input placeholder="Filter emails..." className="max-w-sm" />

        <DialogCreate />
      </div>
      <div className="container mx-auto py-10">
        <DataTable columns={columns} data={roles} />
      </div>
    </div>
  );
}
