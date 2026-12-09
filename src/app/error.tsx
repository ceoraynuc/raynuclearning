"use client";

import { useEffect } from "react";
import { Container } from "@/components/ui/section";
import { ErrorState } from "@/components/ui/states";

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);
  return (
    <Container className="py-20">
      <ErrorState title="This page hit a problem" error={error.digest ? "Please try again in a moment." : error} onRetry={reset} />
    </Container>
  );
}
