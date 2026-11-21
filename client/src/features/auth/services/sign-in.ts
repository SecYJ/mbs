import { apiClient } from "@/lib/api-client";

type SignInInput = {
    email: string;
    password: string;
};

export async function signIn(input: SignInInput) {
    await apiClient.post("auth/sign-in/email", { json: input });
}
