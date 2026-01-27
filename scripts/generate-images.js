const fs = require("fs");
const path = require("path");
const { imageSize } = require("image-size");

function isImageFile(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  return ext === ".jpg" || ext === ".jpeg" || ext === ".png" || ext === ".webp";
}

function safeReadDir(dirPath) {
  try {
    return fs.readdirSync(dirPath, { withFileTypes: true });
  } catch {
    return [];
  }
}

function collectImages(rootDir, basePublicPath) {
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
          const relativePath = path.relative(basePublicPath, fullPath).split(path.sep).join("/");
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
  return result;
}

function ensureDir(filePath) {
  const dir = path.dirname(filePath);
  fs.mkdirSync(dir, { recursive: true });
}

function generate() {
  const projectRoot = process.cwd();
  const pcDir = path.join(projectRoot, "public", "images", "pc");
  const peDir = path.join(projectRoot, "public", "images", "pe");

  const pcImages = collectImages(pcDir, path.join(projectRoot, "public"));
  const peImages = collectImages(peDir, path.join(projectRoot, "public"));

  const pcCount = pcImages.length;
  const peCount = peImages.length;

  const data = {
    pc: pcImages.map((image) => ({
      ...image,
      count: pcCount,
    })),
    pe: peImages.map((image) => ({
      ...image,
      count: peCount,
    })),
  };

  const outputPath = path.join(projectRoot, "src", "lib", "image-data.json");
  ensureDir(outputPath);
  fs.writeFileSync(outputPath, JSON.stringify(data, null, 2), "utf8");
}

generate();
