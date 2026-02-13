"use client";

import { IUsuario } from "@/interfaces/usuario";
import React, { createContext, useContext, useEffect, useState } from "react";

interface UsuariosContextType {
  usuarios: IUsuario[];
  getUsuarios: () => IUsuario[];
  addUsuario: (usuario: IUsuario) => void;
  updateUsuario: (updatedUsuario: IUsuario, status: boolean) => void;
}

const UsuariosContext = createContext<UsuariosContextType | undefined>(
  undefined,
);

export const USUARIOS_KEY = "usuarios-data";

export function UsuariosProvider({ children }: { children: React.ReactNode }) {
  const [usuarios, setUsuarios] = useState<IUsuario[]>([]);

  useEffect(() => {
    const storedUsuarios = localStorage.getItem(USUARIOS_KEY);
    if (storedUsuarios) {
      setUsuarios(JSON.parse(storedUsuarios) as IUsuario[]);
    }
  }, []);

  const getUsuarios = () => {
    const storedUsuarios = localStorage.getItem(USUARIOS_KEY);
    if (storedUsuarios) {
      setUsuarios(JSON.parse(storedUsuarios) as IUsuario[]);
    }

    return usuarios;
  };

  const addUsuario = (usuario: IUsuario) => {
    const storedUsuarios = localStorage.getItem(USUARIOS_KEY);
    const parsedUsuarios: IUsuario[] = storedUsuarios
      ? JSON.parse(storedUsuarios)
      : [];

    localStorage.setItem(
      USUARIOS_KEY,
      JSON.stringify([...parsedUsuarios, usuario]),
    );
  };

  const updateUsuario = (updatedUsuario: IUsuario, status: boolean) => {
    const updatedUsuarios = usuarios.map((usuario) =>
      usuario.correo === updatedUsuario.correo
        ? { ...updatedUsuario, estado: status }
        : usuario,
    );

    localStorage.setItem(USUARIOS_KEY, JSON.stringify(updatedUsuarios));

    getUsuarios();
  };

  return (
    <UsuariosContext.Provider
      value={{
        usuarios,
        getUsuarios,
        addUsuario,
        updateUsuario,
      }}
    >
      {children}
    </UsuariosContext.Provider>
  );
}

export function useUsuariosContext() {
  const context = useContext(UsuariosContext);
  if (context === undefined) {
    throw new Error(
      "useUsuariosContext must be used within a UsuariosProvider",
    );
  }
  return context;
}
