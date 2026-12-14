const { cmd } = require("../lib/redis");
const { cekPin } = require("../lib/auth");
const KEY = "kas:tx";

function bersih(b) {
  if (typeof b === "string") {
    try { b = JSON.parse(b); } catch (e) { return null; }
  }
  if (!b || typeof b !== "object") return null;
  const jenis = b.jenis;
  const tgl = String(b.tgl || "");
  const jumlah = Number(b.jumlah);
  const kat = String(b.kat || "").trim().slice(0, 40);
  const ket = String(b.ket || "").trim().slice(0, 120);
  if (jenis !== "masuk" && jenis !== "keluar") return null;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(tgl) || isNaN(Date.parse(tgl))) return null;
  if (!Number.isInteger(jumlah) || jumlah < 1 || jumlah > 100000000000) return null;
  if (!kat) return null;
  return { jenis, tgl, jumlah, kat, ket, ts: Date.now() };
}

module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  try {
    if (req.method === "GET") {
      const flat = (await cmd(["HGETALL", KEY])) || [];
      const out = [];
      for (let i = 0; i + 1 < flat.length; i += 2) {
        try {
          const o = JSON.parse(flat[i + 1]);
          o.id = flat[i];
          out.push(o);
        } catch (e) {}
      }
      return res.status(200).json(out);
    }

    if (req.method === "POST" || req.method === "DELETE") {
      if (!(await cekPin(req))) return res.status(401).json({ error: "PIN salah" });

      if (req.method === "POST") {
        const data = bersih(req.body);
        if (!data) return res.status(400).json({ error: "Data tidak valid" });
        const id = "t" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
        await cmd(["HSET", KEY, id, JSON.stringify(data)]);
        return res.status(200).json({ ok: true, id });
      }

      const id = String((req.query && req.query.id) || "");
      if (!/^t[a-z0-9]{4,40}$/.test(id)) return res.status(400).json({ error: "ID tidak valid" });
      await cmd(["HDEL", KEY, id]);
      return res.status(200).json({ ok: true });
    }

    res.setHeader("Allow", "GET, POST, DELETE");
    return res.status(405).json({ error: "Metode tidak didukung" });
  } catch (e) {
    return res.status(500).json({ error: "Terjadi kesalahan server" });
  }
};
