import {
  createContext,
  useContext,
  useId,
  useMemo,
  useState,
  type ComponentProps,
  type ReactNode,
} from "react";
import { Tooltip as TooltipPrimitive } from "@base-ui/react/tooltip";
import { useLayerContainer } from "./layer";

export const TooltipProvider = TooltipPrimitive.Provider;

interface TooltipA11yState {
  id: string;
  open: boolean;
}

const TooltipA11yContext = createContext<TooltipA11yState | null>(null);

export function TooltipRoot<Payload = unknown>({
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  ...props
}: TooltipPrimitive.Root.Props<Payload>) {
  const id = useId();
  const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen);
  const open = openProp ?? uncontrolledOpen;
  const a11y = useMemo(() => ({ id, open }), [id, open]);

  return (
    <TooltipA11yContext.Provider value={a11y}>
      <TooltipPrimitive.Root<Payload>
        open={openProp}
        defaultOpen={defaultOpen}
        onOpenChange={(nextOpen, eventDetails) => {
          onOpenChange?.(nextOpen, eventDetails);
          if (!eventDetails.isCanceled && openProp === undefined) {
            setUncontrolledOpen(nextOpen);
          }
        }}
        {...props}
      />
    </TooltipA11yContext.Provider>
  );
}

type TriggerProps = Omit<ComponentProps<typeof TooltipPrimitive.Trigger>, "className"> & {
  className?: string;
};
export function TooltipTrigger({
  "aria-describedby": ariaDescribedBy,
  className = "",
  ...props
}: TriggerProps) {
  const a11y = useContext(TooltipA11yContext);
  const describedBy = a11y?.open
    ? [ariaDescribedBy, a11y.id].filter(Boolean).join(" ")
    : ariaDescribedBy;
  return (
    <TooltipPrimitive.Trigger aria-describedby={describedBy} className={className} {...props} />
  );
}

export interface TooltipPopupProps extends Omit<
  ComponentProps<typeof TooltipPrimitive.Popup>,
  "className" | "children"
> {
  children: ReactNode;
  className?: string;
  positionerProps?: Omit<ComponentProps<typeof TooltipPrimitive.Positioner>, "children">;
}

export function TooltipPopup({
  children,
  className = "",
  id,
  positionerProps,
  role = "tooltip",
  ...props
}: TooltipPopupProps) {
  const container = useLayerContainer("tooltip");
  const a11y = useContext(TooltipA11yContext);
  return (
    <TooltipPrimitive.Portal container={container}>
      <TooltipPrimitive.Positioner
        sideOffset={6}
        collisionPadding={8}
        {...positionerProps}
        className={`greyui-tooltip-positioner ${positionerProps?.className ?? ""}`.trim()}
      >
        <TooltipPrimitive.Popup
          id={id ?? a11y?.id}
          role={role}
          className={`greyui-tooltip ${className}`.trim()}
          {...props}
        >
          {children}
        </TooltipPrimitive.Popup>
      </TooltipPrimitive.Positioner>
    </TooltipPrimitive.Portal>
  );
}

export const Tooltip = {
  Provider: TooltipProvider,
  Root: TooltipRoot,
  Trigger: TooltipTrigger,
  Popup: TooltipPopup,
};
