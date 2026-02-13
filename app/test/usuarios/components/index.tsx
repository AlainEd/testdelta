"use client";

import React from "react";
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
import { columns } from "./columns";
import { useUsuariosContext } from "@/contexts/UsuariosContext";
import { DialogCreate } from "./dialog/create";

export default function Roles() {
  const { usuarios, updateUsuario } = useUsuariosContext();

  const [sorting, setSorting] = React.useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>(
    [],
  );

  const actualizarEstadoUsuario = (correo: string, estado: boolean) => {
    const usuarioToUpdate = usuarios.find(
      (usuario) => usuario.correo === correo,
    );

    if (usuarioToUpdate) {
      updateUsuario(usuarioToUpdate, estado);
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between py-4">
        <Input placeholder="Filter emails..." className="max-w-sm" />

        <DialogCreate />
      </div>
      <div className="container mx-auto py-10">
        <DataTable columns={columns(actualizarEstadoUsuario)} data={usuarios} />
      </div>
    </div>
  );
}
