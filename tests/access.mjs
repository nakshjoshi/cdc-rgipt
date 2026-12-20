import { test } from "node:test";
import assert from "node:assert/strict";
import { login, api, init } from "./helpers.mjs";
test("assignments are enforced on the server and an open session loses access", async (t) => {
  const { request, close } = await init();
  t.after(close);
  const student = await login(request, "student");
  const admin = await login(request, "admin");
  const input = {
    section: "jais",
    key: "committee",
    data: { title: "Committee" },
  };
  assert.equal((await api(request, student, "/changes", input)).status, 201);
  assert.equal(
    (await api(request, student, "/changes", { ...input, section: "team" }))
      .status,
    403,
  );
  assert.equal((await api(request, student, "/audit")).status, 403);
  assert.equal(
    (await api(request, student, "/changes/1/review", { decision: "approve" }))
      .status,
    403,
  );
  assert.equal((await api(request, student, "/withdrawals", {})).status, 403);
  assert.equal(
    (
      await api(request, admin, "/users/student/grants", {
        sections: [],
        active: false,
      })
    ).status,
    200,
  );
  assert.equal((await api(request, student, "/me")).status, 401);
});
