import Link from "next/link";
import { PAGE_TITLE, TEXT_LINK } from "@/components/admin/classes";
import { adminContent } from "@/lib/admin-content";

type AdminSubpageHeaderProps = {
  title: string;
  description?: string;
};

export function AdminSubpageHeader({ title, description }: AdminSubpageHeaderProps) {
  return (
    <div className="mb-10">
      <Link href="/blog/admin" className={`${TEXT_LINK} mb-4 text-base`}>
        {adminContent.back}
      </Link>
      <h1 className={PAGE_TITLE}>{title}</h1>
      {description && <p className="mt-5 text-pretty text-text-secondary">{description}</p>}
    </div>
  );
}
