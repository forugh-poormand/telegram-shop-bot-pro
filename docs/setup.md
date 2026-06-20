# Setup Guide

## 1. PostgreSQL

Create a database, then run:

```bash
psql -h localhost -U postgres -d telegram_shop_bot -f database/schema.sql
```

For n8n cloud, use your managed PostgreSQL host and credentials.

## 2. Google Sheets

Upload `google-sheets/catalog_template.xlsx` to Google Drive and open it with Google Sheets.

Important tabs:

- `🏢 اطلاعات کسب‌وکار`
- `محصولات`
- `راهنما`
- `لیست‌های کمکی`

In `🏢 اطلاعات کسب‌وکار`, set:

| Key | Example |
|---|---|
| `نام شیت فعال` | `محصولات` |
| `نام فروشگاه` | `My Shop` |
| `شماره کارت` | Your payment card number |
| `صاحب کارت` | Card holder name |
| `support_chat_id` | Telegram chat ID of the admin |
| `reservation_minutes` | `30` |
| `currency` | `تومان` |

## 3. n8n workflow import

Import:

```text
workflows/telegram_shop_bot_pro.json
```

Then connect credentials manually:

- Telegram Trigger → Telegram credential
- Google Sheets nodes → Google Sheets OAuth2 credential
- PostgreSQL nodes → PostgreSQL credential

Replace `PUT_GOOGLE_SHEET_ID_HERE` in both Google Sheets nodes with your Google Sheet ID.

## 4. Telegram token

The HTTP Request node sends Telegram API requests. The sanitized workflow expects this environment variable:

```bash
TELEGRAM_BOT_TOKEN=your_token_here
```

For local n8n with Docker Compose, add it under `environment`.

For n8n cloud, either configure an environment variable if available in your plan, or replace the HTTP Request node URL locally. Do not commit the edited file with a real token.

## 5. Test flow

In Telegram, send:

```text
/start
```

Expected flow:

1. Main menu appears
2. User chooses خرید
3. Bot shows categories
4. User chooses product, size, and color
5. Product is added to cart
6. User checks out
7. Bot gives payment details
8. User uploads receipt photo
9. Admin receives approval buttons

## 6. Production hardening checklist

Before using this for a real shop:

- Revoke any token that was exposed during development
- Replace demo card number and demo product data
- Restrict admin approval callbacks to `support_chat_id`
- Add stock checks before checkout
- Add monitoring and error alerts in n8n
- Keep PostgreSQL backups enabled
- Use stable image hosting or a CDN
