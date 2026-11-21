import { findMyBookings, getMyBookingCounts, type MyBookingsInput } from "#app/modules/mybooking/mybooking.repo";

export const getMyBookingsDataService = async (input: MyBookingsInput) => {
    const history = await findMyBookings(input);

    return {
        currentUserId: input.userId,
        history: history.map((booking) => ({
            ...booking,
            start: booking.start.toISOString(),
            end: booking.end.toISOString(),
            cancelledAt: booking.cancelledAt?.toISOString() ?? null,
        })),
    };
};

export const getMyBookingStatsService = async (userId: string) => {
    const { activeBookingCount, attendingCount, ownedCount } = await getMyBookingCounts(userId);

    return { activeCount: activeBookingCount, attendingCount, ownedCount };
};
