"use client";

import { Pencil } from "lucide-react";
import { IconButton } from "@/components/ui/icon-button";
import { Table } from "@/components/ui/table";
import { VisuallyHidden } from "@/components/ui/visually-hidden";

export default function VisuallyHiddenUsageDemo() {
  return (
    <Table.Root size="sm">
      <Table.Header>
        <Table.Row>
          <Table.Head>部署</Table.Head>
          <Table.Head>
            <VisuallyHidden>操作</VisuallyHidden>
          </Table.Head>
        </Table.Row>
      </Table.Header>
      <Table.Body>
        <Table.Row>
          <Table.Cell>営業部</Table.Cell>
          <Table.Cell>
            <IconButton aria-label="営業部を編集" size="sm">
              <Pencil className="size-3.5" />
            </IconButton>
          </Table.Cell>
        </Table.Row>
      </Table.Body>
    </Table.Root>
  );
}
