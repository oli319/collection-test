# The Art Archive

A phone-friendly catalogue for a fictional private art collection, built with HTML, CSS and JavaScript. Browse and filter the collection, open a work for its details, or visit the overview for insured values and conservation needs.

## Run locally

From the repository directory, start a static web server:

```sh
python3 -m http.server 8000
```

Open <http://localhost:8000>. A server is needed so the browser can load `artworks.json`.

The artwork records are fictional and can be edited in `artworks.json`. Conditions are `Excellent`, `Good`, `Fair`, or `Poor`; works in `Fair` or `Poor` condition appear in the conservation list. Insured values are in USD.

This static site does not provide authentication or encrypt its data. Do not publish sensitive collection information to a public host.
