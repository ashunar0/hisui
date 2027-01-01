import { Button, VisuallyHidden } from "../../../../lib/library/ui";

export const VisuallyHiddenSample = () => (
  <div class="stack">
    <div>
      <Button emphasis="outline">
        編集<VisuallyHidden>（INV-0128）</VisuallyHidden>
      </Button>
    </div>
    <div class="note">「（INV-0128）」は画面に表示せず、読み上げだけに使います。</div>
  </div>
);
