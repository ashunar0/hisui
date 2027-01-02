/** 文の中の `…` を、コードの書体で表示する */
export const InlineCode = ({ text }: { text: string }) => (
  <>{text.split("`").map((part, index) => (index % 2 ? <code key={index}>{part}</code> : part))}</>
);
