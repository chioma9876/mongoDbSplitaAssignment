const nodemailer = require("nodemailer");

// Create a transporter using SMTP
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  //service: process.env.SMTP_SERVICE,
  port: 587,
  secure: false, // use STARTTLS (upgrade connection to TLS after connecting)
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASSWORD,
  },
});

const sendMail = async (options) => {
    try {
console.log('here');

  const info = await transporter.sendMail({
    from: `The Curve Africa" <${process.env.SMTP_USER}>`, // sender address
    to: options.email, // list of recipients
    subject: options.subject, // subject line
   // text: "Hello world?", // plain text body
    html: options.html, // HTML body
  });

  console.log("Message sent: %s", info.messageId);
  console.log("Message sent to: %s", options.email);
} catch (err) {
  console.error("Error while sending mail:", err);
     }
}

module.exports = sendMail



