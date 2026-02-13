"use client";

import { IPermiso } from "@/interfaces/permisos";
import { IRol } from "@/interfaces/roles";
import { ColumnDef } from "@tanstack/react-table";

export const columns: ColumnDef<IPermiso>[] = [
  {
    accessorKey: "codigo",
    header: "Codigo",
  },
  {
    accessorKey: "nombre",
    header: "Nombre",
  },
];
