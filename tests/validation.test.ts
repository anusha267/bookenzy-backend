import { describe, it, expect } from "vitest";
import request from "supertest";
import jwt from "jsonwebtoken";
import app from "../src/app";

const ok = { username: "valid_user", email: "valid@example.com", password: "long-enough-pw" };
const auth = (t: string) => ({ Authorization: `Bearer ${t}` });
async function signUp(n: string) {
  await request(app).post("/v1/auth/register").send({ username: n, email: `${n}@example.com`, password: ok.password }).expect(201);
  const r = await request(app).post("/v1/auth/login").send({ username: n, password: ok.password }).expect(200);
  return { token: r.body.token as string, userId: r.body.userId as string };
}

describe("registration validation", () => {
  const bad: [string, object][] = [
    ["missing everything", {}],
    ["short username", { ...ok, username: "ab" }],
    ["username with spaces/symbols", { ...ok, username: "a b;c" }],
    ["bad email", { ...ok, email: "not-an-email" }],
    ["short password", { ...ok, password: "short" }],
    ["password over 72 bytes", { ...ok, password: "x".repeat(73) }],
    ["non-string password", { ...ok, password: 12345678 }],
    ["object as username (NoSQL-style payload)", { ...ok, username: { $ne: "" } }],
  ];
  for (const [name, body] of bad) {
    it(`rejects ${name} with 400`, async () => {
      const r = await request(app).post("/v1/auth/register").send(body).expect(400);
      expect(r.body.error).toBeTruthy();
    });
  }
  it("treats emails case-insensitively for duplicates and login", async () => {
    await request(app).post("/v1/auth/register").send({ ...ok, username: "casey", email: "Casey@Example.com" }).expect(201);
    await request(app).post("/v1/auth/register").send({ ...ok, username: "casey2", email: "casey@example.com" }).expect(409);
    await request(app).post("/v1/auth/login").send({ email: "CASEY@example.com", password: ok.password }).expect(200);
  });
});

describe("login validation", () => {
  it("returns 400 (not 500) for missing or non-string fields", async () => {
    await request(app).post("/v1/auth/login").send({}).expect(400);
    await request(app).post("/v1/auth/login").send({ username: "x" }).expect(400);
    await request(app).post("/v1/auth/login").send({ username: { a: 1 }, password: "x" }).expect(400);
  });
  it("returns 400 for malformed JSON", async () => {
    await request(app).post("/v1/auth/login").set("Content-Type", "application/json").send("{bad").expect(400);
  });
});

describe("token contents", () => {
  it("carries only user id and username", async () => {
    const { token, userId } = await signUp("minimal");
    const p: any = jwt.decode(token);
    expect(Object.keys(p.user_details).sort()).toEqual(["user_id", "username"]);
    expect(p.user_details.user_id).toBe(userId);
  });
  it("rejects a validly signed token without a user id", async () => {
    const t = jwt.sign({ foo: 1 }, process.env.BOOKENZY_JWT_SECRET!);
    await request(app).get("/v1/shelf").set(auth(t)).expect(403);
  });
  it("requires the Bearer scheme", async () => {
    const { token } = await signUp("scheme");
    await request(app).get("/v1/shelf").set({ Authorization: token }).expect(401);
  });
});

describe("books and logs", () => {
  it("lists books and validates new ones", async () => {
    const { token } = await signUp("booker");
    await request(app).post("/v1/books").set(auth(token)).send({ author: "x" }).expect(400);
    await request(app).post("/v1/books").set(auth(token)).send({ title: "t", author: "a", publishedDate: "garbage" }).expect(400);
    const created = await request(app).post("/v1/books").set(auth(token)).send({ title: "Dune", author: "Frank Herbert", publishedDate: "1965-08-01" }).expect(201);
    const list = await request(app).get("/v1/books").set(auth(token)).expect(200);
    expect(list.body.items.some((b: any) => b.book_id === created.body.bookId)).toBe(true);
  });
  it("creates a read log for the signed-in user and ignores a userId in the body", async () => {
    const a = await signUp("loga");
    const b = await signUp("logb");
    const book = await request(app).post("/v1/books").set(auth(a.token)).send({ title: "T", author: "A" }).expect(201);
    const log = await request(app).post("/v1/logs").set(auth(a.token)).send({ userId: b.userId, bookId: book.body.bookId, startedReadingAt: "2026-01-01T00:00:00Z" }).expect(201);
    expect(log.body.logId).toBeTruthy();
    const pool = new (await import("pg")).Pool();
    const rows = (await pool.query("SELECT user_id FROM read_logs WHERE log_id = $1", [log.body.logId])).rows;
    expect(rows[0].user_id).toBe(a.userId);
  });
  it("validates log input and unknown books", async () => {
    const { token } = await signUp("logc");
    await request(app).post("/v1/logs").set(auth(token)).send({ bookId: "nope" }).expect(400);
    await request(app).post("/v1/logs").set(auth(token)).send({ bookId: "00000000-0000-4000-8000-000000000000", startedReadingAt: "bad" }).expect(400);
    await request(app).post("/v1/logs").set(auth(token)).send({ bookId: "00000000-0000-4000-8000-000000000000" }).expect(404);
  });
});

describe("misc", () => {
  it("/v1/version reports the database without leaking the server version", async () => {
    const r = await request(app).get("/v1/version").expect(200);
    expect(r.body).toEqual({ database: "ok" });
  });
});
