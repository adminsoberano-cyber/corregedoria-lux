require("dotenv").config();
const express = require("express");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const session = require("express-session");
const PgSession = require("connect-pg-simple")(session);
const { Pool } = require("pg");

const app = express();
const port = process.env.PORT || 3000;
const pool = new Pool({ connectionString: process.env.DATABASE_URL, ssl: process.env.DATABASE_URL && !process.env.DATABASE_URL.includes("localhost") ? { rejectUnauthorized: false } : false });

app.set("trust proxy", 1);
app.use(helmet({ contentSecurityPolicy: false }));
app.use(express.json({ limit: "40kb" }));
app.use(express.urlencoded({ extended: false, limit: "40kb" }));
app.use(rateLimit({ windowMs: 15 * 60 * 1000, limit: 120, standardHeaders: "draft-7", legacyHeaders: false }));
app.use(session({
  store: new PgSession({ pool, createTableIfMissing: true, tableName: "user_sessions" }),
  secret: process.env.SESSION_SECRET || "change-this-before-deploying",
  resave: false, saveUninitialized: false,
  cookie: { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "strict", maxAge: 8 * 60 * 60 * 1000 }
}));

async function init() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS applications (
      id BIGSERIAL PRIMARY KEY,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      data JSONB NOT NULL
    )
  `);
}
const required = ["nome","idade","patente","tempoRp","adminCidade","experienciaCorregedoria","discord","blacklist","intriga","familiares","atos","q1","q2","q3","q4","q5","q6","q7","q8"];
app.post("/api/applications", async (req,res) => {
  try {
    const data = req.body || {};
    for (const key of required) if (!String(data[key] || "").trim()) return res.status(400).json({ error: "Preenche todos os campos obrigatórios." });
    if (data.confirmacao !== true) return res.status(400).json({ error: "Tens de confirmar a declaração." });
    await pool.query("INSERT INTO applications(data) VALUES($1)", [data]);
    res.status(201).json({ ok: true });
  } catch (e) { console.error(e); res.status(500).json({ error: "Não foi possível guardar a candidatura. Tenta novamente." }); }
});
app.post("/api/login", async (req,res) => {
  const { username, password } = req.body || {};
  if (!process.env.ADMIN_USER || !process.env.ADMIN_PASSWORD) return res.status(503).json({ error: "A liderança ainda não configurou o acesso." });
  if (username !== process.env.ADMIN_USER || password !== process.env.ADMIN_PASSWORD) return res.status(401).json({ error: "Credenciais incorretas." });
  req.session.isAdmin = true;
  res.json({ ok: true });
});
function admin(req,res,next) { if (req.session && req.session.isAdmin) return next(); res.status(401).json({ error: "Sessão expirada. Inicia sessão novamente." }); }
app.get("/api/applications", admin, async (req,res) => {
  try { const r = await pool.query("SELECT id, created_at, data FROM applications ORDER BY created_at DESC"); res.json(r.rows); }
  catch(e) { console.error(e); res.status(500).json({error:"Erro ao carregar candidaturas."}); }
});
app.delete("/api/applications/:id", admin, async (req,res) => {
  try {
    if (!/^\\d+$/.test(req.params.id)) return res.status(400).json({ error: "Candidatura inválida." });
    const result = await pool.query("DELETE FROM applications WHERE id = $1", [req.params.id]);
    if (!result.rowCount) return res.status(404).json({ error: "Candidatura não encontrada." });
    res.json({ ok: true });
  } catch(e) { console.error(e); res.status(500).json({ error: "Não foi possível eliminar a candidatura." }); }
});
app.get("/api/export.csv", admin, async (req,res) => {
  try {
    const r = await pool.query("SELECT id, created_at, data FROM applications ORDER BY created_at DESC");
    const rows = [["ID","Data", "Candidatura"], ...r.rows.map(x => [x.id, x.created_at.toISOString(), JSON.stringify(x.data)])];
    const csv = rows.map(row => row.map(v => '"' + String(v ?? "").replace(/"/g,'""') + '"').join(",")).join("\n");
    res.setHeader("Content-Type","text/csv; charset=utf-8"); res.setHeader("Content-Disposition",'attachment; filename="candidaturas-corregedoria-lux.csv"'); res.send("\uFEFF" + csv);
  } catch(e) { console.error(e); res.status(500).send("Erro ao exportar."); }
});
app.post("/api/logout", admin, (req,res) => req.session.destroy(() => res.json({ok:true})));
app.use(express.static("public"));
init().then(() => app.listen(port, () => console.log("Corregedoria LUX disponível na porta " + port))).catch(e => { console.error("Falha ao iniciar base de dados:",e); process.exit(1); });
