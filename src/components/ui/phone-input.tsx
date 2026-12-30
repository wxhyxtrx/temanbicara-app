"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { nationalPhone } from "@/lib/validations/phone"

export interface PhoneInputProps
  extends Omit<React.ComponentProps<"input">, "onChange" | "value"> {
  value?: string
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void
}

/** Isian nomor WhatsApp Indonesia. Nilai yang dikirim ke onChange selalu berbentuk +628xx. */
const PhoneInput = React.forwardRef<HTMLInputElement, PhoneInputProps>(
  ({ className, value, onChange, disabled, placeholder, id, ...props }, ref) => {
    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const national = nationalPhone(e.target.value)
      const target = { value: national ? `+62${national}` : "", name: props.name, id }
      onChange?.({ ...e, target, currentTarget: target } as React.ChangeEvent<HTMLInputElement>)
    }

    return (
      <div
        className={cn(
          "border-input dark:bg-input/30 relative flex h-9 w-full min-w-0 items-center rounded-md border bg-transparent text-base shadow-xs transition-[color,box-shadow] md:text-sm",
          "focus-within:border-primary focus-within:ring-primary/30 focus-within:ring-[3px]",
          "aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive",
          "hover:border-primary/50 transition-all duration-200",
          disabled && "pointer-events-none opacity-50 cursor-not-allowed",
          className
        )}
      >
        <span className="flex h-full items-center border-r border-inherit px-3 text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 shrink-0 select-none">
          +62
        </span>
        <input
          ref={ref}
          id={id}
          type="tel"
          inputMode="numeric"
          value={nationalPhone(value)}
          onChange={handleChange}
          placeholder={placeholder || "812 3456 7890"}
          disabled={disabled}
          className="flex-1 h-full w-full min-w-0 bg-transparent px-3 py-1 text-inherit shadow-none outline-none border-0 placeholder:text-foreground/40 disabled:cursor-not-allowed rounded-r-[inherit]"
          {...props}
        />
      </div>
    )
  }
)

PhoneInput.displayName = "PhoneInput"

export { PhoneInput }
