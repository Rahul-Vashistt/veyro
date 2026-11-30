import AuthShell from "../features/auth/AuthShell";
import AuthFormForSignin from "../features/auth/SignIn/AuthFormForSignin";

export default function SigninPage() {
  return (
    <AuthShell quote="Every rupee has a place. Welcome back.">
      <AuthFormForSignin />
    </AuthShell>
  );
}
