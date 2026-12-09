"use client";

import { Bookmark, BookmarkCheck, Flag } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { api, ApiError } from "@/lib/api/client";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { Field, NativeSelect, Textarea } from "@/components/ui/input";
import { Tooltip } from "@/components/ui/tooltip";

export function BookmarkButton({ questionId, initial = false }: { questionId: number; initial?: boolean }) {
  const [on, setOn] = useState(initial);
  const [busy, setBusy] = useState(false);
  return (
    <Tooltip content={on ? "Remove bookmark" : "Bookmark"}>
      <Button
        variant="ghost"
        size="icon-sm"
        aria-pressed={on}
        aria-label={on ? "Remove bookmark" : "Bookmark question"}
        disabled={busy}
        onClick={async () => {
          setBusy(true);
          try {
            if (on) await api.unbookmark(questionId);
            else await api.bookmark(questionId);
            setOn(!on);
            toast(on ? "Bookmark removed" : "Saved to bookmarks");
          } catch (e) {
            toast.error(e instanceof ApiError ? e.message : "Couldn't update bookmark");
          } finally {
            setBusy(false);
          }
        }}
      >
        {on ? <BookmarkCheck /> : <Bookmark />}
      </Button>
    </Tooltip>
  );
}

const reasons = [
  { v: "wrong_answer", l: "The marked answer is wrong" },
  { v: "wrong_explanation", l: "The explanation is wrong" },
  { v: "typo", l: "Typo or formatting problem" },
  { v: "unclear", l: "The question is unclear" },
  { v: "other", l: "Something else" },
];

export function ReportErrorButton({ questionId }: { questionId: number }) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("wrong_answer");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <Tooltip content="Report an error">
        <DialogTrigger asChild>
          <Button variant="ghost" size="icon-sm" aria-label="Report an error in this question"><Flag /></Button>
        </DialogTrigger>
      </Tooltip>
      <DialogContent title="Report an error" description="Our content team reviews every report. Thank you for helping improve the bank.">
        <form
          className="space-y-4"
          onSubmit={async (e) => {
            e.preventDefault();
            setBusy(true);
            try {
              await api.reportError({ question_id: questionId, reason, message: message || undefined });
              toast.success("Report sent — thanks!");
              setOpen(false);
              setMessage("");
            } catch (err) {
              toast.error(err instanceof ApiError ? err.message : "Couldn't send the report");
            } finally {
              setBusy(false);
            }
          }}
        >
          <Field label="What's wrong?" htmlFor="report-reason">
            <NativeSelect id="report-reason" value={reason} onChange={(e) => setReason(e.target.value)}>
              {reasons.map((r) => <option key={r.v} value={r.v}>{r.l}</option>)}
            </NativeSelect>
          </Field>
          <Field label="Details (optional)" htmlFor="report-msg">
            <Textarea id="report-msg" value={message} onChange={(e) => setMessage(e.target.value)} maxLength={1000} placeholder="e.g. The correct answer should be C because…" />
          </Field>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit" loading={busy}>Send report</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
