# Security Notes

This repository is a sanitized portfolio version of the workflow. Do not commit production secrets, real customer data, real receipt images, or real payment details.

## Secrets

Never commit:

- Telegram bot tokens
- Google OAuth credentials
- PostgreSQL credentials
- real card numbers
- production Google Sheet IDs
- customer chat IDs
- receipt images or payment proof

If a Telegram bot token was ever committed or shared, revoke it in BotFather and generate a new token.

## SQL safety

The current workflow export uses string-built SQL in some n8n Code-node logic. The project includes basic escaping for quotes, but this is not equivalent to parameterized queries.

A production-ready version should use one of these approaches:

1. parameterized queries where supported by the n8n PostgreSQL node
2. stored procedures with typed parameters
3. a small backend service that handles database writes safely

## Admin approval callbacks

Receipt approval and rejection callbacks should be restricted to the configured `support_chat_id`. The workflow should reject approval callbacks from any other chat ID.

Recommended logic:

```javascript
if (String(input.chatId) !== String(supportChatId)) {
  send(input.chatId, 'You are not authorized to perform this action.');
  return;
}
```

## Callback validation

Telegram callback payloads should be treated as untrusted input. Validate:

- action type
- product index bounds
- order number format
- customer chat ID format
- whether the target order belongs to the expected customer

## Payment data

Card-to-card payment flows may expose sensitive financial metadata. A production system should minimize stored payment data, avoid storing receipt files unless necessary, and define a retention policy.
