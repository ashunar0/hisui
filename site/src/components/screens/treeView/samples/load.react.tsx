import { TreeView } from "@hisui-ui/react";

const departments = [
  { label: "営業部", value: "sales", children: [] },
  { label: "経理部", value: "accounting", children: [] },
];

async function loadTeams(departmentId: string) {
  await new Promise((resolve) => setTimeout(resolve, 1000));
  return [
    { label: "第一課", value: `${departmentId}-1` },
    { label: "第二課", value: `${departmentId}-2` },
  ];
}

export default function Load() {
  return (
    <TreeView
      aria-label="部署"
      items={departments}
      loadChildren={(item) => loadTeams(item.value)}
    />
  );
}
