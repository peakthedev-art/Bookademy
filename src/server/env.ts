export function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing environment variable: ${name} (check your .env file)`);
  }
  return value;
}

export function isLocalHost(host: string): boolean {
  return host === "127.0.0.1" || host === "localhost";
}
