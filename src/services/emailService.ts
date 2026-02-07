import emailjs from '@emailjs/browser';

// Initialize EmailJS with your public key
const EMAILJS_PUBLIC_KEY = import.meta.env.VITE_EMAILJS_PUBLIC_KEY;
const EMAILJS_SERVICE_ID = import.meta.env.VITE_EMAILJS_SERVICE_ID;
const EMAILJS_TEMPLATE_ID = import.meta.env.VITE_EMAILJS_TEMPLATE_ID;

// Initialize EmailJS
if (EMAILJS_PUBLIC_KEY) {
    emailjs.init(EMAILJS_PUBLIC_KEY);
}

export interface EmailOTPParams {
    to_email: string;
    to_name: string;
    otp_code: string;
    [key: string]: unknown; // Add index signature for EmailJS compatibility
}

/**
 * Send OTP email to the specified email address
 * @param toEmail - Recipient email address
 * @param toName - Recipient name (optional, can be email username)
 * @param otpCode - The 6-digit OTP code
 * @returns Promise that resolves when email is sent
 */
export const sendOTPEmail = async (
    toEmail: string,
    toName: string,
    otpCode: string
): Promise<void> => {
    // Check if EmailJS is configured
    if (!EMAILJS_PUBLIC_KEY || !EMAILJS_SERVICE_ID || !EMAILJS_TEMPLATE_ID) {
        console.warn('EmailJS not configured. Using mock OTP delivery.');
        console.log(`MOCK OTP for ${toEmail}: ${otpCode}`);
        alert(`Development Mode: OTP for ${toEmail} is ${otpCode}`);
        return Promise.resolve();
    }

    try {
        const templateParams: EmailOTPParams = {
            to_email: toEmail,
            to_name: toName || toEmail.split('@')[0], // Use email username if no name provided
            otp_code: otpCode,
        };

        const response = await emailjs.send(
            EMAILJS_SERVICE_ID,
            EMAILJS_TEMPLATE_ID,
            templateParams
        );

        console.log('OTP email sent successfully:', response.status, response.text);
    } catch (error: any) {
        console.error('Failed to send OTP email:', error);
        throw new Error(`Failed to send OTP email: ${error.text || error.message}`);
    }
};

/**
 * Check if EmailJS is properly configured
 */
export const isEmailServiceConfigured = (): boolean => {
    return !!(EMAILJS_PUBLIC_KEY && EMAILJS_SERVICE_ID && EMAILJS_TEMPLATE_ID);
};
