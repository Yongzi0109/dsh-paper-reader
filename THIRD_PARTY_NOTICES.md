# Third-Party Notices

## PDF.js

This project bundles PDF.js 6.3.289 (the `pdfjs-dist` build), including its
worker, CMaps and standard font data, inside `client.js`.

- Project: https://mozilla.github.io/pdf.js/
- Source: https://github.com/mozilla/pdf.js
- License: Apache License 2.0
- Copyright: Mozilla Foundation and PDF.js contributors

A copy of the Apache License 2.0 is included at
`LICENSES/Apache-2.0.txt`.

## DeepSeek Harness translator service

Translation is performed by the DeepSeek Harness plugin
`@deepseek-ai/dsh-experimental-translator`, which is not part of this
repository and is provided under its own license. This repository only
registers that service through `cordis.patch.yml`.

## OpenAlex

Related-paper metadata is retrieved from the OpenAlex API
(https://openalex.org/). OpenAlex data is made available under CC0; the
service itself is operated by OurResearch.

## arXiv links in the curated fallback list

The seven fallback recommendations link to arXiv abstract pages. Their
content and licenses belong to the respective authors.
