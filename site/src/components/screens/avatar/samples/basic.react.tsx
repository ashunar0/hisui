import { Avatar } from "@hisui-ui/react";

const image =
  "data:image/svg+xml," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><path fill="#7aa89a" d="M0 0h40v40H0z"/><circle cx="20" cy="15" r="7" fill="#fff"/><path fill="#fff" d="M6 40a14 14 0 0 1 28 0z"/></svg>',
  );

export default function Basic() {
  return (
    <>
      <Avatar name="経理担当" aria-label="経理担当" src={image} />
      <Avatar name="総務担当" aria-label="総務担当" />
    </>
  );
}
