import {
  isRouteErrorResponse,
  Links,
  Meta,
  NavLink,
  Outlet,
  Scripts,
  ScrollRestoration,
} from "react-router";

import type { Route } from "./+types/root";
import "./app.css";
import { SITE_NAME } from "./lib/site";

export const links: Route.LinksFunction = () => [
  { rel: "icon", href: "/favicon.ico" },
];

const NAV = [
  { to: "/", label: "Calculator" },
  { to: "/lanes", label: "Lanes" },
  { to: "/developers", label: "API" },
];

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="theme-color" content="#047857" />
        <Meta />
        <Links />
      </head>
      <body className="min-h-screen flex flex-col">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded focus:bg-white focus:px-3 focus:py-2 focus:shadow"
        >
          Skip to content
        </a>
        <header className="border-b border-slate-200 bg-white">
          <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 py-3">
            <a href="/" className="whitespace-nowrap font-semibold text-brand-800 text-lg">
              {SITE_NAME}
            </a>
            <nav aria-label="Main">
              <ul className="flex gap-1 text-sm">
                {NAV.map((item) => (
                  <li key={item.to}>
                    <NavLink
                      to={item.to}
                      end={item.to === "/"}
                      className={({ isActive }) =>
                        `whitespace-nowrap rounded-md px-3 py-2 ${
                          isActive
                            ? "bg-brand-50 text-brand-800 font-medium"
                            : "text-slate-700 hover:bg-slate-100"
                        }`
                      }
                    >
                      {item.label}
                    </NavLink>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
        </header>
        <main id="main" className="mx-auto w-full max-w-5xl flex-1 px-4 py-8">
          {children}
        </main>
        <footer className="border-t border-slate-200 bg-white text-sm text-slate-600">
          <div className="mx-auto max-w-5xl px-4 py-6">
            Demo project. Emission factors are approximate defaults in the range of the{" "}
            <a
              className="underline hover:text-slate-900"
              href="https://www.smartfreightcentre.org/en/our-programs/emissions-accounting/global-logistics-emissions-council/"
            >
              GLEC Framework
            </a>
            , not a certified carbon report.
          </div>
        </footer>
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

export default function App() {
  return <Outlet />;
}

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
  let message = "Something went wrong";
  let details = "An unexpected error occurred.";
  let stack: string | undefined;

  if (isRouteErrorResponse(error)) {
    message = error.status === 404 ? "Page not found" : `Error ${error.status}`;
    details =
      error.status === 404
        ? "This page or lane does not exist."
        : error.statusText || details;
  } else if (import.meta.env.DEV && error && error instanceof Error) {
    details = error.message;
    stack = error.stack;
  }

  return (
    <div>
      <title>{`${message} · ${SITE_NAME}`}</title>
      <h1 className="text-2xl font-semibold">{message}</h1>
      <p className="mt-2 text-slate-700">{details}</p>
      <a href="/" className="mt-4 inline-block text-brand-700 underline">
        Back to the calculator
      </a>
      {stack && (
        <pre className="mt-4 w-full overflow-x-auto p-4 text-xs">
          <code>{stack}</code>
        </pre>
      )}
    </div>
  );
}
