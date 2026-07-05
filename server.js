const http = require("http");
const url = require("url");

const { default: makeWASocket, useMultiFileAuthState } = require("@whiskeysockets/baileys");

const PORT = process.env.PORT || 5900;

async function createSocket() {
  const { state, saveCreds } = await useMultiFileAuthState("./auth");

  const sock = makeWASocket({
    auth: state,
    printQRInTerminal: false
  });

  sock.ev.on("creds.update", saveCreds);

  return sock;
}

const server = http.createServer(async (req, res) => {
  const parsed = url.parse(req.url, true);

  // Route: /pair?number=1234567890
  if (parsed.pathname === "/pair") {
    const number = parsed.query.number;

    if (!number) {
      res.writeHead(400, { "Content-Type": "application/json" });
      return res.end(JSON.stringify({
        success: false,
        message: "Please type your WhatsApp number 😍\nFor example: +1234567890"
      }));
    }

    try {
      const sock = await createSocket();

      const code = await sock.requestPairingCode(number);

      res.writeHead(200, { "Content-Type": "application/json" });
      return res.end(JSON.stringify({
        success: true,
        number,
        pairing_code: code
      }));

    } catch (err) {
      res.writeHead(500, { "Content-Type": "application/json" });
      return res.end(JSON.stringify({
        success: false,
        error: err.message
      }));
    }
  }

  // Default route
  res.writeHead(200, { "Content-Type": "text/plain" });
  res.end("Baileys Pairing Server Running 🚀\nUse /pair?number=YOUR_NUMBER");
});

server.listen(PORT, "0.0.0.0", () => {
  console.log(`Server running on http://127.0.0.1:${PORT}`);
});
