# Quiz de Inglês

Aplicativo desktop para praticar traduções em inglês com questões de múltipla escolha, intervalos configuráveis e acompanhamento do resultado. A interface usa Electron; conjuntos, gabaritos, respostas, configurações e temporizadores ficam no MySQL.

## O que o aplicativo faz

- Importa um arquivo JSON com conjuntos de questões e valida seus dados antes de gravá-los em uma transação. Respostas presentes no arquivo são preservadas. Se houver outro conjunto com o mesmo título, é possível cancelar ou importar como conjunto separado.
- Apresenta a primeira questão pendente. Depois da resposta, mostra o gabarito e a explicação e espera o intervalo configurado antes de apresentar a próxima.
- Permite pausar, retomar, antecipar a próxima questão e voltar à anterior. Voltar limpa a resposta anterior para que ela possa ser refeita.
- Ao terminar um conjunto, exibe acertos e erros em gráfico, com quantidades e percentuais. É possível refazer as erradas ou reiniciar todas após confirmação.
- Ao fechar a janela, mantém o aplicativo na bandeja do Windows; para encerrá-lo, use **Sair** no menu da bandeja. O aplicativo precisa estar em execução para reabrir uma questão automaticamente.

## Requisitos

- Windows, para o fluxo de executável incluído.
- Node.js e npm para instalar as dependências, executar em desenvolvimento e gerar o executável.
- MySQL acessível pelo aplicativo e uma conta com acesso à base e às tabelas do quiz.
- A chave pública RSA confiável da instância MySQL, quando ela utilizar autenticação `caching_sha2_password` sem TLS. Obtenha a chave diretamente da administração da sua instância; não use uma chave recebida de origem não verificada.

## Preparar o banco

Os scripts criam a estrutura, mas **não importam exercícios**. Em uma base nova, execute nesta ordem no seu cliente MySQL:

1. [`schema.sql`](schema.sql): cria a base `quiz_ingles`, caso não exista, e as cinco tabelas principais. As tabelas são criadas sem `IF NOT EXISTS`; não execute novamente sobre uma estrutura existente.
2. [`mysql-configuracao.sql`](mysql-configuracao.sql): cria as tabelas de configuração e temporizador e inicializa o intervalo. Esse script deve ser executado com `quiz_ingles` selecionada.

A importação de exercícios é feita na interface, pelo botão **Importar arquivo JSON**. O repositório inclui um [arquivo de exemplo](examples/exercicios-exemplo.json) sem respostas pessoais.

### Modelo de dados

| Tabela | Função |
| --- | --- |
| `conjunto_exercicios` | Título, data de conclusão e contadores do conjunto. |
| `questao` | Enunciado, explicação, categoria e ordem dentro do conjunto. |
| `alternativa` | Código, texto e explicação opcional de cada alternativa. |
| `gabarito` | Alternativa correta de cada questão. |
| `resposta` | Resposta atual; ausência de registro indica questão pendente. |
| `quiz_configuracao` | Intervalo e conjunto selecionado. |
| `quiz_temporizador` | Estado e tempo restante ou prazo por conjunto. |

A coluna `quantidae_acertos` mantém a grafia usada pelo banco existente. Os contadores e a data de conclusão são atualizados quando respostas são alteradas. O sistema mantém apenas a resposta atual: refazer questões não gera histórico de tentativas. A importação de um conjunto já concluído preserva respostas e contadores, mas deixa a data de conclusão vazia, pois o JSON não informa quando ele foi concluído.

## Configurar e executar

Instale as dependências:

```powershell
npm ci
```

Copie `.env.example` para `.env` na pasta do projeto e ajuste os valores:

```powershell
Copy-Item .env.example .env
```

O `.env` contém informações locais e é ignorado pelo Git. A senha pode ficar vazia para usar a credencial protegida do Windows, quando existir; se você preencher a senha no `.env`, ela ficará em texto simples no seu computador. Valores já definidos no ambiente têm prioridade sobre os do arquivo. O executável procura primeiro um `.env` ao lado dele; quando está em `dist` dentro do projeto, usa o `.env` do projeto se não houver um junto ao executável. Uma versão copiada para outra pasta precisa de um `.env` junto ao executável ou variáveis de ambiente configuradas.

Campos disponíveis:

