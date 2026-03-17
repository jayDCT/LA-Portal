const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
  host: "smtp.gmail.com",
  port: 587,
  secure: false, // true for 465, false for other ports
  auth: {
    user: "a.rajanraj2000@gmail.com",
    pass: "uzzd azkt jmay rzdl" // Gmail app password
  },
  tls: {
    rejectUnauthorized: false // Only use this in development
  }
});

exports.sendUserCredentials = async (to, name, password) => {
  const mailOptions = {
    from: `"App Admin" <a.rajanraj2000@gmail.com>`,
    to,
    subject: "Your Account Credentials",
    html: `
      <p>Hello <b>${name}</b>,</p>
      <p>Your account has been created.</p>
      <p><b>Temporary Password:</b> ${password}</p>
      <p>Please login and change your password immediately.</p>
      <a href="http://13.201.132.94
 :5173/login" target="_blank">Login here</a>
    `
  };

  await transporter.sendMail(mailOptions);
};

exports.sendPasswordResetOtp = async (to, name, otp) => {
  const mailOptions = {
    from: `"Password Reset" <a.rajanraj2000@gmail.com>`,
    to,
    subject: "Password Reset OTP",
    html: `
      <p>Hello <b>${name}</b>,</p>
      <p>We received a request to reset your password. Use the following OTP to proceed:</p>
      <h2 style="color: #2563eb; font-size: 24px; font-weight: bold; text-align: center; margin: 20px 0;">${otp}</h2>
      <p>This OTP is valid for 10 minutes.</p>
      <p>If you didn't request this, please ignore this email or contact support.</p>
       <a href="http://13.201.132.94
 :5173/login" target="_blank">Login here</a>
    `
  };

  await transporter.sendMail(mailOptions);
};
