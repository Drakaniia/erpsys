import { useState } from "react";
import CancelSubmission from "./CancelSubmission";
import EvidenceLightbox from "./EvidenceLightbox";
import EvidenceSlot from "./EvidenceSlot";
import type { PreEnrollmentStepCode } from "$lib/domain/constants";

export default function SubmittedNotice({
  stepCode,
  evidence,
  notify,
}: {
  stepCode: PreEnrollmentStepCode;
  evidence: Array<{
    id: string;
    fileUrl: string;
    fileKey?: string | null;
    mime?: string | null;
    name?: string | null;
    kind: string;
    expiresAt?: string | null;
    expired?: boolean;
  }>;
  notify: (message: string, kind?: "success" | "error") => void;
}) {
  const [lightboxIndex, setLightboxIndex] = useState(-1);
  const images = evidence.filter(
    (item) => item.kind !== "EXTERNAL_LINK" && !item.expired,
  );

  return (
    <>
      <div className="flex flex-col gap-4">
        <div className="flex flex-col items-center gap-2 rounded-2xl border border-border bg-surface px-4 py-8 text-center">
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary">
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="10" />
              <path d="M12 6v6l4 2" />
            </svg>
          </span>
          <p className="text-[15px] font-semibold text-ink">
            Submitted — awaiting officer review
          </p>
          <p className="max-w-[260px] text-sm text-muted">
            Check your notifications for the officer&apos;s decision.
          </p>
        </div>

        <EvidenceSlot
          items={evidence}
          locked
          label=""
          uploading={false}
          onupload={null}
          ondelete={() => {}}
          onpreview={setLightboxIndex}
        />

        <CancelSubmission stepCode={stepCode} notify={notify} />
      </div>

      {lightboxIndex >= 0 && images.length > 0 ? (
        <EvidenceLightbox
          images={images.map((item) => ({
            id: item.id,
            fileKey: item.fileKey ?? null,
            fileUrl: item.fileUrl,
            mime: item.mime ?? null,
            name: item.name ?? null,
            kind: item.kind,
          }))}
          index={lightboxIndex}
          onclose={() => setLightboxIndex(-1)}
        />
      ) : null}
    </>
  );
}
