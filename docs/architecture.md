# Architecture

This project is a Telegram-based shop automation built around n8n as the orchestration layer. It connects a customer-facing Telegram bot to a Google Sheets catalog and a PostgreSQL state database.

## High-level flow

```mermaid
flowchart LR
  Customer[Customer] --> Telegram[Telegram Bot]
  Telegram --> Trigger[n8n Telegram Trigger]
  Trigger --> Input[Input Parser]
  Input --> Context[Read User Context]
  Input --> Settings[Read Business Settings]
  Input --> Catalog[Read Google Sheets Catalog]

  Settings --> Engine[Shop Bot Engine]
  Catalog --> Engine
  Context --> Engine

  Engine --> SQL[SQL Commands]
  Engine --> Messages[Telegram Message Requests]

  SQL --> Postgres[(PostgreSQL)]
  Messages --> TelegramAPI[Telegram Bot API]
  TelegramAPI --> Customer
  TelegramAPI --> Admin[Shop Admin]

  Admin --> Telegram
```

## Main components

### 1. Telegram interface
The customer interacts with the shop through Telegram inline buttons. The flow supports product discovery, cart management, order creation, receipt upload, and order tracking.

### 2. n8n workflow
n8n coordinates the process:

1. Receives a Telegram update.
2. Normalizes the message or callback payload.
3. Reads current user state, cart, orders, and favorites from PostgreSQL.
4. Reads the active product catalog from Google Sheets.
5. Runs the shop engine logic.
6. Executes SQL updates.
7. Sends one or more Telegram API requests.

### 3. Google Sheets catalog
Google Sheets is used as the shop owner's product management interface. This makes the catalog editable by non-technical users without requiring a custom admin panel.

### 4. PostgreSQL state layer
PostgreSQL stores persistent bot state:

- users
- chat state
- carts
- cart items
- orders
- order items
- payments
- favorites
- chat messages

### 5. Admin approval flow
After the customer uploads a receipt photo, the bot sends the receipt to the configured admin chat with approval/rejection buttons. This creates a lightweight payment review workflow for small businesses that rely on card-to-card payments.

## Data lifecycle

```mermaid
sequenceDiagram
  participant C as Customer
  participant T as Telegram
  participant N as n8n
  participant S as Google Sheets
  participant DB as PostgreSQL
  participant A as Admin

  C->>T: /start or button click
  T->>N: Telegram update
  N->>DB: Read state, cart, orders, favorites
  N->>S: Read active product catalog
  N->>N: Build next bot response
  N->>DB: Save state/cart/order changes
  N->>T: Send response message/buttons
  T->>C: Show next step

  C->>T: Upload receipt image
  T->>N: Receipt photo update
  N->>DB: Save payment as pending_review
  N->>T: Send receipt to admin
  T->>A: Approval buttons
  A->>T: Approve/reject callback
  T->>N: Admin callback
  N->>DB: Update payment/order status
  N->>T: Notify customer
```

## Key design choices

### Why n8n?
The goal was to ship a practical automation quickly while keeping the flow visible and editable. n8n makes integration work easier to debug and easier to hand over than a fully custom backend for this use case.

### Why Google Sheets?
Small shop owners are already comfortable editing spreadsheets. Using Google Sheets avoids the cost and complexity of building a full product admin dashboard at the MVP stage.

### Why PostgreSQL?
Telegram conversations need persistent state. PostgreSQL provides a reliable relational model for users, carts, orders, payments, and favorites.

## Known engineering gaps

This architecture is suitable for a portfolio MVP and controlled deployments, but it should be hardened before heavy production use:

- replace string-built SQL with parameterized queries where supported
- enforce admin authorization for approval callbacks
- wrap order creation and stock updates in transactions
- add explicit state transition validation
- add inventory locking or reservation logic
- add automated tests for the shop engine
