"use client";

import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";

export default function SpinnerInButtonDemo() {
  return (
    <div className="flex items-center gap-3">
      <Button disabled>
        <Spinner className="text-bg" aria-hidden="true" />
        Saving...
      </Button>
      <Button emphasis="outline" disabled>
        <Spinner aria-hidden="true" />
        Loading
      </Button>
    </div>
  );
}
