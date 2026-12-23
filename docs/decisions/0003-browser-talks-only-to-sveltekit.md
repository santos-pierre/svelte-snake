# The browser talks only to SvelteKit

PocketBase is designed to be called straight from the browser, and recommends a popup for Discord login.
We call it only from the server instead. Browsers cannot write scores, and one `HttpOnly` cookie
identifies the player for both pages and WebSocket. The cost is handling the Discord redirect ourselves.
