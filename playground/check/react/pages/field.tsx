// Field の入力欄と、単体の入力欄。look は上下の見た目が同じになることを見る
import type { ReactNode } from "react";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

const looks: { emphasis?: "subtle"; flushed?: boolean; size?: "xs" | "sm" | "lg" }[] = [
  {}, { emphasis: "subtle" }, { flushed: true }, { size: "xs" }, { size: "sm" }, { size: "lg" }, { flushed: true, size: "lg" },
];
const state = { invalid: new URLSearchParams(location.search).has("invalid") };
const option = <option>a</option>;

const cases: Record<string, ReactNode> = {
  look: looks.map((look, index) => (
    <div key={index} data-row={JSON.stringify(look)}>
      <Field.Root {...state}><Field.Input {...look} /></Field.Root>
      <Input {...state} {...look} />
      <Field.Root {...state}><Field.Textarea {...look} /></Field.Root>
      <Textarea {...state} {...look} />
      <Field.Root {...state}><Field.Select {...look}>{option}</Field.Select></Field.Root>
    </div>
  )),
};
export default function Page({ name }: { name: string }) {
  return cases[name];
}
