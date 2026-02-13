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
import { useRolesContext } from "@/contexts/RolesContext";
import { usePermisosContext } from "@/contexts/PermisosContext";

export default function Permisos() {
  const { permisos } = usePermisosContext();

  const [sorting, setSorting] = React.useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>(
    [],
  );

  const table = useReactTable({
    data: permisos,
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

      </div>
      <div className="container mx-auto py-10">
        <DataTable columns={columns} data={permisos} />
      </div>
    </div>
  );
}
