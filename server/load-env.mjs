import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = resolve(fileURLToPath(new URL("..", import.meta.url)));
const ENV_FILES = [
  ".env.development.local",
  ".env.development",
  ".env.local",
  ".env",
];

let hasLoadedLocalEnv = false;

function parseEnvValue(rawValue) {
  const trimmedValue = rawValue.trim();

  if (
    (trimmedValue.startsWith('"') && trimmedValue.endsWith('"')) ||
    (trimmedValue.startsWith("'") && trimmedValue.endsWith("'"))
  ) {
    return trimmedValue.slice(1, -1);
  }

  return trimmedValue;
}

function parseEnvLine(line) {
  const trimmedLine = line.trim();

  if (!trimmedLine || trimmedLine.startsWith("#")) {
    return null;
  }

  const normalizedLine = trimmedLine.startsWith("export ")
    ? trimmedLine.slice(7)
    : trimmedLine;
  const separatorIndex = normalizedLine.indexOf("=");

  if (separatorIndex <= 0) {
    return null;
  }

  const key = normalizedLine.slice(0, separatorIndex).trim();

  if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(key)) {
    return null;
  }

  const value = normalizedLine.slice(separatorIndex + 1);

  return {
    key,
    value: parseEnvValue(value),
  };
}

export function loadLocalEnv() {
  if (hasLoadedLocalEnv) {
    return;
  }

  hasLoadedLocalEnv = true;

  for (const filename of ENV_FILES) {
    const filepath = resolve(projectRoot, filename);

    if (!existsSync(filepath)) {
      continue;
    }

    const fileContents = readFileSync(filepath, "utf8");
    const lines = fileContents.split(/\r?\n/);

    for (const line of lines) {
      const parsedEntry = parseEnvLine(line);

      if (!parsedEntry || parsedEntry.key in process.env) {
        continue;
      }

      process.env[parsedEntry.key] = parsedEntry.value;
    }
  }
}
