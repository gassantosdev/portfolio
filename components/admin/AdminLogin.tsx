import { PAGE_TITLE, PRIMARY_BUTTON } from "@/components/admin/classes";
import { adminContent } from "@/lib/admin-content";
import { signIn } from "@/lib/auth";

type AdminLoginProps = {
  redirectTo?: string;
};

export function AdminLogin({ redirectTo = "/blog/admin" }: AdminLoginProps) {
  return (
    <div className="max-w-[620px]">
      <h1 className={PAGE_TITLE}>{adminContent.title}</h1>
      <p className="mt-5 text-pretty text-text-secondary">{adminContent.login.description}</p>
      <form
        className="mt-8"
        action={async () => {
          "use server";
          await signIn("github", { redirectTo });
        }}
      >
        <button type="submit" className={PRIMARY_BUTTON}>
          {adminContent.login.button}
        </button>
      </form>
    </div>
  );
}
