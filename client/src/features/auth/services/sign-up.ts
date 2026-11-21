import { apiClient } from "@/lib/api-client";

type SignUpInput = {
    name: string;
    email: string;
    password: string;
};

export const signUp = async (input: SignUpInput) => {
    await apiClient.post("auth/sign-up/email", { json: input });
};
