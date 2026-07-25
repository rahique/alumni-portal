"use client";

import { useActionState, useEffect } from "react";
import { X } from "lucide-react";
import { MEETING_DURATIONS } from "@/lib/constants";
import { getTomorrowDate } from "@/lib/utils";
import { requestMeeting } from "@/lib/actions/meetings";
import {
  FormInput,
  FormLabel,
  FormMessage,
  FormSelect,
  FormSubmitButton,
} from "@/components/forms/FormControls";

/**
 * Dialog a student fills in to ask an alumni for a session.
 *
 * Opened from the "Request Meeting" button on an AlumniCard. It submits to the
 * `requestMeeting` server action and closes itself once that succeeds; if the
 * action returns an error, the dialog stays open with the message so the student
 * doesn't lose what they typed.
 *
 * @param {object} props
 * @param {import("@/lib/types").Profile} props.alumni  Who the request is for.
 * @param {() => void} props.onClose
 */
export function MeetingRequestModal({ alumni, onClose }) {
  const [state, formAction, pending] = useActionState(requestMeeting, {});

  useEffect(() => {
    if (state.success) onClose();
  }, [state.success, onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md border border-border bg-popover p-6 shadow-xl">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-popover-foreground">
            Request Meeting
          </h2>
          <button
            onClick={onClose}
            className="rounded-lg p-1 text-muted-foreground transition hover:bg-accent hover:text-foreground"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <p className="mt-1 text-sm text-muted-foreground">
          with {alumni.full_name}
        </p>

        <form action={formAction} className="mt-6 space-y-5">
          {/* The action needs to know who this is for, but the student already
              sees the name above, so carry the id along invisibly. */}
          <input type="hidden" name="alumni_id" value={alumni.id} />

          <div>
            <FormLabel htmlFor="topic">Topic</FormLabel>
            <div className="mt-1.5">
              <FormInput
                id="topic"
                name="topic"
                required
                placeholder="e.g. Career advice, portfolio review"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <FormLabel htmlFor="meeting_date">Date</FormLabel>
              <div className="mt-1.5">
                {/* Meetings need a day's notice, so the picker starts tomorrow.
                    The server re-checks this too. */}
                <FormInput
                  id="meeting_date"
                  name="meeting_date"
                  type="date"
                  required
                  min={getTomorrowDate()}
                />
              </div>
            </div>
            <div>
              <FormLabel htmlFor="meeting_time">Time</FormLabel>
              <div className="mt-1.5">
                <FormInput
                  id="meeting_time"
                  name="meeting_time"
                  type="time"
                  required
                />
              </div>
            </div>
          </div>

          <div>
            <FormLabel htmlFor="duration_minutes">Duration</FormLabel>
            <div className="mt-1.5">
              <FormSelect
                id="duration_minutes"
                name="duration_minutes"
                defaultValue={30}
                placeholder="Select duration"
                options={MEETING_DURATIONS.map((minutes) => ({
                  value: minutes,
                  label: `${minutes} minutes`,
                }))}
              />
            </div>
          </div>

          {state.error && <FormMessage type="error">{state.error}</FormMessage>}

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 border border-border px-4 py-2.5 text-sm font-medium text-foreground transition hover:bg-accent"
            >
              Cancel
            </button>
            <div className="flex-1">
              <FormSubmitButton
                pending={pending}
                label="Submit Request"
                pendingLabel="Submitting..."
              />
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
