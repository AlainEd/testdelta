"use client";

import { IPermiso } from "@/interfaces/permisos";
import { IRol } from "@/interfaces/roles";
import React, { createContext, useContext, useEffect, useState } from "react";
import { set } from "zod";

interface RolesContextType {
  roles: IRol[];
    getRoles: () => IRol[];
    addRol: (rol: IRol) => void;
}

const RolesContext = createContext<RolesContextType | undefined>(undefined);

export const ROLE_KEY = "roles_data";

export function RolesProvider({ children }: { children: React.ReactNode }) {
  const [roles, setRoles] = useState<IRol[]>([]);

  useEffect(() => {
    const storedRoles = localStorage.getItem(ROLE_KEY);
    if (storedRoles) {
      setRoles(JSON.parse(storedRoles) as IRol[]);
    }
  }, []);

  const getRoles = () => {
    const storedRoles = localStorage.getItem(ROLE_KEY);
    if (storedRoles) {
      setRoles(JSON.parse(storedRoles) as IRol[]);
    }

    return roles;
  };

  const addRol = (rol: IRol) => {
    localStorage.setItem(ROLE_KEY, JSON.stringify([...roles, rol]));
  };

  return (
    <RolesContext.Provider
      value={{
        roles,
        getRoles,
        addRol,
      }}
    >
      {children}
    </RolesContext.Provider>
  );
}

export function useRolesContext() {
  const context = useContext(RolesContext);
  if (context === undefined) {
    throw new Error("useRolesContext must be used within a RolesProvider");
  }
  return context;
}
