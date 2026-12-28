HOME DROPDOWN CACHE FIX

Replace index.html and script.js only. The key fix is script.js?v=3 so the browser cannot reuse the older non-dropdown session script cached at v=2. The script explicitly displays Login/Register when logged out and Hi, User dropdown when logged in. Keep config.js unchanged. After uploading, open the home page and press Ctrl+F5.
