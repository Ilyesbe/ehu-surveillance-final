"use server"

import { signIn } from "@/lib/auth"
import { AuthError } from "next-auth"

export async function loginAction(formData: FormData) {
  const email = formData.get("email") as string
  const password = formData.get("password") as string

  if (!email || !password) {
    return { success: false, error: "Email et mot de passe requis." }
  }

  try {
    await signIn("credentials", {
      email,
      password,
      redirectTo: "/dashboard",
    })
    // signIn will throw a NEXT_REDIRECT — this line is never reached on success
    return { success: true, error: null }
  } catch (error) {
    // NextAuth v5 uses redirect() internally, which throws a special error.
    // We MUST re-throw it so Next.js can process the redirect and set cookies.
    if (error instanceof Error && error.message === "NEXT_REDIRECT") {
      throw error
    }
    if (error instanceof AuthError) {
      return { success: false, error: "Email ou mot de passe incorrect." }
    }
    console.error("Login error:", error)
    return { success: false, error: "Erreur serveur. Veuillez réessayer." }
  }
}
