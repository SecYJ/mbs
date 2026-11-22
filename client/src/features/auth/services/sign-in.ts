import { apiClient } from "@/lib/api-client";

type SignInInput = {
    email: string;
    password: string;
};

export const signIn = async (input: SignInInput) => {
    await apiClient.post("auth/sign-in/email", { json: input });
};
