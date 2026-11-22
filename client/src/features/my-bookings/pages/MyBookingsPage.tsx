import { EditBookingDialog } from "@/features/my-bookings/components/EditBookingDialog";
import { MyBookingsFormProvider } from "@/features/my-bookings/components/MyBookingsFormProvider";
import { MyBookingsHeader } from "@/features/my-bookings/components/MyBookingsHeader";
import { MyBookingsPageHost } from "@/features/my-bookings/components/MyBookingsPageHost";
import { MyBookingsEditContext } from "@/features/my-bookings/machines/my-bookings-edit.context";

export const MyBookingsPage = () => (
    <MyBookingsFormProvider>
        <MyBookingsEditContext.Provider>
            <div className="mx-auto w-full max-w-7xl space-y-8">
                <MyBookingsHeader />
                <MyBookingsPageHost />
            </div>
            <EditBookingDialog />
        </MyBookingsEditContext.Provider>
    </MyBookingsFormProvider>
);
