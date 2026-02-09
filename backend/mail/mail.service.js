const fs = require("fs");
const path = require("path");
const { Resend } = require("resend");

const resend = new Resend(process.env.RESEND_API_KEY);

async function sendMail({ to, subject, template, variables = {} }) {
  try {
    // Carrega o HTML do template
    const templatePath = path.join(__dirname, "templates", `${template}.html`);
    let html = fs.readFileSync(templatePath, "utf8");

    // Substitui {{variavel}}
    Object.keys(variables).forEach(key => {
      const regex = new RegExp(`{{${key}}}`, "g");
      html = html.replace(regex, variables[key]);
    });

    const response = await resend.emails.send({
      from: '"RifaPlus" <no-reply@rifaplus.app>',
      to,
      subject,
      html,
    });

    return response;
  } catch (error) {
    console.error("Erro ao enviar email:", error);
    return null;
  }
}

module.exports = { sendMail };
