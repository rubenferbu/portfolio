import { beforeEach, expect, test, vi } from "vitest";
import { PDFDocument } from "pdf-lib";
import sharp from "sharp";
import { getFeaturedRepos } from "./github";
import { approvedFile, readContent } from "./global-config";
import { siteConfig } from "../config/site";
import { sendContactMessage } from "../app/contact/actions";
import { uploadFile, updateContent } from "../app/admin/actions";
import { GET } from "../app/api/files/[...path]/route";
import { NextRequest } from "next/server";

const { send, put, get, session } = vi.hoisted(() => ({
  send: vi.fn(), put: vi.fn(), get: vi.fn(), session: vi.fn(),
}));
vi.mock("resend", () => ({ Resend: class { emails = { send }; } }));
vi.mock("@vercel/blob", () => ({ put, get }));
vi.mock("next-auth", () => ({ default: () => ({ auth: session }) }));
const config = new Map<string, string>();
const request = vi.fn();
beforeEach(() => {
  vi.resetAllMocks();
  config.clear();
  session.mockResolvedValue({ user: {}, admin: true });
  for (const key of ["GLOBAL_CONFIG_ID", "GLOBAL_CONFIG_READ_TOKEN", "VERCEL_API_TOKEN", "RESEND_API_KEY"]) {
    vi.stubEnv(key, "fixture");
  }
  vi.stubGlobal("fetch", request.mockImplementation(async (url: string, init: RequestInit) => {
    if (init.method === "PATCH") {
      for (const item of JSON.parse(String(init.body)).items) config.set(item.key, item.value);
      return Response.json({});
    }
    return Response.json(config.get(new URL(url).pathname.split("/").pop()!) ?? null);
  }));
});

test("total GitHub outage", async () => {
  request.mockRejectedValue(new Error());
  const repos = await getFeaturedRepos();
  expect(repos).toHaveLength(6);
  expect(repos.every(repo => repo.fallback)).toBe(true);
});
test("partial GitHub outage and private data", async () => {
  const repo = { full_name: "rubenferbu/timetrackpro", private: false, updated_at: "2026-01-01",
    stargazers_count: 1, forks_count: 0, homepage: "javascript:void(0)" };
  request.mockResolvedValueOnce(Response.json(repo))
    .mockResolvedValueOnce(Response.json({ ...repo, full_name: "rubenferbu/CyberWatch", private: true }))
    .mockImplementation(async () => new Response(null, { status: 403 }));
  const repos = await getFeaturedRepos();
  expect(repos.filter(repo => repo.fallback)).toHaveLength(5);
  expect(repos[0].homepage).toBeNull();
});
function form(fields: Record<string, string>) {
  const fd = new FormData();
  for (const [key, value] of Object.entries(fields)) fd.set(key, value);
  return fd;
}
const contact = { name: "Test", email: "user@example.org", message: "Hola" };
test("invalid contact", async () => {
  expect(await sendContactMessage({}, form({ ...contact, name: "  " }))).toHaveProperty("error");
  expect(send).not.toHaveBeenCalled();
});
test("Resend accepts", async () => {
  send.mockResolvedValue({ data: { id: "fixture" }, error: null });
  expect(await sendContactMessage({}, form(contact))).toEqual({ success: true });
});
test.each([{ error: { message: "private" } }, { data: null }])("Resend rejects %j", async result => {
  send.mockResolvedValue(result);
  expect(await sendContactMessage({}, form(contact))).toHaveProperty("error");
});
test("Resend offline", async () => {
  send.mockRejectedValue(new Error());
  expect(await sendContactMessage({}, form(contact))).toHaveProperty("error");
});
test("non-admin cannot mutate", async () => {
  session.mockResolvedValue({ user: {} });
  await expect(updateContent(new FormData())).rejects.toThrow("No autorizado");
  await expect(uploadFile(new FormData())).rejects.toThrow("No autorizado");
  expect(request).not.toHaveBeenCalled();
});
test("content round trip and defaults", async () => {
  await updateContent(form({ whatIDo: "Test", goals: "Work", whatIDoPoints: "1\n2\n3\n4", goalsPoints: "5" }));
  expect(request.mock.calls.filter(([, init]) => init.method === "PATCH")).toHaveLength(1);
  expect((await readContent(siteConfig.about)).whatIDoPoints).toHaveLength(4);
  request.mockRejectedValue(new Error());
  expect((await readContent(siteConfig.about)).goals).toBe(siteConfig.about.goals);
});
test("reject spoofed PDF and oversized photo", async () => {
  for (const [key, file] of [["cv", new File(["html"], "a.pdf", { type: "application/pdf" })],
    ["photo", new File([new ArrayBuffer(4200000)], "a.png")]] as const) {
    const fd = form({ fieldName: key });
    fd.set(key, file);
    await expect(uploadFile(fd)).rejects.toThrow();
  }
  expect(put).not.toHaveBeenCalled();
});
test("photo is re-encoded", async () => {
  const fd = form({ fieldName: "photo" });
  const image = await sharp({ create: { width: 2, height: 2, channels: 3, background: "red" } }).png().toBuffer();
  fd.set("photo", new File([new Uint8Array(image)], "a.png", { type: "image/png" }));
  expect(await uploadFile(fd)).toMatch(/webp$/);
});
test("failed replacement keeps old URL", async () => {
  config.set("cvUrl", "/api/files/old.pdf");
  const pdf = await PDFDocument.create();
  pdf.addPage();
  const fd = form({ fieldName: "cv" });
  fd.set("cv", new File([new Uint8Array(await pdf.save())], "a.pdf", { type: "application/pdf" }));
  request.mockResolvedValueOnce(Response.json("/api/files/old.pdf")).mockRejectedValueOnce(new Error());
  await expect(uploadFile(fd)).rejects.toThrow();
  expect(put).toHaveBeenCalledOnce();
  expect(await approvedFile("cvUrl")).toBe("/api/files/old.pdf");
});
test("unlisted blob is inaccessible", async () => {
  config.set("cvUrl", "/api/files/old.pdf");
  const response = await GET(new NextRequest("http://localhost/api/files/other.pdf"),
    { params: Promise.resolve({ path: ["other.pdf"] }) });
  expect(response.status).toBe(404);
  expect(get).not.toHaveBeenCalled();
});

