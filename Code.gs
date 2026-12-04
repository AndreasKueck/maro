function doGet() {
  return HtmlService.createHtmlOutput(`
    <!doctype html>
    <html lang="de">
      <head>
        <meta charset="utf-8">
        <title>Plusendo</title>
      </head>
      <body>
        <a id="ziel"
           href="https://andreaskueck.github.io/tc4a/niveloj.html"
           target="_top">Malfermi la celatan paghon</a>
        <script>
          window.location.replace(document.getElementById('ziel').href);
        </script>
      </body>
    </html>
  `);
}
