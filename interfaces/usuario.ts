import { IRol } from "./roles";


export interface IUsuario {
    correo: string;
    estado: boolean;
    roles: IRol[];
}