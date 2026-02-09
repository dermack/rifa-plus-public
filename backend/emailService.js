import nodemailer from "nodemailer";

export const transporter = nodemailer.createTransport({
  host: "smtp.gmail.com", // ou outro serviço SMTP
  port: 587,
  secure: false,
  auth: {
    user: process.env.EMAIL_USER, // seu e-mail
    pass: process.env.EMAIL_PASS, // senha ou app password
  },
});


export async function sendEmail(to, subject, html) {
  try {
    await transporter.sendMail({
      from: `"Game Life Rifas" <${process.env.EMAIL_USER}>`,
      to,
      subject,
      html,
    });
    console.log("E-mail enviado para", to);
  } catch (error) {
    console.error("Erro ao enviar e-mail:", error);
  }
}
