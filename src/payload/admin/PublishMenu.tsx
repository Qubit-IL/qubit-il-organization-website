"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Button,
  ConfirmationModal,
  DatePicker,
  Drawer,
  FormSubmit,
  PopupList,
  toast,
  useConfig,
  useDocumentInfo,
  useDocumentTitle,
  useEditDepth,
  useForm,
  useFormModified,
  useHotkey,
  useModal,
  useServerFunctions,
} from "@payloadcms/ui";
import type { CollectionSlug } from "payload";
import { formatAdminURL } from "payload/shared";

/**
 * The Publish button for collections with drafts, autosave and scheduled publish (Events now, Articles later).
 * Payload's own button keeps Unpublish in the "…" menu and lets the Schedule drawer schedule an unpublish too.
 * The spec puts Schedule and Unpublish in the Publish button's ▾ menu and has no scheduled unpublish, so this
 * button replaces Payload's, and `NoUnpublishButton` takes Unpublish out of the "…" menu.
 *
 * Publish and Unpublish send the same requests as Payload's buttons. Schedule queues Payload's `schedulePublish`
 * task through Payload's server functions, which check the person may publish this record.
 */
export function PublishMenu() {
  const {
    id,
    collectionSlug,
    data,
    hasPublishedDoc,
    hasPublishPermission,
    incrementVersionCount,
    isTrashed,
    setHasPublishedDoc,
    setMostRecentVersionIsAutosaved,
    setUnpublishedVersionCount,
    unpublishedVersionCount,
    uploadStatus,
  } = useDocumentInfo();
  const { submit, reset } = useForm();
  const modified = useFormModified();
  const editDepth = useEditDepth();
  const { config } = useConfig();
  const { toggleModal, isModalOpen } = useModal();
  const scheduleSlug = `schedule-publish-${id}`;
  const unpublishSlug = `confirm-unpublish-${id}`;
  const api = config.routes.api;
  const recordUrl = (query: string) =>
    formatAdminURL({ apiRoute: api, serverURL: config.serverURL, path: `/${collectionSlug}${id ? `/${id}` : ""}${query}` });

  const publish = useCallback(async () => {
    if (uploadStatus === "uploading") return;
    const result = await submit({ action: recordUrl("?depth=0"), overrides: { _status: "published" } });
    if (result) {
      setUnpublishedVersionCount(0);
      setMostRecentVersionIsAutosaved(false);
      setHasPublishedDoc(true);
    }
    // recordUrl only reads values listed here.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [uploadStatus, submit, api, collectionSlug, id, setUnpublishedVersionCount, setMostRecentVersionIsAutosaved, setHasPublishedDoc]);

  const unpublish = useCallback(async () => {
    const response = await fetch(recordUrl("?depth=0"), {
      method: "PATCH",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ _status: "draft" }),
    });
    if (!response.ok) {
      const json = (await response.json().catch(() => null)) as { errors?: { message?: string }[] } | null;
      toast.error(json?.errors?.[0]?.message ?? "Couldn't unpublish. Try again.");
      return;
    }
    void reset({ ...(data ?? {}), _status: "draft" });
    toast.success("Unpublished. Visitors no longer see it.");
    incrementVersionCount();
    setUnpublishedVersionCount(1);
    setMostRecentVersionIsAutosaved(false);
    setHasPublishedDoc(false);
    // recordUrl only reads values listed here.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [api, collectionSlug, id, data, reset, incrementVersionCount, setUnpublishedVersionCount, setMostRecentVersionIsAutosaved, setHasPublishedDoc]);

  // Cmd/Ctrl+S saves a draft at once, as Payload's button does, rather than wait for autosave.
  useHotkey({ cmdCtrlKey: true, editDepth, keyCodes: ["s"] }, (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!modified) return;
    void submit({ action: recordUrl("?depth=0&draft=true"), overrides: { _status: "draft" }, skipValidation: true });
  });

  if (!hasPublishPermission || !collectionSlug) return null;
  const canPublish = (modified || unpublishedVersionCount > 0 || !hasPublishedDoc) && uploadStatus !== "uploading";
  // A record must be saved (autosave does that) before it can be scheduled.
  const canSchedule = id !== undefined && id !== null;
  const canUnpublish = hasPublishedDoc && !isTrashed;

  return (
    <>
      <FormSubmit
        buttonId="action-save"
        disabled={!canPublish}
        enableSubMenu={canSchedule || canUnpublish}
        onClick={() => void publish()}
        size="medium"
        type="button"
        SubMenuPopupContent={({ close }) => (
          <PopupList.ButtonGroup>
            {canSchedule && (
              <PopupList.Button id="schedule-publish" onClick={() => [toggleModal(scheduleSlug), close()]}>
                Schedule
              </PopupList.Button>
            )}
            {canUnpublish && (
              <PopupList.Button id="action-unpublish" onClick={() => [toggleModal(unpublishSlug), close()]}>
                Unpublish
              </PopupList.Button>
            )}
          </PopupList.ButtonGroup>
        )}
      >
        Publish changes
      </FormSubmit>
      {canSchedule && isModalOpen(scheduleSlug) && (
        <ScheduleDrawer slug={scheduleSlug} doc={{ relationTo: collectionSlug as CollectionSlug, value: String(id) }} id={id} collectionSlug={collectionSlug} />
      )}
      <ConfirmationModal
        modalSlug={unpublishSlug}
        heading="Unpublish?"
        body="Visitors will no longer see it. It stays here as a draft, and you can publish it again at any time."
        confirmLabel="Unpublish"
        confirmingLabel="Unpublishing…"
        onConfirm={unpublish}
      />
    </>
  );
}

/** Takes Payload's Unpublish out of the "…" menu: it's in the Publish button's ▾ menu instead. */
export function NoUnpublishButton() {
  return null;
}

type Upcoming = { id: number | string; waitUntil?: string; input: { type: string } };
type Failed = { id: number | string; waitUntil: string; message: string };

/** Pick a time to publish, and see or cancel the times already set. */
function ScheduleDrawer({
  slug,
  doc,
  id,
  collectionSlug,
}: {
  slug: string;
  doc: { relationTo: CollectionSlug; value: string };
  id: number | string;
  collectionSlug: string;
}) {
  const { title } = useDocumentTitle();
  const { config } = useConfig();
  const { schedulePublish, getUpcomingScheduledPublish } = useServerFunctions();
  const [date, setDate] = useState<Date>();
  const [saving, setSaving] = useState(false);
  const [refused, setRefused] = useState<string>();
  const [upcoming, setUpcoming] = useState<Upcoming[]>();
  const [failed, setFailed] = useState<Failed[]>([]);

  /** One of this record's endpoints (src/payload/jobs/scheduled-publish.ts). */
  const fetchRecord = useCallback(
    async <T,>(path: string): Promise<T> => {
      const url = formatAdminURL({ apiRoute: config.routes.api, serverURL: config.serverURL, path: `/${collectionSlug}/${id}/${path}` });
      const response = await fetch(url, { credentials: "include" });
      if (!response.ok) throw new Error(`${path}: ${response.status}`);
      return (await response.json()) as T;
    },
    [config.routes.api, config.serverURL, collectionSlug, id],
  );

  const load = useCallback(
    async () => ({
      upcoming: ((await getUpcomingScheduledPublish({ id, collectionSlug })) as Upcoming[]).filter((d) => d.input.type === "publish"),
      failed: await fetchRecord<Failed[]>("failed-scheduled-publishes"),
    }),
    [getUpcomingScheduledPublish, fetchRecord, id, collectionSlug],
  );
  const show = (lists: { upcoming: Upcoming[]; failed: Failed[] }) => {
    setUpcoming(lists.upcoming);
    setFailed(lists.failed);
  };
  const refresh = async () => show(await load());

  useEffect(() => {
    let live = true;
    load()
      .then((lists) => live && show(lists))
      .catch(() => toast.error("Couldn't load the times already scheduled."));
    return () => {
      live = false;
    };
  }, [load]);

  const save = async () => {
    if (!date) return toast.error("Pick a date and time first.");
    if (date.getTime() <= Date.now()) return toast.error("Pick a time in the future.");
    setSaving(true);
    setRefused(undefined);
    try {
      // Publish would refuse this draft now, so a scheduled publish would fail too: say why instead.
      const check = await fetchRecord<{ ok: boolean; message?: string }>("publish-check");
      if (!check.ok) {
        setRefused(check.message);
        return;
      }
      const result = (await schedulePublish({ type: "publish", date, doc })) as { error?: string } | undefined;
      if (result?.error) return toast.error(result.error);
      setDate(undefined);
      toast.success("Scheduled.");
      await refresh();
    } catch {
      toast.error("Couldn't schedule. Try again.");
    } finally {
      setSaving(false);
    }
  };

  const cancel = async (jobId: number | string, done = "Cancelled.") => {
    try {
      // A failed delete comes back as `{ error }`, not as a throw.
      const result = (await schedulePublish({ deleteID: jobId })) as { error?: string } | undefined;
      if (result?.error) return toast.error(`That didn't work: ${result.error}`);
      toast.success(done);
      await refresh();
    } catch {
      toast.error("That didn't work. Try again.");
    }
  };

  const when = (iso?: string) =>
    iso ? new Date(iso).toLocaleString(undefined, { dateStyle: "full", timeStyle: "short", hourCycle: "h23" }) : "";

  return (
    <Drawer slug={slug} title={`Schedule publish: ${title}`} gutter>
      <div style={{ display: "grid", gap: "calc(var(--base) * 1.5)", maxWidth: "32rem", paddingBottom: "calc(var(--base) * 2)" }}>
        <p>
          Publishes the latest draft at the time you pick, in your computer&apos;s time zone. It can go live up to about
          30 minutes later.
        </p>
        <div>
          <DatePicker
            id="schedule-publish-date"
            pickerAppearance="dayAndTime"
            displayFormat="d MMM yyyy, HH:mm"
            timeFormat="HH:mm"
            timeIntervals={15}
            minDate={new Date()}
            value={date}
            onChange={setDate}
            placeholder="Pick a date and time"
          />
        </div>
        <div>
          <Button buttonStyle="primary" disabled={saving} onClick={() => void save()} size="medium">
            {saving ? "Checking…" : "Schedule"}
          </Button>
          {refused && (
            <p role="alert" style={{ color: "var(--theme-error-500)", marginTop: "calc(var(--base) / 2)" }}>
              Not scheduled: Publish would refuse this draft now. {refused}
            </p>
          )}
        </div>
        {failed.length > 0 && (
          <div>
            <h4 style={{ marginBottom: "calc(var(--base) / 2)", color: "var(--theme-error-500)" }}>Didn&apos;t publish</h4>
            <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "grid", gap: "var(--base)" }}>
              {failed.map((f) => (
                <li key={f.id} style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: "var(--base)" }}>
                  <span>
                    Scheduled for {when(f.waitUntil)}. {f.message} Fix it, then schedule again or publish.
                  </span>
                  <Button buttonStyle="secondary" size="small" margin={false} onClick={() => void cancel(f.id, "Dismissed.")}>
                    Dismiss
                  </Button>
                </li>
              ))}
            </ul>
          </div>
        )}
        <div>
          <h4 style={{ marginBottom: "calc(var(--base) / 2)" }}>Scheduled</h4>
          {upcoming === undefined ? (
            <p>Loading…</p>
          ) : upcoming.length === 0 ? (
            <p>Nothing scheduled yet.</p>
          ) : (
            <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "grid", gap: "calc(var(--base) / 2)" }}>
              {upcoming.map((u) => (
                <li key={u.id} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "var(--base)" }}>
                  <span>Publish on {when(u.waitUntil)}</span>
                  <Button buttonStyle="secondary" size="small" margin={false} onClick={() => void cancel(u.id)}>
                    Cancel
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </Drawer>
  );
}
