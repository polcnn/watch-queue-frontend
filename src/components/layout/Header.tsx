"use client";

import Image from "next/image";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import LocaleSwitcher from "@/components/common/LocaleSwitcher";
import UserSelector from "@/components/user/UserSelector";
import SearchBar from "@/components/catalog/SearchBar";
import GenreFilter from "@/components/catalog/GenreFilter";

const Header = ({ className }: { className?: string }) => {
  const pathname = usePathname();

  return (
    <header className={cn("border-b border-border bg-background", className)}>
      <div className="flex items-center justify-between px-4 py-3">
        <Image
          src="/logo/cental-pattana-logo.png"
          alt="Central Pattana"
          width={0}
          height={0}
          sizes="200px"
          priority
          style={{ height: "2rem", width: "auto" }}
        />

        <div className="flex items-center gap-2">
          <LocaleSwitcher />

          <UserSelector />
        </div>
      </div>

      {pathname === "/" && (
        <div className="hidden items-center gap-3 px-4 pb-3 md:flex">
          <SearchBar />

          <GenreFilter />
        </div>
      )}
    </header>
  );
};

export default Header;
