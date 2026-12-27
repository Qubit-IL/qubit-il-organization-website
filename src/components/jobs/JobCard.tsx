import Image from "next/image";
import { RichText } from "@payloadcms/richtext-lexical/react";
import { Card, Tag } from "@/components/ui/blocks";
import { Button, Chevron, buttonStyles, cx, type } from "@/components/ui/primitives";
import type { JobView } from "@/payload/queries/jobs";

/** One Open Job: who, where and how to apply, with the full description a click away (no JavaScript needed). */
export function JobCard({ job }: { job: JobView }) {
  const apply = job.applyLink ?? `mailto:${job.applyEmail}?subject=${encodeURIComponent(`Application: ${job.title}`)}`;
  return (
    <Card as="article" role="panel" id={`job-${job.id}`}>
      <div className="grid gap-x-10 gap-y-6 lg:grid-cols-[11rem_1fr_auto]">
        {job.company.logo && (
          <Image
            src={job.company.logo}
            alt=""
            width={320}
            height={80}
            className="logo-mono h-10 w-auto max-w-full justify-self-start object-contain object-left opacity-75"
          />
        )}
        <div className="min-w-0 lg:col-start-2">
          <h2 className={type.h3}>{job.title}</h2>
          <p className={cx("mt-2", type.meta)}>{[job.company.name, job.location].filter(Boolean).join(" · ")}</p>
          <ul className="mt-4 flex flex-wrap gap-2">
            {[job.type, ...job.tags].map((label) => (
              <li key={label}>
                <Tag size="sm">{label}</Tag>
              </li>
            ))}
          </ul>
        </div>
        <div className="lg:text-right">
          <Button href={apply}>Apply</Button>
          {/* For anyone whose browser has no email app to open. */}
          {!job.applyLink && <p className={cx("mt-3", type.meta)}>{job.applyEmail}</p>}
        </div>
      </div>

      <details className="group/more mt-6 border-t border-line pt-6 lg:ml-[13.5rem]">
        <summary className={cx(buttonStyles("ghost"), "cursor-pointer list-none [&::-webkit-details-marker]:hidden")}>
          <span className="group-open/more:hidden">Read more</span>
          <span className="hidden group-open/more:inline">Show less</span>
          <span className="sr-only"> about {job.title}</span>
          <Chevron className="rotate-90 group-open/more:-rotate-90" />
        </summary>
        <div className={cx("mt-8", type.prose)}>
          <RichText data={job.description} disableContainer />
        </div>
        {job.requirements && (
          <>
            <h3 className={cx("mb-4 mt-8", type.h3)}>Requirements</h3>
            <div className={type.prose}>
              <RichText data={job.requirements} disableContainer />
            </div>
          </>
        )}
      </details>
    </Card>
  );
}
