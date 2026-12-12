---
layout: null
permalink: /dev/config.js
sitemap: false
---
{% include_relative editor/github-config.js %}
window.EDITOR_GITHUB_CONFIG = Object.freeze({
  ...window.EDITOR_GITHUB_CONFIG,
  setupUrl: new URL('../../editor/setup/', location.href).pathname
});
