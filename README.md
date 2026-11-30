# MIMO — Gestor Financeiro Pessoal

O MIMO é uma aplicação web desenvolvida para auxiliar na organização e no controle das finanças pessoais. A plataforma permite cadastrar receitas e despesas, acompanhar o saldo financeiro e visualizar os gastos por categoria.

## Funcionalidades

- Cadastro de receitas e despesas.
- Listagem das movimentações financeiras.
- Edição e exclusão de movimentações.
- Filtro de movimentações por categoria.
- Identificação das categorias por cores.
- Cálculo automático do saldo atual, total de receitas e total de despesas.
- Gráfico de pizza para visualização das despesas por categoria.

## Tecnologias utilizadas

**Front-end**
- Angular
- TypeScript
- HTML5
- CSS3

**Back-end**
- Node.js
- Express
- MongoDB
- Mongoose

## Estrutura do projeto

```text
Af_Mimo/
├── backend/
│   ├── config/
│   ├── models/
│   ├── routes/
│   ├── .env
│   ├── package.json
│   └── server.js
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   └── app/
│   │       ├── services/
│   │       ├── app.ts
│   │       ├── app.html
│   │       └── app.css
│   ├── angular.json
│   └── package.json
│
└── README.md
```

## Pré-requisitos

Para executar o projeto, é necessário ter instalado:

- [Node.js](https://nodejs.org/)
- npm
- Acesso a um banco de dados MongoDB.

## Como executar o projeto

O front-end e o back-end devem ser executados em terminais separados.

### 1. Back-end

Acesse a pasta do back-end:

```bash
cd backend
```

Instale as dependências:

```bash
npm install
```

Configure o arquivo `.env` dentro da pasta `backend`:

```env
MONGODB_URI=sua_string_de_conexao
PORT=3000
```

Substitua `sua_string_de_conexao` pela URL de conexão do seu MongoDB.

Inicie o servidor:

```bash
npm run dev
```

O back-end estará disponível em:

`http://localhost:3000`

### 2. Front-end

Abra outro terminal e acesse a pasta do front-end:

```bash
cd frontend
```

Instale as dependências:

```bash
npm install
```

Inicie a aplicação:

```bash
npm start
```

Acesse no navegador:

`http://localhost:4200`

## API — Movimentações

A API REST realiza as operações CRUD (Create, Read, Update e Delete) das movimentações financeiras.

| Método HTTP | Rota | Descrição |
|---|---|---|
| GET | `/api/movimentacoes` | Lista as movimentações |
| POST | `/api/movimentacoes` | Cadastra uma movimentação |
| PUT | `/api/movimentacoes/:id` | Atualiza uma movimentação |
| DELETE | `/api/movimentacoes/:id` | Exclui uma movimentação |

A comunicação entre o front-end e o back-end é realizada por meio de requisições HTTP, com troca de dados no formato JSON.

## Modelo de movimentação

Cada movimentação possui os seguintes campos:

- `descricao`: descrição da movimentação.
- `tipo`: receita ou despesa.
- `categoria`: categoria financeira.
- `valor`: valor da movimentação.
- `data`: data de registro.

## Observações

- O back-end deve estar em execução para que o front-end consiga acessar os dados.
- O arquivo `.env` contém informações privadas de conexão com o banco de dados e não deve ser enviado ao GitHub.
- O gráfico de pizza apresenta a distribuição das despesas por categoria.

## Projeto acadêmico

MIMO — Gestor Financeiro Pessoal.

Desenvolvido como projeto acadêmico de programação web.