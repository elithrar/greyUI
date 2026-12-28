import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  Autocomplete,
  Combobox,
  DatePicker,
  Dialog,
  Empty,
  Fieldset,
  Menu,
  NumberField,
  RadioGroup,
  Select,
  Slider,
  Switch,
  Toast,
  ToggleGroup,
  Tooltip,
  type SelectProps,
  type SwitchProps,
} from "../src";

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe("component API regressions", () => {
  it("renders Empty children and preserves the explicit contents slot", () => {
    const { rerender } = render(<Empty title="Nothing here">Create a file</Empty>);
    expect(screen.getByText("Create a file").closest(".greyui-empty-contents")).not.toBeNull();
    rerender(
      <Empty title="Nothing here" contents="Open a file">
        Create a file
      </Empty>,
    );
    expect(screen.getByText("Open a file")).not.toBeNull();
    expect(screen.queryByText("Create a file")).toBeNull();
  });

  it("disables Switch interaction and labels inside nested disabled fieldsets", () => {
    const onCheckedChange = vi.fn<NonNullable<SwitchProps["onCheckedChange"]>>();
    const { rerender } = render(
      <Fieldset.Root disabled>
        <Fieldset.Root disabled={false}>
          <Switch label="Autosave" disabled={false} onCheckedChange={onCheckedChange} />
        </Fieldset.Root>
      </Fieldset.Root>,
    );
    const control = screen.getByRole("switch", { name: "Autosave" });
    fireEvent.click(control);
    fireEvent.keyDown(control, { key: " " });
    expect(onCheckedChange).not.toHaveBeenCalled();
    expect(control.hasAttribute("data-disabled")).toBe(true);
    expect(control.closest("label")?.hasAttribute("data-disabled")).toBe(true);
    rerender(<Switch label="Autosave" onCheckedChange={onCheckedChange} />);
    fireEvent.click(screen.getByRole("switch", { name: "Autosave" }));
    expect(onCheckedChange).toHaveBeenCalledWith(true, expect.anything());
  });

  it("propagates disabled Fieldset state to composite controls", () => {
    const onRadioChange = vi.fn<(value: string) => void>();
    const onSliderChange = vi.fn<(value: number) => void>();
    const onToggleChange = vi.fn<(value: string[]) => void>();
    const { container } = render(
      <Fieldset.Root disabled>
        <RadioGroup
          aria-label="Sync mode"
          defaultValue="auto"
          onValueChange={onRadioChange}
          options={[
            { value: "auto", label: "Auto" },
            { value: "manual", label: "Manual" },
          ]}
        />
        <Select
          aria-label="Theme"
          options={[{ value: "beos", label: "BeOS" }]}
          defaultValue="beos"
        />
        <Combobox.Root items={["BeOS"]}>
          <Combobox.InputGroup>
            <Combobox.Input aria-label="Theme search" />
            <Combobox.Trigger />
          </Combobox.InputGroup>
        </Combobox.Root>
        <Autocomplete.Root items={["BeOS"]}>
          <Autocomplete.InputGroup>
            <Autocomplete.Input aria-label="OS suggestion" />
          </Autocomplete.InputGroup>
        </Autocomplete.Root>
        <Slider.Root defaultValue={40} onValueChange={onSliderChange}>
          <Slider.Label>Volume</Slider.Label>
          <Slider.Control>
            <Slider.Track>
              <Slider.Indicator />
              <Slider.Thumb aria-label="Volume" />
            </Slider.Track>
          </Slider.Control>
        </Slider.Root>
        <NumberField.Root defaultValue={10}>
          <NumberField.Group>
            <NumberField.Input aria-label="Retries" />
            <NumberField.Increment />
            <NumberField.Decrement />
          </NumberField.Group>
        </NumberField.Root>
        <DatePicker label="Release date" name="releaseDate" />
        <ToggleGroup.Root defaultValue={["grid"]} onValueChange={onToggleChange}>
          <ToggleGroup.Item value="grid">Grid</ToggleGroup.Item>
          <ToggleGroup.Item value="snap">Snap</ToggleGroup.Item>
        </ToggleGroup.Root>
      </Fieldset.Root>,
    );

    const manualRadio = screen.getByRole("radio", { name: "Manual" });
    fireEvent.click(manualRadio);
    expect(onRadioChange).not.toHaveBeenCalled();
    expect(manualRadio.hasAttribute("data-disabled")).toBe(true);
    expect(manualRadio.closest("label")?.hasAttribute("data-disabled")).toBe(true);

    expect(screen.getByRole("combobox", { name: "Theme" }).hasAttribute("data-disabled")).toBe(
      true,
    );
    expect(
      screen.getByRole("combobox", { name: "Theme search" }).hasAttribute("data-disabled"),
    ).toBe(true);
    expect(
      screen.getByRole("combobox", { name: "OS suggestion" }).hasAttribute("data-disabled"),
    ).toBe(true);
    expect(container.querySelector(".greyui-slider")?.hasAttribute("data-disabled")).toBe(true);
    expect(container.querySelector(".greyui-number-field")?.hasAttribute("data-disabled")).toBe(
      true,
    );
    const dateTrigger = screen.getByRole("button", { name: /Release date/ });
    expect(dateTrigger.hasAttribute("disabled")).toBe(true);
    expect(container.querySelector<HTMLInputElement>('input[name="releaseDate"]')?.disabled).toBe(
      true,
    );
    fireEvent.click(screen.getByRole("button", { name: "Snap" }));
    expect(onToggleChange).not.toHaveBeenCalled();
  });

  it("keeps menu choice indicators mounted by default when unchecked", () => {
    render(
      <Menu.Root defaultOpen>
        <Menu.Trigger>View</Menu.Trigger>
        <Menu.Popup>
          <Menu.CheckboxItem checked={false}>
            <Menu.CheckboxItemIndicator />
            Toolbar
          </Menu.CheckboxItem>
          <Menu.RadioGroup value="icons">
            <Menu.RadioItem value="icons">
              <Menu.RadioItemIndicator />
              Icons
            </Menu.RadioItem>
            <Menu.RadioItem value="list">
              <Menu.RadioItemIndicator />
              List
            </Menu.RadioItem>
          </Menu.RadioGroup>
        </Menu.Popup>
      </Menu.Root>,
    );

    const checkboxItem = screen.getByRole("menuitemcheckbox", { name: "Toolbar" });
    expect(checkboxItem.querySelector(".greyui-menu-checkbox-indicator")).not.toBeNull();
    const uncheckedRadio = screen.getByRole("menuitemradio", { name: "List" });
    expect(uncheckedRadio.querySelector(".greyui-menu-radio-indicator")).not.toBeNull();
  });

  it("marks non-modal dialogs without a backdrop and preserves modal dialogs", () => {
    const { rerender } = render(
      <Dialog.Root defaultOpen modal={false}>
        <Dialog.Popup title="Inspector">Body</Dialog.Popup>
      </Dialog.Root>,
    );
    expect(document.querySelector(".greyui-dialog-backdrop")).toBeNull();
    expect(document.querySelector(".greyui-dialog-viewport")?.getAttribute("data-modal")).toBe(
      "false",
    );

    rerender(
      <Dialog.Root defaultOpen modal>
        <Dialog.Popup title="Inspector">Body</Dialog.Popup>
      </Dialog.Root>,
    );
    expect(document.querySelector(".greyui-dialog-backdrop")).not.toBeNull();
    expect(document.querySelector(".greyui-dialog-viewport")?.getAttribute("data-modal")).toBe(
      "true",
    );
  });

  it("links Tooltip with role='tooltip' and aria-describedby only while open, preserving trigger descriptions", () => {
    const { rerender } = render(
      <Tooltip.Provider>
        <Tooltip.Root open={false}>
          <Tooltip.Trigger aria-describedby="existing-hint">Save</Tooltip.Trigger>
          <Tooltip.Popup>Save document</Tooltip.Popup>
        </Tooltip.Root>
      </Tooltip.Provider>,
    );

    const trigger = screen.getByRole("button", { name: "Save" });
    expect(trigger.getAttribute("aria-describedby")).toBe("existing-hint");

    rerender(
      <Tooltip.Provider>
        <Tooltip.Root open>
          <Tooltip.Trigger aria-describedby="existing-hint">Save</Tooltip.Trigger>
          <Tooltip.Popup>Save document</Tooltip.Popup>
        </Tooltip.Root>
      </Tooltip.Provider>,
    );

    const tooltip = screen.getByRole("tooltip");
    expect(tooltip.textContent).toBe("Save document");
    expect(tooltip.id).not.toBe("");
    expect(trigger.getAttribute("aria-describedby")).toBe(`existing-hint ${tooltip.id}`);

    rerender(
      <Tooltip.Provider>
        <Tooltip.Root open={false}>
          <Tooltip.Trigger aria-describedby="existing-hint">Save</Tooltip.Trigger>
          <Tooltip.Popup>Save document</Tooltip.Popup>
        </Tooltip.Root>
      </Tooltip.Provider>,
    );
    expect(trigger.getAttribute("aria-describedby")).toBe("existing-hint");
  });

  it("exposes Toast dismiss button and action button in expanded stacks and enforces toast limit", () => {
    const onUndo = vi.fn<() => void>();
    function Trigger() {
      const { add } = Toast.useToastManager();
      return (
        <button
          type="button"
          onClick={() =>
            add({
              title: "Saved",
              description: "Changes written",
              actionProps: { children: "Undo", onClick: onUndo },
            })
          }
        >
          Add toast
        </button>
      );
    }

    render(
      <Toast.Provider limit={1} timeout={0}>
        <Trigger />
        <Toast.Toaster />
      </Toast.Provider>,
    );

    const addButton = screen.getByRole("button", { name: "Add toast" });
    fireEvent.click(addButton);
    fireEvent.click(addButton);

    const dismissButtons = screen.getAllByRole("button", { name: "Dismiss" });
    expect(dismissButtons.length).toBeGreaterThanOrEqual(1);
    expect(dismissButtons[0]?.getAttribute("aria-hidden")).toBe("false");

    const undoButtons = screen.getAllByRole("button", { name: "Undo" });
    fireEvent.click(undoButtons[0]!);
    expect(onUndo).toHaveBeenCalledTimes(1);

    const toasts = document.querySelectorAll(".greyui-toast");
    expect(toasts.length).toBe(2);
    expect(toasts[0]?.hasAttribute("data-limited")).toBe(false);
    expect(toasts[1]?.hasAttribute("data-limited")).toBe(true);
  });

  it("uses the local calendar date for DatePicker today, forwards form, and flips RTL arrows", () => {
    const { container, rerender } = render(
      <DatePicker
        label="Release date"
        name="releaseDate"
        form="external-form"
        value="2026-09-05"
      />,
    );
    const hidden = container.querySelector<HTMLInputElement>('input[name="releaseDate"]');
    expect(hidden?.getAttribute("form")).toBe("external-form");

    fireEvent.click(screen.getByRole("button", { name: /Release date/ }));
    const day5 = screen.getByRole("gridcell", { name: /September 5, 2026|Sep 5, 2026/ });
    expect(day5.getAttribute("tabindex")).toBe("0");

    // Controlled update while open moves focus to the new date.
    rerender(
      <DatePicker
        label="Release date"
        name="releaseDate"
        form="external-form"
        value="2026-09-12"
      />,
    );
    const day12 = screen.getByRole("gridcell", { name: /September 12, 2026|Sep 12, 2026/ });
    expect(day12.getAttribute("tabindex")).toBe("0");

    // RTL reverses ArrowRight / ArrowLeft.
    rerender(
      <DatePicker
        dir="rtl"
        label="Release date"
        name="releaseDate"
        form="external-form"
        value="2026-09-12"
      />,
    );
    fireEvent.keyDown(day12, { key: "ArrowRight" });
    const day11 = screen.getByRole("gridcell", { name: /September 11, 2026|Sep 11, 2026/ });
    expect(day11.getAttribute("tabindex")).toBe("0");
  });

  it("returns string arrays for multiple Select and submits each selected value", () => {
    const onValueChange = vi.fn<NonNullable<SelectProps<true>["onValueChange"]>>();
    const { container } = render(
      <form>
        <Select
          aria-label="Themes"
          name="themes"
          multiple
          defaultOpen
          defaultValue={["beos"]}
          onValueChange={onValueChange}
          options={[
            { value: "beos", label: "BeOS" },
            { value: "haiku", label: "Haiku" },
          ]}
        />
      </form>,
    );
    const option = screen.getByRole("option", { name: "Haiku" });
    fireEvent.pointerDown(option, { pointerType: "mouse", button: 0 });
    fireEvent.click(option);
    expect(onValueChange).toHaveBeenCalledWith(["beos", "haiku"], expect.anything());
    const form = container.querySelector("form");
    if (!form) throw new Error("Expected form");
    expect(new FormData(form).getAll("themes")).toEqual(["beos", "haiku"]);
  });
});
