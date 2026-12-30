import { adminContent } from "@/lib/admin-content";
import { signOut } from "@/lib/auth";

export function AdminSignOutButton() {
  return (
    <form
      action={async () => {
        "use server";
        await signOut({ redirectTo: "/" });
      }}
    >
      {/* Mais estreito no celular, para caber ao lado da marca. */}
      <button
        type="submit"
        className="min-h-12 rounded-full bg-bg-control px-4 text-base font-semibold text-text-primary sm:px-6"
      >
        {adminContent.signOut}
      </button>
    </form>
  );
}
