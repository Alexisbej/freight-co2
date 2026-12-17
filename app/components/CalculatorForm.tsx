import { useState } from "react";
import { Form, useNavigation } from "react-router";
import { MAX_WEIGHT_TONNES } from "~/lib/emissions";
import { CitySelect } from "./CitySelect";

type Props = {
  values: { from?: string; to?: string; weight?: string };
  errors?: Record<string, string>;
};

/**
 * GET form: the result lives in the URL, so every estimate is shareable,
 * server-rendered and works before JavaScript loads.
 */
export function CalculatorForm({ values, errors = {} }: Props) {
  const navigation = useNavigation();
  const busy = navigation.state !== "idle" && navigation.location?.pathname === "/";
  const [from, setFrom] = useState(values.from);
  const [to, setTo] = useState(values.to);

  return (
    <Form
      method="get"
      action="/"
      preventScrollReset
      className="grid gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:grid-cols-[1fr_auto_1fr_9rem_auto] md:items-start"
      aria-label="Freight emissions calculator"
    >
      <CitySelect id="from" name="from" label="Origin" value={from} onValueChange={setFrom} error={errors.from} />
      <button
        type="button"
        onClick={() => {
          setFrom(to);
          setTo(from);
        }}
        disabled={!from && !to}
        aria-label="Swap origin and destination"
        title="Swap origin and destination"
        className="grid size-11 place-items-center justify-self-center rounded-full border border-slate-300 bg-white text-slate-700 hover:border-brand-600 hover:text-brand-700 disabled:opacity-50 md:mt-6"
      >
        <svg aria-hidden viewBox="0 0 24 24" className="size-5 rotate-90 md:rotate-0" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
          <path d="M7 7h13l-4-4M17 17H4l4 4" />
        </svg>
      </button>
      <CitySelect id="to" name="to" label="Destination" value={to} onValueChange={setTo} error={errors.to} />
      <div className="flex flex-col gap-1">
        <label htmlFor="weight" className="text-sm font-medium text-slate-800">
          Weight (tonnes)
        </label>
        <input
          id="weight"
          name="weight"
          type="number"
          inputMode="decimal"
          min="0.1"
          max={MAX_WEIGHT_TONNES}
          step="0.1"
          required
          defaultValue={values.weight ?? "20"}
          aria-invalid={errors.weight ? true : undefined}
          aria-describedby={errors.weight ? "weight-error" : undefined}
          className="h-11 rounded-md border border-slate-300 bg-white px-3 aria-[invalid]:border-red-700"
        />
        {errors.weight && (
          <p id="weight-error" className="text-sm text-red-700">
            {errors.weight}
          </p>
        )}
      </div>
      <button
        type="submit"
        className="h-11 rounded-md bg-brand-700 px-5 font-medium text-white hover:bg-brand-800 disabled:opacity-70 md:mt-6"
        disabled={busy}
      >
        {busy ? "Calculating…" : "Compare modes"}
      </button>
    </Form>
  );
}
