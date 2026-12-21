const fileSystem = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const { app: electronApplication, BrowserWindow } = require('electron');

const CLIENT_FOLDER = path.join(__dirname, 'client');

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

let fileServer = null;

function startClientServer() {
  return new Promise((resolve) => {
    fileServer = http.createServer((request, response) => {
      const urlPath = request.url.split('?')[0];
      const relativePath = urlPath === '/' ? 'index.html' : urlPath.slice(1);
      const fullFilePath = path.join(CLIENT_FOLDER, relativePath);

      const isInsideClientFolder =
        fullFilePath === CLIENT_FOLDER ||
        fullFilePath.startsWith(`${CLIENT_FOLDER}${path.sep}`);

      if (!isInsideClientFolder) {
        response.writeHead(403);
        response.end();
        return;
      }

      fileSystem.readFile(fullFilePath, (error, content) => {
        if (error) {
          response.writeHead(404);
          response.end();
          return;
        }
        const extension = path.extname(fullFilePath).toLowerCase();
        response.writeHead(200, {
          'Content-Type': MIME_TYPES[extension] || 'application/octet-stream',
        });
        response.end(content);
      });
    });

    fileServer.listen(0, '127.0.0.1', () => {
      const port = fileServer.address().port;
      resolve(`http://127.0.0.1:${port}/index.html`);
    });
  });
}

async function createWindow() {
  const applicationUrl = await startClientServer();
  const mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    title: 'MoneyUP!',
  });

  mainWindow.loadURL(applicationUrl);
}

electronApplication.whenReady().then(createWindow);

electronApplication.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});

electronApplication.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    electronApplication.quit();
  }
});

electronApplication.on('will-quit', () => {
  if (fileServer) {
    fileServer.close();
  }
});