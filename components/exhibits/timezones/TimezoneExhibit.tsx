"use client";

import { useState } from "react";
import { ExitBeat } from "@/components/exhibits/ExitBeat";
import { ExhibitShell } from "@/components/exhibits/ExhibitShell";
import { Beat, Note, Num, P, Panel } from "@/components/exhibits/blocks";
import { Readout, Stat, StatGrid } from "@/components/exhibits/ui";
import { EquationSteps } from "@/components/kit/Equation";
import { Slider } from "@/components/kit/Slider";
import { Stage } from "@/components/kit/Stage";
import { StepThrough } from "@/components/kit/StepThrough";
import {
  dateDiffers,
  dayLabel,
  formatClock,
  formatOffset,
  instantFromDay,
  localDateKey,
  offsetChange,
  offsetMinutes,
  ZONES,
} from "@/lib/math/timezone";
import {
  TimezoneStoreProvider,
  TimezoneUrlSync,
  timezoneStoreFromScene,
  useTimezone,
} from "./store";

function DayStrip({ date }: { date: Date }) {
  const utc = date.getUTCHours() + date.getUTCMinutes() / 60;

  const draw = (ctx: CanvasRenderingContext2D, width: number, height: number) => {
    const left = 92;
    const right = width - 20;
    const top = 28;
    const bottom = height - 24;
    const xFor = (hour: number) => left + (hour / 24) * (right - left);

    ctx.strokeStyle = "rgba(255,255,255,0.08)";
    ctx.lineWidth = 1;
    for (const hour of [0, 6, 12, 18, 24]) {
      const x = xFor(hour);
      ctx.beginPath();
      ctx.moveTo(x, top);
      ctx.lineTo(x, bottom);
      ctx.stroke();
      ctx.fillStyle = "rgba(138,144,162,0.9)";
      ctx.font = "500 9px ui-monospace, SFMono-Regular, Menlo, monospace";
      ctx.textAlign = "center";
      ctx.fillText(`${hour}:00`, x, bottom + 14);
    }

    ctx.strokeStyle = "rgba(163,230,53,0.7)";
    ctx.beginPath();
    ctx.moveTo(xFor(utc), top);
    ctx.lineTo(xFor(utc), bottom);
    ctx.stroke();

    const rowHeight = (bottom - top) / ZONES.length;
    ZONES.forEach((zone, index) => {
      const offset = offsetMinutes(date, zone.id) / 60;
      const local = ((utc + offset) % 24 + 24) % 24;
      const y = top + (index + 0.5) * rowHeight;
      ctx.fillStyle = "rgba(138,144,162,0.9)";
      ctx.font = "500 9px ui-monospace, SFMono-Regular, Menlo, monospace";
      ctx.textAlign = "right";
      ctx.fillText(zone.label, left - 10, y);
      ctx.fillStyle = "rgba(163,230,53,0.95)";
      ctx.beginPath();
      ctx.arc(xFor(local), y, 4, 0, Math.PI * 2);
      ctx.fill();
    });

    ctx.fillStyle = "rgba(232,234,240,0.9)";
    ctx.textAlign = "left";
    ctx.fillText(`UTC ${utc.toFixed(0).padStart(2, "0")}:00`, 12, 16);
  };

  return (
    <Stage
      draw={draw}
      aspect={16 / 7}
      ariaLabel="A 24-hour strip showing the local time in each zone for the selected instant."
      description={`At ${date.getUTCHours()}:00 UTC, the local hour in each zone differs by its offset.`}
    />
  );
}

function ClockCard({ date, zoneId, label }: { date: Date; zoneId: string; label: string }) {
  const offset = offsetMinutes(date, zoneId);
  const differing = dateDiffers(date, "UTC", zoneId);
  return (
    <div className="flex flex-col gap-1 rounded-xl border border-line bg-bg p-4">
      <div className="flex items-baseline justify-between gap-2">
        <p className="mono-label">{label}</p>
        <span className="font-mono text-[10px] text-faint">{formatOffset(offset)}</span>
      </div>
      <p className="font-mono text-2xl tabular-nums text-ink">{formatClock(date, zoneId)}</p>
      <p className="font-mono text-[10px] text-faint">
        {localDateKey(date, zoneId)}
        {differing ? <span className="ml-2 text-[var(--a1)]">other day</span> : null}
      </p>
    </div>
  );
}

function ColdOpen() {
  const date = instantFromDay(14, 12);
  return (
    <Beat id="cold-open" n="01" name="Cold open" title="One instant, seven clocks.">
      <P>
        The same moment is on every clock here. Only the labels differ. A time
        zone is a rule for turning an instant into a wall-clock reading.
      </P>
      <Panel className="flex flex-col gap-6">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {ZONES.slice(0, 4).map((zone) => (
            <ClockCard key={zone.id} date={date} zoneId={zone.id} label={zone.label} />
          ))}
        </div>
        <Readout>
          {dayLabel(14)}, 12:00 UTC · the cards show local time, not different instants
        </Readout>
      </Panel>
    </Beat>
  );
}

