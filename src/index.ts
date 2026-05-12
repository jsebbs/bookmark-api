import express, { Request, Response } from "express";
import { PrismaClient } from "@prisma/client";

const app = express();
const prisma = new PrismaClient();
const PORT = 3001;

app.use(express.json());

// Health check
app.get("/", (req: Request, res: Response) => {
  res.json({ message: "Bookmark API is running" });
});

// GET all bookmarks with optional filtering and search
app.get("/bookmarks", async (req: Request, res: Response) => {
  const { tag, search } = req.query;

  const bookmarks = await prisma.bookmark.findMany({
    where: {
      AND: [
        tag ? { tags: { contains: tag as string } } : {},
        search ? {
          OR: [
            { title: { contains: search as string } },
            { url: { contains: search as string } },
          ]
        } : {},
      ]
    }
  });

  res.json(bookmarks);
});

// POST a new bookmark
app.post("/bookmarks", async (req: Request, res: Response) => {
  const { url, title, tags } = req.body;

  if (!url || !title) {
    res.status(400).json({ error: "url and title are required" });
    return;
  }

  const bookmark = await prisma.bookmark.create({
    data: { url, title, tags },
  });

  res.status(201).json(bookmark);
});

// DELETE a bookmark
app.delete("/bookmarks/:id", async (req: Request, res: Response) => {
  const id = parseInt(req.params.id as string);

  try {
    await prisma.bookmark.delete({ where: { id } });
    res.json({ message: "Bookmark deleted" });
  } catch (error) {
    res.status(404).json({ error: "Bookmark not found" });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});