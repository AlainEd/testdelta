import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { usePermisosContext } from "@/contexts/PermisosContext";
import { useRolesContext } from "@/contexts/RolesContext";
import { IRol } from "@/interfaces/roles";
import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import z from "zod";

export function DialogCreate() {
  const [open, setOpen] = useState<boolean>(false);

  const { roles, addRol, getRoles } = useRolesContext();
  const { permisos } = usePermisosContext();

  useEffect(() => {
    const newCodeRol = `ROL_00${roles.length + 1}`;
    form.setValue("codigo", newCodeRol);
  }, [roles]);

  const formSchema = z.object({
    codigo: z.string(),
    nombre: z
      .string()
      .min(1, "Nombre es requerido")
      .max(30, "Solo caracteres alfanumericos"),
    permisos: z
      .array(
        z.object({
          codigo: z.string(),
          nombre: z.string(),
        }),
      )
      .min(1, "Debe seleccionar al menos un permiso"),
  });

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      codigo: "",
      nombre: "",
      permisos: [],
    },
  });

  const onSubmit = (values: z.infer<typeof formSchema>) => {
    const newRol: IRol = {
      codigo: values.codigo,
      nombre: values.nombre,
      permisos: values.permisos.map((permiso) => ({
        codigo: permiso.codigo,
        nombre: permiso.nombre,
      })),
    };

    try {
      addRol(newRol);

      getRoles();

      setOpen(false);
    } catch (error) {
      console.error("Error adding role:", error);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <form>
        <DialogTrigger asChild>
          <Button variant="outline">Open Dialog</Button>
        </DialogTrigger>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>Crear Rol</DialogTitle>
            <DialogDescription>
              Agregar un nuevo rol al sistema.
            </DialogDescription>
          </DialogHeader>

          <div className="flex-1 overflow-y-auto min-h-0">
            <Form {...form}>
              <form
                onSubmit={form.handleSubmit(onSubmit)}
                className="p-4 md:p-6 space-y-4 md:space-y-5"
              >
                {/* Title Field */}
                <FormField
                  control={form.control}
                  name="codigo"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-xs md:text-sm font-medium text-white">
                        Codigo
                      </FormLabel>
                      <FormControl>
                        <Input readOnly placeholder="Codigo rol" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="nombre"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-xs md:text-sm font-medium text-white">
                        Nombre
                      </FormLabel>
                      <FormControl>
                        <Input placeholder="Nombre rol" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="permisos"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-xs md:text-sm font-medium text-white">
                        Permisos
                      </FormLabel>
                      <FormControl>
                        <div className="space-y-2">
                          {permisos.map((permiso) => (
                            <div key={`${permiso.codigo ?? "unknown"}-code`}>
                              <Label
                                htmlFor={`permiso-${permiso.codigo}`}
                                className="flex items-center space-x-2"
                              >
                                <Checkbox
                                  id={`permiso-${permiso.codigo}`}
                                  checked={field.value.some(
                                    (p) => p.codigo === permiso.codigo,
                                  )}
                                  onCheckedChange={(checked) => {
                                    if (checked) {
                                      field.onChange([...field.value, permiso]);
                                    } else {
                                      field.onChange(
                                        field.value.filter(
                                          (p) => p.codigo !== permiso.codigo,
                                        ),
                                      );
                                    }
                                  }}
                                />
                                <span>{permiso.nombre}</span>
                              </Label>
                            </div>
                          ))}
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <DialogFooter>
                  <DialogClose asChild>
                    <Button variant="outline">Cancel</Button>
                  </DialogClose>
                  <Button type="submit" variant="secondary">
                    Save changes
                  </Button>
                </DialogFooter>
              </form>
            </Form>
          </div>
        </DialogContent>
      </form>
    </Dialog>
  );
}
