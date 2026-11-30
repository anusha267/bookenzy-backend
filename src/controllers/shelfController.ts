import { Request, Response } from "express";
import { addShelfItem, deleteShelfItem, listShelf, updateShelfItem } from "../models/shelfModel";
import { HttpError } from "../errors";
import { currentUserId } from "../middleware/authMiddleware";
import { isUuid, parseNewShelfItem, parseShelfPatch } from "../validation";

const itemId = (req: Request): string => {
  const id = String(req.params.id);
  if (!isUuid(id)) throw new HttpError(404, "Not found");
  return id;
};

export const getShelf = async (req: Request, res: Response) => {
  res.json({ items: await listShelf(currentUserId(req)) });
};

export const createShelfItem = async (req: Request, res: Response) => {
  const item = await addShelfItem(currentUserId(req), parseNewShelfItem(req.body));
  res.status(201).json(item);
};

export const patchShelfItem = async (req: Request, res: Response) => {
  const id = itemId(req);
  const item = await updateShelfItem(currentUserId(req), id, parseShelfPatch(req.body));
  if (!item) throw new HttpError(404, "Not found");
  res.json(item);
};

export const removeShelfItem = async (req: Request, res: Response) => {
  const ok = await deleteShelfItem(currentUserId(req), itemId(req));
  res.sendStatus(ok ? 204 : 404);
};
