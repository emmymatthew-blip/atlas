/**
 * Feature: auth
 *
 * Supabase Auth owns credentials (auth.users).
 * Public User profile tables must link to auth.users.id.
 * Never duplicate email/password in application tables.
 */

export { signUp, signIn, signOut } from "./services/auth-service";
export { LoginForm } from "./components/login-form";
export { RegisterForm } from "./components/register-form";
export { AuthProvider } from "./components/auth-provider";
export { LogoutButton } from "./components/logout-button";
