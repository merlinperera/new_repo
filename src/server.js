// Starts the web server. Render (and other hosts) tell us the port via PORT.
import { createApp } from './app.js';

const port = Number(process.env.PORT) || 3000;

createApp().listen(port, () => {
  console.log(`Train booking app running at http://localhost:${port}`);
});
