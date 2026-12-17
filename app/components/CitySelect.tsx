import { Select } from "radix-ui";
import { CITIES } from "~/lib/cities";

type Props = {
  id: string;
  name: string;
  label: string;
  value?: string;
  onValueChange: (value: string) => void;
  error?: string;
};

/** Accessible city picker (Radix Select) that still submits with a plain GET form. */
export function CitySelect({ id, name, label, value, onValueChange, error }: Props) {
  const errorId = `${id}-error`;
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="text-sm font-medium text-slate-800">
        {label}
      </label>
      <Select.Root name={name} value={value} onValueChange={onValueChange} required>
        <Select.Trigger
          id={id}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          className="inline-flex h-11 items-center justify-between gap-2 rounded-md border border-slate-300 bg-white px-3 text-left text-slate-900 data-[placeholder]:text-slate-500 aria-[invalid]:border-red-700"
        >
          <Select.Value placeholder="Select a city" />
          <Select.Icon aria-hidden className="text-slate-500">
            ▾
          </Select.Icon>
        </Select.Trigger>
        <Select.Portal>
          <Select.Content
            position="popper"
            sideOffset={4}
            className="z-50 max-h-72 min-w-[var(--radix-select-trigger-width)] overflow-hidden rounded-md border border-slate-200 bg-white shadow-lg"
          >
            <Select.Viewport className="p-1">
              {CITIES.map((c) => (
                <Select.Item
                  key={c.slug}
                  value={c.slug}
                  className="flex cursor-default items-center justify-between rounded px-3 py-2 text-sm outline-none data-[highlighted]:bg-brand-50 data-[highlighted]:text-brand-900"
                >
                  <Select.ItemText>{c.name}</Select.ItemText>
                  <span className="text-xs text-slate-500">{c.country}</span>
                </Select.Item>
              ))}
            </Select.Viewport>
          </Select.Content>
        </Select.Portal>
      </Select.Root>
      {error && (
        <p id={errorId} className="text-sm text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}
