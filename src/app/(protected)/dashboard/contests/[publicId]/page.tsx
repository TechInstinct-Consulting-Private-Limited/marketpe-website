import { notFound } from "next/navigation";

import ContestDetailFoundation from "@/components/contests/ContestDetailFoundation";
import { CONTEST_PUBLIC_ID_PATTERN } from "@/lib/server/backend-contests";

type ContestDetailPageProps = {
  params: Promise<{ publicId: string }>;
};

export default async function ContestDetailPage({
  params,
}: ContestDetailPageProps) {
  const { publicId } = await params;

  if (!CONTEST_PUBLIC_ID_PATTERN.test(publicId)) {
    notFound();
  }

  return <ContestDetailFoundation publicId={publicId} />;
}
