import AuthShell from "../features/auth/AuthShell";
import ResetPasswordForm from "../features/auth/ResetPassword/ResetPasswordForm";

export default function ResetPasswordPage() {
  return (
    <AuthShell quote="A fresh password, the same calm view of your money.">
      <ResetPasswordForm />
    </AuthShell>
  );
}
