import worker from "../../src/index.js";

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (url.pathname.startsWith("/api/")) return worker.fetch(request, env, ctx);
    if (url.pathname === "/") {
      return new Response(
        JSON.stringify({
          name: "ALIST Wishes API",
        note: "This host only serves the API used by /festivals/christmas/2026/ on lisparrowc1.github.io."
        }),
        {
          headers: {
            "Content-Type": "application/json; charset=utf-8",
            "Cache-Control": "no-store"
          }
        }
      );
    }
    return new Response("Not found", { status: 404 });
  }
};
