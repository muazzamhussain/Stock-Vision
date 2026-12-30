"use client";

import { useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { LogOut, Menu, X } from "lucide-react";
import NavItems from "@/components/NavItems";
import ThemeToggle from "@/components/ThemeToggle";
import SearchCommand from "@/components/SearchCommand";
import { LogoutConfirmDialog } from "@/components/LogoutConfirmDialog";

export function MobileNav({
  initialStocks,
}: {
  initialStocks: StockWithWatchlistStatus[];
}) {
  const [open, setOpen] = useState(false);
  const [confirmLogoutOpen, setConfirmLogoutOpen] = useState(false);

  return (
    <>
      <Dialog.Root open={open} onOpenChange={setOpen}>
        <Dialog.Trigger asChild>
          <button
            type="button"
            aria-label="Open navigation menu"
            className="inline-flex sm:hidden h-10 w-10 items-center justify-center rounded-lg border border-border bg-card text-foreground hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer"
          >
            <Menu className="h-5 w-5" />
          </button>
        </Dialog.Trigger>

        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs" />
          <Dialog.Content
            aria-label="Mobile navigation"
            className="fixed inset-y-0 right-0 z-50 flex w-72 max-w-[85vw] flex-col border-l border-border bg-card p-6 shadow-2xl focus:outline-none"
          >
            <div className="flex items-center justify-between border-b border-border pb-4">
              <Dialog.Title className="text-base font-semibold text-foreground">
                Menu
              </Dialog.Title>
              <Dialog.Close asChild>
                <button
                  type="button"
                  aria-label="Close navigation menu"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border text-foreground hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </Dialog.Close>
            </div>

            <div className="mt-4 flex items-center justify-between gap-2 pb-4 border-b border-border">
              <SearchCommand
                renderAs="button"
                label="Search"
                initialStocks={initialStocks}
                onSelect={() => setOpen(false)}
              />
              <ThemeToggle />
            </div>

            <nav className="mt-4 flex-1" aria-label="Mobile primary navigation">
              <NavItems
                initialStocks={initialStocks}
                onItemClick={() => setOpen(false)}
                hideSearch
              />
            </nav>

            <div className="mt-auto border-t border-border pt-4">
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  setConfirmLogoutOpen(true);
                }}
                className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-semibold text-red-600 dark:text-red-400 transition-colors hover:bg-red-500/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 cursor-pointer"
              >
                <LogOut className="h-4 w-4" />
                Logout
              </button>
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>

      <LogoutConfirmDialog
        open={confirmLogoutOpen}
        onOpenChange={setConfirmLogoutOpen}
      />
    </>
  );
}

export default MobileNav;
