import AuthShell from "../features/auth/AuthShell";
import VerifyEmailStatus from "../features/auth/VerifyEmail/VerifyEmailStatus";

export default function VerifyEmailPage() {
  return (
    <AuthShell quote="One small confirmation keeps your account yours.">
      <VerifyEmailStatus />
    </AuthShell>
  );
}
