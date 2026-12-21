import fileSystem from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const currentFolder = path.dirname(fileURLToPath(import.meta.url));
const environmentFilePath = path.resolve(currentFolder, '../.env');

if (fileSystem.existsSync(environmentFilePath)) {
  const lines = fileSystem.readFileSync(environmentFilePath, 'utf8').split(/\r?\n/);

  for (const line of lines) {
    const trimmedLine = line.trim();
    if (!trimmedLine || trimmedLine.startsWith('#')) {
      continue;
    }

    const equalsIndex = trimmedLine.indexOf('=');
    if (equalsIndex <= 0) {
      continue;
    }

    const variableName = trimmedLine.slice(0, equalsIndex).trim();
    const variableValue = trimmedLine.slice(equalsIndex + 1).trim().replace(/^['"]|['"]$/g, '');

    if (!(variableName in process.env)) {
      process.env[variableName] = variableValue;
    }
  }
}
