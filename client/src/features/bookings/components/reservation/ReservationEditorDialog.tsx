import { Suspense } from "react";

import { Dialog, DialogContent } from "@/components/ui/dialog";
import { ReservationDetails } from "@/features/bookings/components/reservation/ReservationDetails";
import {
    LazyReservationForm,
    ReservationFormFallback,
} from "@/features/bookings/components/reservation/ReservationForm.lazy";
import { BookingCalendarContext } from "@/features/bookings/machines/booking-calendar.context";
import { selectIsEditingReservation } from "@/features/bookings/machines/booking-calendar.machine";
import { cn } from "@/lib/utils";

const dialogContentClassName =
    "scrollbar-thin max-h-[calc(100dvh-4rem)] overflow-y-auto rounded-none border border-(--hairline) bg-(--surface-01) text-(--bone) shadow-[0_40px_80px_rgba(0,0,0,0.6)]";

export const ReservationEditorDialog = () => {
    const calendarActor = BookingCalendarContext.useActorRef();
    const isDialogVisible = BookingCalendarContext.useSelector((snapshot) => !snapshot.matches("closed"));

    return (
        <Dialog
            open={isDialogVisible}
            onOpenChange={(open) => {
                if (!open) calendarActor.send({ type: "CLOSE" });
            }}
        >
            <ReservationEditorContent />
        </Dialog>
    );
};

const ReservationEditorContent = () => {
    const isCreating = BookingCalendarContext.useSelector((snapshot) => snapshot.matches("create"));
    const isEditing = BookingCalendarContext.useSelector(selectIsEditingReservation);
    const event = BookingCalendarContext.useSelector((snapshot) => snapshot.context.event);

    if (isCreating) {
        return (
            <DialogContent className={cn(dialogContentClassName, "sm:max-w-lg")}>
                <Suspense fallback={<ReservationFormFallback />}>
                    <LazyReservationForm />
                </Suspense>
            </DialogContent>
        );
    }

    if (!event) {
        return null;
    }

    return (
        <DialogContent className={cn(dialogContentClassName, isEditing ? "sm:max-w-lg" : "sm:max-w-md")}>
            <ReservationDetails key={event.id ? String(event.id) : "unknown"} event={event} />
        </DialogContent>
    );
};
