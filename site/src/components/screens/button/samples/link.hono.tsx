import { Button } from "@hisui-ui/hono";

export default function LinkButton() {
  return (
    <Button asChild variant="outline">
      <a href="https://github.com/ashunar0/hisui">GitHub で表示</a>
    </Button>
  );
}
