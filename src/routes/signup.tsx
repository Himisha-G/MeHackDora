import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { VillageGate } from "@/components/auth/VillageGate";

export const Route = createFileRoute("/signup")({
  head: () => ({
    meta: [
      { title: "Join Ananda" },
      {
        name: "description",
        content: "Join Ananda with Google.",
      },
    ],
  }),
  component: SignupPage,
});

function SignupPage() {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (isAuthenticated) {
      navigate({ to: "/" });
    }
  }, [isAuthenticated, navigate]);

  return <VillageGate />;
}
