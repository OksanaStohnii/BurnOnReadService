import express from "express";
import type { Request,  Response } from "express";
import * as path from "node:path";
import fs from 'node:fs';
import cors from "cors";
import nunjucks from 'nunjucks';
import { v4 as uuidv4 } from "uuid";
import { logger } from "./middlewares/loggerMiddlewares";

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(logger);
app.use(express.urlencoded({ extended: false }));

app.use(express.static("src"));

nunjucks.configure('src/views', {
    autoescape: true,
    express: app
});

const DATA_DIR = path.join(__dirname, "messages");
if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });


app.post("/", (req: Request, res: Response) => {
  const raw = (req.body.message ?? "").toString();
  const maxLength = 1000;
  const minLength = 3;

  if (!raw.trim() || raw.length > maxLength || raw.length < minLength) {
    return res.status(400).render("index.njk", {
      error: `Message must be between ${minLength} and ${maxLength} characters.`,
      oldValue: raw,
    });
  }

  const sanitizedHtml = escapeHtml(raw).replace(/\r?\n/g, "<br>");

  const id = uuidv4();
  const filePath = path.join(DATA_DIR, `${id}.json`);
  const payload = {
    id,
    html: sanitizedHtml,
    createdAt: Date.now(),
  };
  fs.writeFileSync(filePath, JSON.stringify(payload), "utf-8");

  const url = `${req.protocol}://${req.get("host")}/read/${id}`;
  return res.render("link.njk", { url });
})

function escapeHtml(s: string) {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

app.get("/read/:id", (req: Request, res: Response) => {
  const { id } = req.params;

  const uuidV4Regex =
    /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  if (!uuidV4Regex.test(id)) {
    return res.status(404).render("error.njk", {
      message: "Message not found or already deleted.",
    });
  }

  const filePath = path.join(DATA_DIR, `${id}.json`);

  if (!fs.existsSync(filePath)) {
    return res.status(404).render("error.njk", {
      message: "This message has already been viewed.",
    });
  }

  try {
    const data = JSON.parse(fs.readFileSync(filePath, "utf-8"));
    fs.unlinkSync(filePath);
    return res.render("read.njk", { message: data.html });
  } catch (err) {
    console.error("Failed to read/burn message:", err);
    try { fs.unlinkSync(filePath); } catch {}
    return res.status(500).render("error.njk", {
      message: "Unexpected error while loading the message.",
    });
  }
});


app.get("/", (_req:Request, res:Response) => {
  res.render("index.njk")
});

app.get("/error", (_req:Request, res:Response) => {
  res.render("error.njk")
});

app.listen(PORT, () => {
  console.log(`Burn on read service on http://localhost:${PORT}`);
});