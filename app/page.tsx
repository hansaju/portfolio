import type { ReactNode } from "react";
import { IconArrowUpRight, IconPlus } from "@tabler/icons-react";
import { Badge } from "@/components/badge";
import { CopyRow } from "@/components/copy-row";
import { COMPACT_QUERY, WIDE_QUERY } from "@/lib/layout-query";
import profile from "@/lib/profile.json";

// On a wide screen this text sits in the four corners around the badge.
// On a phone the badge holds all of it, so the text stays for screen readers and search engines,
// and slides up as a panel when someone tabs into it with a keyboard.
const phonePanel =
  "compact:sr-only compact:focus-within:not-sr-only compact:focus-within:fixed compact:focus-within:inset-x-4 compact:focus-within:bottom-4 compact:focus-within:z-20 compact:focus-within:mx-auto compact:focus-within:grid compact:focus-within:max-h-[calc(100svh-2rem)] compact:focus-within:max-w-sm compact:focus-within:gap-8 compact:focus-within:overflow-y-auto compact:focus-within:rounded-xl compact:focus-within:border compact:focus-within:bg-background compact:focus-within:p-5";

const corners =
  "wide:pointer-events-none wide:absolute wide:inset-0 wide:grid wide:grid-cols-2 wide:grid-rows-[auto_minmax(0,1fr)_auto] wide:p-10 short:px-10 short:py-7";

export default function Home() {
  return (
    <main className="relative h-svh overflow-hidden">
      {/* Fetch the face this screen will show, and the strap, with the page rather than after the 3D code. */}
      <link rel="preload" as="image" href="/card-front.webp" media={WIDE_QUERY} crossOrigin="anonymous" />
      <link rel="preload" as="image" href="/card-front-mobile.webp" media={COMPACT_QUERY} crossOrigin="anonymous" />
      <link rel="preload" as="image" href="/band.png" crossOrigin="anonymous" />

      <section aria-label="ID badge" className="absolute inset-0">
        <Badge />
      </section>

      <div className={`${phonePanel} ${corners}`}>
        <header className="wide:pointer-events-auto wide:col-start-1 wide:row-start-1 wide:w-[min(330px,28vw)]">
          <h1 className="font-pixel text-[40px] leading-none tracking-[-0.01em] wide:text-[56px] wide:leading-[0.95] short:text-[44px]">
            {profile.given} <br className="hidden wide:block" />
            {profile.family}
          </h1>
          <p className="mt-5 text-[17px] font-medium short:mt-3 short:text-[16px]">{profile.role}</p>
          <p className="mt-1.5 text-[16px] leading-relaxed text-muted-foreground short:mt-1 short:text-[15px] short:leading-normal">{profile.bio}</p>
          <p className="mt-4 flex items-center gap-2.5 text-[15px] short:mt-2.5">
            <span aria-hidden="true" className="size-2 bg-live" />
            <span>
              <span className="font-medium">{profile.company.name}</span>{" "}
              <span className="text-muted-foreground">{profile.company.since}</span>
            </span>
          </p>
        </header>

        <Block label="Work" className="wide:col-start-1 wide:row-start-3 wide:self-end">
          {profile.work.map((w) => (
            <details key={w.name} name="work" className="group border-b">
              <summary className="grid list-none grid-cols-[minmax(0,1fr)_auto_16px] items-baseline gap-3 py-2.5 short:py-1.5 [&::-webkit-details-marker]:hidden">
                <span className="text-[16px] font-medium">{w.name}</span>
                <Meta>{w.meta}</Meta>
                <IconPlus
                  aria-hidden="true"
                  className="size-4 self-center text-muted-foreground transition-transform group-open:rotate-45"
                />
              </summary>
              <p className="pr-7 pb-3.5 short:pb-2.5 text-[14px] leading-relaxed text-muted-foreground">{w.note}</p>
            </details>
          ))}
        </Block>

        <Block label="Contact" className="wide:col-start-2 wide:row-start-1 wide:justify-self-end">
          <ul>
            {profile.contact.map((c) => (
              <li key={c.name}>
                {c.copy ? (
                  <CopyRow name={c.name} meta={c.meta} value={c.copy} />
                ) : (
                  <a
                    href={c.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group grid grid-cols-[minmax(0,1fr)_auto_16px] items-baseline gap-3 border-b py-2.5 short:py-1.5"
                  >
                    <span className="text-[16px] font-medium">{c.name}</span>
                    <Meta>{c.meta}</Meta>
                    <IconArrowUpRight
                      aria-hidden="true"
                      className="size-4 self-center text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-foreground"
                    />
                  </a>
                )}
              </li>
            ))}
          </ul>
        </Block>

        <div className="wide:pointer-events-auto wide:col-start-2 wide:row-start-3 wide:self-end wide:justify-self-end">
          <Block label="Credentials">
            <ul>
              {profile.credentials.map((c) => (
                <li key={c.name} className="flex items-baseline justify-between gap-3 border-b py-2.5 short:py-1.5">
                  <span className="text-[15px] font-medium tracking-[-0.01em]">{c.name}</span>
                  <Meta>{c.meta}</Meta>
                </li>
              ))}
            </ul>
          </Block>
          <Block label="Stack" className="mt-7 short:mt-4">
            <ul className="flex flex-wrap gap-x-4 gap-y-1 font-mono text-[14px]">
              {profile.stack.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
          </Block>
        </div>
      </div>
    </main>
  );
}

function Block({ label, className = "", children }: { label: string; className?: string; children: ReactNode }) {
  return (
    <section aria-label={label} className={`wide:pointer-events-auto wide:w-[min(330px,28vw)] ${className}`}>
      <h2 className="mb-1.5 text-[13px] text-muted-foreground">{label}</h2>
      {children}
    </section>
  );
}

function Meta({ children }: { children: ReactNode }) {
  return (
    <span className="font-mono text-[13px] text-muted-foreground transition-colors group-hover:text-foreground">
      {children}
    </span>
  );
}
