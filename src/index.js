export default {
    async fetch(request, env) {
        const result = await env.DB.prepare("SELECT * FROM guestbook_entries").all();
        return Response.json(result.results);
    }
};