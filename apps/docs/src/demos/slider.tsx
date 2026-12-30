import * as stylex from "@stylexjs/stylex";
import { useState } from "react";

import { Slider, SliderLabel, SliderValue } from "@/components/ui/slider";
import { layout } from "@/lib/tokens.stylex";

const styles = stylex.create({
  stack: {
    display: "flex",
    flexDirection: "column",
    gap: layout.space5,
    maxWidth: 320,
  },
  status: { margin: 0 },
});

const dollars: Intl.NumberFormatOptions = {
  currency: "USD",
  maximumFractionDigits: 0,
  style: "currency",
};

export default function SliderDemo() {
  const [budget, setBudget] = useState(6);

  return (
    <div {...stylex.props(styles.stack)}>
      <Slider
        value={budget}
        onValueChange={setBudget}
        min={1}
        max={10}
        format={dollars}
        locale="en-US"
      >
        <SliderLabel>Budget per review</SliderLabel>
        <SliderValue />
      </Slider>
      <Slider
        defaultValue={[2, 8]}
        min={1}
        max={10}
        format={dollars}
        locale="en-US"
        thumbLabels={["Lowest price", "Highest price"]}
      >
        <SliderLabel>Price range</SliderLabel>
        <SliderValue />
      </Slider>
      <p role="status" {...stylex.props(styles.status)}>
        Up to ${budget} for each review
      </p>
    </div>
  );
}
