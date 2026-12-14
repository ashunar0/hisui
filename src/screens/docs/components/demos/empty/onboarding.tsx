"use client";

import { FileText, Plus, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Empty } from "@/components/ui/empty";
import { Icon } from "@/components/ui/icon";

export default function EmptyOnboardingDemo() {
  return (
    <Empty.Root className="w-full">
      <Empty.Icon>
        <FileText />
      </Empty.Icon>
      <Empty.Title>Start your first document</Empty.Title>
      <Empty.Description>
        Create a blank doc or import an existing file from your drive.
      </Empty.Description>
      <Empty.Actions>
        <Button>
          <Icon><Plus /></Icon>
          New document
        </Button>
        <Button emphasis="outline">
          <Icon><Upload /></Icon>
          Import
        </Button>
      </Empty.Actions>
    </Empty.Root>
  );
}
