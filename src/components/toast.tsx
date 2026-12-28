import { createContext, useContext, type ComponentProps } from "react";
import { Toast as ToastPrimitive } from "@base-ui/react/toast";
import { useLayerContainer } from "./layer";

type WithClassName<T> = Omit<T, "className"> & { className?: string };

const DEFAULT_TOAST_LIMIT = 3;
const ToastLimitContext = createContext(DEFAULT_TOAST_LIMIT);

export function ToastProvider({
  limit = DEFAULT_TOAST_LIMIT,
  children,
  ...props
}: ComponentProps<typeof ToastPrimitive.Provider>) {
  return (
    <ToastLimitContext.Provider value={limit}>
      <ToastPrimitive.Provider limit={limit} {...props}>
        {children}
      </ToastPrimitive.Provider>
    </ToastLimitContext.Provider>
  );
}

export const useToastManager = ToastPrimitive.useToastManager;
export const createToastManager = ToastPrimitive.createToastManager;

export function ToastRoot({
  className = "",
  ...props
}: WithClassName<ComponentProps<typeof ToastPrimitive.Root>>) {
  return (
    <ToastPrimitive.Root
      data-greyui-component="toast"
      className={`greyui-toast ${className}`.trim()}
      {...props}
    />
  );
}

export function ToastContent({
  className = "",
  ...props
}: WithClassName<ComponentProps<typeof ToastPrimitive.Content>>) {
  return (
    <ToastPrimitive.Content className={`greyui-toast-content ${className}`.trim()} {...props} />
  );
}

export function ToastTitle({
  className = "",
  ...props
}: WithClassName<ComponentProps<typeof ToastPrimitive.Title>>) {
  return <ToastPrimitive.Title className={`greyui-toast-title ${className}`.trim()} {...props} />;
}

export function ToastDescription({
  className = "",
  ...props
}: WithClassName<ComponentProps<typeof ToastPrimitive.Description>>) {
  return (
    <ToastPrimitive.Description
      className={`greyui-toast-description ${className}`.trim()}
      {...props}
    />
  );
}

export function ToastClose({
  className = "",
  ...props
}: WithClassName<ComponentProps<typeof ToastPrimitive.Close>>) {
  return <ToastPrimitive.Close className={`greyui-toast-close ${className}`.trim()} {...props} />;
}

export function ToastToaster() {
  const { toasts } = ToastPrimitive.useToastManager();
  const limit = useContext(ToastLimitContext);
  const container = useLayerContainer("toast");

  return (
    <ToastPrimitive.Portal container={container}>
      <ToastPrimitive.Viewport className="greyui-toast-viewport">
        {/* Base UI frees a slot as soon as a toast starts closing; keep queued toasts limited until removal. */}
        {toasts.map((toast, index) => (
          <ToastRoot
            key={toast.id}
            toast={index >= limit && !toast.limited ? { ...toast, limited: true } : toast}
          >
            <ToastContent>
              <div className="greyui-toast-text">
                <ToastTitle />
                <ToastDescription />
                {toast.actionProps ? (
                  <ToastPrimitive.Action
                    className="greyui-button greyui-toast-action"
                    data-size="sm"
                  />
                ) : null}
              </div>
              {/* This stack stays expanded, so its close controls are always visible. */}
              <ToastClose aria-label="Dismiss" aria-hidden={false}>
                ×
              </ToastClose>
            </ToastContent>
          </ToastRoot>
        ))}
      </ToastPrimitive.Viewport>
    </ToastPrimitive.Portal>
  );
}

export const Toast = {
  Provider: ToastProvider,
  Toaster: ToastToaster,
  Root: ToastRoot,
  Content: ToastContent,
  Title: ToastTitle,
  Description: ToastDescription,
  Close: ToastClose,
  useToastManager,
  createToastManager,
};
