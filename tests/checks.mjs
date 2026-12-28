import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { waiver } from "../lib/types.ts";
const read = (path) => readFileSync(path, "utf8");
test("Both languages have six mandatory clauses, including after edits", () => {
  const fa = JSON.parse(read("messages/fa.json")),
    en = JSON.parse(read("messages/en.json"));
  assert.deepEqual(Object.keys(fa).sort(), Object.keys(en).sort());
  for (const d of [fa, en]) {
    assert.equal(d.legalText.split("\n").length, 6);
    assert.equal(waiver(d.legalText, d.legalText), d.legalText);
    assert.ok(waiver(d.legalText, "Extra").includes(d.legalText));
    assert.ok(read("supabase/schema.sql").includes(d.legalText));
  }
});
test("Postgres roles, search, private drafts, template access, quotas and account deletion", async () => {
  const db = new PGlite();
  const uid = (n) => "00000000-0000-4000-8000-00000000000" + n;
  const as = (n) =>
    db.exec("reset role;set role authenticated;set app.uid='" + uid(n) + "'");
  const count = async (query) =>
    (await db.query("select count(*)::int as n from " + query)).rows[0].n;
  try {
    await db.exec(`create role anon;create role authenticated;create role service_role bypassrls;
 create schema auth;create schema storage;
 create table auth.users(id uuid primary key,email text,raw_user_meta_data jsonb);
 create function auth.uid() returns uuid language sql as $$select nullif(current_setting('app.uid',true),'')::uuid$$;
 grant usage on schema auth to authenticated,anon;
 create table storage.buckets(id text,name text,public boolean,file_size_limit int,allowed_mime_types text[]);`);
    await db.exec(read("supabase/schema.sql"));
    for (let i = 1; i <= 4; i++)
      await db.query("insert into auth.users values($1,$2,'{}')", [
        uid(i),
        i + "@example.org",
      ]);
    await db.exec(`update profiles set role='super_admin' where id='${uid(4)}';
 update profiles set role='staff',permissions='{inbox,draft}' where id='${uid(3)}';
 insert into entries(owner,kind,question,state,lang) values
 ('${uid(1)}','private','secret','pending','en'),('${uid(1)}','ai','sensitive','answered','en');
 insert into drafts(entry,body) select id,'draft' from entries where question='secret';
 set role anon;`);
    assert.equal(await count("entries"), 6);
    assert.equal(await count("search_entries('خواب','fa')"), 1);
    assert.equal(await count("search_entries('memories','en')"), 1);
    await as(1);
    assert.equal(await count("search_entries('secret','en')"), 1);
    assert.equal(await count("drafts"), 0);
    await assert.rejects(db.exec("update profiles set role='super_admin'"));
    await as(2);
    assert.equal(await count("entries where owner is not null"), 0);
    assert.equal(await count("profiles"), 1);
    await as(3);
    assert.equal(await count("entries where owner is not null"), 1);
    assert.equal(await count("search_entries('secret','en')"), 0);
    assert.equal(await count("drafts"), 1);
    assert.equal(
      (await db.query("update settings set brand='bad' returning *")).rows
        .length,
      0,
    );
    await as(4);
    assert.equal(
      (
        await db.query(
          "update settings set brand='safe' where lang='fa' returning *",
        )
      ).rows.length,
      1,
    );
    assert.equal(await count("audit"), 1);
    await db.exec("reset role");
    for (const expected of [true, false])
      assert.equal(
        (await db.query("select take_quota($1,'pdf',1) as ok", [uid(1)]))
          .rows[0].ok,
        expected,
      );
    await db.query("delete from auth.users where id=$1", [uid(1)]);
    assert.equal(await count("entries where owner is not null"), 0);
    assert.equal(await count("drafts"), 0);
  } finally {
    await db.close();
  }
});

test("site origin allows actual production host and rejects an unrelated origin", async () => {
  const { trustedRequest, siteOrigin } = await import("../lib/site.ts");
  const actual = "https://drfesahat-com.vercel.app";
  assert.equal(siteOrigin(new Request(actual + "/fa/auth")), actual);
  assert.equal(
    trustedRequest(
      new Request(actual + "/api/ai", { headers: { origin: actual } }),
    ),
    true,
  );
  assert.equal(
    trustedRequest(
      new Request(actual + "/api/ai", {
        headers: { origin: "https://other.invalid" },
      }),
    ),
    false,
  );
  assert.equal(
    trustedRequest(
      new Request("https://other.invalid/api/ai", {
        headers: { origin: actual },
      }),
    ),
    false,
  );
});
test("fourteen unique bilingual educational topics", async () => {
  const { topics, researchLinks, scholarSearch } =
    await import("../lib/education.ts");
  assert.equal(topics.length, 14);
  assert.equal(new Set(topics.map((t) => t.id)).size, 14);
  assert.equal(new Set(topics.map((t) => t.color)).size, 14);
  assert.equal(new Set(topics.map((t) => t.shape)).size, 14);
  assert.equal(
    new URL(scholarSearch(" اضطراب & sleep ")).searchParams.get("q"),
    "اضطراب & sleep",
  );
  for (const t of topics) {
    assert.equal(t.title.length, 2);
    assert.equal(t.description.length, 2);
    for (const section of [t.symptoms, t.coping]) {
      assert.ok(section.length >= 3);
      assert.ok(
        section.every(
          (pair) => pair.length === 2 && pair.every((s) => s.trim()),
        ),
      );
    }
    assert.ok(t.help.every(Boolean));
    const links = researchLinks(t.query);
    assert.equal(links.length, 1);
    const url = new URL(links[0].url);
    assert.equal(url.origin, "https://scholar.google.com");
    assert.equal(url.pathname, "/scholar");
    assert.equal(url.searchParams.get("q"), t.query);
  }
});