| Variável | Padrão | Uso |
| --- | --- | --- |
| `QUIZ_DB_HOST` | `127.0.0.1` | Endereço do servidor MySQL. |
| `QUIZ_DB_PORT` | `3306` | Porta do servidor. |
| `QUIZ_DB_USER` | `root` | Usuário MySQL. |
| `QUIZ_DB_NAME` | `quiz_ingles` | Base de dados. |
| `QUIZ_DB_PASSWORD` | vazia | Senha; tem prioridade sobre a senha protegida salva localmente. |
| `QUIZ_DB_PUBLIC_KEY` | não definida | Caminho da chave pública RSA confiável do servidor. |

Para o host local, quando `QUIZ_DB_PUBLIC_KEY` não está definida, o aplicativo procura `mysql-public-key.pem` na pasta do código. Esse arquivo é específico de cada servidor e não está no repositório. Ele pode ser colocado localmente no projeto ou indicado pela variável de ambiente. A chave protege a autenticação RSA; **não ativa TLS para as consultas**. Se a instância for recriada e gerar outra chave, obtenha a nova chave por um canal confiável e atualize a configuração.

Para definir a senha somente na sessão atual do PowerShell, sem digitá-la no comando:

```powershell
$senhaQuiz = Read-Host 'Senha do MySQL' -AsSecureString
$ponteiroQuiz = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($senhaQuiz)
try {
    $env:QUIZ_DB_PASSWORD = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($ponteiroQuiz)
} finally {
    [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($ponteiroQuiz)
}
npm start
```

O aplicativo também pode ler uma senha previamente salva com a proteção do Windows para o usuário atual. Não coloque senhas no código, em JSON de exercícios ou em arquivos versionados. O MySQL precisa estar disponível quando o aplicativo for iniciado.

## Formato do JSON

```json
{
  "titulo": "Exemplo de tradução",
  "totalQuestoes": 1,
  "questoes": [
    {
      "id": 1,
      "nivel": "BASICO",
      "categoria": "SAUDACOES",
      "enunciado": "Bom dia.",
      "alternativas": [
        { "id": "A", "texto": "Good morning." },
        { "id": "B", "texto": "Good night." },
        { "id": "C", "texto": "Goodbye." }
      ],
      "minhaResposta": null,
      "gabarito": "A",
      "explicacao": "Good morning é uma saudação usada pela manhã."
    }
  ]
}
```

O título e o enunciado são obrigatórios; IDs das questões devem ser inteiros positivos e únicos no arquivo. Cada questão deve ter exatamente três alternativas com códigos `A`, `B` e `C`; o gabarito e uma resposta preenchida devem apontar para uma delas. `totalQuestoes`, quando informado, deve corresponder ao tamanho da lista. Cada alternativa também pode ter uma `explicacao` opcional. O arquivo original não é alterado pela importação.

## Executável Windows

Com as dependências instaladas e a chave pública confiável configurada, execute:

```powershell
npm run build:win
```

O executável e seus arquivos auxiliares são gerados em `dist/Quiz-Ingles-v<versão>`, usando a versão do `package.json`. Repetir a geração da mesma versão cria sufixos como `-build2`, sem sobrescrever pastas anteriores. Mantenha os arquivos da pasta gerada juntos. O executável usa a conexão MySQL configurada no ambiente e precisa de acesso ao banco; ele não embute os exercícios.

## Testes e estrutura

```powershell
npm test
```

Os testes automatizados incluídos verificam a validação de importação e a configuração da chave; eles não substituem testes de integração com uma base MySQL isolada.

- `main.js`: janela Electron, IPC e seleção de arquivo.
- `preload.js`: API exposta de forma isolada para a interface.
- `renderer.js`, `index.html`, `style.css`: apresentação e interações.
- `mysql-quiz.js`: conexão, consultas, operações transacionais e temporizadores.
- `mysql-credentials.js`: leitura e gravação da senha protegida pelo Windows.
- `json-import.js`: validação do formato de importação.
- `schema.sql` e `mysql-configuracao.sql`: estrutura da base.
- `build-windows.js`: montagem da distribuição Windows.

## Dados e privacidade

O repositório não inclui bancos, cópias de segurança, arquivos pessoais de exercícios ou respostas, credenciais, chave pública específica de uma instalação, dependências instaladas ou executáveis gerados. O arquivo de exemplo é fictício. Ao exportar ou compartilhar um conjunto, confira se `minhaResposta` contém informações que você deseja compartilhar.
