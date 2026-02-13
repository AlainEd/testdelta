import { IPermiso } from "./permisos";


export interface IRol {
    codigo: string;
    nombre: string;
    permisos: IPermiso[];
}