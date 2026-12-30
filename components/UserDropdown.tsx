"use client";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { LogOut, User as UserIcon } from "lucide-react";
import { useState } from "react";
import { LogoutConfirmDialog } from "@/components/LogoutConfirmDialog";

const UserDropdown = ({
  user,
}: {
  user: User;
  initialStocks: StockWithWatchlistStatus[];
}) => {
  const [open, setOpen] = useState(false);
  const [confirmLogoutOpen, setConfirmLogoutOpen] = useState(false);

  return (
    <>
      {/* Small devices: avatar navigates directly to /profile (logout lives in MobileNav) */}
      <Link
        href="/profile"
        aria-label="Go to profile"
        className="inline-flex sm:hidden items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <Avatar className="h-9 w-9">
          <AvatarFallback className="bg-yellow-500 text-gray-950 text-sm font-bold">
            {user.name[0]?.toUpperCase()}
          </AvatarFallback>
        </Avatar>
      </Link>

      {/* Large devices (sm+): full dropdown menu */}
      <div className="hidden sm:block">
        <DropdownMenu open={open} onOpenChange={setOpen}>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              className="flex items-center gap-3 text-foreground hover:text-yellow-600 dark:hover:text-yellow-400 cursor-pointer"
            >
              <Avatar className="h-8 w-8">
                <AvatarFallback className="bg-yellow-500 text-gray-950 text-sm font-bold">
                  {user.name[0]?.toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div className="hidden md:flex flex-col items-start">
                <span className="text-sm font-medium text-foreground">
                  {user.name.charAt(0).toUpperCase() + user.name.slice(1)}
                </span>
              </div>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="w-60 bg-card border-border text-foreground">
            <DropdownMenuLabel>
              <div className="flex relative items-center gap-3 py-1.5">
                <Avatar className="h-10 w-10">
                  <AvatarFallback className="bg-yellow-500 text-gray-950 text-sm font-bold">
                    {user.name[0]?.toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div className="flex flex-col min-w-0">
                  <span className="text-sm font-semibold text-foreground truncate">
                    {user.name.charAt(0).toUpperCase() + user.name.slice(1)}
                  </span>
                  <span className="text-xs text-muted-foreground truncate">
                    {user.email}
                  </span>
                </div>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator className="bg-border" />
            <DropdownMenuItem
              asChild
              className="text-sm font-medium cursor-pointer"
            >
              <Link href="/profile" onClick={() => setOpen(false)}>
                <UserIcon className="h-4 w-4 mr-2" />
                Profile
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => {
                setOpen(false);
                setConfirmLogoutOpen(true);
              }}
              className="text-red-600 dark:text-red-400 text-sm font-medium focus:bg-red-500/10 focus:text-red-600 dark:focus:text-red-400 transition-colors cursor-pointer"
            >
              <LogOut className="h-4 w-4 mr-2 text-red-600 dark:text-red-400" />
              Logout
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <LogoutConfirmDialog
        open={confirmLogoutOpen}
        onOpenChange={setConfirmLogoutOpen}
      />
    </>
  );
};

export default UserDropdown;
