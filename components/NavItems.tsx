"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import SearchCommand from "@/components/SearchCommand";

const PRIMARY_LINKS = [
  { href: "/", label: "Dashboard" },
  { href: "/screener", label: "Screener" },
  { href: "/watchlist", label: "Watchlist" },
  { href: "/portfolio", label: "Portfolio" },
  { href: "/compare", label: "Compare" },
  { href: "/calendar", label: "Calendar" },
  { href: "/alerts", label: "Alerts" },
];

const NavItems = ({
  initialStocks,
  onItemClick,
  hideSearch = false,
}: {
  initialStocks: StockWithWatchlistStatus[];
  onItemClick?: () => void;
  hideSearch?: boolean;
}) => {
  const pathname = usePathname();

  const isActive = (path: string) => {
    if (path === "/") return pathname === "/";
    return pathname.startsWith(path);
  };

  return (
    <ul className="flex flex-col sm:flex-row sm:items-center p-1 gap-1 sm:gap-2 font-medium">
      {PRIMARY_LINKS.map(({ href, label }) => {
        const active = isActive(href);
        return (
          <li key={href}>
            <Link
              href={href}
              aria-current={active ? "page" : undefined}
              onClick={onItemClick}
              className={`inline-flex w-full sm:w-auto min-h-[40px] items-center rounded-lg px-3 py-2 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                active
                  ? "bg-muted text-foreground font-semibold underline decoration-yellow-600 dark:decoration-yellow-400 underline-offset-8 decoration-2"
                  : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
              }`}
            >
              {label}
            </Link>
          </li>
        );
      })}
      {!hideSearch && (
        <li className="hidden sm:block ml-1">
          <SearchCommand
            renderAs="text"
            label="Search"
            initialStocks={initialStocks}
          />
        </li>
      )}
    </ul>
  );
};

export default NavItems;
