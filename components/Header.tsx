import Link from "next/link";
import Image from "next/image";
import NavItems from "@/components/NavItems";
import UserDropdown from "@/components/UserDropdown";
import ThemeToggle from "@/components/ThemeToggle";
import MobileNav from "@/components/MobileNav";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { searchStocks } from "@/lib/actions/finnhub.actions";

const Header = async ({ user }: { user: User }) => {
  const initialStocks = await searchStocks();

  return (
    <header className="sticky top-0 z-50 w-full bg-card/95 backdrop-blur border-b border-border shadow-sm">
      <div className="container mx-auto max-w-screen-2xl flex justify-between items-center gap-3 px-4 sm:px-6 lg:px-8 py-3 min-h-[76px]">
        <Link
          href="/"
          className="flex items-center shrink-0 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <Image
            src="/assets/icons/logo.svg"
            alt="Stock Vision logo"
            width={180}
            height={54}
            priority
            className="h-12 w-auto cursor-pointer"
          />
        </Link>

        <nav className="hidden sm:block" aria-label="Primary navigation">
          <NavItems initialStocks={initialStocks} />
        </nav>

        <div className="flex items-center gap-2 shrink-0">
          <div className="hidden sm:block">
            <ThemeToggle />
          </div>

          {/* Small devices: avatar goes straight to /profile */}
          <Link
            href="/profile"
            aria-label="Open profile"
            className="sm:hidden inline-flex items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Avatar className="h-9 w-9">
              <AvatarFallback className="bg-yellow-500 text-gray-950 text-sm font-bold">
                {user.name[0]?.toUpperCase()}
              </AvatarFallback>
            </Avatar>
          </Link>

          {/* Large devices: full dropdown menu */}
          <div className="hidden sm:block">
            <UserDropdown user={user} initialStocks={initialStocks} />
          </div>

          <MobileNav initialStocks={initialStocks} />
        </div>
      </div>
    </header>
  );
};

export default Header;
