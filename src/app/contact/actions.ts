"use server";

import { Resend } from "resend";

interface ContactResult {
    success?: boolean;
    error?: string;
}

export async function sendContactMessage(
    _prevState: ContactResult,
    formData: FormData
): Promise<ContactResult> {
    const [name, email, message] = ["name", "email", "message"].map(key => {
        const values = formData.getAll(key);
        const value = values.length === 1 ? values[0] : null;
        return typeof value === "string" ? value.trim() : "";
    });
    if (!name || name.length > 100 || /[\r\n\0]/.test(name)
        || email.length > 254 || email.includes("..") || /[,;:]/.test(email) || !/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(email)
        || !message || message.length > 5000) {
        return { error: "Revisa el nombre, el correo y el mensaje." };
    }

    const failure = { error: "No se pudo enviar el mensaje. Prueba de nuevo en unos minutos." };
    if (!process.env.RESEND_API_KEY) return failure;
    const now = Date.now();
    attempts = attempts.filter(time => now - time < 60000);
    if (attempts.length >= 10) return failure;
    attempts.push(now);
    try {
        const resend = new Resend(process.env.RESEND_API_KEY);
        const { data, error } = await resend.emails.send({
            from: "Portfolio <onboarding@resend.dev>",
            to: "rubenferbu@gmail.com",
            replyTo: email,
            subject: "Contacto desde el portfolio - " + name,
            text: message + "\n\n- " + name + " (" + email + ")",
        });
        return !error && data?.id ? { success: true } : failure;
    } catch {
        return failure;
    }
}

// Per-process ceiling, shared by visitors to this instance.
let attempts: number[] = [];
