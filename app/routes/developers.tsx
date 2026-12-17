import { useState } from "react";
import { useFetcher } from "react-router";
import { Tabs } from "radix-ui";
import type { Route } from "./+types/developers";
import { SITE_NAME, siteOrigin } from "~/lib/site";

export function loader({ request }: Route.LoaderArgs) {
  return { origin: siteOrigin(request) };
}

export function meta({ loaderData }: Route.MetaArgs) {
  return [
    { title: `Freight emissions API · ${SITE_NAME}` },
    {
      name: "description",
      content: "A REST endpoint that returns the CO₂e of a freight shipment for road, rail and air. Try it in the browser, copy a snippet in curl, JavaScript or Python.",
    },
    { tagName: "link", rel: "canonical", href: `${loaderData.origin}/developers` },
  ];
}

const PLANS = [
  { name: "Free", requests: "1,000 / month", rate: "5 / second", support: "Community" },
  { name: "Pro", requests: "100,000 / month", rate: "50 / second", support: "Email, 1 business day" },
  { name: "Enterprise", requests: "Custom", rate: "Custom", support: "Dedicated engineer" },
];

const PARAMS = [
  { name: "from", type: "string", desc: "Origin city slug, e.g. paris" },
  { name: "to", type: "string", desc: "Destination city slug, e.g. lyon" },
  { name: "weight", type: "number", desc: "Shipment weight in tonnes, 0 < weight ≤ 1000" },
];

export default function Developers({ loaderData }: Route.ComponentProps) {
  const { origin } = loaderData;
  const [query, setQuery] = useState("from=paris&to=lyon&weight=20");
  const fetcher = useFetcher();
  const endpoint = `${origin}/api/v1/emissions`;
  const url = `${endpoint}?${query}`;

  const snippets = {
    curl: `curl "${url}"`,
    javascript: `const res = await fetch("${url}");\nif (!res.ok) throw new Error((await res.json()).error.message);\nconst estimate = await res.json();\nconsole.log(estimate.results[0]); // cleanest mode first`,
    python: `import requests\n\nres = requests.get("${endpoint}", params={"from": "paris", "to": "lyon", "weight": 20})\nres.raise_for_status()\nprint(res.json()["results"][0])  # cleanest mode first`,
  };

  return (
    <>
      <h1 className="text-3xl font-bold tracking-tight">Freight emissions API</h1>
      <p className="mt-2 max-w-2xl text-slate-700">
        One GET request returns the CO₂e of a shipment for every transport mode, sorted cleanest first.
        Your first call takes under a minute: no SDK, plain JSON.
      </p>

      <section aria-labelledby="try" className="mt-8 rounded-xl border border-slate-200 bg-white p-5">
        <h2 id="try" className="text-lg font-semibold">
          Try it
        </h2>
        <fetcher.Form
          method="get"
          action="/api/v1/emissions"
          className="mt-3 flex flex-col gap-2 sm:flex-row"
          onSubmit={(e) => {
            e.preventDefault();
            fetcher.load(`/api/v1/emissions?${query}`);
          }}
        >
          <label htmlFor="query" className="sr-only">
            Query string
          </label>
          <div className="flex flex-1 items-center rounded-md border border-slate-300 font-mono text-sm">
            <span className="pl-3 text-slate-600">GET /api/v1/emissions?</span>
            <input
              id="query"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="h-10 flex-1 bg-transparent pr-3 outline-none"
              spellCheck={false}
            />
          </div>
          <button
            type="submit"
            className="h-10 rounded-md bg-brand-700 px-4 font-medium text-white hover:bg-brand-800"
          >
            {fetcher.state === "loading" ? "Sending…" : "Send request"}
          </button>
        </fetcher.Form>
        {fetcher.data !== undefined && (
          <pre
            tabIndex={0}
            aria-label="API response"
            aria-live="polite"
            className="mt-3 max-h-80 overflow-auto rounded-md bg-slate-900 p-4 text-xs text-slate-100"
          >
            {JSON.stringify(fetcher.data, null, 2)}
          </pre>
        )}
      </section>

      <section aria-labelledby="snippets" className="mt-8">
        <h2 id="snippets" className="text-lg font-semibold">
          Copy a snippet
        </h2>
        <Tabs.Root defaultValue="curl" className="mt-3">
          <Tabs.List aria-label="Language" className="flex gap-1 border-b border-slate-200">
            {Object.keys(snippets).map((lang) => (
              <Tabs.Trigger
                key={lang}
                value={lang}
                className="rounded-t-md px-3 py-2 text-sm text-slate-700 data-[state=active]:border-b-2 data-[state=active]:border-brand-700 data-[state=active]:font-medium data-[state=active]:text-brand-800"
              >
                {lang === "javascript" ? "JavaScript" : lang === "python" ? "Python" : "curl"}
              </Tabs.Trigger>
            ))}
          </Tabs.List>
          {Object.entries(snippets).map(([lang, code]) => (
            <Tabs.Content key={lang} value={lang} className="relative">
              <pre tabIndex={0} aria-label={`${lang} example`} className="overflow-auto rounded-b-md bg-slate-900 p-4 text-xs text-slate-100">
                <code>{code}</code>
              </pre>
              <CopyButton text={code} />
            </Tabs.Content>
          ))}
        </Tabs.Root>
      </section>

      <section aria-labelledby="params" className="mt-8">
        <h2 id="params" className="text-lg font-semibold">
          Parameters
        </h2>
        <table className="mt-3 w-full overflow-hidden rounded-xl border border-slate-200 bg-white text-left text-sm">
          <thead className="bg-slate-50 text-slate-700">
            <tr>
              <th scope="col" className="px-4 py-2 font-medium">Name</th>
              <th scope="col" className="px-4 py-2 font-medium">Type</th>
              <th scope="col" className="px-4 py-2 font-medium">Description</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {PARAMS.map((p) => (
              <tr key={p.name}>
                <th scope="row" className="px-4 py-2 font-mono font-normal">{p.name}</th>
                <td className="px-4 py-2">{p.type}</td>
                <td className="px-4 py-2">{p.desc}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="mt-2 text-sm text-slate-700">
          Invalid input returns <code className="font-mono">400</code> with an{" "}
          <code className="font-mono">error.fields</code> object naming each bad parameter.
        </p>
      </section>

      <section aria-labelledby="plans" className="mt-8">
        <h2 id="plans" className="text-lg font-semibold">
          Plans and limits
        </h2>
        <p className="mt-1 text-sm text-slate-700">
          Illustrative plans. This demo endpoint is open and needs no key.
        </p>
        <div className="mt-3 grid gap-4 sm:grid-cols-3">
          {PLANS.map((p) => (
            <div key={p.name} className="rounded-xl border border-slate-200 bg-white p-4">
              <h3 className="font-semibold">{p.name}</h3>
              <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-sm">
                <dt className="text-slate-600">Requests</dt>
                <dd>{p.requests}</dd>
                <dt className="text-slate-600">Rate limit</dt>
                <dd>{p.rate}</dd>
                <dt className="text-slate-600">Support</dt>
                <dd>{p.support}</dd>
              </dl>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        await navigator.clipboard.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 1500);
      }}
      className="absolute top-2 right-2 rounded bg-slate-700 px-2 py-1 text-xs text-white hover:bg-slate-600"
    >
      <span aria-live="polite">{copied ? "Copied" : "Copy"}</span>
    </button>
  );
}
