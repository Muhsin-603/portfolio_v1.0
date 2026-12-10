import { NextResponse } from "next/server"
import { createClient } from "@supabase/supabase-js"
import { Resend } from "resend"

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const name = typeof body?.name === "string" ? body.name.trim() : ""
    const email = typeof body?.email === "string" ? body.email.trim() : ""
    const message = typeof body?.message === "string" ? body.message.trim() : ""

    if (!name || !email || !message) {
      return NextResponse.json({ error: "Name, email, and message are required." }, { status: 400 })
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailPattern.test(email)) {
      return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 })
    }

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
    const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

    if (!supabaseUrl || !supabaseAnonKey) {
      return NextResponse.json({ error: "Supabase is not configured." }, { status: 500 })
    }

    const supabase = createClient(supabaseUrl, supabaseAnonKey)

    const { error: insertError } = await supabase.from("contact_messages").insert({
      name,
      email,
      message,
    })

    if (insertError) {
      return NextResponse.json({ error: insertError.message }, { status: 500 })
    }

    const resendApiKey = process.env.RESEND_API_KEY
    const fromEmail = process.env.CONTACT_FROM_EMAIL || "onboarding@resend.dev"
    const notifyEmail = process.env.CONTACT_NOTIFY_EMAIL

    if (resendApiKey) {
      const resend = new Resend(resendApiKey)

      await resend.emails.send({
        from: fromEmail,
        to: email,
        subject: "Thanks for reaching out — Message Received",
        text: [
          `Hi ${name},`,
          "",
          "Thanks for reaching out through my portfolio! I've received your message and will get back to you soon.",
          "",
          "Your message:",
          `"${message}"`,
          "",
          "— Muhsin P",
        ].join("\n"),
      })

      if (notifyEmail) {
        await resend.emails.send({
          from: fromEmail,
          to: notifyEmail,
          replyTo: email,
          subject: `New Portfolio Message from ${name}`,
          text: `From: ${name} (${email})\n\n${message}`,
        })
      }
    }

    return NextResponse.json({ ok: true })
  } catch {
    return NextResponse.json({ error: "Failed to send message." }, { status: 500 })
  }
}