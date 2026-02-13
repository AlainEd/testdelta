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
import { useRolesContext } from "@/contexts/RolesContext";
import { useUsuariosContext } from "@/contexts/UsuariosContext";
import { IUsuario } from "@/interfaces/usuario";
import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useState } from "react";
import { useFieldArray, useForm } from "react-hook-form";
import z from "zod";

export function DialogCreate() {
  const [open, setOpen] = useState<boolean>(false);
  const [newCorreo, setNewCorreo] = useState<string>("");
  const [error, setError] = useState<string>("");
  const [errorAddUsers, setErrorAddUsers] = useState<string>("");

  const { usuarios, addUsuario, getUsuarios } = useUsuariosContext();
  const { roles } = useRolesContext();

  const formSchema = z.object({
    correos: z
      .array(
        z.object({
          value: z.string().email("Invalid email address"),
        }),
      )
      .min(1, "Debe agregar al menos un correo electrónico"),
    estado: z.boolean(),
    roles: z
      .array(
        z.object({
          codigo: z.string(),
          nombre: z.string(),
          permisos: z.array(
            z.object({
              codigo: z.string(),
              nombre: z.string(),
            }),
          ),
        }),
      )
      .min(1, "Debe seleccionar al menos un rol"),
  });

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      correos: [],
      estado: false,
      roles: [],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "correos",
  });

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    const correos = values.correos;

    if (correos.length > 0) {
      const correosExistentes = correos.filter((correo) =>
        usuarios.some((usuario) => usuario.correo === correo.value),
      );

      if (correosExistentes.length > 0) {
        setErrorAddUsers(
          `Los siguientes correos ya existen: ${correosExistentes
            .map((c) => c.value)
            .join(", ")}`,
        );
        return;
      }
    }

    try {
      await Promise.all(
        correos.map((correo) => {
          const newUser: IUsuario = {
            correo: correo.value,
            estado: false,
            roles: values.roles.map((rol) => ({
              codigo: rol.codigo,
              nombre: rol.nombre,
              permisos: rol.permisos,
            })),
          };

          return addUsuario(newUser);
        }),
      );

      await getUsuarios();
      setOpen(false);
      form.reset();
    } catch (error) {
      console.error("Error agregando usuarios:", error);
    }
  };

const addCorreoElectronico = () => {
  const value = newCorreo.trim();

  if (!value) return;

  append({ value });
  setNewCorreo("");
};

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <form>
        <DialogTrigger asChild>
          <Button variant="outline">Open Dialog</Button>
        </DialogTrigger>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Crear nuevo usuario</DialogTitle>
            <DialogDescription>
              Agregar un nuevo usuario al sistema.
            </DialogDescription>
          </DialogHeader>

          <div className="flex-1 overflow-y-auto min-h-0">
            <Form {...form}>
              <form
                onSubmit={form.handleSubmit(onSubmit)}
                className="p-4 md:p-6 space-y-4 md:space-y-5"
              >
                {/* Title Field */}
                <div className="flex flex-col gap-1">
                  <div className="flex gap-2 w-full">
                    <Input
                      id="new-correo"
                      type="email"
                      value={newCorreo}
                      placeholder="Correo electrónico"
                      onChange={(e) => {
                        const value = e.target.value;
                        setNewCorreo(value);

                        if (
                          value &&
                          !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
                        ) {
                          setError("Correo inválido");
                        } else {
                          setError("");
                        }
                      }}
                      className={error ? "border-red-500" : ""}
                    />

                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => {
                        addCorreoElectronico();
                      }}
                    >
                      Add
                    </Button>
                  </div>

                  {error && <p className="text-sm text-red-500">{error}</p>}
                </div>

                <FormField
                  control={form.control}
                  name="correos"
                  render={({ field }) => (
                    <FormItem className="-mb-3">
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="flex flex-col gap-1.5">
                  {form.getValues("correos").map((correo, index) => (
                    <div
                      key={`${correo}-${index}`}
                      className="flex gap-2 w-full"
                    >
                      <Input
                        readOnly
                        placeholder="someone@example.com"
                        value={correo.value}
                      />
                      <Button
                        type="button"
                        variant="destructive"
                        onClick={() => {
                          remove(index);
                        }}
                      >
                        X{" "}
                      </Button>
                    </div>
                  ))}
                </div>

                {errorAddUsers && (
                  <p className="text-sm text-red-500">{errorAddUsers}</p>
                )}

                <FormField
                  control={form.control}
                  name="roles"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-xs md:text-sm font-medium text-white">
                        Roles
                      </FormLabel>
                      <FormControl>
                        <div className="space-y-2">
                          {roles.map((rol) => (
                            <div key={`${rol.codigo ?? "unknown"}-code`}>
                              <Label
                                htmlFor={`checkbox-${rol.codigo}`}
                                className="flex items-center space-x-3"
                              >
                                <Checkbox
                                  id={`checkbox-${rol.codigo}`}
                                  checked={field.value.some(
                                    (p) => p.codigo === rol.codigo,
                                  )}
                                  onCheckedChange={(checked) => {
                                    if (checked) {
                                      field.onChange([...field.value, rol]);
                                    } else {
                                      field.onChange(
                                        field.value.filter(
                                          (p) => p.codigo !== rol.codigo,
                                        ),
                                      );
                                    }
                                  }}
                                />
                                <span>{rol.nombre}</span>
                              </Label>
                            </div>
                          ))}
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <DialogFooter className="pt-0 py-0">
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
