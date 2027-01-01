import { Fragment, type ReactNode } from "react";
import { Link, useLocation } from "react-router";
import { ChevronRight } from "lucide-react";
import { navigation, type Role } from "@/config/navigation";

export interface Crumb {
  label: string;
  to?: string;
}

interface PageInfoProps {
  title: string;
  description?: string;
  /** Only needed to override the trail built from the URL. */
  breadcrumbs?: Crumb[];
  /** Optional button shown beside the title. */
  action?: ReactNode;
}

// Builds the trail from the sidebar config, e.g. Dashboard > Listings > <title>
function crumbsFromPath(pathname: string, title: string): Crumb[] {
  const current = pathname.replace(/\/+$/, "");
  const role = current.split("/")[2] ?? "";
  if (!Object.hasOwn(navigation, role)) return [];

  const matches = navigation[role as Role]
    .filter((item) => current === item.path || current.startsWith(`${item.path}/`))
    .sort((a, b) => a.path.length - b.path.length);

  const crumbs: Crumb[] = matches.map((item) => ({ label: item.label, to: item.path }));
  if (matches.at(-1)?.path !== current) crumbs.push({ label: title });
  return crumbs;
}

export default function PageInfo({ title, description, breadcrumbs, action }: PageInfoProps) {
  const { pathname } = useLocation();
  const crumbs = breadcrumbs ?? crumbsFromPath(pathname, title);

  return (
    <header className="mb-6 font-grotesk text-ink">
      {crumbs.length > 1 && (
        <nav aria-label="Breadcrumb" className="mb-2">
          <ol className="flex flex-wrap items-center gap-1 text-sm text-ink/60">
            {crumbs.map((crumb, i) => {
              const isLast = i === crumbs.length - 1;
              return (
                <Fragment key={`${crumb.label}-${i}`}>
                  <li>
                    {crumb.to && !isLast ? (
                      <Link to={crumb.to} className="hover:text-red hover:underline">
                        {crumb.label}
                      </Link>
                    ) : (
                      <span aria-current={isLast ? "page" : undefined} className={isLast ? "font-medium text-ink" : ""}>
                        {crumb.label}
                      </span>
                    )}
                  </li>
                  {!isLast && (
                    <li aria-hidden="true">
                      <ChevronRight className="size-3.5" />
                    </li>
                  )}
                </Fragment>
              );
            })}
          </ol>
        </nav>
      )}

      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold md:text-3xl">{title}</h1>
          {description && <p className="mt-1 text-sm text-ink/70">{description}</p>}
        </div>
        {action}
      </div>
    </header>
  );
}