"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, LogOut } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { signOut } from "@/lib/actions/auth.actions";

export function LogoutConfirmDialog({
  open,
  onOpenChange,
  onAfterSignOut,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAfterSignOut?: () => void;
}) {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  const handleConfirm = async () => {
    setPending(true);
    try {
      await signOut();
      onOpenChange(false);
      onAfterSignOut?.();
      router.push("/sign-in");
    } finally {
      setPending(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-card border-border text-foreground max-w-sm">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-lg">
            <LogOut className="h-5 w-5 text-red-600 dark:text-red-400" />
            Confirm Logout
          </DialogTitle>
          <DialogDescription className="text-muted-foreground">
            Are you sure you want to log out of Stock Vision? You&apos;ll need to
            sign back in to access your watchlist and alerts.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className="gap-2 sm:gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={pending}
            className="cursor-pointer"
          >
            Cancel
          </Button>
          <Button
            type="button"
            onClick={handleConfirm}
            disabled={pending}
            className="bg-red-600 hover:bg-red-700 text-white cursor-pointer"
          >
            {pending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
            Logout
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default LogoutConfirmDialog;
