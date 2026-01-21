# StackShop App

A modern e-commerce platform built with TanStack Start.

## Getting Started

### Clone the repository and navigate to the project folder

```bash
git clone https://github.com/kimseurhor/task_managment.git
cd task_managment
```

### Install dependencies

```bash
npm install
```

### Configure environment variables

Create a `.env` file in the root directory

Add your PostgreSQL connection string:

```
DATABASE_URL=postgresql://user:password@localhost:5432/task_management
```
### Connect to PostgreSQL 

```bash
psql -U postgres -h localhost
```

### Create the database

```bash
CREATE DATABASE db_name;
```

### Run database migrations

```bash
npm run db:migrate
```

### Seed the database with sample data

```bash
npm run db:seed
```

### Start the development server

```bash
npm run dev
```

### Open the app in your browser

```
http://localhost:3000
```
