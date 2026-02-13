export interface IPermiso {
  codigo: string;
  nombre: string;
}

export const permisoSchema = {
  codigo: {
    type: "string",
  },
  nombre: {
    type: "string",
  },
};
