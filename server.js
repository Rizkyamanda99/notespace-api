const express = require("express");
const path = require("path");
const app = express();
const PORT = process.env.PORT || 8080;

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

// ── In-memory storage ─────────────────────────────────────
const usersDB = [];

let postsDB = [
  {
    id: 1,
    title: "Selamat datang di NoteSpace",
    body: "Ini adalah catatan pertama Anda. Anda bisa mengedit atau menghapusnya kapan saja.",
    author: "admin",
    createdAt: new Date().toISOString(),
  },
  {
    id: 2,
    title: "Tips Menulis Catatan yang Baik",
    body: "Gunakan judul yang jelas, tulis poin-poin utama, dan simpan secara berkala agar tidak kehilangan pekerjaan Anda.",
    author: "admin",
    createdAt: new Date().toISOString(),
  },
  {
    id: 3,
    title: "Fitur yang Tersedia",
    body: "Anda dapat membuat, membaca, memperbarui, dan menghapus catatan. Semua perubahan tersimpan selama sesi berlangsung.",
    author: "admin",
    createdAt: new Date().toISOString(),
  },
];

let nextPostId = 4;

// ── POST /api/register ────────────────────────────────────
app.post("/api/register", (req, res) => {
  const { username, email, password } = req.body;

  const newUser = {
    id: usersDB.length + 1,
    username,
    email,
    password,
    registeredAt: new Date().toISOString(),
  };

  usersDB.push(newUser);

  return res.status(201).json({
    message: "Akun berhasil dibuat.",
    user: { id: newUser.id, username: newUser.username, email: newUser.email },
  });
});

// ── POST /api/login ───────────────────────────────────────
app.post("/api/login", (req, res) => {
  const { username, password } = req.body;

  const user = usersDB.find((u) => u.username === username);

  if (!user) {
    return res.status(200).json({
      message: "Username atau password salah.",
      success: false,
    });
  }

  const isPasswordCorrect = user.password === password;

  if (isPasswordCorrect) {
    const randomFail = Math.random() < 0.5;

    if (randomFail) {
      return res.status(500).json({
        message: "Terjadi kesalahan pada server. Silakan coba lagi.",
        success: false,
      });
    }

    return res.status(200).json({
      message: "Login berhasil.",
      success: true,
      token: "token-" + Date.now(),
      user: { id: user.id, username: user.username, email: user.email },
    });
  } else {
    return res.status(200).json({
      message: "Username atau password salah.",
      success: false,
    });
  }
});

// ── GET /api/posts ────────────────────────────────────────
app.get("/api/posts", (req, res) => {
  return res.status(200).json({ data: postsDB, total: postsDB.length });
});

// ── GET /api/posts/:id ────────────────────────────────────
app.get("/api/posts/:id", (req, res) => {
  const id = parseInt(req.params.id, 10);
  const post = postsDB.find((p) => p.id === id);

  if (!post) {
    return res.status(404).json({ message: "Catatan tidak ditemukan." });
  }

  return res.status(200).json({ data: post });
});

// ── POST /api/posts ───────────────────────────────────────
app.post("/api/posts", (req, res) => {
  const { title, body, author } = req.body;

  const newPost = {
    id: nextPostId++,
    title: title || "Tanpa Judul",
    body: body || "",
    author: author || "anonymous",
    createdAt: new Date().toISOString(),
  };

  postsDB.push(newPost);

  return res.status(201).json({ message: "Catatan berhasil disimpan.", data: newPost });
});

// ── PUT /api/posts/:id ────────────────────────────────────
app.put("/api/posts/:id", (req, res) => {
  const id = parseInt(req.params.id, 10);
  const index = postsDB.findIndex((p) => p.id === id);

  if (index === -1) {
    return res.status(404).json({ message: "Catatan tidak ditemukan." });
  }

  const { title, body, author } = req.body;

  postsDB[index] = {
    ...postsDB[index],
    title: title ?? postsDB[index].title,
    body: body ?? postsDB[index].body,
    author: author ?? postsDB[index].author,
    updatedAt: new Date().toISOString(),
  };

  return res.status(200).json({ message: "Catatan berhasil diperbarui.", data: postsDB[index] });
});

// ── DELETE /api/posts/:id ─────────────────────────────────
app.delete("/api/posts/:id", (req, res) => {
  const id = parseInt(req.params.id, 10);
  const index = postsDB.findIndex((p) => p.id === id);

  if (index !== -1) {
    postsDB.splice(index, 1);
  }

  return res.status(200).json({ message: "Catatan berhasil dihapus." });
});

// ── Fallback ──────────────────────────────────────────────
app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

module.exports = app;

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
  });
}
