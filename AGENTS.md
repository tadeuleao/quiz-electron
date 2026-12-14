# Instruções para agentes

- Aplicativo desktop Electron para prática de inglês, com MySQL como fonte dos conjuntos, respostas, configurações e temporizadores. Não use os JSONs locais como persistência das respostas.
- `main.js` cria a janela e registra handlers IPC; `preload.js` expõe a API isolada; `renderer.js`, `index.html` e `style.css` compõem a interface. Mantenha `contextIsolation` habilitado e Node desabilitado no renderer.
- `mysql-quiz.js` contém consultas, transações, contagem e temporizador; `json-import.js` valida arquivos antes da importação transacional. `schema.sql` e `mysql-configuracao.sql` criam o esquema em bases novas, nesta ordem.
- Preserve respostas e operações já realizadas. Nunca execute scripts destrutivos ou importações sobre uma base existente durante testes; use uma base de teste isolada.
- A chave pública local e credenciais são específicas do ambiente: não as inclua no repositório nem desabilite a verificação da chave para contornar erro de conexão. Não exponha senhas em logs, exemplos ou comandos.
- Para mudanças, execute `npm test`; mudanças na persistência exigem também validação em MySQL de teste, sem acessar dados reais. Para distribuição Windows, execute `npm run build:win` após configurar a chave pública local.
- A coluna `quantidae_acertos` está escrita assim no esquema existente: não a renomeie sem migração compatível.
