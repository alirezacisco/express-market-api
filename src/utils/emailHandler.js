import nodemailer from 'nodemailer';

class EmailHandler {
  constructor() {}

  createTransport() {
    return nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
      }
    });
  }

  async sendEmail(email, subject, message) {
    // 1) define mail options

    const mailOptions = {
      from: `Alireza Cisco <${process.env.EMAIL_USER}>`,
      to: email,
      subject: subject,
      text: message
    }

    // 2) send email
    await this.createTransport().sendMail(mailOptions);
  }
}

export default EmailHandler;