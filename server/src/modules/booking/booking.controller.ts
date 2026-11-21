import type { Request } from "express";

import {
    bookingEventsSchema,
    bookingIdSchema,
    bookingRoomFiltersSchema,
    bookingRoomIdSchema,
    bookingRsvpSchema,
    cancelBookingSchema,
    createBookingSchema,
    updateBookingSchema,
} from "#app/modules/booking/booking.schema";
import * as service from "#app/modules/booking/booking.service";
import type { AuthenticatedResponse } from "#app/types";

export const getBookingCalendarDataController = async (_req: Request, res: AuthenticatedResponse) => {
    res.json(await service.getBookingCalendarDataService(res.locals.userId, res.locals.userRole));
};

export const getBookingEventsController = async (req: Request, res: AuthenticatedResponse) => {
    res.json(await service.getBookingEventsService(res.locals.userId, bookingEventsSchema.parse(req.query)));
};

export const getBookingRoomsController = async (req: Request, res: AuthenticatedResponse) => {
    res.json(await service.getBookingRoomsService(bookingRoomFiltersSchema.parse(req.query)));
};

export const getBookingRoomController = async (req: Request, res: AuthenticatedResponse) => {
    const { roomId } = bookingRoomIdSchema.parse(req.params);
    res.json(await service.getBookingRoomService(roomId));
};

export const getBookingRoomCatalogController = async (_req: Request, res: AuthenticatedResponse) => {
    res.json(await service.getBookingRoomCatalogService());
};

export const getBookingSummaryController = async (_req: Request, res: AuthenticatedResponse) => {
    res.json(await service.getBookingSummaryService());
};

export const getBookingDetailsController = async (req: Request, res: AuthenticatedResponse) => {
    const { bookingId } = bookingIdSchema.parse(req.params);
    res.json(await service.getBookingDetailsService(res.locals.userId, bookingId));
};

export const createBookingController = async (req: Request, res: AuthenticatedResponse) => {
    res.status(201).json(await service.createBookingService(res.locals.userId, createBookingSchema.parse(req.body)));
};

export const updateBookingController = async (req: Request, res: AuthenticatedResponse) => {
    const input = updateBookingSchema.parse({ ...req.body, ...bookingIdSchema.parse(req.params) });
    res.json(await service.updateBookingService(res.locals.userId, input));
};

export const cancelBookingController = async (req: Request, res: AuthenticatedResponse) => {
    const input = cancelBookingSchema.parse({ ...req.body, ...bookingIdSchema.parse(req.params) });
    res.json(await service.cancelBookingService(res.locals.userId, res.locals.userRole, input));
};

export const rsvpBookingController = async (req: Request, res: AuthenticatedResponse) => {
    const input = bookingRsvpSchema.parse({ ...req.body, ...bookingIdSchema.parse(req.params) });
    res.json(await service.rsvpBookingService(res.locals.userId, input));
};
