function addSecurityHeaders(response) {
    const newResponse = new Response(response.body, response);

    newResponse.headers.set("X-Content-Type-Options", "nosniff");

    return newResponse;
}

export default {
    async fetch(request, env) {
        const url = new URL(request.url);

        if (url.pathname === "/api/entries") {
            if (request.method !== "GET" && request.method !== "POST") {
                return new Response("Method not allowed.", {
                    status: 405
                });
            }
            if (request.method === "POST"){
                const { success } = await env.GUESTBOOK_LIMITER.limit({
                    key: "guestbook-submissions"
                });

                if (!success) {
                    return new Response("Too many submissions. Please try again later.", {
                        status: 429
                    });
                }
                const contentLength = Number(request.headers.get("Content-Length"));
                if (contentLength > 5000) {
                    return Response.json(
                        { error: "Request is too large." },
                        { status: 413 }
                    );
                }
                if (!request.headers.get("Content-Type")?.includes("application/json")) {
                    return Response.json(
                        { error: "Content-Type must be application/json." },
                        { status: 415 }
                    );
                }
                let data;
                try {
                    data = await request.json();
                } catch {
                    return Response.json(
                        { error: "Invalid JSON." },
                        { status: 400 }
                    );
                }
                if (typeof data.name !== "string" || typeof data.message !== "string") {
                    return Response.json(
                        { error: "Name and message must be text." },
                        { status: 400 }
                    );
                }
                if (data.name.trim() === "" || data.message.trim() === "") {
                    return Response.json(
                        { error: "Name and message are required." },
                        { status: 400 }
                    );
                }
                if (data.name.trim().length > 50 || data.message.trim().length > 300) {
                    return Response.json(
                        { error: "Name or message is too long." },
                        { status: 400 }
                    );
                }
                await env.DB.prepare("INSERT INTO guestbook_entries (name, message) VALUES (?, ?)").bind(data.name.trim(), data.message.trim()).run();
                return addSecurityHeaders(Response.json({ success: true }));
            }
            const result = await env.DB.prepare(
                "SELECT * FROM guestbook_entries ORDER BY id DESC"
            ).all();

            return addSecurityHeaders(Response.json(result.results));
        }

        const response = await env.ASSETS.fetch(request);
        return addSecurityHeaders(response);
    }
};