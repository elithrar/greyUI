import type { ComponentProps, ReactNode } from "react";
import { Radio } from "@base-ui/react/radio";
import { RadioGroup as RadioGroupPrimitive } from "@base-ui/react/radio-group";
import { useFieldsetDisabled } from "../fieldset-context";

export interface RadioOption {
  value: string;
  label: ReactNode;
  disabled?: boolean;
}

type PrimitiveProps = Omit<
  ComponentProps<typeof RadioGroupPrimitive<string>>,
  "className" | "children"
>;

export interface RadioGroupProps extends PrimitiveProps {
  className?: string;
  options: readonly RadioOption[];
}

export function RadioGroup({
  className = "",
  disabled = false,
  options,
  ...props
}: RadioGroupProps) {
  const fieldsetDisabled = useFieldsetDisabled();
  const resolvedDisabled = fieldsetDisabled || disabled;

  return (
    <RadioGroupPrimitive
      data-greyui-component="radio-group"
      className={`greyui-radio-group ${className}`.trim()}
      disabled={resolvedDisabled}
      {...props}
    >
      {options.map((option) => {
        const optionDisabled = resolvedDisabled || option.disabled === true;
        return (
          <label
            className="greyui-control-label"
            data-disabled={optionDisabled ? "" : undefined}
            key={option.value}
          >
            <Radio.Root className="greyui-radio" value={option.value} disabled={optionDisabled}>
              <Radio.Indicator className="greyui-radio-indicator" />
            </Radio.Root>
            <span>{option.label}</span>
          </label>
        );
      })}
    </RadioGroupPrimitive>
  );
}
