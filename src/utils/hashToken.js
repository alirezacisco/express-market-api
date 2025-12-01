import { webcrypto } from 'crypto';
const { subtle } = webcrypto;
import ErrClass from './ErrClass.js';


async function hashToken(token) {
  const encoder = new TextEncoder();
  const encoded = encoder.encode(token);

  const hashBuffer = await subtle.digest("SHA-256", encoded);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  const hashHex = hashArray.map(b => b.toString(16).padStart(2, "0")).join("");
  return hashHex;
}

export default hashToken;