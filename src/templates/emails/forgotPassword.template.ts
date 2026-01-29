export const forgotPasswordTemplate = (name: string, resetUrl: string) => {
    return {
        subject: "Reset Your Password",
        html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 8px;">
                <h2 style="color: #333 text-align: center;">Password Reset Request</h2>
                <p>Hello <strong>${name}</strong>,</p>
                <p>You requested to reset your password. Click the button below to set a new password. This link will expire in 1 hour.</p>
                <div style="text-align: center; margin: 30px 0;">
                    <a href="${resetUrl}" style="background-color: #007bff; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px; font-weight: bold;">Reset Password</a>
                </div>
                <p>If you did not request this, please ignore this email or contact support if you have concerns.</p>
                <hr style="border: 0; border-top: 1px solid #eee; margin: 20px 0;">
                <p style="font-size: 12px; color: #777 text-align: center;">&copy; ${new Date().getFullYear()} Your App Template. All rights reserved.</p>
            </div>
        `,
        text: `Hello ${name},\n\nYou requested to reset your password. Please use the following link to reset it: ${resetUrl}\n\nThis link will expire in 1 hour. If you did not request this, please ignore this email.`,
    };
};
