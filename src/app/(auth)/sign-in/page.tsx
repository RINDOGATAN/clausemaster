import SignInForm from "./sign-in-form";

// Read per request, the same rule as GET /api/verify-invite.
export const dynamic = "force-dynamic";

export default function SignInPage() {
  return <SignInForm initialInviteRequired={Boolean(process.env.INVITE_CODE)} />;
}
