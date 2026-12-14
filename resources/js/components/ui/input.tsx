import * as React from "react"

import { cn } from "@/lib/utils"

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        "border-input bg-card text-ink file:text-foreground placeholder:text-muted-foreground selection:bg-primary selection:text-primary-foreground flex h-9 w-full min-w-0 rounded-lg border px-3 py-1 text-base transition-[border-color,box-shadow,background-color] duration-150 ease-out outline-none file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-sm file:font-medium disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 md:text-sm",
        "focus-visible:border-brand-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary/45 focus-visible:ring-4 focus-visible:ring-primary/10",
        "aria-invalid:ring-4 aria-invalid:ring-destructive/15 aria-invalid:border-destructive",
        className
      )}
      {...props}
    />
  )
}

export { Input }
