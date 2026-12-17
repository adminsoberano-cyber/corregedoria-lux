# Corregedoria LUX — Hospital Lomita

Aplicação Node.js/Express com PostgreSQL, formulário público e painel privado.

## Variáveis de ambiente obrigatórias

- `DATABASE_URL`: URL de ligação PostgreSQL (Neon ou outro fornecedor).
- `SESSION_SECRET`: segredo aleatório longo, único.
- `ADMIN_USER`: utilizador da liderança.
- `ADMIN_PASSWORD`: palavra-passe forte da liderança.
- `NODE_ENV=production`

**Não coloques credenciais no GitHub.** Configura-as apenas no painel do serviço de alojamento.

## Publicar no Render

1. Cria uma base de dados PostgreSQL (Neon ou Render) e copia a connection string.
2. No Render, cria um **New Web Service** e liga este repositório.
3. Runtime: Node. Build command: `npm install`. Start command: `npm start`.
4. Adiciona as variáveis de ambiente acima.
5. Faz deploy. O serviço cria automaticamente as tabelas necessárias.

O PostgreSQL guarda as candidaturas e sessões; não depende do disco temporário do servidor.

## Endereços

- Formulário: `/`
- Painel da liderança: `/admin.html`

O envio regista a candidatura na base de dados e abre o WhatsApp para o candidato confirmar o envio da mensagem.
