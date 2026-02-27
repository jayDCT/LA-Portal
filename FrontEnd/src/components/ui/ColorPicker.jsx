import * as React from "react";
import { cn } from "@/lib/utils";

// simple wrapper around native color input
const ColorPicker = React.forwardRef(({ className, value, onChange, ...props }, ref) => {
  return (
    <input
      type="color"
      value={value}
      onChange={onChange}
      ref={ref}
      className={cn(
        "h-10 w-10 rounded-md border border-input p-0",
        className
      )}
      {...props}
    />
  );
});

ColorPicker.displayName = "ColorPicker";

export { ColorPicker };