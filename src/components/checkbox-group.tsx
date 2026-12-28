import type { ComponentProps } from "react";
import { CheckboxGroup as CheckboxGroupPrimitive } from "@base-ui/react/checkbox-group";
import { useFieldsetDisabled } from "../fieldset-context";

type PrimitiveProps = Omit<ComponentProps<typeof CheckboxGroupPrimitive>, "className">;

export interface CheckboxGroupProps extends PrimitiveProps {
  className?: string;
  orientation?: "horizontal" | "vertical";
}

export function CheckboxGroup({
  className = "",
  disabled = false,
  orientation = "vertical",
  ...props
}: CheckboxGroupProps) {
  const fieldsetDisabled = useFieldsetDisabled();
  const resolvedDisabled = fieldsetDisabled || disabled;

  return (
    <CheckboxGroupPrimitive
      data-greyui-component="checkbox-group"
      data-orientation={orientation}
      className={`greyui-checkbox-group ${className}`.trim()}
      disabled={resolvedDisabled}
      {...props}
    />
  );
}
