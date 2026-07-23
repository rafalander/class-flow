# Class Flow

SaaS multi-tenant para gestão de aulas, voltado a professores particulares e pequenas escolas (inglês, matemática, reforço escolar, cursinhos, música, etc.).

Documentação completa da arquitetura em [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## Stack

- **Backend:** Laravel 11 (PHP 8.3), API REST, autenticação via Sanctum
- **Frontend:** React 18 + TypeScript + Vite
- **Banco:** MySQL 8.4
- **Cache/Filas:** Redis 7
- **E-mail (dev):** Mailpit
- **Infra local:** Docker + Docker Compose

## Subindo o ambiente local

Pré-requisito: Docker Desktop instalado e em execução.

```bash
git clone <url-do-repositorio>
cd class-flow
docker compose up -d --build
```

O primeiro `up` faz o build das imagens, instala as dependências do backend (`composer install`) e do frontend (`npm install`) automaticamente, gera a `APP_KEY` e roda as migrations — não é necessário nenhum passo manual adicional.

### Serviços disponíveis

| Serviço            | URL                                      |
|--------------------|-------------------------------------------|
| Frontend (React)   | http://localhost:5173                     |
| API (Laravel)      | http://localhost:8000                     |
| Mailpit (e-mails)  | http://localhost:8025                     |
| MySQL              | localhost:3306 (`class_flow`/`class_flow`/`secret`) |
| Redis              | localhost:6379                            |

### Popular dados de exemplo

```bash
docker compose exec backend php artisan db:seed
```

Cria um plano (`Starter`), um tenant de demonstração (`Professor Demo`) e um usuário (`demo@classflow.com.br`).

### Comandos úteis

```bash
# logs de um serviço
docker compose logs -f backend

# executar comandos artisan
docker compose exec backend php artisan migrate
docker compose exec backend php artisan tinker

# executar comandos npm no frontend
docker compose exec frontend npm run lint

# parar tudo
docker compose down

# parar tudo e apagar os volumes (banco, redis, node_modules)
docker compose down -v
```

## Estrutura do repositório

```
class-flow/
  backend/    # API Laravel
  frontend/   # SPA React + TypeScript
  docker/     # Dockerfiles e configs (php, nginx, frontend)
  docs/       # documentação de arquitetura
  docker-compose.yml
```

## Fluxo de desenvolvimento

- Branches permanentes: `main` (produção) e `develop` (integração). Nunca fazer merge direto para `main`.
- Novas funcionalidades: branch a partir de `develop`, nomeada `feature/...`, `fix/...`, `refactor/...` ou `chore/...`.
- Commits seguem [Conventional Commits](https://www.conventionalcommits.org/) em português (`feat:`, `fix:`, `refactor:`, `docs:`, `chore:`).