test("config outage blocks writes", async () => {
  request.mockImplementation(async () => new Response(null, { status: 503 }));
  await expect(updateContent(form({ whatIDo: "a", goals: "b", whatIDoPoints: "c", goalsPoints: "d" }))).rejects.toThrow();
  expect(request.mock.calls.some(([, init]) => init.method === "PATCH")).toBe(false);
});
test("invalid content is rejected before persistence", async () => {
  await expect(updateContent(form({ whatIDo: "a", goals: "b", whatIDoPoints: "c", goalsPoints: "d".repeat(3001) }))).rejects.toThrow();
  expect(request).not.toHaveBeenCalled();
});
test("duplicate contact fields are rejected", async () => {
  const data = form(contact);
  data.append("email", "second@example.org");
  expect(await sendContactMessage({}, data)).toHaveProperty("error");
  expect(send).not.toHaveBeenCalled();
});
test("unavailable mail service never reports success", async () => {
  vi.stubEnv("RESEND_API_KEY", "");
  expect(await sendContactMessage({}, form(contact))).toHaveProperty("error");
  expect(send).not.toHaveBeenCalled();
});
test("contact limit resets after one minute", async () => {
  vi.useFakeTimers();
  try {
    vi.advanceTimersByTime(61000);
    send.mockResolvedValue({ data: { id: "fixture" } });
    for (let i = 0; i < 10; i++) expect(await sendContactMessage({}, form(contact))).toEqual({ success: true });
    expect(await sendContactMessage({}, form(contact))).toHaveProperty("error");
    expect(send).toHaveBeenCalledTimes(10);
    vi.advanceTimersByTime(61000);
    expect(await sendContactMessage({}, form(contact))).toEqual({ success: true });
  } finally {
    vi.useRealTimers();
  }
});
test("unknown upload fields never reach storage", async () => {
  await expect(uploadFile(form({ fieldName: "other" }))).rejects.toThrow();
  expect(put).not.toHaveBeenCalled();
});
test("an approved name cannot serve an incompatible MIME type", async () => {
  config.set("cvUrl", "/api/files/approved.pdf");
  get.mockResolvedValue({ stream: new ReadableStream(), blob: { contentType: "text/html" } });
  const response = await GET(new NextRequest("http://localhost/api/files/approved.pdf"),
    { params: Promise.resolve({ path: ["approved.pdf"] }) });
  expect(response.status).toBe(404);
  expect(get).toHaveBeenCalledOnce();
});

test("approved fixture PDF is served as a private download", async () => {
  const pdf = await PDFDocument.create();
  pdf.addPage();
  const bytes = new Uint8Array(await pdf.save());
  config.set("cvUrl", "/api/files/fixture.pdf");
  get.mockResolvedValue({ stream: new Response(bytes).body, blob: { contentType: "application/pdf" } });
  const response = await GET(new NextRequest("http://localhost/api/files/fixture.pdf"),
    { params: Promise.resolve({ path: ["fixture.pdf"] }) });
  expect(response.status).toBe(200);
  expect(response.headers.get("content-disposition")).toContain("attachment");
  expect(response.headers.get("cache-control")).toContain("no-store");
  expect(new Uint8Array(await response.arrayBuffer())).toEqual(bytes);
});
