import AuthShell from "../features/auth/AuthShell";
import ForgotPasswordForm from "../features/auth/ForgotPassword/ForgotPasswordForm";

export default function ForgotPasswordPage() {
  return (
    <AuthShell quote="Locked out happens. Getting back in should not hurt.">
      <ForgotPasswordForm />
    </AuthShell>
  );
}
