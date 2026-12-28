
import { AuthCard } from "../../../components/auth/AuthCard";
import { LoginForm } from "../../../components/auth/LoginForm";

export default function LoginPage() {
  return (
    <AuthCard
      eyebrow="Welcome back"
      title="Sign in to Twiggy"
      description="Continue discovering food, building your cart and reviewing every order."
    >
      <LoginForm />
    </AuthCard>
  );
}
