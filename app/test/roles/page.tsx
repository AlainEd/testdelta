import React from "react";
import Roles from "./components";
import { PermisosProvider } from "@/contexts/PermisosContext";
import { RolesProvider } from "@/contexts/RolesContext";

const RolePage = () => {
  return (
    <RolesProvider>
      <PermisosProvider>
        <Roles />
      </PermisosProvider>
    </RolesProvider>
  );
};

export default RolePage;
