const fs = require('node:fs');
const path = require('node:path');
const root = __dirname;
const dist = process.env.QUIZ_ELECTRON_DIST || path.dirname(require('electron'));
const electronExe = path.join(dist, 'electron.exe');
if (process.platform !== 'win32') throw new Error('A geração deste executável deve ser feita no Windows.');
if (!fs.existsSync(electronExe)) throw new Error('Electron não encontrado. Execute npm install antes de gerar o executável.');
const outRoot = path.join(root, 'dist');
fs.mkdirSync(outRoot, { recursive: true });
const version = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8')).version;
if (typeof version !== 'string' || !/^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/.test(version)) throw new Error('Informe uma versão válida no package.json, por exemplo 1.0.0.');
let output;
for (let attempt = 1; ; attempt++) {
  const suffix = attempt === 1 ? '' : `-build${attempt}`;
  const candidate = path.join(outRoot, `Quiz-Ingles-v${version}${suffix}`);
  try { fs.mkdirSync(candidate); output = candidate; break; }
  catch (err) { if (err.code !== 'EEXIST') throw err; }
}
try {
  fs.cpSync(dist, output, {recursive:true});
  fs.renameSync(path.join(output, 'electron.exe'), path.join(output, 'Quiz de Ingles.exe'));
  const appDir = path.join(output, 'resources', 'app');
  fs.mkdirSync(appDir, {recursive:true});
  for (const name of ['package.json','main.js','mysql-quiz.js','mysql-credentials.js','env-config.js','json-import.js','preload.js','index.html','renderer.js','style.css']) fs.copyFileSync(path.join(root,name),path.join(appDir,name));
  const publicKey = process.env.QUIZ_DB_PUBLIC_KEY || path.join(root,'mysql-public-key.pem');
  if (!fs.existsSync(publicKey)) throw new Error('Configure QUIZ_DB_PUBLIC_KEY ou adicione mysql-public-key.pem com a chave pública confiável do MySQL.');
  fs.copyFileSync(publicKey,path.join(appDir,'mysql-public-key.pem'));
  fs.cpSync(path.join(root,'node_modules'),path.join(appDir,'node_modules'),{recursive:true,filter:src=>!src.includes(path.join('node_modules','electron'))});
  fs.writeFileSync(path.join(output,'LEIA-ME.txt'), 'Abra Quiz de Ingles.exe e mantenha todos os arquivos desta pasta juntos.\r\nAs questões e as respostas são armazenadas no MySQL configurado nesta máquina.\r\n', 'utf8');
  console.log(`Executável criado em: ${path.join(output,'Quiz de Ingles.exe')}`);
} catch (err) {
  console.error(`Não foi possível concluir a geração. A pasta incompleta foi mantida em ${output}.`);
  throw err;
}
