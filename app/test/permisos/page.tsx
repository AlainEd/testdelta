import React from "react";
import { PermisosProvider } from "@/contexts/PermisosContext";
import { RolesProvider } from "@/contexts/RolesContext";
import Permisos from "./components";

const RolePage = () => {
  return (
      <PermisosProvider>
        <Permisos />
      </PermisosProvider>
  );
};

export default RolePage;
