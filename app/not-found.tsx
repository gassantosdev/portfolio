import type { Metadata } from "next";
import { StatusMessage } from "@/components/layout/StatusMessage";
import { errorPagesContent } from "@/lib/content";

export const metadata: Metadata = {
  title: errorPagesContent.notFound.title,
  robots: { index: false },
};

export default function NotFound() {
  return <StatusMessage {...errorPagesContent.notFound} />;
}
