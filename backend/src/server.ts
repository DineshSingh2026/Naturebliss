import { app } from "./app";

const port = Number(process.env.API_PORT ?? process.env.PORT ?? 4000);
if (!/^\d{11,15}$/.test(process.env.WHATSAPP_NUMBER ?? "")) {
  throw new Error("Set WHATSAPP_NUMBER (country code + number, digits only) in .env");
}
const server = app.listen(port, process.env.API_HOST ?? "0.0.0.0", () => console.log(`Naturebliss API on http://localhost:${port}`));
// Outlive the website's pooled connections, so it never reuses one the API has just closed.
server.keepAliveTimeout = 65_000;
server.headersTimeout = 66_000;
