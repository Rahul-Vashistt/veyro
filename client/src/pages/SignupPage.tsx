import AuthShell from "../features/auth/AuthShell";
import AuthFormForSignup from "../features/auth/SignUp/AuthFormForSignup";

export default function SignupPage() {
  return (
    <AuthShell quote="A clearer view of your money starts here.">
      <AuthFormForSignup />
    </AuthShell>
  );
}
