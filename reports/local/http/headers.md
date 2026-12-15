# HTTP, komprimering och CDN

| URL | Begärt | HTTP | Cache-Control | Content-Encoding | Server | CDN-cache |
| --- | --- | ---: | --- | --- | --- | --- |
| http://127.0.0.1:4180 | gzip | 200 | no-cache | gzip | null | ej exponerad |
| http://127.0.0.1:4180 | br | 200 | no-cache | br | null | ej exponerad |
| http://127.0.0.1:4180/assets/index-DilRUwcn.js | gzip | 200 | public, max-age=31536000, immutable | gzip | null | ej exponerad |
| http://127.0.0.1:4180/assets/index-DilRUwcn.js | br | 200 | public, max-age=31536000, immutable | br | null | ej exponerad |
| http://127.0.0.1:4180/assets/jsx-runtime-DyZJNswf.js | gzip | 200 | public, max-age=31536000, immutable | gzip | null | ej exponerad |
| http://127.0.0.1:4180/assets/jsx-runtime-DyZJNswf.js | br | 200 | public, max-age=31536000, immutable | br | null | ej exponerad |
| http://127.0.0.1:4180/assets/index-C786vFt-.css | gzip | 200 | public, max-age=31536000, immutable | gzip | null | ej exponerad |
| http://127.0.0.1:4180/assets/index-C786vFt-.css | br | 200 | public, max-age=31536000, immutable | br | null | ej exponerad |
