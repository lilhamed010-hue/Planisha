Telegram Web App — Quick setup (BotFather + bot code)

1) Host requirements
- Your Web App must be served over HTTPS (Telegram requires secure origin).
- Use a valid TLS certificate for your domain (Let's Encrypt is fine).

2) BotFather: register Web App domain (UI may vary)
- Open a chat with @BotFather in Telegram.
- Choose "My Bots" → select your bot → "Edit Bot".
- Look for an option related to "Web App" or "Domain" and add your web app origin (for example `https://app.example.com`).
- If BotFather UI does not show an explicit "Web App domain" field, you do NOT necessarily need to configure it there — simply ensure your bot sends a keyboard button that opens your web app (see step 3). BotFather's UI and labels may change across time and platforms; consult https://core.telegram.org/bots/webapps for the latest guidance.

3) Send a Web App button from your bot (example: Node.js using `node-telegram-bot-api`)

```js
// Inline keyboard button that opens your Web App
bot.sendMessage(chatId, 'Open the study planner', {
  reply_markup: JSON.stringify({
    inline_keyboard: [[
      { text: 'Open App', web_app: { url: 'https://app.example.com' } }
    ]]
  })
});
```

Or using `fetch` to Bot API:

```js
fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    chat_id: CHAT_ID,
    text: 'Open the study planner',
    reply_markup: { inline_keyboard: [[{ text: 'Open App', web_app: { url: 'https://app.example.com' } }]] }
  })
});
```

4) How it works
- When the user taps the Web App button inside Telegram, Telegram opens your URL inside the in-app Web App container and injects `window.Telegram.WebApp`.
- Your front-end can then access `window.Telegram.WebApp.initData` and `window.Telegram.WebApp.initDataUnsafe` to get signed init data and basic user info.

5) Security / backend validation
- The `initData` string is signed — validate it on your backend using the bot token (see Telegram docs) to ensure the request originated from Telegram and the data is authentic.
- Do NOT expose your bot token in client-side code. If you need to send data to your bot, forward the initData to your backend and let the server call the Bot API.

6) Testing
- Deploy your app at the HTTPS URL you will use.
- Send the Web App button from your bot to yourself.
- Tap the button in Telegram — your app should open and `window.Telegram.WebApp` should be available.

References
- Telegram Web Apps: https://core.telegram.org/bots/webapps
- Web App initData validation: https://core.telegram.org/bots/webapps#checking-authentication
