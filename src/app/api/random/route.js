import fs from "fs";
import path from "path";
import { imageSize } from "image-size";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function isImageFile(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  return (
    ext === ".jpg" || ext === ".jpeg" || ext === ".png" || ext === ".webp"
  );
}

function safeReadDir(dirPath) {
  try {
    return fs.readdirSync(dirPath, { withFileTypes: true });
  } catch {
    return [];
  }
}

function collectImagesByType(projectRoot, type) {
  const basePublicPath = path.join(projectRoot, "public");
  const rootDir = path.join(projectRoot, "public", "images", type);
  const result = [];

  function walk(currentDir) {
    const entries = safeReadDir(currentDir);
    for (const entry of entries) {
      const fullPath = path.join(currentDir, entry.name);
      if (entry.isDirectory()) {
        walk(fullPath);
      } else if (entry.isFile() && isImageFile(fullPath)) {
        try {
          const buffer = fs.readFileSync(fullPath);
          const { width, height } = imageSize(buffer);
          const relativePath = path
            .relative(basePublicPath, fullPath)
            .split(path.sep)
            .join("/");
          result.push({
            filename: entry.name,
            width: width || null,
            height: height || null,
            url: `/${relativePath}`,
          });
        } catch {
        }
      }
    }
  }

  walk(rootDir);
  const count = result.length;

  return result.map((image) => ({
    ...image,
    count,
  }));
}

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
  if (!images.length) return null;
  const index = Math.floor(Math.random() * images.length);
  return images[index];
}

export function GET(request) {
  const projectRoot = process.cwd();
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

  const images = collectImagesByType(projectRoot, effectiveType);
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

  // Determine the correct origin from headers to avoid localhost in production
  const protocol = request.headers.get("x-forwarded-proto") || "https";
  const host =
    request.headers.get("x-forwarded-host") || request.headers.get("host");
  const origin = `${protocol}://${host}`;

  const imageUrl = image.url.startsWith("http")
    ? image.url
    : new URL(image.url, origin).toString();

  if (wantsJson) {
    const payload = {
      type: effectiveType,
      url: imageUrl,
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

  return Response.redirect(imageUrl, 307);
}
