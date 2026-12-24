
async function readItem(key: string): Promise<string | undefined> {
  const configId = process.env.GLOBAL_CONFIG_ID;
  const teamId = process.env.VERCEL_TEAM_ID;
  const readToken = process.env.GLOBAL_CONFIG_READ_TOKEN;

  if (!configId || !readToken) throw new Error("Configuracion no disponible");
  const url = `https://global-config.vercel.com/${configId}/item/${key}${teamId ? `?teamId=${teamId}` : ""}`;

  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${readToken}` },
    cache: "no-store",
    signal: AbortSignal.timeout(3000),
  });
  if (res.status === 404) return undefined;
  if (!res.ok) throw new Error("Configuracion no disponible");
  const value = await res.json();
  if (value === null) return undefined;
  if (typeof value !== "string") throw new Error("Contenido no valido");
  return value;
}

// Public rendering can fall back. Writes must distinguish outages from missing keys.
export async function getConfigValue(key: string) {
  try {
    return await readItem(key);
  } catch {
    return undefined;
  }
}

export async function saveConfigValues(values: { key: string; value: string }[]) {
  const configId = process.env.GLOBAL_CONFIG_ID;
  const token = process.env.VERCEL_API_TOKEN;
  const teamId = process.env.VERCEL_TEAM_ID;

  if (!configId) {
    throw new Error("GLOBAL_CONFIG_ID no está definido");
  }
  if (!token) {
    throw new Error("VERCEL_API_TOKEN no está definido");
  }

  const url = `https://api.vercel.com/v1/global-config/${configId}/items${teamId ? `?teamId=${teamId}` : ""}`;

  const items = await Promise.all(values.map(async ({ key, value }) => ({
    operation: (await readItem(key)) === undefined ? "create" : "update",
    key, value,
  })));
  const res = await fetch(url, {
    signal: AbortSignal.timeout(8000),
    method: "PATCH",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ items }),
  });

  if (!res.ok) {
    throw new Error("No se pudo guardar el contenido");
  }
}

export async function saveConfigValue(key: string, value: string) {
  await saveConfigValues([{ key, value }]);
}
export const contentKeys = ["whatIDo", "goals", "whatIDoPoints", "goalsPoints"] as const;

export async function readContent(defaults: {
  whatIDo: string; goals: string; whatIDoPoints: readonly string[]; goalsPoints: readonly string[];
}) {
  const [whatIDo, goals, work, targets] = await Promise.all(contentKeys.map(getConfigValue));
  function points(value: string | undefined, fallback: readonly string[]) {
    const lines = value?.split("\n").map(line => line.trim()).filter(Boolean);
    return lines?.length ? lines : [...fallback];
  }
  return {
    whatIDo: whatIDo?.trim() || defaults.whatIDo,
    goals: goals?.trim() || defaults.goals,
    whatIDoPoints: points(work, defaults.whatIDoPoints),
    goalsPoints: points(targets, defaults.goalsPoints),
  };
}

export async function approvedFile(key: "photoUrl" | "cvUrl") {
  const value = await getConfigValue(key);
  if (!value?.startsWith("/api/files/")) return;
  try {
    const name = decodeURIComponent(value.slice(11));
    if (!/^[\p{L}\p{N} _().-]{1,180}$/u.test(name)) return;
    if (key === "cvUrl" ? /\.pdf$/i.test(name) : /\.(jpe?g|png|webp)$/i.test(name)) {
      return "/api/files/" + encodeURIComponent(name);
    }
  } catch { return; }
}
