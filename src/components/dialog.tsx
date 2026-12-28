import { createContext, useContext, type ComponentProps, type ReactNode } from "react";
import { Dialog as DialogPrimitive } from "@base-ui/react/dialog";
import { useLayerContainer } from "./layer";

// A portal covers the viewport; only modal dialogs should block outside clicks.
const DialogModalContext = createContext(true);

export function DialogRoot<Payload = unknown>({
  modal = true,
  ...props
}: DialogPrimitive.Root.Props<Payload>) {
  return (
    <DialogModalContext.Provider value={modal !== false}>
      <DialogPrimitive.Root<Payload> modal={modal} {...props} />
    </DialogModalContext.Provider>
  );
}

type TriggerProps = Omit<ComponentProps<typeof DialogPrimitive.Trigger>, "className"> & {
  className?: string;
};
export function DialogTrigger({ className = "", ...props }: TriggerProps) {
  return <DialogPrimitive.Trigger className={`greyui-button ${className}`.trim()} {...props} />;
}

type PopupProps = Omit<
  ComponentProps<typeof DialogPrimitive.Popup>,
  "className" | "children" | "title"
> & {
  className?: string;
  children?: ReactNode;
  title: ReactNode;
  description?: ReactNode;
};

export function DialogPopup({
  className = "",
  title,
  description,
  children,
  ...props
}: PopupProps) {
  const container = useLayerContainer("dialog");
  const modal = useContext(DialogModalContext);
  return (
    <DialogPrimitive.Portal container={container}>
      {modal ? <DialogPrimitive.Backdrop className="greyui-dialog-backdrop" /> : null}
      <DialogPrimitive.Viewport
        className="greyui-dialog-viewport"
        data-modal={modal ? "true" : "false"}
      >
        <DialogPrimitive.Popup
          data-greyui-component="dialog"
          className={`greyui-dialog ${className}`.trim()}
          {...props}
        >
          <div className="greyui-dialog-tabbar">
            <DialogPrimitive.Title className="greyui-dialog-title">{title}</DialogPrimitive.Title>
          </div>
          <div className="greyui-dialog-body">
            {description !== undefined ? (
              <DialogPrimitive.Description className="greyui-dialog-description">
                {description}
              </DialogPrimitive.Description>
            ) : null}
            {children}
          </div>
        </DialogPrimitive.Popup>
      </DialogPrimitive.Viewport>
    </DialogPrimitive.Portal>
  );
}

export const DialogClose = DialogPrimitive.Close;

export const Dialog = {
  Root: DialogRoot,
  Trigger: DialogTrigger,
  Popup: DialogPopup,
  Close: DialogClose,
};
