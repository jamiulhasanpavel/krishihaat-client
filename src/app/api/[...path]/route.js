const localApiOrigin = "http://localhost:5000";
const productionApiOrigin = "https://krishihaat-server-umber.vercel.app";

function getBackendOrigin() {
  const configured = process.env.NEXT_PUBLIC_API_URL?.trim().replace(/\/+$/, "");
  if (configured && /^https?:\/\//i.test(configured) && !/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(configured)) {
    return configured;
  }
  return process.env.NODE_ENV === "development" ? configured || localApiOrigin : productionApiOrigin;
}

async function proxy(request, context) {
  const backendOrigin = getBackendOrigin();
  const params = await context.params;
  const path = params.path.join("/");
  const url = new URL(request.url);
  const targetUrl = `${backendOrigin}/api/${path}${url.search}`;

  const headers = new Headers(request.headers);
  headers.delete("host");
  headers.delete("content-length");
  headers.delete("expect");
  headers.delete("connection");
  headers.delete("transfer-encoding");
  const browserOrigin = request.headers.get("origin");
  const forwardedOrigin = browserOrigin
    && /^https:\/\/[^/]+\.vercel\.app$/i.test(browserOrigin)
    ? browserOrigin
    : backendOrigin === "https://krishihaat-server-umber.vercel.app"
      ? "https://krishihaat-client-gamma.vercel.app"
      : browserOrigin || "http://localhost:3000";
  headers.set("origin", forwardedOrigin);
  headers.set("referer", `${forwardedOrigin}/`);

  const hasBody = !["GET", "HEAD"].includes(request.method);
  const upstream = await fetch(targetUrl, {
    method: request.method,
    headers,
    body: hasBody ? request.body : undefined,
    redirect: "manual",
    cache: "no-store",
    duplex: "half",
  });

  const responseHeaders = new Headers(upstream.headers);
  responseHeaders.delete("content-encoding");
  responseHeaders.delete("content-length");

  const setCookie = upstream.headers.get("set-cookie");
  if (setCookie) {
    responseHeaders.delete("set-cookie");
    const cookies = setCookie.split(/,(?=\s*[^;,\s]+=)/);
    for (const cookie of cookies) {
      const browserCookie = cookie
        .replace(/;\s*Domain=[^;]+/gi, "")
        .replace(/;\s*SameSite=None/gi, "; SameSite=Lax");
      responseHeaders.append("set-cookie", browserCookie);
    }
  }

  return new Response(hasBody && upstream.status === 204 ? null : upstream.body, {
    status: upstream.status,
    statusText: upstream.statusText,
    headers: responseHeaders,
  });
}

export const dynamic = "force-dynamic";

export async function GET(request, context) {
  return proxy(request, context);
}

export async function POST(request, context) {
  return proxy(request, context);
}

export async function PUT(request, context) {
  return proxy(request, context);
}

export async function PATCH(request, context) {
  return proxy(request, context);
}

export async function DELETE(request, context) {
  return proxy(request, context);
}

