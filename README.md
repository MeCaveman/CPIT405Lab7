# CPIT 405 — Lab 7: Asynchronous JavaScript

A photo-search page using the Unsplash API. Three independent implementations access the same search endpoint: XMLHttpRequest, Fetch with Promise chaining, and Fetch with async/await. Results are created using DOM methods, and searches can be triggered by mouse or keyboard.

## Run locally

1. Sign in at https://unsplash.com/developers, create a developer application and copy its **Access Key** (not the Secret Key).
2. Open a terminal in the extracted folder and run `python -m http.server 8000` (on Windows, `py -m http.server 8000` also works).
3. Open http://localhost:8000 in a modern browser.
4. Paste the access key into the password field. Search for `Makkah`, or any keyword, with each of the three buttons. Press Enter in the search field to repeat the most recently used method (async/await by default).

This educational local-only client does not store the key or include credentials in source files. A browser can still inspect its outgoing authorization header. Unsplash requires confidential credentials; a public production application would need a server-side proxy or other approved authentication mechanism. Do not share or commit your access key.

## Postman test

Import `Lab7.postman_collection.json` in Postman. Open the collection's Variables tab and set the current/local value of `access_key` to your own key. Leave the shared/initial value empty.

Send the GET request. It uses `https://api.unsplash.com/search/photos` with `query=Makkah`, `per_page=12`, `content_filter=high`, and `Authorization: Client-ID {{access_key}}`. The Tests tab checks the HTTP status, JSON response, result array and photo URLs. A valid key should return HTTP 200. Do not export or share a collection with your key populated.

## Manual checks

- Each button searches and displays photos, with the appropriate method label.
- Enter triggers a search; an empty key or whitespace-only query is rejected.
- Try a random nonsense query to see the empty-result message.
- Try an invalid key to see an authentication error.
- Resize the browser to confirm the responsive gallery.
- Photos link to Unsplash and provide photographer attribution.

## Files

- `index.html` — search controls, access key input and gallery container.
- `style.css` — responsive layout and photo grid.
- `script.js` — three API request methods, event handlers, rendering and error handling.
- `Lab7.postman_collection.json` — importable API request and assertions.

## References

- Lab instructions: https://cpit405.gitlab.io/labs/lab-7/
- API documentation: https://unsplash.com/documentation#search-photos
- API guidelines: https://help.unsplash.com/en/articles/2511245-unsplash-api-guidelines
