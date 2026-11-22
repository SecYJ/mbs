import { USER_ROLES } from "@mbs/shared/roles";
import { z } from "zod";

import type { UsersSearch } from "@/features/admin/schema/users-search.schema";
import { apiClient } from "@/lib/api-client";

const adminUsersSchema = z
    .object({
        id: z.string(),
        name: z.string(),
        email: z.string(),
        image: z.string().nullable(),
        role: z.enum(USER_ROLES),
        createdAt: z.string(),
        lastLoginAt: z.string().nullable(),
    })
    .array();

export const getAdminUsers = async ({ q, sort, dir }: UsersSearch, signal?: AbortSignal) => {
    const searchParams = {
        ...(q ? { q } : {}),
        sort,
        dir,
    };

    const payload = await apiClient.get("admin/users", { searchParams, signal }).json();

    return adminUsersSchema.parse(payload);
};
