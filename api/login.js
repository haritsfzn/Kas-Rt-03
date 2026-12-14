const { cekPin } = require("../lib/auth");

module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") return res.status(405).json({ error: "Metode tidak didukung" });
  if (!(await cekPin(req))) return res.status(401).json({ error: "PIN salah" });
  return res.status(200).json({ ok: true });
};
