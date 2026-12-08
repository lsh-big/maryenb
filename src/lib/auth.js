import { randomBytes, randomUUID, scrypt, timingSafeEqual, createHash } from "node:crypto";
import { mkdir, readFile, writeFile, rename } from "node:fs/promises";
import path from "node:path";
import { promisify } from "node:util";
import { cookies } from "next/headers";
import { localDemoAdminConfigured, localDemoAdminId, localDemoAdminUser } from "./local-demo-admin";
import { isVirtualDatabase } from "./database-mode";
import { prisma } from "./prisma";

const filename = path.resolve(process.env.DEMO_DATA_DIRECTORY || ".data", "auth.json");
const state = globalThis.__maryenbAuth ??= { queue: Promise.resolve() };
const digest = (token) => createHash("sha256").update(token).digest("hex");
const publicUser = (user) => ({ id: user.id, name: user.name, email: user.email, guest: user.guest === true });
const derivePassword = promisify(scrypt);
const memberSessionAge = 7 * 24 * 60 * 60;

export class AuthInputError extends Error {}

export function normalizedAuthEmail(input) {
  return typeof input === "string" ? input.trim().toLowerCase() : "";
}

async function memberCredentials(action, input, findAccount, virtual) {
  const email = normalizedAuthEmail(input.email);
  const { password } = input;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 200 || typeof password !== "string" || password.length < 8 || password.length > 128) {
    throw new AuthInputError("이메일과 비밀번호(8~128자)를 확인해 주세요.");
  }
  if (action === "signup") {
    const name = typeof input.name === "string" ? input.name.trim() : "";
    if (!name || name.length > 40 || input.consent !== true) throw new AuthInputError("이름과 계정 정보 저장 동의를 확인해 주세요.");
    if (virtual && await findAccount(email)) throw new AuthInputError("이미 가입된 이메일입니다.");
    const salt = randomBytes(16).toString("hex");
    const hash = await derivePassword(password, salt, 64);
    return { id: randomUUID(), name, email, salt, passwordHash: hash.toString("hex") };
  }
  const user = await findAccount(email);
  const hash = await derivePassword(password, user?.salt || "unknown-user", 64);
  const stored = typeof user?.passwordHash === "string" && /^[0-9a-f]{128}$/.test(user.passwordHash)
    ? Buffer.from(user.passwordHash, "hex") : null;
  if (!stored || !timingSafeEqual(hash, stored)) throw new AuthInputError("이메일 또는 비밀번호가 올바르지 않습니다.");
  return user;
}

async function authenticateMember(action, input) {
  const user = await memberCredentials(action, input, (email) => prisma.authAccount.findUnique({ where: { email } }), false);
  const token = randomBytes(32).toString("hex");
  const session = { tokenHash: digest(token), expiresAt: new Date(Date.now() + memberSessionAge * 1000) };
  if (action === "signup") {
    try {
      await prisma.authAccount.create({ data: { ...user, sessions: { create: session } } });
    } catch (error) {
      if (error.code === "P2002" && error.meta?.target?.includes("email")) throw new AuthInputError("이미 가입된 이메일입니다.");
      throw error;
    }
  } else {
    await prisma.authSession.create({ data: { ...session, accountId: user.id } });
  }
  return { token, user: publicUser(user), maxAge: memberSessionAge };
}

async function read() {
  try { return JSON.parse(await readFile(filename, "utf8")); }
  catch (e) { if (e.code !== "ENOENT") throw e; return { users: [], sessions: [] }; }
}

export async function authenticate(action, input, demoAdminEnabled = false) {
  if (!isVirtualDatabase()) return authenticateMember(action, input);
  const task = state.queue.then(async () => {
    const database = await read();
    let user;
    if (action === "guest") {
      user = { id: `guest-${randomUUID()}`, name: "게스트", email: "", guest: true };
    } else if (action === "login" && normalizedAuthEmail(input.email) === "admin" && demoAdminEnabled) {
      try { user = localDemoAdminUser(input.password); }
      catch (error) { throw new AuthInputError(error.message); }
    } else {
      user = await memberCredentials(action, input, (email) => database.users.find((entry) => entry.email === email), true);
      if (action === "signup") database.users.push({ ...user, guest: false });
    }
    const token = randomBytes(32).toString("hex");
    const maxAge = user.guest || user.id === localDemoAdminId ? 86400 : memberSessionAge;
    database.sessions = database.sessions.filter((s) => s.expiresAt > Date.now());
    database.sessions.push({ tokenHash: digest(token), user: publicUser(user), expiresAt: Date.now() + maxAge * 1000 });
    await save(database);
    return { token, user: publicUser(user), maxAge };
  });
  state.queue = task.catch(() => {});
  return task;
}

async function save(database) {
  await mkdir(path.dirname(filename), { recursive: true });
  const temporary = `${filename}.${randomUUID()}.tmp`;
  await writeFile(temporary, JSON.stringify(database, null, 2), "utf8");
  await rename(temporary, filename);
}

export async function getUser() {
  const token = (await cookies()).get("maryenb-session")?.value;
  if (!token || !/^[a-f0-9]{64}$/.test(token)) return null;
  if (!isVirtualDatabase()) {
    const session = await prisma.authSession.findUnique({ where: { tokenHash: digest(token) }, include: { account: true } });
    return session && session.expiresAt > new Date() ? publicUser(session.account) : null;
  }
  await state.queue;
  const session = (await read()).sessions.find((s) => s.tokenHash === digest(token) && s.expiresAt > Date.now());
  if (session?.user.id === localDemoAdminId && !localDemoAdminConfigured()) return null;
  return session?.user ?? null;
}

export async function logout() {
  const token = (await cookies()).get("maryenb-session")?.value;
  if (!token || !/^[a-f0-9]{64}$/.test(token)) return;
  if (!isVirtualDatabase()) {
    await prisma.authSession.deleteMany({ where: { tokenHash: digest(token) } });
    return;
  }
  const task = state.queue.then(async () => {
    const database = await read();
    database.sessions = database.sessions.filter((s) => s.tokenHash !== digest(token));
    await save(database);
  });
  state.queue = task.catch(() => {});
  await task;
}
