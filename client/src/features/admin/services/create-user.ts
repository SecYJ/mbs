import type { UserRole } from "@mbs/shared/roles";

import { apiClient } from "@/lib/api-client";

type CreateUserInput = {
    name: string;
    email: string;
    password: string;
    role: Exclude<UserRole, "super_admin">;
};

export const createUser = async (input: CreateUserInput) => {
    await apiClient.post("auth/admin/create-user", { json: input });
};
