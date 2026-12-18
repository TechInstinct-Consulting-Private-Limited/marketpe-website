import { notFound } from "next/navigation";

import ContestDetailsView from "@/components/contests/details/ContestDetailsView";

import { contestDetailsPreview } from "@/components/contests/details/contest-details.preview";

export default function ContestDesignPreviewPage() {
    if (process.env.NODE_ENV !== "development") {
        notFound();
    }

    return (
        <ContestDetailsView
            contest={contestDetailsPreview}
        />
    );
}