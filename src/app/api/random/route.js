import imageData from "@/lib/image-data.json";

export const runtime = "nodejs"; // Revert to Node.js runtime to avoid 'immutable' error in local dev
export const dynamic = "force-dynamic";

function getUserAgentType(userAgent) {
  if (!userAgent) return "pc";
  const ua = userAgent.toLowerCase();
  const isMobile =
    ua.includes("mobi") ||
    ua.includes("iphone") ||
    ua.includes("android") ||
    ua.includes("ipad") ||
    ua.includes("ipod");
  return isMobile ? "pe" : "pc";
}

function pickRandom(images) {
  if (!images || !images.length) return null;
  const index = Math.floor(Math.random() * images.length);
  return images[index];
}

export function GET(request) {
  const url = new URL(request.url);
  const searchParams = url.searchParams;
  const typeParam = searchParams.get("type");
  const jsonParam = searchParams.get("json");
  const wantsJson = jsonParam === "true" || jsonParam === "1";

  let effectiveType = typeParam;
  if (!effectiveType || effectiveType === "ua") {
    const userAgent = request.headers.get("user-agent") || "";
    effectiveType = getUserAgentType(userAgent);
  }

  if (effectiveType !== "pc" && effectiveType !== "pe") {
    return new Response(
      JSON.stringify({ error: "Unsupported type. Use pc, pe, or ua." }),
      {
        status: 400,
        headers: {
          "content-type": "application/json; charset=utf-8",
        },
      },
    );
  }

  const images = imageData[effectiveType];
  const image = pickRandom(images);

  if (!image) {
    return new Response(
      JSON.stringify({ error: "No images available for requested type." }),
      {
        status: 404,
        headers: {
          "content-type": "application/json; charset=utf-8",
        },
      },
    );
  }

  // Use relative URL for redirection to let the browser resolve the correct domain
  // This avoids issues where the serverless runtime sees an internal hostname
  const imageUrl = image.url;

  if (wantsJson) {
    const payload = {
      type: effectiveType,
      url: imageUrl, // Return relative URL, client handles the domain
      width: image.width,
      height: image.height,
      count: image.count,
      copyright:
        "Images are for personal use only. All rights belong to their creators.",
    };

    return new Response(JSON.stringify(payload), {
      status: 200,
      headers: {
        "content-type": "application/json; charset=utf-8",
      },
    });
  }

  return new Response(null, {
    status: 307,
    headers: {
      Location: imageUrl,
    },
  });
}
