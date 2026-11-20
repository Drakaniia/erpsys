import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { api, queryClient } from "$lib/api";
import type { PreEnrollmentStepCode } from "$lib/domain/constants";

export default function CancelSubmission({
  stepCode,
  assessment = false,
  busy: externallyBusy = false,
  notify,
}: {
  stepCode: PreEnrollmentStepCode;
  assessment?: boolean;
  busy?: boolean;
  notify: (message: string, kind?: "success" | "error") => void;
}) {
  const cancelMutation = useMutation(
    api.student.cancelEvidenceSubmission.mutationOptions(),
  );
  const [confirmOpen, setConfirmOpen] = useState(false);
  const busy = externallyBusy || cancelMutation.isPending;
  const label = assessment ? "Cancel assessment application" : "Cancel submission";

  async function cancel() {
    try {
      await cancelMutation.mutateAsync({ stepCode });
      setConfirmOpen(false);
      await queryClient.invalidateQueries({ queryKey: ["student"] });
      notify("Submission cancelled — you can now replace your attachments and resubmit.");
    } catch (error) {
      notify(
        (error as { message?: string }).message ?? "Could not cancel — try again.",
        "error",
      );
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setConfirmOpen(true)}
        disabled={busy}
        className="flex h-12 w-full items-center justify-center rounded-xl border border-border bg-surface text-[15px] font-semibold text-ink transition-colors hover:border-error/40 hover:text-error disabled:opacity-50"
      >
        {busy ? "Cancelling…" : "Cancel submission"}
      </button>
      <p className="text-center text-xs text-muted">
        Cancel to edit or replace your attachments. They stay saved until you remove them.
      </p>

      {confirmOpen ? (
        <div
          className="modal-scrim fixed inset-0 z-[70] flex items-center justify-center p-4"
          style={{ background: "rgba(0, 0, 0, 0.08)" }}
          role="presentation"
          onClick={() => setConfirmOpen(false)}
          onKeyDown={(event) => {
            if (event.key === "Escape") setConfirmOpen(false);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Cancel submission"
            tabIndex={-1}
            className="w-full max-w-sm rounded-2xl border border-border bg-surface-raised p-5 shadow-2xl"
            onClick={(event) => event.stopPropagation()}
            onKeyDown={(event) => {
              event.stopPropagation();
              if (event.key === "Escape") setConfirmOpen(false);
            }}
          >
            <h3 className="text-base font-semibold tracking-tight text-ink">
              Cancel submission?
            </h3>
            <p className="mt-1 text-sm text-muted">
              This step will leave the officer&apos;s review list. Your uploads stay saved, and you can replace them before submitting again.
            </p>
            <div className="mt-4 flex gap-2">
              <button
                type="button"
                autoFocus
                onClick={() => setConfirmOpen(false)}
                className="flex h-11 flex-1 items-center justify-center rounded-xl border border-border bg-surface text-sm font-semibold text-ink"
              >
                Keep submission
              </button>
              <button
                type="button"
                onClick={() => void cancel()}
                disabled={busy}
                className="flex h-11 flex-1 items-center justify-center rounded-xl bg-error text-sm font-semibold text-white disabled:opacity-60"
              >
                {busy ? "Cancelling…" : label}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
