import * as React from "react"
import { cva } from "class-variance-authority";

import { cn } from "@/lib/utils"

const badgeVariants = cva(
  "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
  {
    variants: {                      // <-- this wrapper was missing
      variant: {
        default: "bg-[#F2F0E8] text-[#3E3D39] border border-[#DDD9CE]",
        primary: "bg-[#FFF3E0] text-[#B73E00] border border-[#FFE0B2]",
        forest: "bg-[#EBF3ED] text-[#245436] border border-[#CFE2D4]",
        wine: "bg-[#F9ECEF] text-[#7A1F38] border border-[#F0D0D9]",
        sky: "bg-[#EAF3FA] text-[#1B527E] border border-[#CCE2F2]",
        dark: "bg-[#222222] text-[#FAFAFA] border border-[#333333]",
        amber: "bg-[#FEF7EC] text-[#9A5B00] border border-[#F9E2BA]",
        outline: "bg-transparent text-[#444] border border-[#CCC8BA]",
      },
      size: {
        sm: "text-[11px] px-2 py-0.5 rounded-full font-medium tracking-tight",
        md: "text-xs px-2.5 py-1 rounded-full font-medium tracking-tight",
        lg: "text-sm px-3 py-1.5 rounded-full font-medium",
      },
    },                               // <-- closes variants
    defaultVariants: {
      variant: "default",
      size: "sm",
    },
  }
)

function Badge({
  className,
  variant,
  size,
  ...props
}) {
  return (
    <div className={cn(badgeVariants({ variant,size }), className)} {...props} />
  )
}

export { Badge, badgeVariants }
