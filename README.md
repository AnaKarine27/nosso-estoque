# NossoEstoque

Aplicativo mobile de controle de estoque para pequenos comércios. Projeto da disciplina Desenvolvimento Full Stack Mobile, IFMA Campus Timon. Integrantes: Caio Fellipe e Ana Karine.

O aplicativo tem quatro abas - Início, Produtos, Categorias e Alertas. Permite cadastrar, consultar, editar e excluir produtos e categorias, buscar e filtrar produtos e ajustar quantidades. O alerta aparece quando a quantidade é igual ou inferior ao mínimo, incluindo produtos zerados. O resumo também mostra os zerados separadamente.

## Executar no computador e no celular

Instale Node.js 22.13+ ou 24 LTS, npm, Docker com Compose e Expo Go compatível com SDK 58. O terminal deve começar na pasta `NossoEstoque`. Use o mesmo Wi-Fi no computador e no celular.

### 1. Banco de dados

```bash
docker compose up -d --wait
```

Com PostgreSQL já instalado, crie um banco vazio e configure sua URL em `backend/.env`. Se a porta 5432 estiver ocupada e você quiser usar Docker, altere a porta publicada no Compose e a porta de `DATABASE_URL`.

### 2. API

Abra um terminal na pasta `backend`. Copie `.env.example` para `.env` na mesma pasta. No PowerShell, use `Copy-Item .env.example .env`. Para o PostgreSQL do Compose, a URL de exemplo funciona diretamente.

```bash
npm ci
npm run db:generate
npm run db:migrate
npm run dev
```

Abra [http://localhost:3000/api/dashboard](http://localhost:3000/api/dashboard). Em um banco vazio, os contadores começam em zero. Deixe o terminal da API aberto.

### 3. Aplicativo

Abra outro terminal na pasta `aplicacao_mobile`. Copie `.env.example` para `.env` e ajuste `EXPO_PUBLIC_API_URL` conforme o dispositivo.

| Dispositivo | URL da API |
| --- | --- |
| Celular físico | `http://IP-DO-COMPUTADOR:3000/api`. No Windows, `ipconfig` mostra o IPv4 do Wi-Fi. |
| Emulador Android do Android Studio | `http://10.0.2.2:3000/api` |
| Simulador iOS no macOS | `http://localhost:3000/api` |

```bash
npm ci
npm start
```

Escaneie o QR code com Expo Go. No emulador Android, pressione `a` no terminal do Expo. No simulador iOS, pressione `i`. Caso a API falhe no celular físico, abra `http://IP-DO-COMPUTADOR:3000/api/dashboard` no navegador do celular e confira se a porta 3000 está acessível na rede privada. Reinicie o Expo após alterar seu `.env`. Consulte a documentação sobre [execução no dispositivo](https://docs.expo.dev/get-started/start-developing/) e [compatibilidade do Expo Go](https://docs.expo.dev/troubleshooting/expo-go-version-mismatch/).
