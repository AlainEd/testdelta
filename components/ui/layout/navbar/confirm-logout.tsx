import {
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { AlertDialog } from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import React, { useState } from "react";
import { Loader2, LogOutIcon } from "lucide-react";
import { signOut } from "next-auth/react";

const ConfirmLogout = () => {
  const [loading, setLoading] = useState<boolean>(false);

  return (
    <AlertDialog>
      <AlertDialogTrigger
        asChild
        className="flex items-center justify-start w-full bg-[#242424]! border-none! px-3! lg:px-4! py-2! rounded-lg! hover:!bg-[#2a2a2a]! transition-colors"
      >
        <Button variant="outline">
          <LogOutIcon className="w-4 h-4" />
          <p className="text-sm font-medium">Logout</p>
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent className="w-[calc(100vw-2rem)] !sm:w-[22rem] p-4 sm:p-6">
        <AlertDialogHeader className="space-y-3">
          <AlertDialogTitle className="text-center text-primary text-base sm:text-lg">
            Are you sure you want to logout?
          </AlertDialogTitle>
          <AlertDialogDescription className="text-center text-sm">
            This action will log you out of your account and you will need to
            login again.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter className="flex-col sm:flex-row gap-2 mt-4">
          <AlertDialogCancel className="w-full sm:w-auto">
            Cancel
          </AlertDialogCancel>
          <AlertDialogAction
            onClick={async () =>
              await signOut({
                callbackUrl: "/auth/signin",
              })
                .then(() => {
                  localStorage.clear();
                  sessionStorage.clear();
                })
                .finally(() => {
                  setLoading(false);
                })
            }
            className="cursor-pointer bg-[#6B32FC] text-white shadow-xs hover:bg-[#6B32FC]/90 relative overflow-hidden before:absolute before:inset-0 before:bg-[radial-gradient(111.75%_91.7%_at_45.2%_112.5%,#AE6AFB_0%,rgba(174,106,251,0)_100%)] before:opacity-50 hover:before:opacity-60 transition-all duration-200 w-full sm:w-auto"
          >
            {loading && <Loader2 className="w-4 h-4 animate-spin" />}
            Logout
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

export default ConfirmLogout;
