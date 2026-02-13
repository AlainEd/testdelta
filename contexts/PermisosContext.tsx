"use client";

import React, { createContext, useContext, useState } from "react";
import { IPermiso } from "@/interfaces/permisos";

interface PermisosContextType {
  permisos: IPermiso[];
}

const PermisosContext = createContext<PermisosContextType | undefined>(
  undefined,
);

export function PermisosProvider({ children }: { children: React.ReactNode }) {
  const [permisos] = useState<IPermiso[]>([
    {
      codigo: "PERM_VIEW_USERS",
      nombre: "VER_USUARIOS",
    },
    {
      codigo: "PERM_EDIT_USERS",
      nombre: "EDITAR_USUARIOS",
    },
    {
      codigo: "PERM_DELETE_USERS",
      nombre: "ELIMINAR_USUARIOS",
    },
    {
      codigo: "PERM_CREATE_USERS",
      nombre: "CREAR_USUARIOS",
    },
        {
      codigo: "PERM_VIEW_USERS",
      nombre: "VER_USUARIOS",
    },
    {
      codigo: "PERM_EDIT_USERS",
      nombre: "EDITAR_USUARIOS",
    },
    {
      codigo: "PERM_DELETE_USERS",
      nombre: "ELIMINAR_USUARIOS",
    },
    {
      codigo: "PERM_CREATE_USERS",
      nombre: "CREAR_USUARIOS",
    },
        {
      codigo: "PERM_VIEW_USERS",
      nombre: "VER_USUARIOS",
    },
    {
      codigo: "PERM_EDIT_USERS",
      nombre: "EDITAR_USUARIOS",
    },
    {
      codigo: "PERM_DELETE_USERS",
      nombre: "ELIMINAR_USUARIOS",
    },
    {
      codigo: "PERM_CREATE_USERS",
      nombre: "CREAR_USUARIOS",
    },
        {
      codigo: "PERM_VIEW_USERS",
      nombre: "VER_USUARIOS",
    },
    {
      codigo: "PERM_EDIT_USERS",
      nombre: "EDITAR_USUARIOS",
    },
    {
      codigo: "PERM_DELETE_USERS",
      nombre: "ELIMINAR_USUARIOS",
    },
    {
      codigo: "PERM_CREATE_USERS",
      nombre: "CREAR_USUARIOS",
    },
        {
      codigo: "PERM_VIEW_USERS",
      nombre: "VER_USUARIOS",
    },
    {
      codigo: "PERM_EDIT_USERS",
      nombre: "EDITAR_USUARIOS",
    },
    {
      codigo: "PERM_DELETE_USERS",
      nombre: "ELIMINAR_USUARIOS",
    },
    {
      codigo: "PERM_CREATE_USERS",
      nombre: "CREAR_USUARIOS",
    },
        {
      codigo: "PERM_VIEW_USERS",
      nombre: "VER_USUARIOS",
    },
    {
      codigo: "PERM_EDIT_USERS",
      nombre: "EDITAR_USUARIOS",
    },
    {
      codigo: "PERM_DELETE_USERS",
      nombre: "ELIMINAR_USUARIOS",
    },
    {
      codigo: "PERM_CREATE_USERS",
      nombre: "CREAR_USUARIOS",
    },
  ]);

  return (
    <PermisosContext.Provider
      value={{
        permisos,
      }}
    >
      {children}
    </PermisosContext.Provider>
  );
}

export function usePermisosContext() {
  const context = useContext(PermisosContext);
  if (context === undefined) {
    throw new Error(
      "usePermisosContext must be used within a PermisosProvider",
    );
  }
  return context;
}
