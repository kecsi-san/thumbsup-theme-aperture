/*
  Split the gallery title into a bold part and a lighter part for the wordmark:
  everything before the first "." is bold, the rest (including the dot) is light.
    "kepek.example.com"  -> { main: "kepek", sub: ".example.com" }
    "Family Photos"      -> { main: "Family Photos", sub: "" }
  Usage: {{#with (brandParts gallery.title)}}{{main}}{{sub}}{{/with}}
*/
module.exports = (title) => {
  const text = String(title || '').trim()
  const dot = text.indexOf('.', 1)
  if (dot <= 0 || /\s/.test(text)) {
    return { main: text, sub: '' }
  }
  return { main: text.slice(0, dot), sub: text.slice(dot) }
}
