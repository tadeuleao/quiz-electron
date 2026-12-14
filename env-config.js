const fs = require('node:fs');
const path = require('node:path');
const dotenv = require('dotenv');

function resolveEnvPath({ isPackaged, appRoot, executablePath }) {
  if (!isPackaged) return path.join(appRoot, '.env');
  const executableDir = path.dirname(executablePath);
  const besideExecutable = path.join(executableDir, '.env');
  if (fs.existsSync(besideExecutable)) return besideExecutable;
  const distDir = path.dirname(executableDir);
  if (path.basename(distDir).toLowerCase() === 'dist') {
    const projectDir = path.dirname(distDir);
    if (fs.existsSync(path.join(projectDir, 'package.json'))) return path.join(projectDir, '.env');
  }
  return besideExecutable;
}

function loadEnvironment(options, env = process.env) {
  const file = resolveEnvPath(options);
  if (!fs.existsSync(file)) return { path: file, loaded: false };
  const result = dotenv.config({ path: file, processEnv: env, override: false, quiet: true });
  if (result.error) throw new Error('Não foi possível ler o arquivo .env. Verifique as permissões.');
  return { path: file, loaded: true };
}
module.exports = { resolveEnvPath, loadEnvironment };
