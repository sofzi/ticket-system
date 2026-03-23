# Sistema de Gestão de Tickets - Guia de Execução

Este projeto é composto por duas aplicações separadas:
- **Backend**: API REST Django (Python)
- **Frontend**: Aplicação Next.js (React + TypeScript)

---

## Pré-requisitos

| Componente | Requisitos |
|------------|------------|
| Backend | Python 3.11+, pip |
| Frontend | Node.js 18+, npm |

---

## Executando com Docker (Recomendado)

### Usando Docker Compose

Na raiz do projeto (pasta que contém `backend/` e `frontend/`):

```bash
# Construir e executar todos os serviços
docker-compose up --build

# Ou em segundo plano
docker-compose up -d
```

Os serviços ficarão disponíveis em:
- **Frontend**: http://localhost:3000
- **Backend**: http://localhost:8000

---

## Executando Localmente (Sem Docker)

### 1. Backend (Django)

Navegue para a pasta do backend:

```bash
cd backend
```

#### Opção A: Usando virtualenv existente

```bash
# Ativar o ambiente virtual (Windows)
venv\Scripts\activate

# Ou Linux/Mac
source venv/bin/activate
```

#### Opção B: Criar novo ambiente virtual

```bash
# Criar ambiente virtual
python -m venv venv

# Ativar (Windows)
venv\Scripts\activate

# Ou Linux/Mac
source venv/bin/activate

# Instalar dependências
pip install -r requirements.txt
```

#### Executar o servidor

```bash
# Aplicar migrações do banco de dados
python manage.py migrate

# Criar superusuário (opcional)
python manage.py createsuperuser

# Iniciar servidor
python manage.py runserver
```

O backend estará disponível em: **http://localhost:8000**

#### Endpoints disponíveis

| Endpoint | Descrição |
|----------|------------|
| `/admin/` | Painel admin do Django |
| `/api/` | API Root |
| `/api/tickets/` | Endpoints de tickets |
| `/api/users/` | Endpoints de usuários |
| `/api/auth/` | Endpoints de autenticação (login, registro) |

---

### 2. Frontend (Next.js)

Navegue para a pasta do frontend:

```bash
cd frontend
```

#### Instalar dependências

```bash
npm install
```

#### Executar o servidor de desenvolvimento

```bash
npm run dev
```

O frontend estará disponível em: **http://localhost:3000**

#### Comandos disponíveis

| Comando | Descrição |
|---------|------------|
| `npm run dev` | Iniciar servidor de desenvolvimento |
| `npm run build` | Criar build de produção |
| `npm run start` | Iniciar servidor de produção |
| `npm run lint` | Executar linter |

---

## Variáveis de Ambiente

### Backend

Crie um arquivo `.env` na pasta `backend/` com as seguintes variáveis:

```env
DEBUG=True
SECRET_KEY=sua-chave-secreta-aqui
ALLOWED_HOSTS=localhost,127.0.0.1

# Configurações de CORS
CORS_ALLOWED_ORIGINS=http://localhost:3000,http://127.0.0.1:3000

# Configurações de Banco de Dados (opcional)
DATABASE_URL=sqlite:///db.sqlite3
```

### Frontend

Crie um arquivo `.env.local` na pasta `frontend/` com:

```env
NEXT_PUBLIC_API_URL=http://localhost:8000
```

---

## Estrutura do Projeto

```
project-root/
├── backend/
│   ├── core/          # Configurações do Django
│   ├── tickets/       # App de tickets
│   ├── users/         # App de usuários
│   ├── venv/          # Ambiente virtual
│   ├── manage.py
│   ├── requirements.txt
│   └── Dockerfile
│
└── frontend/
    ├── src/
    │   └── app/       # Páginas Next.js
    ├── public/
    ├── node_modules/
    ├── package.json
    ├── next.config.ts
    └── Dockerfile
```

---

## Tecnologias Utilizadas

### Backend
- Django 5.x
- Django REST Framework
- Django REST Framework SimpleJWT (JWT Authentication)
- Django CORS Headers
- SQLite (banco de dados)

### Frontend
- Next.js 16.x
- React 19.x
- TypeScript
- TailwindCSS 4.x

---

## Solução de Problemas

### Erro de CORS no Frontend
Certifique-se de que `django-cors-headers` está configurado corretamente no `settings.py` do backend:
```python
CORS_ALLOWED_ORIGINS = ['http://localhost:3000']
```

### Porta já em uso
Se a porta 8000 ou 3000 estiver em uso, especifique outra porta:
```bash
# Backend
python manage.py runserver 8001

# Frontend
npm run dev -- -p 3001
```

### Erro ao conectar frontend com backend
Verifique se o backend está rodando e se a URL da API está correta no frontend.
