const crypto = require("crypto");

function sha(s) {
  return crypto.createHash("sha256").update(String(s)).digest();
}

async function cekPin(req) {
  const pin = process.env.BENDAHARA_PIN;
  if (!pin) return false;
  const got = req.headers["x-pin"] || "";
  const ok = crypto.timingSafeEqual(sha(got), sha(pin));
  if (!ok) await new Promise((r) => setTimeout(r, 800));
  return ok;
}

module.exports = { cekPin };
