import { Hono } from "hono";
import type { Env } from './core-utils';
import { UserEntity, ChatEntity, CommunityEntity, DiaryEntity } from "./entities";
import { ok, bad, notFound } from './core-utils';
import type { User, Message, DiaryEntry } from "@shared/types";
export function userRoutes(app: Hono<{ Bindings: Env }>) {
  // AUTH
  app.post('/api/auth/login', async (c) => {
    const { email } = await c.req.json();
    if (!email) return bad(c, "Email required");
    const id = btoa(email).replace(/=/g, '');
    const userEntity = new UserEntity(c.env, id);
    let user = await userEntity.getState();
    if (!user.id) {
      user = { id, email, name: "", skills: [], domain: "", onboarded: false };
      await UserEntity.create(c.env, user);
    }
    return ok(c, user);
  });
  app.post('/api/auth/onboard', async (c) => {
    const { id, name, skills, domain } = await c.req.json();
    if (!id || !name?.trim() || !domain) return bad(c, 'Required fields missing: id, name, domain');
    const userEntity = new UserEntity(c.env, id);
    if (!await userEntity.exists()) return notFound(c, "User not found");
    const updated = await userEntity.mutate(s => ({ ...s, name, skills, domain, onboarded: true }));
    return ok(c, updated);
  });
  // GLOBAL CHAT
  app.get('/api/chat/global', async (c) => {
    const chat = new ChatEntity(c.env, "global");
    if (!await chat.exists()) {
      await ChatEntity.create(c.env, { id: "global", messages: [] });
    }
    const state = await chat.getState();
    return ok(c, state.messages);
  });
  app.post('/api/chat/global', async (c) => {
    const msg = await c.req.json() as Message;
    const chat = new ChatEntity(c.env, "global");
    const saved = await chat.addMessage({ ...msg, id: crypto.randomUUID(), ts: Date.now() });
    return ok(c, saved);
  });
  app.post('/api/chat/global/vote', async (c) => {
    const { messageId, optionId, userId } = await c.req.json();
    const chat = new ChatEntity(c.env, "global");
    await chat.votePoll(messageId, optionId, userId);
    return ok(c, true);
  });
  // COMMUNITIES
  app.get('/api/communities', async (c) => {
    await CommunityEntity.ensureSeed(c.env);
    return ok(c, (await CommunityEntity.list(c.env)).items);
  });
  app.get('/api/chat/community/:id', async (c) => {
    const id = c.req.param('id');
    const chat = new ChatEntity(c.env, `comm-${id}`);
    if (!await chat.exists()) await ChatEntity.create(c.env, { id: `comm-${id}`, messages: [] });
    const state = await chat.getState();
    return ok(c, state.messages);
  });
  app.post('/api/chat/community/:id', async (c) => {
    const id = c.req.param('id');
    const msg = await c.req.json() as Message;
    const chat = new ChatEntity(c.env, `comm-${id}`);
    const saved = await chat.addMessage({ ...msg, id: crypto.randomUUID(), ts: Date.now() });
    return ok(c, saved);
  });
  // DIARY
  app.get('/api/diary/:userId', async (c) => {
    const userId = c.req.param('userId');
    const diary = new DiaryEntity(c.env, userId);
    if (!await diary.exists()) await DiaryEntity.create(c.env, { userId, entries: [] });
    const state = await diary.getState();
    return ok(c, state.entries);
  });
  app.post('/api/diary/:userId', async (c) => {
    const userId = c.req.param('userId');
    const entry = await c.req.json() as DiaryEntry;
    const diary = new DiaryEntity(c.env, userId);
    const saved = await diary.addEntry({ ...entry, id: crypto.randomUUID(), createdAt: Date.now(), userId });
    return ok(c, saved);
  });
  app.delete('/api/diary/:userId/:entryId', async (c) => {
    const userId = c.req.param('userId');
    const entryId = c.req.param('entryId');
    const diary = new DiaryEntity(c.env, userId);
    await diary.deleteEntry(entryId);
    return ok(c, true);
  });
}