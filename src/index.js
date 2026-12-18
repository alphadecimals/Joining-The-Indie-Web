export default {
    async fetch(request, env) {
        const result = await env.DB.prepare("SELECT COUNT(*) AS total FROM guestbook_entries").first();

        return Response.json(result);
    }
};