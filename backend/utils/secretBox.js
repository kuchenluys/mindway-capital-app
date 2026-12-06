import crypto from 'crypto';

// Cifra secretos (por ejemplo, el token de IBKR) antes de guardarlos en la base de datos.
// AES-256-GCM con una clave derivada de BROKER_SECRET (o JWT_SECRET si no existe).
const key = () =>
  crypto
    .createHash('sha256')
    .update(process.env.BROKER_SECRET || process.env.JWT_SECRET || 'your-secret-key')
    .digest();

export const encrypt = (plain) => {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', key(), iv);
  const data = Buffer.concat([cipher.update(String(plain), 'utf8'), cipher.final()]);
  return [iv, cipher.getAuthTag(), data].map((b) => b.toString('base64')).join('.');
};

export const decrypt = (boxed) => {
  const [iv, tag, data] = String(boxed).split('.').map((s) => Buffer.from(s, 'base64'));
  const decipher = crypto.createDecipheriv('aes-256-gcm', key(), iv);
  decipher.setAuthTag(tag);
  return Buffer.concat([decipher.update(data), decipher.final()]).toString('utf8');
};

