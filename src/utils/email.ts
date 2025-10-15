import nodemailer from 'nodemailer';
import { config } from '../config/env';
import { Logger } from './logger';

// Define environment variables in env.ts
export const emailConfig = {
  service: 'gmail',
  auth: {
    user: config.emailUser,
    pass: config.emailPass,
  },
};

const transporter = nodemailer.createTransport({
  service: emailConfig.service,
  auth: emailConfig.auth,
});

export const sendTemporaryPasswordEmail = async (
  to: string,
  name: string,
  temporaryPassword: string,
) => {
  try {
    const mailOptions = {
      from: emailConfig.auth.user,
      to,
      subject: 'Welcome to Inditronics - Your Temporary Password',
      html: `
        <h2>Welcome, ${name}!</h2>
        <p>Your account has been created. Below are your login details:</p>
        <p><strong>Email:</strong> ${to}</p>
        <p><strong>Temporary Password:</strong> ${temporaryPassword}</p>
        <p>Please log in at <a href="http://localhost:4000">http://localhost:4000</a> and change your password immediately.</p>
        <p>Regards,<br>Inditronics Team</p>
      `,
    };

    await transporter.sendMail(mailOptions);
    Logger.info('Temporary password email sent', { to });
  } catch (error: any) {
    Logger.error('Failed to send email', { error: error.message, to });
    throw new Error('Failed to send email');
  }
};