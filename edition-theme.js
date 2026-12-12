---
layout: null
permalink: /dev/controls.js
sitemap: false
---
{% capture controls %}{% include_relative theme.js %}{% endcapture %}
{{ controls | replace: '"4k29-theme"', 'document.documentElement.dataset.edition + "-tecirc-theme"' | remove: '  ensureAnalytics();' | remove: '    mountAnalytics();' }}
