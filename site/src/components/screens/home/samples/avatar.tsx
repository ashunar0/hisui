import { Avatar, type AvatarSize } from "../../../../lib/library/ui";

const sizes: AvatarSize[] = ["xs", "sm", "md", "lg", "xl", "2xl"];
const photo = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 90 90"><path fill="#7a9cc6" d="M0 0h90v90H0z"/><circle cx="45" cy="38" r="18" fill="#fff"/><circle cx="45" cy="92" r="32" fill="#fff"/></svg>',
)}`;

export const AvatarSample = () => (
  <div class="stack">
    <div class="row">
      {sizes.map((size) => (
        <Avatar key={size} size={size} name="山田 太郎" />
      ))}
    </div>
    <div class="row">
      {sizes.map((size) => (
        <Avatar key={size} size={size} name="山田 太郎" src={photo} />
      ))}
    </div>
  </div>
);
