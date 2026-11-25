import { Button, Container } from "@/components/ui/primitives";

export default function NotFound() {
  return (
    <Container className="py-32 text-center">
      <p className="text-xs font-semibold uppercase tracking-[0.12em] text-accent">404</p>
      <h1 className="mt-3 text-4xl font-semibold tracking-tight sm:text-5xl">This page is in superposition</h1>
      <p className="mx-auto mt-4 max-w-md text-muted">We looked, and it collapsed to &ldquo;not found&rdquo;. Try the home page instead.</p>
      <Button href="/" className="mt-8">
        Back to home
      </Button>
    </Container>
  );
}
