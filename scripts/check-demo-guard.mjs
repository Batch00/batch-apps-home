// Confirms that a demo visitor can't change the shared demo account or write
// to other apps. Signs in as the BatchFlow demo, the way its demo button does.
// Run: node --env-file=.env scripts/check-demo-guard.mjs
import { randomBytes } from "node:crypto";
import { createClient } from "@supabase/supabase-js";

const { VITE_SUPABASE_URL: url, VITE_SUPABASE_ANON_KEY: key } = process.env;
if (!url || !key) throw new Error("VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY are required");

const DEMO_ID = "c079f26a-b70b-4eb7-a04a-e0c17769facc";
const options = { auth: { persistSession: false, autoRefreshToken: false } };
const demo = createClient(url, key, options);

let failed = false;
function report(name, pass, detail) {
  if (!pass) failed = true;
  console.log(`${pass ? "PASS" : "FAIL"}: ${name}${detail ? ` (${detail})` : ""}`);
}

const response = await fetch(`${url}/functions/v1/demo-login`, {
  method: "POST",
  headers: { Origin: "https://batchflow.batch-apps.com" },
});
const { token_hash } = await response.json();
if (!token_hash) throw new Error("demo-login did not return a token");

const signIn = await demo.auth.verifyOtp({ token_hash, type: "email" });
if (signIn.error) throw signIn.error;
if (signIn.data.user.id !== DEMO_ID) throw new Error("Not the demo user");
const email = signIn.data.user.email;

try {
  // Profile data: the change must not stick.
  await demo.auth.updateUser({ data: { guard_probe: "changed" } });
  const after = await demo.auth.getUser();
  if (after.error) throw after.error;
  report("profile data is unchanged", !("guard_probe" in after.data.user.user_metadata));

  // Password: random and never printed, so nobody knows it even if this fails.
  const password = randomBytes(24).toString("base64url");
  await demo.auth.updateUser({ password });
  const attempt = await createClient(url, key, options).auth.signInWithPassword({ email, password });
  report("password is unchanged", attempt.error?.code === "invalid_credentials", attempt.error?.code ?? "new password works");

  // Another app's table.
  const insert = await demo.schema("batchflix").from("lists").insert({ user_id: DEMO_ID, name: "guard probe" });
  report(
    "can't write to another app",
    insert.error?.code === "42501" && insert.error.message.endsWith("demo account is read-only."),
    insert.error?.message ?? "row was added to batchflix.lists, delete it by hand",
  );

  // BatchPort's public photo bucket. A tiny valid GIF, in case types are limited.
  const gif = Buffer.from("R0lGODlhAQABAAAAACw=", "base64");
  const path = `${DEMO_ID}/guard-probe-${Date.now()}.gif`;
  const upload = await demo.storage.from("batchport").upload(path, gif, { contentType: "image/gif" });
  report(
    "can't upload files",
    /row-level security/i.test(upload.error?.message ?? ""),
    upload.error?.message ?? `file was uploaded to batchport/${path}, delete it by hand`,
  );
} finally {
  await demo.auth.signOut({ scope: "local" });
}

process.exitCode = failed ? 1 : 0;
