"use client";

import { IRol } from "@/interfaces/roles";
import { ColumnDef } from "@tanstack/react-table";

export const columns: ColumnDef<IRol>[] = [
  {
    accessorKey: "codigo",
    header: "Codigo",
  },
  {
    accessorKey: "nombre",
    header: "Nombre",
  },
  {
    accessorKey: "permisos",
    header: "Permisos",
    cell: ({ row }) => {
      const permisos = row.original.permisos
        .map((permiso) => permiso.nombre)
        .join(", ");
      return <span>{permisos}</span>;
    },
  },
];
