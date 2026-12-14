const { cmd } = require("../lib/redis");
const { cekPin } = require("../lib/auth");

module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") return res.status(405).json({ error: "Metode tidak didukung" });
  try {
    if (!(await cekPin(req))) return res.status(401).json({ error: "PIN salah" });
    await cmd(["DEL", "kas:tx"]);
    return res.status(200).json({ ok: true });
  } catch (e) {
    return res.status(500).json({ error: "Terjadi kesalahan server" });
  }
};
