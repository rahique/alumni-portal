"use client";

import { useActionState, useEffect } from "react";
import { X } from "lucide-react";
import type { Profile } from "@/lib/types";
import { MEETING_DURATIONS } from "@/lib/constants";
import { getTomorrowDate } from "@/lib/utils";
import { requestMeeting, type ActionState } from "@/lib/actions/meetings";
import {
  FormInput,
  FormLabel,
  FormMessage,
  FormSelect,
  FormSubmitButton,
} from "@/components/forms/FormControls";

interface MeetingRequestModalProps {
  alumni: Profile;
  onClose: () => void;
}

export function MeetingRequestModal({ alumni, onClose }: MeetingRequestModalProps) {
  const [state, formAction, pending] = useActionState<ActionState, FormData>(
    requestMeeting,
    {},
  );

  useEffect(() => {
    if (state.success) onClose();
  }, [state.success, onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md border border-border bg-popover p-6 shadow-xl">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-popover-foreground">Request Meeting</h2>
          <button
            onClick={onClose}
            className="rounded-lg p-1 text-muted-foreground transition hover:bg-accent hover:text-foreground"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <p className="mt-1 text-sm text-muted-foreground">with {alumni.full_name}</p>

        <form action={formAction} className="mt-6 space-y-5">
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
                <FormInput id="meeting_time" name="meeting_time" type="time" required />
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
                options={MEETING_DURATIONS.map((d) => ({
                  value: d,
                  label: `${d} minutes`,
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
              <FormSubmitButton pending={pending} label="Submit Request" pendingLabel="Submitting..." />
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
