export const field = (form, name) => String(form.get(name) ?? '').trim();

export function textField(form, name, max, required = true) {
  const value = field(form, name);
  if ((required && !value) || value.length > max) throw new Error(name + ' must contain ' + (required ? '1–' : 'up to ') + max + ' characters.');
  return value;
}

export function numberField(form, name, min, max, { optional = false, decimal = false } = {}) {
  const raw = field(form, name);
  if (optional && !raw) return null;
  const value = Number(raw);
  if (!raw || !Number.isFinite(value) || (!decimal && !Number.isInteger(value)) || value < min || value > max) {
    throw new Error(name + ' must be between ' + min + ' and ' + max + '.');
  }
  return value;
}

export function emailField(form) {
  const email = textField(form, 'Email', 254).toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error('Enter a valid email address.');
  return email;
}

export const failure = (error) => ({ error: error.code ? 'The change could not be saved. Check your entries and try again.' : error.message });

export async function audit(tx, actorId, action, targetEntity, details = {}) {
  await tx.auditLog.create({ data: { actorId, action, targetEntity, details } });
}
