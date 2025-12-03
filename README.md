# Burn on read service

A simple Express + TypeScript application that allows users to create self-destructing messages.
A message can be viewed only once — after that it is permanently deleted from the server.

## How it works

- User writes a secret message.
- The server sanitizes the input and stores it inside a temporary file.
- The app generates a unique one-time link.
- When someone opens this link, the message is displayed once.
- Immediately after viewing, the file is deleted from the server.

## Tech stack

- Express.js with TypeScript
- Nunjucks templates
- Bootstrap 5 for UI
- File-based storage (no database)

### Project setup

```bash
$ npm install
```

### Start the server

```bash
$ npm run dev
```

### The app will be available at:

```bash
$ http://localhost:3000
```
