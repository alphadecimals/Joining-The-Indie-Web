export default {
    async fetch(request, env) {
        const url = new URL(request.url);

        if (url.pathname === "/api/entries") {
            if (request.method === "POST"){
                const data = await request.json();
                await env.DB.prepare("INSERT INTO guestbook_entries (name, message) VALUES (?, ?)").bind(data.name, data.message).run();
                return Response.json({ success: true });
            }
            const result = await env.DB.prepare(
                "SELECT * FROM guestbook_entries ORDER BY id DESC"
            ).all();

            return Response.json(result.results);
        }

        return env.ASSETS.fetch(request);
    }
};