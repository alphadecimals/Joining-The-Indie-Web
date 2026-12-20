export default {
    async fetch(request, env) {
        const url = new URL(request.url);

        if (url.pathname === "/api/entries") {
            const result = await env.DB.prepare(
                "SELECT * FROM guestbook_entries ORDER BY id DESC"
            ).all();

            return Response.json(result.results);
        }

        return env.ASSETS.fetch(request);
    }
};