function Intuition() {
  const day = useTimezone((s) => s.day);
  const hour = useTimezone((s) => s.hour);
  const set = useTimezone((s) => s.set);
  const date = instantFromDay(day, hour);

  return (
    <Beat id="intuition" n="02" name="Intuition" title="Offsets shift the clock; DST shifts the rule.">
      <P>
        Slide the instant and the clocks move together. Some offsets are half
        hours or quarter hours, and daylight saving changes the offset twice a
        year in many places.
      </P>
      <Panel className="flex flex-col gap-6">
        <DayStrip date={date} />
        <div className="grid gap-5 sm:grid-cols-2">
          <Slider label="Day of year" value={day} min={0} max={364} onChange={(next) => set("day", next)} format={(value) => dayLabel(value)} accent="var(--a1)" />
          <Slider label="UTC hour" value={hour} min={0} max={23} onChange={(next) => set("hour", next)} format={(value) => `${value}:00`} accent="var(--a2)" />
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {ZONES.slice(0, 4).map((zone) => (
            <ClockCard key={zone.id} date={date} zoneId={zone.id} label={zone.label} />
          ))}
        </div>
      </Panel>
    </Beat>
  );
}

function Mechanism() {
  const day = useTimezone((s) => s.day);
  const hour = useTimezone((s) => s.hour);
  const date = instantFromDay(day, hour);

  return (
    <Beat id="mechanism" n="03" name="Mechanism" title="The offset is data.">
      <P>
        Every row is the same instant. The offset is not a property of the sun;
        it is a rule in the IANA database. Some rules are 30 or 45 minutes off
        the hour.
      </P>
      <Panel className="flex flex-col gap-6">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left font-mono text-[12px]">
            <caption className="sr-only">Local time and offset in each zone</caption>
            <thead className="text-faint">
              <tr>
                <th scope="col" className="border-b border-line py-2 pr-4 font-medium">zone</th>
                <th scope="col" className="border-b border-line py-2 pr-4 font-medium">local time</th>
                <th scope="col" className="border-b border-line py-2 pr-4 font-medium">date</th>
                <th scope="col" className="border-b border-line py-2 font-medium">offset</th>
              </tr>
            </thead>
            <tbody>
              {ZONES.map((zone) => (
                <tr key={zone.id} className="text-muted">
                  <td className="border-b border-line/60 py-2 pr-4 text-ink">{zone.label}</td>
                  <td className="border-b border-line/60 py-2 pr-4">{formatClock(date, zone.id)}</td>
                  <td className="border-b border-line/60 py-2 pr-4">{localDateKey(date, zone.id)}</td>
                  <td className="border-b border-line/60 py-2">{formatOffset(offsetMinutes(date, zone.id))}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Readout>{dayLabel(day)}, {String(hour).padStart(2, "0")}:00 UTC</Readout>
      </Panel>
    </Beat>
  );
}

function MathBeat() {
  const step = useTimezone((s) => s.step);
  const set = useTimezone((s) => s.set);
  const date = instantFromDay(14, 12);
  const kolkata = offsetMinutes(date, "Asia/Kolkata");

  const steps = [
    {
      parts: [
        { tex: "\\text{local}", name: "local" },
        { tex: "=" },
        { tex: "\\text{UTC} + \\text{offset}", name: "add" },
      ],
      note: "An instant plus a rule gives a wall-clock reading.",
    },
    {
      parts: [
        { tex: "\\text{UTC}", name: "utc" },
        { tex: "=" },
        { tex: "\\text{local} - \\text{offset}", name: "sub" },
      ],
      note: "The inverse is only safe if you know the rule.",
    },
    {
      parts: [
        { tex: "\\text{offset}", name: "offset" },
        { tex: "=" },
        { tex: `${kolkata} \\text{ min}`, name: "kolkata" },
        { tex: "\\quad (\\text{Asia/Kolkata})" },
      ],
      note: "Not every offset is a whole hour.",
    },
  ];

  return (
    <Beat id="math" n="04" name="The math" title="Store the instant; format at the edge.">
      <P>
        The safe representation is a UTC instant plus a zone identifier. The
        conversion to a local clock is a presentation step, not a fact about
        the data.
      </P>
      <Panel className="flex flex-col gap-6">
        <StepThrough
          count={steps.length}
          index={step}
          onChange={(next) => set("step", next)}
          label="Time-zone arithmetic"
          describeStep={(index) => ["Local time", "UTC", "Fractional offset"][index] ?? "Step"}
          autoMs={1800}
        />
        <EquationSteps steps={steps} index={step} onChange={(next) => set("step", next)} />
      </Panel>
    </Beat>
  );
}

function Reveal() {
  const day = useTimezone((s) => s.day);
  const hour = useTimezone((s) => s.hour);
  const set = useTimezone((s) => s.set);
  const date = instantFromDay(day, hour);
  const tokyoNextDay = dateDiffers(date, "UTC", "Asia/Tokyo");

  return (
    <Beat id="reveal" n="05" name="The reveal" title="The same instant can be another date.">
      <P>
        Move the instant to late UTC. Tokyo has already rolled over; New York
        has not. The date line is not a property of the moment — it is where the
        clock rules put it.
      </P>
      <Panel className="flex flex-col gap-6">
        <DayStrip date={date} />
        <div className="flex flex-wrap gap-2">
          <button type="button" className="chip hover:text-ink" onClick={() => { set("day", 0); set("hour", 23); }}>
            23:00 UTC, Jan 1
          </button>
          <button type="button" className="chip hover:text-ink" onClick={() => { set("day", 0); set("hour", 12); }}>
            12:00 UTC, Jan 1
          </button>
          <button type="button" className="chip hover:text-ink" onClick={() => { set("day", 195); set("hour", 12); }}>
            July
          </button>
        </div>
        <StatGrid className="sm:grid-cols-3">
          <Stat label="UTC date" value={localDateKey(date, "UTC")} />
          <Stat label="Tokyo date" value={localDateKey(date, "Asia/Tokyo")} accent={tokyoNextDay} />
          <Stat label="New York date" value={localDateKey(date, "America/New_York")} />
        </StatGrid>
        <Readout>{tokyoNextDay ? "Tokyo is on the next calendar day." : "All three read the same date at this instant."}</Readout>
      </Panel>
    </Beat>
  );
}

function HowItFails() {
  const january = instantFromDay(14, 12);
  const july = instantFromDay(195, 12);
  const rows = ["Europe/London", "America/New_York", "Australia/Sydney"];

  return (
    <Beat id="how-it-fails" n="06" name="How it fails" title="Offsets change when politics changes.">
      <P>
        Daylight saving is the regular case; governments also change base
        offsets, skip days and move borders. Hard-coding an offset is a bug
        waiting for a database update.
      </P>
      <Panel className="flex flex-col gap-6">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left font-mono text-[12px]">
            <caption className="sr-only">Offset change between January and July</caption>
            <thead className="text-faint">
              <tr>
                <th scope="col" className="border-b border-line py-2 pr-4 font-medium">zone</th>
                <th scope="col" className="border-b border-line py-2 pr-4 font-medium">January</th>
                <th scope="col" className="border-b border-line py-2 pr-4 font-medium">July</th>
                <th scope="col" className="border-b border-line py-2 font-medium">change</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((zone) => (
                <tr key={zone} className="text-muted">
                  <td className="border-b border-line/60 py-2 pr-4 text-ink">{zone}</td>
                  <td className="border-b border-line/60 py-2 pr-4">{formatOffset(offsetMinutes(january, zone))}</td>
                  <td className="border-b border-line/60 py-2 pr-4">{formatOffset(offsetMinutes(july, zone))}</td>
                  <td className="border-b border-line/60 py-2">
                    {formatOffset(offsetChange(zone, january, july))}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Readout>
          The IANA time-zone database is updated when rules change. Your
          runtime carries a version of it; that version matters.
        </Readout>
      </Panel>
      <Note variant="never" title="Never in production">
        Never store local wall-clock strings as if they were instants. Store UTC
        plus an IANA zone id, use <Num>Intl</Num> or Temporal to format, and keep
        the runtime&rsquo;s time-zone data current. Test the DST boundaries and
        the date line.
      </Note>
    </Beat>
  );
}

function Sandbox() {
  const day = useTimezone((s) => s.day);
  const hour = useTimezone((s) => s.hour);
  const set = useTimezone((s) => s.set);
  const reset = useTimezone((s) => s.reset);
  const date = instantFromDay(day, hour);

  return (
    <Beat id="sandbox" n="07" name="Sandbox" title="Free play.">
      <P>
        Pick any day and UTC hour. The clocks, offsets and dates update together.
      </P>
      <Panel className="flex flex-col gap-6">
        <DayStrip date={date} />
        <div className="grid gap-5 sm:grid-cols-2">
          <Slider label="Day of year" value={day} min={0} max={364} onChange={(next) => set("day", next)} format={(value) => dayLabel(value)} accent="var(--a1)" />
          <Slider label="UTC hour" value={hour} min={0} max={23} onChange={(next) => set("hour", next)} format={(value) => `${value}:00`} accent="var(--a2)" />
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {ZONES.map((zone) => (
            <ClockCard key={zone.id} date={date} zoneId={zone.id} label={zone.label} />
          ))}
        </div>
        <button type="button" className="btn btn-ghost self-start" onClick={reset}>
          Reset
        </button>
      </Panel>
    </Beat>
  );
}

export function TimezoneExhibit({
  scene,
}: {
  scene: Record<string, string | string[] | undefined>;
}) {
  const [store] = useState(() => timezoneStoreFromScene(scene));
  return (
    <TimezoneStoreProvider store={store}>
      <TimezoneUrlSync />
      <ExhibitShell slug="time-zones">
        <ColdOpen />
        <Intuition />
        <Mechanism />
        <MathBeat />
        <Reveal />
        <HowItFails />
        <Sandbox />
        <ExitBeat slug="time-zones" />
      </ExhibitShell>
    </TimezoneStoreProvider>
  );
}
