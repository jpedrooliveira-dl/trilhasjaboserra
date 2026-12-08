# Trilhas de Jabo Serra

> Descubra as trilhas da Serra do Cipó, em Jaboticatubas (MG): dificuldade, distância, tempo e avaliação.

<p align="center">
  <img src="img/logo_trilhas_jabo-serra.jpeg" alt="Trilhas de Jabo Serra" width="200">
</p>

## Sobre o projeto

O Trilhas de Jabo Serra é um site para descobrir as trilhas da Serra do Cipó, em Jaboticatubas (MG) e Santana do Riacho (MG). A página apresenta a lista de trilhas com dificuldade, distância, tempo estimado e avaliação, servida por uma API local em Node.js.

## Status atual

- **Front-end:** pronto na versão **0.1.0**, com lista de trilhas, rodapé padronizado e logo.
- **Back-end:** em andamento.

## Tecnologias

- **Node.js** — ambiente de execução do servidor.
- **Express** — servidor web e rotas da API.
- **SQLite** (via `better-sqlite3`) — banco de dados local.
- **HTML, CSS e JavaScript puro** — sem framework, com os arquivos separados.

## Estrutura do projeto

```text
trilhas-serra-do-cipo/
├── index.html          # Página inicial com a lista de trilhas
├── style.css           # Estilos do site
├── app.js              # Busca as trilhas na API e monta a página
├── server.js           # Servidor Express e rota GET /api/trails
├── package.json        # Dependências e script de inicialização
├── package-lock.json   # Versões travadas das dependências
├── .gitignore          # Arquivos que não vão para o Git
├── img/                # Imagens do projeto (logo e arte do topo)
├── Notas/              # Relatórios e anotações internas
└── trilhas.db          # Banco SQLite, criado automaticamente na primeira execução
```

## Como rodar

Pré-requisito: ter o **Node.js** instalado.

```bash
npm install
node server.js
```

Depois abra [http://localhost:3000](http://localhost:3000) no navegador. A porta padrão é `3000` e pode ser alterada pela variável de ambiente `PORT`.

A API responde em [`GET /api/trails`](http://localhost:3000/api/trails).

## Como contribuir

Os commits seguem um padrão em inglês, com prefixo indicando o tipo de mudança:

- `feat:` nova funcionalidade
- `fix:` correção de erro
- `docs:` documentação
- `style:` ajustes de estilo e formatação

Exemplo: `feat: add trail detail page`

## Licença

Este projeto ainda não possui licença. É um projeto pessoal em desenvolvimento.

---

**João Pedro**
joaopedroo.dev@protonmail.com
Minas Gerais
