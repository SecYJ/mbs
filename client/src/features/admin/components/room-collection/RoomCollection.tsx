import { useSuspenseQuery } from "@tanstack/react-query";
import { useSearch } from "@tanstack/react-router";
import { Building2 } from "lucide-react";
import { useDeferredValue } from "react";

import { EmptyState } from "@/features/admin/components/EmptyState";
import { RoomCollectionGrid } from "@/features/admin/components/room-collection/RoomCollectionGrid";
import { RoomCollectionList } from "@/features/admin/components/room-collection/RoomCollectionList";
import { RoomCollectionToolbar } from "@/features/admin/components/room-collection/RoomCollectionToolbar";
import { adminQueries } from "@/features/admin/services/admin.queries";
import type { AdminRooms } from "@/features/admin/services/get-admin-rooms";

const selectRoomCollection = (rows: AdminRooms) => {
    return rows.map((row) => ({
        id: row.roomId,
        name: row.name,
        location: row.location,
        capacity: row.capacity,
        maxBookingDurationHours: row.maxBookingDurationHours,
        active: row.available,
        equipment: row.equipment,
    }));
};

export const RoomCollection = () => {
    const search = useSearch({
        from: "/admin/rooms",
        select: (s) => ({ ...s, view: s.view ?? "grid" }),
    });

    const q = useDeferredValue(search.q);
    const status = useDeferredValue(search.status);
    const sort = useDeferredValue(search.sort);

    const { data: rooms } = useSuspenseQuery({
        ...adminQueries.rooms.list({ status, q, sort }),
        select: selectRoomCollection,
    });

    return (
        <div className="p-6">
            <RoomCollectionToolbar resultCount={rooms.length} />
            {rooms.length === 0 ? (
                <EmptyState
                    icon={Building2}
                    title="No rooms yet"
                    description="Create your first meeting room to get started with the booking system."
                />
            ) : search.view === "list" ? (
                <RoomCollectionList rooms={rooms} />
            ) : (
                <RoomCollectionGrid rooms={rooms} />
            )}
        </div>
    );
};
