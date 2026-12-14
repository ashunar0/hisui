import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Stack } from "@/components/ui/stack";

export function SignUp() {
  return (
    <div className="flex min-h-svh items-center justify-center bg-canvas px-4">
      <Card.Root className="w-full max-w-sm">
      <Card.Header>
        <Card.Title>Sign up</Card.Title>
        <Card.Description>
          Fill in the form below to create an account
        </Card.Description>
      </Card.Header>
      <Card.Body>
        <Stack className="w-full">
          <Field.Root>
            <Field.Label>First Name</Field.Label>
            <Input />
          </Field.Root>
          <Field.Root>
            <Field.Label>Last Name</Field.Label>
            <Input />
          </Field.Root>
        </Stack>
      </Card.Body>
      <Card.Footer className="justify-end gap-2">
        <Button emphasis="outline">Cancel</Button>
        <Button emphasis="solid">Sign in</Button>
      </Card.Footer>
      </Card.Root>
    </div>
  );
}
