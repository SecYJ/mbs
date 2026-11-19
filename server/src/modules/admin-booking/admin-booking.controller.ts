import type { Request } from "express";

import { adminBookingsFilterSchema, cancelAdminBookingSchema } from "#app/modules/admin-booking/admin-booking.schema";
import {
    cancelAdminBookingService,
    getAdminBookingsService,
    getAdminBookingStatsService,
} from "#app/modules/admin-booking/admin-booking.service";
import type { AuthenticatedResponse } from "#app/types";

export const adminBookingsController = async (req: Request, res: AuthenticatedResponse) => {
    const input = adminBookingsFilterSchema.parse(req.query);

    res.json(await getAdminBookingsService(res.locals.userId, res.locals.userRole, input));
};

export const adminBookingStatsController = async (_req: Request, res: AuthenticatedResponse) => {
    res.json(await getAdminBookingStatsService());
};

export const cancelAdminBookingController = async (req: Request, res: AuthenticatedResponse) => {
    const input = cancelAdminBookingSchema.parse({ ...req.body, bookingId: req.params.bookingId });

    res.json(await cancelAdminBookingService(res.locals.userId, res.locals.userRole, input));
};
