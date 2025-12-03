import { cn } from "@/lib/utils";
import React from "react";

export default function Container({
  ...props
}: React.HTMLProps<HTMLDivElement>) {
  return (
    <div
      {...props}
      className={cn(
        "w-full bg-white border rounded-xl flex py-4 my-2 shadow-sm",
        props.className
      )}
    />
  );
}
