"use client";

import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { IUsuario } from "@/interfaces/usuario";
import { ColumnDef } from "@tanstack/react-table";

export const columns = (
  actualizarEstadoUsuario: (correo: string, estado: boolean) => void,
): ColumnDef<IUsuario>[] => [
  {
    accessorKey: "correo",
    header: "Correo",
  },
  {
    accessorKey: "estado",
    header: "Estado",
    cell: ({ row }) => {
      const estado = row.original.estado ? "Activo" : "Inactivo";
      return (
        <Badge variant={row.original.estado ? "secondary" : "destructive"}>
          {estado}
        </Badge>
      );
    },
  },
  {
    accessorKey: "roles",
    header: "Roles",
    cell: ({ row }) => {
      const roles = row.original.roles.map((rol) => rol.nombre).join(", ");
      return <span>{roles}</span>;
    },
  },
  {
    id: "actions",
    header: "Actions",
    cell: ({ row }) => {
      const usuario = row.original.correo;

      return (
        <div className="flex items-center space-x-2">
          <Switch
            id={`user-${usuario}`}
            checked={row.original.estado}
            onCheckedChange={(checked) => {
              actualizarEstadoUsuario(usuario, checked);
            }}
          />
          <Label htmlFor={`user-${usuario}`}>User Mode</Label>
        </div>
      );
    },
  },
];
