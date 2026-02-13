import React from "react";
import Usuarios from "./components";
import { UsuariosProvider } from "@/contexts/UsuariosContext";
import { RolesProvider } from "@/contexts/RolesContext";

const UsuariosPage = () => {
  return (
    <UsuariosProvider>
      <RolesProvider>
        <Usuarios />
      </RolesProvider>
    </UsuariosProvider>
  );
};

export default UsuariosPage;
