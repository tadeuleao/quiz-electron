const fs = require('node:fs');
const path = require('node:path');
function credentialFile(userData){return path.join(userData,'mysql-credential.bin')}
function savePassword(safeStorage,userData,password){if(!safeStorage.isEncryptionAvailable())throw new Error('O armazenamento seguro do Windows não está disponível. Configure QUIZ_DB_PASSWORD no ambiente.');fs.mkdirSync(userData,{recursive:true});fs.writeFileSync(credentialFile(userData),safeStorage.encryptString(password));}
function readPassword(safeStorage,userData){const file=credentialFile(userData);if(!fs.existsSync(file))return '';if(!safeStorage.isEncryptionAvailable())throw new Error('Não foi possível acessar a senha protegida do MySQL.');return safeStorage.decryptString(fs.readFileSync(file));}
module.exports={savePassword,readPassword};
