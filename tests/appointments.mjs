import { test } from "node:test";
import assert from "node:assert/strict";
import { PGlite } from "@electric-sql/pglite";
import { readFileSync } from "node:fs";
import { daysByMonth, localSlots } from "../lib/calendar.ts";
import { insights } from "../lib/insights.ts";
import { topics } from "../lib/education.ts";
test("Every topic has searchable bilingual guidance", () => {
  for (const { id } of topics)
    assert.ok(
      insights[id].length === 3 &&
        insights[id].every((p) => p.length === 2 && p.every(Boolean)),
    );
});
test("Persian and Gregorian calendars map the same 90 local days and UTC slots across year changes", () => {
  for (const zone of [
    "Asia/Tehran",
    "Europe/Rome",
    "America/New_York",
    "Asia/Kathmandu",
  ]) {
    process.env.TZ = zone;
    const start = new Date(2026, 2, 1, 14);
    const fa = daysByMonth(true, start),
      en = daysByMonth(false, start);
    assert.match(fa[0][0], /اسفند/);
    assert.match(fa[1][0], /فروردین/);
    assert.match(en[0][0], /March/);
    const days = fa.flatMap((x) => x[1]);
    assert.equal(days.length, 90);
    assert.deepEqual(
      days,
      en.flatMap((x) => x[1]),
    );
    for (const day of days) {
      const slots = localSlots(day);
      assert.equal(slots.length, 13);
      for (const d of slots) {
        assert.equal(d.getUTCMinutes(), 0);
        assert.equal(d.getDate(), day.getDate());
      }
    }
  }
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
    for (const f of ["schema", "appointments-v4"])
      await db.exec(readFileSync("supabase/" + f + ".sql", "utf8"));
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
