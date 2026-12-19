// Contact form handler for danbrazelton.com (Cloudflare Pages Function).
// The form on /contact posts here; this emails the message to Dan through
// Cloudflare Email Service and sends the visitor to /message-received.
//
// Set these in the Pages project (Settings > Variables and Secrets):
//   CF_ACCOUNT_ID   Cloudflare account id
//   CF_EMAIL_TOKEN  API token with "Email Sending: Edit" (secret)
//   CONTACT_TO      address the messages go to (a verified destination address)
//   CONTACT_FROM    sender on the onboarded domain, e.g. contact@danbrazelton.com

const MAX = { name: 200, email: 320, message: 5000 }

function page(status, title, body) {
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex">
<title>${title}</title></head><body style="font-family:system-ui,sans-serif;max-width:36rem;margin:4rem auto;padding:0 1rem">
<h1>${title}</h1><p>${body}</p><p><a href="/contact">Back to the contact page</a></p></body></html>`
  return new Response(html, { status, headers: { "content-type": "text/html; charset=utf-8" } })
}

// The saved secret should be the bare token. If something longer was pasted (for
// example the curl test command Cloudflare shows beside a new token), pull the
// token out of it rather than sending an invalid header.
function extractToken(raw) {
  if (/^[\x21-\x7e]+$/.test(raw)) return raw
  const bearer = raw.match(/Bearer\s+([A-Za-z0-9._\-]{20,})/)
  if (bearer) return bearer[1]
  const runs = raw.match(/[A-Za-z0-9._\-]{30,}/g) || []
  console.error("contact: token setting is not a bare token; length", raw.length, "candidates", runs.length)
  return runs.sort((x, y) => y.length - x.length)[0] || ""
}

export async function onRequestPost({ request, env }) {
  let form
  try {
    form = await request.formData()
  } catch {
    return page(400, "That didn't go through", "The form could not be read. Please try again.")
  }
  const field = (k) => String(form.get(k) ?? "").trim()
  // Built by hand: Response.redirect() has immutable headers, which Pages cannot post-process.
  const done = new Response(null, {
    status: 303,
    headers: { location: new URL("/message-received", request.url).toString() },
  })

  // Hidden field real visitors never fill in. Bots do; drop those quietly.
  if (field("company")) return done

  const name = field("name")
  const email = field("email")
  const message = field("message")
  if (!name || !message || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return page(400, "Something is missing", "Please give a name, a valid email address and a message.")
  }
  if (name.length > MAX.name || email.length > MAX.email || message.length > MAX.message) {
    return page(400, "That message is too long", "Please shorten it and try again.")
  }

  // Trim: a pasted secret often carries a trailing newline, which makes an invalid header.
  const [CF_ACCOUNT_ID, CF_EMAIL_TOKEN, CONTACT_TO, CONTACT_FROM] = [
    env.CF_ACCOUNT_ID, env.CF_EMAIL_TOKEN, env.CONTACT_TO, env.CONTACT_FROM,
  ].map((v) => String(v ?? "").trim())
  const token = extractToken(CF_EMAIL_TOKEN)
  if (!CF_ACCOUNT_ID || !token || !CONTACT_TO || !CONTACT_FROM) {
    console.error("contact: missing configuration")
    return page(503, "The form is not set up yet", "Your message was not sent. Please use one of the links on the contact page.")
  }

  const clean = (s) => s.replace(/[\r\n]+/g, " ")
  let res
  try {
    res = await fetch(
      `https://api.cloudflare.com/client/v4/accounts/${CF_ACCOUNT_ID}/email/sending/send`,
      {
        method: "POST",
        headers: { authorization: `Bearer ${token}`, "content-type": "application/json" },
        body: JSON.stringify({
          to: CONTACT_TO,
          from: { address: CONTACT_FROM, name: "danbrazelton.com contact form" },
          subject: `Website message from ${clean(name).slice(0, 80)}`,
          text: `From: ${clean(name)} <${clean(email)}>\n\n${message}\n\n(Sent from the contact form on danbrazelton.com. Reply to the address above, not to this email.)`,
        }),
      },
    )
  } catch (err) {
    console.error("contact: request failed", String(err))
    return page(502, "That didn't go through", "Your message was not sent. Please try again later or use one of the links on the contact page.")
  }
  if (!res.ok) {
    console.error("contact: send failed", res.status, (await res.text()).slice(0, 500))
    return page(502, "That didn't go through", "Your message was not sent. Please try again later or use one of the links on the contact page.")
  }
  return done
}
