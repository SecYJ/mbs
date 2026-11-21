import type { Request } from "express";

import { myBookingQuerySchema } from "#app/modules/mybooking/mybooking.schema";
import { getMyBookingStatsService, getMyBookingsDataService } from "#app/modules/mybooking/mybooking.service";
import type { AuthenticatedResponse } from "#app/types";

export const myBookingsDataController = async (req: Request, res: AuthenticatedResponse) => {
    const { group, q } = myBookingQuerySchema.parse(req.query);

    res.json(
        await getMyBookingsDataService({
            userId: res.locals.userId,
            group,
            query: q,
        }),
    );
};

export const myBookingStatsController = async (_req: Request, res: AuthenticatedResponse) => {
    res.json(await getMyBookingStatsService(res.locals.userId));
};
