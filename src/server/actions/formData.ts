export function readText(formData: FormData, name: string): string {
  const value = formData.get(name);
  return typeof value === "string" ? value.trim() : "";
}

export function readPositiveInteger(formData: FormData, name: string): number | null {
  const text = readText(formData, name);
  return /^[1-9]\d{0,9}$/.test(text) ? Number(text) : null;
}

export function readCheckbox(formData: FormData, name: string): boolean {
  return formData.get(name) === "on";
}
