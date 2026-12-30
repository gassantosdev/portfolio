import Link from "next/link";
import { AdminSignOutButton } from "@/components/admin/AdminSignOutButton";
import { BrandMark } from "@/components/layout/BrandMark";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { siteConfig } from "@/lib/content";

type AdminShellProps = {
  children: React.ReactNode;
  signedIn?: boolean;
};

/** Barra e conteúdo das telas do admin. O Studio não usa: tem o visual do Sanity. */
export function AdminShell({ children, signedIn = false }: AdminShellProps) {
  return (
    <>
      <header className="mx-auto flex max-w-[1080px] flex-wrap items-center justify-between gap-x-2 px-6 py-3.5">
        <Link
          href="/"
          className="font-display flex min-h-11 items-center gap-2 text-[0.9375rem] tracking-[-0.01em] hover:text-accent sm:gap-3 sm:text-base"
        >
          <BrandMark className="h-[22px] w-11 shrink-0" />
          {siteConfig.name}
        </Link>
        <div className="ml-auto flex items-center gap-1 sm:gap-2">
          <ThemeToggle />
          {signedIn && <AdminSignOutButton />}
        </div>
      </header>
      <main className="mx-auto max-w-[1080px] px-6 pt-12 pb-30 md:pt-20">{children}</main>
    </>
  );
}
