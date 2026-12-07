'use strict';

const API_URL = 'https://api.unsplash.com/search/photos';
const form = document.getElementById('search-form');
const queryInput = document.getElementById('query');
const keyInput = document.getElementById('access-key');
const gallery = document.getElementById('gallery');
const statusText = document.getElementById('status');
const methodLabel = document.getElementById('method-label');
const buttons = [...form.querySelectorAll('button[data-method]')];
const labels = { xhr: 'XMLHttpRequest (XHR)', promise: 'Fetch + Promises', async: 'Fetch + Async/Await' };
let busy = false;
let selectedMethod = 'async';

function searchURL(query) {
  const url = new URL(API_URL);
  url.search = new URLSearchParams({ query, per_page: '12', content_filter: 'high' });
  return url.toString();
}

function apiError(status) {
  if (status === 401) return new Error('Invalid Access Key. Check your Unsplash developer application.');
  if (status === 403 || status === 429) return new Error('Request forbidden or rate limit reached. Check your API key permissions and quota.');
  return new Error(`Unsplash request failed (HTTP ${status}).`);
}

// Method 1: XMLHttpRequest, using event handlers (no fetch).
function searchXHR(query, key) {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('GET', searchURL(query), true);
    xhr.setRequestHeader('Authorization', `Client-ID ${key}`);
    xhr.setRequestHeader('Accept-Version', 'v1');
    xhr.timeout = 15000;
    xhr.onload = () => {
      if (xhr.status < 200 || xhr.status >= 300) {
        reject(apiError(xhr.status));
        return;
      }
      try { resolve(JSON.parse(xhr.responseText)); }
      catch { reject(new Error('Invalid JSON response from Unsplash.')); }
    };
    xhr.onerror = () => reject(new Error('Network error. Check your internet connection.'));
    xhr.ontimeout = () => reject(new Error('The request timed out. Please try again.'));
    xhr.onabort = () => reject(new Error('The request was cancelled.'));
    xhr.send();
  });
}

// Method 2: Fetch with Promise chaining.
function searchFetchPromises(query, key) {
  return fetch(searchURL(query), {
    headers: { Authorization: `Client-ID ${key}`, 'Accept-Version': 'v1' },
    signal: AbortSignal.timeout(15000)
  }).then(response => {
    if (!response.ok) throw apiError(response.status);
    return response.json();
  });
}

// Method 3: Fetch with async/await.
async function searchFetchAsync(query, key) {
  const response = await fetch(searchURL(query), {
    headers: { Authorization: `Client-ID ${key}`, 'Accept-Version': 'v1' },
    signal: AbortSignal.timeout(15000)
  });
  if (!response.ok) throw apiError(response.status);
  const data = await response.json();
  return data;
}

function setStatus(message, isError = false) {
  statusText.textContent = message;
  statusText.classList.toggle('error', isError);
}

function externalLink(url, label) {
  const link = document.createElement('a');
  const destination = new URL(url);
  destination.searchParams.set('utm_source', 'cpit405_lab7');
  destination.searchParams.set('utm_medium', 'referral');
  link.href = destination.toString();
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  link.textContent = label;
  return link;
}

// Create every result dynamically with the DOM API.
function renderPhotos(data, query) {
  if (!Array.isArray(data.results)) throw new Error('Unexpected API response.');
  const fragment = document.createDocumentFragment();
  data.results.forEach(photo => {
    const figure = document.createElement('figure');
    figure.className = 'photo';
    const photoLink = externalLink(photo.links.html, '');
    const img = document.createElement('img');
    img.src = photo.urls.regular;
    img.alt = photo.alt_description || photo.description || `Photo by ${photo.user.name}`;
    img.loading = 'lazy';
    photoLink.appendChild(img);
    const caption = document.createElement('figcaption');
    caption.append('Photo by ', externalLink(photo.user.links.html, photo.user.name), ' on ', externalLink('https://unsplash.com/', 'Unsplash'));
    figure.append(photoLink, caption);
    fragment.appendChild(figure);
  });
  gallery.replaceChildren(fragment);
  setStatus(data.results.length ? `Showing ${data.results.length} photos for “${query}”.` : `No photos found for “${query}”. Try another search.`);
}

const methods = { xhr: searchXHR, promise: searchFetchPromises, async: searchFetchAsync };

function runSearch(method) {
  if (busy) return;
  const query = queryInput.value.trim();
  const key = keyInput.value.trim();
  if (!query) { setStatus('Enter a search term.', true); queryInput.focus(); return; }
  if (!key) { setStatus('Enter your Unsplash Access Key first.', true); keyInput.focus(); return; }
  selectedMethod = method;
  busy = true;
  buttons.forEach(button => { button.disabled = true; });
  gallery.replaceChildren();
  gallery.setAttribute('aria-busy', 'true');
  methodLabel.textContent = labels[method];
  methodLabel.hidden = false;
  setStatus(`Searching for “${query}”…`);
  methods[method](query, key)
    .then(data => renderPhotos(data, query))
    .catch(error => {
      const message = error.name === 'TimeoutError' || error.name === 'AbortError' ? 'The request timed out. Please try again.' : error instanceof TypeError ? 'Network error. Check your internet connection.' : error.message;
      setStatus(message, true);
    })
    .finally(() => {
      busy = false;
      buttons.forEach(button => { button.disabled = false; });
      gallery.setAttribute('aria-busy', 'false');
    });
}

// Mouse clicks select an implementation. Enter submits via the last method used.
buttons.forEach(button => button.addEventListener('click', () => runSearch(button.dataset.method)));
form.addEventListener('submit', event => {
  event.preventDefault();
  runSearch(selectedMethod);
});
// Explicit keyboard handler because all three buttons are type="button".
queryInput.addEventListener('keydown', event => {
  if (event.key === 'Enter' && !event.isComposing) {
    event.preventDefault();
    runSearch(selectedMethod);
  }
});
