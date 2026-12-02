# Local rendering checkpoint

This deliberately small example uses Node.js built-in modules and browser JavaScript, with no framework and no remote data. It is not a production server. The server binds to the loopback address only.

From the repository root, run:

```bash
node examples/rendering/server.mjs
```

Open http://127.0.0.1:4178 in a browser.

1. View the original page source. Find the server-generated Tasks completed: 2 and disabled button.
2. With JavaScript enabled, click Complete one task. The existing text becomes Tasks completed: 3. No server mutation occurs.
3. Disable JavaScript in developer tools and reload. The count remains readable, but the custom button stays disabled.
4. Enable JavaScript, open http://127.0.0.1:4178/?mismatch=1, and observe the intentionally different initial count. The script reports a mismatch and refuses to enable the button.
5. Return to the ordinary URL to restore matching inputs. Stop the local server with Ctrl+C.

The shared counter function produces the same initial text in both environments. The server sends an HTML document and a module entry point; the browser validates the existing markup and attaches a listener. This demonstrates the principle of attaching behavior to existing HTML, not React's hydration algorithm. The fixture exposes only fixed numeric data, uses textContent for updates, serves a fixed allowlist of modules, and sends no-store and a restrictive Content Security Policy. Keep it local; production serving, request validation, authorization, security headers, monitoring and deployment require additional design.
