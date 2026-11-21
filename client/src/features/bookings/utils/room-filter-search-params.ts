export type RoomFilters = {
    capacity: number;
    equipment: string[];
    location: string[];
};

export const toRoomFilterSearchParams = ({ capacity, equipment, location }: RoomFilters) => {
    const searchParams = new URLSearchParams({ capacity: String(capacity) });
    for (const value of equipment) {
        searchParams.append("equipment", value);
    }
    for (const value of location) {
        searchParams.append("location", value);
    }
    return searchParams;
};
