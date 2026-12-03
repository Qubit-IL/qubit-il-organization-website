import { PageHeader } from "@/components/ui/PageHeader";
import { Button } from "@/components/ui/primitives";

export default function NotFound() {
  return (
    <PageHeader
      eyebrow="404"
      title="This page is in superposition"
      intro="We looked, and it collapsed to “not found”. Try the home page instead."
      action={<Button href="/">Back to home</Button>}
    />
  );
}
