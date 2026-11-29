import { Button, Container, Eyebrow, cx, type } from "@/components/ui/primitives";

export default function NotFound() {
  return (
    <Container className="py-32 text-center">
      <Eyebrow>404</Eyebrow>
      <h1 className={cx("mt-3", type.h1)}>This page is in superposition</h1>
      <p className={cx("mx-auto mt-4 max-w-md", type.body)}>We looked, and it collapsed to &ldquo;not found&rdquo;. Try the home page instead.</p>
      <Button href="/" className="mt-8">
        Back to home
      </Button>
    </Container>
  );
}
