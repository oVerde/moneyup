import fileSystem from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { sendErrorResponse } from './http-helpers.js';

const CURRENT_FOLDER = path.dirname(fileURLToPath(import.meta.url));
const CLIENT_FOLDER = path.resolve(CURRENT_FOLDER, '../../client');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.json': 'application/json; charset=utf-8',
};

export async function serveStaticClientFile(requestPath, response) {
  const safeRelativePath = path.normalize(requestPath === '/' ? 'index.html' : requestPath.slice(1));
  let fullFilePath = path.join(CLIENT_FOLDER, safeRelativePath);

  const isInsideClientFolder =
    fullFilePath === CLIENT_FOLDER ||
    fullFilePath.startsWith(`${CLIENT_FOLDER}${path.sep}`);

  if (!isInsideClientFolder) {
    sendErrorResponse(response, 403, 'Access denied.');
    return;
  }

  try {
    const fileStatistics = await fileSystem.stat(fullFilePath);
    if (fileStatistics.isDirectory()) {
      fullFilePath = path.join(fullFilePath, 'index.html');
    }
    const content = await fileSystem.readFile(fullFilePath);
    const extension = path.extname(fullFilePath).toLowerCase();
    response.writeHead(200, {
      'Content-Type': MIME_TYPES[extension] || 'application/octet-stream',
      'Cache-Control': 'no-store',
    });
    response.end(content);
  } catch {
    try {
      const indexHtml = await fileSystem.readFile(path.join(CLIENT_FOLDER, 'index.html'));
      response.writeHead(200, {
        'Content-Type': 'text/html; charset=utf-8',
        'Cache-Control': 'no-store',
      });
      response.end(indexHtml);
    } catch {
      sendErrorResponse(response, 404, 'File not found.');
    }
  }
}
