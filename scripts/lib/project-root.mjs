import {fileURLToPath} from 'node:url';

// Script placement must not change the location of audio, caches or documents.
export const ROOT = fileURLToPath(new URL('../../', import.meta.url));
