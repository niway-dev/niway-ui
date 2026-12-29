import { FolderIcon } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";

export default function EmptyDemo() {
  const [projects, setProjects] = useState(0);

  return (
    <Empty>
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <FolderIcon size={16} aria-hidden="true" />
        </EmptyMedia>
        <EmptyTitle>{projects === 0 ? "No projects yet" : `${projects} created`}</EmptyTitle>
        <EmptyDescription>Projects you create show up here.</EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button onClick={() => setProjects((count) => count + 1)}>Create project</Button>
      </EmptyContent>
    </Empty>
  );
}
