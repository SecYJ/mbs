import { apiClient } from "@/lib/api-client";

type SignUpInput = {
    name: string;
    email: string;
    password: string;
};

export async function signUp(input: SignUpInput) {
    await apiClient.post("auth/sign-up/email", { json: input });
}
