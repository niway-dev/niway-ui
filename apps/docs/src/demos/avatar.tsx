import * as stylex from "@stylexjs/stylex";

import {
  Avatar,
  AvatarBadge,
  AvatarFallback,
  AvatarGroup,
  AvatarGroupCount,
  AvatarImage,
} from "@/components/ui/avatar";
import { layout } from "@/lib/tokens.stylex";

const styles = stylex.create({
  row: { alignItems: "center", display: "flex", flexWrap: "wrap", gap: layout.space4 },
});

// An inline picture, so the demo needs no image file.
const portrait =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 40 40'%3E%3Crect width='40' height='40' fill='%232563eb'/%3E%3Ccircle cx='20' cy='15' r='7' fill='white'/%3E%3Ccircle cx='20' cy='40' r='14' fill='white'/%3E%3C/svg%3E";

export default function AvatarDemo() {
  return (
    <div {...stylex.props(styles.row)}>
      <Avatar size="sm">
        <AvatarFallback>SM</AvatarFallback>
      </Avatar>
      <Avatar>
        <AvatarImage src={portrait} alt="Grace Hopper" />
        <AvatarFallback>GH</AvatarFallback>
      </Avatar>
      <Avatar size="lg">
        <AvatarFallback>AL</AvatarFallback>
        <AvatarBadge role="img" aria-label="Online" />
      </Avatar>
      <AvatarGroup>
        <Avatar>
          <AvatarFallback>AT</AvatarFallback>
        </Avatar>
        <Avatar>
          <AvatarFallback>KT</AvatarFallback>
        </Avatar>
        <Avatar>
          <AvatarFallback>DR</AvatarFallback>
        </Avatar>
        <AvatarGroupCount>+3</AvatarGroupCount>
      </AvatarGroup>
    </div>
  );
}
