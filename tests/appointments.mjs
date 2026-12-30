import { test } from "node:test";
import assert from "node:assert/strict";
import { PGlite } from "@electric-sql/pglite";
import { readFileSync } from "node:fs";
import {
  daysByMonth,
  localSlots,
  allowedSlot,
  standard,
} from "../lib/calendar.ts";
import { insights } from "../lib/insights.ts";
import { topics } from "../lib/education.ts";
test("Every topic has searchable bilingual guidance", () => {
  for (const { id } of topics)
    assert.ok(
      insights[id].length === 3 &&
        insights[id].every((p) => p.length === 2 && p.every(Boolean)),
    );
});
test("Tehran and Berlin dates ignore device time and use timezone rules", () => {
  const original = process.env.TZ;
  try {
    for (const tz of [
      "Asia/Tokyo",
      "America/New_York",
      "Europe/Rome",
      "Pacific/Honolulu",
    ]) {
      process.env.TZ = tz;
      const now = new Date("2026-03-19T21:15:00Z");
      const fa = daysByMonth(true, now),
        en = daysByMonth(false, now);
      assert.match(fa[0][0], /فروردین/);
      assert.match(en[0][0], /March/);
      assert.equal(fa[0][1][0].getUTCDate(), 21);
      assert.equal(en[0][1][0].getUTCDate(), 20);
      for (const flag of [true, false]) {
        const days = (flag ? fa : en).flatMap((x) => x[1]);
        assert.equal(days.length, 90);
        for (const day of days) {
          const slots = localSlots(day, flag);
          assert.equal(slots.length, 13);
          assert.equal(
            slots[0].getUTCHours(),
            flag ? 5 : day.toISOString().slice(0, 10) < "2026-03-29" ? 7 : 6,
          );
          assert.equal(slots[0].getUTCMinutes(), 0);
        }
      }
    }
  } finally {
    if (original === undefined) delete process.env.TZ;
    else process.env.TZ = original;
  }
});
test("Server enforces local opening hours, days, pause and fall DST", () => {
  const now = new Date("2026-10-23T12:00Z");
  const date = new Date("2026-10-25T07:00Z");
  assert.ok(allowedSlot(date, false, standard, now));
  for (const overrides of [{ paused: true }, { days: [1, 2] }, { start: 9 }])
    assert.ok(!allowedSlot(date, false, { ...standard, ...overrides }, now));
  assert.ok(!allowedSlot(new Date("2026-10-25T07:30Z"), false, standard, now));
  assert.ok(!allowedSlot(now, false, standard, now));
});
test("Private appointments, competing requests, cancellations, deletion and access controls", async () => {
  const db = new PGlite();
  try {
    const uid = (n) => "00000000-0000-4000-8000-00000000000" + n;
    const as = (n) =>
      db.exec("reset role;set role authenticated;set app.uid='" + uid(n) + "'");
    const count = async () =>
      Number(
        (await db.query("select count(*) from appointments")).rows[0].count,
      );
    await db.exec(`create role anon; create role authenticated; create role service_role bypassrls;
 create schema auth;create schema storage;
 create table auth.users(id uuid primary key,email text,raw_user_meta_data jsonb);
 create function auth.uid() returns uuid language sql as $$select nullif(current_setting('app.uid',true),'')::uuid$$;
 grant usage on schema auth to authenticated,anon;
 create table storage.buckets(id text,name text,public boolean,file_size_limit int,allowed_mime_types text[]);`);
    for (const f of ["schema", "appointments-v4", "admin-v5", "admin-v5"])
      await db.exec(readFileSync("supabase/" + f + ".sql", "utf8"));
    assert.equal(
      (
        await db.query(
          "select lang from settings where site_config is not null",
        )
      ).rows.length,
      2,
    );
    for (let i = 1; i <= 4; i++)
      await db.query("insert into auth.users values($1,$2,'{}')", [
        uid(i),
        i + "@example.com",
      ]);
    await db.exec(
      "update profiles set role='super_admin' where id='" +
        uid(4) +
        "';update profiles set role='staff' where id='" +
        uid(3) +
        "';set role service_role",
    );
    const add = (i) =>
      db.query(
        "insert into appointments(owner,display_name,service,lang,starts_at) values($1,'Test','education','fa','2030-02-01 11:00Z')",
        [uid(i)],
      );
    await add(1);
    await add(2);
    await assert.rejects(add(1));
    await as(1);
    assert.equal(await count(), 1);
    await assert.rejects(db.exec("update appointments set state='confirmed'"));
    await assert.rejects(add(1));
    await as(3);
    assert.equal(await count(), 0);
    await as(4);
    assert.equal(await count(), 2);
    await db.exec("reset role;set role service_role");
    await db.query(
      "update appointments set state='confirmed',meeting='https://meet.google.com/example' where owner=$1",
      [uid(1)],
    );
    assert.equal(
      (
        await db.query("select state from appointments where owner=$1", [
          uid(2),
        ])
      ).rows[0].state,
      "declined",
    );
    await assert.rejects(add(3));
    await db.exec(
      "update appointments set state='cancelled',meeting=null where state='confirmed'",
    );
    await add(3);
    await db.exec("reset role;set role anon");
    await assert.rejects(count());
    await db.exec("reset role;delete from auth.users");
    assert.equal(await count(), 0);
  } finally {
    await db.close();
  }
});
