// Spam check for the contact form: fetch a signed, time-stamped token from the
// form handler and send it along with the message. See functions/api/contact.js.
(function () {
  var form = document.querySelector('form[action="/api/contact"]')
  if (!form) return
  var input = document.createElement("input")
  input.type = "hidden"
  input.name = "token"
  form.appendChild(input)
  function load() {
    return fetch("/api/contact", { cache: "no-store" })
      .then(function (r) { return r.json() })
      .then(function (d) { input.value = d.token || "" })
      .catch(function () {})
  }
  load()
  // A page left open overnight gets a fresh token before sending.
  var loaded = Date.now()
  form.addEventListener("submit", function (e) {
    if (input.value && Date.now() - loaded < 20 * 60 * 60 * 1000) return
    e.preventDefault()
    load().then(function () { loaded = Date.now(); setTimeout(function () { form.submit() }, 4500) })
  })
})()
