const { app, BrowserWindow, ipcMain, Tray, Menu, nativeImage, Notification, safeStorage } = require('electron');
const path = require('node:path');
const fs = require('node:fs');
const { MysqlQuiz, connectionOptions } = require('./mysql-quiz');
const { savePassword, readPassword } = require('./mysql-credentials');
const { validateImport } = require('./json-import');
const { loadEnvironment } = require('./env-config');
let window, tray, quiz, ticker, quitting = false;
const appRoot = __dirname;

async function send() { if (window && !window.isDestroyed()) window.webContents.send('quiz:state', await quiz.snapshot()); }
function show() { if (!window) return; window.show(); window.restore(); window.focus(); }
function createWindow() {
  window = new BrowserWindow({width: 1050, height: 760, minWidth: 700, minHeight: 600, backgroundColor: '#f5f4ed', webPreferences: {preload: path.join(appRoot, 'preload.js'), contextIsolation: true, nodeIntegration: false}});
  window.loadFile(path.join(appRoot, 'index.html'));
  window.on('close', e => { if (!quitting) { e.preventDefault(); window.hide(); } });
}
app.whenReady().then(async () => {
  try { loadEnvironment({isPackaged:app.isPackaged,appRoot,executablePath:process.execPath}); } catch (err) { require('electron').dialog.showErrorBox('Não foi possível carregar a configuração',err.message); app.quit(); return; }
  if (process.argv.includes('--save-mysql-credential')) { try { if (!process.env.QUIZ_DB_PASSWORD) throw new Error('Senha não informada.'); savePassword(safeStorage, app.getPath('userData'), process.env.QUIZ_DB_PASSWORD); app.exit(0); } catch (err) { console.error(err.message); app.exit(1); } return; }
  try { const options=connectionOptions(); if (!process.env.QUIZ_DB_PASSWORD) options.password=readPassword(safeStorage,app.getPath('userData')); quiz = await MysqlQuiz.open(options); } catch (err) { require('electron').dialog.showErrorBox('Não foi possível abrir o quiz', err.message); app.quit(); return; }
  createWindow();
  const icon = nativeImage.createFromDataURL('data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAAJUlEQVQ4T2NkoBAwUqifgYGB4T8DA8N/BgYGhv8MDAz/GaQBAEguBBH91szoAAAAAElFTkSuQmCC');
  tray = new Tray(icon); tray.setToolTip('Quiz de inglês'); tray.setContextMenu(Menu.buildFromTemplate([{label:'Abrir quiz',click:show},{label:'Sair',click:()=>{quitting=true; app.quit();}}])); tray.on('double-click', show);
  ipcMain.handle('quiz:import', async () => {
    const selected=await require('electron').dialog.showOpenDialog(window,{title:'Importar exercícios',properties:['openFile'],filters:[{name:'Arquivo JSON',extensions:['json']}]});
    if(selected.canceled || !selected.filePaths.length) return null;
    const filename=selected.filePaths[0];
    const info=await fs.promises.stat(filename);
    if(info.size>10*1024*1024) throw new Error('O arquivo excede o limite de 10 MB.');
    let json;try{json=JSON.parse((await fs.promises.readFile(filename,'utf8')).replace(/^\uFEFF/,''));}catch(err){throw new Error('Não foi possível ler o JSON. Verifique o formato e a codificação UTF-8.');}
    const data=validateImport(json);
    const duplicate=(await quiz.sets()).some(s=>s.titulo.toLocaleLowerCase('pt-BR')===data.titulo.toLocaleLowerCase('pt-BR'));
    if(duplicate){const result=await require('electron').dialog.showMessageBox(window,{type:'warning',buttons:['Cancelar','Importar outro conjunto'],defaultId:0,cancelId:0,title:'Conjunto com mesmo título',message:'Já existe um conjunto com este título.',detail:'A importação criará um conjunto separado e não substituirá as respostas existentes.'});if(result.response!==1)return null;}
    const imported=await quiz.importDocument(data);
    try { await quiz.select(imported.id); await send(); } catch (err) { imported.aviso='O conjunto foi salvo, mas não foi possível selecioná-lo automaticamente. Atualize a lista.'; }
    return imported;
  });
  ipcMain.handle('quiz:get', () => quiz.snapshot());
  ipcMain.handle('quiz:select', async (_e, name) => { await quiz.select(name); await send(); });
  ipcMain.handle('quiz:answer', async (_e, id) => { const result=await quiz.answer(id); await send(); return result; });
  ipcMain.handle('quiz:restart', async (_e, scope) => { await quiz.restart(scope); await send(); });
  ipcMain.handle('quiz:previous', async () => { await quiz.previous(); await send(); });
  ipcMain.handle('quiz:next', async () => { await quiz.next(); await send(); });
  ipcMain.handle('quiz:pause', async () => { await quiz.pause(); await send(); });
  ipcMain.handle('quiz:resume', async () => { await quiz.resume(); await send(); });
  ipcMain.handle('quiz:interval', async (_e, value) => { await quiz.setInterval(value); await send(); });
  let checking=false; ticker = setInterval(async () => { if(checking)return; checking=true;try { if(await quiz.tick()) { await send(); show(); if (Notification.isSupported()) new Notification({title:'Hora de praticar inglês',body:'Uma nova questão está pronta para você.'}).show(); } } catch(err) { console.error('Falha ao verificar temporizador:',err.message); } finally {checking=false;} }, 1000);
});
app.on('before-quit', () => { quitting=true; clearInterval(ticker); });
app.on('window-all-closed', e => e.preventDefault());
